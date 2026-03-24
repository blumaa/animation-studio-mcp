import {
  getViewBox,
  extractBoundingBoxesWithContext,
  type ViewBox,
  type ContextualBoundingBox,
} from "../rendering/svg-geometry.js";

export type ValidationSeverity = "error" | "warning" | "info";

export type ValidationCategory =
  | "off-viewport"
  | "too-small"
  | "overlap"
  | "empty-group"
  | "missing-id"
  | "composition"
  | "rendering";

export type ValidationIssue = {
  severity: ValidationSeverity;
  category: ValidationCategory;
  elementId?: string;
  message: string;
  suggestion: string;
};

export type ValidationOptions = {
  /** Only run off-viewport + too-small checks (for render_svg inline use) */
  quickMode?: boolean;
  /** Minimum area as percentage of viewBox to avoid too-small warning (default 0.5) */
  minAreaPercent?: number;
  /** Overlap intersection threshold as percentage of smaller element (default 50) */
  overlapThresholdPercent?: number;
  /** Promote all warnings to errors */
  strictMode?: boolean;
};

export type ValidationResult = {
  issues: ValidationIssue[];
  summary: string;
  passed: boolean;
};

export function validateScene(
  svgString: string,
  options: ValidationOptions = {}
): ValidationResult {
  const {
    quickMode = false,
    minAreaPercent = 0.5,
    overlapThresholdPercent = 50,
    strictMode = false,
  } = options;

  const viewBox = getViewBox(svgString);
  const boxes = extractBoundingBoxesWithContext(svgString);
  const issues: ValidationIssue[] = [];

  // Always run these checks
  checkOffViewport(boxes, viewBox, issues);
  checkTooSmall(boxes, viewBox, minAreaPercent, issues);

  if (!quickMode) {
    checkOverlap(boxes, overlapThresholdPercent, issues);
    checkEmptyGroups(svgString, issues);
    checkMissingIds(svgString, issues);
    checkComposition(boxes, viewBox, issues);
    checkEmojiInText(svgString, issues);
  }

  // Strict mode: promote warnings to errors
  if (strictMode) {
    for (const issue of issues) {
      if (issue.severity === "warning") {
        issue.severity = "error";
      }
    }
  }

  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const infoCount = issues.filter((i) => i.severity === "info").length;

  const parts: string[] = [];
  if (errorCount > 0) parts.push(`${errorCount} error${errorCount > 1 ? "s" : ""}`);
  if (warningCount > 0) parts.push(`${warningCount} warning${warningCount > 1 ? "s" : ""}`);
  if (infoCount > 0) parts.push(`${infoCount} info`);

  const summary =
    issues.length === 0
      ? "Scene validation passed — no issues found."
      : `Scene validation: ${parts.join(", ")}.`;

  return {
    issues,
    summary,
    passed: errorCount === 0,
  };
}

// --- Check: Off-viewport elements ---

function checkOffViewport(
  boxes: ContextualBoundingBox[],
  viewBox: ViewBox,
  issues: ValidationIssue[]
): void {
  const vbRight = viewBox.x + viewBox.width;
  const vbBottom = viewBox.y + viewBox.height;

  for (const box of boxes) {
    // Skip background elements — they intentionally bleed
    if (box.id.startsWith("bg-") || box.id === "bg-layer") continue;

    const boxRight = box.x + box.width;
    const boxBottom = box.y + box.height;

    // Fully outside
    const fullyOutside =
      boxRight <= viewBox.x ||
      box.x >= vbRight ||
      boxBottom <= viewBox.y ||
      box.y >= vbBottom;

    if (fullyOutside) {
      issues.push({
        severity: "error",
        category: "off-viewport",
        elementId: box.id,
        message: `#${box.id} is completely outside the viewport (position: ${Math.round(box.x)},${Math.round(box.y)} size: ${Math.round(box.width)}x${Math.round(box.height)}, viewport: ${viewBox.x},${viewBox.y} ${viewBox.width}x${viewBox.height})`,
        suggestion: `Move #${box.id} inside the viewport bounds or check its transform/position.`,
      });
      continue;
    }

    // Partially outside — calculate what percentage is clipped
    const visibleX = Math.max(box.x, viewBox.x);
    const visibleY = Math.max(box.y, viewBox.y);
    const visibleRight = Math.min(boxRight, vbRight);
    const visibleBottom = Math.min(boxBottom, vbBottom);
    const visibleArea = (visibleRight - visibleX) * (visibleBottom - visibleY);
    const totalArea = box.width * box.height;

    if (totalArea > 0) {
      const clippedPercent = ((totalArea - visibleArea) / totalArea) * 100;
      if (clippedPercent > 10) {
        issues.push({
          severity: "warning",
          category: "off-viewport",
          elementId: box.id,
          message: `#${box.id} is ${Math.round(clippedPercent)}% outside the viewport`,
          suggestion: `Adjust position of #${box.id} so it's fully visible within the viewport.`,
        });
      }
    }
  }
}

// --- Check: Too-small elements ---

function checkTooSmall(
  boxes: ContextualBoundingBox[],
  viewBox: ViewBox,
  minAreaPercent: number,
  issues: ValidationIssue[]
): void {
  const viewBoxArea = viewBox.width * viewBox.height;
  if (viewBoxArea === 0) return;

  const criticalThreshold = minAreaPercent / 5; // 0.1% by default

  for (const box of boxes) {
    // Skip overlay/ui elements and defs
    if (box.id.startsWith("grid-") || box.id.startsWith("bbox-") || box.id.startsWith("coord-")) continue;

    const elementArea = box.width * box.height;
    const areaPercent = (elementArea / viewBoxArea) * 100;

    if (areaPercent < criticalThreshold) {
      issues.push({
        severity: "error",
        category: "too-small",
        elementId: box.id,
        message: `#${box.id} is extremely small (${areaPercent.toFixed(3)}% of viewport area, ${Math.round(box.width)}x${Math.round(box.height)})`,
        suggestion: `Scale up #${box.id} — at this size it will be invisible to viewers.`,
      });
    } else if (areaPercent < minAreaPercent) {
      issues.push({
        severity: "warning",
        category: "too-small",
        elementId: box.id,
        message: `#${box.id} is very small (${areaPercent.toFixed(2)}% of viewport area, ${Math.round(box.width)}x${Math.round(box.height)})`,
        suggestion: `Consider scaling up #${box.id} for better visibility.`,
      });
    }
  }
}

// --- Check: Overlap/occlusion ---

function intersectionArea(a: ContextualBoundingBox, b: ContextualBoundingBox): number {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.width, b.x + b.width);
  const y2 = Math.min(a.y + a.height, b.y + b.height);
  if (x2 <= x1 || y2 <= y1) return 0;
  return (x2 - x1) * (y2 - y1);
}

function checkOverlap(
  boxes: ContextualBoundingBox[],
  thresholdPercent: number,
  issues: ValidationIssue[]
): void {
  // Group boxes by parent
  const byParent = new Map<string | undefined, ContextualBoundingBox[]>();
  for (const box of boxes) {
    const group = byParent.get(box.parentId) ?? [];
    group.push(box);
    byParent.set(box.parentId, group);
  }

  for (const [, siblings] of byParent) {
    // Skip if too many elements (performance guard)
    if (siblings.length > 100) continue;

    for (let i = 0; i < siblings.length; i++) {
      for (let j = i + 1; j < siblings.length; j++) {
        const a = siblings[i];
        const b = siblings[j];

        const overlap = intersectionArea(a, b);
        if (overlap === 0) continue;

        const smallerArea = Math.min(a.width * a.height, b.width * b.height);
        if (smallerArea === 0) continue;

        const overlapPercent = (overlap / smallerArea) * 100;

        if (overlapPercent >= thresholdPercent) {
          // The later element (higher sourceIndex) renders on top
          const onTop = a.sourceIndex > b.sourceIndex ? a : b;
          const underneath = a.sourceIndex > b.sourceIndex ? b : a;

          issues.push({
            severity: "warning",
            category: "overlap",
            elementId: underneath.id,
            message: `#${onTop.id} covers ${Math.round(overlapPercent)}% of #${underneath.id} (may be occluded)`,
            suggestion: `Check that #${underneath.id} is still visible beneath #${onTop.id}. Reorder elements or adjust positions if needed.`,
          });
        }
      }
    }
  }
}

// --- Check: Empty groups ---

function checkEmptyGroups(svgString: string, issues: ValidationIssue[]): void {
  // Find <g> elements with id that have no child elements
  const emptyGroupPattern = /<g\s+[^>]*id=["']([^"']+)["'][^>]*>\s*<\/g>/g;
  let match;

  while ((match = emptyGroupPattern.exec(svgString)) !== null) {
    issues.push({
      severity: "info",
      category: "empty-group",
      elementId: match[1],
      message: `#${match[1]} is an empty group with no visible children`,
      suggestion: `Add content to #${match[1]} or remove it if unused.`,
    });
  }
}

// --- Check: Missing IDs on layer children ---

function checkMissingIds(svgString: string, issues: ValidationIssue[]): void {
  // Find elements that are direct children of known layer groups but lack IDs
  const layerPattern = /<g\s+[^>]*id=["'](bg-layer|mg-layer|fg-layer|fx-layer|ui-layer)["'][^>]*>([\s\S]*?)<\/g>/g;
  let match;

  while ((match = layerPattern.exec(svgString)) !== null) {
    const layerId = match[1];
    const content = match[2];

    // Find direct child elements without IDs
    const childElementPattern = /<(rect|circle|ellipse|path|line|polyline|polygon|text|image|g)\s+(?![^>]*\bid=)/g;
    let childMatch;
    let count = 0;

    while ((childMatch = childElementPattern.exec(content)) !== null) {
      count++;
      if (count <= 3) {
        // Only report first few to avoid noise
        issues.push({
          severity: "warning",
          category: "missing-id",
          message: `A <${childMatch[1]}> in #${layerId} has no ID — it won't be individually targetable for animation`,
          suggestion: `Add an id attribute to this <${childMatch[1]}> element for GSAP targeting.`,
        });
      }
    }

    if (count > 3) {
      issues.push({
        severity: "warning",
        category: "missing-id",
        message: `${count - 3} more elements in #${layerId} are missing IDs`,
        suggestion: `Add IDs to elements that need to be animated individually.`,
      });
    }
  }
}

// --- Check: Composition balance ---

function checkComposition(
  boxes: ContextualBoundingBox[],
  viewBox: ViewBox,
  issues: ValidationIssue[]
): void {
  if (boxes.length < 2) return;

  // Filter to meaningful elements (skip overlays, tiny elements)
  const viewBoxArea = viewBox.width * viewBox.height;
  const meaningful = boxes.filter((b) => {
    if (b.id.startsWith("grid-") || b.id.startsWith("bbox-") || b.id.startsWith("coord-")) return false;
    if (b.id.startsWith("bg-") || b.id === "bg-layer") return false;
    const area = b.width * b.height;
    return area > viewBoxArea * 0.001; // skip tiny elements
  });

  if (meaningful.length < 2) return;

  // Calculate center-of-mass
  const thirdWidth = viewBox.width / 3;
  let leftCount = 0;
  let rightCount = 0;
  let topCount = 0;
  let bottomCount = 0;

  const thirdHeight = viewBox.height / 3;

  for (const box of meaningful) {
    const cx = box.x + box.width / 2 - viewBox.x;
    const cy = box.y + box.height / 2 - viewBox.y;

    if (cx < thirdWidth) leftCount++;
    else if (cx > thirdWidth * 2) rightCount++;

    if (cy < thirdHeight) topCount++;
    else if (cy > thirdHeight * 2) bottomCount++;
  }

  const total = meaningful.length;
  const threshold = 0.7;

  if (leftCount / total >= threshold) {
    issues.push({
      severity: "info",
      category: "composition",
      message: `${Math.round((leftCount / total) * 100)}% of elements are in the left third of the scene`,
      suggestion: `Consider distributing elements more evenly or using this as intentional negative space.`,
    });
  }

  if (rightCount / total >= threshold) {
    issues.push({
      severity: "info",
      category: "composition",
      message: `${Math.round((rightCount / total) * 100)}% of elements are in the right third of the scene`,
      suggestion: `Consider distributing elements more evenly or using this as intentional negative space.`,
    });
  }

  if (topCount / total >= threshold) {
    issues.push({
      severity: "info",
      category: "composition",
      message: `${Math.round((topCount / total) * 100)}% of elements are in the top third of the scene`,
      suggestion: `Consider distributing elements more evenly across the vertical space.`,
    });
  }

  if (bottomCount / total >= threshold) {
    issues.push({
      severity: "info",
      category: "composition",
      message: `${Math.round((bottomCount / total) * 100)}% of elements are in the bottom third of the scene`,
      suggestion: `Consider distributing elements more evenly across the vertical space.`,
    });
  }
}

function checkEmojiInText(svgString: string, issues: ValidationIssue[]): void {
  // Match emoji ranges: emoticons, symbols, dingbats, supplemental symbols, etc.
  const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F000}-\u{1F02F}]/u;

  // Find all <text> elements and check for emoji
  const textRegex = /<text[^>]*>([\s\S]*?)<\/text>/gi;
  let match;
  while ((match = textRegex.exec(svgString)) !== null) {
    const textContent = match[1].replace(/<[^>]*>/g, ""); // strip inner tags like <tspan>
    if (emojiRegex.test(textContent)) {
      issues.push({
        severity: "warning",
        category: "rendering",
        message: `Emoji detected in <text> element: "${textContent.trim().substring(0, 30)}..."`,
        suggestion: "Emoji won't render in resvg or many SVG renderers. Use SVG icon paths instead — see svg_reference for icon snippets.",
      });
    }
  }
}
