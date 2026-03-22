---
lastUpdated: 2026-03-22
category: frameworks
---

# SVG in React and Next.js

## Inline SVG vs File Import vs SVGR

### Inline SVG

Embed SVG markup directly in JSX. Best for small, animated, or dynamically manipulated SVGs.

```jsx
function Logo() {
  return (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="40" fill="#3b82f6" />
    </svg>
  );
}
```

**Pros:** Full control, animatable with GSAP, no extra requests.
**Cons:** Clutters JSX for large SVGs, no caching as a separate asset.

### SVG File Import (as URL)

Import the SVG as a static asset URL for use in `<img>` tags.

```jsx
import logoUrl from './logo.svg';

function Logo() {
  return <img src={logoUrl} alt="Logo" width={100} height={100} />;
}
```

**Pros:** Cached by browser, clean JSX, good for static/decorative SVGs.
**Cons:** Cannot animate individual elements, no CSS/JS access to internals.

### SVGR (Recommended for Animation)

SVGR converts SVG files into React components, giving you inline SVG with the convenience of file imports.

```jsx
import Logo from './logo.svg?react'; // Vite with vite-plugin-svgr
// or
import { ReactComponent as Logo } from './logo.svg'; // CRA

function App() {
  return <Logo className="logo" />;
}
```

## SVGR Setup and Usage

### Vite Setup

```bash
npm install vite-plugin-svgr --save-dev
```

```js
// vite.config.js
import svgr from 'vite-plugin-svgr';

export default {
  plugins: [svgr()],
};
```

```jsx
// Import as component
import Star from './star.svg?react';

// Import as URL (still available)
import starUrl from './star.svg';
```

### SVGR Config for Animation-Ready SVGs

Create `.svgrrc.json` to preserve IDs and structure needed for animation:

```json
{
  "svgoConfig": {
    "plugins": [
      {
        "name": "preset-default",
        "params": {
          "overrides": {
            "removeViewBox": false,
            "cleanupIds": false,
            "removeHiddenElems": false
          }
        }
      }
    ]
  },
  "replaceAttrValues": {
    "#000": "currentColor"
  }
}
```

### SVGR CLI for Batch Conversion

```bash
npx @svgr/cli --out-dir src/components/icons -- src/assets/icons/
```

## Dynamic SVG Manipulation with Refs

### useRef for Direct SVG Element Access

```jsx
import { useRef, useEffect } from 'react';

function AnimatedChart() {
  const svgRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    // Direct DOM access
    const bar = barRef.current;
    bar.setAttribute('height', '80');
  }, []);

  return (
    <svg ref={svgRef} viewBox="0 0 200 100">
      <rect ref={barRef} x="10" y="20" width="30" height="0" fill="#3b82f6" />
    </svg>
  );
}
```

### Multiple Refs with useRef Array

```jsx
function AnimatedBars({ data }) {
  const barsRef = useRef([]);

  return (
    <svg viewBox="0 0 400 200">
      {data.map((value, i) => (
        <rect
          key={i}
          ref={(el) => (barsRef.current[i] = el)}
          x={i * 50}
          y={200 - value}
          width="40"
          height={value}
        />
      ))}
    </svg>
  );
}
```

## GSAP + React: useGSAP Hook

### Installation

```bash
npm install gsap @gsap/react
```

### useGSAP Pattern (Recommended)

The `useGSAP` hook from `@gsap/react` handles cleanup automatically and scopes selectors to a container.

```jsx
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

function AnimatedScene() {
  const containerRef = useRef(null);

  useGSAP(() => {
    // All selectors are scoped to containerRef
    gsap.to('.circle', {
      scale: 1.5,
      duration: 1,
      repeat: -1,
      yoyo: true,
    });

    // Timeline example
    const tl = gsap.timeline({ repeat: -1 });
    tl.to('.box', { x: 100, duration: 0.5 })
      .to('.box', { rotation: 360, duration: 0.5 })
      .to('.box', { x: 0, duration: 0.5 });

    // No need for manual cleanup — useGSAP handles it
  }, { scope: containerRef });

  return (
    <div ref={containerRef}>
      <svg viewBox="0 0 200 200">
        <circle className="circle" cx="100" cy="100" r="30" fill="red" />
        <rect className="box" x="10" y="10" width="20" height="20" fill="blue" />
      </svg>
    </div>
  );
}
```

### Refs vs Selectors in GSAP + React

**Use refs** when targeting a single, specific element:

```jsx
const circleRef = useRef(null);

useGSAP(() => {
  gsap.to(circleRef.current, { scale: 2, duration: 1 });
}, { scope: containerRef });
```

**Use class selectors** when targeting multiple elements or using scoped queries:

```jsx
useGSAP(() => {
  // Scoped to container — won't leak to other components
  gsap.to('.dot', { y: -20, stagger: 0.1 });
}, { scope: containerRef });
```

**Never use IDs as selectors in React** — they are not scoped and will collide if the component renders more than once.

### Reactive Animations with useGSAP Dependencies

```jsx
useGSAP(() => {
  gsap.to('.progress-bar', {
    scaleX: progress / 100,
    duration: 0.5,
    ease: 'power2.out',
  });
}, { dependencies: [progress], scope: containerRef });
```

### Context-Safe Event Handlers

```jsx
function Interactive() {
  const container = useRef(null);

  const { contextSafe } = useGSAP({ scope: container });

  const handleClick = contextSafe(() => {
    gsap.to('.target', { rotation: '+=360', duration: 1 });
  });

  return (
    <div ref={container}>
      <svg viewBox="0 0 100 100" onClick={handleClick}>
        <rect className="target" x="25" y="25" width="50" height="50" />
      </svg>
    </div>
  );
}
```

## Next.js Specific

### SVG in next/image vs Inline

```jsx
// next/image — static SVGs, optimized loading
import Image from 'next/image';
import logo from '../public/logo.svg';

function Header() {
  return <Image src={logo} alt="Logo" width={120} height={40} priority />;
}
```

For animated/interactive SVGs, always use inline SVG or SVGR, never next/image.

### SSR Considerations

SVG renders fine on the server, but GSAP animations must only run on the client.

```jsx
'use client'; // Required for any component using GSAP

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

function AnimatedWidget() {
  const ref = useRef(null);

  useGSAP(() => {
    // This only runs client-side
    gsap.from(ref.current, { opacity: 0, y: 20 });
  });

  return (
    <svg ref={ref} viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="40" />
    </svg>
  );
}
```

### Avoiding Hydration Mismatches

Common causes of hydration errors with SVG:

1. **Random values in SVG attributes** — generate on client only.
2. **Date/time-dependent rendering** — use `useEffect` for dynamic content.
3. **Browser-specific SVG rendering** — keep initial render deterministic.

```jsx
// BAD — different on server vs client
function BadSVG() {
  return (
    <svg viewBox="0 0 100 100">
      <circle cx={Math.random() * 100} cy="50" r="10" />
    </svg>
  );
}

// GOOD — set random values after hydration
function GoodSVG() {
  const circleRef = useRef(null);

  useGSAP(() => {
    gsap.set(circleRef.current, { x: Math.random() * 100 });
  });

  return (
    <svg viewBox="0 0 100 100">
      <circle ref={circleRef} cx="50" cy="50" r="10" />
    </svg>
  );
}
```

## Performance

### Avoiding Re-renders with SVG

SVG in JSX is re-created on every render. For complex SVGs, this is expensive.

```jsx
// BAD — re-renders on every parent update
function Parent() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <button onClick={() => setCount(c => c + 1)}>+</button>
      <ComplexSVGScene /> {/* re-renders unnecessarily */}
    </div>
  );
}

// GOOD — memoize static SVG components
const ComplexSVGScene = React.memo(function ComplexSVGScene() {
  return (
    <svg viewBox="0 0 800 600">
      {/* hundreds of elements */}
    </svg>
  );
});
```

### Lazy Loading Heavy SVGs

```jsx
import { lazy, Suspense } from 'react';

const HeavyIllustration = lazy(() => import('./HeavyIllustration'));

function Page() {
  return (
    <Suspense fallback={<div style={{ width: 400, height: 300 }} />}>
      <HeavyIllustration />
    </Suspense>
  );
}
```

### Dynamic Imports for Heavy SVG Scenes

```jsx
import dynamic from 'next/dynamic'; // Next.js

const AnimatedHero = dynamic(() => import('../components/AnimatedHero'), {
  ssr: false, // Skip SSR for GSAP-heavy scenes
  loading: () => <div className="hero-placeholder" />,
});
```

### Preventing Layout Shift with SVG

Always define dimensions to prevent Cumulative Layout Shift (CLS).

```jsx
// GOOD — viewBox + CSS aspect-ratio
<svg
  viewBox="0 0 800 600"
  style={{ width: '100%', aspectRatio: '800 / 600' }}
>
  {/* content */}
</svg>

// GOOD — explicit width and height
<svg width="800" height="600" viewBox="0 0 800 600">
  {/* content */}
</svg>

// GOOD — wrapper with reserved space
<div style={{ width: '100%', maxWidth: 800, aspectRatio: '4 / 3' }}>
  <svg viewBox="0 0 800 600" style={{ width: '100%', height: '100%' }}>
    {/* content */}
  </svg>
</div>
```

## Accessibility

### Decorative SVGs

```jsx
// Purely decorative — hide from assistive tech
<svg aria-hidden="true" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="40" />
</svg>
```

### Informative SVGs

```jsx
// Conveys meaning — provide accessible name
<svg role="img" aria-labelledby="chart-title chart-desc" viewBox="0 0 400 200">
  <title id="chart-title">Monthly Sales</title>
  <desc id="chart-desc">Bar chart showing sales increasing from $10k in January to $45k in June</desc>
  {/* chart content */}
</svg>
```

### Interactive SVGs

```jsx
// Clickable SVG element
<svg viewBox="0 0 100 100">
  <g
    role="button"
    tabIndex={0}
    aria-label="Play animation"
    onClick={handlePlay}
    onKeyDown={(e) => e.key === 'Enter' && handlePlay()}
    style={{ cursor: 'pointer' }}
  >
    <polygon points="30,20 30,80 80,50" fill="#3b82f6" />
  </g>
</svg>
```

### Reduced Motion

```jsx
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

function AccessibleAnimation() {
  const ref = useRef(null);

  useGSAP(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      // Skip to final state instantly
      gsap.set('.element', { opacity: 1, y: 0 });
    } else {
      gsap.from('.element', { opacity: 0, y: 30, duration: 0.8, stagger: 0.1 });
    }
  }, { scope: ref });

  return (
    <div ref={ref}>
      <svg viewBox="0 0 200 200">
        <circle className="element" cx="50" cy="100" r="20" />
        <circle className="element" cx="100" cy="100" r="20" />
        <circle className="element" cx="150" cy="100" r="20" />
      </svg>
    </div>
  );
}
```
