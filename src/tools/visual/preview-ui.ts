/**
 * Preview React app HTML template.
 * Matches gallery architecture: CDN React + Babel + GSAP, useReducer, WebSocket.
 */

export function previewHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Animation Preview</title>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-root: #0e0e12;
      --bg-surface: #22222c;
      --bg-active: #32323e;
      --text-primary: #e2e2e8;
      --text-secondary: #8888a0;
      --text-muted: #555568;
      --accent: #e8a832;
      --status-success: #34d399;
      --border: #2a2a36;
      --border-focus: #e8a832;
      --accent-muted: rgba(232, 168, 50, 0.15);
      --font-mono: 'JetBrains Mono', monospace;
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: var(--font-mono); background: var(--bg-root); color: var(--text-primary); height: 100vh; overflow: hidden; }
    #app { display: flex; flex-direction: column; height: 100vh; }
    .header { padding: 12px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
    .header h1 { font-size: 16px; font-weight: 700; }
    .main { display: flex; flex: 1; overflow: hidden; }
    .preview-area { flex: 1; display: flex; align-items: center; justify-content: center; padding: 20px; overflow: auto; background: #1a1a22; }
    .preview-area svg { max-width: 100%; max-height: 100%; }
    .chat-panel { flex: 0 0 300px; display: flex; flex-direction: column; border-left: 1px solid var(--border); padding: 12px; }
    .chat-log { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; background: var(--bg-surface); border-radius: 6px; padding: 12px; }
    .chat-empty { color: var(--text-muted); font-size: 12px; font-style: italic; text-align: center; padding: 16px 0; }
    .chat-msg { max-width: 85%; padding: 8px 12px; border-radius: 6px; font-size: 13px; line-height: 1.5; word-wrap: break-word; }
    .chat-msg.user { align-self: flex-end; background: var(--bg-active); color: var(--text-primary); }
    .chat-msg.claude { align-self: flex-start; background: rgba(52,211,153,0.08); color: var(--status-success); border: 1px solid rgba(52,211,153,0.15); }
    .chat-msg.system { align-self: center; color: var(--text-muted); font-size: 11px; padding: 4px 0; }
    .chat-msg-meta { font-size: 10px; color: var(--text-muted); margin-top: 2px; }
    .chat-input { width: 100%; min-height: 40px; max-height: 80px; padding: 8px 12px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: 6px; color: var(--text-primary); font-family: var(--font-mono); font-size: 13px; resize: none; margin-bottom: 6px; }
    .chat-input:focus { outline: none; border-color: var(--border-focus); }
    .btn { padding: 6px 14px; border: none; border-radius: 6px; cursor: pointer; font-family: var(--font-mono); font-size: 12px; font-weight: 600; }
    .btn-send { background: var(--accent); color: #1a1a1a; }
    .btn-send:disabled { opacity: 0.4; cursor: not-allowed; }
  </style>
</head>
<body>
  <div id="app"></div>

  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"></script>

  <script type="text/babel">
    const { useState, useEffect, useReducer, useRef } = React;

    function reducer(state, action) {
      switch (action.type) {
        case 'SET_CONTENT':
          return { ...state, svg: action.svg, gsapCode: action.gsapCode };
        case 'UPDATE_SVG':
          return { ...state, svg: action.svg };
        case 'UPDATE_ANIMATION':
          return { ...state, gsapCode: action.gsapCode };
        case 'UPDATE_DRAFT':
          return { ...state, draft: action.text };
        case 'ADD_MESSAGE':
          return { ...state, messages: [...state.messages, { from: action.from, text: action.text, time: Date.now() }] };
        default:
          return state;
      }
    }

    function ChatPanel({ state, dispatch, handleSubmit }) {
      const logRef = useRef(null);
      useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [state.messages.length]);

      return (
        <div className="chat-panel">
          <div className="chat-log" ref={logRef}>
            {!state.messages.length ? (
              <div className="chat-empty">Send feedback about the animation...</div>
            ) : (
              state.messages.map((msg, i) => (
                <div key={i} className={'chat-msg ' + msg.from}>
                  <div>{msg.text}</div>
                  {msg.from !== 'system' && (
                    <div className="chat-msg-meta">{new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  )}
                </div>
              ))
            )}
          </div>
          <textarea
            className="chat-input"
            placeholder="Describe what to change..."
            value={state.draft}
            onChange={(e) => dispatch({ type: 'UPDATE_DRAFT', text: e.target.value })}
            rows={2}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                if (state.draft.trim()) handleSubmit(state.draft);
              }
            }}
          />
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <button className="btn btn-send" disabled={!state.draft.trim()} onClick={() => handleSubmit(state.draft)}>Send</button>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginLeft: 'auto' }}>Cmd+Enter</span>
          </div>
        </div>
      );
    }

    function App() {
      const [state, dispatch] = useReducer(reducer, {
        svg: '',
        gsapCode: '',
        draft: '',
        messages: [],
      });
      const previewRef = useRef(null);
      const gsapInitRef = useRef(false);

      // Load initial content
      useEffect(() => {
        fetch('/api/content')
          .then(r => r.json())
          .then(data => dispatch({ type: 'SET_CONTENT', svg: data.svg, gsapCode: data.gsapCode }));
      }, []);

      // WebSocket for all real-time updates
      useEffect(() => {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(protocol + '//' + window.location.host + '/ws/chat');
        ws.onmessage = (e) => {
          const msg = JSON.parse(e.data);
          if (msg.type === 'svg-updated') {
            dispatch({ type: 'UPDATE_SVG', svg: msg.svg });
            dispatch({ type: 'ADD_MESSAGE', from: 'system', text: 'SVG updated' });
          } else if (msg.type === 'animation-updated') {
            dispatch({ type: 'UPDATE_ANIMATION', gsapCode: msg.gsapCode });
            dispatch({ type: 'ADD_MESSAGE', from: 'system', text: 'Animation updated' });
          } else if (msg.type === 'claude-message') {
            dispatch({ type: 'ADD_MESSAGE', from: 'claude', text: msg.text });
          } else if (msg.type === 'content') {
            dispatch({ type: 'SET_CONTENT', svg: msg.svg, gsapCode: msg.gsapCode });
          }
        };
        return () => ws.close();
      }, []);

      // Re-run GSAP code when SVG or animation changes
      useEffect(() => {
        if (!state.svg || !previewRef.current) return;
        // Wait for SVG to render
        requestAnimationFrame(() => {
          if (state.gsapCode) {
            try {
              gsap.killTweensOf("*");
              new Function('gsap', state.gsapCode)(gsap);
            } catch (err) {
              console.error('GSAP error:', err);
            }
          }
        });
      }, [state.svg, state.gsapCode]);

      const handleSubmit = (text) => {
        dispatch({ type: 'ADD_MESSAGE', from: 'user', text });
        dispatch({ type: 'UPDATE_DRAFT', text: '' });
        fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ feedback: text }),
        });
      };

      return (
        <div id="app">
          <div className="header">
            <h1>Animation Preview</h1>
          </div>
          <div className="main">
            <div className="preview-area" ref={previewRef} dangerouslySetInnerHTML={{ __html: state.svg }} />
            <ChatPanel state={state} dispatch={dispatch} handleSubmit={handleSubmit} />
          </div>
        </div>
      );
    }

    ReactDOM.createRoot(document.getElementById('app')).render(<App />);
  </script>
</body>
</html>`;
}
