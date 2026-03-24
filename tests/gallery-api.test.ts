import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import {
  createGalleryServer,
  stopGalleryServer,
  type GalleryServer,
} from "../src/tools/gallery/gallery-server.js";

const TEST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
  <defs>
    <linearGradient id="sky-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#87CEEB" />
    </linearGradient>
  </defs>
  <g id="clock-body">
    <rect x="300" y="100" width="200" height="300" fill="#6B4226" />
  </g>
  <g id="pendulum">
    <circle cx="400" cy="480" r="15" fill="#B8860B" />
  </g>
</svg>`;

let server: GalleryServer;

describe("Gallery API", () => {
  beforeEach(async () => {
    server = await createGalleryServer(TEST_SVG);
  });

  afterEach(async () => {
    await stopGalleryServer(server);
  });

  // --- GET /api/scene ---

  test("GET /api/scene returns full SVG", async () => {
    const res = await fetch(`http://localhost:${server.port}/api/scene`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.svg).toBeDefined();
    expect(data.svg).toContain("<svg");
    expect(data.svg).toContain("clock-body");
    expect(data.svg).toContain("pendulum");
  });

  // --- GET /api/components ---

  test("GET /api/components returns all components", async () => {
    const res = await fetch(`http://localhost:${server.port}/api/components`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.components).toBeDefined();
    expect(data.components.length).toBe(2);
    const ids = data.components.map((c: { id: string }) => c.id);
    expect(ids).toContain("clock-body");
    expect(ids).toContain("pendulum");
  });

  test("each component includes svg, version, status", async () => {
    const res = await fetch(`http://localhost:${server.port}/api/components`);
    const data = await res.json();
    const comp = data.components[0];
    expect(comp.svg).toBeDefined();
    expect(comp.version).toBe(1);
    expect(comp.status).toBe("pending");
  });

  // --- POST /api/feedback ---

  test("POST /api/feedback queues feedback", async () => {
    const res = await fetch(`http://localhost:${server.port}/api/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        componentId: "clock-body",
        feedback: "make it darker",
      }),
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.queued).toBe(true);
  });

  test("POST /api/feedback returns 400 for unknown component", async () => {
    const res = await fetch(`http://localhost:${server.port}/api/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        componentId: "nonexistent",
        feedback: "fix it",
      }),
    });
    expect(res.status).toBe(400);
  });

  // --- GET /api/feedback (poll) ---

  test("GET /api/feedback returns queued item", async () => {
    // Submit feedback first
    await fetch(`http://localhost:${server.port}/api/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        componentId: "clock-body",
        feedback: "darker wood",
      }),
    });

    const res = await fetch(`http://localhost:${server.port}/api/feedback`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.componentId).toBe("clock-body");
    expect(data.feedback).toBe("darker wood");
  });

  test("GET /api/feedback returns approved:true after approval", async () => {
    // Approve first
    await fetch(`http://localhost:${server.port}/api/approve`, {
      method: "POST",
    });

    const res = await fetch(`http://localhost:${server.port}/api/feedback`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.approved).toBe(true);
  });

  // --- PUT /api/components/:id ---

  test("PUT /api/components/:id updates component", async () => {
    const newSvg = '<rect x="300" y="100" width="200" height="300" fill="#3E2723" />';
    const res = await fetch(
      `http://localhost:${server.port}/api/components/clock-body`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ svg: newSvg }),
      }
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.version).toBe(2);
  });

  test("PUT /api/components/:id returns 400 for unknown ID", async () => {
    const res = await fetch(
      `http://localhost:${server.port}/api/components/nonexistent`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ svg: "<rect />" }),
      }
    );
    expect(res.status).toBe(400);
  });

  // --- POST /api/components/:id/approve ---

  test("POST /api/components/:id/approve sets component to approved", async () => {
    const res = await fetch(
      `http://localhost:${server.port}/api/components/clock-body/approve`,
      { method: "POST" }
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe("approved");

    // Verify via GET /api/components
    const compsRes = await fetch(`http://localhost:${server.port}/api/components`);
    const compsData = await compsRes.json();
    const comp = compsData.components.find((c: { id: string }) => c.id === "clock-body");
    expect(comp.status).toBe("approved");
  });

  test("POST /api/components/:id/approve returns 400 for unknown ID", async () => {
    const res = await fetch(
      `http://localhost:${server.port}/api/components/nonexistent/approve`,
      { method: "POST" }
    );
    expect(res.status).toBe(400);
  });

  // --- POST /api/approve ---

  test("POST /api/approve sets approved state", async () => {
    const res = await fetch(`http://localhost:${server.port}/api/approve`, {
      method: "POST",
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.approved).toBe(true);
  });

  // --- GET / (serves HTML page) ---

  test("GET / returns HTML page", async () => {
    const res = await fetch(`http://localhost:${server.port}/`);
    expect(res.status).toBe(200);
    const contentType = res.headers.get("content-type");
    expect(contentType).toContain("text/html");
    const html = await res.text();
    expect(html).toContain("Component Gallery");
  });
});
