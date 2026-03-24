---
lastUpdated: 2026-03-23
category: styles
---

# Animation Studio Styles for SVG

Each animation style has distinctive visual conventions that can be translated into SVG. This reference covers film and TV animation studio styles, with focus on character proportions, line treatment, color palettes, and dimensionality techniques.

---

## Looney Tunes (Tex Avery / Chuck Jones)

**Visual Characteristics:**
- Extreme squash and stretch — pushed to the absolute limits of abstraction
- Fast-paced, wildly exaggerated emotions: eyes pop out of head, jaws drop to floor
- Self-referential, fourth-wall breaking — characters know they're in a cartoon
- Characters built from simple round forms but designed to be highly elastic
- Heavy black outlines on characters, smooth and confident
- Bright, saturated colors on characters contrasted with soft painterly backgrounds
- Backgrounds painted in loose watercolor/gouache style (layout artist Maurice Noble)
- Movement defines the style more than static design — poses anticipate and follow through
- Smear frames: characters distort into blurs during fast motion

**SVG Techniques:**
- Base characters on `<ellipse>` and `<circle>` — everything is round and stretchable
- Thick `stroke-width="3"` outlines with `stroke="#1A1A1A"` on character elements
- White gloves: `<ellipse>` with 3 knuckle lines, always visible
- Squash and stretch: use `transform="scale(1.3, 0.7)"` for squash, `scale(0.7, 1.3)"` for stretch
- Eyes: large white `<ellipse>` with floating `<circle>` pupils — pupils move independently of head
- For "take" reactions (extreme surprise): scale eyes to 3-4x normal, extend jaw path downward
- Animate using GSAP `scaleX`/`scaleY` with elastic easing for that rubbery feel
- Backgrounds: use `<linearGradient>` and softer strokes (1px), muted colors to contrast with bright characters

**Color Palette:**
`#A0A0A0` (Bugs Bunny grey) `#FFFFFF` (gloves/eyes white) `#1A1A1A` (outline black) `#E8B4A0` (Bugs inner ears/skin pink) `#FF6600` (Daffy's beak/feet orange) `#000000` (Daffy's body) `#4CAF50` (background green) `#87CEEB` (sky blue) `#FFD700` (Tweety yellow) `#E74C3C` (accent red) `#F5A623` (carrot orange)

**Character Proportions:**
- Bugs Bunny: oval head, large front teeth, long ears (~head length), white gloves, ~1:3 head-to-body
- Daffy Duck: round head merging into body, wide flat bill, wild eyes, ~1:2
- Proportions are NOT fixed — they stretch, squash, and distort constantly based on action
- At rest: roughly realistic cartoon proportions; in motion: anything goes

**Key Shapes:**
Head: oval ellipse wider at cheeks with white cheek/mouth area overlay. Ears: tall narrow ellipses with inner pink fill.

---

## Pixar (Stylized 3D — Translated to SVG)

**Visual Characteristics:**
- Soft rounded forms with subtle dimensionality — not flat, not photorealistic
- Head-to-body ratio often 1:2 or 1:3, with eyes placed low on the head for youthful appeal
- Large, highly expressive eyes — the primary vehicle for emotion
- Smooth, rounded forms with no hard edges
- Warm color palettes with cinematic lighting (strong key light, soft fill, colored ambient)
- Subsurface scattering effect: warm pinkish glow at skin edges where light passes through
- Rich stylized textures — suggestive of material without photorealism
- Characters designed around a single dominant shape: round (friendly), square (sturdy), triangle (villainous)
- Strong silhouette design — character identity readable in shadow

**SVG Techniques:**
- Use `<radialGradient>` extensively to create dimensionality on flat SVG shapes
- Subsurface scattering: outer `<ellipse>` with `<radialGradient>` from skin color center to warm pink edges
- Eyes: large `<ellipse>` with complex iris built from concentric `<circle>` elements and a white highlight dot
- Use `<filter>` with `feGaussianBlur` for soft shadow effects beneath characters
- Rounded forms: high `rx`/`ry` values on `<rect>`, smooth `<path>` curves
- Lighting: overlay a semi-transparent `<radialGradient>` from white (top-left) to transparent for key light
- Rim light: thin bright `<path>` along one edge of the character silhouette

**Color Palette:**
`#F5D0B0` (warm skin) `#E8A882` (skin shadow) `#F8E8D8` (skin highlight) `#FFB6C1` (subsurface glow pink) `#4A90D9` (Pixar blue) `#2C3E50` (dark shadow) `#F39C12` (warm accent) `#ECF0F1` (light grey) `#1A1A1A` (outline — used sparingly) `#FFFFFF` (highlight) `#2ECC71` (accent green)

**Character Proportions:**
- Head-to-body ratio: 1:2 (children/cute characters) to 1:3 (adults)
- Eyes: placed in the lower 40% of the head, taking up 30-40% of face width
- Forehead is large — pushes eyes down for appealing proportions
- Noses and mouths are small relative to eyes
- Hands are slightly oversized for expressiveness

**Key Shapes:**
Head: rounded rectangle with high rx, filled with radialGradient for dimensionality. Eyes: large ellipses with concentric iris circles and white highlight dots.

---

## Disney Classic (2D Animation)

**Visual Characteristics:**
- Clean, flowing lines — the "Disney line" is smooth, confident, and elegant
- Characters built on contrasting foundational shapes: heroes use circles (soft, approachable), villains use triangles (sharp, dangerous)
- Large eyes placed low on the face — a key to Disney appeal
- Realistic proportions for human leads, exaggerated proportions for comic sidekicks
- Rich color palettes with strong warm vs. cool contrast (warm heroes, cool villains)
- Detailed backgrounds with atmospheric perspective: sharp foreground, soft background
- Hair flows and moves as a unified mass, not individual strands
- Strong use of silhouette — every character and pose must read as a filled shape
- Elegant S-curves and C-curves dominate the construction lines

**SVG Techniques:**
- Use `<path>` with smooth cubic bezier curves (`C` command) for flowing Disney lines
- `stroke-width="1.5"` to `stroke-width="2"` — clean and refined, not heavy
- Eyes: large `<ellipse>` with detailed iris (highlight, pupil, secondary highlight) — eyes are the soul of Disney characters
- Hair: single flowing `<path>` mass with gentle curves, filled with gradient for depth
- Hero shapes: build on `<circle>` and `<ellipse>` bases
- Villain shapes: build on `<polygon>` and angular `<path>` segments
- Use `<linearGradient>` for hair sheen and fabric folds
- Atmospheric perspective in backgrounds: stack layers with increasing `feGaussianBlur` and lower `opacity`

**Color Palette:**
`#F5D0B0` (skin base) `#2C1810` (dark hair) `#FFD700` (golden blonde) `#4169E1` (royal blue) `#800080` (villain purple) `#228B22` (forest green) `#DC143C` (crimson red) `#1A1A1A` (clean outline) `#FFFFFF` (highlight) `#F0E68C` (warm glow) `#4B0082` (indigo shadow) `#FFB347` (warm accent)

**Character Proportions:**
- Princesses/Heroes: head-to-body ratio ~1:6.5 to 1:7 (elegant, realistic)
- Comic sidekicks: ~1:2 to 1:3 (round, exaggerated)
- Villains: ~1:5, elongated, angular features, high cheekbones
- Eyes: large, almond-shaped, with visible lash lines, placed in the lower third of the head
- Disney heroines: small nose, defined lips, large expressive eyes

**Key Shapes:**
Face: elegant oval ellipse with thin 1.5px stroke. Eyes: almond-shaped paths with detailed concentric iris circles and individual eyelash paths.

---

## Claymation / Aardman (Wallace & Gromit)

**Visual Characteristics:**
- Rounded, bulbous forms that evoke hand-shaped clay — nothing is perfectly geometric
- Visible "texture" suggesting fingerprints and clay imperfections
- Characters: round heads, wide mouths (especially Wallace), small bead-like eyes
- Limited natural palette reflecting actual clay colors: browns, greens, cream, red
- Slightly imperfect, organic shapes — edges are soft and irregular, never crisp
- Miniature-world feel in backgrounds: detailed sets with tiny props and textures
- Wallace: elongated head, enormous mouth with visible teeth, small eyes perched on top of head
- Gromit: perfectly round head, large nose, NO mouth, all emotion conveyed through eyebrow position
- Characters have a chunky, tactile quality — you can almost feel the weight of the clay

**SVG Techniques:**
- Use `<path>` with slightly wobbly curves rather than `<ellipse>` — nothing should look machine-perfect
- Add clay texture: overlay clusters of tiny `<circle>` elements (r="0.5" to r="1.5") at low opacity for fingerprint marks
- Or use `<filter>` with `feTurbulence` (type="fractal", baseFrequency="0.05") and `feDisplacementMap` for clay surface noise
- Wallace's mouth: wide `<path>` arc covering lower third of head, filled with dark interior and individual `<rect>` teeth
- Gromit's expression: a single `<ellipse>` or `<path>` for the eyebrow — its angle IS the emotion
- Avoid perfect symmetry — slightly offset features for hand-made feel
- Use matte, non-glossy fills — no gradients unless for subtle dimensionality

**Color Palette:**
`#F5E6C8` (cream/clay base) `#8B6914` (brown clay) `#5B7744` (green clay) `#C0392B` (red clay) `#2C3E50` (dark brown/black) `#D4A574` (skin clay) `#E8D8C0` (light clay) `#FFFFFF` (Wallace's shirt white) `#4A7C4B` (Gromit's collar green) `#1A1A1A` (eyes/details)

**Character Proportions:**
- Wallace: head-to-body ratio ~1:2.5, elongated head (taller than wide), mouth takes up bottom 40% of head, tiny eyes up top, bald with small ears
- Gromit: head-to-body ratio ~1:2, perfectly round head, large round nose dominates lower face, no visible mouth at all, ears are floppy
- Shaun the Sheep: almost all head and wool, tiny stick legs, simple dot eyes
- Everything has weight and volume — characters feel solid and grounded

**Key Shapes:**
Head: elongated wobbly path (taller than wide) with clay texture filter. Mouth: wide arc path covering lower third of head with individual rect teeth inside.

---

## Studio Ghibli (Hayao Miyazaki)

**Visual Characteristics:**
- Hand-drawn animation combined with watercolor-painted backgrounds
- Simple, clean-lined characters (flat colors, minimal shading) placed against complex, painterly environments
- Soft pastel palette drawn from nature: greens, blues, warm golden lighting
- Semi-realistic proportions — closer to real humans than typical anime
- Large expressive eyes but NOT extreme anime style — more natural, rounder
- Rich environmental detail: every plant, cloud, stone, and building is lovingly rendered
- Color palette shifts with mood: warm golden tones = comfort and safety, cool blue-grey = melancholy or danger
- Movement in Ghibli is fluid and natural — wind in hair, fabric rippling, grass swaying
- Strong sense of atmosphere — light, weather, and time of day are characters themselves

**SVG Techniques:**
- Characters: use `<path>` with clean 1.5-2px strokes, flat color fills — keep them simple
- Backgrounds: use layered `<rect>` and `<path>` with `<linearGradient>` and `<radialGradient>` for atmospheric depth
- Watercolor effect: semi-transparent overlapping shapes with `opacity="0.3"` to `opacity="0.7"`
- Hair: draw as a single flowing mass using `<path>` curves, not individual strands
- Eyes: large `<ellipse>` with detailed iris — concentric circles of color with a highlight dot
- Use `<filter>` with `feGaussianBlur` on background layers for atmospheric perspective
- Wind effects: animate hair and clothing paths with gentle `<animateTransform>` rotations

**Color Palette:**
`#5B8C5A` (forest green) `#87CEEB` (sky blue) `#F0E68C` (golden light) `#8FBC8F` (sage green) `#4682B4` (steel blue) `#DEB887` (burlap/wood) `#F5DEB3` (wheat) `#1A1A1A` (line art) `#FFFFFF` (highlight) `#FFF8DC` (warm glow) `#708090` (slate grey — melancholy scenes) `#E8B4B8` (blush pink)

**Character Proportions:**
- Head-to-body ratio: ~1:5 to 1:6 for adults (semi-realistic)
- Children: ~1:4, slightly larger heads but still natural
- Eyes: large and round but with visible iris detail — not the extreme saucer eyes of shoujo manga
- Noses are often just a small line or dot
- Mouths are small, simple — emotion carried by eyes and body language

**Key Shapes:**
Face: soft oval ellipse with thin 1.5px clean stroke. Eyes: large ellipses with concentric iris circles (3 layers of color) and a white highlight dot, plus subtle blush ellipses on cheeks.
