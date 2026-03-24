import { describe, test, expect } from "bun:test";
import { validateScene } from "../src/validation/scene-validator.js";

const baseSvg = (content: string, viewBox = "0 0 800 600") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${content}</svg>`;

describe("validateScene", () => {
  // --- Off-viewport checks ---

  test("flags element fully outside viewport as error", () => {
    const svg = baseSvg(`<rect id="offscreen" x="900" y="0" width="100" height="100"/>`);
    const result = validateScene(svg);
    expect(result.issues.some((i) => i.category === "off-viewport" && i.severity === "error" && i.elementId === "offscreen")).toBe(true);
    expect(result.passed).toBe(false);
  });

  test("flags element partially outside viewport as warning", () => {
    const svg = baseSvg(`<rect id="partial" x="750" y="0" width="100" height="100"/>`);
    const result = validateScene(svg);
    expect(result.issues.some((i) => i.category === "off-viewport" && i.severity === "warning" && i.elementId === "partial")).toBe(true);
  });

  test("does not flag element within viewport", () => {
    const svg = baseSvg(`<rect id="inside" x="100" y="100" width="200" height="200"/>`);
    const result = validateScene(svg);
    expect(result.issues.filter((i) => i.category === "off-viewport")).toHaveLength(0);
  });

  test("skips bg- prefixed elements for off-viewport checks", () => {
    const svg = baseSvg(`<rect id="bg-sky" x="-50" y="-50" width="900" height="700"/>`);
    const result = validateScene(svg);
    expect(result.issues.filter((i) => i.category === "off-viewport" && i.elementId === "bg-sky")).toHaveLength(0);
  });

  test("handles non-zero viewBox origin", () => {
    const svg = baseSvg(`<rect id="outside" x="50" y="50" width="30" height="30"/>`, "100 100 800 600");
    const result = validateScene(svg);
    expect(result.issues.some((i) => i.category === "off-viewport" && i.elementId === "outside")).toBe(true);
  });

  // --- Too-small checks ---

  test("flags extremely small element as error", () => {
    // viewBox area = 480000, element area = 12 = 0.0025%
    const svg = baseSvg(`<rect id="tiny" x="100" y="100" width="4" height="3"/>`);
    const result = validateScene(svg);
    expect(result.issues.some((i) => i.category === "too-small" && i.severity === "error" && i.elementId === "tiny")).toBe(true);
  });

  test("flags small element as warning", () => {
    // viewBox area = 480000, element area = 800 = 0.17%
    const svg = baseSvg(`<rect id="small" x="100" y="100" width="20" height="40"/>`);
    const result = validateScene(svg);
    expect(result.issues.some((i) => i.category === "too-small" && i.severity === "warning" && i.elementId === "small")).toBe(true);
  });

  test("does not flag adequately sized element", () => {
    const svg = baseSvg(`<rect id="good" x="100" y="100" width="200" height="200"/>`);
    const result = validateScene(svg);
    expect(result.issues.filter((i) => i.category === "too-small")).toHaveLength(0);
  });

  // --- Overlap checks ---

  test("flags overlapping siblings as warning", () => {
    const svg = baseSvg(`
      <g id="parent">
        <rect id="bottom-item" x="100" y="100" width="100" height="100"/>
        <rect id="top-item" x="110" y="110" width="100" height="100"/>
      </g>
    `);
    const result = validateScene(svg);
    expect(result.issues.some((i) => i.category === "overlap")).toBe(true);
  });

  test("does not flag non-overlapping siblings", () => {
    const svg = baseSvg(`
      <g id="parent">
        <rect id="left-item" x="0" y="0" width="100" height="100"/>
        <rect id="right-item" x="300" y="300" width="100" height="100"/>
      </g>
    `);
    const result = validateScene(svg);
    expect(result.issues.filter((i) => i.category === "overlap")).toHaveLength(0);
  });

  test("does not run overlap in quickMode", () => {
    const svg = baseSvg(`
      <g id="parent">
        <rect id="bottom-item" x="100" y="100" width="100" height="100"/>
        <rect id="top-item" x="105" y="105" width="100" height="100"/>
      </g>
    `);
    const result = validateScene(svg, { quickMode: true });
    expect(result.issues.filter((i) => i.category === "overlap")).toHaveLength(0);
  });

  // --- Empty groups ---

  test("flags empty groups", () => {
    const svg = baseSvg(`<g id="empty-group"></g>`);
    const result = validateScene(svg);
    expect(result.issues.some((i) => i.category === "empty-group" && i.elementId === "empty-group")).toBe(true);
  });

  // --- Composition ---

  test("flags left-heavy composition", () => {
    const svg = baseSvg(`
      <rect id="a" x="10" y="200" width="80" height="80"/>
      <rect id="b" x="50" y="300" width="60" height="60"/>
      <rect id="c" x="100" y="250" width="70" height="70"/>
      <rect id="d" x="80" y="150" width="90" height="90"/>
    `);
    const result = validateScene(svg);
    expect(result.issues.some((i) => i.category === "composition" && i.message.includes("left"))).toBe(true);
  });

  // --- Clean SVG passes ---

  test("clean SVG passes validation", () => {
    const svg = baseSvg(`
      <rect id="bg-sky" width="800" height="600" fill="skyblue"/>
      <g id="mg-layer">
        <rect id="tree" x="350" y="200" width="100" height="300" fill="brown"/>
        <circle id="sun" cx="650" cy="100" r="50" fill="yellow"/>
      </g>
    `);
    const result = validateScene(svg);
    expect(result.passed).toBe(true);
  });

  // --- Strict mode ---

  test("strict mode promotes warnings to errors", () => {
    const svg = baseSvg(`<rect id="partial" x="750" y="0" width="100" height="100"/>`);
    const result = validateScene(svg, { strictMode: true });
    const offViewport = result.issues.find((i) => i.category === "off-viewport" && i.elementId === "partial");
    expect(offViewport?.severity).toBe("error");
    expect(result.passed).toBe(false);
  });

  // --- Summary format ---

  test("summary includes correct counts", () => {
    const svg = baseSvg(`
      <rect id="offscreen" x="900" y="0" width="100" height="100"/>
      <rect id="tiny" x="200" y="200" width="4" height="3"/>
    `);
    const result = validateScene(svg);
    expect(result.summary).toContain("error");
  });

  test("passed SVG has no-issues summary", () => {
    const svg = baseSvg(`<rect id="good" x="100" y="100" width="200" height="200"/>`);
    const result = validateScene(svg);
    expect(result.summary).toContain("passed");
  });
});
