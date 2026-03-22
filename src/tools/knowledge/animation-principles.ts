import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { registerTool } from "../../registry.js";
import { queryKnowledge } from "../../knowledge-query.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_DIR = join(__dirname, "../../knowledge/principles");

registerTool({
  name: "animation_principles",
  description:
    "Query animation principles: the 12 Disney principles (squash & stretch, anticipation, staging, etc.), timing charts, duration guidelines, keyframe thinking, and how to plan animations before coding.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description:
          "Search query (e.g., 'squash and stretch', 'timing duration', 'keyframe planning')",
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
