import { registerTool } from "../../registry.js";
import {
  launchAnimationPage,
  closeBrowser,
  screenshotAsContent,
  readElementProps,
  compareProps,
} from "./playwright-utils.js";

registerTool({
  name: "assert_element_props",
  description:
    "Load a page, optionally click an element or seek the timeline, then read computed properties of a target element and compare against expected values. Returns PASS/FAIL per property plus a screenshot. Use this to verify element positions, opacity, transforms, and other properties at specific animation states.",
  inputSchema: {
    type: "object",
    properties: {
      svg: {
        type: "string",
        description: "SVG markup string",
      },
      gsapCode: {
        type: "string",
        description: "GSAP animation code (inline mode)",
      },
      htmlFilePath: {
        type: "string",
        description: "Path to HTML file (alternative to svg+gsapCode)",
      },
      selector: {
        type: "string",
        description: "CSS selector of element to inspect",
      },
      click: {
        type: "string",
        description: "Optional: CSS selector to click before inspecting",
      },
      seekTo: {
        type: "number",
        description: "Optional: seek timeline to this time (seconds) before inspecting",
      },
      waitAfterAction: {
        type: "number",
        description: "Milliseconds to wait after click/seek (default 300)",
      },
      expected: {
        type: "object",
        description:
          "Key-value pairs of expected properties. Supports: x, y, width, height (from getBoundingClientRect), opacity, visibility, display, transform (from getComputedStyle), fill, stroke (SVG attributes).",
        additionalProperties: true,
      },
      tolerance: {
        type: "number",
        description: "Numeric tolerance for comparisons (default 5)",
      },
      width: {
        type: "number",
        description: "Viewport width in pixels (default 800)",
      },
      height: {
        type: "number",
        description: "Viewport height in pixels (default 600)",
      },
    },
    required: ["selector", "expected"],
  },
  handler: async (args) => {
    const selector = args.selector as string;
    const expected = args.expected as Record<string, unknown>;
    const click = args.click as string | undefined;
    const seekTo = args.seekTo as number | undefined;
    const waitAfterAction = (args.waitAfterAction as number) ?? 300;
    const tolerance = (args.tolerance as number) ?? 5;
    const width = (args.width as number) ?? 800;
    const height = (args.height as number) ?? 600;

    let browser: Awaited<ReturnType<typeof launchAnimationPage>>["browser"] | null = null;
    try {
      const result = await launchAnimationPage({
        svg: args.svg as string | undefined,
        gsapCode: args.gsapCode as string | undefined,
        htmlFilePath: args.htmlFilePath as string | undefined,
        width,
        height,
        waitForTimeline: seekTo !== undefined,
      });
      browser = result.browser;
      const { page } = result;

      // Perform actions
      if (seekTo !== undefined) {
        await page.evaluate((t: number) => {
          const tl = (window as any).tl || (window as any).gsap?.globalTimeline;
          if (!tl) throw new Error('No timeline found: assign your timeline to window.tl, or ensure GSAP is loaded globally');
          tl.seek(t);
        }, seekTo);
        await page.waitForTimeout(waitAfterAction);
      }

      if (click) {
        await page.click(click);
        await page.waitForTimeout(waitAfterAction);
      }

      // Read actual properties
      const actual = await readElementProps(page, selector);

      if (!actual) {
        await closeBrowser(browser);
        return {
          content: [
            {
              type: "text" as const,
              text: `FAIL: Element "${selector}" not found on page`,
            },
          ],
          isError: true,
        };
      }

      // Screenshot
      const img = await screenshotAsContent(page);
      await closeBrowser(browser);
      browser = null;

      // Compare properties
      const { allPassed, results } = compareProps(actual, expected, tolerance);

      const verdict = allPassed ? "PASS" : "FAIL";
      const report = `Assertion ${verdict} for "${selector}":\n${results.join("\n")}`;

      return {
        content: [
          { type: "text" as const, text: report },
          img,
        ],
      };
    } catch (err) {
      await closeBrowser(browser);
      return {
        content: [
          {
            type: "text" as const,
            text: `Assert error: ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
        isError: true,
      };
    }
  },
});
