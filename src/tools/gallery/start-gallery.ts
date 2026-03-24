import { readFile } from "node:fs/promises";
import { registerTool } from "../../registry.js";
import { createGalleryServer, type GalleryServer } from "./gallery-server.js";

// Singleton — only one gallery can run at a time
let activeGallery: GalleryServer | null = null;

export function getActiveGallery(): GalleryServer | null {
  return activeGallery;
}

export function setActiveGallery(gallery: GalleryServer | null): void {
  activeGallery = gallery;
}

registerTool({
  name: "start_gallery",
  description:
    "Start an interactive component gallery for reviewing SVG components. Spins up a local web server with a Storybook-style UI where the user can browse each SVG component in isolation, submit feedback, and approve. Returns the URL to open in a browser. Only one gallery can run at a time.",
  inputSchema: {
    type: "object",
    properties: {
      svg: {
        type: "string",
        description: "SVG markup string",
      },
      svgFilePath: {
        type: "string",
        description: "Path to SVG file (alternative to inline svg)",
      },
    },
  },
  handler: async (args) => {
    let svgString = args.svg as string | undefined;
    const svgFilePath = args.svgFilePath as string | undefined;

    if (!svgString && !svgFilePath) {
      return {
        content: [
          { type: "text" as const, text: "Error: provide either 'svg' or 'svgFilePath'" },
        ],
        isError: true,
      };
    }

    if (svgFilePath && !svgString) {
      try {
        svgString = await readFile(svgFilePath, "utf-8");
      } catch (err) {
        return {
          content: [
            { type: "text" as const, text: `Error reading file: ${err instanceof Error ? err.message : String(err)}` },
          ],
          isError: true,
        };
      }
    }

    if (!svgString) {
      return {
        content: [{ type: "text" as const, text: "Error: no SVG content" }],
        isError: true,
      };
    }

    // Stop existing gallery if running
    if (activeGallery) {
      activeGallery.stop();
      activeGallery = null;
    }

    try {
      activeGallery = await createGalleryServer(svgString, svgFilePath);

      const componentIds = Array.from(activeGallery.state.components.keys());

      return {
        content: [
          {
            type: "text" as const,
            text: `Component gallery running at http://localhost:${activeGallery.port}/\n\nComponents found:\n${componentIds.map((id) => `- ${id}`).join("\n")}\n\nOpen the URL to review components and submit feedback.\nUse get_gallery_feedback to wait for user feedback.\nUse update_gallery_component to push fixes.\nUse stop_gallery when done.`,
          },
        ],
      };
    } catch (err) {
      return {
        content: [
          { type: "text" as const, text: `Error starting gallery: ${err instanceof Error ? err.message : String(err)}` },
        ],
        isError: true,
      };
    }
  },
});
