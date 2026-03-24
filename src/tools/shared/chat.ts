/**
 * Reusable chat module for Animation Studio MCP browser UIs.
 * Provides: state management, Hono routes, injectable HTML panel.
 * Used by both gallery and preview servers.
 */

import type { Hono } from "hono";

// --- State ---

export type ChatMessage = { from: "user" | "claude"; text: string; time: number };

export type ChatState = {
  messages: ChatMessage[];
  queue: string[];
  waitingResolve: ((value: string | null) => void) | null;
  broadcast?: (text: string) => void;
};

export function createChatState(): ChatState {
  return { messages: [], queue: [], waitingResolve: null };
}

export function onUserMessage(state: ChatState, text: string): void {
  state.messages.push({ from: "user", text, time: Date.now() });
  state.queue.push(text);
  if (state.waitingResolve) {
    const resolve = state.waitingResolve;
    state.waitingResolve = null;
    resolve(state.queue.shift()!);
  }
}

export function onClaudeMessage(state: ChatState, text: string): void {
  state.messages.push({ from: "claude", text, time: Date.now() });
  if (state.broadcast) {
    state.broadcast(text);
  }
}

export async function waitForMessage(state: ChatState, timeoutSec = 300): Promise<string | null> {
  if (state.queue.length > 0) return state.queue.shift()!;
  return new Promise((resolve) => {
    state.waitingResolve = resolve;
    setTimeout(() => {
      if (state.waitingResolve === resolve) { state.waitingResolve = null; resolve(null); }
    }, timeoutSec * 1000);
  });
}

// --- Hono Routes ---

export function mountChatRoutes(app: Hono, state: ChatState): void {
  app.post("/api/chat", async (c) => {
    const { message } = await c.req.json();
    onUserMessage(state, message);
    return c.json({ ok: true });
  });

}

// --- Injectable HTML ---

export function chatPanelHtml(): string {
  return `
<div id="chat-panel" style="position:fixed;bottom:20px;right:20px;width:320px;z-index:9999;font-family:'SF Mono','Fira Code',monospace;font-size:12px;">
  <div id="chat-header" style="background:#2c2c2c;color:#e8a832;padding:8px 12px;border-radius:8px 8px 0 0;cursor:pointer;display:flex;justify-content:space-between;align-items:center;border:1px solid #444;border-bottom:none;"
    onclick="document.getElementById('chat-body').style.display=document.getElementById('chat-body').style.display==='none'?'flex':'none'">
    <span>Chat with Claude</span>
    <span style="font-size:10px;color:#888;">click to toggle</span>
  </div>
  <div id="chat-body" style="display:flex;flex-direction:column;height:300px;background:#1a1a22;border:1px solid #444;border-radius:0 0 8px 8px;">
    <div id="chat-log" style="flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:6px;">
      <div style="color:#555;font-style:italic;font-size:11px;">Send feedback to Claude...</div>
    </div>
    <div style="display:flex;border-top:1px solid #333;padding:6px;">
      <input id="chat-in" type="text" placeholder="Type feedback..." style="flex:1;background:#22222c;border:1px solid #444;color:#e2e2e8;padding:6px 10px;border-radius:4px 0 0 4px;outline:none;font-family:inherit;font-size:12px;" onkeydown="if(event.key==='Enter')window.__chatSend()"/>
      <button onclick="window.__chatSend()" style="background:#e8a832;color:#1a1a1a;border:none;padding:6px 14px;border-radius:0 4px 4px 0;cursor:pointer;font-family:inherit;font-weight:bold;font-size:12px;">Send</button>
    </div>
  </div>
</div>
<script>
(function(){
  var log=document.getElementById('chat-log'),inp=document.getElementById('chat-in');
  function add(from,text){
    var d=document.createElement('div');
    d.style.cssText=from==='user'
      ?'background:#2a2a36;color:#e2e2e8;padding:6px 10px;border-radius:8px;align-self:flex-end;max-width:85%;word-wrap:break-word;'
      :'background:#1a2a1a;color:#34d399;padding:6px 10px;border-radius:8px;align-self:flex-start;max-width:85%;word-wrap:break-word;';
    d.textContent=(from==='claude'?'Claude: ':'')+text;
    log.appendChild(d);log.scrollTop=log.scrollHeight;
  }
  window.__chatSend=function(){
    var t=inp.value.trim();if(!t)return;
    add('user',t);inp.value='';
    fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:t})});
  };
  var proto=window.location.protocol==='https:'?'wss:':'ws:';
  var ws=new WebSocket(proto+'//'+window.location.host+'/ws/chat');
  ws.onmessage=function(e){var m=JSON.parse(e.data);if(m.type==='claude-message')add('claude',m.text);};
})();
</script>`;
}
