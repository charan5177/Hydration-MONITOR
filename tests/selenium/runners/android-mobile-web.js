import axios from "axios";
import { buildChromeDriver, clickByText, fillByPlaceholder, waitForText } from "../lib/browser.js";
import { resetResults, runStep, writeWorkbook } from "../lib/reporter.js";

const baseUrl = process.env.E2E_BASE_URL || "http://127.0.0.1:5002";
const email = process.env.E2E_MOBILE_EMAIL || `selenium.android.${Date.now()}@example.com`;
const password = process.env.E2E_PASSWORD || "Password@12345";
const suite = "Android Mobile Web E2E";
const platform = "Chrome Android Emulation";

if (process.env.APPEND_REPORTS !== "1") resetResults();
const driver = await buildChromeDriver({ mobile: true });

try {
  await runStep({ suite, platform, scenario: "Mobile API health check" }, async () => {
    const { data } = await axios.get(`${baseUrl}/health`, { timeout: 10000 });
    if (data.database !== "connected") throw new Error(`Database not connected: ${JSON.stringify(data)}`);
    return "API ready for mobile flow";
  });

  await runStep({ suite, platform, scenario: "Android-sized register flow" }, async () => {
    await driver.get(`${baseUrl}/#/register`);
    await fillByPlaceholder(driver, "Full name", "Android Selenium User");
    await fillByPlaceholder(driver, "Email", email);
    await fillByPlaceholder(driver, "Password (min 8 characters)", password);
    await clickByText(driver, "Register & Continue");
    await waitForText(driver, "Hydration Dashboard");
    return `Mobile account registered ${email}`;
  });

  await runStep({ suite, platform, scenario: "Mobile dashboard and navigation render without overflow failure" }, async () => {
    await waitForText(driver, "Daily Goal");
    await driver.get(`${baseUrl}/#/track`);
    await waitForText(driver, "Water Intake Tracker");
    await driver.get(`${baseUrl}/#/analytics`);
    await waitForText(driver, "Analytics");
    return "Mobile dashboard, tracking, and analytics loaded";
  });
} finally {
  await driver.quit();
  writeWorkbook();
}
