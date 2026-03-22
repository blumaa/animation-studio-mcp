---
lastUpdated: 2026-03-22
category: resources
---

# Free SVG Sources

## SVG Repo

- **URL:** https://www.svgrepo.com/
- **What they offer:** 500,000+ free SVG vectors and icons organized into collections. Searchable by keyword and category. Each SVG has a preview and download option. Many come with multiple style variants.
- **License:** Mixed — each SVG displays its license (MIT, CC0, CC BY, etc.). Always check the individual license before use.
- **Best use case:** General-purpose SVG needs — icons, illustrations, logos, UI elements. Great first stop when you need any kind of SVG asset. The sheer volume means you can usually find what you need.

## Undraw

- **URL:** https://undraw.co/
- **What they offer:** Open-source illustrations in a consistent flat design style. You can customize the primary color of any illustration directly on the site before downloading. Available as SVG or PNG.
- **License:** Open-source, free for commercial and personal use. No attribution required.
- **Best use case:** Hero sections, empty states, onboarding flows, marketing pages. The consistent style makes them ideal when you need multiple illustrations that look like they belong together.

## Heroicons

- **URL:** https://heroicons.com/
- **What they offer:** A set of free, MIT-licensed SVG icons by the makers of Tailwind CSS. Available in three styles: outline (24x24), solid (24x24), and mini (20x20). Optimized for UI use.
- **License:** MIT
- **Best use case:** UI icons for web applications, especially those using Tailwind CSS. Clean, professional, and well-organized. Available as copy-paste SVG or via React/Vue packages.

## Feather Icons

- **URL:** https://feathericons.com/
- **What they offer:** 287 simply beautiful open-source icons. Each icon is designed on a 24x24 grid with an emphasis on simplicity, consistency, and readability. Stroke-based design with customizable stroke width.
- **License:** MIT
- **Best use case:** Minimal, clean UI designs. The stroke-based style works well at small sizes. Good for applications that want a light, modern aesthetic.

## Tabler Icons

- **URL:** https://tabler.io/icons
- **What they offer:** 5,000+ free and open-source SVG icons. Consistent 24x24 grid, 2px stroke width. Searchable, with categories. Available as SVG, React, Vue, Svelte, and other framework components.
- **License:** MIT
- **Best use case:** Large projects that need a comprehensive icon set. The volume means you rarely need to mix icon sets. Framework-specific packages make integration simple.

## Simple Icons

- **URL:** https://simpleicons.org/
- **What they offer:** Free SVG icons for popular brands and services. Each icon includes the official brand color as a hex value. Over 3,000 brand icons.
- **License:** CC0 1.0 Universal (public domain). Note: brand logos themselves may be trademarked — use according to each brand's guidelines.
- **Best use case:** Displaying technology stack icons, social media links, integration logos, or any context where you need recognizable brand marks.

## SVG Silh

- **URL:** https://svgsilh.com/
- **What they offer:** Free SVG silhouette images in the public domain. Categories include animals, people, objects, nature, and more. Simple, single-color silhouette style.
- **License:** CC0 (public domain). No attribution required.
- **Best use case:** Decorative silhouettes, backgrounds, simple illustrations. The single-color nature makes them easy to recolor and integrate. Good for animation bases — the simple shapes animate well with GSAP.

## OpenClipart

- **URL:** https://openclipart.org/
- **What they offer:** A large collection of public domain clip art in SVG format. Community-contributed, with a wide range of styles and subjects. Searchable by tag and keyword.
- **License:** CC0 (public domain). Completely free for any use.
- **Best use case:** Clip art style illustrations, educational materials, and projects where you need a wide variety of simple illustrations. Quality varies since it is community-contributed — review before using.

## Tips for Using Free SVGs

### Preparing Downloaded SVGs for Animation

Most free SVGs are not animation-ready. Before using with GSAP:

1. **Add meaningful IDs** to elements you want to animate.
2. **Wrap related elements in `<g>` groups** for coordinated movement.
3. **Remove unnecessary metadata** (editor comments, generator tags).
4. **Ensure a viewBox is set** for proper scaling.
5. **Simplify overly complex paths** if they slow down animation.

### License Checklist

Before using any free SVG in a project:

- [ ] Check the specific license on the download page
- [ ] Verify commercial use is allowed if applicable
- [ ] Note if attribution is required
- [ ] Check if modifications are permitted
- [ ] Save license info alongside the asset for future reference
