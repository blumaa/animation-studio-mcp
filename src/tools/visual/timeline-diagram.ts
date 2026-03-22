import { registerTool } from "../../registry.js";
import { renderSvgToPng } from "../../rendering/resvg-renderer.js";

type ParsedTween = {
  target: string;
  properties: string[];
  duration: number;
  delay: number;
  ease: string;
  position: string;
  startTime: number;
  endTime: number;
};

registerTool({
  name: "timeline_diagram",
  description:
    "Generate a Gantt-chart-style visualization of a GSAP timeline. Parses GSAP code to show which elements animate when, with what properties and easing. Returns a PNG diagram. Use this to understand timeline structure without running the animation.",
  inputSchema: {
    type: "object",
    properties: {
      gsapCode: {
        type: "string",
        description:
          "GSAP timeline code to visualize (e.g., `tl.to('#box', {x: 100, duration: 1}).to('#circle', {y: 50, duration: 0.5})`)",
      },
      width: {
        type: "number",
        description: "Diagram width in pixels (default 800)",
      },
    },
    required: ["gsapCode"],
  },
  handler: async (args) => {
    const gsapCode = args.gsapCode as string;
    const width = (args.width as number) ?? 800;

    const tweens = parseTimeline(gsapCode);

    if (tweens.length === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: "Could not parse any tweens from the GSAP code. Make sure the code uses standard gsap.to/from/fromTo or tl.to/from/fromTo patterns.",
          },
        ],
        isError: true,
      };
    }

    const svg = renderDiagram(tweens, width);

    try {
      const pngBuffer = renderSvgToPng(svg, { width });
      const base64 = pngBuffer.toString("base64");

      // Also build a text summary
      const summary = tweens
        .map(
          (t, i) =>
            `${i + 1}. ${t.target} [${t.startTime.toFixed(1)}s - ${t.endTime.toFixed(1)}s] ${t.properties.join(", ")} (${t.ease})`
        )
        .join("\n");

      return {
        content: [
          {
            type: "image" as const,
            data: base64,
            mimeType: "image/png",
          },
          {
            type: "text" as const,
            text: `Timeline diagram: ${tweens.length} tweens, total duration ${Math.max(...tweens.map((t) => t.endTime)).toFixed(1)}s\n\n${summary}`,
          },
        ],
      };
    } catch (err) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Diagram render error: ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
        isError: true,
      };
    }
  },
});

function parseTimeline(code: string): ParsedTween[] {
  const tweens: ParsedTween[] = [];
  let currentTime = 0;

  // Match patterns like: .to("target", { props, duration: N }, position)
  // Also matches gsap.to, tl.to, timeline.to, etc.
  const tweenRegex =
    /\.(?:to|from|fromTo)\s*\(\s*["'`]([^"'`]+)["'`]\s*,\s*\{([^}]+)\}(?:\s*,\s*\{[^}]*\})?\s*(?:,\s*["'`]?([^"'`)\s]*)["'`]?)?\s*\)/g;

  let match;
  while ((match = tweenRegex.exec(code)) !== null) {
    const target = match[1];
    const propsStr = match[2];
    const position = match[3] ?? "";

    // Extract duration
    const durationMatch = propsStr.match(/duration\s*:\s*([\d.]+)/);
    const duration = durationMatch ? parseFloat(durationMatch[1]) : 0.5;

    // Extract delay
    const delayMatch = propsStr.match(/delay\s*:\s*([\d.]+)/);
    const delay = delayMatch ? parseFloat(delayMatch[1]) : 0;

    // Extract ease
    const easeMatch = propsStr.match(/ease\s*:\s*["']([^"']+)["']/);
    const ease = easeMatch ? easeMatch[1] : "power1.out";

    // Extract animated properties (exclude config properties)
    const configProps = [
      "duration",
      "delay",
      "ease",
      "repeat",
      "yoyo",
      "stagger",
      "onStart",
      "onUpdate",
      "onComplete",
      "onRepeat",
      "transformOrigin",
      "svgOrigin",
    ];
    const properties = propsStr
      .split(",")
      .map((p) => p.split(":")[0].trim())
      .filter((p) => p && !configProps.includes(p));

    // Calculate start time based on position parameter
    let startTime = currentTime;
    if (position === "<") {
      // Same start as previous
      startTime = tweens.length > 0 ? tweens[tweens.length - 1].startTime : 0;
    } else if (position.startsWith("<")) {
      const offset = parseFloat(position.slice(1)) || 0;
      startTime =
        (tweens.length > 0 ? tweens[tweens.length - 1].startTime : 0) + offset;
    } else if (position.startsWith("+=")) {
      startTime = currentTime + (parseFloat(position.slice(2)) || 0);
    } else if (position.startsWith("-=")) {
      startTime = currentTime - (parseFloat(position.slice(2)) || 0);
    } else if (position && !isNaN(parseFloat(position))) {
      startTime = parseFloat(position);
    }

    startTime = Math.max(0, startTime + delay);
    const endTime = startTime + duration;

    tweens.push({
      target,
      properties,
      duration,
      delay,
      ease,
      position,
      startTime,
      endTime,
    });

    currentTime = endTime;
  }

  return tweens;
}

function renderDiagram(tweens: ParsedTween[], width: number): string {
  const rowHeight = 36;
  const labelWidth = 160;
  const timelineWidth = width - labelWidth - 40;
  const headerHeight = 30;
  const padding = 20;

  const totalDuration = Math.max(...tweens.map((t) => t.endTime), 1);
  const totalHeight = headerHeight + tweens.length * rowHeight + padding * 2;

  // Color palette for different targets
  const colors = [
    "#4A90D9",
    "#E07A5F",
    "#81B29A",
    "#F2CC8F",
    "#9B8EC2",
    "#E8917D",
    "#6BBFA3",
    "#D4A843",
  ];
  const targetColors = new Map<string, string>();
  let colorIndex = 0;

  for (const t of tweens) {
    if (!targetColors.has(t.target)) {
      targetColors.set(t.target, colors[colorIndex % colors.length]);
      colorIndex++;
    }
  }

  const elements: string[] = [];

  // Background
  elements.push(
    `<rect width="${width}" height="${totalHeight}" fill="#FAFAFA" rx="4"/>`
  );

  // Time axis
  const tickInterval = totalDuration <= 2 ? 0.25 : totalDuration <= 5 ? 0.5 : 1;
  for (let t = 0; t <= totalDuration; t += tickInterval) {
    const x = labelWidth + (t / totalDuration) * timelineWidth;
    elements.push(
      `<line x1="${x}" y1="${headerHeight}" x2="${x}" y2="${totalHeight - padding}" stroke="#E0E0E0" stroke-width="0.5"/>`
    );
    elements.push(
      `<text x="${x}" y="${headerHeight - 8}" text-anchor="middle" font-family="monospace" font-size="9" fill="#888">${t.toFixed(t % 1 === 0 ? 0 : 1)}s</text>`
    );
  }

  // Tween bars
  for (let i = 0; i < tweens.length; i++) {
    const t = tweens[i];
    const y = headerHeight + i * rowHeight + 4;
    const barHeight = rowHeight - 8;

    const barX = labelWidth + (t.startTime / totalDuration) * timelineWidth;
    const barW = Math.max(
      (t.duration / totalDuration) * timelineWidth,
      2
    );

    const color = targetColors.get(t.target) ?? "#999";

    // Row background (alternating)
    if (i % 2 === 0) {
      elements.push(
        `<rect x="0" y="${y - 4}" width="${width}" height="${rowHeight}" fill="#F5F5F5"/>`
      );
    }

    // Target label
    elements.push(
      `<text x="${labelWidth - 8}" y="${y + barHeight / 2 + 4}" text-anchor="end" font-family="monospace" font-size="11" fill="#333">${t.target}</text>`
    );

    // Bar
    elements.push(
      `<rect x="${barX}" y="${y}" width="${barW}" height="${barHeight}" fill="${color}" rx="3" opacity="0.85"/>`
    );

    // Properties label on bar
    const propsText = t.properties.join(", ");
    const easeText = t.ease;
    if (barW > 60) {
      elements.push(
        `<text x="${barX + 6}" y="${y + 12}" font-family="monospace" font-size="8" fill="white" font-weight="bold">${propsText}</text>`
      );
      elements.push(
        `<text x="${barX + 6}" y="${y + 22}" font-family="monospace" font-size="7" fill="rgba(255,255,255,0.8)">${easeText} (${t.duration}s)</text>`
      );
    } else {
      // Too narrow — put label after bar
      elements.push(
        `<text x="${barX + barW + 4}" y="${y + barHeight / 2 + 3}" font-family="monospace" font-size="8" fill="#666">${propsText} (${easeText})</text>`
      );
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${totalHeight}" width="${width}" height="${totalHeight}">
${elements.join("\n")}
</svg>`;
}
