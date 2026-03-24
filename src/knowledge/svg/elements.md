---
lastUpdated: 2026-03-22
category: svg
---

# SVG Elements Reference

## Container Elements

### `<svg>` — Root Container

The top-level element or an inline nested viewport.

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
  <!-- content -->
</svg>
```

**Key attributes:** `viewBox`, `width`, `height`, `xmlns`, `preserveAspectRatio`

Nested `<svg>` creates a new viewport with its own coordinate system:

```xml
<svg viewBox="0 0 800 600">
  <svg x="100" y="50" width="200" height="200" viewBox="0 0 100 100">
    <!-- this content lives in a 100x100 coordinate system -->
    <circle cx="50" cy="50" r="40" fill="red"/>
  </svg>
</svg>
```

### `<g>` — Group

Groups child elements. Applies shared attributes and transforms.

```xml
<g fill="navy" stroke="gold" stroke-width="2" transform="translate(100, 50)">
  <rect x="0" y="0" width="80" height="40"/>
  <circle cx="40" cy="60" r="15"/>
</g>
```

**Key attributes:** `transform`, `opacity`, `id`, `class`, plus any presentation attribute (inherited by children)

### `<defs>` — Definitions

Container for reusable elements that are not rendered directly.

```xml
<defs>
  <linearGradient id="sky">
    <stop offset="0%" stop-color="#87CEEB"/>
    <stop offset="100%" stop-color="#1E90FF"/>
  </linearGradient>
  <clipPath id="circleClip">
    <circle cx="50" cy="50" r="40"/>
  </clipPath>
</defs>
```

### `<symbol>` — Reusable Template

Like `<g>` but not rendered until referenced with `<use>`. Has its own `viewBox`.

```xml
<defs>
  <symbol id="icon-star" viewBox="0 0 24 24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
  </symbol>
</defs>

<use href="#icon-star" x="10" y="10" width="48" height="48" fill="gold"/>
<use href="#icon-star" x="70" y="10" width="24" height="24" fill="silver"/>
```

**Key attributes:** `id`, `viewBox`, `preserveAspectRatio`

### `<use>` — Reference Instance

Clones a previously defined element.

```xml
<use href="#icon-star" x="200" y="100" width="50" height="50"/>
```

**Key attributes:** `href` (or `xlink:href` for legacy), `x`, `y`, `width`, `height`

Note: You cannot directly style the internals of a `<use>` instance. Use CSS custom properties (`fill: var(--icon-color)`) as a workaround.

---

## Shape Elements

### `<rect>` — Rectangle

```xml
<rect x="10" y="10" width="200" height="100" rx="15" ry="15" fill="#4A90D9"/>
```

**Key attributes:** `x`, `y`, `width`, `height`, `rx`, `ry` (corner radius)

- `rx` and `ry` create rounded corners
- If only `rx` is set, `ry` defaults to the same value

### `<circle>` — Circle

```xml
<circle cx="150" cy="100" r="80" fill="tomato" stroke="darkred" stroke-width="3"/>
```

**Key attributes:** `cx`, `cy`, `r`

### `<ellipse>` — Ellipse

```xml
<ellipse cx="200" cy="100" rx="150" ry="80" fill="lightyellow" stroke="orange"/>
```

**Key attributes:** `cx`, `cy`, `rx`, `ry`

### `<line>` — Line

```xml
<line x1="10" y1="10" x2="200" y2="150" stroke="black" stroke-width="2"/>
```

**Key attributes:** `x1`, `y1`, `x2`, `y2`

Note: Lines have no fill. Use `stroke-linecap` (`butt`, `round`, `square`) to control endpoints.

### `<polyline>` — Connected Line Segments (Open)

```xml
<polyline points="10,80 50,10 90,80 130,10 170,80"
  fill="none" stroke="blue" stroke-width="3" stroke-linejoin="round"/>
```

**Key attributes:** `points` (space or comma-separated x,y pairs)

### `<polygon>` — Closed Shape

```xml
<!-- Triangle -->
<polygon points="100,10 40,198 190,78 10,78 160,198"
  fill="gold" stroke="darkorange" stroke-width="2"/>
```

**Key attributes:** `points` — automatically closes the path (connects last point to first)

### `<path>` — Arbitrary Shape

The most powerful shape element. See `paths.md` for full command reference.

```xml
<!-- Heart shape -->
<path d="M100,180 C60,120 0,100 0,60 C0,20 40,0 70,20 C85,30 95,45 100,60
  C105,45 115,30 130,20 C160,0 200,20 200,60 C200,100 140,120 100,180Z"
  fill="crimson"/>
```

**Key attributes:** `d` (path data), `pathLength`

---

## Text Elements

### `<text>` — Text Container

```xml
<text x="100" y="50" font-family="Arial" font-size="24" fill="navy"
  text-anchor="middle" dominant-baseline="central">
  Hello SVG
</text>
```

**Key attributes:** `x`, `y`, `dx`, `dy`, `text-anchor` (`start`|`middle`|`end`), `dominant-baseline`, `font-family`, `font-size`, `font-weight`, `letter-spacing`

### `<tspan>` — Inline Text Span

Styles or positions a portion of text within `<text>`.

```xml
<text x="10" y="40" font-size="18">
  This is <tspan fill="red" font-weight="bold">important</tspan> text with
  <tspan dy="20" x="10">a new line</tspan>
</text>
```

**Key attributes:** `x`, `y`, `dx`, `dy` (offset from current position), plus all text styling attributes

### `<textPath>` — Text Along a Path

```xml
<defs>
  <path id="curve" d="M10,80 C40,10 65,10 95,80 S150,150 180,80"/>
</defs>
<text font-size="14">
  <textPath href="#curve" startOffset="0%">
    Text flowing along a curved path
  </textPath>
</text>
```

**Key attributes:** `href`, `startOffset`, `method` (`align`|`stretch`), `spacing` (`auto`|`exact`)

---

## Gradient Elements

### `<linearGradient>` — Linear Gradient

```xml
<defs>
  <linearGradient id="sunset" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#FF6B35"/>
    <stop offset="50%" stop-color="#F7C59F"/>
    <stop offset="100%" stop-color="#1A535C"/>
  </linearGradient>
</defs>
<rect width="300" height="200" fill="url(#sunset)"/>
```

**Key attributes:** `id`, `x1`, `y1`, `x2`, `y2`, `gradientUnits` (`userSpaceOnUse`|`objectBoundingBox`), `gradientTransform`, `spreadMethod` (`pad`|`reflect`|`repeat`)

Direction shortcuts:
- Left to right: `x1="0%" y1="0%" x2="100%" y2="0%"` (default)
- Top to bottom: `x1="0%" y1="0%" x2="0%" y2="100%"`
- Diagonal: `x1="0%" y1="0%" x2="100%" y2="100%"`

### `<radialGradient>` — Radial Gradient

```xml
<defs>
  <radialGradient id="sphere" cx="40%" cy="35%" r="50%" fx="30%" fy="25%">
    <stop offset="0%" stop-color="white"/>
    <stop offset="50%" stop-color="#4A90D9"/>
    <stop offset="100%" stop-color="#1a3a5c"/>
  </radialGradient>
</defs>
<circle cx="100" cy="100" r="80" fill="url(#sphere)"/>
```

**Key attributes:** `cx`, `cy`, `r`, `fx`, `fy` (focal point), `gradientUnits`, `gradientTransform`, `spreadMethod`

Tip: Offset `fx`/`fy` from `cx`/`cy` to create a 3D sphere highlight effect.

### `<stop>` — Gradient Color Stop

```xml
<stop offset="25%" stop-color="#FF0000" stop-opacity="0.8"/>
```

**Key attributes:** `offset` (0-100% or 0-1), `stop-color`, `stop-opacity`

---

## Filter Elements

See `filters.md` for detailed filter recipes.

### `<filter>` — Filter Container

```xml
<defs>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="blur"/>
    <feOffset in="blur" dx="3" dy="3" result="offsetBlur"/>
    <feMerge>
      <feMergeNode in="offsetBlur"/>
      <feMergeNode in="SourceGraphic"/>
    </feMerge>
  </filter>
</defs>
<rect width="100" height="60" fill="steelblue" filter="url(#shadow)"/>
```

**Key attributes:** `id`, `x`, `y`, `width`, `height`, `filterUnits`, `primitiveUnits`

### Common Filter Primitives

| Primitive | Purpose |
|---|---|
| `feGaussianBlur` | Blur effect |
| `feOffset` | Move input image |
| `feColorMatrix` | Color transformations |
| `feComposite` | Combine two images (in, out, atop, xor, arithmetic) |
| `feMerge` | Layer multiple inputs |
| `feMorphology` | Erode or dilate |
| `feTurbulence` | Generate noise/turbulence |
| `feDisplacementMap` | Distort using another image |
| `feFlood` | Fill with a solid color |
| `feBlend` | Blend two inputs |
| `feConvolveMatrix` | Custom convolution kernel |
| `feDiffuseLighting` | Diffuse light effect |
| `feSpecularLighting` | Specular light effect |
| `feImage` | Reference external image |
| `feTile` | Tile input to fill filter region |
| `feComponentTransfer` | Per-channel transfer functions |

---

## Clipping & Masking

### `<clipPath>` — Hard Clip

Clips content to a shape boundary. Pixels are either fully visible or fully hidden.

```xml
<defs>
  <clipPath id="circleClip">
    <circle cx="100" cy="100" r="80"/>
  </clipPath>
</defs>
<image href="photo.jpg" width="200" height="200" clip-path="url(#circleClip)"/>
```

**Key attributes:** `id`, `clipPathUnits` (`userSpaceOnUse`|`objectBoundingBox`)

**Animation:** Animate the clip shape's attributes with GSAP `attr: {}` for reveal effects. Start with `height: 0` to hide, animate to full height to reveal. See `gsap_reference` → "Clip-Path & Mask Animation" for patterns and code examples.

### `<mask>` — Soft Mask

Uses luminance (white = visible, black = hidden, gray = semi-transparent) for soft-edged masking.

```xml
<defs>
  <mask id="fadeMask">
    <linearGradient id="fadeGrad" x1="0" x2="1">
      <stop offset="0%" stop-color="white"/>
      <stop offset="100%" stop-color="black"/>
    </linearGradient>
    <rect width="300" height="200" fill="url(#fadeGrad)"/>
  </mask>
</defs>
<image href="photo.jpg" width="300" height="200" mask="url(#fadeMask)"/>
```

**Key attributes:** `id`, `maskUnits`, `maskContentUnits`, `x`, `y`, `width`, `height`

**Animation:** Animate mask shapes for soft-edge wipes and fades. White areas = visible, black = hidden, gray = semi-transparent. See `gsap_reference` → "Clip-Path & Mask Animation" for patterns.

---

## Markers

### `<marker>` — Path Endpoint/Midpoint Decoration

```xml
<defs>
  <marker id="arrowhead" markerWidth="10" markerHeight="7"
    refX="10" refY="3.5" orient="auto-start-reverse">
    <polygon points="0,0 10,3.5 0,7" fill="black"/>
  </marker>
</defs>
<line x1="50" y1="100" x2="250" y2="100"
  stroke="black" stroke-width="2"
  marker-end="url(#arrowhead)"/>

<!-- Bidirectional arrow -->
<line x1="50" y1="150" x2="250" y2="150"
  stroke="black" stroke-width="2"
  marker-start="url(#arrowhead)" marker-end="url(#arrowhead)"/>
```

**Key attributes:** `id`, `markerWidth`, `markerHeight`, `refX`, `refY`, `orient` (`auto`|`auto-start-reverse`|angle), `markerUnits` (`strokeWidth`|`userSpaceOnUse`), `viewBox`

Applied via: `marker-start`, `marker-mid`, `marker-end` on the target element.

---

## Patterns

### `<pattern>` — Tiling Pattern

```xml
<defs>
  <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
    <circle cx="10" cy="10" r="3" fill="#999"/>
  </pattern>

  <pattern id="checkerboard" width="40" height="40" patternUnits="userSpaceOnUse">
    <rect width="20" height="20" fill="#ccc"/>
    <rect x="20" y="20" width="20" height="20" fill="#ccc"/>
  </pattern>
</defs>
<rect width="400" height="300" fill="url(#dots)"/>
```

**Key attributes:** `id`, `width`, `height`, `x`, `y`, `patternUnits` (`userSpaceOnUse`|`objectBoundingBox`), `patternContentUnits`, `patternTransform`, `viewBox`

Tip: Use `patternTransform="rotate(45)"` to create diagonal patterns.

---

## foreignObject

### `<foreignObject>` — Embed HTML Inside SVG

```xml
<foreignObject x="50" y="50" width="200" height="150">
  <div xmlns="http://www.w3.org/1999/xhtml" style="font-size:14px; color:#333;">
    <p>This is <strong>HTML</strong> inside SVG.</p>
    <button>Click me</button>
  </div>
</foreignObject>
```

**Key attributes:** `x`, `y`, `width`, `height`

Notes:
- Requires the XHTML namespace on child elements
- Useful for multi-line text with wrapping (SVG text does not auto-wrap)
- Not supported in all SVG renderers (works in browsers, not in many image editors)
- Content participates in SVG transformations
