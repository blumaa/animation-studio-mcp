import { XMLParser, XMLBuilder } from "fast-xml-parser";
import { computeComponentViewBox } from "./compute-viewbox";

export type ComponentStatus = "pending" | "loading" | "updated" | "approved";

export type ComponentEntry = {
  id: string;
  svg: string;
  defs: string;
  viewBox: string;
  groupOpenTag: string;
  version: number;
  status: ComponentStatus;
};

export type FeedbackItem = {
  componentId: string;
  feedback: string;
};

export type GalleryState = {
  components: Map<string, ComponentEntry>;
  fullSvg: string;
  svgOpenTag: string;
  svgDefs: string;
  sourcePath?: string;
  feedbackQueue: FeedbackItem[];
  approved: boolean;
  waitingResolve: ((value: FeedbackItem | null) => void) | null;
  wsClients: Set<any>;
};

export function extractComponents(svgString: string): ComponentEntry[] {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    preserveOrder: true,
    trimValues: false,
  });

  const parsed = parser.parse(svgString);
  const builder = new XMLBuilder({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    preserveOrder: true,
  });

  // Extract defs
  const defsMatch = svgString.match(/<defs[\s\S]*?<\/defs>/gi);
  const defs = defsMatch ? defsMatch.join("\n") : "";

  // Find the svg node
  const svgNode = findSvgNode(parsed);
  if (!svgNode) return [];

  const components: ComponentEntry[] = [];

  // Walk direct children of the svg element looking for <g> with id
  for (const key of Object.keys(svgNode)) {
    if (key === ":@" || key === "#text" || key === "defs") continue;

    const children = svgNode[key];
    if (!Array.isArray(children)) continue;

    for (const child of children) {
      if (typeof child !== "object" || child === null) continue;
      const obj = child as Record<string, unknown>;

      // Check if this is a <g> with an id
      const attrs = obj[":@"] as Record<string, unknown> | undefined;
      const id = attrs?.["@_id"] as string | undefined;
      const tagName = findTagName(obj);

      if (tagName === "g" && id) {
        const svg = builder.build([child]);
        // Extract the <g ...> opening tag for re-wrapping on updates
        const openTagMatch = svg.match(/<g\b[^>]*>/);
        const groupOpenTag = openTagMatch ? openTagMatch[0] : `<g id="${id}">`;
        // Compute a tight viewBox for this component
        const compVb = computeComponentViewBox(svg);
        const compViewBox = `${compVb.x} ${compVb.y} ${compVb.width} ${compVb.height}`;
        components.push({
          id,
          svg,
          defs,
          viewBox: compViewBox,
          groupOpenTag,
          version: 1,
          status: "pending",
        });
      }
    }
  }

  return components;
}

export function createGalleryState(svgString: string, sourcePath?: string): GalleryState {
  const components = extractComponents(svgString);
  const map = new Map<string, ComponentEntry>();
  for (const c of components) {
    map.set(c.id, c);
  }

  // Extract the SVG open tag and defs for scene reassembly
  const svgOpenMatch = svgString.match(/<svg[^>]*>/i);
  const svgOpenTag = svgOpenMatch ? svgOpenMatch[0] : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">';
  const defsMatch = svgString.match(/<defs[\s\S]*?<\/defs>/gi);
  const svgDefs = defsMatch ? defsMatch.join("\n") : "";

  // Build initial full SVG from components
  const fullSvg = assembleSceneSvg(svgOpenTag, svgDefs, map);

  return {
    components: map,
    fullSvg,
    svgOpenTag,
    svgDefs,
    sourcePath,
    feedbackQueue: [],
    approved: false,
    waitingResolve: null,
    wsClients: new Set(),
  };
}

export function submitFeedback(
  state: GalleryState,
  componentId: string,
  feedback: string
): void {
  // Allow __scene__ for Complete Scene feedback
  if (componentId !== "__scene__") {
    const entry = state.components.get(componentId);
    if (!entry) {
      throw new Error(`Unknown component: ${componentId}`);
    }
    entry.status = "loading";
  }

  const item: FeedbackItem = { componentId, feedback };
  state.feedbackQueue.push(item);

  // If Claude is waiting for feedback, resolve immediately
  if (state.waitingResolve) {
    const resolve = state.waitingResolve;
    state.waitingResolve = null;
    resolve(state.feedbackQueue.shift()!);
  }
}

export function popFeedback(state: GalleryState): FeedbackItem | null {
  if (state.feedbackQueue.length === 0) return null;
  return state.feedbackQueue.shift()!;
}

export function updateComponent(
  state: GalleryState,
  componentId: string,
  newSvg: string
): void {
  const entry = state.components.get(componentId);
  if (!entry) {
    throw new Error(`Unknown component: ${componentId}`);
  }

  // Re-wrap the new inner SVG with the original group tag
  entry.svg = `${entry.groupOpenTag}\n${newSvg}\n</g>`;
  entry.version += 1;
  entry.status = "updated";

  // Recompute tight viewBox for the updated component
  const compVb = computeComponentViewBox(entry.svg);
  entry.viewBox = `${compVb.x} ${compVb.y} ${compVb.width} ${compVb.height}`;

  // Rebuild the full scene SVG with updated component
  state.fullSvg = assembleSceneSvg(state.svgOpenTag, state.svgDefs, state.components);

  // Notify WebSocket clients
  for (const ws of state.wsClients) {
    try {
      ws.send(JSON.stringify({ type: "component-updated", componentId, svg: entry.svg, viewBox: entry.viewBox, version: entry.version }));
      ws.send(JSON.stringify({ type: "scene-updated", svg: state.fullSvg }));
    } catch {
      state.wsClients.delete(ws);
    }
  }
}

export function approveComponent(
  state: GalleryState,
  componentId: string
): void {
  const entry = state.components.get(componentId);
  if (!entry) {
    throw new Error(`Unknown component: ${componentId}`);
  }

  entry.status = "approved";

  // Notify WebSocket clients
  for (const ws of state.wsClients) {
    try {
      ws.send(JSON.stringify({ type: "component-approved", componentId }));
    } catch {
      state.wsClients.delete(ws);
    }
  }
}

export function approveAll(state: GalleryState): void {
  state.approved = true;

  // If Claude is waiting for feedback, resolve with null to signal approval
  if (state.waitingResolve) {
    const resolve = state.waitingResolve;
    state.waitingResolve = null;
    resolve(null);
  }

  // Notify WebSocket clients
  for (const ws of state.wsClients) {
    try {
      ws.send(JSON.stringify({ type: "approved" }));
    } catch {
      state.wsClients.delete(ws);
    }
  }
}

// --- helpers ---

function findSvgNode(parsed: unknown): Record<string, unknown> | null {
  if (!Array.isArray(parsed)) return null;

  for (const node of parsed) {
    if (typeof node !== "object" || node === null) continue;
    const obj = node as Record<string, unknown>;

    if ("svg" in obj) {
      // The svg element's children are in obj.svg
      return obj as Record<string, unknown>;
    }

    // Recurse
    for (const key of Object.keys(obj)) {
      if (key === ":@" || key === "#text") continue;
      const children = obj[key];
      if (Array.isArray(children)) {
        const found = findSvgNode(children);
        if (found) return found;
      }
    }
  }
  return null;
}

function findTagName(node: Record<string, unknown>): string {
  for (const key of Object.keys(node)) {
    if (key !== ":@" && key !== "#text") return key;
  }
  return "unknown";
}

function assembleSceneSvg(
  svgOpenTag: string,
  defs: string,
  components: Map<string, ComponentEntry>
): string {
  const parts = [svgOpenTag, defs];
  for (const entry of components.values()) {
    parts.push(entry.svg);
  }
  parts.push("</svg>");
  return parts.join("\n");
}
