import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { registerTool } from "../../registry.js";
import { queryKnowledge } from "../../knowledge-query.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_BASE = join(__dirname, "../../knowledge");

registerTool({
  name: "animation_plan",
  description:
    "Generate a structured GSAP animation plan with timeline, easing, and code scaffolding. Supports MorphSVG, DrawSVG, clip-path, svgOrigin, SplitText. Use AFTER scene_blueprint and render_svg verification.",
  inputSchema: {
    type: "object",
    properties: {
      sceneDescription: {
        type: "string",
        description: "Description of the scene to animate",
      },
      interactions: {
        type: "array",
        items: { type: "string" },
        description:
          "List of desired animations/interactions (e.g., ['door swings open', 'bird flies to branch', 'rope ladder sways'])",
      },
      style: {
        type: "string",
        description:
          "Animation style: 'snappy', 'organic', 'playful', 'cinematic', 'subtle'",
      },
      elementIds: {
        type: "array",
        items: { type: "string" },
        description:
          "Optional list of actual SVG element IDs from the scene (e.g., ['pendulum', 'cuckoo-door', 'minute-hand']). When provided, generated code uses these IDs instead of generic placeholders.",
      },
    },
    required: ["sceneDescription", "interactions"],
  },
  handler: async (args) => {
    const sceneDescription = args.sceneDescription as string;
    const interactions = args.interactions as string[];
    const style = (args.style as string) ?? "organic";
    const elementIds = (args.elementIds as string[] | undefined) ?? [];

    // Gather animation knowledge
    const [principlesInfo, easingInfo, timelineInfo] = await Promise.all([
      queryKnowledge(join(KNOWLEDGE_BASE, "principles"), "twelve principles anticipation follow through"),
      queryKnowledge(join(KNOWLEDGE_BASE, "gsap"), "easing functions"),
      queryKnowledge(join(KNOWLEDGE_BASE, "gsap"), "timeline patterns stagger sequence"),
    ]);

    const plan = buildAnimationPlan(
      sceneDescription,
      interactions,
      style,
      principlesInfo,
      easingInfo,
      elementIds
    );

    return {
      content: [{ type: "text", text: plan }],
    };
  },
});

type AnimationStep = {
  target: string;
  action: string;
  properties: string;
  duration: string;
  ease: string;
  principle: string;
  position: string;
  notes: string;
};

function buildAnimationPlan(
  scene: string,
  interactions: string[],
  style: string,
  principlesInfo: string,
  easingInfo: string,
  elementIds: string[] = []
): string {
  const sections: string[] = [];
  const styleConfig = getStyleConfig(style);

  sections.push(`# Animation Plan\n`);
  sections.push(`## Scene: ${scene}`);
  sections.push(`## Style: ${style} (${styleConfig.description})\n`);

  // Entrance sequence
  sections.push(`## 1. Entrance Sequence (Auto-play on Load)\n`);
  sections.push(`Build elements onto screen with staggered reveals:\n`);
  sections.push(`\`\`\`js
const masterTL = gsap.timeline({
  defaults: {
    duration: ${styleConfig.defaultDuration},
    ease: "${styleConfig.defaultEase}",
  }
});

// Background fades in first
masterTL.from("#bg-layer", {
  opacity: 0,
  duration: ${styleConfig.entranceDuration},
  ease: "power1.out",
});

// Midground elements stagger in
masterTL.from("#mg-layer > g", {
  opacity: 0,
  y: ${styleConfig.entranceOffset},
  stagger: ${styleConfig.staggerAmount},
  ease: "${styleConfig.entranceEase}",
}, "-=0.3");

// Foreground/effects fade in last
masterTL.from("#fg-layer, #fx-layer", {
  opacity: 0,
  duration: 0.5,
}, "-=0.2");
\`\`\`\n`);

  // Interaction animations
  sections.push(`## 2. Interaction Animations\n`);

  const steps = interactions.map((interaction, i) =>
    planInteraction(interaction, i, styleConfig, elementIds)
  );

  sections.push(
    `| # | Target | Action | Duration | Ease | Principle | Position |`
  );
  sections.push(
    `|---|--------|--------|----------|------|-----------|----------|`
  );
  for (const step of steps) {
    sections.push(
      `| ${steps.indexOf(step) + 1} | \`${step.target}\` | ${step.action} | ${step.duration} | \`${step.ease}\` | ${step.principle} | ${step.position} |`
    );
  }
  sections.push("");

  // Code for each interaction
  for (const step of steps) {
    sections.push(`### ${step.action}\n`);
    sections.push(`**Principle:** ${step.principle}`);
    sections.push(`**Notes:** ${step.notes}\n`);
    sections.push(`\`\`\`js
// ${step.action}
const ${sanitizeId(step.target)}TL = gsap.timeline({ paused: true });

${step.properties}
\`\`\`\n`);
  }

  // Performance notes (condensed)
  sections.push(`## 3. Notes\n`);
  sections.push(`- Apply anticipation (pullback before action) and follow-through (overshoot then settle)`);
  sections.push(`- Animate \`transform\` and \`opacity\` for GPU acceleration`);
  sections.push(`- Clean up animations on unmount\n`);

  return sections.join("\n");
}

type StyleConfig = {
  description: string;
  defaultDuration: number;
  defaultEase: string;
  entranceDuration: number;
  entranceOffset: number;
  entranceEase: string;
  staggerAmount: number;
  swayAmount: number;
  ambientDuration: number;
};

function getStyleConfig(style: string): StyleConfig {
  const configs: Record<string, StyleConfig> = {
    snappy: {
      description: "Quick, precise movements with sharp timing",
      defaultDuration: 0.4,
      defaultEase: "power3.out",
      entranceDuration: 0.6,
      entranceOffset: 30,
      entranceEase: "back.out(1.4)",
      staggerAmount: 0.08,
      swayAmount: 2,
      ambientDuration: 2.5,
    },
    organic: {
      description: "Natural, smooth movements with gentle easing",
      defaultDuration: 0.8,
      defaultEase: "power2.out",
      entranceDuration: 1.0,
      entranceOffset: 20,
      entranceEase: "power2.out",
      staggerAmount: 0.15,
      swayAmount: 3,
      ambientDuration: 3.5,
    },
    playful: {
      description: "Bouncy, exaggerated movements with overshoot",
      defaultDuration: 0.6,
      defaultEase: "back.out(1.7)",
      entranceDuration: 0.8,
      entranceOffset: 40,
      entranceEase: "elastic.out(1, 0.4)",
      staggerAmount: 0.1,
      swayAmount: 5,
      ambientDuration: 2.0,
    },
    cinematic: {
      description: "Slow, dramatic reveals with long eases",
      defaultDuration: 1.2,
      defaultEase: "expo.out",
      entranceDuration: 1.5,
      entranceOffset: 15,
      entranceEase: "power3.out",
      staggerAmount: 0.25,
      swayAmount: 1.5,
      ambientDuration: 5.0,
    },
    subtle: {
      description: "Minimal, refined movements — barely there",
      defaultDuration: 0.6,
      defaultEase: "power1.out",
      entranceDuration: 0.8,
      entranceOffset: 10,
      entranceEase: "power1.out",
      staggerAmount: 0.12,
      swayAmount: 1,
      ambientDuration: 4.0,
    },
  };

  return configs[style] ?? configs.organic;
}

function planInteraction(
  interaction: string,
  index: number,
  styleConfig: StyleConfig,
  elementIds: string[] = []
): AnimationStep {
  const words = interaction.toLowerCase();

  // Match interaction patterns
  if (words.includes("swing") || words.includes("sway")) {
    const target = extractTarget(words, "prop-swing", elementIds);
    return {
      target,
      action: interaction,
      duration: `${styleConfig.defaultDuration + 0.4}`,
      ease: "sine.inOut",
      principle: "Arcs, Follow-through",
      position: `"<${index * 0.2}"`,
      notes: "Use transformOrigin at attachment point. Add yoyo for continuous swing. Dampen over time with decreasing rotation.",
      properties: `${sanitizeId(target)}TL
  .to("${target}", {
    rotation: 15,
    duration: ${styleConfig.defaultDuration + 0.4},
    ease: "sine.inOut",
    transformOrigin: "top center",
    yoyo: true,
    repeat: 5,
  })
  .to("${target}", {
    rotation: 0,
    duration: ${styleConfig.defaultDuration},
    ease: "power2.out",
  });`,
    };
  }

  if (words.includes("open") || words.includes("close")) {
    const target = extractTarget(words, "prop-door", elementIds);
    const isOpen = words.includes("open");
    return {
      target,
      action: interaction,
      duration: `${styleConfig.defaultDuration + 0.2}`,
      ease: "back.out(1.2)",
      principle: "Anticipation, Follow-through",
      position: `"<${index * 0.2}"`,
      notes: "Rotate from hinge edge. Add slight anticipation (pull back before opening). Secondary action: light spills out.",
      properties: `${sanitizeId(target)}TL
  // Anticipation — slight pull in opposite direction
  .to("${target}", {
    rotation: ${isOpen ? -3 : 3},
    duration: 0.15,
    ease: "power1.in",
    transformOrigin: "left center",
  })
  // Main action
  .to("${target}", {
    rotation: ${isOpen ? -85 : 0},
    duration: ${styleConfig.defaultDuration + 0.2},
    ease: "back.out(1.2)",
    transformOrigin: "left center",
  });`,
    };
  }

  if (words.includes("fly") || words.includes("float") || words.includes("drift")) {
    const target = extractTarget(words, "char-bird", elementIds);
    return {
      target,
      action: interaction,
      duration: `${styleConfig.defaultDuration + 0.8}`,
      ease: "power1.inOut",
      principle: "Arcs, Secondary Action",
      position: `"<${index * 0.2}"`,
      notes: "Use MotionPath for curved flight. Add wing flap as secondary action. Scale slightly for depth illusion.",
      properties: `${sanitizeId(target)}TL
  .to("${target}", {
    motionPath: {
      path: "#flight-path",
      align: "#flight-path",
      autoRotate: true,
    },
    duration: ${styleConfig.defaultDuration + 0.8},
    ease: "power1.inOut",
  })
  // Wing flap (secondary action)
  .to("${target} .wing", {
    rotation: 30,
    duration: 0.15,
    yoyo: true,
    repeat: 8,
    ease: "sine.inOut",
    transformOrigin: "center center",
  }, "<");`,
    };
  }

  if (words.includes("bounce") || words.includes("drop") || words.includes("fall")) {
    const target = extractTarget(words, "prop-main", elementIds);
    return {
      target,
      action: interaction,
      duration: `${styleConfig.defaultDuration + 0.3}`,
      ease: "bounce.out",
      principle: "Squash & Stretch, Timing",
      position: `"<${index * 0.2}"`,
      notes: "Squash on impact (scaleX up, scaleY down). Stretch during fall (scaleX down, scaleY up). Use bounce.out for landing.",
      properties: `${sanitizeId(target)}TL
  // Stretch during fall
  .from("${target}", {
    y: -100,
    scaleX: 0.9,
    scaleY: 1.1,
    duration: ${styleConfig.defaultDuration},
    ease: "power2.in",
    transformOrigin: "center bottom",
  })
  // Squash on impact
  .to("${target}", {
    scaleX: 1.2,
    scaleY: 0.8,
    duration: 0.1,
    ease: "power2.out",
    transformOrigin: "center bottom",
  })
  // Settle
  .to("${target}", {
    scaleX: 1,
    scaleY: 1,
    duration: 0.4,
    ease: "elastic.out(1, 0.3)",
  });`,
    };
  }

  if (words.includes("glow") || words.includes("light") || words.includes("pulse")) {
    const target = extractTarget(words, "prop-lamp", elementIds);
    return {
      target,
      action: interaction,
      duration: `${styleConfig.defaultDuration + 0.5}`,
      ease: "sine.inOut",
      principle: "Staging, Appeal",
      position: `"<${index * 0.2}"`,
      notes: "Animate filter or opacity. Use warm colors. Add slight scale for 'breathing' effect.",
      properties: `${sanitizeId(target)}TL
  .to("${target}", {
    attr: { filter: "url(#glow-filter)" },
    duration: 0.3,
  })
  .to("${target} .light-source", {
    opacity: 1,
    scale: 1.1,
    duration: ${styleConfig.defaultDuration + 0.5},
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
    transformOrigin: "center center",
  });`,
    };
  }

  if (words.includes("wave") || words.includes("greet") || words.includes("hello")) {
    const target = extractTarget(words, "char-person", elementIds);
    return {
      target,
      action: interaction,
      duration: `${styleConfig.defaultDuration}`,
      ease: "sine.inOut",
      principle: "Overlapping Action, Secondary Action",
      position: `"<${index * 0.2}"`,
      notes: "Rotate arm from shoulder. Add slight body lean as secondary action. Follow-through on hand.",
      properties: `${sanitizeId(target)}TL
  .to("${target} .arm-right", {
    rotation: -45,
    duration: 0.3,
    ease: "power2.out",
    transformOrigin: "top center",
  })
  .to("${target} .arm-right", {
    rotation: -30,
    duration: 0.2,
    ease: "sine.inOut",
    yoyo: true,
    repeat: 3,
  })
  .to("${target} .arm-right", {
    rotation: 0,
    duration: 0.3,
    ease: "power2.inOut",
  });`,
    };
  }

  // Morph (MorphSVGPlugin)
  if (words.includes("morph") || words.includes("transform into") || words.includes("shape shift") || words.includes("shape-shift")) {
    const target = extractTarget(words, "morph-shape", elementIds);
    return {
      target,
      action: interaction,
      duration: `${styleConfig.defaultDuration + 0.7}`,
      ease: "power2.inOut",
      principle: "Slow In/Out, Appeal",
      position: `"<${index * 0.2}"`,
      notes: "Requires MorphSVGPlugin (free). Both shapes must be <path> elements. Use shapeIndex for best morph mapping.",
      properties: `// Requires: gsap.registerPlugin(MorphSVGPlugin);
// CDN: https://cdn.jsdelivr.net/npm/gsap@3/dist/MorphSVGPlugin.min.js
${sanitizeId(target)}TL
  .to("${target}", {
    morphSVG: "#target-shape",
    fill: "#newColor",
    duration: ${styleConfig.defaultDuration + 0.7},
    ease: "power2.inOut",
  });`,
    };
  }

  // Draw/stroke reveal (DrawSVGPlugin)
  if (words.includes("draw") || words.includes("stroke reveal") || words.includes("write on") || words.includes("line draw")) {
    const target = extractTarget(words, "prop-path", elementIds);
    return {
      target,
      action: interaction,
      duration: `${styleConfig.defaultDuration + 0.5}`,
      ease: "power1.inOut",
      principle: "Timing, Staging",
      position: `"<${index * 0.2}"`,
      notes: "Requires DrawSVGPlugin (free). Works on path, line, polyline, polygon, rect, ellipse strokes.",
      properties: `// Requires: gsap.registerPlugin(DrawSVGPlugin);
// CDN: https://cdn.jsdelivr.net/npm/gsap@3/dist/DrawSVGPlugin.min.js
${sanitizeId(target)}TL
  .fromTo("${target}", {
    drawSVG: "0%",
  }, {
    drawSVG: "100%",
    duration: ${styleConfig.defaultDuration + 0.5},
    ease: "power1.inOut",
  });`,
    };
  }

  // Split text animation (SplitText) — check BEFORE clip-path since "letter by letter reveal" contains "reveal"
  if (words.includes("split text") || words.includes("letter by letter") || words.includes("text reveal") || words.includes("typewriter")) {
    const target = extractTarget(words, "text-element", elementIds);
    return {
      target,
      action: interaction,
      duration: `${styleConfig.defaultDuration + 0.5}`,
      ease: "power2.out",
      principle: "Staging, Timing",
      position: `"<${index * 0.2}"`,
      notes: "Requires SplitText (free). Works on HTML text, not SVG <text>. Use foreignObject for SVG.",
      properties: `// Requires: gsap.registerPlugin(SplitText);
// CDN: https://cdn.jsdelivr.net/npm/gsap@3/dist/SplitText.min.js
const split = SplitText.create("${target}", { type: "chars" });
${sanitizeId(target)}TL
  .from(split.chars, {
    opacity: 0,
    y: 20,
    duration: ${styleConfig.defaultDuration + 0.5},
    ease: "power2.out",
    stagger: 0.03,
  });`,
    };
  }

  // Clip-path / mask reveal
  if (words.includes("reveal") || words.includes("wipe") || words.includes("clip") || words.includes("unmask")) {
    const target = extractTarget(words, "clip-rect", elementIds);
    return {
      target,
      action: interaction,
      duration: `${styleConfig.defaultDuration + 0.3}`,
      ease: "power2.inOut",
      principle: "Staging, Timing",
      position: `"<${index * 0.2}"`,
      notes: "Use attr:{} to animate clipPath rect or mask circle. Clip-path = hard edge, mask = soft edge.",
      properties: `// Clip-path reveal (animate the clip shape, not the content)
${sanitizeId(target)}TL
  .to("${target}", {
    attr: { r: 150 },  // or { y: 0, height: 400 } for rect clip
    duration: ${styleConfig.defaultDuration + 0.3},
    ease: "power2.inOut",
  });`,
    };
  }

  // Rotate with svgOrigin (clock hands, dials, compass)
  if (words.includes("rotate") || words.includes("spin") || words.includes("clock hand") || words.includes("dial") || words.includes("compass")) {
    const target = extractTarget(words, "prop-hand", elementIds);
    return {
      target,
      action: interaction,
      duration: `${styleConfig.defaultDuration}`,
      ease: "none",
      principle: "Timing, Arcs",
      position: `"<${index * 0.2}"`,
      notes: "Use svgOrigin for rotation around a specific SVG coordinate point. Do NOT use transformOrigin:'center center' — it uses bounding box center which is wrong for clock hands.",
      properties: `// IMPORTANT: use svgOrigin, not transformOrigin
${sanitizeId(target)}TL
  .to("${target}", {
    rotation: 360,
    duration: ${styleConfig.defaultDuration},
    ease: "none",
    svgOrigin: "0 0",  // rotate around SVG coordinate (0,0)
    repeat: -1,
  });`,
    };
  }

  // Generic fallback
  const target = extractTarget(words, "prop-element", elementIds);
  return {
    target,
    action: interaction,
    duration: `${styleConfig.defaultDuration}`,
    ease: styleConfig.defaultEase,
    principle: "Timing, Staging",
    position: `"<${index * 0.2}"`,
    notes: "Customize based on the specific animation needed.",
    properties: `${sanitizeId(target)}TL
  .to("${target}", {
    // Add animation properties
    duration: ${styleConfig.defaultDuration},
    ease: "${styleConfig.defaultEase}",
  });`,
  };
}

function extractTarget(words: string, fallback: string, elementIds: string[] = []): string {
  // 1. If user provided element IDs, try to match keywords against them
  if (elementIds.length > 0) {
    for (const id of elementIds) {
      const idLower = id.toLowerCase().replace(/-/g, " ").replace(/_/g, " ");
      // Check if any word from the interaction appears in the element ID
      const interactionWords = words.split(/\s+/);
      for (const word of interactionWords) {
        if (word.length >= 3 && idLower.includes(word)) {
          return `#${id}`;
        }
      }
    }
  }

  // 2. Fall back to generic patterns
  const targetPatterns = [
    { keyword: "door", id: "#prop-door" },
    { keyword: "ladder", id: "#prop-ladder" },
    { keyword: "rope", id: "#prop-rope" },
    { keyword: "swing", id: "#prop-swing" },
    { keyword: "bird", id: "#char-bird" },
    { keyword: "cat", id: "#char-cat" },
    { keyword: "dog", id: "#char-dog" },
    { keyword: "person", id: "#char-person" },
    { keyword: "character", id: "#char-person" },
    { keyword: "window", id: "#prop-window" },
    { keyword: "flag", id: "#prop-flag" },
    { keyword: "lamp", id: "#prop-lamp" },
    { keyword: "light", id: "#prop-lamp" },
    { keyword: "boat", id: "#prop-boat" },
    { keyword: "wheel", id: "#prop-wheel" },
    { keyword: "flower", id: "#prop-flowers" },
    { keyword: "tree", id: "#prop-tree" },
    { keyword: "sign", id: "#prop-sign" },
    { keyword: "butterfly", id: "#char-butterfly" },
  ];

  for (const pattern of targetPatterns) {
    if (words.includes(pattern.keyword)) return pattern.id;
  }

  return `#${fallback}`;
}

function sanitizeId(id: string): string {
  return id
    .replace(/^#/, "")
    .replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}
