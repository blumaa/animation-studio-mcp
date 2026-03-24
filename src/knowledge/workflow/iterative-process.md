---
lastUpdated: 2026-03-22
category: workflow
---

# Animation Studio Workflow

## The Cardinal Rule

Professional animators follow one rule above all else: **iterate, don't guess.** Every frame gets reviewed. Every scene gets checked. The render-check-fix loop is not optional — it is the process.

As the animation community puts it: "The best way to learn is by start doing it." Don't over-plan. Make something, look at it, fix it, look again.

---

## The Iterative Creative Process

### Phase 1: Plan (Brief — Don't Over-Collect)

1. Use `scene_blueprint` to generate scene architecture from the description
2. Use `animation_plan` to plan the motion layer
3. Review the blueprint — does it capture all elements the user described?
4. Consult `animation_principles` for the 12 Disney Principles relevant to your scene

**Keep it brief.** Professional animators emphasize: don't over-collect materials before starting. A 2-minute plan is better than a 20-minute plan if it means you start making something sooner.

### Phase 2: Rough Layout

1. Write the SVG structure following the blueprint's layer hierarchy
2. Place elements with approximate positions — focus on **composition**, not detail
3. Use simple shapes first. Don't draw fully-fledged characters before the layout is right
4. **RENDER** with `render_svg` using `showBoundingBoxes: true` to verify spatial layout
5. Check: Are all elements visible? Properly sized? Well-distributed?

This is like the "key poses" step in traditional animation — get the big shapes right before adding detail.

### Phase 3: Refine

1. Add detail to each element (paths, gradients, textures)
2. **RENDER** again after every significant change
3. Use `inspect_element` to verify individual elements in isolation
4. Run `validate_scene` to catch off-viewport, overlap, and composition issues
5. Fix every issue the validator reports, then **RENDER** again to confirm

### Phase 4: Animate

1. Add GSAP animations following the `animation_plan`
2. Apply the 12 Principles — especially Anticipation, Follow-Through, and Easing
3. Study real-world movement for reference (how does a flag flutter? how does a wheel spin? how does a bird flap?)
4. Use `render_animation_gif` to verify motion quality
5. Use `storyboard` to check keyframe poses

### Phase 5: Quality Gate (The Studio Review)

Professional animation studios always have a review step — storyboard reviews, animation dailies, compositing reviews. Tools like SyncSketch, Frame.io, and Shotgrid exist specifically for this. Our `validate_scene` tool is the automated equivalent.

1. Run `validate_scene` one final time
2. Use `compare_svgs` to compare your final vs initial rough layout
3. Verify all interactive elements have IDs and respond correctly
4. Confirm nothing is off-viewport or occluded

---

## The Render Loop

The minimum viable workflow is:

```
change → render_svg → review → fix → render_svg → confirm
```

**Minimum 2 renders per scene. Complex scenes need 4-6.**

Every time you change position, scale, or add/remove elements: render. Every time you fix a validation issue: render. If you haven't rendered after a change, you haven't verified it.

---

## Common Mistakes

### 1. "Render Once and Ship"
The #1 mistake. You write the SVG, render it once to see the general shape, and call it done. This is like a painter who only looks at their canvas once. **Always re-render after fixes.**

### 2. Off-Viewport Elements
UI panels, menus, slide-in drawers, and tooltips are frequently positioned outside the viewBox. This happens because their "hidden" state puts them off-screen, but the SVG viewport clips them. **Always render with `showBoundingBoxes: true` after adding any positioned element.**

### 3. Element Occlusion
When layering elements (hats on heads, accessories on characters, UI overlays), later elements in the SVG source render on top. A helmet can cover a face. A button can hide text. **Use `inspect_element` on the potentially occluded element to confirm it's visible.**

### 4. Scale Mismatches
Characters should occupy 10-30% of the scene height. Props should be proportional to characters. If an element is below 1% of the viewBox area, it's likely invisible at normal viewing distance. **`validate_scene` catches this automatically.**

### 5. Composition Imbalance
Putting everything on one side of the scene looks unbalanced. Use the rule of thirds. Center important elements. Distribute secondary elements to create visual balance. **`validate_scene` flags when 70%+ of elements are in one third of the scene.**

### 6. Skipping the 12 Principles
Every animation should apply at least: Timing (duration choices), Easing (slow in/slow out), Anticipation (wind-up before action), Follow-Through (elements settle after action), and Secondary Action (supporting motion). Don't just make things move linearly — that looks robotic.

---

## Tool Usage Order

| Step | Tool | Purpose | When to Use |
|------|------|---------|-------------|
| 1 | `scene_blueprint` | Plan scene structure | Always first |
| 2 | `animation_plan` | Plan motion | After blueprint |
| 3 | `render_svg` (showBoundingBoxes) | Verify rough layout | After writing SVG |
| 4 | `inspect_element` | Check individual elements | When something looks wrong |
| 5 | `validate_scene` | Automated quality scan | After layout is roughly right |
| 6 | `render_svg` | Verify after fixes | After every fix |
| 7 | `render_animation_gif` | Verify animation | After adding GSAP |
| 8 | `validate_scene` | Final quality gate | Before delivering |

---

## Progressive Complexity

Start simple and build up — this is how professional animators learn and how scenes should be constructed:

1. **Simple shapes first** — rectangles and circles for placement
2. **Add detail** — paths, gradients, organic shapes
3. **Add character** — faces, expressions, accessories
4. **Add motion** — GSAP timelines
5. **Add interactivity** — click handlers, menus, controls

Don't try to draw a fully-detailed character with accessories and animations in one pass. Build up layer by layer, verifying each layer with `render_svg`.

---

## Quality Checklist (Before Delivering)

- [ ] All elements from the description are present and visible
- [ ] No elements are off-viewport (`validate_scene` passes)
- [ ] No unintended overlap/occlusion
- [ ] All animatable elements have IDs
- [ ] Scene composition is balanced
- [ ] Rendered at least twice (rough + final)
- [ ] Interactive elements are accessible and responsive
- [ ] Animations apply the 12 Principles (at minimum: easing, timing, anticipation)
- [ ] Colors are intentional and harmonious (60-30-10 rule)

---

## Reference: Industry Context

The workflow above mirrors professional animation pipelines:

- **Storyboard → Layout → Animation → Cleanup → Compositing → Review**
- At every stage, work is reviewed before moving to the next
- The Animator's Survival Kit (Richard Williams) and The Illusion of Life (Thomas & Johnston) both emphasize iterative refinement
- Studios like Ghibli, Cartoon Saloon, and Pixar all have formal review steps (dailies, director review)
- Our `validate_scene` and `render_svg` tools serve the same function as SyncSketch or Frame.io reviews

The difference: we do it in seconds instead of days.
