import * as THREE from 'three';
import { Movie } from '../types/cinema';

/**
 * Generates a crisp architectural wall-wash parabolic spotlight scallop texture
 * matching the iconic side-wall spotlight cones in the ascenta.studio video (00:00, 00:07, 00:14, 00:25).
 */
export function createWallScallopTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Outer soft parabolic wash cone
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.5, 0);
  ctx.quadraticCurveTo(w * 0.96, h * 0.55, w, h);
  ctx.lineTo(0, h);
  ctx.quadraticCurveTo(w * 0.04, h * 0.55, w * 0.5, 0);
  ctx.closePath();
  ctx.clip();

  const vertGrad = ctx.createLinearGradient(0, 0, 0, h);
  vertGrad.addColorStop(0, 'rgba(255, 245, 224, 0.98)');
  vertGrad.addColorStop(0.14, 'rgba(255, 232, 192, 0.72)');
  vertGrad.addColorStop(0.45, 'rgba(235, 198, 148, 0.28)');
  vertGrad.addColorStop(0.82, 'rgba(210, 168, 118, 0.07)');
  vertGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = vertGrad;
  ctx.fillRect(0, 0, w, h);

  // Bright circular grazing hotspot right below the ceiling downlight
  const spot = ctx.createRadialGradient(w * 0.5, h * 0.08, 4, w * 0.5, h * 0.14, w * 0.42);
  spot.addColorStop(0, 'rgba(255, 250, 236, 0.95)');
  spot.addColorStop(0.4, 'rgba(255, 230, 185, 0.45)');
  spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();

  // Horizontal edge feathering so cones blend organically into the matte wall
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates high-craft 512x512 luxury calfskin leather PBR maps (albedo, bump, roughness).
 */
export function createLeatherTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;

  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const ctx = cCanvas.getContext('2d')!;

  const dome = ctx.createRadialGradient(size / 2, size * 0.44, 24, size / 2, size / 2, size * 0.72);
  dome.addColorStop(0, '#f0e8df');
  dome.addColorStop(0.65, '#dad0c5');
  dome.addColorStop(1, '#aea093');
  ctx.fillStyle = dome;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 65; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rad = 24 + Math.random() * 58;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, Math.random() > 0.5 ? 'rgba(255,250,242,0.06)' : 'rgba(65,42,28,0.06)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 16000; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.6 + Math.random() * 1.4;
    const shade = 188 + Math.floor(Math.random() * 52);
    ctx.fillStyle = `rgb(${shade}, ${shade - 7}, ${shade - 14})`;
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = 'rgba(255, 246, 232, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(20, 20, size - 40, size - 40);
  ctx.strokeRect(32, 32, size - 64, size - 64);
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(72, 46, 32, 0.25)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(28, size * 0.5);
  ctx.quadraticCurveTo(size * 0.5, size * 0.54, size - 28, size * 0.5);
  ctx.stroke();

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = '#8e8e8e';
  bCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 14000; i += 1) {
    const v = 115 + Math.floor(Math.random() * 68);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(Math.random() * size, Math.random() * size, 2.2, 2.2);
  }
  bCtx.strokeStyle = '#383838';
  bCtx.lineWidth = 8;
  bCtx.beginPath();
  bCtx.moveTo(28, size * 0.5);
  bCtx.quadraticCurveTo(size * 0.5, size * 0.54, size - 28, size * 0.5);
  bCtx.stroke();
  bCtx.strokeRect(20, 20, size - 40, size - 40);

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;
  const rGrad = rCtx.createRadialGradient(size / 2, size * 0.45, 22, size / 2, size / 2, size * 0.72);
  rGrad.addColorStop(0, '#505050');
  rGrad.addColorStop(0.75, '#7c7c7c');
  rGrad.addColorStop(1, '#b8b8b8');
  rCtx.fillStyle = rGrad;
  rCtx.fillRect(0, 0, size, size);
  rCtx.strokeStyle = '#e0e0e0';
  rCtx.lineWidth = 7;
  rCtx.strokeRect(20, 20, size - 40, size - 40);

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);

  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap].forEach((tex) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
  });

  return { map, bumpMap, roughnessMap };
}

/**
 * Warm matte architectural plaster / fine acoustic slat wall texture matching the video!
 * Reads cleanly as warm taupe-greige when Lights On and moody espresso when Lights Dim.
 */
export function createAcousticWallTexture(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#5a5049';
  ctx.fillRect(0, 0, w, h);

  // Fine matte plaster grain
  for (let i = 0; i < 6500; i += 1) {
    const shade = 78 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${shade + 8}, ${shade}, ${shade - 7})`;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(Math.random() * w, Math.random() * h, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;

  // Subtle vertical acoustic joint seams
  ctx.fillStyle = 'rgba(20, 16, 14, 0.35)';
  for (let x = 0; x < w; x += 64) {
    ctx.fillRect(x, 0, 2, h);
  }

  const b = document.createElement('canvas');
  b.width = w;
  b.height = h;
  const bCtx = b.getContext('2d')!;
  bCtx.fillStyle = '#888';
  bCtx.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i += 1) {
    const v = 115 + Math.floor(Math.random() * 40);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1.5);

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1.5);

  return { map, bumpMap };
}

/**
 * Warm speckled architectural terrazzo/stone aisle steps matching the video (00:12, 00:17).
 */
export function createMarbleFloorTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#403935';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1600; i += 1) {
    const shade = 52 + Math.floor(Math.random() * 40);
    ctx.fillStyle = `rgba(${shade + 10}, ${shade + 4}, ${shade - 2}, 0.25)`;
    ctx.beginPath();
    ctx.arc(Math.random() * size, Math.random() * size, 1 + Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Warm espresso-taupe woven cinema carpet.
 */
export function createCarpetTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#38312e';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4000; i += 1) {
    const shade = 44 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgb(${shade + 8}, ${shade + 2}, ${shade - 2})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 2);
  return tex;
}

/**
 * Authentic matte-white micro-perforated woven cinema projector screen fabric texture
 * displayed when the auditorium Lights are ON (looks like a real blank projector screen!).
 */
export function createProjectorScreenTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Soft natural ivory-white vinyl gain gradient (slightly brighter center, gentle edge falloff)
  const g = ctx.createRadialGradient(w / 2, h * 0.44, 18, w / 2, h / 2, w * 0.62);
  g.addColorStop(0, '#f3f1ec');
  g.addColorStop(0.6, '#e2dfd9');
  g.addColorStop(1, '#c5c1ba');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle acoustic micro-perforation dot matrix (real IMAX screen weave)
  ctx.fillStyle = 'rgba(70, 66, 60, 0.1)';
  for (let y = 0; y < h; y += 6) {
    for (let x = (y % 12 === 0 ? 0 : 3); x < w; x += 6) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  // Ultra-subtle faint seam band / woven sheen
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  for (let x = 0; x < w; x += 2) {
    if (x % 4 === 0) ctx.fillRect(x, 0, 1, h);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function drawCinemaScreenFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  movie: Movie,
  timeSec: number,
  image?: HTMLImageElement | null
): void {
  ctx.fillStyle = '#070608';
  ctx.fillRect(0, 0, width, height);

  if (image && image.complete && image.naturalWidth > 0) {
    const scale = 1.04 + Math.sin(timeSec * 0.25) * 0.03;
    const iw = image.naturalWidth;
    const ih = image.naturalHeight;
    const targetAspect = width / height;
    const imgAspect = iw / ih;
    let sw = iw;
    let sh = ih;
    if (imgAspect > targetAspect) sw = ih * targetAspect;
    else sh = iw / targetAspect;
    sw /= scale;
    sh /= scale;
    const sx = (iw - sw) / 2 + Math.sin(timeSec * 0.2) * (iw * 0.015);
    const sy = (ih - sh) / 2;
    ctx.drawImage(image, Math.max(0, sx), Math.max(0, sy), sw, sh, 0, 0, width, height);
  }

  const vig = ctx.createRadialGradient(width / 2, height / 2, width * 0.2, width / 2, height / 2, width * 0.65);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5,4,6,0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#050406';
  ctx.fillRect(0, 0, width, height * 0.06);
  ctx.fillRect(0, height * 0.94, width, height * 0.06);

  ctx.textAlign = 'left';
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(244, 241, 234, 0.8)';
  ctx.fillText('NOW SHOWING · Cinevo LASER IMAX', 34, height * 0.86);

  ctx.font = '500 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#f4f1ea';
  ctx.fillText(movie.title, 34, height * 0.915);
}
