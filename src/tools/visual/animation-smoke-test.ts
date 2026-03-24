import { registerTool } from "../../registry.js";
import {
  launchAnimationPage,
  closeBrowser,
  screenshotAsContent,
  readElementProps,
  compareProps,
} from "./playwright-utils.js";

type SmokeTestStep = {
  label: string;
  action: "click" | "seek" | "wait" | "none";
  target?: string;
  waitMs?: number;
  assertions?: {
    selector: string;
    expected: Record<string, unknown>;
  };
};

registerTool({
  name: "animation_smoke_test",
  description:
    "Run a sequence of test steps (click, seek, assert) in a single browser session with screenshots at each step. Use this to verify multi-step interactions and complex animation flows — like opening a menu, clicking a color swatch, and verifying the result.",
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
      steps: {
        type: "array",
        description: "Array of test steps to execute sequentially",
        items: {
          type: "object",
          properties: {
            label: {
              type: "string",
              description: "Human-readable step name",
            },
            action: {
              type: "string",
              enum: ["click", "seek", "wait", "none"],
              description: "Action to perform",
            },
            target: {
              type: "string",
              description:
                "CSS selector (for click) or time in seconds as string (for seek)",
            },
            waitMs: {
              type: "number",
              description: "Milliseconds to wait after action (default 300)",
            },
            assertions: {
              type: "object",
              description: "Optional property assertions on an element",
              properties: {
                selector: {
                  type: "string",
                  description: "CSS selector of element to assert on",
                },
                expected: {
                  type: "object",
                  description: "Key-value pairs of expected properties",
                  additionalProperties: true,
                },
              },
              required: ["selector", "expected"],
            },
          },
          required: ["label", "action"],
        },
      },
      tolerance: {
        type: "number",
        description: "Numeric tolerance for property comparisons (default 5)",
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
    required: ["steps"],
  },
  handler: async (args) => {
    const steps = args.steps as SmokeTestStep[];
    const width = (args.width as number) ?? 800;
    const height = (args.height as number) ?? 600;
    const tolerance = (args.tolerance as number) ?? 5;

    if (steps.length === 0) {
      return {
        content: [
          { type: "text" as const, text: "Error: steps array must not be empty" },
        ],
        isError: true,
      };
    }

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

      await page.waitForTimeout(200);

      const content: Array<
        | { type: "text"; text: string }
        | { type: "image"; data: string; mimeType: string }
      > = [];
      let totalSteps = steps.length;
      let passedSteps = 0;

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        const waitMs = step.waitMs ?? 300;
        let stepPassed = true;
        const stepResults: string[] = [];

        // Execute action
        switch (step.action) {
          case "click":
            if (step.target) {
              await page.click(step.target);
            }
            break;
          case "seek":
            if (step.target) {
              const seekTime = parseFloat(step.target);
              await page.evaluate((t: number) => {
                const tl = (window as any).tl || (window as any).gsap?.globalTimeline;
                if (!tl) throw new Error('No timeline found: assign your timeline to window.tl, or ensure GSAP is loaded globally');
                tl.seek(t);
              }, seekTime);
            }
            break;
          case "wait":
          case "none":
            break;
        }

        await page.waitForTimeout(waitMs);

        // Run assertions if present
        if (step.assertions) {
          const { selector, expected } = step.assertions;
          const actual = await readElementProps(page, selector);

          if (!actual) {
            stepPassed = false;
            stepResults.push(`    FAIL: Element "${selector}" not found`);
          } else {
            const comparison = compareProps(actual, expected, tolerance);
            if (!comparison.allPassed) stepPassed = false;
            stepResults.push(...comparison.results.map(r => `  ${r}`));
          }
        }

        if (stepPassed) passedSteps++;

        // Screenshot
        const img = await screenshotAsContent(page);

        const verdict = stepPassed ? "PASS" : "FAIL";
        const assertionText = stepResults.length > 0
          ? `\n${stepResults.join("\n")}`
          : "";
        content.push({
          type: "text" as const,
          text: `Step ${i + 1}: ${verdict} — ${step.label} (${step.action}${step.target ? ` "${step.target}"` : ""})${assertionText}`,
        });
        content.push(img);
      }

      await closeBrowser(browser);
      browser = null;

      const overallVerdict = passedSteps === totalSteps ? "PASS" : "FAIL";
      content.unshift({
        type: "text" as const,
        text: `Smoke Test ${overallVerdict}: ${passedSteps}/${totalSteps} steps passed`,
      });

      return { content };
    } catch (err) {
      await closeBrowser(browser);
      return {
        content: [
          {
            type: "text" as const,
            text: `Smoke test error: ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
        isError: true,
      };
    }
  },
});
