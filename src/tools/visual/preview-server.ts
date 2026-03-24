/**
 * Preview server — serves a React app for animation preview with live updates.
 * Matches the gallery architecture: Hono + Bun WebSocket + React via CDN.
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { createChatState, mountChatRoutes, onUserMessage, type ChatState } from "../shared/chat.js";
import { previewHtml } from "./preview-ui.js";

export type PreviewServer = {
  port: number;
  chat: ChatState;
  wsClients: Set<any>;
  svgContent: string;
  gsapCode: string;
  stop: () => void;
};

export async function startPreviewServer(
  svgContent: string,
  gsapCode: string = ""
): Promise<PreviewServer> {
  const chat = createChatState();
  const app = new Hono();
  const wsClients = new Set<any>();

  app.use("*", cors());
  mountChatRoutes(app, chat);

  // Mutable state
  let currentSvg = svgContent;
  let currentGsap = gsapCode;

  // Serve React app
  app.get("/", (c) => c.html(previewHtml()));

  // Get current content
  app.get("/api/content", (c) => c.json({ svg: currentSvg, gsapCode: currentGsap }));

  // Update SVG — broadcast to all WebSocket clients
  app.put("/api/svg", async (c) => {
    const { svg } = await c.req.json();
    currentSvg = svg;
    const payload = JSON.stringify({ type: "svg-updated", svg });
    for (const ws of wsClients) {
      try { ws.send(payload); } catch { wsClients.delete(ws); }
    }
    return c.json({ ok: true });
  });

  // Update animation code — broadcast to all WebSocket clients
  app.put("/api/animation", async (c) => {
    const { gsapCode: code } = await c.req.json();
    currentGsap = code;
    const payload = JSON.stringify({ type: "animation-updated", gsapCode: code });
    for (const ws of wsClients) {
      try { ws.send(payload); } catch { wsClients.delete(ws); }
    }
    return c.json({ ok: true });
  });

  // User feedback from browser
  app.post("/api/feedback", async (c) => {
    const { feedback } = await c.req.json();
    onUserMessage(chat, feedback);
    // Queue for Claude's get_preview_feedback
    chat.queue.push(feedback);
    return c.json({ ok: true });
  });

  // Find port
  const testServer = Bun.serve({ port: 0, fetch: () => new Response() });
  const port = testServer.port;
  testServer.stop(true);

  // Chat broadcast via WebSocket
  chat.broadcast = (text: string) => {
    const payload = JSON.stringify({ type: "claude-message", text });
    for (const ws of wsClients) {
      try { ws.send(payload); } catch { wsClients.delete(ws); }
    }
  };

  const server = Bun.serve({
    fetch(req, server) {
      const url = new URL(req.url);
      if (url.pathname === "/ws/chat") {
        if (server.upgrade(req)) return undefined;
        return new Response("WebSocket upgrade failed", { status: 500 });
      }
      return app.fetch(req, server);
    },
    websocket: {
      open(ws) {
        wsClients.add(ws);
        // Send current content + chat history
        ws.send(JSON.stringify({ type: "content", svg: currentSvg, gsapCode: currentGsap }));
        for (const m of chat.messages) {
          ws.send(JSON.stringify({ type: m.from + "-message", text: m.text, time: m.time }));
        }
      },
      message(ws, message) {
        try {
          const data = JSON.parse(String(message));
          if (data.type === "feedback") {
            onUserMessage(chat, data.text);
          }
        } catch { /* ignore */ }
      },
      close(ws) {
        wsClients.delete(ws);
      },
    },
    port,
    idleTimeout: 255,
  });

  const timeout = setTimeout(() => { server.stop(true); }, 30 * 60 * 1000);

  return {
    port,
    chat,
    wsClients,
    svgContent: currentSvg,
    gsapCode: currentGsap,
    stop: () => { clearTimeout(timeout); server.stop(true); },
  };
}

export function stopPreviewServer(server: PreviewServer): void {
  server.stop();
}
