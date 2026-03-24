import { readFile } from "node:fs/promises";
import { registerTool } from "../../registry.js";
import { onClaudeMessage, waitForMessage, type ChatState } from "../shared/chat.js";
import { startPreviewServer, stopPreviewServer, type PreviewServer } from "./preview-server.js";
import { getActiveGallery } from "../gallery/start-gallery.js";

let activePreview: PreviewServer | null = null;

export function getActiveChatState(): ChatState | null {
  if (activePreview) return activePreview.chat;
  const gallery = getActiveGallery();
  if (gallery) return gallery.chat;
  return null;
}

registerTool({
  name: "start_preview",
  description:
    "Start a React-based animation preview server. Serves SVG + GSAP code with live updates via WebSocket. Includes chat panel for feedback. Use update_preview_svg/update_preview_animation to push changes without restarting.",
  inputSchema: {
    type: "object",
    properties: {
      htmlFilePath: { type: "string", description: "Path to HTML file (SVG + GSAP extracted automatically)" },
      svg: { type: "string", description: "SVG markup string" },
      gsapCode: { type: "string", description: "GSAP animation code string" },
    },
  },
  handler: async (args) => {
    let svg = args.svg as string | undefined;
    let gsapCode = args.gsapCode as string | undefined;
    const htmlFilePath = args.htmlFilePath as string | undefined;

    // Extract SVG and GSAP from HTML file
    if (htmlFilePath && !svg) {
      try {
        const html = await readFile(htmlFilePath, "utf-8");
        const svgMatch = html.match(/<svg[\s\S]*<\/svg>/i);
        if (svgMatch) svg = svgMatch[0];
        const scriptMatch = html.match(/<script>[\s\S]*?<\/script>/gi);
        if (scriptMatch) {
          gsapCode = scriptMatch.map(s => s.replace(/<\/?script>/gi, "")).join("\n");
        }
      } catch (err) {
        return { content: [{ type: "text" as const, text: `Error reading file: ${err instanceof Error ? err.message : String(err)}` }], isError: true };
      }
    }

    if (!svg) {
      return { content: [{ type: "text" as const, text: "Error: provide svg, or htmlFilePath containing SVG" }], isError: true };
    }

    if (activePreview) { stopPreviewServer(activePreview); activePreview = null; }

    activePreview = await startPreviewServer(svg, gsapCode || "");

    return {
      content: [{
        type: "text" as const,
        text: `Preview running at http://localhost:${activePreview.port}/\n\nReact app with chat panel. Use:\n- get_preview_feedback to receive messages\n- send_preview_message to reply\n- update_preview_svg to push SVG changes\n- update_preview_animation to push GSAP changes\n- stop_preview to stop`,
      }],
    };
  },
});

registerTool({
  name: "get_preview_feedback",
  description: "Wait for the next message from the user's chat panel (works for both preview and gallery).",
  inputSchema: {
    type: "object",
    properties: {
      timeout: { type: "number", description: "Max seconds to wait (default 300)" },
    },
  },
  handler: async (args) => {
    const chat = getActiveChatState();
    if (!chat) return { content: [{ type: "text" as const, text: "No preview or gallery running." }], isError: true };
    const timeoutSec = (args.timeout as number) ?? 300;
    const msg = await waitForMessage(chat, timeoutSec);
    if (msg === null) return { content: [{ type: "text" as const, text: JSON.stringify({ timeout: true }) }] };
    return { content: [{ type: "text" as const, text: msg }] };
  },
});

registerTool({
  name: "send_preview_message",
  description: "Send a message from Claude to the user's chat panel (works for both preview and gallery).",
  inputSchema: {
    type: "object",
    properties: {
      message: { type: "string", description: "Message to send to the user" },
    },
    required: ["message"],
  },
  handler: async (args) => {
    const chat = getActiveChatState();
    if (!chat) return { content: [{ type: "text" as const, text: "No preview or gallery running." }], isError: true };
    onClaudeMessage(chat, args.message as string);
    return { content: [{ type: "text" as const, text: `Sent: "${args.message}"` }] };
  },
});

registerTool({
  name: "update_preview_svg",
  description: "Push updated SVG to the running preview. Browser updates live without restart.",
  inputSchema: {
    type: "object",
    properties: {
      svg: { type: "string", description: "New SVG markup" },
    },
    required: ["svg"],
  },
  handler: async (args) => {
    if (!activePreview) return { content: [{ type: "text" as const, text: "No preview running." }], isError: true };
    const svg = args.svg as string;
    // Push via WebSocket
    const payload = JSON.stringify({ type: "svg-updated", svg });
    for (const ws of activePreview.wsClients) {
      try { ws.send(payload); } catch { activePreview.wsClients.delete(ws); }
    }
    return { content: [{ type: "text" as const, text: "SVG updated in preview." }] };
  },
});

registerTool({
  name: "update_preview_animation",
  description: "Push updated GSAP animation code to the running preview. Animations re-run live without restart.",
  inputSchema: {
    type: "object",
    properties: {
      gsapCode: { type: "string", description: "New GSAP animation code" },
    },
    required: ["gsapCode"],
  },
  handler: async (args) => {
    if (!activePreview) return { content: [{ type: "text" as const, text: "No preview running." }], isError: true };
    const gsapCode = args.gsapCode as string;
    const payload = JSON.stringify({ type: "animation-updated", gsapCode });
    for (const ws of activePreview.wsClients) {
      try { ws.send(payload); } catch { activePreview.wsClients.delete(ws); }
    }
    return { content: [{ type: "text" as const, text: "Animation code updated in preview." }] };
  },
});

registerTool({
  name: "stop_preview",
  description: "Stop the running preview server.",
  inputSchema: { type: "object", properties: {} },
  handler: async () => {
    if (!activePreview) return { content: [{ type: "text" as const, text: "No preview server running." }] };
    stopPreviewServer(activePreview);
    activePreview = null;
    return { content: [{ type: "text" as const, text: "Preview server stopped." }] };
  },
});
