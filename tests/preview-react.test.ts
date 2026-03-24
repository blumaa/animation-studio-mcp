import { describe, test, expect } from "bun:test";

// We'll need to import from preview.ts once refactored
// For now, test the server interface

const TEST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="red"/></svg>`;
const TEST_GSAP = `gsap.to("circle", { duration: 1, fill: "blue" });`;

describe("Preview React App — server", () => {

  test("1. GET / serves React app HTML with CDN scripts", async () => {
    // Import dynamically to get the refactored version
    const { startPreviewServer, stopPreviewServer } = await import("../src/tools/visual/preview-server.js");
    const server = await startPreviewServer(TEST_SVG, TEST_GSAP);

    try {
      const res = await fetch(`http://localhost:${server.port}/`);
      const html = await res.text();

      // Must include React + Babel + GSAP CDN
      expect(html).toContain("react");
      expect(html).toContain("babel");
      expect(html).toContain("gsap");
      // Must include our app root
      expect(html).toContain('id="app"');
    } finally {
      stopPreviewServer(server);
    }
  });

  test("2. GET /api/content returns SVG + GSAP code", async () => {
    const { startPreviewServer, stopPreviewServer } = await import("../src/tools/visual/preview-server.js");
    const server = await startPreviewServer(TEST_SVG, TEST_GSAP);

    try {
      const res = await fetch(`http://localhost:${server.port}/api/content`);
      const data = await res.json();

      expect(data.svg).toContain("<circle");
      expect(data.gsapCode).toContain("gsap.to");
    } finally {
      stopPreviewServer(server);
    }
  });

  test("3. PUT /api/svg pushes update via WebSocket", async () => {
    const { startPreviewServer, stopPreviewServer } = await import("../src/tools/visual/preview-server.js");
    const server = await startPreviewServer(TEST_SVG, TEST_GSAP);

    try {
      // Connect WebSocket
      const ws = new WebSocket(`ws://localhost:${server.port}/ws/chat`);
      const received: string[] = [];
      ws.onmessage = (e) => received.push(e.data);
      await new Promise<void>((resolve) => { ws.onopen = () => resolve(); });
      await new Promise((r) => setTimeout(r, 200));

      const initialCount = received.length;

      // Push SVG update
      await fetch(`http://localhost:${server.port}/api/svg`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ svg: '<svg><rect width="50" height="50"/></svg>' }),
      });

      await new Promise((r) => setTimeout(r, 300));

      const newMsgs = received.slice(initialCount);
      const hasSvgUpdate = newMsgs.some((m) => {
        try { return JSON.parse(m).type === "svg-updated"; } catch { return false; }
      });
      expect(hasSvgUpdate).toBe(true);

      ws.close();
    } finally {
      stopPreviewServer(server);
    }
  });

  test("4. PUT /api/animation pushes update via WebSocket", async () => {
    const { startPreviewServer, stopPreviewServer } = await import("../src/tools/visual/preview-server.js");
    const server = await startPreviewServer(TEST_SVG, TEST_GSAP);

    try {
      const ws = new WebSocket(`ws://localhost:${server.port}/ws/chat`);
      const received: string[] = [];
      ws.onmessage = (e) => received.push(e.data);
      await new Promise<void>((resolve) => { ws.onopen = () => resolve(); });
      await new Promise((r) => setTimeout(r, 200));

      const initialCount = received.length;

      await fetch(`http://localhost:${server.port}/api/animation`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gsapCode: 'gsap.to("rect", { x: 100 });' }),
      });

      await new Promise((r) => setTimeout(r, 300));

      const newMsgs = received.slice(initialCount);
      const hasAnimUpdate = newMsgs.some((m) => {
        try { return JSON.parse(m).type === "animation-updated"; } catch { return false; }
      });
      expect(hasAnimUpdate).toBe(true);

      ws.close();
    } finally {
      stopPreviewServer(server);
    }
  });
});
