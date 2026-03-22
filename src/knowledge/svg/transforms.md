---
lastUpdated: 2026-03-22
category: svg
---

# SVG Transforms Reference

## The transform Attribute

SVG elements accept a `transform` attribute with the following functions.

### translate(tx, ty)

Moves the element by `tx` horizontally and `ty` vertically. `ty` defaults to 0 if omitted.

```xml
<rect transform="translate(100, 50)" width="80" height="40" fill="blue"/>
```

### rotate(angle, cx, cy)

Rotates by `angle` degrees clockwise. Optional `cx`, `cy` set the rotation center.

```xml
<!-- Rotate 45 degrees around the default origin (0,0) -->
<rect transform="rotate(45)" width="100" height="50" fill="red"/>

<!-- Rotate 45 degrees around the rectangle's center -->
<rect transform="rotate(45, 50, 25)" width="100" height="50" fill="green"/>
```

Without `cx`/`cy`, rotation always happens around the origin (0,0) of the current coordinate system — not the element's center. This is a common source of confusion.

### scale(sx, sy)

Scales by `sx` horizontally and `sy` vertically. If `sy` is omitted, it equals `sx` (uniform scale).

```xml
<circle transform="scale(2)" cx="50" cy="50" r="20" fill="orange"/>
<!-- This circle is now at cx=100, cy=100 with r=40 because scale affects ALL coordinates -->
```

Important: `scale()` scales the entire coordinate system, including positions. A circle at (50,50) scaled by 2 appears at (100,100).

### skewX(angle) / skewY(angle)

Skews along the X or Y axis by the given angle in degrees.

```xml
<rect transform="skewX(20)" x="50" y="20" width="100" height="60" fill="purple"/>
<rect transform="skewY(15)" x="50" y="120" width="100" height="60" fill="teal"/>
```

### matrix(a, b, c, d, e, f)

The general 2D affine transformation matrix:

```
| a c e |
| b d f |
| 0 0 1 |
```

```xml
<!-- Equivalent to translate(30, 40) rotate(45) -->
<rect transform="matrix(0.707, 0.707, -0.707, 0.707, 30, 40)" .../>
```

Common matrices:
```
Identity:       matrix(1, 0, 0, 1, 0, 0)
Translate:      matrix(1, 0, 0, 1, tx, ty)
Scale:          matrix(sx, 0, 0, sy, 0, 0)
Rotate 90deg:   matrix(0, 1, -1, 0, 0, 0)
Flip X:         matrix(-1, 0, 0, 1, 0, 0)
Flip Y:         matrix(1, 0, 0, -1, 0, 0)
```

---

## Chaining Transforms

Multiple transforms are applied **right to left** (the last one listed is applied first to the coordinates).

```xml
<!-- First scales, then translates (read right to left) -->
<rect transform="translate(100, 50) scale(2)" width="40" height="20"/>
```

This is equivalent to:
1. Scale the coordinate system by 2
2. Translate by (100, 50) in the *original* coordinate system

Think of it as each transform creating a new coordinate system for subsequent operations.

```xml
<!-- These produce DIFFERENT results: -->
<rect transform="translate(100, 0) rotate(45)" .../>
<!-- Moves right 100, then rotates around the new origin (100,0) -->

<rect transform="rotate(45) translate(100, 0)" .../>
<!-- Rotates first, then moves 100 units in the rotated direction -->
```

---

## CSS Transforms on SVG Elements

SVG elements can also use CSS `transform`. This is often preferred for animations.

```css
.my-element {
  transform: translate(100px, 50px) rotate(45deg) scale(1.5);
  transition: transform 0.3s ease;
}

.my-element:hover {
  transform: translate(100px, 50px) rotate(45deg) scale(1.8);
}
```

### Key Differences from the SVG transform Attribute

| Feature | SVG `transform` attribute | CSS `transform` |
|---|---|---|
| Units for translate | No units (user units) | Requires units (`px`, `%`, etc.) |
| Units for rotate | Degrees (no `deg`) | Requires `deg`, `rad`, `turn` |
| transform-origin | Not applicable (use rotate(a, cx, cy)) | Supported |
| Animation | SMIL or JS | CSS transitions/animations |
| 3D transforms | Not supported | Supported (`rotateX`, `perspective`, etc.) |

```xml
<!-- SVG attribute style -->
<rect transform="translate(100, 50) rotate(45)"/>

<!-- CSS style (equivalent) -->
<rect style="transform: translate(100px, 50px) rotate(45deg);"/>
```

---

## transform-origin and transform-box

### transform-origin

In HTML, `transform-origin` defaults to the center of the element (`50% 50%`). In SVG, the default is `0 0` (the origin of the SVG canvas), not the element's center.

```css
/* HTML behavior (default center) — does NOT work the same in SVG */
.html-div {
  transform-origin: 50% 50%;  /* center of the element */
  transform: rotate(45deg);
}

/* SVG — must explicitly set origin */
.svg-rect {
  transform-origin: 50px 25px;  /* absolute coordinates in SVG space */
  transform: rotate(45deg);
}
```

### transform-box

This property controls what `transform-origin` percentages refer to. This is the key to making SVG transforms behave like HTML transforms.

```css
/* Make transform-origin relative to the element's bounding box */
.svg-element {
  transform-box: fill-box;      /* bounding box of the fill */
  transform-origin: center;     /* now "center" means center of this element */
  transform: rotate(45deg);     /* rotates around its own center */
}
```

| Value | Reference Box |
|---|---|
| `fill-box` | Element's object bounding box (most common for SVG) |
| `stroke-box` | Bounding box including stroke |
| `view-box` | Nearest SVG viewport (default for SVG) |
| `border-box` | Default for HTML elements |
| `content-box` | Content box of HTML element |

### The Essential Pattern for SVG Animation

To rotate or scale an SVG element around its own center using CSS:

```css
.spin-me {
  transform-box: fill-box;
  transform-origin: center;
  animation: spin 2s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
```

This is the **most important pattern** for SVG animation with CSS. Without `transform-box: fill-box`, percentage-based `transform-origin` values reference the entire SVG viewport, not the element.

---

## Coordinate Systems

### User Space (Initial Coordinate System)

The coordinate system defined by `viewBox`. The origin is the top-left corner, X increases right, Y increases down.

```xml
<svg viewBox="0 0 400 300">
  <!-- (0,0) is top-left, (400,300) is bottom-right -->
</svg>
```

### Viewport Coordinate System

The pixel space of the SVG element in the document. Defined by `width` and `height`.

```xml
<svg width="800" height="600" viewBox="0 0 400 300">
  <!-- viewBox maps 400x300 user units to 800x600 pixels -->
  <!-- 1 user unit = 2 pixels -->
</svg>
```

### Local Coordinate System

Each `transform` creates a new local coordinate system for the element and its children.

```xml
<g transform="translate(100, 50) scale(2)">
  <!-- Inside this group, (0,0) is at what was (100,50) -->
  <!-- and everything is 2x larger -->
  <rect x="0" y="0" width="50" height="30"/>
  <!-- This rect appears at (100,50) in user space, sized 100x60 -->
</g>
```

### Nested Coordinate Systems

Each nested `<svg>` creates a completely new coordinate system:

```xml
<svg viewBox="0 0 800 600">
  <!-- Main coordinate system: 800x600 -->

  <svg x="200" y="100" width="400" height="300" viewBox="0 0 100 100">
    <!-- New coordinate system: 100x100 -->
    <!-- (0,0) here maps to (200,100) in the parent -->
    <!-- (100,100) maps to (600,400) in the parent -->
    <circle cx="50" cy="50" r="30"/>
  </svg>
</svg>
```

---

## Nested Transforms and Composition

Transforms compose via matrix multiplication. The effective transform of an element is the product of all ancestor transforms.

```xml
<svg viewBox="0 0 400 300">
  <g transform="translate(200, 150)">           <!-- Step 1: move to center -->
    <g transform="rotate(30)">                    <!-- Step 2: rotate 30deg -->
      <g transform="scale(0.5)">                  <!-- Step 3: half size -->
        <rect x="-50" y="-25" width="100" height="50" fill="coral"/>
      </g>
    </g>
  </g>
</svg>
```

The rectangle is: scaled to 50%, then rotated 30 degrees, then moved to (200, 150).

---

## JavaScript: getBBox(), getCTM(), getScreenCTM()

### getBBox()

Returns the bounding box of an element in its own local coordinate system (before transforms).

```javascript
const rect = document.querySelector('rect');
const bbox = rect.getBBox();
// { x: 10, y: 20, width: 100, height: 50 }

// Use it to center a rotation:
rect.setAttribute('transform',
  `rotate(45, ${bbox.x + bbox.width/2}, ${bbox.y + bbox.height/2})`);
```

Note: `getBBox()` does not include stroke width or effects. It reflects the geometry only.

### getCTM()

Returns the Current Transformation Matrix — the accumulated transform from the SVG viewport to this element.

```javascript
const elem = document.querySelector('.my-path');
const ctm = elem.getCTM();
// DOMMatrix { a, b, c, d, e, f }

// Convert a local point to viewport coordinates:
const svgPoint = svg.createSVGPoint();
svgPoint.x = 50;
svgPoint.y = 30;
const viewportPoint = svgPoint.matrixTransform(ctm);
```

### getScreenCTM()

Like `getCTM()` but maps all the way to screen pixel coordinates. Useful for positioning HTML tooltips or overlays relative to SVG elements.

```javascript
const elem = document.querySelector('circle');
const matrix = elem.getScreenCTM();

// Position a tooltip at the circle's center
const tooltip = document.querySelector('.tooltip');
tooltip.style.left = `${matrix.e + matrix.a * elem.cx.baseVal.value}px`;
tooltip.style.top = `${matrix.f + matrix.d * elem.cy.baseVal.value}px`;
```

### getTotalLength() and getPointAtLength()

For `<path>`, `<line>`, `<polyline>`, `<polygon>`, `<circle>`, `<ellipse>`, `<rect>`:

```javascript
const path = document.querySelector('path');
const totalLength = path.getTotalLength();  // e.g., 523.45

// Get the point 25% along the path
const point = path.getPointAtLength(totalLength * 0.25);
// { x: 142.3, y: 87.6 }
```

---

## Practical Examples

### Rotate an Element Around Its Center (SVG attribute)

```xml
<!-- Method 1: Use getBBox center with rotate(angle, cx, cy) -->
<rect id="box" x="100" y="50" width="80" height="40"
  transform="rotate(45, 140, 70)" fill="steelblue"/>
<!-- 140 = 100 + 80/2, 70 = 50 + 40/2 -->
```

### Rotate an Element Around Its Center (CSS)

```xml
<rect class="spinning-box" x="100" y="50" width="80" height="40" fill="steelblue"/>

<style>
  .spinning-box {
    transform-box: fill-box;
    transform-origin: center;
    animation: spin 3s linear infinite;
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
</style>
```

### Scale from Center

```xml
<!-- SVG attribute: translate to center, scale, translate back -->
<rect transform="translate(140, 70) scale(1.5) translate(-140, -70)"
  x="100" y="50" width="80" height="40" fill="coral"/>

<!-- CSS (much simpler) -->
<style>
  .scale-center {
    transform-box: fill-box;
    transform-origin: center;
    transform: scale(1.5);
  }
</style>
<rect class="scale-center" x="100" y="50" width="80" height="40" fill="coral"/>
```

### Flip Horizontally

```xml
<!-- Flip around x=200 (center of a 400-wide viewBox) -->
<g transform="translate(400, 0) scale(-1, 1)">
  <!-- All children are horizontally mirrored -->
</g>

<!-- CSS approach -->
<style>
  .flip-x {
    transform-box: fill-box;
    transform-origin: center;
    transform: scaleX(-1);
  }
</style>
```

### Orbit Animation

An element orbiting around a center point:

```xml
<g transform="translate(200, 150)">
  <!-- This group rotates, carrying the circle with it -->
  <g class="orbit">
    <circle cx="100" cy="0" r="10" fill="orange"/>
  </g>
</g>

<style>
  .orbit {
    animation: orbit 4s linear infinite;
  }
  @keyframes orbit {
    to { transform: rotate(360deg); }
  }
</style>
```

Note: Because the group's origin is already at (200,150) via the parent translate, the CSS rotation naturally orbits around (200,150).
