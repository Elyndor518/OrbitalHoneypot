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
const HIDDEN_WAND_POS = new THREE.Vector3(27.85, 0, -0.55);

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
    fog: 0x261433,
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
    const strata = Math.sin(v.y * 6.5 + seed) * 0.045;
    const disp = 0.84 + n1 * 0.28 + n2 + strata;
    v.multiplyScalar(disp);

    // Subtle angular stone cleavage flattening
    for (let p = 0; p < planes.length; p++) {
      const d = v.dot(planes[p]);
      const cut = radius * (0.76 + (p % 2) * 0.12);
      if (d > cut) {
        v.addScaledVector(planes[p], (cut - d) * 0.62);
      }
    }
    // Gently flattened underside so boulders sit solidly rooted in earth
    if (v.y < -radius * 0.45) {
      v.y = -radius * 0.45 + (v.y + radius * 0.45) * 0.22;
    }

    pos.setXYZ(i, v.x, v.y, v.z);

    // Natural per-vertex weathering: dark damp base, slate-grey sides, mossy/lichen upper ledges
    const hNorm = THREE.MathUtils.clamp((v.y / radius + 0.55) / 1.35, 0, 1);
    if (hNorm > 0.72) {
      const m = (hNorm - 0.72) / 0.28;
      cTmp.setRGB(
        THREE.MathUtils.lerp(0.76, 0.56, m),
        THREE.MathUtils.lerp(0.78, 0.78, m),
        THREE.MathUtils.lerp(0.82, 0.64, m)
      );
    } else {
      cTmp.setRGB(
        THREE.MathUtils.lerp(0.42, 0.78, hNorm),
        THREE.MathUtils.lerp(0.44, 0.80, hNorm),
        THREE.MathUtils.lerp(0.50, 0.84, hNorm)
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

      // Broad rounded ridge buttresses + subtle glacial valleys (no harsh jagged triangles)
      const lobeA = Math.sin(theta * ridgeCountA + seed * 1.4) * 0.17;
      const lobeB = Math.cos(theta * ridgeCountB - seed * 0.9) * 0.095;
      const lobeC = Math.sin(theta * 2.0 + seed * 2.3) * 0.14;
      const gullyWave = Math.sin(theta * (ridgeCountB + 2) + t * 1.4 + seed) * 0.04;
      const ridgeStrength = THREE.MathUtils.smoothstep(t, 0.0, 0.25) * (1 - t * 0.52);
      const radMod = 1.0 + (lobeA + lobeB + lobeC + gullyWave) * ridgeStrength;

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

  // Slope + elevation biome coloring: alpine meadow base -> cool granite rock -> luminous snow-capped summit
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const normAttr = geo.attributes.normal as THREE.BufferAttribute;
  const cols = new Float32Array(posAttr.count * 3);
  const cMeadow = new THREE.Color(0x3a643d);
  const cSlate = new THREE.Color(0x5d6775);
  const cGranite = new THREE.Color(0x7c8594);
  const cSnowShade = new THREE.Color(0xc5d8f0);
  const cSnowPure = new THREE.Color(0xf4f8ff);
  const cTmp = new THREE.Color();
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
    const slopeOffset = (ny - 0.55) * 0.22; // snow clings naturally to flatter ledges
    const snowStart = 0.50 + snowLineWave - slopeOffset;

    if (yNorm < 0.24) {
      const f = THREE.MathUtils.smoothstep(yNorm, 0.03, 0.24);
      cTmp.copy(cMeadow).lerp(cSlate, f);
    } else {
      const rockMix = THREE.MathUtils.smoothstep(yNorm, 0.24, 0.56);
      cTmp.copy(cSlate).lerp(cGranite, rockMix * 0.75 + Math.sin(theta * 5 + vy * 0.15) * 0.12);
    }

    // Smooth snow blending crowning upper half of mountain down into glacial gullies
    const snowBlend = THREE.MathUtils.smoothstep(yNorm, snowStart - 0.09, snowStart + 0.07);
    const sunMix = THREE.MathUtils.smoothstep(ny, 0.35, 0.92);
    cSnow.copy(cSnowShade).lerp(cSnowPure, 0.4 + sunMix * 0.6);
    cTmp.lerp(cSnow, snowBlend);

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
    const baseR = 0.045 + (i % 3) * 0.025;
    const dx = Math.cos(a) * baseR;
    const dz = Math.sin(a) * baseR;
    const ox = -Math.sin(a) * 0.042;
    const oz = Math.cos(a) * 0.042;
    const midX = Math.cos(a) * (baseR + 0.075);
    const midZ = Math.sin(a) * (baseR + 0.075);
    const tipX = Math.cos(a + 0.14) * (baseR + 0.18);
    const tipZ = Math.sin(a + 0.14) * (baseR + 0.18);
    const h = 0.34 + (i % 3) * 0.095;
    // Two-segment gently arched blade tapering smoothly to a tip
    positions.push(
      dx - ox, 0, dz - oz,
      dx + ox, 0, dz + oz,
      midX - ox * 0.62, h * 0.56, midZ - oz * 0.62,
      midX + ox * 0.62, h * 0.56, midZ + oz * 0.62,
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
  ctx.fillStyle = '#28582d';
  ctx.fillRect(0, 0, 1024, 1024);

  const b = document.createElement('canvas');
  b.width = 512;
  b.height = 512;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#7e7e7e';
  bctx.fillRect(0, 0, 512, 512);

  // Soft natural layered meadow turf: spring emerald, warm sunlit clover, rich mossy depths
  for (let i = 0; i < 1100; i++) {
    const x = (i * 193 + (i % 7) * 29) % 1024;
    const y = (i * 313 + (i % 11) * 19) % 1024;
    const r = 20 + (i % 7) * 14;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const col =
      i % 4 === 0
        ? 'rgba(54,126,56,0.44)'
        : i % 4 === 1
          ? 'rgba(84,152,66,0.34)'
          : i % 4 === 2
            ? 'rgba(116,158,64,0.22)'
            : 'rgba(30,72,38,0.46)';
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    const bx = x * 0.5;
    const by = y * 0.5;
    const bg = bctx.createRadialGradient(bx, by, 1, bx, by, r * 0.35);
    bg.addColorStop(0, i % 2 === 0 ? 'rgba(210,210,210,0.30)' : 'rgba(58,58,58,0.30)');
    bg.addColorStop(1, 'rgba(128,128,128,0)');
    bctx.fillStyle = bg;
    bctx.fillRect(bx - r * 0.35, by - r * 0.35, r * 0.7, r * 0.7);
  }

  // Fine painted meadow grass blade strokes for realistic botanical turf detail
  ctx.lineCap = 'round';
  bctx.lineCap = 'round';
  for (let i = 0; i < 3600; i++) {
    const gx = (i * 139 + (i % 19) * 17) % 1024;
    const gy = (i * 251 + (i % 23) * 13) % 1024;
    const ang = -Math.PI / 2 + Math.sin(i * 1.7) * 0.55;
    const len = 6 + (i % 6) * 2.1;
    const ex = gx + Math.cos(ang) * len;
    const ey = gy + Math.sin(ang) * len;
    ctx.strokeStyle =
      i % 3 === 0
        ? 'rgba(82,154,68,0.52)'
        : i % 3 === 1
          ? 'rgba(42,104,48,0.54)'
          : 'rgba(130,176,78,0.36)';
    ctx.lineWidth = 1.2 + (i % 2) * 0.7;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    if (i % 2 === 0) {
      bctx.strokeStyle = i % 4 === 0 ? 'rgba(205,205,205,0.42)' : 'rgba(88,88,88,0.35)';
      bctx.lineWidth = 1;
      bctx.beginPath();
      bctx.moveTo(gx * 0.5, gy * 0.5);
      bctx.lineTo(ex * 0.5, ey * 0.5);
      bctx.stroke();
    }
  }

  // Delicate multi-petal wildflower meadow blooms (daisies, buttercups, pink cosmos, lavender, cornflowers)
  const bloomCols = [
    { petal: 'rgba(255,248,236,0.92)', center: 'rgba(235,190,62,0.95)' }, // white daisy
    { petal: 'rgba(255,152,196,0.90)', center: 'rgba(248,214,96,0.92)' }, // pink cosmos
    { petal: 'rgba(255,222,88,0.90)', center: 'rgba(196,128,34,0.92)' },  // buttercup
    { petal: 'rgba(198,162,250,0.88)', center: 'rgba(245,228,150,0.88)' }, // lavender
    { petal: 'rgba(138,196,255,0.88)', center: 'rgba(242,232,168,0.88)' }, // cornflower
    { petal: 'rgba(255,138,128,0.86)', center: 'rgba(82,42,32,0.88)' },    // soft poppy
  ];
  for (let i = 0; i < 3200; i++) {
    const px = (i * 157 + (i % 13) * 31) % 1024;
    const py = (i * 271 + (i % 17) * 23) % 1024;
    const pal = bloomCols[i % bloomCols.length];
    const petalR = 1.6 + (i % 4) * 0.55;
    const distR = petalR * 1.15;
    const petals = i % 3 === 0 ? 5 : 4;
    ctx.fillStyle = pal.petal;
    for (let p = 0; p < petals; p++) {
      const a = (p / petals) * Math.PI * 2 + (i % 7) * 0.4;
      ctx.beginPath();
      ctx.arc(px + Math.cos(a) * distR, py + Math.sin(a) * distR, petalR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = pal.center;
    ctx.beginPath();
    ctx.arc(px, py, petalR * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(34, 34);
  map.colorSpace = THREE.SRGBColorSpace;

  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(34, 34);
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
    renderer.toneMappingExposure = 1.24;
    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.cursor = 'grab';

    const scene = new THREE.Scene();
    const initialPal = AURORA_PALETTES[0];
    const fog = new THREE.FogExp2(initialPal.fog, 0.0033);
    scene.fog = fog;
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

    // Lighting
    scene.add(new THREE.HemisphereLight(0xffd4eb, 0x263252, 1.55));
    const keyLight = new THREE.DirectionalLight(0xffe1f0, 1.85);
    keyLight.position.set(-34, 48, -42);
    scene.add(keyLight);
    const fountainLight = new THREE.PointLight(0xffa7dc, 10, 34, 1.4);
    fountainLight.position.set(0, 3.8, 0);
    scene.add(fountainLight);
    const harpLight = new THREE.PointLight(0xffd27d, 5.5, 18, 1.5);
    harpLight.position.set(-10.5, 2.8, 16.5);
    scene.add(harpLight);
    const lanternLight = new THREE.PointLight(0xffb454, 5.2, 18, 1.5);
    lanternLight.position.set(10.5, 2.8, 16.5);
    scene.add(lanternLight);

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
      new THREE.MeshStandardMaterial({ color: 0x34783a, roughness: 0.80, metalness: 0.03 })
    );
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
    for (let i = 0; i < tPos.count; i++) {
      const vx = tPos.getX(i);
      const vz = tPos.getZ(i);
      const vy = terrainHeightAt(vx, vz);
      tPos.setY(i, vy);
      const dist = Math.hypot(vx, vz);
      if (dist < LAGOON_RADIUS + 2.2) {
        // Soft damp pebble/sand shoreline shelf
        _tColor.copy(_cShore);
      } else if (vy < 4.5) {
        // Lush sunlit spring-green floral prairie
        const f = THREE.MathUtils.clamp((vy - 0.25) / 4.25, 0, 1);
        _tColor.copy(_cMeadowLow).lerp(_cMeadowSun, f);
      } else if (vy < 12.5) {
        // Soft rolling green meadow uplands transitioning toward alpine foothills
        const f = THREE.MathUtils.clamp((vy - 4.5) / 8.0, 0, 1);
        _tColor.copy(_cMeadowSun).lerp(_cUpland, f);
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
            bumpScale: 0.28,
            vertexColors: true,
            roughness: 0.95,
            metalness: 0.02,
          })
        )
      )
    );

    // ===== VAST LIVING PRAIRIE CARPET: 8,400 REALISTIC 6-PETAL 3D FLOWERS + 5,800 ARCHED GRASS TUFTS =====
    const flowerPalettes = [
      { color: 0xff8dc2, emissive: 0x8a1f58, count: 1850 }, // pink cosmos
      { color: 0xc9a3ff, emissive: 0x522186, count: 1550 }, // wild lavender
      { color: 0xffdf6d, emissive: 0x8a5308, count: 1500 }, // golden buttercup
      { color: 0x8cc8ff, emissive: 0x165a96, count: 1250 }, // sky cornflower
      { color: 0xfffaf2, emissive: 0x5f6b76, count: 1350 }, // white meadow daisy
      { color: 0xff8e7a, emissive: 0x7c2d1e, count: 900 },  // coral poppy
    ];
    const blossomGeo = track(createCuppedFlowerGeometry());
    const stamenGeo = track(new THREE.SphereGeometry(0.068, 6, 5));
    const stemGeo = track(new THREE.CylinderGeometry(0.017, 0.026, 0.44, 5));
    const leafBladeGeo = track(new THREE.SphereGeometry(0.095, 5, 4));
    const grassGeo = track(createGrassTuftGeometry());
    const grassMat = track(
      new THREE.MeshStandardMaterial({ color: 0x3b8a3f, roughness: 0.88, metalness: 0.02, side: THREE.DoubleSide })
    );
    const totalFlowers = flowerPalettes.reduce((acc, p) => acc + p.count, 0);
    const stemInst = new THREE.InstancedMesh(stemGeo, stemMat, totalFlowers);
    const stamenInst = new THREE.InstancedMesh(stamenGeo, goldGlowMat, totalFlowers);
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
      const fInst = new THREE.InstancedMesh(blossomGeo, fMat, fp.count);
      const tint = new THREE.Color();
      for (let i = 0; i < fp.count; i++) {
        const seed = pIdx * 2300 + i;
        // Organic botanical sweeping meadow drifts covering the entire prairie & foothills
        const baseA = (seed * 2.399963) % (Math.PI * 2);
        const driftWave = Math.sin(baseA * 4 + pIdx * 1.15) * 0.24;
        const a = baseA + driftWave;
        const u = ((seed * 0.6180339887) % 1 + 1) % 1;
        // Bias rich density across walkable prairie & sweeping gently out onto the rolling hillsides
        const r = LAGOON_RADIUS + 0.55 + Math.pow(u, 0.72) * 63;
        let fx = Math.cos(a) * r;
        let fz = Math.sin(a) * r;
        // Keep only the narrow stone slab avenue unobstructed
        if (Math.abs(fx) < 1.5 && fz > 15 && fz < 33) fx += fx < 0 ? -1.85 : 1.85;
        const fy = terrainHeightAt(fx, fz);
        const sc = 0.72 + ((seed * 13) % 13) * 0.082;
        const tiltX = Math.sin(seed * 1.7) * 0.18;
        const tiltZ = Math.cos(seed * 2.1) * 0.18;

        dummy.position.set(fx, fy + 0.2 * sc, fz);
        dummy.scale.set(sc, sc, sc);
        dummy.rotation.set(tiltX, seed * 0.6, tiltZ);
        dummy.updateMatrix();
        stemInst.setMatrixAt(stemIdx, dummy.matrix);

        dummy.position.set(fx + 0.05 * sc, fy + 0.11 * sc, fz);
        dummy.scale.set(sc * 1.7, sc * 0.35, sc * 0.76);
        dummy.rotation.set(0.24, seed * 1.1, 0.42);
        dummy.updateMatrix();
        leafInst.setMatrixAt(stemIdx, dummy.matrix);

        dummy.position.set(fx, fy + 0.43 * sc, fz);
        dummy.scale.set(sc * 1.28, sc * 1.18, sc * 1.28);
        dummy.rotation.set(tiltX, seed * 0.9, tiltZ);
        dummy.updateMatrix();
        fInst.setMatrixAt(i, dummy.matrix);

        tint.setHex(fp.color).offsetHSL(((seed % 7) - 3) * 0.012, 0, ((seed % 5) - 2) * 0.028);
        fInst.setColorAt(i, tint);

        dummy.position.set(fx, fy + 0.47 * sc, fz);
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
    const GRASS_COUNT = 5800;
    const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, GRASS_COUNT);
    const gTint = new THREE.Color();
    for (let i = 0; i < GRASS_COUNT; i++) {
      const a = (i * 2.399963) % (Math.PI * 2);
      const u = ((i * 0.381966) % 1 + 1) % 1;
      const r = LAGOON_RADIUS + 0.65 + Math.pow(u, 0.74) * 66;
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
        bumpScale: 0.52,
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

    // ===== 1. DISCREETLY HIDDEN MAGIC WAND (tucked among mossy rocks behind the Heart-Tree!) =====
    const hwY = terrainHeightAt(HIDDEN_WAND_POS.x, HIDDEN_WAND_POS.z);
    const hideNook = new THREE.Group();
    hideNook.position.set(HIDDEN_WAND_POS.x, hwY, HIDDEN_WAND_POS.z);
    // Two small weathered stones forming a natural mossy cleft in the flower bed
    const nookStoneA = new THREE.Mesh(cragGeos[0], mossyRockMat);
    nookStoneA.scale.set(0.55, 0.32, 0.48);
    nookStoneA.position.set(0.36, 0.12, -0.22);
    const nookStoneB = new THREE.Mesh(cragGeos[1], mossyRockMat);
    nookStoneB.scale.set(0.42, 0.28, 0.38);
    nookStoneB.position.set(-0.34, 0.1, 0.26);
    hideNook.add(nookStoneA, nookStoneB);

    const worldWand = new THREE.Group();
    worldWand.position.set(0.02, 0.14, 0.02);
    worldWand.rotation.set(1.38, 0.65, -0.28); // resting naturally near the mossy soil
    const wandShaftMat = track(
      new THREE.MeshStandardMaterial({ color: 0x6b5344, roughness: 0.78, metalness: 0.22 })
    );
    const wandTipMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe2d4ff,
        emissive: 0xa78bfa,
        emissiveIntensity: 0.48,
        roughness: 0.2,
        metalness: 0.35,
      })
    );
    const wandShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.026, 0.62, 7)), wandShaftMat);
    const wandTip = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.048, 0)), wandTipMat);
    wandTip.position.y = 0.34;
    worldWand.add(wandShaft, wandTip);
    hideNook.add(worldWand);
    scene.add(hideNook);

    // First-person held Magic Wand attached to camera (appears once collected!)
    const heldWand = new THREE.Group();
    heldWand.position.set(0.46, -0.34, -0.78);
    heldWand.rotation.set(0.35, -0.18, 0.25);
    const hShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.032, 0.72, 8)), goldMat);
    const hTip = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.085, 0)), pinkGlowMat);
    hTip.position.y = 0.4;
    const hHalo = new THREE.Mesh(track(new THREE.TorusGeometry(0.13, 0.012, 6, 20)), cyanGlowMat);
    hHalo.position.y = 0.4;
    heldWand.add(hShaft, hTip, hHalo);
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

    // ===== 3. FLOATING ROCK MASSIF & CELESTIAL WATERFALL =====
    const floatingIsland = new THREE.Group();
    floatingIsland.position.set(0, 21, -24);
    const islandRockMat = track(
      new THREE.MeshStandardMaterial({
        map: rockMap,
        bumpMap: rockBump,
        bumpScale: 0.52,
        color: 0x706482,
        vertexColors: true,
        roughness: 0.92,
        metalness: 0.06,
        flatShading: true,
      })
    );
    const mainMassif = new THREE.Mesh(track(createCragGeometry(10.5, 2, 2.4)), islandRockMat);
    mainMassif.scale.set(1.22, 0.55, 1.05);
    mainMassif.position.y = -0.8;
    const underSpire = new THREE.Mesh(track(createCragGeometry(6.8, 2, 4.9)), islandRockMat);
    underSpire.scale.set(0.85, 1.35, 0.8);
    underSpire.position.y = -5.8;
    const islandMossCap = new THREE.Mesh(track(createCragGeometry(10.8, 2, 1.1)), padMat);
    islandMossCap.scale.set(1.18, 0.2, 1.02);
    islandMossCap.position.y = 1.65;
    floatingIsland.add(mainMassif, underSpire, islandMossCap);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const sideCrag = new THREE.Mesh(cragGeos[i % cragGeos.length], islandRockMat);
      sideCrag.scale.set(2.8, 1.4, 2.4);
      sideCrag.position.set(Math.cos(a) * 8.2, -1.8 - (i % 2) * 1.4, Math.sin(a) * 7.2);
      floatingIsland.add(sideCrag);
      const sp = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.95, 0)), crystalMat);
      sp.scale.set(0.58, 2.1, 0.58);
      sp.position.set(Math.cos(a) * 6.2, 3.3, Math.sin(a) * 5.8);
      floatingIsland.add(sp);
    }
    const underCrystal = new THREE.Mesh(track(new THREE.OctahedronGeometry(1.5, 0)), cyanGlowMat);
    underCrystal.scale.set(0.7, 2.1, 0.7);
    underCrystal.position.y = -11.4;
    floatingIsland.add(underCrystal);
    scene.add(floatingIsland);

    const waterfallMesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(3.2, 22.5, 4, 12)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x99f6ff,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    waterfallMesh.position.set(0, 10.8, -14.2);
    scene.add(waterfallMesh);

    const WF_COUNT = 80;
    const wfPos = new Float32Array(WF_COUNT * 3);
    for (let i = 0; i < WF_COUNT; i++) {
      wfPos[i * 3] = (Math.random() - 0.5) * 3.4;
      wfPos[i * 3 + 1] = Math.random() * 22;
      wfPos[i * 3 + 2] = -14.1 + (Math.random() - 0.5) * 1.4;
    }
    const wfGeo = track(new THREE.BufferGeometry());
    wfGeo.setAttribute('position', new THREE.BufferAttribute(wfPos, 3));
    scene.add(
      new THREE.Points(
        wfGeo,
        track(
          new THREE.PointsMaterial({
            color: 0xe0faff,
            size: 0.36,
            transparent: true,
            opacity: 0.8,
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

    // (D) Ethereal Astral Stag / Unicorn trotting gently along the flower shore
    const stagGroup = new THREE.Group();
    const stagMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xe6fbff,
        transparent: true,
        opacity: 0.86,
      })
    );
    const stagBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.7, 12, 10)), stagMat);
    stagBody.scale.set(0.75, 0.85, 1.9);
    stagBody.position.y = 1.55;
    const stagNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.34, 1.15, 10)), stagMat);
    stagNeck.position.set(0, 2.25, 1.05);
    stagNeck.rotation.x = 0.42;
    const stagHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 12, 10)), stagMat);
    stagHead.scale.set(0.75, 0.85, 1.45);
    stagHead.position.set(0, 2.75, 1.48);
    const stagHorn = new THREE.Mesh(track(new THREE.ConeGeometry(0.06, 0.95, 8)), goldGlowMat);
    stagHorn.position.set(0, 3.3, 1.65);
    stagHorn.rotation.x = 0.35;
    const stagLegs: THREE.Mesh[] = [];
    [
      [-0.28, 0.72],
      [0.28, 0.72],
      [-0.28, -0.78],
      [0.28, -0.78],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.05, 1.35, 8)), stagMat);
      leg.position.set(lx, 0.72, lz);
      stagGroup.add(leg);
      stagLegs.push(leg);
    });
    stagGroup.add(stagBody, stagNeck, stagHead, stagHorn);
    const stagHaloLight = new THREE.PointLight(0x99f6ff, 6.5, 14, 1.5);
    stagHaloLight.position.y = 2.4;
    stagGroup.add(stagHaloLight);
    stagGroup.visible = false;
    scene.add(stagGroup);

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

    // 3D Return Portal to Titan AI
    const rpY = terrainHeightAt(RETURN_PORTAL_POS.x, RETURN_PORTAL_POS.z);
    const returnGroup = new THREE.Group();
    returnGroup.position.set(RETURN_PORTAL_POS.x, rpY, RETURN_PORTAL_POS.z);
    const rpFrame = new THREE.Mesh(track(new THREE.TorusGeometry(2.3, 0.22, 12, 36)), stoneMat);
    rpFrame.position.y = 2.4;
    const rpRim = new THREE.Mesh(track(new THREE.TorusGeometry(2.15, 0.075, 8, 36)), cyanGlowMat);
    rpRim.position.y = 2.4;
    const rpDisc = new THREE.Mesh(
      track(new THREE.CircleGeometry(2.08, 32)),
      track(new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.45, side: THREE.DoubleSide }))
    );
    rpDisc.position.y = 2.4;
    returnGroup.add(rpFrame, rpRim, rpDisc);
    scene.add(returnGroup);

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

    for (let i = 0; i < 48; i++) {
      const groveCluster = Math.floor(i / 6) * 0.785;
      const a = groveCluster + Math.sin(i * 2.1) * 0.28 + (i / 48) * 0.55;
      if (Math.sin(a) > 0.72 && Math.abs(Math.cos(a)) < 0.34) continue;
      const dist = i < 20 ? 21.5 + (i % 4) * 5.6 : 36 + (i % 5) * 6.8;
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
        bumpScale: 0.24,
        emissive: 0x101c30,
        emissiveIntensity: 0.18,
        vertexColors: true,
        roughness: 0.86,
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
      new THREE.BoxGeometry(1.1, 0.9, 1.1),
      HIDDEN_WAND_POS.x,
      hwY + 0.35,
      HIDDEN_WAND_POS.z,
      'magic_wand',
      'Brindille scintillante · Examiner'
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
      setStagActive(localStag);
      navRef.current.playSound('ok');
      showBanner(
        localStag
          ? '🦄 Le Cerf Astral de Lumière apparaît et galope le long de la lagune fleurie !'
          : '🦄 Le Cerf Astral retourne parmi les constellations.'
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

      // Discreet hidden wand faint pearlescent pulse & first-person wand flourish
      if (worldWand.visible) {
        wandTipMat.emissiveIntensity = 0.28 + Math.sin(elapsed * 2.1) * 0.2;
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

      // Astral Stag trotting around flower shore
      if (localStag) {
        const sa = elapsed * 0.24;
        const sx = Math.cos(sa) * 18.8;
        const sz = Math.sin(sa) * 18.8;
        stagGroup.position.set(sx, terrainHeightAt(sx, sz), sz);
        stagGroup.rotation.y = -sa;
        const gait = Math.sin(elapsed * 7.2) * 0.32;
        stagLegs[0].rotation.x = gait;
        stagLegs[1].rotation.x = -gait;
        stagLegs[2].rotation.x = -gait;
        stagLegs[3].rotation.x = gait;
      }

      // Constellation gentle pulse
      if (localConstell) {
        constellGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.28;
        cRing.rotation.z = elapsed * 0.4;
      }

      // Floating sky island, waterfall, manta, jellyfish, swan boat, runes
      floatingIsland.position.y = 21 + Math.sin(elapsed * 0.45) * 0.85;
      floatingIsland.rotation.y = elapsed * 0.04;
      const wfArr = wfGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < WF_COUNT; i++) {
        wfArr[i * 3 + 1] -= dt * 7.8;
        if (wfArr[i * 3 + 1] < 0.2) wfArr[i * 3 + 1] = 21.8;
      }
      wfGeo.attributes.position.needsUpdate = true;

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

      rpDisc.rotation.z = elapsed * 0.8;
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
      <div className="relative h-[calc(100vh-148px)] min-h-[480px] w-full overflow-hidden rounded-2xl border border-pink-400/35 bg-[#120820] shadow-2xl">
        <div ref={mountRef} className="h-full w-full" />

        {contextLost && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#120820]/95 p-6 text-center">
            <div className="max-w-sm rounded-xl border border-pink-400/40 bg-[#1f1033] p-5 text-sm text-pink-100">
              Contexte WebGL temporairement interrompu. Reprise en cours…
            </div>
          </div>
        )}

        {/* Top bar */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-start justify-between gap-2">
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={goTitanAi}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/55 bg-[#0d1f36]/92 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-[#163458] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Sanctuaire IA (Titan)
            </button>
            <button
              type="button"
              onClick={() => navigatePlanet('solar')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-pink-400/40 bg-[#2a133d]/90 px-3 py-1.5 text-xs font-semibold text-pink-100 hover:bg-[#3f1c59] cursor-pointer"
            >
              Système solaire
            </button>
            {hasWand && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300/60 bg-emerald-600/30 px-3 py-1.5 text-xs font-bold text-emerald-100">
                <Wand2 className="h-3.5 w-3.5 text-amber-200" />
                Baguette équipée
              </span>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoPanorama((v) => !v)}
              title="Panorama 360° automatique"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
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
              className="rounded-lg border border-pink-300/35 bg-[#221033]/90 p-1.5 text-pink-200 hover:bg-[#381b52] cursor-pointer"
            >
              <Camera className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setHudOpen((v) => !v)}
              title="Afficher / masquer l'interface (H)"
              className="rounded-lg border border-pink-300/35 bg-[#221033]/90 p-1.5 text-pink-200 hover:bg-[#381b52] cursor-pointer"
            >
              {hudOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <SceneFullscreenButton targetRef={mountRef} />
          </div>
        </div>

        {/* Title badge */}
        {hudOpen && (
          <div className="pointer-events-none absolute left-3 top-14 z-20 max-w-xs rounded-xl border border-pink-300/30 bg-[#1e0d30]/88 px-3.5 py-2.5 text-pink-50 shadow-lg">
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
