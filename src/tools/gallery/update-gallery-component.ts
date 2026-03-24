import { registerTool } from "../../registry.js";
import { getActiveGallery } from "./start-gallery.js";
import { updateComponent } from "./gallery-state.js";

registerTool({
  name: "update_gallery_component",
  description:
    "Push an updated SVG for a specific component to the running gallery. The browser will live-update via SSE — the spinner on that component resolves and the version badge increments. Call this after fixing a component based on user feedback.",
  inputSchema: {
    type: "object",
    properties: {
      componentId: {
        type: "string",
        description: "ID of the component to update",
      },
      svg: {
        type: "string",
        description: "New SVG markup for the component (the inner content of the <g> element)",
      },
    },
    required: ["componentId", "svg"],
  },
  handler: async (args) => {
    const gallery = getActiveGallery();
    if (!gallery) {
      return {
        content: [
          { type: "text" as const, text: "Error: no gallery is running. Call start_gallery first." },
        ],
        isError: true,
      };
    }

    const componentId = args.componentId as string;
    const svg = args.svg as string;

    try {
      updateComponent(gallery.state, componentId, svg);
      const entry = gallery.state.components.get(componentId)!;

      return {
        content: [
          {
            type: "text" as const,
            text: `Updated "${componentId}" to v${entry.version}. Browser notified via SSE.`,
          },
        ],
      };
    } catch (err) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error: ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
        isError: true,
      };
    }
  },
});
