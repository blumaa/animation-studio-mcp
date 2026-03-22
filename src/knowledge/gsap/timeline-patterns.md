---
lastUpdated: 2026-03-22
category: gsap
---

# GSAP Timeline Patterns

## Sequencing Multiple Tweens

Tweens added to a timeline play one after another by default.

```js
const tl = gsap.timeline();

tl.to(".title", { opacity: 1, y: 0, duration: 0.5 })
  .to(".subtitle", { opacity: 1, y: 0, duration: 0.4 })
  .to(".cta", { opacity: 1, scale: 1, duration: 0.3 });
// Each starts after the previous one ends
```

### Overlapping tweens

```js
const tl = gsap.timeline();

tl.to(".title", { opacity: 1, y: 0, duration: 0.5 })
  .to(".subtitle", { opacity: 1, y: 0, duration: 0.4 }, "-=0.2") // overlap 0.2s
  .to(".cta", { opacity: 1, scale: 1, duration: 0.3 }, "-=0.1");
```

### Simultaneous tweens

```js
const tl = gsap.timeline();

tl.to(".bg", { opacity: 1, duration: 0.5 })
  .to(".text", { opacity: 1, duration: 0.3 }, "<")      // starts with .bg
  .to(".icon", { scale: 1, duration: 0.4 }, "<0.1");    // 0.1s after .bg starts
```

## Staggering Elements

### Basic stagger

```js
gsap.from(".card", {
  opacity: 0,
  y: 60,
  duration: 0.5,
  stagger: 0.1,      // 0.1s delay between each element
});
```

### Stagger object for advanced control

```js
gsap.from(".grid-item", {
  opacity: 0,
  scale: 0,
  duration: 0.4,
  stagger: {
    each: 0.08,        // time between each element
    from: "center",    // start from center element
    grid: [4, 8],      // arrange as 4 rows x 8 columns
    ease: "power2.in", // easing of the stagger distribution
  },
});
```

### Stagger from values

| Value       | Effect                                        |
|-------------|-----------------------------------------------|
| `"start"`   | First to last (default)                       |
| `"end"`     | Last to first                                 |
| `"center"`  | Center outward                                |
| `"edges"`   | Edges inward                                  |
| `"random"`  | Random order                                  |
| `0`         | Index number to start from                    |

### Stagger in a timeline

```js
const tl = gsap.timeline();

tl.from(".item", {
  opacity: 0,
  y: 40,
  stagger: 0.05,
  duration: 0.4,
})
.to(".container", { backgroundColor: "#333", duration: 0.3 }, "-=0.2");
```

## Nesting Timelines

Break complex animations into reusable, composable pieces.

```js
function headerAnimation() {
  const tl = gsap.timeline();
  tl.from(".logo", { opacity: 0, x: -30, duration: 0.4 })
    .from(".nav-item", { opacity: 0, y: -20, stagger: 0.08, duration: 0.3 });
  return tl;
}

function heroAnimation() {
  const tl = gsap.timeline();
  tl.from(".hero-title", { opacity: 0, y: 60, duration: 0.6 })
    .from(".hero-subtitle", { opacity: 0, y: 40, duration: 0.4 }, "-=0.2")
    .from(".hero-cta", { opacity: 0, scale: 0.8, duration: 0.3 }, "-=0.1");
  return tl;
}

// Compose into a master timeline
const master = gsap.timeline();
master
  .add(headerAnimation())
  .add(heroAnimation(), "-=0.3")  // overlap by 0.3s
  .add(contentAnimation(), "-=0.2");
```

## Labels and Position Patterns

### Using labels to organize sections

```js
const tl = gsap.timeline();

tl.addLabel("intro")
  .to(".bg", { opacity: 1, duration: 0.5 }, "intro")
  .to(".title", { opacity: 1, y: 0, duration: 0.6 }, "intro+=0.2")
  .to(".particles", { opacity: 1, duration: 0.4 }, "intro+=0.3")

  .addLabel("content", "+=0.5")  // 0.5s gap after previous tweens
  .to(".card-1", { opacity: 1, x: 0, duration: 0.4 }, "content")
  .to(".card-2", { opacity: 1, x: 0, duration: 0.4 }, "content+=0.1")
  .to(".card-3", { opacity: 1, x: 0, duration: 0.4 }, "content+=0.2")

  .addLabel("outro")
  .to(".cta", { opacity: 1, scale: 1, duration: 0.3 }, "outro");
```

### Jumping to labels

```js
tl.play("content");           // play from the "content" label
tl.tweenTo("outro");          // animate to "outro" label
tl.seek("intro");             // jump instantly to "intro"
```

## Common Patterns

### Entrance Sequence

```js
function entranceSequence(container) {
  const tl = gsap.timeline({
    defaults: { duration: 0.5, ease: "power2.out" },
  });

  // Set initial states
  gsap.set(`${container} .fade-in`, { opacity: 0, y: 30 });

  tl.to(`${container} .backdrop`, { opacity: 1 })
    .to(`${container} .heading`, { opacity: 1, y: 0 }, "-=0.2")
    .to(`${container} .body-text`, { opacity: 1, y: 0 }, "-=0.3")
    .to(`${container} .action-btn`, { opacity: 1, scale: 1, ease: "back.out(1.7)" }, "-=0.2");

  return tl;
}
```

### Exit Sequence

```js
function exitSequence(container) {
  const tl = gsap.timeline({
    defaults: { duration: 0.3, ease: "power2.in" },
  });

  // Reverse order: buttons first, backdrop last
  tl.to(`${container} .action-btn`, { opacity: 0, scale: 0.8 })
    .to(`${container} .body-text`, { opacity: 0, y: -20 }, "-=0.15")
    .to(`${container} .heading`, { opacity: 0, y: -20 }, "-=0.15")
    .to(`${container} .backdrop`, { opacity: 0 }, "-=0.1");

  return tl;
}
```

### Hover State (enter + leave)

```js
function setupHover(element) {
  const enterTl = gsap.timeline({ paused: true });

  enterTl
    .to(element, { scale: 1.05, duration: 0.2, ease: "power2.out" })
    .to(element.querySelector(".overlay"), { opacity: 1, duration: 0.15 }, "<")
    .to(element.querySelector(".arrow"), { x: 5, duration: 0.2 }, "<0.05");

  element.addEventListener("mouseenter", () => enterTl.play());
  element.addEventListener("mouseleave", () => enterTl.reverse());
}
```

### Scene Transition (cross-fade)

```js
function transitionScenes(outScene, inScene) {
  const tl = gsap.timeline();

  // Exit current scene
  tl.to(outScene, { opacity: 0, scale: 0.95, duration: 0.4, ease: "power2.in" })
    // Enter new scene
    .fromTo(inScene,
      { opacity: 0, scale: 1.05 },
      { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" },
      "-=0.15"
    );

  return tl;
}
```

### Scene Transition (slide)

```js
function slideTransition(outScene, inScene, direction = "left") {
  const xOut = direction === "left" ? "-100%" : "100%";
  const xIn = direction === "left" ? "100%" : "-100%";

  const tl = gsap.timeline();

  gsap.set(inScene, { xPercent: parseInt(xIn), opacity: 1 });

  tl.to(outScene, { xPercent: parseInt(xOut), duration: 0.6, ease: "power2.inOut" })
    .to(inScene, { xPercent: 0, duration: 0.6, ease: "power2.inOut" }, "<");

  return tl;
}
```

### Loading Sequence

```js
function loadingAnimation() {
  const tl = gsap.timeline({ repeat: -1 });

  tl.to(".dot", {
    y: -20,
    stagger: {
      each: 0.15,
      repeat: 1,
      yoyo: true,
    },
    duration: 0.3,
    ease: "power2.out",
  })
  .to({}, { duration: 0.4 }); // pause at the end before repeating

  return tl;
}
```

## Master Timeline Pattern

For complex multi-scene animations, use a master timeline to coordinate everything.

```js
class AnimationController {
  constructor() {
    this.master = gsap.timeline({ paused: true });
    this.build();
  }

  build() {
    this.master
      .add(this.buildIntro(), "intro")
      .add(this.buildScene1(), "scene1")
      .add(this.buildScene2(), "scene2")
      .add(this.buildOutro(), "outro");
  }

  buildIntro() {
    const tl = gsap.timeline({
      defaults: { duration: 0.6, ease: "power2.out" },
    });

    tl.from(".intro-bg", { opacity: 0 })
      .from(".intro-title", { opacity: 0, y: 80 }, "-=0.3")
      .from(".intro-subtitle", { opacity: 0, y: 40 }, "-=0.3");

    return tl;
  }

  buildScene1() {
    const tl = gsap.timeline({
      defaults: { duration: 0.5, ease: "power2.out" },
    });

    tl.from(".scene1-elements", { opacity: 0, y: 60, stagger: 0.1 })
      .from(".scene1-graphic", { scale: 0, ease: "back.out(1.7)" }, "-=0.3");

    return tl;
  }

  buildScene2() {
    const tl = gsap.timeline();
    tl.from(".scene2-content", { opacity: 0, x: -100, duration: 0.6 });
    return tl;
  }

  buildOutro() {
    const tl = gsap.timeline();
    tl.from(".outro-cta", { opacity: 0, scale: 0.5, duration: 0.4, ease: "back.out(2)" });
    return tl;
  }

  // Control methods
  play() { this.master.play(); }
  pause() { this.master.pause(); }
  goTo(label) { this.master.play(label); }
  restart() { this.master.restart(); }
  progress(value) { return this.master.progress(value); }
}

const controller = new AnimationController();
controller.play();
```

## Responsive Timelines with matchMedia

```js
ScrollTrigger.matchMedia({
  // Desktop
  "(min-width: 768px)": function () {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: ".section", start: "top center", end: "bottom center" },
    });
    tl.from(".col-left", { x: -100, opacity: 0, duration: 0.6 })
      .from(".col-right", { x: 100, opacity: 0, duration: 0.6 }, "<");
  },

  // Mobile
  "(max-width: 767px)": function () {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: ".section", start: "top 80%", end: "bottom 20%" },
    });
    tl.from(".col-left", { y: 60, opacity: 0, duration: 0.5 })
      .from(".col-right", { y: 60, opacity: 0, duration: 0.5 }, "-=0.2");
  },
});
```

## Tips

- **Keep timelines small and composable.** One function per animation section. Compose with `.add()`.
- **Always return timelines from functions** so they can be nested or controlled externally.
- **Use `defaults`** to reduce repetition within a timeline.
- **Use `paused: true`** for timelines you want to trigger manually (hover, click, scroll).
- **Use `.from()` for entrances, `.to()` for exits.** This keeps initial state defined in CSS.
- **Overlap generously with `"-=0.1"` or `"<"`.** Perfectly sequential animations feel robotic; slight overlaps feel natural.
- **Name your labels clearly:** `"intro"`, `"contentReveal"`, `"outro"` make timelines readable and navigable.
