import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

export { By, until };

export async function buildChromeDriver({ mobile = false } = {}) {
  const options = new chrome.Options();
  options.addArguments("--headless=new");
  options.addArguments("--disable-dev-shm-usage");
  options.addArguments("--no-sandbox");
  options.addArguments("--window-size=1440,1000");

  if (mobile) {
    options.setMobileEmulation({
      deviceMetrics: { width: 390, height: 844, pixelRatio: 3 },
      userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36"
    });
  }

  return new Builder()
    .forBrowser("chrome")
    .setChromeOptions(options)
    .build();
}

export async function waitForText(driver, text, timeout = 12000) {
  const xpath = `//*[contains(normalize-space(.), ${JSON.stringify(text)})]`;
  await driver.wait(until.elementLocated(By.xpath(xpath)), timeout);
}

export async function fillByPlaceholder(driver, placeholder, value) {
  const input = await driver.wait(until.elementLocated(By.css(`input[placeholder="${placeholder}"]`)), 10000);
  await input.clear();
  await input.sendKeys(value);
}

export async function clickByText(driver, text) {
  const xpath = `//button[contains(normalize-space(.), ${JSON.stringify(text)})] | //a[contains(normalize-space(.), ${JSON.stringify(text)})]`;
  const element = await driver.wait(until.elementLocated(By.xpath(xpath)), 10000);
  await driver.wait(until.elementIsVisible(element), 10000);
  await element.click();
}
