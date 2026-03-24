import { extractBoundingBoxes, type BoundingBox } from "./svg-geometry.js";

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

  const rects = boxes.map((box: BoundingBox, i: number) => {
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

  const markers = boxes.map((box: BoundingBox) => {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    return `<circle cx="${cx}" cy="${cy}" r="3" fill="rgba(255,0,0,0.8)"/>
<text x="${cx + 5}" y="${cy - 5}" fill="rgba(255,0,0,0.8)" font-size="8" font-family="monospace">(${Math.round(cx)},${Math.round(cy)})</text>`;
  });

  return `<g id="coord-overlay" pointer-events="none">${markers.join("")}</g>`;
}
