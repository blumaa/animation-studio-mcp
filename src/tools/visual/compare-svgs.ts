import { registerTool } from "../../registry.js";
import { renderSvgToPng } from "../../rendering/resvg-renderer.js";
import { composeSideBySide, composeOverlay } from "../../rendering/compositor.js";

registerTool({
  name: "compare_svgs",
  description:
    "Compare two SVG states visually. Renders both SVGs and composes them either side-by-side (with 'Before'/'After' labels) or as a semi-transparent overlay to see exactly what changed. Useful for verifying edits.",
  inputSchema: {
    type: "object",
    properties: {
      svgBefore: {
        type: "string",
        description: "First SVG markup (before state)",
      },
      svgAfter: {
        type: "string",
        description: "Second SVG markup (after state)",
      },
      mode: {
        type: "string",
        enum: ["side-by-side", "overlay"],
        description: "Comparison mode (default: side-by-side)",
      },
      width: {
        type: "number",
        description: "Width of each rendered SVG in pixels (default 400)",
      },
    },
    required: ["svgBefore", "svgAfter"],
  },
  handler: async (args) => {
    const svgBefore = args.svgBefore as string;
    const svgAfter = args.svgAfter as string;
    const mode = (args.mode as string) ?? "side-by-side";
    const width = (args.width as number) ?? 400;

    try {
      const beforePng = renderSvgToPng(svgBefore, { width });
      const afterPng = renderSvgToPng(svgAfter, { width });

      let resultPng: Buffer;

      if (mode === "overlay") {
        resultPng = await composeOverlay(beforePng, afterPng, 0.5);
      } else {
        resultPng = await composeSideBySide(beforePng, afterPng, {
          left: "Before",
          right: "After",
        });
      }

      const base64 = resultPng.toString("base64");

      return {
        content: [
          {
            type: "image" as const,
            data: base64,
            mimeType: "image/png",
          },
          {
            type: "text" as const,
            text: `SVG comparison (${mode}): each panel ${width}px wide`,
          },
        ],
      };
    } catch (err) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Compare error: ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
        isError: true,
      };
    }
  },
});
