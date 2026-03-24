import { chromium, type Browser, type Page } from "playwright";

/**
 * Resolve htmlFilePath to a navigation URL.
 * Supports both local file paths (prepends file://) and URLs (http/https used as-is).
 */
export function resolveNavigationUrl(htmlFilePath: string): string {
  if (htmlFilePath.startsWith("http://") || htmlFilePath.startsWith("https://")) {
    return htmlFilePath;
  }
  return `file://${htmlFilePath}`;
}

export type AnimationPageOptions = {
  svg?: string;
  gsapCode?: string;
  htmlFilePath?: string;
  width?: number;
  height?: number;
  waitForTimeline?: boolean;
};

export type AnimationPage = {
  browser: Browser;
  page: Page;
};

/**
 * Build HTML wrapper that loads GSAP from CDN and injects SVG + animation code.
 * Shared by storyboard, GIF renderer, and interactive testing tools.
 */
export function buildAnimationHtml(
  svg: string,
  gsapCode: string,
  width: number,
  height: number
): string {
  return `<!DOCTYPE html>
<html>
<head>
<style>
  * { margin: 0; padding: 0; }
  body { width: ${width}px; height: ${height}px; overflow: hidden; background: white; }
  svg { width: 100%; height: 100%; }
</style>
<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"><\/script>
</head>
<body>
${svg}
<script>
  ${gsapCode}
<\/script>
</body>
</html>`;
}

/**
 * Launch a headless Chromium page with SVG+GSAP content loaded.
 *
 * Two modes:
 * - Inline: provide svg + gsapCode, builds HTML from template
 * - File: provide htmlFilePath, loads via file:// so relative scripts resolve
 *
 * When waitForTimeline is true (default), waits for window.tl to exist and pauses it.
 * When false, skips timeline detection (for click-triggered animations).
 */
export async function launchAnimationPage(
  options: AnimationPageOptions
): Promise<AnimationPage> {
  const width = options.width ?? 400;
  const height = options.height ?? 300;
  const waitForTimeline = options.waitForTimeline ?? true;

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width, height });

  if (options.htmlFilePath) {
    const url = resolveNavigationUrl(options.htmlFilePath);
    await page.goto(url, {
      waitUntil: "networkidle",
    });
  } else if (options.svg && options.gsapCode) {
    const html = buildAnimationHtml(options.svg, options.gsapCode, width, height);
    await page.setContent(html, { waitUntil: "networkidle" });
  } else {
    await browser.close();
    throw new Error(
      "Must provide either htmlFilePath or both svg and gsapCode"
    );
  }

  if (waitForTimeline) {
    try {
      await page.waitForFunction("window.tl !== undefined", { timeout: 5000 });
      await page.evaluate("void window.tl.pause()");
    } catch {
      // Timeline not found — not an error, some pages use click-triggered timelines
    }
  }

  return { browser, page };
}

/**
 * Safely close a browser instance. No-op if null.
 */
export async function closeBrowser(browser: Browser | null): Promise<void> {
  if (!browser) return;
  try {
    await browser.close();
  } catch {
    // Already closed or crashed — ignore
  }
}

/**
 * Take a screenshot and return it as a base64 content block.
 */
export async function screenshotAsContent(
  page: Page
): Promise<{ type: "image"; data: string; mimeType: string }> {
  const screenshot = await page.screenshot({ type: "png" });
  return {
    type: "image" as const,
    data: Buffer.from(screenshot).toString("base64"),
    mimeType: "image/png",
  };
}

/**
 * CSS color property names — used for case-insensitive comparison.
 */
const COLOR_PROPS = new Set(["fill", "stroke", "color", "backgroundColor", "borderColor"]);

/**
 * Read computed element properties via Playwright.
 * Returns null if element not found.
 */
export async function readElementProps(
  page: Page,
  selector: string
): Promise<Record<string, unknown> | null> {
  return page.evaluate((sel: string) => {
    const el = document.querySelector(sel);
    if (!el) return null;

    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const htmlEl = el as HTMLElement;

    const rgbToHex = (color: string): string => {
      const m = color.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (m) {
        return '#' + [m[1], m[2], m[3]].map(n =>
          parseInt(n).toString(16).padStart(2, '0')
        ).join('');
      }
      return color;
    };

    const getFillStroke = (prop: 'fill' | 'stroke'): string => {
      const inline = htmlEl.style?.getPropertyValue(prop);
      if (inline) return rgbToHex(inline);
      const attr = (el as SVGElement).getAttribute?.(prop);
      if (attr) return attr;
      return rgbToHex(style.getPropertyValue(prop) || '');
    };

    return {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      opacity: style.opacity,
      visibility: style.visibility,
      display: style.display,
      transform: style.transform,
      fill: getFillStroke('fill'),
      stroke: getFillStroke('stroke'),
    };
  }, selector);
}

/**
 * Compare actual element properties against expected values.
 * Uses numeric tolerance for numbers, case-insensitive comparison for color properties.
 */
export function compareProps(
  actual: Record<string, unknown>,
  expected: Record<string, unknown>,
  tolerance: number
): { allPassed: boolean; results: string[] } {
  const results: string[] = [];
  let allPassed = true;

  for (const [key, expectedValue] of Object.entries(expected)) {
    const actualValue = actual[key];
    let passed = false;

    if (typeof expectedValue === "number" && typeof actualValue === "number") {
      passed = Math.abs(actualValue - expectedValue) <= tolerance;
    } else if (COLOR_PROPS.has(key)) {
      passed = String(actualValue).toLowerCase() === String(expectedValue).toLowerCase();
    } else {
      passed = String(actualValue) === String(expectedValue);
    }

    const status = passed ? "PASS" : "FAIL";
    if (!passed) allPassed = false;
    results.push(
      `  ${status}: ${key} — expected: ${expectedValue}, actual: ${actualValue}`
    );
  }

  return { allPassed, results };
}
