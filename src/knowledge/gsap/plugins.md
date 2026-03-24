---
lastUpdated: 2026-03-22
category: gsap
---

# GSAP Plugins

## Plugin Registration

All plugins must be registered before use:

```js
gsap.registerPlugin(ScrollTrigger, MorphSVGPlugin, DrawSVGPlugin);
```

## ScrollTrigger (Free)

Trigger animations based on scroll position.

### Basic usage

```js
gsap.to(".box", {
  x: 500,
  scrollTrigger: {
    trigger: ".box",       // element that triggers
    start: "top 80%",      // trigger starts when top of .box hits 80% of viewport
    end: "bottom 20%",     // trigger ends when bottom of .box hits 20% of viewport
    toggleActions: "play none none reverse",
    markers: true,         // debug markers (remove in production)
  },
});
```

### Scrub — link animation progress to scroll position

```js
gsap.to(".box", {
  x: 500,
  scrollTrigger: {
    trigger: ".section",
    start: "top top",
    end: "bottom bottom",
    scrub: true,           // directly tied to scroll (boolean)
    scrub: 0.5,            // smooth scrub with 0.5s lag
  },
});
```

### Pin — lock an element while scrolling

```js
gsap.to(".content", {
  x: -300,
  scrollTrigger: {
    trigger: ".container",
    start: "top top",
    end: "+=2000",         // pin for 2000px of scrolling
    pin: true,
    scrub: 1,
  },
});
```

### Snap — snap to specific progress points

```js
ScrollTrigger.create({
  trigger: ".panels",
  start: "top top",
  end: "+=4000",
  snap: {
    snapTo: 1 / 4,         // snap to every 25%
    duration: 0.3,
    ease: "power2.inOut",
  },
  pin: true,
});
```

### toggleActions

Four actions for: `onEnter`, `onLeave`, `onEnterBack`, `onLeaveBack`.

Values: `"play"`, `"pause"`, `"resume"`, `"reverse"`, `"restart"`, `"reset"`, `"complete"`, `"none"`.

```js
toggleActions: "play pause resume reverse"  // most common
toggleActions: "play none none reverse"     // play on enter, reverse on scroll back
toggleActions: "restart none none none"     // restart every time
```

### start / end values

```js
start: "top center"       // top of trigger hits center of viewport
start: "top 80%"          // top of trigger hits 80% from top of viewport
start: "top top"          // top of trigger hits top of viewport
start: "center center"    // center of trigger hits center of viewport
start: "top bottom-=100"  // top of trigger hits 100px above bottom of viewport
end: "+=500"              // 500px after start
end: "bottom top"         // bottom of trigger hits top of viewport
```

## MorphSVG (Free)

Morph between SVG path shapes.

```js
gsap.to("#circle", {
  morphSVG: "#star",       // morph to another path element
  duration: 1,
  ease: "power2.inOut",
});
```

### Morph to raw path data

```js
gsap.to("#myPath", {
  morphSVG: "M0,0 C50,100 100,100 150,0",
  duration: 1,
});
```

### shapeIndex — control point mapping

```js
gsap.to("#shape1", {
  morphSVG: {
    shape: "#shape2",
    shapeIndex: 2,         // try different values to find best morph
  },
  duration: 1,
});

// Use "auto" for best guess (default), or specific numbers
// Use MorphSVGPlugin.findShapeIndex("#shape1", "#shape2") for visual picker
```

### Morph non-path SVG elements

MorphSVG converts `<circle>`, `<rect>`, `<ellipse>`, `<polygon>`, `<polyline>` to paths automatically.

```js
gsap.to("circle", { morphSVG: "rect", duration: 1 });
```

### Toggle morph with color change

```js
// Morph bird to flower with fill color transition
gsap.to("#bird-path", {
  morphSVG: "#flower-path",
  fill: "#E8A0B4",
  duration: 1.5,
  ease: "power2.inOut",
});

// Morph back using raw path data
gsap.to("#bird-path", {
  morphSVG: "M 140,-2 C 118,-4 ... Z",
  fill: "#7EB5D6",
  duration: 1.5,
  ease: "power2.inOut",
});
```

### CDN script tag

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/MorphSVGPlugin.min.js"></script>
<script>
  gsap.registerPlugin(MorphSVGPlugin);
</script>
```

## DrawSVG (Free)

Animate SVG stroke drawing/erasing.

```js
// Draw a line from 0% to 100%
gsap.from("#line", {
  drawSVG: "0%",           // start with nothing drawn
  duration: 1,
});

// Draw from center outward
gsap.from("#line", { drawSVG: "50% 50%", duration: 1 });

// Animate to a specific range
gsap.to("#line", { drawSVG: "20% 80%", duration: 1 });

// Erase a line
gsap.to("#line", { drawSVG: "100% 100%", duration: 1 });
```

### Requirements

The SVG element must have a `stroke` and no `fill` (or `fill: none`).

```html
<path id="line" d="M10,10 L200,10" stroke="#000" stroke-width="2" fill="none" />
```

### Drawing multiple strokes in sequence

```js
const tl = gsap.timeline();
tl.from("#path1", { drawSVG: "0%", duration: 0.5 })
  .from("#path2", { drawSVG: "0%", duration: 0.5 })
  .from("#path3", { drawSVG: "0%", duration: 0.5 });
```

**Pricing:** Requires Club GSAP membership.

## MotionPath (Free)

Animate elements along an SVG path.

```js
gsap.to(".rocket", {
  motionPath: {
    path: "#flightPath",    // SVG path element or raw path data
    align: "#flightPath",   // align element to the path
    alignOrigin: [0.5, 0.5], // center of element follows the path
    autoRotate: true,       // element rotates to face direction of motion
  },
  duration: 3,
  ease: "power1.inOut",
});
```

### autoRotate with offset

```js
gsap.to(".arrow", {
  motionPath: {
    path: "#curve",
    autoRotate: 90,         // add 90 degrees offset to auto-rotation
  },
  duration: 2,
});
```

### Using raw path data

```js
gsap.to(".dot", {
  motionPath: {
    path: [
      { x: 100, y: 0 },
      { x: 200, y: 100 },
      { x: 300, y: 0 },
    ],
    curviness: 1.5,         // how curved the path is between points
  },
  duration: 2,
});
```

### start / end — animate along a portion of the path

```js
gsap.to(".car", {
  motionPath: {
    path: "#road",
    align: "#road",
    start: 0.2,             // start at 20% of the path
    end: 0.8,               // end at 80% of the path
  },
  duration: 2,
});
```

## SplitText (Free)

Split text elements into individually animatable characters, words, or lines.

```js
const split = new SplitText(".headline", {
  type: "chars, words, lines",
});

// Animate characters in
gsap.from(split.chars, {
  opacity: 0,
  y: 50,
  stagger: 0.03,
  duration: 0.5,
  ease: "back.out(1.7)",
});
```

### Split types

```js
// Characters only
new SplitText(".text", { type: "chars" });

// Words only
new SplitText(".text", { type: "words" });

// Lines only (wraps each line in a div)
new SplitText(".text", { type: "lines" });

// All three
const split = new SplitText(".text", { type: "chars, words, lines" });
// Access: split.chars, split.words, split.lines
```

### Revert after animation

```js
const split = new SplitText(".text", { type: "chars" });

gsap.from(split.chars, {
  opacity: 0,
  y: 20,
  stagger: 0.02,
  onComplete: () => split.revert(), // restore original HTML
});
```

### Line masking pattern

```js
const split = new SplitText(".text", { type: "lines" });

// Wrap each line in a container for overflow: hidden masking
gsap.set(split.lines, { overflow: "hidden" });
gsap.from(split.lines, {
  yPercent: 100,
  stagger: 0.1,
  duration: 0.6,
});
```

**Pricing:** Requires Club GSAP membership.

## Flip (Free)

Animate between two layout states seamlessly (FLIP = First, Last, Invert, Play).

```js
// 1. Get the initial state
const state = Flip.getState(".items");

// 2. Make the DOM/layout change
container.classList.toggle("reordered");

// 3. Animate from old state to new state
Flip.from(state, {
  duration: 0.6,
  ease: "power2.inOut",
  stagger: 0.05,
  absolute: true,         // use position: absolute during animation
  onEnter: (elements) =>
    gsap.fromTo(elements, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1 }),
  onLeave: (elements) =>
    gsap.to(elements, { opacity: 0, scale: 0 }),
});
```

### Flip with class changes

```js
const state = Flip.getState(".card");
document.querySelector(".card").classList.add("expanded");

Flip.from(state, {
  duration: 0.5,
  ease: "power2.out",
  scale: true,             // animate scale differences
});
```

### Flip with reparenting

```js
const state = Flip.getState(".item");

// Move element to a different container
newContainer.appendChild(document.querySelector(".item"));

Flip.from(state, { duration: 0.5, ease: "power2.inOut" });
```

## Draggable (Free)

Make elements draggable with optional constraints.

```js
Draggable.create(".box", {
  type: "x,y",              // constrain to x and y axes
  bounds: "#container",     // keep within bounds
  inertia: true,            // throw/flick physics (requires InertiaPlugin)
  onDrag: function () {
    console.log("x:", this.x, "y:", this.y);
  },
  onDragEnd: function () {
    console.log("Drag complete");
  },
});
```

### Rotation dragging

```js
Draggable.create(".knob", {
  type: "rotation",
  inertia: true,
  snap: function (value) {
    return Math.round(value / 45) * 45; // snap to 45-degree increments
  },
});
```

### Scroll-based dragging

```js
Draggable.create(".slider-track", {
  type: "x",
  bounds: { minX: -1000, maxX: 0 },
  inertia: true,
  snap: {
    x: function (value) {
      return Math.round(value / 300) * 300; // snap to 300px increments
    },
  },
});
```

### Hit testing

```js
Draggable.create(".draggable", {
  type: "x,y",
  onDragEnd: function () {
    if (this.hitTest("#dropzone", "50%")) {
      console.log("Dropped on target!");
    }
  },
});
```

**Note:** `inertia: true` requires the InertiaPlugin (Free). Without it, elements stop immediately on release.

## Plugin Availability Summary

**As of 2025, ALL GSAP plugins are 100% FREE** — including MorphSVG, DrawSVG, SplitText, and all former "Club GSAP" plugins. This was made possible by Webflow's sponsorship. Free for both personal and commercial use.

| Plugin         | CDN (jsdelivr)                                                    |
|----------------|------------------------------------------------------------------|
| ScrollTrigger  | `cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js`         |
| MorphSVG       | `cdn.jsdelivr.net/npm/gsap@3/dist/MorphSVGPlugin.min.js`        |
| DrawSVG        | `cdn.jsdelivr.net/npm/gsap@3/dist/DrawSVGPlugin.min.js`         |
| SplitText      | `cdn.jsdelivr.net/npm/gsap@3/dist/SplitText.min.js`             |
| MotionPath     | `cdn.jsdelivr.net/npm/gsap@3/dist/MotionPathPlugin.min.js`      |
| Flip           | `cdn.jsdelivr.net/npm/gsap@3/dist/Flip.min.js`                  |
| Draggable      | `cdn.jsdelivr.net/npm/gsap@3/dist/Draggable.min.js`             |
| CustomEase     | `cdn.jsdelivr.net/npm/gsap@3/dist/CustomEase.min.js`            |
| InertiaPlugin  | `cdn.jsdelivr.net/npm/gsap@3/dist/InertiaPlugin.min.js`         |
| ScrambleText   | `cdn.jsdelivr.net/npm/gsap@3/dist/ScrambleTextPlugin.min.js`    |
| Physics2D      | `cdn.jsdelivr.net/npm/gsap@3/dist/Physics2DPlugin.min.js`       |
| PhysicsProps   | `cdn.jsdelivr.net/npm/gsap@3/dist/PhysicsPropsPlugin.min.js`    |

**Note:** The cdnjs URLs (`cdnjs.cloudflare.com/ajax/libs/gsap/...`) do NOT include the former Club plugins. Use jsdelivr instead.

**NPM:** All plugins are included in the `gsap` npm package:
```js
import { gsap } from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
gsap.registerPlugin(MorphSVGPlugin);
```
