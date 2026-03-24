import { XMLParser } from "fast-xml-parser";
import { getSvgDimensions } from "./resvg-renderer.js";

export type BoundingBox = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ViewBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export function getViewBox(svgString: string): ViewBox {
  const match = svgString.match(/viewBox=["']([^"']+)["']/);
  if (match) {
    const parts = match[1].split(/[\s,]+/).map(Number);
    if (parts.length === 4) {
      return { x: parts[0] || 0, y: parts[1] || 0, width: parts[2] || 800, height: parts[3] || 600 };
    }
  }
  const dims = getSvgDimensions(svgString);
  return { x: 0, y: 0, ...dims };
}

export function extractBoundingBoxes(svgString: string): BoundingBox[] {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    isArray: (name) =>
      ["g", "rect", "circle", "ellipse", "path", "line", "polyline", "polygon", "text", "image", "use"].includes(name),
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

export type ContextualBoundingBox = BoundingBox & {
  parentId?: string;
  sourceIndex: number;
};

export type Transform2D = {
  translateX: number;
  translateY: number;
  scaleX: number;
  scaleY: number;
};

const IDENTITY_TRANSFORM: Transform2D = {
  translateX: 0,
  translateY: 0,
  scaleX: 1,
  scaleY: 1,
};

/**
 * Parse an SVG transform attribute into translate + scale components.
 * Handles: translate(x,y), scale(s), scale(sx,sy), matrix(a,b,c,d,e,f).
 * Skips rotate/skew (rare in scene layout, would need full matrix math).
 */
export function parseTransform(transformAttr: string): Transform2D {
  const result: Transform2D = { ...IDENTITY_TRANSFORM };

  // Handle translate
  const translateMatch = transformAttr.match(
    /translate\(\s*([^,\s)]+)[\s,]*([^)]*)\)/
  );
  if (translateMatch) {
    result.translateX = parseFloat(translateMatch[1]) || 0;
    result.translateY = parseFloat(translateMatch[2]) || 0;
  }

  // Handle scale
  const scaleMatch = transformAttr.match(
    /scale\(\s*([^,\s)]+)[\s,]*([^)]*)\)/
  );
  if (scaleMatch) {
    result.scaleX = parseFloat(scaleMatch[1]) || 1;
    result.scaleY = scaleMatch[2] ? parseFloat(scaleMatch[2]) || 1 : result.scaleX;
  }

  // Handle matrix(a,b,c,d,e,f) — extract scale (a,d) and translate (e,f)
  const matrixMatch = transformAttr.match(
    /matrix\(\s*([^,\s)]+)[\s,]+([^,\s)]+)[\s,]+([^,\s)]+)[\s,]+([^,\s)]+)[\s,]+([^,\s)]+)[\s,]+([^)]+)\)/
  );
  if (matrixMatch) {
    result.scaleX = parseFloat(matrixMatch[1]) || 1;
    result.scaleY = parseFloat(matrixMatch[4]) || 1;
    result.translateX = parseFloat(matrixMatch[5]) || 0;
    result.translateY = parseFloat(matrixMatch[6]) || 0;
  }

  return result;
}

/**
 * Combine parent and child transforms: child is applied first, then parent.
 */
export function combineTransforms(parent: Transform2D, child: Transform2D): Transform2D {
  return {
    translateX: parent.translateX + child.translateX * parent.scaleX,
    translateY: parent.translateY + child.translateY * parent.scaleY,
    scaleX: parent.scaleX * child.scaleX,
    scaleY: parent.scaleY * child.scaleY,
  };
}

/**
 * Apply a transform to a bounding box.
 */
export function applyTransform(
  box: { x: number; y: number; width: number; height: number },
  transform: Transform2D
): { x: number; y: number; width: number; height: number } {
  return {
    x: box.x * transform.scaleX + transform.translateX,
    y: box.y * transform.scaleY + transform.translateY,
    width: box.width * Math.abs(transform.scaleX),
    height: box.height * Math.abs(transform.scaleY),
  };
}

export function extractBoundingBoxesWithContext(svgString: string): ContextualBoundingBox[] {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    isArray: (name) =>
      ["g", "rect", "circle", "ellipse", "path", "line", "polyline", "polygon", "text", "image", "use"].includes(name),
  });

  let parsed: Record<string, unknown>;
  try {
    parsed = parser.parse(svgString);
  } catch {
    return [];
  }

  const boxes: ContextualBoundingBox[] = [];
  let index = 0;

  function walk(node: unknown, parentId?: string, parentTransform: Transform2D = IDENTITY_TRANSFORM): void {
    if (!node || typeof node !== "object") return;
    const obj = node as Record<string, unknown>;

    // Accumulate this node's transform with parent
    const transformAttr = obj["@_transform"] as string | undefined;
    const localTransform = transformAttr
      ? parseTransform(transformAttr)
      : IDENTITY_TRANSFORM;
    const accumulatedTransform = combineTransforms(parentTransform, localTransform);

    const id = obj["@_id"] as string | undefined;
    if (id) {
      const box = estimateBoundingBox(obj);
      if (box) {
        // Apply the accumulated transform chain to the raw bounding box
        const transformedBox = applyTransform(box, accumulatedTransform);
        boxes.push({ id, ...transformedBox, parentId, sourceIndex: index++ });
      }
    }

    const currentId = id || parentId;
    for (const key of Object.keys(obj)) {
      if (key.startsWith("@_")) continue;
      const child = obj[key];
      if (Array.isArray(child)) {
        for (const item of child) {
          walk(item, currentId, accumulatedTransform);
        }
      } else if (typeof child === "object" && child !== null) {
        walk(child, currentId, accumulatedTransform);
      }
    }
  }

  walk(parsed);
  return boxes;
}

function walkForIds(node: unknown, boxes: BoundingBox[]): void {
  if (!node || typeof node !== "object") return;
  const obj = node as Record<string, unknown>;

  const id = obj["@_id"] as string | undefined;
  if (id) {
    const box = estimateBoundingBox(obj);
    if (box) {
      boxes.push({ id, ...box });
    }
  }

  for (const key of Object.keys(obj)) {
    if (key.startsWith("@_")) continue;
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

export function estimateBoundingBox(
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

export function estimatePathBounds(
  d: string
): { x: number; y: number; width: number; height: number } | null {
  const numbers = d.match(/-?\d+\.?\d*/g);
  if (!numbers || numbers.length < 2) return null;

  const coords = numbers.map(Number);
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;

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
