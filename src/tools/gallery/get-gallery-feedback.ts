import { registerTool } from "../../registry.js";
import { getActiveGallery } from "./start-gallery.js";
import { popFeedback, type FeedbackItem } from "./gallery-state.js";

registerTool({
  name: "get_gallery_feedback",
  description:
    "Wait for and retrieve the next feedback item from the component gallery. Blocks (long-polls) until the user submits feedback or clicks Final Approval. Returns either a feedback item { componentId, feedback } or { approved: true } when the user approves all components.",
  inputSchema: {
    type: "object",
    properties: {
      timeout: {
        type: "number",
        description: "Max seconds to wait for feedback (default 300 = 5 min)",
      },
    },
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

    const timeout = ((args.timeout as number) ?? 300) * 1000;
    const state = gallery.state;

    // If already approved, return immediately
    if (state.approved) {
      return {
        content: [
          { type: "text" as const, text: JSON.stringify({ approved: true }) },
        ],
      };
    }

    // Check for queued feedback first
    const immediate = popFeedback(state);
    if (immediate) {
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(immediate),
          },
        ],
      };
    }

    // Long-poll: wait for feedback or approval
    const result = await new Promise<FeedbackItem | null>((resolve) => {
      state.waitingResolve = resolve;

      // Timeout
      setTimeout(() => {
        if (state.waitingResolve === resolve) {
          state.waitingResolve = null;
          resolve(null);
        }
      }, timeout);
    });

    if (result === null) {
      if (state.approved) {
        return {
          content: [
            { type: "text" as const, text: JSON.stringify({ approved: true }) },
          ],
        };
      }
      return {
        content: [
          { type: "text" as const, text: JSON.stringify({ timeout: true, message: "No feedback received within timeout period" }) },
        ],
      };
    }

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(result),
        },
      ],
    };
  },
});
