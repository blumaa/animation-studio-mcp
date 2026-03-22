import type { ToolDefinition, ToolHandler, ToolResult } from "./types.js";

const tools = new Map<string, ToolDefinition>();

export function registerTool(definition: ToolDefinition): void {
  tools.set(definition.name, definition);
}

export function listTools(): Array<{
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}> {
  return Array.from(tools.values()).map(({ name, description, inputSchema }) => ({
    name,
    description,
    inputSchema,
  }));
}

export async function callTool(
  name: string,
  args: Record<string, unknown>
): Promise<ToolResult> {
  const tool = tools.get(name);
  if (!tool) {
    return {
      content: [{ type: "text", text: `Unknown tool: ${name}` }],
      isError: true,
    };
  }

  try {
    return await tool.handler(args);
  } catch (err) {
    return {
      content: [
        {
          type: "text",
          text: `${name} failed: ${err instanceof Error ? err.message : String(err)}`,
        },
      ],
      isError: true,
    };
  }
}
