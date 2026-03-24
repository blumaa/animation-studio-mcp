import { readFile } from "node:fs/promises";
import { XMLParser, XMLBuilder } from "fast-xml-parser";
import { registerTool } from "../../registry.js";
import { renderSvgToPng, getSvgDimensions } from "../../rendering/resvg-renderer.js";

registerTool({
  name: "inspect_element",
  description:
    "Isolate and render a specific SVG element by ID. Returns the element rendered solo with its bounding box, plus a text description of its attributes, transform chain, and position. Use this when an element looks wrong in the full scene — inspect it solo to see its exact shape and position. Especially useful for checking if accessories (hats, helmets, masks) are obscuring character features, or if small elements are actually visible.",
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
      elementId: {
        type: "string",
        description: "ID of the element to inspect",
      },
    },
    required: ["elementId"],
  },
  handler: async (args) => {
    let svgString = args.svg as string | undefined;
    const svgFilePath = args.svgFilePath as string | undefined;
    const elementId = args.elementId as string;

    if (!svgString && !svgFilePath) {
      return {
        content: [
          {
            type: "text" as const,
            text: "Error: provide either 'svg' or 'svgFilePath'",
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

    // Parse the SVG
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "@_",
      preserveOrder: true,
      trimValues: false,
    });

    let parsed;
    try {
      parsed = parser.parse(svgString);
    } catch {
      return {
        content: [
          { type: "text" as const, text: "Error: could not parse SVG XML" },
        ],
        isError: true,
      };
    }

    // Find the element with the target ID
    const result = findElementById(parsed, elementId);

    if (!result) {
      // List available IDs for helpful error
      const ids = findAllIds(parsed);
      return {
        content: [
          {
            type: "text" as const,
            text: `Element with id="${elementId}" not found. Available IDs: ${ids.length > 0 ? ids.join(", ") : "none"}`,
          },
        ],
        isError: true,
      };
    }

    // Extract attributes for description
    const attrs = extractAttributes(result.element);
    const attrDescription = Object.entries(attrs)
      .map(([k, v]) => `  ${k}: ${v}`)
      .join("\n");

    // Get original SVG dimensions for viewBox context
    const dims = getSvgDimensions(svgString);

    // Build a standalone SVG with just this element + any defs
    const defsContent = extractDefs(svgString);
    const builder = new XMLBuilder({
      ignoreAttributes: false,
      attributeNamePrefix: "@_",
      preserveOrder: true,
    });
    const elementMarkup = builder.build([result.element]);

    // Add a bounding box overlay
    const bboxOverlay = attrs.x !== undefined || attrs.cx !== undefined
      ? buildBboxOverlay(attrs)
      : "";

    const isolatedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dims.width} ${dims.height}">
${defsContent}
<rect width="100%" height="100%" fill="white" opacity="0.95"/>
${elementMarkup}
${bboxOverlay}
</svg>`;

    try {
      const pngBuffer = renderSvgToPng(isolatedSvg, { width: 600 });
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
            text: `Element #${elementId}\nTag: ${result.tagName}\nAttributes:\n${attrDescription}`,
          },
        ],
      };
    } catch (err) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Render error: ${err instanceof Error ? err.message : String(err)}\n\nElement attributes:\n${attrDescription}`,
          },
        ],
        isError: true,
      };
    }
  },
});

function findElementById(
  nodes: unknown,
  targetId: string
): { element: Record<string, unknown>; tagName: string } | null {
  if (!Array.isArray(nodes)) return null;

  for (const node of nodes) {
    if (typeof node !== "object" || node === null) continue;
    const obj = node as Record<string, unknown>;

    for (const key of Object.keys(obj)) {
      if (key === ":@") {
        // Check attributes
        const attrs = obj[":@"] as Record<string, unknown> | undefined;
        if (attrs && attrs["@_id"] === targetId) {
          return { element: obj, tagName: findTagName(obj) };
        }
      } else if (key !== ":@" && key !== "#text") {
        // Recurse into child elements
        const children = obj[key];
        if (Array.isArray(children)) {
          const found = findElementById(children, targetId);
          if (found) return found;
        }
      }
    }
  }
  return null;
}

function findTagName(node: Record<string, unknown>): string {
  for (const key of Object.keys(node)) {
    if (key !== ":@" && key !== "#text") return key;
  }
  return "unknown";
}

function findAllIds(nodes: unknown): string[] {
  const ids: string[] = [];
  if (!Array.isArray(nodes)) return ids;

  for (const node of nodes) {
    if (typeof node !== "object" || node === null) continue;
    const obj = node as Record<string, unknown>;

    const attrs = obj[":@"] as Record<string, unknown> | undefined;
    if (attrs && typeof attrs["@_id"] === "string") {
      ids.push(attrs["@_id"]);
    }

    for (const key of Object.keys(obj)) {
      if (key !== ":@" && key !== "#text") {
        const children = obj[key];
        if (Array.isArray(children)) {
          ids.push(...findAllIds(children));
        }
      }
    }
  }
  return ids;
}

function extractAttributes(
  element: Record<string, unknown>
): Record<string, string> {
  const attrs = element[":@"] as Record<string, unknown> | undefined;
  if (!attrs) return {};

  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(attrs)) {
    result[key.replace("@_", "")] = String(value);
  }
  return result;
}

function extractDefs(svgString: string): string {
  const defsMatch = svgString.match(/<defs[\s\S]*?<\/defs>/gi);
  return defsMatch ? defsMatch.join("\n") : "";
}

function buildBboxOverlay(attrs: Record<string, string>): string {
  let x = 0, y = 0, w = 0, h = 0;

  if (attrs.x !== undefined) {
    x = parseFloat(attrs.x) || 0;
    y = parseFloat(attrs.y) || 0;
    w = parseFloat(attrs.width) || 0;
    h = parseFloat(attrs.height) || 0;
  } else if (attrs.cx !== undefined) {
    const cx = parseFloat(attrs.cx) || 0;
    const cy = parseFloat(attrs.cy) || 0;
    const r = parseFloat(attrs.r) || parseFloat(attrs.rx) || 0;
    const ry = parseFloat(attrs.ry) || r;
    x = cx - r;
    y = cy - ry;
    w = r * 2;
    h = ry * 2;
  }

  if (w === 0 && h === 0) return "";

  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="red" stroke-width="1.5" stroke-dasharray="4,3" pointer-events="none"/>`;
}
