---
lastUpdated: 2026-03-22
category: styles
---

# Art Styles for SVG Animation

Each art style has a visual language that can be translated into SVG primitives, color palettes, and animation approaches. This reference covers how to construct recognizable art styles using web-native SVG elements.

---

## Picasso / Cubism

**Visual Characteristics:**
- Geometric fragmentation of forms
- Multiple viewpoints shown simultaneously (front and side of a face at once)
- Bold black outlines
- Flat planes of color (no gradients)
- Distorted but recognizable features
- Angular, intersecting shapes

**SVG Techniques:**
- Use `<polygon>` and `<path>` with straight-line segments
- Heavy `stroke` on all shapes (3-6px, black)
- `fill` with solid, muted colors
- Overlap shapes to suggest multiple perspectives
- Asymmetric facial features (one eye front-facing circle, one eye profile triangle)

```svg
<!-- Cubist face fragment -->
<g id="cubist-face">
  <!-- Face plane 1: front view -->
  <polygon points="80,40 120,30 130,90 90,100 70,80"
           fill="#D4A574" stroke="#1a1a1a" stroke-width="3" />
  <!-- Face plane 2: side view -->
  <polygon points="120,30 155,45 145,95 130,90"
           fill="#C49464" stroke="#1a1a1a" stroke-width="3" />
  <!-- Eye: front-facing -->
  <ellipse cx="95" cy="60" rx="10" ry="7"
           fill="white" stroke="#1a1a1a" stroke-width="2" />
  <circle cx="95" cy="60" r="4" fill="#1a1a1a" />
  <!-- Eye: profile, geometric -->
  <polygon points="130,55 145,52 140,62"
           fill="white" stroke="#1a1a1a" stroke-width="2" />
  <!-- Nose: angular, displaced -->
  <polygon points="105,58 115,75 98,78"
           fill="#BF8A54" stroke="#1a1a1a" stroke-width="2" />
</g>
```

**Color Palette:**
`#D4A574` (warm skin) `#5B7C99` (blue-grey) `#8B4513` (brown) `#C7A94E` (ochre) `#2C3E50` (dark blue) `#1a1a1a` (outline black) `#E8D5B7` (cream)

**Animation Approach:** Geometric transformations -- rotate individual planes, shift perspectives, recolor sections. Animations should feel angular and deliberate, not smooth.

---

## UPA (United Productions of America)

**Visual Characteristics:**
- Radically simplified forms
- Flat color fields, no shading
- Asymmetric, stylized layouts
- Background elements reduced to minimal shapes or single color fields
- Characters built from simple geometric shapes
- Limited animation: held poses with selective movement
- Influenced by modern art and graphic design (1950s)

**SVG Techniques:**
- Minimal SVG elements per character (5-15 shapes)
- No gradients or shadows
- Thin, inconsistent line weights (hand-drawn feel via `stroke-dasharray` or varied `stroke-width`)
- Background as a single `<rect>` with minimal decorative elements
- Use negative space generously

```svg
<!-- UPA-style character: minimal shapes -->
<g id="upa-character">
  <ellipse cx="100" cy="70" rx="22" ry="28" fill="#F4E4C1" /> <!-- head -->
  <circle cx="92" cy="64" r="3" fill="#2D2D2D" />  <!-- eye left -->
  <circle cx="108" cy="62" r="4" fill="#2D2D2D" /> <!-- eye right (asymmetric!) -->
  <path d="M 93 80 Q 100 87 107 79" stroke="#C0392B" stroke-width="2" fill="none" />
  <rect x="85" y="98" width="30" height="50" rx="3" fill="#2980B9" /> <!-- torso -->
  <line x1="85" y1="108" x2="60" y2="130" stroke="#2D2D2D" stroke-width="3" />
  <line x1="115" y1="108" x2="140" y2="125" stroke="#2D2D2D" stroke-width="3" />
  <line x1="92" y1="148" x2="88" y2="190" stroke="#2D2D2D" stroke-width="3" />
  <line x1="108" y1="148" x2="112" y2="190" stroke="#2D2D2D" stroke-width="3" />
</g>
```

**Color Palette:**
`#F4E4C1` (warm cream) `#2980B9` (flat blue) `#C0392B` (muted red) `#2D2D2D` (near-black) `#F5E6CA` (background cream) `#E67E22` (accent orange) `#27AE60` (muted green)

**Animation Approach:** Limited animation -- most of the body stays still while one element moves (just the mouth talking, just an arm gesturing). Hold poses for longer. Use snap cuts between poses rather than smooth transitions. `ease: "steps(3)"` can mimic the limited-frame feel.

---

## Bauhaus

**Visual Characteristics:**
- Pure geometric forms: circles, squares, triangles
- Primary colors (red, blue, yellow) plus black and white
- Clean, precise lines
- Grid-based composition
- No ornamentation -- every element is functional
- Strong sense of balance and proportion
- Typography as visual element

**SVG Techniques:**
- Exclusively use `<circle>`, `<rect>`, `<polygon>` (triangles), and `<line>`
- No curves except perfect circles
- Strict color limitation: `#D32F2F`, `#1565C0`, `#F9A825`, `#212121`, `#FAFAFA`
- Grid alignment: all positions snap to a grid
- Mathematical spacing and proportions

```svg
<!-- Bauhaus composition -->
<g id="bauhaus-figure">
  <circle cx="100" cy="50" r="25" fill="#1565C0" />  <!-- head: blue circle -->
  <rect x="80" y="78" width="40" height="55" fill="#D32F2F" /> <!-- body: red rect -->
  <polygon points="100,140 75,185 125,185" fill="#F9A825" /> <!-- legs: yellow triangle -->
  <rect x="55" y="85" width="25" height="6" fill="#212121" /> <!-- arm left -->
  <rect x="120" y="90" width="28" height="6" fill="#212121" /> <!-- arm right -->
</g>
```

**Color Palette:**
`#D32F2F` (red) `#1565C0` (blue) `#F9A825` (yellow) `#212121` (black) `#FAFAFA` (white) `#757575` (grey, sparingly)

**Animation Approach:** Precise, mechanical, geometric. Rotations in exact 90-degree increments. Movements along straight lines. Rhythmic, mathematical timing. Think clockwork.

---

## Hanna-Barbera

**Visual Characteristics:**
- Characters designed for limited animation efficiency
- Collar, belt, or necklace "break lines" separating head from body (so the body can be a static cel while only the head animates)
- Simple oval eyes, often with half-lids
- Thick outlines
- Characters viewed in 3/4 profile
- Repeating background ("pan" backgrounds that loop)

**SVG Techniques:**
- Design characters with clear separation lines for efficient animation
- Group head and body as separate `<g>` elements that animate independently
- Thick outlines (3-5px)
- Limited color per character (3-4 colors max)
- Repeating background pattern using `<pattern>` or duplicated groups

```svg
<!-- Hanna-Barbera style character with break line -->
<g id="hb-character">
  <!-- Body (stays static during dialogue) -->
  <g id="hb-body">
    <ellipse cx="100" cy="160" rx="35" ry="45" fill="#8B5E3C"
             stroke="#2D2D2D" stroke-width="3" />
    <!-- Collar break line! -->
    <ellipse cx="100" cy="118" rx="22" ry="6" fill="#E74C3C"
             stroke="#2D2D2D" stroke-width="3" />
  </g>
  <!-- Head (animates for talking, reactions) -->
  <g id="hb-head">
    <ellipse cx="100" cy="80" rx="30" ry="35" fill="#8B5E3C"
             stroke="#2D2D2D" stroke-width="3" />
    <ellipse cx="90" cy="72" rx="8" ry="10" fill="white"
             stroke="#2D2D2D" stroke-width="2" />
    <ellipse cx="110" cy="72" rx="8" ry="10" fill="white"
             stroke="#2D2D2D" stroke-width="2" />
    <circle cx="92" cy="74" r="4" fill="#2D2D2D" />
    <circle cx="112" cy="74" r="4" fill="#2D2D2D" />
    <ellipse cx="102" cy="88" rx="10" ry="4" fill="#2D2D2D" /> <!-- nose -->
  </g>
</g>
```

**Color Palette (varies by character, but typically warm):**
`#8B5E3C` (brown) `#E74C3C` (accent red) `#F5DEB3` (wheat) `#2D2D2D` (outline) `#5DADE2` (sky blue bg) `#82E0AA` (grass green bg) `#F9E79F` (highlight)

**Animation Approach:** Limited animation techniques:
- Only animate what needs to move (mouth for dialogue, arm for gestures)
- Cycle animations (walk cycle = 4-6 poses looping)
- Slide the character across a repeating background
- Use `<g>` grouping to isolate animatable parts

---

## Genndy Tartakovsky (Samurai Jack, Dexter's Lab, Primal)

**Visual Characteristics:**
- Extreme silhouette-driven design (characters must read as solid black shapes)
- Angular, sharp shapes (chins, limbs, poses)
- Dynamic, dramatic poses (wide stances, extreme angles)
- High contrast lighting
- Minimal detail -- let shape and pose do the work
- Cinematic composition (dramatic perspective, unusual camera angles)
- Thick and thin line variation for energy

**SVG Techniques:**
- Design characters as silhouettes first -- if the shape does not read in solid black, redesign
- Sharp angles on all forms (`<polygon>`, pointed `<path>` segments)
- Use `<clipPath>` for dramatic lighting (half the character in shadow)
- Extreme proportions: very long limbs, tiny torso, or huge jaw

```svg
<!-- Tartakovsky-style angular character -->
<g id="tartakovsky-hero">
  <!-- Sharp, angular silhouette -->
  <path d="M 90,30 L 110,30 L 115,50 L 120,48 L 130,90
           L 125,92 L 135,150 L 115,148 L 105,190
           L 100,190 L 95,190 L 85,148 L 65,150
           L 75,92 L 70,90 L 80,48 L 85,50 Z"
        fill="#2D2D2D" stroke="none" />
  <!-- Dramatic eye slit -->
  <rect x="88" y="38" width="24" height="4" rx="1" fill="white" />
</g>

<!-- High contrast: half shadow using clipPath -->
<defs>
  <clipPath id="shadow-clip">
    <rect x="100" y="0" width="100" height="200" />
  </clipPath>
</defs>
<use href="#tartakovsky-hero" clip-path="url(#shadow-clip)"
     fill="#1a1a1a" opacity="0.6" />
```

**Color Palette:**
`#2D2D2D` (near-black) `#F5F5F5` (stark white) `#C0392B` (blood red accent) `#1a1a1a` (deep shadow) `#E8C547` (golden highlight) `#4A6741` (muted forest) `#8E4A2B` (earth brown)

**Animation Approach:** Dynamic and cinematic. Hold strong poses for beats of emphasis. Use fast smear-frame transitions between poses. Scale and rotation for dramatic impact. Think in terms of camera cuts rather than continuous motion.

---

## Art Nouveau

**Visual Characteristics:**
- Flowing, organic curves inspired by natural forms
- Whiplash curves and S-curves
- Intricate decorative borders and frames
- Plant motifs: vines, flowers, leaves
- Elegant, elongated figures
- Rich but harmonious color palettes
- Emphasis on line as a decorative element

**SVG Techniques:**
- Extensive use of `<path>` with cubic bezier curves (`C` commands)
- Flowing `stroke` with varying width (use multiple overlapping paths or SVG2 `stroke-width` variation)
- Decorative borders built from `<pattern>` elements
- Organic shapes: avoid straight lines and sharp angles

```svg
<!-- Art Nouveau decorative vine -->
<g id="nouveau-vine">
  <path d="M 20,200 C 30,150 60,160 50,120 C 40,80 70,60 80,40
           C 90,20 100,30 100,50"
        fill="none" stroke="#2E7D32" stroke-width="3"
        stroke-linecap="round" />
  <!-- Leaf -->
  <path d="M 50,120 C 40,110 25,115 30,105 C 35,95 45,105 50,120"
        fill="#4CAF50" stroke="#2E7D32" stroke-width="1" />
  <!-- Flower -->
  <circle cx="100" cy="45" r="8" fill="#E91E63" />
  <circle cx="100" cy="45" r="4" fill="#FFC107" />
</g>
```

**Color Palette:**
`#2E7D32` (deep green) `#4CAF50` (leaf green) `#E91E63` (rose pink) `#FFC107` (gold) `#5D4037` (warm brown) `#F5F0E1` (ivory background) `#7B1FA2` (purple accent)

**Animation Approach:** Graceful, flowing movement. Vines growing along curved paths. Elements unfolding and blossoming. Use long durations (1-3s) with `sine.inOut` easing. MotionPathPlugin for movement along organic curves.

---

## Ukiyo-e (Japanese Woodblock)

**Visual Characteristics:**
- Flat planes of color with no shading or gradients
- Bold, confident outlines (varying thickness)
- Nature motifs: waves, mountains, cherry blossoms, clouds
- Atmospheric perspective through layered flat planes
- Limited, intentional color palette
- Strong compositional balance with asymmetry
- Decorative patterns within shapes

**SVG Techniques:**
- Shapes defined by `<path>` with bold `stroke`
- No gradients -- solid `fill` colors only
- Layer flat shapes front-to-back for depth
- Wave patterns using repeated bezier curves
- Use `<pattern>` for textile and decorative fills

```svg
<!-- Ukiyo-e wave element (inspired by Hokusai) -->
<g id="ukiyo-wave">
  <!-- Back wave (lighter) -->
  <path d="M 0,120 C 20,100 40,80 60,100 C 80,120 100,90 120,100
           C 140,110 160,80 180,100 L 180,160 L 0,160 Z"
        fill="#5C8DB5" stroke="#1a1a1a" stroke-width="2" />
  <!-- Front wave (darker) -->
  <path d="M 0,130 C 25,110 45,95 70,115 C 95,135 110,100 135,115
           C 155,125 170,105 180,120 L 180,160 L 0,160 Z"
        fill="#1A5276" stroke="#1a1a1a" stroke-width="2.5" />
  <!-- Foam curls -->
  <path d="M 68,112 C 62,105 55,108 58,115"
        fill="none" stroke="white" stroke-width="1.5"
        stroke-linecap="round" />
</g>
```

**Color Palette:**
`#1A5276` (indigo) `#5C8DB5` (medium blue) `#F5DEB3` (warm paper) `#C0392B` (vermillion) `#1a1a1a` (sumi black) `#F0E4D4` (rice paper bg) `#6B8E6B` (muted green)

**Animation Approach:** Subtle and atmospheric. Waves rolling with gentle sine-based motion. Cherry blossoms falling with slight rotation. Clouds drifting slowly. Parallax scrolling between flat color planes. Movements should feel like the woodblock is gently coming to life, not fully animated -- restrained and poetic.

---

## Quick Reference: Style to SVG Mapping

| Style | Primary SVG Elements | Line Treatment | Color Approach | Animation Feel |
|---|---|---|---|---|
| Cubism | `polygon`, `path` (straight) | Heavy, uniform | Flat, muted | Angular, jarring |
| UPA | `ellipse`, `rect`, `line` | Thin, variable | Flat, limited | Minimal, snappy |
| Bauhaus | `circle`, `rect`, `polygon` | Clean, precise | Primary only | Mechanical, precise |
| Hanna-Barbera | `ellipse`, `circle`, `path` | Thick, uniform | Warm, simple | Limited, cyclical |
| Tartakovsky | `path` (angular), `polygon` | Thick-thin contrast | High contrast | Dynamic, dramatic |
| Art Nouveau | `path` (curves), `circle` | Flowing, organic | Rich, harmonious | Graceful, growing |
| Ukiyo-e | `path`, layered shapes | Bold, confident | Flat, intentional | Subtle, atmospheric |
