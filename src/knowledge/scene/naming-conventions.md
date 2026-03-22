---
lastUpdated: 2026-03-22
category: scene
---

# Naming Conventions for SVG Animation Scenes

Consistent naming makes scenes maintainable, animations targetable, and collaboration possible. These conventions ensure that any element can be found and animated predictably.

---

## ID Naming: Animatable Elements

Every element that will be animated or referenced individually must have a unique `id`. Use kebab-case (lowercase with hyphens).

### Format: `category-subject-part`

```
bg-sky                  → background sky
bg-cloud-01             → background cloud, first instance
mg-tree-left            → midground tree, left side
char-hero-head          → character named hero, head part
char-hero-eye-left      → character hero, left eye
char-hero-arm-right     → character hero, right arm
fx-fire-glow            → effect, fire glow
ui-score-text           → UI score text element
```

### Category Prefixes

| Prefix | Category | Description |
|---|---|---|
| `bg-` | Background | Sky, distant landscape, celestial objects |
| `mg-` | Midground | Ground plane, structures, props |
| `fg-` | Foreground | Overlapping elements, near-camera objects |
| `char-` | Character | Character body parts, accessories |
| `npc-` | NPC | Non-player character parts |
| `prop-` | Prop | Interactive or important objects |
| `fx-` | Effects | Particles, glow, shadows, weather |
| `ui-` | Interface | HUD, dialogue, buttons, menus |
| `scene-` | Scene | Scene-level containers, backgrounds |

### Naming Rules

1. **Be descriptive:** `char-hero-arm-right` not `arm1`
2. **Be consistent:** If you use `left`/`right`, always use `left`/`right` (not `l`/`r` sometimes)
3. **Use numbers for multiples:** `bg-cloud-01`, `bg-cloud-02`, `bg-cloud-03`
4. **Indicate hierarchy:** `char-hero-head-eye-left` reads as hero > head > eye > left
5. **Keep it concise:** 2-4 segments is ideal. Avoid `bg-forest-area-tree-branch-leaf-03` (too deep)

### Examples for Character Parts

```svg
<g id="char-hero">
  <g id="char-hero-body">
    <g id="char-hero-torso">...</g>
    <g id="char-hero-arm-left">
      <rect id="char-hero-upper-arm-left" ... />
      <rect id="char-hero-lower-arm-left" ... />
      <circle id="char-hero-hand-left" ... />
    </g>
    <g id="char-hero-arm-right">
      <rect id="char-hero-upper-arm-right" ... />
      <rect id="char-hero-lower-arm-right" ... />
      <circle id="char-hero-hand-right" ... />
    </g>
    <g id="char-hero-leg-left">...</g>
    <g id="char-hero-leg-right">...</g>
  </g>
  <g id="char-hero-head">
    <circle id="char-hero-face" ... />
    <g id="char-hero-eyes">
      <g id="char-hero-eye-left">
        <ellipse id="char-hero-white-left" ... />
        <circle id="char-hero-pupil-left" ... />
      </g>
      <g id="char-hero-eye-right">
        <ellipse id="char-hero-white-right" ... />
        <circle id="char-hero-pupil-right" ... />
      </g>
    </g>
    <path id="char-hero-mouth" ... />
    <line id="char-hero-brow-left" ... />
    <line id="char-hero-brow-right" ... />
    <path id="char-hero-hair" ... />
  </g>
  <ellipse id="char-hero-shadow" ... />
</g>
```

---

## Class Naming: Groups of Similar Elements

Use classes for elements that should animate together or share visual properties. Use kebab-case.

### Common Class Patterns

```svg
<!-- All clouds animate with the same drift -->
<circle class="cloud" id="bg-cloud-01" ... />
<circle class="cloud" id="bg-cloud-02" ... />
<circle class="cloud" id="bg-cloud-03" ... />

<!-- All trees sway together -->
<g class="tree" id="mg-tree-01">...</g>
<g class="tree" id="mg-tree-02">...</g>

<!-- All particles share behavior -->
<circle class="particle firefly" id="fx-firefly-01" ... />
<circle class="particle firefly" id="fx-firefly-02" ... />
<circle class="particle dust" id="fx-dust-01" ... />

<!-- Multiple characters of same type -->
<g class="villager" id="npc-villager-01">...</g>
<g class="villager" id="npc-villager-02">...</g>
```

### Animating by Class

```js
// All clouds drift right
gsap.to(".cloud", {
  x: 100,
  duration: 20,
  ease: "none",
  repeat: -1,
  stagger: 5
});

// All fireflies blink
gsap.to(".firefly", {
  opacity: 0.9,
  duration: 1.5,
  ease: "sine.inOut",
  yoyo: true,
  repeat: -1,
  stagger: { each: 0.4, repeat: -1 }
});

// All trees sway
gsap.to(".tree", {
  rotation: 2,
  duration: 3,
  ease: "sine.inOut",
  yoyo: true,
  repeat: -1,
  transformOrigin: "center bottom",
  stagger: 0.5
});
```

---

## Data Attributes: Animation Metadata

Use `data-*` attributes to store animation parameters, behaviors, and states directly on SVG elements.

### Common Data Attributes

```svg
<!-- Animation behavior hints -->
<g id="mg-tree-01" class="tree"
   data-anim-type="sway"
   data-anim-speed="3"
   data-anim-intensity="2">
  ...
</g>

<!-- Parallax speed -->
<g id="bg-mountains" data-parallax-speed="0.2">...</g>
<g id="mg-ground" data-parallax-speed="1.0">...</g>
<g id="fg-grass" data-parallax-speed="1.8">...</g>

<!-- Interaction metadata -->
<rect id="prop-chest"
      data-action="open"
      data-state="closed"
      data-contains="gold-key">
</rect>

<!-- Animation state tracking -->
<g id="char-hero"
   data-expression="neutral"
   data-facing="right"
   data-state="idle">
  ...
</g>
```

### Reading Data Attributes in Animation Code

```js
// Automated sway animation from data attributes
document.querySelectorAll("[data-anim-type='sway']").forEach(el => {
  const speed = parseFloat(el.dataset.animSpeed) || 3;
  const intensity = parseFloat(el.dataset.animIntensity) || 2;

  gsap.to(el, {
    rotation: intensity,
    duration: speed,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
    transformOrigin: "center bottom"
  });
});

// Update state after animation
function openChest() {
  const chest = document.getElementById("prop-chest");
  if (chest.dataset.state === "closed") {
    gsap.to("#prop-chest-lid", {
      rotation: -110,
      duration: 0.5,
      ease: "back.out(1.5)",
      transformOrigin: "left bottom",
      onComplete: () => {
        chest.dataset.state = "open";
      }
    });
  }
}
```

---

## Naming Patterns by Category

### Scene Elements (`scene-*`)
Top-level scene containers and full-scene properties.

```svg
<svg id="scene-forest-clearing" viewBox="0 0 800 500">
  <g id="scene-wrapper">
    <g id="scene-camera"> <!-- used for panning/zooming the whole scene -->
      <!-- all scene content -->
    </g>
  </g>
</svg>
```

### Characters (`char-*`)
Player characters and main cast.

```
char-hero               → main character root group
char-hero-head          → head group
char-hero-body          → body group
char-hero-arm-right     → right arm group
char-hero-shadow        → ground shadow

char-villain            → villain root group
char-villain-cape       → villain's cape
```

### NPCs (`npc-*`)
Background and supporting characters.

```
npc-shopkeeper          → shopkeeper root
npc-villager-01         → generic villager instance
npc-guard-left          → guard on left side
```

### Background Elements (`bg-*`)

```
bg-sky                  → sky fill
bg-sky-gradient         → sky gradient definition
bg-sun                  → sun
bg-moon                 → moon
bg-star-01              → individual star
bg-cloud-01             → cloud instance
bg-mountain-far         → distant mountain range
bg-mountain-near        → closer mountain range
bg-horizon              → horizon line
```

### Midground Elements (`mg-*`)

```
mg-ground               → main ground plane
mg-path                 → walkable path
mg-tree-01              → tree instance
mg-building-tavern      → specific building
mg-fence                → fence element
mg-rock-large           → large rock
mg-water                → water body
```

### Foreground Elements (`fg-*`)

```
fg-grass-left           → grass clump, left side
fg-branch-top           → overhanging branch
fg-particles            → particle container
fg-vignette             → edge darkening overlay
```

### Props (`prop-*`)
Objects the character can interact with.

```
prop-chest              → treasure chest
prop-chest-lid          → chest lid (animates separately)
prop-key                → key item
prop-sword              → weapon
prop-door               → door
prop-lever              → interactive lever
```

### Effects (`fx-*`)

```
fx-fire-glow            → fire light effect
fx-dust-01              → dust particle
fx-sparkle-01           → sparkle particle
fx-shadow-hero          → dynamic shadow
fx-rain                 → rain overlay group
fx-lightning            → lightning flash
fx-smoke                → smoke particles group
fx-impact-lines         → speed/impact lines
```

### UI Elements (`ui-*`)

```
ui-dialogue-box         → speech bubble container
ui-dialogue-text        → text within dialogue
ui-dialogue-pointer     → speech bubble tail/arrow
ui-hud                  → heads-up display group
ui-health-bar           → health bar
ui-health-fill          → health bar fill (animates width)
ui-score-text           → score display
ui-button-play          → play button
ui-menu                 → menu container
```

---

## How GSAP Selects Elements

GSAP uses CSS selectors (via `document.querySelectorAll`) to target elements for animation. Understanding selector patterns helps you design your naming for easy targeting.

### Common Selection Patterns

```js
// By ID (single element)
gsap.to("#char-hero-head", { rotation: 15, duration: 0.3 });

// By class (multiple elements)
gsap.to(".cloud", { x: 100, duration: 10 });

// By element type within a group
gsap.to("#char-hero-eyes circle", { scale: 1.5, duration: 0.1 });

// By data attribute
gsap.to("[data-anim-type='sway']", { rotation: 3, duration: 2 });

// By prefix pattern (all background elements)
gsap.to("[id^='bg-']", { opacity: 0.5, duration: 1 });

// Multiple selectors
gsap.to("#char-hero-arm-left, #char-hero-arm-right", {
  rotation: 30, duration: 0.5
});

// Descendant selector
gsap.to("#mg-layer .tree", { rotation: 2, duration: 3 });

// Direct child
gsap.to("#char-hero > g", { opacity: 1, duration: 0.3 });
```

### React Refs Alternative

When working in React, use refs instead of string selectors:

```jsx
const headRef = useRef(null);
const eyesRef = useRef(null);

useEffect(() => {
  gsap.to(headRef.current, { rotation: 15, duration: 0.3 });
  gsap.to(eyesRef.current.children, { scale: 1.5, duration: 0.1 });
}, []);

return (
  <g id="char-hero">
    <g id="char-hero-head" ref={headRef}>
      <g id="char-hero-eyes" ref={eyesRef}>
        <circle id="char-hero-pupil-left" cx="50" cy="40" r="3" />
        <circle id="char-hero-pupil-right" cx="70" cy="40" r="3" />
      </g>
    </g>
  </g>
);
```

---

## Complete Scene Naming Example

**Scene: "Hero enters the dungeon"**

```svg
<svg id="scene-dungeon-entrance" viewBox="0 0 800 500">
  <defs>
    <radialGradient id="def-torch-glow">...</radialGradient>
    <clipPath id="def-doorway-clip">...</clipPath>
    <filter id="def-blur-distant">...</filter>
  </defs>

  <g id="bg-layer">
    <rect id="bg-darkness" fill="#0a0a0a" width="800" height="500" />
    <rect id="bg-wall-far" x="150" y="50" width="500" height="400"
          fill="#3E2723" />
    <rect id="bg-doorway" x="300" y="100" width="200" height="300"
          fill="#1a1a1a" />
  </g>

  <g id="mg-layer">
    <rect id="mg-floor" x="100" y="400" width="600" height="100"
          fill="#4E342E" />
    <g id="mg-pillar-left" class="pillar">
      <rect id="mg-pillar-left-shaft" x="140" y="100" width="30" height="300"
            fill="#5D4037" />
      <rect id="mg-pillar-left-cap" x="135" y="90" width="40" height="15"
            fill="#6D4C41" rx="3" />
    </g>
    <g id="mg-pillar-right" class="pillar">
      <rect id="mg-pillar-right-shaft" x="630" y="100" width="30" height="300"
            fill="#5D4037" />
      <rect id="mg-pillar-right-cap" x="625" y="90" width="40" height="15"
            fill="#6D4C41" rx="3" />
    </g>

    <g id="prop-torch-left" class="torch" data-anim-type="flicker">
      <rect id="prop-torch-left-handle" x="180" y="180" width="6" height="30"
            fill="#8D6E63" />
      <polygon id="prop-torch-left-flame" points="183,180 178,160 188,160"
               fill="#F39C12" />
    </g>
    <g id="prop-torch-right" class="torch" data-anim-type="flicker">
      <rect id="prop-torch-right-handle" x="614" y="180" width="6" height="30"
            fill="#8D6E63" />
      <polygon id="prop-torch-right-flame" points="617,180 612,160 622,160"
               fill="#F39C12" />
    </g>

    <g id="char-hero" data-state="entering" data-facing="right">
      <g id="char-hero-body">
        <rect id="char-hero-torso" x="85" y="350" width="30" height="40"
              rx="4" fill="#2E86AB" />
        <g id="char-hero-arm-left">...</g>
        <g id="char-hero-arm-right">...</g>
        <g id="char-hero-leg-left">...</g>
        <g id="char-hero-leg-right">...</g>
      </g>
      <g id="char-hero-head">
        <circle id="char-hero-face" cx="100" cy="340" r="18" fill="#E8AE68" />
        <g id="char-hero-eyes">
          <circle id="char-hero-pupil-left" cx="94" cy="337" r="3" fill="#1a1a1a" />
          <circle id="char-hero-pupil-right" cx="106" cy="337" r="3" fill="#1a1a1a" />
        </g>
        <path id="char-hero-mouth" d="M 93,348 Q 100,348 107,348"
              stroke="#1a1a1a" stroke-width="1.5" fill="none" />
      </g>
      <ellipse id="char-hero-shadow" cx="100" cy="398" rx="18" ry="4"
               fill="#1a1a1a" opacity="0.4" />
    </g>
  </g>

  <g id="fg-layer">
    <rect id="fg-wall-left" x="0" y="0" width="120" height="500" fill="#2C1B0E" />
    <rect id="fg-wall-right" x="680" y="0" width="120" height="500" fill="#2C1B0E" />
  </g>

  <g id="fx-layer">
    <circle id="fx-torch-glow-left" cx="183" cy="170" r="60"
            fill="url(#def-torch-glow)" opacity="0.4" />
    <circle id="fx-torch-glow-right" cx="617" cy="170" r="60"
            fill="url(#def-torch-glow)" opacity="0.4" />
    <g id="fx-dust-particles">
      <circle class="particle dust" id="fx-dust-01" cx="300" cy="250" r="1"
              fill="#D7CCC8" opacity="0" />
      <circle class="particle dust" id="fx-dust-02" cx="450" cy="300" r="1.5"
              fill="#D7CCC8" opacity="0" />
      <circle class="particle dust" id="fx-dust-03" cx="350" cy="200" r="1"
              fill="#D7CCC8" opacity="0" />
    </g>
  </g>

  <g id="ui-layer">
    <g id="ui-dialogue" opacity="0">
      <rect id="ui-dialogue-box" x="200" y="30" width="400" height="60"
            rx="8" fill="rgba(0,0,0,0.8)" />
      <text id="ui-dialogue-text" x="400" y="65" text-anchor="middle"
            fill="white" font-size="14">
      </text>
    </g>
  </g>
</svg>
```

This naming scheme allows animation code to read almost like prose:

```js
// "The hero walks to the doorway"
gsap.to("#char-hero", { x: 300, duration: 2, ease: "power1.inOut" });

// "The torches flicker"
gsap.to(".torch polygon", {
  scaleY: () => 0.8 + Math.random() * 0.4,
  duration: 0.1, repeat: -1, repeatRefresh: true,
  transformOrigin: "center bottom"
});

// "Dust floats in the air"
gsap.to(".dust", {
  opacity: 0.4, y: -30, duration: 4,
  ease: "sine.inOut", yoyo: true, repeat: -1,
  stagger: 1.5
});

// "The dialogue appears"
gsap.to("#ui-dialogue", { opacity: 1, duration: 0.3 });
```
