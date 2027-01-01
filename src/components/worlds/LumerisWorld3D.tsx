import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowLeft,
  Camera,
  Eye,
  EyeOff,
  Flame,
  Flower2,
  Heart,
  Lock,
  Music,
  Orbit,
  Sparkles,
  Stars,
  SunMedium,
  Wand2,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import {
  attachStudioEnvironment,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';

const EYE_HEIGHT = 1.76;
const WORLD_RADIUS = 66;
const LAGOON_RADIUS = 15.2;
const RETURN_PORTAL_POS = new THREE.Vector3(0, 0, 31.5);
const HIDDEN_WAND_POS = new THREE.Vector3(23.2, 0, 5.2);

const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _vec2 = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

interface AuroraPalette {
  name: string;
  primary: number;
  secondary: number;
  accent: number;
  fog: number;
  skyTop: string;
  skyMid: string;
  skyHoriz: string;
}

const AURORA_PALETTES: AuroraPalette[] = [
  {
    name: 'Rose & Or',
    primary: 0xff6fb5,
    secondary: 0xffc66d,
    accent: 0xb784ff,
    fog: 0x341c44,
    skyTop: '#0b0517',
    skyMid: '#261138',
    skyHoriz: '#622656',
  },
  {
    name: 'Émeraude & Azur',
    primary: 0x3ef0c8,
    secondary: 0x5ab7ff,
    accent: 0xa7f3d0,
    fog: 0x0b2130,
    skyTop: '#040d18',
    skyMid: '#0c2942',
    skyHoriz: '#1a4c5e',
  },
  {
    name: 'Améthyste & Argent',
    primary: 0xc084fc,
    secondary: 0xe0e7ff,
    accent: 0xf472b6,
    fog: 0x1a1433,
    skyTop: '#090616',
    skyMid: '#1f1640',
    skyHoriz: '#3e2768',
  },
];

const WISH_FORTUNES = [
  '« Deux âmes alignées font plus de lumière que mille fleurs sous la lune. »',
  '« Vœu exaucé ! Les papillons de cristal murmurent que le bonheur est tout proche. »',
  '« On raconte qu’un présent oublié repose discrètement parmi les racines les plus anciennes de la vallée… »',
  '« Comme Véga et Altaïr, les plus belles promesses traversent toutes les nuits. »',
  '« Le Cerf Astral a entendu votre vœu et veille sur le jardin fleuri. »',
  '« Chaque fleur de cette vallée conserve un rire, un rêve ou un souvenir heureux. »',
  '« Vœu chiffré en poésie-256 bits : impossible à faner, valable à jamais ! »',
];

function fbm2(x: number, z: number): number {
  let v = 0;
  v += Math.sin(x * 0.022 + z * 0.019) * Math.cos(x * 0.017 - z * 0.024) * 3.8;
  v += Math.sin(x * 0.051 - z * 0.043 + 1.2) * 1.65;
  v += Math.cos(x * 0.097 + z * 0.089 - 0.6) * 0.72;
  v += Math.sin(x * 0.19 + z * 0.21) * 0.26;
  return v;
}

function terrainHeightAt(x: number, z: number): number {
  const d = Math.hypot(x, z);
  const angle = Math.atan2(z, x);
  // Gentle submerged basin inside lagoon, smooth beach shelf, rolling floral meadow, wide sweeping alpine foothills
  const basinMask = THREE.MathUtils.smoothstep(d, LAGOON_RADIUS - 0.8, LAGOON_RADIUS + 9.0);
  const pathClear = z > 12 && z < 38 ? THREE.MathUtils.smoothstep(Math.abs(x), 3.6, 12.5) : 1.0;

  const rolls =
    Math.sin(x * 0.024 + z * 0.018) * Math.cos(x * 0.019 - z * 0.022) * 2.1 +
    Math.sin(x * 0.048 - z * 0.041 + 1.1) * 0.85 +
    Math.cos(x * 0.089 + z * 0.081 - 0.5) * 0.35 +
    1.15;
  // Soft undulating meadow foothills rising smoothly beyond 44m toward the alpine base
  const foothills =
    d > 42
      ? Math.pow((d - 42) * 0.068, 1.38) *
        (0.84 + 0.22 * Math.sin(angle * 3.0 + 0.6) + 0.12 * Math.cos(angle * 5.0 - 0.8))
      : 0;
  // Broad distant alpine apron smoothly cradling the base of the tall snow-capped mountains
  const rimApron =
    d > 78
      ? Math.pow((d - 78) * 0.085, 1.35) *
        (0.76 + 0.28 * Math.sin(angle * 4.0 + 0.5) + 0.18 * Math.cos(angle * 7.0 - 0.9))
      : 0;
  // Slight clearing dip right at the south arrival valley entrance so player sees across the prairie to the snowy peaks
  const entrancePass = z > 20 ? 1.0 - 0.5 * Math.exp(-((x * x) / 380)) * THREE.MathUtils.smoothstep(d, 48, 95) : 1.0;

  const shorelineShelf = THREE.MathUtils.smoothstep(d, LAGOON_RADIUS - 1.5, LAGOON_RADIUS + 2.4) * 0.24;
  const h = shorelineShelf + Math.max(0, rolls) * basinMask * pathClear + (foothills + rimApron) * entrancePass;
  return Math.max(0, h);
}

function createLumerisSkyTexture(pal: AuroraPalette): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#02040d');
  grad.addColorStop(0.24, pal.skyTop);
  grad.addColorStop(0.46, pal.skyMid);
  grad.addColorStop(0.56, pal.skyHoriz);
  grad.addColorStop(0.72, pal.skyMid);
  grad.addColorStop(1, '#040610');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 2048, 1024);

  // Realistic tilted Milky Way galactic plane with warm core & dark dust rift lanes
  ctx.save();
  ctx.translate(1024, 270);
  ctx.rotate(-0.34);
  for (let i = 0; i < 86; i++) {
    const t = i / 86;
    const px = -1080 + t * 2160 + Math.sin(i * 1.9) * 32;
    const py = Math.cos(i * 0.42) * 34;
    const coreWeight = Math.exp(-Math.pow((t - 0.54) / 0.24, 2));
    const r = 75 + (i % 6) * 28 + coreWeight * 55;
    const rg = ctx.createRadialGradient(px, py, 4, px, py, r);
    if (coreWeight > 0.45 && i % 2 === 0) {
      rg.addColorStop(0, 'rgba(255, 224, 186, 0.14)');
      rg.addColorStop(0.45, 'rgba(176, 188, 240, 0.08)');
    } else {
      rg.addColorStop(0, i % 3 === 0 ? 'rgba(205, 190, 245, 0.09)' : 'rgba(155, 195, 255, 0.10)');
      rg.addColorStop(0.55, 'rgba(92, 118, 188, 0.04)');
    }
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(px - r, py - r, r * 2, r * 2);
  }
  // Dark cosmic dust rift weaving along the Milky Way spine
  for (let i = 0; i < 48; i++) {
    const px = -980 + (i / 48) * 1960;
    const py = Math.sin(i * 0.72) * 22;
    const r = 34 + (i % 4) * 18;
    const drg = ctx.createRadialGradient(px, py, 2, px, py, r);
    drg.addColorStop(0, 'rgba(3, 5, 14, 0.52)');
    drg.addColorStop(1, 'rgba(3, 5, 14, 0)');
    ctx.fillStyle = drg;
    ctx.fillRect(px - r, py - r, r * 2, r * 2);
  }
  // Dense faint unresolved Milky Way background star dust
  for (let i = 0; i < 2400; i++) {
    const sx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const sy = (Math.sin(i * 78.233) * 24634.6345) % 1;
    const px = (Math.abs(sx) - 0.5) * 2120;
    const gauss = (Math.abs(sy) + Math.abs((Math.sin(i * 45.164) * 19453.21) % 1) - 1.0) * 115;
    const size = i % 15 === 0 ? 1.4 : 0.85;
    ctx.fillStyle =
      i % 9 === 0
        ? 'rgba(255, 226, 185, 0.55)'
        : i % 5 === 0
          ? 'rgba(195, 220, 255, 0.58)'
          : 'rgba(240, 244, 255, 0.42)';
    ctx.fillRect(px, gauss, size, size);
  }
  ctx.restore();

  // Very subtle distant atmospheric Rayleigh horizon scattering band
  const hg = ctx.createLinearGradient(0, 440, 0, 560);
  hg.addColorStop(0, 'rgba(180,205,245,0)');
  hg.addColorStop(0.55, 'rgba(235,195,228,0.14)');
  hg.addColorStop(1, 'rgba(180,205,245,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 440, 2048, 120);

  // Fine distant background stars across the full vault (complements crisp 3D pinpoint stars!)
  for (let i = 0; i < 1600; i++) {
    const sx = (Math.sin(i * 19.913) * 43758.5453) % 1;
    const sy = (Math.sin(i * 93.233) * 24634.6345) % 1;
    const x = Math.abs(sx) * 2048;
    const y = Math.abs(sy) * 490;
    const alpha = 0.25 + (i % 7) * 0.08;
    ctx.fillStyle =
      i % 11 === 0
        ? `rgba(255,205,190,${alpha})`
        : i % 7 === 0
          ? `rgba(255,236,192,${alpha})`
          : i % 4 === 0
            ? `rgba(198,224,255,${alpha})`
            : `rgba(242,248,255,${alpha})`;
    ctx.fillRect(x, y, 1.15, 1.15);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarSpriteTexture(withCross: boolean): THREE.CanvasTexture {
  const size = withCross ? 128 : 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const mid = size / 2;
  const rg = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid);
  rg.addColorStop(0.0, 'rgba(255,255,255,1)');
  rg.addColorStop(0.18, 'rgba(245,248,255,0.92)');
  rg.addColorStop(0.45, 'rgba(200,220,255,0.28)');
  rg.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, size, size);

  if (withCross) {
    // Delicate optical diffraction spikes on the brightest hero stars
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(mid, 6);
    ctx.lineTo(mid, size - 6);
    ctx.moveTo(6, mid);
    ctx.lineTo(size - 6, mid);
    ctx.stroke();
  }
  return new THREE.CanvasTexture(c);
}

function createMoonTexture(kind: 'rose' | 'ice'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  if (kind === 'rose') {
    grad.addColorStop(0, '#f5d4e6');
    grad.addColorStop(0.55, '#d9a4c4');
    grad.addColorStop(1, '#7c4c78');
  } else {
    grad.addColorStop(0, '#e0f2fe');
    grad.addColorStop(0.55, '#9ec5e6');
    grad.addColorStop(1, '#4b6587');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Organic planetary maria / cloud swirls
  for (let i = 0; i < 42; i++) {
    const x = (i * 83 + 19) % 512;
    const y = 24 + (i * 53) % 208;
    const rx = 22 + (i % 6) * 14;
    const ry = rx * (0.45 + (i % 3) * 0.14);
    ctx.fillStyle =
      kind === 'rose'
        ? i % 2 === 0
          ? 'rgba(108,58,104,0.22)'
          : 'rgba(255,232,244,0.16)'
        : i % 2 === 0
          ? 'rgba(54,84,122,0.25)'
          : 'rgba(240,249,255,0.18)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (i % 5) * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Soft impact craters with bright rims
  for (let i = 0; i < 38; i++) {
    const x = (i * 137 + 41) % 512;
    const y = 18 + (i * 71) % 220;
    const r = 4 + (i % 5) * 3.5;
    ctx.fillStyle = 'rgba(40,25,52,0.18)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,250,255,0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x - 1, y - 1, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAuroraTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  // Wispy vertical curtain streaks with soft vertical alpha fade
  for (let x = 0; x < 512; x += 2) {
    const wave =
      0.5 +
      0.32 * Math.sin(x * 0.045) +
      0.18 * Math.sin(x * 0.13 + 1.1) +
      0.12 * Math.cos(x * 0.29);
    const alpha = Math.max(0, wave * wave) * 0.58;
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, 'rgba(255,255,255,0)');
    g.addColorStop(0.28, `rgba(255,255,255,${(alpha * 0.25).toFixed(3)})`);
    g.addColorStop(0.72, `rgba(255,255,255,${alpha.toFixed(3)})`);
    g.addColorStop(0.88, `rgba(255,255,255,${(alpha * 0.8).toFixed(3)})`);
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 2, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function createLagoonWaterTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const rad = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
  rad.addColorStop(0, '#14284f');
  rad.addColorStop(0.62, '#1d3c68');
  rad.addColorStop(0.88, '#2b6f86');
  rad.addColorStop(0.96, '#5ec8d4');
  rad.addColorStop(1, '#bfeff2');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle caustic shimmer ripples
  for (let i = 0; i < 160; i++) {
    const a = (i * 2.3999) % (Math.PI * 2);
    const r = Math.sqrt(i / 160) * 238;
    const x = 256 + Math.cos(a) * r;
    const y = 256 + Math.sin(a) * r;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(186,246,255,0.14)' : 'rgba(255,196,238,0.11)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(x, y, 8 + (i % 5) * 4, 2.2 + (i % 3), a + 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRockTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4e545e';
  ctx.fillRect(0, 0, 512, 512);

  const b = document.createElement('canvas');
  b.width = 512;
  b.height = 512;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Subtle organic stone mineral mottling (granite / weathered slate)
  for (let i = 0; i < 650; i++) {
    const x = (i * 197 + (i % 7) * 31) % 512;
    const y = (i * 293 + (i % 11) * 19) % 512;
    const rx = 14 + (i % 6) * 9;
    const ry = 8 + (i % 5) * 6;
    ctx.fillStyle =
      i % 7 === 0
        ? 'rgba(54, 88, 66, 0.24)' // natural moss patch
        : i % 5 === 0
          ? 'rgba(130, 138, 122, 0.16)' // pale lichen fleck
          : i % 2 === 0
            ? 'rgba(32, 36, 44, 0.26)' // dark basalt grain
            : 'rgba(128, 132, 140, 0.22)'; // quartz highlight
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (i % 9) * 0.35, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = i % 2 === 0 ? 'rgba(55,55,55,0.28)' : 'rgba(205,205,205,0.26)';
    bctx.beginPath();
    bctx.ellipse(x, y, rx * 0.9, ry * 0.9, (i % 9) * 0.35, 0, Math.PI * 2);
    bctx.fill();
  }

  // Organic curved rock strata veins & sharp hairline fractures
  for (let i = 0; i < 52; i++) {
    let px = (i * 73) % 512;
    let py = (i * 47) % 512;
    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(px, py);
    bctx.moveTo(px, py);
    const steps = 6 + (i % 5);
    const dir = (i % 3 === 0 ? 1 : -1) * 0.6;
    for (let s = 0; s < steps; s++) {
      px += 18 + Math.sin(i * 1.7 + s * 1.1) * 14;
      py += dir * 12 + Math.cos(i * 2.3 + s * 0.9) * 14;
      ctx.lineTo(px, py);
      bctx.lineTo(px, py);
    }
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(20, 24, 32, 0.62)' : 'rgba(165, 170, 178, 0.25)';
    ctx.lineWidth = i % 4 === 0 ? 2.2 : 1.3;
    ctx.stroke();
    bctx.strokeStyle = i % 4 === 0 ? 'rgba(18, 18, 18, 0.78)' : 'rgba(230, 230, 230, 0.38)';
    bctx.lineWidth = i % 4 === 0 ? 3.2 : 1.6;
    bctx.stroke();
  }

  // Fine crystalline rock grit speckles
  for (let i = 0; i < 2200; i++) {
    const gx = (i * 131 + (i % 13) * 17) % 512;
    const gy = (i * 241 + (i % 17) * 11) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(220,224,230,0.2)' : 'rgba(18,22,28,0.28)';
    ctx.fillRect(gx, gy, 1.5, 1.5);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  return { map, bump };
}

function createCragGeometry(radius: number, detail: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, Math.max(2, detail));
  const pos = geo.attributes.position as THREE.BufferAttribute;
  // Build 4 deterministic cleavage planes so boulders have authentic fractured flat stone faces
  const planes: THREE.Vector3[] = [];
  for (let p = 0; p < 4; p++) {
    const a = seed * 1.7 + p * 1.65;
    const e = 0.25 + ((p * 3 + seed) % 5) * 0.16;
    planes.push(new THREE.Vector3(Math.cos(a), e, Math.sin(a)).normalize());
  }
  const v = new THREE.Vector3();
  const cols = new Float32Array(pos.count * 3);
  const cTmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
    const n1 = 1 - Math.abs(Math.sin(v.x * 2.1 + seed) * Math.cos(v.z * 1.9 - seed));
    const n2 = Math.cos(v.y * 3.1 + v.x * 1.8 + seed * 0.7) * 0.14;
    // Stepped sedimentary bedding strata ledges + fine erosion ripples
    const strataRaw = v.y * 5.2 + Math.sin(v.x * 1.7 + v.z * 1.3 + seed) * 0.35;
    const strataStep = Math.sin(strataRaw) * 0.055 + Math.sin(strataRaw * 2.3 + 0.6) * 0.022;
    const disp = 0.82 + n1 * 0.28 + n2 + strataStep;
    v.multiplyScalar(disp);

    // Subtle angular stone cleavage flattening
    for (let p = 0; p < planes.length; p++) {
      const d = v.dot(planes[p]);
      const cut = radius * (0.74 + (p % 2) * 0.12);
      if (d > cut) {
        v.addScaledVector(planes[p], (cut - d) * 0.66);
      }
    }
    // Gently flattened underside so boulders sit solidly rooted in earth
    if (v.y < -radius * 0.45) {
      v.y = -radius * 0.45 + (v.y + radius * 0.45) * 0.22;
    }

    pos.setXYZ(i, v.x, v.y, v.z);

    // Natural per-vertex weathering: dark damp base, banded slate/ochre gneiss strata, mossy/lichen upper ledges
    const hNorm = THREE.MathUtils.clamp((v.y / radius + 0.55) / 1.35, 0, 1);
    const band = Math.sin(v.y * 8.5 + v.x * 1.2 + seed) * 0.5 + 0.5;
    const warmStrata = Math.pow(Math.max(0, Math.sin(v.y * 4.4 - seed * 0.7)), 3);
    if (hNorm > 0.72) {
      const m = (hNorm - 0.72) / 0.28;
      cTmp.setRGB(
        THREE.MathUtils.lerp(0.74, 0.50, m),
        THREE.MathUtils.lerp(0.76, 0.74, m),
        THREE.MathUtils.lerp(0.80, 0.56, m)
      );
    } else {
      const rBase = THREE.MathUtils.lerp(0.36, 0.76, hNorm) + (band - 0.5) * 0.11 + warmStrata * 0.09;
      const gBase = THREE.MathUtils.lerp(0.38, 0.75, hNorm) + (band - 0.5) * 0.09 + warmStrata * 0.04;
      const bBase = THREE.MathUtils.lerp(0.45, 0.80, hNorm) + (band - 0.5) * 0.08 - warmStrata * 0.04;
      cTmp.setRGB(
        THREE.MathUtils.clamp(rBase, 0.2, 0.96),
        THREE.MathUtils.clamp(gBase, 0.2, 0.96),
        THREE.MathUtils.clamp(bBase, 0.22, 0.98)
      );
    }
    cols[i * 3] = cTmp.r;
    cols[i * 3 + 1] = cTmp.g;
    cols[i * 3 + 2] = cTmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  return geo;
}

// Smooth, tall, snow-capped alpine mountain geometry (rounded ridges, gentle glacial slopes, organic snowline)
function createAlpineMountainGeometry(
  baseRadius: number,
  height: number,
  seed: number,
  radialSegs = 56,
  heightSegs = 28
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const ridgeCountA = 3 + (Math.floor(seed * 3) % 3);
  const ridgeCountB = 5 + (Math.floor(seed * 7) % 3);
  const leanX = Math.sin(seed * 2.1) * baseRadius * 0.14;
  const leanZ = Math.cos(seed * 1.7) * baseRadius * 0.14;
  const capRound = 0.08 + ((seed * 13) % 5) * 0.015; // gently rounded alpine summit crest

  for (let iy = 0; iy <= heightSegs; iy++) {
    const t = iy / heightSegs; // 0 = broad grounded base, 1 = smooth summit
    // Natural concave alpine profile: broad flaring apron curving smoothly up to a rounded crown
    const profile =
      Math.pow(1 - t, 1.32) * (1 - t * 0.12) +
      Math.pow(1 - t, 3.2) * 0.34;
    const crownFlatten = 1 - capRound * Math.pow(t, 4.0);
    const yBase = height * (t - Math.pow(t, 6.0) * 0.035);

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = u * Math.PI * 2;

      // Broad rounded ridge buttresses + carved vertical erosion couloirs/gullies
      const lobeA = Math.sin(theta * ridgeCountA + seed * 1.4) * 0.17;
      const lobeB = Math.cos(theta * ridgeCountB - seed * 0.9) * 0.095;
      const lobeC = Math.sin(theta * 2.0 + seed * 2.3) * 0.14;
      const gullyCarve = -Math.pow(Math.abs(Math.sin(theta * (ridgeCountB + 3) + t * 0.9 + seed)), 2.2) * 0.055;
      // Subtle terraced sedimentary bedding ledges along exposed mid-slopes
      const strataRidge =
        Math.sin(t * 28.0 + Math.sin(theta * ridgeCountA + seed) * 1.6) *
        0.018 *
        THREE.MathUtils.smoothstep(t, 0.18, 0.52) *
        (1 - THREE.MathUtils.smoothstep(t, 0.68, 0.92));
      const ridgeStrength = THREE.MathUtils.smoothstep(t, 0.0, 0.25) * (1 - t * 0.52);
      const radMod = 1.0 + (lobeA + lobeB + lobeC + gullyCarve) * ridgeStrength + strataRidge;

      // Secondary gentle shoulder elevation ripple so silhouettes look organic & natural
      const shoulder =
        (Math.sin(theta * ridgeCountA + seed * 1.4) * 0.5 + 0.5) *
        Math.sin(t * Math.PI) *
        height *
        0.045;

      const r = baseRadius * profile * crownFlatten * Math.max(0.55, radMod);
      const x = Math.cos(theta) * r + leanX * Math.pow(t, 1.3);
      const z = Math.sin(theta) * r + leanZ * Math.pow(t, 1.3);
      const y = yBase + shoulder * (1 - t * 0.65);

      positions.push(x, y, z);
      uvs.push(u * 4.0, t * 3.0);
    }
  }

  const rowStride = radialSegs + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * rowStride + ix;
      const b = a + 1;
      const c = (iy + 1) * rowStride + ix;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Slope + elevation biome coloring: alpine meadow base -> scree talus -> stratified slate/ochre-rose gneiss -> luminous snow
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const normAttr = geo.attributes.normal as THREE.BufferAttribute;
  const cols = new Float32Array(posAttr.count * 3);
  const cMeadow = new THREE.Color(0x3a643d);
  const cTalus = new THREE.Color(0x5a5d52);
  const cSlate = new THREE.Color(0x4c5464);
  const cOchreGneiss = new THREE.Color(0x886c66);
  const cGranite = new THREE.Color(0x7c8594);
  const cSnowShade = new THREE.Color(0xc5d8f0);
  const cSnowPure = new THREE.Color(0xf6f0f5);
  const cTmp = new THREE.Color();
  const cRock = new THREE.Color();
  const cSnow = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const ny = THREE.MathUtils.clamp(normAttr.getY(i), 0, 1);
    const theta = Math.atan2(vz, vx);
    const yNorm = THREE.MathUtils.clamp(vy / height, 0, 1);

    // Organic undulating snowline descending slightly lower along gentler valleys and ridges
    const snowLineWave =
      Math.sin(theta * ridgeCountA + seed * 1.4) * 0.055 +
      Math.cos(theta * ridgeCountB - seed * 0.7) * 0.04;
    const slopeOffset = (ny - 0.55) * 0.24; // snow clings naturally to flatter ledges
    const snowStart = 0.50 + snowLineWave - slopeOffset;

    // Sedimentary rock banding mixing dark slate, iron-grey granite, and warm ochre-rose gneiss
    const strataBand = Math.sin(yNorm * 34.0 + Math.sin(theta * 3.0 + seed) * 1.8) * 0.5 + 0.5;
    const roseVein = Math.pow(Math.max(0, Math.sin(yNorm * 16.0 - theta * 1.5 + seed * 0.8)), 3);
    cRock.copy(cSlate).lerp(cGranite, strataBand * 0.65).lerp(cOchreGneiss, roseVein * 0.58);

    if (yNorm < 0.17) {
      const f = THREE.MathUtils.smoothstep(yNorm, 0.03, 0.17);
      cTmp.copy(cMeadow).lerp(cTalus, f);
    } else if (yNorm < 0.28) {
      const f = THREE.MathUtils.smoothstep(yNorm, 0.17, 0.28);
      cTmp.copy(cTalus).lerp(cRock, f);
    } else {
      cTmp.copy(cRock);
    }

    // Subtle darkening inside carved erosion gullies
    const gullyShade =
      1.0 - Math.pow(Math.abs(Math.sin(theta * (ridgeCountB + 3) + yNorm * 0.9 + seed)), 2.4) * 0.16;

    // Smooth snow blending crowning upper half of mountain down into glacial gullies
    const snowBlend = THREE.MathUtils.smoothstep(yNorm, snowStart - 0.09, snowStart + 0.07);
    const sunMix = THREE.MathUtils.smoothstep(ny, 0.35, 0.92);
    cSnow.copy(cSnowShade).lerp(cSnowPure, 0.38 + sunMix * 0.62);
    cTmp.multiplyScalar(gullyShade).lerp(cSnow, snowBlend);

    // Soft ambient occlusion darkening near the very foot
    const ao = 0.78 + THREE.MathUtils.smoothstep(yNorm, 0.0, 0.16) * 0.22;
    cols[i * 3] = cTmp.r * ao;
    cols[i * 3 + 1] = cTmp.g * ao;
    cols[i * 3 + 2] = cTmp.b * ao;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return geo;
}

// Alpha-cutout pink sakura blossom bough texture (realistic serrated twigs, dense layered pink petals & air gaps!)
function createPinkFoliageClusterTexture(variant: 'deep' | 'sakura' | 'blush'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // Delicate dark forked cherry twigs radiating from bottom-center
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3b242c';
  const twigs = [
    [256, 480, 250, 310, 224, 150],
    [256, 480, 286, 330, 355, 190],
    [256, 460, 200, 335, 118, 225],
    [250, 330, 312, 235, 385, 145],
    [244, 300, 178, 200, 148, 112],
  ];
  twigs.forEach(([x0, y0, cx, cy, x1, y1], idx) => {
    ctx.lineWidth = idx < 3 ? 6 : 4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
  });

  const palettes = {
    deep: ['#b83276', '#d94d94', '#f272b4', '#ffa8d4', '#ffd8ec'],
    sakura: ['#cf4c91', '#ed6faf', '#ff94c8', '#ffc1e0', '#ffe6f2'],
    blush: ['#de69a6', '#f48ec1', '#ffb3d9', '#ffd4eb', '#fff0f7'],
  };
  const cols = palettes[variant];

  // Hundreds of individual 5-petal sakura blossoms & pointed rose leaflets leaving natural airy sky gaps
  for (let i = 0; i < 155; i++) {
    const t = i / 155;
    const ang = (i * 2.39996) % (Math.PI * 2);
    const rad = Math.sqrt((i % 37 + 1) / 37) * 195;
    const bx = 256 + Math.cos(ang) * rad * 1.05;
    const by = 248 + Math.sin(ang) * rad * 0.86;
    if (bx < 28 || bx > 484 || by < 24 || by > 475) continue;

    // Slight leafy depth: darker pink inner blossoms, brighter pale pink outer edge blossoms
    const colorIdx = Math.min(
      cols.length - 1,
      Math.floor(THREE.MathUtils.clamp((rad / 195) * 0.72 + (t * 0.28), 0, 0.99) * cols.length)
    );
    const size = 14 + (i % 5) * 4.5;
    const rot = i * 0.7;

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rot);

    // Draw real 5-petal cherry blossom silhouette
    ctx.fillStyle = cols[colorIdx];
    for (let p = 0; p < 5; p++) {
      ctx.save();
      ctx.rotate((p / 5) * Math.PI * 2);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.52, size * 0.34, size * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Tiny warm magenta/gold blossom center
    ctx.fillStyle = i % 3 === 0 ? '#ffd778' : '#a8225f';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.19, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Volumetric 3-card gently arched botanical spray cluster (eliminates solid ball look from every angle!)
function createFoliageClusterCardGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const planes = [
    { ry: 0, rx: -0.22 },
    { ry: Math.PI / 3, rx: 0.18 },
    { ry: (2 * Math.PI) / 3, rx: -0.14 },
  ];

  let vOffset = 0;
  const _m = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const _v = new THREE.Vector3();
  const _n = new THREE.Vector3();

  planes.forEach((pl) => {
    _e.set(pl.rx, pl.ry, 0);
    _q.setFromEuler(_e);
    _m.makeRotationFromQuaternion(_q);

    // 3x3 slightly curved dome card (2.8m wide x 2.3m tall)
    const segs = 2;
    for (let iy = 0; iy <= segs; iy++) {
      for (let ix = 0; ix <= segs; ix++) {
        const u = ix / segs;
        const w = iy / segs;
        const lx = (u - 0.5) * 2.7;
        const ly = (w - 0.5) * 2.25;
        const arch = -0.34 * ((u - 0.5) * (u - 0.5) * 4 + (w - 0.5) * (w - 0.5) * 4);
        _v.set(lx, ly, arch).applyMatrix4(_m);
        positions.push(_v.x, _v.y, _v.z);
        // Slightly upward-biased normal for soft natural outdoor crown shading
        _n.set(0, 0.55, 1).normalize().applyQuaternion(_q);
        normals.push(_n.x, _n.y, _n.z);
        uvs.push(u, w);
      }
    }
    for (let iy = 0; iy < segs; iy++) {
      for (let ix = 0; ix < segs; ix++) {
        const a = vOffset + iy * (segs + 1) + ix;
        const b = a + 1;
        const c = a + (segs + 1);
        const d = c + 1;
        indices.push(a, b, d, a, d, c);
      }
    }
    vOffset += (segs + 1) * (segs + 1);
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function createGrassTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const blades = 5;
  let vIdx = 0;
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2 + (i % 2) * 0.28;
    const baseR = 0.032 + (i % 3) * 0.02;
    const dx = Math.cos(a) * baseR;
    const dz = Math.sin(a) * baseR;
    const ox = -Math.sin(a) * 0.034;
    const oz = Math.cos(a) * 0.034;
    const midX = Math.cos(a) * (baseR + 0.042);
    const midZ = Math.sin(a) * (baseR + 0.042);
    const tipX = Math.cos(a + 0.1) * (baseR + 0.095);
    const tipZ = Math.sin(a + 0.1) * (baseR + 0.095);
    const h = 0.28 + (i % 3) * 0.075;
    // Two-segment naturally upright grass blade tapering smoothly to a crisp tip
    positions.push(
      dx - ox, 0, dz - oz,
      dx + ox, 0, dz + oz,
      midX - ox * 0.58, h * 0.58, midZ - oz * 0.58,
      midX + ox * 0.58, h * 0.58, midZ + oz * 0.58,
      tipX, h, tipZ
    );
    uvs.push(0, 0, 1, 0, 0.15, 0.55, 0.85, 0.55, 0.5, 1);
    indices.push(vIdx, vIdx + 1, vIdx + 2, vIdx + 1, vIdx + 3, vIdx + 2, vIdx + 2, vIdx + 3, vIdx + 4);
    vIdx += 5;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createNotchedPadGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.absarc(0, 0, 0.96, 0.18, Math.PI * 2 - 0.18, false);
  s.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createFlowerMeadowTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  // Rich natural dark humus & deep emerald meadow soil base
  ctx.fillStyle = '#254326';
  ctx.fillRect(0, 0, 1024, 1024);

  const b = document.createElement('canvas');
  b.width = 512;
  b.height = 512;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#7c7c7c';
  bctx.fillRect(0, 0, 512, 512);

  // Layered organic soil, damp moss pockets, sunlit meadow turf & warm earth patches
  for (let i = 0; i < 1400; i++) {
    const x = (i * 193 + (i % 7) * 29) % 1024;
    const y = (i * 313 + (i % 11) * 19) % 1024;
    const r = 18 + (i % 7) * 13;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const col =
      i % 5 === 0
        ? 'rgba(48,108,48,0.46)'
        : i % 5 === 1
          ? 'rgba(72,134,58,0.34)'
          : i % 5 === 2
            ? 'rgba(98,136,56,0.24)'
            : i % 5 === 3
              ? 'rgba(48,42,30,0.32)' // subtle rich forest loam peeking through turf
              : 'rgba(24,58,28,0.48)';
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    const bx = x * 0.5;
    const by = y * 0.5;
    const bg = bctx.createRadialGradient(bx, by, 1, bx, by, r * 0.36);
    bg.addColorStop(0, i % 2 === 0 ? 'rgba(222,222,222,0.34)' : 'rgba(46,46,46,0.34)');
    bg.addColorStop(1, 'rgba(128,128,128,0)');
    bctx.fillStyle = bg;
    bctx.fillRect(bx - r * 0.36, by - r * 0.36, r * 0.72, r * 0.72);
  }

  // Fine organic soil grain & tiny natural pebbles for photorealistic ground texture up close
  for (let i = 0; i < 4200; i++) {
    const sx = (i * 173 + (i % 17) * 41) % 1024;
    const sy = (i * 293 + (i % 23) * 19) % 1024;
    const sr = 0.8 + (i % 3) * 0.75;
    ctx.fillStyle =
      i % 6 === 0
        ? 'rgba(116,104,88,0.36)'
        : i % 3 === 0
          ? 'rgba(34,26,18,0.34)'
          : 'rgba(54,88,42,0.32)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();

    if (i % 3 === 0) {
      bctx.fillStyle = i % 6 === 0 ? 'rgba(225,225,225,0.45)' : 'rgba(62,62,62,0.42)';
      bctx.beginPath();
      bctx.arc(sx * 0.5, sy * 0.5, sr * 0.8, 0, Math.PI * 2);
      bctx.fill();
    }
  }

  // Delicate painted clover trefoils nestled naturally in the turf (no flat painted 2D flowers!)
  for (let i = 0; i < 1600; i++) {
    const cx = (i * 211 + (i % 13) * 37) % 1024;
    const cy = (i * 347 + (i % 19) * 23) % 1024;
    const lr = 2.0 + (i % 3) * 0.8;
    const baseA = (i % 9) * 0.7;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(58,128,54,0.52)' : 'rgba(84,152,66,0.44)';
    for (let l = 0; l < 3; l++) {
      const a = baseA + (l / 3) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * lr * 0.9, cy + Math.sin(a) * lr * 0.9, lr, 0, Math.PI * 2);
      ctx.fill();
    }
    bctx.fillStyle = 'rgba(195,195,195,0.28)';
    bctx.beginPath();
    bctx.arc(cx * 0.5, cy * 0.5, lr * 0.9, 0, Math.PI * 2);
    bctx.fill();
  }

  // Dense fine meadow grass-blade shading strokes & subtle directional micro-relief
  ctx.lineCap = 'round';
  bctx.lineCap = 'round';
  for (let i = 0; i < 5200; i++) {
    const gx = (i * 139 + (i % 19) * 17) % 1024;
    const gy = (i * 251 + (i % 23) * 13) % 1024;
    const ang = -Math.PI / 2 + Math.sin(i * 1.7) * 0.65;
    const len = 5 + (i % 6) * 2.0;
    const ex = gx + Math.cos(ang) * len;
    const ey = gy + Math.sin(ang) * len;
    ctx.strokeStyle =
      i % 4 === 0
        ? 'rgba(78,146,62,0.52)'
        : i % 4 === 1
          ? 'rgba(38,94,40,0.56)'
          : i % 4 === 2
            ? 'rgba(116,160,68,0.34)'
            : 'rgba(26,64,28,0.48)';
    ctx.lineWidth = 1.0 + (i % 2) * 0.6;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    if (i % 2 === 0) {
      bctx.strokeStyle = i % 4 === 0 ? 'rgba(218,218,218,0.46)' : 'rgba(72,72,72,0.40)';
      bctx.lineWidth = 1;
      bctx.beginPath();
      bctx.moveTo(gx * 0.5, gy * 0.5);
      bctx.lineTo(ex * 0.5, ey * 0.5);
      bctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(44, 44);
  map.colorSpace = THREE.SRGBColorSpace;

  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(44, 44);
  return { map, bump };
}

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.18);
  s.bezierCurveTo(0.24, -0.02, 0.24, 0.22, 0.1, 0.22);
  s.bezierCurveTo(0.03, 0.22, 0, 0.14, 0, 0.11);
  s.bezierCurveTo(0, 0.14, -0.03, 0.22, -0.1, 0.22);
  s.bezierCurveTo(-0.24, 0.22, -0.24, -0.02, 0, -0.18);
  return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
}

function createRuneCircleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);
  ctx.translate(256, 256);
  ctx.strokeStyle = 'rgba(255, 198, 120, 0.9)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 224, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 178, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)';
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    for (let k = 0; k <= 3; k++) {
      const a = (k / 3) * Math.PI * 2 + (i * Math.PI) / 3;
      const px = Math.cos(a) * 176;
      const py = Math.sin(a) * 176;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBarkTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const w = 512;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4a332e';
  ctx.fillRect(0, 0, w, h);

  const b = document.createElement('canvas');
  b.width = w;
  b.height = h;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  // Subtle vertical bark tone bands (warm mahogany, dark umber, weathered grey-brown)
  for (let i = 0; i < 42; i++) {
    const x = (i * 41) % w;
    const bw = 14 + (i % 5) * 9;
    const g = ctx.createLinearGradient(x, 0, x + bw, 0);
    g.addColorStop(0, 'rgba(30,19,17,0)');
    g.addColorStop(0.5, i % 3 === 0 ? 'rgba(104,76,66,0.28)' : i % 3 === 1 ? 'rgba(36,22,20,0.34)' : 'rgba(84,74,66,0.22)');
    g.addColorStop(1, 'rgba(30,19,17,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, bw, h);
  }

  // Deep organic vertical fissures with gentle meandering grain
  ctx.lineCap = 'round';
  bctx.lineCap = 'round';
  for (let i = 0; i < 110; i++) {
    const baseX = (i * 29 + (i % 7) * 13) % w;
    const lw = 2 + (i % 6) * 0.9;
    const dark = i % 2 === 0;
    ctx.strokeStyle = dark ? 'rgba(22,13,12,0.62)' : 'rgba(116,86,76,0.36)';
    bctx.strokeStyle = dark ? 'rgba(32,32,32,0.72)' : 'rgba(218,218,218,0.48)';
    ctx.lineWidth = lw;
    bctx.lineWidth = lw;
    ctx.beginPath();
    bctx.beginPath();
    for (let y = 0; y <= h; y += 32) {
      const ox = baseX + Math.sin(y * 0.014 + i * 0.85) * 8 + Math.cos(y * 0.041 - i) * 2.5;
      if (y === 0) {
        ctx.moveTo(ox, y);
        bctx.moveTo(ox, y);
      } else {
        ctx.lineTo(ox, y);
        bctx.lineTo(ox, y);
      }
    }
    ctx.stroke();
    bctx.stroke();
  }

  // Authentic cherry/sakura horizontal lenticels (subtle raised horizontal bark dashes)
  for (let i = 0; i < 420; i++) {
    const lx = (i * 73 + (i % 11) * 19) % w;
    const ly = (i * 59 + (i % 13) * 27) % h;
    const len = 10 + (i % 7) * 5;
    const th = 1.6 + (i % 3) * 0.9;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(148,108,92,0.44)' : 'rgba(28,17,15,0.42)';
    ctx.fillRect(lx, ly, len, th);
    bctx.fillStyle = i % 3 === 0 ? 'rgba(228,228,228,0.48)' : 'rgba(44,44,44,0.42)';
    bctx.fillRect(lx, ly, len, th);
  }

  // Soft weathered pale lichen & subtle olive moss flecks
  for (let i = 0; i < 85; i++) {
    const mx = (i * 113 + (i % 5) * 29) % w;
    const my = (i * 179 + (i % 7) * 37) % h;
    const mr = 8 + (i % 6) * 5;
    const mg = ctx.createRadialGradient(mx, my, 1, mx, my, mr);
    mg.addColorStop(0, i % 2 === 0 ? 'rgba(98,118,86,0.22)' : 'rgba(146,144,128,0.18)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2, 2);
  return { map, bump };
}

// Organic tapered, fluted & gnarled tree trunk / branch / root mesh built along a 3D spline
function createTaperedBranchGeometry(
  curve: THREE.CatmullRomCurve3,
  tubularSegs: number,
  radialSegs: number,
  rStart: number,
  rEnd: number,
  opts?: {
    rootFlare?: number;
    fluteCount?: number;
    seed?: number;
    mossBase?: boolean;
    uvRepeatY?: number;
    capEnd?: boolean;
    knotStrength?: number;
  }
): THREE.BufferGeometry {
  const rootFlare = opts?.rootFlare ?? 0;
  const fluteCount = opts?.fluteCount ?? 5;
  const seed = opts?.seed ?? 1.0;
  const mossBase = opts?.mossBase ?? false;
  const uvRepeatY = opts?.uvRepeatY ?? 1.5;
  const capEnd = opts?.capEnd ?? true;
  const knotStrength = opts?.knotStrength ?? 0.06;

  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const cols: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const nVec = new THREE.Vector3();
  const bVec = new THREE.Vector3();
  const vtx = new THREE.Vector3();

  const cBaseAO = new THREE.Color(0x6b6052);
  const cMoss = new THREE.Color(0x768866);
  const cBarkMid = new THREE.Color(0xffffff);
  const cUpper = new THREE.Color(0xe8dcd6);
  const cTmp = new THREE.Color();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, pt);
    nVec.copy(frames.normals[i]);
    bVec.copy(frames.binormals[i]);

    // Natural botanical taper (wider collar flaring softly at root base, slender toward tip)
    const taper = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.85));
    const flare = rootFlare * Math.pow(Math.max(0, 1 - t * 3.8), 2.2);
    const knotWave = 1 + Math.sin(t * 14.0 + seed * 2.1) * knotStrength * Math.sin(t * Math.PI);
    const tipPinch = capEnd && i === tubularSegs ? 0.12 : 1.0;

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      // Organic root flutes fading cleanly as the trunk climbs upward
      const twist = t * 1.15 * (seed % 2 > 1 ? 1 : -1);
      const fluteAmt =
        rootFlare > 0
          ? Math.pow(Math.max(0, 1 - t * 2.6), 1.7) *
            (0.24 * Math.cos((theta + twist) * fluteCount + seed) +
              0.08 * Math.sin((theta - twist * 0.5) * (fluteCount * 2 - 1) - seed))
          : 0.045 * Math.cos((theta + twist) * 3 + seed * 1.7);

      const barkRipple = 0.032 * Math.sin(theta * 4 + t * 9.0 + seed) + 0.02 * Math.cos(theta * 7 - t * 14.0);
      const rad = Math.max(0.015, taper * (1 + flare + fluteAmt + barkRipple) * knotWave * tipPinch);

      const cx = Math.cos(theta);
      const cy = Math.sin(theta);
      vtx.copy(pt).addScaledVector(nVec, cx * rad).addScaledVector(bVec, cy * rad);
      positions.push(vtx.x, vtx.y, vtx.z);
      uvs.push(u, t * uvRepeatY);

      // Vertex AO: darkened mossy root crevices at soil line -> crisp warm bark -> softly lit upper limbs
      if (mossBase && t < 0.24) {
        const f = THREE.MathUtils.smoothstep(t, 0.0, 0.24);
        const mossPatch = Math.max(0, Math.sin(theta * 3 + seed * 1.9) * 0.5 + 0.5) * (1 - f);
        cTmp.copy(cBaseAO).lerp(cMoss, mossPatch * 0.65).lerp(cBarkMid, f);
      } else {
        const f = THREE.MathUtils.smoothstep(t, 0.2, 1.0);
        cTmp.copy(cBarkMid).lerp(cUpper, f * 0.35);
      }
      // Slight darkening inside root flute hollows for crisp sculptural depth
      const creviceAO = 0.84 + THREE.MathUtils.clamp((fluteAmt + 0.24) * 0.45, 0, 0.16);
      cols.push(cTmp.r * creviceAO, cTmp.g * creviceAO, cTmp.b * creviceAO);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// True 3D 6-petal cupped blossom corolla geometry (replaces octahedrons!)
// Sculpted curved forewing + scalloped hindwing butterfly silhouette lying in XZ plane, pivoted at x=0
function createButterflyWingGeometry(side: -1 | 1): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0.04);
  // Swept forewing
  s.bezierCurveTo(side * 0.08, 0.24, side * 0.28, 0.34, side * 0.36, 0.2);
  s.bezierCurveTo(side * 0.39, 0.1, side * 0.26, -0.01, side * 0.12, -0.02);
  // Rounded scalloped hindwing
  s.bezierCurveTo(side * 0.26, -0.07, side * 0.25, -0.26, side * 0.12, -0.28);
  s.bezierCurveTo(side * 0.05, -0.28, side * 0.02, -0.14, 0, -0.06);
  s.closePath();
  const geo = new THREE.ShapeGeometry(s, 10);
  // Map UVs cleanly to [0..1] for patterned wing texture
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvs = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i) * side; // 0..0.39
    const ly = pos.getY(i); // -0.28..0.34
    uvs.setXY(i, THREE.MathUtils.clamp(lx / 0.4, 0, 1), THREE.MathUtils.clamp((ly + 0.3) / 0.66, 0, 1));
  }
  geo.rotateX(-Math.PI / 2); // now lies flat in XZ plane, extending along ±X, head along -Z/+Z
  geo.computeVertexNormals();
  return geo;
}

// White-tinted patterned wing texture (multiplied by rich per-instance rainbow colors!)
function createButterflyWingTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(24, 132, 10, 128, 128, 220);
  grad.addColorStop(0, '#fffdf7');
  grad.addColorStop(0.65, '#f2f2f2');
  grad.addColorStop(0.88, '#909090');
  grad.addColorStop(1, '#262626');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Delicate dark wing veins radiating from thorax
  ctx.strokeStyle = 'rgba(22, 18, 28, 0.58)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  [
    [10, 128, 232, 62],
    [10, 128, 240, 108],
    [10, 128, 224, 148],
    [10, 128, 196, 192],
    [10, 128, 148, 222],
  ].forEach(([x0, y0, x1, y1]) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) * 0.5, y0 + (y1 - y0) * 0.35, x1, y1);
    ctx.stroke();
  });

  // Pearly wing margin spots & delicate eyespot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  [
    [214, 74, 9],
    [224, 114, 8],
    [206, 154, 7],
    [176, 192, 8],
    [136, 218, 7],
  ].forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Subtle decorative hindwing ocellus
  ctx.fillStyle = 'rgba(28, 22, 34, 0.65)';
  ctx.beginPath();
  ctx.arc(138, 178, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 250, 225, 0.92)';
  ctx.beginPath();
  ctx.arc(134, 174, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCuppedFlowerGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const petals = 6;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    const da = 0.42;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const cosL = Math.cos(a - da);
    const sinL = Math.sin(a - da);
    const cosR = Math.cos(a + da);
    const sinR = Math.sin(a + da);

    // Base near center, wide mid-petal, rounded raised tip
    const p0x = cosA * 0.03, p0y = 0.0, p0z = sinA * 0.03;
    const p1x = cosL * 0.16, p1y = 0.055, p1z = sinL * 0.16;
    const p2x = cosR * 0.16, p2y = 0.055, p2z = sinR * 0.16;
    const p3x = cosL * 0.25, p3y = 0.115, p3z = sinL * 0.25;
    const p4x = cosR * 0.25, p4y = 0.115, p4z = sinR * 0.25;
    const p5x = cosA * 0.32, p5y = 0.09, p5z = sinA * 0.32;

    positions.push(
      p0x, p0y, p0z, p1x, p1y, p1z, p2x, p2y, p2z,
      p1x, p1y, p1z, p3x, p3y, p3z, p4x, p4y, p4z,
      p1x, p1y, p1z, p4x, p4y, p4z, p2x, p2y, p2z,
      p3x, p3y, p3z, p5x, p5y, p5z, p4x, p4y, p4z
    );
    for (let k = 0; k < 12; k++) uvs.push(0.5, 0.5);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// Sculpted curved feathered avian wing with tapered primary feathers
function createFeatheredWingGeometry(side: -1 | 1): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0.65);
  s.bezierCurveTo(side * 2.2, 1.5, side * 5.2, 1.65, side * 8.4, 0.35);
  // Tapered primary flight feathers
  s.lineTo(side * 7.6, -0.45);
  s.lineTo(side * 6.9, -0.2);
  s.lineTo(side * 6.1, -1.15);
  s.lineTo(side * 5.2, -0.6);
  s.lineTo(side * 4.3, -1.45);
  s.lineTo(side * 3.1, -0.95);
  s.bezierCurveTo(side * 1.9, -1.35, side * 0.8, -1.1, 0, -0.75);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

// Sculpted translucent umbrella bell for realistic jellyfish
function createJellyfishBellGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.92),
    new THREE.Vector2(0.42, 0.88),
    new THREE.Vector2(0.82, 0.66),
    new THREE.Vector2(1.06, 0.3),
    new THREE.Vector2(1.16, -0.05),
    new THREE.Vector2(1.28, -0.28),
    new THREE.Vector2(1.12, -0.34),
    new THREE.Vector2(0.95, -0.18),
  ];
  return new THREE.LatheGeometry(pts, 28);
}

// Soft wispy multi-puff radial texture for waterfall spray, mist plumes & astral dust
function createSoftMistTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  const blobs = [
    { x: 64, y: 64, r: 58, a: 0.42 },
    { x: 48, y: 58, r: 38, a: 0.28 },
    { x: 80, y: 56, r: 36, a: 0.24 },
    { x: 62, y: 78, r: 34, a: 0.22 },
  ];
  for (const b of blobs) {
    const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    g.addColorStop(0, `rgba(240, 250, 255, ${b.a})`);
    g.addColorStop(0.42, `rgba(205, 238, 250, ${b.a * 0.55})`);
    g.addColorStop(1, 'rgba(180, 225, 245, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Organically tapered smooth tube along a 3D Catmull-Rom curve (for antlers, roots, vines, stag neck)
function createTaperedTube(
  points: THREE.Vector3[],
  radii: number[],
  tubularSegs: number,
  radialSegs: number,
  capEnd = true
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();
  const v = new THREE.Vector3();

  const sampleRadius = (t: number) => {
    const scaled = t * (radii.length - 1);
    const i0 = Math.floor(scaled);
    const i1 = Math.min(radii.length - 1, i0 + 1);
    const f = scaled - i0;
    return THREE.MathUtils.lerp(radii[i0], radii[i1], f);
  };

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, p);
    const r = sampleRadius(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      v.copy(p)
        .addScaledVector(N, ca * r)
        .addScaledVector(B, sa * r);
      positions.push(v.x, v.y, v.z);
      uvs.push(j / radialSegs, t);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const cIdx = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, cIdx, d);
    }
  }

  if (capEnd) {
    const tip = curve.getPointAt(1);
    const tipIdx = positions.length / 3;
    positions.push(tip.x, tip.y, tip.z);
    uvs.push(0.5, 1);
    const ringStart = tubularSegs * stride;
    for (let j = 0; j < radialSegs; j++) {
      indices.push(ringStart + j, ringStart + j + 1, tipIdx);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Sculpted karstic floating monolith with horizontal sedimentary strata, erosion flutes & spillway channel
function createFloatingMonolithGeometry(
  topRadius: number,
  depth: number,
  seed: number
): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(topRadius, 0.25, depth, 64, 34, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const cols = new Float32Array(pos.count * 3);
  const cTmp = new THREE.Color();
  const halfH = depth * 0.5;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const hNorm = THREE.MathUtils.clamp((y + halfH) / depth, 0, 1); // 0 = tip, 1 = top plateau
    const r = Math.hypot(x, z);
    const ang = Math.atan2(z, x);

    // Organic tapered inverted-mountain profile (steep cliff rim -> overhanging belly -> jagged root spire)
    const targetProfile =
      hNorm > 0.72
        ? 0.94 + Math.sin(((hNorm - 0.72) / 0.28) * Math.PI) * 0.12
        : Math.pow(Math.max(0.01, hNorm / 0.72), 0.78) * 0.96;

    // Asymmetric rocky ridge planform + subtle elongated back
    const lobe =
      1.0 +
      Math.sin(ang * 3 + seed) * 0.14 +
      Math.cos(ang * 5 - seed * 0.8) * 0.08 +
      Math.sin(ang * 8 + seed * 1.4) * 0.045;

    // Stepped sedimentary strata ledges protruding & receding horizontally
    const strataPhase = hNorm * 14.5 + Math.sin(ang * 2 + seed) * 0.42;
    const strataLedge =
      (Math.sin(strataPhase * Math.PI * 0.5) * 0.055 +
        Math.sin(strataPhase * Math.PI * 1.15 + 0.9) * 0.025) *
      (0.35 + hNorm * 0.65);

    // Deep vertical erosion flutes & karst fractures along cliff walls
    const flute =
      (1 - Math.abs(Math.sin(ang * 11 + hNorm * 2.2 + seed))) * 0.07 +
      Math.cos(ang * 19 - hNorm * 3.1) * 0.028;

    const rBase = Math.max(0.001, r);
    const isTopCap = y > halfH - 0.06;
    const isSpillway = z > topRadius * 0.35 && Math.abs(x) < 2.25;

    if (isTopCap) {
      // Top plateau undulating meadow terrain + carved river spillway notch facing +Z
      const rimT = THREE.MathUtils.clamp(r / topRadius, 0, 1);
      const radialScale = lobe * (0.95 + Math.sin(ang * 7 + seed) * 0.035);
      x *= radialScale;
      z *= radialScale * 0.92;
      let topBump =
        (1 - rimT * rimT) * 1.95 +
        Math.sin(x * 0.45 + seed) * Math.cos(z * 0.42 - seed) * 0.52 +
        Math.sin(x * 1.1 - z * 0.9) * 0.14;
      // Carve a natural wet rock stream bed toward the waterfall edge (+Z)
      const streamFactor =
        z > -1.0
          ? Math.exp(-Math.pow(x / 1.85, 2)) * THREE.MathUtils.clamp((z + 1.0) / (topRadius * 0.85), 0, 1)
          : 0;
      topBump -= streamFactor * 1.18;
      y = halfH + topBump;
    } else if (hNorm > 0.01) {
      const horizFactor = targetProfile * lobe * (1 + strataLedge - flute);
      const origR = Math.max(0.01, THREE.MathUtils.lerp(0.25, topRadius, hNorm));
      const newR = topRadius * horizFactor * Math.min(1, rBase / origR);
      x = Math.cos(ang) * newR;
      z = Math.sin(ang) * newR * 0.92;
      // Subtle asymmetric twist/lean toward bottom spire so it feels naturally sheared
      const drift = Math.pow(1 - hNorm, 1.8);
      x += Math.sin(seed + 0.7) * drift * 1.15;
      z -= drift * 0.85;
      // Notch the cliff lip right behind the waterfall
      if (isSpillway && hNorm > 0.78) {
        const notch = Math.exp(-Math.pow(x / 1.85, 2)) * THREE.MathUtils.clamp((hNorm - 0.78) / 0.22, 0, 1);
        z -= notch * 0.65;
        y -= notch * 0.55;
      }
      y += Math.sin(ang * 4 + seed) * 0.28 * (1 - hNorm);
    } else {
      y -= 0.9;
    }

    pos.setXYZ(i, x, y, z);

    // Physically plausible stratified rock weathering + wet dark spillway + mossy rim
    const wetChute =
      z > topRadius * 0.25
        ? Math.exp(-Math.pow(x / 2.05, 2)) * (0.45 + 0.55 * THREE.MathUtils.clamp((z - 1.5) / 5.0, 0, 1))
        : 0;
    const band = Math.sin(strataPhase * Math.PI * 0.5) * 0.5 + 0.5;
    const ochreBand = Math.pow(Math.max(0, Math.sin(hNorm * 22 - seed * 0.6)), 3);

    if (isTopCap && wetChute < 0.35) {
      // Rich moss/meadow crest transitioning toward mossy earth at edges
      const rimT = THREE.MathUtils.clamp(r / topRadius, 0, 1);
      cTmp.setRGB(
        THREE.MathUtils.lerp(0.24, 0.36, rimT),
        THREE.MathUtils.lerp(0.49, 0.44, rimT),
        THREE.MathUtils.lerp(0.32, 0.30, rimT)
      );
    } else if (wetChute > 0.25) {
      // Wet glistening dark basalt/slate along waterfall path
      const w = THREE.MathUtils.clamp(wetChute, 0, 1);
      cTmp.setRGB(
        THREE.MathUtils.lerp(0.42, 0.14, w),
        THREE.MathUtils.lerp(0.43, 0.20, w),
        THREE.MathUtils.lerp(0.48, 0.26, w)
      );
    } else if (hNorm > 0.86) {
      // Subtle mossy lip overhang
      const m = (hNorm - 0.86) / 0.14;
      cTmp.setRGB(
        THREE.MathUtils.lerp(0.55, 0.28, m),
        THREE.MathUtils.lerp(0.53, 0.46, m),
        THREE.MathUtils.lerp(0.58, 0.33, m)
      );
    } else {
      // Stratified limestone/slate & warm ochre veins darkening into deep underside shadow
      const ao = THREE.MathUtils.lerp(0.24, 0.94, Math.pow(hNorm, 0.72));
      const rC = (0.48 + (band - 0.5) * 0.18 + ochreBand * 0.14) * ao;
      const gC = (0.46 + (band - 0.5) * 0.15 + ochreBand * 0.08) * ao;
      const bC = (0.53 + (band - 0.5) * 0.12 - ochreBand * 0.04) * ao;
      cTmp.setRGB(
        THREE.MathUtils.clamp(rC, 0.14, 0.95),
        THREE.MathUtils.clamp(gC, 0.15, 0.92),
        THREE.MathUtils.clamp(bC, 0.18, 0.96)
      );
    }
    cols[i * 3] = cTmp.r;
    cols[i * 3 + 1] = cTmp.g;
    cols[i * 3 + 2] = cTmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  return geo;
}

// Parabolic free-falling curved waterfall ribbon with natural gravity acceleration and lateral thickness bow
function createCurvedWaterfallGeometry(
  widthTop: number,
  widthBot: number,
  height: number,
  archZ: number,
  segX: number,
  segY: number
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(1, 1, segX, segY);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvs = geo.attributes.uv as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const u = uvs.getX(i); // 0..1 across width
    const v = uvs.getY(i); // 0 = bottom plunge, 1 = top spillway lip
    const t = 1 - v; // 0 = top lip, 1 = bottom plunge

    // Natural width flare as stream breaks into mist
    const w = THREE.MathUtils.lerp(widthTop, widthBot, Math.pow(t, 0.88));
    const x = (u - 0.5) * w;

    // Parabolic free-fall arc + smooth spill rollover at crest
    const zCurve = archZ * Math.sin(Math.pow(t, 0.58) * Math.PI * 0.5);
    // Curved ribbon bow across width so it never reads as a flat cardboard plane from side angles
    const edgeBow = -Math.pow((u - 0.5) * 2, 2) * (0.42 + t * 0.38);
    // Subtle organic wave ripple down the chute
    const y = v * height;

    pos.setXYZ(i, x, y, zCurve + edgeBow);
  }
  geo.computeVertexNormals();
  return geo;
}

// Majestic slightly-asymmetric royal stag antler rack (sweeping beam + brow/bez/trez + crown forks)
function createAntlerBranchSet(side: -1 | 1): THREE.BufferGeometry[] {
  const asym = side > 0 ? 1.0 : 0.96;
  const spread = side;
  const parts: THREE.BufferGeometry[] = [];

  // Primary sweeping beam curving out, back, up and slightly inward at crown
  const beamPts = [
    new THREE.Vector3(spread * 0.14, 0.16, 0.06),
    new THREE.Vector3(spread * 0.36 * asym, 0.42, -0.10),
    new THREE.Vector3(spread * 0.68 * asym, 0.78, -0.34),
    new THREE.Vector3(spread * 0.88 * asym, 1.24, -0.44),
    new THREE.Vector3(spread * 0.84 * asym, 1.66, -0.36),
    new THREE.Vector3(spread * 0.66 * asym, 1.98, -0.22),
  ];
  parts.push(createTaperedTube(beamPts, [0.056, 0.048, 0.042, 0.036, 0.026, 0.011], 24, 8));

  // Brow tine (sweeping forward & up over the eye)
  parts.push(
    createTaperedTube(
      [
        new THREE.Vector3(spread * 0.25, 0.29, -0.02),
        new THREE.Vector3(spread * 0.34, 0.44, 0.26),
        new THREE.Vector3(spread * 0.32, 0.68, 0.44),
      ],
      [0.032, 0.022, 0.007],
      10,
      6
    )
  );

  // Bez tine (second lower forward sweep)
  parts.push(
    createTaperedTube(
      [
        new THREE.Vector3(spread * 0.44 * asym, 0.50, -0.16),
        new THREE.Vector3(spread * 0.58 * asym, 0.70, 0.14),
        new THREE.Vector3(spread * 0.62 * asym, 0.96, 0.28),
      ],
      [0.029, 0.019, 0.007],
      10,
      6
    )
  );

  // Trez tine (mid-beam soaring upward & forward)
  parts.push(
    createTaperedTube(
      [
        new THREE.Vector3(spread * 0.76 * asym, 0.98, -0.39),
        new THREE.Vector3(spread * 0.90 * asym, 1.28, -0.14),
        new THREE.Vector3(spread * 0.86 * asym, 1.56, 0.04),
      ],
      [0.028, 0.018, 0.006],
      10,
      6
    )
  );

  // Royal crown fork — outer soaring tine
  parts.push(
    createTaperedTube(
      [
        new THREE.Vector3(spread * 0.85 * asym, 1.48, -0.40),
        new THREE.Vector3(spread * 1.08 * asym, 1.78, -0.52),
        new THREE.Vector3(spread * 1.18 * asym, 2.08, -0.56),
      ],
      [0.025, 0.016, 0.006],
      10,
      6
    )
  );

  // Royal crown fork — rear sweeping tine
  parts.push(
    createTaperedTube(
      [
        new THREE.Vector3(spread * 0.79 * asym, 1.62, -0.36),
        new THREE.Vector3(spread * 0.82 * asym, 1.92, -0.64),
        new THREE.Vector3(spread * 0.76 * asym, 2.16, -0.82),
      ],
      [0.022, 0.014, 0.005],
      10,
      6
    )
  );

  // Inner crown cup point
  parts.push(
    createTaperedTube(
      [
        new THREE.Vector3(spread * 0.73 * asym, 1.78, -0.28),
        new THREE.Vector3(spread * 0.56 * asym, 2.02, -0.18),
        new THREE.Vector3(spread * 0.44 * asym, 2.18, -0.10),
      ],
      [0.02, 0.013, 0.005],
      8,
      6
    )
  );

  return parts;
}

function playStellarHarp() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [392.0, 493.88, 587.33, 739.99, 783.99, 987.77, 1174.66];
    notes.forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.08, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.4);
    });
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 2600);
  } catch {
    // ignore audio block
  }
}

export function LumerisWorld3D() {
  const { navigatePlanet, quip, playSound } = useQuest();
  const viewportRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  const [hudOpen, setHudOpen] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [magicBanner, setMagicBanner] = useState<string | null>(
    'Bienvenue sur Luméris… Promenez-vous parmi le tapis de fleurs sans fin et explorez chaque recoin de la vallée : un secret y est dissimulé.'
  );
  const [auroraIdx, setAuroraIdx] = useState(0);
  const [lanternCount, setLanternCount] = useState(0);
  const [wishCount, setWishCount] = useState(0);
  const [autoPanorama, setAutoPanorama] = useState(false);
  const [hasWand, setHasWand] = useState(false);
  const [rainbowActive, setRainbowActive] = useState(false);
  const [butterfliesActive, setButterfliesActive] = useState(false);
  const [megaBloomActive, setMegaBloomActive] = useState(false);
  const [stagActive, setStagActive] = useState(false);
  const [constellationActive, setConstellationActive] = useState(false);

  const autoPanoramaRef = useRef(false);
  autoPanoramaRef.current = autoPanorama;
  const hasWandRef = useRef(false);
  hasWandRef.current = hasWand;

  const posRef = useRef(new THREE.Vector3(0, EYE_HEIGHT, 24.5));
  const yawRef = useRef(0);
  const targetYawRef = useRef(0);
  const pitchRef = useRef(0.05);
  const targetPitchRef = useRef(0.05);
  const heldKeysRef = useRef<Set<string>>(new Set());

  const navRef = useRef({ navigatePlanet, quip, playSound });
  navRef.current = { navigatePlanet, quip, playSound };

  const magicApiRef = useRef({
    launchLanterns: () => {},
    playHarp: () => {},
    burstHearts: () => {},
    cycleAurora: () => {},
    triggerMeteorShower: () => {},
    makeWish: () => {},
    takeWand: () => {},
    castRainbow: () => {},
    castButterflies: () => {},
    castMegaBloom: () => {},
    castAstralStag: () => {},
    castConstellation: () => {},
  });

  const bannerTimerRef = useRef<number | null>(null);
  const showBanner = useCallback((msg: string) => {
    setMagicBanner(msg);
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => setMagicBanner(null), 5800);
  }, []);

  const holdKey = useCallback((code: string, down: boolean) => {
    if (down) heldKeysRef.current.add(code);
    else heldKeysRef.current.delete(code);
  }, []);

  const resetCamera = useCallback(() => {
    posRef.current.set(0, EYE_HEIGHT, 24.5);
    yawRef.current = 0;
    targetYawRef.current = 0;
    pitchRef.current = 0.05;
    targetPitchRef.current = 0.05;
  }, []);

  const goTitanAi = useCallback(() => {
    playSound('ok');
    quip('Retour quantique dans le Sanctuaire IA de Titan !');
    navigatePlanet('titan_ai');
  }, [navigatePlanet, playSound, quip]);

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const swGL = detectSoftwareWebGL();
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;

    container.innerHTML = '';
    const renderer = createThreeRenderer(container, swGL);
    renderer.toneMappingExposure = 1.26;
    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.cursor = 'grab';

    const scene = new THREE.Scene();
    const initialPal = AURORA_PALETTES[0];
    const fog = new THREE.FogExp2(initialPal.fog, 0.0046);
    scene.fog = fog;
    // Shared GLSL wind uniform & safe vertex sway helper (instanced + non-instanced compatible)
    const windUniforms = { uTime: { value: 0 } };
    const applyWindShader = (
      mat: THREE.MeshStandardMaterial,
      amp: number,
      speed: number,
      heightOffset: number
    ) => {
      mat.customProgramCacheKey = () => `lumeris-wind-${amp.toFixed(3)}-${speed.toFixed(2)}-${heightOffset.toFixed(2)}`;
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uWindTime = windUniforms.uTime;
        shader.vertexShader = shader.vertexShader.replace(
          '#include <common>',
          `#include <common>\nuniform float uWindTime;`
        );
        shader.vertexShader = shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          {
            vec2 _wPos = vec2(transformed.x, transformed.z);
            #ifdef USE_INSTANCING
              _wPos = instanceMatrix[3].xz;
            #endif
            float _wH = max(0.0, transformed.y + ${heightOffset.toFixed(3)});
            float _wGust = sin(uWindTime * ${speed.toFixed(3)} + _wPos.x * 0.21 + _wPos.y * 0.17)
                         + 0.45 * sin(uWindTime * ${(speed * 1.9).toFixed(3)} + _wPos.x * 0.47 - _wPos.y * 0.31);
            transformed.x += _wGust * ${amp.toFixed(4)} * _wH;
            transformed.z += _wGust * ${(amp * 0.55).toFixed(4)} * _wH;
          }`
        );
      };
    };
    const envTex = attachStudioEnvironment(renderer, scene);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.15, 480);
    camera.rotation.order = 'YXZ';
    scene.add(camera); // needed so first-person Magic Wand attaches cleanly to camera!

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(r: T): T => {
      disposables.push(r);
      return r;
    };

    // Sky dome + textured cratered twin moons + subtle planetary ring arc
    const skyTexes = AURORA_PALETTES.map((p) => {
      const t = track(createLumerisSkyTexture(p));
      t.anisotropy = maxAniso;
      return t;
    });
    const skyMat = track(
      new THREE.MeshBasicMaterial({ map: skyTexes[0], side: THREE.BackSide, fog: false })
    );
    scene.add(new THREE.Mesh(track(new THREE.SphereGeometry(320, 40, 22)), skyMat));

    // Crisp 3D pinpoint spectral starfield dome (zero equirectangular stretching!)
    const starSpriteTex = track(createStarSpriteTexture(false));
    const heroStarTex = track(createStarSpriteTexture(true));
    const spectralPalette = [
      new THREE.Color(0xc2dcff), // O/B blue-white
      new THREE.Color(0xf4f8ff), // A pure white
      new THREE.Color(0xfff4d6), // F/G warm cream
      new THREE.Color(0xffd099), // K amber-gold
      new THREE.Color(0xffb5aa), // M soft rose
    ];
    const STAR_COUNT = 2600;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    const starColors = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      // Uniform distribution over upper hemisphere + slight band clustering
      const u = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const v = ((Math.sin(i * 78.233) * 24634.6345) % 1 + 1) % 1;
      const theta = u * Math.PI * 2;
      const phi = Math.acos(0.06 + v * 0.94); // keep stars cleanly above the horizon
      const rad = 288 + (i % 13) * 1.4;
      starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
      starPositions[i * 3 + 1] = Math.cos(phi) * rad;
      starPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad;
      const sc = spectralPalette[i % spectralPalette.length];
      const mag = 0.45 + ((i * 7) % 11) * 0.055;
      starColors[i * 3] = sc.r * mag;
      starColors[i * 3 + 1] = sc.g * mag;
      starColors[i * 3 + 2] = sc.b * mag;
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starPoints = new THREE.Points(
      starGeo,
      track(
        new THREE.PointsMaterial({
          map: starSpriteTex,
          size: 1.9,
          vertexColors: true,
          transparent: true,
          opacity: 0.94,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      )
    );
    scene.add(starPoints);

    // 48 brightest twinkling hero stars with delicate optical diffraction glints
    const HERO_STAR_COUNT = 48;
    const heroPos = new Float32Array(HERO_STAR_COUNT * 3);
    const heroCol = new Float32Array(HERO_STAR_COUNT * 3);
    for (let i = 0; i < HERO_STAR_COUNT; i++) {
      const u = ((Math.sin((i + 500) * 31.415) * 43758.5453) % 1 + 1) % 1;
      const v = ((Math.sin((i + 900) * 17.321) * 24634.6345) % 1 + 1) % 1;
      const theta = u * Math.PI * 2;
      const phi = Math.acos(0.18 + v * 0.8);
      const rad = 282;
      heroPos[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
      heroPos[i * 3 + 1] = Math.cos(phi) * rad;
      heroPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad;
      const sc = spectralPalette[i % spectralPalette.length];
      heroCol[i * 3] = sc.r;
      heroCol[i * 3 + 1] = sc.g;
      heroCol[i * 3 + 2] = sc.b;
    }
    const heroGeo = track(new THREE.BufferGeometry());
    heroGeo.setAttribute('position', new THREE.BufferAttribute(heroPos, 3));
    heroGeo.setAttribute('color', new THREE.BufferAttribute(heroCol, 3));
    const heroStarMat = track(
      new THREE.PointsMaterial({
        map: heroStarTex,
        size: 5.4,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    const heroStars = new THREE.Points(heroGeo, heroStarMat);
    scene.add(heroStars);

    const roseMoonTex = track(createMoonTexture('rose'));
    const iceMoonTex = track(createMoonTexture('ice'));
    const bigMoon = new THREE.Mesh(
      track(new THREE.SphereGeometry(22, 32, 24)),
      track(new THREE.MeshStandardMaterial({ map: roseMoonTex, emissive: 0x6b3a5f, emissiveIntensity: 0.42, roughness: 0.92, fog: false }))
    );
    bigMoon.position.set(-72, 74, -185);
    bigMoon.rotation.y = 0.5;
    const moonHalo = new THREE.Mesh(
      track(new THREE.SphereGeometry(28.5, 24, 16)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0xff9ed6,
          transparent: true,
          opacity: 0.12,
          fog: false,
          depthWrite: false,
        })
      )
    );
    moonHalo.position.copy(bigMoon.position);
    const bigMoonRing = new THREE.Mesh(
      track(new THREE.RingGeometry(27, 39, 64)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0xfad2e8,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          fog: false,
          depthWrite: false,
        })
      )
    );
    bigMoonRing.position.copy(bigMoon.position);
    bigMoonRing.rotation.set(1.25, 0.35, -0.25);

    const smallMoon = new THREE.Mesh(
      track(new THREE.SphereGeometry(7.2, 24, 18)),
      track(new THREE.MeshStandardMaterial({ map: iceMoonTex, emissive: 0x3b5878, emissiveIntensity: 0.4, roughness: 0.88, fog: false }))
    );
    smallMoon.position.set(52, 58, -162);
    scene.add(bigMoon, moonHalo, bigMoonRing, smallMoon);

    // Romantic natural dusk lighting (warm golden-peach low key + cool sky bounce fill)
    scene.add(new THREE.HemisphereLight(0xffdced, 0x2c3c5a, 1.72));
    const keyLight = new THREE.DirectionalLight(0xffdfc4, 2.15);
    keyLight.position.set(-42, 34, -46);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x8fb8ff, 0.65);
    fillLight.position.set(46, 22, 38);
    scene.add(fillLight);
    const fountainLight = new THREE.PointLight(0xffa7dc, 10, 34, 1.4);
    fountainLight.position.set(0, 3.8, 0);
    scene.add(fountainLight);
    const harpLight = new THREE.PointLight(0xffd27d, 5.5, 18, 1.5);
    harpLight.position.set(-10.5, 2.8, 16.5);
    scene.add(harpLight);
    const lanternLight = new THREE.PointLight(0xffb454, 5.2, 18, 1.5);
    lanternLight.position.set(10.5, 2.8, 16.5);
    scene.add(lanternLight);

    // Subtle pastel horizon haze band for natural atmospheric perspective & depth-of-field feel
    const hazeCanvas = document.createElement('canvas');
    hazeCanvas.width = 64;
    hazeCanvas.height = 128;
    const hazeCtx = hazeCanvas.getContext('2d')!;
    const hGrad = hazeCtx.createLinearGradient(0, 0, 0, 128);
    hGrad.addColorStop(0, 'rgba(255, 206, 232, 0.0)');
    hGrad.addColorStop(0.58, 'rgba(248, 186, 220, 0.16)');
    hGrad.addColorStop(0.84, 'rgba(180, 138, 210, 0.24)');
    hGrad.addColorStop(1, 'rgba(92, 62, 126, 0.0)');
    hazeCtx.fillStyle = hGrad;
    hazeCtx.fillRect(0, 0, 64, 128);
    const hazeTex = track(new THREE.CanvasTexture(hazeCanvas));
    const horizonHaze = new THREE.Mesh(
      track(new THREE.CylinderGeometry(165, 165, 48, 48, 1, true)),
      track(
        new THREE.MeshBasicMaterial({
          map: hazeTex,
          transparent: true,
          opacity: 0.72,
          side: THREE.BackSide,
          depthWrite: false,
          fog: false,
        })
      )
    );
    horizonHaze.position.y = 18;
    scene.add(horizonHaze);

    // Shared materials
    const stoneMat = track(
      new THREE.MeshStandardMaterial({ color: 0xe6d8ef, roughness: 0.52, metalness: 0.14 })
    );
    const goldMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffd275,
        emissive: 0x8f5b12,
        emissiveIntensity: 0.45,
        metalness: 0.85,
        roughness: 0.18,
      })
    );
    const pinkGlowMat = track(
      new THREE.MeshBasicMaterial({ color: 0xff77c2, transparent: true, opacity: 0.94 })
    );
    const goldGlowMat = track(
      new THREE.MeshBasicMaterial({ color: 0xffd275, transparent: true, opacity: 0.95 })
    );
    const cyanGlowMat = track(
      new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.92 })
    );
    const violetGlowMat = track(
      new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.92 })
    );
    const whiteGlowMat = track(
      new THREE.MeshBasicMaterial({ color: 0xfff8eb, transparent: true, opacity: 0.92 })
    );
    const crystalMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe8ccff,
        emissive: 0x9b5de5,
        emissiveIntensity: 0.82,
        roughness: 0.12,
        metalness: 0.35,
      })
    );
    const { map: barkMap, bump: barkBump } = createBarkTextures();
    barkMap.anisotropy = maxAniso;
    barkBump.anisotropy = maxAniso;
    track(barkMap);
    track(barkBump);
    const trunkMat = track(
      new THREE.MeshStandardMaterial({
        map: barkMap,
        bumpMap: barkBump,
        bumpScale: 0.34,
        vertexColors: true,
        roughness: 0.92,
        metalness: 0.03,
      })
    );
    const stemMat = track(
      new THREE.MeshStandardMaterial({ color: 0x337b3b, roughness: 0.78, metalness: 0.02 })
    );
    applyWindShader(stemMat, 0.045, 1.65, 0.31);
    const padMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1e5c55, roughness: 0.55, metalness: 0.08 })
    );

    // Sculpted rolling flower prairie terrain (360x360) with natural biome vertex colors
    const { map: meadowMap, bump: meadowBump } = createFlowerMeadowTextures();
    meadowMap.anisotropy = maxAniso;
    meadowBump.anisotropy = maxAniso;
    track(meadowMap);
    track(meadowBump);
    const terrainGeo = track(new THREE.PlaneGeometry(360, 360, 180, 180));
    terrainGeo.rotateX(-Math.PI / 2);
    const tPos = terrainGeo.attributes.position as THREE.BufferAttribute;
    const tCols = new Float32Array(tPos.count * 3);
    const _tColor = new THREE.Color();
    const _cShore = new THREE.Color(0x9ea398);
    const _cMeadowLow = new THREE.Color(0x88b878);
    const _cMeadowSun = new THREE.Color(0xa6c486);
    const _cUpland = new THREE.Color(0x6e8c68);
    const _cAlpineRock = new THREE.Color(0x88909c);
    const _cSnowTint = new THREE.Color(0xeaf2ff);
    const _cHumus = new THREE.Color(0x526449);
    for (let i = 0; i < tPos.count; i++) {
      const vx = tPos.getX(i);
      const vz = tPos.getZ(i);
      const vy = terrainHeightAt(vx, vz);
      tPos.setY(i, vy);
      const dist = Math.hypot(vx, vz);
      const patch = Math.sin(vx * 0.11 + vz * 0.08) * Math.cos(vx * 0.07 - vz * 0.13) * 0.5 + 0.5;
      if (dist < LAGOON_RADIUS + 2.2) {
        // Soft damp pebble/sand shoreline shelf blending naturally into meadow edge
        const sBlend = THREE.MathUtils.smoothstep(dist, LAGOON_RADIUS + 0.4, LAGOON_RADIUS + 2.2);
        _tColor.copy(_cShore).lerp(_cMeadowLow, sBlend * 0.68);
      } else if (vy < 4.5) {
        // Lush sunlit spring-green floral prairie with rich organic soil/moss patchiness
        const f = THREE.MathUtils.clamp((vy - 0.25) / 4.25, 0, 1);
        _tColor.copy(_cMeadowLow).lerp(_cMeadowSun, f * 0.65 + patch * 0.35);
        // Subtle darker humus shading directly beneath the giant Heart-Tree canopy
        const dHeart = Math.hypot(vx - 25.5, vz - 2.0);
        if (dHeart < 9.5) {
          _tColor.lerp(_cHumus, (1 - dHeart / 9.5) * 0.52);
        }
      } else if (vy < 12.5) {
        // Soft rolling green meadow uplands transitioning toward alpine foothills
        const f = THREE.MathUtils.clamp((vy - 4.5) / 8.0, 0, 1);
        _tColor.copy(_cMeadowSun).lerp(_cUpland, f).lerp(_cHumus, (1 - patch) * 0.2);
      } else {
        // Smooth alpine passes blending into weathered slate & high snow
        const f = THREE.MathUtils.clamp((vy - 12.5) / 14.0, 0, 1);
        if (f < 0.65) {
          _tColor.copy(_cUpland).lerp(_cAlpineRock, f / 0.65);
        } else {
          _tColor.copy(_cAlpineRock).lerp(_cSnowTint, (f - 0.65) / 0.35);
        }
      }
      tCols[i * 3] = _tColor.r;
      tCols[i * 3 + 1] = _tColor.g;
      tCols[i * 3 + 2] = _tColor.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(tCols, 3));
    terrainGeo.computeVertexNormals();
    scene.add(
      new THREE.Mesh(
        terrainGeo,
        track(
          new THREE.MeshStandardMaterial({
            map: meadowMap,
            bumpMap: meadowBump,
            bumpScale: 0.42,
            vertexColors: true,
            roughness: 0.94,
            metalness: 0.02,
          })
        )
      )
    );

    // ===== VAST LIVING PRAIRIE CARPET: 24,000 RANDOMLY SCATTERED UPRIGHT 3D FLOWERS + 9,500 WIND-SWEPT GRASS TUFTS =====
    const flowerPalettes = [
      { color: 0xff8dc2, emissive: 0x8a1f58, count: 5200 }, // pink cosmos
      { color: 0xc9a3ff, emissive: 0x522186, count: 4400 }, // wild lavender
      { color: 0xffdf6d, emissive: 0x8a5308, count: 4100 }, // golden buttercup
      { color: 0x8cc8ff, emissive: 0x165a96, count: 3500 }, // sky cornflower
      { color: 0xfffaf2, emissive: 0x5f6b76, count: 4100 }, // white meadow daisy
      { color: 0xff8e7a, emissive: 0x7c2d1e, count: 2700 }, // coral poppy
    ];
    // Deterministic seeded PRNG for truly organic random flower scatter (zero spiral rings!)
    let flowerRng = 0x5a7f31c9;
    const nextFlowerRand = () => {
      flowerRng = (flowerRng + 0x6d2b79f5) | 0;
      let t = Math.imul(flowerRng ^ (flowerRng >>> 15), 1 | flowerRng);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const blossomGeo = track(createCuppedFlowerGeometry());
    const stamenGeo = track(new THREE.SphereGeometry(0.064, 6, 5));
    const stemGeo = track(new THREE.CylinderGeometry(0.014, 0.022, 0.62, 5));
    const leafBladeGeo = track(new THREE.ConeGeometry(0.055, 0.24, 4));
    const grassGeo = track(createGrassTuftGeometry());
    const grassMat = track(
      new THREE.MeshStandardMaterial({ color: 0x3b8a3f, roughness: 0.88, metalness: 0.02, side: THREE.DoubleSide })
    );
    applyWindShader(grassMat, 0.11, 1.85, 0.16);
    const flowerStamenMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffd275,
        emissive: 0xc28a1d,
        emissiveIntensity: 0.55,
        roughness: 0.45,
      })
    );
    applyWindShader(flowerStamenMat, 0.045, 1.65, 0.62);
    const totalFlowers = flowerPalettes.reduce((acc, p) => acc + p.count, 0);
    const stemInst = new THREE.InstancedMesh(stemGeo, stemMat, totalFlowers);
    const stamenInst = new THREE.InstancedMesh(stamenGeo, flowerStamenMat, totalFlowers);
    const leafInst = new THREE.InstancedMesh(leafBladeGeo, stemMat, totalFlowers);
    const dummy = new THREE.Object3D();
    let stemIdx = 0;

    flowerPalettes.forEach((fp, pIdx) => {
      const fMat = track(
        new THREE.MeshStandardMaterial({
          color: fp.color,
          emissive: fp.emissive,
          emissiveIntensity: 0.36,
          roughness: 0.56,
          side: THREE.DoubleSide,
        })
      );
      applyWindShader(fMat, 0.046, 1.65, 0.50);
      const fInst = new THREE.InstancedMesh(blossomGeo, fMat, fp.count);
      const tint = new THREE.Color();
      for (let i = 0; i < fp.count; i++) {
        const seed = pIdx * 4700 + i;
        // Truly random polar distribution weighted slightly thicker across the meadow with natural clusters
        let fx = 0;
        let fz = 0;
        let attempts = 0;
        while (attempts < 12) {
          const a = nextFlowerRand() * Math.PI * 2;
          const u = nextFlowerRand();
          const r = LAGOON_RADIUS + 0.45 + Math.pow(u, 0.64) * 65;
          fx = Math.cos(a) * r;
          fz = Math.sin(a) * r;
          // Keep the narrow stone slab entrance avenue unobstructed
          if (!(Math.abs(fx) < 1.45 && fz > 15.2 && fz < 32.5)) break;
          attempts++;
        }
        const fy = terrainHeightAt(fx, fz);
        const sc = 0.66 + nextFlowerRand() * 0.86;
        const yawRand = nextFlowerRand() * Math.PI * 2;
        const stemTopY = fy + 0.58 * sc - 0.05;

        // Strictly upright vertical stem planted slightly into the soil so zero flowers lie flat or float
        dummy.position.set(fx, stemTopY - 0.31 * sc, fz);
        dummy.scale.set(sc, sc, sc);
        dummy.rotation.set(0, yawRand, 0);
        dummy.updateMatrix();
        stemInst.setMatrixAt(stemIdx, dummy.matrix);

        // Upright-angled slender botanical leaf sprouting naturally from the lower stem
        dummy.position.set(fx + Math.cos(seed * 1.1) * 0.048 * sc, fy + 0.16 * sc, fz + Math.sin(seed * 1.1) * 0.048 * sc);
        dummy.scale.set(sc * 0.9, sc, sc * 0.42);
        dummy.rotation.set(0.32, seed * 1.1, 0.48);
        dummy.updateMatrix();
        leafInst.setMatrixAt(stemIdx, dummy.matrix);

        // Blossom head standing straight upright squarely atop the stem
        dummy.position.set(fx, stemTopY - 0.01 * sc, fz);
        dummy.scale.set(sc * 1.22, sc * 1.12, sc * 1.22);
        dummy.rotation.set(0, seed * 0.9, 0);
        dummy.updateMatrix();
        fInst.setMatrixAt(i, dummy.matrix);

        tint.setHex(fp.color).offsetHSL(((seed % 7) - 3) * 0.012, 0, ((seed % 5) - 2) * 0.028);
        fInst.setColorAt(i, tint);

        // Golden stamen nested tightly at the upright blossom center
        dummy.position.set(fx, stemTopY + 0.032 * sc, fz);
        dummy.scale.set(sc, sc * 0.72, sc);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        stamenInst.setMatrixAt(stemIdx, dummy.matrix);
        stemIdx++;
      }
      if (fInst.instanceColor) fInst.instanceColor.needsUpdate = true;
      fInst.computeBoundingSphere();
      scene.add(fInst);
    });
    stemInst.computeBoundingSphere();
    leafInst.computeBoundingSphere();
    stamenInst.computeBoundingSphere();
    scene.add(stemInst, leafInst, stamenInst);

    // Dense 3D arched meadow grass tufts blanketing the prairie between blooms
    const GRASS_COUNT = 9500;
    const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, GRASS_COUNT);
    const gTint = new THREE.Color();
    for (let i = 0; i < GRASS_COUNT; i++) {
      const a = (i * 2.399963) % (Math.PI * 2);
      const u = ((i * 0.381966) % 1 + 1) % 1;
      const r = LAGOON_RADIUS + 0.65 + Math.pow(u, 0.72) * 68;
      let gx = Math.cos(a) * r;
      let gz = Math.sin(a) * r;
      if (Math.abs(gx) < 1.4 && gz > 15 && gz < 33) gx += gx < 0 ? -1.8 : 1.8;
      const gy = terrainHeightAt(gx, gz);
      const gs = 0.88 + (i % 7) * 0.14;
      dummy.position.set(gx, gy - 0.02, gz);
      dummy.scale.set(gs, gs * (0.85 + (i % 5) * 0.13), gs);
      dummy.rotation.set(0, i * 1.15, 0);
      dummy.updateMatrix();
      grassInst.setMatrixAt(i, dummy.matrix);
      gTint.setHSL(0.28 + ((i % 7) * 0.013), 0.44, 0.30 + (i % 5) * 0.036);
      grassInst.setColorAt(i, gTint);
    }
    if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
    grassInst.computeBoundingSphere();
    scene.add(grassInst);

    // Realistic fractured granite/basalt rock outcrops with mossy upper ledges & companion stones
    const { map: rockMap, bump: rockBump } = createRockTexture();
    rockMap.anisotropy = maxAniso;
    rockBump.anisotropy = maxAniso;
    track(rockMap);
    track(rockBump);
    const mossyRockMat = track(
      new THREE.MeshStandardMaterial({
        map: rockMap,
        bumpMap: rockBump,
        bumpScale: 0.68,
        vertexColors: true,
        roughness: 0.94,
        metalness: 0.05,
        flatShading: true,
      })
    );
    const cragGeos = [
      track(createCragGeometry(1.0, 2, 1.3)),
      track(createCragGeometry(1.0, 2, 3.7)),
      track(createCragGeometry(1.0, 2, 6.2)),
      track(createCragGeometry(1.0, 2, 9.1)),
    ];
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2 + Math.sin(i * 1.9) * 0.07;
      if (Math.sin(a) > 0.78 && Math.abs(Math.cos(a)) < 0.28) continue;
      const dist = i < 22 ? LAGOON_RADIUS + 0.9 + (i % 3) * 0.5 : 32 + (i % 4) * 5.2;
      const rx = Math.cos(a) * dist;
      const rz = Math.sin(a) * dist;
      const ry = terrainHeightAt(rx, rz);

      // Primary fractured anchor boulder firmly embedded into the ground
      const rock = new THREE.Mesh(cragGeos[i % cragGeos.length], mossyRockMat);
      const rs = (i < 22 ? 0.78 : 1.75) + (i % 4) * 0.44;
      rock.scale.set(rs * 1.42, rs * 0.72, rs * 1.15);
      rock.position.set(rx, ry + rs * 0.04, rz);
      rock.rotation.set(i * 0.14, a * 1.3, i * 0.12);
      scene.add(rock);

      // Natural companion slab / scree stones nestled beside the main boulder
      const compCount = i % 2 === 0 ? 2 : 1;
      for (let k = 0; k < compCount; k++) {
        const ca = a + (k === 0 ? 0.14 : -0.16);
        const cd = rs * (1.1 + k * 0.35);
        const cx = rx + Math.cos(ca) * cd;
        const cz = rz + Math.sin(ca) * cd;
        const cs = rs * (0.42 + ((i + k) % 3) * 0.12);
        const comp = new THREE.Mesh(cragGeos[(i + k + 1) % cragGeos.length], mossyRockMat);
        comp.scale.set(cs * 1.35, cs * 0.56, cs * 1.18);
        comp.position.set(cx, terrainHeightAt(cx, cz) + cs * 0.02, cz);
        comp.rotation.set((i + k) * 0.25, ca * 1.8, k * 0.22);
        scene.add(comp);
      }
    }

    const reedGeo = track(new THREE.CylinderGeometry(0.015, 0.042, 1.65, 5));
    const reedInst = new THREE.InstancedMesh(reedGeo, stemMat, 180);
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2 + (i % 5) * 0.014;
      const r = LAGOON_RADIUS + 0.25 + (i % 4) * 0.34;
      const gx = Math.cos(a) * r;
      const gz = Math.sin(a) * r;
      if (Math.abs(gx) < 2.2 && gz > 13 && gz < 18.5) continue;
      dummy.position.set(gx, terrainHeightAt(gx, gz) + 0.72, gz);
      dummy.scale.set(1, 0.68 + (i % 6) * 0.2, 1);
      dummy.rotation.set(Math.sin(i * 1.3) * 0.16, i, Math.cos(i * 0.9) * 0.16);
      dummy.updateMatrix();
      reedInst.setMatrixAt(i, dummy.matrix);
    }
    reedInst.computeBoundingSphere();
    scene.add(reedInst);

    // Realistic shimmering Lagoon with caustic ripples & shallow shoreline gradient
    const waterTex = track(createLagoonWaterTexture());
    waterTex.anisotropy = maxAniso;
    const pond = new THREE.Mesh(
      track(new THREE.CircleGeometry(LAGOON_RADIUS + 1.35, 72)),
      track(
        new THREE.MeshStandardMaterial({
          map: waterTex,
          color: 0xffffff,
          emissive: 0x202b5c,
          emissiveIntensity: 0.42,
          roughness: 0.08,
          metalness: 0.88,
        })
      )
    );
    pond.rotation.x = -Math.PI / 2;
    pond.position.y = 0.12;
    scene.add(pond);

    // Notched lily pads + realistic cupped 3D lotus blossoms floating on the lagoon
    const notchedPadGeo = track(createNotchedPadGeometry());
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + 0.18;
      const r = 5.6 + (i % 3) * 3.1;
      if (Math.abs(Math.sin(a) - 1) < 0.14 && Math.abs(Math.cos(a)) < 0.25) continue;
      const pad = new THREE.Mesh(notchedPadGeo, padMat);
      pad.position.set(Math.cos(a) * r, 0.14, Math.sin(a) * r);
      pad.rotation.y = i * 1.7;
      pad.scale.setScalar(0.85 + (i % 3) * 0.22);
      scene.add(pad);
      if (i % 2 === 0) {
        const lotus = new THREE.Mesh(
          blossomGeo,
          i % 6 === 0 ? pinkGlowMat : i % 4 === 0 ? whiteGlowMat : violetGlowMat
        );
        lotus.scale.setScalar(1.55);
        lotus.position.set(Math.cos(a) * r, 0.2, Math.sin(a) * r);
        scene.add(lotus);
      }
    }

    // Ornate arched moonstone bridge
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const z = 3.5 + t * 12.2;
      const y = Math.sin(t * Math.PI) * 1.15 + 0.2;
      const plank = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.16, 0.68)), stoneMat);
      plank.position.set(0, y, z);
      scene.add(plank);
      if (i % 3 === 0) {
        [-1.32, 1.32].forEach((sx) => {
          const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.075, 0.92, 8)), stoneMat);
          post.position.set(sx, y + 0.48, z);
          scene.add(post);
          if (i % 6 === 0) {
            const orb = new THREE.Mesh(track(new THREE.SphereGeometry(0.13, 10, 8)), goldGlowMat);
            orb.position.set(sx, y + 1.0, z);
            scene.add(orb);
          }
        });
      }
    }

    // Moonstone slabs along entrance avenue + ornate archway
    const slabGeo = track(new THREE.CylinderGeometry(1.05, 1.15, 0.09, 10));
    for (let z = 16.5; z <= 30.5; z += 1.65) {
      const slab = new THREE.Mesh(slabGeo, stoneMat);
      const sx = Math.sin(z * 0.28) * 0.45;
      slab.position.set(sx, terrainHeightAt(sx, z) + 0.05, z);
      scene.add(slab);
    }
    const entryArch = new THREE.Mesh(track(new THREE.TorusGeometry(4.2, 0.34, 10, 32, Math.PI)), stoneMat);
    entryArch.position.set(0, terrainHeightAt(0, 18.2), 18.2);
    const archTrim = new THREE.Mesh(track(new THREE.TorusGeometry(3.92, 0.07, 8, 32, Math.PI)), goldGlowMat);
    archTrim.position.copy(entryArch.position);
    scene.add(entryArch, archTrim);

    // ===== 1. DISCREETLY DISCOVERABLE MAGIC WAND (nestled near the front-right roots of the Heart-Tree) =====
    const hwY = terrainHeightAt(HIDDEN_WAND_POS.x, HIDDEN_WAND_POS.z);
    const hideNook = new THREE.Group();
    hideNook.position.set(HIDDEN_WAND_POS.x, hwY, HIDDEN_WAND_POS.z);
    // Two small weathered stones forming a natural mossy cleft in the flower bed
    const nookStoneA = new THREE.Mesh(cragGeos[0], mossyRockMat);
    nookStoneA.scale.set(0.58, 0.34, 0.50);
    nookStoneA.position.set(0.44, 0.12, -0.26);
    const nookStoneB = new THREE.Mesh(cragGeos[1], mossyRockMat);
    nookStoneB.scale.set(0.46, 0.30, 0.40);
    nookStoneB.position.set(-0.40, 0.10, 0.28);
    hideNook.add(nookStoneA, nookStoneB);

    // Subtle botanical framing: 5 natural pale-pink & ivory blooms leaning toward the mossy cleft
    const cueBloomPink = track(
      new THREE.MeshStandardMaterial({
        color: 0xf9cfe3,
        emissive: 0xd9669f,
        emissiveIntensity: 0.32,
        roughness: 0.52,
        side: THREE.DoubleSide,
      })
    );
    const cueBloomWhite = track(
      new THREE.MeshStandardMaterial({
        color: 0xfff8f2,
        emissive: 0xe6d4e0,
        emissiveIntensity: 0.28,
        roughness: 0.5,
        side: THREE.DoubleSide,
      })
    );
    for (let cb = 0; cb < 5; cb++) {
      const ca = (cb / 5) * Math.PI * 2 + 0.35;
      const cr = 0.62 + (cb % 2) * 0.16;
      const cx = Math.cos(ca) * cr;
      const cz = Math.sin(ca) * cr;
      const stemH = 0.56 + (cb % 2) * 0.08;
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.set(cx, stemH * 0.5 - 0.04, cz);
      stem.scale.y = stemH / 0.62;
      const bloom = new THREE.Mesh(blossomGeo, cb % 2 === 0 ? cueBloomPink : cueBloomWhite);
      bloom.position.set(cx, stemH - 0.04, cz);
      bloom.rotation.y = ca;
      bloom.scale.setScalar(1.18 + (cb % 2) * 0.14);
      const center = new THREE.Mesh(stamenGeo, flowerStamenMat);
      center.position.set(cx, stemH - 0.01, cz);
      hideNook.add(stem, bloom, center);
    }

    const worldWand = new THREE.Group();
    worldWand.position.set(0.0, 0.62, 0.0);
    worldWand.rotation.set(0.28, 0.45, -0.18); // upright-tilted & hovering slightly so it stands out unmistakably!
    const wandShaftMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1e3a8a,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.45,
        roughness: 0.24,
        metalness: 0.68,
      })
    );
    const wandBandMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffd56b,
        emissive: 0xc27d0a,
        emissiveIntensity: 0.65,
        roughness: 0.18,
        metalness: 0.88,
      })
    );
    const wandTipMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x67f8ff,
        emissive: 0x00d9ff,
        emissiveIntensity: 1.65,
        roughness: 0.08,
        metalness: 0.35,
      })
    );
    const wandShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.04, 0.96, 10)), wandShaftMat);
    const wandBandA = new THREE.Mesh(track(new THREE.TorusGeometry(0.032, 0.008, 8, 16)), wandBandMat);
    wandBandA.rotation.x = Math.PI / 2;
    wandBandA.position.y = 0.34;
    const wandBandB = new THREE.Mesh(track(new THREE.TorusGeometry(0.035, 0.008, 8, 16)), wandBandMat);
    wandBandB.rotation.x = Math.PI / 2;
    wandBandB.position.y = -0.16;
    const wandPommel = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.052, 0)), wandBandMat);
    wandPommel.position.y = -0.5;
    const wandTip = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.115, 0)), wandTipMat);
    wandTip.position.y = 0.54;
    const wandHaloRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.19, 0.015, 8, 24)), wandBandMat);
    wandHaloRing.position.y = 0.54;
    const wandLight = new THREE.PointLight(0x22e8ff, 6.8, 12, 1.5);
    wandLight.position.set(0, 0.56, 0);
    worldWand.add(wandShaft, wandBandA, wandBandB, wandPommel, wandTip, wandHaloRing, wandLight);
    hideNook.add(worldWand);

    // Ground glow ring around the hidden wand cleft so the player's eye catches it from afar
    const wandGroundHalo = new THREE.Mesh(
      track(new THREE.RingGeometry(0.55, 0.92, 32)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x38f2ff,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    wandGroundHalo.rotation.x = -Math.PI / 2;
    wandGroundHalo.position.y = 0.14;
    hideNook.add(wandGroundHalo);

    // Subtle rising turquoise-gold sparkle column (18 bright motes)
    const WAND_MOTE_COUNT = 18;
    const wandMotePos = new Float32Array(WAND_MOTE_COUNT * 3);
    const wandMoteGeo = track(new THREE.BufferGeometry());
    wandMoteGeo.setAttribute('position', new THREE.BufferAttribute(wandMotePos, 3));
    const wandPollen = new THREE.Points(
      wandMoteGeo,
      track(
        new THREE.PointsMaterial({
          map: starSpriteTex,
          color: 0x7efbff,
          size: 0.24,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    hideNook.add(wandPollen);
    scene.add(hideNook);

    // First-person held Magic Wand attached to camera (matches world royal sapphire-cyan & gold wand!)
    const heldWand = new THREE.Group();
    heldWand.position.set(0.46, -0.34, -0.78);
    heldWand.rotation.set(0.35, -0.18, 0.25);
    const hShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.032, 0.72, 10)), wandShaftMat);
    const hCollar = new THREE.Mesh(track(new THREE.TorusGeometry(0.025, 0.006, 6, 16)), wandBandMat);
    hCollar.rotation.x = Math.PI / 2;
    hCollar.position.y = 0.28;
    const hTip = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.09, 0)), wandTipMat);
    hTip.position.y = 0.4;
    const hHalo = new THREE.Mesh(track(new THREE.TorusGeometry(0.14, 0.013, 6, 22)), wandBandMat);
    hHalo.position.y = 0.4;
    heldWand.add(hShaft, hCollar, hTip, hHalo);
    heldWand.visible = false;
    camera.add(heldWand);
    let wandSwing = 0;

    // ===== 2. WISHING FOUNTAIN =====
    const island = new THREE.Mesh(track(new THREE.CylinderGeometry(3.6, 4.1, 0.32, 32)), stoneMat);
    island.position.y = 0.14;
    scene.add(island);

    const heartGeo = track(createHeartGeometry());
    const crystalHeartMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xff80c8,
        emissive: 0xff3da6,
        emissiveIntensity: 1.55,
        roughness: 0.12,
        metalness: 0.4,
      })
    );
    const basin = new THREE.Mesh(track(new THREE.CylinderGeometry(2.0, 1.55, 0.92, 24)), stoneMat);
    basin.position.y = 0.62;
    const basinWater = new THREE.Mesh(
      track(new THREE.CircleGeometry(1.78, 24)),
      track(new THREE.MeshBasicMaterial({ color: 0xffb3e6, transparent: true, opacity: 0.82 }))
    );
    basinWater.rotation.x = -Math.PI / 2;
    basinWater.position.y = 1.09;
    const spire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.42, 2.5, 16)), stoneMat);
    spire.position.y = 1.75;
    const topBowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.76, 0.3, 0.36, 18)), stoneMat);
    topBowl.position.y = 2.66;
    const fountainHeart = new THREE.Mesh(heartGeo, crystalHeartMat);
    fountainHeart.position.set(0, 3.6, 0);
    fountainHeart.scale.setScalar(2.65);
    scene.add(basin, basinWater, spire, topBowl, fountainHeart);

    const JET_COUNT = 64;
    const jetPos = new Float32Array(JET_COUNT * 3);
    const jetPhase = new Float32Array(JET_COUNT);
    const jetAngle = new Float32Array(JET_COUNT);
    for (let i = 0; i < JET_COUNT; i++) {
      jetPhase[i] = i / JET_COUNT;
      jetAngle[i] = (i * 2.3999) % (Math.PI * 2);
    }
    const jetGeo = track(new THREE.BufferGeometry());
    jetGeo.setAttribute('position', new THREE.BufferAttribute(jetPos, 3));
    scene.add(
      new THREE.Points(
        jetGeo,
        track(
          new THREE.PointsMaterial({
            color: 0xffe6f7,
            size: 0.2,
            transparent: true,
            opacity: 0.92,
            depthWrite: false,
          })
        )
      )
    );
    let fountainSurge = 0;

    // ===== 3. FLOATING STRATIFIED ROCK MONOLITH & REALISTIC CURVED WATERFALL =====
    const ISLAND_BASE_Y = 20.6;
    const ISLAND_Z = -23.6;
    const MONOLITH_DEPTH = 15.2;
    const MONOLITH_TOP_R = 11.2;

    const floatingIsland = new THREE.Group();
    floatingIsland.position.set(0, ISLAND_BASE_Y, ISLAND_Z);

    const islandRockMat = track(
      new THREE.MeshStandardMaterial({
        map: rockMap,
        bumpMap: rockBump,
        bumpScale: 0.78,
        vertexColors: true,
        roughness: 0.9,
        metalness: 0.06,
      })
    );
    const islandWetRockMat = track(
      new THREE.MeshStandardMaterial({
        map: rockMap,
        bumpMap: rockBump,
        bumpScale: 0.65,
        color: 0x3b4856,
        roughness: 0.22,
        metalness: 0.14,
      })
    );

    // Primary stratified karst monolith with carved wet spillway chute facing +Z
    const monolithGeo = track(createFloatingMonolithGeometry(MONOLITH_TOP_R, MONOLITH_DEPTH, 2.7));
    const mainMassif = new THREE.Mesh(monolithGeo, islandRockMat);
    mainMassif.position.y = -MONOLITH_DEPTH * 0.5 + 1.8;
    floatingIsland.add(mainMassif);

    // Secondary fractured rock buttresses & overhanging strata ledges fused into the cliff walls
    const buttressSpecs = [
      { x: -7.8, y: -1.6, z: 2.2, sx: 4.1, sy: 2.4, sz: 3.6, rz: 0.22, s: 0 },
      { x: 7.4, y: -1.9, z: 1.8, sx: 3.9, sy: 2.6, sz: 3.4, rz: -0.25, s: 1 },
      { x: -5.6, y: -5.4, z: -3.2, sx: 3.1, sy: 4.2, sz: 2.8, rz: 0.18, s: 2 },
      { x: 5.8, y: -4.9, z: -2.8, sx: 3.2, sy: 3.8, sz: 2.9, rz: -0.2, s: 3 },
      { x: 0.5, y: -1.1, z: -8.6, sx: 4.6, sy: 2.9, sz: 3.1, rz: 0.08, s: 1 },
      { x: -2.8, y: -8.2, z: -1.5, sx: 2.2, sy: 3.8, sz: 2.1, rz: 0.14, s: 2 },
      { x: 2.6, y: -7.9, z: -1.2, sx: 2.1, sy: 3.6, sz: 2.0, rz: -0.15, s: 0 },
      // Wet rocky spillway flank boulders framing the waterfall mouth
      { x: -2.6, y: 0.85, z: 8.6, sx: 2.1, sy: 1.5, sz: 2.3, rz: 0.18, s: 0, wet: true },
      { x: 2.55, y: 0.78, z: 8.7, sx: 2.25, sy: 1.45, sz: 2.2, rz: -0.16, s: 2, wet: true },
    ];
    buttressSpecs.forEach((b, idx) => {
      const m = new THREE.Mesh(cragGeos[b.s % cragGeos.length], b.wet ? islandWetRockMat : islandRockMat);
      m.scale.set(b.sx, b.sy, b.sz);
      m.position.set(b.x, b.y, b.z);
      m.rotation.set(idx * 0.18, idx * 1.15, b.rz);
      floatingIsland.add(m);
    });

    // Dark glistening wet rock riverbed feeding the spillway lip
    const upperStreamMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x3ba8c4,
        roughness: 0.08,
        metalness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        transparent: true,
        opacity: 0.88,
      })
    );
    const upperStream = new THREE.Mesh(track(new THREE.PlaneGeometry(3.4, 7.6, 8, 12)), upperStreamMat);
    upperStream.rotation.x = -Math.PI / 2 + 0.12;
    upperStream.position.set(0, 1.85, 6.2);
    floatingIsland.add(upperStream);

    // Embedded amethyst/quartz mineral crystal clusters tucked naturally into cliff crevices
    const creviceClusterMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xc8e7ff,
        emissive: 0x2f87b8,
        emissiveIntensity: 0.58,
        roughness: 0.12,
        metalness: 0.25,
        clearcoat: 1.0,
      })
    );
    const crystalShards = [
      { x: -1.1, y: -11.8, z: -0.9, rx: 2.9, ry: 0.4, rz: 0.22, sx: 0.52, sy: 1.9 },
      { x: 0.35, y: -12.6, z: -0.4, rx: 3.1, ry: 1.1, rz: -0.14, sx: 0.62, sy: 2.5 },
      { x: 1.2, y: -11.4, z: -1.1, rx: 2.85, ry: 2.1, rz: -0.32, sx: 0.44, sy: 1.5 },
      { x: -5.4, y: -6.8, z: 2.8, rx: 2.5, ry: 0.8, rz: 0.55, sx: 0.42, sy: 1.3 },
      { x: 5.9, y: -6.2, z: 2.3, rx: 2.4, ry: 2.4, rz: -0.5, sx: 0.46, sy: 1.45 },
      { x: -8.3, y: -2.4, z: 4.5, rx: 2.1, ry: 0.3, rz: 0.68, sx: 0.36, sy: 1.15 },
      { x: 8.1, y: -2.8, z: 3.9, rx: 2.0, ry: -0.6, rz: -0.62, sx: 0.38, sy: 1.1 },
    ];
    crystalShards.forEach((cs) => {
      const shard = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.85, 0)), creviceClusterMat);
      shard.scale.set(cs.sx, cs.sy, cs.sx * 0.88);
      shard.position.set(cs.x, cs.y, cs.z);
      shard.rotation.set(cs.rx, cs.ry, cs.rz);
      floatingIsland.add(shard);
    });

    // Hanging gnarled ancient roots & cascading mossy vines draped below the overhangs
    const hangingRootMat = track(
      new THREE.MeshStandardMaterial({
        map: barkMap,
        bumpMap: barkBump,
        bumpScale: 0.25,
        color: 0x5c4738,
        roughness: 0.92,
      })
    );
    const vineMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x3b7a4a,
        roughness: 0.8,
        metalness: 0.02,
      })
    );
    applyWindShader(vineMat, 0.16, 1.15, 0.0);

    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + Math.sin(i * 2.1) * 0.16;
      // Leave the waterfall mouth clear
      if (Math.sin(a) > 0.78 && Math.abs(Math.cos(a)) < 0.32) continue;
      const rad = MONOLITH_TOP_R * (0.76 + (i % 3) * 0.08);
      const bx = Math.cos(a) * rad;
      const bz = Math.sin(a) * rad * 0.92;
      const len = 4.2 + (i % 5) * 1.9;
      const isRoot = i % 3 === 0;
      const pts = [
        new THREE.Vector3(bx, 0.9, bz),
        new THREE.Vector3(bx + Math.cos(a) * 0.45, 0.9 - len * 0.28, bz + Math.sin(a) * 0.4),
        new THREE.Vector3(bx + Math.sin(i) * 0.72, 0.9 - len * 0.64, bz + Math.cos(i) * 0.55),
        new THREE.Vector3(bx + Math.cos(i * 1.5) * 0.5, 0.9 - len, bz + Math.sin(i * 1.5) * 0.45),
      ];
      const radii = isRoot ? [0.16, 0.10, 0.055, 0.018] : [0.06, 0.045, 0.032, 0.014];
      const mesh = new THREE.Mesh(
        track(createTaperedTube(pts, radii, 14, 5)),
        isRoot ? hangingRootMat : vineMat
      );
      floatingIsland.add(mesh);
    }

    // Two windswept miniature sakura trees & mossy stones crowning the floating plateau
    const islandBlossomTex = track(createPinkFoliageClusterTexture('sakura'));
    islandBlossomTex.anisotropy = maxAniso;
    const islandBlossomMat = track(
      new THREE.MeshStandardMaterial({
        map: islandBlossomTex,
        alphaTest: 0.38,
        color: 0xffd0e6,
        emissive: 0x6b2848,
        emissiveIntensity: 0.24,
        roughness: 0.72,
        side: THREE.DoubleSide,
      })
    );
    applyWindShader(islandBlossomMat, 0.12, 1.35, 0.0);
    const islandCanopyGeo = track(createFoliageClusterCardGeometry());
    [
      { x: -5.4, y: 2.35, z: -2.4, s: 1.05, tilt: 0.14 },
      { x: 5.8, y: 2.25, z: -1.6, s: 0.92, tilt: -0.18 },
      { x: -1.8, y: 2.9, z: -5.8, s: 1.18, tilt: 0.09 },
    ].forEach((tr, idx) => {
      const tGrp = new THREE.Group();
      tGrp.position.set(tr.x, tr.y, tr.z);
      tGrp.rotation.z = tr.tilt;
      const tPts = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(tr.tilt * 3.5, 1.8 * tr.s, 0.2),
        new THREE.Vector3(tr.tilt * 6.0, 3.6 * tr.s, -0.3),
      ];
      tGrp.add(new THREE.Mesh(track(createTaperedTube(tPts, [0.34 * tr.s, 0.20 * tr.s, 0.08 * tr.s], 12, 6)), hangingRootMat));
      for (let c = 0; c < 11; c++) {
        const card = new THREE.Mesh(islandCanopyGeo, islandBlossomMat);
        const ca = (c / 11) * Math.PI * 2 + idx;
        const cr = (0.55 + (c % 3) * 0.52) * tr.s;
        card.position.set(
          tr.tilt * 5.2 + Math.cos(ca) * cr,
          (3.25 + (c % 3) * 0.55) * tr.s,
          Math.sin(ca) * cr - 0.15
        );
        card.rotation.set(Math.sin(ca) * 0.35, ca, Math.cos(ca) * 0.25);
        card.scale.setScalar((1.65 + (c % 3) * 0.38) * tr.s);
        tGrp.add(card);
      }
      floatingIsland.add(tGrp);
    });

    // Orbiting eroded satellite rock fragments reinforcing believable anti-gravity levitation
    interface FloatingSatRock {
      mesh: THREE.Mesh;
      radius: number;
      angle: number;
      speed: number;
      baseY: number;
      phase: number;
      spinX: number;
      spinY: number;
    }
    const satRocks: FloatingSatRock[] = [];
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.35;
      const rad = 12.6 + (i % 4) * 2.45;
      const m = new THREE.Mesh(cragGeos[i % cragGeos.length], islandRockMat);
      const rs = 0.38 + (i % 4) * 0.34;
      m.scale.set(rs * 1.35, rs * (0.85 + (i % 3) * 0.35), rs * 1.08);
      const by = -4.2 + (i % 5) * 2.15;
      m.position.set(Math.cos(a) * rad, by, Math.sin(a) * rad * 0.88);
      floatingIsland.add(m);
      satRocks.push({
        mesh: m,
        radius: rad,
        angle: a,
        speed: (0.045 + (i % 3) * 0.022) * (i % 2 === 0 ? 1 : -1),
        baseY: by,
        phase: i * 1.37,
        spinX: 0.08 + (i % 3) * 0.05,
        spinY: 0.14 + (i % 4) * 0.04,
      });
    }

    scene.add(floatingIsland);

    // ===== REALISTIC MULTI-LAYER CURVED WATERFALL, LIP SURGE, PLUNGE FOAM & MIST RAINBOW =====
    const WF_HEIGHT = ISLAND_BASE_Y + 1.4; // synced dynamically in loop to monolith height
    const WF_LIP_Z = ISLAND_Z + 8.65; // right at the carved spillway lip (-14.95)
    const WF_ARCH_Z = 3.15; // parabolic arc plunges cleanly into lagoon at z ≈ -11.8

    const waterfallUniforms = {
      uTime: { value: 0 },
      uTopColor: { value: new THREE.Color(0xcff7ff) },
      uMidColor: { value: new THREE.Color(0x52c4e0) },
      uFoamColor: { value: new THREE.Color(0xffffff) },
    };
    const makeWaterfallShaderMat = (speedMul: number, opacityMul: number, foamBias: number) =>
      track(
        new THREE.ShaderMaterial({
          uniforms: {
            uTime: waterfallUniforms.uTime,
            uTopColor: waterfallUniforms.uTopColor,
            uMidColor: waterfallUniforms.uMidColor,
            uFoamColor: waterfallUniforms.uFoamColor,
            uSpeed: { value: speedMul },
            uOpacity: { value: opacityMul },
            uFoamBias: { value: foamBias },
          },
          vertexShader: `
            varying vec2 vUv;
            varying vec3 vNormal;
            varying vec3 vViewPos;
            uniform float uTime;
            uniform float uSpeed;
            void main() {
              vUv = uv;
              vec3 pos = position;
              float fall = 1.0 - uv.y;
              float wave = sin(uv.y * 18.0 + uTime * 7.2 * uSpeed + uv.x * 9.0) * 0.08 * fall;
              wave += cos(uv.y * 29.0 + uTime * 11.4 * uSpeed - uv.x * 14.0) * 0.045 * fall;
              pos.z += wave;
              vec4 mv = modelViewMatrix * vec4(pos, 1.0);
              vViewPos = -mv.xyz;
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: `
            varying vec2 vUv;
            varying vec3 vNormal;
            varying vec3 vViewPos;
            uniform float uTime;
            uniform vec3 uTopColor;
            uniform vec3 uMidColor;
            uniform vec3 uFoamColor;
            uniform float uSpeed;
            uniform float uOpacity;
            uniform float uFoamBias;

            float hash(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
            }
            float vnoise(vec2 p) {
              vec2 i = floor(p);
              vec2 f = fract(p);
              vec2 u = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
                u.y
              );
            }
            float fbm(vec2 p) {
              float s = 0.0;
              float a = 0.5;
              for (int i = 0; i < 4; i++) {
                s += a * vnoise(p);
                p = p * 2.04 + vec2(1.7, 9.2);
                a *= 0.5;
              }
              return s;
            }

            void main() {
              float fall = 1.0 - vUv.y; // 0 = crest, 1 = plunge
              float t = uTime * uSpeed;
              // Stretch vertically with gravity acceleration toward bottom
              float stretchedY = vUv.y * (1.8 + fall * 0.9) + t * 1.15;
              float n1 = fbm(vec2(vUv.x * 11.5, stretchedY * 2.4));
              float n2 = fbm(vec2(vUv.x * 23.0 + 4.2, stretchedY * 4.1 + t * 0.65));
              float streaks = smoothstep(0.32, 0.80, n1 * 0.62 + n2 * 0.48);

              // Thick white foam boiling at crest lip and exploding at bottom plunge
              float crestFoam = smoothstep(0.84, 0.99, vUv.y) * (0.65 + n2 * 0.45);
              float plungeFoam = smoothstep(0.24, 0.0, vUv.y) * (0.55 + n1 * 0.55);
              float foamAmt = clamp(streaks * (0.52 + fall * 0.35) + crestFoam + plungeFoam + uFoamBias, 0.0, 1.0);

              vec3 baseCol = mix(uMidColor, uTopColor, vUv.y * 0.55 + n1 * 0.25);
              vec3 viewDir = normalize(vViewPos);
              float fresnel = pow(1.0 - abs(dot(normalize(vNormal), viewDir)), 2.2);
              vec3 col = mix(baseCol, uFoamColor, foamAmt * 0.82) + vec3(0.28, 0.42, 0.50) * fresnel * 0.45;

              // Feather lateral borders and softly dissolve bottom edge into mist
              float sideFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
              float edgeTear = smoothstep(0.06, 0.34, vUv.x + (n1 - 0.5) * 0.12) * smoothstep(0.94, 0.66, vUv.x + (n2 - 0.5) * 0.12);
              float topFade = smoothstep(1.0, 0.94, vUv.y);
              float botFade = smoothstep(0.0, 0.14, vUv.y);
              float alpha = (0.34 + foamAmt * 0.52) * sideFade * mix(0.65, 1.0, edgeTear) * topFade * botFade * uOpacity;

              gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
            }
          `,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );

    const waterfallOuterGeo = track(createCurvedWaterfallGeometry(3.05, 4.9, WF_HEIGHT, WF_ARCH_Z, 28, 36));
    const waterfallMesh = new THREE.Mesh(waterfallOuterGeo, makeWaterfallShaderMat(1.35, 0.92, 0.04));
    waterfallMesh.position.set(0, 0, WF_LIP_Z);
    scene.add(waterfallMesh);

    // Inner higher-speed volumetric foam curtain for realistic parallax depth
    const waterfallInnerGeo = track(createCurvedWaterfallGeometry(2.3, 3.85, WF_HEIGHT, WF_ARCH_Z - 0.32, 18, 24));
    const waterfallInner = new THREE.Mesh(waterfallInnerGeo, makeWaterfallShaderMat(1.92, 0.68, 0.22));
    waterfallInner.position.set(0, 0, WF_LIP_Z - 0.22);
    scene.add(waterfallInner);

    // Dynamic lip crest foam ridge anchored to the floating island spillway mouth
    const wfMistTex = track(createSoftMistTexture());
    const lipFoamMat = track(
      new THREE.MeshBasicMaterial({
        map: wfMistTex,
        color: 0xf4fcff,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    const lipFoam = new THREE.Mesh(track(new THREE.PlaneGeometry(4.4, 2.6)), lipFoamMat);
    lipFoam.rotation.x = -Math.PI / 3.2;
    lipFoam.position.set(0, 0.95, 8.95);
    floatingIsland.add(lipFoam);

    // Plunge pool boiling foam core + expanding concentric surface ripple rings
    const plungeZ = WF_LIP_Z + WF_ARCH_Z;
    const plungeFoamDisc = new THREE.Mesh(
      track(new THREE.CircleGeometry(3.8, 36)),
      track(
        new THREE.MeshBasicMaterial({
          map: wfMistTex,
          color: 0xeefbff,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
        })
      )
    );
    plungeFoamDisc.rotation.x = -Math.PI / 2;
    plungeFoamDisc.position.set(0, 0.09, plungeZ);
    scene.add(plungeFoamDisc);

    const wfRippleRings: THREE.Mesh[] = [];
    for (let r = 0; r < 3; r++) {
      const ring = new THREE.Mesh(
        track(new THREE.RingGeometry(1.8, 2.22, 42)),
        track(
          new THREE.MeshBasicMaterial({
            color: 0xdff8ff,
            transparent: true,
            opacity: 0.48,
            depthWrite: false,
          })
        )
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.08 + r * 0.008, plungeZ);
      scene.add(ring);
      wfRippleRings.push(ring);
    }

    // Soft prismatic rainbow arc caught gently inside the waterfall mist spray
    const wfMistRainbow = new THREE.Group();
    wfMistRainbow.position.set(0.4, 0.1, plungeZ + 1.15);
    wfMistRainbow.rotation.y = 0.12;
    [0xff8aa8, 0xffd180, 0xfff08a, 0x7ef2c2, 0x7cc8ff, 0xc39bff].forEach((col, i) => {
      const arc = new THREE.Mesh(
        track(new THREE.TorusGeometry(4.2 + i * 0.19, 0.095, 6, 36, Math.PI * 0.86)),
        track(
          new THREE.MeshBasicMaterial({
            color: col,
            transparent: true,
            opacity: 0.16,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        )
      );
      arc.rotation.z = Math.PI * 0.07;
      wfMistRainbow.add(arc);
    });
    scene.add(wfMistRainbow);

    // Falling water droplets following the parabolic arc
    const WF_COUNT = 220;
    const wfPos = new Float32Array(WF_COUNT * 3);
    const wfPhase = new Float32Array(WF_COUNT);
    const wfXOff = new Float32Array(WF_COUNT);
    const wfSpd = new Float32Array(WF_COUNT);
    for (let i = 0; i < WF_COUNT; i++) {
      wfPhase[i] = Math.random();
      wfXOff[i] = (Math.random() - 0.5) * 1.0;
      wfSpd[i] = 0.34 + Math.random() * 0.24;
    }
    const wfGeo = track(new THREE.BufferGeometry());
    wfGeo.setAttribute('position', new THREE.BufferAttribute(wfPos, 3));
    scene.add(
      new THREE.Points(
        wfGeo,
        track(
          new THREE.PointsMaterial({
            map: wfMistTex,
            color: 0xeefbff,
            size: 0.65,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
          })
        )
      )
    );

    // Rising wispy mist cloud plumes blooming outward from the plunge pool
    const MIST_COUNT = 64;
    const wfMistPos = new Float32Array(MIST_COUNT * 3);
    const wfMistPhase = new Float32Array(MIST_COUNT);
    const wfMistAng = new Float32Array(MIST_COUNT);
    for (let i = 0; i < MIST_COUNT; i++) {
      wfMistPhase[i] = Math.random();
      wfMistAng[i] = Math.random() * Math.PI * 2;
    }
    const wfMistGeo = track(new THREE.BufferGeometry());
    wfMistGeo.setAttribute('position', new THREE.BufferAttribute(wfMistPos, 3));
    scene.add(
      new THREE.Points(
        wfMistGeo,
        track(
          new THREE.PointsMaterial({
            map: wfMistTex,
            color: 0xe4f5ff,
            size: 4.8,
            transparent: true,
            opacity: 0.26,
            depthWrite: false,
          })
        )
      )
    );

    // ===== 4. WAND-EXCLUSIVE MAGICAL WONDERS! =====
    // (A) Giant Rainbow Bridge Arc spanning across the lagoon
    const rainbowGroup = new THREE.Group();
    const rbColors = [0xff5e78, 0xffa64d, 0xffe45e, 0x4ef09c, 0x4cb8ff, 0xa86bff];
    rbColors.forEach((col, i) => {
      const rArc = new THREE.Mesh(
        track(new THREE.TorusGeometry(21 + i * 0.62, 0.3, 8, 48, Math.PI)),
        track(
          new THREE.MeshBasicMaterial({
            color: col,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
          })
        )
      );
      rainbowGroup.add(rArc);
    });
    rainbowGroup.position.set(0, 0.2, -4.5);
    rainbowGroup.visible = false;
    scene.add(rainbowGroup);

    // (B) 180 Ambient Rainbow Butterflies (always visible!) + 80 Wand-Exclusive Crystal Butterflies
    const bfWingTex = track(createButterflyWingTexture());
    bfWingTex.anisotropy = maxAniso;
    const bfWingGeoL = track(createButterflyWingGeometry(-1));
    const bfWingGeoR = track(createButterflyWingGeometry(1));
    const bfBodyGeo = track(new THREE.CapsuleGeometry(0.022, 0.24, 4, 6));
    bfBodyGeo.rotateX(Math.PI / 2);

    const bfColors = [
      0xff5fa8, // rose magenta
      0xff8a2b, // monarch tangerine
      0xffe44d, // golden citron
      0x34f5a3, // emerald mint
      0x29e6ff, // tropical turquoise
      0x3d82ff, // morpho sapphire blue
      0xb56dff, // amethyst violet
      0xff4d6d, // ruby coral
      0xffb3de, // pastel sakura
      0x8dff5e, // lime chartreuse
      0xffb677, // sunset peach
      0xe6dcff, // pearl lavender
    ];

    const AMB_BF_COUNT = 180;
    const ambWingMat = track(
      new THREE.MeshBasicMaterial({
        map: bfWingTex,
        side: THREE.DoubleSide,
      })
    );
    const ambBodyMat = track(new THREE.MeshBasicMaterial({ color: 0x1e1624 }));
    const ambWingL = new THREE.InstancedMesh(bfWingGeoL, ambWingMat, AMB_BF_COUNT);
    const ambWingR = new THREE.InstancedMesh(bfWingGeoR, ambWingMat, AMB_BF_COUNT);
    const ambBody = new THREE.InstancedMesh(bfBodyGeo, ambBodyMat, AMB_BF_COUNT);
    ambWingL.frustumCulled = false;
    ambWingR.frustumCulled = false;
    ambBody.frustumCulled = false;

    const ambBfData: {
      a: number;
      r: number;
      baseY: number;
      speed: number;
      phase: number;
      scale: number;
      bobAmp: number;
      wobbleR: number;
      flapSpeed: number;
    }[] = [];
    const _bfTint = new THREE.Color();
    for (let i = 0; i < AMB_BF_COUNT; i++) {
      const a = (i * 2.399963) % (Math.PI * 2);
      const u = ((i * 0.6180339) % 1 + 1) % 1;
      // Rich density across the entire flower meadow, around the lagoon & under the sakura trees!
      const r = i < 40 ? 4.5 + u * 11.5 : LAGOON_RADIUS + 1.0 + Math.pow(u, 0.78) * 42;
      const sx = Math.cos(a) * r;
      const sz = Math.sin(a) * r;
      const gy = r < LAGOON_RADIUS ? 0.55 : terrainHeightAt(sx, sz);
      ambBfData.push({
        a,
        r,
        baseY: gy + 0.85 + (i % 7) * 0.52,
        speed: (i % 2 === 0 ? 1 : -1) * (0.045 + (i % 5) * 0.022),
        phase: i * 0.93,
        scale: 0.72 + (i % 6) * 0.14,
        bobAmp: 0.42 + (i % 4) * 0.18,
        wobbleR: 1.6 + (i % 5) * 0.85,
        flapSpeed: 11.5 + (i % 5) * 1.9,
      });
      _bfTint.setHex(bfColors[i % bfColors.length]);
      ambWingL.setColorAt(i, _bfTint);
      ambWingR.setColorAt(i, _bfTint);
    }
    if (ambWingL.instanceColor) ambWingL.instanceColor.needsUpdate = true;
    if (ambWingR.instanceColor) ambWingR.instanceColor.needsUpdate = true;
    scene.add(ambWingL, ambWingR, ambBody);

    // Pre-allocated math helpers for zero-GC butterfly animation
    const _bfPivot = new THREE.Object3D();
    const _bfLocal = new THREE.Object3D();
    const _bfMat = new THREE.Matrix4();

    // Wand-exclusive dazzle swarm of 80 larger glowing crystal butterflies
    const butterflyGroup = new THREE.Group();
    const butterflies: {
      pivot: THREE.Group;
      wL: THREE.Mesh;
      wR: THREE.Mesh;
      a: number;
      r: number;
      y: number;
      speed: number;
      phase: number;
    }[] = [];
    const bfMats = bfColors.slice(0, 8).map((col) =>
      track(
        new THREE.MeshBasicMaterial({
          map: bfWingTex,
          color: col,
          transparent: true,
          opacity: 0.94,
          side: THREE.DoubleSide,
        })
      )
    );
    for (let i = 0; i < 80; i++) {
      const pv = new THREE.Group();
      const mat = bfMats[i % bfMats.length];
      const wL = new THREE.Mesh(bfWingGeoL, mat);
      const wR = new THREE.Mesh(bfWingGeoR, mat);
      pv.scale.setScalar(1.38 + (i % 3) * 0.25);
      pv.add(wL, wR);
      butterflyGroup.add(pv);
      butterflies.push({
        pivot: pv,
        wL,
        wR,
        a: (i / 80) * Math.PI * 2,
        r: 4 + (i % 9) * 4.2,
        y: 1.6 + (i % 6) * 1.15,
        speed: 0.22 + (i % 5) * 0.08,
        phase: i * 0.68,
      });
    }
    butterflyGroup.visible = false;
    scene.add(butterflyGroup);

    // (C) 18 Colossal Giant Luminescent Mega-Flowers blooming across the hills
    const megaBloomGroup = new THREE.Group();
    const megaFlowers: THREE.Group[] = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + 0.3;
      const r = LAGOON_RADIUS + 4.5 + (i % 3) * 6.5;
      const mx = Math.cos(a) * r;
      const mz = Math.sin(a) * r;
      const mg = new THREE.Group();
      mg.position.set(mx, terrainHeightAt(mx, mz), mz);
      const st = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.24, 3.8, 8)), stemMat);
      st.position.y = 1.9;
      mg.add(st);
      const pMat = i % 3 === 0 ? pinkGlowMat : i % 3 === 1 ? violetGlowMat : cyanGlowMat;
      for (let p = 0; p < 6; p++) {
        const pa = (p / 6) * Math.PI * 2;
        const pet = new THREE.Mesh(track(new THREE.SphereGeometry(0.85, 10, 8)), pMat);
        pet.scale.set(0.65, 0.22, 1.35);
        pet.position.set(Math.cos(pa) * 0.95, 3.85, Math.sin(pa) * 0.95);
        pet.rotation.y = -pa;
        pet.rotation.x = 0.28;
        mg.add(pet);
      }
      const core = new THREE.Mesh(track(new THREE.SphereGeometry(0.5, 10, 8)), goldGlowMat);
      core.position.y = 4.05;
      mg.add(core);
      mg.scale.setScalar(0.01);
      megaBloomGroup.add(mg);
      megaFlowers.push(mg);
    }
    megaBloomGroup.visible = false;
    scene.add(megaBloomGroup);
    let bloomProgress = 0;

    // (D) Anatomically Sculpted Astral Stag with Fresnel Starlight Coat, Royal Antlers & Constellations
    const stagGroup = new THREE.Group();
    const stagUniforms = { uTime: { value: 0 } };
    const stagBodyMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: stagUniforms.uTime,
          uCoreColor: { value: new THREE.Color(0x285a9e) },
          uRimColor: { value: new THREE.Color(0xd6f9ff) },
          uGlowColor: { value: new THREE.Color(0x9eeeff) },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewPos;
          varying vec3 vWorldPos;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mv.xyz;
            vNormal = normalize(normalMatrix * normal);
            vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          varying vec3 vNormal;
          varying vec3 vViewPos;
          varying vec3 vWorldPos;
          uniform float uTime;
          uniform vec3 uCoreColor;
          uniform vec3 uRimColor;
          uniform vec3 uGlowColor;
          float hash3(vec3 p) {
            return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453123);
          }
          void main() {
            vec3 n = normalize(vNormal);
            vec3 v = normalize(vViewPos);
            float fresnel = pow(1.0 - max(0.0, dot(n, v)), 1.9);
            float pulse = 0.85 + 0.15 * sin(uTime * 2.1 + vWorldPos.y * 1.8 - vWorldPos.z * 0.9);
            // Delicate internal astral nebula grain + pinpoint star glints
            float grain = 0.5 + 0.5 * sin(vWorldPos.x * 7.5 + vWorldPos.z * 6.2 + uTime * 0.7)
                        * cos(vWorldPos.y * 8.1 - uTime * 0.5);
            vec3 cell = floor(vWorldPos * 11.0);
            float spark = smoothstep(0.968, 0.996, hash3(cell));
            vec3 base = mix(uCoreColor, uGlowColor, grain * 0.45 + 0.18);
            vec3 col = mix(base, uRimColor, fresnel * 0.88) + vec3(1.0, 0.97, 0.88) * spark * 0.9;
            float alpha = clamp(0.46 + fresnel * 0.48 + spark * 0.25, 0.0, 0.95) * pulse;
            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
        depthWrite: true,
      })
    );
    const stagAntlerMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xfff0c8,
        emissive: 0xdca44c,
        emissiveIntensity: 0.78,
        roughness: 0.22,
        metalness: 0.35,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.92,
      })
    );
    const stagHoofMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1a2840,
        emissive: 0x56d8ff,
        emissiveIntensity: 0.42,
        roughness: 0.28,
        metalness: 0.65,
      })
    );
    const stagEyeMat = track(
      new THREE.MeshBasicMaterial({ color: 0xe6ffff })
    );
    const stagWispMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xbff6ff,
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );

    // Sculpted torso built in local +Z forward coordinates (bottom hooves sit flush at y = 0)
    const stagBodyPivot = new THREE.Group();
    stagBodyPivot.position.y = 1.62;
    stagGroup.add(stagBodyPivot);

    // Deep muscular chest / ribcage
    const stagChest = new THREE.Mesh(track(new THREE.SphereGeometry(0.56, 20, 16)), stagBodyMat);
    stagChest.scale.set(0.84, 0.92, 1.38);
    stagChest.position.set(0, 0.06, 0.52);
    // Tapered waist / barrel
    const stagMid = new THREE.Mesh(track(new THREE.SphereGeometry(0.52, 20, 16)), stagBodyMat);
    stagMid.scale.set(0.76, 0.78, 1.35);
    stagMid.position.set(0, 0.02, -0.05);
    // Rounded powerful croup / haunches
    const stagCroup = new THREE.Mesh(track(new THREE.SphereGeometry(0.54, 20, 16)), stagBodyMat);
    stagCroup.scale.set(0.82, 0.86, 1.24);
    stagCroup.position.set(0, 0.07, -0.68);
    // Withers ridge above shoulders
    const stagWithers = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 14, 12)), stagBodyMat);
    stagWithers.scale.set(0.85, 0.78, 1.35);
    stagWithers.position.set(0, 0.42, 0.62);
    // Shoulder blades (left/right scapular definition)
    [-0.24, 0.24].forEach((sx) => {
      const sh = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 14, 12)), stagBodyMat);
      sh.scale.set(0.72, 1.15, 0.92);
      sh.position.set(sx, -0.06, 0.66);
      sh.rotation.x = 0.28;
      stagBodyPivot.add(sh);
    });
    stagBodyPivot.add(stagChest, stagMid, stagCroup, stagWithers);

    // Graceful arched cervid neck using smooth tapered tube
    const neckPts = [
      new THREE.Vector3(0, 0.14, 0.78),
      new THREE.Vector3(0, 0.58, 1.06),
      new THREE.Vector3(0, 1.06, 1.24),
      new THREE.Vector3(0, 1.38, 1.32),
    ];
    const stagNeckMesh = new THREE.Mesh(
      track(createTaperedTube(neckPts, [0.38, 0.30, 0.22, 0.18], 18, 12)),
      stagBodyMat
    );
    stagBodyPivot.add(stagNeckMesh);

    // Flowing luminous neck mane tufts along dorsal nape
    for (let m = 0; m < 6; m++) {
      const t = m / 5;
      const tuft = new THREE.Mesh(
        track(
          createTaperedTube(
            [
              new THREE.Vector3(0, 0.45 + t * 0.85, 0.78 + t * 0.36),
              new THREE.Vector3((m % 2 === 0 ? 1 : -1) * 0.05, 0.40 + t * 0.82, 0.56 + t * 0.32),
              new THREE.Vector3((m % 2 === 0 ? 1 : -1) * 0.09, 0.28 + t * 0.74, 0.36 + t * 0.28),
            ],
            [0.055, 0.032, 0.008],
            8,
            5
          )
        ),
        stagWispMat
      );
      stagBodyPivot.add(tuft);
    }

    // Refined sculpted head group pivoting at the top of the neck
    const stagHeadGroup = new THREE.Group();
    stagHeadGroup.position.set(0, 1.44, 1.30);
    stagBodyPivot.add(stagHeadGroup);

    const skull = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 16, 14)), stagBodyMat);
    skull.scale.set(0.84, 0.92, 1.18);
    skull.position.set(0, 0.04, 0.06);
    const snout = new THREE.Mesh(
      track(
        createTaperedTube(
          [
            new THREE.Vector3(0, 0.02, 0.14),
            new THREE.Vector3(0, -0.06, 0.36),
            new THREE.Vector3(0, -0.10, 0.54),
          ],
          [0.16, 0.105, 0.068],
          10,
          10
        )
      ),
      stagBodyMat
    );
    const nosePad = new THREE.Mesh(track(new THREE.SphereGeometry(0.052, 10, 8)), stagHoofMat);
    nosePad.scale.set(1.25, 0.82, 0.85);
    nosePad.position.set(0, -0.09, 0.56);
    stagHeadGroup.add(skull, snout, nosePad);

    // Alert cupped ears (left & right)
    const stagEars: THREE.Mesh[] = [];
    const earGeo = track(new THREE.ConeGeometry(0.075, 0.34, 8));
    earGeo.scale(0.68, 1.0, 1.15);
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(earGeo, stagBodyMat);
      ear.position.set(side * 0.17, 0.22, -0.08);
      ear.rotation.set(-0.35, side * 0.42, -side * 0.62);
      stagHeadGroup.add(ear);
      stagEars.push(ear);
      // Luminous side-set eye
      const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.036, 10, 8)), stagEyeMat);
      eye.position.set(side * 0.165, 0.045, 0.19);
      stagHeadGroup.add(eye);
    });

    // Majestic branching royal stag antlers (14 sculpted slightly-asymmetric golden-pearl tines!)
    [-1, 1].forEach((side) => {
      createAntlerBranchSet(side as -1 | 1).forEach((branchGeo) => {
        stagHeadGroup.add(new THREE.Mesh(track(branchGeo), stagAntlerMat));
      });
    });

    // Tiny twinkling stardust halo floating among the royal antler crown
    const antStarPos = new Float32Array(28 * 3);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      antStarPos[i * 3] = Math.cos(a) * (0.45 + Math.random() * 0.72);
      antStarPos[i * 3 + 1] = 0.95 + Math.random() * 1.18;
      antStarPos[i * 3 + 2] = -0.35 + (Math.random() - 0.5) * 0.65;
    }
    const antStarGeo = track(new THREE.BufferGeometry());
    antStarGeo.setAttribute('position', new THREE.BufferAttribute(antStarPos, 3));
    const antStars = new THREE.Points(
      antStarGeo,
      track(
        new THREE.PointsMaterial({
          map: starSpriteTex,
          color: 0xffe8a3,
          size: 0.28,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    stagHeadGroup.add(antStars);

    // Internal glowing constellation nodes + connecting filament lines inside chest/spine/neck
    const constNodes = [
      new THREE.Vector3(0, 0.18, 0.85),
      new THREE.Vector3(0.18, 0.05, 0.55),
      new THREE.Vector3(-0.18, 0.08, 0.52),
      new THREE.Vector3(0, 0.28, 0.35),
      new THREE.Vector3(0.12, 0.16, -0.10),
      new THREE.Vector3(-0.10, 0.22, -0.45),
      new THREE.Vector3(0, 0.28, -0.78),
      new THREE.Vector3(0, 0.75, 1.10),
      new THREE.Vector3(0, 1.18, 1.24),
    ];
    const linePts: THREE.Vector3[] = [
      constNodes[0], constNodes[1], constNodes[1], constNodes[3], constNodes[3], constNodes[2], constNodes[2], constNodes[0],
      constNodes[3], constNodes[4], constNodes[4], constNodes[5], constNodes[5], constNodes[6],
      constNodes[0], constNodes[7], constNodes[7], constNodes[8],
    ];
    stagBodyPivot.add(
      new THREE.LineSegments(
        track(new THREE.BufferGeometry().setFromPoints(linePts)),
        track(new THREE.LineBasicMaterial({ color: 0xfff3b8, transparent: true, opacity: 0.62 }))
      )
    );
    const constStarGeo = track(new THREE.BufferGeometry().setFromPoints(constNodes));
    stagBodyPivot.add(
      new THREE.Points(
        constStarGeo,
        track(
          new THREE.PointsMaterial({
            map: starSpriteTex,
            color: 0xffffff,
            size: 0.24,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        )
      )
    );

    // Graceful flowing comet-like astral tail
    const stagTailGroup = new THREE.Group();
    stagTailGroup.position.set(0, 0.24, -1.24);
    [0, -0.08, 0.08].forEach((ox, idx) => {
      const tMesh = new THREE.Mesh(
        track(
          createTaperedTube(
            [
              new THREE.Vector3(ox * 0.4, 0, 0),
              new THREE.Vector3(ox, -0.18, -0.34 - idx * 0.06),
              new THREE.Vector3(ox * 1.6, -0.46, -0.62 - idx * 0.12),
              new THREE.Vector3(ox * 1.9, -0.78, -0.82 - idx * 0.14),
            ],
            [0.085, 0.062, 0.036, 0.008],
            12,
            6
          )
        ),
        idx === 0 ? stagBodyMat : stagWispMat
      );
      stagTailGroup.add(tMesh);
    });
    stagBodyPivot.add(stagTailGroup);

    // 4 articulated 2-segment legs (upper thigh/shoulder -> knee/hock pivot -> cannon bone -> cloven hoof)
    interface ArticulatedStagLeg {
      hip: THREE.Group;
      knee: THREE.Group;
      isFront: boolean;
    }
    const stagLegs: ArticulatedStagLeg[] = [];
    const legSpecs = [
      { x: -0.25, z: 0.66, isFront: true },
      { x: 0.25, z: 0.66, isFront: true },
      { x: -0.26, z: -0.76, isFront: false },
      { x: 0.26, z: -0.76, isFront: false },
    ];
    legSpecs.forEach((ls) => {
      const hip = new THREE.Group();
      hip.position.set(ls.x, -0.06, ls.z);
      const upperGeo = track(
        createTaperedTube(
          ls.isFront
            ? [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.42, 0.04), new THREE.Vector3(0, -0.80, -0.02)]
            : [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.38, 0.14), new THREE.Vector3(0, -0.76, -0.14)],
          ls.isFront ? [0.145, 0.095, 0.064] : [0.185, 0.115, 0.068],
          10,
          8
        )
      );
      hip.add(new THREE.Mesh(upperGeo, stagBodyMat));

      const knee = new THREE.Group();
      knee.position.set(0, ls.isFront ? -0.78 : -0.74, ls.isFront ? -0.02 : -0.13);
      const lowerGeo = track(
        createTaperedTube(
          [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.42, 0.02), new THREE.Vector3(0, -0.72, 0.06)],
          [0.062, 0.044, 0.038],
          10,
          7
        )
      );
      knee.add(new THREE.Mesh(lowerGeo, stagBodyMat));

      // Cloven hoof with soft glowing ankle ring
      const hoof = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.066, 0.11, 8)), stagHoofMat);
      hoof.position.set(0, -0.75, 0.065);
      const hoofGlow = new THREE.Mesh(track(new THREE.TorusGeometry(0.075, 0.012, 6, 16)), stagWispMat);
      hoofGlow.rotation.x = Math.PI / 2;
      hoofGlow.position.set(0, -0.78, 0.065);
      knee.add(hoof, hoofGlow);

      hip.add(knee);
      stagBodyPivot.add(hip);
      stagLegs.push({ hip, knee, isFront: ls.isFront });
    });

    const stagHaloLight = new THREE.PointLight(0x9beeff, 7.2, 16, 1.5);
    stagHaloLight.position.set(0, 2.5, 0.4);
    stagGroup.add(stagHaloLight);
    stagGroup.visible = false;
    scene.add(stagGroup);

    // Subtle trailing astral stardust particles drifting behind the stag
    const STAG_TRAIL_COUNT = 42;
    const stagTrailPos = new Float32Array(STAG_TRAIL_COUNT * 3);
    const stagTrailAge = new Float32Array(STAG_TRAIL_COUNT);
    for (let i = 0; i < STAG_TRAIL_COUNT; i++) {
      stagTrailAge[i] = i / STAG_TRAIL_COUNT;
    }
    const stagTrailGeo = track(new THREE.BufferGeometry());
    stagTrailGeo.setAttribute('position', new THREE.BufferAttribute(stagTrailPos, 3));
    const stagTrail = new THREE.Points(
      stagTrailGeo,
      track(
        new THREE.PointsMaterial({
          map: starSpriteTex,
          color: 0xcff8ff,
          size: 0.42,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    stagTrail.visible = false;
    stagTrail.frustumCulled = false;
    scene.add(stagTrail);

    // (E) Giant Sky Heart Constellation shimmering above the floating island
    const constellGroup = new THREE.Group();
    constellGroup.position.set(0, 34, -36);
    const cHeart = new THREE.Mesh(heartGeo, pinkGlowMat);
    cHeart.scale.setScalar(26);
    constellGroup.add(cHeart);
    const cRing = new THREE.Mesh(track(new THREE.TorusGeometry(11, 0.14, 8, 48)), goldGlowMat);
    constellGroup.add(cRing);
    constellGroup.visible = false;
    scene.add(constellGroup);

    // ===== 5. REALISTIC CELESTIAL SKY-BIRD, TRANSLUCENT JELLYFISH, SWAN BOAT =====
    const skyRay = new THREE.Group();
    const birdBodyMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe6f8ff,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.72,
        roughness: 0.25,
        metalness: 0.2,
      })
    );
    const birdWingMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x93e5ff,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.88,
        roughness: 0.3,
        side: THREE.DoubleSide,
      })
    );
    // Teardrop avian body, graceful curved neck, crested head & golden beak
    const birdBody = new THREE.Mesh(track(new THREE.SphereGeometry(1.15, 16, 12)), birdBodyMat);
    birdBody.scale.set(0.76, 0.65, 2.35);
    const birdNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.56, 2.2, 12)), birdBodyMat);
    birdNeck.position.set(0, 0.45, 2.75);
    birdNeck.rotation.x = Math.PI * 0.38;
    const birdHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.46, 12, 10)), birdBodyMat);
    birdHead.position.set(0, 0.92, 3.8);
    const birdBeak = new THREE.Mesh(track(new THREE.ConeGeometry(0.16, 0.95, 8)), goldGlowMat);
    birdBeak.rotation.x = Math.PI * 0.52;
    birdBeak.position.set(0, 0.85, 4.48);
    const crest1 = new THREE.Mesh(track(new THREE.ConeGeometry(0.12, 0.95, 6)), pinkGlowMat);
    crest1.position.set(0, 1.38, 3.45);
    crest1.rotation.x = -0.78;
    skyRay.add(birdBody, birdNeck, birdHead, birdBeak, crest1);

    // Articulated feathered wings with tapered primaries
    const wingL = new THREE.Group();
    wingL.position.set(-0.52, 0.12, 0.45);
    wingL.add(new THREE.Mesh(track(createFeatheredWingGeometry(-1)), birdWingMat));
    const wingR = new THREE.Group();
    wingR.position.set(0.52, 0.12, 0.45);
    wingR.add(new THREE.Mesh(track(createFeatheredWingGeometry(1)), birdWingMat));
    skyRay.add(wingL, wingR);

    // 3 flowing silky tail ribbon plumes trailing behind the celestial bird
    const tailPlumes: THREE.Mesh[] = [];
    [-0.55, 0, 0.55].forEach((tx, idx) => {
      const len = idx === 1 ? 6.8 : 5.2;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(tx * 0.4, 0, -2.1),
        new THREE.Vector3(tx * 1.1, Math.sin(idx) * 0.35, -2.1 - len * 0.45),
        new THREE.Vector3(tx * 1.6, -0.45, -2.1 - len),
      ]);
      const plume = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 14, idx === 1 ? 0.18 : 0.12, 6, false)),
        idx === 1 ? goldGlowMat : pinkGlowMat
      );
      skyRay.add(plume);
      tailPlumes.push(plume);
    });
    scene.add(skyRay);

    // Sculpted translucent Lathe-bell bioluminescent jellyfish with curved Tube tentacles!
    const bellGeo = track(createJellyfishBellGeometry());
    const jellyfishes: { group: THREE.Group; bell: THREE.Mesh; baseY: number; phase: number; tentacles: THREE.Group }[] = [];
    for (let i = 0; i < 6; i++) {
      const jf = new THREE.Group();
      const isPink = i % 2 === 0;
      const bellMat = track(
        new THREE.MeshPhysicalMaterial({
          color: isPink ? 0xff9ad6 : 0x8ef2ff,
          emissive: isPink ? 0xd946ef : 0x06b6d4,
          emissiveIntensity: 0.72,
          transparent: true,
          opacity: 0.62,
          roughness: 0.12,
          metalness: 0.1,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      const bell = new THREE.Mesh(bellGeo, bellMat);
      bell.scale.setScalar(1.0 + (i % 3) * 0.18);
      jf.add(bell);

      // Luminous inner heart/organ core visible through the translucent bell
      const innerCore = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.42, 12, 10)),
        isPink ? goldGlowMat : whiteGlowMat
      );
      innerCore.scale.set(1, 0.72, 1);
      innerCore.position.y = 0.28;
      jf.add(innerCore);

      // Delicate wavy glowing rim ring
      const rim = new THREE.Mesh(
        track(new THREE.TorusGeometry(1.16 * (1 + (i % 3) * 0.18), 0.045, 6, 28)),
        isPink ? pinkGlowMat : cyanGlowMat
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.26 * (1 + (i % 3) * 0.18);
      jf.add(rim);

      // 6 curved sinuous trailing tentacles + 3 inner oral arms
      const tentGroup = new THREE.Group();
      for (let t = 0; t < 6; t++) {
        const a = (t / 6) * Math.PI * 2;
        const rBase = 0.72 * (1 + (i % 3) * 0.18);
        const len = 3.2 + (t % 3) * 0.85;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(a) * rBase, -0.18, Math.sin(a) * rBase),
          new THREE.Vector3(Math.cos(a + 0.35) * (rBase * 0.85), -len * 0.35, Math.sin(a + 0.35) * (rBase * 0.85)),
          new THREE.Vector3(Math.cos(a - 0.35) * (rBase * 1.1), -len * 0.72, Math.sin(a - 0.35) * (rBase * 1.1)),
          new THREE.Vector3(Math.cos(a + 0.2) * (rBase * 0.65), -len, Math.sin(a + 0.2) * (rBase * 0.65)),
        ]);
        const tube = new THREE.Mesh(
          track(new THREE.TubeGeometry(curve, 14, 0.032, 5, false)),
          isPink ? pinkGlowMat : cyanGlowMat
        );
        tentGroup.add(tube);
      }
      for (let o = 0; o < 3; o++) {
        const oa = (o / 3) * Math.PI * 2;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(oa) * 0.18, -0.1, Math.sin(oa) * 0.18),
          new THREE.Vector3(Math.cos(oa + 0.5) * 0.32, -1.25, Math.sin(oa + 0.5) * 0.32),
          new THREE.Vector3(Math.cos(oa) * 0.15, -2.55, Math.sin(oa) * 0.15),
        ]);
        tentGroup.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, 12, 0.08, 6, false)), goldGlowMat));
      }
      jf.add(tentGroup);

      const a = (i / 6) * Math.PI * 2;
      const by = 8.5 + (i % 3) * 3.4;
      jf.position.set(Math.cos(a) * 20, by, Math.sin(a) * 18);
      scene.add(jf);
      jellyfishes.push({ group: jf, bell, baseY: by, phase: i * 1.25, tentacles: tentGroup });
    }

    const swanBoat = new THREE.Group();
    const boatHull = new THREE.Mesh(track(new THREE.SphereGeometry(1.15, 14, 10)), stoneMat);
    boatHull.scale.set(0.85, 0.42, 1.55);
    const swanNeck = new THREE.Mesh(track(new THREE.TorusGeometry(0.55, 0.12, 8, 16, Math.PI * 1.15)), stoneMat);
    swanNeck.position.set(0, 0.68, 1.25);
    swanNeck.rotation.y = Math.PI / 2;
    const boatLantern = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 10, 8)), goldGlowMat);
    boatLantern.position.set(0, 0.72, -0.8);
    swanBoat.add(boatHull, swanNeck, boatLantern);
    scene.add(swanBoat);

    const runeX = -25.5;
    const runeZ = 4.0;
    const runeY = terrainHeightAt(runeX, runeZ);
    const runeGroup = new THREE.Group();
    runeGroup.position.set(runeX, runeY + 0.12, runeZ);
    const runeDisc = new THREE.Mesh(
      track(new THREE.CircleGeometry(6.8, 36)),
      track(
        new THREE.MeshBasicMaterial({
          map: track(createRuneCircleTexture()),
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
        })
      )
    );
    runeDisc.rotation.x = -Math.PI / 2;
    runeGroup.add(runeDisc);
    const megaliths: { mesh: THREE.Mesh; baseY: number; phase: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const m = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 3.6, 0.65)), stoneMat);
      const by = 2.8 + (i % 2) * 0.9;
      m.position.set(Math.cos(a) * 5.2, by, Math.sin(a) * 5.2);
      m.rotation.y = -a;
      runeGroup.add(m);
      megaliths.push({ mesh: m, baseY: by, phase: i * 1.1 });
    }
    scene.add(runeGroup);

    // Shared realistic alpha-cutout pink sakura foliage spray card materials (all pink palette!)
    const deepPinkTex = track(createPinkFoliageClusterTexture('deep'));
    const sakuraPinkTex = track(createPinkFoliageClusterTexture('sakura'));
    const blushPinkTex = track(createPinkFoliageClusterTexture('blush'));
    [deepPinkTex, sakuraPinkTex, blushPinkTex].forEach((t) => {
      t.anisotropy = maxAniso;
    });
    const deepPinkLeafMat = track(
      new THREE.MeshStandardMaterial({
        map: deepPinkTex,
        alphaTest: 0.34,
        side: THREE.DoubleSide,
        emissive: 0x6b1742,
        emissiveIntensity: 0.28,
        roughness: 0.78,
        metalness: 0.02,
      })
    );
    applyWindShader(deepPinkLeafMat, 0.095, 1.35, 0.18);
    const sakuraPinkLeafMat = track(
      new THREE.MeshStandardMaterial({
        map: sakuraPinkTex,
        alphaTest: 0.34,
        side: THREE.DoubleSide,
        emissive: 0x992662,
        emissiveIntensity: 0.34,
        roughness: 0.76,
        metalness: 0.02,
      })
    );
    applyWindShader(sakuraPinkLeafMat, 0.115, 1.45, 0.18);
    const blushPinkLeafMat = track(
      new THREE.MeshStandardMaterial({
        map: blushPinkTex,
        alphaTest: 0.34,
        side: THREE.DoubleSide,
        emissive: 0xa83872,
        emissiveIntensity: 0.38,
        roughness: 0.74,
        metalness: 0.02,
      })
    );
    applyWindShader(blushPinkLeafMat, 0.125, 1.55, 0.18);
    const sprayCardGeo = track(createFoliageClusterCardGeometry());

    const heartTreeX = 25.5;
    const heartTreeZ = 2.0;
    const heartTree = new THREE.Group();
    heartTree.position.set(heartTreeX, terrainHeightAt(heartTreeX, heartTreeZ), heartTreeZ);
    // Tapered, fluted, gnarled ancient giant trunk with seamless root flare
    const heartTrunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.45, 0),
      new THREE.Vector3(0.32, 2.0, -0.22),
      new THREE.Vector3(-0.24, 4.9, 0.28),
      new THREE.Vector3(0.14, 7.6, -0.08),
      new THREE.Vector3(0.04, 9.2, 0.06),
    ]);
    const bigTrunk = new THREE.Mesh(
      track(
        createTaperedBranchGeometry(heartTrunkCurve, 28, 18, 1.42, 0.36, {
          rootFlare: 0.62,
          fluteCount: 7,
          seed: 1.7,
          mossBase: true,
          uvRepeatY: 2.2,
          knotStrength: 0.075,
        })
      ),
      trunkMat
    );
    heartTree.add(bigTrunk);

    // 7 organic tapering buttress roots curving from the flared trunk seamlessly into the meadow earth
    for (let r = 0; r < 7; r++) {
      const ra = (r / 7) * Math.PI * 2 + 0.18 + Math.sin(r * 2.3) * 0.14;
      const reach = 3.2 + (r % 3) * 0.65;
      const rootCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(ra) * 0.65, 1.9 + (r % 2) * 0.35, Math.sin(ra) * 0.65),
        new THREE.Vector3(Math.cos(ra) * (reach * 0.48), 0.72 + (r % 2) * 0.15, Math.sin(ra) * (reach * 0.48)),
        new THREE.Vector3(Math.cos(ra + 0.12) * (reach * 0.8), 0.16, Math.sin(ra + 0.12) * (reach * 0.8)),
        new THREE.Vector3(Math.cos(ra + 0.18) * reach, -0.35, Math.sin(ra + 0.18) * reach),
      ]);
      heartTree.add(
        new THREE.Mesh(
          track(
            createTaperedBranchGeometry(rootCurve, 14, 10, 0.46, 0.06, {
              seed: 3.1 + r * 1.4,
              mossBase: true,
              uvRepeatY: 1.3,
              knotStrength: 0.08,
            })
          ),
          trunkMat
        )
      );
    }

    // 6 tapering gnarled primary limbs emerging straight from the trunk spine + forked secondary twigs
    for (let c = 0; c < 6; c++) {
      const a = (c / 6) * Math.PI * 2 + 0.18;
      const attachPt = heartTrunkCurve.getPoint(0.68 + (c % 2) * 0.08);
      const limbCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(attachPt.x * 0.7, attachPt.y, attachPt.z * 0.7),
        new THREE.Vector3(attachPt.x + Math.cos(a) * 2.1, attachPt.y + 1.4 + (c % 2) * 0.45, attachPt.z + Math.sin(a) * 2.1),
        new THREE.Vector3(Math.cos(a) * 4.5, 9.7 + (c % 3) * 0.55, Math.sin(a) * 4.5),
        new THREE.Vector3(Math.cos(a) * 6.0, 9.35 + (c % 2) * 0.65, Math.sin(a) * 6.0),
      ]);
      heartTree.add(
        new THREE.Mesh(
          track(
            createTaperedBranchGeometry(limbCurve, 18, 10, 0.44, 0.10, {
              seed: 5.5 + c * 2.1,
              uvRepeatY: 1.8,
              knotStrength: 0.07,
            })
          ),
          trunkMat
        )
      );

      // 2 organic forked secondary sub-branches cradling the pink blossom clusters
      for (let fork = 0; fork < 2; fork++) {
        const fPt = limbCurve.getPoint(0.42 + fork * 0.24);
        const side = fork % 2 === 0 ? 1 : -1;
        const fa = a + side * (0.58 + fork * 0.18);
        const subCurve = new THREE.CatmullRomCurve3([
          fPt.clone(),
          new THREE.Vector3(fPt.x + Math.cos(fa) * 1.1, fPt.y + 0.65, fPt.z + Math.sin(fa) * 1.1),
          new THREE.Vector3(fPt.x + Math.cos(fa) * 2.05, fPt.y + 1.1 + (c % 2) * 0.25, fPt.z + Math.sin(fa) * 2.05),
        ]);
        heartTree.add(
          new THREE.Mesh(
            track(
              createTaperedBranchGeometry(subCurve, 10, 7, 0.18, 0.04, {
                seed: 11.2 + c * 3 + fork,
                uvRepeatY: 1.0,
                knotStrength: 0.06,
              })
            ),
            trunkMat
          )
        );
      }

      for (let sub = 0; sub < 5; sub++) {
        const tPt = limbCurve.getPoint(0.45 + sub * 0.13);
        const side = sub % 2 === 0 ? 1 : -1;
        const sa = a + side * (0.4 + sub * 0.12);
        const sprMat = sub % 3 === 0 ? deepPinkLeafMat : sub % 2 === 0 ? sakuraPinkLeafMat : blushPinkLeafMat;
        const spr = new THREE.Mesh(sprayCardGeo, sprMat);
        spr.position.set(
          tPt.x + Math.cos(sa) * 0.65,
          tPt.y + 0.85 + (sub % 3) * 0.48,
          tPt.z + Math.sin(sa) * 0.65
        );
        const sc = 1.15 + (sub % 3) * 0.25;
        spr.scale.set(sc * 1.15, sc * 0.92, sc * 1.15);
        spr.rotation.set(Math.sin(sub + c) * 0.22, sa, Math.cos(sub) * 0.16);
        heartTree.add(spr);
      }
    }
    // Layered upper pink blossom crown canopy
    for (let tc = 0; tc < 7; tc++) {
      const ta = (tc / 7) * Math.PI * 2;
      const tr = tc === 0 ? 0 : 1.95;
      const spr = new THREE.Mesh(sprayCardGeo, tc % 2 === 0 ? blushPinkLeafMat : sakuraPinkLeafMat);
      spr.position.set(Math.cos(ta) * tr, 11.4 + (tc === 0 ? 0.9 : 0), Math.sin(ta) * tr);
      spr.scale.setScalar(tc === 0 ? 1.75 : 1.38);
      spr.rotation.set(Math.sin(tc) * 0.18, ta, 0);
      heartTree.add(spr);
    }

    for (let o = 0; o < 12; o++) {
      const a = (o / 12) * Math.PI * 2;
      const orb = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 10, 8)), goldGlowMat);
      orb.position.set(Math.cos(a) * 4.6, 6.2 + (o % 3) * 0.85, Math.sin(a) * 4.6);
      heartTree.add(orb);
    }
    scene.add(heartTree);

    // Harp & Lantern stand
    const harpX = -10.5;
    const harpZ = 16.5;
    const harpGroup = new THREE.Group();
    harpGroup.position.set(harpX, terrainHeightAt(harpX, harpZ), harpZ);
    harpGroup.rotation.y = 0.55;
    harpGroup.add(new THREE.Mesh(track(new THREE.CylinderGeometry(1.2, 1.4, 0.35, 20)), stoneMat));
    const harpArc = new THREE.Mesh(track(new THREE.TorusGeometry(1.38, 0.085, 10, 28, Math.PI * 1.25)), goldMat);
    harpArc.position.y = 1.72;
    harpArc.rotation.z = -Math.PI * 0.18;
    harpGroup.add(harpArc);
    for (let i = 0; i < 6; i++) {
      const h = 1.1 + i * 0.24;
      const str = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, h, 6)), goldGlowMat);
      str.position.set(-0.65 + i * 0.26, 0.95 + h * 0.38, 0);
      harpGroup.add(str);
    }
    scene.add(harpGroup);

    const harpRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; age: number; active: boolean }[] = [];
    for (let i = 0; i < 4; i++) {
      const rm = track(
        new THREE.MeshBasicMaterial({
          color: 0xffde8a,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      const mesh = new THREE.Mesh(track(new THREE.RingGeometry(0.85, 1.12, 40)), rm);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0, 0.18, 0);
      scene.add(mesh);
      harpRings.push({ mesh, mat: rm, age: 99, active: false });
    }

    const standX = 10.5;
    const standZ = 16.5;
    const standGroup = new THREE.Group();
    standGroup.position.set(standX, terrainHeightAt(standX, standZ), standZ);
    standGroup.rotation.y = -0.5;
    const standPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 2.7, 10)), goldMat);
    standPole.position.y = 1.35;
    const standArm = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.09, 0.09)), goldMat);
    standArm.position.set(-0.45, 2.65, 0);
    const sampleLanternMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffbe63,
        emissive: 0xff8b24,
        emissiveIntensity: 1.45,
        roughness: 0.38,
      })
    );
    const sampleLantern = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.2, 0.6, 12)), sampleLanternMat);
    sampleLantern.position.set(-0.92, 2.2, 0);
    standGroup.add(standPole, standArm, sampleLantern);
    scene.add(standGroup);

    // ===== CUSTOMIZED ART-NOUVEAU BOTANICAL MOON-ARCH RETURN GATE → QUANTUM SANCTUARY =====
    const rpY = terrainHeightAt(RETURN_PORTAL_POS.x, RETURN_PORTAL_POS.z);
    const returnGroup = new THREE.Group();
    returnGroup.position.set(RETURN_PORTAL_POS.x, rpY, RETURN_PORTAL_POS.z);

    const gateMarbleMat = track(
      new THREE.MeshStandardMaterial({ color: 0xf2eae3, roughness: 0.36, metalness: 0.12 })
    );
    const gateBronzeMat = track(
      new THREE.MeshStandardMaterial({ color: 0xc2924a, roughness: 0.24, metalness: 0.86 })
    );
    const gateVineMat = track(
      new THREE.MeshStandardMaterial({ color: 0x2d6e47, roughness: 0.72, metalness: 0.08 })
    );
    const gateSakuraTex = track(createPinkFoliageClusterTexture('sakura'));
    gateSakuraTex.anisotropy = maxAniso;
    const gateSakuraMat = track(
      new THREE.MeshStandardMaterial({
        map: gateSakuraTex,
        alphaTest: 0.35,
        color: 0xffcce4,
        emissive: 0xb53c77,
        emissiveIntensity: 0.35,
        roughness: 0.58,
        side: THREE.DoubleSide,
      })
    );

    // Stepped circular moonstone threshold dais with glowing gold rune inlay
    const daisBase = new THREE.Mesh(track(new THREE.CylinderGeometry(3.45, 3.85, 0.24, 36)), stoneMat);
    daisBase.position.y = 0.08;
    const daisTop = new THREE.Mesh(track(new THREE.CylinderGeometry(2.85, 3.1, 0.18, 36)), gateMarbleMat);
    daisTop.position.y = 0.24;
    const daisInlay = new THREE.Mesh(track(new THREE.TorusGeometry(2.72, 0.055, 8, 48)), gateBronzeMat);
    daisInlay.rotation.x = Math.PI / 2;
    daisInlay.position.y = 0.33;
    returnGroup.add(daisBase, daisTop, daisInlay);

    // Twin fluted alabaster & brass pillars flanking the doorway
    [-2.52, 2.52].forEach((px, idx) => {
      const ped = new THREE.Mesh(track(new THREE.CylinderGeometry(0.46, 0.58, 0.75, 12)), stoneMat);
      ped.position.set(px, 0.52, 0);
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.38, 3.1, 14)), gateMarbleMat);
      col.position.set(px, 2.15, 0);
      const cap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.46, 0.3, 0.38, 12)), gateBronzeMat);
      cap.position.set(px, 3.72, 0);
      returnGroup.add(ped, col, cap);

      // Spiraling organic living vine wrapping upward around each pillar
      const side = idx === 0 ? -1 : 1;
      const vinePts = [
        new THREE.Vector3(px + side * 0.32, 0.3, 0.2),
        new THREE.Vector3(px - side * 0.12, 1.35, -0.34),
        new THREE.Vector3(px + side * 0.34, 2.45, -0.22),
        new THREE.Vector3(px - side * 0.14, 3.55, 0.32),
        new THREE.Vector3(px * 0.65, 4.95, 0.14),
      ];
      returnGroup.add(
        new THREE.Mesh(track(createTaperedTube(vinePts, [0.09, 0.075, 0.06, 0.045, 0.025], 20, 6)), gateVineMat)
      );

      // Hanging glowing pearl lantern on delicate curved brass bracket
      const armPts = [
        new THREE.Vector3(px, 3.25, -0.1),
        new THREE.Vector3(px + side * 0.68, 3.42, -0.45),
        new THREE.Vector3(px + side * 0.85, 3.12, -0.58),
      ];
      returnGroup.add(new THREE.Mesh(track(createTaperedTube(armPts, [0.04, 0.032, 0.022], 10, 6)), gateBronzeMat));
      const lanternOrb = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 14, 12)), cyanGlowMat);
      lanternOrb.position.set(px + side * 0.85, 2.86, -0.58);
      const lanternCap = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.16, 8)), gateBronzeMat);
      lanternCap.position.set(px + side * 0.85, 3.04, -0.58);
      returnGroup.add(lanternOrb, lanternCap);
    });

    // Double celestial moon-arch (outer bronze crescent + inner carved marble/gold filigree halo)
    const rpFrame = new THREE.Mesh(track(new THREE.TorusGeometry(2.58, 0.24, 14, 48, Math.PI * 1.18)), gateMarbleMat);
    rpFrame.rotation.z = -Math.PI * 0.09;
    rpFrame.position.y = 2.68;
    const rpRim = new THREE.Mesh(track(new THREE.TorusGeometry(2.3, 0.085, 10, 48)), gateBronzeMat);
    rpRim.position.y = 2.68;
    const rpInnerGlow = new THREE.Mesh(track(new THREE.TorusGeometry(2.14, 0.055, 8, 48)), pinkGlowMat);
    rpInnerGlow.position.y = 2.68;
    returnGroup.add(rpFrame, rpRim, rpInnerGlow);

    // 7 glowing waystone gems orbiting the arch perimeter (alternating cyan/sakura/gold)
    const gemGeo = track(new THREE.OctahedronGeometry(0.16, 0));
    for (let g = 0; g < 7; g++) {
      const ga = (g / 6) * Math.PI * 0.92 + Math.PI * 0.04;
      const gMat = g % 3 === 0 ? cyanGlowMat : g % 3 === 1 ? pinkGlowMat : goldGlowMat;
      const gem = new THREE.Mesh(gemGeo, gMat);
      gem.scale.set(0.85, 1.35, 0.85);
      gem.position.set(Math.cos(ga) * 2.58, 2.68 + Math.sin(ga) * 2.58, -0.22);
      gem.rotation.z = ga - Math.PI / 2;
      returnGroup.add(gem);
    }

    // Blooming glowing sakura clusters crowning the gateway arch
    const gateLeafGeo = track(createFoliageClusterCardGeometry());
    for (let b = 0; b < 9; b++) {
      const ba = Math.PI * 0.14 + (b / 8) * Math.PI * 0.72;
      const card = new THREE.Mesh(gateLeafGeo, gateSakuraMat);
      card.position.set(Math.cos(ba) * 2.75, 2.8 + Math.sin(ba) * 2.72, -0.05 + (b % 2) * 0.25);
      card.rotation.set(0.25, ba * 0.6, (b % 2 === 0 ? 1 : -1) * 0.28);
      card.scale.setScalar(1.18 + (b % 3) * 0.22);
      returnGroup.add(card);
    }

    // Floating rotating celestial astrolabe crown above the keystone
    const gateCrown = new THREE.Mesh(track(new THREE.TorusGeometry(0.62, 0.04, 8, 32)), gateBronzeMat);
    gateCrown.position.y = 5.88;
    const gateCrownStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.22, 0)), cyanGlowMat);
    gateCrownStar.position.y = 5.88;
    returnGroup.add(gateCrown, gateCrownStar);

    // Custom GLSL swirling aurora-nebula vortex curtain inside the doorway
    const rpVortexUniforms = { uTime: { value: 0 } };
    const rpDisc = new THREE.Mesh(
      track(new THREE.CircleGeometry(2.14, 48)),
      track(
        new THREE.ShaderMaterial({
          uniforms: rpVortexUniforms,
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            varying vec2 vUv;
            uniform float uTime;
            void main() {
              vec2 p = vUv * 2.0 - 1.0;
              float r = length(p);
              float ang = atan(p.y, p.x);
              float swirl = ang + r * 5.2 - uTime * 1.45;
              float rib1 = 0.5 + 0.5 * sin(swirl * 3.0 + r * 6.0);
              float rib2 = 0.5 + 0.5 * cos(swirl * 5.0 - uTime * 1.1);
              vec3 cOuter = vec3(0.14, 0.78, 0.92);
              vec3 cPink = vec3(0.98, 0.45, 0.76);
              vec3 cGold = vec3(1.0, 0.88, 0.55);
              vec3 col = mix(cOuter, cPink, rib1 * 0.78);
              col = mix(col, cGold, pow(rib2, 3.0) * 0.55);
              float core = exp(-r * r * 5.8);
              col += vec3(0.95, 0.99, 1.0) * core * 0.9;
              float edge = smoothstep(1.0, 0.84, r);
              float alpha = clamp((0.46 + rib1 * 0.34 + core * 0.45) * edge, 0.0, 0.92);
              gl_FragColor = vec4(col, alpha);
            }
          `,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    rpDisc.position.y = 2.68;
    returnGroup.add(rpDisc);

    const rpPortalLight = new THREE.PointLight(0x7ef2ff, 8.5, 16, 1.6);
    rpPortalLight.position.set(0, 2.75, -1.2);
    returnGroup.add(rpPortalLight);
    scene.add(returnGroup);
    let portalAutoTriggered = false;

    // 48 realistic branching sakura trees with tapered fluted trunks, root spurs & forked limbs
    const deepMatrices: THREE.Matrix4[] = [];
    const sakuraMatrices: THREE.Matrix4[] = [];
    const blushMatrices: THREE.Matrix4[] = [];
    const _sprDummy = new THREE.Object3D();

    const baseTrunkCurves = [0, 1, 2].map((variant) => {
      const leanX = variant === 0 ? 0.38 : variant === 1 ? -0.34 : 0.22;
      const leanZ = variant === 2 ? -0.38 : variant === 1 ? 0.24 : 0.18;
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.32, 0),
        new THREE.Vector3(leanX * 0.65, 1.55, leanZ * 0.45),
        new THREE.Vector3(-leanX * 0.32, 3.45, leanZ * 0.85),
        new THREE.Vector3(leanX * 0.28, 5.25, leanZ * 0.18),
      ]);
    });
    const baseTrunkGeos = baseTrunkCurves.map((curve, variant) =>
      track(
        createTaperedBranchGeometry(curve, 18, 12, 0.38 + variant * 0.03, 0.13, {
          rootFlare: 0.64,
          fluteCount: 5 + (variant % 2),
          seed: 2.3 + variant * 1.9,
          mossBase: true,
          uvRepeatY: 1.9,
          knotStrength: 0.065,
        })
      )
    );
    const rootSpurGeos = [0, 1, 2, 3].map((rIdx) => {
      const a = (rIdx / 4) * Math.PI * 2 + 0.3;
      const len = 0.95 + (rIdx % 2) * 0.32;
      const rCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.18, 0.62, Math.sin(a) * 0.18),
        new THREE.Vector3(Math.cos(a) * (len * 0.58), 0.18, Math.sin(a) * (len * 0.58)),
        new THREE.Vector3(Math.cos(a + 0.15) * len, -0.26, Math.sin(a + 0.15) * len),
      ]);
      return track(
        createTaperedBranchGeometry(rCurve, 8, 7, 0.16, 0.035, {
          seed: 4.7 + rIdx * 1.3,
          mossBase: true,
          uvRepeatY: 0.8,
          knotStrength: 0.05,
        })
      );
    });

    const windTrees: { group: THREE.Group; phase: number; amp: number }[] = [
      { group: heartTree, phase: 0.4, amp: 0.011 },
    ];
    for (let i = 0; i < 86; i++) {
      const isOuterForest = i >= 48;
      const groveCluster = isOuterForest
        ? ((i - 48) / 38) * Math.PI * 2
        : Math.floor(i / 6) * 0.785;
      const a = isOuterForest
        ? groveCluster + Math.sin(i * 3.1) * 0.14
        : groveCluster + Math.sin(i * 2.1) * 0.28 + (i / 48) * 0.55;
      if (Math.sin(a) > (isOuterForest ? 0.66 : 0.72) && Math.abs(Math.cos(a)) < 0.35) continue;
      const dist = isOuterForest
        ? 38 + ((i * 7) % 5) * 6.8 + (i % 3) * 2.4
        : i < 20
          ? 21.5 + (i % 4) * 5.6
          : 36 + (i % 5) * 6.8;
      const tx = Math.cos(a) * dist;
      const tz = Math.sin(a) * dist;
      if (Math.hypot(tx - runeX, tz - runeZ) < 9.5) continue;
      if (Math.hypot(tx - heartTreeX, tz - heartTreeZ) < 10.5) continue;
      const ty = terrainHeightAt(tx, tz);
      const tree = new THREE.Group();
      tree.position.set(tx, ty - 0.14, tz);
      const rotY = i * 1.1;
      tree.rotation.y = rotY;

      const scaleTree = 0.85 + ((i * 7) % 9) * 0.085;
      tree.scale.setScalar(scaleTree);

      const vIdx = i % 3;
      const trunkCurve = baseTrunkCurves[vIdx];
      // Tapered, fluted, curved organic bark trunk + grounded surface root spurs (no flat collar cone!)
      tree.add(new THREE.Mesh(baseTrunkGeos[vIdx], trunkMat));
      for (let rs = 0; rs < 4; rs++) {
        const rootMesh = new THREE.Mesh(rootSpurGeos[rs], trunkMat);
        rootMesh.rotation.y = (i * 0.37) % (Math.PI * 2);
        tree.add(rootMesh);
      }

      // 4 diverging tapered primary limbs anchored directly onto the curved trunk spine
      for (let b = 0; b < 4; b++) {
        const ba = (b / 4) * Math.PI * 2 + i * 0.45;
        const brLen = 2.05 + (b % 2) * 0.48;
        const originPt = trunkCurve.getPoint(0.76 + (b % 2) * 0.11);
        const brCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(originPt.x * 0.88, originPt.y, originPt.z * 0.88),
          new THREE.Vector3(
            originPt.x + Math.cos(ba) * brLen * 0.52,
            originPt.y + 0.82 + (b % 2) * 0.28,
            originPt.z + Math.sin(ba) * brLen * 0.52
          ),
          new THREE.Vector3(
            originPt.x + Math.cos(ba) * brLen,
            originPt.y + 1.48 + (b % 2) * 0.36,
            originPt.z + Math.sin(ba) * brLen
          ),
        ]);
        tree.add(
          new THREE.Mesh(
            track(
              createTaperedBranchGeometry(brCurve, 10, 7, 0.145, 0.038, {
                seed: 7.1 + i * 0.7 + b,
                uvRepeatY: 1.2,
                knotStrength: 0.055,
              })
            ),
            trunkMat
          )
        );
        // Secondary fine forked twig on alternating limbs for natural botanical silhouette
        if ((i + b) % 2 === 0) {
          const forkPt = brCurve.getPoint(0.5);
          const fa = ba + (b % 2 === 0 ? 0.65 : -0.65);
          const twCurve = new THREE.CatmullRomCurve3([
            forkPt.clone(),
            new THREE.Vector3(forkPt.x + Math.cos(fa) * 0.75, forkPt.y + 0.48, forkPt.z + Math.sin(fa) * 0.75),
          ]);
          tree.add(
            new THREE.Mesh(
              track(
                createTaperedBranchGeometry(twCurve, 6, 5, 0.068, 0.02, {
                  seed: 13.4 + i + b,
                  uvRepeatY: 0.7,
                  knotStrength: 0.04,
                })
              ),
              trunkMat
            )
          );
        }

        // 2 layered pink blossom spray clusters per branch (deep inner shade + bright outer sakura pink)
        for (let k = 0; k < 2; k++) {
          const lp = brCurve.getPoint(k === 0 ? 0.65 : 1.0);
          const wx = tx + (lp.x * Math.cos(rotY) + lp.z * Math.sin(rotY)) * scaleTree;
          const wz = tz + (-lp.x * Math.sin(rotY) + lp.z * Math.cos(rotY)) * scaleTree;
          const wy = ty - 0.14 + (lp.y + (k === 0 ? 0.25 : 0.52)) * scaleTree;
          _sprDummy.position.set(wx, wy, wz);
          const s = scaleTree * (k === 0 ? 0.88 : 1.08);
          _sprDummy.scale.set(s * 1.12, s * 0.9, s * 1.12);
          _sprDummy.rotation.set(Math.sin(i + b + k) * 0.22, rotY + ba + k * 0.9, Math.cos(b) * 0.16);
          _sprDummy.updateMatrix();
          if (k === 0) deepMatrices.push(_sprDummy.matrix.clone());
          else if ((i + b) % 2 === 0) sakuraMatrices.push(_sprDummy.matrix.clone());
          else blushMatrices.push(_sprDummy.matrix.clone());
        }
      }
      // Crown apex pink blossom spray cluster
      const apexPt = trunkCurve.getPoint(1.0);
      _sprDummy.position.set(
        tx + (apexPt.x * Math.cos(rotY) + apexPt.z * Math.sin(rotY)) * scaleTree,
        ty - 0.14 + (apexPt.y + 1.5) * scaleTree,
        tz + (-apexPt.x * Math.sin(rotY) + apexPt.z * Math.cos(rotY)) * scaleTree
      );
      _sprDummy.scale.set(scaleTree * 1.24, scaleTree * 0.96, scaleTree * 1.24);
      _sprDummy.rotation.set(Math.sin(i) * 0.14, rotY + 0.5, 0);
      _sprDummy.updateMatrix();
      blushMatrices.push(_sprDummy.matrix.clone());

      windTrees.push({ group: tree, phase: i * 0.73, amp: 0.015 + (i % 3) * 0.004 });
      scene.add(tree);
    }

    const addSprayInst = (matrices: THREE.Matrix4[], mat: THREE.Material) => {
      if (matrices.length === 0) return;
      const inst = new THREE.InstancedMesh(sprayCardGeo, mat, matrices.length);
      matrices.forEach((m, idx) => inst.setMatrixAt(idx, m));
      inst.computeBoundingSphere();
      scene.add(inst);
    };
    addSprayInst(deepMatrices, deepPinkLeafMat);
    addSprayInst(sakuraMatrices, sakuraPinkLeafMat);
    addSprayInst(blushMatrices, blushPinkLeafMat);

    // 360° wispy translucent northern-lights aurora curtains
    const auroraTex = track(createAuroraTexture());
    const auroraMats: THREE.MeshBasicMaterial[] = [];
    const auroraMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const aGeo = track(new THREE.CylinderGeometry(138 + i * 18, 152 + i * 18, 42 + i * 8, 64, 1, true));
      const aMat = track(
        new THREE.MeshBasicMaterial({
          map: auroraTex,
          color: i === 0 ? initialPal.primary : i === 1 ? initialPal.secondary : initialPal.accent,
          transparent: true,
          opacity: 0.42 - i * 0.08,
          side: THREE.BackSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          fog: false,
        })
      );
      const mesh = new THREE.Mesh(aGeo, aMat);
      mesh.position.y = 52 + i * 10;
      mesh.rotation.z = (i - 1) * 0.05;
      scene.add(mesh);
      auroraMats.push(aMat);
      auroraMeshes.push(mesh);
    }

    // Dual encircling ranges of tall, smooth, snow-capped alpine mountains
    const alpinePeakMat = track(
      new THREE.MeshStandardMaterial({
        bumpMap: rockBump,
        bumpScale: 0.36,
        emissive: 0x101c30,
        emissiveIntensity: 0.16,
        vertexColors: true,
        roughness: 0.88,
        metalness: 0.04,
        flatShading: false,
      })
    );
    const mountainGeos = [
      track(createAlpineMountainGeometry(28, 52, 1.3)),
      track(createAlpineMountainGeometry(32, 66, 3.7)),
      track(createAlpineMountainGeometry(25, 44, 6.2)),
      track(createAlpineMountainGeometry(38, 82, 8.9)),
      track(createAlpineMountainGeometry(34, 72, 11.4)),
    ];

    // Inner alpine ridge ring (broad sweeping snow-crowned peaks)
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + Math.sin(i * 1.7) * 0.045;
      const dist = 102 + (i % 3) * 12;
      const px = Math.cos(a) * dist;
      const pz = Math.sin(a) * dist;
      const peak = new THREE.Mesh(mountainGeos[i % 3], alpinePeakMat);
      const southPassDip = pz > 40 ? 1.0 - 0.34 * Math.exp(-((px * px) / 1400)) : 1.0;
      const wScale = 0.96 + (i % 4) * 0.14;
      const hScale = (0.86 + (i % 5) * 0.14) * southPassDip;
      peak.scale.set(wScale * 1.12, hScale, wScale * 0.96);
      peak.position.set(px, terrainHeightAt(px, pz) - 4.8, pz);
      peak.rotation.y = a * 1.35 + (i % 3) * 0.6;
      scene.add(peak);
    }

    // Outer colossal alpine range framing the entire 360° horizon beneath the stars
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + 0.12 + Math.cos(i * 2.1) * 0.04;
      const dist = 142 + (i % 3) * 15;
      const px = Math.cos(a) * dist;
      const pz = Math.sin(a) * dist;
      const peak = new THREE.Mesh(mountainGeos[3 + (i % 2)], alpinePeakMat);
      const southPassDip = pz > 55 ? 1.0 - 0.25 * Math.exp(-((px * px) / 1800)) : 1.0;
      const wScale = 1.06 + (i % 4) * 0.16;
      const hScale = (0.92 + (i % 4) * 0.17) * southPassDip;
      peak.scale.set(wScale * 1.24, hScale, wScale * 1.05);
      peak.position.set(px, terrainHeightAt(px, pz) - 6.5, pz);
      peak.rotation.y = a * 1.8 + 0.9;
      scene.add(peak);
    }

    // Floating fireflies & poetic drifting pollen/petals
    const FIREFLY_COUNT = 260;
    const ffPos = new Float32Array(FIREFLY_COUNT * 3);
    const ffBase = new Float32Array(FIREFLY_COUNT * 3);
    for (let i = 0; i < FIREFLY_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 4 + Math.random() * 44;
      ffBase[i * 3] = Math.cos(a) * r;
      ffBase[i * 3 + 1] = 0.8 + Math.random() * 9.0;
      ffBase[i * 3 + 2] = Math.sin(a) * r;
    }
    const ffGeo = track(new THREE.BufferGeometry());
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    scene.add(
      new THREE.Points(
        ffGeo,
        track(
          new THREE.PointsMaterial({
            color: 0xffe49e,
            size: 0.25,
            transparent: true,
            opacity: 0.88,
            depthWrite: false,
          })
        )
      )
    );

    // 220 Wind-blown pink sakura petals drifting diagonally across the valley
    const petalCanvas = document.createElement('canvas');
    petalCanvas.width = 32;
    petalCanvas.height = 32;
    const pCtx = petalCanvas.getContext('2d')!;
    const pGrad = pCtx.createRadialGradient(16, 16, 1, 16, 16, 14);
    pGrad.addColorStop(0, 'rgba(255, 224, 238, 1)');
    pGrad.addColorStop(0.55, 'rgba(255, 168, 210, 0.85)');
    pGrad.addColorStop(1, 'rgba(255, 130, 188, 0)');
    pCtx.fillStyle = pGrad;
    pCtx.beginPath();
    pCtx.ellipse(16, 16, 12, 7, 0.45, 0, Math.PI * 2);
    pCtx.fill();
    const petalTex = track(new THREE.CanvasTexture(petalCanvas));
    const PETAL_COUNT = 220;
    const petalPos = new Float32Array(PETAL_COUNT * 3);
    const petalSeeds = new Float32Array(PETAL_COUNT);
    for (let i = 0; i < PETAL_COUNT; i++) {
      petalPos[i * 3] = (Math.random() - 0.5) * 96;
      petalPos[i * 3 + 1] = 1.0 + Math.random() * 19;
      petalPos[i * 3 + 2] = (Math.random() - 0.5) * 96;
      petalSeeds[i] = Math.random() * Math.PI * 2;
    }
    const petalGeo = track(new THREE.BufferGeometry());
    petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
    scene.add(
      new THREE.Points(
        petalGeo,
        track(
          new THREE.PointsMaterial({
            map: petalTex,
            size: 0.34,
            transparent: true,
            opacity: 0.86,
            depthWrite: false,
          })
        )
      )
    );

    // 8 Slow-drifting low translucent valley mist ribbons hugging the lagoon shore & forest floor
    const mistCanvas = document.createElement('canvas');
    mistCanvas.width = 128;
    mistCanvas.height = 128;
    const mCtx = mistCanvas.getContext('2d')!;
    const mGrad = mCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
    mGrad.addColorStop(0, 'rgba(240, 214, 246, 0.32)');
    mGrad.addColorStop(0.5, 'rgba(210, 182, 232, 0.14)');
    mGrad.addColorStop(1, 'rgba(180, 150, 214, 0)');
    mCtx.fillStyle = mGrad;
    mCtx.fillRect(0, 0, 128, 128);
    const mistTex = track(new THREE.CanvasTexture(mistCanvas));
    const mistRibbons: { mesh: THREE.Mesh; baseX: number; baseZ: number; speed: number; phase: number }[] = [];
    for (let i = 0; i < 8; i++) {
      const ma = (i / 8) * Math.PI * 2 + 0.25;
      const md = i < 4 ? 22 + i * 5.2 : 42 + (i - 4) * 8.5;
      const mx = Math.cos(ma) * md;
      const mz = Math.sin(ma) * md;
      const mistMat = track(
        new THREE.MeshBasicMaterial({
          map: mistTex,
          transparent: true,
          opacity: i < 4 ? 0.20 : 0.26,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      const mistPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(34 + (i % 3) * 10, 24 + (i % 2) * 8)), mistMat);
      mistPlane.rotation.x = -Math.PI / 2;
      mistPlane.position.set(mx, Math.max(0.55, terrainHeightAt(mx, mz) + 0.85 + (i % 3) * 0.5), mz);
      scene.add(mistPlane);
      mistRibbons.push({ mesh: mistPlane, baseX: mx, baseZ: mz, speed: 0.16 + (i % 3) * 0.05, phase: i * 1.1 });
    }

    // Rising lantern pool
    const MAX_LANTERNS = 48;
    const lanternGeo = track(new THREE.CylinderGeometry(0.26, 0.19, 0.52, 10));
    const lanternPool: { mesh: THREE.Mesh; vx: number; vy: number; vz: number; age: number; active: boolean }[] = [];
    for (let i = 0; i < MAX_LANTERNS; i++) {
      const lm = new THREE.Mesh(lanternGeo, sampleLanternMat);
      lm.visible = false;
      scene.add(lm);
      lanternPool.push({ mesh: lm, vx: 0, vy: 0.9, vz: 0, age: 0, active: false });
    }
    let nextLanternIdx = 0;

    // Heart vortex pool
    const MAX_HEARTS = 40;
    const heartPool: { mesh: THREE.Mesh; angle: number; r: number; vy: number; age: number; active: boolean }[] = [];
    for (let i = 0; i < MAX_HEARTS; i++) {
      const hm = new THREE.Mesh(heartGeo, crystalHeartMat);
      hm.visible = false;
      scene.add(hm);
      heartPool.push({ mesh: hm, angle: 0, r: 1, vy: 1, age: 0, active: false });
    }

    // Meteor pool
    const MAX_METEORS = 14;
    const meteorGeo = track(new THREE.CylinderGeometry(0.04, 0.14, 11, 6));
    const meteorMat = track(
      new THREE.MeshBasicMaterial({ color: 0xfff5d6, transparent: true, opacity: 0.92, fog: false })
    );
    const meteorPool: { mesh: THREE.Mesh; vx: number; vy: number; vz: number; life: number; active: boolean }[] = [];
    for (let i = 0; i < MAX_METEORS; i++) {
      const mm = new THREE.Mesh(meteorGeo, meteorMat);
      mm.rotation.z = Math.PI * 0.34;
      mm.visible = false;
      scene.add(mm);
      meteorPool.push({ mesh: mm, vx: 0, vy: 0, vz: 0, life: 0, active: false });
    }

    // Clickable hit proxies
    const hitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
    const makeHit = (geo: THREE.BufferGeometry, x: number, y: number, z: number, kind: string, label: string) => {
      const m = new THREE.Mesh(track(geo), hitMat);
      m.position.set(x, y, z);
      m.layers.set(1);
      m.userData = { kind, label };
      scene.add(m);
      return m;
    };
    const wandHit = makeHit(
      new THREE.BoxGeometry(1.75, 1.35, 1.75),
      HIDDEN_WAND_POS.x,
      hwY + 0.42,
      HIDDEN_WAND_POS.z,
      'magic_wand',
      'Brindille nacrée · Examiner'
    );
    const allHits = [
      wandHit,
      makeHit(new THREE.BoxGeometry(4.2, 4.5, 4.2), 0, 2.2, 0, 'fountain', '✨ Fontaine à vœux · Faire un vœu'),
      makeHit(new THREE.BoxGeometry(2.8, 3.6, 2.6), harpX, terrainHeightAt(harpX, harpZ) + 1.8, harpZ, 'harp', '🎵 Harpe stellaire · Jouer une mélodie'),
      makeHit(new THREE.BoxGeometry(2.8, 3.4, 2.6), standX, terrainHeightAt(standX, standZ) + 1.7, standZ, 'lantern', '🏮 Lanternes célestes · Envoyer 12 lanternes'),
      makeHit(new THREE.BoxGeometry(8.0, 5.0, 8.0), runeX, runeY + 2.5, runeZ, 'runes', '🔮 Cercle des Mégalithes · Impulsion magique'),
      makeHit(new THREE.BoxGeometry(5.0, 5.2, 2.0), RETURN_PORTAL_POS.x, rpY + 2.5, RETURN_PORTAL_POS.z, 'return_portal', '🌀 Portail Quantique · Retour au Sanctuaire IA'),
    ];

    // Magical Spell API
    let localAuroraIdx = 0;
    let runeBoost = 0;
    let localRainbow = false;
    let localButterflies = false;
    let localMegaBloom = false;
    let localStag = false;
    let localConstell = false;

    const requireWand = (): boolean => {
      if (!hasWandRef.current) {
        navRef.current.playSound('ko');
        showBanner(
          '✨ Ce sortilège ancien est scellé… Explorez les recoins fleuris et les racines de Luméris pour trouver la baguette dissimulée.'
        );
        return false;
      }
      wandSwing = 1.0;
      return true;
    };

    const takeWand = () => {
      hasWandRef.current = true;
      setHasWand(true);
      worldWand.visible = false;
      wandPollen.visible = false;
      wandHit.visible = false;
      heldWand.visible = true;
      wandSwing = 1.0;
      navRef.current.playSound('ok');
      showBanner(
        '🪄 Quelle trouvaille ! Vous avez découvert la Baguette de Luméris cachée dans la mousse ! Les 5 sortilèges secrets sont désormais débloqués.'
      );
    };

    const launchLanterns = () => {
      for (let i = 0; i < 12; i++) {
        const l = lanternPool[nextLanternIdx % MAX_LANTERNS];
        nextLanternIdx++;
        const a = Math.random() * Math.PI * 2;
        const r = 1.8 + Math.random() * 12;
        l.mesh.position.set(Math.cos(a) * r, 1.0 + Math.random() * 1.4, Math.sin(a) * r);
        l.vx = (Math.random() - 0.5) * 0.5;
        l.vy = 1.05 + Math.random() * 0.9;
        l.vz = (Math.random() - 0.5) * 0.5;
        l.age = 0;
        l.active = true;
        l.mesh.visible = true;
      }
      setLanternCount((c) => c + 12);
      navRef.current.playSound('ok');
      showBanner('🏮 Douze lanternes célestes s’élèvent vers la lune rose !');
    };

    const playHarp = () => {
      playStellarHarp();
      harpRings.forEach((r, idx) => {
        r.age = -idx * 0.25;
        r.active = true;
      });
      fountainSurge = Math.max(fountainSurge, 1.4);
      showBanner('🎵 Les accords de la harpe font onduler le miroir d’eau fleuri…');
    };

    const burstHearts = () => {
      heartPool.forEach((h, i) => {
        h.angle = (i / MAX_HEARTS) * Math.PI * 2;
        h.r = 1.4 + (i % 5) * 0.85;
        h.vy = 1.2 + (i % 5) * 0.26;
        h.age = 0;
        h.active = true;
        h.mesh.visible = true;
        h.mesh.scale.setScalar(0.9 + (i % 3) * 0.28);
      });
      navRef.current.playSound('ok');
      showBanner('💖 Un tourbillon de cœurs et de pétales s’élève dans les airs !');
    };

    const cycleAurora = () => {
      localAuroraIdx = (localAuroraIdx + 1) % AURORA_PALETTES.length;
      const pal = AURORA_PALETTES[localAuroraIdx];
      skyMat.map = skyTexes[localAuroraIdx];
      skyMat.needsUpdate = true;
      fog.color.setHex(pal.fog);
      auroraMats[0].color.setHex(pal.primary);
      auroraMats[1].color.setHex(pal.secondary);
      auroraMats[2].color.setHex(pal.accent);
      fountainLight.color.setHex(pal.primary);
      setAuroraIdx(localAuroraIdx);
      navRef.current.playSound('ok');
      showBanner(`🌌 Ciel enchanté transformé : palette « ${pal.name} » !`);
    };

    const triggerMeteorShower = () => {
      meteorPool.forEach((m, i) => {
        m.mesh.position.set(-55 + i * 9.5 + Math.random() * 5, 48 + Math.random() * 18, -68 - Math.random() * 35);
        m.vx = 22 + Math.random() * 8;
        m.vy = -14 - Math.random() * 5;
        m.vz = 6;
        m.life = 2.4 + Math.random() * 0.8;
        m.active = true;
        m.mesh.visible = true;
      });
      navRef.current.playSound('ok');
      showBanner('🌠 Pluie d’étoiles filantes au-dessus des jardins fleuris !');
    };

    const makeWish = () => {
      fountainSurge = 2.8;
      const fortune = WISH_FORTUNES[Math.floor(Math.random() * WISH_FORTUNES.length)];
      setWishCount((c) => c + 1);
      navRef.current.playSound('ok');
      showBanner(`✨ ${fortune}`);
    };

    const castRainbow = () => {
      if (!requireWand()) return;
      localRainbow = !localRainbow;
      rainbowGroup.visible = localRainbow;
      setRainbowActive(localRainbow);
      navRef.current.playSound('ok');
      showBanner(
        localRainbow
          ? '🌈 Sortilège réussi ! Un immense Pont Arc-en-Ciel relie les deux rives de la lagune !'
          : '🌈 Le Pont Arc-en-Ciel se dissout doucement en poussière lumineuse.'
      );
    };

    const castButterflies = () => {
      if (!requireWand()) return;
      localButterflies = !localButterflies;
      butterflyGroup.visible = localButterflies;
      setButterfliesActive(localButterflies);
      navRef.current.playSound('ok');
      showBanner(
        localButterflies
          ? '🦋 Une nuée de papillons de cristal s’éveille parmi les fleurs !'
          : '🦋 Les papillons retournent se reposer dans les corolles.'
      );
    };

    const castMegaBloom = () => {
      if (!requireWand()) return;
      localMegaBloom = !localMegaBloom;
      megaBloomGroup.visible = localMegaBloom || bloomProgress > 0.02;
      setMegaBloomActive(localMegaBloom);
      navRef.current.playSound('ok');
      showBanner(
        localMegaBloom
          ? '🌸 Grande Floraison ! Dix-huit fleurs géantes lumineuses éclosent sur les collines !'
          : '🌸 Les fleurs géantes replient doucement leurs pétales.'
      );
    };

    const castAstralStag = () => {
      if (!requireWand()) return;
      localStag = !localStag;
      stagGroup.visible = localStag;
      stagTrail.visible = localStag;
      setStagActive(localStag);
      navRef.current.playSound('ok');
      showBanner(
        localStag
          ? '🦌 Le Cerf Astral de Lumière apparaît et galope le long de la lagune fleurie !'
          : '🦌 Le Cerf Astral retourne parmi les constellations.'
      );
    };

    const castConstellation = () => {
      if (!requireWand()) return;
      localConstell = !localConstell;
      constellGroup.visible = localConstell;
      setConstellationActive(localConstell);
      navRef.current.playSound('ok');
      showBanner(
        localConstell
          ? '💫 La Constellation d’Amour illumine le firmament au-dessus de l’île flottante !'
          : '💫 La Constellation se fond à nouveau parmi les étoiles.'
      );
    };

    magicApiRef.current = {
      launchLanterns,
      playHarp,
      burstHearts,
      cycleAurora,
      triggerMeteorShower,
      makeWish,
      takeWand,
      castRainbow,
      castButterflies,
      castMegaBloom,
      castAstralStag,
      castConstellation,
    };

    // Controls
    let activePointerId: number | null = null;
    let pointerDown = false;
    let dragging = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (activePointerId !== null) return;
      activePointerId = e.pointerId;
      pointerDown = true;
      dragging = false;
      movedDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      _vec2.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _vec2.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (pointerDown && e.pointerId === activePointerId) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        movedDist += Math.hypot(dx, dy);
        if (movedDist > 5) dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        targetYawRef.current -= dx * 0.0052;
        targetPitchRef.current = THREE.MathUtils.clamp(
          targetPitchRef.current - dy * 0.0044,
          -0.55,
          0.9
        );
      }
      if (!dragging) {
        _raycaster.layers.set(1);
        _raycaster.setFromCamera(_vec2, camera);
        const hits = _raycaster.intersectObjects(allHits, false);
        const firstHit = hits.find(
          (h) => !(h.object.userData.kind === 'magic_wand' && hasWandRef.current)
        );
        const lbl = firstHit ? String(firstHit.object.userData.label || '') : null;
        setHoverLabel((prev) => (prev !== lbl ? lbl : prev));
        if (!pointerDown) canvas.style.cursor = lbl ? 'pointer' : 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activePointerId) return;
      activePointerId = null;
      const wasClick = pointerDown && !dragging && movedDist < 7;
      pointerDown = false;
      dragging = false;
      canvas.style.cursor = 'grab';
      if (wasClick) {
        const rect = canvas.getBoundingClientRect();
        _vec2.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _vec2.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.layers.set(1);
        _raycaster.setFromCamera(_vec2, camera);
        const hits = _raycaster.intersectObjects(allHits, false);
        if (hits.length > 0) {
          const kind = hits[0].object.userData.kind;
          if (kind === 'magic_wand' && !hasWandRef.current) takeWand();
          else if (kind === 'fountain') makeWish();
          else if (kind === 'harp') playHarp();
          else if (kind === 'lantern') launchLanterns();
          else if (kind === 'runes') {
            if (requireWand()) {
              runeBoost = 3.6;
              showBanner('🔮 Grâce à votre baguette, les mégalithes s’élèvent vers les étoiles !');
            }
          } else if (kind === 'return_portal') {
            navRef.current.playSound('ok');
            navRef.current.navigatePlanet('titan_ai');
          }
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      heldKeysRef.current.add(e.code);
      if (e.key === 'h' || e.key === 'H') setHudOpen((v) => !v);
    };
    const onKeyUp = (e: KeyboardEvent) => heldKeysRef.current.delete(e.code);
    const onBlur = () => heldKeysRef.current.clear();

    const onResize = () => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onResize);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    let rafId = 0;
    let disposed = false;
    let prevTime = performance.now();
    let elapsed = 0;
    const swTimerRef = { current: 0 };

    const animate = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      elapsed += dt;

      const keys = heldKeysRef.current;
      if (keys.has('ArrowLeft') || keys.has('KeyQ') || keys.has('KeyA')) {
        targetYawRef.current += 2.05 * dt;
      }
      if (keys.has('ArrowRight') || keys.has('KeyD')) {
        targetYawRef.current -= 2.05 * dt;
      }
      if (autoPanoramaRef.current && !dragging) {
        targetYawRef.current += dt * 0.22;
      }
      yawRef.current += (targetYawRef.current - yawRef.current) * Math.min(1, dt * 10);
      pitchRef.current += (targetPitchRef.current - pitchRef.current) * Math.min(1, dt * 10);

      let moveZ = 0;
      if (keys.has('ArrowUp') || keys.has('KeyW') || keys.has('KeyZ')) moveZ += 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) moveZ -= 1;

      if (moveZ !== 0) {
        _fwd.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
        _right.crossVectors(_fwd, _up).normalize();
        const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 11.2 : 7.8) * dt;
        const nx = posRef.current.x + _fwd.x * moveZ * speed;
        const nz = posRef.current.z + _fwd.z * moveZ * speed;
        const dCenter = Math.hypot(nx, nz);
        const onBridge = Math.abs(nx) < 1.55 && nz > 2.8 && nz < 16.5;
        if (dCenter < WORLD_RADIUS && (dCenter > LAGOON_RADIUS + 0.2 || dCenter < 3.4 || onBridge)) {
          posRef.current.x = nx;
          posRef.current.z = nz;
        }
      }

      const onBridgeNow = Math.abs(posRef.current.x) < 1.6 && posRef.current.z >= 3.3 && posRef.current.z <= 15.8;
      let groundY = terrainHeightAt(posRef.current.x, posRef.current.z);
      if (onBridgeNow) {
        const bt = THREE.MathUtils.clamp((posRef.current.z - 3.5) / 12.2, 0, 1);
        groundY = Math.sin(bt * Math.PI) * 1.15 + 0.24;
      }
      posRef.current.y += (groundY + EYE_HEIGHT - posRef.current.y) * Math.min(1, dt * 12);
      camera.position.copy(posRef.current);
      camera.rotation.y = yawRef.current;
      camera.rotation.x = pitchRef.current;

      // Advance shared wind shader uniform & subtly sway trunks/branches
      windUniforms.uTime.value = elapsed;
      for (let i = 0; i < windTrees.length; i++) {
        const wt = windTrees[i];
        wt.group.rotation.z = Math.sin(elapsed * 0.85 + wt.phase) * wt.amp;
        wt.group.rotation.x = Math.cos(elapsed * 0.65 + wt.phase * 1.3) * (wt.amp * 0.6);
      }

      // High-visibility hovering wand beacon, spinning astrolabe ring & rising turquoise sparkles
      if (worldWand.visible) {
        worldWand.position.y = 0.62 + Math.sin(elapsed * 2.2) * 0.09;
        worldWand.rotation.y = elapsed * 0.85;
        wandHaloRing.rotation.x = elapsed * 1.9;
        wandHaloRing.rotation.z = elapsed * 1.1;
        wandTipMat.emissiveIntensity = 1.45 + Math.sin(elapsed * 3.4) * 0.55;
        wandLight.intensity = 6.2 + Math.sin(elapsed * 3.2) * 1.8;
        const ghPulse = 1.0 + Math.sin(elapsed * 2.6) * 0.14;
        wandGroundHalo.scale.set(ghPulse, ghPulse, 1);
        (wandGroundHalo.material as THREE.MeshBasicMaterial).opacity = 0.36 + Math.sin(elapsed * 2.6) * 0.14;
        const wmArr = wandMoteGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < WAND_MOTE_COUNT; i++) {
          const cycle = (elapsed * 0.34 + i / WAND_MOTE_COUNT) % 1;
          const a = elapsed * 1.05 + i * 1.618;
          const rad = 0.16 + cycle * 0.42;
          wmArr[i * 3] = Math.cos(a) * rad;
          wmArr[i * 3 + 1] = 0.25 + cycle * 1.95;
          wmArr[i * 3 + 2] = Math.sin(a) * rad;
        }
        wandMoteGeo.attributes.position.needsUpdate = true;
      }
      if (heldWand.visible) {
        wandSwing = Math.max(0, wandSwing - dt * 2.4);
        heldWand.rotation.x = 0.35 + Math.sin(wandSwing * Math.PI) * -0.75 + Math.sin(elapsed * 2) * 0.04;
        heldWand.position.y = -0.34 + Math.sin(elapsed * 2.3) * 0.015;
        hHalo.rotation.z = elapsed * 2.6;
      }

      // Mega-bloom smooth growth animation
      const bloomTarget = localMegaBloom ? 1 : 0;
      bloomProgress += (bloomTarget - bloomProgress) * Math.min(1, dt * 2.2);
      if (bloomProgress > 0.01) {
        megaBloomGroup.visible = true;
        megaFlowers.forEach((mf) => mf.scale.setScalar(bloomProgress));
      } else {
        megaBloomGroup.visible = false;
      }

      // 180 Ambient rainbow butterflies fluttering freely over the flower carpet
      for (let i = 0; i < AMB_BF_COUNT; i++) {
        const bf = ambBfData[i];
        const a = bf.a + elapsed * bf.speed;
        const rad = bf.r + Math.sin(elapsed * 0.65 + bf.phase) * bf.wobbleR;
        const bx = Math.cos(a) * rad + Math.sin(elapsed * 1.1 + bf.phase) * 0.85;
        const bz = Math.sin(a) * rad + Math.cos(elapsed * 0.9 + bf.phase) * 0.85;
        const by = bf.baseY + Math.sin(elapsed * 1.8 + bf.phase) * bf.bobAmp;
        const dirSign = bf.speed >= 0 ? 1 : -1;

        _bfPivot.position.set(bx, by, bz);
        _bfPivot.rotation.set(
          Math.sin(elapsed * 1.8 + bf.phase) * 0.18,
          -a + (dirSign > 0 ? 0 : Math.PI),
          Math.cos(elapsed * 1.4 + bf.phase) * 0.22
        );
        _bfPivot.scale.setScalar(bf.scale);
        _bfPivot.updateMatrix();
        ambBody.setMatrixAt(i, _bfPivot.matrix);

        const flap = Math.sin(elapsed * bf.flapSpeed + bf.phase) * 0.92 + 0.18;
        _bfLocal.position.set(0, 0, 0);
        _bfLocal.rotation.set(0, 0, -flap);
        _bfLocal.scale.set(1, 1, 1);
        _bfLocal.updateMatrix();
        _bfMat.multiplyMatrices(_bfPivot.matrix, _bfLocal.matrix);
        ambWingL.setMatrixAt(i, _bfMat);

        _bfLocal.rotation.set(0, 0, flap);
        _bfLocal.updateMatrix();
        _bfMat.multiplyMatrices(_bfPivot.matrix, _bfLocal.matrix);
        ambWingR.setMatrixAt(i, _bfMat);
      }
      ambWingL.instanceMatrix.needsUpdate = true;
      ambWingR.instanceMatrix.needsUpdate = true;
      ambBody.instanceMatrix.needsUpdate = true;

      // Wand-exclusive crystal butterflies fluttering
      if (localButterflies) {
        butterflies.forEach((bf) => {
          const a = bf.a + elapsed * bf.speed;
          bf.pivot.position.set(
            Math.cos(a) * bf.r,
            bf.y + Math.sin(elapsed * 2.2 + bf.phase) * 0.72,
            Math.sin(a) * bf.r
          );
          bf.pivot.rotation.y = -a;
          const flap = Math.sin(elapsed * 13.5 + bf.phase) * 0.88 + 0.15;
          bf.wL.rotation.z = -flap;
          bf.wR.rotation.z = flap;
        });
      }

      // Articulated Astral Stag trotting gracefully along the flower shore with stardust trail
      if (localStag) {
        stagUniforms.uTime.value = elapsed;
        const sa = elapsed * 0.21;
        const sx = Math.cos(sa) * 18.8;
        const sz = Math.sin(sa) * 18.8;
        const groundY = terrainHeightAt(sx, sz);
        const stride = elapsed * 6.4;
        const bounce = Math.abs(Math.sin(stride)) * 0.14;
        stagGroup.position.set(sx, groundY + bounce * 0.35, sz);
        stagGroup.rotation.y = -sa;
        stagBodyPivot.position.y = 1.62 + bounce * 0.6;
        stagBodyPivot.rotation.x = Math.sin(stride * 2.0) * 0.032;

        // Articulated diagonal trot gait (front-L + rear-R in phase, natural knee/hock lift bend)
        stagLegs.forEach((leg, idx) => {
          const phase = idx === 0 || idx === 3 ? stride : stride + Math.PI;
          const swing = Math.sin(phase);
          const lift = Math.max(0, Math.cos(phase));
          leg.hip.rotation.x = swing * 0.38;
          leg.knee.rotation.x = leg.isFront ? lift * 0.56 : -lift * 0.44;
        });

        // Graceful head poise, ear twitch & flowing tail undulation
        stagHeadGroup.rotation.x = -0.04 + Math.sin(stride * 2.0 + 0.5) * 0.055;
        stagHeadGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.08;
        stagEars[0].rotation.x = -0.35 + Math.sin(elapsed * 3.8) * 0.08;
        stagEars[1].rotation.x = -0.35 + Math.cos(elapsed * 4.3) * 0.08;
        stagTailGroup.rotation.x = 0.16 + Math.sin(stride * 2.0 - 0.6) * 0.12;
        stagTailGroup.rotation.y = Math.sin(elapsed * 2.1) * 0.14;

        // Swirling starlight trail drifting behind the stag along its circular shore path
        const trArr = stagTrailGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < STAG_TRAIL_COUNT; i++) {
          const age = (i / STAG_TRAIL_COUNT);
          const trailA = sa - age * 0.34;
          const trR = 18.8 + Math.sin(elapsed * 2.4 + i * 0.7) * (0.28 + age * 0.55);
          const tx = Math.cos(trailA) * trR;
          const tz = Math.sin(trailA) * trR;
          trArr[i * 3] = tx;
          trArr[i * 3 + 1] = terrainHeightAt(tx, tz) + 0.35 + Math.sin(elapsed * 3.1 + i * 1.1) * 0.38 + age * 0.9;
          trArr[i * 3 + 2] = tz;
        }
        stagTrailGeo.attributes.position.needsUpdate = true;
      }

      // Constellation gentle pulse
      if (localConstell) {
        constellGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.28;
        cRing.rotation.z = elapsed * 0.4;
      }

      // Floating stratified monolith gently levitating (always aligned with its carved waterfall lip!)
      const islandY = ISLAND_BASE_Y + Math.sin(elapsed * 0.48) * 0.55;
      floatingIsland.position.y = islandY;
      floatingIsland.rotation.z = Math.sin(elapsed * 0.34) * 0.012;
      floatingIsland.rotation.x = Math.cos(elapsed * 0.29) * 0.008;

      // Orbiting eroded satellite rock fragments
      satRocks.forEach((sr) => {
        const a = sr.angle + elapsed * sr.speed;
        sr.mesh.position.set(
          Math.cos(a) * sr.radius,
          sr.baseY + Math.sin(elapsed * 0.9 + sr.phase) * 0.48,
          Math.sin(a) * sr.radius * 0.88
        );
        sr.mesh.rotation.x += dt * sr.spinX;
        sr.mesh.rotation.y += dt * sr.spinY;
      });

      // Keep curved waterfall crest mathematically locked to monolith spillway lip
      const curWfHeight = Math.max(12, islandY + 1.4);
      const wfScaleY = curWfHeight / WF_HEIGHT;
      waterfallMesh.scale.y = wfScaleY;
      waterfallInner.scale.y = wfScaleY;
      waterfallUniforms.uTime.value = elapsed;
      lipFoamMat.opacity = 0.62 + Math.sin(elapsed * 4.8) * 0.12;
      (plungeFoamDisc.material as THREE.MeshBasicMaterial).opacity = 0.68 + Math.sin(elapsed * 3.7) * 0.1;
      const pScale = 1.0 + Math.sin(elapsed * 3.1) * 0.08;
      plungeFoamDisc.scale.set(pScale, pScale, 1);

      // Expanding concentric plunge-pool surface foam ripples
      wfRippleRings.forEach((ring, rIdx) => {
        const rp = (elapsed * 0.42 + rIdx / wfRippleRings.length) % 1;
        ring.scale.setScalar(0.85 + rp * 2.15);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - rp) * (1 - rp) * 0.48;
      });

      // Parabolic falling spray droplets matching the curved waterfall trajectory
      const wfArr = wfGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < WF_COUNT; i++) {
        wfPhase[i] = (wfPhase[i] + dt * wfSpd[i]) % 1;
        const t = wfPhase[i]; // 0 = crest, 1 = plunge
        const y = (1 - t) * curWfHeight;
        const z = WF_LIP_Z + WF_ARCH_Z * Math.sin(Math.pow(t, 0.58) * Math.PI * 0.5) + Math.sin(i * 1.9 + elapsed * 3) * 0.18;
        const w = THREE.MathUtils.lerp(3.2, 5.4, Math.pow(t, 0.88));
        wfArr[i * 3] = wfXOff[i] * w;
        wfArr[i * 3 + 1] = y;
        wfArr[i * 3 + 2] = z;
      }
      wfGeo.attributes.position.needsUpdate = true;

      // Rising wispy mist cloud plumes blooming upward from the plunge pool
      const mistArr = wfMistGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < MIST_COUNT; i++) {
        wfMistPhase[i] = (wfMistPhase[i] + dt * (0.14 + (i % 5) * 0.02)) % 1;
        const mp = wfMistPhase[i];
        const a = wfMistAng[i] + elapsed * 0.08;
        const r = 0.8 + mp * 5.2;
        mistArr[i * 3] = Math.cos(a) * r;
        mistArr[i * 3 + 1] = 0.35 + mp * 4.8 + Math.sin(elapsed * 0.9 + i) * 0.25;
        mistArr[i * 3 + 2] = plungeZ + Math.sin(a) * r * 0.72;
      }
      wfMistGeo.attributes.position.needsUpdate = true;

      // Graceful avian wingbeats, banking & tail plume undulation
      const ra = elapsed * 0.22;
      skyRay.position.set(Math.sin(ra) * 34, 24 + Math.sin(ra * 2) * 3.5, -16 + Math.sin(ra * 2) * 16);
      skyRay.rotation.y = Math.atan2(Math.cos(ra) * 34, Math.cos(ra * 2) * 32);
      skyRay.rotation.z = Math.cos(ra) * -0.18;
      wingL.rotation.z = Math.sin(elapsed * 2.5) * 0.34 + 0.08;
      wingR.rotation.z = -Math.sin(elapsed * 2.5) * 0.34 - 0.08;
      tailPlumes.forEach((tp, idx) => {
        tp.rotation.x = Math.sin(elapsed * 3.1 + idx * 0.7) * 0.09;
      });

      // Rhythmic radial bell pulsing & sinuous tentacle drift on realistic jellyfish
      jellyfishes.forEach((jf) => {
        const pulse = Math.sin(elapsed * 2.2 + jf.phase);
        const bellBase = 1.0;
        jf.bell.scale.set(bellBase + pulse * 0.09, bellBase - pulse * 0.08, bellBase + pulse * 0.09);
        jf.group.position.y = jf.baseY + Math.sin(elapsed * 1.05 + jf.phase) * 1.4;
        jf.tentacles.rotation.y = Math.sin(elapsed * 0.65 + jf.phase) * 0.16;
        jf.tentacles.rotation.z = Math.cos(elapsed * 0.8 + jf.phase) * 0.06;
      });

      const ba = elapsed * 0.16;
      swanBoat.position.set(Math.cos(ba) * 10.6, 0.22, Math.sin(ba) * 10.6);
      swanBoat.rotation.y = -ba;

      runeBoost = Math.max(0, runeBoost - dt * 0.8);
      runeDisc.rotation.z += dt * (0.25 + runeBoost * 0.55);
      megaliths.forEach((m) => {
        m.mesh.position.y = m.baseY + Math.sin(elapsed * 1.2 + m.phase) * 0.55 + runeBoost * 0.8;
      });

      // Animated Botanical Moon-Arch Return Portal + AUTOMATIC walk-through teleportation!
      rpVortexUniforms.uTime.value = elapsed;
      rpDisc.rotation.z = elapsed * 0.18;
      gateCrown.rotation.y = elapsed * 0.72;
      gateCrown.rotation.x = Math.sin(elapsed * 0.9) * 0.25;
      gateCrownStar.rotation.y = -elapsed * 1.4;
      rpPortalLight.intensity = 7.8 + Math.sin(elapsed * 2.8) * 1.6;
      if (!portalAutoTriggered && elapsed > 1.2) {
        const dpX = posRef.current.x - RETURN_PORTAL_POS.x;
        const dpZ = posRef.current.z - RETURN_PORTAL_POS.z;
        if (Math.hypot(dpX, dpZ) < 2.25) {
          portalAutoTriggered = true;
          navRef.current.playSound('ok');
          navRef.current.quip('✨ Traversée de l’Arche de Luméris : retour au Sanctuaire Quantique !');
          navRef.current.navigatePlanet('titan_ai');
        }
      }
      fountainHeart.rotation.y = elapsed * 0.85;
      fountainHeart.position.y = 3.6 + Math.sin(elapsed * 1.9) * 0.24;

      fountainSurge = Math.max(0, fountainSurge - dt * 0.65);
      const jetArr = jetGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < JET_COUNT; i++) {
        const p = (jetPhase[i] + elapsed * (0.65 + fountainSurge * 0.28)) % 1;
        const a = jetAngle[i] + elapsed * 0.3;
        const r = p * (1.35 + fountainSurge * 0.4);
        const h = 2.8 + 4 * p * (1 - p) * (1.2 + fountainSurge * 1.2) - p * 1.65;
        jetArr[i * 3] = Math.cos(a) * r;
        jetArr[i * 3 + 1] = h;
        jetArr[i * 3 + 2] = Math.sin(a) * r;
      }
      jetGeo.attributes.position.needsUpdate = true;

      heroStarMat.opacity = 0.72 + Math.sin(elapsed * 2.4) * 0.16;
      starPoints.rotation.y = elapsed * 0.0025;
      heroStars.rotation.y = elapsed * 0.0025;
      auroraTex.offset.x = (elapsed * 0.012) % 1;
      auroraMeshes.forEach((m, i) => {
        m.rotation.y += dt * (0.018 + i * 0.008) * (i % 2 === 0 ? 1 : -1);
        m.position.y = 52 + i * 10 + Math.sin(elapsed * 0.42 + i * 1.5) * 2.2;
      });

      const fArr = ffGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < FIREFLY_COUNT; i++) {
        fArr[i * 3] = ffBase[i * 3] + Math.sin(elapsed * 0.7 + i) * 0.85;
        fArr[i * 3 + 1] = ffBase[i * 3 + 1] + Math.cos(elapsed * 1.1 + i * 0.7) * 0.65;
        fArr[i * 3 + 2] = ffBase[i * 3 + 2] + Math.sin(elapsed * 0.6 + i * 1.3) * 0.85;
      }
      ffGeo.attributes.position.needsUpdate = true;

      // Drifting diagonal wind-blown pink sakura petals
      const pArr = petalGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < PETAL_COUNT; i++) {
        const sd = petalSeeds[i];
        pArr[i * 3] += (1.15 + Math.sin(elapsed * 0.9 + sd) * 0.45) * dt;
        pArr[i * 3 + 1] -= (0.48 + Math.cos(elapsed * 1.1 + sd) * 0.14) * dt;
        pArr[i * 3 + 2] += (0.58 + Math.cos(elapsed * 0.7 + sd) * 0.32) * dt;
        if (pArr[i * 3 + 1] < 0.35 || pArr[i * 3] > 48 || pArr[i * 3 + 2] > 48) {
          pArr[i * 3] = -46 + ((i * 19.7) % 82);
          pArr[i * 3 + 1] = 14 + (i % 7) * 1.1;
          pArr[i * 3 + 2] = -46 + ((i * 23.3) % 82);
        }
      }
      petalGeo.attributes.position.needsUpdate = true;

      // Slow-drifting low valley mist ribbons
      for (let i = 0; i < mistRibbons.length; i++) {
        const mr = mistRibbons[i];
        mr.mesh.position.x = mr.baseX + Math.sin(elapsed * mr.speed + mr.phase) * 4.5;
        mr.mesh.position.z = mr.baseZ + Math.cos(elapsed * mr.speed * 0.7 + mr.phase) * 2.8;
      }

      lanternPool.forEach((l) => {
        if (!l.active) return;
        l.age += dt;
        l.mesh.position.x += l.vx * dt + Math.sin(elapsed * 1.2 + l.age) * 0.015;
        l.mesh.position.y += l.vy * dt;
        l.mesh.position.z += l.vz * dt;
        if (l.age > 26 || l.mesh.position.y > 54) {
          l.active = false;
          l.mesh.visible = false;
        }
      });

      heartPool.forEach((h) => {
        if (!h.active) return;
        h.age += dt;
        const a = h.angle + h.age * 2.3;
        const r = h.r + h.age * 0.7;
        h.mesh.position.set(Math.cos(a) * r, 1.4 + h.age * h.vy, Math.sin(a) * r);
        h.mesh.rotation.y = -a + Math.PI * 0.5;
        if (h.age > 5.8) {
          h.active = false;
          h.mesh.visible = false;
        }
      });

      harpRings.forEach((r) => {
        if (!r.active) return;
        r.age += dt;
        if (r.age < 0) return;
        r.mesh.scale.setScalar(1 + r.age * 6.0);
        r.mat.opacity = Math.max(0, 0.78 * (1 - r.age / 2.2));
        if (r.age >= 2.2) {
          r.active = false;
          r.mat.opacity = 0;
        }
      });

      meteorPool.forEach((m) => {
        if (!m.active) return;
        m.life -= dt;
        m.mesh.position.x += m.vx * dt;
        m.mesh.position.y += m.vy * dt;
        m.mesh.position.z += m.vz * dt;
        if (m.life <= 0) {
          m.active = false;
          m.mesh.visible = false;
        }
      });

      renderer.render(scene, camera);
      if (swGL) {
        scheduleSoftwareFrame(renderer, animate, swTimerRef);
      } else {
        rafId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (swTimerRef.current) window.clearTimeout(swTimerRef.current);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      envTex.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [showBanner]);

  return (
    <div className="space-y-3">
      <div
        ref={viewportRef}
        className="relative game-viewport w-full overflow-hidden rounded-2xl border border-pink-400/35 bg-[#120820] shadow-2xl touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div ref={mountRef} className="h-full w-full touch-none" />

        {contextLost && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#120820]/95 p-6 text-center">
            <div className="max-w-sm rounded-xl border border-pink-400/40 bg-[#1f1033] p-5 text-sm text-pink-100">
              Contexte WebGL temporairement interrompu. Reprise en cours…
            </div>
          </div>
        )}

        {/* Top bar + stacked title badge */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 sm:inset-x-3 sm:top-3 z-20 flex flex-col gap-2 pr-12">
          <div className="flex flex-wrap items-start justify-between gap-1.5 sm:gap-2">
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={goTitanAi}
                className="inline-flex min-h-[38px] sm:min-h-0 items-center gap-1.5 rounded-lg border border-cyan-400/55 bg-[#0d1f36]/92 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-cyan-200 hover:bg-[#163458] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sanctuaire IA (Titan)</span>
                <span className="sm:hidden">Titan IA</span>
              </button>
              <button
                type="button"
                onClick={() => navigatePlanet('solar')}
                className="inline-flex min-h-[38px] sm:min-h-0 items-center gap-1.5 rounded-lg border border-pink-400/40 bg-[#2a133d]/90 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-pink-100 hover:bg-[#3f1c59] cursor-pointer"
              >
                <span className="hidden sm:inline">Système solaire</span>
                <span className="sm:hidden">Système</span>
              </button>
              {hasWand && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300/60 bg-emerald-600/30 px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-emerald-100">
                  <Wand2 className="h-3.5 w-3.5 text-amber-200" />
                  Baguette
                </span>
              )}
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoPanorama((v) => !v)}
                title="Panorama 360° automatique"
                className={`inline-flex min-h-[36px] sm:min-h-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                  autoPanorama
                    ? 'border-amber-300 bg-amber-500/30 text-amber-100'
                    : 'border-pink-300/35 bg-[#221033]/90 text-pink-200 hover:bg-[#381b52]'
                }`}
              >
                <Orbit className="h-3.5 w-3.5" />
                360°
              </button>
              <button
                type="button"
                onClick={resetCamera}
                title="Recentrer la vue"
                className="flex h-9 w-9 sm:h-auto sm:w-auto items-center justify-center rounded-lg border border-pink-300/35 bg-[#221033]/90 p-1.5 text-pink-200 hover:bg-[#381b52] cursor-pointer"
              >
                <Camera className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setHudOpen((v) => !v)}
                title="Afficher / masquer l'interface (H)"
                className="flex h-9 w-9 sm:h-auto sm:w-auto items-center justify-center rounded-lg border border-pink-300/35 bg-[#221033]/90 p-1.5 text-pink-200 hover:bg-[#381b52] cursor-pointer"
              >
                {hudOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {hudOpen && (
            <div className="pointer-events-none hidden sm:block max-w-xs rounded-xl border border-pink-300/30 bg-[#1e0d30]/88 px-3.5 py-2.5 text-pink-50 shadow-lg">
              <div className="flex items-center gap-1.5 text-sm font-bold tracking-wide text-pink-200">
                <Flower2 className="h-4 w-4 text-pink-300" />
                Luméris · Vallée des Mille Fleurs
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-pink-100/80">
                Aurore : <span className="font-semibold text-amber-200">{AURORA_PALETTES[auroraIdx].name}</span>
                {lanternCount > 0 ? ` · ${lanternCount} lanternes` : ''}
                {wishCount > 0 ? ` · ${wishCount} vœux` : ''}
                {!hasWand ? ' · Un artefact ancien est caché dans la vallée…' : ' · 5 sortilèges secrets débloqués !'}
              </p>
            </div>
          )}
        </div>

        {/* Hover label */}
        {hoverLabel && (
          <div className="pointer-events-none absolute left-1/2 top-16 z-30 -translate-x-1/2 rounded-full border border-pink-300/60 bg-[#2b1042]/95 px-3.5 py-1 text-xs font-semibold text-amber-100 shadow-lg">
            {hoverLabel}
          </div>
        )}

        {/* Magical banner */}
        {magicBanner && (
          <div className="pointer-events-none absolute inset-x-4 bottom-32 z-20 flex justify-center sm:bottom-28">
            <div className="max-w-xl rounded-xl border border-pink-300/45 bg-[#231036]/92 px-4 py-2 text-center text-xs font-medium text-pink-100 shadow-xl">
              {magicBanner}
            </div>
          </div>
        )}

        {/* Collapsible Dual-tier Magical Action Dock (hidden by default for unobstructed 360° view!) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-2.5 sm:bottom-3 z-20 flex flex-col items-center px-3">
          <button
            type="button"
            onClick={() => setHudOpen((v) => !v)}
            className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-md border border-pink-300/40 bg-[#1b0c2e]/92 px-3 py-1 text-[11px] font-medium text-pink-100 hover:bg-[#2d144d] cursor-pointer whitespace-nowrap shadow-lg"
          >
            {hudOpen ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            {hudOpen ? 'Masquer le pupitre' : 'Sortilèges & magie'}
          </button>

          {hudOpen && (
            <div className="pointer-events-auto flex max-w-[calc(100%-20px)] flex-col items-center gap-1.5 rounded-2xl border border-pink-300/35 bg-[#1b0c2e]/92 px-2.5 py-2 shadow-2xl">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => magicApiRef.current.launchLanterns()}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300/50 bg-amber-500/20 px-2 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/35 cursor-pointer"
                >
                  <Flame className="h-3 w-3 text-amber-300" />
                  Lanternes
                </button>
                <button
                  type="button"
                  onClick={() => magicApiRef.current.playHarp()}
                  className="inline-flex items-center gap-1 rounded-lg border border-yellow-300/50 bg-yellow-500/20 px-2 py-1 text-[11px] font-semibold text-yellow-100 hover:bg-yellow-500/35 cursor-pointer"
                >
                  <Music className="h-3 w-3 text-yellow-300" />
                  Harpe
                </button>
                <button
                  type="button"
                  onClick={() => magicApiRef.current.burstHearts()}
                  className="inline-flex items-center gap-1 rounded-lg border border-pink-300/50 bg-pink-500/25 px-2 py-1 text-[11px] font-semibold text-pink-100 hover:bg-pink-500/40 cursor-pointer"
                >
                  <Heart className="h-3 w-3 text-pink-300" />
                  Cœurs
                </button>
                <button
                  type="button"
                  onClick={() => magicApiRef.current.cycleAurora()}
                  className="inline-flex items-center gap-1 rounded-lg border border-violet-300/50 bg-violet-500/25 px-2 py-1 text-[11px] font-semibold text-violet-100 hover:bg-violet-500/40 cursor-pointer"
                >
                  <SunMedium className="h-3 w-3 text-violet-300" />
                  Aurore
                </button>
                <button
                  type="button"
                  onClick={() => magicApiRef.current.triggerMeteorShower()}
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-300/50 bg-sky-500/25 px-2 py-1 text-[11px] font-semibold text-sky-100 hover:bg-sky-500/40 cursor-pointer"
                >
                  <Stars className="h-3 w-3 text-sky-300" />
                  Étoiles
                </button>
                <button
                  type="button"
                  onClick={() => magicApiRef.current.makeWish()}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-300/55 bg-rose-500/25 px-2 py-1 text-[11px] font-semibold text-rose-100 hover:bg-rose-500/40 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3 text-rose-300" />
                  Vœu
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5 border-t border-pink-300/20 pt-1.5">
                <span className="inline-flex items-center gap-1 px-1 text-[10px] font-bold uppercase tracking-wider text-amber-200/90">
                  {hasWand ? <Wand2 className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                  Baguette :
                </span>
                {[
                  { label: '🌈 Arc-en-Ciel', active: rainbowActive, fn: () => magicApiRef.current.castRainbow() },
                  { label: '🦋 Papillons', active: butterfliesActive, fn: () => magicApiRef.current.castButterflies() },
                  { label: '🌸 Mega-Fleurs', active: megaBloomActive, fn: () => magicApiRef.current.castMegaBloom() },
                  { label: '🦄 Cerf Astral', active: stagActive, fn: () => magicApiRef.current.castAstralStag() },
                  { label: '💫 Constellation', active: constellationActive, fn: () => magicApiRef.current.castConstellation() },
                ].map((sp) => (
                  <button
                    key={sp.label}
                    type="button"
                    onClick={sp.fn}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                      !hasWand
                        ? 'border-slate-500/50 bg-slate-800/70 text-slate-300/80 hover:border-amber-300/60'
                        : sp.active
                          ? 'border-amber-300 bg-amber-500/35 text-amber-100'
                          : 'border-fuchsia-300/50 bg-fuchsia-500/25 text-fuchsia-100 hover:bg-fuchsia-500/40'
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <TouchDPad onHold={holdKey} />
      </div>
    </div>
  );
}
