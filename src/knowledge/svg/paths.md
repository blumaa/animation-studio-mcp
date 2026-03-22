---
lastUpdated: 2026-03-22
category: svg
---

# SVG Path Commands Reference

## Command Overview

All path data lives in the `d` attribute of a `<path>` element. Commands use single-letter codes followed by coordinate parameters.

- **Uppercase** commands use **absolute** coordinates (relative to the SVG origin)
- **Lowercase** commands use **relative** coordinates (relative to the current point)

```xml
<path d="M 10 20 L 100 20 L 100 80 Z" fill="blue"/>
```

| Command | Name | Parameters | Description |
|---|---|---|---|
| `M` / `m` | MoveTo | `x y` | Move to a point (start new subpath) |
| `L` / `l` | LineTo | `x y` | Draw line to point |
| `H` / `h` | Horizontal LineTo | `x` | Draw horizontal line |
| `V` / `v` | Vertical LineTo | `y` | Draw vertical line |
| `C` / `c` | Cubic Bezier | `x1 y1 x2 y2 x y` | Cubic curve to point |
| `S` / `s` | Smooth Cubic | `x2 y2 x y` | Smooth cubic curve (reflects previous control point) |
| `Q` / `q` | Quadratic Bezier | `x1 y1 x y` | Quadratic curve to point |
| `T` / `t` | Smooth Quadratic | `x y` | Smooth quadratic curve (reflects previous control point) |
| `A` / `a` | Arc | `rx ry rotation large-arc sweep x y` | Elliptical arc to point |
| `Z` / `z` | ClosePath | (none) | Close path (line back to last M) |

---

## Move and Line Commands

### M — MoveTo

Starts a new subpath. The first command in a path must be `M`.

```xml
<!-- Multiple subpaths (separate shapes in one path) -->
<path d="M 10 10 L 50 10 L 50 50 Z
         M 70 10 L 110 10 L 110 50 Z" fill="navy"/>
```

After `M`, subsequent coordinate pairs are treated as implicit `L` (LineTo) commands:

```xml
<!-- These are equivalent: -->
<path d="M 10 10 L 50 10 L 50 50"/>
<path d="M 10 10 50 10 50 50"/>
```

### L — LineTo

```xml
<path d="M 10 80 L 50 10 L 90 80" fill="none" stroke="black"/>
```

### H — Horizontal LineTo

```xml
<path d="M 10 50 H 200" stroke="black"/>
<!-- Draws a horizontal line from (10,50) to (200,50) -->
```

### V — Vertical LineTo

```xml
<path d="M 50 10 V 200" stroke="black"/>
<!-- Draws a vertical line from (50,10) to (50,200) -->
```

### Z — ClosePath

Draws a straight line from the current point back to the starting point of the current subpath (the most recent `M`).

```xml
<path d="M 10 10 L 100 10 L 100 80 Z" fill="lightblue"/>
<!-- Triangle: the Z closes back to (10,10) -->
```

---

## Cubic Bezier Curves (C, S)

### C — Cubic Bezier

```
C x1 y1, x2 y2, x y
```

- `(x1, y1)` — first control point (influences curve near the start)
- `(x2, y2)` — second control point (influences curve near the end)
- `(x, y)` — endpoint

```xml
<path d="M 10 80 C 40 10, 65 10, 95 80" fill="none" stroke="black" stroke-width="2"/>
<!--
  Start: (10, 80)
  Control 1: (40, 10)  — pulls the curve up-left near the start
  Control 2: (65, 10)  — pulls the curve up-right near the end
  End: (95, 80)
-->
```

Visual intuition: The curve starts heading toward control point 1 and arrives from the direction of control point 2. The curve does not pass through the control points.

```
    CP1 (40,10)    CP2 (65,10)
        *              *
       /                \
      /                  \
     /                    \
    *                      *
 Start (10,80)          End (95,80)
```

### S — Smooth Cubic Bezier

```
S x2 y2, x y
```

The first control point is automatically reflected from the previous curve's second control point. This creates smooth connections between cubic curves.

```xml
<path d="M 10 80
         C 40 10, 65 10, 95 80
         S 150 150, 180 80"
  fill="none" stroke="black" stroke-width="2"/>
<!--
  The S command's first control point is the reflection of (65,10)
  across the point (95,80), which is (125, 150)
-->
```

Use `S` for smooth, flowing curves with multiple segments:

```xml
<!-- Wavy line -->
<path d="M 0 50 C 20 0, 40 0, 60 50 S 100 100, 120 50 S 160 0, 180 50"
  fill="none" stroke="blue" stroke-width="2"/>
```

---

## Quadratic Bezier Curves (Q, T)

### Q — Quadratic Bezier

```
Q x1 y1, x y
```

Simpler than cubic: only one control point.

- `(x1, y1)` — control point
- `(x, y)` — endpoint

```xml
<path d="M 10 80 Q 52 10, 95 80" fill="none" stroke="red" stroke-width="2"/>
```

Quadratic curves are symmetric around the control point. Less flexible than cubic but simpler for basic curves.

### T — Smooth Quadratic Bezier

```
T x y
```

Reflects the previous quadratic control point, similar to `S` for cubic curves.

```xml
<path d="M 10 80 Q 52 10, 95 80 T 180 80" fill="none" stroke="red" stroke-width="2"/>
```

---

## Arc Command (A)

The most complex command, with 7 parameters:

```
A rx ry x-rotation large-arc-flag sweep-flag x y
```

| Parameter | Description |
|---|---|
| `rx` | Horizontal radius of the ellipse |
| `ry` | Vertical radius of the ellipse |
| `x-rotation` | Rotation of the ellipse in degrees |
| `x-rotation` | Rotation of the ellipse's x-axis (degrees) |
| `large-arc-flag` | `0` = smaller arc, `1` = larger arc |
| `sweep-flag` | `0` = counter-clockwise, `1` = clockwise |
| `x y` | Endpoint of the arc |

### Understanding the Flags

Given two points and an ellipse size, there are 4 possible arcs. The two flags select which one:

```xml
<!-- All four arcs between the same two points -->
<!-- large-arc=0, sweep=0 -->
<path d="M 80 80 A 45 45 0 0 0 125 125" fill="none" stroke="red"/>

<!-- large-arc=0, sweep=1 -->
<path d="M 80 80 A 45 45 0 0 1 125 125" fill="none" stroke="blue"/>

<!-- large-arc=1, sweep=0 -->
<path d="M 80 80 A 45 45 0 1 0 125 125" fill="none" stroke="green"/>

<!-- large-arc=1, sweep=1 -->
<path d="M 80 80 A 45 45 0 1 1 125 125" fill="none" stroke="purple"/>
```

### Common Arc Patterns

```xml
<!-- Semicircle (half circle, radius 50) -->
<path d="M 50 100 A 50 50 0 1 1 150 100" fill="none" stroke="black"/>

<!-- Full circle using two arcs -->
<path d="M 100 50 A 50 50 0 1 1 100 150 A 50 50 0 1 1 100 50" fill="lightblue"/>

<!-- Pie slice (30-degree wedge) -->
<path d="M 100 100 L 150 100 A 50 50 0 0 1 143.3 125 Z" fill="orange"/>
```

### x-rotation Parameter

Rotates the ellipse axes. Only visible when `rx !== ry`.

```xml
<!-- Elliptical arc, no rotation -->
<path d="M 50 100 A 80 40 0 1 1 250 100" fill="none" stroke="black"/>

<!-- Same arc, ellipse rotated 30 degrees -->
<path d="M 50 100 A 80 40 30 1 1 250 100" fill="none" stroke="red"/>
```

---

## Constructing Common Shapes with Paths

### Rounded Rectangle (Custom Corner Radii)

```xml
<!-- 200x100 rectangle with 20px radius corners -->
<path d="M 30 10
         H 190 A 20 20 0 0 1 210 30
         V 90  A 20 20 0 0 1 190 110
         H 30  A 20 20 0 0 1 10 90
         V 30  A 20 20 0 0 1 30 10
         Z"
  fill="steelblue"/>

<!-- Different radius per corner (TL=10, TR=20, BR=30, BL=5) -->
<path d="M 20 10
         H 180 A 20 20 0 0 1 200 30
         V 70  A 30 30 0 0 1 170 100
         H 15  A 5 5 0 0 1 10 95
         V 20  A 10 10 0 0 1 20 10
         Z"
  fill="coral"/>
```

### Heart

```xml
<path d="M 100 180
         C 60 120, 0 100, 0 60
         C 0 20, 40 0, 70 20
         C 85 30, 95 45, 100 60
         C 105 45, 115 30, 130 20
         C 160 0, 200 20, 200 60
         C 200 100, 140 120, 100 180 Z"
  fill="crimson"/>
```

### Five-Pointed Star

```xml
<!-- Calculated points for a star centered at (100,100) with outer radius 80 -->
<path d="M 100 20
         L 117.6 61.8
         L 161.8 61.8
         L 127.1 88.2
         L 138.2 130.9
         L 100 105
         L 61.8 130.9
         L 72.9 88.2
         L 38.2 61.8
         L 82.4 61.8 Z"
  fill="gold" stroke="darkorange" stroke-width="2"/>
```

### Arrow (Right-Pointing)

```xml
<path d="M 10 40 L 10 20 L 80 20 L 80 5 L 110 30 L 80 55 L 80 40 Z"
  fill="#333"/>
```

### Speech Bubble

```xml
<path d="M 30 10 H 170 A 20 20 0 0 1 190 30
         V 80 A 20 20 0 0 1 170 100
         H 80 L 50 130 L 60 100
         H 30 A 20 20 0 0 1 10 80
         V 30 A 20 20 0 0 1 30 10 Z"
  fill="white" stroke="#ccc" stroke-width="2"/>
```

### Donut / Ring

```xml
<!-- Two concentric circles with evenodd fill rule -->
<path d="M 100 20 A 80 80 0 1 1 100 180 A 80 80 0 1 1 100 20 Z
         M 100 50 A 50 50 0 1 0 100 150 A 50 50 0 1 0 100 50 Z"
  fill="teal" fill-rule="evenodd"/>
```

Note: The inner circle uses opposite sweep direction (0 vs 1) to create a hole with `evenodd`.

---

## Tips for Smooth, Organic Curves

### Use Relative Commands for Complex Shapes

Relative commands (`c`, `s`, `q`, `t`) make it easier to move and duplicate shapes since all coordinates are relative offsets:

```xml
<!-- Relative version — easy to move by just changing the M point -->
<path d="m 50 100 c 20 -50, 60 -50, 80 0 s 60 50, 80 0"/>
```

### Smooth Connections with S and T

When chaining curves, use `S` (smooth cubic) and `T` (smooth quadratic) to guarantee C1 continuity (smooth joins):

```xml
<!-- Smooth flowing wave using S commands -->
<path d="M 0 100
         C 30 50, 70 50, 100 100
         S 170 150, 200 100
         S 270 50, 300 100
         S 370 150, 400 100"
  fill="none" stroke="dodgerblue" stroke-width="3"/>
```

### Control Point Symmetry

For symmetrical curves, mirror control points across the axis of symmetry:

```xml
<!-- Symmetric arch -->
<path d="M 0 100 C 0 0, 200 0, 200 100" fill="none" stroke="black"/>
<!-- Control points (0,0) and (200,0) are symmetric across x=100 -->
```

### Break Complex Shapes into Subpaths

For complex illustrations, use multiple subpaths within a single `<path>`:

```xml
<path d="M 10 10 ... Z  M 50 50 ... Z  M 90 10 ... Z"/>
```

---

## Path Data Optimization

### Remove Unnecessary Whitespace

```xml
<!-- Verbose -->
<path d="M 10, 20 L 30, 40 L 50, 20 Z"/>

<!-- Optimized: commas and spaces between numbers are optional when unambiguous -->
<path d="M10 20L30 40 50 20Z"/>
```

### Use Relative Commands to Reduce Digits

```xml
<!-- Absolute (larger coordinate values) -->
<path d="M 350 200 L 360 210 L 370 200 L 360 190 Z"/>

<!-- Relative (smaller offset values) -->
<path d="M350 200l10 10 10-10-10-10z"/>
```

### Use H and V Instead of L

```xml
<!-- Before -->
<path d="M 10 50 L 200 50 L 200 150"/>

<!-- After -->
<path d="M10 50H200V150"/>
```

### Use S Instead of C When Chaining

```xml
<!-- Two full cubic commands -->
<path d="M0 50 C20 0,40 0,60 50 C80 100,100 100,120 50"/>

<!-- Smooth continuation (S auto-reflects the previous control point) -->
<path d="M0 50C20 0,40 0,60 50S100 100,120 50"/>
```

### Tools for Path Optimization

- SVGO (`svgo` npm package) — automated SVG optimization
- `getTotalLength()` with `pathLength` attribute to normalize lengths for animation:

```xml
<!-- Use pathLength to simplify dasharray calculations -->
<path d="M..." pathLength="100"
  stroke-dasharray="100" stroke-dashoffset="100">
  <animate attributeName="stroke-dashoffset" from="100" to="0" dur="2s"/>
</path>
```

The `pathLength` attribute tells the browser to treat the path as if it were 100 units long, regardless of actual length. This makes `stroke-dasharray` and `stroke-dashoffset` much easier to work with.
