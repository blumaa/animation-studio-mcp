---
lastUpdated: 2026-03-22
category: svg
---

# SVG Attributes Reference

## viewBox and preserveAspectRatio

### viewBox

Defines the internal coordinate system of an SVG element.

```
viewBox="min-x min-y width height"
```

```xml
<!-- A 100x100 coordinate system displayed at 400x300 pixels -->
<svg width="400" height="300" viewBox="0 0 100 100">
  <!-- Coordinates here are in the 0-100 range -->
  <circle cx="50" cy="50" r="40" fill="blue"/>
</svg>
```

Common patterns:
```xml
<!-- Centered origin (useful for rotations) -->
<svg viewBox="-200 -150 400 300">
  <circle cx="0" cy="0" r="100"/>
</svg>

<!-- Cropping: show only part of the content -->
<svg viewBox="50 50 100 100" width="200" height="200">
  <!-- Only the region from (50,50) to (150,150) is visible -->
</svg>
```

### preserveAspectRatio

Controls how the viewBox maps to the viewport when aspect ratios differ.

```
preserveAspectRatio="<align> [<meetOrSlice>]"
```

**Alignment values** (combine X and Y):
| X Position | Y Position | Combined |
|---|---|---|
| xMin | YMin | `xMinYMin` |
| xMid | YMid | `xMidYMid` (default) |
| xMax | YMax | `xMaxYMax` |

**Meet vs Slice:**
- `meet` — Fit entire viewBox inside viewport (letterbox). Default.
- `slice` — Fill entire viewport, cropping overflow.
- `none` — Stretch to fill (distorts aspect ratio).

```xml
<!-- Center and contain (default) -->
<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">

<!-- Center and cover (like CSS background-size: cover) -->
<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">

<!-- Stretch to fill -->
<svg viewBox="0 0 100 100" preserveAspectRatio="none">

<!-- Align to top-left, contain -->
<svg viewBox="0 0 100 100" preserveAspectRatio="xMinYMin meet">
```

---

## Presentation Attributes

Presentation attributes set visual styling directly on elements. Most of these can also be set via CSS.

### Fill & Stroke

```xml
<rect
  fill="#4A90D9"
  fill-opacity="0.8"
  fill-rule="nonzero"
  stroke="#2C5F8A"
  stroke-width="3"
  stroke-opacity="1"
  stroke-linecap="round"
  stroke-linejoin="round"
  stroke-dasharray="10 5"
  stroke-dashoffset="0"
  stroke-miterlimit="4"
/>
```

| Attribute | Values | Notes |
|---|---|---|
| `fill` | color, `url(#id)`, `none`, `currentColor` | Default: `black` |
| `fill-opacity` | 0 to 1 | Opacity of fill only |
| `fill-rule` | `nonzero`, `evenodd` | How overlapping paths determine inside/outside |
| `stroke` | color, `url(#id)`, `none`, `currentColor` | Default: `none` |
| `stroke-width` | number or percentage | Centered on the path (half inside, half outside) |
| `stroke-opacity` | 0 to 1 | Opacity of stroke only |
| `stroke-linecap` | `butt`, `round`, `square` | Line endpoint shape |
| `stroke-linejoin` | `miter`, `round`, `bevel`, `arcs` | Corner join shape |
| `stroke-dasharray` | space-separated numbers | Dash pattern (dash, gap, dash, gap...) |
| `stroke-dashoffset` | number | Offset into the dash pattern |
| `stroke-miterlimit` | number | When miter joins switch to bevel |

### stroke-linecap Visual Guide

```
butt:    |====|        ends exactly at the endpoint
round:   (====)        extends with a semicircle
square:  [====]        extends with a half-square
```

### stroke-linejoin Visual Guide

```
miter:   sharp pointed corner (default)
round:   rounded corner
bevel:   flat cut corner
```

### Opacity & Visibility

```xml
<g opacity="0.5">           <!-- Applies to entire group as composited unit -->
  <rect fill-opacity="0.8"/>  <!-- Only fill is semi-transparent -->
</g>

<rect visibility="hidden"/>   <!-- Hidden but still takes up space in layout -->
<rect display="none"/>        <!-- Removed from rendering entirely -->
```

| Attribute | Values | Notes |
|---|---|---|
| `opacity` | 0 to 1 | Composites group/element as a whole |
| `fill-opacity` | 0 to 1 | Only the fill |
| `stroke-opacity` | 0 to 1 | Only the stroke |
| `visibility` | `visible`, `hidden`, `collapse` | Hidden but present |
| `display` | `inline`, `none`, etc. | Remove from rendering |

Important: `opacity` on a `<g>` flattens the group before applying transparency. `fill-opacity` on individual elements allows overlap to show through.

### Color & Paint

```xml
<!-- Named colors -->
<circle fill="tomato"/>

<!-- Hex -->
<circle fill="#FF6347"/>
<circle fill="#F64"/>

<!-- RGB/RGBA -->
<circle fill="rgb(255, 99, 71)"/>
<circle fill="rgba(255, 99, 71, 0.5)"/>

<!-- HSL -->
<circle fill="hsl(9, 100%, 64%)"/>

<!-- currentColor (inherits from CSS color property) -->
<g style="color: navy;">
  <circle fill="currentColor"/>  <!-- renders navy -->
</g>

<!-- Gradient or pattern reference -->
<circle fill="url(#myGradient)"/>

<!-- No paint -->
<circle fill="none"/>
```

### Text Styling

```xml
<text
  font-family="'Helvetica Neue', Arial, sans-serif"
  font-size="24"
  font-weight="bold"
  font-style="italic"
  text-decoration="underline"
  letter-spacing="2"
  word-spacing="5"
  text-anchor="middle"
  dominant-baseline="central"
  writing-mode="tb"
/>
```

| Attribute | Values | Notes |
|---|---|---|
| `text-anchor` | `start`, `middle`, `end` | Horizontal alignment relative to x position |
| `dominant-baseline` | `auto`, `central`, `middle`, `hanging`, `text-top`, `text-bottom` | Vertical alignment |
| `font-family` | font names | Same as CSS |
| `font-size` | number or with units | No units = user units |

### Pointer & Interaction

```xml
<rect pointer-events="none"/>       <!-- Click-through -->
<rect pointer-events="visibleFill"/>  <!-- Only fill area is clickable -->
<rect cursor="pointer"/>
```

---

## Geometry Attributes

These define the position and size of elements. Unlike presentation attributes, most geometry attributes cannot be set via CSS (with some exceptions in SVG 2).

### Rectangles

```xml
<rect x="10" y="20" width="200" height="100" rx="10" ry="10"/>
```

### Circles

```xml
<circle cx="100" cy="100" r="50"/>
```

### Ellipses

```xml
<ellipse cx="150" cy="75" rx="100" ry="50"/>
```

### Lines

```xml
<line x1="0" y1="0" x2="200" y2="150"/>
```

### SVG 2 Geometry in CSS

In SVG 2, some geometry attributes can be set via CSS:

```css
/* SVG 2 — supported in modern browsers */
circle {
  cx: 100px;
  cy: 100px;
  r: 50px;
}

rect {
  x: 10px;
  y: 20px;
  width: 200px;
  height: 100px;
  rx: 10px;
  ry: 10px;
}
```

---

## stroke-dasharray and stroke-dashoffset (Animation Essentials)

These two properties are critical for SVG animation, particularly the "line drawing" effect.

### Basic Dash Patterns

```xml
<!-- Even dashes: 10px dash, 10px gap -->
<line stroke-dasharray="10" .../>

<!-- Uneven: 20px dash, 5px gap -->
<line stroke-dasharray="20 5" .../>

<!-- Complex: 20px dash, 5px gap, 5px dash, 5px gap -->
<line stroke-dasharray="20 5 5 5" .../>

<!-- Dots (with round linecap) -->
<line stroke-dasharray="0.1 15" stroke-linecap="round" stroke-width="8" .../>
```

### Line Drawing Animation

The classic technique: set `dasharray` equal to the path length, then animate `dashoffset` from that length to 0.

```xml
<!-- Path total length ~314 (circumference of r=50 circle) -->
<circle cx="100" cy="100" r="50"
  fill="none" stroke="black" stroke-width="3"
  stroke-dasharray="314"
  stroke-dashoffset="314">
  <animate attributeName="stroke-dashoffset"
    from="314" to="0" dur="2s" fill="freeze"/>
</circle>
```

With JavaScript (get exact length):

```javascript
const path = document.querySelector('path');
const length = path.getTotalLength();
path.style.strokeDasharray = length;
path.style.strokeDashoffset = length;
// Animate to 0 to "draw" the path
```

With CSS:

```css
path {
  stroke-dasharray: 500;  /* >= total path length */
  stroke-dashoffset: 500;
  animation: draw 2s ease forwards;
}

@keyframes draw {
  to { stroke-dashoffset: 0; }
}
```

---

## fill-rule and clip-rule

### fill-rule

Determines which parts of a complex path are "inside" the shape.

```xml
<!-- nonzero (default): counts winding direction -->
<path d="M50,0 L100,100 L0,100Z M30,30 L70,30 L70,70 L30,70Z"
  fill-rule="nonzero" fill="blue"/>

<!-- evenodd: alternates inside/outside based on crossing count -->
<path d="M50,0 L100,100 L0,100Z M30,30 L70,30 L70,70 L30,70Z"
  fill-rule="evenodd" fill="blue"/>
```

Use `evenodd` for:
- Creating shapes with holes (donut, ring)
- Star shapes where the center should be hollow
- Any shape where overlapping sub-paths should create cutouts

### clip-rule

Same as `fill-rule` but applies within a `<clipPath>`:

```xml
<clipPath id="donutClip">
  <path d="M50,0 A50,50 0 1,1 50,100 A50,50 0 1,1 50,0
           M50,20 A30,30 0 1,0 50,80 A30,30 0 1,0 50,20"
    clip-rule="evenodd"/>
</clipPath>
```

---

## Presentation Attributes vs CSS Properties

Most presentation attributes can also be set via CSS, and CSS takes precedence.

### Precedence Order (lowest to highest)

1. User agent styles
2. Presentation attributes (XML attributes on the element)
3. External/document CSS
4. `style` attribute (inline CSS)
5. `!important` declarations

### Example

```xml
<!-- The CSS wins: circle will be red, not blue -->
<style>
  .my-circle { fill: red; }
</style>
<circle class="my-circle" fill="blue" cx="50" cy="50" r="40"/>
```

### Attributes That ARE CSS Properties

These can be set as either XML attributes or CSS properties:

```
fill, stroke, stroke-width, stroke-dasharray, stroke-dashoffset,
stroke-linecap, stroke-linejoin, stroke-miterlimit, stroke-opacity,
fill-opacity, fill-rule, clip-rule, opacity, visibility, display,
font-family, font-size, font-weight, font-style, text-anchor,
dominant-baseline, text-decoration, letter-spacing, word-spacing,
color, cursor, pointer-events, clip-path, mask, filter,
transform, transform-origin
```

### Attributes That Are NOT CSS Properties

These must be set as XML attributes only:

```
viewBox, preserveAspectRatio, xmlns,
x, y, width, height (CSS in SVG 2 only),
cx, cy, r, rx, ry (CSS in SVG 2 only),
x1, y1, x2, y2,
d (CSS in SVG 2 only),
points, pathLength,
href, id, class
```

### Best Practice

```xml
<!-- Use attributes for geometry, CSS for styling -->
<style>
  .button-bg {
    fill: #4A90D9;
    stroke: #2C5F8A;
    stroke-width: 2;
    transition: fill 0.2s;
  }
  .button-bg:hover {
    fill: #5BA0E9;
  }
</style>

<rect class="button-bg" x="10" y="10" width="120" height="40" rx="8"/>
```

This approach keeps geometry in the markup and visual styling in CSS, allowing hover effects, transitions, media queries, and other CSS features.
