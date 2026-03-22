---
lastUpdated: 2026-03-22
category: principles
---

# The 12 Principles of Animation

These principles, developed by Disney animators Ollie Johnston and Frank Thomas, are the foundation of all convincing motion. Each one translates directly to SVG and GSAP web animation.

---

## 1. Squash and Stretch

**Definition:** Objects deform to show weight, flexibility, and impact. Squashing on contact, stretching during fast movement. Volume should remain consistent -- when something stretches taller, it gets narrower; when it squashes wider, it gets shorter.

**SVG/GSAP Implementation:** Use `scaleX` and `scaleY` transforms. Maintain perceived volume by scaling inversely on each axis. Set `transformOrigin` to the contact point (e.g., `"center bottom"` for a bouncing ball).

```js
// Ball hitting the ground: squash on impact, stretch on rise
gsap.timeline()
  .to("#ball", {
    y: 200,
    scaleX: 1.3,
    scaleY: 0.7,
    transformOrigin: "center bottom",
    duration: 0.15,
    ease: "power2.in"
  })
  .to("#ball", {
    y: 50,
    scaleX: 0.85,
    scaleY: 1.2,
    duration: 0.3,
    ease: "power2.out"
  })
  .to("#ball", {
    scaleX: 1,
    scaleY: 1,
    duration: 0.1
  });
```

**Key insight:** The amount of squash and stretch communicates material. A bowling ball barely deforms; a water balloon deforms dramatically.

---

## 2. Anticipation

**Definition:** A preparatory movement in the opposite direction before the main action. A character crouches before jumping, pulls back before throwing. Anticipation tells the audience what is about to happen.

**SVG/GSAP Implementation:** Add a small reverse motion before the main animation. Scale down before scaling up, move left before moving right, rotate back before swinging forward.

```js
// Character jumping: crouch anticipation, then leap
gsap.timeline()
  .to("#character", {
    scaleY: 0.8,
    scaleX: 1.1,
    y: 10,
    transformOrigin: "center bottom",
    duration: 0.2,
    ease: "power1.in"
  })
  .to("#character", {
    scaleY: 1.2,
    scaleX: 0.9,
    y: -150,
    duration: 0.4,
    ease: "power2.out"
  });
```

**Key insight:** Without anticipation, actions feel mechanical and robotic. Even UI elements benefit -- a button that slightly shrinks before expanding on click feels more alive.

---

## 3. Staging

**Definition:** Presenting an idea so it is unmistakably clear. The audience should know exactly what is happening, what is important, and where to look. Staging encompasses composition, timing, camera angle, and the relationship of the animated element to its environment.

**SVG/GSAP Implementation:** Use opacity, scale, blur, and position to direct attention. Dim or blur background elements when a foreground action is important. Use motion to draw the eye.

```js
// Focus attention on a character by dimming everything else
gsap.timeline()
  .to(".background-elements", {
    opacity: 0.3,
    filter: "blur(2px)",
    duration: 0.5
  })
  .to("#hero-character", {
    scale: 1.1,
    duration: 0.4,
    ease: "power2.out"
  }, "<");
```

**Key insight:** If everything animates at once, nothing stands out. Stagger animations and use contrast (motion vs. stillness, bright vs. dim) to stage each action clearly.

---

## 4. Straight Ahead Action vs. Pose to Pose

**Definition:** Two approaches to creating animation:
- **Straight Ahead:** Animate frame by frame in sequence. Creates fluid, unpredictable motion (good for fire, smoke, water, chaotic movement).
- **Pose to Pose:** Define key poses first, then fill in the in-betweens. Creates controlled, planned motion (good for character acting, UI transitions).

**SVG/GSAP Implementation:**

**Pose to Pose** maps directly to GSAP keyframes and timelines -- you define start, end, and key positions:

```js
// Pose to Pose: defined key positions
gsap.to("#arm", {
  keyframes: [
    { rotation: -20, duration: 0.3 },   // Key pose 1: wind up
    { rotation: 45, duration: 0.15 },    // Key pose 2: throw
    { rotation: 10, duration: 0.4 }      // Key pose 3: follow through
  ],
  transformOrigin: "top center"
});
```

**Straight Ahead** can be simulated with procedural animation, random offsets, or frame-by-frame SVG swaps:

```js
// Straight Ahead feel: procedural flickering flame
gsap.to("#flame", {
  scaleX: () => 0.8 + Math.random() * 0.4,
  scaleY: () => 0.9 + Math.random() * 0.3,
  x: () => -3 + Math.random() * 6,
  duration: 0.1,
  repeat: -1,
  repeatRefresh: true
});
```

**Key insight:** Most web animation is Pose to Pose. Use Straight Ahead thinking for organic, natural effects.

---

## 5. Follow Through and Overlapping Action

**Definition:** Different parts of an object or character stop at different times. When a character stops running, their hair keeps moving, their clothes settle, their arms swing to a stop. Nothing stops all at once.

**SVG/GSAP Implementation:** Stagger the end times of different body parts. Use slightly different durations and delays for secondary elements like hair, tails, capes, accessories.

```js
// Character stops walking: body stops, then hair, then cape
gsap.timeline()
  .to("#char-body", {
    x: 300,
    duration: 0.8,
    ease: "power2.out"
  })
  .to("#char-hair", {
    x: 310,
    rotation: 5,
    duration: 0.9,
    ease: "power2.out"
  }, "<")
  .to("#char-hair", {
    x: 300,
    rotation: 0,
    duration: 0.3,
    ease: "elastic.out(1, 0.5)"
  })
  .to("#char-cape", {
    x: 320,
    skewX: 10,
    duration: 1.0,
    ease: "power2.out"
  }, "<0.8")
  .to("#char-cape", {
    x: 300,
    skewX: 0,
    duration: 0.5,
    ease: "elastic.out(1, 0.3)"
  });
```

**Key insight:** Overlapping action is what separates stiff animation from fluid animation. Every appendage, accessory, and loose element should have its own slight delay.

---

## 6. Slow In and Slow Out (Ease In and Ease Out)

**Definition:** Real objects accelerate and decelerate rather than moving at a constant speed. More frames (or time) at the beginning and end of an action, fewer in the middle.

**SVG/GSAP Implementation:** This is easing. GSAP provides extensive easing functions. Avoid `"none"` (linear) for character and object motion.

```js
// Common easing patterns
gsap.to("#element", { x: 200, ease: "power2.inOut" });   // Smooth start and stop
gsap.to("#element", { x: 200, ease: "power2.out" });     // Fast start, gentle stop (most UI)
gsap.to("#element", { x: 200, ease: "power2.in" });      // Gentle start, fast end (falling)
gsap.to("#element", { x: 200, ease: "back.out(1.7)" });  // Overshoot then settle
gsap.to("#element", { x: 200, ease: "elastic.out(1, 0.3)" }); // Springy settle
gsap.to("#element", { x: 200, ease: "bounce.out" });     // Bouncy landing
```

**Easing strength guide:**
- `power1` (quad): subtle, elegant motion
- `power2` (cubic): general-purpose, natural feel
- `power3` (quart): snappy, energetic
- `power4` (quint): dramatic, heavy

**Key insight:** The ease function is the single most impactful parameter in any tween. A linear animation looks robotic; proper easing makes it feel physical.

---

## 7. Arc

**Definition:** Natural motion follows curved paths, not straight lines. Arms swing in arcs, heads turn in arcs, thrown objects follow parabolas. Straight-line motion looks mechanical.

**SVG/GSAP Implementation:** Use MotionPathPlugin for true arc movement, or combine x/y tweens with different easing to create curved paths.

```js
// Arc motion using MotionPathPlugin
gsap.to("#ball", {
  motionPath: {
    path: [
      { x: 0, y: 0 },
      { x: 100, y: -80 },
      { x: 200, y: 0 }
    ],
    curviness: 1.5
  },
  duration: 0.8,
  ease: "none"
});

// Arc approximation without plugin: different easing on x vs y
gsap.to("#ball", { x: 200, duration: 0.8, ease: "none" });
gsap.to("#ball", {
  y: -100,
  duration: 0.4,
  ease: "power2.out",
  yoyo: true,
  repeat: 1
});
```

**Key insight:** When an arm waves, animate rotation from the shoulder joint rather than translating linearly. Using `transformOrigin` at the pivot point automatically creates arcs.

---

## 8. Secondary Action

**Definition:** Additional animations that support the main action without distracting from it. A character walking (primary) while whistling and swinging their arms (secondary). Secondary actions add richness and dimension.

**SVG/GSAP Implementation:** Layer subtle animations on top of the main action. These should be lower intensity and not compete for attention.

```js
// Primary: character walks across screen
// Secondary: blinking, breathing, slight bounce
const mainTL = gsap.timeline();

// Primary action
mainTL.to("#character", { x: 500, duration: 3, ease: "none" });

// Secondary: gentle bounce while walking
gsap.to("#character", {
  y: -5,
  duration: 0.3,
  ease: "power1.inOut",
  yoyo: true,
  repeat: -1
});

// Secondary: breathing
gsap.to("#char-torso", {
  scaleY: 1.02,
  duration: 1.5,
  ease: "sine.inOut",
  yoyo: true,
  repeat: -1,
  transformOrigin: "center bottom"
});

// Secondary: blinking
gsap.to("#char-eyes", {
  scaleY: 0.1,
  duration: 0.08,
  ease: "power2.in",
  yoyo: true,
  repeat: 1,
  repeatDelay: 2.5 + Math.random() * 2,
  onComplete: function() { this.restart(); }
});
```

**Key insight:** Secondary actions are what make characters feel alive during idle states. A character standing still should still breathe, blink, and shift weight.

---

## 9. Timing

**Definition:** The number of frames (or milliseconds) an action takes determines its weight, mood, and meaning. Fast timing = light, snappy, energetic. Slow timing = heavy, dramatic, deliberate.

**SVG/GSAP Implementation:** Duration is the primary lever. Also consider delay, stagger, and the overall rhythm of a sequence.

```js
// Light, snappy button press (small, light object)
gsap.to("#button", { scale: 0.95, duration: 0.08, yoyo: true, repeat: 1 });

// Heavy door closing (large, weighty object)
gsap.to("#door", { rotation: -90, duration: 1.2, ease: "power3.in" });

// Emotional reaction: surprise (fast) then processing (slow)
gsap.timeline()
  .to("#eyes", { scaleY: 1.5, scaleX: 1.3, duration: 0.1 })  // Fast: shock
  .to("#eyes", { scaleY: 1, scaleX: 1, duration: 0.8 });       // Slow: settle
```

**Timing reference for web:**
- Button feedback: 50-150ms
- Micro-interactions (toggles, checkmarks): 150-300ms
- Panel transitions: 300-500ms
- Page transitions: 400-700ms
- Character actions: 200-800ms
- Dramatic reveals: 800-1500ms
- Ambient loops: 2000-6000ms

**Key insight:** Timing is the difference between comedy and drama. The same action at different speeds tells a completely different story.

---

## 10. Exaggeration

**Definition:** Pushing motion, expression, and poses beyond realism to make them read more clearly and feel more entertaining. Not distortion for its own sake, but amplification of the truth.

**SVG/GSAP Implementation:** Scale movements, rotations, and deformations beyond what is physically accurate. A surprised character's eyes should grow much larger than real eyes would.

```js
// Realistic nod: subtle
gsap.to("#head", { rotation: 5, duration: 0.3, yoyo: true, repeat: 1 });

// Exaggerated nod: clear and entertaining
gsap.timeline()
  .to("#head", { rotation: -5, duration: 0.15, ease: "power2.in" }) // anticipation
  .to("#head", { rotation: 25, duration: 0.2, ease: "power3.in" })   // exaggerated nod
  .to("#head", { rotation: 0, duration: 0.4, ease: "elastic.out(1, 0.5)" }); // settle

// Exaggerated take (surprise reaction)
gsap.timeline()
  .to("#character", { y: -30, scaleY: 1.3, duration: 0.12, ease: "power3.out" })
  .to("#eyes", { scale: 2, duration: 0.1 }, "<")
  .to("#jaw", { y: 15, duration: 0.1 }, "<")
  .to("#character", { y: 0, scaleY: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" })
  .to("#eyes", { scale: 1, duration: 0.4 }, "<")
  .to("#jaw", { y: 0, duration: 0.3 }, "<");
```

**Key insight:** In web animation, subtle exaggeration makes the difference between "I think something moved" and "that felt great." Always push a little further than feels natural.

---

## 11. Solid Drawing

**Definition:** Understanding form, volume, weight, and three-dimensionality. Even in 2D, objects should feel like they have mass and occupy space. Avoid "twinning" (making both sides of a character perfectly symmetrical).

**SVG/GSAP Implementation:** In SVG, solid drawing means:
- Consistent perspective within the illustration
- Overlapping shapes to suggest depth
- Avoiding perfectly symmetrical poses (break the symmetry slightly)
- Using scale and opacity to suggest depth
- Shadow and highlight shapes that respond to a consistent light direction

```svg
<!-- Avoid twinning: arms at slightly different positions -->
<g id="character">
  <circle id="head" cx="100" cy="50" r="25" />
  <rect id="body" x="80" y="75" width="40" height="60" rx="5" />
  <!-- Left arm slightly forward, right arm slightly back -->
  <line id="arm-left" x1="80" y1="85" x2="55" y2="110"
        stroke="#333" stroke-width="4" stroke-linecap="round" />
  <line id="arm-right" x1="120" y1="85" x2="142" y2="115"
        stroke="#333" stroke-width="4" stroke-linecap="round" />
</g>
```

**Key insight:** When animating, maintain the illusion of volume. If a character turns, elements should scale and shift to suggest 3D form, not just rotate flat.

---

## 12. Appeal

**Definition:** The quality that makes an animated character or object interesting to watch. Appeal is not just "cute" -- a villain can have appeal. It is about clear design, readable expressions, and engaging motion. The audience should want to watch.

**SVG/GSAP Implementation:**
- Use clean, confident shapes (avoid overly complex paths)
- Give characters large, expressive eyes (the primary vehicle for emotion)
- Smooth, fluid motion with proper easing
- Consistent style throughout the animation
- Add personality through timing and secondary action

```js
// Appeal through personality: a cheerful bounce idle
gsap.timeline({ repeat: -1, yoyo: true })
  .to("#character", {
    y: -8,
    scaleY: 1.03,
    duration: 0.6,
    ease: "sine.inOut"
  })
  .to("#character-shadow", {
    scaleX: 0.9,
    opacity: 0.6,
    duration: 0.6,
    ease: "sine.inOut"
  }, "<");

// Appeal through expression: happy blink
gsap.timeline({ repeat: -1, repeatDelay: 3 })
  .to("#eyes", { scaleY: 0.05, duration: 0.06 })
  .to("#eyes", { scaleY: 1, duration: 0.06 })
  .to("#mouth", { attr: { d: "M 85 120 Q 100 135 115 120" }, duration: 0.2 }, "<");
```

**Key insight:** Appeal comes from simplicity plus personality. A simple circle with two dots for eyes can have more appeal than a detailed face if it moves with charm and character.

---

## Combining the Principles

The 12 principles work together. A well-animated bouncing ball demonstrates:
- **Timing:** duration of each bounce decreasing
- **Slow In/Slow Out:** easing on rise and fall
- **Squash and Stretch:** deformation on impact
- **Arc:** parabolic path between bounces
- **Exaggeration:** slightly overdo the squash
- **Follow Through:** slight wobble after final settle

```js
// Complete bouncing ball combining multiple principles
function bouncingBall() {
  const tl = gsap.timeline();

  const bounces = [
    { height: -200, squashX: 1.3, squashY: 0.7, dur: 0.6 },
    { height: -120, squashX: 1.2, squashY: 0.8, dur: 0.45 },
    { height: -50,  squashX: 1.1, squashY: 0.9, dur: 0.3 },
    { height: -15,  squashX: 1.05, squashY: 0.95, dur: 0.15 }
  ];

  bounces.forEach((b, i) => {
    tl.to("#ball", {
      y: b.height,
      scaleX: 0.9,
      scaleY: 1.1,
      duration: b.dur / 2,
      ease: "power2.out",
      transformOrigin: "center bottom"
    })
    .to("#ball", {
      y: 0,
      scaleX: b.squashX,
      scaleY: b.squashY,
      duration: b.dur / 2,
      ease: "power2.in"
    })
    .to("#ball", {
      scaleX: 1,
      scaleY: 1,
      duration: 0.08,
      ease: "power1.out"
    });
  });

  return tl;
}
```
