---
lastUpdated: 2026-03-22
category: frameworks
---

# SVG in Other Frameworks

## Vue

### Inline SVG with Reactive Bindings

Vue templates support SVG natively. Bind attributes directly with `v-bind`.

```vue
<template>
  <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <circle
      :cx="position.x"
      :cy="position.y"
      :r="radius"
      :fill="color"
    />
    <rect
      :x="rect.x"
      :y="rect.y"
      :width="rect.width"
      :height="rect.height"
      :style="{ opacity: isVisible ? 1 : 0 }"
    />
  </svg>
</template>

<script setup>
import { ref, reactive } from 'vue';

const position = reactive({ x: 100, y: 100 });
const radius = ref(30);
const color = ref('#3b82f6');
const isVisible = ref(true);
const rect = reactive({ x: 10, y: 10, width: 50, height: 50 });
</script>
```

### Dynamic SVG with v-html

Use `v-html` when you need to inject SVG markup from a string (e.g., loaded from API or file).

```vue
<template>
  <div v-html="svgContent" class="svg-container"></div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const svgContent = ref('');

onMounted(async () => {
  const response = await fetch('/illustrations/hero.svg');
  svgContent.value = await response.text();
});
</script>
```

**Warning:** Only use `v-html` with trusted SVG sources. SVG can contain embedded scripts.

### Template Refs for DOM Access

```vue
<template>
  <svg ref="svgEl" viewBox="0 0 200 200">
    <circle ref="circleEl" cx="100" cy="100" r="40" fill="red" />
  </svg>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const svgEl = ref(null);
const circleEl = ref(null);

onMounted(() => {
  const circle = circleEl.value;
  circle.setAttribute('r', '60');
});
</script>
```

### Vue Transitions with SVG

```vue
<template>
  <svg viewBox="0 0 200 200">
    <transition name="fade">
      <circle v-if="show" cx="100" cy="100" r="40" fill="#3b82f6" />
    </transition>
  </svg>
</template>

<script setup>
import { ref } from 'vue';
const show = ref(true);
</script>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
```

### GSAP + Vue (Composition API)

```vue
<template>
  <div ref="container">
    <svg viewBox="0 0 400 200">
      <circle class="dot" cx="50" cy="100" r="15" fill="#ef4444" />
      <circle class="dot" cx="150" cy="100" r="15" fill="#3b82f6" />
      <circle class="dot" cx="250" cy="100" r="15" fill="#22c55e" />
    </svg>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import gsap from 'gsap';

const container = ref(null);
let ctx;

onMounted(() => {
  ctx = gsap.context(() => {
    gsap.to('.dot', {
      y: -30,
      duration: 0.6,
      stagger: 0.15,
      repeat: -1,
      yoyo: true,
      ease: 'power2.inOut',
    });
  }, container.value);
});

onUnmounted(() => {
  ctx?.revert(); // Clean up all GSAP animations
});
</script>
```

## Svelte

### Inline SVG with Reactive Bindings

Svelte handles SVG elements natively in its template syntax.

```svelte
<script>
  let cx = 100;
  let cy = 100;
  let radius = 30;
  let fill = '#3b82f6';

  function grow() {
    radius = Math.min(radius + 5, 80);
  }
</script>

<svg viewBox="0 0 200 200" on:click={grow}>
  <circle {cx} {cy} r={radius} {fill} />
</svg>
```

### Svelte Transitions with SVG

```svelte
<script>
  import { fade, draw, fly } from 'svelte/transition';
  let visible = true;
</script>

<button on:click={() => visible = !visible}>Toggle</button>

<svg viewBox="0 0 200 200">
  {#if visible}
    <!-- Draw transition for paths -->
    <path
      transition:draw={{ duration: 1000, easing: 'cubicOut' }}
      d="M10,80 Q95,10 180,80"
      fill="none"
      stroke="#3b82f6"
      stroke-width="3"
    />

    <!-- Fade transition for fills -->
    <circle
      transition:fade={{ duration: 500 }}
      cx="100" cy="100" r="40"
      fill="#ef4444"
    />
  {/if}
</svg>
```

### Svelte with bind:this for DOM Access

```svelte
<script>
  import { onMount } from 'svelte';

  let svgElement;
  let circleElement;

  onMount(() => {
    const bbox = circleElement.getBBox();
    console.log('Circle bounds:', bbox);
  });
</script>

<svg bind:this={svgElement} viewBox="0 0 200 200">
  <circle bind:this={circleElement} cx="100" cy="100" r="40" fill="blue" />
</svg>
```

### GSAP + Svelte

```svelte
<script>
  import { onMount, onDestroy } from 'svelte';
  import gsap from 'gsap';

  let container;
  let ctx;

  onMount(() => {
    ctx = gsap.context(() => {
      gsap.to('.star', {
        rotation: 360,
        transformOrigin: '50% 50%',
        duration: 2,
        repeat: -1,
        ease: 'none',
      });
    }, container);
  });

  onDestroy(() => {
    ctx?.revert();
  });
</script>

<div bind:this={container}>
  <svg viewBox="0 0 200 200">
    <polygon
      class="star"
      points="100,10 120,75 190,75 135,115 155,180 100,145 45,180 65,115 10,75 80,75"
      fill="#f59e0b"
    />
  </svg>
</div>
```

## Vanilla JavaScript

### Creating SVG Elements

SVG elements must be created with the SVG namespace URI. Using `document.createElement` will not work.

```js
const SVG_NS = 'http://www.w3.org/2000/svg';

// Create the SVG root
const svg = document.createElementNS(SVG_NS, 'svg');
svg.setAttribute('viewBox', '0 0 400 300');
svg.setAttribute('xmlns', SVG_NS);

// Create a circle
const circle = document.createElementNS(SVG_NS, 'circle');
circle.setAttribute('cx', '200');
circle.setAttribute('cy', '150');
circle.setAttribute('r', '50');
circle.setAttribute('fill', '#3b82f6');

// Create a path
const path = document.createElementNS(SVG_NS, 'path');
path.setAttribute('d', 'M10,80 C40,10 65,10 95,80 S150,150 180,80');
path.setAttribute('fill', 'none');
path.setAttribute('stroke', '#ef4444');
path.setAttribute('stroke-width', '3');

// Assemble and mount
svg.appendChild(circle);
svg.appendChild(path);
document.getElementById('container').appendChild(svg);
```

### innerHTML for SVG Injection

For injecting complete SVG markup, use innerHTML on a container:

```js
const container = document.getElementById('svg-container');
container.innerHTML = `
  <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <circle cx="100" cy="100" r="40" fill="#3b82f6" />
  </svg>
`;

// Access elements after injection
const circle = container.querySelector('circle');
circle.addEventListener('click', () => {
  circle.setAttribute('fill', '#ef4444');
});
```

### Dynamic DOM Manipulation

```js
const svg = document.querySelector('#my-svg');

// Query SVG internals
const allCircles = svg.querySelectorAll('circle');
const namedGroup = svg.getElementById('arm-group');

// Modify attributes
namedGroup.setAttribute('transform', 'rotate(45, 100, 100)');

// Add/remove classes for CSS transitions
circle.classList.add('active');
circle.classList.remove('hidden');

// Read computed geometry
const bbox = circle.getBBox(); // { x, y, width, height }
const ctm = circle.getCTM();  // Current transformation matrix
```

### GSAP + Vanilla JS

```js
import gsap from 'gsap';

const svg = document.querySelector('#scene');

// Simple animation
gsap.to('#circle', {
  x: 100,
  fill: '#ef4444',
  duration: 1,
});

// Timeline
const tl = gsap.timeline({ repeat: -1, yoyo: true });
tl.to('#box', { x: 200, duration: 0.5 })
  .to('#box', { rotation: 180, transformOrigin: '50% 50%', duration: 0.5 })
  .to('#box', { scale: 1.5, duration: 0.3 });

// Cleanup on page unload or SPA navigation
window.addEventListener('beforeunload', () => {
  tl.kill();
});
```

## GSAP Registration Patterns Per Framework

GSAP plugins must be registered once, typically at the app entry point.

### React (App.jsx or layout)

```jsx
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, DrawSVGPlugin, useGSAP);
```

### Vue (main.js or plugin)

```js
// main.js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

// Optionally provide via app-level
app.provide('gsap', gsap);
```

### Svelte (app entry or layout)

```js
// +layout.svelte or App.svelte <script> block
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
```

### Vanilla JS (script entry)

```js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
```

## Universal Best Practices

### Keep SVG in Component Scope

Each component should own its SVG. Do not share SVG elements across components via global DOM queries.

```jsx
// BAD — global query escapes component scope
document.querySelector('#my-circle');

// GOOD — scoped via ref or container
containerRef.current.querySelector('.circle');
```

### Clean Up Animations on Unmount

Every framework must clean up GSAP animations when a component is destroyed. Leaked animations cause memory leaks, stale DOM references, and visual glitches.

| Framework | Cleanup Pattern |
|-----------|----------------|
| React     | `useGSAP` (automatic) or return cleanup from `useEffect` |
| Vue       | `gsap.context()` + `ctx.revert()` in `onUnmounted` |
| Svelte    | `gsap.context()` + `ctx.revert()` in `onDestroy` |
| Vanilla   | `tl.kill()` or `gsap.killTweensOf(target)` manually |

### Scoped Selectors Prevent Collisions

When multiple instances of a component exist, class-based selectors without scoping will animate all instances.

```jsx
// React — scope with useGSAP
useGSAP(() => {
  gsap.to('.dot', { y: -20 }); // Only targets .dot inside containerRef
}, { scope: containerRef });

// Vue — scope with gsap.context
ctx = gsap.context(() => {
  gsap.to('.dot', { y: -20 }); // Only targets .dot inside container
}, container.value);
```

### Avoid Animating Inline Styles Set by Framework

Let GSAP own animated properties. Do not set the same property in both JSX/template and GSAP — it creates conflicts during re-renders.

```jsx
// BAD — React controls opacity AND GSAP animates it
<circle style={{ opacity: isVisible ? 1 : 0 }} />
// GSAP: gsap.to(circle, { opacity: 0.5 }) — fights with React

// GOOD — let GSAP own opacity, React owns structure
<circle className="target" />
// GSAP: gsap.to('.target', { opacity: 0.5 })
```

### Use transformOrigin for SVG Rotation

SVG elements rotate around (0,0) by default. Always set `transformOrigin`.

```js
gsap.to('.wheel', {
  rotation: 360,
  transformOrigin: '50% 50%', // Center of the element
  duration: 2,
  repeat: -1,
  ease: 'none',
});
```
