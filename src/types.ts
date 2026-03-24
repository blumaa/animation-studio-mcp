import { z } from "zod";

// Knowledge tool schemas
export const KnowledgeQuerySchema = z.object({
  query: z.string().describe("Search query for the knowledge base"),
  topic: z.string().optional().describe("Optional topic filter to narrow results"),
});

export const FrameworkSvgQuerySchema = z.object({
  query: z.string().describe("Search query about SVG integration in frameworks"),
  framework: z
    .enum(["react", "nextjs", "vue", "svelte", "vanilla"])
    .optional()
    .describe("Framework to filter results for"),
});

export const SvgResourcesQuerySchema = z.object({
  query: z.string().describe("Search query for SVG resources"),
  category: z
    .enum(["free-svgs", "optimization", "icon-libraries", "community"])
    .optional()
    .describe("Category to filter results"),
});

// Visual tool schemas
export const RenderSvgSchema = z.object({
  svg: z.string().optional().describe("SVG markup string"),
  svgFilePath: z.string().optional().describe("Path to SVG file (alternative to inline svg)"),
  width: z.number().optional().default(800).describe("Output width in pixels"),
  height: z.number().optional().describe("Output height in pixels"),
  showGrid: z.boolean().optional().default(false).describe("Show coordinate grid overlay"),
  showBoundingBoxes: z
    .boolean()
    .optional()
    .default(false)
    .describe("Show bounding boxes for elements with IDs"),
  showCoordinates: z
    .boolean()
    .optional()
    .default(false)
    .describe("Show coordinate labels on elements"),
});

export const InspectElementSchema = z.object({
  svg: z.string().optional().describe("SVG markup string"),
  svgFilePath: z.string().optional().describe("Path to SVG file"),
  elementId: z.string().describe("ID of the element to inspect"),
});

export const CompareSvgsSchema = z.object({
  svgBefore: z.string().describe("First SVG markup (before state)"),
  svgAfter: z.string().describe("Second SVG markup (after state)"),
  mode: z
    .enum(["side-by-side", "overlay"])
    .optional()
    .default("side-by-side")
    .describe("Comparison mode"),
});

// Workflow tool schemas
export const SceneBlueprintSchema = z.object({
  description: z.string().describe("Natural language description of the scene to plan"),
  style: z
    .string()
    .optional()
    .describe("Art style reference (e.g., 'Picasso', 'UPA', 'Bauhaus')"),
});

export const AnimationPlanSchema = z.object({
  sceneDescription: z.string().describe("Description of the scene to animate"),
  interactions: z
    .array(z.string())
    .describe("List of desired interactions/animations (e.g., 'door swings open')"),
  style: z.string().optional().describe("Animation style preference"),
});

// Validation tool schemas
export const ValidateSceneSchema = z.object({
  svg: z.string().optional().describe("SVG markup string"),
  svgFilePath: z.string().optional().describe("Path to SVG file"),
  strictMode: z.boolean().optional().default(false).describe("Treat warnings as errors"),
});

// Tool handler type
export type ToolHandler = (args: Record<string, unknown>) => Promise<ToolResult>;

export type ToolResult = {
  content: Array<
    | { type: "text"; text: string }
    | { type: "image"; data: string; mimeType: string }
  >;
  isError?: boolean;
};

export type ToolDefinition = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  handler: ToolHandler;
};
