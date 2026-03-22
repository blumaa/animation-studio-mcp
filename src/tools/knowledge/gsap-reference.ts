import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { registerTool } from "../../registry.js";
import { queryKnowledge } from "../../knowledge-query.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_DIR = join(__dirname, "../../knowledge/gsap");

registerTool({
  name: "gsap_reference",
  description:
    "Query GSAP documentation: methods (to/from/fromTo/set), timelines, easing functions, plugins (ScrollTrigger, MorphSVG, DrawSVG, MotionPath, SplitText, Flip, Draggable), SVG-specific techniques, and timeline patterns.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Search query (e.g., 'easing functions', 'ScrollTrigger setup', 'stagger')",
      },
      topic: {
        type: "string",
        description: "Optional topic filter: core, easing, plugins, timeline-patterns, svg-specific",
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
