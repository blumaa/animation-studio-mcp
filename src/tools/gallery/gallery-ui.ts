export function galleryHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Component Gallery</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-root: #0e0e12;
      --bg-sidebar: #141418;
      --bg-canvas: #1a1a22;
      --bg-surface: #22222c;
      --bg-hover: #2a2a36;
      --bg-active: #32323e;
      --bg-preview: #1e1e26;
      --bg-checker: #242430;
      --text-primary: #e2e2e8;
      --text-secondary: #8888a0;
      --text-muted: #555568;
      --accent: #e8a832;
      --accent-hover: #f0b840;
      --accent-muted: rgba(232, 168, 50, 0.15);
      --status-working: #e8a832;
      --status-success: #34d399;
      --status-neutral: #555568;
      --border: #2a2a36;
      --border-focus: #e8a832;
      --font-mono: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;
      --font-sans: 'Space Grotesk', system-ui, sans-serif;
    }

    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: var(--font-mono);
      background: var(--bg-root);
      color: var(--text-primary);
      height: 100vh;
      overflow: hidden;
    }

    #app {
      display: flex;
      flex-direction: column;
      height: 100vh;
    }

    /* Header */
    .header {
      height: 48px;
      background: var(--bg-sidebar);
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 20px;
      flex-shrink: 0;
    }

    .header h1 {
      font-family: var(--font-sans);
      font-size: 16px;
      font-weight: 700;
      color: var(--text-primary);
    }

    .header .subtitle {
      font-size: 12px;
      color: var(--text-muted);
      margin-left: 12px;
    }

    .final-btn {
      padding: 6px 16px;
      background: transparent;
      color: var(--status-success);
      border: 1px solid var(--status-success);
      border-radius: 6px;
      font-family: var(--font-mono);
      font-size: 12px;
      cursor: pointer;
      transition: background 0.15s;
    }

    .final-btn:hover:not(:disabled) {
      background: rgba(52, 211, 153, 0.1);
    }

    .final-btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    /* Main layout */
    .main {
      display: flex;
      flex: 1;
      overflow: hidden;
    }

    /* Sidebar */
    .sidebar {
      width: 260px;
      background: var(--bg-sidebar);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    /* Scene Preview */
    .scene-preview-section {
      flex-shrink: 0;
      padding: 12px;
      border-bottom: 1px solid var(--border);
    }

    .scene-preview-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: pointer;
      user-select: none;
      margin-bottom: 8px;
    }

    .scene-preview-header span {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--text-muted);
    }

    .scene-preview-toggle {
      font-size: 12px;
      color: var(--text-muted);
      transition: transform 0.15s ease-out;
    }

    .scene-preview-toggle.collapsed {
      transform: rotate(-90deg);
    }

    .scene-preview-canvas {
      height: 148px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: #0a0a0f;
      overflow: hidden;
      transition: height 0.2s ease-out, opacity 0.15s ease-out;
    }

    .scene-preview-canvas.collapsed {
      height: 0;
      opacity: 0;
      border: none;
      margin: 0;
    }

    .scene-preview-canvas svg {
      width: 100%;
      height: 100%;
    }

    .scene-preview-canvas svg g {
      transition: opacity 0.2s ease-out, filter 0.2s ease-out;
      cursor: pointer;
    }

    .scene-preview-canvas svg g.dimmed {
      opacity: 0.2;
    }

    .scene-preview-canvas svg g.active {
      opacity: 1;
      filter: drop-shadow(0 0 2px rgba(99, 179, 237, 0.6));
    }

    .scene-preview-canvas:hover svg g.dimmed {
      opacity: 1;
    }

    .component-list {
      flex: 1;
      overflow-y: auto;
      min-height: 0;
    }

    .sidebar-label {
      padding: 12px 16px 8px;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--text-muted);
    }

    .component-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 16px;
      border-left: 3px solid transparent;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s;
      font-size: 13px;
      color: var(--text-secondary);
    }

    .component-item:hover {
      background: var(--bg-hover);
    }

    .component-item.selected {
      background: var(--bg-active);
      border-left-color: var(--accent);
      color: var(--text-primary);
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .status-dot.pending { background: var(--status-neutral); }
    .status-dot.loading { background: var(--status-working); animation: pulse 1.5s ease-in-out infinite; }
    .status-dot.updated { background: var(--status-working); }
    .status-dot.approved { background: var(--status-success); }

    .component-name {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .version-badge {
      font-size: 11px;
      color: var(--text-muted);
      background: var(--bg-surface);
      padding: 2px 6px;
      border-radius: 4px;
    }

    .version-badge.updated {
      color: var(--accent);
      background: var(--accent-muted);
    }

    .sidebar-stats {
      padding: 12px 16px;
      border-top: 1px solid var(--border);
      font-size: 11px;
      color: var(--text-muted);
      margin-top: auto;
    }

    /* Canvas */
    .canvas {
      flex: 1;
      display: flex;
      flex-direction: column;
      padding: 32px;
      overflow-y: auto;
    }

    .canvas-empty {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-muted);
      font-size: 14px;
    }

    .component-title {
      font-family: var(--font-sans);
      font-size: 18px;
      font-weight: 700;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .component-title .version-badge {
      font-size: 12px;
    }

    .svg-preview {
      position: relative;
      background-color: var(--bg-preview);
      background-image:
        linear-gradient(45deg, var(--bg-checker) 25%, transparent 25%),
        linear-gradient(-45deg, var(--bg-checker) 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, var(--bg-checker) 75%),
        linear-gradient(-45deg, transparent 75%, var(--bg-checker) 75%);
      background-size: 20px 20px;
      background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
      border-radius: 6px;
      border: 1px solid var(--border);
      min-height: 300px;
      max-height: 55vh;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      margin-bottom: 20px;
    }

    .svg-preview svg {
      max-width: 90%;
      max-height: 90%;
      cursor: grab;
    }

    .svg-preview svg:active {
      cursor: grabbing;
    }

    .zoom-controls {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 8px;
      justify-content: flex-end;
    }

    .zoom-btn {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      color: var(--text-primary);
      font-family: var(--font-mono);
      font-size: 14px;
      width: 30px;
      height: 30px;
      border-radius: 4px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s;
    }

    .zoom-btn:hover {
      background: var(--bg-hover);
      border-color: var(--accent);
    }

    .zoom-label {
      font-size: 11px;
      color: var(--text-secondary);
      min-width: 40px;
      text-align: center;
    }

    .loading-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(14, 14, 18, 0.7);
      backdrop-filter: blur(4px);
      border-radius: 6px;
      gap: 12px;
    }

    .spinner {
      width: 32px;
      height: 32px;
      border: 3px solid var(--border);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    .loading-text {
      font-size: 13px;
      color: var(--text-secondary);
    }

    /* Chat log */
    .chat-log {
      height: 100%;
      min-height: 200px;
      overflow-y: auto;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      scroll-behavior: smooth;
    }

    .chat-log::-webkit-scrollbar { width: 6px; }
    .chat-log::-webkit-scrollbar-track { background: transparent; }
    .chat-log::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

    .chat-empty {
      color: var(--text-muted);
      font-size: 12px;
      font-style: italic;
      text-align: center;
      padding: 16px 0;
    }

    .chat-msg {
      max-width: 85%;
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 13px;
      line-height: 1.5;
      word-wrap: break-word;
      white-space: pre-wrap;
    }

    .chat-msg.user {
      align-self: flex-end;
      background: var(--bg-active);
      color: var(--text-primary);
      border-bottom-right-radius: 2px;
    }

    .chat-msg.claude {
      align-self: flex-start;
      background: rgba(52, 211, 153, 0.08);
      color: var(--status-success);
      border: 1px solid rgba(52, 211, 153, 0.15);
      border-bottom-left-radius: 2px;
    }

    .chat-msg.system {
      align-self: center;
      background: transparent;
      color: var(--text-muted);
      font-size: 11px;
      padding: 4px 0;
      max-width: 100%;
      text-align: center;
    }

    .chat-msg-meta {
      font-size: 10px;
      color: var(--text-muted);
      margin-top: 2px;
    }

    .chat-msg.user .chat-msg-meta { text-align: right; }

    /* Chat input row */
    .chat-input-row {
      display: flex;
      gap: 8px;
      align-items: flex-end;
      max-width: 720px;
    }

    .chat-input {
      flex: 1;
      min-height: 40px;
      max-height: 100px;
      padding: 8px 12px;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 6px;
      color: var(--text-primary);
      font-family: var(--font-mono);
      font-size: 13px;
      line-height: 1.5;
      resize: none;
      transition: border-color 0.15s;
    }

    .chat-input:focus {
      outline: none;
      border-color: var(--border-focus);
      box-shadow: 0 0 0 3px var(--accent-muted);
    }

    .chat-input:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .feedback-actions {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-top: 10px;
    }

    .submit-btn {
      padding: 8px 20px;
      height: 36px;
      background: var(--accent);
      color: var(--bg-root);
      border: none;
      border-radius: 6px;
      font-family: var(--font-mono);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.15s;
    }

    .submit-btn:hover:not(:disabled) {
      background: var(--accent-hover);
    }

    .submit-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .approve-btn {
      padding: 8px 20px;
      height: 36px;
      background: transparent;
      color: var(--status-success);
      border: 1px solid var(--status-success);
      border-radius: 6px;
      font-family: var(--font-mono);
      font-size: 13px;
      cursor: pointer;
      transition: background 0.15s;
    }

    .approve-btn:hover {
      background: rgba(52, 211, 153, 0.1);
    }

    .shortcut-hint {
      font-size: 11px;
      color: var(--text-muted);
      margin-left: auto;
    }

    .status-text {
      font-size: 12px;
      color: var(--text-secondary);
      margin-top: 8px;
    }

    /* Dialog */
    .dialog-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 100;
    }

    .dialog {
      background: var(--bg-sidebar);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 32px;
      max-width: 480px;
      width: 90%;
    }

    .dialog h2 {
      font-family: var(--font-sans);
      font-size: 18px;
      margin-bottom: 12px;
    }

    .dialog p {
      color: var(--text-secondary);
      font-size: 13px;
      line-height: 1.6;
      margin-bottom: 20px;
    }

    .dialog-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }

    .cancel-btn {
      padding: 8px 20px;
      height: 36px;
      background: var(--bg-surface);
      color: var(--text-secondary);
      border: 1px solid var(--border);
      border-radius: 6px;
      font-family: var(--font-mono);
      font-size: 13px;
      cursor: pointer;
    }

    /* Completion screen */
    .completion-screen {
      position: fixed;
      inset: 0;
      background: var(--bg-root);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      z-index: 200;
    }

    .completion-icon {
      font-size: 48px;
    }

    .completion-heading {
      font-family: var(--font-sans);
      font-size: 22px;
      font-weight: 700;
    }

    .completion-subtext {
      font-size: 14px;
      color: var(--text-secondary);
      text-align: center;
      max-width: 400px;
      line-height: 1.6;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }

    @media (prefers-reduced-motion: reduce) {
      .spinner { animation: none; }
      .status-dot.loading { animation: none; }
    }
  </style>
</head>
<body>
  <div id="app"></div>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/Draggable.min.js"></script>
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>

  <script type="text/babel">
    const { useState, useEffect, useReducer, useRef, useCallback } = React;

    function reducer(state, action) {
      switch (action.type) {
        case 'SET_COMPONENTS':
          return { ...state, components: action.components, selectedId: action.components[0]?.id || null };
        case 'SELECT':
          return { ...state, selectedId: action.id };
        case 'SUBMIT_FEEDBACK':
          return {
            ...state,
            components: state.components.map(c =>
              c.id === action.id ? { ...c, status: 'loading', loadingStartTime: Date.now() } : c
            ),
            drafts: { ...state.drafts, [action.id]: '' },
          };
        case 'UPDATE_COMPONENT':
          return {
            ...state,
            components: state.components.map(c =>
              c.id === action.id ? { ...c, svg: action.svg, viewBox: action.viewBox || c.viewBox, version: action.version, status: 'updated', loadingStartTime: null } : c
            ),
          };
        case 'APPROVE_COMPONENT':
          return {
            ...state,
            components: state.components.map(c =>
              c.id === action.id ? { ...c, status: 'approved' } : c
            ),
          };
        case 'UPDATE_DRAFT':
          return { ...state, drafts: { ...state.drafts, [action.id]: action.text } };
        case 'ADD_MESSAGE':
          return {
            ...state,
            messages: {
              ...state.messages,
              [action.componentId]: [
                ...(state.messages[action.componentId] || []),
                { from: action.from, text: action.text, time: Date.now() }
              ]
            }
          };
        case 'SHOW_DIALOG':
          return { ...state, showDialog: true };
        case 'HIDE_DIALOG':
          return { ...state, showDialog: false };
        case 'COMPLETE':
          return { ...state, showDialog: false, reviewComplete: true };
        default:
          return state;
      }
    }

    function App() {
      const [state, dispatch] = useReducer(reducer, {
        components: [],
        selectedId: null,
        drafts: {},
        messages: {},
        showDialog: false,
        reviewComplete: false,
      });
      const [sceneSvg, setSceneSvg] = useState('');
      const [previewOpen, setPreviewOpen] = useState(true);
      const [zoom, setZoom] = useState(1);
      const previewRef = useRef(null);
      const svgPreviewRef = useRef(null);
      const selectedIdRef = useRef(state.selectedId);

      // Load components and scene on mount
      useEffect(() => {
        fetch('/api/components')
          .then(r => r.json())
          .then(data => dispatch({ type: 'SET_COMPONENTS', components: data.components }));
        fetch('/api/scene')
          .then(r => r.json())
          .then(data => setSceneSvg(data.svg));
      }, []);

      // Highlight selected component in scene preview
      useEffect(() => {
        if (!previewRef.current || !state.selectedId) return;
        const svg = previewRef.current.querySelector('svg');
        if (!svg) return;

        // Get all top-level groups
        const groups = svg.querySelectorAll(':scope > g[id], :scope > defs ~ g[id]');
        // Fallback: get all g[id] direct children
        const allGroups = groups.length > 0 ? groups : svg.querySelectorAll('g[id]');

        allGroups.forEach(g => {
          if (g.id === state.selectedId) {
            g.classList.remove('dimmed');
            g.classList.add('active');
          } else {
            g.classList.add('dimmed');
            g.classList.remove('active');
          }
          // Add click handler for selecting components from preview
          g.style.cursor = 'pointer';
          g.onclick = (e) => {
            e.stopPropagation();
            const matchedComponent = state.components.find(c => c.id === g.id);
            if (matchedComponent) {
              dispatch({ type: 'SELECT', id: g.id });
            }
          };
        });
      }, [state.selectedId, sceneSvg, state.components]);

      // WebSocket — all real-time events (component updates + chat)
      useEffect(() => {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(protocol + '//' + window.location.host + '/ws/chat');
        ws.onmessage = (e) => {
          const msg = JSON.parse(e.data);
          if (msg.type === 'component-updated') {
            dispatch({ type: 'UPDATE_COMPONENT', id: msg.componentId, svg: msg.svg, viewBox: msg.viewBox, version: msg.version });
            dispatch({ type: 'ADD_MESSAGE', componentId: msg.componentId, from: 'system', text: 'Updated to v' + msg.version });
          } else if (msg.type === 'scene-updated') {
            setSceneSvg(msg.svg);
          } else if (msg.type === 'component-approved') {
            dispatch({ type: 'APPROVE_COMPONENT', id: msg.componentId });
          } else if (msg.type === 'approved') {
            dispatch({ type: 'COMPLETE' });
          } else if (msg.type === 'claude-message') {
            const targetId = selectedIdRef.current;
            if (targetId) dispatch({ type: 'ADD_MESSAGE', componentId: targetId, from: 'claude', text: msg.text });
          }
        };
        return () => ws.close();
      }, []);

      // Keep selectedId ref in sync
      useEffect(() => { selectedIdRef.current = state.selectedId; }, [state.selectedId]);

      // Keyboard shortcuts
      useEffect(() => {
        const handler = (e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            e.preventDefault();
            const sel = state.components.find(c => c.id === state.selectedId);
            const draft = state.drafts[state.selectedId] || '';
            if (sel && draft.trim() && sel.status !== 'loading') {
              handleSubmit(state.selectedId, draft);
            }
          }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            if (document.activeElement?.tagName === 'TEXTAREA') return;
            e.preventDefault();
            const idx = state.components.findIndex(c => c.id === state.selectedId);
            const next = e.key === 'ArrowDown'
              ? Math.min(idx + 1, state.components.length - 1)
              : Math.max(idx - 1, 0);
            dispatch({ type: 'SELECT', id: state.components[next]?.id });
          }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
      }, [state.selectedId, state.components, state.drafts]);

      const draggableRef = useRef(null);

      // Reset zoom and position when switching components
      useEffect(() => {
        setZoom(1);
        const svg = document.getElementById('component-svg');
        if (svg) gsap.set(svg, { x: 0, y: 0, scale: 1 });
      }, [state.selectedId]);



      // Apply zoom via GSAP (preserves Draggable position)
      useEffect(() => {
        const svg = document.getElementById('component-svg');
        if (svg) gsap.to(svg, { scale: zoom, duration: 0.15, ease: 'power2.out' });
      }, [zoom]);

      // GSAP Draggable on the SVG preview
      useEffect(() => {
        const svg = document.getElementById('component-svg');
        if (!svg) return;
        if (draggableRef.current) {
          draggableRef.current.forEach(d => d.kill());
        }
        draggableRef.current = Draggable.create(svg, {
          type: 'x,y',
          zIndexBoost: false,
        });
        return () => {
          if (draggableRef.current) draggableRef.current.forEach(d => d.kill());
        };
      }, [state.selectedId, state.components]);

      // Mouse wheel zoom on SVG preview
      useEffect(() => {
        const el = svgPreviewRef.current;
        if (!el) return;
        const handler = (e) => {
          e.preventDefault();
          setZoom(z => {
            const delta = e.deltaY > 0 ? -0.1 : 0.1;
            return Math.min(Math.max(0.25, z + delta), 5);
          });
        };
        el.addEventListener('wheel', handler, { passive: false });
        return () => el.removeEventListener('wheel', handler);
      }, [state.selectedId]);

      const handleSubmit = useCallback(async (id, feedback) => {
        dispatch({ type: 'ADD_MESSAGE', componentId: id, from: 'user', text: feedback });
        dispatch({ type: 'UPDATE_DRAFT', id, text: '' });
        await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ componentId: id, feedback }),
        });
      }, []);

      const handleApproveComponent = useCallback(async (id) => {
        dispatch({ type: 'APPROVE_COMPONENT', id });
        await fetch('/api/components/' + id + '/approve', { method: 'POST' });
        // Auto-advance to next non-approved component
        const next = state.components.find(c => c.id !== id && c.status !== 'approved');
        if (next) dispatch({ type: 'SELECT', id: next.id });
      }, [state.components]);

      const handleApprove = useCallback(async () => {
        await fetch('/api/approve', { method: 'POST' });
        dispatch({ type: 'COMPLETE' });
      }, []);

      const selected = state.components.find(c => c.id === state.selectedId);
      const allApproved = state.components.length > 0 && state.components.every(c => c.status === 'approved');
      const approvedCount = state.components.filter(c => c.status === 'approved').length;

      if (state.reviewComplete) {
        return (
          <div className="completion-screen">
            <div className="completion-icon">\\u2713</div>
            <div className="completion-heading">Review Complete</div>
            <div className="completion-subtext">
              All components have been reviewed. Return to Claude in the terminal for the next phase.
            </div>
          </div>
        );
      }

      return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
          <div className="header">
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <h1>Component Gallery</h1>
              <span className="subtitle">{state.components.length} components</span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="final-btn" style={{ opacity: 0.8, fontSize: '12px' }} onClick={async () => {
                const res = await fetch('/api/save', { method: 'POST' });
                const data = await res.json();
                if (data.saved) { alert('Saved to ' + data.path); }
                else { alert(data.error || 'Save failed'); }
              }}>
                Save to File
              </button>
              <button className="final-btn" disabled={!allApproved} onClick={() => dispatch({ type: 'SHOW_DIALOG' })}>
                Final Review {approvedCount}/{state.components.length}
              </button>
            </div>
          </div>

          <div className="main">
            <div className="sidebar">
              <div className="scene-preview-section">
                <div className="scene-preview-header" onClick={() => setPreviewOpen(!previewOpen)}>
                  <span>Scene Preview</span>
                  <span className={'scene-preview-toggle' + (!previewOpen ? ' collapsed' : '')}>&#9660;</span>
                </div>
                <div
                  ref={previewRef}
                  className={'scene-preview-canvas' + (!previewOpen ? ' collapsed' : '')}
                  dangerouslySetInnerHTML={{ __html: sceneSvg }}
                />
              </div>
              <div className="component-list">
              <div className="sidebar-label">Components</div>
              <div
                className={'component-item' + (state.selectedId === '__scene__' ? ' selected' : '')}
                onClick={() => dispatch({ type: 'SELECT', id: '__scene__' })}
                style={{ borderBottom: '1px solid var(--border)', marginBottom: '4px', paddingBottom: '8px' }}
              >
                <span className="status-dot" style={{ background: 'var(--accent)' }} />
                <span className="component-name">Complete Scene</span>
              </div>
              {state.components.map(c => (
                <div
                  key={c.id}
                  className={'component-item' + (c.id === state.selectedId ? ' selected' : '')}
                  onClick={() => dispatch({ type: 'SELECT', id: c.id })}
                >
                  <span className={'status-dot ' + c.status} />
                  <span className="component-name">{c.id}</span>
                  <span className={'version-badge' + (c.version > 1 ? ' updated' : '')}>
                    v{c.version}
                  </span>
                </div>
              ))}
              </div>
              <div className="sidebar-stats">
                {approvedCount}/{state.components.length} approved
              </div>
            </div>

            <div className="canvas">
              {state.selectedId === '__scene__' ? (
                <>
                  <div className="component-title">Complete Scene</div>

                  <div className="zoom-controls">
                    <button className="zoom-btn" onClick={() => setZoom(z => Math.max(0.25, z - 0.25))} title="Zoom out">−</button>
                    <span className="zoom-label">{Math.round(zoom * 100)}%</span>
                    <button className="zoom-btn" onClick={() => setZoom(z => Math.min(5, z + 0.25))} title="Zoom in">+</button>
                    <button className="zoom-btn" onClick={() => { setZoom(1); const svg = document.getElementById('component-svg'); if (svg) gsap.to(svg, { x: 0, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' }); }} title="Reset zoom and position" style={{ fontSize: '11px', width: 'auto', padding: '0 8px' }}>Reset</button>
                  </div>

                  <div style={{ display: 'flex', gap: '16px', alignItems: 'stretch' }}>
                    <div className="svg-preview" ref={svgPreviewRef} style={{ flex: '1 1 60%', minWidth: 0, minHeight: '400px', maxHeight: '80vh' }}>
                      <div
                        id="component-svg"
                        dangerouslySetInnerHTML={{ __html: sceneSvg }}
                        style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      />
                    </div>
                    <ChatPanel id="__scene__" state={state} dispatch={dispatch} handleSubmit={handleSubmit} />
                  </div>
                </>
              ) : selected ? (
                <>
                  <div className="component-title">
                    {selected.id}
                    <span className={'version-badge' + (selected.version > 1 ? ' updated' : '')}>
                      v{selected.version}
                    </span>
                  </div>

                  <div className="zoom-controls">
                    <button className="zoom-btn" onClick={() => setZoom(z => Math.max(0.25, z - 0.25))} title="Zoom out">−</button>
                    <span className="zoom-label">{Math.round(zoom * 100)}%</span>
                    <button className="zoom-btn" onClick={() => setZoom(z => Math.min(5, z + 0.25))} title="Zoom in">+</button>
                    <button className="zoom-btn" onClick={() => { setZoom(1); const svg = document.getElementById('component-svg'); if (svg) gsap.to(svg, { x: 0, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' }); }} title="Reset zoom and position" style={{ fontSize: '11px', width: 'auto', padding: '0 8px' }}>Reset</button>
                  </div>

                  {/* Preview + Chat side by side */}
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'stretch' }}>
                    {/* SVG Preview (left) */}
                    <div className="svg-preview" ref={svgPreviewRef} style={{ flex: '1 1 60%', minWidth: 0 }}>
                      <svg
                        id="component-svg"
                        viewBox={selected.viewBox}
                        xmlns="http://www.w3.org/2000/svg"
                        dangerouslySetInnerHTML={{
                          __html: selected.defs + selected.svg
                        }}
                      />
                      {selected.status === 'loading' && (
                        <LoadingOverlay startTime={selected.loadingStartTime} />
                      )}
                    </div>

                    <ChatPanel id={selected.id} state={state} dispatch={dispatch} handleSubmit={handleSubmit} handleApproveComponent={handleApproveComponent} selected={selected} />
                  </div>
                </>
              ) : (
                <div className="canvas-empty">Select a component to review</div>
              )}
            </div>
          </div>

          {state.showDialog && (
            <div className="dialog-overlay" onClick={() => dispatch({ type: 'HIDE_DIALOG' })}>
              <div className="dialog" onClick={e => e.stopPropagation()}>
                <h2>Final Review</h2>
                <p>
                  {approvedCount} of {state.components.length} components have been reviewed.
                  {state.components.some(c => c.status === 'loading') && (
                    <><br /><strong style={{ color: 'var(--accent)' }}>Warning:</strong> Some components are still being updated.</>
                  )}
                </p>
                <div className="dialog-actions">
                  <button className="cancel-btn" onClick={() => dispatch({ type: 'HIDE_DIALOG' })}>Cancel</button>
                  <button className="final-btn" onClick={handleApprove}>Confirm &amp; Close</button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    function ChatPanel({ id, state, dispatch, handleSubmit, handleApproveComponent, selected }) {
      const logRef = useRef(null);
      const msgs = state.messages[id] || [];
      useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [msgs.length]);

      return (
        <div style={{ flex: '0 0 280px', display: 'flex', flexDirection: 'column', height: '55vh', maxHeight: '500px' }}>
          <div className="chat-log" ref={logRef} style={{ flex: 1, overflow: 'auto', marginBottom: '8px' }}>
            {!msgs.length ? (
              <div className="chat-empty">Send feedback to iterate on this component.</div>
            ) : (
              msgs.map((msg, i) => (
                <div key={i} className={'chat-msg ' + msg.from}>
                  <div>{msg.text}</div>
                  {msg.from !== 'system' && (
                    <div className="chat-msg-meta">
                      {new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
          <div style={{ display: 'flex', gap: '6px', flexDirection: 'column' }}>
            <textarea
              className="chat-input"
              placeholder="Describe what to change..."
              value={state.drafts[id] || ''}
              onChange={(e) => dispatch({ type: 'UPDATE_DRAFT', id, text: e.target.value })}
              rows={2}
            />
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <button
                className="submit-btn"
                disabled={!(state.drafts[id] || '').trim()}
                onClick={() => handleSubmit(id, state.drafts[id])}
              >
                Send
              </button>
              {selected && handleApproveComponent && selected.status !== 'approved' && selected.status !== 'loading' && (
                <button className="approve-btn" onClick={() => handleApproveComponent(id)}>
                  Approve
                </button>
              )}
              {selected && selected.status === 'approved' && (
                <span style={{ color: 'var(--status-success)', fontSize: '13px', whiteSpace: 'nowrap' }}>Approved</span>
              )}
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginLeft: 'auto' }}>Cmd+Enter</span>
            </div>
          </div>
        </div>
      );
    }

    function LoadingOverlay({ startTime }) {
      const [elapsed, setElapsed] = useState(0);
      useEffect(() => {
        const interval = setInterval(() => {
          setElapsed(Math.floor((Date.now() - startTime) / 1000));
        }, 1000);
        return () => clearInterval(interval);
      }, [startTime]);

      return (
        <div className="loading-overlay">
          <div className="spinner" />
          <span className="loading-text">Claude is working... {elapsed}s</span>
        </div>
      );
    }

    ReactDOM.createRoot(document.getElementById('app')).render(<App />);
  </script>
</body>
</html>`;
}
