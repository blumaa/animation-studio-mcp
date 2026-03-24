---
lastUpdated: 2026-03-24
category: principles
---

# UX Motion Design — Principles, Timing & Transitions

How to use animation to improve usability, not just decoration. Covers the 12 UX motion principles, Material Design transition patterns, duration/easing guidelines, and functional animation types.

---

## The 12 Principles of UX in Motion

From the UX in Motion Manifesto by Issara Willenskomer. These are NOT the Disney 12 principles — these are specific to UI/UX usability.

### 1. Easing
Acceleration and deceleration make motion feel natural. Objects don't start and stop instantly — they ramp up and wind down. Easing tells users about the nature of an object (heavy vs light, urgent vs calm).

### 2. Offset & Delay
Staggered timing between related elements creates visual hierarchy and directs attention. Related to Disney's "Follow Through and Overlapping Action" but applied to UI — elements that move together but with slight delays communicate grouping and sequence.

### 3. Parenting
Link child elements to a parent's motion. When a parent moves, children follow — but can have their own offset behaviors (scale, rotation, position). Creates clear visual hierarchies.

### 4. Transformation
When an object changes shape or function, animate the transition to maintain identity. A hamburger icon morphing into an X, a FAB expanding into a toolbar. The user understands it's the same element, not a replacement.

### 5. Value Change
When numeric or text values change, animate the transition (counting up, sliding digits). Helps users notice changes and understand magnitude.

### 6. Masking
Use the boundary of an object to reveal or hide content. The shape itself becomes the transition — a circle expanding to reveal a page, a card edge wiping to show new content. Creates narrative flow.

### 7. Overlay
Communicate depth and layering. Elements sliding over others, modals appearing above content, drawers pushing from the side. Motion tells users what's in front and what's behind.

### 8. Cloning
When a new element is born from an existing one (a list item spawning a detail view, a button creating a notification), animate the origin. Users understand where the new thing came from.

### 9. Parallax
Elements at different depths move at different speeds. Creates a sense of space and immersion. Background moves slowly, foreground moves fast. Used in scrolling experiences and scene transitions.

### 10. Obscuration
Motion that reveals what's behind an element — blur transitions, opacity changes, glass effects. Communicates the existence of content without showing it fully.

### 11. Dimensionality
Elements that fold, flip, or rotate in 3D space to reveal new content or change state. A card flipping to show its back, a panel folding open.

### 12. Dolly & Zoom
Camera-like motion — zooming into a detail view or pulling back to show context. Creates a spatial mental model of the interface.

---

## Material Design 3 — Transition Patterns

### Container Transform
A visible connection between two UI elements by seamlessly transforming one into another. The most powerful transition for maintaining context.

**Use for:** List item → detail page, FAB → toolbar, chip → card, thumbnail → full image
**How:** The outgoing element's container morphs shape, position, and size into the incoming element's container. Content cross-fades during the morph.
**GSAP:** Use MorphSVGPlugin for shape morphing + simultaneous position/scale tween.

### Shared Axis
Elements transition along a shared x, y, or z axis to reinforce spatial relationships.

**Use for:** Tab switching (x-axis), stepper/wizard (x-axis), list sorting (y-axis), parent→child navigation (z-axis)
**How:** Outgoing slides out in one direction, incoming slides in from the same direction. Both move simultaneously.
**GSAP:** `gsap.to(outgoing, { x: -100, opacity: 0 })` + `gsap.from(incoming, { x: 100, opacity: 0 })`

### Fade Through
Sequential fade out → fade in with a subtle scale on the incoming element. For elements that don't have a strong spatial relationship.

**Use for:** Bottom nav switching, content replacement, filter changes
**How:** Outgoing fades to 0 opacity. After a brief pause, incoming fades from 0 + scales from 92% to 100%.
**GSAP:** `tl.to(out, { opacity: 0, duration: 0.15 }).from(in, { opacity: 0, scale: 0.92, duration: 0.15 })`

### Fade
Simple opacity transition for elements entering or exiting within the screen bounds.

**Use for:** Tooltips, snackbars, dialogs, toasts
**How:** Fade in with ease-out, fade out with ease-in. Optionally add slight y-offset (8-16px).
**GSAP:** `gsap.from(el, { opacity: 0, y: 8, duration: 0.2, ease: "power2.out" })`

---

## Duration Guidelines

### By action type

| Action | Duration | Why |
|--------|----------|-----|
| Micro-interaction (button press, toggle) | 100-200ms | Must feel instant, responsive |
| Small transition (tooltip, fade) | 150-250ms | Quick but perceptible |
| Medium transition (modal, drawer) | 250-350ms | Enough to track visually |
| Large transition (page, full-screen) | 300-500ms | Complex motion needs time |
| Complex choreography (staggered list) | 400-700ms total | Individual items 50-100ms each |

### Rules of thumb
- **Never exceed 500ms** for functional UI animation — users perceive waiting
- **Enter > Exit**: Entering elements take ~50ms longer than exiting (300ms in, 250ms out) — entering needs attention, exiting should be quick
- **Small elements = short duration**: A 16px icon toggle needs less time than a full-screen transition
- **Distance matters**: Elements traveling further need proportionally more time
- **Mobile = slightly longer**: Touch interactions benefit from 10-20% longer durations than desktop

---

## Easing Guidelines

### The three primary easings

**Ease-out (deceleration)** — Most common in UI. Starts fast, ends slow.
- Use for: Elements **entering** the screen (modals, dropdowns, new content)
- Feel: Responsive, energetic arrival that settles naturally
- CSS: `cubic-bezier(0, 0, 0.2, 1)` or `ease-out`
- GSAP: `"power2.out"` or `"power3.out"`

**Ease-in (acceleration)** — Less common. Starts slow, ends fast.
- Use for: Elements **exiting** the screen (dismissing, closing, sliding away)
- Feel: Deliberate departure that accelerates out of view
- CSS: `cubic-bezier(0.4, 0, 1, 1)` or `ease-in`
- GSAP: `"power2.in"` or `"power3.in"`

**Ease-in-out (acceleration + deceleration)** — For movement WITHIN the screen.
- Use for: Elements **repositioning** (sorting, reordering, morphing)
- Feel: Natural, car-like motion — accelerate, cruise, decelerate
- CSS: `cubic-bezier(0.4, 0, 0.2, 1)` or `ease-in-out`
- GSAP: `"power2.inOut"`

### When NOT to ease
- **Linear** (`ease: "none"`): Use for continuous motion like loading spinners, progress bars, clock hands. Anything that shouldn't feel like it's starting or stopping.

---

## Functional Animation Types

### 1. Feedback
Acknowledge user actions. Button press ripple, form validation shake, success checkmark.
- Duration: 100-200ms
- Easing: ease-out

### 2. State Change
Communicate a change in element state. Toggle on/off, expand/collapse, active/inactive.
- Duration: 200-300ms
- Easing: ease-in-out

### 3. Navigation
Guide users between views or sections. Page transitions, tab switches, back navigation.
- Duration: 250-400ms
- Easing: ease-out for enter, ease-in for exit

### 4. Attention
Direct user attention to something important. Notification badge pulse, new message indicator, error highlight.
- Duration: 300-600ms (can loop)
- Easing: ease-in-out with yoyo

### 5. Loading/Progress
Show that work is happening. Skeleton screens, spinners, progress bars.
- Duration: continuous or 1-2s loops
- Easing: linear for progress, ease-in-out for pulse

### 6. Delight
Purely emotional — celebrate, surprise, reward. Confetti on completion, character reactions, easter eggs.
- Duration: 500-1000ms
- Easing: elastic or bounce
- **Use sparingly** — only when the emotional payoff justifies the time

---

## Anti-Patterns — When NOT to Animate

1. **Don't animate things that need to be read immediately** — error messages, critical alerts
2. **Don't animate on every state change** — only when the transition helps understanding
3. **Don't use animation to hide slow performance** — fix the performance instead
4. **Don't make users wait for animations to finish** before they can interact
5. **Respect prefers-reduced-motion** — always provide a no-animation fallback
6. **Don't animate more than 2-3 things simultaneously** — overwhelms attention
7. **Never exceed 10 seconds** for any animation sequence — users will leave

---

## GSAP Quick Reference for UX Motion

```js
// Feedback — button press
gsap.to(btn, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });

// State change — toggle
gsap.to(toggle, { x: 24, backgroundColor: "#34d399", duration: 0.2, ease: "power2.inOut" });

// Navigation — enter from right
gsap.from(page, { x: "100%", opacity: 0, duration: 0.3, ease: "power2.out" });

// Navigation — exit to left
gsap.to(page, { x: "-100%", opacity: 0, duration: 0.25, ease: "power2.in" });

// Attention — pulse
gsap.to(badge, { scale: 1.2, duration: 0.4, ease: "sine.inOut", yoyo: true, repeat: -1 });

// Container transform — card to detail
gsap.to(card, { width: "100vw", height: "100vh", x: 0, y: 0, borderRadius: 0, duration: 0.35, ease: "power2.inOut" });

// Staggered list enter
gsap.from(items, { y: 20, opacity: 0, duration: 0.3, stagger: 0.05, ease: "power2.out" });

// Fade through (Material Design 3)
const tl = gsap.timeline();
tl.to(outgoing, { opacity: 0, duration: 0.15, ease: "power1.in" });
tl.from(incoming, { opacity: 0, scale: 0.92, duration: 0.15, ease: "power2.out" });
```

---

## Sources

- UX in Motion Manifesto — Issara Willenskomer
- Material Design 3 — Transition Patterns
- NN/g — Executing UX Animations: Duration and Motion Characteristics
- The Ultimate Guide to Proper Use of Animation in UX — Taras Skytskyi
