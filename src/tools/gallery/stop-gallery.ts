import { registerTool } from "../../registry.js";
import { getActiveGallery, setActiveGallery } from "./start-gallery.js";

registerTool({
  name: "stop_gallery",
  description:
    "Stop the running component gallery server and clean up. Call this after the user has approved all components via Final Review, or when you want to end the gallery session.",
  inputSchema: {
    type: "object",
    properties: {},
  },
  handler: async () => {
    const gallery = getActiveGallery();
    if (!gallery) {
      return {
        content: [
          { type: "text" as const, text: "No gallery is running." },
        ],
      };
    }

    gallery.stop();
    setActiveGallery(null);

    return {
      content: [
        {
          type: "text" as const,
          text: "Gallery server stopped.",
        },
      ],
    };
  },
});
