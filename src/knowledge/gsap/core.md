---
lastUpdated: 2026-03-22
category: gsap
---

# GSAP Core

## Tween Methods

### gsap.to() — Animate FROM current values TO new values

```js
// Animate element to x: 200, opacity: 0 over 1 second
gsap.to(".box", {
  x: 200,
  opacity: 0,
  duration: 1,
});
```

### gsap.from() — Animate FROM specified values TO current values

```js
// Element starts at y: -100, opacity: 0 and animates to its natural state
gsap.from(".box", {
  y: -100,
  opacity: 0,
  duration: 0.8,
});
```

### gsap.fromTo() — Define both start and end values explicitly

```js
gsap.fromTo(".box",
  { x: -200, opacity: 0 },   // from
  { x: 200, opacity: 1, duration: 1 }  // to
);
```

### gsap.set() — Instantly set properties (no animation, duration: 0)

```js
// Immediately position element off-screen before animating in
gsap.set(".box", { x: -100, opacity: 0 });
```

## Timeline Creation

`gsap.timeline()` creates a sequencing container for chaining animations.

```js
const tl = gsap.timeline();

tl.to(".box1", { x: 100, duration: 0.5 })
  .to(".box2", { y: 50, duration: 0.3 })
  .to(".box3", { opacity: 0, duration: 0.4 });
```

### Timeline with defaults

Properties in `defaults` apply to every child tween, reducing repetition.

```js
const tl = gsap.timeline({
  defaults: { duration: 0.5, ease: "power2.out" },
});

tl.to(".a", { x: 100 })   // inherits duration: 0.5, ease: power2.out
  .to(".b", { y: 50 })
  .to(".c", { rotation: 90, duration: 1 }); // override duration for this tween
```

## Position Parameter

The position parameter controls **when** a tween starts within a timeline.

### Absolute time (number)

```js
tl.to(".a", { x: 100 }, 0);    // starts at exactly 0 seconds
tl.to(".b", { y: 50 }, 1.5);   // starts at exactly 1.5 seconds
```

### Relative offset (string)

```js
tl.to(".a", { x: 100 })
  .to(".b", { y: 50 }, "+=0.5")   // 0.5s AFTER previous tween ends
  .to(".c", { scale: 2 }, "-=0.3") // 0.3s BEFORE previous tween ends (overlap)
  .to(".d", { opacity: 0 }, "<")    // same start time as previous tween
  .to(".e", { rotation: 45 }, "<0.2") // 0.2s after previous tween starts
  .to(".f", { x: -50 }, ">");       // when previous tween ends
```

### Labels

```js
tl.to(".a", { x: 100 })
  .addLabel("midpoint")
  .to(".b", { y: 50 }, "midpoint")       // starts at the label
  .to(".c", { scale: 2 }, "midpoint+=0.3"); // 0.3s after the label
```

### Position parameter cheat sheet

| Value       | Meaning                                      |
|-------------|----------------------------------------------|
| `0.5`       | Absolute: 0.5s from timeline start           |
| `"+=0.5"`   | 0.5s after end of last tween                 |
| `"-=0.5"`   | 0.5s before end of last tween (overlap)      |
| `"<"`       | Start of the previous tween                  |
| `">"`       | End of the previous tween                    |
| `"<0.3"`    | 0.3s after start of previous tween           |
| `">-0.2"`   | 0.2s before end of previous tween            |
| `"myLabel"` | At the label position                        |
| `"myLabel+=1"` | 1s after the label                        |

## Defaults and Inheritance

### Global defaults

```js
gsap.defaults({ duration: 0.8, ease: "power2.out" });
// All subsequent tweens use these unless overridden
```

### Timeline defaults (preferred)

```js
const tl = gsap.timeline({
  defaults: { duration: 0.5, ease: "back.out(1.7)" },
});
// All child tweens inherit these defaults
```

Child tweens override on a per-property basis — unspecified properties still inherit.

## Callbacks

```js
gsap.to(".box", {
  x: 200,
  duration: 1,
  onStart: () => console.log("Animation started"),
  onUpdate: (self) => console.log("Progress:", self.progress()),
  onComplete: () => console.log("Done!"),
  onRepeat: () => console.log("Repeating"),
  onReverseComplete: () => console.log("Reverse finished"),

  // Pass arguments to callbacks
  onCompleteParams: ["hello", 42],
  onComplete: (msg, num) => console.log(msg, num),
});
```

### Callbacks on timelines

```js
const tl = gsap.timeline({
  onStart: () => showLoadingUI(),
  onComplete: () => hideLoadingUI(),
  onUpdate: () => updateProgressBar(tl.progress()),
});
```

## Controlling Animations

Every tween and timeline returns an instance you can control.

```js
const anim = gsap.to(".box", { x: 500, duration: 2, paused: true });

// Playback controls
anim.play();          // play from current position
anim.pause();         // pause at current position
anim.resume();        // resume from paused position
anim.reverse();       // reverse playback
anim.restart();       // restart from beginning

// Seeking
anim.seek(0.5);       // jump to 0.5 seconds
anim.progress(0.75);  // jump to 75% complete (0-1)
anim.totalProgress(0.5); // includes repeats

// Speed
anim.timeScale(2);    // double speed
anim.timeScale(0.5);  // half speed

// Kill
anim.kill();          // remove and garbage collect

// State checks
anim.isActive();      // true if currently animating
anim.paused();        // true if paused
anim.reversed();      // true if reversed
anim.progress();      // current progress 0-1
```

### Controlling timelines

```js
const tl = gsap.timeline({ paused: true });
tl.to(".a", { x: 100 })
  .to(".b", { y: 50 });

// Same controls as tweens, plus:
tl.play("myLabel");      // play from a label
tl.tweenTo("myLabel");   // animate to a label position
tl.tweenFromTo("start", "end"); // animate between two positions
```

### Global control

```js
// Pause everything
gsap.globalTimeline.pause();

// Kill all tweens of a specific target
gsap.killTweensOf(".box");

// Get all tweens for a target
gsap.getTweensOf(".box");
```

## Special Properties

| Property     | Description                                   |
|--------------|-----------------------------------------------|
| `duration`   | Length in seconds (default: 0.5)              |
| `delay`      | Seconds before starting                       |
| `ease`       | Easing function (default: "power1.out")       |
| `repeat`     | Number of repeats (-1 for infinite)           |
| `yoyo`       | Reverse on each repeat                        |
| `stagger`    | Offset between multiple targets               |
| `paused`     | Start in paused state                         |
| `overwrite`  | How to handle conflicting tweens ("auto", true)|
| `immediateRender` | Render initial state immediately (true for from/fromTo) |

## CSS Transform Shortcuts

GSAP provides shorthand for CSS transforms:

| GSAP Property | CSS Equivalent        |
|---------------|-----------------------|
| `x`           | `translateX()`        |
| `y`           | `translateY()`        |
| `z`           | `translateZ()`        |
| `rotation`    | `rotate()`            |
| `rotationX`   | `rotateX()`           |
| `rotationY`   | `rotateY()`           |
| `scale`       | `scale()`             |
| `scaleX`      | `scaleX()`            |
| `scaleY`      | `scaleY()`            |
| `skewX`       | `skewX()`             |
| `skewY`       | `skewY()`             |
| `xPercent`    | `translateX(%)`       |
| `yPercent`    | `translateY(%)`       |
