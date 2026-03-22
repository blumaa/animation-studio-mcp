import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { registerTool } from "../../registry.js";
import { queryKnowledge } from "../../knowledge-query.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_DIR = join(__dirname, "../../knowledge/styles");

registerTool({
  name: "art_style_reference",
  description:
    "Query art style references for SVG illustration: how styles like Picasso/Cubism, UPA, Bauhaus, Hanna-Barbera, Art Nouveau, Ukiyo-e translate to SVG primitives. Also covers color theory (palettes, harmony, contrast) and character design (shape language, simplification, expressions).",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description:
          "Search query (e.g., 'Picasso style SVG', 'color palette', 'character shape language')",
      },
    },
    required: ["query"],
  },
  handler: async (args) => {
    const query = args.query as string;
    const result = await queryKnowledge(KNOWLEDGE_DIR, query);
    return { content: [{ type: "text", text: result }] };
  },
});
