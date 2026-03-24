import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { registerTool } from "../../registry.js";
import { queryKnowledge } from "../../knowledge-query.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_DIR = join(__dirname, "../../knowledge/scene");
const WORKFLOW_DIR = join(__dirname, "../../knowledge/workflow");

registerTool({
  name: "scene_planning_reference",
  description:
    "Query scene planning and workflow reference: how to organize SVGs into animatable layers (background/midground/foreground), parallax layers, interactive hotspots, z-ordering, group hierarchy, naming conventions, AND the iterative animation workflow (tool usage order, quality checklist, common mistakes to avoid).",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Search query (e.g., 'layer structure', 'naming conventions', 'parallax')",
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
