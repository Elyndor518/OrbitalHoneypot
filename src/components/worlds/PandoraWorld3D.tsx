import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Rocket,
  Sparkles,
  X,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import {
  FUTURE_TECH_ARTICLES,
  FUTURE_TECH_ARTICLES_BY_ID,
} from '../../data/futureTechArticles';
import {
  attachStudioEnvironment,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { AgentBottomBar } from './AgentBottomBar';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';

const HAND_CURSOR = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><path fill='%23ffffff' stroke='%230f172a' stroke-width='2' stroke-linejoin='round' d='M12 4a2 2 0 0 1 4 0v9h1a2 2 0 0 1 4 0v1h1a2 2 0 0 1 4 0v8c0 4.4-3.6 8-8 8h-3c-3.5 0-6.2-2-7.8-5.1L4.6 19a2 2 0 0 1 3.4-2.1L10 19.5V4a2 2 0 0 1 2 0Z'/></svg>") 10 2, pointer`;

const TREE_CENTER = { x: 0, z: -4 };

interface WalkZone {
  x: number;
  z: number;
  r: number;
  y: number;
}

function createBluePandoraGroundMaps(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
} {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#040c1e';
  ctx.fillRect(0, 0, size, size);

  const hBuf = new Float32Array(size * size);

  // Damp twilight soil lit by emerald-turquoise bioluminescent moss patches
  for (let i = 0; i < 72; i++) {
    const x = (i * 131 + 29) % size;
    const y = (i * 89 + 47) % size;
    const r = 24 + (i % 5) * 18;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(
      0,
      i % 3 === 0
        ? 'rgba(45, 212, 191, 0.44)'
        : i % 3 === 1
          ? 'rgba(16, 185, 129, 0.38)'
          : 'rgba(6, 182, 212, 0.30)'
    );
    grad.addColorStop(1, 'rgba(4, 12, 30, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Luminous turquoise & emerald root glow streams across forest floor
  for (let i = 0; i < 30; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(94, 234, 212, 0.42)' : 'rgba(52, 211, 153, 0.36)';
    ctx.lineWidth = i % 3 === 0 ? 3.4 : 2.0;
    ctx.beginPath();
    const sy = (i * 17) % size;
    ctx.moveTo(0, sy);
    for (let x = 32; x <= size; x += 32) {
      ctx.lineTo(x, sy + Math.sin(x * 0.03 + i * 1.4) * 20);
    }
    ctx.stroke();
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const mound = Math.sin(x * 0.045) * Math.cos(y * 0.045) * 0.5;
      const vein = Math.sin(y * 0.14 + Math.sin(x * 0.03) * 2.2) * 0.3;
      const grit = (((x * 41 + y * 97) % 19) / 19 - 0.5) * 0.35;
      hBuf[y * size + x] = mound + vein + grit;
    }
  }

  // Glowing turquoise moss micro-spores in damp soil
  for (let i = 0; i < 3200; i++) {
    const x = (i * 73) % size;
    const y = (i * 139) % size;
    ctx.fillStyle =
      i % 6 === 0
        ? 'rgba(153, 246, 228, 0.36)'
        : i % 10 === 0
          ? 'rgba(52, 211, 153, 0.30)'
          : 'rgba(5, 16, 36, 0.38)';
    ctx.fillRect(x, y, 2, 2);
  }

  const nCan = document.createElement('canvas');
  nCan.width = size;
  nCan.height = size;
  const nctx = nCan.getContext('2d')!;
  const img = nctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (hBuf[y * size + xp] - hBuf[y * size + xm]) * 1.8;
      const dy = (hBuf[yp * size + x] - hBuf[ym * size + x]) * 1.8;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const off = (y * size + x) * 4;
      img.data[off] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      img.data[off + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      img.data[off + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      img.data[off + 3] = 255;
    }
  }
  nctx.putImageData(img, 0, 0);

  const albedo = new THREE.CanvasTexture(canvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = albedo.wrapT = THREE.RepeatWrapping;
  albedo.repeat.set(16, 16);
  albedo.anisotropy = maxAnisotropy;

  const normal = new THREE.CanvasTexture(nCan);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(16, 16);
  normal.anisotropy = maxAnisotropy;

  return { albedo, normal };
}

function createOrganicBarkMaps(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
} {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#182235';
  ctx.fillRect(0, 0, size, size);

  const hBuf = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const furrow = Math.sin(x * 0.14 + Math.sin(y * 0.025) * 2.1);
      const fine = Math.cos(x * 0.35 + y * 0.06) * 0.4;
      const grit = (((x * 31 + y * 71) % 13) / 13 - 0.5) * 0.35;
      hBuf[y * size + x] = furrow + fine + grit;
    }
  }

  for (let x = 0; x < size; x += 6) {
    const shade = (Math.sin(x * 0.19) + 1) * 0.5;
    ctx.strokeStyle =
      shade > 0.55
        ? 'rgba(58, 74, 104, 0.7)'
        : shade < 0.3
          ? 'rgba(6, 11, 22, 0.88)'
          : 'rgba(30, 41, 64, 0.5)';
    ctx.lineWidth = 3 + (x % 4);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 28; y <= size; y += 28) {
      ctx.lineTo(x + Math.sin(y * 0.025 + x * 0.08) * 6, y);
    }
    ctx.stroke();
  }

  for (let i = 0; i < 28; i++) {
    const kx = (i * 83 + 21) % size;
    const ky = (i * 137 + 33) % size;
    ctx.strokeStyle = 'rgba(10, 16, 30, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(kx, ky, 10 + (i % 6), 24 + (i % 10), 0.12, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 0; i < 22; i++) {
    const vx = (i * 25 + 10) % size;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(45, 212, 191, 0.54)' : 'rgba(52, 211, 153, 0.42)';
    ctx.lineWidth = i % 3 === 0 ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.moveTo(vx, 0);
    for (let y = 28; y <= size; y += 28) {
      ctx.lineTo(vx + Math.cos(y * 0.03 + i) * 9, y);
    }
    ctx.stroke();
  }

  const nCan = document.createElement('canvas');
  nCan.width = size;
  nCan.height = size;
  const nctx = nCan.getContext('2d')!;
  const img = nctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (hBuf[y * size + xp] - hBuf[y * size + xm]) * 2.1;
      const dy = (hBuf[yp * size + x] - hBuf[ym * size + x]) * 1.4;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const off = (y * size + x) * 4;
      img.data[off] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      img.data[off + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      img.data[off + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      img.data[off + 3] = 255;
    }
  }
  nctx.putImageData(img, 0, 0);

  const albedo = new THREE.CanvasTexture(canvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = albedo.wrapT = THREE.RepeatWrapping;
  albedo.repeat.set(3, 6);
  albedo.anisotropy = maxAnisotropy;

  const normal = new THREE.CanvasTexture(nCan);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(3, 6);
  normal.anisotropy = maxAnisotropy;

  return { albedo, normal };
}

function createPolyphemusTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#0f2862');
  grad.addColorStop(0.28, '#1d4ed8');
  grad.addColorStop(0.5, '#7dd3fc');
  grad.addColorStop(0.74, '#0284c7');
  grad.addColorStop(1, '#081838');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(224, 242, 254, 0.22)' : 'rgba(12, 74, 110, 0.28)';
    ctx.fillRect(0, (i * 14) % 256, 512, 6 + (i % 4) * 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBlueSkyBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#020817');
  grad.addColorStop(0.42, '#061f47');
  grad.addColorStop(0.76, '#0b3b75');
  grad.addColorStop(1, '#072752');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Luminous sapphire & ice-cyan aurora glow
  const aurora = ctx.createRadialGradient(256, 290, 12, 256, 290, 250);
  aurora.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
  aurora.addColorStop(0.5, 'rgba(37, 99, 235, 0.22)');
  aurora.addColorStop(1, 'rgba(2, 8, 23, 0)');
  ctx.fillStyle = aurora;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 260; i++) {
    const x = (i * 173 + 17) % 512;
    const y = (i * 97 + 11) % 340;
    const r = i % 8 === 0 ? 1.9 : 1.0;
    ctx.fillStyle = i % 4 === 0 ? 'rgba(186, 230, 253, 0.95)' : 'rgba(224, 242, 254, 0.78)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBlueSporeSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(125, 211, 252, 0.95)');
  grad.addColorStop(0.68, 'rgba(37, 99, 235, 0.42)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWillowStrandTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 512);

  // Silky dense weeping-willow curtain: radiant white/pale-lavender crown melting down into violet-magenta
  [14, 30, 46, 64, 82, 98, 114].forEach((cx, idx) => {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    grad.addColorStop(0.08, 'rgba(255, 255, 255, 0.96)');
    grad.addColorStop(0.32, 'rgba(245, 208, 254, 0.95)');
    grad.addColorStop(0.64, 'rgba(217, 70, 239, 0.88)');
    grad.addColorStop(0.88, 'rgba(168, 85, 247, 0.56)');
    grad.addColorStop(1, 'rgba(126, 34, 206, 0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = idx === 3 ? 3.2 : idx % 2 === 0 ? 2.0 : 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, 8);
    ctx.bezierCurveTo(
      cx + Math.sin(idx * 1.4) * 5,
      170,
      cx - Math.cos(idx * 1.2) * 5,
      340,
      cx + (idx - 3) * 1.1,
      504
    );
    ctx.stroke();

    for (let k = 0; k < 6; k++) {
      const py = 54 + k * 72 + (idx % 3) * 14;
      const g = ctx.createRadialGradient(cx, py, 0.5, cx, py, 5.5);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      g.addColorStop(1, k < 2 ? 'rgba(245, 208, 254, 0)' : 'rgba(192, 132, 252, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, py, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFracturedCliffGeometry(topR: number, botR: number, height: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(topR, botR, height, 18, 12);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const hNorm = (vy + height * 0.5) / height;
    const strata = 1 + 0.16 * Math.sin(hNorm * Math.PI * 6 + seed);
    const crag = 1 + 0.25 * Math.sin(ang * 3 + seed) + 0.14 * Math.cos(ang * 5 - hNorm * 3);
    pos.setXYZ(i, vx * strata * crag, vy, vz * strata * crag);
  }
  geo.computeVertexNormals();
  return geo;
}

function createCrossedCanopyClusterGeometry(): THREE.BufferGeometry {
  const buildFrond = (rotY: number) => {
    const g = new THREE.PlaneGeometry(4.6, 3.7, 3, 3);
    const lp = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < lp.count; i++) {
      const lx = lp.getX(i);
      const ly = lp.getY(i);
      lp.setZ(i, -(lx * lx * 0.08 + ly * ly * 0.05));
    }
    g.rotateY(rotY);
    g.computeVertexNormals();
    return g;
  };
  const g1 = buildFrond(0);
  const g2 = buildFrond(Math.PI / 2);

  // Merge two perpendicular arched fronds into a single volumetric canopy sprite geometry
  const p1 = g1.attributes.position.array as Float32Array;
  const p2 = g2.attributes.position.array as Float32Array;
  const n1 = g1.attributes.normal.array as Float32Array;
  const n2 = g2.attributes.normal.array as Float32Array;
  const u1 = g1.attributes.uv.array as Float32Array;
  const u2 = g2.attributes.uv.array as Float32Array;
  const i1 = g1.index!.array;
  const i2 = g2.index!.array;

  const vCount1 = p1.length / 3;
  const pos = new Float32Array(p1.length + p2.length);
  pos.set(p1, 0);
  pos.set(p2, p1.length);
  const norm = new Float32Array(n1.length + n2.length);
  norm.set(n1, 0);
  norm.set(n2, n1.length);
  const uv = new Float32Array(u1.length + u2.length);
  uv.set(u1, 0);
  uv.set(u2, u1.length);

  const idx = new Uint16Array(i1.length + i2.length);
  idx.set(i1, 0);
  for (let k = 0; k < i2.length; k++) idx[i1.length + k] = i2[k] + vCount1;

  g1.dispose();
  g2.dispose();

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.setIndex(new THREE.BufferAttribute(idx, 1));
  return merged;
}

function createBlueLeafSprayTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(30, 58, 138, 0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(128, 244);
  ctx.quadraticCurveTo(122, 130, 128, 22);
  ctx.stroke();

  for (let i = 0; i < 32; i++) {
    const t = i / 31;
    const side = i % 2 === 0 ? -1 : 1;
    const stemY = 234 - t * 204;
    const len = 36 + Math.sin(t * Math.PI) * 56;
    const ang = side * (0.45 + (1 - t) * 0.45);
    const tipX = 128 + Math.sin(ang) * len;
    const tipY = stemY - Math.cos(ang) * len * 0.65;

    const grad = ctx.createLinearGradient(128, stemY, tipX, tipY);
    grad.addColorStop(0, '#0f766e');
    grad.addColorStop(0.55, '#2dd4bf');
    grad.addColorStop(1, '#99f6e4');
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(128, stemY);
    ctx.quadraticCurveTo(
      128 + Math.sin(ang - side * 0.25) * len * 0.55,
      stemY - len * 0.45,
      tipX,
      tipY
    );
    ctx.quadraticCurveTo(
      128 + Math.sin(ang + side * 0.25) * len * 0.55,
      stemY - len * 0.1,
      128,
      stemY
    );
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTaperedOrganicBranchGeometry(
  curve: THREE.CatmullRomCurve3,
  tubularSegments: number,
  radialSegments: number,
  rStart: number,
  rEnd: number,
  fluteAmp = 0.14,
  fluteCount = 5
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const prevNormal = new THREE.Vector3();
  const refUp = new THREE.Vector3(0, 1, 0);
  const refAlt = new THREE.Vector3(1, 0, 0);

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    const pt = curve.getPointAt(u);
    const tangent = curve.getTangentAt(u).normalize();

    if (i === 0) {
      const ref = Math.abs(tangent.y) < 0.9 ? refUp : refAlt;
      binormal.crossVectors(tangent, ref).normalize();
      normal.crossVectors(binormal, tangent).normalize();
    } else {
      normal.copy(prevNormal);
      normal.addScaledVector(tangent, -normal.dot(tangent)).normalize();
      binormal.crossVectors(tangent, normal).normalize();
    }
    prevNormal.copy(normal);

    const taper = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(u, 0.82));

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const theta = v * Math.PI * 2;
      const flute = 1 + fluteAmp * Math.sin(theta * fluteCount + u * 5.2) * (1 - u * 0.45);
      const rad = taper * flute;
      const c = Math.cos(theta);
      const s = Math.sin(theta);

      positions.push(
        pt.x + (normal.x * c + binormal.x * s) * rad,
        pt.y + (normal.y * c + binormal.y * s) * rad,
        pt.z + (normal.z * c + binormal.z * s) * rad
      );
      uvs.push(v * 2, u * 4);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createArticleSlateTexture(
  title: string,
  category: string,
  zoneLabel: string,
  icon: string,
  read: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 310;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 310);
  grad.addColorStop(0, '#04142b');
  grad.addColorStop(1, '#0b2952');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 310);

  ctx.strokeStyle = read ? '#34d399' : '#38bdf8';
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 492, 290);

  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(`${icon}  ${category.toUpperCase()}`, 28, 50);

  ctx.fillStyle = '#93c5fd';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(zoneLabel, 28, 80);

  // Word-wrap article title
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 30px system-ui, sans-serif';
  const words = title.split(' ');
  const lines: string[] = [];
  let cur = '';
  words.forEach((w) => {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > 450) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  });
  if (cur) lines.push(cur);
  lines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, 28, 134 + idx * 40);
  });

  ctx.fillStyle = read ? '#6ee7b7' : '#bae6fd';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(read ? '✓ Lu · Cliquer pour relire' : '✋ Cliquer pour lire cet article →', 28, 274);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _forward = new THREE.Vector3();

// Spiral ascent path parameters inside/around the colossal tree
const SPIRAL_START_ANGLE = Math.PI * 0.62;
const SPIRAL_SWEEP = Math.PI * 2.45;
const SPIRAL_MAX_HEIGHT = 12.6;

function sampleTreeSpiral(t: number): { x: number; y: number; z: number; angle: number; radius: number } {
  const angle = SPIRAL_START_ANGLE + t * SPIRAL_SWEEP;
  const radius = 5.95 - Math.sin(t * Math.PI) * 0.45;
  return {
    x: TREE_CENTER.x + Math.cos(angle) * radius,
    y: t * SPIRAL_MAX_HEIGHT,
    z: TREE_CENTER.z + Math.sin(angle) * radius,
    angle,
    radius,
  };
}

export function PandoraWorld3D() {
  const { navigatePlanet, playSound, quip, sayPing, openGlossary, setView } = useQuest();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [readArticleIds, setReadArticleIds] = useState<string[]>([]);
  const [hoveredTarget, setHoveredTarget] = useState<{
    kind: 'article' | 'returnGate';
    articleId?: string;
    label: string;
  } | null>(null);
  const [playerAltitude, setPlayerAltitude] = useState(0);
  const [dockOpen, setDockOpen] = useState(false);

  const actionsRef = useRef({ navigatePlanet, playSound, quip, sayPing });
  actionsRef.current = { navigatePlanet, playSound, quip, sayPing };

  const navRef = useRef({
    posX: 0,
    posY: 0,
    posZ: 17.5,
    yaw: 0,
    pitch: 0.14,
    dragging: false,
    lastX: 0,
    lastY: 0,
    keys: new Set<string>(),
    stepPhase: 0,
    lastReportedAlt: -1,
  });

  const holdKey = (code: string, active: boolean) => {
    if (active) navRef.current.keys.add(code);
    else navRef.current.keys.delete(code);
  };

  useEffect(() => {
    actionsRef.current.sayPing(
      '💙 Bienvenue sur Sylvana ! Emprunte les racines lumineuses et grimpe le long de la spirale de l’Arbre-Monde pour découvrir les 6 articles dispersés dans ses branches.'
    );
  }, []);

  const openArticle = (articleId: string) => {
    const art = FUTURE_TECH_ARTICLES_BY_ID[articleId];
    if (!art) return;
    actionsRef.current.playSound('ok');
    setActiveArticleId(articleId);
    setReadArticleIds((prev) => (prev.includes(articleId) ? prev : [...prev, articleId]));
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030c20);
    scene.fog = new THREE.FogExp2(0x051430, 0.0145);
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      60,
      (container.clientWidth || 800) / (container.clientHeight || 500),
      0.1,
      230
    );
    camera.rotation.order = 'YXZ';
    camera.position.set(0, 2.08, 17.5);

    const disposables: { dispose: () => void }[] = [envTex];
    const interactiveTargets: THREE.Object3D[] = [];
    const walkZones: WalkZone[] = [];

    // Twilight Indigo-Teal Lighting + Luminous Lavender-White Tree Canopy Core
    const hemi = new THREE.HemisphereLight(0xc084fc, 0x064e3b, 1.05);
    scene.add(hemi);

    const moonKey = new THREE.DirectionalLight(0xa5f3fc, 1.35);
    moonKey.position.set(-22, 38, 22);
    if (!isSoftwareGl) {
      moonKey.castShadow = true;
      moonKey.shadow.mapSize.set(1024, 1024);
      moonKey.shadow.camera.left = -38;
      moonKey.shadow.camera.right = 38;
      moonKey.shadow.camera.top = 38;
      moonKey.shadow.camera.bottom = -38;
      moonKey.shadow.bias = -0.0005;
    }
    scene.add(moonKey);

    const eywaCoreLight = new THREE.PointLight(0xe879f9, 20, 46);
    eywaCoreLight.position.set(TREE_CENTER.x, 12.5, TREE_CENTER.z);
    scene.add(eywaCoreLight);

    const upperCanopyLight = new THREE.PointLight(0xf5d0fe, 22, 48);
    upperCanopyLight.position.set(TREE_CENTER.x, 22, TREE_CENTER.z);
    scene.add(upperCanopyLight);

    const rootGlowLight = new THREE.PointLight(0x2dd4bf, 14, 34);
    rootGlowLight.position.set(TREE_CENTER.x, 2.4, TREE_CENTER.z);
    scene.add(rootGlowLight);

    // 1. Sky Dome + Polyphemus Gas Giant in Luminous Blue
    const skyTex = createBlueSkyBackdropTexture();
    const skyGeo = new THREE.SphereGeometry(135, 32, 24);
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    const polyTex = createPolyphemusTexture();
    const polyGeo = new THREE.SphereGeometry(18, 36, 26);
    const polyMat = new THREE.MeshStandardMaterial({
      map: polyTex,
      roughness: 0.65,
      metalness: 0.05,
      emissive: 0x2563eb,
      emissiveIntensity: 0.3,
      fog: false,
    });
    const polyphemus = new THREE.Mesh(polyGeo, polyMat);
    polyphemus.position.set(-44, 52, -78);
    scene.add(polyphemus);

    const polyHaloTex = createBlueSporeSpriteTexture();
    const polyHaloMat = new THREE.SpriteMaterial({
      map: polyHaloTex,
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    const polyHalo = new THREE.Sprite(polyHaloMat);
    polyHalo.position.copy(polyphemus.position);
    polyHalo.scale.set(54, 54, 1);
    scene.add(polyHalo);

    disposables.push(skyTex, skyGeo, skyMat, polyTex, polyGeo, polyMat, polyHaloTex, polyHaloMat);

    // 2. Sculpted Bioluminescent Sapphire Valley Floor + Moss Normal Map + Rippling Spirit River
    const groundMaps = createBluePandoraGroundMaps(maxAniso);
    const groundGeo = new THREE.PlaneGeometry(164, 164, 96, 96);
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const gx = posAttr.getX(i);
      const gz = posAttr.getZ(i);
      const dist = Math.hypot(gx - TREE_CENTER.x, gz - TREE_CENTER.z);
      let gy = Math.sin(gx * 0.25) * Math.cos(gz * 0.25) * 0.1;
      if (dist > 23) {
        const rim = (dist - 23) * 0.18;
        gy = Math.min(14, rim * 0.85 + Math.sin(gx * 0.11) * Math.cos(gz * 0.11) * 2.4);
      } else if (dist > 12.2 && dist < 17.2) {
        const onEntrancePath = gz > 3.5 && Math.abs(gx) < 3.8;
        if (!onEntrancePath) gy = -0.45;
      }
      posAttr.setY(i, gy);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      map: groundMaps.albedo,
      normalMap: groundMaps.normal,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.82,
      metalness: 0.08,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    scene.add(ground);

    const waterUniforms = { uTime: { value: 0 } };
    const waterGeo = new THREE.RingGeometry(12.2, 17.2, 72, 6);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d9488,
      emissive: 0x2dd4bf,
      emissiveIntensity: 0.58,
      roughness: 0.08,
      metalness: 0.35,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.86,
    });
    waterMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = waterUniforms.uTime;
      shader.vertexShader = `uniform float uTime;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         transformed.y += sin(transformed.x * 1.4 + uTime * 2.1) * 0.035 + cos(transformed.z * 1.6 - uTime * 1.7) * 0.035;`
      );
    };
    const spiritWater = new THREE.Mesh(waterGeo, waterMat);
    spiritWater.position.set(TREE_CENTER.x, -0.16, TREE_CENTER.z);
    scene.add(spiritWater);

    const bridgeGeo = new THREE.BoxGeometry(5.2, 0.3, 13.5);
    const bridgeMat = new THREE.MeshStandardMaterial({
      color: 0x0c2d57,
      normalMap: groundMaps.normal,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.7,
    });
    const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
    bridge.position.set(0, 0.02, 10.6);
    bridge.receiveShadow = true;
    scene.add(bridge);

    disposables.push(
      groundMaps.albedo,
      groundMaps.normal,
      groundGeo,
      groundMat,
      waterGeo,
      waterMat,
      bridgeGeo,
      bridgeMat
    );

    // 3. Fractured Floating Hallelujah Mountains with Luminous Blue Waterfalls & Moss Cliffs
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x16243b,
      normalMap: groundMaps.normal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.88,
      metalness: 0.1,
    });
    const islandMossMat = new THREE.MeshStandardMaterial({
      color: 0x0c4a6e,
      normalMap: groundMaps.normal,
      emissive: 0x0284c7,
      emissiveIntensity: 0.34,
      roughness: 0.78,
    });
    const vineMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.72,
      roughness: 0.35,
    });
    const waterfallMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    disposables.push(rockMat, islandMossMat, vineMat, waterfallMat);

    const floatingIslands: { group: THREE.Group; baseY: number; phase: number }[] = [];
    const islandSpecs = [
      { x: -30, y: 26, z: -34, s: 1.4 },
      { x: 32, y: 29, z: -28, s: 1.25 },
      { x: -36, y: 22, z: -4, s: 1.0 },
      { x: 34, y: 24, z: 6, s: 1.1 },
      { x: 4, y: 36, z: -50, s: 1.65 },
    ];
    const vineGeo = new THREE.CylinderGeometry(0.08, 0.02, 11, 6);
    const fallGeo = new THREE.CylinderGeometry(0.42, 1.05, 22, 12, 1, true);
    disposables.push(vineGeo, fallGeo);

    islandSpecs.forEach((sp, idx) => {
      const ig = new THREE.Group();
      ig.position.set(sp.x, sp.y, sp.z);
      ig.scale.setScalar(sp.s);

      const cragGeo = createFracturedCliffGeometry(4.5, 0.55, 9.5, idx * 2.1 + 0.7);
      const capGeo = createFracturedCliffGeometry(4.6, 4.1, 1.4, idx * 1.3);
      disposables.push(cragGeo, capGeo);

      const crag = new THREE.Mesh(cragGeo, rockMat);
      crag.position.y = -4.3;
      ig.add(crag);

      const cap = new THREE.Mesh(capGeo, islandMossMat);
      cap.position.y = 0.65;
      ig.add(cap);

      for (let v = 0; v < 5; v++) {
        const va = (v / 5) * Math.PI * 2;
        const vine = new THREE.Mesh(vineGeo, vineMat);
        vine.position.set(Math.cos(va) * 2.7, -5.8, Math.sin(va) * 2.7);
        ig.add(vine);
      }

      if (idx % 2 === 0) {
        const fall = new THREE.Mesh(fallGeo, waterfallMat);
        fall.position.set(1.2, -10.6, 2.1);
        ig.add(fall);
      }

      scene.add(ig);
      floatingIslands.push({ group: ig, baseY: sp.y, phase: idx * 1.4 });
    });

    // 4. ORGANIC REALISTIC GIGANTIC SACRED TREE (Arbre-Sanctuaire)
    const treeGroup = new THREE.Group();
    treeGroup.position.set(TREE_CENTER.x, 0, TREE_CENTER.z);
    scene.add(treeGroup);

    const barkMaps = createOrganicBarkMaps(maxAniso);
    const barkMat = new THREE.MeshStandardMaterial({
      map: barkMaps.albedo,
      normalMap: barkMaps.normal,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughness: 0.9,
      metalness: 0.05,
    });
    const innerFloorMat = new THREE.MeshStandardMaterial({
      color: 0x06383b,
      normalMap: groundMaps.normal,
      emissive: 0x10b981,
      emissiveIntensity: 0.42,
      roughness: 0.65,
    });
    const veinBlueMat = new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: 0x2dd4bf,
      emissiveIntensity: 1.25,
      roughness: 0.25,
    });
    const veinDeepBlueMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: 0x10b981,
      emissiveIntensity: 1.1,
      roughness: 0.25,
    });
    const eywaCoreMat = new THREE.MeshStandardMaterial({
      color: 0xfdf4ff,
      emissive: 0xe879f9,
      emissiveIntensity: 2.4,
      roughness: 0.08,
    });
    disposables.push(
      barkMaps.albedo,
      barkMaps.normal,
      barkMat,
      innerFloorMat,
      veinBlueMat,
      veinDeepBlueMat,
      eywaCoreMat
    );

    // Inner Root Sanctuary Base
    const innerFloorGeo = new THREE.CylinderGeometry(7.8, 8.4, 0.24, 36);
    const innerFloor = new THREE.Mesh(innerFloorGeo, innerFloorMat);
    innerFloor.position.y = 0.08;
    innerFloor.receiveShadow = true;
    treeGroup.add(innerFloor);
    disposables.push(innerFloorGeo);

    // Central Braided Fluted Trunk Pillars (taper organically from flared base to crown!)
    for (let s = 0; s < 8; s++) {
      const a0 = (s / 8) * Math.PI * 2;
      const strandPts: THREE.Vector3[] = [];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        const twistA = a0 + u * 1.65;
        const rad =
          u < 0.22
            ? 3.35 - u * 4.5
            : 2.35 - Math.sin(u * Math.PI) * 0.6 + Math.sin(u * 6 + s) * 0.2;
        strandPts.push(new THREE.Vector3(Math.cos(twistA) * rad, u * 26.5, Math.sin(twistA) * rad));
      }
      const curve = new THREE.CatmullRomCurve3(strandPts);
      const strandGeo = createTaperedOrganicBranchGeometry(curve, 28, 10, 1.15, 0.38, 0.16, 4);
      disposables.push(strandGeo);
      const strand = new THREE.Mesh(strandGeo, barkMat);
      strand.castShadow = true;
      strand.receiveShadow = true;
      treeGroup.add(strand);

      // Embedded glowing blue sap vein along each braided trunk rib
      const veinGeo = createTaperedOrganicBranchGeometry(curve, 22, 5, 0.14, 0.04, 0, 1);
      disposables.push(veinGeo);
      const vein = new THREE.Mesh(veinGeo, s % 2 === 0 ? veinBlueMat : veinDeepBlueMat);
      vein.position.y = 0.18;
      treeGroup.add(vein);
    }

    // 11 Massive Flared Buttress Roots + Crawling Surface Roots gripping the forest floor
    // Leave wide front portal open around +Z (angle = PI/2)
    const outerRootAngles = [
      Math.PI * 0.66,
      Math.PI * 0.84,
      Math.PI * 1.02,
      Math.PI * 1.2,
      Math.PI * 1.38,
      Math.PI * 1.56,
      Math.PI * 1.74,
      Math.PI * 1.92,
      Math.PI * 0.1,
      Math.PI * 0.28,
    ];
    outerRootAngles.forEach((ang, idx) => {
      const spread = 13.5 + (idx % 3) * 1.8;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(ang - 0.1) * (spread + 2.4), -0.4, Math.sin(ang - 0.1) * (spread + 2.4)),
        new THREE.Vector3(Math.cos(ang - 0.04) * spread, 0.65, Math.sin(ang - 0.04) * spread),
        new THREE.Vector3(Math.cos(ang) * 9.6, 2.5 + (idx % 2) * 0.9, Math.sin(ang) * 9.6),
        new THREE.Vector3(Math.cos(ang + 0.1) * 7.9, 8.2, Math.sin(ang + 0.1) * 7.9),
        new THREE.Vector3(Math.cos(ang + 0.24) * 2.9, 15.2, Math.sin(ang + 0.24) * 2.9),
      ]);
      const rGeo = createTaperedOrganicBranchGeometry(curve, 26, 10, 1.35, 0.36, 0.18, 5);
      const vGeo = createTaperedOrganicBranchGeometry(curve, 18, 5, 0.12, 0.04, 0, 1);
      disposables.push(rGeo, vGeo);
      const rootMesh = new THREE.Mesh(rGeo, barkMat);
      rootMesh.castShadow = true;
      rootMesh.receiveShadow = true;
      treeGroup.add(rootMesh);

      const veinMesh = new THREE.Mesh(vGeo, idx % 2 === 0 ? veinBlueMat : veinDeepBlueMat);
      veinMesh.position.y = 0.24;
      treeGroup.add(veinMesh);

      // Low surface root finger snaking across the mossy ground
      const groundRootCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(ang + 0.04) * 9.8, 0.35, Math.sin(ang + 0.04) * 9.8),
        new THREE.Vector3(Math.cos(ang + 0.14) * 14.5, 0.12, Math.sin(ang + 0.14) * 14.5),
        new THREE.Vector3(Math.cos(ang + 0.22) * 18.2, -0.35, Math.sin(ang + 0.22) * 18.2),
      ]);
      const grGeo = createTaperedOrganicBranchGeometry(groundRootCurve, 14, 7, 0.55, 0.08, 0.15, 4);
      disposables.push(grGeo);
      treeGroup.add(new THREE.Mesh(grGeo, barkMat));
    });

    // Heart of Eywa Suspended Crystal inside the Upper Hollow Vault
    const heartGeo = new THREE.OctahedronGeometry(1.15, 1);
    const heartMesh = new THREE.Mesh(heartGeo, eywaCoreMat);
    heartMesh.position.y = 14.5;
    treeGroup.add(heartMesh);

    const heartRingGeo = new THREE.TorusGeometry(2.1, 0.08, 10, 32);
    const heartRing = new THREE.Mesh(heartRingGeo, veinBlueMat);
    heartRing.rotation.x = Math.PI / 2;
    heartRing.position.y = 14.5;
    treeGroup.add(heartRing);
    disposables.push(heartGeo, heartRingGeo);

    // 10 Tapered Primary Boughs -> 20 Secondary Branches -> 30 Fine Twigs
    const branchTips: { x: number; y: number; z: number }[] = [];
    for (let b = 0; b < 10; b++) {
      const a = (b / 10) * Math.PI * 2 + (b % 2) * 0.16;
      const startY = 15.8 + (b % 3) * 2.9;
      const reach = 14.2 + (b % 3) * 2.6;
      const endY = startY + 8.0 + (b % 4) * 1.5;

      const pCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 1.7, startY, Math.sin(a) * 1.7),
        new THREE.Vector3(
          Math.cos(a + 0.1) * (reach * 0.42),
          startY + 3.4,
          Math.sin(a + 0.1) * (reach * 0.42)
        ),
        new THREE.Vector3(
          Math.cos(a - 0.07) * (reach * 0.78),
          endY - 1.2,
          Math.sin(a - 0.07) * (reach * 0.78)
        ),
        new THREE.Vector3(Math.cos(a) * reach, endY, Math.sin(a) * reach),
      ]);
      const pGeo = createTaperedOrganicBranchGeometry(pCurve, 22, 9, 0.96, 0.3, 0.12, 4);
      const pvGeo = createTaperedOrganicBranchGeometry(pCurve, 16, 5, 0.1, 0.03, 0, 1);
      disposables.push(pGeo, pvGeo);
      const bough = new THREE.Mesh(pGeo, barkMat);
      bough.castShadow = true;
      treeGroup.add(bough);
      treeGroup.add(new THREE.Mesh(pvGeo, veinBlueMat));

      const midPt = pCurve.getPointAt(0.58);
      const tipPt = pCurve.getPointAt(1.0);
      branchTips.push({ x: tipPt.x, y: tipPt.y, z: tipPt.z });
      branchTips.push({ x: midPt.x, y: midPt.y, z: midPt.z });

      [-0.4, 0.36].forEach((da, subIdx) => {
        const subA = a + da;
        const subReach = reach + 4.2 + subIdx * 1.5;
        const subEndY = endY + 2.2 + subIdx * 1.4;
        const sCurve = new THREE.CatmullRomCurve3([
          midPt.clone(),
          new THREE.Vector3(
            Math.cos(subA + 0.05) * (subReach * 0.84),
            midPt.y + 3.8,
            Math.sin(subA + 0.05) * (subReach * 0.84)
          ),
          new THREE.Vector3(Math.cos(subA) * subReach, subEndY, Math.sin(subA) * subReach),
        ]);
        const sGeo = createTaperedOrganicBranchGeometry(sCurve, 14, 7, 0.38, 0.12, 0.08, 3);
        disposables.push(sGeo);
        treeGroup.add(new THREE.Mesh(sGeo, barkMat));
        const sMid = sCurve.getPointAt(0.6);
        const sTip = sCurve.getPointAt(1.0);
        branchTips.push({ x: sTip.x, y: sTip.y, z: sTip.z });

        // Tertiary fine twig arching gracefully outward
        const twigA = subA + (subIdx === 0 ? -0.25 : 0.25);
        const twigCurve = new THREE.CatmullRomCurve3([
          sMid.clone(),
          new THREE.Vector3(
            Math.cos(twigA) * (subReach + 3.4),
            sMid.y + 2.4,
            Math.sin(twigA) * (subReach + 3.4)
          ),
          new THREE.Vector3(
            Math.cos(twigA) * (subReach + 5.2),
            sMid.y + 1.1,
            Math.sin(twigA) * (subReach + 5.2)
          ),
        ]);
        const tGeo = createTaperedOrganicBranchGeometry(twigCurve, 10, 5, 0.14, 0.035, 0, 1);
        disposables.push(tGeo);
        treeGroup.add(new THREE.Mesh(tGeo, barkMat));
        const tTip = twigCurve.getPointAt(1.0);
        branchTips.push({ x: tTip.x, y: tTip.y, z: tTip.z });
      });
    }

    // Volumetric Crossed Botanical Leaf Clusters + Swaying Glowing Willow Ribbons
    const leafTex = createBlueLeafSprayTexture();
    const leafClusterGeo = createCrossedCanopyClusterGeometry();

    const leafSprayMat = new THREE.MeshStandardMaterial({
      map: leafTex,
      emissiveMap: leafTex,
      emissive: 0x2dd4bf,
      emissiveIntensity: 0.52,
      alphaTest: 0.2,
      side: THREE.DoubleSide,
      roughness: 0.55,
    });
    leafSprayMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = waterUniforms.uTime;
      shader.vertexShader = `uniform float uTime;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         transformed.x += sin(uTime * 1.4 + position.y * 0.6) * 0.14;`
      );
    };
    disposables.push(leafTex, leafClusterGeo, leafSprayMat);

    // Emerald-Turquoise Forest Ferns ringing the mossy roots & clearing floor
    const fernCount = 84;
    const fernInst = new THREE.InstancedMesh(leafClusterGeo, leafSprayMat, fernCount);
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    const fernPalette = [0x2dd4bf, 0x34d399, 0x10b981, 0x5eead4, 0x06b6d4];
    for (let f = 0; f < fernCount; f++) {
      const fa = (f / fernCount) * Math.PI * 2 + (f % 3) * 0.11;
      const fr = 9.2 + (f % 8) * 2.2;
      if (Math.abs(Math.sin(fa)) > 0.7 && Math.sin(fa) > 0 && fr > 12) {
        dummy.scale.setScalar(0.01);
      } else {
        dummy.position.set(TREE_CENTER.x + Math.cos(fa) * fr, 0.25, TREE_CENTER.z + Math.sin(fa) * fr);
        dummy.rotation.set(0.15, fa, 0);
        dummy.scale.setScalar(0.55 + (f % 4) * 0.22);
      }
      dummy.updateMatrix();
      fernInst.setMatrixAt(f, dummy.matrix);
      fernInst.setColorAt(f, tmpColor.setHex(fernPalette[f % fernPalette.length]));
    }
    fernInst.instanceMatrix.needsUpdate = true;
    if (fernInst.instanceColor) fernInst.instanceColor.needsUpdate = true;
    fernInst.computeBoundingSphere();
    scene.add(fernInst);

    const sprayCount = branchTips.length * 4 + 22;
    const leafInst = new THREE.InstancedMesh(leafClusterGeo, leafSprayMat, sprayCount);
    const canopyLavenderPalette = [0xf5d0fe, 0xe879f9, 0xc084fc, 0xa855f7, 0xd8b4fe];

    let cIdx = 0;
    branchTips.forEach((tip, i) => {
      for (let k = 0; k < 4; k++) {
        const ang = (k / 4) * Math.PI * 2 + i * 0.7;
        const rad = 0.7 + (k % 2) * 1.15;
        dummy.position.set(
          tip.x + Math.cos(ang) * rad,
          tip.y + 0.55 + (k % 2) * 0.65,
          tip.z + Math.sin(ang) * rad
        );
        dummy.rotation.set(0.35 + (k % 2) * 0.22, ang, (k - 1.5) * 0.18);
        const sc = 0.88 + (k % 3) * 0.24;
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        leafInst.setMatrixAt(cIdx, dummy.matrix);
        leafInst.setColorAt(cIdx, tmpColor.setHex(canopyLavenderPalette[(i + k) % canopyLavenderPalette.length]));
        cIdx++;
      }
    });
    for (let k = 0; k < 22 && cIdx < sprayCount; k++) {
      const ka = (k / 22) * Math.PI * 2;
      const kr = (k % 3) * 3.1;
      dummy.position.set(Math.cos(ka) * kr, 32.0 + (k % 3) * 1.3, Math.sin(ka) * kr);
      dummy.rotation.set(0.45, ka, 0);
      dummy.scale.setScalar(1.3);
      dummy.updateMatrix();
      leafInst.setMatrixAt(cIdx, dummy.matrix);
      leafInst.setColorAt(cIdx, tmpColor.setHex(canopyLavenderPalette[k % canopyLavenderPalette.length]));
      cIdx++;
    }
    leafInst.instanceMatrix.needsUpdate = true;
    if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
    leafInst.computeBoundingSphere();
    treeGroup.add(leafInst);

    // 680 Vast Silky Cascading Weeping-Willow Curtains (Radiant White/Lavender Core fading down into Magenta-Purple!)
    const tendrilTex = createWillowStrandTexture();
    const tendrilGeo = new THREE.PlaneGeometry(1.35, 11.8);
    const tendrilMat = new THREE.MeshBasicMaterial({
      map: tendrilTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    disposables.push(tendrilTex, tendrilGeo, tendrilMat);

    const tendrilCount = 680;
    const tendrilInst = new THREE.InstancedMesh(tendrilGeo, tendrilMat, tendrilCount);
    const tendrilCorePalette = [0xffffff, 0xfdf4ff, 0xf5d0fe, 0xe879f9];
    const tendrilOuterPalette = [0xf5d0fe, 0xe879f9, 0xc084fc, 0xa855f7, 0x9333ea];
    for (let i = 0; i < tendrilCount; i++) {
      const tip = branchTips[i % branchTips.length];
      const ang = (i * 2.39996) % (Math.PI * 2);
      const isInner = i % 3 === 0;
      const rad = isInner ? 0.3 + (i % 4) * 0.75 : 0.65 + (i % 7) * 0.95;
      const lenScale = 0.72 + (i % 8) * 0.16;
      const tx = isInner ? Math.cos(ang) * (2.5 + (i % 5) * 1.4) : tip.x + Math.cos(ang) * rad;
      const tz = isInner ? Math.sin(ang) * (2.5 + (i % 5) * 1.4) : tip.z + Math.sin(ang) * rad;
      const ty = isInner ? 18.5 + (i % 6) * 2.2 : tip.y;

      dummy.position.set(tx, ty - 5.4 * lenScale, tz);
      dummy.scale.set(isInner ? 1.25 : 1.0, lenScale, 1);
      dummy.rotation.set(0, (i * 0.8) % Math.PI, Math.sin(i) * 0.04);
      dummy.updateMatrix();
      tendrilInst.setMatrixAt(i, dummy.matrix);
      const pal = isInner ? tendrilCorePalette : tendrilOuterPalette;
      tendrilInst.setColorAt(i, tmpColor.setHex(pal[i % pal.length]));
    }
    tendrilInst.instanceMatrix.needsUpdate = true;
    if (tendrilInst.instanceColor) tendrilInst.instanceColor.needsUpdate = true;
    tendrilInst.computeBoundingSphere();
    treeGroup.add(tendrilInst);

    // 42 Tall Hanging Emerald-Turquoise Jungle Vines in the Outer Twilight Forest
    const outerVineGeo = new THREE.CylinderGeometry(0.045, 0.02, 22, 5);
    const outerVineMat = new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: 0x10b981,
      emissiveIntensity: 1.05,
      roughness: 0.3,
    });
    const outerVineInst = new THREE.InstancedMesh(outerVineGeo, outerVineMat, 42);
    for (let v = 0; v < 42; v++) {
      const va = (v / 42) * Math.PI * 2 + (v % 3) * 0.09;
      const vr = 22.5 + (v % 7) * 3.4;
      dummy.position.set(TREE_CENTER.x + Math.cos(va) * vr, 11.0 + (v % 4) * 1.8, TREE_CENTER.z + Math.sin(va) * vr);
      dummy.rotation.set(Math.sin(v) * 0.04, va, Math.cos(v) * 0.04);
      dummy.scale.set(1, 0.85 + (v % 4) * 0.2, 1);
      dummy.updateMatrix();
      outerVineInst.setMatrixAt(v, dummy.matrix);
    }
    outerVineInst.instanceMatrix.needsUpdate = true;
    outerVineInst.computeBoundingSphere();
    scene.add(outerVineInst);
    disposables.push(outerVineGeo, outerVineMat);

    // 5. Walkable Organic Living-Root Spiral Walkway + Sculpted Shelf-Fungus Terraces
    const spiralDeckGeo = new THREE.CylinderGeometry(1.4, 1.4, 0.36, 10);
    spiralDeckGeo.scale(1.1, 1, 0.62);
    const spiralVineRailGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.5, 6);
    spiralVineRailGeo.rotateX(Math.PI / 2);
    const spiralMat = new THREE.MeshStandardMaterial({
      map: barkMaps.albedo,
      normalMap: barkMaps.normal,
      roughness: 0.82,
      metalness: 0.08,
    });
    const shelfProfile = [
      new THREE.Vector2(0.0, -0.55),
      new THREE.Vector2(1.4, -0.35),
      new THREE.Vector2(2.65, -0.1),
      new THREE.Vector2(3.05, 0.06),
      new THREE.Vector2(2.9, 0.16),
      new THREE.Vector2(0.0, 0.14),
    ];
    const terraceGeo = new THREE.LatheGeometry(shelfProfile, 22);
    const terraceGlowRingGeo = new THREE.TorusGeometry(2.95, 0.065, 8, 32);
    terraceGlowRingGeo.rotateX(Math.PI / 2);
    disposables.push(spiralDeckGeo, spiralVineRailGeo, spiralMat, terraceGeo, terraceGlowRingGeo);

    const RAMP_SEGMENTS = 64;
    for (let i = 0; i < RAMP_SEGMENTS; i++) {
      const t = i / (RAMP_SEGMENTS - 1);
      const pt = sampleTreeSpiral(t);
      const nextPt = sampleTreeSpiral(Math.min(1, t + 0.025));

      const segGroup = new THREE.Group();
      segGroup.position.set(pt.x - TREE_CENTER.x, pt.y, pt.z - TREE_CENTER.z);
      segGroup.lookAt(nextPt.x - TREE_CENTER.x, nextPt.y, nextPt.z - TREE_CENTER.z);

      const deck = new THREE.Mesh(spiralDeckGeo, spiralMat);
      deck.receiveShadow = true;
      deck.castShadow = true;
      segGroup.add(deck);

      if (i % 2 === 0) {
        const rim = new THREE.Mesh(spiralVineRailGeo, veinBlueMat);
        rim.position.set(1.25, 0.22, 0);
        segGroup.add(rim);
      }

      treeGroup.add(segGroup);
      walkZones.push({ x: pt.x, z: pt.z, r: 2.25, y: pt.y + 0.16 });
    }

    // 6 Dispersed Future-Tech Module Stations across different altitudes & branches in the Tree!
    const modulePlacements = [
      { t: 0.0, mode: 'hollow' as const },   // Floor hollow root chamber (y ~ 0.18)
      { t: 0.20, mode: 'terrace' as const }, // West lower root balcony (y ~ 2.5)
      { t: 0.40, mode: 'terrace' as const }, // North-East mid-trunk fork (y ~ 5.0)
      { t: 0.60, mode: 'terrace' as const }, // South-East canopy bough (y ~ 7.5)
      { t: 0.80, mode: 'terrace' as const }, // North-West upper willow balcony (y ~ 10.1)
      { t: 0.98, mode: 'terrace' as const }, // Crown lookout limb (y ~ 12.4)
    ];

    const pedBaseGeo = new THREE.CylinderGeometry(0.42, 0.68, 1.05, 10);
    const slateFrameGeo = new THREE.BoxGeometry(2.2, 1.36, 0.12);
    const slateFaceGeo = new THREE.PlaneGeometry(2.02, 1.2);
    const orbGeo = new THREE.OctahedronGeometry(0.26, 0);
    const hitGeo = new THREE.BoxGeometry(2.6, 3.2, 2.2);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const pedMat = new THREE.MeshStandardMaterial({
      color: 0x091d3a,
      roughness: 0.4,
      metalness: 0.55,
    });
    disposables.push(pedBaseGeo, slateFrameGeo, slateFaceGeo, orbGeo, hitGeo, hitMat, pedMat);

    const articleOrbs: THREE.Mesh[] = [];

    FUTURE_TECH_ARTICLES.forEach((article, idx) => {
      const placement = modulePlacements[idx] ?? { t: idx * 0.18, mode: 'terrace' as const };
      let mx = 0;
      let my = 0.18;
      let mz = -1.6;
      let lookX = 0;
      let lookZ = 0;

      if (placement.mode === 'hollow') {
        // Nestled inside the ground hollow root arch (North-East inside base)
        mx = 2.4;
        my = 0.18;
        mz = -1.8;
        lookX = 0;
        lookZ = 3.5;
      } else {
        const sp = sampleTreeSpiral(placement.t);
        // Extend outward onto a dedicated limb balcony off the spiral path
        const outRad = sp.radius + 2.25;
        mx = Math.cos(sp.angle) * outRad;
        my = sp.y + 0.15;
        mz = Math.sin(sp.angle) * outRad;
        lookX = sp.x - TREE_CENTER.x;
        lookZ = sp.z - TREE_CENTER.z;

        const terrace = new THREE.Mesh(terraceGeo, spiralMat);
        terrace.position.set(mx, sp.y - 0.08, mz);
        terrace.receiveShadow = true;
        terrace.castShadow = true;
        treeGroup.add(terrace);

        const tRing = new THREE.Mesh(terraceGlowRingGeo, veinBlueMat);
        tRing.position.set(mx, sp.y + 0.13, mz);
        treeGroup.add(tRing);

        // Support limb connecting terrace organically into the trunk
        const strutCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(sp.angle) * 2.0, Math.max(0, sp.y - 3.2), Math.sin(sp.angle) * 2.0),
          new THREE.Vector3(mx, sp.y - 0.35, mz),
        ]);
        const strutGeo = new THREE.TubeGeometry(strutCurve, 10, 0.42, 7, false);
        disposables.push(strutGeo);
        treeGroup.add(new THREE.Mesh(strutGeo, barkMat));

        walkZones.push({
          x: TREE_CENTER.x + mx,
          z: TREE_CENTER.z + mz,
          r: 3.1,
          y: sp.y + 0.14,
        });
      }

      const ag = new THREE.Group();
      ag.position.set(mx, my, mz);
      ag.lookAt(lookX, my, lookZ);
      treeGroup.add(ag);

      const azureFrameMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 1.05,
        roughness: 0.2,
      });
      disposables.push(azureFrameMat);

      const ped = new THREE.Mesh(pedBaseGeo, pedMat);
      ped.position.y = 0.52;
      ag.add(ped);

      const frame = new THREE.Mesh(slateFrameGeo, azureFrameMat);
      frame.position.set(0, 1.82, 0);
      frame.rotation.x = -0.12;
      ag.add(frame);

      const slateTex = createArticleSlateTexture(
        article.title,
        article.category,
        article.treeZoneLabel,
        article.icon,
        false
      );
      const slateMat = new THREE.MeshBasicMaterial({ map: slateTex });
      disposables.push(slateTex, slateMat);

      const face = new THREE.Mesh(slateFaceGeo, slateMat);
      face.position.set(0, 1.82, 0.075);
      face.rotation.x = -0.12;
      ag.add(face);

      const orb = new THREE.Mesh(orbGeo, azureFrameMat);
      orb.position.set(0, 2.86, 0);
      ag.add(orb);
      articleOrbs.push(orb);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.y = 1.65;
      hit.userData = {
        kind: 'article',
        articleId: article.id,
        label: `${article.icon} ${article.title}`,
      };
      ag.add(hit);
      interactiveTargets.push(hit);
    });

    // 6. Multi-Species Bioluminescent Understory Flora (Cupped Chalice Lotuses, Fluted Glow-Caps & Shoreline River Stones)
    const calyxPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.14, 0.15),
      new THREE.Vector2(0.42, 0.55),
      new THREE.Vector2(0.68, 1.05),
      new THREE.Vector2(0.54, 1.12),
      new THREE.Vector2(0.24, 0.65),
      new THREE.Vector2(0.0, 0.3),
    ];
    const calyxGeo = new THREE.LatheGeometry(calyxPts, 14);
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08, 0.5, 0.05),
      new THREE.Vector3(0, 1.0, 0),
    ]);
    const mushStalkGeo = new THREE.TubeGeometry(stemCurve, 8, 0.085, 7, false);
    const capProfile = [
      new THREE.Vector2(0.0, 0.25),
      new THREE.Vector2(0.32, 0.2),
      new THREE.Vector2(0.64, 0.04),
      new THREE.Vector2(0.72, -0.05),
      new THREE.Vector2(0.35, 0.02),
      new THREE.Vector2(0.0, 0.0),
    ];
    const mushCapGeo = new THREE.LatheGeometry(capProfile, 16);
    const riverStoneGeo = new THREE.DodecahedronGeometry(0.65, 1);

    const mushStalkMat = new THREE.MeshStandardMaterial({ color: 0xccfbed, roughness: 0.45 });
    const mushCapMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.96,
      roughness: 0.2,
    });
    const calyxMat = new THREE.MeshStandardMaterial({
      color: 0x5eead4,
      emissive: 0x2dd4bf,
      emissiveIntensity: 1.05,
      roughness: 0.22,
      transparent: true,
      opacity: 0.88,
    });
    disposables.push(calyxGeo, mushStalkGeo, mushCapGeo, riverStoneGeo, mushStalkMat, mushCapMat, calyxMat);

    const mushCount = 56;
    const stalkInst = new THREE.InstancedMesh(mushStalkGeo, mushStalkMat, mushCount);
    const capInst = new THREE.InstancedMesh(mushCapGeo, mushCapMat, mushCount);
    const blueFloraPalette = [0x2dd4bf, 0x34d399, 0x5eead4, 0xc084fc, 0x06b6d4];

    for (let i = 0; i < mushCount; i++) {
      const a = (i / mushCount) * Math.PI * 2 + (i % 3) * 0.15;
      const r = 17.8 + (i % 7) * 2.1;
      const mx = TREE_CENTER.x + Math.cos(a) * r;
      const mz = TREE_CENTER.z + Math.sin(a) * r;
      const sc = 0.68 + (i % 5) * 0.26;

      dummy.position.set(mx, 0, mz);
      dummy.scale.setScalar(sc);
      dummy.rotation.set(0, a, 0);
      dummy.updateMatrix();
      stalkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(mx, 0.98 * sc, mz);
      dummy.updateMatrix();
      capInst.setMatrixAt(i, dummy.matrix);
      capInst.setColorAt(i, tmpColor.setHex(blueFloraPalette[i % blueFloraPalette.length]));
    }
    stalkInst.instanceMatrix.needsUpdate = true;
    capInst.instanceMatrix.needsUpdate = true;
    if (capInst.instanceColor) capInst.instanceColor.needsUpdate = true;
    stalkInst.computeBoundingSphere();
    capInst.computeBoundingSphere();
    scene.add(stalkInst, capInst);

    // 32 Translucent Glowing Chalice Lotuses lining the spirit river banks
    const chaliceCount = 32;
    const chaliceInst = new THREE.InstancedMesh(calyxGeo, calyxMat, chaliceCount);
    for (let i = 0; i < chaliceCount; i++) {
      const a = (i / chaliceCount) * Math.PI * 2 + 0.11;
      const r = i % 2 === 0 ? 11.4 : 17.6;
      const sc = 0.65 + (i % 4) * 0.22;
      dummy.position.set(TREE_CENTER.x + Math.cos(a) * r, -0.05, TREE_CENTER.z + Math.sin(a) * r);
      dummy.scale.setScalar(sc);
      dummy.rotation.set(0, a, 0);
      dummy.updateMatrix();
      chaliceInst.setMatrixAt(i, dummy.matrix);
    }
    chaliceInst.instanceMatrix.needsUpdate = true;
    chaliceInst.computeBoundingSphere();
    scene.add(chaliceInst);

    // 48 Mossy River Stones along the shoreline
    const stoneCount = 48;
    const stoneInst = new THREE.InstancedMesh(riverStoneGeo, rockMat, stoneCount);
    for (let i = 0; i < stoneCount; i++) {
      const a = (i / stoneCount) * Math.PI * 2;
      const r = i % 2 === 0 ? 12.1 : 17.2;
      const sc = 0.55 + (i % 4) * 0.28;
      dummy.position.set(TREE_CENTER.x + Math.cos(a) * r, -0.15, TREE_CENTER.z + Math.sin(a) * r);
      dummy.scale.set(sc * 1.4, sc * 0.6, sc);
      dummy.rotation.set(i * 0.3, a, 0);
      dummy.updateMatrix();
      stoneInst.setMatrixAt(i, dummy.matrix);
    }
    stoneInst.instanceMatrix.needsUpdate = true;
    stoneInst.computeBoundingSphere();
    scene.add(stoneInst);

    // 6b. 3 Graceful Bioluminescent Sky-Mantas gliding around the Tree Canopy & Floating Cliffs
    const mantaBodyGeo = new THREE.ConeGeometry(0.28, 2.2, 8);
    mantaBodyGeo.rotateX(Math.PI / 2);
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.55);
    wingShape.quadraticCurveTo(1.6, 0.9, 2.7, -0.2);
    wingShape.quadraticCurveTo(1.1, -0.7, 0, -0.55);
    wingShape.closePath();
    const mantaWingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.04, bevelEnabled: false });
    mantaWingGeo.rotateX(Math.PI / 2);
    const mantaMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.85,
      roughness: 0.3,
    });
    disposables.push(mantaBodyGeo, mantaWingGeo, mantaMat);

    const skyMantas: { group: THREE.Group; wL: THREE.Mesh; wR: THREE.Mesh; radius: number; y: number; speed: number; phase: number }[] = [];
    for (let m = 0; m < 3; m++) {
      const mg = new THREE.Group();
      const mb = new THREE.Mesh(mantaBodyGeo, mantaMat);
      const wL = new THREE.Mesh(mantaWingGeo, mantaMat);
      const wR = new THREE.Mesh(mantaWingGeo, mantaMat);
      wL.scale.x = -1;
      mg.add(mb, wL, wR);
      scene.add(mg);
      skyMantas.push({
        group: mg,
        wL,
        wR,
        radius: 17 + m * 5.5,
        y: 17 + m * 4.2,
        speed: 0.22 + m * 0.06,
        phase: m * 2.1,
      });
    }

    // 7. Drifting Luminous-Blue Eywa Woodsprite Spores
    const sporeCount = 200;
    const sporePos = new Float32Array(sporeCount * 3);
    const sporeSpeeds = new Float32Array(sporeCount);
    for (let i = 0; i < sporeCount; i++) {
      const a = (i / sporeCount) * Math.PI * 2 * 6;
      const r = 2 + (i % 26) * 1.1;
      sporePos[i * 3] = TREE_CENTER.x + Math.cos(a) * r;
      sporePos[i * 3 + 1] = 0.8 + ((i * 1.53) % 24);
      sporePos[i * 3 + 2] = TREE_CENTER.z + Math.sin(a) * r;
      sporeSpeeds[i] = 0.35 + (i % 7) * 0.12;
    }
    const sporeGeo = new THREE.BufferGeometry();
    sporeGeo.setAttribute('position', new THREE.BufferAttribute(sporePos, 3));
    const sporeTex = createBlueSporeSpriteTexture();
    const sporeMat = new THREE.PointsMaterial({
      size: 0.72,
      map: sporeTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(sporeGeo, sporeMat));
    disposables.push(sporeGeo, sporeTex, sporeMat);

    // 8. Return Portal Totem behind spawn (z = 22.5) -> Titan Stargate
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, 0, 22.5);
    scene.add(portalGroup);

    const archGeo = new THREE.TorusGeometry(2.3, 0.28, 12, 32);
    const discGeo = new THREE.CircleGeometry(2.05, 32);
    const archMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.8,
      roughness: 0.28,
    });
    const discMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const portalHitGeo = new THREE.BoxGeometry(4.8, 5.2, 1.8);
    disposables.push(archGeo, discGeo, archMat, discMat, portalHitGeo);

    const portalArch = new THREE.Mesh(archGeo, archMat);
    portalArch.position.y = 2.4;
    portalGroup.add(portalArch);

    const portalDisc = new THREE.Mesh(discGeo, discMat);
    portalDisc.position.y = 2.4;
    portalGroup.add(portalDisc);

    const portalHit = new THREE.Mesh(portalHitGeo, hitMat);
    portalHit.position.y = 2.4;
    portalHit.userData = {
      kind: 'returnGate',
      label: '🌀 Retour · Salle Stargate Titan',
    };
    portalGroup.add(portalHit);
    interactiveTargets.push(portalHit);

    // Input & Raycasting Handlers
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      navRef.current.keys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      navRef.current.keys.delete(e.code);
    };
    const onWindowBlur = () => {
      navRef.current.keys.clear();
      navRef.current.dragging = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    let lastHover = 0;
    let downPos = { x: 0, y: 0 };

    const pickTarget = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(interactiveTargets, false);
      const ud = hits[0]?.object.userData as
        | { kind: 'article' | 'returnGate'; articleId?: string; label: string }
        | undefined;
      return ud ?? null;
    };

    let activeLookPointerId: number | null = null;

    const onPointerDown = (e: PointerEvent) => {
      if (activeLookPointerId !== null) return;
      activeLookPointerId = e.pointerId;
      downPos = { x: e.clientX, y: e.clientY };
      navRef.current.dragging = true;
      navRef.current.lastX = e.clientX;
      navRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const c = navRef.current;
      if (c.dragging && e.pointerId === activeLookPointerId) {
        const dx = e.clientX - c.lastX;
        const dy = e.clientY - c.lastY;
        c.lastX = e.clientX;
        c.lastY = e.clientY;
        const sens = e.pointerType === 'touch' ? 1.25 : 1;
        c.yaw -= dx * 0.004 * sens;
        c.pitch = Math.max(-0.62, Math.min(0.72, c.pitch - dy * 0.003 * sens));
      }
      if (e.pointerType !== 'touch') {
        const now = performance.now();
        if (now - lastHover > 60) {
          lastHover = now;
          const hit = pickTarget(e.clientX, e.clientY);
          setHoveredTarget(hit ? { kind: hit.kind, articleId: hit.articleId, label: hit.label } : null);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activeLookPointerId) return;
      activeLookPointerId = null;
      navRef.current.dragging = false;
      const tapThreshold = e.pointerType === 'touch' ? 16 : 12;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < tapThreshold) {
        const hit = pickTarget(e.clientX, e.clientY);
        if (hit?.kind === 'article' && hit.articleId) {
          window.dispatchEvent(new CustomEvent('pandora-open-article', { detail: hit.articleId }));
        } else if (hit?.kind === 'returnGate') {
          actionsRef.current.playSound('launch');
          actionsRef.current.navigatePlanet('titan');
        }
      }
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (activeLookPointerId === null || e.pointerId === activeLookPointerId) {
        activeLookPointerId = null;
        onWindowBlur();
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);

    let frameId = 0;
    const timerRef = { current: 0 };
    let prev = performance.now();
    let elapsed = 0;
    let disposed = false;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      elapsed += dt;

      const c = navRef.current;
      let moving = false;
      if (c.keys.has('ArrowLeft') || c.keys.has('KeyQ')) c.yaw += 1.6 * dt;
      if (c.keys.has('ArrowRight') || c.keys.has('KeyD')) c.yaw -= 1.6 * dt;

      const speed = 6.4 * dt;
      _forward.set(-Math.sin(c.yaw), 0, -Math.cos(c.yaw));
      let nextX = c.posX;
      let nextZ = c.posZ;
      if (c.keys.has('ArrowUp') || c.keys.has('KeyW') || c.keys.has('KeyZ')) {
        nextX += _forward.x * speed;
        nextZ += _forward.z * speed;
        moving = true;
      }
      if (c.keys.has('ArrowDown') || c.keys.has('KeyS')) {
        nextX -= _forward.x * speed;
        nextZ -= _forward.z * speed;
        moving = true;
      }

      // Gently keep player outside the braided inner trunk core (r > 2.95)
      const distTrunk = Math.hypot(nextX - TREE_CENTER.x, nextZ - TREE_CENTER.z);
      if (distTrunk > 2.95) {
        c.posX = THREE.MathUtils.clamp(nextX, -22, 22);
        c.posZ = THREE.MathUtils.clamp(nextZ, -19, 21.2);
      }
      if (moving) c.stepPhase += dt * 8.5;

      // Compute target elevation along the Spiral Root-Walkway & Branch Terraces
      let targetGroundY = 0;
      for (let i = 0; i < walkZones.length; i++) {
        const wz = walkZones[i];
        if (wz.y <= c.posY + 1.45 && Math.hypot(c.posX - wz.x, c.posZ - wz.z) <= wz.r) {
          if (wz.y > targetGroundY) targetGroundY = wz.y;
        }
      }
      c.posY = THREE.MathUtils.damp(c.posY, targetGroundY, 10, dt);

      const roundedAlt = Math.round(c.posY * 2) / 2;
      if (roundedAlt !== c.lastReportedAlt) {
        c.lastReportedAlt = roundedAlt;
        setPlayerAltitude(roundedAlt);
      }

      camera.position.set(
        c.posX,
        c.posY + 2.08 + Math.sin(c.stepPhase) * (moving ? 0.032 : 0),
        c.posZ
      );
      camera.rotation.set(c.pitch, c.yaw, 0);

      // Animate Heart of Eywa, River Ripples, Wind Sway, Dispersed Module Orbs, Floating Islands, Sky-Mantas & Spores
      waterUniforms.uTime.value = elapsed;
      heartMesh.rotation.y = elapsed * 0.7;
      heartMesh.rotation.x = Math.sin(elapsed * 0.9) * 0.25;
      heartRing.rotation.z = elapsed * 0.45;
      eywaCoreLight.intensity = 15 + Math.sin(elapsed * 2.4) * 3.0;

      articleOrbs.forEach((orb, idx) => {
        orb.rotation.y = elapsed * 1.35 + idx;
        orb.position.y = 2.86 + Math.sin(elapsed * 2.2 + idx * 0.9) * 0.1;
      });

      floatingIslands.forEach((isl) => {
        isl.group.position.y = isl.baseY + Math.sin(elapsed * 0.5 + isl.phase) * 0.45;
      });

      skyMantas.forEach((m) => {
        m.phase += m.speed * dt;
        const mx = TREE_CENTER.x + Math.cos(m.phase) * m.radius;
        const mz = TREE_CENTER.z + Math.sin(m.phase) * m.radius;
        m.group.position.set(mx, m.y + Math.sin(elapsed * 1.4 + m.phase) * 1.1, mz);
        m.group.rotation.y = Math.atan2(-Math.sin(m.phase), Math.cos(m.phase));
        const flap = Math.sin(elapsed * 3.2 + m.phase) * 0.26;
        m.wL.rotation.z = flap;
        m.wR.rotation.z = -flap;
      });

      const spAttr = sporeGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < sporeCount; i++) {
        let sy = spAttr.getY(i) + sporeSpeeds[i] * dt;
        if (sy > 26) sy = 0.8;
        const sx = spAttr.getX(i) + Math.sin(elapsed * 0.8 + i) * 0.008;
        spAttr.setXY(i, sx, sy);
      }
      spAttr.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleSoftwareFrame(renderer, tick, timerRef);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerRef.current);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    const onOpenEvt = (e: Event) => {
      const ce = e as CustomEvent<string>;
      if (ce.detail) openArticle(ce.detail);
    };
    window.addEventListener('pandora-open-article', onOpenEvt);
    return () => window.removeEventListener('pandora-open-article', onOpenEvt);
  }, []);

  const activeArticle = useMemo(
    () => (activeArticleId ? FUTURE_TECH_ARTICLES_BY_ID[activeArticleId] ?? null : null),
    [activeArticleId]
  );

  const activeArticleIdx = useMemo(
    () => (activeArticleId ? FUTURE_TECH_ARTICLES.findIndex((a) => a.id === activeArticleId) : -1),
    [activeArticleId]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white">
            💙 Sylvana · L’Arbre des Technologies Futures
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Explorez l’Arbre-Sanctuaire bleu lumineux en grimpant le long de ses racines et de ses branches pour
            découvrir les 6 modules consacrés aux technologies de demain.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openGlossary}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-200 hover:bg-teal-900/50 cursor-pointer"
          >
            📖 Glossaire
          </button>
          <button
            type="button"
            onClick={() => setView({ type: 'scores' })}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-amber-200 hover:bg-teal-900/50 cursor-pointer"
          >
            🏆 Scores
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet('solar')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/50 bg-[#0b2228] px-3.5 py-2 text-sm font-bold text-teal-100 hover:bg-teal-900/60 cursor-pointer"
          >
            🌌 Système solaire
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet('titan')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-teal-300" />
            Retour Stargate
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet('station')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <Rocket className="h-4 w-4 text-teal-300" />
            Station
          </button>
        </div>
      </div>

      {/* 3D Pandora Luminous Viewport */}
      <div
        ref={viewportRef}
        className="relative h-[min(74dvh,760px)] min-h-[380px] sm:h-[min(86vh,780px)] sm:min-h-[540px] w-full overflow-hidden rounded-xl border-2 border-teal-700/60 bg-[#030c20] shadow-2xl touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div
          ref={mountRef}
          style={hoveredTarget ? { cursor: HAND_CURSOR } : undefined}
          className={`h-full w-full touch-none ${hoveredTarget ? '' : 'cursor-grab active:cursor-grabbing'}`}
        />

        {/* Minimal Crosshair */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-teal-300/65"
        />

        {/* Top-Left HUD */}
        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[calc(100%-68px)] sm:max-w-md rounded-lg border border-teal-500/45 bg-[#07161b]/92 px-3 py-2 sm:px-3.5 sm:py-2.5 text-xs text-teal-50">
          <div className="flex items-center gap-2 font-bold text-teal-300">
            <Compass className="h-3.5 w-3.5 shrink-0" />
            <span>
              {playerAltitude >= 1.5
                ? `Dans les branches de l’Arbre · Altitude ${playerAltitude.toFixed(1)} m`
                : 'Clairière & Racines de l’Arbre-Monde'}
            </span>
          </div>
          <div className="mt-1 text-teal-100/80">
            Modules lus :{' '}
            <strong className="text-teal-300">
              {readArticleIds.length} / {FUTURE_TECH_ARTICLES.length}
            </strong>{' '}
            · Grimper : Z/Q/S/D, Flèches ou pad tactile
          </div>
          {hoveredTarget && (
            <div className="mt-1.5 font-semibold text-amber-200">
              ✋ {hoveredTarget.label} — cliquer pour{' '}
              {hoveredTarget.kind === 'article' ? 'lire l’article' : 'rentrer'}
            </div>
          )}
        </div>

        {!activeArticle && <TouchDPad onHold={holdKey} />}

        {/* Collapsible Bottom Dock (Hidden by Default) */}
        <div className="absolute bottom-3 left-1/2 z-20 flex w-[min(920px,95%)] -translate-x-1/2 flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((o) => !o)}
            className="mb-1 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-teal-700/70 bg-[#07161b]/95 px-3.5 py-1.5 text-[11px] font-semibold text-teal-200 hover:text-white cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {dockOpen
              ? 'Masquer le sommaire de l’Arbre'
              : `Index des ${FUTURE_TECH_ARTICLES.length} modules (${readArticleIds.length}/${FUTURE_TECH_ARTICLES.length})`}
          </button>

          {dockOpen && (
            <div className="max-h-[45dvh] w-full overflow-y-auto rounded-xl border border-teal-700/70 bg-[#07161b]/95 p-3 shadow-2xl">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {FUTURE_TECH_ARTICLES.map((art) => {
                  const isRead = readArticleIds.includes(art.id);
                  return (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => openArticle(art.id)}
                      className="flex items-start gap-2.5 rounded-lg border border-teal-800/75 bg-[#0b2228] p-2.5 text-left hover:border-teal-400/70 hover:bg-teal-900/50 cursor-pointer"
                    >
                      <span className="mt-0.5 text-lg leading-none">{art.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-teal-300">
                          <span className="truncate">{art.treeZoneLabel}</span>
                          {isRead && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                        </div>
                        <div className="line-clamp-1 text-xs font-bold text-teal-50">{art.title}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Future Tech Article Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pandora-article-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
        >
          <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-teal-500/45 bg-[#07161b] text-teal-50 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-teal-800/80 bg-[#0b2228] px-4 py-3.5 sm:px-6 sm:py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-teal-300">
                  <span>
                    {activeArticle.icon} {activeArticle.category}
                  </span>
                  <span className="text-teal-700">·</span>
                  <span className="text-teal-100/80">{activeArticle.treeZoneLabel}</span>
                  <span className="text-teal-700">·</span>
                  <span className="text-teal-200">Lecture {activeArticle.readTime}</span>
                </div>
                <h2
                  id="pandora-article-title"
                  className="mt-1 font-display text-lg sm:text-2xl font-extrabold text-white"
                >
                  {activeArticle.title}
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-teal-100/80">{activeArticle.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticleId(null)}
                aria-label="Fermer l’article"
                className="rounded-lg border border-teal-700/70 bg-[#07161b] p-2 text-teal-200 hover:bg-teal-900/50 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
              <div className="rounded-xl border border-teal-500/35 bg-[#0b2228] p-4 text-sm leading-relaxed text-teal-50">
                <span className="font-bold text-teal-300">En bref : </span>
                {activeArticle.summary}
              </div>

              {activeArticle.sections.map((sec, idx) => (
                <section key={idx} className="space-y-2">
                  <h3 className="font-display text-base sm:text-lg font-bold text-white">{sec.heading}</h3>
                  <p className="text-sm leading-relaxed text-teal-50/90">{sec.body}</p>
                  <div className="rounded-lg border border-teal-500/35 bg-[#0b2228] px-3.5 py-2.5 text-xs sm:text-sm text-teal-100">
                    {sec.concreteExample}
                  </div>
                </section>
              ))}

              <div className="rounded-xl border border-teal-700/60 bg-[#0b2228] p-4">
                <div className="flex items-center gap-2 font-display text-sm font-bold text-teal-200">
                  <BookOpen className="h-4 w-4 text-teal-300" />
                  <span>À retenir</span>
                </div>
                <ul className="mt-2.5 space-y-1.5 text-sm text-teal-50/90">
                  {activeArticle.keyTakeaways.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-teal-800/80 bg-[#0b2228] px-6 py-3.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeArticleIdx <= 0}
                  onClick={() => {
                    const prev = FUTURE_TECH_ARTICLES[activeArticleIdx - 1];
                    if (prev) openArticle(prev.id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#07161b] px-3 py-1.5 text-xs font-semibold text-teal-100 hover:bg-teal-900/50 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Précédent
                </button>
                <button
                  type="button"
                  disabled={activeArticleIdx < 0 || activeArticleIdx >= FUTURE_TECH_ARTICLES.length - 1}
                  onClick={() => {
                    const next = FUTURE_TECH_ARTICLES[activeArticleIdx + 1];
                    if (next) openArticle(next.id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#07161b] px-3 py-1.5 text-xs font-semibold text-teal-100 hover:bg-teal-900/50 disabled:opacity-40 cursor-pointer"
                >
                  Suivant
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticleId(null)}
                className="rounded-lg bg-teal-600 px-4 py-1.5 text-xs sm:text-sm font-bold text-white hover:bg-teal-500 cursor-pointer"
              >
                Fermer et explorer l’Arbre
              </button>
            </div>
          </div>
        </div>
      )}

      <AgentBottomBar />
    </div>
  );
}
