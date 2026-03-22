import { readFile } from "node:fs/promises";
import { registerTool } from "../../registry.js";
import { renderSvgToPng, getSvgDimensions } from "../../rendering/resvg-renderer.js";
import {
  createGridOverlay,
  createBoundingBoxOverlays,
  createCoordinateLabels,
} from "../../rendering/overlay.js";

registerTool({
  name: "render_svg",
  description:
    "Render SVG markup to a PNG image with optional debug overlays. Use this to visually verify SVG output. Options: showGrid (coordinate grid), showBoundingBoxes (element bounds with IDs), showCoordinates (center points). Accepts inline SVG string or file path.",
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

      return {
        content: [
          {
            type: "image" as const,
            data: base64,
            mimeType: "image/png",
          },
          {
            type: "text" as const,
            text: `Rendered SVG: ${dims.width}x${dims.height} (output width: ${width}px). Overlays: ${[showGrid && "grid", showBoundingBoxes && "bounding-boxes", showCoordinates && "coordinates"].filter(Boolean).join(", ") || "none"}`,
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
