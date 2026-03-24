---
lastUpdated: 2026-03-23
category: scene
---

# SVG Reference Shapes — Characters

Copy-paste-ready `<g>` elements for character shapes. Each shape is centered around (0, 0) and ready to place with `transform="translate(x, y)"`. All shapes use `stroke="#2a2a2a"` for consistent outlines.

---

## Fox (Sitting)

A small seated fox facing right. Use for woodland scenes, idle characters, or cozy campfire companions.

**Size:** ~60px wide, ~50px tall

```xml
<g id="fox-sitting" transform="translate(0, 0)">
  <!-- Body -->
  <ellipse cx="0" cy="5" rx="20" ry="15" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Tail -->
  <path d="M-18,5 Q-35,-15 -25,-25 Q-20,-20 -15,0" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <path d="M-25,-25 Q-22,-22 -20,-18" fill="#fff" stroke="none"/>
  <ellipse cx="-26" cy="-23" rx="4" ry="5" fill="#fff" stroke="none"/>
  <!-- Head -->
  <circle cx="18" cy="-10" r="12" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Ears -->
  <polygon points="11,-20 15,-32 20,-20" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <polygon points="20,-20 24,-32 28,-20" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <polygon points="13,-22 15,-29 18,-22" fill="#E8A070" stroke="none"/>
  <polygon points="22,-22 24,-29 26,-22" fill="#E8A070" stroke="none"/>
  <!-- Snout -->
  <ellipse cx="24" cy="-7" rx="6" ry="5" fill="#fff" stroke="#2a2a2a" stroke-width="2"/>
  <ellipse cx="26" cy="-8" rx="2" ry="1.5" fill="#2a2a2a" stroke="none"/>
  <!-- Eyes -->
  <circle cx="14" cy="-12" r="2" fill="#2a2a2a"/>
  <circle cx="22" cy="-12" r="2" fill="#2a2a2a"/>
  <!-- Front paws -->
  <ellipse cx="10" cy="18" rx="5" ry="3" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <ellipse cx="0" cy="18" rx="5" ry="3" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
</g>
```

---

## Fox (Standing)

A side-view fox with four legs visible. Use for walking/trotting animations or active woodland scenes.

**Size:** ~70px wide, ~55px tall

```xml
<g id="fox-standing" transform="translate(0, 0)">
  <!-- Body -->
  <ellipse cx="0" cy="0" rx="25" ry="12" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Tail -->
  <path d="M-24,0 Q-40,-20 -30,-28 Q-25,-22 -20,-5" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <ellipse cx="-31" cy="-26" rx="4" ry="5" fill="#fff" stroke="none"/>
  <!-- Head -->
  <ellipse cx="28" cy="-8" rx="12" ry="10" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Ears -->
  <polygon points="22,-16 25,-28 29,-16" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <polygon points="29,-16 32,-28 36,-16" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <polygon points="24,-18 25,-25 27,-18" fill="#E8A070" stroke="none"/>
  <polygon points="31,-18 32,-25 34,-18" fill="#E8A070" stroke="none"/>
  <!-- Snout -->
  <ellipse cx="36" cy="-5" rx="7" ry="5" fill="#fff" stroke="#2a2a2a" stroke-width="2"/>
  <ellipse cx="39" cy="-6" rx="2" ry="1.5" fill="#2a2a2a" stroke="none"/>
  <!-- Eyes -->
  <circle cx="26" cy="-10" r="2" fill="#2a2a2a"/>
  <circle cx="33" cy="-10" r="2" fill="#2a2a2a"/>
  <!-- Legs (back pair slightly offset) -->
  <rect x="-14" y="10" width="6" height="18" rx="2" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <rect x="-6" y="10" width="6" height="18" rx="2" fill="#C46A3E" stroke="#2a2a2a" stroke-width="2"/>
  <rect x="8" y="10" width="6" height="18" rx="2" fill="#D4784A" stroke="#2a2a2a" stroke-width="2"/>
  <rect x="16" y="10" width="6" height="18" rx="2" fill="#C46A3E" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Paws -->
  <ellipse cx="-11" cy="28" rx="4" ry="2.5" fill="#2a2a2a" stroke="none"/>
  <ellipse cx="-3" cy="28" rx="4" ry="2.5" fill="#2a2a2a" stroke="none"/>
  <ellipse cx="11" cy="28" rx="4" ry="2.5" fill="#2a2a2a" stroke="none"/>
  <ellipse cx="19" cy="28" rx="4" ry="2.5" fill="#2a2a2a" stroke="none"/>
</g>
```

---

## Bird (Perched)

A small round bird sitting on a branch. Use for tree decorations, idle wildlife, background detail.

**Size:** ~40px wide, ~35px tall

```xml
<g id="bird-perched" transform="translate(0, 0)">
  <!-- Branch -->
  <rect x="-20" y="10" width="40" height="5" rx="2" fill="#8B6B42" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Body -->
  <ellipse cx="0" cy="0" rx="10" ry="9" fill="#6BB3D9" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Wing -->
  <ellipse cx="-4" cy="2" rx="7" ry="5" fill="#5599BB" stroke="#2a2a2a" stroke-width="1.5"/>
  <!-- Head -->
  <circle cx="8" cy="-6" r="7" fill="#6BB3D9" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Eye -->
  <circle cx="10" cy="-7" r="2" fill="#2a2a2a"/>
  <circle cx="10.5" cy="-7.5" r="0.7" fill="#fff"/>
  <!-- Beak -->
  <polygon points="15,-6 20,-5 15,-3" fill="#E8A030" stroke="#2a2a2a" stroke-width="1.5"/>
  <!-- Tail -->
  <polygon points="-10,0 -18,-3 -16,4" fill="#5599BB" stroke="#2a2a2a" stroke-width="1.5"/>
  <!-- Feet -->
  <line x1="-2" y1="8" x2="-3" y2="12" stroke="#E8A030" stroke-width="2"/>
  <line x1="3" y1="8" x2="4" y2="12" stroke="#E8A030" stroke-width="2"/>
</g>
```

---

## Bird (Flying)

A bird in flight with wings spread. Use for sky backgrounds, migration scenes, or swooping animations.

**Size:** ~60px wide, ~40px tall

```xml
<g id="bird-flying" transform="translate(0, 0)">
  <!-- Body -->
  <ellipse cx="0" cy="0" rx="12" ry="7" fill="#6BB3D9" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Upper wing -->
  <path d="M-5,-5 Q-15,-25 -30,-20 Q-18,-12 -5,-5" fill="#5599BB" stroke="#2a2a2a" stroke-width="2"/>
  <path d="M5,-5 Q15,-25 30,-20 Q18,-12 5,-5" fill="#5599BB" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Head -->
  <circle cx="10" cy="-2" r="6" fill="#6BB3D9" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Eye -->
  <circle cx="12" cy="-3" r="1.5" fill="#2a2a2a"/>
  <!-- Beak -->
  <polygon points="16,-2 22,-1 16,1" fill="#E8A030" stroke="#2a2a2a" stroke-width="1.5"/>
  <!-- Tail -->
  <polygon points="-12,0 -22,-5 -20,5" fill="#5599BB" stroke="#2a2a2a" stroke-width="1.5"/>
</g>
```

---

## Person (Front View, Cartoon)

A simple front-facing cartoon person, Far Side style. Round head, simple body, minimal detail. Use for characters, crowds, or dialogue scenes.

**Size:** ~40px wide, ~100px tall

```xml
<g id="person-front" transform="translate(0, 0)">
  <!-- Body -->
  <rect x="-12" y="-20" width="24" height="40" rx="8" fill="#4A90D9" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Legs -->
  <rect x="-10" y="20" width="8" height="28" rx="3" fill="#3B5998" stroke="#2a2a2a" stroke-width="2"/>
  <rect x="2" y="20" width="8" height="28" rx="3" fill="#3B5998" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Shoes -->
  <ellipse cx="-6" cy="48" rx="6" ry="3" fill="#2a2a2a" stroke="none"/>
  <ellipse cx="6" cy="48" rx="6" ry="3" fill="#2a2a2a" stroke="none"/>
  <!-- Arms -->
  <rect x="-20" y="-16" width="8" height="26" rx="3" fill="#D4A574" stroke="#2a2a2a" stroke-width="2"/>
  <rect x="12" y="-16" width="8" height="26" rx="3" fill="#D4A574" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Hands -->
  <circle cx="-16" cy="12" r="4" fill="#D4A574" stroke="#2a2a2a" stroke-width="2"/>
  <circle cx="16" cy="12" r="4" fill="#D4A574" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Head -->
  <circle cx="0" cy="-35" r="16" fill="#D4A574" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Eyes (glasses, Far Side style) -->
  <circle cx="-6" cy="-37" r="5" fill="#fff" stroke="#2a2a2a" stroke-width="2"/>
  <circle cx="6" cy="-37" r="5" fill="#fff" stroke="#2a2a2a" stroke-width="2"/>
  <line x1="-1" y1="-37" x2="1" y2="-37" stroke="#2a2a2a" stroke-width="2"/>
  <circle cx="-6" cy="-37" r="2" fill="#2a2a2a"/>
  <circle cx="6" cy="-37" r="2" fill="#2a2a2a"/>
  <!-- Mouth -->
  <path d="M-4,-28 Q0,-25 4,-28" fill="none" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Hair (messy tufts) -->
  <path d="M-12,-48 Q-8,-55 -4,-48" fill="#8B6B42" stroke="#2a2a2a" stroke-width="1.5"/>
  <path d="M-5,-49 Q0,-57 5,-49" fill="#8B6B42" stroke="#2a2a2a" stroke-width="1.5"/>
  <path d="M4,-48 Q8,-55 12,-48" fill="#8B6B42" stroke="#2a2a2a" stroke-width="1.5"/>
</g>
```

---

## Person (Seated at Table)

Chest-up view of a person seated at a table. Use for cafe scenes, desk work, dining, or conversation.

**Size:** ~40px wide, ~55px tall (chest-up)

```xml
<g id="person-seated" transform="translate(0, 0)">
  <!-- Table surface -->
  <rect x="-30" y="20" width="60" height="5" rx="1" fill="#8B6B42" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Torso -->
  <rect x="-14" y="-5" width="28" height="25" rx="6" fill="#4A90D9" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Arms on table -->
  <rect x="-26" y="10" width="16" height="8" rx="3" fill="#D4A574" stroke="#2a2a2a" stroke-width="2"/>
  <rect x="10" y="10" width="16" height="8" rx="3" fill="#D4A574" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Hands -->
  <circle cx="-12" cy="15" r="4" fill="#D4A574" stroke="#2a2a2a" stroke-width="1.5"/>
  <circle cx="12" cy="15" r="4" fill="#D4A574" stroke="#2a2a2a" stroke-width="1.5"/>
  <!-- Head -->
  <circle cx="0" cy="-20" r="14" fill="#D4A574" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Eyes -->
  <circle cx="-5" cy="-22" r="2" fill="#2a2a2a"/>
  <circle cx="5" cy="-22" r="2" fill="#2a2a2a"/>
  <circle cx="-4.5" cy="-22.5" r="0.7" fill="#fff"/>
  <circle cx="5.5" cy="-22.5" r="0.7" fill="#fff"/>
  <!-- Mouth -->
  <path d="M-3,-14 Q0,-11 3,-14" fill="none" stroke="#2a2a2a" stroke-width="2"/>
  <!-- Hair -->
  <path d="M-12,-30 Q-6,-38 0,-30 Q6,-38 12,-30" fill="#8B6B42" stroke="#2a2a2a" stroke-width="1.5"/>
</g>
```
