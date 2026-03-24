import { describe, test, expect, beforeEach } from "bun:test";
import {
  createGalleryState,
  extractComponents,
  submitFeedback,
  popFeedback,
  updateComponent,
  approveComponent,
  approveAll,
  type GalleryState,
  type ComponentEntry,
} from "../src/tools/gallery/gallery-state.js";

const TEST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
  <defs>
    <linearGradient id="sky-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#87CEEB" />
      <stop offset="100%" stop-color="#d4eef7" />
    </linearGradient>
  </defs>
  <g id="bg-layer">
    <rect width="800" height="500" fill="url(#sky-grad)" />
  </g>
  <g id="clock-body">
    <rect x="300" y="100" width="200" height="300" fill="#6B4226" />
  </g>
  <g id="pendulum">
    <line x1="400" y1="400" x2="400" y2="480" stroke="#333" stroke-width="3" />
    <circle cx="400" cy="480" r="15" fill="#B8860B" />
  </g>
</svg>`;

const NESTED_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
  <g id="outer-group">
    <g id="inner-a">
      <circle cx="100" cy="100" r="50" fill="red" />
    </g>
    <g id="inner-b">
      <circle cx="300" cy="100" r="50" fill="blue" />
    </g>
  </g>
</svg>`;

const NO_IDS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <rect width="200" height="200" fill="white" />
  <circle cx="100" cy="100" r="50" fill="red" />
</svg>`;

// --- extractComponents ---

describe("extractComponents", () => {
  test("extracts top-level <g> elements with IDs", () => {
    const components = extractComponents(TEST_SVG);
    const ids = components.map((c) => c.id);
    expect(ids).toContain("bg-layer");
    expect(ids).toContain("clock-body");
    expect(ids).toContain("pendulum");
    expect(ids.length).toBe(3);
  });

  test("preserves defs for each component", () => {
    const components = extractComponents(TEST_SVG);
    const bgLayer = components.find((c) => c.id === "bg-layer");
    expect(bgLayer).toBeDefined();
    expect(bgLayer!.defs).toContain("sky-grad");
  });

  test("all components get the same defs block", () => {
    const components = extractComponents(TEST_SVG);
    expect(components.length).toBeGreaterThan(1);
    const firstDefs = components[0].defs;
    for (const c of components) {
      expect(c.defs).toBe(firstDefs);
    }
  });

  test("extracts only direct children of <svg>, not nested groups", () => {
    const components = extractComponents(NESTED_SVG);
    const ids = components.map((c) => c.id);
    expect(ids).toContain("outer-group");
    expect(ids).not.toContain("inner-a");
    expect(ids).not.toContain("inner-b");
    expect(ids.length).toBe(1);
  });

  test("returns empty array for SVG with no ID'd groups", () => {
    const components = extractComponents(NO_IDS_SVG);
    expect(components.length).toBe(0);
  });

  test("each component has svg markup", () => {
    const components = extractComponents(TEST_SVG);
    for (const c of components) {
      expect(c.svg.length).toBeGreaterThan(0);
    }
  });

  test("each component has a computed tight viewBox", () => {
    const components = extractComponents(TEST_SVG);
    for (const c of components) {
      // Each component should have its own viewBox (not the scene's "0 0 800 500")
      const parts = c.viewBox.split(" ").map(Number);
      expect(parts).toHaveLength(4);
      expect(parts[2]).toBeGreaterThan(0); // width > 0
      expect(parts[3]).toBeGreaterThan(0); // height > 0
    }
  });
});

// --- createGalleryState ---

describe("createGalleryState", () => {
  test("creates state from SVG string", () => {
    const state = createGalleryState(TEST_SVG);
    expect(state.components.size).toBe(3);
    expect(state.feedbackQueue.length).toBe(0);
    expect(state.approved).toBe(false);
  });

  test("all components start at version 1", () => {
    const state = createGalleryState(TEST_SVG);
    for (const [, entry] of state.components) {
      expect(entry.version).toBe(1);
      expect(entry.status).toBe("pending");
    }
  });
});

// --- submitFeedback ---

describe("submitFeedback", () => {
  let state: GalleryState;

  beforeEach(() => {
    state = createGalleryState(TEST_SVG);
  });

  test("adds feedback to queue", () => {
    submitFeedback(state, "clock-body", "make it darker");
    expect(state.feedbackQueue.length).toBe(1);
    expect(state.feedbackQueue[0].componentId).toBe("clock-body");
    expect(state.feedbackQueue[0].feedback).toBe("make it darker");
  });

  test("sets component status to loading", () => {
    submitFeedback(state, "clock-body", "make it darker");
    const entry = state.components.get("clock-body");
    expect(entry!.status).toBe("loading");
  });

  test("multiple feedback items queue in order", () => {
    submitFeedback(state, "clock-body", "darker");
    submitFeedback(state, "pendulum", "bigger disc");
    expect(state.feedbackQueue.length).toBe(2);
    expect(state.feedbackQueue[0].componentId).toBe("clock-body");
    expect(state.feedbackQueue[1].componentId).toBe("pendulum");
  });

  test("throws for unknown component ID", () => {
    expect(() => submitFeedback(state, "nonexistent", "fix it")).toThrow();
  });
});

// --- popFeedback ---

describe("popFeedback", () => {
  let state: GalleryState;

  beforeEach(() => {
    state = createGalleryState(TEST_SVG);
  });

  test("returns null when queue is empty", () => {
    const item = popFeedback(state);
    expect(item).toBeNull();
  });

  test("pops first item from queue (FIFO)", () => {
    submitFeedback(state, "clock-body", "darker");
    submitFeedback(state, "pendulum", "bigger");
    const item = popFeedback(state);
    expect(item!.componentId).toBe("clock-body");
    expect(state.feedbackQueue.length).toBe(1);
  });
});

// --- updateComponent ---

describe("updateComponent", () => {
  let state: GalleryState;

  beforeEach(() => {
    state = createGalleryState(TEST_SVG);
    submitFeedback(state, "clock-body", "darker");
  });

  test("updates component SVG (re-wrapped in original group tag)", () => {
    const newSvg = '<rect x="300" y="100" width="200" height="300" fill="#3E2723" />';
    updateComponent(state, "clock-body", newSvg);
    const entry = state.components.get("clock-body");
    // The SVG should be wrapped in the original group tag
    expect(entry!.svg).toContain(newSvg);
    expect(entry!.svg).toContain("<g");
    expect(entry!.svg).toContain("</g>");
  });

  test("increments version", () => {
    updateComponent(state, "clock-body", "<rect />");
    const entry = state.components.get("clock-body");
    expect(entry!.version).toBe(2);
  });

  test("sets status to updated", () => {
    updateComponent(state, "clock-body", "<rect />");
    const entry = state.components.get("clock-body");
    expect(entry!.status).toBe("updated");
  });

  test("throws for unknown component ID", () => {
    expect(() => updateComponent(state, "nonexistent", "<rect />")).toThrow();
  });
});

// --- approveComponent ---

describe("approveComponent", () => {
  let state: GalleryState;

  beforeEach(() => {
    state = createGalleryState(TEST_SVG);
  });

  test("sets component status to approved", () => {
    approveComponent(state, "clock-body");
    const entry = state.components.get("clock-body");
    expect(entry!.status).toBe("approved");
  });

  test("does not affect other components", () => {
    approveComponent(state, "clock-body");
    const pendulum = state.components.get("pendulum");
    expect(pendulum!.status).toBe("pending");
  });

  test("throws for unknown component ID", () => {
    expect(() => approveComponent(state, "nonexistent")).toThrow();
  });

  test("notifies WebSocket clients", () => {
    const messages: string[] = [];
    const mockWs = {
      send: (data: string) => messages.push(data),
    };
    state.wsClients.add(mockWs);

    approveComponent(state, "clock-body");
    expect(messages.length).toBe(1);
    const parsed = JSON.parse(messages[0]);
    expect(parsed.type).toBe("component-approved");
    expect(parsed.componentId).toBe("clock-body");
  });
});

// --- approveAll ---

describe("approveAll", () => {
  test("sets approved flag", () => {
    const state = createGalleryState(TEST_SVG);
    approveAll(state);
    expect(state.approved).toBe(true);
  });
});
