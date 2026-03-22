---
lastUpdated: 2026-03-22
category: principles
---

# Timing Charts for Web Animation

Timing charts are an animator's blueprint for how motion is spaced across time. In traditional animation, they describe how many frames an action takes and how drawings are spaced between key poses. In web animation, they translate to duration, easing, and the rhythm of a sequence.

---

## Frames Per Second and Web Timing

### Traditional Animation Frame Rates
- **24 fps:** Film standard. "On ones" = every frame is unique (24 drawings/sec). "On twos" = each drawing held for 2 frames (12 unique drawings/sec).
- **12 fps:** Common for limited animation (TV cartoons). Slightly choppy but stylistically charming.
- **30 fps / 60 fps:** Video and web standards.

### Web Animation Timing
Browsers target **60 fps** (16.67ms per frame). GSAP and CSS animations are time-based, not frame-based, meaning they interpolate smoothly regardless of actual frame rate.

**Converting animator thinking to web timing:**
| Animator Says | Frames (24fps) | Duration (ms) |
|---|---|---|
| "2 frames" | 2 | ~83ms |
| "4 frames" | 4 | ~167ms |
| "6 frames" | 6 | 250ms |
| "8 frames" | 8 | ~333ms |
| "12 frames" | 12 | 500ms |
| "16 frames" | 16 | ~667ms |
| "24 frames" | 24 | 1000ms |
| "36 frames" | 36 | 1500ms |
| "48 frames" | 48 | 2000ms |

**Quick formula:** `duration_ms = (frames / 24) * 1000`

---

## Spacing Charts

Spacing describes the distance an element travels between each frame. The distribution of spacing creates the feel of motion.

### Even Spacing (Linear)
Every frame moves the same distance. Feels mechanical, robotic.

```
Frame:    1     2     3     4     5     6     7     8
Position: |-----|-----|-----|-----|-----|-----|-----|
```

```js
gsap.to("#box", { x: 300, duration: 0.5, ease: "none" }); // linear = even spacing
```

### Slow Out (Ease Out)
Dense spacing at the start, wide spacing at the end. Object decelerates. Used for: arriving, landing, settling.

```
Frame:    1  2  3   4    5     6       7         8
Position: |--|--|---|----|----|------|---------|
```

```js
gsap.to("#box", { x: 300, duration: 0.5, ease: "power2.out" });
```

### Slow In (Ease In)
Wide spacing at start, dense at end. Object accelerates. Used for: departures, falling, building energy.

```
Frame:    1         2       3      4    5    6   7  8
Position: |---------|-------|------|----|----|---|--|
```

```js
gsap.to("#box", { x: 300, duration: 0.5, ease: "power2.in" });
```

### Slow In and Slow Out (Ease In-Out)
Dense at both ends, wide in the middle. Smooth, natural motion. Used for: most general movement.

```
Frame:    1  2   3    4      5      6    7   8
Position: |--|---|----|----- |------|----| --|
```

```js
gsap.to("#box", { x: 300, duration: 0.5, ease: "power2.inOut" });
```

### Overshoot
Passes the target, then settles back. Energetic and playful.

```
Frame:    1   2    3     4      5   [past target]  6    7   8
Position: |---|----|----|------|---------->|<-------|--| |
```

```js
gsap.to("#box", { x: 300, duration: 0.5, ease: "back.out(1.7)" });
```

### Anticipation Spacing
Small reverse movement, then fast main action.

```
Frame:    1   2  [reverse]  3        4          5      6   7  8
Position: |<--|------------>|--------|----------|------|---|--|
```

```js
gsap.timeline()
  .to("#box", { x: -20, duration: 0.15, ease: "power1.in" })
  .to("#box", { x: 300, duration: 0.35, ease: "power3.out" });
```

---

## Duration Guidelines

### Micro-Interactions: 50-300ms
Small feedback animations. The user should barely notice them consciously but feel their absence.

| Interaction | Duration | Easing |
|---|---|---|
| Button press feedback | 50-100ms | `power1.out` |
| Checkbox toggle | 100-150ms | `power2.out` |
| Tooltip appear | 150-200ms | `power2.out` |
| Hover state | 150-250ms | `power1.out` |
| Switch toggle | 200-300ms | `power2.inOut` |
| Ripple effect | 300-400ms | `power1.out` |

```js
// Toggle switch
gsap.to("#switch-knob", { x: 24, duration: 0.2, ease: "power2.inOut" });
gsap.to("#switch-bg", { fill: "#4CAF50", duration: 0.2 });
```

### Transitions: 300-500ms
Elements entering, leaving, or changing state. Noticeable but should not feel slow.

| Transition | Duration | Easing |
|---|---|---|
| Fade in/out | 200-300ms | `power1.inOut` |
| Slide panel | 300-400ms | `power2.out` |
| Modal appear | 300-400ms | `back.out(1.4)` |
| Card flip | 400-500ms | `power2.inOut` |
| Menu expand | 300-500ms | `power2.out` |
| Accordion | 300-400ms | `power2.inOut` |

```js
// Modal entrance
gsap.timeline()
  .from("#modal-overlay", { opacity: 0, duration: 0.3 })
  .from("#modal-card", {
    y: 30,
    opacity: 0,
    scale: 0.95,
    duration: 0.35,
    ease: "back.out(1.4)"
  }, "<0.05");
```

### Complex Sequences: 800-1500ms
Multi-step animations, character actions, scene transitions.

| Sequence | Duration | Notes |
|---|---|---|
| Character gesture | 600-1000ms | Include anticipation and settle |
| Walking cycle (1 step) | 400-600ms | Loops continuously |
| Scene transition | 800-1200ms | Cross-fade or wipe |
| Celebration effect | 1000-2000ms | Particles, bursts |
| Logo animation | 1500-3000ms | One-time reveal |
| Loading sequence | 1500-3000ms | Loops until loaded |

```js
// Character arm wave: anticipation, action, settle
gsap.timeline()
  .to("#arm", { rotation: -10, duration: 0.15, ease: "power1.in" })
  .to("#arm", { rotation: 30, duration: 0.2, ease: "power2.out" })
  .to("#arm", { rotation: -15, duration: 0.2, ease: "power1.inOut" })
  .to("#arm", { rotation: 20, duration: 0.15, ease: "power1.inOut" })
  .to("#arm", { rotation: 0, duration: 0.3, ease: "power2.inOut" });
```

### Ambient and Loops: 2000-8000ms
Background motion, idle animations, breathing, floating.

| Animation | Duration | Notes |
|---|---|---|
| Breathing | 2500-4000ms | `sine.inOut`, yoyo |
| Floating/bobbing | 3000-5000ms | `sine.inOut`, yoyo |
| Cloud drift | 15000-30000ms | `none`, repeat |
| Blinking | 100-150ms action | 2-5 second `repeatDelay` |
| Ambient particles | 4000-8000ms | Stagger, repeat |

```js
// Gentle idle float
gsap.to("#character", {
  y: -10,
  rotation: 1,
  duration: 3,
  ease: "sine.inOut",
  yoyo: true,
  repeat: -1
});
```

---

## Rhythm and Pacing

### Beat-Based Pacing
Organize animation sequences around "beats" -- the key moments of emphasis. Like music, animation has a tempo.

```
Beat 1 (downbeat):   Main action happens        — 0.0s
Beat 2:              Reaction / secondary         — 0.4s
Beat 3:              Settle or next anticipation   — 0.9s
Beat 4 (upbeat):     Transition to next action     — 1.2s
```

```js
// A sequence with clear rhythmic beats
const tl = gsap.timeline();

tl
  // Beat 1: Door slams (sharp, impactful)
  .to("#door", { rotation: -85, duration: 0.15, ease: "power4.in" })

  // Beat 2: Room shakes from impact (reaction, slightly after)
  .to("#room", {
    x: 3, duration: 0.05, yoyo: true, repeat: 5, ease: "none"
  }, "+=0.05")

  // Beat 3: Picture falls off wall (consequence)
  .to("#picture", {
    rotation: 15, y: 100, duration: 0.4, ease: "power2.in"
  }, "-=0.1")

  // Beat 4: Dust settles (resolution)
  .to("#dust", { opacity: 0, y: -20, duration: 0.8, ease: "power1.out" });
```

### Stagger for Rhythm
GSAP's `stagger` creates rhythmic patterns automatically.

```js
// Cascade entrance: each element enters with rhythmic delay
gsap.from(".card", {
  y: 40,
  opacity: 0,
  duration: 0.5,
  ease: "power2.out",
  stagger: 0.12  // Even rhythm
});

// Accelerating stagger: items enter faster as they go
gsap.from(".item", {
  y: 30,
  opacity: 0,
  duration: 0.4,
  ease: "power2.out",
  stagger: {
    each: 0.08,
    ease: "power2.in"  // Stagger itself eases
  }
});
```

### Pause for Emphasis
Silence in music is powerful. Stillness in animation draws attention.

```js
// Pause before the reveal
const tl = gsap.timeline();
tl
  .to("#envelope", { y: -20, duration: 0.3, ease: "power2.out" })
  .to("#envelope", { y: 0, duration: 0.2, ease: "power2.in" })
  // Hold for emphasis -- the audience anticipates what's inside
  .to("#envelope-flap", { rotation: -180, duration: 0.6, delay: 0.5, ease: "power2.inOut" })
  .from("#letter", { y: 30, opacity: 0, duration: 0.4, ease: "power2.out" });
```

---

## How Easing Relates to Timing Charts

Easing IS the digital version of a timing chart. The easing curve defines the spacing.

### Reading an Easing Curve
- **X-axis:** Time (progress from 0 to 1)
- **Y-axis:** Value (progress from start to end)
- **Steep curve:** Fast movement (wide spacing)
- **Flat curve:** Slow movement (tight spacing)

### GSAP Easing Quick Reference

| Easing | Feel | Best For |
|---|---|---|
| `none` | Mechanical, constant | Scrolling, conveyor belts |
| `power1.out` | Gentle decel | Subtle UI changes |
| `power2.out` | Natural decel | General-purpose UI |
| `power3.out` | Snappy decel | Energetic entrances |
| `power4.out` | Very snappy | Impact reactions |
| `power2.inOut` | Smooth both ends | Position changes |
| `back.out(1.7)` | Overshoot settle | Playful entrances |
| `elastic.out(1, 0.3)` | Spring bounce | Attention-getting |
| `bounce.out` | Hard bounces | Dropping, landing |
| `circ.out` | Fast start, long ease | Throwing, flicking |
| `expo.out` | Extreme fast start | Explosive motion |
| `sine.inOut` | Very gentle | Breathing, floating |
| `steps(n)` | Frame-by-frame | Sprite animation, retro |

### Custom Easing for Specific Timing Charts
When standard easing does not match the timing you need:

```js
// CustomEase for precise timing chart control
// (requires GSAP CustomEase plugin)
gsap.to("#element", {
  x: 300,
  duration: 1,
  ease: CustomEase.create("custom", "M0,0 C0.1,0.9 0.3,1.1 0.5,1 0.7,0.9 0.9,1 1,1")
});

// Stepped easing for limited animation feel
gsap.to("#sprite", {
  x: 300,
  duration: 1,
  ease: "steps(8)"  // Only 8 positions, like animating on fours at 24fps
});
```
