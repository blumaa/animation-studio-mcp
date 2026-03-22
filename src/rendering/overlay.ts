import { XMLParser } from "fast-xml-parser";

type BoundingBox = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export function createGridOverlay(
  width: number,
  height: number,
  spacing: number = 50
): string {
  const lines: string[] = [];
  const labels: string[] = [];

  // Vertical lines
  for (let x = 0; x <= width; x += spacing) {
    lines.push(
      `<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="rgba(0,150,255,0.3)" stroke-width="0.5"/>`
    );
    if (x > 0) {
      labels.push(
        `<text x="${x}" y="12" fill="rgba(0,150,255,0.6)" font-size="9" font-family="monospace" text-anchor="middle">${x}</text>`
      );
    }
  }

  // Horizontal lines
  for (let y = 0; y <= height; y += spacing) {
    lines.push(
      `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="rgba(0,150,255,0.3)" stroke-width="0.5"/>`
    );
    if (y > 0) {
      labels.push(
        `<text x="3" y="${y - 3}" fill="rgba(0,150,255,0.6)" font-size="9" font-family="monospace">${y}</text>`
      );
    }
  }

  return `<g id="grid-overlay" pointer-events="none">${lines.join("")}${labels.join("")}</g>`;
}

export function createBoundingBoxOverlays(svgString: string): string {
  const boxes = extractBoundingBoxes(svgString);

  if (boxes.length === 0) return "";

  const colors = [
    "rgba(255,50,50,0.7)",
    "rgba(50,200,50,0.7)",
    "rgba(50,100,255,0.7)",
    "rgba(255,165,0,0.7)",
    "rgba(180,50,255,0.7)",
    "rgba(0,200,200,0.7)",
  ];

  const rects = boxes.map((box, i) => {
    const color = colors[i % colors.length];
    return `<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="4,3"/>
<text x="${box.x}" y="${box.y - 4}" fill="${color}" font-size="10" font-family="monospace" font-weight="bold">#${box.id}</text>
<text x="${box.x}" y="${box.y + box.height + 12}" fill="${color}" font-size="8" font-family="monospace">(${Math.round(box.x)},${Math.round(box.y)}) ${Math.round(box.width)}x${Math.round(box.height)}</text>`;
  });

  return `<g id="bbox-overlay" pointer-events="none">${rects.join("")}</g>`;
}

export function createCoordinateLabels(svgString: string): string {
  const boxes = extractBoundingBoxes(svgString);

  if (boxes.length === 0) return "";

  const markers = boxes.map((box) => {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    return `<circle cx="${cx}" cy="${cy}" r="3" fill="rgba(255,0,0,0.8)"/>
<text x="${cx + 5}" y="${cy - 5}" fill="rgba(255,0,0,0.8)" font-size="8" font-family="monospace">(${Math.round(cx)},${Math.round(cy)})</text>`;
  });

  return `<g id="coord-overlay" pointer-events="none">${markers.join("")}</g>`;
}

function extractBoundingBoxes(svgString: string): BoundingBox[] {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    isArray: (name) => ["g", "rect", "circle", "ellipse", "path", "line", "polyline", "polygon", "text", "image", "use"].includes(name),
  });

  let parsed: Record<string, unknown>;
  try {
    parsed = parser.parse(svgString);
  } catch {
    return [];
  }

  const boxes: BoundingBox[] = [];
  walkForIds(parsed, boxes);
  return boxes;
}

function walkForIds(
  node: unknown,
  boxes: BoundingBox[],
): void {
  if (!node || typeof node !== "object") return;

  const obj = node as Record<string, unknown>;

  // Check if this node has an id
  const id = obj["@_id"] as string | undefined;
  if (id) {
    const box = estimateBoundingBox(obj);
    if (box) {
      boxes.push({ id, ...box });
    }
  }

  // Recurse into children
  for (const key of Object.keys(obj)) {
    if (key.startsWith("@_")) continue; // skip attributes
    const child = obj[key];
    if (Array.isArray(child)) {
      for (const item of child) {
        walkForIds(item, boxes);
      }
    } else if (typeof child === "object" && child !== null) {
      walkForIds(child, boxes);
    }
  }
}

function estimateBoundingBox(
  element: Record<string, unknown>
): { x: number; y: number; width: number; height: number } | null {
  // Try direct geometry attributes
  const x = parseFloat(element["@_x"] as string) || 0;
  const y = parseFloat(element["@_y"] as string) || 0;
  const width = parseFloat(element["@_width"] as string);
  const height = parseFloat(element["@_height"] as string);

  if (width && height) {
    return { x, y, width, height };
  }

  // Circle
  const cx = parseFloat(element["@_cx"] as string);
  const cy = parseFloat(element["@_cy"] as string);
  const r = parseFloat(element["@_r"] as string);
  if (!isNaN(cx) && !isNaN(cy) && !isNaN(r)) {
    return { x: cx - r, y: cy - r, width: r * 2, height: r * 2 };
  }

  // Ellipse
  const rx = parseFloat(element["@_rx"] as string);
  const ry = parseFloat(element["@_ry"] as string);
  if (!isNaN(cx) && !isNaN(cy) && !isNaN(rx) && !isNaN(ry)) {
    return { x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2 };
  }

  // Path — estimate from d attribute
  const d = element["@_d"] as string;
  if (d) {
    return estimatePathBounds(d);
  }

  // For groups without direct geometry, try to find transform translate
  const transform = element["@_transform"] as string;
  if (transform) {
    const translateMatch = transform.match(
      /translate\(([^,)]+)[,\s]+([^)]+)\)/
    );
    if (translateMatch) {
      return {
        x: parseFloat(translateMatch[1]),
        y: parseFloat(translateMatch[2]),
        width: 50,
        height: 50,
      };
    }
  }

  return null;
}

function estimatePathBounds(
  d: string
): { x: number; y: number; width: number; height: number } | null {
  // Extract all numeric coordinates from path data
  const numbers = d.match(/-?\d+\.?\d*/g);
  if (!numbers || numbers.length < 2) return null;

  const coords = numbers.map(Number);
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;

  // Simple approach: treat pairs as x,y coordinates
  for (let i = 0; i < coords.length - 1; i += 2) {
    const x = coords[i];
    const y = coords[i + 1];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  if (!isFinite(minX) || !isFinite(minY)) return null;

  return {
    x: minX,
    y: minY,
    width: maxX - minX || 10,
    height: maxY - minY || 10,
  };
}
