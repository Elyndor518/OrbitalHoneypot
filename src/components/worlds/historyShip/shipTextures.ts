import * as THREE from 'three';
import { HISTORY_ERAS } from './eras';

export function createWoodPlankTexture(
  baseHex: string,
  lineHex: string,
  repeatX = 3,
  repeatY = 6
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const planks = 12;
  const w = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const shade = i % 3 === 0 ? 12 : i % 3 === 1 ? -8 : 3;
    ctx.fillStyle =
      shade >= 0 ? `rgba(255,240,210,${shade / 255})` : `rgba(20,12,5,${-shade / 255})`;
    ctx.fillRect(i * w, 0, w, 512);

    ctx.strokeStyle = lineHex;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(i * w, 0);
    ctx.lineTo(i * w, 512);
    ctx.stroke();

    const j1 = (i * 137 + 90) % 512;
    ctx.beginPath();
    ctx.moveTo(i * w, j1);
    ctx.lineTo((i + 1) * w, j1);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(0,0,0,0.065)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 6; g++) {
      ctx.beginPath();
      const gx = i * w + (g + 0.5) * (w / 6);
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(gx + 3, 170, gx - 3, 340, gx, 512);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRivetedSteelTexture(baseHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle steel grain / weathering
  for (let i = 0; i < 2200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, y, 4 + Math.random() * 14, 2);
  }
  // Welded / riveted plate seams
  ctx.strokeStyle = 'rgba(0,0,0,0.38)';
  ctx.lineWidth = 2.5;
  for (let x = 0; x <= 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 85) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    for (let x = 12; x < 512; x += 22) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.arc(x, y + 6, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.arc(x + 0.6, y + 6.6, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createConcreteTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#8b9298';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 110 + Math.floor(Math.random() * 60);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.22)`;
    ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
  ctx.strokeStyle = 'rgba(40,45,50,0.28)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 512; k += 128) {
    ctx.beginPath();
    ctx.moveTo(k, 0);
    ctx.lineTo(k, 512);
    ctx.moveTo(0, k);
    ctx.lineTo(512, k);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHazardStripeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#1e293b';
  for (let x = -64; x < 320; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 32, 0);
    ctx.lineTo(x, 64);
    ctx.lineTo(x - 32, 64);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLighthouseStripeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#f1f5f9';
    ctx.fillRect(0, i * (512 / 6), 256, 512 / 6 + 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContainerTexture(baseColor: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 128);
  for (let x = 0; x < 256; x += 12) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(x, 0, 4, 128);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x + 4, 0, 3, 128);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 122);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('TQ-CARGO', 16, 30);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStripedSailTexture(c1: string, c2: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? c1 : c2;
    ctx.fillRect(i * 32, 0, 32, 256);
  }
  ctx.strokeStyle = 'rgba(60,30,10,0.28)';
  ctx.lineWidth = 6;
  ctx.strokeRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createButtonSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#071826';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ÉCRAN TEMPOREL [E]', 256, 46);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('HISTOIRE DE L’INFORMATIQUE', 256, 90);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGangwaySignTexture(text: string, sub: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0b1e2e';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 46);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(sub, 256, 90);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCrtScreenTexture(bg: string, fg: string, lines: string[]): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 192);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 0; y < 192; y += 4) ctx.fillRect(0, y, 256, 2);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 240, 176);
  ctx.fillStyle = fg;
  ctx.font = 'bold 16px monospace';
  lines.forEach((ln, i) => {
    ctx.fillText(ln, 18, 36 + i * 24);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = words[i];
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineHeight;
  }
  return cy;
}

export function drawGiantScreenCanvas(
  canvas: HTMLCanvasElement,
  poweredOn: boolean,
  eraIdx: number
) {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  if (!poweredOn) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#040a14');
    g.addColorStop(1, '#081b2d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.fillStyle = 'rgba(125, 211, 252, 0.78)';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ÉCRAN TEMPOREL · EN VEILLE', w / 2, h / 2 - 22);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillText('En haute mer, appuyez sur le bouton lumineux [E]', w / 2, h / 2 + 32);
    return;
  }

  const era = HISTORY_ERAS[eraIdx] || HISTORY_ERAS[0];
  ctx.fillStyle = era.bgTint;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let sy = 0; sy < h; sy += 6) ctx.fillRect(0, sy, w, 2);

  ctx.strokeStyle = era.accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.fillStyle = era.accent;
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`◀ CHRONOGRAPHE INVERSÉ · ÉPOQUE ${eraIdx + 1}/${HISTORY_ERAS.length}`, 46, 60);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 42px system-ui, sans-serif';
  ctx.fillText(era.period, w - 46, 66);

  ctx.strokeStyle = era.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(46, 92);
  ctx.lineTo(w - 46, 92);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(era.headline, 46, 138);

  let my = 192;
  era.milestones.forEach((m) => {
    ctx.fillStyle = era.accent;
    ctx.font = 'bold 26px monospace';
    ctx.fillText(m.year, 46, my);
    ctx.fillStyle = '#f1f5f9';
    ctx.font = 'bold 25px system-ui, sans-serif';
    ctx.fillText(m.title, 210, my);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '20px system-ui, sans-serif';
    my = wrapCanvasText(ctx, m.detail, 210, my + 27, w - 260, 24) + 18;
  });

  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.fillRect(18, h - 78, w - 36, 60);
  ctx.fillStyle = era.accent;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`⛵ ${era.shipName}  ·  ${era.atmosphere.weatherLabel}`, 44, h - 41);
}
