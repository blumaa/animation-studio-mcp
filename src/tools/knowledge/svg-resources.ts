import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { registerTool } from "../../registry.js";
import { queryKnowledge } from "../../knowledge-query.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_DIR = join(__dirname, "../../knowledge/resources");

registerTool({
  name: "svg_resources",
  description:
    "Query SVG ecosystem resources: free SVG sources (SVG Repo, Undraw, OpenClipart), optimization tools (SVGOMG, SVGO CLI), icon libraries (Lucide, Phosphor, Heroicons, Tabler), and community resources (tutorials, inspiration, key people in SVG animation).",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Search query (e.g., 'free SVG icons', 'optimize SVG', 'GSAP community')",
      },
      category: {
        type: "string",
        enum: ["free-svgs", "optimization", "icon-libraries", "community"],
        description: "Optional category filter",
      },
    },
    required: ["query"],
  },
  handler: async (args) => {
    const query = args.query as string;
    const category = args.category as string | undefined;
    const result = await queryKnowledge(KNOWLEDGE_DIR, query, category);
    return { content: [{ type: "text", text: result }] };
  },
});
