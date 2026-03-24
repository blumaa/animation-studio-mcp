import { describe, expect, test } from "bun:test";
import { computeComponentViewBox } from "./compute-viewbox";

describe("computeComponentViewBox", () => {
  test("extracts viewBox from group with translate transform", () => {
    const svg = `<g id="clock-house" transform="translate(400, 170)">
      <rect x="-100" y="-60" width="200" height="180" rx="6" fill="#8B5E3C" />
    </g>`;
    const vb = computeComponentViewBox(svg);
    // rect goes from (400-100, 170-60) = (300, 110) to (500, 290)
    // with 10% padding on the larger dimension (200 wide, 180 tall => pad ~20)
    expect(vb.x).toBeLessThanOrEqual(300);
    expect(vb.y).toBeLessThanOrEqual(110);
    expect(vb.x + vb.width).toBeGreaterThanOrEqual(500);
    expect(vb.y + vb.height).toBeGreaterThanOrEqual(290);
  });

  test("handles nested elements within a translated group", () => {
    const svg = `<g id="pendulum-group" transform="translate(400, 290)">
      <line x1="0" y1="0" x2="0" y2="100" stroke="#8B5E3C" stroke-width="3" />
      <circle cx="0" cy="100" r="22" fill="#F2CC8F" />
    </g>`;
    const vb = computeComponentViewBox(svg);
    // line from (400,290) to (400,390), circle at (400,390) r=22
    // so bounds: x=378..422, y=290..412
    expect(vb.x).toBeLessThanOrEqual(378);
    expect(vb.y).toBeLessThanOrEqual(290);
    expect(vb.x + vb.width).toBeGreaterThanOrEqual(422);
    expect(vb.y + vb.height).toBeGreaterThanOrEqual(412);
  });

  test("handles group with no transform", () => {
    const svg = `<g id="bg-layer">
      <rect width="800" height="600" fill="#F4F1DE" />
    </g>`;
    const vb = computeComponentViewBox(svg);
    expect(vb.x).toBeLessThanOrEqual(0);
    expect(vb.y).toBeLessThanOrEqual(0);
    expect(vb.x + vb.width).toBeGreaterThanOrEqual(800);
    expect(vb.y + vb.height).toBeGreaterThanOrEqual(600);
  });

  test("handles ellipse elements", () => {
    const svg = `<g id="test" transform="translate(100, 200)">
      <ellipse cx="0" cy="0" rx="30" ry="20" fill="red" />
    </g>`;
    const vb = computeComponentViewBox(svg);
    // ellipse center at (100,200), rx=30, ry=20 => bounds (70,180) to (130,220)
    expect(vb.x).toBeLessThanOrEqual(70);
    expect(vb.y).toBeLessThanOrEqual(180);
    expect(vb.x + vb.width).toBeGreaterThanOrEqual(130);
    expect(vb.y + vb.height).toBeGreaterThanOrEqual(220);
  });

  test("handles path elements with M, L, C, Q commands", () => {
    const svg = `<g id="test" transform="translate(0, 0)">
      <path d="M10 20 L50 80 Q70 30 90 60" fill="none" />
    </g>`;
    const vb = computeComponentViewBox(svg);
    // points: (10,20), (50,80), (70,30), (90,60)
    expect(vb.x).toBeLessThanOrEqual(10);
    expect(vb.y).toBeLessThanOrEqual(20);
    expect(vb.x + vb.width).toBeGreaterThanOrEqual(90);
    expect(vb.y + vb.height).toBeGreaterThanOrEqual(80);
  });

  test("handles nested groups with their own transforms", () => {
    const svg = `<g id="chains-group" transform="translate(400, 290)">
      <g id="chain-left" transform="translate(-50, 0)">
        <ellipse cx="0" cy="0" rx="3" ry="7" fill="none" />
        <ellipse cx="0" cy="130" rx="12" ry="20" fill="#6B4226" />
      </g>
      <g id="chain-right" transform="translate(50, 0)">
        <ellipse cx="0" cy="130" rx="12" ry="20" fill="#6B4226" />
      </g>
    </g>`;
    const vb = computeComponentViewBox(svg);
    // chain-left: translate(400-50, 290) = (350, 290)
    //   ellipse at (350,290) rx=3 ry=7 => (347,283)..(353,297)
    //   ellipse at (350,420) rx=12 ry=20 => (338,400)..(362,440)
    // chain-right: translate(400+50, 290) = (450, 290)
    //   ellipse at (450,420) rx=12 ry=20 => (438,400)..(462,440)
    // total bounds: x=338..462, y=283..440
    expect(vb.x).toBeLessThanOrEqual(338);
    expect(vb.y).toBeLessThanOrEqual(283);
    expect(vb.x + vb.width).toBeGreaterThanOrEqual(462);
    expect(vb.y + vb.height).toBeGreaterThanOrEqual(440);
  });

  test("returns a viewBox string via toViewBoxString", () => {
    const svg = `<g id="test">
      <rect x="10" y="20" width="100" height="50" />
    </g>`;
    const vb = computeComponentViewBox(svg);
    const str = `${vb.x} ${vb.y} ${vb.width} ${vb.height}`;
    // should be a valid viewBox string with 4 numbers
    const parts = str.split(" ").map(Number);
    expect(parts).toHaveLength(4);
    parts.forEach((n) => expect(Number.isFinite(n)).toBe(true));
  });

  test("handles negative coordinates in paths", () => {
    const svg = `<g id="bird" transform="translate(400, 135)">
      <path d="M-28 -2 C-22 3 -16 2 -10 2Z" fill="#6B7B8B" />
      <ellipse cx="19.5" cy="-16" rx="2.8" ry="2.6" fill="#E8D880" />
    </g>`;
    const vb = computeComponentViewBox(svg);
    // path point at (-28+400, -2+135) = (372, 133)
    // ellipse at (419.5, 119) to (422.3, 121.6) roughly
    expect(vb.x).toBeLessThanOrEqual(372);
    expect(vb.y).toBeLessThanOrEqual(119);
    expect(vb.x + vb.width).toBeGreaterThanOrEqual(422);
  });
});
