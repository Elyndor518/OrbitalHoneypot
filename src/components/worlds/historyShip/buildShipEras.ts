import * as THREE from 'three';
import {
  createCrtScreenTexture,
  createRivetedSteelTexture,
  createStripedSailTexture,
  createWoodPlankTexture,
} from './shipTextures';
import { animatePersonNaturalLife, buildRealisticPerson } from './realisticAssets';

export interface ShipErasResult {
  eraGroups: THREE.Group[];
  interiorGroups: THREE.Group[];
  bridgeEraGroups: THREE.Group[];
  quartersEraGroups: THREE.Group[];
  portGateGroups: THREE.Object3D[];
  update: (
    elapsed: number,
    dt: number,
    eraIdx: number,
    isMoving: boolean,
    moored: boolean,
    fogAnxiety?: number,
    showBubbles?: boolean
  ) => void;
}

function buildHullMesh(
  length: number,
  width: number,
  depth: number,
  bowSharp: number,
  material: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Mesh {
  const shape = new THREE.Shape();
  const hl = length / 2;
  const hw = width / 2;
  shape.moveTo(-hl, -hw * 0.72);
  shape.bezierCurveTo(-hl * 0.65, -hw * 0.96, hl * bowSharp * 0.55, -hw * 1.04, hl * bowSharp, -hw * 0.96);
  shape.bezierCurveTo(hl * 0.9, -hw * 0.65, hl, -hw * 0.25, hl, 0);
  shape.bezierCurveTo(hl, hw * 0.25, hl * 0.9, hw * 0.65, hl * bowSharp, hw * 0.96);
  shape.bezierCurveTo(hl * bowSharp * 0.55, hw * 1.04, -hl * 0.65, hw * 0.96, -hl, hw * 0.72);
  shape.quadraticCurveTo(-hl - 1.15, 0, -hl, -hw * 0.72);

  const geo = track(
    new THREE.ExtrudeGeometry(shape, {
      depth,
      curveSegments: 22,
      bevelEnabled: true,
      bevelThickness: 0.36,
      bevelSize: 0.32,
      bevelSegments: 5,
    })
  );
  geo.rotateX(Math.PI / 2);
  geo.rotateY(-Math.PI / 2);
  // Keep top bevel cleanly below walkable teak deck y = 0
  geo.translate(0, -0.36, 0);
  return new THREE.Mesh(geo, material);
}

/** Custom backlit nautical chart/compass screen texture for the 1642–1829 wheelhouse console */
function createHistoricChartScreenTexture(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 160, 20, 256, 160, 260);
  grad.addColorStop(0, '#1e4252');
  grad.addColorStop(1, '#091820');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  // Subtle nautical graticule grid
  ctx.strokeStyle = 'rgba(130, 198, 212, 0.22)';
  ctx.lineWidth = 1.5;
  for (let x = 32; x < 512; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 32; y < 320; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  // Compass rose rings & rhumb lines
  ctx.strokeStyle = 'rgba(182, 232, 238, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(256, 160, 88, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 160, 52, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 18, 160 + Math.sin(a) * 18);
    ctx.lineTo(256 + Math.cos(a) * (i % 4 === 0 ? 112 : 84), 160 + Math.sin(a) * (i % 4 === 0 ? 112 : 84));
    ctx.stroke();
  }
  // Sweeping Bay of Biscay coastline silhouette
  ctx.fillStyle = 'rgba(120, 175, 165, 0.28)';
  ctx.strokeStyle = '#9ee2e8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(390, 0);
  ctx.quadraticCurveTo(340, 80, 360, 165);
  ctx.quadraticCurveTo(380, 235, 315, 290);
  ctx.lineTo(512, 320);
  ctx.lineTo(512, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle rhumb bearing label
  ctx.fillStyle = '#c8f1f5';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('BAYONNE · 43°29′N', 24, 38);
  ctx.font = '16px monospace';
  ctx.fillStyle = '#8ad6de';
  ctx.fillText('CAP 284° · 6.5 NDS', 24, 294);
  return c;
}

/** Round brass-bezel analog gauge dial canvas texture */
function createBrassDialTexture(mode: 'compass' | 'pressure'): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const bg = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  bg.addColorStop(0, '#f5ecd7');
  bg.addColorStop(1, '#d8c59e');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2d2116';
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const major = i % 3 === 0;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * (major ? 88 : 98), 128 + Math.sin(a) * (major ? 88 : 98));
    ctx.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110);
    ctx.lineWidth = major ? 3.5 : 1.5;
    ctx.stroke();
  }
  if (mode === 'compass') {
    ctx.fillStyle = '#22170e';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', 128, 66);
    ctx.fillText('S', 128, 190);
    ctx.fillText('E', 190, 128);
    ctx.fillText('O', 66, 128);
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(128, 74);
    ctx.lineTo(118, 128);
    ctx.lineTo(138, 128);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(188, 88);
    ctx.stroke();
  }
  ctx.fillStyle = '#1e160f';
  ctx.beginPath();
  ctx.arc(128, 128, 12, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

/** Authentic woven sail CanvasTexture featuring the Occitan Cross (Croix occitane, 12 pearls) */
function createOccitanCrossSailTexture(
  mode: 'cream' | 'striped'
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  if (mode === 'striped') {
    const stripeCount = 8;
    const sw = 512 / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#a83622' : '#f1e4c8';
      ctx.fillRect(i * sw, 0, sw + 1, 512);
    }
  } else {
    ctx.fillStyle = '#f3ead4';
    ctx.fillRect(0, 0, 512, 512);
  }

  // Subtle vertical canvas seam lines & warm wind-weathered shading
  ctx.strokeStyle = 'rgba(70, 50, 32, 0.16)';
  ctx.lineWidth = 2;
  for (let x = 64; x < 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  const vig = ctx.createRadialGradient(256, 256, 90, 256, 256, 360);
  vig.addColorStop(0, 'rgba(255, 248, 225, 0.08)');
  vig.addColorStop(1, 'rgba(58, 36, 18, 0.24)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle dark rope hem border around sail perimeter
  ctx.strokeStyle = 'rgba(92, 62, 36, 0.45)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 502);

  // Draw authentic heraldic Occitan Cross closely matching the reference photo:
  // Vibrant crimson-red field + pure bright yellow single continuous voided outline
  // (open red '+' cross right through the center, concave flared arms, 3 cusps & 12 round pearls!)
  const cx = 256;
  const cy = 256;
  const scale = mode === 'striped' ? 1.08 : 1.05;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Heraldic crimson field panel matching the vibrant red of the Occitan flag
  const occRed = '#d90c1b';
  const occYellow = '#ffdf00';
  if (mode === 'striped') {
    ctx.beginPath();
    ctx.arc(0, 0, 206, 0, Math.PI * 2);
    ctx.fillStyle = occRed;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 223, 0, 0.55)';
    ctx.lineWidth = 4;
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(-206, -206, 412, 412, 34);
    ctx.fillStyle = occRed;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 223, 0, 0.45)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Exact single continuous outline (croix cléchée & vidée) — open red '+' gap in center!
  const g = 18.5; // Inner corner coordinate around the open central red '+' cross
  const sideTipX = 66;
  const sideTipY = -108;
  const topTipY = -138;

  ctx.beginPath();
  for (let a = 0; a < 4; a++) {
    const rad = (a * Math.PI) / 2;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const rot = (x: number, y: number): [number, number] => [x * cos - y * sin, x * sin + y * cos];

    const p0 = rot(-g, -g);
    const c1 = rot(-g, -54);
    const c2 = rot(-36, -86);
    const p1 = rot(-sideTipX, sideTipY);
    const qc1 = rot(-25, -110);
    const p2 = rot(0, topTipY);
    const qc2 = rot(25, -110);
    const p3 = rot(sideTipX, sideTipY);
    const c3 = rot(36, -86);
    const c4 = rot(g, -54);
    const p4 = rot(g, -g);

    if (a === 0) ctx.moveTo(p0[0], p0[1]);
    else ctx.lineTo(p0[0], p0[1]);
    ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p1[0], p1[1]);
    ctx.quadraticCurveTo(qc1[0], qc1[1], p2[0], p2[1]);
    ctx.quadraticCurveTo(qc2[0], qc2[1], p3[0], p3[1]);
    ctx.bezierCurveTo(c3[0], c3[1], c4[0], c4[1], p4[0], p4[1]);
  }
  ctx.closePath();

  ctx.strokeStyle = occYellow;
  ctx.lineWidth = 15.5;
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 6;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Crisp 12 round yellow pearls (pommetée) spaced cleanly around the perimeter with short connecting necks
  const pearlSpecs: Array<{ vx: number; vy: number; px: number; py: number }> = [
    { vx: 0, vy: topTipY, px: 0, py: -168 },
    { vx: sideTipX, vy: sideTipY, px: 79, py: -134 },
    { vx: -sideTipX, vy: sideTipY, px: -79, py: -134 },
  ];
  ctx.fillStyle = occYellow;
  ctx.strokeStyle = occYellow;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  for (let a = 0; a < 4; a++) {
    ctx.save();
    ctx.rotate((a * Math.PI) / 2);
    for (const ps of pearlSpecs) {
      // Short sturdy yellow neck joining each pointed cusp straight into its pearl
      ctx.beginPath();
      ctx.moveTo(ps.vx, ps.vy);
      ctx.lineTo(ps.px, ps.py);
      ctx.stroke();
      // Pure bold yellow circular pearl
      ctx.beginPath();
      ctx.arc(ps.px, ps.py, 15.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();

  // Subtle translucent canvas thread weave overlaid across painted cross so it integrates naturally with sailcloth
  ctx.fillStyle = 'rgba(40, 20, 12, 0.05)';
  for (let wy = 0; wy < 512; wy += 6) {
    ctx.fillRect(0, wy, 512, 1.5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Smooth plush rounded sofa/banquette with beveled seat cushions, curved backrest & bolster arms */
function buildRoundedSofa(
  length: number,
  side: -1 | 1,
  upholsteryMat: THREE.Material,
  frameMat: THREE.Material,
  accentPillowMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const g = new THREE.Group();
  // Smooth rounded wood/metal base plinth
  const baseShape = new THREE.Shape();
  const hl = length / 2;
  const hw = 0.42;
  const r = 0.12;
  baseShape.moveTo(-hw + r, -hl);
  baseShape.lineTo(hw - r, -hl);
  baseShape.quadraticCurveTo(hw, -hl, hw, -hl + r);
  baseShape.lineTo(hw, hl - r);
  baseShape.quadraticCurveTo(hw, hl, hw - r, hl);
  baseShape.lineTo(-hw + r, hl);
  baseShape.quadraticCurveTo(-hw, hl, -hw, hl - r);
  baseShape.lineTo(-hw, -hl + r);
  baseShape.quadraticCurveTo(-hw, -hl, -hw + r, -hl);
  const frame = new THREE.Mesh(
    track(
      new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelSize: 0.04,
        bevelThickness: 0.04,
        bevelSegments: 3,
      })
    ),
    frameMat
  );
  frame.rotation.x = Math.PI / 2;
  frame.position.set(side * 2.34, 0.2, -1.25);
  g.add(frame);

  // Softly rounded plush segmented seat cushions (Capsule-like beveled pillows)
  const segCount = 3;
  const segLen = (length - 0.16) / segCount;
  for (let i = 0; i < segCount; i++) {
    const cz = -1.25 - hl + 0.08 + segLen * (i + 0.5);
    const seat = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.16, Math.max(0.2, segLen - 0.24), 6, 12)),
      upholsteryMat
    );
    seat.rotation.x = Math.PI / 2;
    seat.scale.set(2.25, 1.0, 0.85);
    seat.position.set(side * 2.32, 0.34, cz);
    const back = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.14, Math.max(0.2, segLen - 0.22), 6, 12)),
      upholsteryMat
    );
    back.rotation.x = Math.PI / 2;
    back.scale.set(0.95, 1.0, 1.85);
    back.position.set(side * 2.66, 0.66, cz);
    back.rotation.z = side * 0.14;
    g.add(seat, back);
  }
  // Curved rolled bolster armrests & soft rounded throw pillows
  for (const az of [-1.25 - hl + 0.1, -1.25 + hl - 0.1]) {
    const roll = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.14, 0.56, 6, 12)), upholsteryMat);
    roll.rotation.z = Math.PI / 2;
    roll.position.set(side * 2.34, 0.54, az);
    const pil = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 12, 10)), accentPillowMat);
    pil.scale.set(0.55, 0.88, 1.08);
    pil.position.set(side * 2.42, 0.59, az < -1.25 ? az + 0.32 : az - 0.32);
    pil.rotation.y = side * (az < -1.25 ? 0.35 : -0.35);
    g.add(roll, pil);
  }
  return g;
}

/** Realistic curved Greek/Roman terracotta amphora via LatheGeometry with twin handles */
function buildAmphoraMesh(
  clayMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.08, 0.04),
    new THREE.Vector2(0.2, 0.28),
    new THREE.Vector2(0.22, 0.44),
    new THREE.Vector2(0.12, 0.58),
    new THREE.Vector2(0.075, 0.68),
    new THREE.Vector2(0.11, 0.74),
    new THREE.Vector2(0.09, 0.75),
  ];
  const body = new THREE.Mesh(track(new THREE.LatheGeometry(pts, 18)), clayMat);
  g.add(body);
  for (const s of [-1, 1] as const) {
    const hc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.085, 0.69, 0),
      new THREE.Vector3(s * 0.22, 0.64, 0),
      new THREE.Vector3(s * 0.24, 0.48, 0),
      new THREE.Vector3(s * 0.19, 0.42, 0),
    ]);
    g.add(new THREE.Mesh(track(new THREE.TubeGeometry(hc, 10, 0.022, 6, false)), clayMat));
  }
  return g;
}

/** Curved stave wooden barrel with iron hoops via LatheGeometry */
function buildCurvedBarrelMesh(
  height: number,
  radius: number,
  woodMat: THREE.Material,
  hoopMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(radius * 0.82, 0),
    new THREE.Vector2(radius * 0.94, height * 0.2),
    new THREE.Vector2(radius * 1.0, height * 0.5),
    new THREE.Vector2(radius * 0.94, height * 0.8),
    new THREE.Vector2(radius * 0.82, height),
    new THREE.Vector2(0.01, height),
  ];
  g.add(new THREE.Mesh(track(new THREE.LatheGeometry(pts, 18)), woodMat));
  for (const f of [0.16, 0.36, 0.64, 0.84]) {
    const r = radius * (f > 0.25 && f < 0.75 ? 0.99 : 0.92);
    const hoop = new THREE.Mesh(track(new THREE.TorusGeometry(r, 0.014, 6, 18)), hoopMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = height * f;
    g.add(hoop);
  }
  return g;
}

function makeGearMesh(
  radius: number,
  thickness: number,
  teeth: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Mesh {
  const shape = new THREE.Shape();
  const innerR = radius * 0.8;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.28) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.55) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.82) / teeth) * Math.PI * 2;
    if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    shape.lineTo(Math.cos(a1) * radius, Math.sin(a1) * radius);
    shape.lineTo(Math.cos(a2) * radius, Math.sin(a2) * radius);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, radius * 0.25, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = track(
    new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 })
  );
  geo.translate(0, 0, -thickness / 2);
  return new THREE.Mesh(geo, mat);
}

/** Authentic rope shroud & ratline ladder rigging */
function buildRatlineShroud(
  sideX: number,
  zBase: number,
  mastTopY: number,
  ropeMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const g = new THREE.Group();
  const topPt = new THREE.Vector3(0, mastTopY, zBase);
  for (const dz of [-1.2, -0.4, 0.4, 1.2]) {
    const botPt = new THREE.Vector3(sideX, 0.2, zBase + dz);
    const curve = new THREE.LineCurve3(botPt, topPt);
    g.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, 1, 0.036, 6, false)), ropeMat));
  }
  const steps = 11;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const y = THREE.MathUtils.lerp(0.5, mastTopY - 1.2, t);
    const x = THREE.MathUtils.lerp(sideX, 0, t);
    const span = THREE.MathUtils.lerp(2.4, 0.22, t);
    const rung = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, span, 6)), ropeMat);
    rung.rotation.x = Math.PI / 2;
    rung.position.set(x, y, zBase);
    g.add(rung);
  }
  return g;
}

/** Smooth turned-pedestal spoked wooden helm wheel + brass hub & domed binnacle */
function buildShipHelm(
  woodMat: THREE.Material,
  brassMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const helm = new THREE.Group();
  const pedPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.28, 0.08),
    new THREE.Vector2(0.16, 0.26),
    new THREE.Vector2(0.14, 0.72),
    new THREE.Vector2(0.22, 0.94),
    new THREE.Vector2(0.26, 1.04),
    new THREE.Vector2(0.01, 1.04),
  ];
  const stand = new THREE.Mesh(track(new THREE.LatheGeometry(pedPts, 18)), woodMat);
  const wheelGrp = new THREE.Group();
  wheelGrp.position.set(0, 1.16, -0.3);
  const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.46, 0.044, 12, 32)), woodMat);
  const innerRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.38, 0.016, 8, 28)), brassMat);
  const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.095, 0.11, 0.14, 16)), brassMat);
  hub.rotation.x = Math.PI / 2;
  wheelGrp.add(rim, innerRim, hub);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.026, 1.18, 8)), woodMat);
    spoke.rotation.z = ang;
    const handle = new THREE.Mesh(track(new THREE.SphereGeometry(0.032, 8, 8)), brassMat);
    handle.position.set(Math.sin(ang) * 0.59, Math.cos(ang) * 0.59, 0);
    wheelGrp.add(spoke, handle);
  }
  // Domed brass compass binnacle on top of helm pedestal
  const binnacleBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.17, 0.18, 16)), brassMat);
  binnacleBase.position.set(0, 1.13, 0.05);
  const binnacleDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.14, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    brassMat
  );
  binnacleDome.position.set(0, 1.22, 0.05);
  const telegraph = new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.15, 0.09, 18)), brassMat);
  telegraph.rotation.z = Math.PI / 2;
  telegraph.position.set(0.56, 1.14, 0.02);
  helm.add(stand, wheelGrp, binnacleBase, binnacleDome, telegraph);
  helm.userData.wheelGrp = wheelGrp;
  return helm;
}

/** Compact twin stacked marine bunk bed with softly rounded mattresses & pillows */
function buildBunkBed(
  frameMat: THREE.Material,
  mattressMat: THREE.Material,
  pillowMat: THREE.Material,
  blanketMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const g = new THREE.Group();
  for (const px of [-0.46, 0.46]) {
    for (const pz of [-1.0, 1.0]) {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 1.98, 10)), frameMat);
      post.position.set(px, 0.99, pz);
      g.add(post);
    }
  }
  for (const by of [0.38, 1.32]) {
    const base = new THREE.Mesh(track(new THREE.BoxGeometry(0.96, 0.07, 2.04)), frameMat);
    base.position.set(0, by, 0);
    const mattress = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.08, 1.72, 6, 10)), mattressMat);
    mattress.rotation.x = Math.PI / 2;
    mattress.scale.set(5.4, 1.0, 0.85);
    mattress.position.set(0, by + 0.1, 0);
    const blanket = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.055, 1.15, 5, 10)), blanketMat);
    blanket.rotation.x = Math.PI / 2;
    blanket.scale.set(7.8, 1.0, 0.72);
    blanket.position.set(0, by + 0.16, -0.32);
    const pillow = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 10, 8)), pillowMat);
    pillow.scale.set(1.85, 0.42, 0.95);
    pillow.position.set(0, by + 0.18, 0.72);
    const rail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 1.35, 8)), frameMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(0.45, by + 0.25, -0.1);
    g.add(base, mattress, blanket, pillow, rail);
  }
  return g;
}

/** Slung canvas sailor hammock for historic sailing eras */
function buildHammock(
  canvasMat: THREE.Material,
  ropeMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.55, -1.25),
    new THREE.Vector3(0, 0.12, -0.6),
    new THREE.Vector3(0, 0.0, 0.0),
    new THREE.Vector3(0, 0.12, 0.6),
    new THREE.Vector3(0, 0.55, 1.25),
  ]);
  const bodyGeo = track(new THREE.TubeGeometry(curve, 18, 0.28, 10, false));
  bodyGeo.scale(1.25, 0.42, 1.0);
  const body = new THREE.Mesh(bodyGeo, canvasMat);
  const slingF = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.55, 6)), ropeMat);
  slingF.rotation.x = 0.9;
  slingF.position.set(0, 0.48, 1.42);
  const slingB = slingF.clone();
  slingB.rotation.x = -0.9;
  slingB.position.z = -1.42;
  g.add(body, slingF, slingB);
  return g;
}

export function buildShipEras(
  shipGroup: THREE.Group,
  salonGroup: THREE.Group,
  bridgeGroup: THREE.Group,
  quartersGroup: THREE.Group,
  track: <T extends { dispose: () => void }>(item: T) => T
): ShipErasResult {
  const eraGroups: THREE.Group[] = [];
  const interiorGroups: THREE.Group[] = [];
  const bridgeEraGroups: THREE.Group[] = [];
  const quartersEraGroups: THREE.Group[] = [];
  const portGateGroups: THREE.Object3D[] = [];

  const animPaddleWheels: THREE.Object3D[] = [];
  const animRadars: THREE.Object3D[] = [];
  const animTapeReels: THREE.Object3D[] = [];
  const animGears: { mesh: THREE.Object3D; speed: number }[] = [];
  const animBlinkingLamps: { mat: THREE.MeshBasicMaterial; phase: number; baseHex: number }[] = [];
  const animRowers: {
    person: THREE.Group;
    side: -1 | 1;
    phase: number;
    effort: number;
    leanBias: number;
    oarPivot: THREE.Group;
  }[] = [];
  const galleyTorches: {
    flame: THREE.Mesh;
    light?: THREE.PointLight;
    phase: number;
  }[] = [];
  let galleyDrum: THREE.Object3D | null = null;
  let galleyDrummer: THREE.Group | null = null;
  const animSmokeStacks: { pos: THREE.Vector3; eraIdx: number }[] = [];
  const animWheels: THREE.Object3D[] = [];
  const animHammocks: THREE.Object3D[] = [];
  let holoCore: THREE.Group | null = null;
  let bridgeHoloMap: THREE.Group | null = null;
  let surfaceDrone: THREE.Group | null = null;
  let lidarSpinner: THREE.Object3D | null = null;
  let antikytheraDial: THREE.Object3D | null = null;

  const oakTex = track(createWoodPlankTexture('#6b4423', '#2d1a0b', 5, 5));
  const cedarTex = track(createWoodPlankTexture('#7b4827', '#2f190b', 5, 5));
  const darkRivetedTex = track(createRivetedSteelTexture('#232c37'));
  const ironRivetedTex = track(createRivetedSteelTexture('#18191c'));

  const yachtWhiteMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfbfdff, roughness: 0.16, metalness: 0.12 })
  );
  const darkTintGlassMat = track(
    new THREE.MeshStandardMaterial({ color: 0x050b14, roughness: 0.05, metalness: 0.94 })
  );
  const compositeDarkMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0e1522, roughness: 0.3, metalness: 0.52 })
  );
  const navyHullMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0d1b2d, roughness: 0.42, metalness: 0.25 })
  );
  const navyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x102a4e, roughness: 0.42, metalness: 0.28 })
  );
  const crimsonWaterlineMat = track(
    new THREE.MeshStandardMaterial({ color: 0xa62626, roughness: 0.58, metalness: 0.12 })
  );
  const hullOrangeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd9480f, roughness: 0.48, metalness: 0.22 })
  );
  const steelDarkMat = track(
    new THREE.MeshStandardMaterial({ map: darkRivetedTex, roughness: 0.58, metalness: 0.55 })
  );
  const ironBlackMat = track(
    new THREE.MeshStandardMaterial({ map: ironRivetedTex, roughness: 0.72, metalness: 0.52 })
  );
  const oakMat = track(new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.85 }));
  const cedarMat = track(new THREE.MeshStandardMaterial({ map: cedarTex, roughness: 0.86 }));
  const goldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4a437, metalness: 0.86, roughness: 0.24 })
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc59b38, metalness: 0.86, roughness: 0.26 })
  );
  const copperMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.78, roughness: 0.36 })
  );
  const canvasCreamMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf4ebd6, roughness: 0.88, side: THREE.DoubleSide })
  );
  const stripedSailMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createStripedSailTexture('#b8452a', '#efe2c6')),
      roughness: 0.9,
      side: THREE.DoubleSide,
    })
  );
  const frigateOccitanSailMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createOccitanCrossSailTexture('cream')),
      roughness: 0.88,
      side: THREE.DoubleSide,
    })
  );
  const galleyOccitanSailMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createOccitanCrossSailTexture('striped')),
      roughness: 0.88,
      side: THREE.DoubleSide,
    })
  );
  const chromeRailMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe6edf5, metalness: 0.92, roughness: 0.14 })
  );
  const ropeMat = track(new THREE.MeshStandardMaterial({ color: 0x3f3327, roughness: 0.95 }));
  const redPaintMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.35, roughness: 0.45 })
  );
  const orangeMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }));
  const cyanLedMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const amberGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xffc864 }));

  const makeEraGroup = () => {
    const g = new THREE.Group();
    g.visible = false;
    shipGroup.add(g);
    eraGroups.push(g);
    return g;
  };
  const makeInteriorGroup = () => {
    const g = new THREE.Group();
    g.visible = false;
    salonGroup.add(g);
    interiorGroups.push(g);
    return g;
  };
  const makeBridgeEraGroup = () => {
    const g = new THREE.Group();
    g.visible = false;
    bridgeGroup.add(g);
    bridgeEraGroups.push(g);
    return g;
  };
  const makeQuartersEraGroup = () => {
    const g = new THREE.Group();
    g.visible = false;
    quartersGroup.add(g);
    quartersEraGroups.push(g);
    return g;
  };

  // Extra shared cabin fabric materials
  const duvetBlueMat = track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.9 }));
  const duvetCyanMat = track(new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.88 }));
  const duvetOliveMat = track(new THREE.MeshStandardMaterial({ color: 0x4b5835, roughness: 0.92 }));
  const duvetOrangeMat = track(new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.9 }));
  const duvetBurgundyMat = track(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.92 }));
  const pillowMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.94 }));
  const mattressMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.95 }));
  const steelBedMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.55, roughness: 0.45 }));

  /** Railings with open aft-port gangway gate (z in [-10.8, -8.0]) when moored */
  const addDeckRailingsWithPortGate = (parent: THREE.Group, mat: THREE.Material, yH = 1.04) => {
    const stRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.08, 25.8)), mat);
    stRail.position.set(4.22, yH, 0);
    parent.add(stRail);
    for (let rz = -12.6; rz <= 12.6; rz += 3.15) {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, yH, 6)), mat);
      post.position.set(4.22, yH / 2, rz);
      parent.add(post);
    }

    const portBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.08, 2.2)), mat);
    portBack.position.set(-4.22, yH, -11.9);
    const portFront = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.08, 20.8)), mat);
    portFront.position.set(-4.22, yH, 2.4);
    parent.add(portBack, portFront);
    for (const rz of [-12.6, -10.9, -7.9, -4.6, -1.4, 2.0, 5.4, 8.8, 12.4]) {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, yH, 6)), mat);
      post.position.set(-4.22, yH / 2, rz);
      parent.add(post);
    }

    const gateBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.1, 2.95)), mat);
    gateBar.position.set(-4.22, yH, -9.4);
    parent.add(gateBar);
    portGateGroups.push(gateBar);

    const sternRail = new THREE.Mesh(track(new THREE.BoxGeometry(8.5, 0.08, 0.1)), mat);
    sternRail.position.set(0, yH, -12.95);
    parent.add(sternRail);
  };

  // =========================================================================
  // ERA 0: 2020–2026+ SLEEK WHITE LUXURY MOTOR YACHT
  // (Closely inspired by boat-luxury-river-163236_e1f5bc68.jpg!)
  // =========================================================================
  {
    const g = makeEraGroup();
    const hull = buildHullMesh(32.5, 9.5, 3.6, 0.44, yachtWhiteMat, track);
    hull.position.y = -0.1;
    g.add(hull);

    // Crisp black waterline boot-stripe + twin white pinstripe accents
    const bootStripe = new THREE.Mesh(track(new THREE.BoxGeometry(9.65, 0.65, 25.5)), compositeDarkMat);
    bootStripe.position.set(0, -1.65, 0.3);
    const pinStripe = new THREE.Mesh(track(new THREE.BoxGeometry(9.72, 0.1, 24.8)), yachtWhiteMat);
    pinStripe.position.set(0, -1.42, 0.3);
    g.add(bootStripe, pinStripe);

    // Sweeping dark-tinted teardrop side hull windows & oval lower portholes!
    for (const sx of [-4.72, 4.72]) {
      for (const pz of [2.5, 5.2]) {
        const ovalPort = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 14)),
          darkTintGlassMat
        );
        ovalPort.rotation.z = Math.PI / 2;
        ovalPort.scale.set(1, 1, 1.35);
        ovalPort.position.set(sx, -0.78, pz);
        g.add(ovalPort);
      }
      const sideTear = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.25, 8.6)), darkTintGlassMat);
      sideTear.position.set(sx * 0.96, 1.75, 0.0);
      g.add(sideTear);
      // Curved sculpted white buttress pillars framing aft salon
      const arch = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 2.5, 1.1)), yachtWhiteMat);
      arch.rotation.x = -0.35;
      arch.position.set(sx * 0.72, 4.6, -3.2);
      g.add(arch);
    }

    // Sculpted side wing buttresses & open radar arch cleanly ABOVE walkable panoramic bridge!
    const flyDeck = new THREE.Mesh(track(new THREE.BoxGeometry(6.9, 0.24, 13.0)), yachtWhiteMat);
    flyDeck.position.set(0, 3.44, -0.9);
    const radarWing = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.32, 1.85)), yachtWhiteMat);
    radarWing.position.set(0, 6.55, -0.6);
    const bowVisor = new THREE.Mesh(track(new THREE.BoxGeometry(6.6, 0.25, 1.6)), yachtWhiteMat);
    bowVisor.position.set(0, 6.45, 5.2);
    g.add(flyDeck, radarWing, bowVisor);

    // Open-array horizontal radar scanner, twin white satcom domes & 4 tall VHF whip antennas!
    const openRadar = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.24, 0.36)), yachtWhiteMat);
    openRadar.position.set(0, 6.65, -0.6);
    animRadars.push(openRadar);
    g.add(openRadar);
    for (const dx of [-1.75, 1.75]) {
      const dome = new THREE.Mesh(track(new THREE.SphereGeometry(0.68, 16, 12)), yachtWhiteMat);
      dome.position.set(dx, 6.55, -0.85);
      g.add(dome);
    }
    // 4 slender tall VHF whip antennas sweeping upward
    for (const [ax, az, ah] of [
      [-2.1, -1.2, 6.2],
      [-0.9, -1.4, 4.8],
      [0.9, -1.4, 4.8],
      [2.1, -1.2, 6.2],
    ]) {
      const ant = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.025, 0.04, ah, 6)),
        yachtWhiteMat
      );
      ant.position.set(ax, 6.2 + ah / 2, az);
      g.add(ant);
    }

    // Stainless steel curved bow pulpit railing sweeping along sheerline
    addDeckRailingsWithPortGate(g, chromeRailMat, 1.05);
    const pulpitCurveL = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-4.2, 1.05, 12.6),
      new THREE.Vector3(-2.6, 1.32, 16.5),
      new THREE.Vector3(0, 1.48, 19.2)
    );
    const pulpitCurveR = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(4.2, 1.05, 12.6),
      new THREE.Vector3(2.6, 1.32, 16.5),
      new THREE.Vector3(0, 1.48, 19.2)
    );
    g.add(
      new THREE.Mesh(track(new THREE.TubeGeometry(pulpitCurveL, 14, 0.045, 6, false)), chromeRailMat),
      new THREE.Mesh(track(new THREE.TubeGeometry(pulpitCurveR, 14, 0.045, 6, false)), chromeRailMat)
    );

    // Subtle LiDAR scanner turret on forward roof
    const lidar = new THREE.Group();
    lidar.position.set(0, 6.45, 1.4);
    const lBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.4, 0.4, 0.36, 14)), compositeDarkMat);
    const lEye = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.14, 0.2)), cyanLedMat);
    lidar.add(lBody, lEye);
    g.add(lidar);
    lidarSpinner = lidar;

    // Autonomous surface drone cruising beside yacht
    const drone = new THREE.Group();
    const dHull = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.36, 2.8)), yachtWhiteMat);
    const dCap = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.24, 1.1)), compositeDarkMat);
    dCap.position.y = 0.28;
    const dBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 10, 10)), cyanLedMat);
    dBeacon.position.y = 0.55;
    drone.add(dHull, dCap, dBeacon);
    g.add(drone);
    surfaceDrone = drone;

    for (const lx of [-4.32, 4.32]) {
      const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.42, 0.11, 8, 16)), orangeMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(lx, 0.72, -11.6);
      g.add(ring);
    }

    // Interior Era 0: Futuristic Luxury Curved Superyacht Salon
    // (Closely inspired by salon-bateau-croisiere-grande-fenetre-canape-table-basse-cote_818261-3364)
    const ig = makeInteriorGroup();

    const pearlGlossMat = track(
      new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.16, metalness: 0.14 })
    );
    const whiteLeatherMat = track(
      new THREE.MeshStandardMaterial({ color: 0xf8f9fc, roughness: 0.42, metalness: 0.04 })
    );
    const pillowBlueMat = track(
      new THREE.MeshStandardMaterial({ color: 0xbfddf0, roughness: 0.72, metalness: 0.02 })
    );
    const pillowCreamMat = track(
      new THREE.MeshStandardMaterial({ color: 0xf0ebe1, roughness: 0.78, metalness: 0.02 })
    );
    const throwSlateMat = track(
      new THREE.MeshStandardMaterial({ color: 0x7b9bb0, roughness: 0.88 })
    );
    const throwSandMat = track(
      new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.88 })
    );
    const slateFloorMat = track(
      new THREE.MeshStandardMaterial({ color: 0x20354a, roughness: 0.22, metalness: 0.56 })
    );
    const chromeMirrorMat = track(
      new THREE.MeshStandardMaterial({ color: 0xeef3f8, roughness: 0.08, metalness: 0.96 })
    );
    const cyanCoveMat = track(
      new THREE.MeshBasicMaterial({ color: 0x52e0ff })
    );
    const softBlueCoveMat = track(
      new THREE.MeshBasicMaterial({ color: 0x8be9ff })
    );
    const darkAlcoveMat = track(
      new THREE.MeshStandardMaterial({ color: 0x0b1017, roughness: 0.12, metalness: 0.78 })
    );
    const bottleGlassMat = track(
      new THREE.MeshStandardMaterial({ color: 0x162620, roughness: 0.1, metalness: 0.35 })
    );
    const crystalGlassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd8f3ff,
        transparent: true,
        opacity: 0.52,
        roughness: 0.06,
        metalness: 0.3,
      })
    );
    const plantGreenMat = track(
      new THREE.MeshStandardMaterial({ color: 0x2e7d52, roughness: 0.65, side: THREE.DoubleSide })
    );
    const rugMat = track(
      new THREE.MeshStandardMaterial({ color: 0x294158, roughness: 0.94, metalness: 0.02 })
    );
    const rugTrimMat = track(
      new THREE.MeshStandardMaterial({ color: 0x8db2cc, roughness: 0.85 })
    );

    // Magazine cover texture for coffee table realism
    const magCanvas = document.createElement('canvas');
    magCanvas.width = 256;
    magCanvas.height = 192;
    const mctx = magCanvas.getContext('2d')!;
    mctx.fillStyle = '#f8fafc';
    mctx.fillRect(0, 0, 256, 192);
    const mGrad = mctx.createLinearGradient(0, 0, 128, 192);
    mGrad.addColorStop(0, '#0284c7');
    mGrad.addColorStop(1, '#38bdf8');
    mctx.fillStyle = mGrad;
    mctx.fillRect(8, 8, 114, 176);
    mctx.fillStyle = '#e0f2fe';
    mctx.font = 'bold 20px sans-serif';
    mctx.fillText('OCEAN', 22, 46);
    mctx.fillText('YACHT', 22, 70);
    mctx.fillStyle = '#fde68a';
    mctx.beginPath();
    mctx.arc(65, 130, 26, 0, Math.PI * 2);
    mctx.fill();
    mctx.fillStyle = '#334155';
    mctx.fillRect(138, 22, 98, 10);
    mctx.fillStyle = '#94a3b8';
    for (let li = 0; li < 7; li++) {
      mctx.fillRect(138, 44 + li * 16, li % 2 === 0 ? 96 : 74, 6);
    }
    const magTex = track(new THREE.CanvasTexture(magCanvas));
    magTex.colorSpace = THREE.SRGBColorSpace;
    const magMat = track(new THREE.MeshStandardMaterial({ map: magTex, roughness: 0.35 }));

    // 1. Sleek reflective midnight slate-blue lounge floor + subtle walkway edge LEDs
    const sFloor = new THREE.Mesh(track(new THREE.BoxGeometry(5.68, 0.025, 10.65)), slateFloorMat);
    sFloor.position.set(0, 0.012, -0.1);
    sFloor.receiveShadow = true;
    ig.add(sFloor);
    for (const lx of [-0.9, 0.9]) {
      const floorLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.025, 0.012, 8.2)), softBlueCoveMat);
      floorLed.position.set(lx, 0.028, -0.8);
      ig.add(floorLed);
    }

    // 2. Sculpted pearl-white ceiling cove with cyan LED rim & circular chrome bubble-ring mirror feature!
    for (const side of [-1, 1]) {
      const cSide = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.14, 10.6)), pearlGlossMat);
      cSide.position.set(side * 2.48, 3.16, -0.1);
      const cLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 0.035, 9.8)), cyanCoveMat);
      cLed.position.set(side * 2.1, 3.11, -0.1);
      ig.add(cSide, cLed);
    }
    for (const cz of [-5.25, 4.95]) {
      const cEnd = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.14, 0.65)), pearlGlossMat);
      cEnd.position.set(0, 3.16, cz);
      const cEndLed = new THREE.Mesh(track(new THREE.BoxGeometry(4.1, 0.035, 0.035)), cyanCoveMat);
      cEndLed.position.set(0, 3.11, cz < 0 ? cz + 0.34 : cz - 0.34);
      ig.add(cEnd, cEndLed);
    }
    // Recessed glossy ocean-sky oval ceiling coffer with overlapping chrome bubble rings
    const ceilMirror = new THREE.Mesh(
      track(new THREE.CircleGeometry(1.42, 32)),
      track(new THREE.MeshStandardMaterial({ color: 0x67b4d8, roughness: 0.12, metalness: 0.72 }))
    );
    ceilMirror.rotation.x = Math.PI / 2;
    ceilMirror.scale.set(1.0, 1.55, 1.0);
    ceilMirror.position.set(0, 3.19, -1.2);
    const ceilHalo = new THREE.Mesh(track(new THREE.TorusGeometry(1.44, 0.03, 10, 40)), softBlueCoveMat);
    ceilHalo.rotation.x = Math.PI / 2;
    ceilHalo.scale.set(1.0, 1.55, 1.0);
    ceilHalo.position.set(0, 3.16, -1.2);
    ig.add(ceilMirror, ceilHalo);
    const bubbleSpecs: [number, number, number][] = [
      [-0.45, -2.05, 0.36],
      [0.32, -1.85, 0.28],
      [-0.1, -1.35, 0.44],
      [0.52, -1.0, 0.3],
      [-0.56, -0.78, 0.26],
      [0.08, -0.45, 0.38],
      [-0.3, -0.1, 0.22],
    ];
    bubbleSpecs.forEach(([bx, bz, br]) => {
      const ring = new THREE.Mesh(track(new THREE.TorusGeometry(br, 0.028, 8, 22)), chromeMirrorMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(bx, 3.15, bz);
      ig.add(ring);
    });

    // 3. Sweeping curved white organic window arch frames + cyan LED knee-wall strips + bubble-ring corner medallions!
    const archWallShape = new THREE.Shape();
    archWallShape.moveTo(-5.3, 0.85);
    archWallShape.lineTo(5.3, 0.85);
    archWallShape.lineTo(5.3, 3.18);
    archWallShape.lineTo(-5.3, 3.18);
    archWallShape.closePath();
    const archCut = new THREE.Path();
    archCut.moveTo(-3.95, 0.94);
    archCut.lineTo(3.95, 0.94);
    archCut.quadraticCurveTo(4.45, 0.94, 4.45, 1.48);
    archCut.lineTo(4.15, 2.35);
    archCut.quadraticCurveTo(3.85, 2.98, 2.65, 2.98);
    archCut.lineTo(-2.65, 2.98);
    archCut.quadraticCurveTo(-3.85, 2.98, -4.15, 2.35);
    archCut.lineTo(-4.45, 1.48);
    archCut.quadraticCurveTo(-4.45, 0.94, -3.95, 0.94);
    archWallShape.holes.push(archCut);
    const archGeo = track(
      new THREE.ExtrudeGeometry(archWallShape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 })
    );

    for (const side of [-1, 1]) {
      const liner = new THREE.Mesh(archGeo, pearlGlossMat);
      liner.rotation.y = Math.PI / 2;
      liner.position.set(side * 2.81 - 0.07, 0, -0.1);
      ig.add(liner);

      // Glossy low white knee wall + glowing recessed cyan LED light strip right beneath window sill!
      const kneeLiner = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.88, 10.6)), pearlGlossMat);
      kneeLiner.position.set(side * 2.78, 0.44, -0.1);
      const sillLip = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.07, 10.6)), pearlGlossMat);
      sillLip.position.set(side * 2.74, 0.9, -0.1);
      const sillGlow = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.075, 10.1)), cyanCoveMat);
      sillGlow.position.set(side * 2.68, 0.62, -0.1);
      const floorGlow = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.045, 10.1)), cyanCoveMat);
      floorGlow.position.set(side * 2.68, 0.14, -0.1);
      ig.add(kneeLiner, sillLip, sillGlow, floorGlow);

      // Iconic circular bubble-ring sculptural window medallion at the forward curve corner
      const medGrp = new THREE.Group();
      medGrp.position.set(side * 2.72, 1.92, 4.28);
      medGrp.rotation.y = Math.PI / 2;
      const outerRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.68, 0.065, 10, 28)), pearlGlossMat);
      medGrp.add(outerRing);
      const subRings: [number, number, number][] = [
        [-0.24, 0.22, 0.18],
        [0.24, 0.14, 0.22],
        [-0.16, -0.22, 0.2],
        [0.18, -0.26, 0.14],
        [0.02, 0.02, 0.15],
        [-0.36, -0.02, 0.11],
        [0.34, 0.34, 0.09],
      ];
      subRings.forEach(([rx, ry, rr]) => {
        const tr = new THREE.Mesh(track(new THREE.TorusGeometry(rr, 0.022, 8, 18)), chromeMirrorMat);
        tr.position.set(rx, ry, 0);
        medGrp.add(tr);
      });
      ig.add(medGrp);
    }

    // Flaring mirror-chrome conical pedestal geometry matching the reference coffee tables
    const pedPts = [
      new THREE.Vector2(0.02, 0.0),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.19, 0.06),
      new THREE.Vector2(0.11, 0.18),
      new THREE.Vector2(0.068, 0.32),
      new THREE.Vector2(0.085, 0.39),
      new THREE.Vector2(0.02, 0.39),
    ];
    const tablePedGeo = track(new THREE.LatheGeometry(pedPts, 24));
    const ovalTopGeo = track(new THREE.CylinderGeometry(0.32, 0.30, 0.042, 32));
    ovalTopGeo.scale(1.0, 1.0, 2.08);
    const ovalLipGeo = track(new THREE.TorusGeometry(0.31, 0.016, 8, 36));
    ovalLipGeo.rotateX(Math.PI / 2);
    ovalLipGeo.scale(1.0, 1.0, 2.08);

    // Helper: build a sweeping curved white leather banquette along port (-1) or starboard (+1)
    const buildCurvedBanquette = (side: -1 | 1) => {
      const grp = new THREE.Group();
      const segs = 10;
      const zStart = -3.92;
      const zEnd = 1.22;
      // Curve bows gracefully against window in the middle, sweeping inward at both rounded ends
      for (let i = 0; i < segs; i++) {
        const t = i / (segs - 1);
        const u = t * 2 - 1; // -1..+1
        const cz = THREE.MathUtils.lerp(zStart, zEnd, t);
        const bow = 1 - u * u; // 1 in center, 0 at ends
        const cx = side * (2.28 + bow * 0.16);
        const yaw = -side * u * 0.24;

        const seg = new THREE.Group();
        seg.position.set(cx, 0, cz);
        seg.rotation.y = yaw;

        // Sculpted white plinth base tapering slightly inward at floor
        const base = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.34, 0.62)), pearlGlossMat);
        base.position.set(0, 0.17, 0);
        // Plush segmented white leather seat cushion
        const seat = new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.14, 0.54)), whiteLeatherMat);
        seat.position.set(-side * 0.04, 0.4, 0);
        const seatRoll = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.072, 0.52, 10)), whiteLeatherMat);
        seatRoll.rotation.x = Math.PI / 2;
        seatRoll.position.set(-side * 0.37, 0.4, 0);
        // Contoured reclined backrest cushion hugging outer shell
        const back = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.52, 0.56)), whiteLeatherMat);
        back.position.set(side * 0.26, 0.66, 0);
        back.rotation.z = -side * 0.18;
        const headRoll = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 0.56, 12)), whiteLeatherMat);
        headRoll.rotation.x = Math.PI / 2;
        headRoll.position.set(side * 0.31, 0.9, 0);
        seg.add(base, seat, seatRoll, back, headRoll);
        grp.add(seg);
      }

      // Bulbous rounded enveloping armrests at BOTH ends with signature dark glossy oval speaker alcove!
      for (const endDir of [-1, 1]) {
        const ez = endDir < 0 ? zStart - 0.16 : zEnd + 0.16;
        const arm = new THREE.Mesh(track(new THREE.SphereGeometry(0.42, 18, 14)), pearlGlossMat);
        arm.scale.set(1.06, 0.92, 0.85);
        arm.position.set(side * 2.26, 0.46, ez);
        const armTop = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 14, 12)), whiteLeatherMat);
        armTop.scale.set(1.15, 0.72, 0.9);
        armTop.position.set(side * 2.34, 0.7, ez + endDir * 0.02);
        // Signature dark glossy oval recessed alcove facing outward down the lounge
        const alcove = new THREE.Mesh(track(new THREE.CylinderGeometry(0.125, 0.125, 0.06, 18)), darkAlcoveMat);
        alcove.rotation.x = Math.PI / 2;
        alcove.scale.set(1.22, 1, 0.82);
        alcove.position.set(side * 2.2, 0.52, ez + endDir * 0.34);
        const alcoveRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.12, 0.015, 8, 22)), chromeMirrorMat);
        alcoveRing.scale.set(1.22, 0.82, 1);
        alcoveRing.position.set(side * 2.2, 0.52, ez + endDir * 0.37);
        grp.add(arm, armTop, alcove, alcoveRing);
      }

      // 6 plump casually angled throw pillows nestled along the crescent
      const pConfigs: [number, number, THREE.Material, number][] = [
        [-3.45, 0.25, whiteLeatherMat, 0.28],
        [-3.05, 0.12, pillowBlueMat, 0.18],
        [-1.95, 0.05, pillowCreamMat, -0.15],
        [-0.75, -0.05, whiteLeatherMat, 0.2],
        [0.35, -0.12, pillowBlueMat, -0.22],
        [0.78, -0.22, whiteLeatherMat, -0.3],
      ];
      pConfigs.forEach(([pz, rotZ, mat, tilt], pi) => {
        const u = (pz - (zStart + zEnd) * 0.5) / ((zEnd - zStart) * 0.5);
        const bow = 1 - u * u;
        const p = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 12, 10)), mat);
        p.scale.set(0.46, 0.92, 1.05);
        p.position.set(side * (2.32 + bow * 0.14) - side * 0.06, 0.62 + (pi % 2) * 0.02, pz);
        p.rotation.set(tilt, -side * u * 0.25, -side * (0.28 + rotZ * 0.35));
        grp.add(p);
      });

      // Soft folded cashmere throw blanket draped organically over the aft curved cushion
      const throwBlanket = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.56, 0.08, 0.44)),
        side < 0 ? throwSlateMat : throwSandMat
      );
      throwBlanket.position.set(side * 2.12, 0.49, -2.65);
      throwBlanket.rotation.set(0.06, side * 0.14, side * 0.18);
      const throwFold = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.09, 0.32, 0.42)),
        side < 0 ? throwSlateMat : throwSandMat
      );
      throwFold.position.set(side * 1.88, 0.33, -2.65);
      throwFold.rotation.z = -side * 0.15;
      grp.add(throwBlanket, throwFold);

      return grp;
    };

    // Build BOTH sweeping curved white leather banquettes + plush rugs!
    for (const side of [-1, 1] as const) {
      ig.add(buildCurvedBanquette(side));

      // Plush woven coastal area rug tucked beneath each banquette & coffee table
      const rug = new THREE.Mesh(track(new THREE.BoxGeometry(1.72, 0.018, 4.9)), rugMat);
      rug.position.set(side * 1.82, 0.026, -1.35);
      const rugBorder = new THREE.Mesh(track(new THREE.BoxGeometry(1.76, 0.012, 4.94)), rugTrimMat);
      rugBorder.position.set(side * 1.82, 0.022, -1.35);
      ig.add(rugBorder, rug);

      // Twin-pedestal glossy pearl-white oval coffee table!
      const tbl = new THREE.Group();
      tbl.position.set(side * 1.38, 0, -1.35);
      const top = new THREE.Mesh(ovalTopGeo, pearlGlossMat);
      top.position.y = 0.41;
      const lip = new THREE.Mesh(ovalLipGeo, chromeMirrorMat);
      lip.position.y = 0.41;
      const pedA = new THREE.Mesh(tablePedGeo, chromeMirrorMat);
      pedA.position.set(0, 0.02, -0.34);
      const pedB = new THREE.Mesh(tablePedGeo, chromeMirrorMat);
      pedB.position.set(0, 0.02, 0.34);
      tbl.add(top, lip, pedA, pedB);

      if (side < 0) {
        // Port table props: dark glass bottle, 2 crystal tumblers, open nautical magazine, candle jar
        const bottle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.044, 0.24, 14)), bottleGlassMat);
        bottle.position.set(-0.04, 0.55, 0.16);
        const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.026, 0.1, 10)), bottleGlassMat);
        neck.position.set(-0.04, 0.71, 0.16);
        const foil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.035, 10)), chromeMirrorMat);
        foil.position.set(-0.04, 0.75, 0.16);
        tbl.add(bottle, neck, foil);
        for (const [gx, gz] of [[0.11, 0.22], [0.06, 0.38]]) {
          const gl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.026, 0.09, 12)), crystalGlassMat);
          gl.position.set(gx, 0.475, gz);
          tbl.add(gl);
        }
        const magazine = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.016, 0.24)), magMat);
        magazine.position.set(0.02, 0.44, -0.22);
        magazine.rotation.y = 0.24;
        const candle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.042, 0.07, 12)), amberGlowMat);
        candle.position.set(-0.14, 0.465, -0.05);
        tbl.add(magazine, candle);
      } else {
        // Starboard table props: silver serving tray, 2 espresso cups, water carafe, books, ceramic vase
        const tray = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.17, 0.018, 22)), chromeMirrorMat);
        tray.position.set(0.0, 0.44, 0.18);
        tbl.add(tray);
        for (const [cx, cz] of [[-0.06, 0.14], [0.07, 0.22]]) {
          const saucer = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.038, 0.012, 12)), pearlGlossMat);
          saucer.position.set(cx, 0.455, cz);
          const cup = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.024, 0.05, 12)), whiteLeatherMat);
          cup.position.set(cx, 0.482, cz);
          tbl.add(saucer, cup);
        }
        const carafe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.05, 0.2, 14)), crystalGlassMat);
        carafe.position.set(0.02, 0.53, -0.08);
        const book1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.028, 0.2)), pillowBlueMat);
        book1.position.set(-0.02, 0.445, -0.34);
        book1.rotation.y = -0.18;
        const book2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.024, 0.16)), magMat);
        book2.position.set(-0.01, 0.472, -0.34);
        book2.rotation.y = -0.06;
        const vase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.052, 0.14, 12)), pearlGlossMat);
        vase.position.set(0.14, 0.5, -0.2);
        const sprig = new THREE.Mesh(track(new THREE.ConeGeometry(0.045, 0.22, 6)), plantGreenMat);
        sprig.position.set(0.14, 0.64, -0.2);
        tbl.add(carafe, book1, book2, vase, sprig);
      }
      ig.add(tbl);

      // Sleek sculpted pearl-white club pouf / ottoman near forward lounge curve (clear of crew doorways!)
      const pouf = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.25, 0.36, 18)), whiteLeatherMat);
      pouf.position.set(side * 2.24, 0.18, 2.55);
      const poufCap = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 16, 10)), side < 0 ? pillowBlueMat : pillowCreamMat);
      poufCap.scale.set(1, 0.28, 1);
      poufCap.position.set(side * 2.24, 0.35, 2.55);
      ig.add(pouf, poufCap);

      // Built-in modern aft refreshment credenza / mini-bar + recessed blue-lit glassware niche
      const barBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.84, 0.46)), pearlGlossMat);
      barBase.position.set(side * 2.26, 0.42, -5.2);
      const barTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.98, 0.045, 0.5)), chromeMirrorMat);
      barTop.position.set(side * 2.26, 0.86, -5.2);
      const barGlow = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.03, 0.04)), cyanCoveMat);
      barGlow.position.set(side * 2.26, 0.82, -4.96);
      const bGlass1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.03, 0.14, 10)), crystalGlassMat);
      bGlass1.position.set(side * 2.08, 0.95, -5.18);
      const bGlass2 = bGlass1.clone();
      bGlass2.position.x = side * 2.22;
      const bBottle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.045, 0.25, 12)), bottleGlassMat);
      bBottle.position.set(side * 2.42, 1.0, -5.2);
      ig.add(barBase, barTop, barGlow, bGlass1, bGlass2, bBottle);

      // Organic sculpted white indoor coastal planter framing the aft doorway
      const pot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.12, 0.42, 16)), pearlGlossMat);
      pot.position.set(side * 1.38, 0.21, -5.18);
      ig.add(pot);
      for (let fi = 0; fi < 7; fi++) {
        const fa = (fi / 7) * Math.PI * 2;
        const frond = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.46, 0.014)), plantGreenMat);
        frond.position.set(
          side * 1.38 + Math.cos(fa) * 0.1,
          0.56 + (fi % 2) * 0.08,
          -5.18 + Math.sin(fa) * 0.1
        );
        frond.rotation.set(Math.sin(fa) * 0.45, fa, Math.cos(fa) * 0.45);
        ig.add(frond);
      }
    }

    // Warm subtle lounge fill lighting complementing the cool cyan cove lights
    const loungeFillL = new THREE.PointLight(0xd9f4ff, 1.55, 8.5, 1.6);
    loungeFillL.position.set(-1.35, 1.65, -1.35);
    const loungeFillR = new THREE.PointLight(0xfff0dc, 1.45, 8.5, 1.6);
    loungeFillR.position.set(1.35, 1.65, -1.35);
    ig.add(loungeFillL, loungeFillR);

    // Sleek relocated Quantum Holographic Core near forward port corner (screen view stays wide open!)
    const corePed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.44, 0.82, 20)), pearlGlossMat);
    corePed.position.set(-2.22, 0.41, 3.68);
    const coreCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.38, 0.36, 0.05, 20)), chromeMirrorMat);
    coreCap.position.set(-2.22, 0.84, 3.68);
    const holo = new THREE.Group();
    holo.position.set(-2.22, 1.46, 3.68);
    const hInner = new THREE.Mesh(
      track(new THREE.OctahedronGeometry(0.28, 0)),
      track(new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true }))
    );
    const hRing1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.42, 0.018, 8, 28)), cyanLedMat);
    const hRing2 = new THREE.Mesh(track(new THREE.TorusGeometry(0.52, 0.015, 8, 28)), cyanLedMat);
    hRing2.rotation.x = Math.PI / 2.6;
    holo.add(hInner, hRing1, hRing2);
    ig.add(corePed, coreCap, holo);
    holoCore = holo;

    // Sleek floating wall-mounted OLED telemetry screens above the aft refreshment credenzas
    const oledTex = track(
      createCrtScreenTexture('#041526', '#38bdf8', ['QUANTUM CORE v4', 'QUBITS: 1024 OK', 'IA MULTIMODALE', 'CLOUD: 99.99%'])
    );
    for (const side of [-1, 1]) {
      const frame = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.56, 0.04)), compositeDarkMat);
      frame.position.set(side * 2.26, 1.62, -5.36);
      const panel = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.84, 0.48)),
        track(new THREE.MeshBasicMaterial({ map: oledTex, side: THREE.DoubleSide }))
      );
      panel.position.set(side * 2.26, 1.62, -5.33);
      ig.add(frame, panel);
    }

    // Bridge (Passerelle) Era 0: ULTRA-REALISTIC INTEGRATED GLASS BRIDGE (Superyacht / Commercial IBS 2020–2026+)
    const bg = makeBridgeEraGroup();
    const anthMat0 = track(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72, metalness: 0.18 }));
    const carbonMat0 = track(new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.34, metalness: 0.45 }));
    const leatherDark0 = track(new THREE.MeshStandardMaterial({ color: 0x1c2128, roughness: 0.48 }));
    const teakTrimMat0 = track(new THREE.MeshStandardMaterial({ map: oakTex, color: 0x8b5a2b, roughness: 0.46 }));
    const titanMat0 = track(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.28, metalness: 0.85 }));
    const ledGreen0 = track(new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    const ledAmber0 = track(new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    const ledRed0 = track(new THREE.MeshBasicMaterial({ color: 0xef4444 }));

    // Custom high-res CanvasTextures for the 5 glass-bridge Multi-Function Displays (MFDs)
    const makeRadarMfdTex = () => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 384;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#03120e';
      ctx.fillRect(0, 0, 512, 384);
      const cx = 256, cy = 192;
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.35)';
      ctx.lineWidth = 2;
      for (const r of [48, 96, 144, 174]) {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(cx - 176, cy); ctx.lineTo(cx + 176, cy); ctx.moveTo(cx, cy - 176); ctx.lineTo(cx, cy + 176); ctx.stroke();
      ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 174, -0.75, -0.15); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(-0.15) * 174, cy + Math.sin(-0.15) * 174); ctx.stroke();
      // Echo blips & AIS vectors
      const radarBlips: readonly [number, number, string][] = [
        [cx + 68, cy - 52, 'AIS-1'],
        [cx - 88, cy + 34, 'BUOY'],
        [cx + 22, cy - 118, 'FOG'],
      ];
      for (const [bx, by, lbl] of radarBlips) {
        ctx.fillStyle = lbl === 'FOG' ? '#f59e0b' : '#4ade80';
        ctx.beginPath(); ctx.arc(bx, by, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 14px monospace'; ctx.fillText(lbl, bx + 9, by + 4);
      }
      ctx.fillStyle = '#86efac'; ctx.font = 'bold 18px monospace';
      ctx.fillText('ARPA RADAR · 12 NM', 16, 28);
      ctx.fillText('HDG 018.4°  SOG 9.6 KT', 16, 366);
      const t = track(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return t;
    };
    const makeEcdisMfdTex = () => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 384;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#062038'; ctx.fillRect(0, 0, 512, 384);
      ctx.fillStyle = '#1e3a52';
      ctx.beginPath(); ctx.moveTo(0, 384); ctx.lineTo(0, 180); ctx.quadraticCurveTo(95, 220, 128, 290); ctx.lineTo(185, 384); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = 'rgba(125,211,252,0.22)';
      for (let gx = 64; gx < 512; gx += 64) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 384); ctx.stroke(); }
      for (let gy = 64; gy < 384; gy += 64) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(512, gy); ctx.stroke(); }
      // Planned magenta track & waypoints
      ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 4; ctx.setLineDash([10, 6]);
      ctx.beginPath(); ctx.moveTo(118, 270); ctx.lineTo(256, 178); ctx.lineTo(418, 68); ctx.stroke();
      ctx.setLineDash([]);
      for (const [wx, wy, nm] of [[118, 270, 'BAYONNE'], [256, 178, 'WP-01'], [418, 68, 'OFFSHORE']] as [number, number, string][]) {
        ctx.fillStyle = '#f0abfc'; ctx.beginPath(); ctx.arc(wx, wy, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 14px monospace'; ctx.fillText(nm, wx + 10, wy + 5);
      }
      ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 18px monospace';
      ctx.fillText('ECDIS · GOLFE DE GASCOGNE', 16, 28);
      ctx.fillStyle = '#fde68a'; ctx.fillText('43°31.8′N  001°31.4′W', 16, 366);
      const t = track(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return t;
    };
    const makeEngineMfdTex = () => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 384;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#090f1a'; ctx.fillRect(0, 0, 512, 384);
      ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 18px monospace';
      ctx.fillText('PODS HYBRIDES · TELEMETRIE', 16, 30);
      for (const [cx, lbl, pct, col] of [[135, 'POD BABORD', 0.72, '#38bdf8'], [377, 'POD TRIBORD', 0.74, '#22d3ee']] as [number, string, number, string][]) {
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 18;
        ctx.beginPath(); ctx.arc(cx, 158, 72, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = 18;
        ctx.beginPath(); ctx.arc(cx, 158, 72, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * pct)); ctx.stroke();
        ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 28px monospace'; ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(pct * 100)}%`, cx, 166);
        ctx.font = 'bold 14px monospace'; ctx.fillStyle = '#94a3b8'; ctx.fillText(lbl, cx, 212);
      }
      ctx.textAlign = 'left';
      for (let bi = 0; bi < 3; bi++) {
        const y = 264 + bi * 34;
        ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 14px monospace';
        ctx.fillText(['BATTERIES', 'GROUPE H₂', 'BALLAST'][bi], 26, y + 16);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(140, y, 330, 20);
        ctx.fillStyle = ['#22c55e', '#38bdf8', '#f59e0b'][bi];
        ctx.fillRect(140, y, [295, 240, 172][bi], 20);
      }
      const t = track(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return t;
    };
    const makeCctvMfdTex = () => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 384;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#05080d'; ctx.fillRect(0, 0, 512, 384);
      const feeds = [
        [8, 8, 'CAM 1 · ETRAVE', '#173047'],
        [260, 8, 'CAM 2 · PONT AR.', '#142a3a'],
        [8, 196, 'CAM 3 · SALON', '#2a221c'],
        [260, 196, 'CAM 4 · MACHINES', '#18241e'],
      ] as [number, number, string, string][];
      feeds.forEach(([x, y, label, bgCol]) => {
        ctx.fillStyle = bgCol; ctx.fillRect(x, y, 244, 180);
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 244, 180);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        for (let sy = y; sy < y + 180; sy += 6) ctx.fillRect(x, sy, 244, 2);
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(x + 18, y + 18, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 14px monospace'; ctx.fillText(label, x + 30, y + 23);
      });
      const t = track(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return t;
    };
    const navTex = track(makeEcdisMfdTex());
    const radarTex0 = track(makeRadarMfdTex());
    const engineTex0 = track(makeEngineMfdTex());
    const cctvTex0 = track(makeCctvMfdTex());
    const weatherTex = track(
      createCrtScreenTexture('#061a24', '#22d3ee', ['METEO: ALERTE BRUME', 'VISIB.: < 25m', 'PRESSION: 1004 hPa', 'HOULE: 1.4m · 9kt'])
    );

    // 1) Wraparound angled panoramic carbon & leather helm console (center + angled port/starboard wings!)
    const dashCenter = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.94, 0.98)), carbonMat0);
    dashCenter.position.set(0, 0.47, 4.46);
    const dashGlare = new THREE.Mesh(track(new THREE.BoxGeometry(3.28, 0.1, 1.08)), leatherDark0);
    dashGlare.position.set(0, 0.98, 4.44);
    const dashLipTeak = new THREE.Mesh(track(new THREE.BoxGeometry(3.26, 0.045, 0.18)), teakTrimMat0);
    dashLipTeak.position.set(0, 0.96, 3.96);
    const dashEdgeLed = new THREE.Mesh(track(new THREE.BoxGeometry(3.22, 0.022, 0.022)), cyanLedMat);
    dashEdgeLed.position.set(0, 0.915, 3.96);
    bg.add(dashCenter, dashGlare, dashLipTeak, dashEdgeLed);

    for (const side of [-1, 1]) {
      const wing = new THREE.Group();
      wing.position.set(side * 2.18, 0, 4.18);
      wing.rotation.y = side * -0.44;
      const wBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 0.92, 0.92)), carbonMat0);
      wBody.position.y = 0.46;
      const wTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.56, 0.09, 1.0)), leatherDark0);
      wTop.position.y = 0.96;
      const wLed = new THREE.Mesh(track(new THREE.BoxGeometry(1.48, 0.02, 0.02)), cyanLedMat);
      wLed.position.set(0, 0.905, -0.48);
      wing.add(wBody, wTop, wLed);
      bg.add(wing);
    }

    // 2) 5 Crisp Glass-Bridge Multi-Function Displays (MFDs) arranged cleanly around the helm arc
    const mfdConfigs: [number, number, number, number, THREE.CanvasTexture][] = [
      [-2.18, 4.02, -0.44, 0.96, radarTex0],
      [-1.08, 4.18, -0.06, 0.98, navTex],
      [0.0, 4.2, 0.0, 1.02, engineTex0],
      [1.08, 4.18, 0.06, 0.98, weatherTex],
      [2.18, 4.02, 0.44, 0.96, cctvTex0],
    ];
    mfdConfigs.forEach(([mx, mz, myaw, mw, mtex]) => {
      const mfdGrp = new THREE.Group();
      mfdGrp.position.set(mx, 1.32, mz);
      mfdGrp.rotation.y = -myaw;
      const bezel = new THREE.Mesh(track(new THREE.BoxGeometry(mw + 0.08, 0.64, 0.055)), anthMat0);
      bezel.rotation.x = -0.28;
      const scr = new THREE.Mesh(
        track(new THREE.PlaneGeometry(mw, 0.56)),
        track(new THREE.MeshBasicMaterial({ map: mtex, side: THREE.DoubleSide }))
      );
      scr.position.z = -0.032;
      scr.rotation.set(-0.28, Math.PI, 0);
      mfdGrp.add(bezel, scr);
      bg.add(mfdGrp);
    });

    // 3) Tactile lowered control deck: push-button matrix, dual throttles, twin joysticks, carbon sport helm, VHF DSC, E-Stop & trackball!
    const slopeDeck = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 0.08, 0.48)), carbonMat0);
    slopeDeck.position.set(0, 1.0, 3.84);
    slopeDeck.rotation.x = 0.24;
    bg.add(slopeDeck);

    // Illuminated push-button indicator matrix
    const btnMats = [ledGreen0, ledAmber0, cyanLedMat, ledRed0];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 8; c++) {
        const dot = new THREE.Mesh(track(new THREE.BoxGeometry(0.034, 0.016, 0.034)), btnMats[(r * 3 + c) % btnMats.length]);
        dot.position.set(-1.12 + c * 0.068, 1.052 - r * 0.022, 3.88 - r * 0.075);
        bg.add(dot);
      }
    }
    // Dual machined titanium engine throttles on recessed detent plate
    const throttlePlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.05, 0.36)), titanMat0);
    throttlePlate.position.set(0.42, 1.02, 3.82);
    bg.add(throttlePlate);
    for (const tx of [0.35, 0.49]) {
      const lev = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.018, 0.22, 8)), titanMat0);
      lev.position.set(tx, 1.13, 3.84);
      lev.rotation.x = 0.2;
      const tGrip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.09, 10)), leatherDark0);
      tGrip.rotation.z = Math.PI / 2;
      tGrip.position.set(tx, 1.24, 3.86);
      const tTip = new THREE.Mesh(track(new THREE.SphereGeometry(0.016, 8, 8)), cyanLedMat);
      tTip.position.set(tx + (tx < 0.42 ? -0.048 : 0.048), 1.24, 3.86);
      bg.add(lev, tGrip, tTip);
    }
    // Twin azimuth/thruster joysticks with rubber boots
    for (const jx of [-0.52, 0.78]) {
      const boot = new THREE.Mesh(track(new THREE.ConeGeometry(0.068, 0.08, 12)), leatherDark0);
      boot.position.set(jx, 1.05, 3.84);
      const stick = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.032, 0.22, 10)), carbonMat0);
      stick.position.set(jx, 1.16, 3.84);
      const cap = new THREE.Mesh(track(new THREE.SphereGeometry(0.028, 10, 8)), cyanLedMat);
      cap.position.set(jx, 1.27, 3.84);
      bg.add(boot, stick, cap);
    }
    // Mini carbon & brushed-chrome yacht sport helm wheel centered on the console
    const yHelm = buildShipHelm(carbonMat0, titanMat0, track);
    yHelm.position.set(-0.08, 0.0, 3.55);
    yHelm.scale.set(0.84, 0.84, 0.84);
    animWheels.push(yHelm.userData.wheelGrp);
    bg.add(yHelm);

    // Covered red Emergency Stop button + VHF DSC handset + marine trackball keypad
    const eStopGuard = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.07, 0.11)), track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })));
    eStopGuard.position.set(1.12, 1.04, 3.84);
    const eStopBtn = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 14)), redPaintMat);
    eStopBtn.position.set(1.12, 1.08, 3.84);
    const trackBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 14, 12)), yachtWhiteMat);
    trackBall.position.set(-1.38, 1.03, 3.84);
    const vhfBase0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.11, 0.16)), anthMat0);
    vhfBase0.position.set(1.92, 1.04, 3.85);
    const vhfCord = new THREE.Mesh(track(new THREE.TorusGeometry(0.06, 0.01, 6, 14)), leatherDark0);
    vhfCord.position.set(1.76, 1.02, 3.82);
    // Recessed backlit magnetic standby compass dome on top center glare shield
    const compDome0 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.17, 0.15, 20)), titanMat0);
    compDome0.position.set(0, 1.11, 4.72);
    const compGlass0 = new THREE.Mesh(track(new THREE.SphereGeometry(0.135, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55)), darkTintGlassMat);
    compGlass0.position.set(0, 1.18, 4.72);
    bg.add(eStopGuard, eStopBtn, trackBall, vhfBase0, vhfCord, compDome0, compGlass0);

    // 4) Full Angled Overhead Gantry Console (rudder dial, nav-light mimic board, wipers & red/white night dome lights!)
    const overBar = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.34, 0.44)), anthMat0);
    overBar.position.set(0, 2.58, 4.48);
    overBar.rotation.x = 0.22;
    const overScr = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.75, 0.2)),
      track(new THREE.MeshBasicMaterial({ map: weatherTex, side: THREE.DoubleSide }))
    );
    overScr.position.set(0, 2.56, 4.24);
    overScr.rotation.set(0.22, Math.PI, 0);
    // Tiny glowing Navigation Light Mimic LEDs on starboard overhead strip
    for (const [lx, mat] of [[-1.9, ledRed0], [-1.72, ledGreen0], [-1.54, yachtWhiteMat], [1.54, ledAmber0], [1.72, cyanLedMat], [1.9, ledGreen0]] as [number, THREE.Material][]) {
      const mLed = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 8, 8)), mat);
      mLed.position.set(lx, 2.56, 4.24);
      bg.add(mLed);
    }
    // Dual night-vision red & white ceiling reading domes
    for (const dx of [-1.2, 1.2]) {
      const dome0 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.08, 0.035, 14)), dx < 0 ? ledRed0 : cyanLedMat);
      dome0.position.set(dx, 2.74, 2.2);
      bg.add(dome0);
    }
    bg.add(overBar, overScr);

    // Floating holographic navigation globe in center-front of bridge
    const hMap = new THREE.Group();
    hMap.position.set(0, 1.72, 2.5);
    const hSphere = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.32, 16, 12)),
      track(new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true }))
    );
    const hOrbit = new THREE.Mesh(track(new THREE.TorusGeometry(0.44, 0.015, 8, 28)), cyanLedMat);
    hOrbit.rotation.x = Math.PI / 2.2;
    hMap.add(hSphere, hOrbit);
    bg.add(hMap);
    bridgeHoloMap = hMap;

    // 5) Ergonomic Contoured Winged-Headrest Leather Captain & Co-Pilot Helm Chairs with Footrests!
    for (const cx of [-1.25, 1.25]) {
      const cGrp = new THREE.Group();
      cGrp.position.set(cx, 0, 2.78);
      const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.34, 0.06, 18)), titanMat0);
      base.position.y = 0.03;
      const ped = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.12, 0.56, 14)), titanMat0);
      ped.position.y = 0.32;
      const foot = new THREE.Mesh(track(new THREE.BoxGeometry(0.44, 0.035, 0.24)), anthMat0);
      foot.position.set(0, 0.22, 0.3);
      const seat = new THREE.Mesh(track(new THREE.BoxGeometry(0.64, 0.12, 0.62)), leatherDark0);
      seat.position.y = 0.62;
      const back = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.72, 0.14)), leatherDark0);
      back.position.set(0, 0.98, -0.26);
      back.rotation.x = -0.12;
      const headRest = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.22, 0.14)), anthMat0);
      headRest.position.set(0, 1.44, -0.32);
      const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.66, 0.03)), cyanLedMat);
      stripe.position.set(0, 0.98, -0.18);
      for (const side of [-1, 1]) {
        const bolster = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.055, 0.52, 6, 10)), anthMat0);
        bolster.position.set(side * 0.3, 0.96, -0.2);
        const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.06, 0.52)), leatherDark0);
        arm.position.set(side * 0.34, 0.79, 0.0);
        cGrp.add(bolster, arm);
      }
      cGrp.add(base, ped, foot, seat, back, headRest, stripe);
      bg.add(cGrp);
    }

    // 6) Teak-and-holly wing decking strips, acoustic runner rug, port chart/coffee/binocular desk & starboard leather daybed
    const rug0 = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 0.02, 5.1)), anthMat0);
    rug0.position.set(0, 0.012, 0.15);
    for (const sx of [-0.9, 0.9]) {
      const pipe0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.028, 0.024, 5.1)), cyanLedMat);
      pipe0.position.set(sx, 0.014, 0.15);
      const teakWing = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.014, 5.0)), teakTrimMat0);
      teakWing.position.set(sx * 1.48, 0.008, 0.15);
      bg.add(pipe0, teakWing);
    }
    bg.add(rug0);

    const navDesk0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.86, 2.05)), carbonMat0);
    navDesk0.position.set(-2.32, 0.43, 0.3);
    const navTop0 = new THREE.Mesh(track(new THREE.BoxGeometry(1.02, 0.05, 2.12)), teakTrimMat0);
    navTop0.position.set(-2.3, 0.885, 0.3);
    const tablet0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.024, 0.68)), anthMat0);
    tablet0.position.set(-2.22, 0.925, 0.42);
    const tabScr0 = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.41, 0.62)),
      track(new THREE.MeshBasicMaterial({ map: navTex, side: THREE.DoubleSide }))
    );
    tabScr0.rotation.x = -Math.PI / 2;
    tabScr0.position.set(-2.22, 0.94, 0.42);
    const logPad0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.035, 0.38)), leatherDark0);
    logPad0.position.set(-2.36, 0.93, 1.02);
    const saucer0 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.06, 0.014, 14)), yachtWhiteMat);
    saucer0.position.set(-2.08, 0.918, -0.15);
    const espressoCup0 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.032, 0.068, 12)), anthMat0);
    espressoCup0.position.set(-2.08, 0.955, -0.15);
    const thermos0 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.052, 0.24, 12)), titanMat0);
    thermos0.position.set(-2.42, 1.03, -0.12);
    const grabBag0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.28, 0.36)), track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.72 })));
    grabBag0.position.set(-2.26, 0.14, 1.65);
    const deskLamp0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.38, 0.04)), titanMat0);
    deskLamp0.position.set(-2.62, 1.1, 0.15);
    const lampHead0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.026, 0.06)), cyanLedMat);
    lampHead0.position.set(-2.5, 1.28, 0.15);
    bg.add(navDesk0, navTop0, tablet0, tabScr0, logPad0, saucer0, espressoCup0, thermos0, grabBag0, deskLamp0, lampHead0);

    // Starboard plush leather daybed + throw blanket + binoculars on chrome stanchion
    const dayBed0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.44, 2.35)), leatherDark0);
    dayBed0.position.set(2.38, 0.22, -0.45);
    const dayBack0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.56, 2.35)), anthMat0);
    dayBack0.position.set(2.8, 0.58, -0.45);
    const dayTrim0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.03, 2.32)), cyanLedMat);
    dayTrim0.position.set(1.92, 0.44, -0.45);
    const blanket0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 0.09, 0.58)), track(new THREE.MeshStandardMaterial({ color: 0x0f3b5c, roughness: 0.92 })));
    blanket0.position.set(2.34, 0.46, -0.95);
    const pil0A = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.14, 0.42)), yachtWhiteMat);
    pil0A.position.set(2.58, 0.5, -1.3);
    const pil0B = pil0A.clone();
    pil0B.position.z = 0.35;
    bg.add(dayBed0, dayBack0, dayTrim0, blanket0, pil0A, pil0B);

    const binoStan0 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.04, 1.38, 12)), titanMat0);
    binoStan0.position.set(2.08, 0.69, 2.5);
    const binoHead0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.08, 0.28)), carbonMat0);
    binoHead0.position.set(2.08, 1.42, 2.5);
    binoHead0.rotation.y = 0.4;
    bg.add(binoStan0, binoHead0);

    // Aft bulkhead safety & tech gear: EPIRB beacon, first-aid kit, CO2 extinguisher, weather screen & overhead grab rails
    const ext0 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.075, 0.52, 12)), redPaintMat);
    ext0.position.set(-1.55, 0.58, -4.18);
    const firstAid0 = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.28, 0.12)), yachtWhiteMat);
    firstAid0.position.set(-1.58, 1.28, -4.22);
    const faCrossH = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.04, 0.01)), redPaintMat);
    faCrossH.position.set(-1.58, 1.28, -4.155);
    const faCrossV = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.14, 0.01)), redPaintMat);
    faCrossV.position.set(-1.58, 1.28, -4.155);
    const epirb0 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.08, 0.34, 10)), orangeMat);
    epirb0.position.set(1.55, 1.45, -4.2);
    const wallPanel0 = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.86, 0.48)),
      track(new THREE.MeshBasicMaterial({ map: weatherTex, side: THREE.DoubleSide }))
    );
    wallPanel0.position.set(-2.18, 1.82, -4.25);
    for (const gx of [-1.2, 1.2]) {
      const grab0 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 4.4, 8)), titanMat0);
      grab0.rotation.x = Math.PI / 2;
      grab0.position.set(gx, 2.74, 0.1);
      bg.add(grab0);
    }
    for (const ax of [-2.18, 2.18]) {
      const blind0 = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.18, 0.08)), anthMat0);
      blind0.position.set(ax, 2.42, -4.26);
      bg.add(blind0);
    }
    bg.add(ext0, firstAid0, faCrossH, faCrossV, epirb0, wallPanel0);

    // ---- DISCREET FUNNY EASTER EGGS ----
    // 1) Tiny glossy red ceramic lobster wearing miniature black sunglasses & a white captain's cap on the port desk corner!
    const lobsterGrp = new THREE.Group();
    lobsterGrp.position.set(-2.52, 0.91, -0.45);
    lobsterGrp.rotation.y = Math.PI * 0.25;
    const lobMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.24, metalness: 0.14 }));
    const lobDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.34 }));
    const shadeLensMat = track(new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.12, metalness: 0.88 }));
    const lobBody = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.032, 0.068, 6, 12)), lobMat);
    lobBody.rotation.x = Math.PI / 2 - 0.18;
    lobBody.position.set(0, 0.036, 0.01);
    // Segmented curved tail fan
    for (let ti = 0; ti < 3; ti++) {
      const seg = new THREE.Mesh(track(new THREE.SphereGeometry(0.028 - ti * 0.006, 10, 8)), lobDarkMat);
      seg.scale.set(1.15, 0.62, 0.92);
      seg.position.set(0, 0.026 - ti * 0.003, -0.042 - ti * 0.026);
      lobsterGrp.add(seg);
    }
    const tailFan = new THREE.Mesh(track(new THREE.CircleGeometry(0.036, 12, Math.PI * 0.15, Math.PI * 0.7)), lobMat);
    tailFan.rotation.x = -Math.PI / 2;
    tailFan.position.set(0, 0.014, -0.105);
    // Two raised goofy big claws + curved antennae
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.012, 0.056, 8)), lobMat);
      arm.rotation.set(0.85, 0, side * -0.45);
      arm.position.set(side * 0.044, 0.048, 0.05);
      const claw = new THREE.Mesh(track(new THREE.SphereGeometry(0.028, 12, 10)), lobMat);
      claw.scale.set(0.85, 0.68, 1.38);
      claw.position.set(side * 0.064, 0.068, 0.088);
      const pincer = new THREE.Mesh(track(new THREE.ConeGeometry(0.012, 0.032, 8)), lobDarkMat);
      pincer.rotation.x = Math.PI / 2 - 0.35;
      pincer.position.set(side * 0.055, 0.082, 0.11);
      // Curved whiskered antenna
      const antCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.012, 0.062, 0.065),
        new THREE.Vector3(side * 0.04, 0.095, 0.105),
        new THREE.Vector3(side * 0.072, 0.105, 0.085),
      ]);
      lobsterGrp.add(arm, claw, pincer, new THREE.Mesh(track(new THREE.TubeGeometry(antCurve, 10, 0.003, 5, false)), lobDarkMat));
    }
    // Tiny cool black sunglasses
    const shades = new THREE.Mesh(track(new THREE.BoxGeometry(0.056, 0.014, 0.012)), shadeLensMat);
    shades.position.set(0, 0.064, 0.068);
    // Miniature white captain's cap perched on top
    const lobCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.026, 0.022, 0.018, 12)), yachtWhiteMat);
    lobCap.position.set(0, 0.086, 0.034);
    const lobCapBand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.023, 0.023, 0.006, 12)), anthMat0);
    lobCapBand.position.set(0, 0.079, 0.034);
    const lobVisor = new THREE.Mesh(track(new THREE.BoxGeometry(0.034, 0.005, 0.022)), anthMat0);
    lobVisor.position.set(0, 0.076, 0.052);
    const lobBadge = new THREE.Mesh(track(new THREE.SphereGeometry(0.005, 6, 6)), brassMat);
    lobBadge.position.set(0, 0.088, 0.056);
    lobsterGrp.add(lobBody, tailFan, shades, lobCap, lobCapBand, lobVisor, lobBadge);
    bg.add(lobsterGrp);

    // 2) Tiny discreet yellow Post-it stuck to the corner of the far-right CCTV bezel: "NE PAS APPUYER — bouton du café !"
    const postItCanvas = document.createElement('canvas');
    postItCanvas.width = 256;
    postItCanvas.height = 192;
    const pCtx = postItCanvas.getContext('2d')!;
    pCtx.fillStyle = '#fef08a';
    pCtx.fillRect(0, 0, 256, 192);
    pCtx.fillStyle = '#ca8a04';
    pCtx.fillRect(0, 0, 256, 22);
    pCtx.fillStyle = '#1f2937';
    pCtx.font = 'bold 26px "Comic Sans MS", system-ui, sans-serif';
    pCtx.textAlign = 'center';
    pCtx.fillText('NE PAS', 128, 66);
    pCtx.fillText('APPUYER !', 128, 102);
    pCtx.font = 'italic 20px system-ui, sans-serif';
    pCtx.fillStyle = '#991b1b';
    pCtx.fillText('Bouton du café', 128, 146);
    pCtx.fillText('(ou éjection ☕)', 128, 174);
    const postItTex = track(new THREE.CanvasTexture(postItCanvas));
    postItTex.colorSpace = THREE.SRGBColorSpace;
    const postIt = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.18, 0.135)),
      track(new THREE.MeshBasicMaterial({ map: postItTex, side: THREE.DoubleSide }))
    );
    postIt.position.set(2.42, 1.54, 3.84);
    postIt.rotation.set(-0.28, Math.PI + 0.44, 0.11);
    bg.add(postIt);

    // Crew Quarters Era 0: Sleek Sleeping Pods, Cyan LED strips, Smart Galley & Lounge Table
    const qg = makeQuartersEraGroup();
    for (const qx of [-2.22, 2.22]) {
      const bunk = buildBunkBed(yachtWhiteMat, mattressMat, pillowMat, duvetCyanMat, track);
      bunk.position.set(qx, 0, 9.2);
      qg.add(bunk);
      const strip = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.05, 1.7)), cyanLedMat);
      strip.position.set(qx < 0 ? qx + 0.45 : qx - 0.45, 1.88, 9.2);
      qg.add(strip);
    }
    const smartTable = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.78, 0.96)), yachtWhiteMat);
    smartTable.position.set(0, 0.39, 10.6);
    const tablet = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.65, 0.42)),
      track(new THREE.MeshBasicMaterial({ map: oledTex, side: THREE.DoubleSide }))
    );
    tablet.rotation.x = -Math.PI / 2;
    tablet.position.set(0, 0.79, 10.6);
    const espresso = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.58, 0.45)), compositeDarkMat);
    espresso.position.set(-1.15, 1.06, 12.15);
    const galleyBar = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.82, 0.62)), yachtWhiteMat);
    galleyBar.position.set(0, 0.41, 12.15);
    qg.add(smartTable, tablet, espresso, galleyBar);
  }

  // =========================================================================
  // ERA 1: 1990–2019 Navy & White Hydrographic / Web & Server Racks
  // =========================================================================
  {
    const g = makeEraGroup();
    const hull = buildHullMesh(30.5, 9.0, 3.6, 0.56, navyMat, track);
    hull.position.y = -0.15;
    g.add(hull);
    const topWhite = new THREE.Mesh(track(new THREE.BoxGeometry(8.9, 0.65, 25)), yachtWhiteMat);
    topWhite.position.set(0, -0.35, -0.4);
    g.add(topWhite);
    addDeckRailingsWithPortGate(g, chromeRailMat, 1.02);
    const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(6.9, 0.24, 12.8)), yachtWhiteMat);
    bridge.position.set(0, 3.44, -0.9);
    const bWing = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 0.42, 1.8)), yachtWhiteMat);
    bWing.position.set(0, 6.55, 3.8);
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.36, 6.2, 8)), yachtWhiteMat);
    mast.position.set(0, 9.5, 1.2);
    const radar = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.22, 0.35)), yachtWhiteMat);
    radar.position.set(0, 12.4, 1.2);
    animRadars.push(radar);
    const rad1 = new THREE.Mesh(track(new THREE.SphereGeometry(0.95, 16, 12)), yachtWhiteMat);
    rad1.position.set(-1.5, 7.2, -2.6);
    const rad2 = rad1.clone();
    rad2.position.x = 1.5;
    const rib = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.9, 0.6, 4.2)),
      track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 }))
    );
    rib.position.set(2.4, 0.45, -10.5);
    g.add(bridge, bWing, mast, radar, rad1, rad2, rib);

    // Era 1 Salon (1990–2019): Navy-Blue Microfiber Sofas, Brushed-Steel Glass Tables, Carpet Runners, Ficus & Server Racks!
    const ig = makeInteriorGroup();
    const rackMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 }));
    const e1SofaMat = track(new THREE.MeshStandardMaterial({ color: 0x1f3a60, roughness: 0.86 }));
    const e1CushionMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.82 }));
    const e1RugMat = track(new THREE.MeshStandardMaterial({ color: 0x162944, roughness: 0.96 }));
    const e1GlassMat = track(
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45, roughness: 0.12, metalness: 0.6 })
    );
    const e1PlantMat = track(new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.72 }));

    for (const side of [-1, 1] as const) {
      ig.add(buildRoundedSofa(3.55, side, e1SofaMat, rackMat, e1CushionMat, track));
      // Carpet runner + brushed steel & smoked glass coffee table + mug
      const rug = new THREE.Mesh(track(new THREE.BoxGeometry(1.68, 0.018, 4.4)), e1RugMat);
      rug.position.set(side * 1.84, 0.012, -1.25);
      const tTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 24)), e1GlassMat);
      tTop.scale.set(0.95, 1, 2.15);
      tTop.position.set(side * 1.38, 0.44, -1.25);
      for (const [lx, lz] of [[-0.18, -0.45], [0.18, -0.45], [-0.18, 0.45], [0.18, 0.45]]) {
        const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.44, 10)), chromeRailMat);
        leg.position.set(side * 1.38 + lx, 0.22, -1.25 + lz);
        ig.add(leg);
      }
      const mug = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.038, 0.1, 12)), yachtWhiteMat);
      mug.position.set(side * 1.34, 0.51, -1.0);
      const mag = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.02, 0.22)), e1CushionMat);
      mag.position.set(side * 1.4, 0.47, -1.48);
      // Warm halogen wall sconce
      const sconce = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 14, 12)), amberGlowMat);
      sconce.position.set(side * 2.74, 2.35, -1.25);
      // Soft rounded potted ficus tree near aft doorway
      const pot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.19, 0.14, 0.4, 16)), yachtWhiteMat);
      pot.position.set(side * 1.38, 0.2, -5.05);
      const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.045, 0.5, 10)), oakMat);
      trunk.position.set(side * 1.38, 0.52, -5.05);
      const crownGrp = new THREE.Group();
      crownGrp.position.set(side * 1.38, 0.85, -5.05);
      for (const [fx, fy, fz, fr] of [[0, 0.08, 0, 0.22], [-0.14, -0.02, 0.08, 0.16], [0.14, 0.0, -0.08, 0.15], [0.05, 0.18, 0.1, 0.14]]) {
        const puff = new THREE.Mesh(track(new THREE.SphereGeometry(fr, 12, 10)), e1PlantMat);
        puff.position.set(fx, fy, fz);
        crownGrp.add(puff);
      }
      ig.add(rug, tTop, mug, mag, sconce, pot, trunk, crownGrp);
    }

    // Server racks & Web LCD workstation tucked neatly near aft corner alcoves
    for (const rz of [-4.65, -3.72]) {
      const rack = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 2.15, 0.78)), rackMat);
      rack.position.set(-2.28, 1.08, rz);
      ig.add(rack);
      for (let li = 0; li < 6; li++) {
        const lm = track(new THREE.MeshBasicMaterial({ color: li % 2 === 0 ? 0x22d3ee : 0x4ade80 }));
        const led = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.05, 0.05)), lm);
        led.position.set(-1.92, 0.55 + li * 0.26, rz + (li % 3 - 1) * 0.18);
        ig.add(led);
        animBlinkingLamps.push({ mat: lm, phase: li * 0.9 + rz, baseHex: li % 2 === 0 ? 0x22d3ee : 0x4ade80 });
      }
    }
    const webTex = track(
      createCrtScreenTexture('#0a2335', '#7dd3fc', ['HTTP/1.1 200 OK', 'WWW.OCEAN.ORG', 'TCP/IP CONNECTED', 'SERVER: LINUX'])
    );
    const desk = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.78, 1.45)), yachtWhiteMat);
    desk.position.set(2.26, 0.39, -4.3);
    const lcd = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.82, 0.52)),
      track(new THREE.MeshBasicMaterial({ map: webTex, side: THREE.DoubleSide }))
    );
    lcd.rotation.y = -Math.PI / 2;
    lcd.position.set(1.9, 1.18, -4.3);
    ig.add(desk, lcd);

    // Bridge Era 1: Dual LCD Radar Plotters, Overhead Radio Rack, Chart Table, Clock & Navy Helm
    const bg = makeBridgeEraGroup();
    const console1 = new THREE.Mesh(track(new THREE.BoxGeometry(4.9, 1.0, 0.95)), yachtWhiteMat);
    console1.position.set(0, 0.5, 4.45);
    const helm = buildShipHelm(navyMat, chromeRailMat, track);
    helm.position.set(0, 0, 3.85);
    animWheels.push(helm.userData.wheelGrp);
    const ecdisTex = track(
      createCrtScreenTexture('#062038', '#4ade80', ['ECDIS GPS: 43.49N', 'VHF CH16 STANDBY', 'AIS: 2 CHALUTIERS', 'CAP 018° / 11kt'])
    );
    const radarTex1 = track(
      createCrtScreenTexture('#041c12', '#34d399', ['ARPA RADAR 24NM', 'ECHO: BRUME EPAISSE', 'COG 024° SOG 9.2', 'CPA ALERT: 0.4NM'])
    );
    for (const [ex, tx] of [
      [-1.48, ecdisTex],
      [1.48, radarTex1],
    ] as [number, THREE.CanvasTexture][]) {
      const box = new THREE.Mesh(track(new THREE.BoxGeometry(1.12, 0.68, 0.14)), rackMat);
      box.position.set(ex, 1.28, 4.12);
      const m = new THREE.Mesh(
        track(new THREE.PlaneGeometry(1.02, 0.58)),
        track(new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide }))
      );
      m.position.set(ex, 1.28, 4.04);
      m.rotation.y = Math.PI;
      bg.add(box, m);
    }
    const overRadio = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.34, 0.42)), rackMat);
    overRadio.position.set(0, 2.52, 4.48);
    const cTable1 = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.88, 0.72)), yachtWhiteMat);
    cTable1.position.set(-2.15, 0.44, 3.2);
    const chart1 = new THREE.Mesh(track(new THREE.PlaneGeometry(0.84, 0.56)), canvasCreamMat);
    chart1.rotation.x = -Math.PI / 2;
    chart1.position.set(-2.15, 0.89, 3.2);
    const clock1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16)), brassMat);
    clock1.rotation.x = Math.PI / 2;
    clock1.position.set(-2.05, 2.02, 4.82);
    const baro1 = clock1.clone();
    baro1.position.x = 2.05;
    const chair1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.12, 0.58)), navyMat);
    chair1.position.set(-1.35, 0.56, 2.85);
    const chairPed1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.18, 0.52, 10)), chromeRailMat);
    chairPed1.position.set(-1.35, 0.26, 2.85);
    bg.add(console1, helm, overRadio, cTable1, chart1, clock1, baro1, chair1, chairPed1);

    // ---- RICH PERIOD COMFORT & INSTRUMENTS (1990–2019 Hydrographic Survey Bridge) ----
    const rubberMat1 = track(new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.9 }));
    const safetyYelMat1 = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 }));
    const rug1 = new THREE.Mesh(track(new THREE.BoxGeometry(1.74, 0.02, 4.8)), rubberMat1);
    rug1.position.set(0, 0.012, 0.2);
    for (const sx of [-0.88, 0.88]) {
      const yel1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.024, 4.8)), safetyYelMat1);
      yel1.position.set(sx, 0.014, 0.2);
      bg.add(yel1);
    }
    bg.add(rug1);

    // Upgraded port chart desk with rolled laminated charts, binder, gooseneck lamp, parallel ruler & mug
    const mapShelf1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.84, 1.85)), yachtWhiteMat);
    mapShelf1.position.set(-2.3, 0.42, 0.45);
    const mapTop1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.98, 0.05, 1.92)), oakMat);
    mapTop1.position.set(-2.28, 0.865, 0.45);
    const binder1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.055, 0.36)), navyMat);
    binder1.position.set(-2.22, 0.915, 0.82);
    const ruler1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.014, 0.46)), brassMat);
    ruler1.position.set(-2.08, 0.9, 0.15);
    ruler1.rotation.y = 0.25;
    const mug1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.036, 0.1, 10)), yachtWhiteMat);
    mug1.position.set(-2.12, 0.94, -0.25);
    const chartLamp1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.015, 0.38, 8)), chromeRailMat);
    chartLamp1.position.set(-2.52, 1.08, 0.35);
    const lampBulb1 = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 10, 8)), amberGlowMat);
    lampBulb1.position.set(-2.4, 1.24, 0.35);
    for (let ri = 0; ri < 3; ri++) {
      const roll = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, 0.72, 10)), canvasCreamMat);
      roll.rotation.z = Math.PI / 2;
      roll.position.set(-2.36, 2.38, 0.2 + ri * 0.12);
      bg.add(roll);
    }
    bg.add(mapShelf1, mapTop1, binder1, ruler1, mug1, chartLamp1, lampBulb1);

    // Starboard watch-officer cabinet, thermal weather-fax printer with paper, VHF handset & padded stool
    const stCab1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.86, 1.65)), rackMat);
    stCab1.position.set(2.5, 0.43, 0.25);
    const fax1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.22, 0.46)), yachtWhiteMat);
    fax1.position.set(2.46, 0.97, 0.45);
    const faxPaper1 = new THREE.Mesh(track(new THREE.PlaneGeometry(0.32, 0.38)), canvasCreamMat);
    faxPaper1.rotation.x = -0.7;
    faxPaper1.position.set(2.46, 0.96, 0.18);
    const vhf1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.18, 0.26)), compositeDarkMat);
    vhf1.position.set(2.44, 0.95, -0.2);
    const stChair1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.26, 0.26, 0.09, 16)), navyMat);
    stChair1.position.set(1.78, 0.6, 0.3);
    const stChairPed1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.075, 0.56, 12)), chromeRailMat);
    stChairPed1.position.set(1.78, 0.28, 0.3);
    const stFoot1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.22, 0.018, 8, 20)), chromeRailMat);
    stFoot1.rotation.x = Math.PI / 2;
    stFoot1.position.set(1.78, 0.24, 0.3);
    bg.add(stCab1, fax1, faxPaper1, vhf1, stChair1, stChairPed1, stFoot1);

    // Aft safety rack: yellow slicker coat, hard hat, red extinguisher, brass bell, tide poster & navy valances
    const coatPeg1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.96, 0.18)), safetyYelMat1);
    coatPeg1.position.set(2.74, 1.38, -2.5);
    const hat1 = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 12, 10)), safetyYelMat1);
    hat1.scale.set(1, 0.72, 1.1);
    hat1.position.set(2.7, 1.98, -2.5);
    const ext1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.075, 0.5, 12)), redPaintMat);
    ext1.position.set(-1.55, 0.55, -4.18);
    const bell1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.13, 0.2, 14)), brassMat);
    bell1.position.set(-1.38, 1.72, -4.16);
    const poster1 = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.76, 0.56)),
      track(new THREE.MeshBasicMaterial({ map: ecdisTex, side: THREE.DoubleSide }))
    );
    poster1.position.set(-2.18, 1.82, -4.24);
    for (const ax of [-2.18, 2.18]) {
      const val1 = new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 0.18, 0.09)), navyMat);
      val1.position.set(ax, 2.42, -4.26);
      bg.add(val1);
    }
    bg.add(coatPeg1, hat1, ext1, bell1, poster1);

    // Crew Quarters Era 1: Twin Navy Steel Bunks, Laptop Mess Table & Lockers
    const qg = makeQuartersEraGroup();
    for (const qx of [-2.22, 2.22]) {
      const bunk = buildBunkBed(steelBedMat, mattressMat, pillowMat, duvetBlueMat, track);
      bunk.position.set(qx, 0, 9.2);
      qg.add(bunk);
      const locker = new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 1.85, 0.88)), navyMat);
      locker.position.set(qx, 0.92, 11.4);
      qg.add(locker);
    }
    const messT = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.78, 1.0)), yachtWhiteMat);
    messT.position.set(0, 0.39, 10.6);
    const laptopBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.04, 0.34)), rackMat);
    laptopBase.position.set(-0.2, 0.8, 10.55);
    const laptopScr = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.42, 0.28)),
      track(new THREE.MeshBasicMaterial({ map: webTex, side: THREE.DoubleSide }))
    );
    laptopScr.position.set(-0.2, 0.94, 10.72);
    laptopScr.rotation.y = Math.PI;
    qg.add(messT, laptopBase, laptopScr);
  }

  // =========================================================================
  // ERA 2: 1970–1989 Orange Oceanographic / CRT Monitors & Satellite Dishes
  // =========================================================================
  {
    const g = makeEraGroup();
    const hull = buildHullMesh(30.2, 8.9, 3.7, 0.6, hullOrangeMat, track);
    hull.position.y = -0.15;
    g.add(hull);
    addDeckRailingsWithPortGate(g, chromeRailMat, 1.05);
    const deckRoof = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.3, 10.6)), canvasCreamMat);
    deckRoof.position.set(0, 6.55, 0.4);
    const mast = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.16, 0.44, 6.4, 4)),
      track(new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6, roughness: 0.45 }))
    );
    mast.position.set(0, 9.7, 1.4);
    const dishGroup = new THREE.Group();
    dishGroup.position.set(-2.2, 7.2, 0.6);
    const dish = new THREE.Mesh(
      track(new THREE.SphereGeometry(1.15, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.42)),
      yachtWhiteMat
    );
    dish.rotation.x = Math.PI * 0.65;
    dishGroup.add(dish);
    const radar = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.28, 0.28)), redPaintMat);
    radar.position.set(0, 12.8, 1.4);
    animRadars.push(radar);
    const legL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.22, 6.2, 8)), redPaintMat);
    legL.position.set(-2.9, 2.8, -11.4);
    legL.rotation.x = 0.22;
    const legR = legL.clone();
    legR.position.x = 2.9;
    const barTop = new THREE.Mesh(track(new THREE.BoxGeometry(6.2, 0.35, 0.35)), redPaintMat);
    barTop.position.set(0, 5.7, -12.1);
    g.add(deckRoof, mast, dishGroup, radar, legL, legR, barTop);

    // Era 2 Salon (1970–1989): Groovy Mustard/Orange Corduroy Lounge Sofas, Walnut Coffee Tables, Shag Rug, Lava Lamp & CRTs!
    const ig = makeInteriorGroup();
    const beigeMat = track(new THREE.MeshStandardMaterial({ color: 0xd6ccb6, roughness: 0.68 }));
    const mustardMat = track(new THREE.MeshStandardMaterial({ color: 0xc27d20, roughness: 0.92 }));
    const rustMat = track(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.9 }));
    const shagRugMat = track(new THREE.MeshStandardMaterial({ color: 0x7c4a1d, roughness: 0.98 }));
    const retroCreamMat = track(new THREE.MeshStandardMaterial({ color: 0xf4e8d1, roughness: 0.8 }));

    for (const side of [-1, 1] as const) {
      ig.add(buildRoundedSofa(3.45, side, side < 0 ? mustardMat : rustMat, oakMat, retroCreamMat, track));
      const rug = new THREE.Mesh(track(new THREE.BoxGeometry(1.72, 0.025, 4.4)), shagRugMat);
      rug.position.set(side * 1.82, 0.012, -1.25);
      const wTbl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 22)), oakMat);
      wTbl.scale.set(0.96, 1, 2.15);
      wTbl.position.set(side * 1.38, 0.42, -1.25);
      for (const [lx, lz] of [[-0.18, -0.46], [0.18, -0.46], [-0.18, 0.46], [0.18, 0.46]]) {
        const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.02, 0.42, 10)), oakMat);
        leg.position.set(side * 1.38 + lx, 0.21, -1.25 + lz);
        ig.add(leg);
      }
      // Iconic glowing orange lava lamp on coffee table
      const lampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.068, 0.09, 14)), brassMat);
      lampBase.position.set(side * 1.36, 0.48, -1.6);
      const lampGlow = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.048, 0.14, 8, 12)), orangeMat);
      lampGlow.position.set(side * 1.36, 0.62, -1.6);
      const lampBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 14, 12)), amberGlowMat);
      lampBulb.position.set(side * 2.7, 2.38, -1.25);
      ig.add(rug, wTbl, lampBase, lampGlow, lampBulb);
    }

    const crtGreenTex = track(
      createCrtScreenTexture('#041b0c', '#4ade80', ['> ARPANET NODE 4', '> PING OK 120ms', '> LOAD "BASIC",8', 'READY. _'])
    );
    const crtAmberTex = track(
      createCrtScreenTexture('#201103', '#fbbf24', ['CPU: INTEL 8086', 'RAM: 640 KB OK', 'FD0: MOUNTED', 'C:\\> _'])
    );
    [
      { x: -2.2, z: -4.25, rot: Math.PI / 2, tex: crtGreenTex },
      { x: 2.2, z: -4.25, rot: -Math.PI / 2, tex: crtAmberTex },
    ].forEach((s) => {
      const table = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.78, 1.3)), oakMat);
      table.position.set(s.x, 0.39, s.z);
      const crtBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.5, 0.54)), beigeMat);
      crtBox.position.set(s.x, 1.03, s.z);
      const scr = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.42, 0.32)),
        track(new THREE.MeshBasicMaterial({ map: s.tex }))
      );
      scr.rotation.y = s.rot;
      scr.position.set(s.x + (s.rot > 0 ? 0.28 : -0.28), 1.05, s.z);
      ig.add(table, crtBox, scr);
    });

    // Bridge Era 2: Dual Amber/Green CRT Radar & Loran-C, Rotary Radio Phone, Analog Gauges & Thermos
    const bg = makeBridgeEraGroup();
    const bConsole = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.96, 0.95)), oakMat);
    bConsole.position.set(0, 0.48, 4.4);
    for (const [cx, tex] of [
      [-1.42, crtAmberTex],
      [1.42, crtGreenTex],
    ] as [number, THREE.CanvasTexture][]) {
      const crtHood = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.72, 0.72)), beigeMat);
      crtHood.position.set(cx, 1.24, 4.3);
      const crtFace = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.72, 0.52)),
        track(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }))
      );
      crtFace.position.set(cx, 1.24, 3.93);
      crtFace.rotation.y = Math.PI;
      bg.add(crtHood, crtFace);
    }
    for (let gi = 0; gi < 4; gi++) {
      const dial = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 14)), brassMat);
      dial.rotation.x = Math.PI / 2;
      dial.position.set(-0.62 + gi * 0.42, 1.18, 4.02);
      bg.add(dial);
    }
    const thermos = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.065, 0.26, 10)), redPaintMat);
    thermos.position.set(-2.1, 1.1, 4.2);
    const deskLamp2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.18, 0.2, 12)), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4 }));
    deskLamp2.position.set(2.1, 1.38, 4.2);
    const helm = buildShipHelm(oakMat, brassMat, track);
    helm.position.set(0.1, 0, 3.8);
    animWheels.push(helm.userData.wheelGrp);
    bg.add(bConsole, thermos, deskLamp2, helm);

    // ---- RICH PERIOD COMFORT & INSTRUMENTS (1970–1989 Oceanographic Research Bridge) ----
    const oliveRug2 = track(new THREE.MeshStandardMaterial({ color: 0x4d5d38, roughness: 0.94 }));
    const rustMat2 = track(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.8 }));
    const rug2 = new THREE.Mesh(track(new THREE.BoxGeometry(1.72, 0.022, 4.6)), oliveRug2);
    rug2.position.set(0, 0.012, 0.2);
    const rugTrim2 = new THREE.Mesh(track(new THREE.BoxGeometry(1.82, 0.016, 4.7)), rustMat2);
    rugTrim2.position.set(0, 0.008, 0.2);
    bg.add(rugTrim2, rug2);

    // Port oak chart desk with bathy-chart, rotary bakelite phone, reel-to-reel tape deck, cassette box & dividers
    const desk2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.85, 1.92)), oakMat);
    desk2.position.set(-2.3, 0.425, 0.35);
    const bathy2 = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.72, 1.05)),
      track(new THREE.MeshStandardMaterial({ map: crtAmberTex, roughness: 0.82 }))
    );
    bathy2.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    bathy2.position.set(-2.18, 0.865, 0.2);
    const phone2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.14, 0.24)), beigeMat);
    phone2.position.set(-2.46, 0.92, 0.95);
    const reelDeck2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.32, 0.44)), steelBedMat);
    reelDeck2.position.set(-2.5, 1.01, -0.35);
    for (const rz of [-0.46, -0.24]) {
      const sp2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 14)), ironBlackMat);
      sp2.rotation.z = Math.PI / 2;
      sp2.position.set(-2.34, 1.05, rz);
      bg.add(sp2);
    }
    const tapeBox2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.09, 0.26)), rustMat2);
    tapeBox2.position.set(-2.12, 0.895, 0.88);
    bg.add(desk2, bathy2, phone2, reelDeck2, tapeBox2);

    // Starboard retro orange swivel watch stool, tripod binoculars, yellow field notebooks & coiled orange line
    const stool2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.27, 0.27, 0.1, 18)), orangeMat);
    stool2.position.set(1.85, 0.6, 0.55);
    const stoolPed2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.08, 0.56, 12)), chromeRailMat);
    stoolPed2.position.set(1.85, 0.28, 0.55);
    const stoolRing2 = new THREE.Mesh(track(new THREE.TorusGeometry(0.23, 0.018, 8, 20)), chromeRailMat);
    stoolRing2.rotation.x = Math.PI / 2;
    stoolRing2.position.set(1.85, 0.24, 0.55);
    const sideTbl2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.82, 1.45)), oakMat);
    sideTbl2.position.set(2.52, 0.41, -1.2);
    const bookStack2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.12, 0.36)), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.78 }));
    bookStack2.position.set(2.48, 0.88, -1.05);
    const ropeCoil2 = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.048, 8, 18)), orangeMat);
    ropeCoil2.rotation.x = Math.PI / 2;
    ropeCoil2.position.set(2.38, 0.05, -2.55);
    for (let ti = 0; ti < 3; ti++) {
      const a = (ti * Math.PI * 2) / 3;
      const leg2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.015, 1.32, 8)), chromeRailMat);
      leg2.position.set(2.05 + Math.cos(a) * 0.2, 0.64, 2.55 + Math.sin(a) * 0.2);
      leg2.rotation.set(Math.sin(a) * 0.24, 0, -Math.cos(a) * 0.24);
      bg.add(leg2);
    }
    const bino2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.09, 0.28)), steelBedMat);
    bino2.position.set(2.05, 1.34, 2.55);
    bino2.rotation.y = 0.48;
    const bell2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.13, 0.2, 14)), brassMat);
    bell2.position.set(-1.38, 1.72, -4.16);
    const clk2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 16)), brassMat);
    clk2.rotation.x = Math.PI / 2;
    clk2.position.set(1.58, 1.84, -4.28);
    for (const ax of [-2.18, 2.18]) {
      const cur2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.068, 0.068, 1.15, 10)), rustMat2);
      cur2.rotation.z = Math.PI / 2;
      cur2.position.set(ax, 2.42, -4.26);
      bg.add(cur2);
    }
    bg.add(stool2, stoolPed2, stoolRing2, sideTbl2, bookStack2, ropeCoil2, bino2, bell2, clk2);

    // Crew Quarters Era 2: Retro Orange Bunks, Beige CRT TV & Cassette Boombox
    const qg = makeQuartersEraGroup();
    for (const qx of [-2.22, 2.22]) {
      const bunk = buildBunkBed(oakMat, mattressMat, pillowMat, duvetOrangeMat, track);
      bunk.position.set(qx, 0, 9.2);
      qg.add(bunk);
    }
    const messT = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.78, 1.0)), oakMat);
    messT.position.set(0, 0.39, 10.6);
    const boombox = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.24, 0.22)), steelBedMat);
    boombox.position.set(0.25, 0.9, 10.6);
    const pcBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.48, 0.52)), beigeMat);
    pcBox.position.set(-0.35, 1.02, 10.6);
    const pcScr = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.42, 0.32)),
      track(new THREE.MeshBasicMaterial({ map: crtGreenTex, side: THREE.DoubleSide }))
    );
    pcScr.position.set(-0.35, 1.04, 10.33);
    pcScr.rotation.y = Math.PI;
    qg.add(messT, boombox, pcBox, pcScr);
  }

  // =========================================================================
  // ERA 3: 1940–1969 Post-War Steel Cargo / ENIAC, Tape Reels & Analog Helm
  // =========================================================================
  {
    const g = makeEraGroup();
    const hull = buildHullMesh(31.5, 9.1, 3.8, 0.62, steelDarkMat, track);
    hull.position.y = -0.1;
    g.add(hull);
    const band = new THREE.Mesh(track(new THREE.BoxGeometry(9.35, 0.55, 24)), canvasCreamMat);
    band.position.set(0, -0.35, -0.5);
    const redBottom = new THREE.Mesh(track(new THREE.BoxGeometry(9.4, 0.72, 23)), crimsonWaterlineMat);
    redBottom.position.set(0, -1.78, -0.4);
    g.add(band, redBottom);
    for (const side of [-4.68, 4.68]) {
      for (let z = -9; z <= 9; z += 3) {
        const ph = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 12)), brassMat);
        ph.rotation.z = Math.PI / 2;
        ph.position.set(side, -1.1, z);
        g.add(ph);
      }
    }
    addDeckRailingsWithPortGate(g, canvasCreamMat, 1.05);
    const bridgeRoof = new THREE.Mesh(track(new THREE.BoxGeometry(7.0, 0.32, 10.6)), canvasCreamMat);
    bridgeRoof.position.set(0, 6.55, 0.2);
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.42, 6.2, 6)), steelDarkMat);
    mast.position.set(0, 9.6, 2.2);
    const bigRadar = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.85, 0.25)), chromeRailMat);
    bigRadar.position.set(0, 12.6, 2.2);
    animRadars.push(bigRadar);
    // Red smokestack mounted cleanly ABOVE the panoramic bridge roof so interior stays wide open!
    const funnelRed = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 1.35, 5.2, 18)), redPaintMat);
    funnelRed.position.set(0, 9.1, -2.0);
    funnelRed.rotation.x = -0.14;
    const funnelBand = new THREE.Mesh(track(new THREE.CylinderGeometry(1.06, 1.13, 1.2, 18)), ironBlackMat);
    funnelBand.position.set(0, 11.3, -2.3);
    funnelBand.rotation.x = -0.14;
    animSmokeStacks.push({ pos: new THREE.Vector3(0, 12.1, -2.42), eraIdx: 3 });
    for (const lx of [-3.9, 3.9]) {
      const boat = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.46, 3.3, 8, 16)), yachtWhiteMat);
      boat.rotation.x = Math.PI / 2;
      boat.scale.set(1.22, 1.0, 0.78);
      boat.position.set(lx, 4.08, -3.2);
      g.add(boat);
    }
    g.add(bridgeRoof, mast, bigRadar, funnelRed, funnelBand);

    // Era 3 Salon (1940–1969): Burgundy Tufted Leather Club Sofas, Mahogany Tables, Persian Rug, Banker Lamps & ENIAC!
    const ig = makeInteriorGroup();
    const oxbloodMat = track(new THREE.MeshStandardMaterial({ color: 0x5c1a20, roughness: 0.48, metalness: 0.08 }));
    const mahogMat = track(new THREE.MeshStandardMaterial({ color: 0x3b1f16, roughness: 0.45 }));
    const persianMat = track(new THREE.MeshStandardMaterial({ color: 0x6b1d24, roughness: 0.94 }));
    const bankerGreenMat = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.28, metalness: 0.2 }));

    for (const side of [-1, 1] as const) {
      ig.add(buildRoundedSofa(3.5, side, oxbloodMat, mahogMat, canvasCreamMat, track));
      const rug = new THREE.Mesh(track(new THREE.BoxGeometry(1.72, 0.018, 4.5)), persianMat);
      rug.position.set(side * 1.82, 0.012, -1.25);
      const mTbl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.33, 0.33, 0.06, 24)), mahogMat);
      mTbl.scale.set(0.95, 1, 2.15);
      mTbl.position.set(side * 1.38, 0.44, -1.25);
      for (const [lx, lz] of [[-0.18, -0.45], [0.18, -0.45], [-0.18, 0.45], [0.18, 0.45]]) {
        const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.022, 0.44, 10)), mahogMat);
        leg.position.set(side * 1.38 + lx, 0.22, -1.25 + lz);
        ig.add(leg);
      }
      // Green-shaded Art Deco banker lamp & logbook
      const bLampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.085, 0.24, 14)), brassMat);
      bLampBase.position.set(side * 1.38, 0.58, -1.62);
      const bShade = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.135, 0.1, 14)), bankerGreenMat);
      bShade.position.set(side * 1.38, 0.72, -1.62);
      const book = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.04, 0.22)), canvasCreamMat);
      book.position.set(side * 1.4, 0.49, -0.98);
      ig.add(rug, mTbl, bLampBase, bShade, book);
    }

    for (const mz of [-4.55, -3.55]) {
      const cab = new THREE.Mesh(track(new THREE.BoxGeometry(0.74, 2.2, 0.92)), steelDarkMat);
      cab.position.set(-2.24, 1.1, mz);
      ig.add(cab);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const hex = (r + c) % 3 === 0 ? 0xff4444 : (r + c) % 3 === 1 ? 0xffbb33 : 0x66ff66;
          const lm = track(new THREE.MeshBasicMaterial({ color: hex }));
          const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 6, 6)), lm);
          bulb.position.set(-1.86, 1.48 + r * 0.19, mz - 0.24 + c * 0.24);
          ig.add(bulb);
          animBlinkingLamps.push({ mat: lm, phase: r * 1.3 + c * 0.7 + mz, baseHex: hex });
        }
      }
      if (mz === -3.55) {
        for (const ry of [1.85, 1.15]) {
          const reel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 16)), brassMat);
          reel.rotation.z = Math.PI / 2;
          reel.position.set(-1.83, ry, mz + 0.12);
          const spoke = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.38, 0.07)), ironBlackMat);
          reel.add(spoke);
          ig.add(reel);
          animTapeReels.push(reel);
        }
      }
    }
    const punchDesk = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.82, 1.45)), steelDarkMat);
    punchDesk.position.set(2.26, 0.41, -4.25);
    const cardStack = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.2, 0.48)), canvasCreamMat);
    cardStack.position.set(2.22, 0.92, -4.35);
    ig.add(punchDesk, cardStack);
    const helm = buildShipHelm(oakMat, brassMat, track);
    helm.position.set(0, 0, 3.4);
    ig.add(helm);
    animWheels.push(helm.userData.wheelGrp);

    // Bridge Era 3: Riveted Steel Wheelhouse, Double Brass Telegraph, PPI Radar, Bakelite Radio & Speaking Tube
    const bg = makeBridgeEraGroup();
    const bHelm = buildShipHelm(steelDarkMat, brassMat, track);
    bHelm.position.set(0, 0, 3.8);
    animWheels.push(bHelm.userData.wheelGrp);
    const ppiBox = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.46, 1.25, 16)), steelDarkMat);
    ppiBox.position.set(-1.65, 0.62, 4.15);
    const ppiTex = track(
      createCrtScreenTexture('#041c0d', '#4ade80', ['RADAR PPI MK-II', 'RANGE: 24 NM', 'ECHO: BOUC. 045°', 'ENIAC LINK OK'])
    );
    const ppiScr = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.34, 16)),
      track(new THREE.MeshBasicMaterial({ map: ppiTex }))
    );
    ppiScr.position.set(-1.65, 1.27, 4.15);
    ppiScr.rotation.x = -Math.PI / 2;
    const chadPed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.16, 1.05, 10)), brassMat);
    chadPed.position.set(0.95, 0.52, 4.1);
    const chadHead = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 16)), brassMat);
    chadHead.rotation.z = Math.PI / 2;
    chadHead.position.set(0.95, 1.12, 4.1);
    const bakeliteRadio = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.44, 0.4)), ironBlackMat);
    bakeliteRadio.position.set(-2.22, 1.1, 3.25);
    const radioDesk = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.88, 0.65)), steelDarkMat);
    radioDesk.position.set(-2.22, 0.44, 3.25);
    const pipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 1.8, 10)), brassMat);
    pipe.position.set(1.65, 0.9, 4.15);
    const funnelBell = new THREE.Mesh(track(new THREE.ConeGeometry(0.18, 0.28, 12)), brassMat);
    funnelBell.rotation.x = Math.PI / 2;
    funnelBell.position.set(1.65, 1.72, 3.98);
    bg.add(bHelm, ppiBox, ppiScr, chadPed, chadHead, radioDesk, bakeliteRadio, pipe, funnelBell);

    // ---- RICH PERIOD COMFORT & INSTRUMENTS (1940–1969 Post-War Steel Cargo Bridge) ----
    const canvasRunner3 = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.96 }));
    const woolGrey3 = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 }));
    const rug3 = new THREE.Mesh(track(new THREE.BoxGeometry(1.7, 0.022, 4.6)), canvasRunner3);
    rug3.position.set(0, 0.012, 0.2);
    bg.add(rug3);

    // Expanded port radio & telegraph corner: Morse key, headphones, pigeonhole pad rack, clipboard & tin mug
    const morseBase3 = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.03, 0.28)), oakMat);
    morseBase3.position.set(-2.06, 0.9, 3.05);
    const morseKey3 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 10)), ironBlackMat);
    morseKey3.position.set(-2.06, 0.94, 2.98);
    const phoneRack3 = new THREE.Mesh(track(new THREE.TorusGeometry(0.095, 0.016, 8, 16, Math.PI)), ironBlackMat);
    phoneRack3.position.set(-2.12, 0.95, 3.45);
    const sideDesk3 = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.84, 1.5)), steelDarkMat);
    sideDesk3.position.set(-2.34, 0.42, 0.45);
    const padRack3 = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.42, 0.72)), oakMat);
    padRack3.position.set(-2.6, 1.05, 0.35);
    const clipBoard3 = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.025, 0.38)), oakMat);
    clipBoard3.position.set(-2.12, 0.855, 0.52);
    const tinMug3 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.038, 0.1, 10)), chromeRailMat);
    tinMug3.position.set(-2.06, 0.89, 0.05);
    const lamp3 = new THREE.Mesh(track(new THREE.ConeGeometry(0.14, 0.14, 12)), steelDarkMat);
    lamp3.position.set(-2.3, 1.24, 0.88);
    const lampGlow3 = new THREE.Mesh(track(new THREE.SphereGeometry(0.05, 10, 8)), amberGlowMat);
    lampGlow3.position.set(-2.3, 1.18, 0.88);
    bg.add(morseBase3, morseKey3, phoneRack3, sideDesk3, padRack3, clipBoard3, tinMug3, lamp3, lampGlow3);

    // Starboard enameled cast-iron heater stove with flue, signal flag locker & brass speaking trumpet
    const stove3 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.32, 0.86, 16)), ironBlackMat);
    stove3.position.set(2.38, 0.43, -2.55);
    const ember3 = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.14, 0.06)), amberGlowMat);
    ember3.position.set(2.08, 0.42, -2.55);
    ember3.rotation.y = Math.PI / 2;
    const flue3 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.09, 1.95, 10)), ironBlackMat);
    flue3.position.set(2.38, 1.82, -2.55);
    const locker3 = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 1.05, 1.3)), steelDarkMat);
    locker3.position.set(2.58, 0.525, -0.75);
    const flagColors3 = [0xdc2626, 0xfbbf24, 0x1d4ed8, 0xf8fafc];
    for (let fi = 0; fi < flagColors3.length; fi++) {
      const fRoll3 = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.04, 0.04, 0.56, 8)),
        track(new THREE.MeshStandardMaterial({ color: flagColors3[fi], roughness: 0.9 }))
      );
      fRoll3.position.set(2.56, 1.32, -1.15 + fi * 0.16);
      bg.add(fRoll3);
    }
    const bell3 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.14, 0.22, 16)), brassMat);
    bell3.position.set(-1.38, 1.72, -4.16);
    const lanyard3 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8)), ropeMat);
    lanyard3.position.set(-1.38, 1.44, -4.16);
    const oilCoat3 = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.95, 0.18)), new THREE.MeshStandardMaterial({ color: 0x3f4a3c, roughness: 0.85 }));
    oilCoat3.position.set(-2.72, 1.38, -2.4);
    for (const ax of [-2.18, 2.18]) {
      const val3 = new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 0.18, 0.08)), woolGrey3);
      val3.position.set(ax, 2.42, -4.26);
      bg.add(val3);
    }
    bg.add(stove3, ember3, flue3, locker3, bell3, lanyard3, oilCoat3);

    // Crew Quarters Era 3: Navy Iron Cots, Olive Wool Blankets, Punch-Card Shelf & Coffee Pot
    const qg = makeQuartersEraGroup();
    for (const qx of [-2.22, 2.22]) {
      const bunk = buildBunkBed(steelBedMat, mattressMat, pillowMat, duvetOliveMat, track);
      bunk.position.set(qx, 0, 9.2);
      qg.add(bunk);
    }
    const messT = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.78, 1.0)), steelDarkMat);
    messT.position.set(0, 0.39, 10.6);
    const coffeePot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.14, 0.28, 10)), chromeRailMat);
    coffeePot.position.set(0.3, 0.92, 10.55);
    const cardBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.24, 0.6)), canvasCreamMat);
    cardBox.position.set(-0.25, 0.9, 10.65);
    qg.add(messT, coffeePot, cardBox);
  }

  // =========================================================================
  // ERA 4: 1830–1939 Riveted Steam Paddleboat / Brass Gears & Gas Wheelhouse
  // =========================================================================
  {
    const g = makeEraGroup();
    const hull = buildHullMesh(32, 9.2, 3.6, 0.65, ironBlackMat, track);
    hull.position.y = -0.15;
    g.add(hull);
    const copper = new THREE.Mesh(track(new THREE.BoxGeometry(9.3, 0.6, 22)), copperMat);
    copper.position.set(0, -1.7, 0);
    g.add(copper);
    addDeckRailingsWithPortGate(g, oakMat, 1.0);
    for (const px of [-5.2, 5.2]) {
      const wheelGroup = new THREE.Mesh(track(new THREE.TorusGeometry(2.75, 0.16, 8, 18)), redPaintMat);
      wheelGroup.rotation.y = Math.PI / 2;
      wheelGroup.position.set(px, -0.35, -0.5);
      for (let b = 0; b < 10; b++) {
        const ang = (b / 10) * Math.PI * 2;
        const spoke = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.22, 5.5)), redPaintMat);
        spoke.rotation.x = ang;
        const paddle = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.52, 0.14)), oakMat);
        paddle.position.set(0, Math.sin(ang) * 2.65, Math.cos(ang) * 2.65);
        paddle.rotation.x = -ang;
        wheelGroup.add(spoke, paddle);
      }
      g.add(wheelGroup);
      animPaddleWheels.push(wheelGroup);
    }
    // Tall steam funnels rising cleanly ABOVE the bridge roof so interior remains walkable!
    for (const fz of [1.2, -2.6]) {
      const st = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.58, 7.6, 14)), ironBlackMat);
      st.position.set(0, 10.2, fz);
      const rim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.56, 0.52, 0.35, 14)), redPaintMat);
      rim.position.set(0, 14.0, fz);
      g.add(st, rim);
      animSmokeStacks.push({ pos: new THREE.Vector3(0, 14.5, fz), eraIdx: 4 });
    }
    const bowsprit = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.26, 9.2, 8)), oakMat);
    bowsprit.rotation.x = Math.PI * 0.43;
    bowsprit.position.set(0, 2.2, 18.5);
    const jibShape = new THREE.Shape();
    jibShape.moveTo(0, 0);
    jibShape.lineTo(0, 8.5);
    jibShape.lineTo(7.2, 0);
    jibShape.closePath();
    const jibGeo = track(new THREE.ShapeGeometry(jibShape));
    jibGeo.rotateY(-Math.PI / 2);
    const jib = new THREE.Mesh(jibGeo, canvasCreamMat);
    jib.position.set(0, 1.8, 13.5);
    g.add(bowsprit, jib);

    // Era 4 Salon (1830–1939): Victorian Velvet Chesterfield Banquettes, Brass Parlor Tables, Oil Lamps & Gears!
    const ig = makeInteriorGroup();
    const vicGreenMat = track(new THREE.MeshStandardMaterial({ color: 0x1b4332, roughness: 0.88 }));
    const vicBurgMat = track(new THREE.MeshStandardMaterial({ color: 0x6b212a, roughness: 0.86 }));
    const orientalRugMat = track(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.96 }));
    for (const side of [-1, 1] as const) {
      const mat = side < 0 ? vicGreenMat : vicBurgMat;
      ig.add(buildRoundedSofa(3.4, side, mat, oakMat, goldMat, track));
      const rug = new THREE.Mesh(track(new THREE.BoxGeometry(1.72, 0.02, 4.4)), orientalRugMat);
      rug.position.set(side * 1.82, 0.012, -1.25);
      const pTbl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 24)), oakMat);
      pTbl.scale.set(1, 1, 2.0);
      pTbl.position.set(side * 1.38, 0.44, -1.25);
      const pPed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.22, 0.44, 16)), brassMat);
      pPed.position.set(side * 1.38, 0.22, -1.25);
      const oilLamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.12, 14, 12)), amberGlowMat);
      oilLamp.position.set(side * 1.38, 0.64, -1.25);
      ig.add(rug, pTbl, pPed, oilLamp);
    }

    const baseFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.85, 1.55)), ironBlackMat);
    baseFrame.position.set(-2.22, 0.42, -4.3);
    ig.add(baseFrame);
    const g1 = makeGearMesh(0.46, 0.12, 12, brassMat, track);
    g1.rotation.y = Math.PI / 2;
    g1.position.set(-1.82, 1.28, -4.55);
    const g2 = makeGearMesh(0.34, 0.12, 9, copperMat, track);
    g2.rotation.y = Math.PI / 2;
    g2.position.set(-1.82, 1.28, -3.88);
    const g3 = makeGearMesh(0.26, 0.12, 8, brassMat, track);
    g3.rotation.y = Math.PI / 2;
    g3.position.set(-1.82, 1.82, -4.22);
    ig.add(g1, g2, g3);
    animGears.push({ mesh: g1, speed: 0.7 }, { mesh: g2, speed: -0.95 }, { mesh: g3, speed: 1.25 });

    for (let i = 0; i < 3; i++) {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.12, 1.15, 12)), brassMat);
      col.position.set(2.24, 1.08, -4.75 + i * 0.56);
      ig.add(col);
    }
    const gDesk = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.65, 1.55)), oakMat);
    gDesk.position.set(2.24, 0.32, -4.25);
    ig.add(gDesk);
    for (const lz of [-2.8, 1.0]) {
      const globe = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 12, 10)), amberGlowMat);
      globe.position.set(0, 2.8, lz);
      ig.add(globe);
    }
    const helm = buildShipHelm(oakMat, brassMat, track);
    helm.position.set(0, 0, 3.4);
    ig.add(helm);
    animWheels.push(helm.userData.wheelGrp);

    // Bridge Era 4: Twin Brass Chadburn Telegraphs, Gas Gimbal Lanterns, Steam Gauges, Bell & Mahogany Chart Desk
    const bg = makeBridgeEraGroup();
    const bHelm = buildShipHelm(oakMat, brassMat, track);
    bHelm.position.set(0, 0, 3.85);
    animWheels.push(bHelm.userData.wheelGrp);
    for (const tx of [-0.88, 0.88]) {
      const tPed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.16, 1.05, 10)), brassMat);
      tPed.position.set(tx, 0.52, 4.18);
      const tDial = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16)), brassMat);
      tDial.rotation.z = Math.PI / 2;
      tDial.position.set(tx, 1.12, 4.18);
      bg.add(tPed, tDial);
    }
    const chartDesk = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.9, 0.82)), oakMat);
    chartDesk.position.set(-1.92, 0.45, 3.65);
    const gasLamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 10, 8)), amberGlowMat);
    gasLamp.position.set(-1.92, 1.15, 3.65);
    for (let pi = 0; pi < 3; pi++) {
      const pressureDial = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 16)), brassMat);
      pressureDial.rotation.x = Math.PI / 2;
      pressureDial.position.set(1.45 + (pi - 1) * 0.42, 1.28, 4.18);
      bg.add(pressureDial);
    }
    const bell = new THREE.Mesh(track(new THREE.ConeGeometry(0.14, 0.22, 12)), brassMat);
    bell.position.set(1.35, 2.25, -4.18);
    bg.add(bHelm, chartDesk, gasLamp, bell);

    // ---- RICH PERIOD COMFORT & INSTRUMENTS (1830–1939 Riveted Steam Paddleboat Bridge) ----
    const burgMat4 = track(new THREE.MeshStandardMaterial({ color: 0x5f1320, roughness: 0.82 }));
    const emeraldMat4 = track(new THREE.MeshStandardMaterial({ color: 0x0f5132, roughness: 0.68 }));
    const brassTrim4 = track(new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.32, metalness: 0.82 }));
    const rug4 = new THREE.Mesh(track(new THREE.BoxGeometry(1.74, 0.022, 4.7)), burgMat4);
    rug4.position.set(0, 0.012, 0.18);
    const rugBorder4 = new THREE.Mesh(track(new THREE.BoxGeometry(1.84, 0.016, 4.82)), brassTrim4);
    rugBorder4.position.set(0, 0.008, 0.18);
    bg.add(rugBorder4, rug4);

    // Port mahogany chart desk details: coastal map, open sextant case, logbook, inkwell, quill & rolled maps
    const steamChartTex = track(new THREE.CanvasTexture(createHistoricChartScreenTexture()));
    steamChartTex.colorSpace = THREE.SRGBColorSpace;
    const chart4 = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.68, 1.05)),
      track(new THREE.MeshStandardMaterial({ map: steamChartTex, roughness: 0.8 }))
    );
    chart4.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    chart4.position.set(-1.92, 0.91, 3.65);
    const deskSide4 = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.84, 1.6)), oakMat);
    deskSide4.position.set(-2.32, 0.42, 0.35);
    const sexBox4 = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.14, 0.34)), burgMat4);
    sexBox4.position.set(-2.22, 0.91, 0.65);
    const log4 = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.04, 0.42)), burgMat4);
    log4.position.set(-2.18, 0.86, 0.08);
    const quill4 = new THREE.Mesh(track(new THREE.ConeGeometry(0.016, 0.22, 6)), canvasCreamMat);
    quill4.position.set(-2.35, 0.98, 0.08);
    quill4.rotation.z = 0.28;
    const rad4 = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.72, 1.2)), ironBlackMat);
    rad4.position.set(-2.65, 0.36, -2.55);
    const pipe4 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 10)), copperMat);
    pipe4.position.set(-2.65, 1.4, -3.12);
    bg.add(chart4, deskSide4, sexBox4, log4, quill4, rad4, pipe4);

    // Starboard tufted emerald-green leather captain's chair, side tea tray, hourglass & brass lanterns
    const chPed4 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.22, 0.56, 12)), oakMat);
    chPed4.position.set(1.92, 0.28, 0.55);
    const chSeat4 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.3, 0.28, 0.11, 18)), emeraldMat4);
    chSeat4.position.set(1.92, 0.6, 0.55);
    const chBack4 = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.31, 0.3, 0.5, 16, 1, true, Math.PI * 0.58, Math.PI * 0.84)),
      track(new THREE.MeshStandardMaterial({ color: 0x0f5132, roughness: 0.65, side: THREE.DoubleSide }))
    );
    chBack4.position.set(1.92, 0.86, 0.55);
    const shelf4 = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.84, 1.4)), oakMat);
    shelf4.position.set(2.54, 0.42, -1.4);
    const teapot4 = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 12, 10)), copperMat);
    teapot4.position.set(2.5, 0.94, -1.2);
    const hg4 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 10)), brassMat);
    hg4.position.set(2.52, 0.95, -1.68);
    for (const lx of [-1.42, 1.42]) {
      const ch4 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 8)), brassMat);
      ch4.position.set(lx, 2.7, 2.2);
      const lan4 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.13, 0.26, 12)), amberGlowMat);
      lan4.position.set(lx, 2.38, 2.2);
      bg.add(ch4, lan4);
    }
    const lanyard4 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8)), ropeMat);
    lanyard4.position.set(1.35, 1.98, -4.18);
    for (const ax of [-2.18, 2.18]) {
      const val4 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.072, 1.15, 10)), emeraldMat4);
      val4.rotation.z = Math.PI / 2;
      val4.position.set(ax, 2.42, -4.26);
      bg.add(val4);
    }
    bg.add(chPed4, chSeat4, chBack4, shelf4, teapot4, hg4, lanyard4);

    // Crew Quarters Era 4: Riveted Iron Berths, Wood Sea Chests & Cast-Iron Stove
    const qg = makeQuartersEraGroup();
    for (const qx of [-2.22, 2.22]) {
      const bunk = buildBunkBed(ironBlackMat, mattressMat, pillowMat, duvetBurgundyMat, track);
      bunk.position.set(qx, 0, 9.2);
      qg.add(bunk);
      const chest = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.56, 0.96)), oakMat);
      chest.position.set(qx, 0.28, 11.4);
      qg.add(chest);
    }
    const stove = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.36, 0.88, 12)), ironBlackMat);
    stove.position.set(0, 0.44, 11.8);
    const stoveGlow = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.16, 0.08)), amberGlowMat);
    stoveGlow.position.set(0, 0.35, 11.46);
    const messT = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.78, 0.95)), oakMat);
    messT.position.set(0, 0.39, 9.9);
    qg.add(stove, stoveGlow, messT);
  }

  // =========================================================================
  // ERA 5: 1642–1829 MAJESTIC MULTI-TIERED TALL SAILING SHIP & WOOD WHEELHOUSE!
  // (Closely inspired by ship-8194265_640_eeeaa058.jpg & Gemini_Generated_Image_6fb07d66b0de5a23!)
  // =========================================================================
  {
    const g = makeEraGroup();
    // Deep navy-ebony sculpted hull + crisp crimson lower waterline!
    const hull = buildHullMesh(34, 9.8, 4.0, 0.56, navyHullMat, track);
    hull.position.y = -0.05;
    const redWaterline = new THREE.Mesh(track(new THREE.BoxGeometry(10.0, 0.72, 26.5)), crimsonWaterlineMat);
    redWaterline.position.set(0, -1.75, -0.3);
    // Gilded brass scrollwork trim & double row of circular portholes/gunports
    const trim = new THREE.Mesh(track(new THREE.BoxGeometry(10.05, 0.28, 26)), goldMat);
    trim.position.set(0, 0.15, -0.4);
    g.add(hull, redWaterline, trim);
    for (const sx of [-4.96, 4.96]) {
      for (let pz = -10.5; pz <= 10.5; pz += 2.6) {
        const gp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10)), goldMat);
        gp.rotation.z = Math.PI / 2;
        gp.position.set(sx, -0.58, pz);
        g.add(gp);
      }
    }
    const castle = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 2.8, 4.8)), navyHullMat);
    castle.position.set(0, 1.75, -12.6);
    const sternArch = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 1.6, 0.32)), goldMat);
    sternArch.position.set(0, 2.1, -15.1);
    g.add(castle, sternArch);
    for (const lx of [-2.4, 0, 2.4]) {
      const lan = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.72, 0.45)), amberGlowMat);
      lan.position.set(lx, 3.65, -14.8);
      g.add(lan);
    }
    addDeckRailingsWithPortGate(g, oakMat, 1.05);

    // 3 Tall Tapered Masts placed cleanly outside/in bulkhead walls so interiors stay walkable!
    const mastConfigs = [
      {
        z: 13.4,
        h: 22.5,
        tiers: [
          { y: 6.8, sh: 4.1, sw: 10.8 },
          { y: 11.4, sh: 3.6, sw: 9.2 },
          { y: 15.4, sh: 3.1, sw: 7.4 },
          { y: 18.9, sh: 2.5, sw: 5.6 },
        ],
      },
      {
        z: 5.8,
        h: 27.5,
        tiers: [
          { y: 7.4, sh: 4.4, sw: 12.6 },
          { y: 12.2, sh: 4.0, sw: 11.0 },
          { y: 16.6, sh: 3.5, sw: 9.0 },
          { y: 20.6, sh: 3.0, sw: 7.2 },
          { y: 24.0, sh: 2.4, sw: 5.4 },
        ],
      },
      {
        z: -11.4,
        h: 20.5,
        tiers: [
          { y: 7.4, sh: 3.8, sw: 9.0 },
          { y: 11.6, sh: 3.3, sw: 7.4 },
          { y: 15.4, sh: 2.8, sw: 5.6 },
        ],
      },
    ];
    mastConfigs.forEach((mc) => {
      const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.34, mc.h, 12)), oakMat);
      mast.position.set(0, mc.h / 2 + 1.8, mc.z);
      g.add(mast);

      // Rope shroud ratline ladders climbing BOTH sides of each mast!
      g.add(
        buildRatlineShroud(-4.1, mc.z, mc.h * 0.56 + 1.8, ropeMat, track),
        buildRatlineShroud(4.1, mc.z, mc.h * 0.56 + 1.8, ropeMat, track)
      );

      mc.tiers.forEach((sl, ti) => {
        const yard = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.11, sl.sw + 1.1, 10)), oakMat);
        yard.rotation.z = Math.PI / 2;
        yard.position.set(0, sl.y + sl.sh / 2, mc.z + 0.35);
        const sailGeo = track(new THREE.PlaneGeometry(sl.sw, sl.sh, 12, 8));
        const posArr = sailGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < posArr.count; i++) {
          const vx = posArr.getX(i);
          const vy = posArr.getY(i);
          const belly =
            Math.cos((vx / (sl.sw * 0.54)) * Math.PI * 0.48) *
            Math.cos((vy / (sl.sh * 0.54)) * Math.PI * 0.48) *
            1.45;
          posArr.setZ(i, belly);
        }
        sailGeo.computeVertexNormals();
        // Proud Occitan Cross (Croix occitane) on the frigate's square sails!
        const sail = new THREE.Mesh(sailGeo, ti === 0 ? frigateOccitanSailMat : frigateOccitanSailMat);
        sail.position.set(0, sl.y, mc.z + 0.42);
        g.add(yard, sail);
      });
    });

    // Long angled bowsprit & jibboom + crisp triangular jib sails + diagonal forestays!
    const bowsprit = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.34, 13.8, 10)), oakMat);
    bowsprit.rotation.x = Math.PI * 0.39;
    bowsprit.position.set(0, 3.3, 20.6);
    g.add(bowsprit);
    const stay1 = new THREE.LineCurve3(new THREE.Vector3(0, 5.4, 26.2), new THREE.Vector3(0, 20.8, 9.2));
    const stay2 = new THREE.LineCurve3(new THREE.Vector3(0, 3.6, 21.8), new THREE.Vector3(0, 15.6, 9.2));
    g.add(
      new THREE.Mesh(track(new THREE.TubeGeometry(stay1, 1, 0.04, 5, false)), ropeMat),
      new THREE.Mesh(track(new THREE.TubeGeometry(stay2, 1, 0.04, 5, false)), ropeMat)
    );
    const jibShape = new THREE.Shape();
    jibShape.moveTo(0, 0);
    jibShape.lineTo(0, 10.5);
    jibShape.lineTo(12.2, 0);
    jibShape.closePath();
    const jibGeo = track(new THREE.ShapeGeometry(jibShape));
    jibGeo.rotateY(-Math.PI / 2);
    const jib = new THREE.Mesh(jibGeo, canvasCreamMat);
    jib.position.set(0, 3.2, 11.2);
    const pennant = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 1.15, 4.2)), redPaintMat);
    pennant.position.set(0, 29.5, -2.6);
    g.add(jib, pennant);

    // Era 5 Salon (1642–1829): Rounded Carved Oak & Crimson-Brocade Settles, Low Map Tables, Wool Rugs & Pascaline!
    const ig = makeInteriorGroup();
    const brocadeMat = track(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.88 }));
    const woolRugMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.98 }));
    for (const side of [-1, 1] as const) {
      ig.add(buildRoundedSofa(3.3, side, brocadeMat, oakMat, goldMat, track));
      const rug = new THREE.Mesh(track(new THREE.BoxGeometry(1.7, 0.02, 4.3)), woolRugMat);
      rug.position.set(side * 1.82, 0.012, -1.25);
      const tbl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 22)), oakMat);
      tbl.scale.set(0.95, 1, 2.1);
      tbl.position.set(side * 1.38, 0.46, -1.25);
      const tPed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.2, 0.44, 14)), oakMat);
      tPed.position.set(side * 1.38, 0.22, -1.25);
      const candle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.044, 0.22, 12)), amberGlowMat);
      candle.position.set(side * 1.38, 0.59, -1.55);
      const tankard = new THREE.Mesh(track(new THREE.CylinderGeometry(0.052, 0.044, 0.14, 12)), brassMat);
      tankard.position.set(side * 1.36, 0.55, -0.96);
      ig.add(rug, tbl, tPed, candle, tankard);
    }

    const helm = buildShipHelm(oakMat, brassMat, track);
    helm.position.set(0, 0, 3.4);
    ig.add(helm);
    animWheels.push(helm.userData.wheelGrp);

    const table = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.78, 1.55)), oakMat);
    table.position.set(-2.22, 0.39, -4.25);
    const pascaline = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.15, 0.86)), brassMat);
    pascaline.position.set(-2.18, 0.86, -4.25);
    const lantern = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.18, 0.34, 14)), amberGlowMat);
    lantern.position.set(-2.18, 1.0, -4.75);
    ig.add(table, pascaline, lantern);

    // Bridge Era 5 (1642–1829): CURVED VARNISHED-OAK WHEELHOUSE closely matching the attached photo!
    const bg = makeBridgeEraGroup();
    const darkOakMat = track(new THREE.MeshStandardMaterial({ color: 0x4b2a14, roughness: 0.42, metalness: 0.06 }));
    const warmOakMat = track(new THREE.MeshStandardMaterial({ color: 0x6f4020, roughness: 0.38, metalness: 0.05 }));
    const wheelhouseGlassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xdbeeff,
        transparent: true,
        opacity: 0.2,
        roughness: 0.08,
        metalness: 0.28,
        side: THREE.DoubleSide,
      })
    );
    const deckFloorMat = track(new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.82 }));
    const chartScrTex = track(new THREE.CanvasTexture(createHistoricChartScreenTexture()));
    chartScrTex.colorSpace = THREE.SRGBColorSpace;
    const dialCompassTex = track(new THREE.CanvasTexture(createBrassDialTexture('compass')));
    dialCompassTex.colorSpace = THREE.SRGBColorSpace;
    const dialPressTex = track(new THREE.CanvasTexture(createBrassDialTexture('pressure')));
    dialPressTex.colorSpace = THREE.SRGBColorSpace;

    // 1) Open aft balcony deck floor (y = 0, z = -7.25 .. -4.4) & curved brass-capped oak railings
    const aftBalcony = new THREE.Mesh(track(new THREE.BoxGeometry(6.6, 0.12, 3.0)), deckFloorMat);
    aftBalcony.position.set(0, -0.06, -5.85);
    bg.add(aftBalcony);
    for (const sx of [-3.15, 3.15]) {
      const rTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 10)), darkOakMat);
      rTop.rotation.x = Math.PI / 2;
      rTop.position.set(sx, 1.0, -5.85);
      bg.add(rTop);
    }
    const aftLeftTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 4.6, 10)), darkOakMat);
    aftLeftTop.rotation.z = Math.PI / 2;
    aftLeftTop.position.set(-0.85, 1.0, -7.25);
    bg.add(aftLeftTop);

    // 2) Smooth curved bowed-front wheelhouse floor & vaulted oak-beam ceiling
    const whShape = new THREE.Shape();
    whShape.moveTo(-3.12, -4.45);
    whShape.lineTo(-3.12, 2.75);
    whShape.quadraticCurveTo(-3.12, 5.15, 0, 5.42);
    whShape.quadraticCurveTo(3.12, 5.15, 3.12, 2.75);
    whShape.lineTo(3.12, -4.45);
    whShape.closePath();
    const whFloorGeo = track(new THREE.ExtrudeGeometry(whShape, { depth: 0.14, curveSegments: 24, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 3 }));
    whFloorGeo.rotateX(Math.PI / 2);
    const whFloor = new THREE.Mesh(whFloorGeo, deckFloorMat);
    whFloor.position.set(0, 0.02, 0);
    bg.add(whFloor);

    const whRoofGeo = track(new THREE.ExtrudeGeometry(whShape, { depth: 0.24, curveSegments: 24, bevelEnabled: true, bevelSize: 0.22, bevelThickness: 0.14, bevelSegments: 4 }));
    whRoofGeo.rotateX(Math.PI / 2);
    const whRoof = new THREE.Mesh(whRoofGeo, darkOakMat);
    whRoof.position.set(0, 2.98, 0);
    bg.add(whRoof);

    // Curved brass cornice trim around overhanging wheelhouse roof
    for (const cy of [2.8, 3.04]) {
      const corniceCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.26, cy, 2.75),
        new THREE.Vector3(-2.65, cy, 4.45),
        new THREE.Vector3(-1.35, cy, 5.25),
        new THREE.Vector3(0, cy, 5.52),
        new THREE.Vector3(1.35, cy, 5.25),
        new THREE.Vector3(2.65, cy, 4.45),
        new THREE.Vector3(3.26, cy, 2.75),
      ]);
      bg.add(new THREE.Mesh(track(new THREE.TubeGeometry(corniceCurve, 32, 0.048, 8, false)), darkOakMat));
    }

    // Exposed varnished oak ceiling beams across interior
    for (const bz of [-3.4, -1.6, 0.2, 2.0, 3.6]) {
      const beam = new THREE.Mesh(track(new THREE.BoxGeometry(bz > 3 ? 5.2 : 6.0, 0.16, 0.18)), darkOakMat);
      beam.position.set(0, 2.74, bz);
      bg.add(beam);
    }

    // 3) Curved bowed-front lower wainscoted wall, thick rounded corner mullions, arched multi-pane windows & brass rails!
    const frontArcPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 6; i++) {
      const ang = Math.PI - (i / 6) * Math.PI; // port (-3.05, 2.8) -> bow (0, 5.32) -> stbd (3.05, 2.8)
      frontArcPts.push(new THREE.Vector3(Math.cos(ang) * 3.05, 0, 2.8 + Math.sin(ang) * 2.52));
    }
    for (let i = 0; i < frontArcPts.length - 1; i++) {
      const p0 = frontArcPts[i];
      const p1 = frontArcPts[i + 1];
      const mid = p0.clone().add(p1).multiplyScalar(0.5);
      const len = p0.distanceTo(p1);
      const angY = Math.atan2(p1.x - p0.x, p1.z - p0.z);

      // Paneled lower oak knee wall
      const panel = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.06, len + 0.08)), warmOakMat);
      panel.position.set(mid.x, 0.53, mid.z);
      panel.rotation.y = angY;
      const trimCap = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.09, len + 0.12)), darkOakMat);
      trimCap.position.set(mid.x, 1.06, mid.z);
      trimCap.rotation.y = angY;
      // Clear glossy window pane + arched timber upper lintel
      const glass = new THREE.Mesh(track(new THREE.PlaneGeometry(len, 1.48)), wheelhouseGlassMat);
      glass.position.set(mid.x, 1.82, mid.z);
      glass.rotation.y = angY + Math.PI / 2;
      const lintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.24, len + 0.1)), darkOakMat);
      lintel.position.set(mid.x, 2.66, mid.z);
      lintel.rotation.y = angY;
      bg.add(panel, trimCap, glass, lintel);
    }
    // Smooth continuous curved exterior brass grab rail wrapping around the entire bowed front!
    const bowBrassCurve = new THREE.CatmullRomCurve3(
      frontArcPts.map((pt) => new THREE.Vector3(pt.x * 1.055, 0.96, pt.z + 0.08))
    );
    bg.add(new THREE.Mesh(track(new THREE.TubeGeometry(bowBrassCurve, 32, 0.028, 10, false)), brassMat));
    // Rounded vertical timber pillars at every bow mullion
    frontArcPts.forEach((pt, idx) => {
      const pil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 2.82, 12)), darkOakMat);
      pil.position.set(pt.x, 1.41, pt.z);
      bg.add(pil);
      // Small brass marine barometer/clock above front windows (matching photo!)
      if (idx === 2 || idx === 3 || idx === 4) {
        const clk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 16)), brassMat);
        clk.rotation.x = Math.PI / 2;
        clk.position.set(pt.x * 0.93, 2.46, pt.z - 0.12);
        const clkFace = new THREE.Mesh(
          track(new THREE.CircleGeometry(0.095, 16)),
          track(new THREE.MeshBasicMaterial({ map: idx === 3 ? dialCompassTex : dialPressTex }))
        );
        clkFace.rotation.y = Math.PI;
        clkFace.position.set(pt.x * 0.93, 2.46, pt.z - 0.15);
        bg.add(clk, clkFace);
      }
    });

    // Side paneled walls with multi-pane windows & open starboard hinged door
    for (const sx of [-3.05, 3.05]) {
      const sidePanel = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 1.06, 7.2)), warmOakMat);
      sidePanel.position.set(sx, 0.53, -0.8);
      const sideSill = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.09, 7.28)), darkOakMat);
      sideSill.position.set(sx, 1.06, -0.8);
      const sideGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(5.6, 1.48)), wheelhouseGlassMat);
      sideGlass.rotation.y = Math.PI / 2;
      sideGlass.position.set(sx, 1.82, -0.2);
      const sideTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.24, 7.25)), darkOakMat);
      sideTop.position.set(sx, 2.66, -0.8);
      const extBrassRail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 6.8, 8)), brassMat);
      extBrassRail.rotation.x = Math.PI / 2;
      extBrassRail.position.set(sx < 0 ? sx - 0.14 : sx + 0.14, 0.96, -0.8);
      bg.add(sidePanel, sideSill, sideGlass, sideTop, extBrassRail);
      for (const pz of [-4.4, -2.5, -0.4, 1.4]) {
        const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.1, 2.82, 12)), darkOakMat);
        post.position.set(sx, 1.41, pz);
        bg.add(post);
      }
    }
    // Aft paneled bulkhead with wide open doorway [-1.25, 1.25] + open hinged timber door leaf
    for (const ax of [-2.18, 2.18]) {
      const aWall = new THREE.Mesh(track(new THREE.BoxGeometry(1.85, 2.8, 0.2)), darkOakMat);
      aWall.position.set(ax, 1.4, -4.4);
      const aWin = new THREE.Mesh(track(new THREE.PlaneGeometry(0.95, 1.1)), wheelhouseGlassMat);
      aWin.position.set(ax, 1.82, -4.52);
      bg.add(aWall, aWin);
    }
    const openDoor = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 2.45, 1.05)), warmOakMat);
    openDoor.position.set(1.38, 1.22, -4.92);
    openDoor.rotation.y = 0.28;
    const doorKnob = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 10, 8)), brassMat);
    doorKnob.position.set(1.48, 1.05, -5.25);
    bg.add(openDoor, doorKnob);

    // 4) HERO CENTERPIECE CONSOLE (matching the photo exactly!)
    const consoleBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.15, 0.96, 0.88)), darkOakMat);
    consoleBody.position.set(0, 0.48, 4.18);
    // Raised warm paneled cabinet doors & brass knobs on front
    for (const dx of [-0.52, 0.52]) {
      const door = new THREE.Mesh(track(new THREE.BoxGeometry(0.86, 0.72, 0.05)), warmOakMat);
      door.position.set(dx, 0.45, 3.72);
      const knob = new THREE.Mesh(track(new THREE.SphereGeometry(0.032, 10, 8)), brassMat);
      knob.position.set(dx < 0 ? dx + 0.3 : dx - 0.3, 0.48, 3.68);
      bg.add(door, knob);
    }
    // Slanted upper instrument dash housing (slopes upward cleanly toward the helmsman!)
    const dashTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.22, 0.58, 0.74)), warmOakMat);
    dashTop.position.set(0, 1.18, 4.24);
    dashTop.rotation.x = 0.28;
    bg.add(consoleBody, dashTop);

    // Central recessed backlit brass-framed nautical chart screen!
    const scrBezel = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 0.54, 0.08)), brassMat);
    scrBezel.position.set(0, 1.21, 3.86);
    scrBezel.rotation.x = 0.28;
    const scrPane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.76, 0.44)),
      track(new THREE.MeshBasicMaterial({ map: chartScrTex, side: THREE.DoubleSide }))
    );
    scrPane.position.set(0, 1.22, 3.805);
    scrPane.rotation.set(-0.28, Math.PI, 0);
    bg.add(scrBezel, scrPane);

    // Flanking large circular brass-bezel analog compass & pressure gauges!
    for (const [gx, tex] of [[-0.72, dialCompassTex], [0.72, dialPressTex]] as [number, THREE.CanvasTexture][]) {
      const bezel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.22, 0.09, 24)), brassMat);
      bezel.rotation.x = Math.PI / 2 + 0.28;
      bezel.position.set(gx, 1.21, 3.86);
      const face = new THREE.Mesh(
        track(new THREE.CircleGeometry(0.168, 24)),
        track(new THREE.MeshBasicMaterial({ map: tex }))
      );
      face.position.set(gx, 1.22, 3.805);
      face.rotation.set(-0.28, Math.PI, 0);
      bg.add(bezel, face);
    }

    // Domed brass binnacle compass on TOP CENTER of console!
    const binBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.17, 0.21, 0.14, 20)), brassMat);
    binBase.position.set(0, 1.54, 4.18);
    const binDome = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.165, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55)),
      brassMat
    );
    binDome.position.set(0, 1.61, 4.18);
    bg.add(binBase, binDome);

    // Brass throttle levers & toggle switches along lower dash ledge
    for (let li = 0; li < 5; li++) {
      const lx = -0.68 + li * 0.34;
      const knob = new THREE.Mesh(track(new THREE.SphereGeometry(0.032, 10, 8)), brassMat);
      knob.position.set(lx, 1.0, 3.68);
      const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8)), ironBlackMat);
      stem.position.set(lx, 0.94, 3.74);
      stem.rotation.x = -0.5;
      bg.add(knob, stem);
    }

    // Large brass Chadburn engine-order wheel/dial mounted on RIGHT side of console!
    const chadWheel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 24)), brassMat);
    chadWheel.rotation.z = Math.PI / 2;
    chadWheel.position.set(1.2, 0.96, 4.02);
    const chadRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.03, 10, 24)), brassMat);
    chadRim.rotation.y = Math.PI / 2;
    chadRim.position.set(1.28, 0.96, 4.02);
    bg.add(chadWheel, chadRim);

    // Tall brass pedestal pressure gauge standing on LEFT side of console!
    const tallPed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.14, 1.32, 16)), brassMat);
    tallPed.position.set(-1.32, 0.66, 3.92);
    const tallBezel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 22)), brassMat);
    tallBezel.rotation.x = Math.PI / 2;
    tallBezel.position.set(-1.32, 1.46, 3.92);
    const tallFace = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.168, 22)),
      track(new THREE.MeshBasicMaterial({ map: dialPressTex }))
    );
    tallFace.rotation.y = Math.PI;
    tallFace.position.set(-1.32, 1.46, 3.865);
    bg.add(tallPed, tallBezel, tallFace);

    // Turned cast-iron & carved mahogany spoked ship's wheel directly in front/left of console!
    const bHelm = buildShipHelm(darkOakMat, brassMat, track);
    bHelm.position.set(0.0, 0, 3.22);
    bHelm.scale.set(1.06, 1.06, 1.06);
    animWheels.push(bHelm.userData.wheelGrp);
    bg.add(bHelm);

    // Staved wooden bucket with iron hoops tucked beside console + coiled hemp rope + hanging brass lanterns
    const bucket = buildCurvedBarrelMesh(0.42, 0.18, warmOakMat, ironBlackMat, track);
    bucket.position.set(1.58, 0, 3.72);
    const coil = new THREE.Mesh(track(new THREE.TorusGeometry(0.26, 0.05, 8, 20)), ropeMat);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(-1.82, 0.05, 3.45);
    const deckChest = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.56, 0.52)), darkOakMat);
    deckChest.position.set(-2.35, 0.28, 2.5);
    for (const lx of [-1.42, 1.42]) {
      const hChain = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.48, 8)), brassMat);
      hChain.position.set(lx, 2.68, 2.9);
      const hLan = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.14, 0.28, 12)), amberGlowMat);
      hLan.position.set(lx, 2.34, 2.9);
      bg.add(hChain, hLan);
    }
    bg.add(bucket, coil, deckChest);

    // ---- RICH PERIOD COMFORT & NAUTICAL INSTRUMENTS (1642–1829) ----
    const burgundyMat = track(new THREE.MeshStandardMaterial({ color: 0x6b1420, roughness: 0.78 }));
    const goldTrimMat = track(new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.32, metalness: 0.8 }));
    const slateMat = track(new THREE.MeshStandardMaterial({ color: 0x242830, roughness: 0.85 }));
    const castIronMat = track(new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.58, metalness: 0.72 }));
    const pewterMat = track(new THREE.MeshStandardMaterial({ color: 0x9aa3ab, roughness: 0.38, metalness: 0.82 }));
    const parchMat = track(new THREE.MeshStandardMaterial({ color: 0xe9dbb9, roughness: 0.82 }));

    // 1) Woven crimson-and-gold wool runner rug along central walkway
    const runnerRug = new THREE.Mesh(track(new THREE.BoxGeometry(1.72, 0.025, 4.4)), burgundyMat);
    runnerRug.position.set(0, 0.015, 0.6);
    const runnerBorder = new THREE.Mesh(track(new THREE.BoxGeometry(1.82, 0.018, 4.52)), goldTrimMat);
    runnerBorder.position.set(0, 0.01, 0.6);
    const rugStripeL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.028, 4.2)), goldTrimMat);
    rugStripeL.position.set(-0.68, 0.016, 0.6);
    const rugStripeR = rugStripeL.clone();
    rugStripeR.position.x = 0.68;
    bg.add(runnerBorder, runnerRug, rugStripeL, rugStripeR);

    // 2) Upholstered mahogany & burgundy leather captain's chair / swivel stool (starboard)
    const chairGrp = new THREE.Group();
    chairGrp.position.set(1.92, 0, 0.72);
    chairGrp.rotation.y = -0.35;
    const chBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 16)), darkOakMat);
    chBase.position.y = 0.04;
    const chPed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.085, 0.56, 14)), darkOakMat);
    chPed.position.y = 0.34;
    const chFootRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.02, 8, 22)), brassMat);
    chFootRing.rotation.x = Math.PI / 2;
    chFootRing.position.y = 0.24;
    const chSeat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.3, 0.29, 0.1, 20)), burgundyMat);
    chSeat.position.y = 0.62;
    const chSeatRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.295, 0.024, 8, 22)), brassMat);
    chSeatRim.rotation.x = Math.PI / 2;
    chSeatRim.position.y = 0.6;
    const chBack = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.32, 0.3, 0.48, 18, 1, true, Math.PI * 0.58, Math.PI * 0.84)),
      track(new THREE.MeshStandardMaterial({ color: 0x6b1420, roughness: 0.72, side: THREE.DoubleSide }))
    );
    chBack.position.y = 0.88;
    const chCrest = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.31, 0.032, 8, 18, Math.PI * 0.84)),
      darkOakMat
    );
    chCrest.rotation.set(Math.PI / 2, 0, Math.PI * 0.58);
    chCrest.position.y = 1.12;
    for (const ax of [-0.27, 0.27]) {
      const armPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8)), darkOakMat);
      armPost.position.set(ax, 0.76, 0.06);
      chairGrp.add(armPost);
    }
    chairGrp.add(chBase, chPed, chFootRing, chSeat, chSeatRim, chBack, chCrest);
    bg.add(chairGrp);

    // 3) Port-side paneled navigation / chart desk with Bay of Biscay parchment chart & instruments
    const deskGrp = new THREE.Group();
    deskGrp.position.set(-2.28, 0, 0.55);
    const deskBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.86, 1.85)), darkOakMat);
    deskBase.position.y = 0.43;
    const deskTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.04, 0.07, 1.96)), warmOakMat);
    deskTop.position.y = 0.89;
    const deskRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.08, 1.94)), brassMat);
    deskRail.position.set(0.5, 0.96, 0);
    // Unrolled parchment chart (reuses chartScrTex!)
    const chartSheet = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.74, 1.15)),
      track(new THREE.MeshStandardMaterial({ map: chartScrTex, roughness: 0.78 }))
    );
    chartSheet.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    chartSheet.position.set(0.06, 0.935, 0.04);
    // Brass dividers / caliper
    const divA = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.004, 0.22, 6)), brassMat);
    divA.rotation.set(Math.PI / 2, 0, 0.28);
    divA.position.set(0.22, 0.945, -0.35);
    const divB = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.004, 0.22, 6)), brassMat);
    divB.rotation.set(Math.PI / 2, 0, -0.18);
    divB.position.set(0.26, 0.945, -0.35);
    // Magnifying glass
    const magRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.055, 0.01, 8, 16)), brassMat);
    magRing.rotation.x = Math.PI / 2;
    magRing.position.set(0.18, 0.946, 0.42);
    const magHandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.014, 0.14, 8)), darkOakMat);
    magHandle.rotation.x = Math.PI / 2;
    magHandle.position.set(0.18, 0.946, 0.54);
    // Leather-bound ship's logbook + pewter inkwell + feather quill
    const logBook = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.045, 0.42)), burgundyMat);
    logBook.position.set(-0.22, 0.95, 0.55);
    logBook.rotation.y = 0.18;
    const logPages = new THREE.Mesh(track(new THREE.BoxGeometry(0.29, 0.032, 0.39)), parchMat);
    logPages.position.set(-0.215, 0.952, 0.55);
    logPages.rotation.y = 0.18;
    const inkwell = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.04, 0.06, 12)), pewterMat);
    inkwell.position.set(-0.26, 0.96, 0.12);
    const quill = new THREE.Mesh(track(new THREE.ConeGeometry(0.016, 0.22, 6)), canvasCreamMat);
    quill.position.set(-0.26, 1.07, 0.11);
    quill.rotation.z = 0.32;
    // Rolled spare maps in wooden rack
    const mapRack = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.22, 0.48)), darkOakMat);
    mapRack.position.set(-0.34, 1.04, -0.68);
    for (let mi = 0; mi < 3; mi++) {
      const mRoll = new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.038, 0.66, 10)), parchMat);
      mRoll.rotation.z = Math.PI / 2;
      mRoll.position.set(-0.32, 1.0 + mi * 0.065, -0.68 + (mi - 1) * 0.09);
      deskGrp.add(mRoll);
    }
    // Hooded glowing brass gimbal desk lamp
    const lampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.09, 0.05, 14)), brassMat);
    lampBase.position.set(-0.26, 0.95, -0.22);
    const lampArm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.018, 0.34, 8)), brassMat);
    lampArm.position.set(-0.26, 1.12, -0.22);
    const lampShade = new THREE.Mesh(track(new THREE.ConeGeometry(0.14, 0.12, 16, 1, true)), brassMat);
    lampShade.position.set(-0.18, 1.28, -0.22);
    const lampBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.052, 10, 8)), amberGlowMat);
    lampBulb.position.set(-0.18, 1.23, -0.22);
    deskGrp.add(
      deskBase, deskTop, deskRail, chartSheet, divA, divB, magRing, magHandle,
      logBook, logPages, inkwell, quill, mapRack, lampBase, lampArm, lampShade, lampBulb
    );
    bg.add(deskGrp);

    // 4) Cozy cast-iron & brass-banded cabin stove on slate hearth with copper kettle + stool + mug
    const stoveGrp = new THREE.Group();
    stoveGrp.position.set(-2.35, 0, -2.6);
    const hearth = new THREE.Mesh(track(new THREE.BoxGeometry(1.06, 0.06, 1.06)), slateMat);
    hearth.position.y = 0.03;
    const stoveBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.36, 0.92, 18)), castIronMat);
    stoveBody.position.y = 0.52;
    const stoveBand1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.35, 0.02, 8, 22)), brassMat);
    stoveBand1.rotation.x = Math.PI / 2;
    stoveBand1.position.y = 0.24;
    const stoveBand2 = stoveBand1.clone();
    stoveBand2.position.y = 0.86;
    const emberGrate = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.18, 0.08)), amberGlowMat);
    emberGrate.position.set(0.32, 0.44, 0);
    emberGrate.rotation.y = Math.PI / 2;
    const flue = new THREE.Mesh(track(new THREE.CylinderGeometry(0.095, 0.1, 1.92, 12)), castIronMat);
    flue.position.y = 1.92;
    const flueCollar = new THREE.Mesh(track(new THREE.TorusGeometry(0.115, 0.02, 8, 16)), brassMat);
    flueCollar.rotation.x = Math.PI / 2;
    flueCollar.position.y = 1.1;
    // Copper kettle resting on stove top
    const kettle = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 14, 12)), copperMat);
    kettle.scale.set(1, 0.82, 1);
    kettle.position.set(0.02, 1.09, 0.02);
    const kettleSpout = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.032, 0.14, 8)), copperMat);
    kettleSpout.rotation.z = -0.65;
    kettleSpout.position.set(0.16, 1.12, 0.02);
    const kettleHandle = new THREE.Mesh(track(new THREE.TorusGeometry(0.11, 0.012, 6, 14, Math.PI)), ironBlackMat);
    kettleHandle.position.set(0.02, 1.17, 0.02);
    // Small oak stool & pewter mug beside stove
    const stoolTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 14)), warmOakMat);
    stoolTop.position.set(0.2, 0.44, 0.92);
    for (let li = 0; li < 3; li++) {
      const a = (li * Math.PI * 2) / 3;
      const sLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.024, 0.44, 8)), darkOakMat);
      sLeg.position.set(0.2 + Math.cos(a) * 0.12, 0.22, 0.92 + Math.sin(a) * 0.12);
      stoveGrp.add(sLeg);
    }
    const mug = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.038, 0.1, 10)), pewterMat);
    mug.position.set(0.22, 0.515, 0.94);
    stoveGrp.add(hearth, stoveBody, stoveBand1, stoveBand2, emberGrate, flue, flueCollar, kettle, kettleSpout, kettleHandle, stoolTop, mug);
    bg.add(stoveGrp);

    // 5) Brass spyglass/telescope on turned oak tripod aimed out the starboard window
    const scopeGrp = new THREE.Group();
    scopeGrp.position.set(2.02, 0, 2.85);
    scopeGrp.rotation.y = 0.58;
    for (let ti = 0; ti < 3; ti++) {
      const a = (ti * Math.PI * 2) / 3;
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.016, 1.38, 8)), darkOakMat);
      leg.position.set(Math.cos(a) * 0.22, 0.64, Math.sin(a) * 0.22);
      leg.rotation.set(Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28);
      scopeGrp.add(leg);
    }
    const scopeHub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.08, 0.12, 12)), brassMat);
    scopeHub.position.y = 1.32;
    const scopeTube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.062, 0.038, 0.92, 16)), brassMat);
    scopeTube.rotation.x = Math.PI / 2 - 0.08;
    scopeTube.position.set(0, 1.44, 0.08);
    const scopeLens = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.056, 14)),
      track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
    );
    scopeLens.position.set(0, 1.478, 0.542);
    scopeGrp.add(scopeHub, scopeTube, scopeLens);
    bg.add(scopeGrp);

    // 6) Starboard comfort shelf: tea tray, teapot, hourglass, sextant case, signal flags & speaking trumpet
    const sideShelf = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.86, 1.75)), darkOakMat);
    sideShelf.position.set(2.58, 0.43, -1.6);
    const shelfTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.06, 1.82)), warmOakMat);
    shelfTop.position.set(2.56, 0.89, -1.6);
    const teaTray = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.02, 0.56)), brassMat);
    teaTray.position.set(2.54, 0.93, -1.2);
    const teapot = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 12, 10)), copperMat);
    teapot.position.set(2.54, 1.02, -1.12);
    const teacup = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.03, 0.075, 10)), canvasCreamMat);
    teacup.position.set(2.54, 0.975, -1.36);
    // Brass hourglass (sablier)
    const hgBot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.058, 0.058, 0.022, 12)), brassMat);
    hgBot.position.set(2.52, 0.93, -1.8);
    const hgTop = hgBot.clone();
    hgTop.position.y = 1.15;
    const hgBulb = new THREE.Mesh(track(new THREE.ConeGeometry(0.046, 0.1, 10)), amberGlowMat);
    hgBulb.position.set(2.52, 0.99, -1.8);
    const hgBulb2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.046, 0.1, 10)), canvasCreamMat);
    hgBulb2.rotation.x = Math.PI;
    hgBulb2.position.set(2.52, 1.09, -1.8);
    // Wooden sextant case
    const sexCase = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.16, 0.34)), darkOakMat);
    sexCase.position.set(2.56, 1.0, -2.18);
    // Speaking trumpet (porte-voix) resting on hooks
    const trumpet = new THREE.Mesh(track(new THREE.ConeGeometry(0.085, 0.44, 14, 1, true)), brassMat);
    trumpet.rotation.z = Math.PI / 2;
    trumpet.position.set(2.86, 1.56, -1.6);
    // Rack of rolled colorful maritime signal flags
    const flagColors = [0xdc2626, 0xfbbf24, 0x1d4ed8, 0xf8fafc];
    for (let fi = 0; fi < flagColors.length; fi++) {
      const fRoll = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.045, 0.045, 0.65, 10)),
        track(new THREE.MeshStandardMaterial({ color: flagColors[fi], roughness: 0.9 }))
      );
      fRoll.position.set(2.74, 1.24, -2.85 - fi * 0.13);
      bg.add(fRoll);
    }
    bg.add(sideShelf, shelfTop, teaTray, teapot, teacup, hgBot, hgTop, hgBulb, hgBulb2, sexCase, trumpet);

    // 7) Mounted brass ship's bell with braided lanyard by aft doorway + barometer/clinometer on bulkhead
    const bellBracket = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.14, 0.24)), brassMat);
    bellBracket.position.set(-1.38, 1.82, -4.22);
    const shipBell = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.14, 0.22, 16)), brassMat);
    shipBell.position.set(-1.38, 1.66, -4.16);
    const lanyard = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.014, 0.34, 8)), ropeMat);
    lanyard.position.set(-1.38, 1.4, -4.16);
    const baroBezel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 18)), brassMat);
    baroBezel.rotation.x = Math.PI / 2;
    baroBezel.position.set(1.58, 1.84, -4.28);
    const baroFace = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.115, 18)),
      track(new THREE.MeshBasicMaterial({ map: dialPressTex }))
    );
    baroFace.position.set(1.58, 1.84, -4.245);
    bg.add(bellBracket, shipBell, lanyard, baroBezel, baroFace);

    // 8) Soft draped burgundy velvet valance curtains framing the aft windows
    for (const ax of [-2.18, 2.18]) {
      const valance = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.075, 1.16, 12)), burgundyMat);
      valance.rotation.z = Math.PI / 2;
      valance.position.set(ax, 2.42, -4.28);
      for (const side of [-0.46, 0.46]) {
        const drape = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.09, 1.24, 12)), burgundyMat);
        drape.position.set(ax + side, 1.82, -4.28);
        bg.add(drape);
      }
      bg.add(valance);
    }

    // Crew Quarters Era 5: Slung Swaying Canvas Hammocks, Curved Barrels & Oak Mess Table
    const qg = makeQuartersEraGroup();
    for (const hx of [-2.15, 2.15]) {
      const ham = buildHammock(canvasCreamMat, ropeMat, track);
      ham.position.set(hx, 1.08, 9.1);
      qg.add(ham);
      animHammocks.push(ham);
      const barrel = buildCurvedBarrelMesh(0.86, 0.34, oakMat, ironBlackMat, track);
      barrel.position.set(hx, 0, 11.4);
      qg.add(barrel);
    }
    const messT = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.78, 1.0)), oakMat);
    messT.position.set(0, 0.39, 10.6);
    const candle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.06, 0.24, 12)), amberGlowMat);
    candle.position.set(0, 0.9, 10.6);
    qg.add(messT, candle);
  }

  // =========================================================================
  // ERA 6: Antiquity – 1641 Open Cedar Galley (Smooth Hull, Occitan Sail, Open Benches, Authoritative Drummer, NO Quarters/Shelter)
  // =========================================================================
  {
    const g = makeEraGroup();
    const hull = buildHullMesh(34, 8.6, 3.0, 0.48, cedarMat, track);
    hull.position.y = -0.35;
    // Smooth sculpted bronze prow ram (LatheGeometry with decorative bronze collar rings)
    const ramProfile = [
      new THREE.Vector2(0.04, 4.4),
      new THREE.Vector2(0.26, 3.6),
      new THREE.Vector2(0.56, 2.2),
      new THREE.Vector2(0.84, 0.8),
      new THREE.Vector2(0.96, 0.0),
    ];
    const ram = new THREE.Mesh(track(new THREE.LatheGeometry(ramProfile, 24)), goldMat);
    ram.rotation.x = Math.PI / 2;
    ram.position.set(0, -1.25, 16.4);
    for (const rz of [16.6, 17.5, 18.6]) {
      const collarRing = new THREE.Mesh(
        track(new THREE.TorusGeometry(rz < 17 ? 0.9 : rz < 18 ? 0.72 : 0.46, 0.055, 10, 24)),
        copperMat
      );
      collarRing.position.set(0, -1.25, rz);
      g.add(collarRing);
    }
    // Smooth curved stern aphlaston swan-neck tail
    const sternCurvePts = [
      new THREE.Vector3(0, -0.2, -13.2),
      new THREE.Vector3(0, 1.4, -15.6),
      new THREE.Vector3(0, 3.6, -16.8),
      new THREE.Vector3(0, 5.2, -15.8),
      new THREE.Vector3(0, 4.7, -14.6),
    ];
    const sternTube = new THREE.Mesh(
      track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sternCurvePts), 28, 0.42, 16, false)),
      cedarMat
    );
    const sternFinial = new THREE.Mesh(track(new THREE.SphereGeometry(0.46, 16, 12)), goldMat);
    sternFinial.position.set(0, 4.65, -14.55);
    g.add(hull, ram, sternTube, sternFinial);

    for (const ex of [-2.4, 2.4]) {
      const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.45, 18, 14)), yachtWhiteMat);
      eye.position.set(ex, 0.25, 12.6);
      const pupil = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 14, 12)), ironBlackMat);
      pupil.position.set(ex * 1.13, 0.25, 12.65);
      g.add(eye, pupil);
    }

    // ---- SMOOTH REINFORCED CEDAR GUNWALE (BASTINGAGE) & UNBROKEN WALL OF TOUCHING HOPLITE BRONZE SHIELDS ----
    const gunwaleMat = track(new THREE.MeshStandardMaterial({ map: cedarTex, color: 0x5c361e, roughness: 0.86 }));
    const rimBronzeMat = track(new THREE.MeshStandardMaterial({ color: 0x9b7432, roughness: 0.36, metalness: 0.86 }));
    const crestColors = [0x8b1e24, 0xb8860b, 0x3b4d3f, 0x7c2d12];
    for (const sx of [-4.22, 4.22]) {
      const sign = sx < 0 ? -1 : 1;
      const bulwark = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.72, 24.4)), gunwaleMat);
      bulwark.position.set(sx, 0.36, 0);
      // Smooth rounded capsule cap rail running along top of the bastingage
      const capRail = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.14, 24.6, 10, 18)), cedarMat);
      capRail.rotation.x = Math.PI / 2;
      capRail.scale.set(1.35, 1, 0.68);
      capRail.position.set(sx, 0.78, 0);
      // Smooth horizontal bronze trim rod beneath the shield line
      const trimBand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 24.0, 12)), rimBronzeMat);
      trimBand.rotation.x = Math.PI / 2;
      trimBand.position.set(sx + sign * 0.14, 0.14, 0);
      g.add(bulwark, capRail, trimBand);

      for (let pz = -10.8; pz <= 10.8; pz += 1.8) {
        const stanchion = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.11, 0.86, 12)), gunwaleMat);
        stanchion.position.set(sx - sign * 0.06, 0.42, pz);
        g.add(stanchion);
      }

      // Tightly TOUCHING hoplite bronze shields rim-to-rim
      const shieldRadius = 0.62;
      let si = 0;
      for (let sz = -10.62; sz <= 10.63; sz += 1.18) {
        const shieldX = sx + sign * (0.24 + (si % 2 === 0 ? 0.0 : 0.025));
        const shield = new THREE.Mesh(track(new THREE.CylinderGeometry(shieldRadius, shieldRadius, 0.08, 28)), brassMat);
        shield.rotation.z = Math.PI / 2;
        shield.position.set(shieldX, 0.56, sz);
        const rim = new THREE.Mesh(track(new THREE.TorusGeometry(shieldRadius - 0.02, 0.048, 12, 28)), rimBronzeMat);
        rim.rotation.y = Math.PI / 2;
        rim.position.set(shieldX + sign * 0.038, 0.56, sz);
        const emblem = new THREE.Mesh(
          track(new THREE.RingGeometry(0.22, 0.34, 24)),
          track(new THREE.MeshStandardMaterial({ color: crestColors[si % crestColors.length], roughness: 0.68, side: THREE.DoubleSide }))
        );
        emblem.rotation.y = sign > 0 ? Math.PI / 2 : -Math.PI / 2;
        emblem.position.set(shieldX + sign * 0.052, 0.56, sz);
        const boss = new THREE.Mesh(track(new THREE.SphereGeometry(0.15, 18, 14)), copperMat);
        boss.scale.set(0.75, 1, 1);
        boss.position.set(shieldX + sign * 0.06, 0.56, sz);
        g.add(shield, rim, emblem, boss);
        si++;
      }
    }

    // Mast & billowing square sail proudly displaying the Occitan Cross (Croix occitane)!
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.34, 15.8, 16)), cedarMat);
    mast.position.set(0, 8.8, 5.2);
    const yard = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.13, 15.6, 14)), cedarMat);
    yard.rotation.z = Math.PI / 2;
    yard.position.set(0, 14.5, 5.8);
    const sailGeo = track(new THREE.PlaneGeometry(14.4, 8.4, 16, 10));
    const sp = sailGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < sp.count; i++) {
      const vx = sp.getX(i);
      const vy = sp.getY(i);
      sp.setZ(i, Math.cos((vx / 7.6) * Math.PI * 0.46) * Math.cos((vy / 4.5) * Math.PI * 0.46) * 1.72);
    }
    sailGeo.computeVertexNormals();
    const sail = new THREE.Mesh(sailGeo, galleyOccitanSailMat);
    sail.position.set(0, 10.4, 5.88);
    g.add(mast, yard, sail);

    // Subtle secondary rigging stays
    const gStayF = new THREE.LineCurve3(new THREE.Vector3(0, 15.8, 5.2), new THREE.Vector3(0, 1.5, 15.6));
    const gStayA = new THREE.LineCurve3(new THREE.Vector3(0, 15.8, 5.2), new THREE.Vector3(0, 2.2, -14.2));
    g.add(
      new THREE.Mesh(track(new THREE.TubeGeometry(gStayF, 1, 0.04, 6, false)), ropeMat),
      new THREE.Mesh(track(new THREE.TubeGeometry(gStayA, 1, 0.04, 6, false)), ropeMat)
    );

    const oarMat = track(new THREE.MeshStandardMaterial({ color: 0xa67346, roughness: 0.82 }));
    const darkCedarMat = track(new THREE.MeshStandardMaterial({ map: cedarTex, color: 0x5c361e, roughness: 0.88 }));
    const leatherMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.84 }));
    const parchmentMat = track(new THREE.MeshStandardMaterial({ color: 0xe6d4b0, roughness: 0.88 }));
    const flameMat = track(new THREE.MeshBasicMaterial({ color: 0xffa63d }));

    // ---- OPEN-DECK GALLEY INTERIOR (NO ROOF, NO WALLS, NO SHELTER, NO CREW QUARTERS!) ----
    const ig = makeInteriorGroup();

    // Smooth open planked rowing deck inlay
    const galleyFloor = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 0.03, 21.8)), darkCedarMat);
    galleyFloor.position.set(0, 0.015, -0.2);
    ig.add(galleyFloor);

    // 2) Crosswise cedar rowing benches ROTATED 90° (running side-to-side along X beneath each rower pair, leaving clear central aisle!)
    const rowerZPositions = [-2.55, -0.7, 1.15, 3.0];
    rowerZPositions.forEach((rz) => {
      for (const side of [-1, 1] as const) {
        const benchTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.15, 0.12, 0.56)), darkCedarMat);
        benchTop.position.set(side * 2.18, 0.58, rz + 0.04);
        ig.add(benchTop);
        for (const ox of [-0.78, 0.78]) {
          const legPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.095, 0.54, 10)), cedarMat);
          legPost.position.set(side * 2.18 + ox, 0.27, rz + 0.04);
          ig.add(legPost);
        }
        // Crosswise foot stretcher bar resting on deck forward toward stern (-Z)
        const stretcher = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.055, 1.75, 6, 10)), cedarMat);
        stretcher.rotation.z = Math.PI / 2;
        stretcher.position.set(side * 2.18, 0.08, rz - 0.52);
        ig.add(stretcher);
      }
    });

    // 3) 8 sun-tanned sleeveless oarsmen seated cleanly ON the crosswise benches with visible thighs/knees/calves/feet & hands gripping oars!
    const tunicPalette = [0xc29b61, 0x9c4b34, 0xd9cbb0, 0x5f5a3e, 0xab7d4c, 0x844132, 0xcabca0, 0x52523a];
    const skinPalette = [0xc58a60, 0xd19a70, 0xb57a50, 0xcb9267];
    const headbandPalette = [0x8b1e24, 0x3b2f2f, 0xc29b61, 0x475569, 0x7c2d12, 0x5b4636, 0x991b1b, 0x334155];

    rowerZPositions.forEach((rz, ri) => {
      ([-1, 1] as const).forEach((side, si) => {
        const idx = ri * 2 + si;
        const portX = side * 4.18;
        const portY = 1.02;
        const portZ = rz - 0.56;

        // Leather oarlock collar mounted right on the smooth gunwale rail
        const portCollar = new THREE.Mesh(track(new THREE.TorusGeometry(0.14, 0.04, 10, 18)), leatherMat);
        portCollar.rotation.y = Math.PI / 2;
        portCollar.position.set(portX, portY, portZ);
        ig.add(portCollar);

        // Single continuous smooth rounded oar stretching from the rower's HANDS all the way outside over the waves!
        const oarPivot = new THREE.Group();
        oarPivot.position.set(portX, portY, portZ);
        // Shaft runs along +X in oarPivot local space when rotated properly: let's build along +X inward/outward using side
        const totalOar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.052, 8.8, 12)), oarMat);
        totalOar.rotation.z = Math.PI / 2;
        totalOar.position.set(side * 1.9, 0, 0); // spans from x = -side*2.5 (in front of rower) to x = side*6.3 (out in the sea!)
        const oarGrip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.048, 0.72, 12)), leatherMat);
        oarGrip.rotation.z = Math.PI / 2;
        oarGrip.position.set(-side * 1.98, 0, 0);
        // Smooth flattened paddle blade dipping into the water
        const blade = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.12, 1.35, 8, 12)), oarMat);
        blade.rotation.z = Math.PI / 2;
        blade.scale.set(0.28, 1.0, 1.05);
        blade.position.set(side * 5.95, 0, 0);
        oarPivot.add(totalOar, oarGrip, blade);
        ig.add(oarPivot);

        const rowerProfiles = [
          { age: 'young', build: 'slim', hairStyle: 'wavy', eyeColor: 0x3b2a1e, expression: 'focused', beard: false, stubble: true },
          { age: 'adult', build: 'broad', hairStyle: 'short', eyeColor: 0x4b5f42, expression: 'stern', beard: true, stubble: false },
          { age: 'middle', build: 'stocky', hairStyle: 'receding', eyeColor: 0x2e2118, expression: 'tired', beard: true, stubble: false },
          { age: 'young', build: 'average', hairStyle: 'short', eyeColor: 0x5c462c, expression: 'focused', beard: false, stubble: false },
          { age: 'adult', build: 'average', hairStyle: 'wavy', eyeColor: 0x3b2a1e, expression: 'tired', beard: false, stubble: true },
          { age: 'middle', build: 'broad', hairStyle: 'bald', eyeColor: 0x5a6572, expression: 'stern', beard: true, stubble: false },
          { age: 'young', build: 'broad', hairStyle: 'short', eyeColor: 0x3b2a1e, expression: 'focused', beard: false, stubble: true },
          { age: 'senior', build: 'stocky', hairStyle: 'receding', eyeColor: 0x3b5978, expression: 'tired', beard: true, stubble: false },
        ] as const;
        const rProf = rowerProfiles[idx % rowerProfiles.length];
        const rower = buildRealisticPerson(
          {
            seed: 2000 + idx * 37,
            age: rProf.age,
            build: rProf.build,
            hairStyle: rProf.hairStyle,
            eyeColor: rProf.eyeColor,
            expression: rProf.expression,
            stubble: rProf.stubble,
            wrinkles: rProf.age === 'middle' || rProf.age === 'senior',
            skinSweat: true,
            coatColor: tunicPalette[idx % tunicPalette.length],
            tunic: true,
            sleeveless: true,
            headbandColor: headbandPalette[idx % headbandPalette.length],
            armBandColor: idx % 2 === 0 ? 0x5c3a21 : 0x8f6b2e,
            hatType: 'hair',
            hairColor:
              rProf.age === 'senior'
                ? 0x7c7b78
                : idx % 3 === 0
                ? 0x261a12
                : idx % 3 === 1
                ? 0x3b2618
                : 0x1a1512,
            skinColor: skinPalette[idx % skinPalette.length],
            beard: rProf.beard,
            armPose: 'relaxed',
            scale: 0.96 + ((idx * 3) % 5) * 0.018,
          },
          track
        );
        // Seated clearly ON top of the open cedar bench (hip y = 0.85 - 0.16 = 0.69, bench top = 0.64!) facing stern (-Z)
        rower.position.set(side * 2.18, -0.16, rz + 0.04);
        rower.rotation.y = Math.PI;
        ig.add(rower);

        // Pose seated legs clearly visible over front edge of bench
        const rLegL = rower.userData.leftLeg as THREE.Group | undefined;
        const rLegR = rower.userData.rightLeg as THREE.Group | undefined;
        const rKneeL = rower.userData.leftKnee as THREE.Group | undefined;
        const rKneeR = rower.userData.rightKnee as THREE.Group | undefined;
        if (rLegL && rLegR) {
          rLegL.rotation.x = -1.48;
          rLegR.rotation.x = -1.48;
        }
        if (rKneeL && rKneeR) {
          rKneeL.rotation.x = 1.48;
          rKneeR.rotation.x = 1.48;
        }

        animRowers.push({
          person: rower,
          side,
          phase: ri * 0.16 + (idx % 2) * 0.04,
          effort: 0.96 + ((idx * 7) % 5) * 0.04,
          leanBias: ((idx % 3) - 1) * 0.03,
          oarPivot,
        });
      });
    });

    // 4) AUTHORITATIVE HORTATOR DRUMMER ON RAISED FORWARD DAIS (replacing the removed Crew Quarters!)
    const daisBot = new THREE.Mesh(track(new THREE.CylinderGeometry(2.35, 2.52, 0.22, 28)), darkCedarMat);
    daisBot.scale.set(1.12, 1, 0.85);
    daisBot.position.set(0, 0.11, 8.2);
    const daisTop = new THREE.Mesh(track(new THREE.CylinderGeometry(1.92, 2.08, 0.22, 28)), cedarMat);
    daisTop.scale.set(1.12, 1, 0.85);
    daisTop.position.set(0, 0.33, 8.2);
    ig.add(daisBot, daisTop);

    const drumPed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.42, 0.62, 20)), darkCedarMat);
    drumPed.position.set(0, 0.72, 7.35);
    const drumGrp = new THREE.Group();
    drumGrp.position.set(0, 1.28, 7.35);
    const drumShell = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.36, 0.58, 28)), cedarMat);
    const drumSkin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.41, 0.41, 0.035, 28)), parchmentMat);
    drumSkin.position.y = 0.29;
    const drumBandTop = new THREE.Mesh(track(new THREE.TorusGeometry(0.42, 0.032, 12, 28)), brassMat);
    drumBandTop.rotation.x = Math.PI / 2;
    drumBandTop.position.y = 0.25;
    const drumBandBot = new THREE.Mesh(track(new THREE.TorusGeometry(0.365, 0.032, 12, 28)), leatherMat);
    drumBandBot.rotation.x = Math.PI / 2;
    drumBandBot.position.y = -0.24;
    for (let ci = 0; ci < 10; ci++) {
      const a = (ci / 10) * Math.PI * 2;
      const cord = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.012, 0.52, 8)), ropeMat);
      cord.position.set(Math.cos(a) * 0.39, 0.0, Math.sin(a) * 0.39);
      cord.rotation.z = (ci % 2 === 0 ? 1 : -1) * 0.18;
      drumGrp.add(cord);
    }
    drumGrp.add(drumShell, drumSkin, drumBandTop, drumBandBot);
    galleyDrum = drumGrp;
    ig.add(drumPed, drumGrp);

    // Tall imposing Hortator standing right behind the drum on the dais facing stern (-Z) directly over ALL rowers!
    const drummer = buildRealisticPerson(
      {
        seed: 2500,
        age: 'middle',
        build: 'broad',
        hairStyle: 'short',
        eyeColor: 0x3b2a1e,
        expression: 'stern',
        wrinkles: true,
        skinSweat: true,
        coatColor: 0x7f1d1d,
        tunic: true,
        sleeveless: true,
        headbandColor: 0xd97706,
        armBandColor: 0xd97706,
        hatType: 'hair',
        hairColor: 0x1a130e,
        skinColor: 0xb67a50,
        beard: true,
        armPose: 'relaxed',
        scale: 1.12,
      },
      track
    );
    drummer.position.set(0, 0.44, 8.05);
    drummer.rotation.y = Math.PI;
    // Heavy authoritative drum mallets attached cleanly to both forearms
    for (const key of ['leftForearm', 'rightForearm'] as const) {
      const fg = drummer.userData[key] as THREE.Group | undefined;
      if (!fg) continue;
      const mal = new THREE.Group();
      mal.position.set(0, -0.29, 0.02);
      const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.018, 0.38, 10)), oakMat);
      shaft.rotation.x = Math.PI / 2;
      shaft.position.z = 0.16;
      const mHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.052, 12, 10)), leatherMat);
      mHead.position.z = 0.35;
      mal.add(shaft, mHead);
      fg.add(mal);
    }
    galleyDrummer = drummer;
    ig.add(drummer);

    // 5) Strapped amphora rack, coiled hemp cable, water bucket & antique bronze Antikythera chest
    const ampRack = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.28, 1.3)), darkCedarMat);
    ampRack.position.set(2.35, 0.14, -5.6);
    for (const az of [-5.95, -5.6, -5.25]) {
      const amp = buildAmphoraMesh(copperMat, track);
      amp.position.set(2.35, 0.24, az);
      ig.add(amp);
    }
    const anchorCoil = new THREE.Mesh(track(new THREE.TorusGeometry(0.36, 0.075, 10, 24)), ropeMat);
    anchorCoil.rotation.x = Math.PI / 2;
    anchorCoil.position.set(-1.35, 0.075, -6.05);
    const waterBucket = buildCurvedBarrelMesh(0.48, 0.22, cedarMat, ironBlackMat, track);
    waterBucket.position.set(1.25, 0, -6.05);

    const chest = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.72, 1.4)), darkCedarMat);
    chest.position.set(-2.35, 0.36, -5.6);
    const abacus = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.34, 0.74)), oakMat);
    abacus.position.set(-2.35, 0.9, -5.4);
    const antiGear = makeGearMesh(0.32, 0.08, 16, brassMat, track);
    antiGear.rotation.y = Math.PI / 2;
    antiGear.position.set(-2.12, 1.15, -5.98);
    antikytheraDial = antiGear;
    ig.add(ampRack, anchorCoil, waterBucket, chest, abacus, antiGear);

    // 6) Standing bronze fire braziers on sturdy carved wooden posts flanking the open rowing deck & dais
    const brazierZ = [-3.8, 0.15, 4.4, 7.6];
    brazierZ.forEach((bz, bi) => {
      ([-1, 1] as const).forEach((side, si) => {
        const bx = side * (bz > 6 ? 2.72 : 3.55);
        const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.08, 1.55, 12)), darkCedarMat);
        post.position.set(bx, 0.77, bz);
        const cup = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.08, 0.2, 14)), copperMat);
        cup.position.set(bx, 1.62, bz);
        const flame = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.32, 12)), flameMat);
        flame.position.set(bx, 1.84, bz);
        ig.add(post, cup, flame);
        galleyTorches.push({ flame, phase: bi * 1.7 + si * 2.4 });
      });
    });

    // Bridge Era 6: NO pilot cabin / wheelhouse in Antiquity – 1641
    makeBridgeEraGroup();

    // Crew Quarters Era 6: COMPLETELY REMOVED on the galley (replaced by the open Hortator dais!)
    makeQuartersEraGroup();
  }

  // =========================================================================
  // MESSY LIVED-IN SAILOR GEAR & CLUTTER INSIDE CREW QUARTERS (ALL ERAS)
  // =========================================================================
  const sailorClutter = new THREE.Group();
  const khakiBagMat = track(new THREE.MeshStandardMaterial({ color: 0x7c7458, roughness: 0.94 }));
  const navyBagMat = track(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.92 }));
  const bootMat = track(new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.88 }));
  const yellowOilMat = track(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.56 }));
  const sockWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.96 }));
  const mugMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 }));
  const enamelPlateMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.2 }));
  const chartPaperMat = track(new THREE.MeshStandardMaterial({ color: 0xf3e8cb, roughness: 0.92 }));

  // Dropped cylindrical sailor duffle bags slumped awkwardly on the floor
  const addDuffleBag = (x: number, z: number, rotY: number, mat: THREE.Material) => {
    const bag = new THREE.Group();
    const body = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.18, 0.52, 6, 12)), mat);
    body.rotation.z = Math.PI / 2 - 0.12;
    body.position.y = 0.17;
    const strap = new THREE.Mesh(track(new THREE.TorusGeometry(0.19, 0.022, 6, 14)), bootMat);
    strap.rotation.y = Math.PI / 2;
    strap.position.set(0.05, 0.18, 0);
    const cinch = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.15, 0.08, 10)), canvasCreamMat);
    cinch.rotation.z = Math.PI / 2 - 0.12;
    cinch.position.set(0.32, 0.22, 0);
    bag.add(body, strap, cinch);
    bag.position.set(x, 0, z);
    bag.rotation.y = rotY;
    sailorClutter.add(bag);
  };
  addDuffleBag(-1.45, 7.65, 0.55, khakiBagMat);
  addDuffleBag(1.52, 8.2, -0.82, navyBagMat);
  addDuffleBag(-1.62, 10.65, 1.35, navyBagMat);

  // Kicked-off rubber deck boots left askew near bunks
  const addBoot = (x: number, z: number, rotY: number, tipped = false) => {
    const b = new THREE.Group();
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.068, 0.058, 0.26, 8)), bootMat);
    shaft.position.y = 0.13;
    const foot = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.08, 0.25)), bootMat);
    foot.position.set(0, 0.04, 0.07);
    b.add(shaft, foot);
    b.position.set(x, tipped ? 0.07 : 0, z);
    b.rotation.set(0, rotY, tipped ? Math.PI / 2.2 : 0);
    sailorClutter.add(b);
  };
  addBoot(-1.48, 8.85, 0.4);
  addBoot(-1.32, 9.15, -0.65, true);
  addBoot(1.42, 9.55, 2.5);
  addBoot(1.62, 9.32, -2.1);

  // Open wooden sea chest with spilled marinière sweater & wool beanie hanging out!
  const openChest = new THREE.Group();
  openChest.position.set(1.58, 0, 11.45);
  openChest.rotation.y = -0.32;
  const cBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.42, 0.52)), oakMat);
  cBox.position.y = 0.21;
  const cLid = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.08, 0.54)), oakMat);
  cLid.position.set(0, 0.58, -0.22);
  cLid.rotation.x = -1.15;
  const spillShirt = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.12, 0.34)), navyBagMat);
  spillShirt.position.set(-0.18, 0.42, 0.24);
  spillShirt.rotation.set(0.32, 0.2, -0.25);
  const spillStripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.39, 0.03, 0.06)), sockWhiteMat);
  spillStripe.position.set(-0.18, 0.47, 0.27);
  const woolCap = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 10, 8)), redPaintMat);
  woolCap.scale.set(1.1, 0.65, 1.0);
  woolCap.position.set(0.16, 0.43, 0.14);
  openChest.add(cBox, cLid, spillShirt, spillStripe, woolCap);
  sailorClutter.add(openChest);

  // Draped yellow oilskin slicker & orange life vest hanging casually over port bunk end
  const slicker = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.72, 0.18)), yellowOilMat);
  slicker.position.set(-1.72, 1.15, 8.22);
  slicker.rotation.z = 0.18;
  const vest = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.48, 0.2)), orangeMat);
  vest.position.set(1.72, 1.24, 10.12);
  vest.rotation.set(0.14, -0.25, -0.15);
  // Stray dangling white sock / towel on bunk rail
  const towel = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.56, 0.28)), sockWhiteMat);
  towel.position.set(-1.72, 1.05, 9.75);
  towel.rotation.z = 0.08;
  sailorClutter.add(slicker, vest, towel);

  // Tangled coiled mooring rope & spare orange lifebuoy leaning against forward bulkhead
  const looseCoilCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.95, 0.05, 7.3),
    new THREE.Vector3(1.22, 0.05, 7.52),
    new THREE.Vector3(1.08, 0.09, 7.82),
    new THREE.Vector3(0.75, 0.05, 7.75),
    new THREE.Vector3(0.78, 0.08, 7.42),
    new THREE.Vector3(1.05, 0.05, 7.38),
    new THREE.Vector3(1.36, 0.04, 7.12),
  ]);
  sailorClutter.add(new THREE.Mesh(track(new THREE.TubeGeometry(looseCoilCurve, 28, 0.036, 6, false)), ropeMat));

  const qBuoy = new THREE.Mesh(track(new THREE.TorusGeometry(0.34, 0.085, 10, 18)), orangeMat);
  qBuoy.position.set(-2.2, 0.36, 12.15);
  qBuoy.rotation.set(-0.22, 0.28, 0);
  sailorClutter.add(qBuoy);

  // Cluttered coffee mugs, plate, thermos & scattered folded sea charts on the floor/mess edge
  const addMug = (x: number, y: number, z: number, rotZ = 0) => {
    const m = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.044, 0.11, 10)), mugMat);
    m.position.set(x, y, z);
    m.rotation.z = rotZ;
    sailorClutter.add(m);
  };
  addMug(-0.48, 0.84, 10.22);
  addMug(0.36, 0.84, 10.92);
  addMug(-0.92, 0.05, 9.85, Math.PI / 2); // knocked-over mug on floor!
  const plate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.12, 0.025, 14)), enamelPlateMat);
  plate.position.set(0.45, 0.8, 10.28);
  const droppedChart = new THREE.Mesh(track(new THREE.PlaneGeometry(0.68, 0.46)), chartPaperMat);
  droppedChart.rotation.x = -Math.PI / 2;
  droppedChart.rotation.z = 0.42;
  droppedChart.position.set(-0.62, 0.02, 8.35);
  const strayPillow = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.12, 0.32)), pillowMat);
  strayPillow.position.set(-1.18, 0.06, 7.18);
  strayPillow.rotation.y = 0.65;
  sailorClutter.add(plate, droppedChart, strayPillow);
  // Messy wooden crate spilling spare rope coils near starboard bunk
  const gearCrate = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.34, 0.42)), oakMat);
  gearCrate.position.set(-1.25, 0.17, 11.75);
  gearCrate.rotation.y = 0.28;
  const crateBoot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 8)), brassMat);
  crateBoot.rotation.z = 0.5;
  crateBoot.position.set(-1.2, 0.4, 11.75);
  sailorClutter.add(gearCrate, crateBoot);
  quartersGroup.add(sailorClutter);

  // =========================================================================
  // ANIMATED BRIDGE CREW: CAPTAIN (with binoculars!) & HELMSMAN SAILOR (ALL ERAS)
  // =========================================================================
  const bridgeCaptain = buildRealisticPerson(
    {
      seed: 3001,
      age: 'senior',
      build: 'broad',
      hairStyle: 'short',
      eyeColor: 0x3b5978,
      expression: 'focused',
      wrinkles: true,
      coatColor: 0x0f172a,
      pantsColor: 0x1e293b,
      skinColor: 0xd9a884,
      hairColor: 0x52525b,
      hatType: 'captain',
      hatColor: 0xf8fafc,
      epaulettes: true,
      goldCuffs: true,
      beard: true,
      armPose: 'relaxed',
      scale: 1.03,
    },
    track
  );
  bridgeCaptain.position.set(-1.12, 0, 2.05);
  bridgeCaptain.rotation.y = 0.12;
  // Pair of black marine binoculars attached to Captain's right hand/forearm!
  const binoGroup = new THREE.Group();
  const binoBodyMat = track(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.42, metalness: 0.45 }));
  const binoLensMat = track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.9 }));
  for (const bx of [-0.042, 0.042]) {
    const barrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.026, 0.032, 0.14, 10)), binoBodyMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(bx, 0, 0.06);
    const lens = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.015, 10)), binoLensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(bx, 0, 0.13);
    binoGroup.add(barrel, lens);
  }
  const binoBridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.02, 0.05)), binoBodyMat);
  binoBridge.position.set(0, 0.005, 0.04);
  binoGroup.add(binoBridge);
  binoGroup.position.set(0.02, -0.26, 0.08);
  (bridgeCaptain.userData.rightForearm as THREE.Group | undefined)?.add(binoGroup);
  bridgeGroup.add(bridgeCaptain);

  const bridgeSailor = buildRealisticPerson(
    {
      seed: 3002,
      age: 'young',
      build: 'slim',
      hairStyle: 'wavy',
      eyeColor: 0x4b5f42,
      expression: 'worried',
      coatColor: 0x1e3a5f,
      pantsColor: 0x1e293b,
      skinColor: 0xe3b896,
      hairColor: 0x4a2f1d,
      mariniere: true,
      scarfColor: 0x991b1b,
      pompom: true,
      hatType: 'cap',
      hatColor: 0x0f172a,
      armPose: 'relaxed',
      scale: 0.96,
    },
    track
  );
  bridgeSailor.position.set(0.92, 0, 2.72);
  bridgeSailor.rotation.y = -0.24;
  bridgeGroup.add(bridgeSailor);

  // Worried Bridge Speech Bubbles + Subtle Eerie Fog Alert Strobe Light!
  const makeBridgeBubble = () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = track(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false }));
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(1.55, 0.39, 1);
    sprite.visible = false;
    return { sprite, canvas: c, tex, lastText: '' };
  };
  const drawBubble = (b: { canvas: HTMLCanvasElement; tex: THREE.CanvasTexture; lastText: string }, text: string, borderCol: string) => {
    if (b.lastText === text) return;
    b.lastText = text;
    const ctx = b.canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = 'rgba(10, 22, 28, 0.92)';
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(10, 10, 492, 88, 22);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(238, 96);
    ctx.lineTo(256, 122);
    ctx.lineTo(274, 96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f1f5f9';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 54);
    b.tex.needsUpdate = true;
  };
  const captainBubble = makeBridgeBubble();
  captainBubble.sprite.position.set(0, 2.15, 0);
  bridgeCaptain.add(captainBubble.sprite);
  const sailorBubble = makeBridgeBubble();
  sailorBubble.sprite.position.set(0, 2.12, 0);
  bridgeSailor.add(sailorBubble.sprite);

  const bridgeAlertLight = new THREE.PointLight(0xff4f4f, 0, 9.5, 1.8);
  bridgeAlertLight.position.set(0, 2.35, 2.8);
  bridgeGroup.add(bridgeAlertLight);

  const captainLines = [
    'Ce brouillard n’est pas normal…',
    'La boussole s’affole toute seule !',
    'On ne voit même plus l’étrave !',
    'Cette brume est glaciale…',
    'Plus aucun signal radio !',
  ];
  const sailorLines = [
    'Capitaine, le radar délire !',
    'La barre résiste toute seule !',
    'La côte a disparu d’un coup !',
    'On devrait virer de bord !',
    'Quelque chose cloche ici…',
  ];
  const captainPanicLines = [
    'Où est passée la passerelle ?!',
    'Par tous les vents, plus de timonerie !',
    'Quel sortilège nous ramène ici ?!',
    'Les instruments ont tous disparu !',
  ];
  const sailorPanicLines = [
    'Capitaine ! La cabine n’existe plus !',
    'On est sur une galère antique !',
    'Comment on va gouverner ça ?!',
    'Au secours, le brouillard nous avale !',
  ];

  // Smoke puffs shared across funnel eras
  const smokeMat = track(
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.55, depthWrite: false })
  );
  const smokePuffs: { mesh: THREE.Mesh; life: number; maxLife: number; stackIdx: number }[] = [];
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(track(new THREE.SphereGeometry(0.65, 8, 6)), smokeMat);
    m.visible = false;
    shipGroup.add(m);
    smokePuffs.push({ mesh: m, life: (i / 18) * 3.5, maxLife: 3.5, stackIdx: i % 2 });
  }

  const update = (
    elapsed: number,
    dt: number,
    eraIdx: number,
    isMoving: boolean,
    moored: boolean,
    fogAnxiety = 0,
    showBubbles = true
  ) => {
    eraGroups.forEach((grp, idx) => {
      grp.visible = idx === eraIdx;
    });
    interiorGroups.forEach((grp, idx) => {
      grp.visible = idx === eraIdx;
    });
    bridgeEraGroups.forEach((grp, idx) => {
      grp.visible = idx === eraIdx;
    });
    quartersEraGroups.forEach((grp, idx) => {
      grp.visible = idx === eraIdx;
    });
    portGateGroups.forEach((gate) => {
      gate.visible = !moored;
    });

    animPaddleWheels.forEach((w) => {
      if (eraIdx === 4) w.rotation.x += dt * (isMoving ? 1.6 : 0.35);
    });
    animRadars.forEach((r) => {
      r.rotation.y += dt * (fogAnxiety > 0.45 ? 2.65 : 1.45);
    });
    animWheels.forEach((wh) => {
      wh.rotation.z =
        fogAnxiety > 0.35
          ? Math.sin(elapsed * 2.8) * 0.35 + Math.sin(elapsed * 7.2) * 0.08
          : Math.sin(elapsed * 0.48) * 0.25;
    });
    if (lidarSpinner && eraIdx === 0) {
      lidarSpinner.rotation.y += dt * (fogAnxiety > 0.45 ? 5.2 : 3.1);
    }
    if (surfaceDrone && eraIdx === 0) {
      const a = elapsed * 0.48;
      surfaceDrone.position.set(
        Math.cos(a) * 11.4,
        -1.82 + Math.sin(elapsed * 2.2) * 0.16,
        Math.sin(a) * 16.5
      );
      surfaceDrone.rotation.y = -a;
      surfaceDrone.visible = !moored;
    }
    if (holoCore && eraIdx === 0) {
      holoCore.rotation.y += dt * 0.9;
      holoCore.children[1].rotation.x += dt * 0.7;
      holoCore.children[2].rotation.z -= dt * 0.55;
    }
    animTapeReels.forEach((reel, idx) => {
      if (eraIdx === 3) reel.rotation.x += dt * (idx === 0 ? 1.9 : -1.5);
    });
    animGears.forEach((gObj) => {
      if (eraIdx === 4) gObj.mesh.rotation.z += dt * gObj.speed;
    });
    if (antikytheraDial && eraIdx === 6) {
      antikytheraDial.rotation.z += dt * 0.45;
    }
    animBlinkingLamps.forEach((b) => {
      const on = Math.sin(elapsed * (fogAnxiety > 0.5 ? 11.5 : 5.2) + b.phase) > 0.05;
      b.mat.color.setHex(on ? b.baseHex : 0x1a1a1a);
    });

    if (eraIdx === 6) {
      const oarSpeed = isMoving ? 2.4 : 0.85;
      // Natural 4-phase human rowing kinematics for all 8 oarsmen with HANDS LOCKED TO THE OAR GRIP!
      const tmpHandL = new THREE.Vector3();
      const tmpHandR = new THREE.Vector3();
      const tmpGripMid = new THREE.Vector3();
      const tmpVec = new THREE.Vector3();
      animRowers.forEach(({ person, side, phase, effort, leanBias, oarPivot }) => {
        const theta = elapsed * oarSpeed + phase;
        const s = Math.sin(theta);
        const c = Math.cos(theta);
        const stroke = s - 0.16 * Math.sin(2 * theta);
        const pullPhase = THREE.MathUtils.clamp((1 - stroke) * 0.5, 0, 1);

        const rTorso = person.userData.torso as THREE.Group | undefined;
        const rHead = person.userData.head as THREE.Group | undefined;
        const rRa = person.userData.rightArm as THREE.Group | undefined;
        const rRf = person.userData.rightForearm as THREE.Group | undefined;
        const rLa = person.userData.leftArm as THREE.Group | undefined;
        const rLf = person.userData.leftForearm as THREE.Group | undefined;
        const rLegL = person.userData.leftLeg as THREE.Group | undefined;
        const rLegR = person.userData.rightLeg as THREE.Group | undefined;
        const rKneeL = person.userData.leftKnee as THREE.Group | undefined;
        const rKneeR = person.userData.rightKnee as THREE.Group | undefined;

        if (rTorso) {
          rTorso.position.y = 0.96 - Math.abs(stroke) * 0.022 + Math.sin(theta * 2) * 0.008;
          // Deep forward reach toward stern on catch, powerful upright/backward drive!
          rTorso.rotation.x = 0.24 + stroke * 0.34 * effort + leanBias;
          rTorso.rotation.y = side * stroke * 0.08;
          rTorso.rotation.z = side * stroke * 0.04;
        }
        if (rHead) {
          rHead.rotation.x = -0.14 - stroke * 0.2;
          rHead.rotation.y = -side * (0.08 + c * 0.06);
        }
        if (rRa && rLa && rRf && rLf) {
          // Both arms reach straight forward onto the oar handle, bending elbows smoothly during the pull
          const elbowBend = 0.18 + Math.pow(pullPhase, 1.15) * 0.92;
          rRa.rotation.x = -1.34 + pullPhase * 0.44;
          rLa.rotation.x = -1.34 + pullPhase * 0.44;
          rRf.rotation.x = -elbowBend;
          rLf.rotation.x = -elbowBend;
          rRa.rotation.z = -0.05;
          rLa.rotation.z = 0.05;
        }
        if (rLegL && rLegR && rKneeL && rKneeR) {
          // Clearly visible bent legs braced on the wooden foot stretcher!
          rLegL.rotation.x = -1.48 - stroke * 0.08;
          rLegR.rotation.x = -1.48 - stroke * 0.08;
          rKneeL.rotation.x = 1.48 + stroke * 0.12;
          rKneeR.rotation.x = 1.48 + stroke * 0.12;
        }

        // Exact handle-locking: aim the continuous oar shaft directly through the midpoint of BOTH hands!
        if (rLf && rRf) {
          person.updateMatrixWorld(true);
          tmpHandL.set(0, -0.28, 0);
          tmpHandR.set(0, -0.28, 0);
          rLf.localToWorld(tmpHandL);
          rRf.localToWorld(tmpHandR);
          tmpGripMid.addVectors(tmpHandL, tmpHandR).multiplyScalar(0.5);
          if (oarPivot.parent) {
            oarPivot.parent.worldToLocal(tmpGripMid);
          }
          tmpVec.subVectors(tmpGripMid, oarPivot.position);
          // For side=+1, grip lies along -X from pivot; for side=-1, grip lies along +X from pivot
          const horizX = Math.max(0.4, Math.abs(tmpVec.x));
          const pitchAim = Math.atan2(tmpVec.y, horizX);
          oarPivot.rotation.y = side * Math.atan2(tmpVec.z, horizX);
          oarPivot.rotation.z = -side * THREE.MathUtils.clamp(pitchAim, -0.32, 0.32);
        }
        animatePersonNaturalLife(person, elapsed, { tired: effort < 1.0 });
      });

      // AUTHORITATIVE Hortator drummer commanding the galley rhythm with sweeping powerful strikes!
      if (galleyDrummer) {
        const beatPhase = elapsed * oarSpeed;
        const strikeL = Math.pow(Math.max(0, Math.sin(beatPhase)), 3.2);
        const strikeR = Math.pow(Math.max(0, Math.sin(beatPhase + Math.PI)), 3.2);
        const windL = Math.max(0, -Math.sin(beatPhase));
        const windR = Math.max(0, -Math.sin(beatPhase + Math.PI));

        const dTorso = galleyDrummer.userData.torso as THREE.Group | undefined;
        const dHead = galleyDrummer.userData.head as THREE.Group | undefined;
        const dRa = galleyDrummer.userData.rightArm as THREE.Group | undefined;
        const dRf = galleyDrummer.userData.rightForearm as THREE.Group | undefined;
        const dLa = galleyDrummer.userData.leftArm as THREE.Group | undefined;
        const dLf = galleyDrummer.userData.leftForearm as THREE.Group | undefined;
        const dLegL = galleyDrummer.userData.leftLeg as THREE.Group | undefined;
        const dLegR = galleyDrummer.userData.rightLeg as THREE.Group | undefined;
        const dKneeL = galleyDrummer.userData.leftKnee as THREE.Group | undefined;
        const dKneeR = galleyDrummer.userData.rightKnee as THREE.Group | undefined;

        const impact = strikeL + strikeR;
        if (dTorso) {
          dTorso.position.y = 0.96 - impact * 0.048;
          dTorso.rotation.x = 0.16 + impact * 0.2;
          dTorso.rotation.y = (strikeL - strikeR) * 0.24;
          dTorso.rotation.z = Math.sin(beatPhase) * 0.07;
        }
        if (dHead) {
          // Stern commanding head sweeps scanning left and right rows of oarsmen!
          dHead.rotation.x = 0.05 + impact * 0.18;
          dHead.rotation.y = Math.sin(beatPhase * 0.5) * 0.42;
        }
        if (dLa && dLf && dRa && dRf) {
          // High raised commanding windup followed by fierce downward slam onto the drumhead!
          dLa.rotation.x = -1.65 * windL - 0.65 * strikeL - 0.25;
          dLf.rotation.x = -1.15 * windL - 0.18 * strikeL - 0.15;
          dLa.rotation.z = -0.22 - windL * 0.14;
          dRa.rotation.x = -1.65 * windR - 0.65 * strikeR - 0.25;
          dRf.rotation.x = -1.15 * windR - 0.18 * strikeR - 0.15;
          dRa.rotation.z = 0.22 + windR * 0.14;
        }
        if (dLegL && dLegR && dKneeL && dKneeR) {
          // Firm authoritative wide stance leaning into every beat
          dLegL.rotation.x = -0.18 - impact * 0.1;
          dLegR.rotation.x = -0.14 - impact * 0.1;
          dLegL.rotation.z = -0.09;
          dLegR.rotation.z = 0.09;
          dKneeL.rotation.x = 0.26 + impact * 0.16;
          dKneeR.rotation.x = 0.26 + impact * 0.16;
        }
        animatePersonNaturalLife(galleyDrummer, elapsed);
      }

      // Flicker bronze fire braziers & heavy boom recoil on drum!
      galleyTorches.forEach(({ flame, phase }) => {
        const fl = 0.88 + Math.sin(elapsed * 13.5 + phase) * 0.16 + Math.cos(elapsed * 21.0 + phase * 1.4) * 0.09;
        flame.scale.set(0.95 + (fl - 0.88) * 0.4, fl * 1.2, 0.95 + (fl - 0.88) * 0.4);
      });
      if (galleyDrum) {
        const beat = Math.max(
          Math.pow(Math.max(0, Math.sin(elapsed * oarSpeed)), 6),
          Math.pow(Math.max(0, Math.sin(elapsed * oarSpeed + Math.PI)), 6)
        );
        galleyDrum.scale.set(1 + beat * 0.065, 1 - beat * 0.06, 1 + beat * 0.065);
      }
    }

    if (bridgeHoloMap && eraIdx === 0) {
      bridgeHoloMap.rotation.y += dt * (fogAnxiety > 0.45 ? 1.65 : 0.72);
      bridgeHoloMap.children[1].rotation.z += dt * (fogAnxiety > 0.45 ? 1.4 : 0.55);
    }
    animHammocks.forEach((h, i) => {
      if (eraIdx === 5) {
        h.rotation.z = Math.sin(elapsed * 1.15 + i * 1.4) * (isMoving ? 0.14 : 0.03);
      }
    });

    // Subtle pulsing red bridge alarm glow when engulfed in oppressive weird fog!
    bridgeAlertLight.intensity =
      fogAnxiety > 0.4 ? (Math.sin(elapsed * 3.8) * 0.5 + 0.5) * 1.85 * fogAnxiety : 0;

    // Live Bridge Crew animations (switch to visibly panicked crew inside SALON in Antiquity, Era 6!)
    {
      const inAntiquity = eraIdx === 6;
      const targetParent = inAntiquity ? salonGroup : bridgeGroup;
      if (bridgeCaptain.parent !== targetParent) targetParent.add(bridgeCaptain);
      if (bridgeSailor.parent !== targetParent) targetParent.add(bridgeSailor);

      const anxious = inAntiquity || fogAnxiety > 0.32;
      captainBubble.sprite.visible = anxious && showBubbles;
      sailorBubble.sprite.visible = anxious && showBubbles;
      if (inAntiquity) {
        drawBubble(
          captainBubble,
          captainPanicLines[Math.floor(elapsed / 3.4) % captainPanicLines.length],
          '#ef4444'
        );
        drawBubble(
          sailorBubble,
          sailorPanicLines[Math.floor((elapsed + 1.7) / 3.6) % sailorPanicLines.length],
          '#f97316'
        );
      } else if (anxious) {
        drawBubble(captainBubble, captainLines[Math.floor(elapsed / 4.2) % captainLines.length], '#f59e0b');
        drawBubble(sailorBubble, sailorLines[Math.floor((elapsed + 2.1) / 4.5) % sailorLines.length], '#38bdf8');
      }

      const cTorso = bridgeCaptain.userData.torso as THREE.Group | undefined;
      const cHead = bridgeCaptain.userData.head as THREE.Group | undefined;
      const cRa = bridgeCaptain.userData.rightArm as THREE.Group | undefined;
      const cRf = bridgeCaptain.userData.rightForearm as THREE.Group | undefined;
      const cLa = bridgeCaptain.userData.leftArm as THREE.Group | undefined;
      const cLf = bridgeCaptain.userData.leftForearm as THREE.Group | undefined;
      const cLegL = bridgeCaptain.userData.leftLeg as THREE.Group | undefined;
      const cLegR = bridgeCaptain.userData.rightLeg as THREE.Group | undefined;
      const cKneeL = bridgeCaptain.userData.leftKnee as THREE.Group | undefined;
      const cKneeR = bridgeCaptain.userData.rightKnee as THREE.Group | undefined;

      const sTorso = bridgeSailor.userData.torso as THREE.Group | undefined;
      const sHead = bridgeSailor.userData.head as THREE.Group | undefined;
      const sRa = bridgeSailor.userData.rightArm as THREE.Group | undefined;
      const sRf = bridgeSailor.userData.rightForearm as THREE.Group | undefined;
      const sLa = bridgeSailor.userData.leftArm as THREE.Group | undefined;
      const sLf = bridgeSailor.userData.leftForearm as THREE.Group | undefined;
      const sLegL = bridgeSailor.userData.leftLeg as THREE.Group | undefined;
      const sLegR = bridgeSailor.userData.rightLeg as THREE.Group | undefined;
      const sKneeL = bridgeSailor.userData.leftKnee as THREE.Group | undefined;
      const sKneeR = bridgeSailor.userData.rightKnee as THREE.Group | undefined;

      const wheelRot = animWheels.length > 0 ? animWheels[0].rotation.z : 0;

      if (inAntiquity) {
        // Grounded, realistic panicked pacing (bent knees, counter-rotating torso, urgent protective gestures — NO floating hops or windmill arms!)
        const cWalk = elapsed * 3.4;
        const cStepL = Math.sin(cWalk);
        const cStepR = -cStepL;
        bridgeCaptain.position.set(
          -0.48 + Math.sin(elapsed * 0.92) * 0.24,
          0,
          0.32 + Math.cos(elapsed * 0.78) * 0.56
        );
        bridgeCaptain.rotation.y = Math.PI + Math.sin(elapsed * 1.15) * 0.52;

        if (cTorso) {
          cTorso.position.y = 0.95 - Math.abs(Math.cos(cWalk)) * 0.025;
          cTorso.rotation.x = 0.12 + Math.sin(elapsed * 2.1) * 0.03;
          cTorso.rotation.y = Math.sin(cWalk) * 0.11;
          cTorso.rotation.z = Math.sin(elapsed * 1.7) * 0.05;
        }
        if (cRa && cLa && cRf && cLf) {
          // Right hand holds binoculars near chest/eyes glancing anxiously, left hand gestures firmly
          const glance = THREE.MathUtils.smoothstep(Math.sin(elapsed * 1.6), -0.3, 0.7);
          cRa.rotation.x = -0.62 - glance * 0.65;
          cRf.rotation.x = -0.78 - glance * 0.35;
          cRa.rotation.z = -0.14;
          cLa.rotation.x = -0.58 + Math.sin(elapsed * 3.2) * 0.24;
          cLf.rotation.x = -0.82 + Math.cos(elapsed * 2.9) * 0.22;
          cLa.rotation.z = 0.22;
        }
        if (cHead) {
          cHead.rotation.y = Math.sin(elapsed * 2.3) * 0.48;
          cHead.rotation.x = -0.08 + Math.cos(elapsed * 2.0) * 0.1;
        }
        if (cLegL && cLegR && cKneeL && cKneeR) {
          cLegL.rotation.x = cStepL * 0.34;
          cLegR.rotation.x = cStepR * 0.34;
          cKneeL.rotation.x = Math.max(0, cStepL) * 0.52 + 0.08;
          cKneeR.rotation.x = Math.max(0, cStepR) * 0.52 + 0.08;
        }

        const sWalk = elapsed * 3.8 + 1.2;
        const sStepL = Math.sin(sWalk);
        const sStepR = -sStepL;
        bridgeSailor.position.set(
          0.5 + Math.cos(elapsed * 1.05) * 0.22,
          0,
          -1.08 + Math.sin(elapsed * 0.88) * 0.62
        );
        bridgeSailor.rotation.y = Math.sin(elapsed * 1.35 + 0.7) * 0.62;

        if (sTorso) {
          sTorso.position.y = 0.95 - Math.abs(Math.cos(sWalk)) * 0.028;
          sTorso.rotation.x = 0.15 + Math.cos(elapsed * 2.4) * 0.03;
          sTorso.rotation.y = -Math.sin(sWalk) * 0.13;
          sTorso.rotation.z = Math.cos(elapsed * 1.9) * 0.055;
        }
        if (sRa && sLa && sRf && sLf) {
          // Urgent pointing toward oarsmen & clutching cap/chest
          sRa.rotation.x = -0.88 + Math.sin(elapsed * 2.8) * 0.26;
          sRf.rotation.x = -0.45 + Math.cos(elapsed * 2.8) * 0.22;
          sRa.rotation.z = -0.18;
          sLa.rotation.x = -0.78 + Math.cos(elapsed * 3.1) * 0.22;
          sLf.rotation.x = -0.95;
          sLa.rotation.z = 0.16;
        }
        if (sHead) {
          sHead.rotation.y = Math.cos(elapsed * 2.7) * 0.56;
          sHead.rotation.x = -0.12 + Math.sin(elapsed * 2.2) * 0.12;
        }
        if (sLegL && sLegR && sKneeL && sKneeR) {
          sLegL.rotation.x = sStepL * 0.36;
          sLegR.rotation.x = sStepR * 0.36;
          sKneeL.rotation.x = Math.max(0, sStepL) * 0.56 + 0.1;
          sKneeR.rotation.x = Math.max(0, sStepR) * 0.56 + 0.1;
        }
      } else {
        // Restore standard positions inside upper wheelhouse (Eras 0–5) with natural grounded human balance
        bridgeCaptain.position.set(-1.12, 0, eraIdx === 5 ? 2.15 : 2.05);
        bridgeCaptain.rotation.y = 0.12 + Math.sin(elapsed * 0.26) * 0.09;
        bridgeSailor.position.set(0.92, 0, eraIdx === 5 ? 2.45 : 2.72);
        bridgeSailor.rotation.y = -0.24 + Math.sin(elapsed * 0.32 + 0.8) * 0.06;

        // Subtle athletic knee bend compensating ship roll (human weight shift!)
        const rollSway = Math.sin(elapsed * 0.95) * (isMoving ? 0.065 : 0.025);
        if (cLegL && cLegR && cKneeL && cKneeR) {
          cLegL.rotation.x = -0.05 + rollSway * 0.4;
          cLegR.rotation.x = -0.03 - rollSway * 0.4;
          cKneeL.rotation.x = 0.09 - Math.min(0, rollSway) * 0.8;
          cKneeR.rotation.x = 0.07 + Math.max(0, rollSway) * 0.8;
        }
        if (sLegL && sLegR && sKneeL && sKneeR) {
          sLegL.rotation.x = -0.06 - rollSway * 0.4;
          sLegR.rotation.x = -0.04 + rollSway * 0.4;
          sKneeL.rotation.x = 0.1 + Math.max(0, rollSway) * 0.8;
          sKneeR.rotation.x = 0.08 - Math.min(0, rollSway) * 0.8;
        }

        const cBreath = Math.sin(elapsed * (anxious ? 3.2 : 1.45));
        const cCycle = elapsed % 14.0;
        if (cTorso) {
          cTorso.position.y = 0.96 + cBreath * 0.011;
          cTorso.rotation.z = rollSway * 0.85;
          cTorso.rotation.x = anxious ? 0.09 + cBreath * 0.015 : 0.02 + cBreath * 0.01;
          cTorso.rotation.y = Math.sin(elapsed * 0.42) * 0.08;
        }
        if (anxious) {
          const checkSide = Math.sin(elapsed * 1.35);
          if (cRa && cRf) {
            cRa.rotation.x = -1.28 + Math.sin(elapsed * 5.0) * 0.025;
            cRf.rotation.x = -1.04;
            cRa.rotation.z = -0.15;
          }
          if (cLa && cLf) {
            cLa.rotation.x = -0.78 + Math.sin(elapsed * 2.4) * 0.16;
            cLf.rotation.x = -0.68 + Math.cos(elapsed * 2.4) * 0.12;
            cLa.rotation.z = 0.12;
          }
          if (cHead) {
            cHead.rotation.y = checkSide * 0.36;
            cHead.rotation.x = -0.05 + Math.cos(elapsed * 1.9) * 0.06;
          }
        } else if (cCycle < 5.5) {
          // Smooth binocular scan of the horizon
          const lift = THREE.MathUtils.smoothstep(Math.sin((cCycle / 5.5) * Math.PI), 0.0, 0.28);
          if (cRa && cRf) {
            cRa.rotation.x = -1.32 * lift;
            cRf.rotation.x = -1.06 * lift;
            cRa.rotation.z = -0.14 * lift;
          }
          if (cLa && cLf) {
            cLa.rotation.x = -0.32 - 0.15 * lift;
            cLf.rotation.x = -0.62 - 0.1 * lift;
            cLa.rotation.z = 0.06;
          }
          if (cHead) {
            cHead.rotation.y = Math.sin(elapsed * 0.85) * 0.26;
            cHead.rotation.x = -0.04;
          }
        } else if (cCycle < 9.5) {
          // Checking binnacle compass & gauges with thoughtful hand movement
          if (cRa && cRf) {
            cRa.rotation.x = -0.22 + Math.sin(elapsed * 1.5) * 0.04;
            cRf.rotation.x = -0.34;
            cRa.rotation.z = 0;
          }
          if (cLa && cLf) {
            cLa.rotation.x = -0.88 + Math.sin(elapsed * 2.0) * 0.12;
            cLf.rotation.x = -0.45 + Math.cos(elapsed * 1.8) * 0.08;
            cLa.rotation.z = 0.08;
          }
          if (cHead) {
            cHead.rotation.y = -0.24 + Math.sin(elapsed * 1.1) * 0.14;
            cHead.rotation.x = 0.14;
          }
        } else {
          // Resting hands calmly at hip / belt watching the sea
          if (cRa && cRf) {
            cRa.rotation.x = -0.32 + cBreath * 0.025;
            cRf.rotation.x = -0.52;
            cRa.rotation.z = -0.06;
          }
          if (cLa && cLf) {
            cLa.rotation.x = -0.3 + cBreath * 0.025;
            cLf.rotation.x = -0.48;
            cLa.rotation.z = 0.06;
          }
          if (cHead) {
            cHead.rotation.y = Math.sin(elapsed * 0.72) * 0.18;
            cHead.rotation.x = 0.04;
          }
        }

        // Helmsman Sailor: hands track the live rotation of the ship's wheel smoothly!
        const sBreath = Math.sin(elapsed * (anxious ? 3.5 : 1.6) + 1.0);
        if (sTorso) {
          sTorso.position.y = 0.96 + sBreath * 0.011;
          sTorso.rotation.y = -wheelRot * 0.35;
          sTorso.rotation.z = -rollSway * 0.7 + wheelRot * 0.12;
          sTorso.rotation.x = anxious ? 0.1 + sBreath * 0.018 : 0.04;
        }
        if (sRa && sLa && sRf && sLf) {
          sLa.rotation.x = -0.94 + wheelRot * 0.78;
          sRa.rotation.x = -0.94 - wheelRot * 0.78;
          sLf.rotation.x = -0.42 - Math.max(0, wheelRot) * 0.3;
          sRf.rotation.x = -0.42 - Math.max(0, -wheelRot) * 0.3;
          sLa.rotation.z = 0.08 + wheelRot * 0.12;
          sRa.rotation.z = -0.08 + wheelRot * 0.12;
        }
        if (sHead) {
          sHead.rotation.y = anxious
            ? Math.sin(elapsed * 1.85 + 0.8) * 0.38
            : -wheelRot * 0.25 + Math.sin(elapsed * 0.65 + 0.6) * 0.18;
          sHead.rotation.x = anxious
            ? -0.04 + Math.cos(elapsed * 2.2) * 0.08
            : 0.06 + Math.cos(elapsed * 0.5) * 0.06;
        }
      }
      animatePersonNaturalLife(bridgeCaptain, elapsed, { tired: anxious });
      animatePersonNaturalLife(bridgeSailor, elapsed, { tired: anxious });
    }

    const activeStacks = animSmokeStacks.filter((s) => s.eraIdx === eraIdx);
    smokePuffs.forEach((p) => {
      if (activeStacks.length === 0) {
        p.mesh.visible = false;
        return;
      }
      p.life += dt;
      if (p.life > p.maxLife) p.life -= p.maxLife;
      const frac = p.life / p.maxLife;
      const src = activeStacks[p.stackIdx % activeStacks.length];
      p.mesh.visible = true;
      p.mesh.position.set(
        src.pos.x + Math.sin(elapsed + p.stackIdx) * 0.42 * frac,
        src.pos.y + frac * 5.4,
        src.pos.z - frac * 6.8
      );
      const s = 0.65 + frac * 2.15;
      p.mesh.scale.set(s, s * 0.72, s);
    });
  };

  return { eraGroups, interiorGroups, bridgeEraGroups, quartersEraGroups, portGateGroups, update };
}
