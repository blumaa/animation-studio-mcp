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
import "./src/tools/visual/validate-scene.js";

// Register animation motion tools (Phase 4)
import "./src/tools/visual/storyboard.js";
import "./src/tools/visual/render-animation-gif.js";
import "./src/tools/visual/timeline-diagram.js";

// Register interactive testing tools (Phase 5)
import "./src/tools/visual/check-animation-loop.js";
import "./src/tools/visual/interact-screenshot.js";
import "./src/tools/visual/assert-element-props.js";
import "./src/tools/visual/animation-smoke-test.js";
import "./src/tools/visual/preview.js";

// Register workflow tools
import "./src/tools/workflow/scene-blueprint.js";
import "./src/tools/workflow/animation-plan.js";

// Register gallery tools (Phase 6: component review)
import "./src/tools/gallery/start-gallery.js";
import "./src/tools/gallery/get-gallery-feedback.js";
import "./src/tools/gallery/update-gallery-component.js";
import "./src/tools/gallery/stop-gallery.js";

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

WORKFLOW: Always follow this order: (1) scene_blueprint to plan, (2) write SVG, (3) render_svg to verify layout, (4) validate_scene to catch issues, (5) fix and re-render, (6) animate, (7) final validate_scene before delivering. Never deliver without visual verification — render after EVERY change.

Use the knowledge tools (gsap_reference, svg_reference, animation_principles, art_style_reference, scene_planning_reference, framework_svg_reference, svg_resources) to look up techniques, best practices, and resources before writing SVG/animation code.

Use the visual tools (render_svg, inspect_element, compare_svgs, validate_scene) to see your SVG output with grid overlays, bounding boxes, and coordinate labels — so you can verify and adjust your work precisely. The validate_scene tool catches off-viewport elements, occlusion, and composition problems automatically.

Use the interactive testing tools (check_animation_loop, interact_screenshot, assert_element_props, animation_smoke_test) to verify animations work correctly at runtime — catch click-triggered bugs, loop seam jumps, and property mismatches that static validation cannot detect. Always iterate in these tools until the animation works BEFORE writing to source files.

Use the workflow tools (scene_blueprint, animation_plan) to plan scenes and animations before coding them.

Use the gallery tools (start_gallery, get_gallery_feedback, update_gallery_component, stop_gallery) for interactive component review. Start a gallery to let the user browse SVG components in isolation, submit feedback, and approve. Process feedback in a loop: get_gallery_feedback → fix component → update_gallery_component → repeat until approved.

When working with tool results, write down any important information you might need later in your response, as the original tool result may be cleared later.

When making function calls using tools that accept array or object parameters ensure those are structured using JSON.`,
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
