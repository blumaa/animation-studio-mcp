import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { registerTool } from "../../registry.js";
import { queryKnowledge } from "../../knowledge-query.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_DIR = join(__dirname, "../../knowledge/frameworks");

registerTool({
  name: "framework_svg_reference",
  description:
    "Query SVG integration best practices for frameworks: React (inline SVG, SVGR, useGSAP hook, refs, memoization), Next.js (SSR, hydration, next/image vs inline, dynamic imports), Vue, Svelte, and vanilla JS. Covers performance, accessibility, and animation cleanup patterns.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description:
          "Search query (e.g., 'React GSAP cleanup', 'Next.js SSR SVG', 'SVGR setup')",
      },
      framework: {
        type: "string",
        enum: ["react", "nextjs", "vue", "svelte", "vanilla"],
        description: "Optional framework filter",
      },
    },
    required: ["query"],
  },
  handler: async (args) => {
    const query = args.query as string;
    const framework = args.framework as string | undefined;
    const result = await queryKnowledge(KNOWLEDGE_DIR, query, framework);
    return { content: [{ type: "text", text: result }] };
  },
});
