import { Hono } from "hono";
import { cors } from "hono/cors";
import { writeFile } from "node:fs/promises";
import {
  createGalleryState,
  submitFeedback,
  popFeedback,
  updateComponent,
  approveComponent,
  approveAll,
  type GalleryState,
  type FeedbackItem,
} from "./gallery-state.js";
import { galleryHtml } from "./gallery-ui.js";
import { createChatState, mountChatRoutes, chatPanelHtml, type ChatState } from "../shared/chat.js";

export type GalleryServer = {
  port: number;
  state: GalleryState;
  chat: ChatState;
  stop: () => void;
};

export async function createGalleryServer(
  svgString: string,
  sourcePath?: string
): Promise<GalleryServer> {
  const state = createGalleryState(svgString, sourcePath);
  const chat = createChatState();
  const app = new Hono();

  app.use("*", cors());

  // Mount chat POST route (for preview compatibility)
  mountChatRoutes(app, chat);

  // Serve the UI
  app.get("/", (c) => {
    return c.html(galleryHtml());
  });

  // Get full scene SVG
  app.get("/api/scene", (c) => {
    return c.json({ svg: state.fullSvg });
  });

  // Get all components
  app.get("/api/components", (c) => {
    const components = Array.from(state.components.values()).map((entry) => ({
      id: entry.id,
      svg: entry.svg,
      defs: entry.defs,
      viewBox: entry.viewBox,
      version: entry.version,
      status: entry.status,
    }));
    return c.json({ components });
  });

  // Submit feedback (from browser)
  app.post("/api/feedback", async (c) => {
    const body = await c.req.json();
    const { componentId, feedback } = body;

    try {
      submitFeedback(state, componentId, feedback);
      return c.json({ queued: true });
    } catch (err) {
      return c.json(
        { error: err instanceof Error ? err.message : String(err) },
        400
      );
    }
  });

  // Poll for feedback (Claude calls this)
  app.get("/api/feedback", (c) => {
    // If approved, return immediately
    if (state.approved) {
      return c.json({ approved: true });
    }

    // If there's queued feedback, return it
    const item = popFeedback(state);
    if (item) {
      return c.json(item);
    }

    // Nothing pending, return empty
    return c.json({ pending: true, queueLength: 0 });
  });

  // Update a component (Claude calls this after fixing)
  app.put("/api/components/:id", async (c) => {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { svg } = body;

    try {
      updateComponent(state, id, svg);
      const entry = state.components.get(id)!;
      return c.json({ version: entry.version, status: entry.status });
    } catch (err) {
      return c.json(
        { error: err instanceof Error ? err.message : String(err) },
        400
      );
    }
  });

  // Per-component approval (from browser)
  app.post("/api/components/:id/approve", (c) => {
    const id = c.req.param("id");
    try {
      approveComponent(state, id);
      const entry = state.components.get(id)!;
      return c.json({ status: entry.status });
    } catch (err) {
      return c.json(
        { error: err instanceof Error ? err.message : String(err) },
        400
      );
    }
  });

  // Final approval (from browser)
  app.post("/api/approve", (c) => {
    approveAll(state);
    return c.json({ approved: true });
  });

  // Save assembled SVG to source file
  app.post("/api/save", async (c) => {
    if (!state.sourcePath) {
      return c.json({ error: "No source file path — gallery was started with inline SVG" }, 400);
    }
    try {
      await writeFile(state.sourcePath, state.fullSvg, "utf-8");
      return c.json({ saved: true, path: state.sourcePath });
    } catch (err) {
      return c.json({ error: `Failed to save: ${err instanceof Error ? err.message : String(err)}` }, 500);
    }
  });

  // Find an available port
  const port = await findAvailablePort();

  const serverInstance = Bun.serve({
    fetch(req, server) {
      const url = new URL(req.url);
      // WebSocket upgrade for chat
      if (url.pathname === "/ws/chat") {
        if (server.upgrade(req)) return undefined;
        return new Response("WebSocket upgrade failed", { status: 500 });
      }
      // Everything else goes to Hono
      return app.fetch(req, server);
    },
    websocket: {
      open(ws) {
        state.wsClients.add(ws);
        // Send chat history
        for (const m of chat.messages) {
          ws.send(JSON.stringify({ type: m.from + "-message", text: m.text, time: m.time }));
        }
      },
      message(ws, message) {
        // User sends feedback via WebSocket
        try {
          const data = JSON.parse(String(message));
          if (data.type === "feedback") {
            const { onUserMessage } = require("../shared/chat.js");
            onUserMessage(chat, data.text);
            // Also submit as component feedback for get_gallery_feedback
            submitFeedback(state, data.componentId || "", data.text);
          }
        } catch { /* ignore malformed */ }
      },
      close(ws) {
        state.wsClients.delete(ws);
      },
    },
    port,
    idleTimeout: 255,
  });

  // Override chat's broadcast to use WebSocket instead of SSE
  chat.broadcast = (text: string) => {
    const payload = JSON.stringify({ type: "claude-message", text });
    for (const ws of state.wsClients) {
      try { ws.send(payload); } catch { state.wsClients.delete(ws); }
    }
  };

  return {
    port,
    state,
    chat,
    stop: () => {
      serverInstance.stop(true);
    },
  };
}

export async function stopGalleryServer(server: GalleryServer): Promise<void> {
  server.stop();
}

const DEFAULT_PORT = 60690;

async function findAvailablePort(): Promise<number> {
  // Try the default port first for a consistent URL
  try {
    const testServer = Bun.serve({ port: DEFAULT_PORT, fetch: () => new Response() });
    testServer.stop(true);
    return DEFAULT_PORT;
  } catch {
    // Port taken — fall back to random
    const testServer = Bun.serve({ port: 0, fetch: () => new Response() });
    const port = testServer.port;
    testServer.stop(true);
    return port;
  }
}
