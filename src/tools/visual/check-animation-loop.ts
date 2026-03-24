import sharp from "sharp";
import { registerTool } from "../../registry.js";
import { launchAnimationPage, closeBrowser } from "./playwright-utils.js";

registerTool({
  name: "check_animation_loop",
  description:
    "Capture the first and last frames of a GSAP timeline and compare them pixel-by-pixel. Returns a side-by-side image of both frames plus a diff percentage and PASS/FAIL verdict. Use this to verify seamless looping animations — catches loop seam jumps that storyboard frames miss.",
  inputSchema: {
    type: "object",
    properties: {
      svg: {
        type: "string",
        description: "SVG markup string",
      },
      gsapCode: {
        type: "string",
        description:
          "GSAP animation code. Should create a timeline assigned to `window.tl`",
      },
      htmlFilePath: {
        type: "string",
        description: "Path to HTML file (alternative to svg+gsapCode)",
      },
      duration: {
        type: "number",
        description: "Animation duration in seconds (captures frame at t=0 and t=duration)",
      },
      width: {
        type: "number",
        description: "Viewport width in pixels (default 400)",
      },
      height: {
        type: "number",
        description: "Viewport height in pixels (default 300)",
      },
      tolerance: {
        type: "number",
        description:
          "Max allowed diff percentage for PASS (default 2.0). Higher = more lenient.",
      },
    },
    required: ["duration"],
  },
  handler: async (args) => {
    const duration = args.duration as number;
    const width = (args.width as number) ?? 400;
    const height = (args.height as number) ?? 300;
    const tolerance = (args.tolerance as number) ?? 2.0;

    let browser = null;
    try {
      const result = await launchAnimationPage({
        svg: args.svg as string | undefined,
        gsapCode: args.gsapCode as string | undefined,
        htmlFilePath: args.htmlFilePath as string | undefined,
        width,
        height,
        waitForTimeline: true,
      });
      browser = result.browser;
      const { page } = result;

      // Detect random() usage in scripts
      const usesRandom = await page.evaluate(() => {
        const scripts = document.querySelectorAll("script");
        for (const s of scripts) {
          if (s.textContent && s.textContent.includes("random(")) return true;
        }
        return false;
      });

      // Seek helper — tries window.tl first, then gsap.globalTimeline
      const seek = async (time: number) => {
        await page.evaluate((t: number) => {
          const tl = (window as any).tl || (window as any).gsap?.globalTimeline;
          if (!tl) throw new Error('No timeline found: assign your timeline to window.tl, or ensure GSAP is loaded globally');
          tl.pause();
          tl.seek(t);
        }, time);
      };

      // Capture first frame at t=0
      await seek(0);
      await page.waitForTimeout(50);
      const firstScreenshot = await page.screenshot({ type: "png" });
      const firstBuf = Buffer.from(firstScreenshot);

      // Capture last frame at t=duration
      await seek(duration);
      await page.waitForTimeout(50);
      const lastScreenshot = await page.screenshot({ type: "png" });
      const lastBuf = Buffer.from(lastScreenshot);

      await closeBrowser(browser);
      browser = null;

      // Extract raw pixel data for comparison
      const firstRaw = await sharp(firstBuf)
        .resize(width, height, { fit: "cover" })
        .ensureAlpha()
        .raw()
        .toBuffer();

      const lastRaw = await sharp(lastBuf)
        .resize(width, height, { fit: "cover" })
        .ensureAlpha()
        .raw()
        .toBuffer();

      // Pixel-by-pixel comparison
      const totalPixels = width * height;
      let diffPixels = 0;
      const colorThreshold = 30; // per-pixel RGB distance threshold

      for (let i = 0; i < totalPixels; i++) {
        const offset = i * 4;
        const dr = Math.abs(firstRaw[offset] - lastRaw[offset]);
        const dg = Math.abs(firstRaw[offset + 1] - lastRaw[offset + 1]);
        const db = Math.abs(firstRaw[offset + 2] - lastRaw[offset + 2]);
        if (dr + dg + db > colorThreshold) {
          diffPixels++;
        }
      }

      const diffPercent = (diffPixels / totalPixels) * 100;
      const passed = diffPercent <= tolerance;

      // Compose side-by-side comparison
      const gap = 4;
      const labelHeight = 24;
      const totalWidth = width * 2 + gap;
      const totalHeight = height + labelHeight;

      const firstResized = await sharp(firstBuf)
        .resize(width, height, { fit: "cover" })
        .toBuffer();
      const lastResized = await sharp(lastBuf)
        .resize(width, height, { fit: "cover" })
        .toBuffer();

      const labelSvg = `<svg width="${totalWidth}" height="${labelHeight}" xmlns="http://www.w3.org/2000/svg">
<text x="${width / 2}" y="18" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold" fill="#333">t=0s (first)</text>
<text x="${width + gap + width / 2}" y="18" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold" fill="#333">t=${duration}s (last)</text>
</svg>`;

      const comparison = await sharp({
        create: {
          width: totalWidth,
          height: totalHeight,
          channels: 4,
          background: { r: 240, g: 240, b: 240, alpha: 1 },
        },
      })
        .composite([
          { input: firstResized, left: 0, top: 0 },
          { input: lastResized, left: width + gap, top: 0 },
          { input: Buffer.from(labelSvg), left: 0, top: height },
        ])
        .png()
        .toBuffer();

      const verdict = passed ? "PASS" : "FAIL";
      const base64 = comparison.toString("base64");

      return {
        content: [
          {
            type: "image" as const,
            data: base64,
            mimeType: "image/png",
          },
          {
            type: "text" as const,
            text: `Loop check: ${verdict}\nDiff: ${diffPercent.toFixed(2)}% (${diffPixels}/${totalPixels} pixels differ)\nTolerance: ${tolerance}%\nFrames compared: t=0s vs t=${duration}s at ${width}x${height}px${usesRandom ? "\n\nNote: Scene uses random() values — first/last frames may differ by design." : ""}`,
          },
        ],
      };
    } catch (err) {
      await closeBrowser(browser);
      return {
        content: [
          {
            type: "text" as const,
            text: `Loop check error: ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
        isError: true,
      };
    }
  },
});
