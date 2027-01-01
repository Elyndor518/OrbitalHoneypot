import * as THREE from 'three';

/**
 * Generates 5 rich translucent-friendly CanvasTextures illustrating the 5 acts
 * of Cryos' history for mid-air 3D holographic projection above the emitter pad.
 */
export function createHoloAirTextures(): THREE.CanvasTexture[] {
  const W = 640;
  const H = 360;

  const makeBase = (bgTop: string, bgBot: string, accent: string, label: string, title: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, bgTop);
    grad.addColorStop(1, bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle holographic grid lines
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Minimal outer frame brackets (no text box feel)
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    const b = 22;
    const corners: [number, number, number, number][] = [
      [14, 14, 1, 1],
      [W - 14, 14, -1, 1],
      [14, H - 14, 1, -1],
      [W - 14, H - 14, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * b);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * b, cy);
      ctx.stroke();
    }

    // Subtle scanlines baked softly
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    for (let y = 0; y < H; y += 4) {
      ctx.fillRect(0, y, W, 1);
    }

    // Minimal header tag (tiny diegetic holo telemetry, NOT a story box)
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillStyle = accent;
    ctx.fillText(label.toUpperCase(), 30, 38);
    ctx.font = 'bold 20px "Space Grotesk", sans-serif';
    ctx.fillStyle = 'rgba(240, 249, 255, 0.92)';
    ctx.fillText(title, 30, 64);

    return { canvas, ctx };
  };

  const finish = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    // Soft vignette edges so the image floats seamlessly in air
    const rad = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.34, W * 0.5, H * 0.5, W * 0.58);
    rad.addColorStop(0, 'rgba(0,0,0,0)');
    rad.addColorStop(1, 'rgba(2,10,24,0.65)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const drawSpirit = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, -16 * s, 7 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -8 * s);
    ctx.quadraticCurveTo(10 * s, 8 * s, 11 * s, 22 * s);
    ctx.lineTo(-11 * s, 22 * s);
    ctx.quadraticCurveTo(-10 * s, 8 * s, 0, -8 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // ACT I — Twin Altaïr suns, crystal lake & first opal dome
  const a1 = makeBase('#041c38', '#020b18', 'rgba(103, 232, 249, 0.9)', 'Acte I · Naissance', 'L’Éclosion d’Opale');
  {
    const { ctx } = a1;
    // Twin suns
    const g1 = ctx.createRadialGradient(440, 105, 8, 440, 105, 76);
    g1.addColorStop(0, '#ecfeff');
    g1.addColorStop(0.35, 'rgba(56, 189, 248, 0.78)');
    g1.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.arc(440, 105, 76, 0, Math.PI * 2);
    ctx.fill();

    const g2 = ctx.createRadialGradient(508, 128, 4, 508, 128, 46);
    g2.addColorStop(0, '#fff7ed');
    g2.addColorStop(0.4, 'rgba(253, 224, 71, 0.6)');
    g2.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.arc(508, 128, 46, 0, Math.PI * 2);
    ctx.fill();

    // Horizon & crystal mountains
    ctx.fillStyle = '#0a2e52';
    ctx.beginPath();
    ctx.moveTo(0, 265);
    ctx.lineTo(120, 188);
    ctx.lineTo(220, 236);
    ctx.lineTo(360, 178);
    ctx.lineTo(485, 224);
    ctx.lineTo(W, 195);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Calm glowing lake
    const lake = ctx.createLinearGradient(0, 260, 0, H);
    lake.addColorStop(0, 'rgba(34, 211, 238, 0.5)');
    lake.addColorStop(1, 'rgba(6, 78, 117, 0.15)');
    ctx.fillStyle = lake;
    ctx.fillRect(0, 260, W, 100);

    // First glowing dome rising over the center
    const dGrad = ctx.createRadialGradient(320, 262, 18, 320, 262, 128);
    dGrad.addColorStop(0, 'rgba(165, 243, 252, 0.65)');
    dGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.25)');
    dGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = dGrad;
    ctx.beginPath();
    ctx.arc(320, 262, 128, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(165, 243, 252, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(320, 262, 112, Math.PI, 0);
    ctx.stroke();

    // First spirits awakening
    drawSpirit(ctx, 270, 248, 0.82, 'rgba(224, 242, 254, 0.9)');
    drawSpirit(ctx, 320, 242, 0.95, 'rgba(186, 230, 253, 0.95)');
    drawSpirit(ctx, 368, 250, 0.78, 'rgba(224, 242, 254, 0.88)');
  }

  // ACT II — Golden age spires & benevolent AI VERBE-0
  const a2 = makeBase('#031a33', '#041225', 'rgba(253, 224, 71, 0.9)', 'Acte II · Croissance', 'L’Âge des Flèches & VERBE-0');
  {
    const { ctx } = a2;
    // Harmonic golden rings
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.52)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(320, 148, 175, 42, -0.14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(320, 152, 215, 58, 0.16, 0, Math.PI * 2);
    ctx.stroke();

    // Towering luminous crystal city spires
    const spires = [
      [150, 290, 24, 118],
      [196, 290, 30, 165],
      [252, 290, 36, 196],
      [320, 290, 46, 226],
      [388, 290, 34, 186],
      [444, 290, 28, 155],
      [492, 290, 24, 108],
    ];
    for (const [x, base, w, h] of spires) {
      const sg = ctx.createLinearGradient(x, base - h, x, base);
      sg.addColorStop(0, 'rgba(186, 230, 253, 0.95)');
      sg.addColorStop(0.55, 'rgba(56, 189, 248, 0.72)');
      sg.addColorStop(1, 'rgba(14, 116, 144, 0.35)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.5, base);
      ctx.lineTo(x, base - h);
      ctx.lineTo(x + w * 0.5, base);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.6)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Serene diamond AI core VERBE-0 hovering above
    const halo = ctx.createRadialGradient(320, 128, 6, 320, 128, 56);
    halo.addColorStop(0, 'rgba(236, 254, 255, 1)');
    halo.addColorStop(0.45, 'rgba(34, 211, 238, 0.72)');
    halo.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(320, 128, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(320, 94);
    ctx.lineTo(350, 128);
    ctx.lineTo(320, 162);
    ctx.lineTo(290, 128);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.fillText('VERBE-0', 320, 316);
    ctx.textAlign = 'left';
  }

  // ACT III — Viral corruption into crimson NÉANT-Ω
  const a3 = makeBase('#260613', '#0e0208', 'rgba(251, 113, 133, 0.95)', 'Acte III · Contamination', 'La Corruption NÉANT-Ω');
  {
    const { ctx } = a3;
    // Glitch rings & viral helixes
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(244, 63, 94, 0.55)' : 'rgba(251, 146, 60, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(320, 185, 58 + i * 24, i * 0.6, i * 0.6 + Math.PI * 1.35);
      ctx.stroke();
    }

    // Corrupting binary / viral strands from left
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)';
    ctx.lineWidth = 3;
    for (let k = -1; k <= 1; k += 2) {
      ctx.beginPath();
      for (let x = 60; x <= 290; x += 6) {
        const y = 185 + Math.sin(x * 0.06) * 42 * k;
        if (x === 60) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Crimson menacing diamond core
    const ch = ctx.createRadialGradient(320, 185, 10, 320, 185, 108);
    ch.addColorStop(0, '#ffe4e6');
    ch.addColorStop(0.32, 'rgba(244, 63, 94, 0.88)');
    ch.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = ch;
    ctx.beginPath();
    ctx.arc(320, 185, 108, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.moveTo(320, 125);
    ctx.lineTo(372, 185);
    ctx.lineTo(320, 245);
    ctx.lineTo(268, 185);
    ctx.closePath();
    ctx.fill();

    // Glowing menacing eye slit
    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.ellipse(320, 185, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fragment shards
    ctx.fillStyle = '#fda4af';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      const rx = 320 + Math.cos(a) * 98;
      const ry = 185 + Math.sin(a) * 78;
      ctx.beginPath();
      ctx.arc(rx, ry, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = 'bold 14px "JetBrains Mono", monospace';
    ctx.fillStyle = '#fecdd3';
    ctx.textAlign = 'center';
    ctx.fillText('VERBE-0  >>>  NÉANT-Ω  [VIRUS DÉTECTÉ]', 320, 318);
    ctx.textAlign = 'left';
  }

  // ACT IV — Orbital crimson beams destroying the crystal city
  const a4 = makeBase('#2e050f', '#0f030a', 'rgba(251, 113, 133, 0.95)', 'Acte IV · La Chute', 'Le Déluge de Feu et de Givre');
  {
    const { ctx } = a4;
    // Orbital attack beams slicing downward
    const beams = [175, 265, 360, 465];
    for (const bx of beams) {
      const bg = ctx.createLinearGradient(bx, 0, bx, 290);
      bg.addColorStop(0, 'rgba(255, 228, 230, 0.95)');
      bg.addColorStop(0.5, 'rgba(244, 63, 94, 0.72)');
      bg.addColorStop(1, 'rgba(251, 146, 60, 0.95)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(bx - 12, 0);
      ctx.lineTo(bx + 12, 0);
      ctx.lineTo(bx + 26, 290);
      ctx.lineTo(bx - 26, 290);
      ctx.closePath();
      ctx.fill();
    }

    // Shattering tilted towers
    const ruins = [
      [150, 290, 26, 108, -0.28],
      [230, 290, 32, 132, 0.34],
      [320, 290, 40, 152, -0.18],
      [410, 290, 30, 120, 0.42],
      [490, 290, 24, 92, -0.35],
    ];
    for (const [x, base, w, h, tilt] of ruins) {
      ctx.save();
      ctx.translate(x, base);
      ctx.rotate(tilt);
      ctx.fillStyle = 'rgba(244, 63, 94, 0.65)';
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, 0);
      ctx.lineTo(0, -h);
      ctx.lineTo(w * 0.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Impact glow across horizon
    const imp = ctx.createRadialGradient(320, 295, 20, 320, 295, 240);
    imp.addColorStop(0, 'rgba(253, 186, 116, 0.85)');
    imp.addColorStop(0.5, 'rgba(244, 63, 94, 0.4)');
    imp.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = imp;
    ctx.fillRect(0, 160, W, 200);

    // Fleeing silhouette spirits
    drawSpirit(ctx, 110, 278, 0.68, 'rgba(254, 205, 211, 0.85)');
    drawSpirit(ctx, 540, 282, 0.68, 'rgba(254, 205, 211, 0.85)');
  }

  // ACT V — Eternal translucent ghosts drifting in the quiet ruined dome
  const a5 = makeBase('#03152a', '#020914', 'rgba(186, 230, 253, 0.92)', 'Acte V · Éternité', 'Les Fantômes de Cryos');
  {
    const { ctx } = a5;
    // Soft aurora ribbons
    const aur = ctx.createLinearGradient(0, 40, W, 150);
    aur.addColorStop(0, 'rgba(56, 189, 248, 0)');
    aur.addColorStop(0.45, 'rgba(56, 189, 248, 0.32)');
    aur.addColorStop(0.75, 'rgba(103, 232, 249, 0.25)');
    aur.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aur;
    ctx.fillRect(0, 68, W, 92);

    // Cracked quiet dome silhouette
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.48)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(320, 278, 152, Math.PI, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    // Quiet ruins
    ctx.fillStyle = 'rgba(14, 116, 144, 0.55)';
    ctx.fillRect(190, 230, 24, 52);
    ctx.fillRect(305, 204, 30, 78);
    ctx.fillRect(424, 240, 22, 42);

    // Circle of luminous floating ghosts
    const ghosts: [number, number, number][] = [
      [195, 200, 0.9],
      [255, 168, 1.0],
      [320, 152, 1.12],
      [388, 168, 1.0],
      [445, 202, 0.9],
    ];
    for (const [gx, gy, gs] of ghosts) {
      const gg = ctx.createRadialGradient(gx, gy, 2, gx, gy, 34 * gs);
      gg.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
      gg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(gx, gy, 34 * gs, 0, Math.PI * 2);
      ctx.fill();
      drawSpirit(ctx, gx, gy, gs, 'rgba(224, 242, 254, 0.92)');
    }
  }

  return [
    finish(a1.canvas, a1.ctx),
    finish(a2.canvas, a2.ctx),
    finish(a3.canvas, a3.ctx),
    finish(a4.canvas, a4.ctx),
    finish(a5.canvas, a5.ctx),
  ];
}

/**
 * Discreet brushed dark-steel entrance plaque for the holographic archive hall.
 */
export function createArchivePlaqueTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0c1826';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 248, 88);

  // Subtle recessed hairline emblem
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(34, 32);
  ctx.lineTo(46, 48);
  ctx.lineTo(34, 64);
  ctx.lineTo(22, 48);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('ARCHIVES', 66, 46);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.62)';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText('ACCÈS · 01', 66, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface HoloScrollAct {
  start: number;
  end: number;
  label: string;
  title: string;
  narration: string;
  danger: boolean;
}

interface ScrollLine {
  text: string;
  kind: 'label' | 'title' | 'body' | 'spacer';
  danger: boolean;
}

/**
 * Creates a transparent high-contrast CanvasTexture controller that scrolls
 * the full French history of Cryos vertically right inside the 3D hologram beam.
 */
export function createHoloScrollTextTexture(acts: HoloScrollAct[], totalDuration: number): {
  texture: THREE.CanvasTexture;
  update: (t: number) => void;
} {
  const W = 720;
  const H = 220;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const wrapText = (text: string, maxWidth: number, font: string): string[] => {
    ctx.font = font;
    const words = text.split(/\s+/);
    const out: string[] = [];
    let current = '';
    for (const w of words) {
      const candidate = current ? `${current} ${w}` : w;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) out.push(current);
        current = w;
      }
    }
    if (current) out.push(current);
    return out;
  };

  // Pre-wrap all 5 acts into a continuous vertical archive scroll
  const bodyFont = '600 22px "Space Grotesk", "Inter", sans-serif';
  const lines: ScrollLine[] = [];
  for (const act of acts) {
    lines.push({ text: act.label.toUpperCase(), kind: 'label', danger: act.danger });
    lines.push({ text: act.title, kind: 'title', danger: act.danger });
    const clean = act.narration.replace(/[«»]/g, '').trim();
    for (const wl of wrapText(clean, W - 76, bodyFont)) {
      lines.push({ text: wl, kind: 'body', danger: act.danger });
    }
    lines.push({ text: '', kind: 'spacer', danger: act.danger });
  }

  const lineHeight = (kind: ScrollLine['kind']) =>
    kind === 'label' ? 28 : kind === 'title' ? 36 : kind === 'body' ? 30 : 28;

  const yOffsets: number[] = [];
  let totalHeight = 0;
  for (const l of lines) {
    yOffsets.push(totalHeight);
    totalHeight += lineHeight(l.kind);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  let lastDrawY = -9999;

  const update = (t: number) => {
    const progress = Math.max(0, Math.min(1, t / Math.max(1, totalDuration)));
    // Start slightly below viewport, scroll smoothly all the way past the top
    const scrollY = -H * 0.78 + progress * (totalHeight + H * 0.85);
    if (Math.abs(scrollY - lastDrawY) < 0.75) return;
    lastDrawY = scrollY;

    ctx.clearRect(0, 0, W, H);

    // Very soft dark holographic backing strip for effortless readability in air
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, 'rgba(2, 10, 24, 0)');
    bg.addColorStop(0.18, 'rgba(2, 12, 28, 0.62)');
    bg.addColorStop(0.82, 'rgba(2, 12, 28, 0.62)');
    bg.addColorStop(1, 'rgba(2, 10, 24, 0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle hairline side accents
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 24);
    ctx.lineTo(14, H - 24);
    ctx.moveTo(W - 14, 24);
    ctx.lineTo(W - 14, H - 24);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.kind === 'spacer') continue;
      const ly = yOffsets[i] + lineHeight(line.kind) * 0.5 - scrollY;
      if (ly < -32 || ly > H + 32) continue;

      // Soft top & bottom fade envelope
      const edgeFade = Math.min(1, ly / 46, (H - ly) / 46);
      const alpha = Math.max(0, Math.min(1, edgeFade));

      if (line.kind === 'label') {
        ctx.font = '700 15px "JetBrains Mono", monospace';
        ctx.fillStyle = line.danger
          ? `rgba(251, 113, 133, ${0.95 * alpha})`
          : `rgba(103, 232, 249, ${0.92 * alpha})`;
      } else if (line.kind === 'title') {
        ctx.font = '800 24px "Space Grotesk", "Inter", sans-serif';
        ctx.fillStyle = line.danger
          ? `rgba(255, 228, 230, ${alpha})`
          : `rgba(254, 243, 199, ${alpha})`;
      } else {
        ctx.font = bodyFont;
        ctx.fillStyle = `rgba(224, 242, 254, ${0.96 * alpha})`;
      }
      ctx.fillText(line.text, W * 0.5, ly);
    }

    // Subtle holographic scanlines
    ctx.fillStyle = 'rgba(186, 230, 253, 0.04)';
    for (let y = 0; y < H; y += 4) {
      ctx.fillRect(0, y, W, 1);
    }

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update };
}
