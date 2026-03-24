import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { registerTool } from "../../registry.js";
import { queryKnowledge } from "../../knowledge-query.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_BASE = join(__dirname, "../../knowledge");

registerTool({
  name: "scene_blueprint",
  description:
    "Generate a structured scene plan from a natural language description. Returns element list, color palette, SVG structure, coordinate guide, and animation opportunities. ALWAYS use FIRST before writing SVG.",
  inputSchema: {
    type: "object",
    properties: {
      description: {
        type: "string",
        description:
          "Natural language description of the scene (e.g., 'Picasso-style treehouse with a swinging rope ladder and birds')",
      },
      style: {
        type: "string",
        description:
          "Art style reference (e.g., 'Picasso', 'UPA', 'Bauhaus', 'Art Nouveau')",
      },
    },
    required: ["description"],
  },
  handler: async (args) => {
    const description = args.description as string;
    const style = args.style as string | undefined;

    // Gather relevant knowledge — only composition + style (dropped layer/naming to save tokens)
    const compositionQuery = detectSceneType(description);
    const [styleInfo, compositionInfo] = await Promise.all([
      style
        ? queryKnowledge(join(KNOWLEDGE_BASE, "styles"), style)
        : Promise.resolve(""),
      queryKnowledge(join(KNOWLEDGE_BASE, "scene"), compositionQuery),
    ]);

    // Build the structured blueprint
    const blueprint = buildBlueprint(description, style, "", "", styleInfo, compositionInfo);

    return {
      content: [{ type: "text", text: blueprint }],
    };
  },
});

function detectSceneType(description: string): string {
  const d = description.toLowerCase();
  if (d.includes("table") || d.includes("seated") || d.includes("sitting") || d.includes("kitchen") || d.includes("desk") || d.includes("restaurant"))
    return "composition fundamentals seated table coordinate cheat sheet";
  if (d.includes("outdoor") || d.includes("forest") || d.includes("sky") || d.includes("landscape") || d.includes("horizon") || d.includes("field") || d.includes("mountain"))
    return "composition fundamentals outdoor horizon ground plane";
  if (d.includes("standing") || d.includes("room") || d.includes("interior") || d.includes("hallway") || d.includes("corridor"))
    return "composition fundamentals standing room character placement";
  return "composition fundamentals viewBox zones coordinate cheat sheet";
}

function buildBlueprint(
  description: string,
  style: string | undefined,
  layerInfo: string,
  namingInfo: string,
  styleInfo: string,
  compositionInfo: string = ""
): string {
  // Extract key nouns from description for element list
  const elements = extractSceneElements(description);

  const sections: string[] = [];

  sections.push(`# Scene Blueprint\n`);
  sections.push(`## Description\n${description}\n`);

  if (style) {
    sections.push(`## Art Style: ${style}\n`);
    // Extract key style guidance
    const styleGuidance = extractStyleGuidance(styleInfo, style);
    if (styleGuidance) {
      sections.push(styleGuidance);
    }
  }

  // Layer structure
  sections.push(`## Layer Structure (SVG Group Hierarchy)

Organize the SVG with these layers (bottom to top in source order):

\`\`\`
<svg>
  <defs>
    <!-- Gradients, filters, clipPaths, patterns -->
  </defs>
  <g id="bg-layer">
    <!-- Background: sky, ground, distant scenery -->
  </g>
  <g id="mg-layer">
    <!-- Midground: main scene elements -->
${elements
  .filter((e) => !e.isBackground && !e.isForeground)
  .map((e) => `    <g id="${e.id}"><!-- ${e.label} --></g>`)
  .join("\n")}
  </g>
  <g id="fg-layer">
    <!-- Foreground: overlapping elements, atmospheric effects -->
  </g>
  <g id="fx-layer">
    <!-- Effects: particles, glows, shadows -->
  </g>
  <g id="ui-layer">
    <!-- Interactive hotspots (invisible hit areas) -->
${elements
  .filter((e) => e.interactive)
  .map((e) => `    <rect id="hotspot-${e.id}" opacity="0" cursor="pointer"/>`)
  .join("\n")}
  </g>
</svg>
\`\`\`
`);

  // Element list
  sections.push(`## Elements\n`);
  sections.push(
    `| ID | Description | Layer | Interactive | Animation Potential |`
  );
  sections.push(
    `|----|-------------|-------|-------------|---------------------|`
  );
  for (const el of elements) {
    sections.push(
      `| \`${el.id}\` | ${el.label} | ${el.layer} | ${el.interactive ? "Yes" : "No"} | ${el.animationNote} |`
    );
  }
  sections.push("");

  // Color palette suggestion
  sections.push(`## Suggested Color Palette\n`);
  const palette = suggestPalette(description, style);
  sections.push(palette);

  // Animation opportunities
  sections.push(`## Animation Opportunities\n`);
  for (const el of elements.filter((e) => e.animationNote !== "Static")) {
    sections.push(`- **#${el.id}**: ${el.animationNote}`);
  }
  sections.push("");

  // SVG setup recommendation
  sections.push(`## Recommended SVG Setup

\`\`\`html
<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 800 600"
  role="img"
  aria-label="${description}"
>
  <title>${description}</title>
  <desc>Interactive SVG illustration${style ? ` in ${style} style` : ""}</desc>
  <!-- layers here -->
</svg>
\`\`\`
`);

  // Append composition coordinate guide if available
  if (compositionInfo) {
    sections.push(`## Composition & Coordinate Guide\n`);
    sections.push(compositionInfo);
  }

  return sections.join("\n");
}

type SceneElement = {
  id: string;
  label: string;
  layer: string;
  interactive: boolean;
  isBackground: boolean;
  isForeground: boolean;
  animationNote: string;
};

function extractSceneElements(description: string): SceneElement[] {
  const elements: SceneElement[] = [];
  const words = description.toLowerCase();

  // Common scene element patterns
  const patterns: Array<{
    keywords: string[];
    id: string;
    label: string;
    layer: string;
    interactive: boolean;
    isBackground: boolean;
    isForeground: boolean;
    animationNote: string;
  }> = [
    // Nature / background
    { keywords: ["sky"], id: "bg-sky", label: "Sky background", layer: "bg", interactive: false, isBackground: true, isForeground: false, animationNote: "Color gradient shift (day/night)" },
    { keywords: ["sun"], id: "bg-sun", label: "Sun", layer: "bg", interactive: false, isBackground: true, isForeground: false, animationNote: "Gentle pulse, ray rotation" },
    { keywords: ["moon"], id: "bg-moon", label: "Moon", layer: "bg", interactive: false, isBackground: true, isForeground: false, animationNote: "Gentle glow pulse" },
    { keywords: ["star"], id: "bg-stars", label: "Stars", layer: "bg", interactive: false, isBackground: true, isForeground: false, animationNote: "Twinkle (opacity stagger)" },
    { keywords: ["cloud"], id: "bg-clouds", label: "Clouds", layer: "bg", interactive: false, isBackground: true, isForeground: false, animationNote: "Slow horizontal drift" },
    { keywords: ["mountain"], id: "bg-mountains", label: "Mountains", layer: "bg", interactive: false, isBackground: true, isForeground: false, animationNote: "Parallax on scroll" },
    { keywords: ["ground", "floor", "grass", "field"], id: "bg-ground", label: "Ground", layer: "bg", interactive: false, isBackground: true, isForeground: false, animationNote: "Static or subtle sway (grass)" },
    { keywords: ["water", "river", "lake", "ocean", "sea"], id: "bg-water", label: "Water", layer: "bg", interactive: false, isBackground: true, isForeground: false, animationNote: "Wave motion, ripple effects" },

    // Structures
    { keywords: ["house", "building", "cabin", "hut"], id: "prop-house", label: "House/building", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Door open/close, window glow" },
    { keywords: ["treehouse", "tree house"], id: "prop-treehouse", label: "Treehouse", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Gentle sway, door/window interactions" },
    { keywords: ["door"], id: "prop-door", label: "Door", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Swing open/close (rotate from hinge)" },
    { keywords: ["window"], id: "prop-window", label: "Window", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Light glow, curtain sway" },
    { keywords: ["bridge"], id: "prop-bridge", label: "Bridge", layer: "mg", interactive: false, isBackground: false, isForeground: false, animationNote: "Subtle bounce on interaction" },
    { keywords: ["fence"], id: "prop-fence", label: "Fence", layer: "mg", interactive: false, isBackground: false, isForeground: false, animationNote: "Static" },

    // Nature elements
    { keywords: ["tree"], id: "prop-tree", label: "Tree", layer: "mg", interactive: false, isBackground: false, isForeground: false, animationNote: "Branch sway, leaf rustle" },
    { keywords: ["flower"], id: "prop-flowers", label: "Flowers", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Bloom animation, gentle sway" },
    { keywords: ["leaf", "leaves"], id: "fx-leaves", label: "Leaves", layer: "fx", interactive: false, isBackground: false, isForeground: false, animationNote: "Falling/floating particles" },
    { keywords: ["bush", "shrub"], id: "prop-bush", label: "Bush", layer: "mg", interactive: false, isBackground: false, isForeground: false, animationNote: "Subtle rustle" },

    // Characters / creatures
    { keywords: ["bird"], id: "char-bird", label: "Bird", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Wing flap, hop, fly along motionPath" },
    { keywords: ["cat"], id: "char-cat", label: "Cat", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Tail sway, blink, stretch" },
    { keywords: ["dog"], id: "char-dog", label: "Dog", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Tail wag, pant, run cycle" },
    { keywords: ["person", "character", "figure", "child", "kid"], id: "char-person", label: "Character", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Wave, walk, idle breathing" },
    { keywords: ["butterfly"], id: "char-butterfly", label: "Butterfly", layer: "fg", interactive: false, isBackground: false, isForeground: true, animationNote: "Wing flutter, drift along motionPath" },
    { keywords: ["fish"], id: "char-fish", label: "Fish", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Swim cycle, bubble trail" },

    // Objects / props
    { keywords: ["ladder"], id: "prop-ladder", label: "Ladder", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Sway/swing (rope ladder), climb interaction" },
    { keywords: ["rope"], id: "prop-rope", label: "Rope", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Swing, sway with follow-through" },
    { keywords: ["swing"], id: "prop-swing", label: "Swing", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Pendulum motion" },
    { keywords: ["flag", "banner"], id: "prop-flag", label: "Flag/banner", layer: "mg", interactive: false, isBackground: false, isForeground: false, animationNote: "Wave in wind" },
    { keywords: ["boat", "ship"], id: "prop-boat", label: "Boat", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Gentle rock, drift" },
    { keywords: ["lamp", "lantern", "light"], id: "prop-lamp", label: "Lamp/light", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Glow pulse, flicker" },
    { keywords: ["sign"], id: "prop-sign", label: "Sign", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Creak/sway" },
    { keywords: ["wheel"], id: "prop-wheel", label: "Wheel", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Rotation" },
    { keywords: ["smoke", "chimney"], id: "fx-smoke", label: "Smoke", layer: "fx", interactive: false, isBackground: false, isForeground: false, animationNote: "Rising particle effect, opacity fade" },

    // Foreground
    { keywords: ["rain"], id: "fx-rain", label: "Rain", layer: "fx", interactive: false, isBackground: false, isForeground: true, animationNote: "Staggered falling lines" },
    { keywords: ["snow"], id: "fx-snow", label: "Snow", layer: "fx", interactive: false, isBackground: false, isForeground: true, animationNote: "Gentle drifting particles" },
    { keywords: ["fog", "mist"], id: "fx-fog", label: "Fog/mist", layer: "fx", interactive: false, isBackground: false, isForeground: true, animationNote: "Slow drift, opacity shift" },
  ];

  for (const pattern of patterns) {
    if (pattern.keywords.some((kw) => words.includes(kw))) {
      elements.push({
        id: pattern.id,
        label: pattern.label,
        layer: pattern.layer,
        interactive: pattern.interactive,
        isBackground: pattern.isBackground,
        isForeground: pattern.isForeground,
        animationNote: pattern.animationNote,
      });
    }
  }

  // If no elements matched, create generic ones
  if (elements.length === 0) {
    elements.push(
      { id: "bg-background", label: "Background", layer: "bg", interactive: false, isBackground: true, isForeground: false, animationNote: "Color/gradient animation" },
      { id: "prop-main", label: "Main element", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Entrance animation, hover interaction" },
      { id: "prop-secondary", label: "Secondary element", layer: "mg", interactive: true, isBackground: false, isForeground: false, animationNote: "Secondary motion" }
    );
  }

  return elements;
}

function suggestPalette(description: string, style?: string): string {
  const words = description.toLowerCase();

  // Style-based palettes
  if (style) {
    const s = style.toLowerCase();
    if (s.includes("picasso") || s.includes("cubism")) {
      return `| Role | Color | Hex |
|------|-------|-----|
| Primary | Ochre Yellow | \`#C8A951\` |
| Secondary | Terra Cotta | \`#C25B3A\` |
| Accent | Cerulean Blue | \`#2A7FBA\` |
| Dark | Charcoal Brown | \`#3D2B1F\` |
| Light | Parchment | \`#F5E6CC\` |
| Outline | Near Black | \`#1A1A1A\` |

Bold outlines (2-3px), flat fills, fragmented shapes.`;
    }
    if (s.includes("bauhaus")) {
      return `| Role | Color | Hex |
|------|-------|-----|
| Primary | Bauhaus Red | \`#BE1E2D\` |
| Secondary | Bauhaus Blue | \`#21409A\` |
| Accent | Bauhaus Yellow | \`#FFDE17\` |
| Dark | Black | \`#000000\` |
| Light | White | \`#FFFFFF\` |
| Neutral | Warm Gray | \`#B0A89B\` |

Geometric shapes only. Strong contrast. Clean lines.`;
    }
    if (s.includes("art nouveau")) {
      return `| Role | Color | Hex |
|------|-------|-----|
| Primary | Deep Teal | \`#1A5653\` |
| Secondary | Dusty Rose | \`#C4868B\` |
| Accent | Gold | \`#D4A843\` |
| Dark | Forest | \`#2C3E2D\` |
| Light | Cream | \`#F7F1E3\` |
| Outline | Dark Bronze | \`#4A3728\` |

Flowing organic lines, whiplash curves, natural motifs.`;
    }
  }

  // Scene-based palettes
  if (words.includes("night") || words.includes("dark")) {
    return `| Role | Color | Hex |
|------|-------|-----|
| Primary | Midnight Blue | \`#1B1F3B\` |
| Secondary | Deep Purple | \`#3C2A4D\` |
| Accent | Moonlight | \`#E8E4D9\` |
| Warm | Amber Glow | \`#F4A535\` |
| Cool | Slate Blue | \`#4A6670\` |`;
  }

  if (words.includes("forest") || words.includes("tree") || words.includes("nature")) {
    return `| Role | Color | Hex |
|------|-------|-----|
| Primary | Forest Green | \`#2D5A27\` |
| Secondary | Bark Brown | \`#6B4226\` |
| Accent | Sunbeam Gold | \`#F0C75E\` |
| Light | Leaf Green | \`#7FB069\` |
| Sky | Soft Blue | \`#87CEEB\` |
| Ground | Earth | \`#8B6914\` |`;
  }

  // Default palette
  return `| Role | Color | Hex |
|------|-------|-----|
| Primary | Deep Blue | \`#2C5F8A\` |
| Secondary | Warm Coral | \`#E07A5F\` |
| Accent | Gold | \`#F2CC8F\` |
| Dark | Charcoal | \`#3D405B\` |
| Light | Cream | \`#F4F1DE\` |
| Neutral | Sage | \`#81B29A\` |`;
}

function extractStyleGuidance(styleInfo: string, style: string): string {
  if (!styleInfo || styleInfo.includes("No results")) return "";

  // Take the first 500 chars of relevant style info as guidance
  const trimmed = styleInfo.slice(0, 800);
  return `### Style Guidance\n${trimmed}\n`;
}

function summarize(text: string, lines: number): string {
  if (!text || text.includes("No results")) return "_No reference found_";
  const allLines = text.split("\n").filter((l) => l.trim());
  return allLines.slice(0, lines).join("\n");
}
