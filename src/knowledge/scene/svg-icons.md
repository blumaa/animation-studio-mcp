---
lastUpdated: 2026-03-23
category: scene
---

# SVG Icons — Emoji Replacements

Never use emoji characters in SVG `<text>` elements — they won't render in resvg or many SVG renderers. Use these SVG icon paths instead. Each icon is a small `<g>` element designed to be placed at ~16x16px scale.

---

## Sun

Circle with 8 short ray lines radiating outward.

```svg
<g id="icon-sun">
  <circle cx="8" cy="8" r="4" fill="#FFD700" />
  <g stroke="#FFD700" stroke-width="1.5" stroke-linecap="round">
    <line x1="8" y1="0" x2="8" y2="2" />
    <line x1="8" y1="14" x2="8" y2="16" />
    <line x1="0" y1="8" x2="2" y2="8" />
    <line x1="14" y1="8" x2="16" y2="8" />
    <line x1="2.3" y1="2.3" x2="3.7" y2="3.7" />
    <line x1="12.3" y1="12.3" x2="13.7" y2="13.7" />
    <line x1="2.3" y1="13.7" x2="3.7" y2="12.3" />
    <line x1="12.3" y1="3.7" x2="13.7" y2="2.3" />
  </g>
</g>
```

## Moon

Crescent shape using two overlapping circles.

```svg
<g id="icon-moon">
  <circle cx="8" cy="8" r="6" fill="#F0E68C" />
  <circle cx="11" cy="6" r="5" fill="#1a1a2e" />
</g>
```

> Set the second circle's fill to match your background color to create the crescent cutout.

## Rain Cloud

Cloud shape with 3 rain drop lines below.

```svg
<g id="icon-rain-cloud">
  <path d="M4 10 Q4 7 6.5 7 Q6.5 4 9 4 Q12 4 12 7 Q14 7 14 9.5 Q14 11 12 11 L5 11 Q3 11 3 9.5 Z" fill="#B0C4DE" />
  <g stroke="#4A90D9" stroke-width="1.2" stroke-linecap="round">
    <line x1="6" y1="12.5" x2="5" y2="15" />
    <line x1="9" y1="12.5" x2="8" y2="15" />
    <line x1="12" y1="12.5" x2="11" y2="15" />
  </g>
</g>
```

## Snowflake

Three crossed lines with small branches at the tips.

```svg
<g id="icon-snowflake" stroke="#87CEEB" stroke-width="1.2" stroke-linecap="round" fill="none">
  <line x1="8" y1="1" x2="8" y2="15" />
  <line x1="2" y1="4.5" x2="14" y2="11.5" />
  <line x1="2" y1="11.5" x2="14" y2="4.5" />
  <line x1="8" y1="1" x2="6.5" y2="3" />
  <line x1="8" y1="1" x2="9.5" y2="3" />
  <line x1="8" y1="15" x2="6.5" y2="13" />
  <line x1="8" y1="15" x2="9.5" y2="13" />
  <line x1="2" y1="4.5" x2="4" y2="4.5" />
  <line x1="14" y1="11.5" x2="12" y2="11.5" />
  <line x1="2" y1="11.5" x2="4" y2="11.5" />
  <line x1="14" y1="4.5" x2="12" y2="4.5" />
</g>
```

## Star

5-pointed star path.

```svg
<g id="icon-star">
  <path d="M8 1 L10 6 L15 6.5 L11 10 L12.5 15 L8 12 L3.5 15 L5 10 L1 6.5 L6 6 Z" fill="#FFD700" />
</g>
```

## Heart

Heart shape path.

```svg
<g id="icon-heart">
  <path d="M8 14 Q8 14 3 9 Q0 6 2.5 3.5 Q4 2 6 3 Q8 5 8 5 Q8 5 10 3 Q12 2 13.5 3.5 Q16 6 13 9 Q8 14 8 14 Z" fill="#E74C3C" />
</g>
```

## Play

Right-pointing triangle.

```svg
<g id="icon-play">
  <path d="M4 2 L14 8 L4 14 Z" fill="#FFFFFF" />
</g>
```

## Pause

Two vertical bars.

```svg
<g id="icon-pause">
  <rect x="3" y="2" width="3.5" height="12" rx="1" fill="#FFFFFF" />
  <rect x="9.5" y="2" width="3.5" height="12" rx="1" fill="#FFFFFF" />
</g>
```

## Arrow Right

Chevron pointing right.

```svg
<g id="icon-arrow-right" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">
  <polyline points="5,2 13,8 5,14" />
</g>
```

## Arrow Left

Chevron pointing left.

```svg
<g id="icon-arrow-left" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">
  <polyline points="11,2 3,8 11,14" />
</g>
```

## Plus

Cross shape.

```svg
<g id="icon-plus" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round">
  <line x1="8" y1="2" x2="8" y2="14" />
  <line x1="2" y1="8" x2="14" y2="8" />
</g>
```

## Minus

Horizontal line.

```svg
<g id="icon-minus" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round">
  <line x1="2" y1="8" x2="14" y2="8" />
</g>
```

## Check

Checkmark path.

```svg
<g id="icon-check" stroke="#2ECC71" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
  <polyline points="2,9 6,13 14,3" />
</g>
```

## Cross / X

X shape.

```svg
<g id="icon-cross" stroke="#E74C3C" stroke-width="2.5" stroke-linecap="round">
  <line x1="3" y1="3" x2="13" y2="13" />
  <line x1="13" y1="3" x2="3" y2="13" />
</g>
```

## Music Note

Single eighth note.

```svg
<g id="icon-music-note">
  <path d="M6 3 L6 11" stroke="#FFFFFF" stroke-width="1.5" fill="none" />
  <ellipse cx="4.5" cy="12" rx="2.5" ry="2" fill="#FFFFFF" />
  <path d="M6 3 Q10 1 12 3 Q14 5 10 5 L6 5" fill="#FFFFFF" />
</g>
```

## Fire

Flame shape.

```svg
<g id="icon-fire">
  <path d="M8 1 Q12 5 12 9 Q12 13 8 15 Q4 13 4 9 Q4 5 8 1 Z" fill="#FF6B35" />
  <path d="M8 6 Q10 8 10 10.5 Q10 13 8 14 Q6 13 6 10.5 Q6 8 8 6 Z" fill="#FFD700" />
</g>
```

---

## Usage Example

Place an icon inside a button by wrapping it in a positioned `<g>` with `transform`:

```svg
<g id="btn-day" cursor="pointer">
  <rect x="0" y="0" width="100" height="30" rx="5" fill="#5A8A40" />
  <g transform="translate(12, 7) scale(1)">
    <!-- sun icon -->
    <circle cx="8" cy="8" r="4" fill="#FFD700" />
    <g stroke="#FFD700" stroke-width="1.5" stroke-linecap="round">
      <line x1="8" y1="0" x2="8" y2="2" />
      <line x1="8" y1="14" x2="8" y2="16" />
      <line x1="0" y1="8" x2="2" y2="8" />
      <line x1="14" y1="8" x2="16" y2="8" />
      <line x1="2.3" y1="2.3" x2="3.7" y2="3.7" />
      <line x1="12.3" y1="12.3" x2="13.7" y2="13.7" />
      <line x1="2.3" y1="13.7" x2="3.7" y2="12.3" />
      <line x1="12.3" y1="3.7" x2="13.7" y2="2.3" />
    </g>
  </g>
  <text x="35" y="20" font-size="12" fill="white">Day</text>
</g>
```

To scale an icon up or down, adjust the `scale()` value. For example, `scale(1.5)` gives a 24x24 icon, `scale(0.75)` gives a 12x12 icon.

To recolor a stroke-based icon, override the `stroke` attribute. To recolor a fill-based icon, override `fill`.
