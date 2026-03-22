---
lastUpdated: 2026-03-22
category: gsap
---

# GSAP SVG-Specific Animation

## Animating SVG Attributes with attr:{}

Use `attr:{}` to animate SVG-specific attributes that are not CSS properties.

```js
// Animate circle radius and position
gsap.to("#myCircle", {
  attr: { cx: 200, cy: 150, r: 50 },
  duration: 1,
});

// Animate rect dimensions
gsap.to("#myRect", {
  attr: { width: 200, height: 100, rx: 20 },
  duration: 0.8,
});

// Animate line endpoints
gsap.to("#myLine", {
  attr: { x2: 300, y2: 200 },
  duration: 0.5,
});

// Animate polygon points — NOT directly supported
// Use MorphSVG instead to morph between polygon shapes
```

### attr:{} vs CSS properties

```js
// WRONG — these are SVG attributes, not CSS properties
gsap.to("circle", { cx: 200, r: 50 });

// CORRECT — wrap SVG attributes in attr:{}
gsap.to("circle", { attr: { cx: 200, r: 50 } });

// CSS properties work directly (GSAP handles these automatically)
gsap.to("circle", { opacity: 0.5, fill: "#ff0000" });

// Transform shortcuts work directly on SVG elements
gsap.to("circle", { x: 100, y: 50, rotation: 45, scale: 1.5 });
```

### Animatable SVG attributes via attr:{}

| Element     | Attributes                                     |
|-------------|------------------------------------------------|
| `<circle>`  | `cx`, `cy`, `r`                                |
| `<ellipse>` | `cx`, `cy`, `rx`, `ry`                         |
| `<rect>`    | `x`, `y`, `width`, `height`, `rx`, `ry`        |
| `<line>`    | `x1`, `y1`, `x2`, `y2`                        |
| `<text>`    | `x`, `y`, `dx`, `dy`, `font-size`             |
| `<path>`    | Use MorphSVG for `d` attribute                 |
| Any         | `stroke-width`, `stroke-dashoffset`, `stroke-dasharray` |

## svgOrigin vs transformOrigin

### transformOrigin (CSS-based)

Works relative to the element's own bounding box by default.

```js
// Rotate from center of the element
gsap.to("#star", { rotation: 360, transformOrigin: "50% 50%", duration: 2 });

// Rotate from top-left corner
gsap.to("#star", { rotation: 45, transformOrigin: "0% 0%" });

// Rotate from bottom-center
gsap.to("#star", { rotation: -30, transformOrigin: "50% 100%" });

// Pixel values relative to element
gsap.to("#star", { rotation: 90, transformOrigin: "20px 20px" });
```

### svgOrigin (SVG coordinate space)

Uses the SVG's global coordinate system. Useful when you need a specific SVG-space point as the transform origin.

```js
// Rotate around a specific point in SVG coordinate space
gsap.to("#gear", {
  rotation: 360,
  svgOrigin: "250 300",   // x y in SVG coordinates (space-separated, no comma)
  duration: 2,
  repeat: -1,
  ease: "none",
});

// Multiple gears rotating around different SVG-space points
gsap.to("#gear1", { rotation: 360, svgOrigin: "100 100", duration: 3, repeat: -1, ease: "none" });
gsap.to("#gear2", { rotation: -360, svgOrigin: "250 100", duration: 3, repeat: -1, ease: "none" });
```

### When to use which

| Situation                                      | Use                |
|------------------------------------------------|--------------------|
| Rotate/scale element around its own center     | `transformOrigin: "50% 50%"` |
| Rotate element around a specific SVG point     | `svgOrigin: "x y"` |
| Multiple elements rotating around same point   | `svgOrigin`        |
| Percentage-based origin on the element         | `transformOrigin`  |
| Animated elements that move position           | `transformOrigin` (stays relative to element) |

## Animating Path Data with MorphSVG

### Morph between two paths

```js
// Morph a circle path into a star path
gsap.to("#circle-path", {
  morphSVG: "#star-path",
  duration: 1.5,
  ease: "power2.inOut",
});
```

### Morph with raw path data

```js
gsap.to("#myShape", {
  morphSVG: "M10,80 Q95,10 180,80 T350,80",
  duration: 1,
});
```

### shapeIndex for controlling morph mapping

```js
// Try different shapeIndex values to find the smoothest morph
gsap.to("#shape", {
  morphSVG: { shape: "#target", shapeIndex: 5 },
  duration: 1,
});

// Visual debugging tool
MorphSVGPlugin.findShapeIndex("#shape", "#target");
```

### Morphing non-path elements

MorphSVG auto-converts `<circle>`, `<rect>`, `<ellipse>`, `<polygon>`, `<polyline>` to `<path>`.

```js
// This works — rect becomes a path, then morphs to circle path
gsap.to("rect", { morphSVG: "circle", duration: 1 });
```

### Multi-step morph

```js
const tl = gsap.timeline({ repeat: -1, yoyo: true });

tl.to("#shape", { morphSVG: "#star", duration: 1 })
  .to("#shape", { morphSVG: "#heart", duration: 1 })
  .to("#shape", { morphSVG: "#arrow", duration: 1 });
```

## Stroke Animations with DrawSVG

### Draw on

```js
// Set up: ensure stroke exists, fill is none
gsap.set("#line", { drawSVG: "0%" });
gsap.to("#line", { drawSVG: "100%", duration: 1.5, ease: "power2.inOut" });
```

### Draw from center

```js
gsap.from("#line", { drawSVG: "50% 50%", duration: 1 });
```

### Partial stroke animation

```js
// Animate a "progress" stroke from 0 to 75%
gsap.to("#progress-ring", { drawSVG: "0% 75%", duration: 1.5 });
```

### Sequential stroke drawing (handwriting effect)

```js
const paths = document.querySelectorAll("#handwriting path");
const tl = gsap.timeline();

gsap.set(paths, { drawSVG: "0%" });

paths.forEach((path) => {
  tl.to(path, { drawSVG: "100%", duration: 0.8, ease: "none" });
});
```

### Stroke + fill reveal

```js
const tl = gsap.timeline();

// First draw the outline
tl.from("#letter", { drawSVG: "0%", duration: 1, ease: "power2.inOut" })
  // Then fill it in
  .from("#letter", { fill: "transparent", duration: 0.5 }, "-=0.3");
```

## MotionPath with SVG Paths

### Follow an SVG path

```js
gsap.to("#satellite", {
  motionPath: {
    path: "#orbit",
    align: "#orbit",
    alignOrigin: [0.5, 0.5],
    autoRotate: true,
  },
  duration: 5,
  repeat: -1,
  ease: "none",
});
```

### Path offset for multiple elements on same path

```js
const items = document.querySelectorAll(".orbit-item");

items.forEach((item, i) => {
  gsap.to(item, {
    motionPath: {
      path: "#orbit",
      align: "#orbit",
      alignOrigin: [0.5, 0.5],
      start: i / items.length,          // distribute evenly
      end: i / items.length + 1,        // full loop offset
    },
    duration: 8,
    repeat: -1,
    ease: "none",
  });
});
```

### Convert motion to coordinates

```js
// Get the raw path points for custom use
const rawPath = MotionPathPlugin.getRawPath("#myPath");
MotionPathPlugin.cacheRawPathMeasurements(rawPath);

// Get point at 50% of path
const point = MotionPathPlugin.getPositionOnPath(rawPath, 0.5);
console.log(point.x, point.y, point.angle);
```

## SVG viewBox Animation

Animate the viewBox to create pan/zoom effects.

```js
const svg = document.querySelector("svg");

// Zoom into a specific area
gsap.to(svg, {
  attr: { viewBox: "100 50 200 200" },
  duration: 1.5,
  ease: "power2.inOut",
});
```

### Pan and zoom sequence

```js
const tl = gsap.timeline();

tl.to("svg", { attr: { viewBox: "0 0 800 600" }, duration: 0 })   // establish start
  .to("svg", { attr: { viewBox: "200 100 400 300" }, duration: 1.5 }) // zoom in
  .to("svg", { attr: { viewBox: "400 200 200 150" }, duration: 1 })   // zoom further
  .to("svg", { attr: { viewBox: "0 0 800 600" }, duration: 1.5 });    // zoom out
```

### Smooth viewBox with custom interpolation

GSAP interpolates the four viewBox numbers (minX, minY, width, height) smoothly when passed as a string in `attr:{}`.

## Common Gotchas

### 1. SVG transforms vs CSS transforms

SVG elements use a different transform model than HTML. GSAP normalizes this, but be aware:

```js
// GSAP handles this correctly — use GSAP shortcuts, not CSS transform strings
gsap.to("#svgRect", { x: 100, y: 50, rotation: 45, scale: 1.5 });

// DO NOT set CSS transform directly on SVG elements
// This can cause inconsistencies:
// element.style.transform = "translate(100px, 50px)"; // avoid
```

### 2. transform-box

By default, SVG elements transform around the SVG origin `(0,0)`, not their own center. Modern browsers support `transform-box` to fix this, but it is inconsistent.

```js
// Best approach: let GSAP handle it with transformOrigin
gsap.to("#icon", { rotation: 360, transformOrigin: "50% 50%", duration: 1 });

// If transformOrigin seems off, try setting transform-box via CSS:
// #icon { transform-box: fill-box; }
// Then transformOrigin percentages will be relative to the element's bounding box
```

### 3. Inline SVG vs img/object

GSAP can only animate elements inside **inline SVGs** (SVG markup directly in the HTML). SVGs loaded via `<img>`, `<object>`, or CSS `background-image` cannot be animated.

```html
<!-- WORKS — inline SVG -->
<svg viewBox="0 0 200 200">
  <circle id="dot" cx="100" cy="100" r="20" fill="red" />
</svg>

<!-- DOES NOT WORK — external SVG -->
<img src="graphic.svg" />
```

### 4. SVG namespaced attributes

Some SVG attributes require the namespace to be set correctly. GSAP handles most cases, but `href` on `<use>` elements can be tricky.

### 5. Percentage units in SVG

SVG percentages are relative to the **viewBox**, not the element. Use `xPercent` and `yPercent` for percentage-based movement relative to the element itself.

```js
// Move element 100% of its own width to the right
gsap.to("#box", { xPercent: 100 });

// NOT the same as x: "100%" in SVG context
```

### 6. fill and stroke are CSS properties in SVG

You can animate `fill` and `stroke` directly without `attr:{}`:

```js
gsap.to("#shape", {
  fill: "#ff6600",
  stroke: "#333",
  strokeWidth: 3,     // camelCase works
  duration: 0.5,
});
```

### 7. SVG opacity vs fill-opacity

```js
// opacity affects the entire element (including stroke)
gsap.to("#shape", { opacity: 0.5 });

// fill-opacity only affects the fill
gsap.to("#shape", { attr: { "fill-opacity": 0.5 } });

// stroke-opacity only affects the stroke
gsap.to("#shape", { attr: { "stroke-opacity": 0.5 } });
```

### 8. Nested SVG groups and transforms

Transforms on `<g>` elements affect all children. Be mindful of transform stacking.

```js
// Rotating a group rotates all children together
gsap.to("#arm-group", { rotation: 45, svgOrigin: "100 200" });

// To animate children independently, target them directly
gsap.to("#arm-group > .hand", { rotation: -20, transformOrigin: "0% 50%" });
```
