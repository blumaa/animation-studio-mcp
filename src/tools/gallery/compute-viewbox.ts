/**
 * Compute a tight viewBox for an SVG component group string.
 * Parses the group's transform and child element geometry to estimate bounds.
 */

export type ViewBox = { x: number; y: number; width: number; height: number };

export function computeComponentViewBox(
  svgGroupString: string,
  padding = 0.1
): ViewBox {
  const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };

  walkGroup(svgGroupString, 0, 0, bounds);

  // Fallback if nothing found
  if (!Number.isFinite(bounds.minX)) {
    return { x: 0, y: 0, width: 800, height: 600 };
  }

  const rawW = bounds.maxX - bounds.minX;
  const rawH = bounds.maxY - bounds.minY;
  const pad = Math.max(rawW, rawH) * padding;

  return {
    x: Math.round(bounds.minX - pad),
    y: Math.round(bounds.minY - pad),
    width: Math.round(rawW + pad * 2),
    height: Math.round(rawH + pad * 2),
  };
}

type Bounds = { minX: number; minY: number; maxX: number; maxY: number };

function extendBounds(bounds: Bounds, x: number, y: number) {
  bounds.minX = Math.min(bounds.minX, x);
  bounds.minY = Math.min(bounds.minY, y);
  bounds.maxX = Math.max(bounds.maxX, x);
  bounds.maxY = Math.max(bounds.maxY, y);
}

function walkGroup(svg: string, parentTx: number, parentTy: number, bounds: Bounds) {
  // Parse the outermost group's transform
  const { tx, ty } = parseGroupTransform(svg, parentTx, parentTy);

  // Process all shape elements
  processRects(svg, tx, ty, bounds);
  processCircles(svg, tx, ty, bounds);
  processEllipses(svg, tx, ty, bounds);
  processLines(svg, tx, ty, bounds);
  processPaths(svg, tx, ty, bounds);

  // Recurse into nested <g> elements (skip the outermost one)
  const innerContent = extractInnerContent(svg);
  if (innerContent) {
    const nestedGroupRegex = /<g\b[^>]*>[\s\S]*?<\/g>/g;
    let match;
    while ((match = nestedGroupRegex.exec(innerContent)) !== null) {
      walkGroup(match[0], tx, ty, bounds);
    }
  }
}

function parseGroupTransform(
  svg: string,
  parentTx: number,
  parentTy: number
): { tx: number; ty: number } {
  const transformMatch = svg.match(
    /<g\b[^>]*transform\s*=\s*["']([^"']*)["']/
  );
  if (transformMatch) {
    const translateMatch = transformMatch[1].match(
      /translate\(\s*([-\d.]+)[\s,]+([-\d.]+)\s*\)/
    );
    if (translateMatch) {
      return {
        tx: parentTx + parseFloat(translateMatch[1]),
        ty: parentTy + parseFloat(translateMatch[2]),
      };
    }
  }
  return { tx: parentTx, ty: parentTy };
}

function extractInnerContent(svg: string): string | null {
  const match = svg.match(/<g\b[^>]*>([\s\S]*)<\/g>\s*$/);
  return match ? match[1] : null;
}

function processRects(svg: string, tx: number, ty: number, bounds: Bounds) {
  const regex = /<rect\b([^/>]*)\/?>/g;
  let match;
  while ((match = regex.exec(svg)) !== null) {
    const attrs = match[1];
    const x = parseAttr(attrs, "x", 0);
    const y = parseAttr(attrs, "y", 0);
    const w = parseAttr(attrs, "width", 0);
    const h = parseAttr(attrs, "height", 0);
    extendBounds(bounds, tx + x, ty + y);
    extendBounds(bounds, tx + x + w, ty + y + h);
  }
}

function processCircles(svg: string, tx: number, ty: number, bounds: Bounds) {
  const regex = /<circle\b([^/>]*)\/?>/g;
  let match;
  while ((match = regex.exec(svg)) !== null) {
    const attrs = match[1];
    const cx = parseAttr(attrs, "cx", 0);
    const cy = parseAttr(attrs, "cy", 0);
    const r = parseAttr(attrs, "r", 0);
    extendBounds(bounds, tx + cx - r, ty + cy - r);
    extendBounds(bounds, tx + cx + r, ty + cy + r);
  }
}

function processEllipses(svg: string, tx: number, ty: number, bounds: Bounds) {
  const regex = /<ellipse\b([^/>]*)\/?>/g;
  let match;
  while ((match = regex.exec(svg)) !== null) {
    const attrs = match[1];
    const cx = parseAttr(attrs, "cx", 0);
    const cy = parseAttr(attrs, "cy", 0);
    const rx = parseAttr(attrs, "rx", 0);
    const ry = parseAttr(attrs, "ry", 0);
    extendBounds(bounds, tx + cx - rx, ty + cy - ry);
    extendBounds(bounds, tx + cx + rx, ty + cy + ry);
  }
}

function processLines(svg: string, tx: number, ty: number, bounds: Bounds) {
  const regex = /<line\b([^/>]*)\/?>/g;
  let match;
  while ((match = regex.exec(svg)) !== null) {
    const attrs = match[1];
    const x1 = parseAttr(attrs, "x1", 0);
    const y1 = parseAttr(attrs, "y1", 0);
    const x2 = parseAttr(attrs, "x2", 0);
    const y2 = parseAttr(attrs, "y2", 0);
    extendBounds(bounds, tx + x1, ty + y1);
    extendBounds(bounds, tx + x2, ty + y2);
  }
}

function processPaths(svg: string, tx: number, ty: number, bounds: Bounds) {
  const regex = /<path\b[^>]*\bd\s*=\s*["']([^"']*)["'][^>]*\/?>/g;
  let match;
  while ((match = regex.exec(svg)) !== null) {
    const d = match[1];
    extractPathPoints(d, tx, ty, bounds);
  }
}

function extractPathPoints(
  d: string,
  tx: number,
  ty: number,
  bounds: Bounds
) {
  // Extract all coordinate pairs from path data
  // Match command letters followed by number sequences
  const cmdRegex = /([MLHVCSQTAZmlhvcsqtaz])/g;

  // Simple approach: split by commands, extract all numbers as coordinate pairs
  // We only handle absolute commands for bounds estimation
  const tokens: string[] = [];
  let lastIdx = 0;

  let cmdMatch;
  while ((cmdMatch = cmdRegex.exec(d)) !== null) {
    if (cmdMatch.index > lastIdx) {
      tokens.push(d.substring(lastIdx, cmdMatch.index).trim());
    }
    tokens.push(cmdMatch[1]);
    lastIdx = cmdMatch.index + 1;
  }
  if (lastIdx < d.length) {
    tokens.push(d.substring(lastIdx).trim());
  }

  let currentX = 0;
  let currentY = 0;
  let cmd = "";

  for (const token of tokens) {
    if (/^[MLHVCSQTAZmlhvcsqtaz]$/.test(token)) {
      cmd = token;
      continue;
    }

    const nums: number[] = [];
    let nm;
    const nr = /-?[\d.]+/g;
    while ((nm = nr.exec(token)) !== null) {
      nums.push(parseFloat(nm[0]));
    }

    if (nums.length === 0) continue;

    switch (cmd) {
      case "M":
      case "L":
      case "T":
        // Pairs of absolute coords
        for (let i = 0; i + 1 < nums.length; i += 2) {
          currentX = nums[i];
          currentY = nums[i + 1];
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "m":
      case "l":
      case "t":
        for (let i = 0; i + 1 < nums.length; i += 2) {
          currentX += nums[i];
          currentY += nums[i + 1];
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "H":
        for (const n of nums) {
          currentX = n;
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "h":
        for (const n of nums) {
          currentX += n;
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "V":
        for (const n of nums) {
          currentY = n;
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "v":
        for (const n of nums) {
          currentY += n;
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "C":
        // 6 nums per segment: cp1x cp1y cp2x cp2y x y
        for (let i = 0; i + 5 < nums.length; i += 6) {
          extendBounds(bounds, tx + nums[i], ty + nums[i + 1]);
          extendBounds(bounds, tx + nums[i + 2], ty + nums[i + 3]);
          currentX = nums[i + 4];
          currentY = nums[i + 5];
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "c":
        for (let i = 0; i + 5 < nums.length; i += 6) {
          extendBounds(bounds, tx + currentX + nums[i], ty + currentY + nums[i + 1]);
          extendBounds(bounds, tx + currentX + nums[i + 2], ty + currentY + nums[i + 3]);
          currentX += nums[i + 4];
          currentY += nums[i + 5];
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "Q":
        // 4 nums: cp x cp y end x end y
        for (let i = 0; i + 3 < nums.length; i += 4) {
          extendBounds(bounds, tx + nums[i], ty + nums[i + 1]);
          currentX = nums[i + 2];
          currentY = nums[i + 3];
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "q":
        for (let i = 0; i + 3 < nums.length; i += 4) {
          extendBounds(bounds, tx + currentX + nums[i], ty + currentY + nums[i + 1]);
          currentX += nums[i + 2];
          currentY += nums[i + 3];
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "S":
        for (let i = 0; i + 3 < nums.length; i += 4) {
          extendBounds(bounds, tx + nums[i], ty + nums[i + 1]);
          currentX = nums[i + 2];
          currentY = nums[i + 3];
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "s":
        for (let i = 0; i + 3 < nums.length; i += 4) {
          extendBounds(bounds, tx + currentX + nums[i], ty + currentY + nums[i + 1]);
          currentX += nums[i + 2];
          currentY += nums[i + 3];
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "A":
        // 7 nums per arc: rx ry rot large-arc sweep x y
        for (let i = 0; i + 6 < nums.length; i += 7) {
          currentX = nums[i + 5];
          currentY = nums[i + 6];
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "a":
        for (let i = 0; i + 6 < nums.length; i += 7) {
          currentX += nums[i + 5];
          currentY += nums[i + 6];
          extendBounds(bounds, tx + currentX, ty + currentY);
        }
        break;
      case "Z":
      case "z":
        break;
    }
  }
}

function parseAttr(attrs: string, name: string, defaultVal: number): number {
  // Match attribute, handling both name="value" and name='value'
  const regex = new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`);
  const match = attrs.match(regex);
  if (match) {
    const val = parseFloat(match[1]);
    return Number.isFinite(val) ? val : defaultVal;
  }
  return defaultVal;
}
