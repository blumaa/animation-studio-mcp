import { registerTool } from "../../registry.js";
import {
  launchAnimationPage,
  closeBrowser,
  screenshotAsContent,
} from "./playwright-utils.js";

registerTool({
  name: "interact_screenshot",
  description:
    "Load an HTML page with SVG+GSAP, click an element by CSS selector, and screenshot the result. Returns before and after screenshots. Use this to test click-triggered animations like menus, buttons, and toggles that cannot be verified with static rendering.",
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
      click: {
        type: "string",
        description: "CSS selector of element to click",
      },
      waitAfterClick: {
        type: "number",
        description: "Milliseconds to wait after click for animation to complete (default 500)",
      },
      width: {
        type: "number",
        description: "Viewport width in pixels (default 800)",
      },
      height: {
        type: "number",
        description: "Viewport height in pixels (default 600)",
      },
      force: {
        type: "boolean",
        description: "Force click even on animated/moving elements (skips Playwright actionability checks). Default false.",
      },
    },
    required: ["click"],
  },
  handler: async (args) => {
    const click = args.click as string;
    const waitAfterClick = (args.waitAfterClick as number) ?? 500;
    const force = (args.force as boolean) ?? false;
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
        waitForTimeline: false,
      });
      browser = result.browser;
      const { page } = result;

      // Wait for page to settle
      await page.waitForTimeout(200);

      // Before screenshot
      const beforeImg = await screenshotAsContent(page);

      // Click the element
      await page.click(click, { force });
      await page.waitForTimeout(waitAfterClick);

      // After screenshot
      const afterImg = await screenshotAsContent(page);

      await closeBrowser(browser);
      browser = null;

      return {
        content: [
          { type: "text" as const, text: `Before clicking "${click}":` },
          beforeImg,
          { type: "text" as const, text: `After clicking "${click}" (waited ${waitAfterClick}ms):` },
          afterImg,
        ],
      };
    } catch (err) {
      await closeBrowser(browser);
      return {
        content: [
          {
            type: "text" as const,
            text: `Interact screenshot error: ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
        isError: true,
      };
    }
  },
});
