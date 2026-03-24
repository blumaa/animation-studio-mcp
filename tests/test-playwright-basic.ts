import { chromium } from "playwright";

async function test() {
  console.log("1. Launching browser...");
  const browser = await chromium.launch({ headless: true });

  console.log("2. Creating page...");
  const page = await browser.newPage();
  await page.setViewportSize({ width: 200, height: 200 });

  console.log("3. Setting content...");
  await page.setContent(`<html><body style="background:coral"><h1>Hello</h1></body></html>`);

  console.log("4. Taking screenshot...");
  const screenshot = await page.screenshot({ type: "png" });
  console.log(`Screenshot: ${screenshot.length} bytes`);

  console.log("5. Evaluating JS...");
  const result = await page.evaluate(() => document.title);
  console.log(`Title: "${result}"`);

  console.log("6. Closing...");
  await browser.close();
  console.log("Done!");
}

test().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
