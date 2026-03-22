---
lastUpdated: 2026-03-22
category: styles
---

# Color Theory for SVG Animation

Color is one of the most powerful tools in visual storytelling. This reference covers the principles of color harmony, practical SVG color usage, palette construction, accessibility, and how color drives mood and narrative.

---

## Color Harmonies

Color harmonies are mathematically derived relationships on the color wheel that produce visually pleasing combinations.

### Complementary
Two colors directly opposite on the color wheel. Maximum contrast, vibrant tension.

**Use for:** Highlighting important elements against backgrounds, creating energy and conflict.

```
Red ←→ Green        #E74C3C ←→ #27AE60
Blue ←→ Orange      #2980B9 ←→ #E67E22
Purple ←→ Yellow    #8E44AD ←→ #F1C40F
```

**Caution:** Do not use complementary colors at full saturation for adjacent areas -- they vibrate visually and cause eye strain. Desaturate one or use one as an accent.

### Analogous
Three colors adjacent on the color wheel. Harmonious, serene, comfortable.

**Use for:** Natural scenes, cohesive environments, calm moods.

```
Blue → Blue-Green → Green       #2980B9, #1ABC9C, #27AE60
Orange → Red-Orange → Red       #E67E22, #D35400, #E74C3C
Yellow → Yellow-Green → Green   #F1C40F, #A8D65C, #27AE60
```

### Triadic
Three colors equally spaced on the color wheel (120 degrees apart). Balanced yet vibrant.

**Use for:** Playful, energetic scenes. Children's content. Balanced compositions where each element needs to stand out.

```
Red, Yellow, Blue              #E74C3C, #F1C40F, #2980B9
Orange, Green, Purple          #E67E22, #27AE60, #8E44AD
```

### Split-Complementary
A base color plus the two colors adjacent to its complement. High contrast with less tension than full complementary.

**Use for:** Most illustration work. Offers contrast without the harshness of pure complementary.

```
Base: Blue (#2980B9)
Split-comp: Yellow-Orange (#F39C12), Red-Orange (#E74C3C)
```

### Monochromatic
Tints, shades, and tones of a single hue. Unified, sophisticated, elegant.

**Use for:** Mood pieces, silhouette scenes, stylized environments.

```
Blue monochromatic:
#1A3A5C (dark shade)
#2471A3 (mid shade)
#2980B9 (base)
#5DADE2 (light tint)
#AED6F1 (lighter tint)
#D6EAF8 (very light tint)
```

---

## Color in SVG

### Color Formats

SVG supports multiple color formats. Each has advantages.

**Hex (most common):**
```svg
<circle fill="#E74C3C" />         <!-- 6-digit hex -->
<circle fill="#E74" />             <!-- 3-digit shorthand -->
<circle fill="#E74C3C80" />       <!-- 8-digit with alpha (80 = ~50% opacity) -->
```

**RGB / RGBA:**
```svg
<circle fill="rgb(231, 76, 60)" />
<circle fill="rgba(231, 76, 60, 0.5)" />  <!-- 50% transparent -->
```

**HSL / HSLA (best for programmatic color manipulation):**
```svg
<circle fill="hsl(6, 78%, 57%)" />         <!-- H: hue degree, S: saturation %, L: lightness % -->
<circle fill="hsla(6, 78%, 57%, 0.5)" />
```

HSL is powerful for animation because you can tween individual channels:
```js
// Shift hue while maintaining saturation and lightness
gsap.to("#element", {
  fill: "hsl(180, 78%, 57%)",  // shifts from red to cyan
  duration: 2
});
```

**Named colors:**
```svg
<circle fill="tomato" />
<circle fill="cornflowerblue" />
<circle fill="gold" />
```
There are 147 named SVG colors. Useful for prototyping but less precise than hex/hsl.

**currentColor:**
```svg
<!-- Inherits the CSS color property -- powerful for theming -->
<svg style="color: #E74C3C;">
  <circle fill="currentColor" />  <!-- Will be #E74C3C -->
  <rect stroke="currentColor" />  <!-- Will also be #E74C3C -->
</svg>
```
`currentColor` is excellent for creating reusable SVG components that adapt to their context.

### Animating Colors with GSAP

```js
// Direct color animation
gsap.to("#element", { fill: "#2980B9", duration: 0.5 });

// Animating stroke
gsap.to("#element", { stroke: "#E74C3C", duration: 0.3 });

// Animate multiple color properties
gsap.to("#element", {
  fill: "#27AE60",
  stroke: "#1E8449",
  duration: 0.4,
  ease: "power2.inOut"
});
```

---

## Palette Construction for Illustrations

### The 60-30-10 Rule

A reliable ratio for balanced color usage:
- **60%:** Dominant color (backgrounds, large areas)
- **30%:** Secondary color (supporting elements, characters)
- **10%:** Accent color (highlights, calls to action, details)

### Building a Palette Step by Step

1. **Choose a mood** (warm/cool, bright/dark, energetic/calm)
2. **Pick a dominant hue** based on mood
3. **Select a harmony** (complementary, analogous, etc.)
4. **Add neutrals** (tinted towards your dominant hue, not pure grey)
5. **Define darks and lights** (shadow and highlight versions)
6. **Test at thumbnail size** -- does the palette still read?

### Practical SVG Palette Definitions

Define palettes as CSS custom properties or reusable SVG definitions:

```svg
<defs>
  <style>
    :root {
      --color-bg: #F0E6D3;
      --color-primary: #2E86AB;
      --color-secondary: #A23B72;
      --color-accent: #F18F01;
      --color-dark: #1B1B2F;
      --color-light: #F7F3E9;
    }
  </style>
</defs>
```

---

## Complete Palette Examples

### Warm Sunset (analogous warm)
Mood: nostalgic, comfortable, golden hour.
```
Background:  #FDF2E9  (warm cream)
Primary:     #E67E22  (burnt orange)
Secondary:   #C0392B  (deep red)
Accent:      #F1C40F  (golden yellow)
Dark:        #6E2C00  (dark brown)
Light:       #FDEBD0  (light peach)
Outline:     #4A2600  (rich brown)
```

### Ocean Depths (monochromatic cool)
Mood: mysterious, calm, immersive.
```
Background:  #0B2545  (deep navy)
Primary:     #13547A  (ocean blue)
Secondary:   #2980B9  (medium blue)
Accent:      #5DADE2  (light blue)
Dark:        #061325  (abyss)
Light:       #AED6F1  (foam)
Outline:     #0A1F3A  (dark blue)
```

### Enchanted Forest (analogous green)
Mood: magical, natural, mysterious.
```
Background:  #0D1F0D  (deep forest)
Primary:     #1E8449  (emerald)
Secondary:   #27AE60  (leaf green)
Accent:      #F4D03F  (firefly gold)
Dark:        #0B3B0B  (shadow green)
Light:       #82E0AA  (light green)
Outline:     #145A32  (dark green)
```

### Retro Pop (triadic bold)
Mood: energetic, playful, nostalgic 1960s.
```
Background:  #FCF3CF  (pale yellow)
Primary:     #E74C3C  (pop red)
Secondary:   #2980B9  (pop blue)
Accent:      #F1C40F  (pop yellow)
Dark:        #1C2833  (near-black)
Light:       #FDFEFE  (white)
Outline:     #17202A  (dark)
```

### Noir / High Contrast (monochromatic neutral)
Mood: dramatic, serious, cinematic.
```
Background:  #1a1a1a  (dark)
Primary:     #ECF0F1  (off-white)
Secondary:   #7F8C8D  (grey)
Accent:      #C0392B  (blood red -- single accent)
Dark:        #0D0D0D  (near-black)
Light:       #F8F9FA  (bright)
Outline:     #2C3E50  (dark grey)
```

### Candy / Pastel (soft triadic)
Mood: gentle, approachable, whimsical.
```
Background:  #FFF5F5  (blush white)
Primary:     #F8A5C2  (soft pink)
Secondary:   #A5DEF1  (soft blue)
Accent:      #FFEAA7  (soft yellow)
Dark:        #6C5B7B  (muted purple)
Light:       #FFF9F0  (cream)
Outline:     #786C8A  (dusty purple)
```

### Earth & Clay (warm naturals)
Mood: organic, handcrafted, grounded.
```
Background:  #F5E6D3  (sandstone)
Primary:     #A0522D  (sienna)
Secondary:   #8B7355  (khaki brown)
Accent:      #CD853F  (peru)
Dark:        #3E2723  (dark earth)
Light:       #FAEBD7  (antique white)
Outline:     #4E3524  (dark brown)
```

---

## Contrast and Accessibility

### WCAG Contrast Requirements
- **Normal text:** minimum 4.5:1 contrast ratio (AA)
- **Large text (18px+ bold or 24px+):** minimum 3:1 (AA)
- **Enhanced (AAA):** 7:1 for normal text, 4.5:1 for large text
- **Non-text elements (icons, borders, UI):** minimum 3:1 against adjacent colors

### SVG-Specific Accessibility Considerations

**Outline everything important:** Do not rely on color alone to distinguish elements. Add strokes, patterns, or labels.

```svg
<!-- Accessible: shape is distinguishable even without color -->
<circle cx="50" cy="50" r="20" fill="#E74C3C"
        stroke="#1a1a1a" stroke-width="2" />

<!-- Inaccessible: color is the only differentiator -->
<circle cx="50" cy="50" r="20" fill="#E74C3C" />
<circle cx="100" cy="50" r="20" fill="#27AE60" />
<!-- Red-green colorblind users cannot distinguish these -->
```

**Testing contrast:** Use these reliable pairings:

| Background | Text/Foreground | Ratio | Passes |
|---|---|---|---|
| `#FFFFFF` | `#1a1a1a` | 17.4:1 | AAA |
| `#F0E6D3` | `#4A2600` | 9.2:1 | AAA |
| `#2C3E50` | `#ECF0F1` | 11.3:1 | AAA |
| `#1a1a1a` | `#F5F5F5` | 16.7:1 | AAA |
| `#FFFFFF` | `#E74C3C` | 3.9:1 | Large only |
| `#FFFFFF` | `#F1C40F` | 1.9:1 | FAIL |

**Key rule:** Yellow, light green, and light cyan on white backgrounds always fail. Use dark text on light backgrounds, light text on dark backgrounds.

---

## How Color Affects Mood and Storytelling

### Color-Emotion Associations

| Color | Emotions | Storytelling Use |
|---|---|---|
| **Red** | Energy, danger, passion, urgency | Villains, fire, love, warnings |
| **Orange** | Warmth, enthusiasm, creativity | Friendly characters, autumn, energy |
| **Yellow** | Joy, optimism, caution, intellect | Treasure, sunlight, happiness |
| **Green** | Nature, growth, safety, envy | Forests, healing, poison (bright/dark) |
| **Blue** | Trust, calm, sadness, cold | Water, sky, melancholy, technology |
| **Purple** | Royalty, mystery, spirituality | Magic, luxury, the unknown |
| **Pink** | Tenderness, playfulness, romance | Youth, softness, whimsy |
| **Brown** | Earth, reliability, warmth | Nature, stability, history |
| **Black** | Power, elegance, evil, void | Shadow, mystery, authority |
| **White** | Purity, simplicity, emptiness | Snow, peace, minimalism |
| **Grey** | Neutrality, sophistication, gloom | Urban, technology, ambiguity |

### Color Temperature and Depth

**Warm colors** (red, orange, yellow) advance -- they appear closer to the viewer. Use for foreground elements and focal points.

**Cool colors** (blue, green, purple) recede -- they appear farther away. Use for backgrounds and distant elements.

```svg
<!-- Depth through color temperature -->
<rect fill="#3A6EA5" width="400" height="200" />  <!-- Cool blue sky: far -->
<path fill="#5B8C5A" d="M 0,150 Q 200,100 400,150 L 400,200 L 0,200 Z" />  <!-- Cool green hills: mid -->
<path fill="#E67E22" d="M 0,170 Q 100,160 200,170 Q 300,180 400,175 L 400,200 L 0,200 Z" />  <!-- Warm orange ground: near -->
<circle fill="#E74C3C" cx="100" cy="165" r="15" />  <!-- Warm red character: closest -->
```

### Color Shifts for Narrative

Animate colors to signal story changes:

```js
// Scene shifts from day to night
gsap.timeline()
  .to("#sky", { fill: "#1A237E", duration: 3, ease: "power1.inOut" })
  .to("#ground", { fill: "#1B2631", duration: 3, ease: "power1.inOut" }, "<")
  .to("#sun", { y: 100, opacity: 0, fill: "#E74C3C", duration: 2 }, "<")
  .to(".stars", { opacity: 1, duration: 1 }, "-=1");

// Character mood change: calm to angry
gsap.to("#character-face", {
  fill: "#E74C3C",       // Warm flush of anger
  duration: 0.5,
  ease: "power2.in"
});
gsap.to("#background", {
  fill: "#4A0E0E",       // Environment reflects mood
  duration: 0.8,
  ease: "power1.in"
});
```

---

## Practical Tips

1. **Limit your palette.** 5-7 colors maximum for an illustration. Add variety through tints and shades, not new hues.

2. **Tint your neutrals.** Pure grey `#808080` feels lifeless. Tint it toward your dominant color: `#7D8A8C` (cool scene) or `#8C837D` (warm scene).

3. **Shadows are not black.** Use a darkened, saturated version of the local color. A red object's shadow should be dark red-purple, not black.

4. **Highlights are not white.** Use a lighter, warmer version of the local color, or tint toward the light source color.

5. **Test in grayscale.** Convert your scene to grayscale. If elements blend together, you need more value contrast regardless of hue choices.

6. **Animate saturation for focus.** Desaturate background elements and keep the focal point at full saturation to draw the eye.

```js
// Focus effect: desaturate everything except the hero
gsap.to(".background-elements", {
  filter: "saturate(0.3)",
  duration: 0.5
});
gsap.to("#hero", {
  filter: "saturate(1.2)",
  duration: 0.5
});
```
