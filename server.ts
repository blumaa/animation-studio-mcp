#!/usr/bin/env bun
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { listTools, callTool, registerTool } from "./src/registry.js";

// Register knowledge tools (each file calls registerTool on import)
import "./src/tools/knowledge/gsap-reference.js";
import "./src/tools/knowledge/svg-reference.js";
import "./src/tools/knowledge/animation-principles.js";
import "./src/tools/knowledge/art-styles.js";
import "./src/tools/knowledge/scene-planning.js";
import "./src/tools/knowledge/framework-svg.js";
import "./src/tools/knowledge/svg-resources.js";

// Register visual tools
import "./src/tools/visual/render-svg.js";
import "./src/tools/visual/inspect-element.js";
import "./src/tools/visual/compare-svgs.js";

// Register animation motion tools (Phase 4)
import "./src/tools/visual/storyboard.js";
import "./src/tools/visual/render-animation-gif.js";
import "./src/tools/visual/timeline-diagram.js";

// Register workflow tools
import "./src/tools/workflow/scene-blueprint.js";
import "./src/tools/workflow/animation-plan.js";

// Register utility tools
registerTool({
  name: "ping",
  description: "Test that the Animation Studio MCP server is running",
  inputSchema: {
    type: "object",
    properties: {},
    required: [],
  },
  handler: async () => ({
    content: [
      {
        type: "text",
        text: "Animation Studio MCP is running! Tools available: " +
          listTools()
            .map((t) => t.name)
            .join(", "),
      },
    ],
  }),
});

// Initialize MCP server
const server = new Server(
  { name: "animation-studio", version: "0.1.0" },
  {
    capabilities: { tools: {} },
    instructions: `Animation Studio MCP — gives you knowledge and visual tools for SVG illustration and GSAP animation.

Use the knowledge tools (gsap_reference, svg_reference, animation_principles, art_style_reference, scene_planning_reference, framework_svg_reference, svg_resources) to look up techniques, best practices, and resources before writing SVG/animation code.

Use the visual tools (render_svg, inspect_element, compare_svgs) to see your SVG output with grid overlays, bounding boxes, and coordinate labels — so you can verify and adjust your work precisely.

Use the workflow tools (scene_blueprint, animation_plan) to plan scenes and animations before coding them.`,
  }
);

// Register MCP request handlers
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: listTools(),
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const args = (req.params.arguments ?? {}) as Record<string, unknown>;
  return await callTool(req.params.name, args);
});

// Handle graceful shutdown
const shutdown = () => {
  process.exit(0);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

process.on("unhandledRejection", (err) => {
  process.stderr.write(`animation-studio: unhandled rejection: ${err}\n`);
});
process.on("uncaughtException", (err) => {
  process.stderr.write(`animation-studio: uncaught exception: ${err}\n`);
});

// Connect via stdio
await server.connect(new StdioServerTransport());
