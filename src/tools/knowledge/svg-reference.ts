import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { registerTool } from "../../registry.js";
import { queryKnowledge } from "../../knowledge-query.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_DIR = join(__dirname, "../../knowledge/svg");

registerTool({
  name: "svg_reference",
  description:
    "Query SVG specification reference: elements (shapes, text, gradients, filters, clipping), attributes (presentation, geometry, stroke), transforms (coordinate systems, transform-origin), path commands (M/L/C/S/Q/A/Z), and filter primitives.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Search query (e.g., 'path arc command', 'clipPath', 'viewBox')",
      },
      topic: {
        type: "string",
        description: "Optional topic filter: elements, attributes, transforms, paths, filters",
      },
    },
    required: ["query"],
  },
  handler: async (args) => {
    const query = args.query as string;
    const topic = args.topic as string | undefined;
    const result = await queryKnowledge(KNOWLEDGE_DIR, query, topic);
    return { content: [{ type: "text", text: result }] };
  },
});
