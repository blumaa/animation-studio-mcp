---
lastUpdated: 2026-03-22
category: svg
---

# SVG Filters Reference — Advanced

## Advanced Filter Primitives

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

### feConvolveMatrix

Applies a convolution kernel for effects like sharpening, edge detection, and embossing.

```xml
<!-- Sharpen -->
<feConvolveMatrix order="3" kernelMatrix="0 -1 0  -1 5 -1  0 -1 0"/>

<!-- Edge detection -->
<feConvolveMatrix order="3" kernelMatrix="-1 -1 -1  -1 8 -1  -1 -1 -1"/>
```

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

## Complex Filter Recipes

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
