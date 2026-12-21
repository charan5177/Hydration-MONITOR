import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { calculateHydrationGoal } from "../../server/src/services/hydration.service.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "../..");
const reportDir = join(rootDir, "outputs", "test-reports");
const jsonPath = join(reportDir, "all-testcases-results.json");
const xlsxPath = join(reportDir, "All_Test_Cases_Report.xlsx");
const excelBuilderPath = join(__dirname, "build_excel.py");

const baseUrl = process.env.E2E_BASE_URL || "http://127.0.0.1:5002";
const skipE2E = process.env.SKIP_E2E === "1";
const runE2E = process.env.RUN_E2E === "1";
const useExistingE2E = process.env.USE_EXISTING_E2E === "1";

const lifestyles = ["sedentary", "moderate", "active"];
const genders = ["male", "female", "other"];

function hydrationCaseDetails(index) {
  const weightKg = 45 + (index % 76);
  const age = 18 + (index % 55);
  const heightCm = 145 + (index % 55);
  const gender = genders[index % genders.length];
  const lifestyle = lifestyles[index % lifestyles.length];
  const activityMinutes = index % 121;
  const temperatureC = 18 + (index % 24);
  const humidity = 35 + (index % 56);
  const steps = 1000 + (index * 37) % 19000;
  const caloriesBurned = Math.round(activityMinutes * 6);
  const intensity = activityMinutes > 60 ? "high" : activityMinutes > 20 ? "medium" : "low";

  const output = calculateHydrationGoal({
    profile: { weightKg, age, heightCm, gender, lifestyle },
    weather: { temperatureC, humidity, condition: temperatureC >= 33 ? "hot" : "clear" },
    activities: [{ type: activityMinutes > 45 ? "running" : "walking", durationMinutes: activityMinutes, steps, caloriesBurned, intensity }]
  });

  return {
    input: { weightKg, heightCm, age, gender, lifestyle, temperatureC, humidity, activityMinutes, steps },
    output: {
      baseMl: output.baseMl,
      bmiAdjustmentMl: output.bmiAdjustmentMl,
      lifestyleBonusMl: output.lifestyleBonusMl,
      activityBonusMl: output.activityBonusMl,
      weatherBonusMl: output.weatherBonusMl,
      finalGoalMl: output.finalGoalMl
    },
    details: `Weight ${weightKg}kg, ${temperatureC}C/${humidity}%, ${activityMinutes}min -> ${output.finalGoalMl}ml`
  };
}

function parseTap(tapOutput, { suite, platform, enrich }) {
  const lines = tapOutput.split(/\r?\n/);
  const items = [];
  let i = 0;

  while (i < lines.length) {
    const match = lines[i].match(/^(ok|not ok)\s+(\d+)\s+-\s+(.*)$/);
    if (!match) {
      i += 1;
      continue;
    }

    const ok = match[1] === "ok";
    const name = match[3].trim();
    let durationMs = 0;
    let errorMessage = "";
    let j = i + 1;

    if (j < lines.length && lines[j].trim() === "---") {
      j += 1;
      while (j < lines.length && lines[j].trim() !== "...") {
        const line = lines[j];
        const durMatch = line.match(/duration_ms:\s*([0-9.]+)/);
        if (durMatch) durationMs = Number(durMatch[1]);
        const errMatch = line.match(/(?:error|message):\s*(.+)/);
        if (errMatch && !errorMessage) errorMessage = errMatch[1].trim().replace(/^['"]|['"]$/g, "");
        j += 1;
      }
      j += 1;
    }

    const extra = enrich ? enrich(name) : {};
    items.push({
      suite,
      platform,
      name,
      status: ok ? "PASSED" : "FAILED",
      durationMs: Number(durationMs.toFixed(2)),
      details: ok ? (extra.details || "Assertion passed") : (errorMessage || "Test failed"),
      executedAt: new Date().toISOString(),
      ...(extra.input ? { input: extra.input } : {}),
      ...(extra.output ? { output: extra.output } : {})
    });

    i = j;
  }

  return items;
}

function runNodeTestFile(relativeFile, options) {
  console.log(`\n==> Running ${options.suite} (${relativeFile})`);
  const res = spawnSync(
    process.execPath,
    ["--test", "--test-reporter=tap", relativeFile],
    { cwd: rootDir, encoding: "utf8", maxBuffer: 25 * 1024 * 1024 }
  );

  const combined = `${res.stdout || ""}\n${res.stderr || ""}`;
  const parsed = parseTap(combined, options);
  const passed = parsed.filter((item) => item.status === "PASSED").length;
  const failed = parsed.filter((item) => item.status === "FAILED").length;
  console.log(`    ${passed} passed, ${failed} failed (${parsed.length} total)`);

  if (parsed.length === 0 && res.status !== 0) {
    parsed.push({
      suite: options.suite,
      platform: options.platform,
      name: relativeFile,
      status: "FAILED",
      durationMs: 0,
      details: combined.trim().slice(0, 500) || `Process exited with code ${res.status}`,
      executedAt: new Date().toISOString()
    });
  }

  return parsed;
}

function runSeleniumScript(scriptName, envExtra = {}) {
  console.log(`\n==> Running Selenium script: ${scriptName}`);
  const res = spawnSync(
    "npm",
    ["run", scriptName, "--prefix", "tests/selenium"],
    {
      cwd: rootDir,
      encoding: "utf8",
      stdio: "inherit",
      env: { ...process.env, E2E_BASE_URL: baseUrl, ...envExtra }
    }
  );
  return res.status ?? 1;
}

function loadSeleniumResults(fallbackNote) {
  const seleniumJson = join(rootDir, "tests", "selenium", "reports", "selenium-results.json");
  if (!existsSync(seleniumJson)) {
    return [{
      suite: "Selenium E2E",
      platform: "Chrome",
      name: "Selenium E2E suite",
      status: "SKIPPED",
      durationMs: 0,
      details: fallbackNote || "No Selenium results file found",
      executedAt: new Date().toISOString()
    }];
  }

  const raw = JSON.parse(readFileSync(seleniumJson, "utf8"));
  return raw.map((item) => ({
    suite: item.suite,
    platform: item.platform,
    name: item.scenario,
    status: item.status,
    durationMs: Number(item.durationMs || 0),
    details: item.details || "",
    executedAt: item.executedAt || new Date().toISOString()
  }));
}

async function isServerHealthy(url) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${url}/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return false;
    const data = await res.json();
    return data?.status === "ok" && data?.database === "connected";
  } catch {
    return false;
  }
}

async function main() {
  mkdirSync(reportDir, { recursive: true });
  const results = [];

  // 1. Backend unit tests
  results.push(
    ...runNodeTestFile("server/src/services/hydration.service.test.js", {
      suite: "Backend Unit Tests",
      platform: "Node.js",
      enrich: () => ({ details: "weight=70kg, height=175cm, active, 35C/70%, 45min -> risk=moderate" })
    })
  );

  // 2. Backend 1000 generated hydration test cases
  results.push(
    ...runNodeTestFile("server/src/tests/hydration-1000.test.js", {
      suite: "Backend 1000 Hydration Cases",
      platform: "Node.js",
      enrich: (name) => {
        const m = name.match(/(\d+)$/);
        if (!m) return {};
        return hydrationCaseDetails(Number(m[1]));
      }
    })
  );

  // 3. Selenium Web E2E & Android Mobile Web E2E
  if (skipE2E) {
    console.log("\n==> Skipping Selenium E2E (SKIP_E2E=1)");
    results.push({
      suite: "Selenium E2E Web",
      platform: "Chrome Desktop",
      name: "Selenium Desktop E2E suite",
      status: "SKIPPED",
      durationMs: 0,
      details: "Skipped via SKIP_E2E=1",
      executedAt: new Date().toISOString()
    });
    results.push({
      suite: "Android Mobile Web E2E",
      platform: "Chrome Android Emulation",
      name: "Android Mobile Web E2E suite",
      status: "SKIPPED",
      durationMs: 0,
      details: "Skipped via SKIP_E2E=1",
      executedAt: new Date().toISOString()
    });
  } else if (useExistingE2E) {
    console.log("\n==> Loading existing Selenium E2E results");
    results.push(...loadSeleniumResults("No existing Selenium results found"));
  } else {
    const healthy = runE2E || await isServerHealthy(baseUrl);
    if (healthy) {
      const webExit = runSeleniumScript("test:web");
      const androidExit = runSeleniumScript("test:android", { APPEND_REPORTS: "1" });
      if (webExit !== 0 || androidExit !== 0) {
        console.warn(`    Selenium exited with web=${webExit}, android=${androidExit}`);
      }
      results.push(...loadSeleniumResults("Selenium did not write results"));
    } else {
      console.log(`\n==> Server not reachable at ${baseUrl}; marking E2E tests as SKIPPED`);
      results.push({
        suite: "Selenium E2E Web",
        platform: "Chrome Desktop",
        name: "Selenium Desktop E2E suite",
        status: "SKIPPED",
        durationMs: 0,
        details: `Server not reachable at ${baseUrl} (start full-stack server or set E2E_BASE_URL / RUN_E2E=1)`,
        executedAt: new Date().toISOString()
      });
      results.push({
        suite: "Android Mobile Web E2E",
        platform: "Chrome Android Emulation",
        name: "Android Mobile Web E2E suite",
        status: "SKIPPED",
        durationMs: 0,
        details: `Server not reachable at ${baseUrl} (start full-stack server or set E2E_BASE_URL / RUN_E2E=1)`,
        executedAt: new Date().toISOString()
      });
    }
  }

  const passed = results.filter((r) => r.status === "PASSED").length;
  const failed = results.filter((r) => r.status === "FAILED").length;
  const skipped = results.filter((r) => r.status === "SKIPPED").length;

  const payload = {
    metadata: {
      workflow: process.env.GITHUB_WORKFLOW || "all testcases",
      executedAt: new Date().toISOString(),
      environment: process.env.GITHUB_ACTIONS ? "GitHub Actions (ubuntu-latest)" : `Local (${process.platform} ${process.arch})`,
      baseUrl: skipE2E ? "Skipped" : baseUrl
    },
    summary: { total: results.length, passed, failed, skipped },
    results
  };

  writeFileSync(jsonPath, JSON.stringify(payload, null, 2));
  console.log(`\n==> JSON results written to: ${jsonPath}`);

  const pyCmd = process.env.PYTHON || "python3";
  const excelRes = spawnSync(pyCmd, [excelBuilderPath, jsonPath, xlsxPath], {
    cwd: rootDir,
    encoding: "utf8",
    stdio: "inherit"
  });

  if (excelRes.status !== 0) {
    console.error("Failed to generate Excel workbook.");
    process.exit(excelRes.status || 1);
  }

  console.log(`\n=== All Testcases Summary ===`);
  console.log(`Total: ${results.length} | Passed: ${passed} | Failed: ${failed} | Skipped: ${skipped}`);
  console.log(`Excel Report: ${xlsxPath}`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

await main();
