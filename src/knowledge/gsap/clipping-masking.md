---
lastUpdated: 2026-03-22
category: gsap
---

# Clip-Path & Mask Animation with GSAP

Clip-paths and masks are fundamental SVG animation techniques for reveal effects, wipes, and transitions. Clip-paths give hard edges; masks give soft edges with alpha gradients.

## Clip-Path Reveal Pattern

Use `<clipPath>` with an animated `<rect>` to progressively reveal or hide content.

### Setup

```xml
<defs>
  <clipPath id="reveal-clip">
    <!-- Start with height=0 to hide content -->
    <rect id="clip-rect" x="0" y="100" width="200" height="0" />
  </clipPath>
</defs>

<!-- Content to reveal -->
<g clip-path="url(#reveal-clip)">
  <circle cx="100" cy="80" r="40" fill="red" />
</g>
```

### Animate the Reveal

```js
// Expand clip rect upward to reveal content
gsap.to("#clip-rect", {
  attr: { y: 0, height: 200 },
  duration: 0.5,
  ease: "power2.out",
});

// Shrink clip rect to hide content again
gsap.to("#clip-rect", {
  attr: { y: 100, height: 0 },
  duration: 0.3,
  ease: "power2.in",
});
```

### Key Rules
- Always use `attr: { ... }` to animate SVG attributes on elements inside `<defs>`
- The clip rect defines the VISIBLE area — content outside is hidden
- Animate `y` and `height` together for vertical reveals
- Animate `x` and `width` together for horizontal reveals

## Clip-Path in Timelines (Seekable)

When using `gsap.timeline()` with `seek()`, the timeline must be paused:

```js
// CORRECT — paused timeline, seekable
const tl = gsap.timeline({ paused: true });
tl.to("#clip-rect", {
  attr: { y: 0, height: 200 },
  duration: 1,
  ease: "power2.out",
});

tl.seek(0.5); // clip at halfway point

// WRONG — auto-playing timeline with onUpdate + setAttribute
// The onUpdate callback fires during initial render, giving wrong initial state
```

For auto-playing (non-seekable) timelines, regular `gsap.to` with `attr` works fine.

## Cuckoo Clock Example — Clip-Path Bird Reveal

A real-world pattern combining clip-path, z-ordering, and opacity:

```xml
<defs>
  <clipPath id="bird-clip">
    <!-- Starts tight to door opening -->
    <rect id="bird-clip-rect" x="-30" y="-20" width="70" height="30" />
  </clipPath>
</defs>

<!-- Bird BEHIND door (z-order: bird first, door second) -->
<g id="cuckoo-bird" clip-path="url(#bird-clip)">
  <g id="bird-body-group"><!-- bird shapes --></g>
</g>

<!-- Door ON TOP of bird -->
<g id="cuckoo-door"><!-- door panels --></g>
```

```js
// Hide bird at rest
gsap.set("#cuckoo-bird", { opacity: 0 });

function cuckooBurst() {
  const tl = gsap.timeline();

  // 1. Show bird + expand clip upward
  tl.to("#cuckoo-bird", { opacity: 1, duration: 0.1 });
  tl.to("#bird-clip-rect", {
    attr: { y: -50, height: 70 },
    duration: 0.3,
    ease: "power2.out",
  }, "<");

  // 2. Bird slides out
  tl.to("#bird-body-group", {
    x: 15, y: -25,
    duration: 0.4,
    ease: "back.out(1.7)",
  });

  // ... animation sequence ...

  // 3. Bird slides back + fade out
  tl.to("#bird-body-group", { x: 0, y: 0, duration: 0.3, ease: "power2.in" });
  tl.to("#cuckoo-bird", { opacity: 0, duration: 0.2 }, "<0.1");

  // 4. Shrink clip back
  tl.to("#bird-clip-rect", {
    attr: { y: -20, height: 30 },
    duration: 0.2,
    ease: "power2.in",
  }, "<");
}
```

**Pattern:** clip-path controls the spatial reveal area, opacity handles clean show/hide at start/end of sequence, z-ordering uses SVG source order (earlier = behind).

## Mask Reveal Pattern

Masks use luminance: white = visible, black = hidden, gray = semi-transparent.

### Soft-Edge Reveal

```xml
<defs>
  <mask id="wipe-mask">
    <!-- White rect = visible area, animate to reveal -->
    <rect id="mask-rect" x="0" y="0" width="0" height="600" fill="white" />
  </mask>
</defs>

<g mask="url(#wipe-mask)">
  <!-- Content to reveal with soft wipe -->
</g>
```

```js
// Wipe reveal from left to right
gsap.to("#mask-rect", {
  attr: { width: 800 },
  duration: 1,
  ease: "power2.inOut",
});
```

### Gradient Mask (Feathered Edge)

```xml
<defs>
  <linearGradient id="fade-grad" x1="0" x2="1">
    <stop offset="0%" stop-color="white" />
    <stop offset="100%" stop-color="black" />
  </linearGradient>
  <mask id="fade-mask">
    <rect id="fade-rect" x="-400" y="0" width="400" height="600" fill="url(#fade-grad)" />
  </mask>
</defs>

<g mask="url(#fade-mask)">
  <!-- Content fades in from left -->
</g>
```

```js
// Slide the gradient mask across to reveal with soft edge
gsap.to("#fade-rect", {
  attr: { x: 0 },
  duration: 1.5,
  ease: "power1.inOut",
});
```

### Clip-Path vs Mask

| Feature | `<clipPath>` | `<mask>` |
|---------|-------------|----------|
| Edge type | Hard (binary) | Soft (alpha gradient) |
| Performance | Faster | Slower |
| Use for | Geometric reveals, doors, panels | Fades, feathered edges, vignettes |
| Animate with | `attr: { x, y, width, height }` | `attr: { x, y, width, height }` or gradient stops |

## svgOrigin vs transformOrigin

When rotating SVG elements (like clock hands), the rotation pivot point matters:

```js
// WRONG — rotates around bounding box center
// A line from y=8 to y=-40 has bbox center at y=-16, NOT at y=0
gsap.to("#clock-hand", { rotation: 90, transformOrigin: "center center" });

// CORRECT — rotates around SVG coordinate (0, 0)
// Uses the SVG coordinate system, not the bounding box
gsap.to("#clock-hand", { rotation: 90, svgOrigin: "0 0" });
```

### When to Use Each

- **`svgOrigin: "x y"`** — for elements that need to rotate around a specific SVG coordinate point (clock hands, compass needles, dials). Uses the SVG viewport coordinate system.
- **`transformOrigin: "50% 50%"`** — for elements that should rotate around their own center (spinning wheels, loading indicators). Uses the bounding box.
- **`transformOrigin: "top center"`** — for pendulums, swinging elements. Relative to the element's bounding box.

## Testing Clip-Path & Mask Animations

The `animation_smoke_test` tool renders clip-paths and masks correctly via Playwright.

### Multi-Step Seek Test

```js
// Verify clip-path state at different timeline positions
steps: [
  {
    label: "t=0: content hidden (clip height=0)",
    action: "seek", target: "0",
    // Visual verification via screenshot — cannot assert clip-path state via properties
  },
  {
    label: "t=0.5: content partially revealed",
    action: "seek", target: "0.5",
  },
  {
    label: "t=1: content fully revealed",
    action: "seek", target: "1",
  },
]
```

### Important Notes
- **Cannot assert clip-path state via element properties** — use visual screenshot comparison
- **Can assert opacity** on the clipped element to verify show/hide state
- **Paused timelines required** for seek-based testing
- **Auto-playing timelines** — use `wait` steps with timing to capture mid-animation state
