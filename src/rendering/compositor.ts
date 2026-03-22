import sharp from "sharp";

export async function composeSideBySide(
  leftPng: Buffer,
  rightPng: Buffer,
  labels?: { left: string; right: string }
): Promise<Buffer> {
  const leftMeta = await sharp(leftPng).metadata();
  const rightMeta = await sharp(rightPng).metadata();

  const leftW = leftMeta.width ?? 400;
  const leftH = leftMeta.height ?? 300;
  const rightW = rightMeta.width ?? 400;
  const rightH = rightMeta.height ?? 300;

  const gap = 20;
  const labelHeight = labels ? 30 : 0;
  const totalWidth = leftW + gap + rightW;
  const totalHeight = Math.max(leftH, rightH) + labelHeight;

  const layers: sharp.OverlayOptions[] = [
    { input: leftPng, left: 0, top: labelHeight },
    { input: rightPng, left: leftW + gap, top: labelHeight },
  ];

  if (labels) {
    const labelSvg = `<svg width="${totalWidth}" height="${labelHeight}">
      <text x="${leftW / 2}" y="20" text-anchor="middle" font-family="monospace" font-size="14" font-weight="bold" fill="#333">${labels.left}</text>
      <text x="${leftW + gap + rightW / 2}" y="20" text-anchor="middle" font-family="monospace" font-size="14" font-weight="bold" fill="#333">${labels.right}</text>
    </svg>`;
    layers.unshift({
      input: Buffer.from(labelSvg),
      left: 0,
      top: 0,
    });
  }

  return sharp({
    create: {
      width: totalWidth,
      height: totalHeight,
      channels: 4,
      background: { r: 245, g: 245, b: 245, alpha: 1 },
    },
  })
    .composite(layers)
    .png()
    .toBuffer();
}

export async function composeOverlay(
  basePng: Buffer,
  overlayPng: Buffer,
  opacity: number = 0.5
): Promise<Buffer> {
  const baseMeta = await sharp(basePng).metadata();
  const width = baseMeta.width ?? 400;
  const height = baseMeta.height ?? 300;

  // Resize overlay to match base dimensions
  const resizedOverlay = await sharp(overlayPng)
    .resize(width, height, { fit: "fill" })
    .ensureAlpha()
    .composite([
      {
        input: Buffer.from([255, 255, 255, Math.round(opacity * 255)]),
        raw: { width: 1, height: 1, channels: 4 },
        tile: true,
        blend: "dest-in",
      },
    ])
    .toBuffer();

  return sharp(basePng)
    .composite([{ input: resizedOverlay, blend: "over" }])
    .png()
    .toBuffer();
}
