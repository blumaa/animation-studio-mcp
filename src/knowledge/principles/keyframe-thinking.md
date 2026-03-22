---
lastUpdated: 2026-03-22
category: principles
---

# Keyframe Thinking: Planning Animation Before Code

Good animation is planned, not improvised. Keyframe thinking is the process of breaking motion down into its essential poses before writing a single line of code. This discipline saves time, produces better results, and makes complex sequences manageable.

---

## Decomposing Motion into Key Poses

Every animation, no matter how complex, can be reduced to a small number of essential poses. These are the frames that define the action -- if you removed everything else, the audience would still understand what happened.

### Types of Key Poses

**Extremes:** The furthest points of the motion. The highest point of a jump. The widest stretch of a yawn. The most rotated angle of a swing.

**Breakdowns:** The pose that defines the path between two extremes. In a head turn, the breakdown determines whether the head dips down through the turn (arc) or moves straight across (mechanical).

**Contact Poses:** Where the character makes or breaks contact with something. Foot hitting the ground, hand catching a ball, finger pressing a button.

**Storytelling Poses:** Poses that communicate emotion or narrative. The "before" and "after" of a reaction. The pose of surprise, the pose of realization.

### Example: Character Picking Up an Object

| Pose | Description | What It Communicates |
|---|---|---|
| Key 1: Idle | Standing upright, arms at sides | Starting state |
| Key 2: Notice | Head turns, eyes look down at object | Awareness |
| Key 3: Reach (anticipation) | Slight crouch, arm extends | Intent |
| Key 4: Grab (contact) | Hand wraps around object | Contact moment |
| Key 5: Lift (extreme) | Standing up, object raised | Accomplishment |
| Key 6: Hold (settle) | Relaxed pose with object | New idle state |

```js
// Translated to GSAP timeline positions
const tl = gsap.timeline();

tl
  // Key 1 -> Key 2: Notice (head turn + eye shift)
  .to("#head", { rotation: 15, duration: 0.3, ease: "power2.out" }, "notice")
  .to("#eyes", { x: 5, y: 3, duration: 0.2 }, "notice+=0.1")

  // Key 2 -> Key 3: Reach down (crouch + extend arm)
  .to("#body", { y: 30, scaleY: 0.9, duration: 0.4, ease: "power2.inOut" }, "reach")
  .to("#arm-right", { rotation: 60, duration: 0.4, ease: "power2.out" }, "reach")

  // Key 3 -> Key 4: Grab (hand closes)
  .to("#hand-right", { scale: 0.85, duration: 0.1 }, "grab")

  // Key 4 -> Key 5: Lift (stand back up with object)
  .to("#body", { y: 0, scaleY: 1, duration: 0.5, ease: "power2.out" }, "lift")
  .to("#arm-right", { rotation: -10, duration: 0.5 }, "lift")
  .to("#object", { y: -80, duration: 0.5 }, "lift")

  // Key 5 -> Key 6: Settle
  .to("#arm-right", { rotation: 0, duration: 0.3, ease: "power1.inOut" }, "settle")
  .to("#body", { scaleY: 1, duration: 0.2 }, "settle");
```

---

## Breakdowns and In-Betweens in Web Animation

In traditional animation, the lead animator draws key poses and an in-betweener draws the frames in between. In web animation, GSAP is your in-betweener -- the easing function determines how it interpolates.

### You Define the Keys, GSAP Draws the In-Betweens

```js
// You only specify the key poses. GSAP fills in everything between.
gsap.to("#pendulum", {
  keyframes: [
    { rotation: 30, duration: 0.5 },   // Extreme right
    { rotation: -25, duration: 0.5 },  // Extreme left (slightly less -- energy loss)
    { rotation: 20, duration: 0.45 },
    { rotation: -15, duration: 0.4 },
    { rotation: 0, duration: 0.35 }    // Settle at center
  ],
  transformOrigin: "top center",
  ease: "sine.inOut"
});
```

### Controlling the Breakdown Path

The breakdown drawing determines the path between extremes. In GSAP, you control this by adding intermediate keyframes or adjusting easing.

**Straight in-between (default):** GSAP interpolates linearly between values, modified by easing. This works for most motion.

**Favoring one extreme:** When you want the motion to spend more time near one pose:
```js
// Breakdown that "favors" the high pose (stays up longer)
gsap.to("#arm", {
  keyframes: [
    { rotation: 0, duration: 0 },       // Start pose
    { rotation: 80, duration: 0.3 },     // Extreme (up)
    { rotation: 70, duration: 0.4 },     // Breakdown favoring up -- still almost up
    { rotation: 0, duration: 0.2 }       // Return
  ],
  transformOrigin: "bottom center"
});
```

**Arc breakdown:** When the path between two poses should curve:
```js
// Instead of straight A-to-B, curve through a breakdown point
gsap.to("#ball", {
  keyframes: [
    { x: 0, y: 0, duration: 0 },           // Start
    { x: 100, y: -80, duration: 0.3 },     // Breakdown (arc peak)
    { x: 200, y: 0, duration: 0.3 }        // End
  ],
  ease: "power1.inOut"
});
```

---

## Planning Animations Before Coding

### Step 1: Define the Action in Words

Write a plain-language description of what happens. Be specific about the emotion and intent, not just the mechanical motion.

> "The character notices the treasure chest, gets excited (eyes widen, body perks up), rushes over eagerly, skids to a stop in front of it, then cautiously reaches for the lid."

### Step 2: Identify the Key Moments

Break the description into distinct beats:
1. Idle state
2. Notice (head turn)
3. Excitement reaction (eyes widen, body lifts)
4. Rush forward (fast movement with anticipation)
5. Skid to stop (overshoot and settle)
6. Cautious reach (slow, tentative arm extension)

### Step 3: Sketch the Key Poses

Even rough sketches on paper or in a drawing tool help enormously. For each key moment, draw:
- The character's overall silhouette
- The position of key body parts
- Any props or environmental elements
- Approximate position on the "stage"

You do not need to be a good artist. Stick figures work.

### Step 4: Note Timing and Spacing

For each transition between poses, decide:
- **Duration:** How long does this take? (fast = energetic, slow = careful)
- **Easing:** Does it accelerate, decelerate, or overshoot?
- **Overlap:** Does the next action start before this one finishes?

```
Pose 1 -> 2: 0.3s, ease-out (quick notice)
Pose 2 -> 3: 0.2s, back-out (snappy excitement)
Pose 3 -> 4: 0.5s, power3-in (accelerate into run)
Pose 4 -> 5: 0.3s, back-out + elastic settle (skid)
Pose 5 -> 6: 0.8s, power1-inOut (slow, cautious)
```

### Step 5: Map to SVG Element IDs

Identify which SVG elements need to animate for each transition:

```
Pose 1->2: #head (rotation), #eyes (x shift)
Pose 2->3: #eyes (scaleY, scaleX), #body (y, scaleY), #eyebrows (y)
Pose 3->4: #character (x), #legs (cycling rotation)
Pose 4->5: #character (x overshoot), #body (squash), dust particles
Pose 5->6: #arm-right (rotation), #hand (open->reaching)
```

### Step 6: Build the Timeline

Now coding is mechanical -- translating your plan into GSAP calls:

```js
const tl = gsap.timeline();

// Pose 1 -> 2: Notice
tl.addLabel("notice")
  .to("#head", { rotation: 25, duration: 0.3, ease: "power2.out" }, "notice")
  .to("#eyes", { x: 8, duration: 0.2 }, "notice+=0.1")

// Pose 2 -> 3: Excitement
  .addLabel("excited")
  .to("#eyes", { scaleY: 1.4, scaleX: 1.2, duration: 0.15, ease: "back.out(2)" }, "excited")
  .to("#body", { y: -15, scaleY: 1.05, duration: 0.2, ease: "back.out(1.5)" }, "excited")
  .to("#eyebrows", { y: -5, duration: 0.15 }, "excited")

// Pose 3 -> 4: Rush forward
  .addLabel("rush")
  .to("#character", { x: 400, duration: 0.5, ease: "power3.in" }, "rush")

// Pose 4 -> 5: Skid stop
  .addLabel("skid")
  .to("#character", {
    x: 420,
    duration: 0.1,
    ease: "power2.out"
  }, "skid")
  .to("#character", {
    x: 400,
    duration: 0.3,
    ease: "elastic.out(1, 0.5)"
  })
  .to("#body", {
    scaleX: 1.15, scaleY: 0.85,
    duration: 0.08,
    yoyo: true, repeat: 1
  }, "skid")

// Pose 5 -> 6: Cautious reach
  .addLabel("reach")
  .to("#arm-right", {
    rotation: 45,
    duration: 0.8,
    ease: "power1.inOut"
  }, "reach+=0.3")
  .to("#hand", {
    scale: 1.1,
    duration: 0.4
  }, "reach+=0.7");
```

---

## Storyboarding for Web Animation

### Frame Template

For each key frame in your storyboard, capture:

```
[Frame N] - Label: "action-name"
+-----------------------------------+
|                                   |
|   [rough sketch of the scene]     |
|                                   |
+-----------------------------------+
Time: X.Xs from start
Duration to next: X.Xs
Easing: ease description
Elements moving: #id1 (what), #id2 (what)
Audio/SFX: description (if any)
Notes: emotional beat, special considerations
```

### Storyboard to Timeline Mapping

Each storyboard frame becomes a label on your GSAP timeline:

```
Storyboard Frame    GSAP Label        Time
─────────────────   ──────────        ────
Frame 1: Idle       "idle"            0.0s
Frame 2: Trigger    "trigger"         0.5s
Frame 3: Reaction   "react"           0.8s
Frame 4: Action     "action"          1.2s
Frame 5: Climax     "climax"          2.0s
Frame 6: Settle     "settle"          2.5s
```

```js
const tl = gsap.timeline();
tl.addLabel("idle", 0)
  .addLabel("trigger", 0.5)
  .addLabel("react", 0.8)
  .addLabel("action", 1.2)
  .addLabel("climax", 2.0)
  .addLabel("settle", 2.5);

// Now add tweens at each label
tl.to("#element", { /* ... */ }, "trigger");
tl.to("#element", { /* ... */ }, "react");
// etc.
```

### Benefits of Labels
- Readable code that maps to your storyboard
- Easy to rearrange timing by changing label positions
- Can jump to any point: `tl.play("react")`
- Can add tweens relative to labels: `"react+=0.2"`

---

## Workflow Summary

1. **Write** the action in plain language
2. **Identify** the key moments (5-8 key poses is typical)
3. **Sketch** rough poses (paper, tablet, or mental image)
4. **Plan** timing between each pose (duration, easing, overlap)
5. **Map** poses to SVG element IDs and properties
6. **Label** your GSAP timeline to match your storyboard
7. **Build** the timeline, one transition at a time
8. **Refine** -- adjust timing, add secondary action, polish easing
9. **Test** at different speeds (`tl.timeScale(0.25)` for slow review)

This process turns a vague idea like "make the character do something cool" into a specific, achievable plan. The animation is designed before it is coded, which means fewer rewrites and better results.

---

## Debugging Tip: Timeline Scrubbing

GSAP timelines can be scrubbed manually for pose review:

```js
// Slow motion playback to check poses
tl.timeScale(0.2);

// Jump to a specific time to inspect a pose
tl.seek(1.5);
tl.pause();

// Step through frame by frame (approx 1 frame at 60fps)
tl.seek(tl.time() + 0.016);

// Use GSDevTools for visual scrubbing (GSAP bonus plugin)
GSDevTools.create({ animation: tl });
```
