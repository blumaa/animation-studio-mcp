---
lastUpdated: 2026-03-22
category: resources
---

# SVG Optimization

## SVGOMG (Web GUI)

- **URL:** https://jakearchibald.github.io/svgomg/
- **What it is:** A web-based GUI for SVGO by Jake Archibald. Paste or upload an SVG, toggle optimization options with checkboxes, and see the result in real time with a before/after size comparison.
- **Best for:** Quick one-off optimizations, learning what each SVGO plugin does, visual comparison of changes.

## SVGO CLI

- **URL:** https://github.com/svg/svgo
- **What it is:** The command-line SVG optimizer that powers SVGOMG, SVGR, and most SVG build tooling. Written in Node.js.

### Installation

```bash
npm install -g svgo
# or as a project dependency
npm install svgo --save-dev
```

### Basic Usage

```bash
# Optimize a single file
svgo input.svg -o output.svg

# Optimize in place
svgo input.svg

# Optimize a directory
svgo -f ./src/assets/svg/ -o ./src/assets/svg-optimized/

# Show optimization stats
svgo input.svg --pretty --indent=2
```

### Configuration File

Create `svgo.config.js` in your project root:

```js
module.exports = {
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          removeViewBox: false,       // Keep viewBox for responsive scaling
          cleanupIds: false,          // Keep IDs for animation targeting
          removeHiddenElems: false,   // Keep hidden elements (may be animated into view)
        },
      },
    },
    'removeDimensions',              // Remove width/height, rely on viewBox
    'sortAttrs',                     // Consistent attribute ordering
  ],
};
```

## Key SVGO Plugins

| Plugin | What It Does | Safe for Animation? |
|--------|-------------|---------------------|
| `removeDoctype` | Removes DOCTYPE declaration | Yes |
| `removeXMLProcInst` | Removes XML processing instructions | Yes |
| `removeComments` | Removes comments | Yes |
| `removeMetadata` | Removes `<metadata>` elements | Yes |
| `removeEditorsNSData` | Removes editor-specific namespaces (Inkscape, Illustrator) | Yes |
| `cleanupAttrs` | Cleans up whitespace in attributes | Yes |
| `mergeStyles` | Merges multiple `<style>` elements | Usually yes |
| `inlineStyles` | Moves CSS classes to inline styles | Caution — breaks class-based GSAP targeting |
| `removeUselessDefs` | Removes empty `<defs>` | Yes |
| `cleanupIds` | Minifies or removes IDs | NO — breaks animation targeting |
| `removeViewBox` | Removes viewBox attribute | NO — breaks responsive scaling |
| `removeHiddenElems` | Removes elements with display:none, visibility:hidden | NO — may remove elements animated into view |
| `collapseGroups` | Merges nested groups | NO — breaks group-based animation |
| `mergePaths` | Merges multiple paths into one | NO — breaks individual path animation |
| `convertShapeToPath` | Converts shapes (rect, circle) to paths | Caution — lose semantic meaning |
| `removeEmptyContainers` | Removes empty `<g>`, `<defs>` | Usually yes |
| `removeUnusedNS` | Removes unused namespace declarations | Yes |
| `sortAttrs` | Sorts attributes alphabetically | Yes |
| `removeDimensions` | Removes width/height, keeps viewBox | Yes, if viewBox exists |
| `convertPathData` | Optimizes path data (fewer decimal places, shorter commands) | Yes, but may change visual precision |

## Manual Optimization Tips

### Remove Metadata and Editor Cruft

Design tools add significant bloat. Remove these safely:

```xml
<!-- Remove these -->
<?xml version="1.0" encoding="UTF-8"?>
<!-- Generator: Adobe Illustrator 27.0, SVG Export Plug-In . SVG Version: 6.00 -->
<!DOCTYPE svg PUBLIC ...>
<metadata>...</metadata>
<sodipodi:namedview .../>  <!-- Inkscape -->
<dc:title>...</dc:title>   <!-- Dublin Core metadata -->
```

### Simplify Paths

- Reduce decimal precision: `d="M 10.123456 20.789012"` becomes `d="M10.12 20.79"`
- Use relative commands where shorter: `L100,200` vs `l50,50`
- Remove redundant commands: trailing `Z` after a closed shape that ends at its start

### Use viewBox Instead of width/height

```xml
<!-- Before: fixed size -->
<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">

<!-- After: responsive -->
<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
```

### Consolidate Styles

```xml
<!-- Before: repeated inline styles -->
<circle cx="10" cy="10" r="5" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2"/>
<circle cx="30" cy="10" r="5" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2"/>
<circle cx="50" cy="10" r="5" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2"/>

<!-- After: CSS class -->
<style>.dot { fill: #3b82f6; stroke: #1d4ed8; stroke-width: 2 }</style>
<circle class="dot" cx="10" cy="10" r="5"/>
<circle class="dot" cx="30" cy="10" r="5"/>
<circle class="dot" cx="50" cy="10" r="5"/>
```

### Remove Unnecessary Precision

Coordinates rarely need more than 2 decimal places for screen rendering.

```xml
<!-- Before -->
<path d="M 45.283746 92.184726 L 128.473625 45.827364"/>

<!-- After -->
<path d="M45.28 92.18L128.47 45.83"/>
```

## When NOT to Optimize

### Animation-Ready SVGs Need Structure

If you plan to animate an SVG with GSAP, do NOT apply aggressive optimization. Animation requires:

- **IDs preserved** — GSAP targets elements by ID (`#left-arm`, `#eye-group`).
- **Groups preserved** — `<g>` elements coordinate animation of child elements.
- **Readable structure** — You need to understand the SVG hierarchy to write animation code.
- **Hidden elements kept** — Elements with `opacity: 0` or off-screen may animate into view.
- **Shapes not merged** — Each animatable element must remain separate.

### Recommended Config for Animation SVGs

```js
// svgo.config.animation.js
module.exports = {
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          removeViewBox: false,
          cleanupIds: false,
          removeHiddenElems: false,
          collapseGroups: false,
          mergePaths: false,
          convertShapeToPath: false,
        },
      },
    },
    'removeComments',
    'removeMetadata',
    'removeEditorsNSData',
    'sortAttrs',
  ],
};
```

```bash
svgo --config svgo.config.animation.js input.svg -o output.svg
```

## File Size Benchmarks and Targets

| SVG Type | Unoptimized | Optimized Target | Notes |
|----------|------------|-------------------|-------|
| Simple icon (24x24) | 1-3 KB | Under 500 bytes | Most icons optimize dramatically |
| UI icon set (50 icons) | 50-150 KB | 15-30 KB | Use sprite sheet or individual imports |
| Illustration (simple) | 10-50 KB | 5-20 KB | Moderate optimization safe |
| Illustration (detailed) | 50-200 KB | 20-80 KB | Be conservative with optimization |
| Animation scene | 20-100 KB | 15-70 KB | Light optimization only |
| Complex data viz | 100-500 KB | 40-200 KB | Consider lazy loading |
| Photo-traced SVG | 500 KB-5 MB | Avoid | Use raster image instead |

**Rule of thumb:** If an optimized SVG exceeds 100 KB, consider whether it should be a raster image (PNG/WebP) or split into lazy-loaded parts.

## Optimization Checklist

Before shipping an SVG:

- [ ] Run through SVGO or SVGOMG
- [ ] Verify viewBox is present and correct
- [ ] Remove editor metadata (Illustrator, Inkscape, Figma cruft)
- [ ] Remove XML declaration and DOCTYPE if embedding inline
- [ ] Check that IDs needed for animation or CSS are preserved
- [ ] Reduce decimal precision to 2 places where possible
- [ ] Consolidate repeated styles into CSS classes
- [ ] Remove unused gradients, filters, and clip paths in `<defs>`
- [ ] Verify visual correctness after optimization (overlay comparison)
- [ ] Check file size against targets above
- [ ] For animation SVGs: confirm groups, IDs, and hidden elements are intact
- [ ] Gzip/Brotli compression configured on server for `.svg` files
