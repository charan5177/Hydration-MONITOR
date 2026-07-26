import { loadResults, writeWorkbook } from "../lib/reporter.js";

const results = loadResults();
writeWorkbook(results);

const passed = results.filter((result) => result.status === "PASSED").length;
const failed = results.filter((result) => result.status === "FAILED").length;

console.log(`Selenium report generated: ${passed} passed, ${failed} failed, ${results.length} total.`);

if (failed > 0) {
  process.exitCode = 1;
}
