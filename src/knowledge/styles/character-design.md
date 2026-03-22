---
lastUpdated: 2026-03-22
category: styles
---

# Character Design for SVG Animation

Designing characters for SVG animation requires balancing visual appeal with technical constraints. Characters must be expressive with minimal elements, constructed from animatable parts, and readable at various sizes.

---

## Simplification for SVG

The best SVG characters use the fewest shapes to convey the most personality. Every shape must earn its place.

### Simplification Process

1. **Start with the real form** -- what does the character look like in full detail?
2. **Identify essential features** -- what makes this character recognizable? (A big nose? Spiky hair? Round glasses?)
3. **Reduce to basic shapes** -- replace complex anatomy with circles, ellipses, rectangles, triangles
4. **Test at small size** -- if the character reads at 50x50 pixels, the simplification works
5. **Remove one more thing** -- whatever you think is the minimum, remove one more element. If it still reads, you have found the right level.

### Levels of Simplification

**Detailed (15-30 SVG elements):** Full face with pupils, irises, lids, brows, nostrils, lips, ear shapes. Good for close-up character portraits where expression is the focus.

**Medium (8-15 SVG elements):** Face with dot eyes, simple nose, mouth curve, hair shape, body outline. The sweet spot for most animated characters.

**Minimal (3-7 SVG elements):** Head shape, two dot eyes, body shape. Works for background characters, icons, and very stylized work.

**Ultra-minimal (1-3 SVG elements):** A shape with eyes. A circle with two dots. This is where shape language matters most because there is nothing else to rely on.

```svg
<!-- Ultra-minimal character: just a shape and eyes -->
<g id="blob-character">
  <ellipse cx="50" cy="55" rx="30" ry="25" fill="#5DADE2" />
  <circle cx="42" cy="50" r="4" fill="#1a1a1a" />
  <circle cx="58" cy="50" r="4" fill="#1a1a1a" />
</g>
<!-- This reads as a character. Two dots on a shape = face. -->
```

---

## Shape Language

The shapes you choose communicate personality before the character moves or speaks.

### Circles and Rounded Shapes = Friendly, Safe, Soft
- Babies, cute animals, friendly NPCs, non-threatening characters
- Use `<circle>`, `<ellipse>`, paths with large `rx`/`ry` values
- Rounded corners on rectangles (`rx="10"`)

```svg
<g id="friendly-character">
  <circle cx="60" cy="50" r="30" fill="#F8C471" />        <!-- round head -->
  <ellipse cx="60" cy="100" rx="25" ry="30" fill="#5DADE2" /> <!-- round body -->
  <circle cx="50" cy="45" r="5" fill="#1a1a1a" />          <!-- round eyes -->
  <circle cx="70" cy="45" r="5" fill="#1a1a1a" />
  <path d="M 50,60 Q 60,70 70,60" stroke="#1a1a1a"
        stroke-width="2" fill="none" />                     <!-- curved smile -->
</g>
```

### Squares and Rectangles = Stable, Strong, Dependable
- Heroes, tough characters, authority figures, buildings
- Use `<rect>`, blocky `<polygon>` shapes
- Angular jaws, broad shoulders, thick limbs

```svg
<g id="strong-character">
  <rect x="35" y="25" width="50" height="45" rx="5" fill="#E8AE68" /> <!-- square head -->
  <rect x="25" y="72" width="70" height="60" rx="3" fill="#2E86AB" /> <!-- wide body -->
  <rect x="42" y="38" width="8" height="6" rx="1" fill="#1a1a1a" />   <!-- block eyes -->
  <rect x="62" y="38" width="8" height="6" rx="1" fill="#1a1a1a" />
  <rect x="50" y="55" width="14" height="5" rx="2" fill="#1a1a1a" />  <!-- flat mouth -->
</g>
```

### Triangles and Angular Shapes = Dynamic, Dangerous, Cunning
- Villains, fast characters, sharp/witty characters, predators
- Use `<polygon>`, pointed `<path>` segments
- Pointed chins, sharp ears, angular eyebrows, tapered limbs

```svg
<g id="villain-character">
  <polygon points="60,15 90,65 30,65" fill="#8E44AD" />    <!-- triangle head -->
  <polygon points="60,67 85,130 35,130" fill="#2C3E50" />  <!-- triangle body -->
  <polygon points="47,40 52,35 57,42" fill="#F1C40F" />    <!-- angular eye left -->
  <polygon points="63,42 68,35 73,40" fill="#F1C40F" />    <!-- angular eye right -->
  <path d="M 50,55 L 60,52 L 70,55" stroke="#1a1a1a"
        stroke-width="2" fill="none" />                     <!-- angular smirk -->
</g>
```

### Combining Shapes for Complexity

Real characters often combine shape languages. A hero might have a round, friendly head on a strong rectangular body. A tricky character might have a round face with sharp, angular features.

```svg
<!-- Wise mentor: round (friendly) head + triangle (dynamic) hat + rectangle (stable) body -->
<g id="mentor">
  <polygon points="60,5 85,40 35,40" fill="#6C3483" />     <!-- pointy hat -->
  <circle cx="60" cy="55" r="22" fill="#FDEBD0" />         <!-- round friendly face -->
  <rect x="40" y="75" width="40" height="50" rx="4" fill="#1A5276" /> <!-- stable body -->
</g>
```

---

## Proportion and Exaggeration

### Head-to-Body Ratios

Proportion communicates age, personality, and style:

| Ratio | Effect | Use For |
|---|---|---|
| 1:1 (huge head) | Cute, childlike, chibi | Mascots, cute characters |
| 1:2 | Cartoony, appealing | Most cartoon characters |
| 1:3 | Slightly stylized | Older children, teens |
| 1:5-6 | Semi-realistic | Adult characters |
| 1:7-8 | Realistic proportions | Realistic style |
| 1:9+ | Heroic/elongated | Fashion, superheroes |

```svg
<!-- 1:1 ratio: chibi/cute -->
<g id="chibi">
  <circle cx="60" cy="40" r="30" fill="#F8C471" />          <!-- head is BIG -->
  <ellipse cx="60" cy="85" rx="15" ry="20" fill="#5DADE2" /> <!-- body is small -->
</g>

<!-- 1:3 ratio: standard cartoon -->
<g id="cartoon">
  <circle cx="60" cy="35" r="20" fill="#F8C471" />          <!-- head -->
  <rect x="45" y="55" width="30" height="60" rx="5" fill="#5DADE2" /> <!-- body -->
</g>
```

### What to Exaggerate

- **Eyes:** The primary vehicle for expression. Bigger = more expressive. Most cartoon characters have eyes that are 25-40% of the head size.
- **Hands:** Exaggerated hands make gestures readable. Oversized relative to the arm.
- **Head:** Larger heads give more room for expression and feel more "animated."
- **Defining feature:** Whatever makes the character unique, push it further. Big nose? Make it bigger. Bushy eyebrows? Make them bushier.
- **Silhouette:** The overall shape should be distinctive and exaggerated enough to recognize as a solid black fill.

---

## Constructing Characters from SVG Primitives

### The Group Hierarchy

Structure SVG characters as a hierarchy of `<g>` groups for clean animation:

```svg
<g id="char-hero">
  <!-- Entire character can be moved/scaled as one unit -->

  <g id="char-hero-body">
    <!-- Body group: torso, arms, legs -->
    <rect id="char-hero-torso" x="40" y="70" width="40" height="50"
          rx="5" fill="#2E86AB" />

    <g id="char-hero-arm-left">
      <!-- Arm pivot at shoulder -->
      <rect x="20" y="72" width="22" height="8" rx="4"
            fill="#E8AE68" />
      <circle id="char-hero-hand-left" cx="20" cy="76" r="6"
              fill="#E8AE68" />
    </g>

    <g id="char-hero-arm-right">
      <rect x="78" y="72" width="22" height="8" rx="4"
            fill="#E8AE68" />
      <circle id="char-hero-hand-right" cx="100" cy="76" r="6"
              fill="#E8AE68" />
    </g>

    <g id="char-hero-legs">
      <rect id="char-hero-leg-left" x="44" y="118" width="12" height="30"
            rx="4" fill="#2C3E50" />
      <rect id="char-hero-leg-right" x="64" y="118" width="12" height="30"
            rx="4" fill="#2C3E50" />
    </g>
  </g>

  <g id="char-hero-head">
    <!-- Head group: face, eyes, mouth, hair -->
    <circle id="char-hero-face" cx="60" cy="45" r="25"
            fill="#E8AE68" />

    <g id="char-hero-eyes">
      <g id="char-hero-eye-left">
        <ellipse cx="50" cy="42" rx="6" ry="7" fill="white" />
        <circle id="char-hero-pupil-left" cx="50" cy="43" r="3"
                fill="#1a1a1a" />
      </g>
      <g id="char-hero-eye-right">
        <ellipse cx="70" cy="42" rx="6" ry="7" fill="white" />
        <circle id="char-hero-pupil-right" cx="70" cy="43" r="3"
                fill="#1a1a1a" />
      </g>
    </g>

    <path id="char-hero-mouth"
          d="M 50,56 Q 60,63 70,56"
          stroke="#1a1a1a" stroke-width="2" fill="none"
          stroke-linecap="round" />

    <path id="char-hero-hair"
          d="M 38,35 Q 40,15 60,12 Q 80,15 82,35"
          fill="#5D4037" stroke="none" />
  </g>
</g>
```

### Transform Origins

Set `transformOrigin` to the natural pivot point for each body part:

| Body Part | Transform Origin | Why |
|---|---|---|
| Head | `"center bottom"` | Pivots at the neck |
| Arm (upper) | `"left center"` or `"right center"` | Pivots at shoulder |
| Arm (lower) | `"left center"` or `"right center"` | Pivots at elbow |
| Hand | `"center center"` | Rotates around wrist |
| Leg (upper) | `"center top"` | Pivots at hip |
| Leg (lower) | `"center top"` | Pivots at knee |
| Foot | `"left center"` | Pivots at ankle |
| Entire character | `"center bottom"` | Pivots at feet (for jumps, squash) |
| Jaw/mouth | `"center top"` | Opens from the hinge |
| Eyebrows | `"center center"` | Raises/lowers evenly |

---

## Facial Expressions with Minimal SVG

Faces need surprisingly few elements to be expressive. The key variables are:

### Eye Modifications

```svg
<!-- Neutral -->
<circle cx="50" cy="40" r="4" fill="#1a1a1a" />

<!-- Happy: raised, slightly squished (scaleY < 1, move up) -->
<!-- Sad: lowered, eyebrows angled down -->
<!-- Surprised: larger (scale up) -->
<!-- Angry: narrow (scaleY < 1), eyebrows angled in -->
<!-- Sleepy: very narrow (scaleY very small) -->
```

```js
const expressions = {
  neutral: { eyeScaleY: 1, eyeY: 0, browRotation: 0, browY: 0,
             mouthPath: "M 45,58 Q 55,58 65,58" },
  happy:   { eyeScaleY: 0.7, eyeY: -2, browRotation: 0, browY: -3,
             mouthPath: "M 45,56 Q 55,65 65,56" },
  sad:     { eyeScaleY: 0.9, eyeY: 2, browRotation: -15, browY: 2,
             mouthPath: "M 45,62 Q 55,55 65,62" },
  angry:   { eyeScaleY: 0.6, eyeY: 1, browRotation: 20, browY: -1,
             mouthPath: "M 45,60 Q 55,55 65,60" },
  surprised: { eyeScaleY: 1.4, eyeY: -1, browRotation: 0, browY: -6,
               mouthPath: "M 52,58 Q 55,66 58,58 Q 55,66 52,58" },
  thinking: { eyeScaleY: 1, eyeY: -1, browRotation: -10, browY: -2,
              mouthPath: "M 48,60 Q 55,58 60,61" }
};

function setExpression(expr) {
  const e = expressions[expr];
  gsap.to("#char-hero-eyes", {
    scaleY: e.eyeScaleY,
    y: e.eyeY,
    duration: 0.2,
    transformOrigin: "center center"
  });
  gsap.to("#char-hero-brow-left", {
    rotation: -e.browRotation,
    y: e.browY,
    duration: 0.2
  });
  gsap.to("#char-hero-brow-right", {
    rotation: e.browRotation,
    y: e.browY,
    duration: 0.2
  });
  gsap.to("#char-hero-mouth", {
    attr: { d: e.mouthPath },
    duration: 0.25,
    ease: "power2.out"
  });
}
```

### Mouth Shapes

SVG mouth expressions using a single `<path>`:

```
Neutral:    M 45,58 Q 55,58 65,58        (flat line)
Smile:      M 45,56 Q 55,65 65,56        (curve down = smile)
Frown:      M 45,62 Q 55,55 65,62        (curve up = frown)
Open/Talk:  M 45,58 Q 55,68 65,58 Z      (closed path = open mouth)
"O" shape:  M 52,56 A 5,6 0 1,1 58,56 A 5,6 0 1,1 52,56  (ellipse)
Smirk:      M 45,60 Q 55,58 65,55        (asymmetric)
Gritting:   M 45,58 L 50,56 L 55,58 L 60,56 L 65,58  (zigzag = teeth)
```

### Blink Animation

Blinking is the simplest way to make a character feel alive:

```js
function blink(eyeSelector) {
  return gsap.to(eyeSelector, {
    scaleY: 0.05,
    transformOrigin: "center center",
    duration: 0.07,
    yoyo: true,
    repeat: 1,
    ease: "power2.in"
  });
}

// Random natural blinking
function startBlinking(eyeSelector) {
  function doBlink() {
    blink(eyeSelector);
    gsap.delayedCall(2 + Math.random() * 4, doBlink);
  }
  gsap.delayedCall(1 + Math.random() * 3, doBlink);
}

startBlinking("#char-hero-eyes");
```

---

## Body Poses and Silhouette Readability

### The Silhouette Test

Fill your character entirely black. If you can still tell:
1. What the character is doing
2. What emotion they are expressing
3. Which direction they face

...then the pose works. If not, adjust until the silhouette reads clearly.

### Strong Pose Principles

**Avoid twinning:** Both arms doing the same thing, both legs in the same position. Break the symmetry.

```svg
<!-- BAD: twinned pose (boring, stiff) -->
<line x1="80" y1="85" x2="55" y2="110" stroke="#333" stroke-width="4" />
<line x1="120" y1="85" x2="145" y2="110" stroke="#333" stroke-width="4" />

<!-- GOOD: asymmetric pose (dynamic, natural) -->
<line x1="80" y1="85" x2="50" y2="100" stroke="#333" stroke-width="4" />
<line x1="120" y1="85" x2="148" y2="120" stroke="#333" stroke-width="4" />
```

**Line of action:** Every pose should have a single flowing curve that runs through the entire body. This line defines the energy and direction of the pose.

```
Confident:  Straight vertical line, slight lean back
Dejected:   C-curve, hunched forward
Excited:    S-curve, leaning forward, arms up
Sneaky:     Deep C-curve, low center of gravity
Heroic:     Slight backward arc, chest out
```

**Contrast of angles:** If the shoulders tilt one way, the hips tilt the other (contrapposto). Creates visual interest and a natural feel.

### Common Pose Templates

```js
// Idle: subtle breathing + weight shift
const idlePose = gsap.timeline({ repeat: -1, yoyo: true });
idlePose
  .to("#char-body", { y: -2, scaleY: 1.01, duration: 2, ease: "sine.inOut" })
  .to("#char-head", { y: -1, rotation: 0.5, duration: 2.2, ease: "sine.inOut" }, "<");

// Victory: arms up, slight jump
const victoryPose = gsap.timeline();
victoryPose
  .to("#char", { y: -20, duration: 0.3, ease: "power2.out" })
  .to("#char-arm-left", { rotation: -150, duration: 0.25, transformOrigin: "right bottom" }, "<")
  .to("#char-arm-right", { rotation: 150, duration: 0.25, transformOrigin: "left bottom" }, "<")
  .to("#char-eyes", { scaleY: 0.6, duration: 0.15 }, "<")  // happy squint
  .to("#char-mouth", { attr: { d: "M 45,56 Q 55,68 65,56" }, duration: 0.2 }, "<");

// Thinking: hand on chin, look up
const thinkPose = gsap.timeline();
thinkPose
  .to("#char-arm-right", { rotation: -80, duration: 0.4, transformOrigin: "left bottom" })
  .to("#char-head", { rotation: -5, y: -3, duration: 0.3 }, "<0.1")
  .to("#char-eyes", { y: -3, duration: 0.3 }, "<");
```

---

## Character Breakdown Checklist

When constructing a new SVG character:

1. **Overall silhouette shape** -- what shape language? (round, square, triangular, or mixed)
2. **Head group** -- face shape, eyes (with pupils), eyebrows, mouth, nose (optional), hair/hat, ears (optional)
3. **Body group** -- torso shape, collar/neckline (serves as visual break between head and body for limited animation)
4. **Arms** -- each arm as its own group, with separate upper arm, lower arm, and hand if needed
5. **Legs** -- each leg as its own group, with upper leg, lower leg, foot if needed
6. **Accessories** -- anything that overlaps or moves independently (glasses, cape, weapon, bag, tail)
7. **Shadow** -- ground shadow as a separate element (ellipse at feet, can be animated independently)

**Total element count target:**
- Simple character: 10-20 SVG elements
- Standard character: 20-35 SVG elements
- Detailed character: 35-60 SVG elements
- Anything over 60 elements: consider if all elements are necessary
