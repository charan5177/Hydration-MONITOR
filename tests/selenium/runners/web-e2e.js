import axios from "axios";
import { buildChromeDriver, clickByText, fillByPlaceholder, waitForText } from "../lib/browser.js";
import { resetResults, runStep, writeWorkbook } from "../lib/reporter.js";

const baseUrl = process.env.E2E_BASE_URL || "http://127.0.0.1:5002";
const email = process.env.E2E_EMAIL || `selenium.web.${Date.now()}@example.com`;
const password = process.env.E2E_PASSWORD || "Password@12345";
const suite = "Selenium E2E Web";
const platform = "Chrome Desktop";

if (process.env.APPEND_REPORTS !== "1") resetResults();
const driver = await buildChromeDriver();

try {
  await runStep({ suite, platform, scenario: "API health check confirms MongoDB connection" }, async () => {
    const { data } = await axios.get(`${baseUrl}/health`, { timeout: 10000 });
    if (data.status !== "ok" || data.database !== "connected") {
      throw new Error(`Unexpected health response: ${JSON.stringify(data)}`);
    }
    return "API and MongoDB are connected";
  });

  await runStep({ suite, platform, scenario: "Register a new real user account" }, async () => {
    await driver.get(`${baseUrl}/#/register`);
    await fillByPlaceholder(driver, "Full name", "Selenium Web User");
    await fillByPlaceholder(driver, "Email", email);
    await fillByPlaceholder(driver, "Password (min 8 characters)", password);
    await clickByText(driver, "Register & Continue");
    await waitForText(driver, "Hydration Dashboard");
    return `Registered ${email}`;
  });

  await runStep({ suite, platform, scenario: "Dashboard renders personalized hydration metrics" }, async () => {
    await waitForText(driver, "Daily Goal");
    await waitForText(driver, "Risk");
    await waitForText(driver, "Weekly Intake vs Goal");
    return "Dashboard cards and tracker rendered";
  });

  await runStep({ suite, platform, scenario: "Water tracking page accepts user workflow" }, async () => {
    await driver.get(`${baseUrl}/#/track`);
    await waitForText(driver, "Water Intake Tracker");
    await waitForText(driver, "Quick Add");
    await clickByText(driver, "250ml");
    await waitForText(driver, "Today's history");
    return "Quick-add workflow completed";
  });

  await runStep({ suite, platform, scenario: "Analytics page loads health-tech charts" }, async () => {
    await driver.get(`${baseUrl}/#/analytics`);
    await waitForText(driver, "Analytics");
    await waitForText(driver, "Activity vs Hydration");
    await waitForText(driver, "Weather Impact");
    return "Analytics route loaded";
  });

  await runStep({ suite, platform, scenario: "Recommendation algorithm page is visible" }, async () => {
    await driver.get(`${baseUrl}/#/recommendation`);
    await waitForText(driver, "Goal Recommendation");
    await waitForText(driver, "Recommended daily intake");
    return "Goal recommendation page loaded";
  });

  await runStep({ suite, platform, scenario: "Profile and settings routes are available" }, async () => {
    await driver.get(`${baseUrl}/#/profile`);
    await waitForText(driver, "Profile");
    await driver.get(`${baseUrl}/#/settings`);
    await waitForText(driver, "Settings");
    return "Profile and settings loaded";
  });

  await runStep({ suite, platform, scenario: "Admin dashboard route opens for seeded/admin users or displays protected UI" }, async () => {
    await driver.get(`${baseUrl}/#/admin`);
    await waitForText(driver, "Admin");
    return "Admin route loaded";
  });
} finally {
  await driver.quit();
  writeWorkbook();
}
