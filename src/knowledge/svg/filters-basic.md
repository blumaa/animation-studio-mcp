---
lastUpdated: 2026-03-22
category: svg
---

# SVG Filters Reference — Basic

## How SVG Filters Work

Filters apply pixel-level image effects to SVG elements. A `<filter>` element in `<defs>` contains one or more filter primitives that form a processing pipeline.

```xml
<defs>
  <filter id="myFilter">
    <fePrimitive1 in="SourceGraphic" result="step1"/>
    <fePrimitive2 in="step1" result="step2"/>
    <fePrimitive3 in="step2"/>
  </filter>
</defs>
<rect filter="url(#myFilter)" .../>
```

### Built-in Input Keywords

| Keyword | Description |
|---|---|
| `SourceGraphic` | The original element with color |
| `SourceAlpha` | Just the alpha channel (silhouette) of the element |
| `BackgroundImage` | Pixels behind the element (rarely used, needs `enable-background`) |
| `FillPaint` | The element's fill paint |
| `StrokePaint` | The element's stroke paint |

### The `in`, `in2`, and `result` Attributes

- `in` — input to this primitive (a keyword or a `result` name from a previous step)
- `in2` — second input (for compositing primitives like `feComposite`, `feBlend`)
- `result` — a name for this primitive's output so later primitives can reference it

If `in` is omitted, it defaults to the output of the previous primitive (or `SourceGraphic` if it is the first primitive).

---

## Filter Region and Units

### Filter Region

The filter region defines the area where the filter effect is computed. Defaults to `x="-10%" y="-10%" width="120%" height="120%"`.

If your effect is clipped (shadow cut off, blur trimmed), expand the region:

```xml
<filter id="bigShadow" x="-50%" y="-50%" width="200%" height="200%">
  <feGaussianBlur stdDeviation="20"/>
</filter>
```

### filterUnits

- `objectBoundingBox` (default) — `x`, `y`, `width`, `height` are fractions/percentages of the element's bounding box
- `userSpaceOnUse` — values are in SVG user coordinates

### primitiveUnits

- `userSpaceOnUse` (default) — primitive attributes (like `stdDeviation`) use SVG user units
- `objectBoundingBox` — primitive values are fractions of the bounding box

---

## Basic Filter Primitives

### feGaussianBlur

Applies a Gaussian blur.

```xml
<feGaussianBlur in="SourceGraphic" stdDeviation="5"/>

<!-- Separate X and Y blur -->
<feGaussianBlur stdDeviation="10 2"/>  <!-- horizontal=10, vertical=2 -->
```

**Key attributes:** `stdDeviation` (one value for uniform, two for x/y), `in`

### feOffset

Moves the input image.

```xml
<feOffset in="SourceGraphic" dx="5" dy="5" result="shifted"/>
```

**Key attributes:** `dx`, `dy`, `in`

### feFlood

Fills the filter region with a solid color. Typically combined with `feComposite` to clip to a shape.

```xml
<feFlood flood-color="red" flood-opacity="0.5" result="red"/>
<feComposite in="red" in2="SourceAlpha" operator="in"/>
<!-- Result: the element's shape filled with semi-transparent red -->
```

### feBlend

Blends two inputs like CSS blend modes.

```xml
<feBlend in="SourceGraphic" in2="texture" mode="multiply"/>
```

**Modes:** `normal`, `multiply`, `screen`, `darken`, `lighten`, `overlay`, `color-dodge`, `color-burn`, `hard-light`, `soft-light`, `difference`, `exclusion`, `hue`, `saturation`, `color`, `luminosity`

### feComposite

Combines two images using Porter-Duff compositing operations.

```xml
<feComposite in="A" in2="B" operator="over"/>
```

| Operator | Description |
|---|---|
| `over` | A on top of B (normal layering) |
| `in` | Only parts of A that overlap B |
| `out` | Only parts of A that do not overlap B |
| `atop` | A on top of B, but only where B exists |
| `xor` | Non-overlapping parts of both |
| `arithmetic` | `k1*A*B + k2*A + k3*B + k4` (use `k1`, `k2`, `k3`, `k4` attributes) |

```xml
<!-- Arithmetic blend: useful for precise mixing -->
<feComposite operator="arithmetic" k1="0" k2="0.5" k3="0.5" k4="0"
  in="imageA" in2="imageB"/>
<!-- Result = 0.5*A + 0.5*B (50/50 mix) -->
```

### feMerge

Layers multiple inputs on top of each other, in order (first node is on the bottom).

```xml
<feMerge>
  <feMergeNode in="shadow"/>        <!-- bottom layer -->
  <feMergeNode in="SourceGraphic"/> <!-- top layer -->
</feMerge>
```

---

## Common Basic Filter Recipes

### Drop Shadow

```xml
<filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
  <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="blur"/>
  <feOffset in="blur" dx="4" dy="4" result="shadow"/>
  <feFlood flood-color="rgba(0,0,0,0.4)" result="color"/>
  <feComposite in="color" in2="shadow" operator="in" result="coloredShadow"/>
  <feMerge>
    <feMergeNode in="coloredShadow"/>
    <feMergeNode in="SourceGraphic"/>
  </feMerge>
</filter>
```

### Colored Drop Shadow (Simpler)

```xml
<filter id="colorShadow">
  <feDropShadow dx="4" dy="4" stdDeviation="3" flood-color="#333" flood-opacity="0.5"/>
</filter>
```

Note: `feDropShadow` is a shorthand supported in modern browsers.

### Glow Effect

```xml
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
  <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur"/>
  <feMerge>
    <feMergeNode in="blur"/>
    <feMergeNode in="blur"/>
    <feMergeNode in="SourceGraphic"/>
  </feMerge>
</filter>
```

Stacking multiple blur layers intensifies the glow. For a colored glow:

```xml
<filter id="coloredGlow" x="-50%" y="-50%" width="200%" height="200%">
  <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="blur"/>
  <feFlood flood-color="#00FFFF" result="color"/>
  <feComposite in="color" in2="blur" operator="in" result="coloredBlur"/>
  <feMerge>
    <feMergeNode in="coloredBlur"/>
    <feMergeNode in="coloredBlur"/>
    <feMergeNode in="SourceGraphic"/>
  </feMerge>
</filter>
```

### Inner Shadow

```xml
<filter id="innerShadow">
  <!-- Get the inverse alpha (the "outside") -->
  <feComponentTransfer in="SourceAlpha" result="invertedAlpha">
    <feFuncA type="table" tableValues="1 0"/>
  </feComponentTransfer>
  <!-- Blur and offset the inverted alpha -->
  <feGaussianBlur in="invertedAlpha" stdDeviation="3" result="blur"/>
  <feOffset in="blur" dx="3" dy="3" result="offsetBlur"/>
  <!-- Clip to original shape -->
  <feComposite in="offsetBlur" in2="SourceAlpha" operator="in" result="innerShadow"/>
  <!-- Darken the shadow -->
  <feFlood flood-color="rgba(0,0,0,0.6)" result="shadowColor"/>
  <feComposite in="shadowColor" in2="innerShadow" operator="in" result="coloredShadow"/>
  <!-- Layer on top of original -->
  <feMerge>
    <feMergeNode in="SourceGraphic"/>
    <feMergeNode in="coloredShadow"/>
  </feMerge>
</filter>
```

### Outline / Stroke Effect (for text or complex shapes)

```xml
<filter id="outline">
  <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="expanded"/>
  <feFlood flood-color="black" result="outlineColor"/>
  <feComposite in="outlineColor" in2="expanded" operator="in" result="outline"/>
  <feMerge>
    <feMergeNode in="outline"/>
    <feMergeNode in="SourceGraphic"/>
  </feMerge>
</filter>
```

---

## Performance Considerations

### Cost Hierarchy (cheapest to most expensive)

1. `feOffset`, `feFlood`, `feMerge` — near zero cost
2. `feComposite`, `feBlend`, `feColorMatrix` — per-pixel math, fast
3. `feGaussianBlur` — moderate (cost scales with `stdDeviation`)
4. `feMorphology` — moderate (cost scales with `radius`)
5. `feTurbulence` — expensive (generates noise per-pixel)
6. `feConvolveMatrix` — expensive (cost scales with kernel size)
7. `feDisplacementMap` — expensive (two texture lookups per pixel)
8. `feDiffuseLighting`, `feSpecularLighting` — expensive

### Tips

- **Minimize filter region size.** Keep `x`, `y`, `width`, `height` as tight as possible. Do not use `x="-100%" width="300%"` unless truly needed.
- **Reduce blur radius.** Large `stdDeviation` values in `feGaussianBlur` are expensive. Consider blurring a smaller version and scaling up.
- **Avoid filters on animated elements** when possible. Re-computing filter effects every frame is costly. Prefer animating the element's position/transform and applying filters to static decorations.
- **Use CSS `filter` for simple effects** like `blur()`, `drop-shadow()`, `brightness()`, `contrast()` — these are GPU-accelerated in browsers and faster than equivalent SVG filters.
- **Cache with `<use>`.** If the same filtered element appears multiple times, filter it once and clone with `<use>`.
- **Test on target devices.** Mobile GPUs struggle with complex filter chains. Profile before shipping.

### CSS filter vs SVG filter

For simple effects, CSS filters are faster and simpler:

```css
.element {
  filter: blur(5px) drop-shadow(3px 3px 5px rgba(0,0,0,0.4));
}
```

Use SVG filters when you need:
- `feTurbulence`, `feDisplacementMap`, or other primitives not available in CSS
- Complex multi-step pipelines
- Precise control over compositing operations
- Artistic effects (emboss, paper texture, custom lighting)
