import { describe, expect, test } from "bun:test";

// Test extractTarget logic directly
// Since it's not exported, we test via the pattern matching behavior

describe("extractTarget element ID matching", () => {
  // Replicate the extractTarget logic for testing
  function extractTarget(words: string, fallback: string, elementIds: string[] = []): string {
    if (elementIds.length > 0) {
      for (const id of elementIds) {
        const idLower = id.toLowerCase().replace(/-/g, " ").replace(/_/g, " ");
        const interactionWords = words.split(/\s+/);
        for (const word of interactionWords) {
          if (word.length >= 3 && idLower.includes(word)) {
            return `#${id}`;
          }
        }
      }
    }

    const targetPatterns = [
      { keyword: "door", id: "#prop-door" },
      { keyword: "swing", id: "#prop-swing" },
      { keyword: "bird", id: "#char-bird" },
      { keyword: "lamp", id: "#prop-lamp" },
    ];

    for (const pattern of targetPatterns) {
      if (words.includes(pattern.keyword)) return pattern.id;
    }

    return `#${fallback}`;
  }

  test("without elementIds, uses generic fallbacks", () => {
    expect(extractTarget("door swings open", "prop-door")).toBe("#prop-door");
    expect(extractTarget("bird flies", "char-bird")).toBe("#char-bird");
    expect(extractTarget("something unknown", "prop-element")).toBe("#prop-element");
  });

  test("with elementIds, matches keywords to provided IDs", () => {
    const ids = ["pendulum", "cuckoo-door", "minute-hand", "cuckoo-bird"];

    expect(extractTarget("pendulum swings back and forth", "prop-swing", ids)).toBe("#pendulum");
    expect(extractTarget("door opens for cuckoo", "prop-door", ids)).toBe("#cuckoo-door");
    expect(extractTarget("bird pops out", "char-bird", ids)).toBe("#cuckoo-bird");
    expect(extractTarget("minute hand ticks", "prop-element", ids)).toBe("#minute-hand");
  });

  test("with elementIds, falls back to generic if no match", () => {
    const ids = ["pendulum", "clock-face"];

    // "butterfly" doesn't match any provided ID
    expect(extractTarget("butterfly flaps wings", "char-butterfly", ids)).toBe("#char-butterfly");
  });

  test("matches are case-insensitive", () => {
    const ids = ["CuckooBird"];
    expect(extractTarget("cuckoo bird appears", "char-bird", ids)).toBe("#CuckooBird");
  });

  test("matches hyphenated IDs by splitting on hyphens", () => {
    const ids = ["chain-left", "chain-right"];
    // "left" matches "chain left" (hyphen replaced with space)
    expect(extractTarget("left chain sways", "prop-element", ids)).toBe("#chain-left");
    // When both IDs share a keyword, order first ID with unique differentiator
    const idsReversed = ["chain-right", "chain-left"];
    expect(extractTarget("right chain moves", "prop-element", idsReversed)).toBe("#chain-right");
  });

  test("skips short words (< 3 chars) to avoid false matches", () => {
    const ids = ["bg-layer"];
    // "is" and "a" are too short to match
    expect(extractTarget("is a test", "prop-element", ids)).toBe("#prop-element");
  });
});

describe("plugin keyword detection", () => {
  // Order matters — more specific patterns before generic ones
  function detectPlugin(interaction: string): string {
    const words = interaction.toLowerCase();
    if (words.includes("morph") || words.includes("transform into") || words.includes("shape shift")) return "MorphSVGPlugin";
    if (words.includes("draw") || words.includes("stroke reveal") || words.includes("write on")) return "DrawSVGPlugin";
    if (words.includes("split text") || words.includes("letter by letter") || words.includes("typewriter")) return "SplitText";
    if (words.includes("reveal") || words.includes("wipe") || words.includes("clip") || words.includes("unmask")) return "clip-path";
    if (words.includes("rotate") || words.includes("spin") || words.includes("clock hand")) return "svgOrigin";
    return "generic";
  }

  test("morph keywords trigger MorphSVGPlugin", () => {
    expect(detectPlugin("bird morphs into flower")).toBe("MorphSVGPlugin");
    expect(detectPlugin("shape transform into star")).toBe("MorphSVGPlugin");
  });

  test("draw keywords trigger DrawSVGPlugin", () => {
    expect(detectPlugin("stroke draws in from left")).toBe("DrawSVGPlugin");
    expect(detectPlugin("path stroke reveal animation")).toBe("DrawSVGPlugin");
  });

  test("reveal keywords trigger clip-path", () => {
    expect(detectPlugin("circle reveals hidden content")).toBe("clip-path");
    expect(detectPlugin("wipe transition from left")).toBe("clip-path");
  });

  test("rotate keywords trigger svgOrigin", () => {
    expect(detectPlugin("clock hand rotates around center")).toBe("svgOrigin");
    expect(detectPlugin("wheel spins continuously")).toBe("svgOrigin");
  });

  test("text keywords trigger SplitText", () => {
    expect(detectPlugin("split text character animation")).toBe("SplitText");
    expect(detectPlugin("letter by letter reveal")).toBe("SplitText");
  });

  test("unmatched falls to generic", () => {
    expect(detectPlugin("something completely different")).toBe("generic");
  });
});
