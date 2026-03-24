import { readFile } from "node:fs/promises";
import { registerTool } from "../../registry.js";
import { validateScene, type ValidationResult } from "../../validation/scene-validator.js";

registerTool({
  name: "validate_scene",
  description:
    "Scan an SVG for common quality issues: off-viewport elements, too-small elements, overlap/occlusion, empty groups, missing IDs, and composition imbalance. Returns a structured report with errors, warnings, and suggestions. Use this as a quality gate BEFORE delivering any SVG — run it after every significant change. Professional animation studios always have a review step; this is yours.",
  inputSchema: {
    type: "object",
    properties: {
      svg: {
        type: "string",
        description: "SVG markup string",
      },
      svgFilePath: {
        type: "string",
        description: "Path to SVG file (alternative to inline svg)",
      },
      strictMode: {
        type: "boolean",
        description: "Treat warnings as errors (default false)",
      },
    },
    required: [],
  },
  handler: async (args) => {
    let svgString = args.svg as string | undefined;
    const svgFilePath = args.svgFilePath as string | undefined;
    const strictMode = (args.strictMode as boolean) ?? false;

    if (!svgString && !svgFilePath) {
      return {
        content: [
          {
            type: "text" as const,
            text: "Error: provide either 'svg' (inline markup) or 'svgFilePath'",
          },
        ],
        isError: true,
      };
    }

    if (svgFilePath && !svgString) {
      try {
        svgString = await readFile(svgFilePath, "utf-8");
      } catch (err) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error reading file: ${err instanceof Error ? err.message : String(err)}`,
            },
          ],
          isError: true,
        };
      }
    }

    if (!svgString) {
      return {
        content: [{ type: "text" as const, text: "Error: no SVG content" }],
        isError: true,
      };
    }

    try {
      const result = validateScene(svgString, { strictMode });
      const report = formatReport(result);

      return {
        content: [{ type: "text" as const, text: report }],
      };
    } catch (err) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Validation error: ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
        isError: true,
      };
    }
  },
});

function formatReport(result: ValidationResult): string {
  const lines: string[] = [];

  lines.push(`# Scene Validation Report`);
  lines.push("");
  lines.push(result.passed ? "PASSED" : "FAILED");
  lines.push(result.summary);
  lines.push("");

  if (result.issues.length === 0) {
    lines.push("No issues found. Scene is ready for delivery.");
    return lines.join("\n");
  }

  // Group by severity
  const errors = result.issues.filter((i) => i.severity === "error");
  const warnings = result.issues.filter((i) => i.severity === "warning");
  const infos = result.issues.filter((i) => i.severity === "info");

  if (errors.length > 0) {
    lines.push("## Errors (must fix)");
    for (const issue of errors) {
      lines.push(`- [${issue.category}] ${issue.message}`);
      lines.push(`  Fix: ${issue.suggestion}`);
    }
    lines.push("");
  }

  if (warnings.length > 0) {
    lines.push("## Warnings (should fix)");
    for (const issue of warnings) {
      lines.push(`- [${issue.category}] ${issue.message}`);
      lines.push(`  Fix: ${issue.suggestion}`);
    }
    lines.push("");
  }

  if (infos.length > 0) {
    lines.push("## Info");
    for (const issue of infos) {
      lines.push(`- [${issue.category}] ${issue.message}`);
      lines.push(`  Note: ${issue.suggestion}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
