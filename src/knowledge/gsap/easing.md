---
lastUpdated: 2026-03-22
category: gsap
---

# GSAP Easing Functions

## Easing Variants

Every ease has three variants:

| Variant    | Syntax            | Behavior                                      |
|------------|--------------------|-----------------------------------------------|
| `.in`      | `"power2.in"`      | Starts slow, accelerates                      |
| `.out`     | `"power2.out"`     | Starts fast, decelerates (most natural)       |
| `.inOut`   | `"power2.inOut"`   | Slow start and end, fast middle               |

Default ease is `"power1.out"`.

## Built-in Eases

### "none" / "power0" / "linear"

Linear motion, constant speed. No acceleration or deceleration.

```js
gsap.to(".box", { x: 200, ease: "none" });
```

**Use for:** Progress bars, continuous rotation, scrubbed scroll animations.

### Power1 (Quad)

Subtle easing — gentle acceleration/deceleration.

```js
gsap.to(".box", { x: 200, ease: "power1.out" }); // GSAP default
```

**Use for:** General UI transitions, subtle movements, default choice.

### Power2 (Cubic)

Moderate easing — noticeably smooth.

```js
gsap.to(".box", { x: 200, ease: "power2.out" });
```

**Use for:** Page transitions, slide-ins, modal appearances, most UI work.

### Power3 (Quart)

Strong easing — dramatic speed change.

```js
gsap.to(".box", { x: 200, ease: "power3.out" });
```

**Use for:** Hero animations, attention-grabbing entrances, swipe gestures.

### Power4 (Quint)

Very strong easing — extreme acceleration/deceleration.

```js
gsap.to(".box", { x: 200, ease: "power4.out" });
```

**Use for:** Dramatic reveals, impact moments, fast-to-slow landings.

### Back

Overshoots the target then settles back. Takes an optional overshoot amount (default 1.7).

```js
gsap.to(".box", { x: 200, ease: "back.out(1.7)" });  // default overshoot
gsap.to(".box", { x: 200, ease: "back.out(3)" });     // exaggerated overshoot
gsap.to(".box", { scale: 1, ease: "back.out(2)" });   // bouncy scale-in
```

**Use for:** Playful UI, buttons popping in, character animations, toasts/notifications.

### Bounce

Simulates a ball bouncing on a surface.

```js
gsap.to(".ball", { y: 300, ease: "bounce.out" });
```

**Use for:** Objects landing/dropping, playful interfaces, game UIs. Almost always use `.out` variant.

### Circ

Circular easing — sharp acceleration curve based on a quarter circle.

```js
gsap.to(".box", { x: 200, ease: "circ.out" });
```

**Use for:** Quick starts with smooth stops, sliding panels, organic UI motion.

### Elastic

Springy/rubbery oscillation past the target before settling.

```js
gsap.to(".box", { x: 200, ease: "elastic.out(1, 0.3)" });
// Parameters: amplitude (1), period (0.3)

gsap.to(".box", { scale: 1, ease: "elastic.out(1, 0.5)" }); // less oscillation
gsap.to(".box", { scale: 1, ease: "elastic.out(2, 0.2)" }); // more dramatic
```

**Use for:** Springy pop-ins, wobbly effects, character squash-and-stretch, attention-grabbing UI.

### Expo

Exponential easing — very aggressive curve, starts/stops almost instantly.

```js
gsap.to(".box", { x: 200, ease: "expo.out" });
```

**Use for:** Dramatic speed changes, fast reveals, snappy modern UI, page transitions.

### Sine

Gentle sinusoidal easing — the subtlest of the standard eases.

```js
gsap.to(".box", { x: 200, ease: "sine.out" });
gsap.to(".box", { y: 20, ease: "sine.inOut", repeat: -1, yoyo: true }); // breathing
```

**Use for:** Gentle floating, breathing effects, subtle hover states, organic/natural motion.

### Steps

Steps through the animation in discrete jumps.

```js
gsap.to(".box", { x: 200, ease: "steps(5)" });   // 5 discrete steps
gsap.to(".box", { x: 200, ease: "steps(12)" });   // sprite sheet animation
```

**Use for:** Sprite sheet animation, retro/pixel effects, clock ticks, typewriter effects.

## Ease Selection Guide

### UI Animations

| Context                | Recommended Ease             |
|------------------------|------------------------------|
| Button hover           | `"power1.out"`               |
| Modal open             | `"power2.out"` or `"back.out(1.4)"` |
| Modal close            | `"power2.in"`                |
| Slide-in panel         | `"power3.out"`               |
| Tooltip appear         | `"power2.out"`               |
| Fade in                | `"power1.out"`               |
| Fade out               | `"power1.in"`                |
| Page transition in     | `"expo.out"`                 |
| Page transition out    | `"expo.in"`                  |
| Dropdown menu          | `"power2.out"`               |
| Notification pop-in    | `"back.out(1.7)"`            |

### Character / Game Animations

| Context                | Recommended Ease             |
|------------------------|------------------------------|
| Object falling         | `"bounce.out"` or `"power2.in"` |
| Squash and stretch     | `"elastic.out(1, 0.3)"`      |
| Jump                   | `"power2.out"` (up), `"power2.in"` (down) |
| Impact/hit             | `"power4.out"`               |
| Floating idle          | `"sine.inOut"` with yoyo     |
| Wobble                 | `"elastic.out(1, 0.4)"`      |
| Sprite frame animation | `"steps(N)"`                 |

### Organic / Natural Motion

| Context                | Recommended Ease             |
|------------------------|------------------------------|
| Breathing              | `"sine.inOut"`               |
| Wave motion            | `"sine.inOut"`               |
| Wind sway              | `"power1.inOut"`             |
| Water ripple           | `"circ.out"`                 |
| Pendulum swing         | `"sine.inOut"` with yoyo     |
| Slow reveal            | `"power2.out"`               |

## CustomEase Plugin (Club GSAP)

Create completely custom easing curves with SVG path syntax or a visual editor.

```js
// Register a custom ease with an SVG path string
CustomEase.create("myEase", "M0,0 C0.1,0.7 0.3,1.2 0.5,1 0.7,0.8 0.9,1 1,1");

gsap.to(".box", { x: 200, ease: "myEase" });
```

### Built-in named eases via CustomEase

```js
// Slow-mo effect: lingers in the middle
CustomEase.create("slow", "M0,0 C0.1,0.1 0.15,1 0.5,1 0.85,1 0.9,0.9 1,1");

// Sharp snap
CustomEase.create("snap", "M0,0 C0,0.9 0.1,1 0.5,1 0.9,1 1,0.9 1,1");
```

**Pricing note:** CustomEase requires a Club GSAP membership. The "Simply Green" tier starts at $99/year. Free alternatives: use the standard eases, which cover the vast majority of use cases.

## Tips

- **Always use `.out` for entrances** — fast start, smooth stop feels natural for things appearing.
- **Always use `.in` for exits** — slow start, fast end makes things feel like they are leaving.
- **Use `.inOut` sparingly** — mainly for looping/yoyo animations or continuous motion.
- **Higher Power = more dramatic.** `power1` is subtle, `power4` is extreme.
- **`back` and `elastic` add personality** but can feel janky if overused or too extreme.
- **Test at 0.25x speed** to evaluate your ease choice: `anim.timeScale(0.25)`.
