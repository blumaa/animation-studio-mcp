import { describe, test, expect } from "bun:test";
import { createGalleryServer, type GalleryServer } from "../src/tools/gallery/gallery-server";
import { onClaudeMessage } from "../src/tools/shared/chat";

const TEST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <g id="test"><rect width="100" height="100" fill="red" /></g>
</svg>`;

describe("chat via WebSocket", () => {
  let server: GalleryServer;

  test("Claude message arrives via WebSocket", async () => {
    server = await createGalleryServer(TEST_SVG);

    // Connect WebSocket like a browser
    const ws = new WebSocket(`ws://localhost:${server.port}/ws/chat`);

    const received: string[] = [];
    ws.onmessage = (e) => received.push(e.data);

    // Wait for connection
    await new Promise<void>((resolve) => { ws.onopen = () => resolve(); });

    // Claude sends a message
    onClaudeMessage(server.chat, "Hello via WebSocket!");

    // Wait for delivery
    await new Promise((r) => setTimeout(r, 200));

    console.log("WS received:", received);
    expect(received.length).toBeGreaterThan(0);
    expect(received.some(m => m.includes("Hello via WebSocket!"))).toBe(true);

    ws.close();
    server.stop();
  });

  test("multiple Claude messages all arrive", async () => {
    server = await createGalleryServer(TEST_SVG);

    const ws = new WebSocket(`ws://localhost:${server.port}/ws/chat`);
    const received: string[] = [];
    ws.onmessage = (e) => received.push(e.data);
    await new Promise<void>((resolve) => { ws.onopen = () => resolve(); });

    onClaudeMessage(server.chat, "msg1");
    onClaudeMessage(server.chat, "msg2");
    onClaudeMessage(server.chat, "msg3");

    await new Promise((r) => setTimeout(r, 300));

    console.log("WS all:", received);
    expect(received.length).toBe(3);

    ws.close();
    server.stop();
  });

  test("user sends message via WebSocket, Claude receives via chat queue", async () => {
    server = await createGalleryServer(TEST_SVG);

    const ws = new WebSocket(`ws://localhost:${server.port}/ws/chat`);
    await new Promise<void>((resolve) => { ws.onopen = () => resolve(); });

    // User sends a message through WebSocket
    ws.send(JSON.stringify({ type: "feedback", componentId: "test", text: "fix this" }));

    await new Promise((r) => setTimeout(r, 200));

    // The message should be in the chat queue
    expect(server.chat.messages.length).toBe(1);
    expect(server.chat.messages[0].from).toBe("user");
    expect(server.chat.messages[0].text).toBe("fix this");

    ws.close();
    server.stop();
  });
});
