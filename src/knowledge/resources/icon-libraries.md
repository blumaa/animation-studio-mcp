---
lastUpdated: 2026-03-22
category: resources
---

# Icon Libraries with SVG Support

## Lucide

- **URL:** https://lucide.dev/
- **What it is:** A community-maintained fork of Feather Icons with a much larger icon set. Clean, consistent stroke-based icons on a 24x24 grid with 2px strokes.
- **Icon count:** 1,500+
- **License:** ISC (permissive, similar to MIT)
- **Framework packages:**
  - `lucide-react` — React components
  - `lucide-vue-next` — Vue 3 components
  - `lucide-svelte` — Svelte components
  - `lucide-preact` — Preact components
  - `lucide-solid` — SolidJS components

```bash
npm install lucide-react
```

```jsx
import { Camera, Heart, Star } from 'lucide-react';

function App() {
  return (
    <div>
      <Camera size={32} color="#3b82f6" strokeWidth={1.5} />
      <Heart size={32} fill="red" stroke="red" />
      <Star size={32} />
    </div>
  );
}
```

## Phosphor Icons

- **URL:** https://phosphoricons.com/
- **What it is:** A flexible icon family with 6 weight variants per icon: thin, light, regular, bold, fill, and duotone. Designed for clarity at any size.
- **Icon count:** 1,200+ (x6 weights = 7,200+ variants)
- **License:** MIT
- **Framework packages:**
  - `@phosphor-icons/react` — React components
  - `@phosphor-icons/vue` — Vue components
  - `@phosphor-icons/web` — Web components / vanilla

```bash
npm install @phosphor-icons/react
```

```jsx
import { Horse, Heart, Cube } from '@phosphor-icons/react';

function App() {
  return (
    <div>
      <Horse size={48} weight="duotone" color="#8b5cf6" />
      <Heart size={48} weight="fill" color="#ef4444" />
      <Cube size={48} weight="thin" />
    </div>
  );
}
```

## Heroicons

- **URL:** https://heroicons.com/
- **What it is:** Hand-crafted SVG icons by the makers of Tailwind CSS. Three styles: outline (24x24), solid (24x24), and mini (20x20).
- **Icon count:** 300+
- **License:** MIT
- **Framework packages:**
  - `@heroicons/react` — React components
  - `@heroicons/vue` — Vue components

```bash
npm install @heroicons/react
```

```jsx
import { BeakerIcon } from '@heroicons/react/24/solid';
import { BeakerIcon as BeakerOutline } from '@heroicons/react/24/outline';

function App() {
  return (
    <div>
      <BeakerIcon className="h-6 w-6 text-blue-500" />
      <BeakerOutline className="h-6 w-6 text-gray-500" />
    </div>
  );
}
```

**Tailwind integration:** Heroicons are designed to work with Tailwind utility classes for sizing and coloring via `className`.

## Tabler Icons

- **URL:** https://tabler.io/icons
- **What it is:** One of the largest free icon sets. Consistent 24x24 grid, 2px stroke, round joins and caps. Covers a very wide range of categories.
- **Icon count:** 5,000+
- **License:** MIT
- **Framework packages:**
  - `@tabler/icons-react` — React components
  - `@tabler/icons-vue` — Vue components
  - `@tabler/icons-svelte` — Svelte components

```bash
npm install @tabler/icons-react
```

```jsx
import { IconBrandGithub, IconRocket, IconHeart } from '@tabler/icons-react';

function App() {
  return (
    <div>
      <IconBrandGithub size={32} stroke={1.5} />
      <IconRocket size={32} color="#ef4444" />
      <IconHeart size={32} />
    </div>
  );
}
```

## Radix Icons

- **URL:** https://www.radix-ui.com/icons
- **What it is:** A crisp, minimal icon set designed for UI components. 15x15 grid, optimized for small sizes. Part of the Radix UI ecosystem.
- **Icon count:** 300+
- **License:** MIT
- **Framework package:** `@radix-ui/react-icons`

```bash
npm install @radix-ui/react-icons
```

```jsx
import { GearIcon, PersonIcon, RocketIcon } from '@radix-ui/react-icons';

function App() {
  return (
    <div>
      <GearIcon width={20} height={20} />
      <PersonIcon />
      <RocketIcon />
    </div>
  );
}
```

## Customizing Icon SVGs for Animation

Icon library components render standard SVG elements. To animate them with GSAP, you need DOM access.

### Adding IDs and Groups

Most icon libraries output flat SVG without IDs. To animate specific parts, extract the SVG and add structure:

```jsx
// BEFORE: icon library component (no animation control)
<Camera size={48} />

// AFTER: extracted SVG with animation-ready structure
<svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2">
  <g id="camera-body">
    <rect id="camera-box" x="2" y="6" width="20" height="14" rx="2" />
  </g>
  <g id="camera-lens">
    <circle id="lens-outer" cx="12" cy="13" r="4" />
    <circle id="lens-inner" cx="12" cy="13" r="2" />
  </g>
  <g id="camera-flash">
    <path id="flash" d="M8 2L10 6H14L16 2" />
  </g>
</svg>
```

### Step-by-Step: Icon to Animation-Ready SVG

1. **Copy the raw SVG** from the icon library's website (most have a "copy SVG" button).
2. **Paste into your component** as inline SVG.
3. **Identify animatable parts** — what will move, scale, fade, or change color?
4. **Wrap related paths in `<g>` groups** with descriptive IDs.
5. **Add IDs to individual elements** that will be targeted directly.
6. **Set `transformOrigin`** on elements that will rotate or scale.
7. **Test with a simple GSAP tween** to verify targeting works.

## Converting Icon Library SVGs for GSAP Animation

### Using Refs with Icon Components

Some libraries accept a `ref` prop, giving you direct SVG element access:

```jsx
import { useRef } from 'react';
import { Star } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

function AnimatedStar() {
  const starRef = useRef(null);

  useGSAP(() => {
    // Target child elements within the icon
    const paths = starRef.current?.querySelectorAll('path, line, circle, polyline');
    if (paths) {
      gsap.from(paths, {
        scale: 0,
        transformOrigin: '50% 50%',
        duration: 0.5,
        stagger: 0.1,
      });
    }
  });

  return <Star ref={starRef} size={48} />;
}
```

### Wrapper Approach (Works with Any Library)

When the icon component does not forward refs, wrap it and query the DOM:

```jsx
function AnimatedIcon({ children }) {
  const wrapperRef = useRef(null);

  useGSAP(() => {
    const svg = wrapperRef.current?.querySelector('svg');
    if (svg) {
      gsap.from(svg, { scale: 0, rotation: -180, transformOrigin: '50% 50%', duration: 0.6 });
    }
  }, { scope: wrapperRef });

  return <span ref={wrapperRef}>{children}</span>;
}

// Usage
<AnimatedIcon>
  <Camera size={32} />
</AnimatedIcon>
```

### Extracting SVG for Full Control

For complex animations, extract the SVG markup entirely and use it as inline SVG with custom IDs and groups. This gives maximum control at the cost of losing automatic updates from the icon library.

```jsx
// 1. Get SVG source from library website or node_modules
// 2. Paste as inline JSX
// 3. Add IDs, groups, and classes for GSAP targeting

function AnimatedCamera() {
  const containerRef = useRef(null);

  useGSAP(() => {
    const tl = gsap.timeline({ defaults: { duration: 0.4, ease: 'back.out(1.7)' } });
    tl.from('#camera-body', { scaleY: 0, transformOrigin: '50% 100%' })
      .from('#camera-lens', { scale: 0, transformOrigin: '50% 50%' }, '-=0.2')
      .from('#camera-flash', { y: -10, opacity: 0 }, '-=0.1');
  }, { scope: containerRef });

  return (
    <div ref={containerRef}>
      <svg id="camera-icon" viewBox="0 0 24 24" width="64" height="64">
        <g id="camera-body">
          <rect x="2" y="6" width="20" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
        </g>
        <g id="camera-lens">
          <circle cx="12" cy="13" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
        </g>
        <g id="camera-flash">
          <path d="M9 2L10 6H14L15 2" fill="none" stroke="currentColor" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}
```
