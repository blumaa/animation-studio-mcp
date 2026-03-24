import { describe, test, expect } from "bun:test";
import { chromium } from "playwright";
import { createGalleryServer, type GalleryServer } from "../src/tools/gallery/gallery-server";
import { onClaudeMessage } from "../src/tools/shared/chat";

const TEST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <g id="test-comp"><rect width="100" height="100" fill="red" /></g>
</svg>`;

describe("chat WebSocket in browser — Playwright", () => {
  test("Claude message appears in gallery chat UI via WebSocket", async () => {
    const server = await createGalleryServer(TEST_SVG);
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    try {
      // Use 'load' not 'networkidle' — SSE keeps connection open
      await page.goto(`http://localhost:${server.port}/`, { waitUntil: "load" });
      await page.waitForTimeout(1000);

      // Check console for errors
      const consoleLogs: string[] = [];
      page.on("console", (msg) => consoleLogs.push(`[${msg.type()}] ${msg.text()}`));

      // Select the component
      await page.click("text=test-comp");
      await page.waitForTimeout(500);

      // Send Claude message
      onClaudeMessage(server.chat, "Hello from WebSocket test!");

      // Wait for WebSocket delivery
      await page.waitForTimeout(1000);

      console.log("Console logs:", consoleLogs);

      // Check DOM for the message
      const messages = await page.$$eval(".chat-msg.claude", (els) =>
        els.map((el) => el.textContent)
      );
      console.log("Messages in DOM:", messages);

      expect(messages.length).toBeGreaterThan(0);
      expect(messages.some((m) => m?.includes("Hello from WebSocket test!"))).toBe(true);
    } finally {
      await browser.close();
      server.stop();
    }
  }, 15000);
});
