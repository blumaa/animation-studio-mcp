import { describe, test, expect } from "bun:test";
import { compareProps } from "../src/tools/visual/playwright-utils.js";

describe("compareProps", () => {
  // --- Case-insensitive color comparison ---

  test("fill comparison is case-insensitive for hex colors", () => {
    const actual = { fill: "#1565c0" };
    const expected = { fill: "#1565C0" };
    const { allPassed } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(true);
  });

  test("stroke comparison is case-insensitive for hex colors", () => {
    const actual = { stroke: "#ff8a65" };
    const expected = { stroke: "#FF8A65" };
    const { allPassed } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(true);
  });

  test("fill comparison fails for genuinely different colors", () => {
    const actual = { fill: "#1565c0" };
    const expected = { fill: "#e53935" };
    const { allPassed } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(false);
  });

  test("color name comparison is case-insensitive", () => {
    const actual = { fill: "white" };
    const expected = { fill: "White" };
    const { allPassed } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(true);
  });

  // --- Numeric tolerance ---

  test("numeric values pass within tolerance", () => {
    const actual = { x: 103, y: 202 };
    const expected = { x: 100, y: 200 };
    const { allPassed } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(true);
  });

  test("numeric values fail outside tolerance", () => {
    const actual = { x: 110 };
    const expected = { x: 100 };
    const { allPassed } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(false);
  });

  test("numeric values with zero tolerance require exact match", () => {
    const actual = { width: 100 };
    const expected = { width: 100 };
    const { allPassed } = compareProps(actual, expected, 0);
    expect(allPassed).toBe(true);
  });

  test("numeric values at exact tolerance boundary pass", () => {
    const actual = { x: 105 };
    const expected = { x: 100 };
    const { allPassed } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(true);
  });

  // --- String comparison ---

  test("visibility comparison is exact (not a color prop)", () => {
    const actual = { visibility: "visible" };
    const expected = { visibility: "visible" };
    const { allPassed } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(true);
  });

  test("visibility comparison fails for different values", () => {
    const actual = { visibility: "hidden" };
    const expected = { visibility: "visible" };
    const { allPassed } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(false);
  });

  test("display comparison is exact", () => {
    const actual = { display: "block" };
    const expected = { display: "none" };
    const { allPassed } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(false);
  });

  // --- Mixed property assertions ---

  test("multiple properties with mix of pass and fail", () => {
    const actual = { x: 100, fill: "#ff0000", visibility: "hidden" };
    const expected = { x: 100, fill: "#FF0000", visibility: "visible" };
    const { allPassed, results } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(false);
    expect(results.filter(r => r.includes("PASS"))).toHaveLength(2);
    expect(results.filter(r => r.includes("FAIL"))).toHaveLength(1);
  });

  test("all properties passing returns allPassed true", () => {
    const actual = { x: 50, y: 100, fill: "#abc", stroke: "#DEF", visibility: "visible" };
    const expected = { x: 52, y: 98, fill: "#ABC", stroke: "#def", visibility: "visible" };
    const { allPassed } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(true);
  });

  // --- Result formatting ---

  test("results contain expected and actual values", () => {
    const actual = { fill: "#aabbcc" };
    const expected = { fill: "#AABBCC" };
    const { results } = compareProps(actual, expected, 5);
    expect(results[0]).toContain("PASS");
    expect(results[0]).toContain("fill");
    expect(results[0]).toContain("#AABBCC");
    expect(results[0]).toContain("#aabbcc");
  });

  // --- Edge cases ---

  test("empty expected object passes", () => {
    const actual = { x: 100 };
    const expected = {};
    const { allPassed, results } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(true);
    expect(results).toHaveLength(0);
  });

  test("opacity as string comparison works", () => {
    const actual = { opacity: "0.5" };
    const expected = { opacity: "0.5" };
    const { allPassed } = compareProps(actual, expected, 5);
    expect(allPassed).toBe(true);
  });
});
