---
lastUpdated: 2026-03-23
category: scene
---

# SVG Reference Shapes — Props

Copy-paste-ready `<g>` elements for common scene props and objects. Each shape is centered around (0, 0) and ready to place with `transform="translate(x, y)"`. All shapes use `stroke="#2a2a2a"` for consistent outlines.

---

## Campfire

A campfire with logs, flames, and a warm glow circle. Use for nighttime scenes, camping, gathering spots.

**Size:** ~50px wide, ~50px tall

```xml
<g id="campfire" transform="translate(0, 0)">
  <!-- Glow -->
  <circle cx="0" cy="-5" r="30" fill="#FF990030" stroke="none"/>
  <circle cx="0" cy="-5" r="20" fill="#FF660025" stroke="none"/>
  <!-- Logs -->
  <rect x="-22" y="8" width="44" height="7" rx="3" fill="#8B6B42" stroke="#2a2a2a" stroke-width="2" transform="rotate(-10)"/>
  <rect x="-22" y="8" width="44" height="7" rx="3" fill="#7A5C35" stroke="#2a2a2a" stroke-width="2" transform="rotate(10)"/>
  <!-- Embers -->
  <ellipse cx="0" cy="10" rx="12" ry="4" fill="#CC3300" stroke="none"/>
  <!-- Flames -->
  <path d="M0,-5 Q-8,-20 -5,-30 Q0,-22 0,-30 Q0,-22 5,-30 Q8,-20 0,-5" fill="#FF6600" stroke="#2a2a2a" stroke-width="1.5"/>
  <path d="M0,-5 Q-5,-15 -3,-25 Q0,-18 3,-25 Q5,-15 0,-5" fill="#FFAA00" stroke="none"/>
  <path d="M0,-5 Q-2,-12 -1,-18 Q0,-14 1,-18 Q2,-12 0,-5" fill="#FFDD44" stroke="none"/>
  <!-- Sparks -->
  <circle cx="-6" cy="-28" r="1" fill="#FFAA00"/>
  <circle cx="4" cy="-32" r="1" fill="#FF6600"/>
  <circle cx="7" cy="-26" r="0.8" fill="#FFDD44"/>
</g>
```

---

## Tree (Deciduous)

A simple broadleaf tree with a rectangular trunk and round canopy. Use for parks, forests, backgrounds.

**Size:** ~40px wide, ~120px tall

```xml
<g id="tree-deciduous" transform="translate(0, 0)">
  <!-- Trunk -->
  <rect x="-5" y="10" width="10" height="50" rx="2" fill="#8B6B42" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Canopy -->
  <ellipse cx="0" cy="-15" rx="25" ry="30" fill="#4A7A30" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Canopy highlight -->
  <ellipse cx="-5" cy="-22" rx="14" ry="16" fill="#5A8A3A" stroke="none"/>
  <!-- Branch hints -->
  <line x1="0" y1="10" x2="-12" y2="-5" stroke="#7A5C35" stroke-width="3"/>
  <line x1="0" y1="15" x2="10" y2="0" stroke="#7A5C35" stroke-width="3"/>
</g>
```

---

## Tree (Pine / Conifer)

A layered triangle pine tree. Use for mountain scenes, winter landscapes, forests.

**Size:** ~30px wide, ~100px tall

```xml
<g id="tree-pine" transform="translate(0, 0)">
  <!-- Trunk -->
  <rect x="-4" y="20" width="8" height="30" rx="1" fill="#8B6B42" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Bottom layer -->
  <polygon points="-18,22 0,-5 18,22" fill="#4A7A30" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Middle layer -->
  <polygon points="-14,5 0,-22 14,5" fill="#4A7A30" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Top layer -->
  <polygon points="-10,-10 0,-38 10,-10" fill="#4A7A30" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Snow caps (optional, remove for summer) -->
  <!-- <polygon points="-8,-12 0,-38 8,-12" fill="#E8F0E8" stroke="none" opacity="0.4"/> -->
</g>
```

---

## Mushroom

A small red-capped mushroom with white dots. Use for forest floor detail, fairy-tale scenes, ground clutter.

**Size:** ~20px wide, ~22px tall

```xml
<g id="mushroom" transform="translate(0, 0)">
  <!-- Stem -->
  <rect x="-3" y="0" width="6" height="12" rx="2" fill="#F0E8D8" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Cap -->
  <ellipse cx="0" cy="-2" rx="12" ry="8" fill="#CC3333" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Dots -->
  <circle cx="-5" cy="-4" r="2" fill="#fff"/>
  <circle cx="3" cy="-6" r="1.5" fill="#fff"/>
  <circle cx="6" cy="-2" r="1.5" fill="#fff"/>
  <circle cx="-2" cy="-8" r="1.5" fill="#fff"/>
  <!-- Underside -->
  <path d="M-9,2 Q0,5 9,2" fill="none" stroke="#2a2a2a" stroke-width="1"/>
</g>
```

---

## Speech Bubble

A speech bubble with a tail pointing down-left. Use for dialogue, callouts, thought captions.

**Size:** ~150px wide, ~80px tall (including tail)

```xml
<g id="speech-bubble" transform="translate(0, 0)">
  <!-- Bubble -->
  <rect x="-75" y="-50" width="150" height="60" rx="15" fill="#fff" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Tail pointing down-left -->
  <polygon points="-40,10 -55,30 -25,10" fill="#fff" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Cover tail-border overlap -->
  <rect x="-39" y="6" width="13" height="6" fill="#fff" stroke="none"/>
</g>
```

---

## Wood-Bordered Panel

A decorative wood-framed panel. Use for signs, menus, storybook frames, UI overlays.

**Size:** ~140px wide, ~250px tall

```xml
<g id="wood-panel" transform="translate(0, 0)">
  <!-- Outer border -->
  <rect x="-70" y="-125" width="140" height="250" rx="8" fill="#7A5C35" stroke="#2a2a2a" stroke-width="3"/>
  <!-- Inner wood fill -->
  <rect x="-60" y="-115" width="120" height="230" rx="5" fill="#8B6B42" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Inner border detail -->
  <rect x="-54" y="-109" width="108" height="218" rx="4" fill="none" stroke="#A0845A" stroke-width="1.5"/>
  <!-- Wood grain lines -->
  <line x1="-50" y1="-80" x2="50" y2="-80" stroke="#7A5C35" stroke-width="0.5" opacity="0.5"/>
  <line x1="-50" y1="-30" x2="50" y2="-30" stroke="#7A5C35" stroke-width="0.5" opacity="0.5"/>
  <line x1="-50" y1="20" x2="50" y2="20" stroke="#7A5C35" stroke-width="0.5" opacity="0.5"/>
  <line x1="-50" y1="70" x2="50" y2="70" stroke="#7A5C35" stroke-width="0.5" opacity="0.5"/>
  <!-- Corner accents -->
  <circle cx="-55" cy="-110" r="3" fill="#A0845A" stroke="#2a2a2a" stroke-width="1"/>
  <circle cx="55" cy="-110" r="3" fill="#A0845A" stroke="#2a2a2a" stroke-width="1"/>
  <circle cx="-55" cy="110" r="3" fill="#A0845A" stroke="#2a2a2a" stroke-width="1"/>
  <circle cx="55" cy="110" r="3" fill="#A0845A" stroke="#2a2a2a" stroke-width="1"/>
</g>
```

---

## Coffee Mug

A small coffee mug with steam wisps. Use for cafe scenes, desk details, cozy vibes.

**Size:** ~20px wide (body), ~30px tall (with steam)

```xml
<g id="coffee-mug" transform="translate(0, 0)">
  <!-- Mug body -->
  <rect x="-8" y="-5" width="16" height="18" rx="2" fill="#E8E0D0" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Coffee surface -->
  <ellipse cx="0" cy="-3" rx="7" ry="2" fill="#6B3A1F" stroke="none"/>
  <!-- Handle -->
  <path d="M8,0 Q14,0 14,6 Q14,12 8,12" fill="none" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Base -->
  <ellipse cx="0" cy="13" rx="9" ry="2" fill="#D8D0C0" stroke="#2a2a2a" stroke-width="1.5"/>
  <!-- Steam wisps -->
  <path d="M-3,-8 Q-5,-15 -2,-20" fill="none" stroke="#CCCCCC" stroke-width="1.5" opacity="0.6"/>
  <path d="M2,-8 Q4,-16 1,-22" fill="none" stroke="#CCCCCC" stroke-width="1.5" opacity="0.5"/>
  <path d="M-1,-7 Q1,-14 -1,-18" fill="none" stroke="#CCCCCC" stroke-width="1.5" opacity="0.4"/>
</g>
```

---

## Phone in Hand

A smartphone held by a hand (visible from behind). Use for texting scenes, selfie moments, modern details.

**Size:** ~15px wide (phone), ~30px tall

```xml
<g id="phone-in-hand" transform="translate(0, 0)">
  <!-- Hand (behind phone) -->
  <ellipse cx="0" cy="8" rx="10" ry="12" fill="#D4A574" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Thumb -->
  <ellipse cx="-9" cy="0" rx="4" ry="6" fill="#D4A574" stroke="#2a2a2a" stroke-width="1.5"/>
  <!-- Phone body -->
  <rect x="-7" y="-14" width="14" height="26" rx="2" fill="#333" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Screen -->
  <rect x="-5" y="-11" width="10" height="20" rx="1" fill="#6BB3D9" stroke="none"/>
  <!-- Screen glare -->
  <rect x="-4" y="-10" width="4" height="6" rx="1" fill="#8ECDE8" opacity="0.4" stroke="none"/>
  <!-- Fingers wrapping around -->
  <rect x="5" y="-4" width="5" height="7" rx="2" fill="#D4A574" stroke="#2a2a2a" stroke-width="1.5"/>
  <rect x="5" y="4" width="5" height="7" rx="2" fill="#D4A574" stroke="#2a2a2a" stroke-width="1.5"/>
</g>
```
