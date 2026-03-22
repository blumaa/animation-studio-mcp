import { Resvg } from "@resvg/resvg-js";

export type RenderOptions = {
  width?: number;
  height?: number;
  background?: string;
};

export function renderSvgToPng(
  svgString: string,
  options: RenderOptions = {}
): Buffer {
  const { width = 800, background } = options;

  const resvg = new Resvg(svgString, {
    fitTo: { mode: "width" as const, value: width },
    background: background ?? "white",
  });

  const rendered = resvg.render();
  return Buffer.from(rendered.asPng());
}

export function getSvgDimensions(svgString: string): {
  width: number;
  height: number;
} {
  // Try to extract from viewBox first
  const viewBoxMatch = svgString.match(/viewBox=["']([^"']+)["']/);
  if (viewBoxMatch) {
    const parts = viewBoxMatch[1].split(/[\s,]+/).map(Number);
    if (parts.length === 4) {
      return { width: parts[2], height: parts[3] };
    }
  }

  // Fall back to width/height attributes
  const widthMatch = svgString.match(/\bwidth=["'](\d+(?:\.\d+)?)(?:px)?["']/);
  const heightMatch = svgString.match(
    /\bheight=["'](\d+(?:\.\d+)?)(?:px)?["']/
  );

  return {
    width: widthMatch ? parseFloat(widthMatch[1]) : 300,
    height: heightMatch ? parseFloat(heightMatch[1]) : 150,
  };
}
