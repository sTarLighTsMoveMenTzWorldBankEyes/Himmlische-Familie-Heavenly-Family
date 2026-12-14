import * as THREE from 'three';

/**
 * Creates a soft radial glow texture for the Angel's celestial aura and peace particles.
 * 100% procedural via HTML5 Canvas2D — zero external asset dependencies.
 */
export function createRadialGlowTexture(
  innerColor: string,
  midColor: string,
  size = 256,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const half = size / 2;
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(0.0, innerColor);
    gradient.addColorStop(0.32, midColor);
    gradient.addColorStop(0.68, 'rgba(223, 184, 107, 0.08)');
    gradient.addColorStop(1.0, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a crisp 4-point star sparkle texture for golden peace motes and background stars.
 */
export function createStarMoteTexture(size = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const half = size / 2;
    const radial = ctx.createRadialGradient(half, half, 0, half, half, half);
    radial.addColorStop(0, 'rgba(255, 250, 232, 1)');
    radial.addColorStop(0.25, 'rgba(246, 217, 146, 0.72)');
    radial.addColorStop(0.65, 'rgba(223, 184, 107, 0.14)');
    radial.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(half, half);
    ctx.fillStyle = 'rgba(255, 252, 240, 0.85)';
    for (let i = 0; i < 2; i += 1) {
      ctx.rotate((Math.PI / 2) * i);
      ctx.beginPath();
      ctx.ellipse(0, 0, half * 0.65, half * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a fine vertical silk/alabaster micro-relief bump texture for the Angel's robe and feathers.
 * Kept in linear color space (NoColorSpace) because it is used as a bump/roughness data map.
 */
export function createFineSilkBumpTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 2) {
      const wave = Math.sin((x / size) * Math.PI * 24) * 18 + Math.sin((x / size) * Math.PI * 8) * 10;
      const shade = Math.max(92, Math.min(168, Math.round(128 + wave)));
      ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
      ctx.fillRect(x, 0, 2, size);
    }

    for (let y = 0; y < size; y += 4) {
      const subtle = Math.sin((y / size) * Math.PI * 16) * 6;
      const alpha = 0.08 + Math.abs(subtle) * 0.008;
      ctx.fillStyle = subtle > 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(0, y, size, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a delicate radial celestial compass / Earth Zero Points disc texture for the cosmic origin below the Angel.
 */
export function createZeroPointsDiscTexture(size = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const c = size / 2;
    const glow = ctx.createRadialGradient(c, c, 0, c, c, c);
    glow.addColorStop(0.0, 'rgba(243, 217, 155, 0.24)');
    glow.addColorStop(0.35, 'rgba(123, 184, 240, 0.12)');
    glow.addColorStop(0.75, 'rgba(223, 184, 107, 0.05)');
    glow.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(235, 202, 132, 0.42)';
    ctx.lineWidth = 1.5;

    const radii = [c * 0.26, c * 0.52, c * 0.78, c * 0.92];
    for (const r of radii) {
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle 12-meridian ticks representing global unity
    for (let i = 0; i < 24; i += 1) {
      const angle = (i / 24) * Math.PI * 2;
      const inner = i % 2 === 0 ? c * 0.52 : c * 0.78;
      const outer = c * 0.92;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(angle) * inner, c + Math.sin(angle) * inner);
      ctx.lineTo(c + Math.cos(angle) * outer, c + Math.sin(angle) * outer);
      ctx.strokeStyle = i % 6 === 0 ? 'rgba(243, 217, 155, 0.55)' : 'rgba(235, 202, 132, 0.22)';
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export interface LiveSyncBannerTextureResult {
  texture: THREE.CanvasTexture;
  updateText: (
    primaryText: string,
    secondaryText: string,
    primaryDirection?: 'ltr' | 'rtl',
  ) => void;
  redraw: () => void;
}

/**
 * Draws the luminous dual-line circular banner texture onto a Canvas2D context.
 * Compensates for the cylinder circumference-to-height ratio so every character
 * renders at 1:1 natural typographic proportions around the 360-degree 3D ribbon,
 * supporting both LTR and RTL world scripts plus phonetic Latin transcription.
 */
function paintLiveSyncBannerCanvas(
  canvas: HTMLCanvasElement,
  primaryText: string,
  secondaryText: string,
  surfaceAspect: number,
  primaryDirection: 'ltr' | 'rtl' = 'ltr',
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Rich translucent midnight velvet band for effortless contrast even directly in front of the bright Angel robe
  const bandGrad = ctx.createLinearGradient(0, 0, 0, h);
  bandGrad.addColorStop(0.0, 'rgba(5, 9, 24, 0.0)');
  bandGrad.addColorStop(0.07, 'rgba(6, 11, 28, 0.84)');
  bandGrad.addColorStop(0.5, 'rgba(9, 15, 36, 0.94)');
  bandGrad.addColorStop(0.93, 'rgba(6, 11, 28, 0.84)');
  bandGrad.addColorStop(1.0, 'rgba(5, 9, 24, 0.0)');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft celestial horizontal sheen across the ribbon
  const sheenGrad = ctx.createLinearGradient(0, 0, w, 0);
  sheenGrad.addColorStop(0.0, 'rgba(223, 184, 107, 0.05)');
  sheenGrad.addColorStop(0.25, 'rgba(246, 217, 146, 0.12)');
  sheenGrad.addColorStop(0.5, 'rgba(139, 194, 245, 0.10)');
  sheenGrad.addColorStop(0.75, 'rgba(246, 217, 146, 0.12)');
  sheenGrad.addColorStop(1.0, 'rgba(223, 184, 107, 0.05)');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(0, h * 0.07, w, h * 0.86);

  // Delicate gold top/bottom interior rules + subtle center hairline separating top & bottom rows
  ctx.fillStyle = 'rgba(240, 206, 132, 0.58)';
  ctx.fillRect(0, Math.round(h * 0.07), w, 2);
  ctx.fillRect(0, Math.round(h * 0.93) - 2, w, 2);

  ctx.fillStyle = 'rgba(223, 184, 107, 0.24)';
  ctx.fillRect(0, Math.round(h * 0.525), w, 1);

  // Aspect-ratio correction so every glyph renders at exact 1:1 natural typographic proportion
  const virtualWidth = h * surfaceAspect;
  const scaleX = w / virtualWidth;

  const paintContinuousRow = (
    rawText: string,
    yPos: number,
    fontFamily: string,
    weight: string,
    maxFontSize: number,
    fillStyle: string,
    glowColor: string,
    direction: 'ltr' | 'rtl',
  ) => {
    const clean = rawText.trim();
    if (!clean) return;
    const unit = `✦  ${clean}   `;

    // Measure at a reference font size first, then calculate the exact integer copy count
    // and exact typography size so copies fill ~99% of the 360° circumference with ZERO long gaps.
    const refFontSize = Math.round(maxFontSize * 0.78);
    ctx.font = `${weight} ${refFontSize}px ${fontFamily}`;
    const refWidth = Math.max(ctx.measureText(unit).width, 1);

    let copies = Math.max(1, Math.min(4, Math.round(virtualWidth / refWidth)));
    let fontSize = Math.round(refFontSize * ((virtualWidth * 0.992) / (refWidth * copies)));

    // If filling 1 copy would exceed maxFontSize, tile an extra copy so text stays elegant & gap-free
    while (fontSize > maxFontSize && copies < 4) {
      copies += 1;
      fontSize = Math.round(refFontSize * ((virtualWidth * 0.992) / (refWidth * copies)));
    }
    fontSize = Math.max(26, Math.min(maxFontSize, fontSize));

    ctx.font = `${weight} ${fontSize}px ${fontFamily}`;
    let measuredUnit = Math.max(ctx.measureText(unit).width, 1);

    // Fine-tune exact fit so copies * measuredUnit sits tightly inside virtualWidth (96%–99.5%)
    const totalW = measuredUnit * copies;
    if (totalW > virtualWidth * 0.995) {
      fontSize = Math.max(24, Math.floor(fontSize * ((virtualWidth * 0.99) / totalW)));
      ctx.font = `${weight} ${fontSize}px ${fontFamily}`;
      measuredUnit = Math.max(ctx.measureText(unit).width, 1);
    } else if (totalW < virtualWidth * 0.86 && copies < 4) {
      copies += 1;
      const nextTotal = measuredUnit * copies;
      fontSize = Math.max(24, Math.floor(fontSize * ((virtualWidth * 0.99) / nextTotal)));
      ctx.font = `${weight} ${fontSize}px ${fontFamily}`;
      measuredUnit = Math.max(ctx.measureText(unit).width, 1);
    }

    const slotWidth = virtualWidth / copies;
    const microGap = Math.max(0, (slotWidth - measuredUnit) * 0.5);

    ctx.font = `${weight} ${fontSize}px ${fontFamily}`;
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.lineWidth = Math.max(3, Math.round(fontSize * 0.06));
    ctx.strokeStyle = 'rgba(4, 8, 22, 0.82)';
    ctx.fillStyle = fillStyle;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 7;

    if ('direction' in ctx) {
      ctx.direction = direction;
    }

    for (let i = 0; i < copies; i += 1) {
      if (direction === 'rtl') {
        ctx.textAlign = 'right';
        const anchorX = virtualWidth - i * slotWidth - microGap;
        ctx.strokeText(unit, anchorX, yPos);
        ctx.fillText(unit, anchorX, yPos);
      } else {
        ctx.textAlign = 'left';
        const anchorX = i * slotWidth + microGap;
        ctx.strokeText(unit, anchorX, yPos);
        ctx.fillText(unit, anchorX, yPos);
      }
    }
  };

  ctx.save();
  ctx.scale(scaleX, 1);
  ctx.textBaseline = 'middle';

  // Top row: Active language dedication in luminous warm gold (full Unicode, CJK/TAO + RTL support)
  const primaryFontFamily =
    '"Cormorant Garamond", "Noto Serif", "Noto Sans", "Noto Sans TC", "Noto Sans SC", "Noto Sans CJK JP", "Noto Sans Arabic", "Noto Sans Devanagari", "PingFang SC", "Microsoft YaHei", Georgia, system-ui, serif';
  paintContinuousRow(
    primaryText,
    h * 0.31,
    primaryFontFamily,
    '600',
    86,
    '#fff4d4',
    'rgba(244, 205, 118, 0.48)',
    primaryDirection,
  );

  // Bottom row: Phonetic Latin transcription or bilingual reference in crisp celestial silver-blue
  const secondaryFontFamily =
    '"Plus Jakarta Sans", "Noto Sans", system-ui, -apple-system, sans-serif';
  paintContinuousRow(
    secondaryText,
    h * 0.735,
    secondaryFontFamily,
    '500',
    60,
    '#dff0ff',
    'rgba(130, 194, 255, 0.38)',
    'ltr',
  );

  ctx.restore();
}

/**
 * Creates a crisp, high-resolution procedural CanvasTexture for the 3D Live-Sync Circular Banner
 * orbiting around the Heavenly Angel, supporting live updates for all 237 official languages.
 */
export function createLiveSyncBannerTexture(
  initialPrimaryText: string,
  initialSecondaryText: string,
  surfaceAspect: number,
  maxTextureSize = 4096,
  initialDirection: 'ltr' | 'rtl' = 'ltr',
): LiveSyncBannerTextureResult {
  const width = maxTextureSize >= 4096 ? 4096 : 2048;
  const height = maxTextureSize >= 4096 ? 320 : 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  let currentPrimary = initialPrimaryText;
  let currentSecondary = initialSecondaryText;
  let currentDirection: 'ltr' | 'rtl' = initialDirection;

  paintLiveSyncBannerCanvas(canvas, currentPrimary, currentSecondary, surfaceAspect, currentDirection);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;

  const updateText = (
    primaryText: string,
    secondaryText: string,
    primaryDirection: 'ltr' | 'rtl' = 'ltr',
  ) => {
    currentPrimary = primaryText;
    currentSecondary = secondaryText;
    currentDirection = primaryDirection;
    paintLiveSyncBannerCanvas(
      canvas,
      currentPrimary,
      currentSecondary,
      surfaceAspect,
      currentDirection,
    );
    texture.needsUpdate = true;
  };

  const redraw = () => {
    paintLiveSyncBannerCanvas(
      canvas,
      currentPrimary,
      currentSecondary,
      surfaceAspect,
      currentDirection,
    );
    texture.needsUpdate = true;
  };

  return { texture, updateText, redraw };
}

