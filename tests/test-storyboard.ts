import { chromium } from "playwright";
import sharp from "sharp";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <rect id="box" x="20" y="80" width="40" height="40" fill="coral"/>
</svg>`;

const gsapCode = `window.tl = gsap.timeline(); window.tl.to('#box', {x: 120, duration: 1, ease: 'power2.out'});`;

const html = `<!DOCTYPE html>
<html>
<head>
<style>
  * { margin: 0; padding: 0; }
  body { width: 200px; height: 200px; overflow: hidden; background: white; }
  svg { width: 100%; height: 100%; }
</style>
<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"><\/script>
</head>
<body>
${svg}
<script>
  ${gsapCode}
<\/script>
</body>
</html>`;

async function test() {
  console.log("Launching browser...");
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 200, height: 200 });

  console.log("Loading page...");
  await page.setContent(html);

  console.log("Waiting for timeline...");
  await page.waitForFunction("window.tl !== undefined", { timeout: 10000 });

  console.log("Pausing timeline...");
  await page.evaluate("window.tl.pause()");

  const capturePoints = [0, 0.5, 1.0];
  for (const t of capturePoints) {
    await page.evaluate(`window.tl.seek(${t})`);
    await page.waitForTimeout(50);
    const screenshot = await page.screenshot({ type: "png" });
    console.log(`Frame at t=${t}s: ${screenshot.length} bytes`);
  }

  await browser.close();
  console.log("Done!");
}

test().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
