import { chromium } from "playwright";
import GIFEncoder from "gif-encoder-2";
import sharp from "sharp";
import { registerTool } from "../../registry.js";

registerTool({
  name: "render_animation_gif",
  description:
    "Render a GSAP animation as an animated GIF. Captures frames at the specified fps across the full animation duration. Use this to review actual motion quality, timing, and easing — not just static poses. The GIF loops once by default.",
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
          "GSAP animation code. Should create a timeline assigned to `window.tl` (e.g., `window.tl = gsap.timeline(); window.tl.to(...)`)",
      },
      duration: {
        type: "number",
        description: "Total animation duration in seconds",
      },
      fps: {
        type: "number",
        description: "Frames per second (default 12, max 30)",
      },
      width: {
        type: "number",
        description: "Width in pixels (default 400)",
      },
      height: {
        type: "number",
        description: "Height in pixels (default 300)",
      },
      loop: {
        type: "boolean",
        description: "Loop the GIF (default true)",
      },
    },
    required: ["svg", "gsapCode", "duration"],
  },
  handler: async (args) => {
    const svg = args.svg as string;
    const gsapCode = args.gsapCode as string;
    const duration = args.duration as number;
    const fps = Math.min((args.fps as number) ?? 12, 30);
    const width = (args.width as number) ?? 400;
    const height = (args.height as number) ?? 300;
    const loop = (args.loop as boolean) ?? true;

    const totalFrames = Math.ceil(duration * fps);

    if (totalFrames > 300) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error: too many frames (${totalFrames}). Reduce duration or fps. Max ~300 frames (e.g., 10s at 30fps).`,
          },
        ],
        isError: true,
      };
    }

    const html = buildHtml(svg, gsapCode, width, height);

    let browser;
    try {
      browser = await chromium.launch({ headless: true });
      const page = await browser.newPage();
      await page.setViewportSize({ width, height });
      await page.setContent(html, { waitUntil: "networkidle" });

      await page.waitForFunction("window.tl !== undefined", { timeout: 10000 });
      await page.evaluate("void window.tl.pause()");

      // Create GIF encoder
      const encoder = new GIFEncoder(width, height);
      encoder.setDelay(Math.round(1000 / fps));
      encoder.setRepeat(loop ? 0 : -1);
      encoder.setQuality(10);
      encoder.start();

      // Capture frames
      for (let i = 0; i <= totalFrames; i++) {
        const t = (i / totalFrames) * duration;
        await page.evaluate(`void window.tl.seek(${t})`);
        await page.waitForTimeout(16); // Wait one frame for render

        const screenshot = await page.screenshot({ type: "png" });

        // Convert PNG to raw RGBA for GIF encoder
        const { data } = await sharp(Buffer.from(screenshot))
          .resize(width, height, { fit: "cover" })
          .ensureAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });

        encoder.addFrame(data as unknown as CanvasRenderingContext2D);
      }

      encoder.finish();
      await browser.close();
      browser = null;

      const gifBuffer = encoder.out.getData();
      const base64 = gifBuffer.toString("base64");

      return {
        content: [
          {
            type: "image" as const,
            data: base64,
            mimeType: "image/gif",
          },
          {
            type: "text" as const,
            text: `Animated GIF: ${totalFrames + 1} frames, ${duration}s at ${fps}fps, ${width}x${height}px, ${(gifBuffer.length / 1024).toFixed(0)}KB`,
          },
        ],
      };
    } catch (err) {
      if (browser) await browser.close();
      return {
        content: [
          {
            type: "text" as const,
            text: `GIF render error: ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
        isError: true,
      };
    }
  },
});

function buildHtml(
  svg: string,
  gsapCode: string,
  width: number,
  height: number
): string {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  * { margin: 0; padding: 0; }
  body { width: ${width}px; height: ${height}px; overflow: hidden; background: white; }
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
}
