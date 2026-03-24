---
lastUpdated: 2026-03-22
category: scene
---

# SVG Scene Composition Fundamentals

How to position characters, objects, and backgrounds in SVG coordinate space to create believable scenes. This is the missing link between knowing WHAT to draw and knowing WHERE to place it.

---

## The SVG Coordinate System

SVG coordinates start at (0,0) in the **top-left corner**. X increases to the right, Y increases **downward** (opposite of math graphing).

```
(0,0) ──────────────────────── (width, 0)
  │                                │
  │   Y increases DOWNWARD         │
  │                                │
  │          (x, y)                │
  │            ●                   │
  │                                │
(0, height) ─────────────── (width, height)
```

**Key implication:** "higher on screen" = smaller Y value. "Lower on screen" = larger Y value. Objects placed at the bottom of the scene have large Y values.

---

## ViewBox Zones — The Scene Grid

For a standard viewBox of `0 0 500 400`, divide the space into functional zones:

```
 viewBox: 0 0 500 400

 ┌─────────────────────────────────────┐ y=0
 │           SKY / CEILING              │
 │         Speech bubbles go here       │
 │                                      │ y=80
 ├──────────────────────────────────────┤
 │        UPPER SCENE                   │
 │    Character heads, wall details     │
 │                                      │ y=180
 ├──────────────────────────────────────┤
 │        MID SCENE                     │
 │   Character torsos, table surface    │
 │   Props on tables, hands, arms       │ y=260
 ├──────────────────────────────────────┤
 │        LOWER SCENE                   │
 │   Table front, chair backs           │
 │   Below-table area                   │ y=340
 ├──────────────────────────────────────┤
 │        GROUND / FLOOR                │
 │   Feet, shadows, floor details       │
 └─────────────────────────────────────┘ y=400
```

### Zone Y-Coordinates (for 500×400 viewBox)

| Zone | Y Range | What goes here |
|------|---------|---------------|
| Sky/Ceiling | 0–80 | Speech bubbles, ceiling, sky |
| Upper Scene | 80–180 | Character heads (center of head ~y=120) |
| Mid Scene | 180–260 | Torsos, table surface (~y=240), arms, props |
| Lower Scene | 260–340 | Table front face, below-table space |
| Ground/Floor | 340–400 | Feet, floor, shadows |

---

## Common Scene Templates

### Template 1: Two Characters Seated at a Table (Side View)

The most common interior scene. Characters shown from **chest/shoulders up** with the table cutting across at mid-torso.

```
 ┌─────────────────────────────────────┐
 │  ┌─────────┐          WALL          │
 │  │ SPEECH  │     ┌──────────┐       │
 │  │ BUBBLE  │     │  WINDOW  │       │
 │  └──┬──────┘     └──────────┘       │
 │     │                               │
 │   ┌─┴──┐                  ┌─────┐   │
 │   │HEAD│                  │HEAD │   │
 │   │  A │                  │  B  │   │
 │   └────┘                  └─────┘   │
 │   ┌────┐                  ┌─────┐   │
 │   │BODY│    ☕      ☕    │BODY │   │
 │===│====│=== TABLE ========│=====│===│ ← y≈240
 │   │    │                  │     │   │
 │   │TABLE FRONT FACE (solid color)   │
 │   │                                 │
 └─────────────────────────────────────┘
```

**Coordinate recipe (500×400 viewBox):**

```svg
<!-- Wall background -->
<rect x="0" y="0" width="500" height="400" fill="#F5E6C8" />

<!-- TABLE: horizontal band at y=240 -->
<rect x="20" y="235" width="460" height="10" fill="#A0724E"
      stroke="#2a2a2a" stroke-width="3" />
<!-- Table front face -->
<rect x="20" y="245" width="460" height="110" fill="#8B5E3C"
      stroke="#2a2a2a" stroke-width="3" />

<!-- CHARACTER A (left): head center at x=130, y=130 -->
<!-- Shoulders/torso: y=170 to y=240 (hidden by table below y=240) -->
<g id="character-a">
  <!-- Torso (will be partially hidden behind table) -->
  <ellipse cx="130" cy="210" rx="40" ry="45" fill="#3D405B"
           stroke="#2a2a2a" stroke-width="3" />
  <!-- Head -->
  <ellipse cx="130" cy="120" rx="45" ry="50" fill="#D4A574"
           stroke="#2a2a2a" stroke-width="3" />
  <!-- ... eyes, nose, mouth, hair ... -->
</g>

<!-- CHARACTER B (right): head center at x=370, y=130 -->
<g id="character-b">
  <ellipse cx="370" cy="210" rx="38" ry="42" fill="#7B68AE"
           stroke="#2a2a2a" stroke-width="3" />
  <circle cx="370" cy="120" r="42" fill="#D4A574"
          stroke="#2a2a2a" stroke-width="3" />
</g>

<!-- Objects ON the table (y slightly above 235) -->
<g id="coffee-mug" transform="translate(230, 205)">
  <rect x="-8" y="0" width="16" height="22" rx="3" fill="#E8E0D0"
        stroke="#2a2a2a" stroke-width="2" />
</g>

<!-- Speech bubble (upper portion, y=10 to y=80) -->
<g id="speech-bubble">
  <rect x="30" y="10" width="180" height="70" rx="15" fill="white"
        stroke="#2a2a2a" stroke-width="2.5" />
  <!-- Tail pointing to character A -->
  <polygon points="100,80 120,105 115,80" fill="white"
           stroke="#2a2a2a" stroke-width="2.5" />
  <!-- Cover the tail-bubble junction -->
  <line x1="101" y1="80" x2="114" y2="80" stroke="white" stroke-width="3" />
</g>
```

**Key principles:**
- Table surface at **y≈235–245** divides characters into visible (above) and hidden (below)
- Character head centers at **y≈120** (upper scene zone)
- Character torsos extend from **y≈170 to y≈250** — the table naturally hides the lower portion
- Objects on the table sit at **y≈205–230** (just above the table surface)
- Speech bubbles in the **y=10–90** range (sky/ceiling zone)
- The table's front face fills the lower scene, eliminating need to draw legs, chairs, laps

### Template 2: Character Standing in a Room

Full-body character in an interior space.

```
 ┌─────────────────────────────────────┐
 │              WALL                    │
 │                        ┌──────┐     │
 │                        │WINDOW│     │
 │        ┌─────┐         └──────┘     │
 │        │HEAD │                      │
 │        └─────┘                      │
 │        ┌─────┐                      │
 │        │TORSO│          FURNITURE    │
 │        └──┬──┘                      │
 │        ┌──┴──┐                      │
 │        │LEGS │                      │
 │========│=====│=== FLOOR ============│ ← y≈320
 │        └─────┘                      │
 └─────────────────────────────────────┘
```

**Coordinate recipe (500×400 viewBox):**
- Floor line at **y≈320**
- Character feet touch the floor: foot bottom at **y≈320**
- For a character 200px tall: head top at **y≈120**, feet at **y≈320**
- Head center at **y≈145** (top of head at y≈120, head radius ~25px)

### Template 3: Outdoor Scene with Horizon

```
 ┌─────────────────────────────────────┐
 │              SKY                     │
 │          ☁         ☁               │
 │                                      │
 │──────────── HORIZON ────────────────│ ← y≈200
 │     🌳         CHARACTER    🌳     │
 │              ┌─────┐                │
 │              │     │                │
 │              └──┬──┘                │
 │=================│=== GROUND ========│
 └─────────────────────────────────────┘
```

**Coordinate recipe (500×400 viewBox):**
- Sky fills **y=0 to y=200**
- Horizon line at **y≈200** (middle of viewport)
- Ground fills **y=200 to y=400**
- Character stands ON the ground: feet at **y≈350**, head at **y≈200**
- Distant objects are smaller and placed closer to the horizon line (y≈200)
- Near objects are larger and placed closer to the bottom (y≈350+)

---

## Z-Order (Layering) in SVG

SVG has no z-index. **Source order determines layering**: elements declared later paint on top of earlier ones.

### Correct layering order (first = furthest back):

```svg
<svg>
  <g id="background">   <!-- 1. Furthest back: sky, walls -->
  <g id="far-props">    <!-- 2. Distant furniture, windows -->
  <g id="characters">   <!-- 3. Characters (middle layer) -->
  <g id="near-props">   <!-- 4. Things IN FRONT of characters (table surface) -->
  <g id="foreground">   <!-- 5. Closest: speech bubbles, effects -->
</svg>
```

### The Table Layering Trick

For "seated at table" scenes, use z-order to naturally hide character lower bodies:

```svg
<!-- 1. Character body (full body drawn, but lower half will be hidden) -->
<g id="character">
  <ellipse cx="130" cy="210" rx="40" ry="60" fill="#3D405B" />  <!-- torso -->
  <circle cx="130" cy="120" r="45" fill="#D4A574" />              <!-- head -->
</g>

<!-- 2. Table COVERS the lower part of the character -->
<g id="table">
  <rect x="20" y="235" width="460" height="10" fill="#A0724E" />  <!-- surface -->
  <rect x="20" y="245" width="460" height="120" fill="#8B5E3C" /> <!-- front face -->
</g>

<!-- Result: character appears to be sitting behind the table! -->
```

This is the same technique used in the cuckoo clock (bird behind door, door on top).

---

## Spatial Relationships — Where Objects Go

### Objects ON a Surface

Objects resting on a table/desk/shelf should have their **bottom edge at the surface Y coordinate**.

```
Table surface at y=240:
  ☕ Coffee mug: bottom at y=240, top at y=218 (22px tall)
     → mug rect: y=218, height=22
  📰 Newspaper: bottom at y=240, top at y=225 (15px tall)
     → paper rect: y=225, height=15
```

**Rule:** `object_y = table_y - object_height`

### Characters Behind Furniture

When a character is "behind" a table or desk:
- Draw the full character body
- Place the table/desk AFTER the character in SVG source order
- The table naturally covers the lower body
- Only the head, shoulders, and upper arms are visible

**Rule:** Character torso center Y should be **near or slightly below** the table surface Y.

### Speech Bubbles

- Place in the **upper 20%** of the panel (y=0 to y=80 for a 400px height)
- The bubble tail points **downward** toward the speaker's head
- The tail tip should point to approximately the speaker's mouth (head center Y + a few pixels)
- NEVER overlap the bubble body with any character's face

**Rule:** `bubble_bottom_y + tail_height < character_head_top_y`

```svg
<!-- Speech bubble with tail -->
<g id="speech-bubble">
  <!-- Bubble body -->
  <rect x="30" y="10" width="180" height="65" rx="15"
        fill="white" stroke="#2a2a2a" stroke-width="2.5" />
  <!-- Tail (triangle pointing to speaker at ~x=120, y=100) -->
  <polygon points="95,75 120,100 110,75"
           fill="white" stroke="#2a2a2a" stroke-width="2.5" />
  <!-- White line to hide tail-bubble border -->
  <line x1="96" y1="75" x2="109" y2="75"
        stroke="white" stroke-width="3" />
  <!-- Text -->
  <text x="45" y="35" font-size="12" fill="#2a2a2a">HELLO!</text>
</g>
```

---

## Character Placement Rules

### Two Characters Facing Each Other

Place characters at **~25% and ~75%** of the panel width:

```
Panel width: 500px
Character A center X: 500 × 0.25 = 125
Character B center X: 500 × 0.75 = 375
Gap between them: 250px (room for table props, speech gestures)
```

### Character Facing the Viewer

Center the character at **50%** width:

```
Character center X: 500 × 0.5 = 250
```

### Group of Three Characters

Space evenly at **20%, 50%, 80%**:

```
Character A: x = 100
Character B: x = 250
Character C: x = 400
```

---

## Depth and Perspective (Simplified)

For cartoon/comic style, full geometric perspective is usually unnecessary. Instead use these simple rules:

### Size = Distance

- **Near** characters: full size (head radius ~40-50px)
- **Far** characters: 60-70% size (head radius ~25-35px)
- **Very far** characters: 40-50% size

### Vertical Position = Distance

- **Near** objects: lower in the panel (larger Y values, ~y=300-350)
- **Far** objects: higher in the panel (smaller Y values, ~y=180-220)
- **Very far** objects: near the horizon line

### Overlap = Depth

Near objects overlap far objects. Use SVG source order to control this.

---

## Common Mistakes and Fixes

| Mistake | Why it happens | Fix |
|---------|---------------|-----|
| Characters "floating" above table | Body doesn't extend down to table Y | Extend torso ellipse so bottom reaches table surface Y |
| Speech bubble covers face | Bubble placed too low | Keep bubble body in y=0–80 zone, use tail to connect |
| Characters look like they're standing | Full body drawn above table line | Either crop at table, or use table-in-front z-order trick |
| Objects floating above table | Object Y doesn't touch table surface Y | Set object bottom edge = table surface Y |
| Everything same size (no depth) | No size variation between near/far | Scale far characters to 60-70% of near characters |
| Scene feels cramped | Characters too large for the viewport | Scale characters so heads are ~20% of viewport height |
| Proportions feel wrong | Head too small for cartoon style | For cartoon: head radius = 40-50px in a 400px height viewport |

---

## Quick Reference: Coordinate Cheat Sheet

For a **500×400** viewBox:

| Element | X | Y | Size |
|---------|---|---|------|
| Panel border | 2, 2 | — | 496×396 |
| Speech bubble | 30, 10 | — | ~180×65 |
| Character A head center | 130 | 120 | radius 42-48 |
| Character B head center | 370 | 120 | radius 38-45 |
| Character torso center | same X | 210 | rx=38-45, ry=42-50 |
| Table surface | 20, 235 | — | 460×10 |
| Table front face | 20, 245 | — | 460×110 |
| Objects on table | centered | 205-230 | varies |
| Window (on wall) | 340, 30 | — | 100×80 |
| Floor (if visible) | 0, 355 | — | 500×45 |

For a **800×600** viewBox, multiply all Y values by 1.5 and X values by 1.6.
