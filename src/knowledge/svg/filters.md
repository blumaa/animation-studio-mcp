---
lastUpdated: 2026-03-22
category: svg
---

# SVG Filters Reference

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

## Filter Primitives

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

### feColorMatrix

Transforms colors using a matrix or predefined operations.

```xml
<!-- Full 5x4 matrix (20 values) -->
<feColorMatrix type="matrix" values="
  1 0 0 0 0
  0 1 0 0 0
  0 0 1 0 0
  0 0 0 1 0"/>
<!--
  Each row: R_in G_in B_in A_in Offset
  Row 1 = new Red, Row 2 = new Green, Row 3 = new Blue, Row 4 = new Alpha
-->

<!-- Saturate: 0 = grayscale, 1 = normal, >1 = oversaturated -->
<feColorMatrix type="saturate" values="0"/>

<!-- Hue rotation -->
<feColorMatrix type="hueRotate" values="180"/>

<!-- Luminance to alpha -->
<feColorMatrix type="luminanceToAlpha"/>
```

#### Useful Matrix Recipes

```xml
<!-- Grayscale -->
<feColorMatrix type="saturate" values="0"/>

<!-- Sepia tone -->
<feColorMatrix type="matrix" values="
  0.393 0.769 0.189 0 0
  0.349 0.686 0.168 0 0
  0.272 0.534 0.131 0 0
  0     0     0     1 0"/>

<!-- Invert colors -->
<feColorMatrix type="matrix" values="
  -1 0 0 0 1
  0 -1 0 0 1
  0 0 -1 0 1
  0 0  0 1 0"/>

<!-- Increase brightness (add 0.2 to each channel) -->
<feColorMatrix type="matrix" values="
  1 0 0 0 0.2
  0 1 0 0 0.2
  0 0 1 0 0.2
  0 0 0 1 0"/>

<!-- Tint to a single color (e.g., blue tint) -->
<feColorMatrix type="matrix" values="
  0 0 0 0 0.2
  0 0 0 0 0.4
  0 0 0 0 0.8
  0 0 0 1 0"/>
```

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

### feTurbulence

Generates Perlin noise or turbulence patterns. Does not use any input — it generates its own output.

```xml
<!-- Smooth noise -->
<feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3"
  seed="42" result="noise"/>

<!-- Turbulent pattern -->
<feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="5"
  result="turbulence"/>
```

**Key attributes:**
- `type`: `fractalNoise` (smooth) or `turbulence` (sharp)
- `baseFrequency`: Controls scale (higher = finer detail). Can be two values (x, y).
- `numOctaves`: Layers of detail (more = more complex, slower)
- `seed`: Random seed for reproducibility
- `stitchTiles`: `stitch` or `noStitch` (for seamless tiling)

### feDisplacementMap

Distorts an image using another image as a displacement map.

```xml
<feTurbulence baseFrequency="0.03" numOctaves="3" result="noise"/>
<feDisplacementMap in="SourceGraphic" in2="noise"
  scale="20" xChannelSelector="R" yChannelSelector="G"/>
```

**Key attributes:**
- `scale`: Amount of displacement in user units
- `xChannelSelector`, `yChannelSelector`: Which channel (`R`, `G`, `B`, `A`) of `in2` controls x/y displacement

### feMorphology

Erodes (shrinks) or dilates (expands) shapes.

```xml
<!-- Thicken strokes and text -->
<feMorphology operator="dilate" radius="2" in="SourceGraphic"/>

<!-- Thin strokes and text -->
<feMorphology operator="erode" radius="1" in="SourceGraphic"/>
```

**Key attributes:** `operator` (`erode`|`dilate`), `radius` (one or two values for x/y)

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

### feComponentTransfer

Per-channel transfer functions for fine-grained color control.

```xml
<!-- Posterize effect -->
<feComponentTransfer>
  <feFuncR type="discrete" tableValues="0 0.25 0.5 0.75 1"/>
  <feFuncG type="discrete" tableValues="0 0.25 0.5 0.75 1"/>
  <feFuncB type="discrete" tableValues="0 0.25 0.5 0.75 1"/>
</feComponentTransfer>

<!-- Increase contrast (gamma) -->
<feComponentTransfer>
  <feFuncR type="gamma" amplitude="1" exponent="0.5" offset="0"/>
  <feFuncG type="gamma" amplitude="1" exponent="0.5" offset="0"/>
  <feFuncB type="gamma" amplitude="1" exponent="0.5" offset="0"/>
</feComponentTransfer>
```

**Transfer function types:** `identity`, `table`, `discrete`, `linear`, `gamma`

### feConvolveMatrix

Applies a convolution kernel for effects like sharpening, edge detection, and embossing.

```xml
<!-- Sharpen -->
<feConvolveMatrix order="3" kernelMatrix="0 -1 0  -1 5 -1  0 -1 0"/>

<!-- Edge detection -->
<feConvolveMatrix order="3" kernelMatrix="-1 -1 -1  -1 8 -1  -1 -1 -1"/>
```

### feDiffuseLighting / feSpecularLighting

3D lighting effects using a height map (typically from `feTurbulence`).

```xml
<feTurbulence baseFrequency="0.05" numOctaves="3" result="heightMap"/>
<feDiffuseLighting in="heightMap" surfaceScale="5" diffuseConstant="1"
  lighting-color="white" result="light">
  <fePointLight x="100" y="100" z="200"/>
</feDiffuseLighting>
```

**Light sources:** `<fePointLight>`, `<feDistantLight>`, `<feSpotLight>`

---

## Common Filter Recipes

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

### Emboss / Bevel

```xml
<filter id="emboss">
  <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur"/>
  <feSpecularLighting in="blur" surfaceScale="5" specularConstant="0.8"
    specularExponent="20" lighting-color="white" result="highlight">
    <feDistantLight azimuth="225" elevation="45"/>
  </feSpecularLighting>
  <feComposite in="highlight" in2="SourceAlpha" operator="in" result="clippedHighlight"/>
  <feComposite in="SourceGraphic" in2="clippedHighlight" operator="arithmetic"
    k1="0" k2="1" k3="1" k4="0"/>
</filter>
```

### Noise Texture

```xml
<filter id="noiseTexture">
  <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3"
    stitchTiles="stitch" result="noise"/>
  <feColorMatrix in="noise" type="saturate" values="0" result="grayNoise"/>
  <feBlend in="SourceGraphic" in2="grayNoise" mode="multiply"/>
</filter>
```

### Paper / Rough Texture

```xml
<filter id="paper">
  <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="5" result="noise"/>
  <feDiffuseLighting in="noise" surfaceScale="2" diffuseConstant="1"
    lighting-color="#f5f0e8" result="texture">
    <feDistantLight azimuth="45" elevation="60"/>
  </feDiffuseLighting>
  <feComposite in="texture" in2="SourceGraphic" operator="in"/>
</filter>
```

### Water / Ripple Distortion

```xml
<filter id="ripple">
  <feTurbulence type="turbulence" baseFrequency="0.015 0.03"
    numOctaves="2" seed="5" result="waves"/>
  <feDisplacementMap in="SourceGraphic" in2="waves"
    scale="15" xChannelSelector="R" yChannelSelector="G"/>
</filter>
```

### Frosted Glass

```xml
<filter id="frosted" x="-5%" y="-5%" width="110%" height="110%">
  <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="4" result="noise"/>
  <feDisplacementMap in="blur" in2="noise" scale="4"
    xChannelSelector="R" yChannelSelector="G"/>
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
- **Limit feTurbulence.** Lower `numOctaves` (2-3 is usually sufficient). Higher `baseFrequency` computes faster than lower.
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

---

## Combining Filters for Artistic Effects

### Neon Sign

```xml
<filter id="neon" x="-30%" y="-30%" width="160%" height="160%">
  <!-- Inner glow -->
  <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="innerGlow"/>
  <!-- Outer glow -->
  <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="outerGlow"/>
  <!-- Wider glow for ambient -->
  <feGaussianBlur in="SourceGraphic" stdDeviation="20" result="ambientGlow"/>
  <feMerge>
    <feMergeNode in="ambientGlow"/>
    <feMergeNode in="outerGlow"/>
    <feMergeNode in="innerGlow"/>
    <feMergeNode in="SourceGraphic"/>
  </feMerge>
</filter>

<!-- Usage -->
<text filter="url(#neon)" fill="#0FF" font-size="48" font-weight="bold"
  x="50" y="100">NEON</text>
```

### Aged / Vintage Photo

```xml
<filter id="vintage">
  <!-- Desaturate partially -->
  <feColorMatrix type="saturate" values="0.4" result="desat"/>
  <!-- Sepia tint -->
  <feColorMatrix in="desat" type="matrix" result="sepia" values="
    0.393 0.769 0.189 0 0.05
    0.349 0.686 0.168 0 0.02
    0.272 0.534 0.131 0 0
    0     0     0     1 0"/>
  <!-- Add noise grain -->
  <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="3" result="grain"/>
  <feColorMatrix in="grain" type="saturate" values="0" result="grayGrain"/>
  <feBlend in="sepia" in2="grayGrain" mode="multiply" result="grained"/>
  <!-- Vignette: dark edges -->
  <feGaussianBlur in="SourceAlpha" stdDeviation="40" result="vignette"/>
  <feColorMatrix in="vignette" type="matrix" result="darkVignette" values="
    0 0 0 0 0
    0 0 0 0 0
    0 0 0 0 0
    0 0 0 0.6 0"/>
  <feComposite in="grained" in2="darkVignette" operator="arithmetic"
    k1="0" k2="1" k3="-0.5" k4="0.3"/>
</filter>
```

### Sketch / Pencil Drawing

```xml
<filter id="sketch">
  <feGaussianBlur in="SourceGraphic" stdDeviation="0.5" result="smooth"/>
  <feColorMatrix in="smooth" type="saturate" values="0" result="gray"/>
  <feConvolveMatrix in="gray" order="3"
    kernelMatrix="-1 -1 -1  -1 8 -1  -1 -1 -1" result="edges"/>
  <feColorMatrix in="edges" type="matrix" values="
    -1 0 0 0 1
    0 -1 0 0 1
    0 0 -1 0 1
    0  0  0 1 0"/>
</filter>
```
