import { describe, test, expect } from "bun:test";
import { createGalleryServer, type GalleryServer } from "../src/tools/gallery/gallery-server";
import { updateComponent, approveComponent, approveAll } from "../src/tools/gallery/gallery-state";
import { onClaudeMessage } from "../src/tools/shared/chat";

const TEST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <g id="test-comp"><rect width="100" height="100" fill="red" /></g>
</svg>`;

function connectWs(port: number): Promise<{ ws: WebSocket; received: string[] }> {
  return new Promise((resolve) => {
    const ws = new WebSocket(`ws://localhost:${port}/ws/chat`);
    const received: string[] = [];
    ws.onmessage = (e) => received.push(e.data);
    ws.onopen = () => resolve({ ws, received });
  });
}

describe("WebSocket consolidation — all events on one connection", () => {

  test("1. component-updated arrives via WebSocket", async () => {
    const server = await createGalleryServer(TEST_SVG);
    const { ws, received } = await connectWs(server.port);
    await new Promise((r) => setTimeout(r, 200)); // let history replay finish

    const initialCount = received.length;
    updateComponent(server.state, "test-comp", '<rect width="50" height="50" fill="blue" />');
    await new Promise((r) => setTimeout(r, 300));

    const newMessages = received.slice(initialCount);
    const hasUpdate = newMessages.some((m) => {
      try { return JSON.parse(m).type === "component-updated"; } catch { return false; }
    });
    expect(hasUpdate).toBe(true);

    ws.close();
    server.stop();
  });

  test("2. component-approved arrives via WebSocket", async () => {
    const server = await createGalleryServer(TEST_SVG);
    const { ws, received } = await connectWs(server.port);
    await new Promise((r) => setTimeout(r, 200));

    const initialCount = received.length;
    approveComponent(server.state, "test-comp");
    await new Promise((r) => setTimeout(r, 300));

    const newMessages = received.slice(initialCount);
    const hasApproval = newMessages.some((m) => {
      try { return JSON.parse(m).type === "component-approved"; } catch { return false; }
    });
    expect(hasApproval).toBe(true);

    ws.close();
    server.stop();
  });

  test("3. approved (all) arrives via WebSocket", async () => {
    const server = await createGalleryServer(TEST_SVG);
    const { ws, received } = await connectWs(server.port);
    await new Promise((r) => setTimeout(r, 200));

    const initialCount = received.length;
    approveAll(server.state);
    await new Promise((r) => setTimeout(r, 300));

    const newMessages = received.slice(initialCount);
    const hasApproveAll = newMessages.some((m) => {
      try { return JSON.parse(m).type === "approved"; } catch { return false; }
    });
    expect(hasApproveAll).toBe(true);

    ws.close();
    server.stop();
  });

  test("4. All event types arrive on single WebSocket", async () => {
    const server = await createGalleryServer(TEST_SVG);
    const { ws, received } = await connectWs(server.port);
    await new Promise((r) => setTimeout(r, 200));

    const initialCount = received.length;

    // Chat message
    onClaudeMessage(server.chat, "Hello!");
    // Component update
    updateComponent(server.state, "test-comp", '<rect width="50" height="50" fill="green" />');
    // Approve
    approveComponent(server.state, "test-comp");

    await new Promise((r) => setTimeout(r, 500));

    const newMessages = received.slice(initialCount);
    const types = newMessages.map((m) => { try { return JSON.parse(m).type; } catch { return null; } });

    expect(types).toContain("claude-message");
    expect(types).toContain("component-updated");
    expect(types).toContain("component-approved");

    ws.close();
    server.stop();
  });

  test("6. No SSE references in source code", async () => {
    const { execSync } = require("child_process");
    const srcDir = "/Users/blumaa/code/stage/animation-studio-mcp/src";

    // Check for EventSource in source (excluding node_modules)
    let eventSourceCount = 0;
    try {
      const result = execSync(`grep -r "EventSource\\|sseClients\\|/api/events\\|/api/chat/events" ${srcDir} --include="*.ts" -l 2>/dev/null || true`).toString().trim();
      eventSourceCount = result ? result.split("\n").length : 0;
    } catch { eventSourceCount = 0; }

    expect(eventSourceCount).toBe(0);
  });
});
