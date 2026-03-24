import { chromium } from "playwright";

const html = `<!DOCTYPE html>
<html>
<head>
<style>
  * { margin: 0; padding: 0; }
  body { width: 200px; height: 200px; background: white; }
  svg { width: 100%; height: 100%; }
</style>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <rect id="box" x="20" y="80" width="40" height="40" fill="coral"/>
</svg>
<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"></script>
<script>
  window.tl = gsap.timeline();
  window.tl.to('#box', {x: 120, duration: 1, ease: 'power2.out'});
</script>
</body>
</html>`;

async function test() {
  console.log("1. Launch...");
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 200, height: 200 });

  console.log("2. setContent (networkidle)...");
  await page.setContent(html, { waitUntil: "networkidle" });

  console.log("3. Check GSAP...");
  const hasGsap = await page.evaluate("typeof gsap !== 'undefined'");
  console.log(`   gsap: ${hasGsap}`);

  console.log("4. Pause (void)...");
  await page.evaluate("void window.tl.pause()");
  console.log("   paused!");

  console.log("5. Seek + screenshot...");
  for (const t of [0, 0.5, 1.0]) {
    await page.evaluate(`void window.tl.seek(${t})`);
    await page.waitForTimeout(50);
    const s = await page.screenshot({ type: "png" });
    console.log(`   t=${t}: ${s.length} bytes`);
  }

  await browser.close();
  console.log("Done!");
}

test().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
