import sharp from "sharp";
import { registerTool } from "../../registry.js";
import { launchAnimationPage, closeBrowser } from "./playwright-utils.js";

registerTool({
  name: "storyboard",
  description:
    "Capture key frames of a GSAP animation as a storyboard filmstrip. Injects SVG and GSAP code into a headless browser, seeks the timeline to specified time points, screenshots each frame, and composes them into a horizontal strip with time labels. Use this to verify animation poses at key moments.",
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
      capturePoints: {
        type: "array",
        items: { type: "number" },
        description:
          "Array of time values in seconds to capture (e.g., [0, 0.5, 1.0, 1.5, 2.0])",
      },
      width: {
        type: "number",
        description: "Width of each frame in pixels (default 300)",
      },
      height: {
        type: "number",
        description: "Height of each frame in pixels (default 225)",
      },
    },
    required: ["svg", "gsapCode", "capturePoints"],
  },
  handler: async (args) => {
    const svg = args.svg as string;
    const gsapCode = args.gsapCode as string;
    const capturePoints = args.capturePoints as number[];
    const width = (args.width as number) ?? 300;
    const height = (args.height as number) ?? 225;

    if (capturePoints.length === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: "Error: capturePoints must contain at least one time value",
          },
        ],
        isError: true,
      };
    }

    let browser = null;
    try {
      const result = await launchAnimationPage({
        svg,
        gsapCode,
        width,
        height,
        waitForTimeline: true,
      });
      browser = result.browser;
      const { page } = result;

      const frames: Buffer[] = [];

      for (const t of capturePoints) {
        await page.evaluate(`void window.tl.seek(${t})`);
        await page.waitForTimeout(50);
        const screenshot = await page.screenshot({ type: "png" });
        frames.push(Buffer.from(screenshot));
      }

      await closeBrowser(browser);
      browser = null;

      const filmstrip = await composeFilmstrip(frames, capturePoints, width, height);
      const base64 = filmstrip.toString("base64");

      return {
        content: [
          {
            type: "image" as const,
            data: base64,
            mimeType: "image/png",
          },
          {
            type: "text" as const,
            text: `Storyboard: ${capturePoints.length} frames captured at t=${capturePoints.join("s, t=")}s. Each frame ${width}x${height}px.`,
          },
        ],
      };
    } catch (err) {
      await closeBrowser(browser);
      return {
        content: [
          {
            type: "text" as const,
            text: `Storyboard error: ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
        isError: true,
      };
    }
  },
});

async function composeFilmstrip(
  frames: Buffer[],
  timeLabels: number[],
  frameWidth: number,
  frameHeight: number
): Promise<Buffer> {
  const gap = 4;
  const labelHeight = 24;
  const totalWidth = frames.length * frameWidth + (frames.length - 1) * gap;
  const totalHeight = frameHeight + labelHeight;

  const layers: sharp.OverlayOptions[] = [];

  for (let i = 0; i < frames.length; i++) {
    const x = i * (frameWidth + gap);
    const resized = await sharp(frames[i])
      .resize(frameWidth, frameHeight, { fit: "cover" })
      .toBuffer();
    layers.push({ input: resized, left: x, top: 0 });
  }

  const labelSvg = `<svg width="${totalWidth}" height="${labelHeight}" xmlns="http://www.w3.org/2000/svg">
${timeLabels
  .map((t, i) => {
    const x = i * (frameWidth + gap) + frameWidth / 2;
    return `<text x="${x}" y="18" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold" fill="#333">t=${t}s</text>`;
  })
  .join("\n")}
</svg>`;

  layers.push({
    input: Buffer.from(labelSvg),
    left: 0,
    top: frameHeight,
  });

  return sharp({
    create: {
      width: totalWidth,
      height: totalHeight,
      channels: 4,
      background: { r: 240, g: 240, b: 240, alpha: 1 },
    },
  })
    .composite(layers)
    .png()
    .toBuffer();
}
