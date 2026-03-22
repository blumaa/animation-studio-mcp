---
lastUpdated: 2026-03-22
category: scene
---

# Layer Structure for SVG Scenes

SVG renders in document order (painter's algorithm): elements defined first are drawn first and appear behind elements defined later. Thoughtful layer organization is critical for maintainable, animatable scenes.

---

## The Painter's Algorithm in SVG

SVG has no z-index property. Drawing order is determined entirely by source order in the markup. Elements later in the document paint on top of earlier elements.

```svg
<svg viewBox="0 0 400 300">
  <!-- Drawn FIRST = appears BEHIND everything -->
  <rect id="sky" fill="#87CEEB" width="400" height="300" />

  <!-- Drawn SECOND = appears in front of sky -->
  <path id="mountains" fill="#5D6D7E" d="M0,200 L100,100 L200,180 L300,80 L400,160 L400,300 L0,300Z" />

  <!-- Drawn LAST = appears in FRONT of everything -->
  <circle id="character" fill="#E74C3C" cx="200" cy="250" r="20" />
</svg>
```

**To change visual stacking order:** You must change the element's position in the DOM. GSAP does not have a built-in z-index solution for SVG, but you can use JavaScript to reorder elements:

```js
// Bring element to front by appending it last
function bringToFront(element) {
  element.parentNode.appendChild(element);
}

// Send element to back by prepending it first
function sendToBack(element) {
  element.parentNode.prepend(element);
}
```

---

## Background, Midground, Foreground Pattern

The most fundamental scene organization. Every scene should have at minimum these three depth layers.

### Background Layer
The farthest elements. Sky, distant mountains, horizon, stars, clouds.
- Moves the slowest in parallax
- Uses cooler, more muted colors
- Contains fewer details
- Typically static or very slowly animated

### Midground Layer
Where the main action happens. Ground plane, buildings, trees, platforms.
- Primary stage for character interaction
- Medium level of detail
- May contain interactive elements

### Foreground Layer
Closest to the viewer. Overlapping foliage, particles, UI overlays.
- Moves the fastest in parallax
- Can create depth framing (branches, grass blades overlapping the scene)
- Often partially transparent or at the edges

```svg
<svg id="scene" viewBox="0 0 800 500">

  <!-- === BACKGROUND LAYER === -->
  <g id="bg-layer">
    <rect id="bg-sky" fill="#87CEEB" width="800" height="500" />
    <circle id="bg-sun" cx="650" cy="80" r="40" fill="#F9E79F" />
    <g id="bg-clouds">
      <ellipse cx="200" cy="100" rx="60" ry="20" fill="white" opacity="0.8" />
      <ellipse cx="500" cy="70" rx="80" ry="25" fill="white" opacity="0.7" />
    </g>
    <path id="bg-mountains"
          d="M 0,350 L 150,200 L 300,320 L 500,180 L 700,280 L 800,220 L 800,500 L 0,500 Z"
          fill="#7D8CA3" />
    <path id="bg-hills"
          d="M 0,400 Q 200,320 400,380 Q 600,340 800,390 L 800,500 L 0,500 Z"
          fill="#6B8E6B" />
  </g>

  <!-- === MIDGROUND LAYER === -->
  <g id="mg-layer">
    <rect id="mg-ground" x="0" y="400" width="800" height="100"
          fill="#8B7D5B" />
    <g id="mg-tree">
      <rect x="580" y="300" width="15" height="100" fill="#5D4037" rx="3" />
      <circle cx="587" cy="280" r="40" fill="#4CAF50" />
    </g>
    <g id="mg-path">
      <path d="M 0,440 Q 200,420 400,445 Q 600,430 800,440"
            fill="none" stroke="#A0896B" stroke-width="30"
            stroke-linecap="round" />
    </g>

    <!-- Characters live in the midground -->
    <g id="mg-characters">
      <g id="char-hero">
        <!-- character SVG here -->
      </g>
    </g>
  </g>

  <!-- === FOREGROUND LAYER === -->
  <g id="fg-layer">
    <g id="fg-grass">
      <path d="M 0,470 Q 5,450 10,470 Q 15,445 20,470 Q 25,448 30,470"
            stroke="#2E7D32" stroke-width="2" fill="none" />
      <!-- more grass blades... -->
    </g>
    <g id="fg-particles">
      <!-- floating dust, leaves, etc. -->
    </g>
  </g>

  <!-- === UI LAYER (always on top) === -->
  <g id="ui-layer">
    <!-- score, buttons, dialogue boxes -->
  </g>

</svg>
```

---

## Parallax Layers

Parallax creates depth by moving layers at different speeds. Background moves slowly, foreground moves quickly.

### Parallax Layer Setup

```svg
<g id="parallax-scene">
  <g id="parallax-bg-far"   data-parallax-speed="0.1"><!-- distant mountains --></g>
  <g id="parallax-bg-mid"   data-parallax-speed="0.3"><!-- hills --></g>
  <g id="parallax-bg-near"  data-parallax-speed="0.5"><!-- trees --></g>
  <g id="parallax-mg"       data-parallax-speed="1.0"><!-- ground + character --></g>
  <g id="parallax-fg-near"  data-parallax-speed="1.5"><!-- close grass --></g>
  <g id="parallax-fg-close" data-parallax-speed="2.0"><!-- very close particles --></g>
</g>
```

### Parallax Animation with GSAP

```js
// Horizontal parallax scroll
function parallaxScroll(scrollAmount) {
  const layers = document.querySelectorAll("[data-parallax-speed]");
  layers.forEach(layer => {
    const speed = parseFloat(layer.dataset.parallaxSpeed);
    gsap.to(layer, {
      x: -scrollAmount * speed,
      duration: 0.3,
      ease: "none",
      overwrite: true
    });
  });
}

// Mouse-driven parallax (subtle depth effect)
function parallaxMouse(mouseX, mouseY, containerWidth, containerHeight) {
  const xPercent = (mouseX / containerWidth - 0.5) * 2;  // -1 to 1
  const yPercent = (mouseY / containerHeight - 0.5) * 2;

  const layers = document.querySelectorAll("[data-parallax-speed]");
  layers.forEach(layer => {
    const speed = parseFloat(layer.dataset.parallaxSpeed);
    gsap.to(layer, {
      x: -xPercent * 20 * speed,
      y: -yPercent * 10 * speed,
      duration: 0.5,
      ease: "power1.out",
      overwrite: true
    });
  });
}
```

### Infinite Scrolling Background

For continuous horizontal movement (e.g., a side-scrolling scene):

```js
// Seamless looping background
// The background SVG group must be designed to tile seamlessly
function createLoopingBackground(layerSelector, width, duration) {
  // Duplicate the layer content for seamless loop
  const layer = document.querySelector(layerSelector);
  const clone = layer.cloneNode(true);
  clone.setAttribute("transform", `translate(${width}, 0)`);
  layer.parentNode.appendChild(clone);

  // Animate both together
  gsap.to([layer, clone], {
    x: -width,
    duration: duration,
    ease: "none",
    repeat: -1,
    modifiers: {
      x: gsap.utils.unitize(x => parseFloat(x) % width)
    }
  });
}
```

---

## Interactive Hotspot Layers

For clickable or hoverable regions within a scene, create a dedicated interaction layer with transparent hit areas.

```svg
<!-- Interactive layer: invisible hit areas over the scene -->
<g id="hotspot-layer" style="cursor: pointer;">
  <rect id="hotspot-door" x="300" y="250" width="50" height="80"
        fill="transparent" data-action="enter-building" />
  <circle id="hotspot-item" cx="150" cy="380" r="20"
          fill="transparent" data-action="pick-up-key" />
  <polygon id="hotspot-npc" points="500,300 530,300 530,370 500,370"
           fill="transparent" data-action="talk-to-npc" />
</g>
```

```js
// Attach interaction handlers
document.querySelectorAll("#hotspot-layer > *").forEach(hotspot => {
  hotspot.addEventListener("click", (e) => {
    const action = e.target.dataset.action;
    handleAction(action);
  });

  // Visual feedback on hover
  hotspot.addEventListener("mouseenter", (e) => {
    const targetId = e.target.id.replace("hotspot-", "");
    gsap.to(`#${targetId}`, {
      filter: "brightness(1.2)",
      duration: 0.2
    });
  });

  hotspot.addEventListener("mouseleave", (e) => {
    const targetId = e.target.id.replace("hotspot-", "");
    gsap.to(`#${targetId}`, {
      filter: "brightness(1)",
      duration: 0.2
    });
  });
});
```

---

## Group Hierarchy for Complex Scenes

### Recommended Group Structure

```
<svg>
  ├── <defs>              Reusable definitions (gradients, patterns, clipPaths, filters)
  │
  ├── <g id="bg-layer">   BACKGROUND
  │   ├── <g id="bg-sky">
  │   ├── <g id="bg-celestial">    (sun, moon, stars)
  │   ├── <g id="bg-atmosphere">   (clouds, aurora)
  │   ├── <g id="bg-far">          (distant landscape)
  │   └── <g id="bg-mid">          (mid-distance landscape)
  │
  ├── <g id="mg-layer">   MIDGROUND
  │   ├── <g id="mg-environment">  (ground, platforms, structures)
  │   ├── <g id="mg-props">        (objects, furniture, items)
  │   ├── <g id="mg-npcs">         (non-player characters)
  │   └── <g id="mg-player">       (player character)
  │
  ├── <g id="fg-layer">   FOREGROUND
  │   ├── <g id="fg-framing">      (overlapping foliage, columns)
  │   └── <g id="fg-particles">    (dust, snow, rain, leaves)
  │
  ├── <g id="fx-layer">   EFFECTS
  │   ├── <g id="fx-lighting">     (light rays, shadows, glow)
  │   └── <g id="fx-weather">      (rain overlay, fog)
  │
  └── <g id="ui-layer">   UI / HUD
      ├── <g id="ui-dialogue">     (speech bubbles, text)
      ├── <g id="ui-hud">          (score, health, inventory)
      └── <g id="ui-controls">     (buttons, menus)
```

### Why This Structure Matters

1. **Animation targeting:** You can animate an entire layer at once (`gsap.to("#bg-layer", ...)`) or individual elements within it.

2. **Visibility control:** Hide/show entire sections (`gsap.to("#ui-dialogue", { opacity: 0 })`).

3. **Transform grouping:** Moving `#mg-player` moves the entire character including all sub-groups.

4. **Render order:** The visual stacking is explicit and matches the intended depth.

5. **Debugging:** Easy to inspect and identify any element in dev tools.

---

## Example: Complete Scene Layer Breakdown

**Scene: "Forest Clearing at Dusk"**

```svg
<svg viewBox="0 0 800 500">
  <defs>
    <linearGradient id="dusk-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2C3E50" />
      <stop offset="50%" stop-color="#E67E22" />
      <stop offset="100%" stop-color="#F39C12" />
    </linearGradient>
    <radialGradient id="glow">
      <stop offset="0%" stop-color="#F9E79F" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#F9E79F" stop-opacity="0" />
    </radialGradient>
  </defs>

  <!-- BG: Sky and celestial -->
  <g id="bg-layer">
    <rect id="bg-sky" fill="url(#dusk-sky)" width="800" height="500" />
    <circle id="bg-sun" cx="600" cy="300" r="30" fill="#F9E79F" />
    <g id="bg-stars" opacity="0.3">
      <circle cx="100" cy="50" r="1.5" fill="white" />
      <circle cx="250" cy="30" r="1" fill="white" />
      <circle cx="400" cy="60" r="1.5" fill="white" />
    </g>
    <path id="bg-distant-trees"
          d="M 0,350 L 50,280 L 80,340 L 130,260 L 180,330 L 250,240
             L 310,320 L 380,270 L 440,340 L 520,250 L 580,310
             L 650,260 L 720,330 L 800,280 L 800,500 L 0,500 Z"
          fill="#2D4A22" opacity="0.6" />
  </g>

  <!-- MG: Clearing and characters -->
  <g id="mg-layer">
    <path id="mg-ground"
          d="M 0,400 Q 200,380 400,395 Q 600,390 800,400 L 800,500 L 0,500 Z"
          fill="#4A6741" />

    <!-- Left tree -->
    <g id="mg-tree-left">
      <rect x="50" y="250" width="20" height="150" fill="#5D4037" rx="4" />
      <circle cx="60" cy="220" r="50" fill="#2E7D32" />
      <circle cx="30" cy="240" r="35" fill="#388E3C" />
      <circle cx="85" cy="235" r="40" fill="#2E7D32" />
    </g>

    <!-- Right tree -->
    <g id="mg-tree-right">
      <rect x="680" y="260" width="18" height="140" fill="#5D4037" rx="4" />
      <circle cx="689" cy="230" r="45" fill="#2E7D32" />
      <circle cx="660" cy="250" r="35" fill="#388E3C" />
    </g>

    <!-- Campfire prop -->
    <g id="mg-campfire">
      <polygon points="370,420 380,395 390,420" fill="#F39C12" />
      <polygon points="375,418 383,390 391,418" fill="#E74C3C" />
      <ellipse cx="380" cy="425" rx="20" ry="5" fill="#5D4037" />
    </g>

    <!-- Character -->
    <g id="mg-character">
      <!-- character SVG -->
    </g>
  </g>

  <!-- FG: Framing elements -->
  <g id="fg-layer">
    <g id="fg-grass-left">
      <path d="M 0,480 Q 5,460 10,480 Q 15,455 20,480 Q 25,458 30,480 Q 35,462 40,480"
            stroke="#2E7D32" stroke-width="2" fill="none" />
    </g>
    <g id="fg-grass-right">
      <path d="M 760,475 Q 765,455 770,475 Q 775,450 780,475 Q 785,458 790,475 Q 795,460 800,475"
            stroke="#2E7D32" stroke-width="2" fill="none" />
    </g>
    <g id="fg-fireflies">
      <circle class="firefly" cx="200" cy="350" r="2" fill="#F9E79F" opacity="0" />
      <circle class="firefly" cx="500" cy="320" r="1.5" fill="#F9E79F" opacity="0" />
      <circle class="firefly" cx="350" cy="370" r="2" fill="#F9E79F" opacity="0" />
    </g>
  </g>

  <!-- FX: Lighting and atmosphere -->
  <g id="fx-layer">
    <circle id="fx-fire-glow" cx="380" cy="400" r="80"
            fill="url(#glow)" opacity="0.5" />
  </g>

  <!-- UI: Dialogue and controls -->
  <g id="ui-layer">
    <!-- dialogue boxes, buttons rendered here -->
  </g>
</svg>
```

**Animating this scene:**

```js
// Stars fade in as sky darkens
gsap.to("#bg-stars", { opacity: 1, duration: 5, ease: "power1.in" });

// Sun sets
gsap.to("#bg-sun", { y: 80, opacity: 0, duration: 8, ease: "power1.in" });

// Campfire flicker
gsap.to("#mg-campfire polygon", {
  scaleY: () => 0.85 + Math.random() * 0.3,
  scaleX: () => 0.9 + Math.random() * 0.2,
  duration: 0.15,
  repeat: -1,
  repeatRefresh: true,
  transformOrigin: "center bottom"
});

// Fire glow pulses
gsap.to("#fx-fire-glow", {
  opacity: 0.7,
  scale: 1.05,
  duration: 0.8,
  ease: "sine.inOut",
  yoyo: true,
  repeat: -1
});

// Fireflies blink
gsap.to(".firefly", {
  opacity: 0.9,
  duration: 1.5,
  ease: "sine.inOut",
  yoyo: true,
  repeat: -1,
  stagger: { each: 0.7, repeat: -1 }
});

// Grass sways in foreground
gsap.to("#fg-grass-left, #fg-grass-right", {
  skewX: 3,
  duration: 2,
  ease: "sine.inOut",
  yoyo: true,
  repeat: -1
});
```
