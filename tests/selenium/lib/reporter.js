import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const reportDir = join(process.cwd(), "reports");
const jsonPath = join(reportDir, "selenium-results.json");
const workbookPath = join(reportDir, "selenium-analysis.xls");

export function ensureReportDir() {
  if (!existsSync(reportDir)) mkdirSync(reportDir, { recursive: true });
}

export function loadResults() {
  ensureReportDir();
  if (!existsSync(jsonPath)) return [];
  return JSON.parse(readFileSync(jsonPath, "utf8"));
}

export function saveResults(results) {
  ensureReportDir();
  writeFileSync(jsonPath, JSON.stringify(results, null, 2));
  writeWorkbook(results);
}

export function resetResults() {
  saveResults([]);
}

export function recordResult(result) {
  const results = loadResults();
  results.push({
    executedAt: new Date().toISOString(),
    ...result
  });
  saveResults(results);
}

export function writeWorkbook(results = loadResults()) {
  ensureReportDir();
  const rows = results.map((item, index) => [
    index + 1,
    item.suite,
    item.platform,
    item.scenario,
    item.status,
    item.durationMs,
    item.details || "",
    item.executedAt
  ]);

  const summary = Object.values(results.reduce((acc, item) => {
    const key = `${item.suite}:${item.platform}`;
    acc[key] ||= { suite: item.suite, platform: item.platform, passed: 0, failed: 0, total: 0 };
    acc[key].total += 1;
    if (item.status === "PASSED") acc[key].passed += 1;
    if (item.status === "FAILED") acc[key].failed += 1;
    return acc;
  }, {}));

  const summaryRows = summary.map((item) => [item.suite, item.platform, item.passed, item.failed, item.total]);
  const workbook = createExcelXml([
    {
      name: "Summary",
      rows: [["Suite", "Platform", "Passed", "Failed", "Total"], ...summaryRows]
    },
    {
      name: "Detailed Results",
      rows: [["S.No", "Suite", "Platform", "Scenario", "Status", "Duration ms", "Details", "Executed At"], ...rows]
    }
  ]);

  mkdirSync(dirname(workbookPath), { recursive: true });
  writeFileSync(workbookPath, workbook);
}

function createExcelXml(sheets) {
  const worksheets = sheets.map((sheet) => `
    <Worksheet ss:Name="${escapeXml(sheet.name)}">
      <Table>
        ${sheet.rows.map((row) => `
          <Row>${row.map((cell) => `<Cell><Data ss:Type="${typeof cell === "number" ? "Number" : "String"}">${escapeXml(String(cell ?? ""))}</Data></Cell>`).join("")}</Row>
        `).join("")}
      </Table>
    </Worksheet>
  `).join("");

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:html="http://www.w3.org/TR/REC-html40">
  ${worksheets}
</Workbook>`;
}

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&apos;");
}

export async function runStep({ suite, platform, scenario }, action) {
  const started = Date.now();
  try {
    const details = await action();
    recordResult({
      suite,
      platform,
      scenario,
      status: "PASSED",
      durationMs: Date.now() - started,
      details
    });
  } catch (error) {
    recordResult({
      suite,
      platform,
      scenario,
      status: "FAILED",
      durationMs: Date.now() - started,
      details: error.message
    });
    throw error;
  }
}
