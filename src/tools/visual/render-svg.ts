import { readFile } from "node:fs/promises";
import { registerTool } from "../../registry.js";
import { renderSvgToPng, getSvgDimensions } from "../../rendering/resvg-renderer.js";
import {
  createGridOverlay,
  createBoundingBoxOverlays,
  createCoordinateLabels,
} from "../../rendering/overlay.js";
import { validateScene } from "../../validation/scene-validator.js";

registerTool({
  name: "render_svg",
  description:
    "Render SVG markup to a PNG image with optional debug overlays. IMPORTANT: Use this after EVERY SVG change to visually verify your work — never deliver without rendering. Automatically runs a quick quality scan and reports off-viewport or too-small elements. Options: showGrid (coordinate grid), showBoundingBoxes (recommended for layout verification), showCoordinates (center points). Accepts inline SVG string or file path.",
  inputSchema: {
    type: "object",
    properties: {
      svg: {
        type: "string",
        description: "SVG markup string",
      },
      svgFilePath: {
        type: "string",
        description: "Path to SVG file (alternative to inline svg)",
      },
      width: {
        type: "number",
        description: "Output width in pixels (default 800)",
      },
      showGrid: {
        type: "boolean",
        description: "Show coordinate grid overlay (default false)",
      },
      showBoundingBoxes: {
        type: "boolean",
        description:
          "Show bounding boxes for elements with IDs (default false)",
      },
      showCoordinates: {
        type: "boolean",
        description:
          "Show coordinate labels on element centers (default false)",
      },
    },
    required: [],
  },
  handler: async (args) => {
    let svgString = args.svg as string | undefined;
    const svgFilePath = args.svgFilePath as string | undefined;
    const width = (args.width as number) ?? 800;
    const showGrid = (args.showGrid as boolean) ?? false;
    const showBoundingBoxes = (args.showBoundingBoxes as boolean) ?? false;
    const showCoordinates = (args.showCoordinates as boolean) ?? false;

    if (!svgString && !svgFilePath) {
      return {
        content: [
          {
            type: "text" as const,
            text: "Error: provide either 'svg' (inline markup) or 'svgFilePath'",
          },
        ],
        isError: true,
      };
    }

    if (svgFilePath && !svgString) {
      try {
        svgString = await readFile(svgFilePath, "utf-8");
      } catch (err) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error reading file: ${err instanceof Error ? err.message : String(err)}`,
            },
          ],
          isError: true,
        };
      }
    }

    // If content is HTML with embedded SVG, extract the SVG
    if (svgString && (svgString.includes("<!DOCTYPE") || svgString.includes("<html"))) {
      const svgMatch = svgString.match(/<svg[\s\S]*<\/svg>/i);
      if (svgMatch) {
        svgString = svgMatch[0];
      } else {
        return {
          content: [{ type: "text" as const, text: "Error: HTML file does not contain an SVG element" }],
          isError: true,
        };
      }
    }

    if (!svgString) {
      return {
        content: [{ type: "text" as const, text: "Error: no SVG content" }],
        isError: true,
      };
    }

    // Get SVG dimensions for overlays
    const dims = getSvgDimensions(svgString);

    // Build overlay elements
    const overlays: string[] = [];
    if (showGrid) {
      overlays.push(createGridOverlay(dims.width, dims.height));
    }
    if (showBoundingBoxes) {
      overlays.push(createBoundingBoxOverlays(svgString));
    }
    if (showCoordinates) {
      overlays.push(createCoordinateLabels(svgString));
    }

    // Inject overlays before closing </svg> tag
    let finalSvg = svgString;
    if (overlays.length > 0) {
      const overlayContent = overlays.join("\n");
      finalSvg = svgString.replace("</svg>", `${overlayContent}\n</svg>`);
    }

    try {
      const pngBuffer = renderSvgToPng(finalSvg, { width });
      const base64 = pngBuffer.toString("base64");

      // Quick validation pass — non-blocking
      let warningText = "";
      try {
        const quickResult = validateScene(svgString!, { quickMode: true });
        if (quickResult.issues.length > 0) {
          warningText =
            `\n\nQUALITY WARNINGS (${quickResult.issues.length} issue${quickResult.issues.length > 1 ? "s" : ""} — run validate_scene for full report):\n` +
            quickResult.issues
              .map((i) => `- [${i.category}] ${i.message}`)
              .join("\n");
        }
      } catch {
        // Validation is advisory — never break rendering
      }

      return {
        content: [
          {
            type: "image" as const,
            data: base64,
            mimeType: "image/png",
          },
          {
            type: "text" as const,
            text: `Rendered SVG: ${dims.width}x${dims.height} (output width: ${width}px). Overlays: ${[showGrid && "grid", showBoundingBoxes && "bounding-boxes", showCoordinates && "coordinates"].filter(Boolean).join(", ") || "none"}${warningText}`,
          },
        ],
      };
    } catch (err) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Render error: ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
        isError: true,
      };
    }
  },
});
