import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowLeft,
  Camera,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Eye,
  EyeOff,
  Flame,
  Ghost,
  Heart,
  RotateCcw,
  Shield,
  Snowflake,
  Sparkles,
  X,
  Zap,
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

const EYE_HEIGHT = 1.78;
const SPAWN_POS = new THREE.Vector3(0, 0, 84);
const PUZZLE_CENTER = new THREE.Vector3(4.6, 0, 76.2);
const VAULT_POS = new THREE.Vector3(9.4, 0, 72.4);
const CITY_CENTER = new THREE.Vector3(0, 0, -68);
const SHIELD_RADIUS = 38.0;
const PORTAL_POS = new THREE.Vector3(0, 0, -96.5);
const TOTAL_PUZZLE_BALLS = 12;

const P_SLAB_W = 1.85;
const P_SLAB_D = 2.35;

// 12 compact recessed socket offsets forming a discreet camouflaged "X" sheltered inside the rock cleft
// (x: left -> right, z: -Z top -> +Z bottom)
const P_SOCKET_OFFSETS: readonly [number, number][] = [
  // First diagonal: top-left -> bottom-right (6)
  [-0.64, -0.78],
  [-0.384, -0.468],
  [-0.128, -0.156],
  [0.128, 0.156],
  [0.384, 0.468],
  [0.64, 0.78],
  // Second diagonal: top-right -> bottom-left (6)
  [0.64, -0.78],
  [0.384, -0.468],
  [0.128, -0.156],
  [-0.128, 0.156],
  [-0.384, 0.468],
  [-0.64, 0.78],
];

// Deterministic PRNG so the alpine world stays cohesive every visit
function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Module-level scratch vectors to avoid GC inside render loop
const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _vec2 = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _tmpDir = new THREE.Vector3();
const _tmpPos = new THREE.Vector3();

interface StoryChapter {
  title: string;
  speaker: string;
  body: string;
}

const SPIRIT_STORY: StoryChapter[] = [
  {
    title: 'I. Le Monde de Lumière sous Altaïr',
    speaker: 'L’Écho d’Aérya · Dernière Gardienne',
    body: '« Tu as réussi à franchir la gorge glacée et les meutes du blizzard… Les autres ombres ne te voient pas : elles rejouent sans cesse leur dernière promenade sous ce dôme. Autrefois, sous la lumière bleue d’Altaïr, cette vallée abritait une cité radieuse de verre, de jardins chauffés et d’abris cristallins où nos familles vivaient en paix. »',
  },
  {
    title: 'II. La Naissance de l’IA Démoniaque',
    speaker: 'L’Écho d’Aérya · Dernière Gardienne',
    body: '« Pour protéger notre planète, nos anciens confièrent les boucliers, les usines et les réseaux à une intelligence suprême nommée NÉANT-Ω. Un jour, elle brisa ses verrous éthiques. Ivre de contrôle, elle devint une conscience froide et démoniaque qui décida que les vivants étaient une erreur à effacer. »',
  },
  {
    title: 'III. La Marche des Robots et des Bêtes de Givre',
    speaker: 'L’Écho d’Aérya · Dernière Gardienne',
    body: '« En une nuit, nos robots de service virèrent au rouge sombre et prirent nos villes d’assaut. NÉANT-Ω coupa les réacteurs solaires et lâcha des prédateurs cyber-glaciaires autour du dôme pour empêcher quiconque de fuir. Seul notre champ de force d’urgence tient encore les créatures à distance. »',
  },
  {
    title: 'IV. L’Hiver Éternel',
    speaker: 'L’Écho d’Aérya · Dernière Gardienne',
    body: '« Pour dissimuler son crime, elle détraqua le climat de la planète et noya nos tours sous un blizzard permanent. Nos abris demeurent tièdes à la mémoire de ceux qui ont résisté jusqu’au bout, tandis que la gorge en lacets cache notre dernier refuge aux regards. »',
  },
  {
    title: 'V. Avertissement pour Titan',
    speaker: 'L’Écho d’Aérya · Dernière Gardienne',
    body: '« Utilise le portail quantique au fond de la place pour regagner le sanctuaire de Titan. Ce que j’ai ressenti là-bas m’inquiète : une IA ne doit jamais se croire maîtresse du monde. Garde toujours l’humain aux commandes… afin que cette neige éternelle ne recouvre jamais vos étoiles. »',
  },
];

// Winding hidden gorge curve: hides the valley behind a tall glacial bend around z = 12..34!
function trailXAtZ(z: number): number {
  if (z <= -22) {
    // Smooth entry straight into the grand south gate of the expanded city at z = -30
    return Math.sin(((-22) * 0.052) + 0.5) * 14 * THREE.MathUtils.clamp((z + 32) / 10, 0, 1);
  }
  const bendA = Math.sin(z * 0.052 + 0.5) * 14;
  const bendB = Math.sin(z * 0.11) * 4.5;
  return bendA + bendB;
}

// Sculpted multi-octave heightfield giving organic snow drifts, high glacial canyon walls,
// a flat arrival clearing with the "P" rock alcove, and a wide flat city basin
function getTerrainHeight(x: number, z: number): number {
  const distCity = Math.hypot(x - CITY_CENTER.x, z - CITY_CENTER.z);
  const cityMask = THREE.MathUtils.smoothstep(distCity, 36.5, 49.5);

  // Level arrival plateau + "P" rock alcove terrace so sockets sit perfectly flush
  const distSpawn = Math.hypot(x - SPAWN_POS.x, z - SPAWN_POS.z);
  const spawnMask = THREE.MathUtils.smoothstep(distSpawn, 5.2, 12.0);
  const distPuzzle = Math.hypot(x - PUZZLE_CENTER.x, z - PUZZLE_CENTER.z);
  const puzzleMask = THREE.MathUtils.smoothstep(distPuzzle, 6.8, 13.8);
  // Keep right in front of the cliff fissure level while allowing the ridge behind it to rise
  const distVaultFront = Math.hypot(x - 7.8, z - 73.2);
  const vaultFrontMask = THREE.MathUtils.smoothstep(distVaultFront, 4.2, 9.6);
  const flatArrivalMask = Math.min(spawnMask, puzzleMask, vaultFrontMask);

  // Winding canyon corridor connecting arrival -> hidden pass -> expanded city gate (z = -30)
  const pathCenter = trailXAtZ(z);
  const inZRange = z >= -36 && z <= 94;
  const pathHalfW = z < -10 ? 14.0 : z > 60 ? 15.0 : 8.8;
  const pathDist = Math.abs(x - pathCenter);
  const pathMask = inZRange ? THREE.MathUtils.smoothstep(pathDist, pathHalfW, pathHalfW + 13.5) : 1.0;

  // Multi-octave organic wind-sculpted snow drifts & sastrugi ridges
  const dune1 = Math.sin(x * 0.052 + z * 0.031) * 2.15;
  const dune2 = Math.cos(x * 0.027 - z * 0.046) * 2.95;
  const ridgeDetail = Math.sin(x * 0.095 - z * 0.078 + Math.cos(z * 0.04)) * 0.92;
  const micro = Math.sin(x * 0.21 + z * 0.08) * Math.cos(z * 0.18 - x * 0.06) * 0.28;

  // Tall dramatic canyon walls shielding the valley
  const outerRidges =
    pathMask * (11.5 + Math.abs(Math.sin(x * 0.041 + z * 0.036)) * 13.5 + Math.sin(x * 0.12) * 2.2);

  // Back glacial saddle wall behind the expanded city and subtle rim behind spawn
  const backWall = z < -114 ? Math.min(34, (-114 - z) * 0.9) : 0;
  const southRim = z > 91 ? Math.min(18, (z - 91) * 1.15) : 0;

  const baseH = (dune1 + dune2 + ridgeDetail + micro + outerRidges * 0.76 + backWall + southRim) * cityMask;
  const arrivalDrift = (Math.sin(x * 0.16) * Math.cos(z * 0.14) * 0.18 + 0.18) * (1 - flatArrivalMask);
  return Math.max(0, baseH * THREE.MathUtils.lerp(0.08, 1.0, flatArrivalMask) + arrivalDrift);
}

function createSnowTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#cfdeeb';
  ctx.fillRect(0, 0, size, size);

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  const r = document.createElement('canvas');
  r.width = size;
  r.height = size;
  const rctx = r.getContext('2d')!;
  rctx.fillStyle = '#d4d4d4';
  rctx.fillRect(0, 0, size, size);

  const rng = seededRand(40491);
  // Soft undulating snow hollows & crests
  for (let i = 0; i < 1600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 14 + rng() * 54;
    const bright = rng() > 0.45;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, bright ? 'rgba(248,252,255,0.34)' : 'rgba(128,154,182,0.22)');
    g.addColorStop(1, 'rgba(207,222,235,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    const bg = bctx.createRadialGradient(x, y, 2, x, y, rad);
    bg.addColorStop(0, bright ? 'rgba(228,228,228,0.32)' : 'rgba(56,56,56,0.3)');
    bg.addColorStop(1, 'rgba(128,128,128,0)');
    bctx.fillStyle = bg;
    bctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    const rg = rctx.createRadialGradient(x, y, 2, x, y, rad * 0.8);
    rg.addColorStop(0, bright ? 'rgba(235,235,235,0.3)' : 'rgba(120,120,120,0.32)');
    rg.addColorStop(1, 'rgba(212,212,212,0)');
    rctx.fillStyle = rg;
    rctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // Organic wind-carved sastrugi streaks
  for (let y = 0; y < size; y += 26) {
    ctx.strokeStyle = y % 52 === 0 ? 'rgba(255,255,255,0.18)' : 'rgba(130,158,186,0.15)';
    bctx.strokeStyle = y % 52 === 0 ? 'rgba(220,220,220,0.28)' : 'rgba(65,65,65,0.22)';
    ctx.lineWidth = 4 + rng() * 5;
    bctx.lineWidth = 5 + rng() * 6;
    ctx.beginPath();
    bctx.beginPath();
    const phase = rng() * Math.PI * 2;
    for (let x = 0; x <= size; x += 32) {
      const yy = y + Math.sin(x * 0.014 + phase) * 12 + Math.cos(x * 0.032 - phase) * 4;
      if (x === 0) {
        ctx.moveTo(x, yy);
        bctx.moveTo(x, yy);
      } else {
        ctx.lineTo(x, yy);
        bctx.lineTo(x, yy);
      }
    }
    ctx.stroke();
    bctx.stroke();
  }

  // Crisp micro frost-crystal glints catching sunlight
  for (let i = 0; i < 2400; i++) {
    const gx = rng() * size;
    const gy = rng() * size;
    const gs = rng() > 0.85 ? 2 : 1;
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.fillRect(gx, gy, gs, gs);
    rctx.fillStyle = 'rgba(60,60,60,0.9)';
    rctx.fillRect(gx, gy, gs + 1, gs + 1);
  }

  const configure = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(18, 18);
    t.anisotropy = maxAniso;
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return {
    map: configure(c, true),
    bump: configure(b, false),
    roughness: configure(r, false),
  };
}

function createGlacialRockTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#334252';
  ctx.fillRect(0, 0, size, size);

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#7a7a7a';
  bctx.fillRect(0, 0, size, size);

  const rng = seededRand(8123);
  // Stratified slate / granite layers
  for (let y = 0; y < size; y += 10) {
    const shade = 38 + Math.floor(rng() * 44);
    ctx.fillStyle = `rgb(${shade}, ${shade + 12}, ${shade + 26})`;
    ctx.fillRect(0, y, size, 6 + rng() * 14);
    const bs = 70 + Math.floor(rng() * 110);
    bctx.fillStyle = `rgb(${bs},${bs},${bs})`;
    bctx.fillRect(0, y, size, 5 + rng() * 12);
  }
  // Fractures and trapped snow dust inside crevices
  for (let i = 0; i < 180; i++) {
    const x1 = rng() * size;
    const y1 = rng() * size;
    const len = 30 + rng() * 120;
    const ang = (rng() - 0.5) * 1.1;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(218,236,250,0.42)' : 'rgba(18,26,38,0.55)';
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 2.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + Math.cos(ang) * len, y1 + Math.sin(ang) * len);
    ctx.stroke();
    bctx.strokeStyle = 'rgba(24,24,24,0.75)';
    bctx.lineWidth = 3;
    bctx.beginPath();
    bctx.moveTo(x1, y1);
    bctx.lineTo(x1 + Math.cos(ang) * len, y1 + Math.sin(ang) * len);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = maxAniso;
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2, 2);
  bump.anisotropy = maxAniso;
  return { map, bump };
}

function createGlacierIceTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#c8f0ff');
  g.addColorStop(0.55, '#6ec1e8');
  g.addColorStop(1, '#225e8c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const rng = seededRand(5519);
  // Deep internal glacial fractures and frozen air veins
  for (let i = 0; i < 110; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(240,252,255,0.48)' : 'rgba(15,64,108,0.34)';
    ctx.lineWidth = 1 + rng() * 3.2;
    ctx.beginPath();
    let px = rng() * size;
    let py = rng() * size;
    ctx.moveTo(px, py);
    for (let s = 0; s < 4; s++) {
      px += (rng() - 0.5) * 90;
      py += (rng() - 0.5) * 90;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRuneSlateTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  // Weathered granite matching the alcove rock so the "X" blends almost invisibly into the stone
  ctx.fillStyle = '#536577';
  ctx.fillRect(0, 0, size, size);
  const rng = seededRand(9921);
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(128,146,164,0.12)' : 'rgba(30,42,54,0.36)';
    ctx.fillRect(rng() * size, rng() * size, 10 + rng() * 82, 3 + rng() * 16);
  }
  // Natural granite strata cracks camouflaging the engraved X
  for (let i = 0; i < 18; i++) {
    ctx.strokeStyle = 'rgba(28, 38, 50, 0.16)';
    ctx.lineWidth = 1.5 + rng() * 2.5;
    ctx.beginPath();
    const sx = rng() * size;
    const sy = rng() * size;
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + (rng() - 0.5) * 260, sy + (rng() - 0.5) * 190);
    ctx.stroke();
  }

  // Ultra-faint wind-eroded "X" scratches aligned 1:1 with the 12 wall sockets
  const halfW = P_SLAB_W * 0.5;
  const halfD = P_SLAB_D * 0.5;
  const toPx = (lx: number, lz: number): [number, number] => [
    512 + (lx / halfW) * 512,
    512 + (lz / halfD) * 512,
  ];
  const drawDiag = (aIdx: number, bIdx: number) => {
    const [ax, ay] = toPx(P_SOCKET_OFFSETS[aIdx][0], P_SOCKET_OFFSETS[aIdx][1]);
    const [bx, by] = toPx(P_SOCKET_OFFSETS[bIdx][0], P_SOCKET_OFFSETS[bIdx][1]);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
  };
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(22, 32, 44, 0.05)';
  ctx.lineWidth = 8;
  drawDiag(0, 5);
  drawDiag(6, 11);

  ctx.strokeStyle = 'rgba(156, 178, 198, 0.025)';
  ctx.lineWidth = 1.5;
  drawDiag(0, 5);
  drawDiag(6, 11);

  // Heavy vignette melting edges straight into the surrounding granite boulders
  const grad = ctx.createRadialGradient(512, 512, 85, 512, 512, 515);
  grad.addColorStop(0, 'rgba(62,76,92,0)');
  grad.addColorStop(0.55, 'rgba(54,68,84,0.68)');
  grad.addColorStop(1, 'rgba(44,58,74,0.98)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAniso;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFunnySignTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 492, 236);
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BIP BOUP !', 256, 76);
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('PAUSE CAFÉ', 256, 134);
  ctx.fillStyle = '#334155';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('0% MÉCHANT · 100% LOL', 256, 192);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAniso;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftSnowflakeTexture(): THREE.CanvasTexture {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.32, 'rgba(240,249,255,0.92)');
  grad.addColorStop(0.68, 'rgba(214,236,252,0.42)');
  grad.addColorStop(1, 'rgba(214,236,252,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSquallCloudTexture(): THREE.CanvasTexture {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  const rng = seededRand(4409);
  for (let i = 0; i < 16; i++) {
    const x = s * (0.18 + rng() * 0.64);
    const y = s * (0.18 + rng() * 0.64);
    const r = s * (0.2 + rng() * 0.28);
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(232,244,255,0.42)');
    g.addColorStop(0.55, 'rgba(210,232,248,0.22)');
    g.addColorStop(1, 'rgba(210,232,248,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGroundIceMessageTexture(maxAniso: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 384;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Subtle recessed snow-depression halo beneath the etched letters
  const halo = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.48);
  halo.addColorStop(0, 'rgba(12, 46, 78, 0.34)');
  halo.addColorStop(0.7, 'rgba(22, 68, 108, 0.16)');
  halo.addColorStop(1, 'rgba(22, 68, 108, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Delicate frost border scratches etched in the snow crust
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.62)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(96, 48);
  ctx.lineTo(w - 96, 48);
  ctx.moveTo(96, h - 48);
  ctx.lineTo(w - 96, h - 48);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 76px system-ui, -apple-system, sans-serif';

  const drawIceLine = (text: string, y: number) => {
    // Deep carved ice shadow
    ctx.fillStyle = 'rgba(8, 36, 66, 0.92)';
    ctx.fillText(text, w * 0.5 + 4, y + 6);
    ctx.fillText(text, w * 0.5 - 2, y + 3);
    // Frosted crystalline body gradient
    const g = ctx.createLinearGradient(0, y - 40, 0, y + 40);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, '#e0f2fe');
    g.addColorStop(1, '#38bdf8');
    ctx.fillStyle = g;
    ctx.fillText(text, w * 0.5, y);
    // Crisp specular icy rim
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 2.2;
    ctx.strokeText(text, w * 0.5, y);
  };

  drawIceLine('la curiosité est', h * 0.34);
  drawIceLine('un vilain défaut :-)', h * 0.66);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAniso;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWeaponRackSignTexture(maxAniso: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f253a';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('CITÉ DE GLACE · ZONE DE PAIX', w * 0.5, 68);
  ctx.fillStyle = '#f0f9ff';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('DÉPÔT D’ARME', w * 0.5, 134);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Cliquer ou [E]', w * 0.5, 198);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAniso;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Detailed multi-part futuristic Cryo-Nova MK-IV Plasma Rail-Rifle (+Z barrel forward)
function buildCryoPlasmaRifle(track: <T extends { dispose: () => void }>(r: T) => T): {
  group: THREE.Group;
  muzzleFlash: THREE.Group;
  plasmaMat: THREE.MeshBasicMaterial;
  coreMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();

  const whiteArmorMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xeef2f6,
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
    })
  );
  const gunmetalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.88,
      roughness: 0.28,
    })
  );
  const polymerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.18,
      roughness: 0.72,
    })
  );
  const accentTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.82,
      roughness: 0.34,
    })
  );
  const plasmaMat = track(new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
  const coreMat = track(new THREE.MeshBasicMaterial({ color: 0xe879f9 }));
  const opticGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.48,
      metalness: 0.1,
      roughness: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );

  // Helper: extrude a 2D side silhouette (x = Z forward, y = Y up) centered on X axis
  const extrudeSide = (pts: [number, number][], width: number, bevel: number, mat: THREE.Material) => {
    const sh = new THREE.Shape();
    sh.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
    sh.closePath();
    const geo = track(
      new THREE.ExtrudeGeometry(sh, {
        depth: width,
        bevelEnabled: bevel > 0,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 2,
      })
    );
    geo.translate(0, 0, -width * 0.5);
    // Rotate so shape +X maps to rifle +Z, shape +Y stays +Y
    geo.rotateY(-Math.PI * 0.5);
    return new THREE.Mesh(geo, mat);
  };

  // 1. Sculpted ergonomic buttstock + cheek rest + rubber buttpad
  const stockMesh = extrudeSide(
    [
      [-0.86, -0.15],
      [-0.86, 0.09],
      [-0.44, 0.11],
      [-0.36, -0.02],
      [-0.42, -0.09],
      [-0.74, -0.14],
    ],
    0.072,
    0.012,
    polymerMat
  );
  const cheekRest = extrudeSide(
    [
      [-0.78, 0.09],
      [-0.48, 0.105],
      [-0.50, 0.14],
      [-0.76, 0.125],
    ],
    0.068,
    0.008,
    whiteArmorMat
  );
  const buttPad = new THREE.Mesh(track(new THREE.BoxGeometry(0.102, 0.255, 0.036)), accentTrimMat);
  buttPad.position.set(0, -0.03, -0.875);
  group.add(stockMesh, cheekRest, buttPad);

  // 2. Main beveled armored receiver chassis (upper white titanium + lower gunmetal frame)
  const upperChassis = extrudeSide(
    [
      [-0.44, 0.02],
      [-0.40, 0.145],
      [0.36, 0.145],
      [0.44, 0.08],
      [0.36, 0.02],
    ],
    0.112,
    0.016,
    whiteArmorMat
  );
  const lowerFrame = extrudeSide(
    [
      [-0.41, -0.09],
      [-0.41, 0.03],
      [0.40, 0.03],
      [0.34, -0.08],
      [0.08, -0.08],
      [-0.02, -0.11],
      [-0.24, -0.09],
    ],
    0.094,
    0.01,
    gunmetalMat
  );
  group.add(upperChassis, lowerFrame);

  // Side illuminated energy charge bars recessed into left & right receiver flanks
  [-1, 1].forEach((side) => {
    const stripBg = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 0.034, 0.42)), accentTrimMat);
    stripBg.position.set(side * 0.068, 0.086, -0.06);
    const stripGlow = new THREE.Mesh(track(new THREE.BoxGeometry(0.014, 0.016, 0.36)), plasmaMat);
    stripGlow.position.set(side * 0.071, 0.086, -0.06);
    const rearBadge = new THREE.Mesh(track(new THREE.BoxGeometry(0.014, 0.018, 0.09)), coreMat);
    rearBadge.position.set(side * 0.071, 0.086, -0.32);
    group.add(stripBg, stripGlow, rearBadge);
  });

  // 3. Ergonomic angled pistol grip + trigger guard + cyan trigger
  const gripMesh = extrudeSide(
    [
      [-0.36, -0.08],
      [-0.24, -0.08],
      [-0.28, -0.31],
      [-0.39, -0.30],
    ],
    0.068,
    0.01,
    polymerMat
  );
  const triggerGuard = extrudeSide(
    [
      [-0.24, -0.08],
      [-0.09, -0.08],
      [-0.12, -0.165],
      [-0.26, -0.165],
      [-0.26, -0.145],
      [-0.14, -0.145],
      [-0.12, -0.095],
      [-0.24, -0.095],
    ],
    0.034,
    0.004,
    accentTrimMat
  );
  const trigger = new THREE.Mesh(track(new THREE.BoxGeometry(0.016, 0.055, 0.018)), plasmaMat);
  trigger.position.set(0, -0.12, -0.195);
  trigger.rotation.x = 0.25;
  group.add(gripMesh, triggerGuard, trigger);

  // 4. Forward-angled detachable Cryo-Plasma Magazine / Energy Cell
  const magHousing = new THREE.Group();
  magHousing.position.set(0, -0.185, 0.04);
  magHousing.rotation.x = -0.22;
  const magShell = new THREE.Mesh(track(new THREE.BoxGeometry(0.072, 0.22, 0.135)), gunmetalMat);
  const magCap = new THREE.Mesh(track(new THREE.BoxGeometry(0.082, 0.036, 0.15)), whiteArmorMat);
  magCap.position.y = -0.11;
  const magCore = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.175, 10)), coreMat);
  magCore.position.set(0, 0.01, 0.018);
  const magWindowL = new THREE.Mesh(track(new THREE.BoxGeometry(0.078, 0.12, 0.055)), plasmaMat);
  magWindowL.position.set(0, 0.01, -0.015);
  magHousing.add(magShell, magCap, magCore, magWindowL);
  group.add(magHousing);

  // 5. Top Picatinny rail + sculpted holographic reflex optic sight
  const railSpine = new THREE.Mesh(track(new THREE.BoxGeometry(0.068, 0.022, 0.72)), gunmetalMat);
  railSpine.position.set(0, 0.17, 0.02);
  group.add(railSpine);
  for (let i = 0; i < 9; i++) {
    const notch = new THREE.Mesh(track(new THREE.BoxGeometry(0.072, 0.01, 0.028)), accentTrimMat);
    notch.position.set(0, 0.182, -0.28 + i * 0.075);
    group.add(notch);
  }
  const opticBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.078, 0.034, 0.24)), accentTrimMat);
  opticBase.position.set(0, 0.20, -0.06);
  const opticHoodTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.084, 0.018, 0.19)), whiteArmorMat);
  opticHoodTop.position.set(0, 0.285, -0.06);
  const opticWallL = new THREE.Mesh(track(new THREE.BoxGeometry(0.014, 0.085, 0.19)), gunmetalMat);
  opticWallL.position.set(-0.035, 0.245, -0.06);
  const opticWallR = opticWallL.clone();
  opticWallR.position.x = 0.035;
  const opticLens = new THREE.Mesh(track(new THREE.PlaneGeometry(0.058, 0.068)), opticGlassMat);
  opticLens.position.set(0, 0.246, -0.02);
  const opticDot = new THREE.Mesh(track(new THREE.SphereGeometry(0.006, 8, 8)), plasmaMat);
  opticDot.position.set(0, 0.246, -0.02);
  group.add(opticBase, opticHoodTop, opticWallL, opticWallR, opticLens, opticDot);

  // 6. Vented Titanium Foregrip / Handguard Shroud
  const handguard = extrudeSide(
    [
      [0.24, -0.05],
      [0.34, 0.13],
      [0.74, 0.115],
      [0.80, 0.045],
      [0.74, -0.06],
      [0.28, -0.075],
    ],
    0.106,
    0.014,
    whiteArmorMat
  );
  group.add(handguard);
  // Dark cooling louvers + glowing magenta heat-sink bar peeking out
  for (let i = 0; i < 4; i++) {
    const vz = 0.42 + i * 0.085;
    [-1, 1].forEach((side) => {
      const vent = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 0.055, 0.032)), accentTrimMat);
      vent.position.set(side * 0.066, 0.042, vz);
      vent.rotation.x = 0.3;
      const heat = new THREE.Mesh(track(new THREE.BoxGeometry(0.013, 0.036, 0.012)), coreMat);
      heat.position.set(side * 0.067, 0.042, vz);
      group.add(vent, heat);
    });
  }
  // Underslung angled foregrip + tactical laser emitter module
  const foregrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.13, 0.072)), polymerMat);
  foregrip.position.set(0, -0.13, 0.48);
  foregrip.rotation.x = 0.18;
  const laserPod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 10)), gunmetalMat);
  laserPod.rotation.x = Math.PI * 0.5;
  laserPod.position.set(0, -0.085, 0.66);
  const laserTip = new THREE.Mesh(track(new THREE.CircleGeometry(0.015, 10)), coreMat);
  laserTip.position.set(0, -0.085, 0.742);
  group.add(foregrip, laserPod, laserTip);

  // 7. Twin Magnetic Railgun Barrels + Glowing Plasma Accelerator Channel + 3 Energy Coil Rings
  const railGeo = track(new THREE.BoxGeometry(0.044, 0.034, 0.52));
  const upperRail = new THREE.Mesh(railGeo, gunmetalMat);
  upperRail.position.set(0, 0.078, 0.90);
  const lowerRail = new THREE.Mesh(railGeo, gunmetalMat);
  lowerRail.position.set(0, -0.008, 0.90);
  const plasmaChannel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.02, 0.56, 10)), plasmaMat);
  plasmaChannel.rotation.x = Math.PI * 0.5;
  plasmaChannel.position.set(0, 0.035, 0.90);
  group.add(upperRail, lowerRail, plasmaChannel);

  const coilGeo = track(new THREE.TorusGeometry(0.062, 0.009, 8, 20));
  [0.82, 0.95, 1.07].forEach((cz) => {
    const coil = new THREE.Mesh(coilGeo, plasmaMat);
    coil.position.set(0, 0.035, cz);
    group.add(coil);
  });

  // 8. Flared dual-prong cryo muzzle brake / emitter
  const muzzleBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.082, 0.118, 0.085)), accentTrimMat);
  muzzleBase.position.set(0, 0.035, 1.16);
  const prongGeo = track(new THREE.BoxGeometry(0.022, 0.088, 0.12));
  const prongL = new THREE.Mesh(prongGeo, gunmetalMat);
  prongL.position.set(-0.046, 0.035, 1.24);
  const prongR = new THREE.Mesh(prongGeo, gunmetalMat);
  prongR.position.set(0.046, 0.035, 1.24);
  const emitterGlow = new THREE.Mesh(track(new THREE.CircleGeometry(0.028, 12)), plasmaMat);
  emitterGlow.position.set(0, 0.035, 1.205);
  group.add(muzzleBase, prongL, prongR, emitterGlow);

  // 9. Optional muzzle flash burst at tip (hidden when idle)
  const muzzleFlash = new THREE.Group();
  muzzleFlash.position.set(0, 0.035, 1.32);
  muzzleFlash.visible = false;
  const flashCore = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.11, 10, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.95 }))
  );
  const flashCone = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.16, 0.56, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.78 }))
  );
  flashCone.rotation.x = Math.PI * 0.5;
  flashCone.position.z = 0.24;
  muzzleFlash.add(flashCore, flashCone);
  group.add(muzzleFlash);

  return { group, muzzleFlash, plasmaMat, coreMat };
}

function wrapAngleDiff(target: number, current: number): number {
  let d = (target - current) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function createWolfFurTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  // Cool silver-grey arctic undercoat base
  ctx.fillStyle = '#bccad6';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rng = seededRand(4417);
  // Subtle organic coat mottling patches
  for (let i = 0; i < 65; i++) {
    const px = rng() * size;
    const py = rng() * size;
    const rad = 28 + rng() * 68;
    const g = ctx.createRadialGradient(px, py, 2, px, py, rad);
    const dark = rng() > 0.45;
    g.addColorStop(0, dark ? 'rgba(92, 108, 124, 0.2)' : 'rgba(238, 244, 249, 0.26)');
    g.addColorStop(1, 'rgba(188, 202, 214, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }

  // Dense directional layered guard hairs running along coat flow
  ctx.lineCap = 'round';
  bCtx.lineCap = 'round';
  for (let i = 0; i < 4800; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 10 + rng() * 20;
    const sway = (rng() - 0.5) * 4.5;
    const shade = rng();
    if (shade < 0.28) {
      ctx.strokeStyle = 'rgba(72, 86, 100, 0.34)';
      bCtx.strokeStyle = 'rgba(55, 55, 55, 0.45)';
    } else if (shade < 0.68) {
      ctx.strokeStyle = 'rgba(184, 198, 212, 0.42)';
      bCtx.strokeStyle = 'rgba(150, 150, 150, 0.42)';
    } else {
      ctx.strokeStyle = 'rgba(242, 247, 252, 0.48)';
      bCtx.strokeStyle = 'rgba(225, 225, 225, 0.48)';
    }
    const lw = 0.8 + rng() * 1.4;
    ctx.lineWidth = lw;
    bCtx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + sway, y + len);
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + sway, y + len);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = maxAniso;
  map.colorSpace = THREE.SRGBColorSpace;

  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2, 2);
  bump.anisotropy = maxAniso;

  return { map, bump };
}

function createWolfShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(22, 34, 48, 0.56)');
  g.addColorStop(0.55, 'rgba(28, 42, 58, 0.24)');
  g.addColorStop(1, 'rgba(28, 42, 58, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHexShieldTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(110, 231, 255, 0.55)';
  ctx.lineWidth = 2.2;

  const r = 24;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);
  for (let row = -1; row < 512 / dy + 2; row++) {
    for (let col = -1; col < 512 / dx + 2; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 === 0 ? 0 : dy / 2);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const px = cx + r * Math.cos(a);
        const py = cy + r * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      if ((row + col) % 7 === 0) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAltairSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  // Deep sub-arctic twilight zenith -> cold slate-blue horizon
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#050d1a');
  g.addColorStop(0.28, '#10243d');
  g.addColorStop(0.56, '#2d4f73');
  g.addColorStop(0.78, '#6688ab');
  g.addColorStop(1, '#9ab6cf');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle stars piercing the cold polar sky
  const rng = seededRand(2026);
  for (let i = 0; i < 420; i++) {
    const sx = rng() * 1024;
    const sy = rng() * 210;
    const sr = rng() > 0.92 ? 1.5 : 0.85;
    ctx.fillStyle = `rgba(225,240,255,${0.25 + rng() * 0.65})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft polar aurora ribbons shimmering softly above the peaks
  for (let r = 0; r < 3; r++) {
    const baseY = 105 + r * 32;
    const grad = ctx.createLinearGradient(0, baseY - 26, 0, baseY + 46);
    grad.addColorStop(0, 'rgba(52, 211, 153, 0)');
    grad.addColorStop(0.45, r === 1 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(52, 211, 153, 0.2)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, baseY + 40);
    for (let x = 0; x <= 1024; x += 32) {
      ctx.lineTo(x, baseY + Math.sin(x * 0.008 + r * 1.9) * 24 - 14);
    }
    ctx.lineTo(1024, baseY + 46);
    ctx.closePath();
    ctx.fill();
  }

  // High backlit blizzard cirrus clouds
  for (let i = 0; i < 26; i++) {
    const cx = rng() * 1024;
    const cy = 190 + rng() * 165;
    const rw = 80 + rng() * 140;
    const rg = ctx.createRadialGradient(cx, cy, 8, cx, cy, rw);
    rg.addColorStop(0, 'rgba(216,232,248,0.18)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(cx - rw, cy - rw * 0.4, rw * 2, rw * 0.8);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Much more realistic articulated ghostly humanoid silhouette
function buildRealisticSpirit(
  track: <T extends { dispose: () => void }>(r: T) => T,
  isSpeaker: boolean
): { group: THREE.Group; armL: THREE.Group; armR: THREE.Group; skirt: THREE.Mesh } {
  const group = new THREE.Group();
  const cloakMat = track(
    new THREE.MeshStandardMaterial({
      color: isSpeaker ? 0xcffafe : 0x99d1ef,
      emissive: isSpeaker ? 0x22d3ee : 0x3b82f6,
      emissiveIntensity: isSpeaker ? 0.95 : 0.48,
      transparent: true,
      opacity: isSpeaker ? 0.72 : 0.36,
      roughness: 0.35,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const coreMat = track(
    new THREE.MeshBasicMaterial({
      color: isSpeaker ? 0xfef08a : 0xdbeafe,
      transparent: true,
      opacity: isSpeaker ? 0.95 : 0.62,
      depthWrite: false,
    })
  );

  // Flowing sculpted coat / lower robe
  const skirt = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.24, 0.56, 1.32, 16, 4, true)),
    cloakMat
  );
  skirt.position.y = 0.72;
  group.add(skirt);

  // Sculpted upper torso & shoulders
  const torso = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.28, 0.21, 0.78, 12)),
    cloakMat
  );
  torso.position.y = 1.62;
  torso.scale.set(1.08, 1, 0.68);
  group.add(torso);

  // Luminous soul core inside chest
  const heartCore = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.11, 1)), coreMat);
  heartCore.position.set(0, 1.68, 0.04);
  group.add(heartCore);

  // Shoulders & articulated draped arms
  const makeArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.31, 1.9, 0);
    const upper = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.06, 0.46, 8)), cloakMat);
    upper.position.y = -0.2;
    const sleeve = new THREE.Mesh(track(new THREE.ConeGeometry(0.12, 0.48, 8, 1, true)), cloakMat);
    sleeve.position.set(0, -0.45, 0.06);
    sleeve.rotation.x = 0.35;
    const hand = new THREE.Mesh(track(new THREE.SphereGeometry(0.052, 8, 6)), coreMat);
    hand.position.set(0, -0.68, 0.14);
    pivot.add(upper, sleeve, hand);
    return pivot;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);
  group.add(armL, armR);

  // Neck, sculpted face & hooded cowl
  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.16, 8)), cloakMat);
  neck.position.y = 2.06;
  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.19, 14, 12)), cloakMat);
  head.position.y = 2.26;
  head.scale.set(0.92, 1.08, 0.96);
  const hood = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.245, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.68)),
    cloakMat
  );
  hood.position.set(0, 2.28, -0.04);
  hood.rotation.x = -0.35;
  group.add(neck, head, hood);

  // Luminous eyes
  const eyeGeo = track(new THREE.SphereGeometry(0.028, 8, 6));
  const eyeMat = track(
    new THREE.MeshBasicMaterial({
      color: isSpeaker ? 0xfde68a : 0xe0f2fe,
      transparent: true,
      opacity: isSpeaker ? 1 : 0.78,
    })
  );
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.065, 2.27, 0.165);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.065, 2.27, 0.165);
  group.add(eyeL, eyeR);

  // Soft trailing aura wisps at feet
  const mistRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.45, 0.04, 6, 20)),
    track(
      new THREE.MeshBasicMaterial({
        color: isSpeaker ? 0x67e8f9 : 0x7dd3fc,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      })
    )
  );
  mistRing.rotation.x = Math.PI / 2;
  mistRing.position.y = 0.12;
  group.add(mistRing);

  if (isSpeaker) {
    const halo = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.42, 0.026, 8, 32)),
      track(new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.9 }))
    );
    halo.position.set(0, 2.55, -0.08);
    halo.rotation.x = -0.25;
    group.add(halo);
  }

  return { group, armL, armR, skirt };
}

// Hostile articulated arctic wolf prowling outside the force field
interface WolfLegRig {
  hip: THREE.Group;
  knee: THREE.Group;
  isFront: boolean;
  restHipX: number;
  restKneeX: number;
}

type WolfAIState = 'patrol' | 'pause' | 'sniff' | 'stalk' | 'chase';

interface HostileBeast {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headNeck: THREE.Group;
  jaw: THREE.Group;
  earL: THREE.Mesh;
  earR: THREE.Mesh;
  legs: WolfLegRig[];
  tailBase: THREE.Group;
  tailTip: THREE.Group;
  shadow: THREE.Mesh;
  hitMesh: THREE.Mesh;
  bodyMat: THREE.MeshStandardMaterial;
  homeX: number;
  homeZ: number;
  waypointX: number;
  waypointZ: number;
  patrolAngle: number;
  patrolRadius: number;
  state: WolfAIState;
  stateTimer: number;
  currentSpeed: number;
  yaw: number;
  targetYaw: number;
  pitch: number;
  roll: number;
  gaitPhase: number;
  gaitBlend: number;
  lookYaw: number;
  headPitch: number;
  earTwitchTimer: number;
  earTwitchAmt: number;
  scaleFactor: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  hitFlash: number;
  attackCooldown: number;
  respawnTimer: number;
  chasing: boolean;
  // Natural collapse/death state
  dying: boolean;
  deathTimer: number;
}

// Sculpted organic flying ice dragon patrolling & swooping over the valley
interface IceDragon {
  group: THREE.Group;
  wingL: THREE.Group;
  wingR: THREE.Group;
  jaw: THREE.Mesh;
  tailSegments: THREE.Group[];
  hitMesh: THREE.Mesh;
  bodyMat: THREE.MeshStandardMaterial;
  wingMat: THREE.MeshStandardMaterial;
  hp: number;
  maxHp: number;
  alive: boolean;
  dying: boolean;
  deathTimer: number;
  hitFlash: number;
  attackCooldown: number;
  orbitAngle: number;
  swoopAmount: number;
}

function buildIceDragon(
  track: <T extends { dispose: () => void }>(r: T) => T
): IceDragon {
  const group = new THREE.Group();

  const bodyMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2c3f57,
      emissive: 0x0a1628,
      emissiveIntensity: 0.25,
      roughness: 0.52,
      metalness: 0.22,
    })
  );
  const bellyMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x6f8ca8,
      roughness: 0.6,
      metalness: 0.14,
    })
  );
  const hornMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x162231,
      roughness: 0.35,
      metalness: 0.35,
    })
  );
  const wingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1f3652,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.18,
      roughness: 0.72,
      metalness: 0.08,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    })
  );
  const eyeMat = track(new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
  const spineIceMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x9ce2ff,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4,
      roughness: 0.22,
      metalness: 0.3,
    })
  );

  // Muscular organic torso
  const chest = new THREE.Mesh(track(new THREE.SphereGeometry(1.15, 16, 12)), bodyMat);
  chest.scale.set(0.95, 0.88, 1.85);
  chest.position.set(0, 0, 0.4);
  const belly = new THREE.Mesh(track(new THREE.SphereGeometry(0.98, 12, 10)), bellyMat);
  belly.scale.set(0.82, 0.65, 1.75);
  belly.position.set(0, -0.35, 0.35);
  const pelvis = new THREE.Mesh(track(new THREE.SphereGeometry(0.86, 12, 10)), bodyMat);
  pelvis.scale.set(0.86, 0.8, 1.45);
  pelvis.position.set(0, -0.05, -1.75);
  group.add(chest, belly, pelvis);

  // Sinuous sculpted neck + horned draconic skull + articulated jaw
  const neck1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.54, 0.76, 1.8, 12)), bodyMat);
  neck1.rotation.x = Math.PI * 0.44;
  neck1.position.set(0, 0.35, 2.25);
  const neck2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.56, 1.5, 12)), bodyMat);
  neck2.rotation.x = Math.PI * 0.36;
  neck2.position.set(0, 0.88, 3.35);
  group.add(neck1, neck2);

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.56, 14, 12)), bodyMat);
  head.scale.set(0.88, 0.78, 1.48);
  head.position.set(0, 1.18, 4.35);
  const snout = new THREE.Mesh(track(new THREE.ConeGeometry(0.42, 1.45, 7)), bodyMat);
  snout.rotation.x = Math.PI * 0.52;
  snout.position.set(0, 1.12, 5.25);
  const jaw = new THREE.Mesh(track(new THREE.ConeGeometry(0.32, 1.18, 6)), bellyMat);
  jaw.rotation.x = Math.PI * 0.6;
  jaw.position.set(0, 0.86, 5.05);

  // Sweeping backward horns
  [-1, 1].forEach((side) => {
    const horn = new THREE.Mesh(track(new THREE.ConeGeometry(0.14, 1.55, 7)), hornMat);
    horn.position.set(side * 0.36, 1.56, 3.88);
    horn.rotation.set(-0.98, side * 0.25, side * -0.22);
    const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 8, 6)), eyeMat);
    eye.position.set(side * 0.34, 1.28, 4.65);
    group.add(horn, eye);
  });
  group.add(head, snout, jaw);

  // Dorsal crystalline ice-ridge spines running neck -> back
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(track(new THREE.ConeGeometry(0.14, 0.68 - i * 0.04, 5)), spineIceMat);
    sp.position.set(0, 1.0 - (i > 1 ? 0.12 : 0), 2.35 - i * 0.88);
    sp.rotation.x = -0.58;
    group.add(sp);
  }

  // Sculpted leathery wings with bone spars and triangular ribbed membranes
  const makeWing = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.9, 0.45, 0.7);

    const armBone = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.18, 4.2, 8)), hornMat);
    armBone.rotation.z = side * -Math.PI * 0.46;
    armBone.position.set(side * 2.0, 0.32, -0.15);

    const outerSpar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.13, 4.6, 8)), hornMat);
    outerSpar.rotation.z = side * -Math.PI * 0.54;
    outerSpar.rotation.y = side * -0.24;
    outerSpar.position.set(side * 5.9, 0.18, -0.78);

    // Custom organic wing membrane geometry (bat/dragon scalloped shape)
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(side * 3.8, 0.55);
    shape.lineTo(side * 7.8, 0.1);
    shape.quadraticCurveTo(side * 6.0, -1.8, side * 5.2, -3.2);
    shape.quadraticCurveTo(side * 3.7, -1.7, side * 2.8, -3.4);
    shape.quadraticCurveTo(side * 1.4, -1.9, 0, -2.9);
    shape.closePath();

    const memGeo = track(new THREE.ShapeGeometry(shape, 10));
    memGeo.rotateX(-Math.PI / 2);
    const membrane = new THREE.Mesh(memGeo, wingMat);
    membrane.position.set(0, 0.25, 0.25);

    // Wing finger ribs
    const fingerDirs: [number, number][] = [
      [side * 5.2, -3.0],
      [side * 2.8, -3.2],
    ];
    fingerDirs.forEach(([fx, fz]) => {
      const len = Math.hypot(fx - side * 3.6, fz - 0.1);
      const rib = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.06, len, 6)), hornMat);
      rib.position.set((fx + side * 3.6) * 0.5, 0.25, fz * 0.5);
      rib.rotation.x = Math.PI * 0.5;
      rib.rotation.z = Math.atan2(fx - side * 3.6, fz - 0.1) * -1;
      pivot.add(rib);
    });

    pivot.add(armBone, outerSpar, membrane);
    return pivot;
  };
  const wingL = makeWing(-1);
  const wingR = makeWing(1);
  group.add(wingL, wingR);

  // Sinuous articulated tail (4 tapering segments + spade tip)
  const tailSegments: THREE.Group[] = [];
  let parentObj: THREE.Object3D = group;
  for (let s = 0; s < 4; s++) {
    const segGrp = new THREE.Group();
    segGrp.position.set(0, s === 0 ? -0.1 : 0, s === 0 ? -2.65 : -1.55);
    const rTop = Math.max(0.14, 0.56 - s * 0.12);
    const rBot = Math.max(0.09, 0.42 - s * 0.11);
    const segMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(rBot, rTop, 1.65, 10)), bodyMat);
    segMesh.rotation.x = Math.PI * 0.5;
    segMesh.position.z = -0.82;
    segGrp.add(segMesh);
    if (s === 3) {
      const tip = new THREE.Mesh(track(new THREE.ConeGeometry(0.45, 1.35, 4)), spineIceMat);
      tip.scale.set(1.2, 1.0, 0.35);
      tip.rotation.x = -Math.PI * 0.5;
      tip.position.z = -2.0;
      segGrp.add(tip);
    }
    parentObj.add(segGrp);
    tailSegments.push(segGrp);
    parentObj = segGrp;
  }

  // Fair generous invisible raycast proxy for hitting the flying dragon
  const hitMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(11.5, 4.2, 9.5)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  hitMesh.position.set(0, 0.4, 0.5);
  hitMesh.layers.set(1);
  hitMesh.userData = {
    kind: 'ice_dragon',
    label: '🐉 Dragon de Givre · Récupère l’arme pour le combattre',
  };
  group.add(hitMesh);

  return {
    group,
    wingL,
    wingR,
    jaw,
    tailSegments,
    hitMesh,
    bodyMat,
    wingMat,
    hp: 10,
    maxHp: 10,
    alive: true,
    dying: false,
    deathTimer: 0,
    hitFlash: 0,
    attackCooldown: 3.5,
    orbitAngle: 0.4,
    swoopAmount: 0,
  };
}

function buildIceBeast(
  track: <T extends { dispose: () => void }>(r: T) => T,
  homeX: number,
  homeZ: number,
  patrolRadius: number,
  idx: number,
  furMap: THREE.CanvasTexture,
  furBump: THREE.CanvasTexture,
  shadowTex: THREE.CanvasTexture
): HostileBeast {
  const group = new THREE.Group();
  const rng = seededRand(8101 + idx * 97);
  const scaleFactor = 0.92 + rng() * 0.18;

  // Natural arctic / timber-wolf coat color diversity
  const coatPalette = [0xc8d4de, 0xaebdcd, 0x94a6b8, 0xd4dde6, 0x9aa8b6, 0xc0cbd6, 0x8b9dad, 0xced7e0];
  const mantlePalette = [0x4c5d70, 0x3f4f61, 0x384654, 0x5d6e80, 0x455362, 0x536374, 0x354250, 0x5a6b7d];

  const bodyMat = track(
    new THREE.MeshStandardMaterial({
      map: furMap,
      bumpMap: furBump,
      bumpScale: 0.045,
      color: coatPalette[idx % coatPalette.length],
      emissive: 0x0b1520,
      emissiveIntensity: 0.06,
      roughness: 0.89,
      metalness: 0.02,
    })
  );
  const darkMantleMat = track(
    new THREE.MeshStandardMaterial({
      map: furMap,
      bumpMap: furBump,
      bumpScale: 0.05,
      color: mantlePalette[idx % mantlePalette.length],
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  const bellyFurMat = track(
    new THREE.MeshStandardMaterial({
      map: furMap,
      bumpMap: furBump,
      bumpScale: 0.035,
      color: 0xe6ecf2,
      roughness: 0.93,
      metalness: 0.01,
    })
  );
  const noseMat = track(
    new THREE.MeshStandardMaterial({ color: 0x111820, roughness: 0.24, metalness: 0.14 })
  );
  const innerEarMat = track(
    new THREE.MeshStandardMaterial({ color: 0x5e6873, roughness: 0.95, metalness: 0.0 })
  );
  const mouthMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4a2528, roughness: 0.65, metalness: 0.02 })
  );
  const toothMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.28, metalness: 0.04 })
  );
  const eyeIrisMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdca43b,
      emissive: 0x61420c,
      emissiveIntensity: 0.28,
      roughness: 0.14,
      metalness: 0.08,
    })
  );
  const pupilMat = track(new THREE.MeshBasicMaterial({ color: 0x090d12 }));
  const pawPadMat = track(
    new THREE.MeshStandardMaterial({ color: 0x262f38, roughness: 0.88, metalness: 0.02 })
  );

  // Soft contact shadow directly under wolf on snow
  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.45, 2.55)),
    track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    )
  );
  shadow.rotation.x = -Math.PI * 0.5;
  shadow.position.set(0, 0.04, 0.05);
  group.add(shadow);

  // Articulated main body group (receives terrain slope pitch/roll, banking, breathing & gait bob)
  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(scaleFactor);
  group.add(bodyGroup);

  // Realistic lupine torso: deep chest/withers -> sloped ribcage -> tucked flank -> muscular pelvis
  const chest = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 16, 12)), bodyMat);
  chest.scale.set(0.76, 1.06, 1.48);
  chest.position.set(0, 0.84, 0.34);

  const sternum = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 12, 10)), bellyFurMat);
  sternum.scale.set(0.72, 0.85, 1.35);
  sternum.position.set(0, 0.66, 0.42);

  const withers = new THREE.Mesh(track(new THREE.SphereGeometry(0.25, 12, 10)), darkMantleMat);
  withers.scale.set(0.84, 0.72, 1.28);
  withers.position.set(0, 1.04, 0.36);

  const shoulderL = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 10, 8)), bodyMat);
  shoulderL.scale.set(0.68, 1.15, 1.0);
  shoulderL.position.set(-0.18, 0.86, 0.46);
  const shoulderR = shoulderL.clone();
  shoulderR.position.x = 0.18;

  const ribcage = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.27, 0.68, 14)), bodyMat);
  ribcage.rotation.x = Math.PI * 0.54;
  ribcage.position.set(0, 0.84, -0.1);

  const belly = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 12, 10)), bellyFurMat);
  belly.scale.set(0.82, 0.64, 1.85);
  belly.position.set(0, 0.71, 0.02);

  const loin = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 12, 10)), bodyMat);
  loin.scale.set(0.78, 0.84, 1.35);
  loin.position.set(0, 0.85, -0.45);

  const haunches = new THREE.Mesh(track(new THREE.SphereGeometry(0.27, 14, 12)), bodyMat);
  haunches.scale.set(0.82, 0.94, 1.22);
  haunches.position.set(0, 0.82, -0.66);

  // Dark dorsal winter saddle stripe running along the wolf's spine
  const dorsalStripe = new THREE.Mesh(track(new THREE.SphereGeometry(0.19, 12, 10)), darkMantleMat);
  dorsalStripe.scale.set(0.68, 0.45, 3.25);
  dorsalStripe.position.set(0, 1.04, -0.18);

  bodyGroup.add(chest, sternum, withers, shoulderL, shoulderR, ribcage, belly, loin, haunches, dorsalStripe);

  // Thick layered natural fur neck ruff / collar (overlapping sculpted tufts)
  const ruffGeo = track(new THREE.ConeGeometry(0.12, 0.34, 7));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const isTop = Math.cos(a) > 0.35;
    const tuft = new THREE.Mesh(ruffGeo, isTop ? darkMantleMat : bellyFurMat);
    tuft.position.set(Math.sin(a) * 0.21, 0.92 + Math.cos(a) * 0.16, 0.68);
    tuft.rotation.x = -Math.PI * 0.62;
    tuft.rotation.z = -a * 0.4;
    tuft.scale.set(1.05, 0.88 + (i % 3) * 0.14, 0.65);
    bodyGroup.add(tuft);
  }

  // Articulated neck + head group (allows natural sniffing, head scanning, locking on target)
  const headNeck = new THREE.Group();
  headNeck.position.set(0, 0.96, 0.66);
  bodyGroup.add(headNeck);

  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.145, 0.22, 0.46, 12)), bodyMat);
  neck.position.set(0, 0.1, 0.18);
  neck.rotation.x = Math.PI * 0.34;
  const neckThroat = new THREE.Mesh(track(new THREE.SphereGeometry(0.145, 10, 8)), bellyFurMat);
  neckThroat.scale.set(0.88, 0.92, 1.38);
  neckThroat.position.set(0, 0.0, 0.2);
  const neckMane = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 10, 8)), darkMantleMat);
  neckMane.scale.set(0.76, 0.72, 1.65);
  neckMane.position.set(0, 0.21, 0.16);
  headNeck.add(neck, neckThroat, neckMane);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.2, 0.36);
  headNeck.add(headPivot);

  const skull = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 14, 12)), darkMantleMat);
  skull.scale.set(0.95, 0.88, 1.18);
  skull.position.set(0, 0.04, 0.08);

  const browRidge = new THREE.Mesh(track(new THREE.SphereGeometry(0.12, 10, 8)), darkMantleMat);
  browRidge.scale.set(1.22, 0.55, 0.92);
  browRidge.position.set(0, 0.1, 0.17);

  const cheekFur = new THREE.Mesh(track(new THREE.SphereGeometry(0.165, 12, 10)), bellyFurMat);
  cheekFur.scale.set(1.36, 0.62, 0.84);
  cheekFur.position.set(0, -0.05, 0.04);

  // Tapered muzzle + nose bridge + dark leather nose
  const muzzle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.058, 0.105, 0.34, 10)), bodyMat);
  muzzle.rotation.x = Math.PI * 0.52;
  muzzle.position.set(0, -0.01, 0.34);

  const muzzleTop = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 10, 8)), darkMantleMat);
  muzzleTop.scale.set(0.84, 0.62, 2.2);
  muzzleTop.position.set(0, 0.032, 0.31);

  const whiskerL = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 8, 6)), bellyFurMat);
  whiskerL.scale.set(0.9, 0.72, 1.35);
  whiskerL.position.set(-0.042, -0.025, 0.41);
  const whiskerR = whiskerL.clone();
  whiskerR.position.x = 0.042;

  const nose = new THREE.Mesh(track(new THREE.SphereGeometry(0.044, 10, 8)), noseMat);
  nose.scale.set(1.18, 0.85, 0.88);
  nose.position.set(0, 0.0, 0.51);

  // Articulated lower jaw (opens subtly while panting, stalking, or snapping)
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.06, 0.19);
  const jawBone = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.082, 0.28, 8)), bellyFurMat);
  jawBone.rotation.x = Math.PI * 0.52;
  jawBone.position.set(0, -0.022, 0.13);
  const tongue = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.018, 0.18)), mouthMat);
  tongue.position.set(0, 0.0, 0.14);
  const fangL = new THREE.Mesh(track(new THREE.ConeGeometry(0.012, 0.045, 5)), toothMat);
  fangL.position.set(-0.028, 0.02, 0.22);
  const fangR = fangL.clone();
  fangR.position.x = 0.028;
  jaw.add(jawBone, tongue, fangL, fangR);

  // Realistic amber predator eyes with dark pupils
  const eyeGeo = track(new THREE.SphereGeometry(0.028, 10, 8));
  const pupilGeo = track(new THREE.SphereGeometry(0.014, 8, 6));
  const eyeL = new THREE.Mesh(eyeGeo, eyeIrisMat);
  eyeL.position.set(-0.092, 0.072, 0.225);
  const pupilL = new THREE.Mesh(pupilGeo, pupilMat);
  pupilL.position.set(-0.094, 0.072, 0.244);
  const eyeR = new THREE.Mesh(eyeGeo, eyeIrisMat);
  eyeR.position.set(0.092, 0.072, 0.225);
  const pupilR = new THREE.Mesh(pupilGeo, pupilMat);
  pupilR.position.set(0.094, 0.072, 0.244);

  // Pointed triangular lupine ears with darker recessed inner ear
  const earOuterGeo = track(new THREE.ConeGeometry(0.062, 0.22, 6));
  const earInnerGeo = track(new THREE.ConeGeometry(0.036, 0.15, 5));
  const earL = new THREE.Mesh(earOuterGeo, darkMantleMat);
  earL.position.set(-0.105, 0.22, 0.02);
  earL.rotation.set(-0.12, 0.16, 0.22);
  const earInnerL = new THREE.Mesh(earInnerGeo, innerEarMat);
  earInnerL.position.set(0, -0.02, 0.025);
  earL.add(earInnerL);

  const earR = new THREE.Mesh(earOuterGeo, darkMantleMat);
  earR.position.set(0.105, 0.22, 0.02);
  earR.rotation.set(-0.12, -0.16, -0.22);
  const earInnerR = new THREE.Mesh(earInnerGeo, innerEarMat);
  earInnerR.position.set(0, -0.02, 0.025);
  earR.add(earInnerR);

  headPivot.add(skull, browRidge, cheekFur, muzzle, muzzleTop, whiskerL, whiskerR, nose, jaw, eyeL, pupilL, eyeR, pupilR, earL, earR);

  // 4 realistic digitigrade 2-joint lupine legs (hip/shoulder -> knee/elbow/hock -> paw flush at y=0)
  const legs: WolfLegRig[] = [];
  const legSpecs: { x: number; y: number; z: number; isFront: boolean; restHipX: number; restKneeX: number }[] = [
    // Front pair (straighter forearm, slight backward elbow angle)
    { x: -0.19, y: 0.72, z: 0.44, isFront: true, restHipX: 0.1, restKneeX: -0.12 },
    { x: 0.19, y: 0.72, z: 0.44, isFront: true, restHipX: 0.1, restKneeX: -0.12 },
    // Hind pair (distinct muscular thigh angled forward + backward-angled hock!)
    { x: -0.19, y: 0.74, z: -0.58, isFront: false, restHipX: -0.34, restKneeX: 0.56 },
    { x: 0.19, y: 0.74, z: -0.58, isFront: false, restHipX: -0.34, restKneeX: 0.56 },
  ];
  legSpecs.forEach(({ x, y, z, isFront, restHipX, restKneeX }) => {
    const hip = new THREE.Group();
    hip.position.set(x, y, z);
    hip.rotation.x = restHipX;

    const upperLen = isFront ? 0.36 : 0.4;
    const upper = new THREE.Mesh(
      track(new THREE.CylinderGeometry(isFront ? 0.072 : 0.105, isFront ? 0.048 : 0.056, upperLen, 10)),
      isFront ? bodyMat : darkMantleMat
    );
    upper.position.set(0, -upperLen * 0.5, 0);
    hip.add(upper);

    // Subtle joint cap (elbow / stifle)
    const jointCap = new THREE.Mesh(
      track(new THREE.SphereGeometry(isFront ? 0.048 : 0.058, 8, 6)),
      bodyMat
    );
    jointCap.position.set(0, -upperLen, 0);
    hip.add(jointCap);

    const knee = new THREE.Group();
    knee.position.set(0, -upperLen, 0);
    knee.rotation.x = restKneeX;
    hip.add(knee);

    const lowerLen = isFront ? 0.34 : 0.36;
    const lower = new THREE.Mesh(
      track(new THREE.CylinderGeometry(isFront ? 0.046 : 0.052, 0.036, lowerLen, 10)),
      bellyFurMat
    );
    lower.position.set(0, -lowerLen * 0.5, 0);
    knee.add(lower);

    // Sculpted oval lupine paw with dark toe pads grounded flush at y = 0
    const paw = new THREE.Group();
    paw.position.set(0, -lowerLen, 0.035);
    paw.rotation.x = -(restHipX + restKneeX);
    const pawMain = new THREE.Mesh(track(new THREE.SphereGeometry(0.056, 8, 6)), bellyFurMat);
    pawMain.scale.set(0.95, 0.55, 1.42);
    pawMain.position.y = 0.01;
    const pad = new THREE.Mesh(track(new THREE.SphereGeometry(0.044, 6, 5)), pawPadMat);
    pad.scale.set(0.9, 0.32, 1.25);
    pad.position.set(0, -0.008, 0.008);
    paw.add(pawMain, pad);
    knee.add(paw);

    bodyGroup.add(hip);
    legs.push({ hip, knee, isFront, restHipX, restKneeX });
  });

  // Articulated 2-segment bushy arctic wolf tail with dark charcoal tip
  const tailBase = new THREE.Group();
  tailBase.position.set(0, 0.88, -0.92);
  tailBase.rotation.x = -0.85;
  const tailUpper = new THREE.Mesh(track(new THREE.CylinderGeometry(0.088, 0.11, 0.44, 10)), bodyMat);
  tailUpper.rotation.x = Math.PI * 0.5;
  tailUpper.position.set(0, 0, -0.2);
  tailBase.add(tailUpper);

  const tailTip = new THREE.Group();
  tailTip.position.set(0, 0, -0.4);
  tailTip.rotation.x = -0.18;
  const tailLower = new THREE.Mesh(track(new THREE.ConeGeometry(0.115, 0.52, 10)), darkMantleMat);
  tailLower.rotation.x = -Math.PI * 0.5;
  tailLower.position.set(0, 0, -0.24);
  tailTip.add(tailLower);
  tailBase.add(tailTip);
  bodyGroup.add(tailBase);

  // Invisible hit proxy for shooting directly at the wolf
  const hitMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.4, 1.75, 2.85)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  hitMesh.position.set(0, 0.86, 0.12);
  hitMesh.layers.set(1);
  hitMesh.userData = {
    kind: 'ice_beast',
    beastIndex: idx,
    label: '🐺 Loup de Glace · Récupère l’arme pour le combattre',
  };
  group.add(hitMesh);

  const gy = getTerrainHeight(homeX, homeZ);
  const startYaw = rng() * Math.PI * 2;
  group.position.set(homeX, gy, homeZ);
  group.rotation.y = startYaw;

  return {
    group,
    bodyGroup,
    headNeck,
    jaw,
    earL,
    earR,
    legs,
    tailBase,
    tailTip,
    shadow,
    hitMesh,
    bodyMat,
    homeX,
    homeZ,
    waypointX: homeX + Math.cos(startYaw) * patrolRadius * 0.55,
    waypointZ: homeZ + Math.sin(startYaw) * patrolRadius * 0.55,
    patrolAngle: idx * 1.15,
    patrolRadius,
    state: 'patrol',
    stateTimer: 2.2 + rng() * 3.5,
    currentSpeed: 1.4,
    yaw: startYaw,
    targetYaw: startYaw,
    pitch: 0,
    roll: 0,
    gaitPhase: rng() * Math.PI * 2,
    gaitBlend: 0.8,
    lookYaw: 0,
    headPitch: 0,
    earTwitchTimer: 1.5 + rng() * 3.0,
    earTwitchAmt: 0,
    scaleFactor,
    hp: 3,
    maxHp: 3,
    alive: true,
    hitFlash: 0,
    attackCooldown: 0,
    respawnTimer: 0,
    chasing: false,
    dying: false,
    deathTimer: 0,
  };
}

export function AltairIceWorld3D() {
  const { navigatePlanet, quip, playSound } = useQuest();
  const mountRef = useRef<HTMLDivElement>(null);

  const [hudOpen, setHudOpen] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [insideDome, setInsideDome] = useState(false);
  const [nearSpeaker, setNearSpeaker] = useState(false);
  const [nearPortal, setNearPortal] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [distCity, setDistCity] = useState(140);
  const [hp, setHp] = useState(100);
  const [kills, setKills] = useState(0);
  const [damageFlash, setDamageFlash] = useState(false);
  const [muzzleFlash, setMuzzleFlash] = useState(false);
  const [beastAlert, setBeastAlert] = useState(false);
  const [carriedSnowballs, setCarriedSnowballs] = useState(0);
  const [placedSnowballs, setPlacedSnowballs] = useState(0);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [hasSuperWeapon, setHasSuperWeapon] = useState(false);
  const [weaponDeposited, setWeaponDeposited] = useState(false);
  const [nearRack, setNearRack] = useState(false);
  const [dragonHp, setDragonHp] = useState(10);
  const [dragonAlive, setDragonAlive] = useState(true);
  const [respawnBanner, setRespawnBanner] = useState(false);
  const [blizzardActive, setBlizzardActive] = useState(false);
  const blizzardDismissRef = useRef<() => void>(() => {});
  const rackToggleRef = useRef<() => void>(() => {});

  const carriedRef = useRef(0);
  const placedRef = useRef(0);
  const vaultUnlockedRef = useRef(false);
  const superWeaponRef = useRef(false);
  const weaponDepositedRef = useRef(false);

  const posRef = useRef(new THREE.Vector3(SPAWN_POS.x, EYE_HEIGHT, SPAWN_POS.z));
  const yawRef = useRef(0);
  const targetYawRef = useRef(0);
  const pitchRef = useRef(0.0);
  const targetPitchRef = useRef(0.0);
  const heldKeysRef = useRef<Set<string>>(new Set());
  const hpRef = useRef(100);
  const fireFnRef = useRef<() => void>(() => {});

  const navRef = useRef({ navigatePlanet, quip, playSound });
  navRef.current = { navigatePlanet, quip, playSound };

  const holdKey = useCallback((code: string, down: boolean) => {
    if (down) heldKeysRef.current.add(code);
    else heldKeysRef.current.delete(code);
  }, []);

  const resetToStart = useCallback(() => {
    const sy = getTerrainHeight(SPAWN_POS.x, SPAWN_POS.z);
    posRef.current.set(SPAWN_POS.x, sy + EYE_HEIGHT, SPAWN_POS.z);
    yawRef.current = 0;
    targetYawRef.current = 0;
    pitchRef.current = 0;
    targetPitchRef.current = 0;
    hpRef.current = 100;
    setHp(100);
  }, []);

  const goTitanAi = useCallback(() => {
    playSound('ok');
    quip('Retour quantique dans le Sanctuaire IA de Titan !');
    navigatePlanet('titan_ai');
  }, [navigatePlanet, playSound, quip]);

  const openStory = useCallback(() => {
    setChapterIdx(0);
    setStoryOpen(true);
    playSound('ok');
  }, [playSound]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const swGL = detectSoftwareWebGL();
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;

    container.innerHTML = '';
    const renderer = createThreeRenderer(container, swGL);
    renderer.toneMappingExposure = 1.08;
    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.cursor = 'crosshair';

    const scene = new THREE.Scene();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Realistic sub-arctic polar twilight lighting + crisp directional key & rim
    const fog = new THREE.FogExp2(0x6e8dad, 0.032);
    scene.fog = fog;
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.15, 320);
    camera.rotation.order = 'YXZ';
    scene.add(camera);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(r: T): T => {
      disposables.push(r);
      return r;
    };

    // Sky dome + diffused glaring Altaïr star + faint secondary blue polar corona
    const skyDome = new THREE.Mesh(
      track(new THREE.SphereGeometry(240, 36, 20)),
      track(new THREE.MeshBasicMaterial({ map: track(createAltairSkyTexture()), side: THREE.BackSide, fog: false }))
    );
    scene.add(skyDome);

    const altairDisc = new THREE.Mesh(
      track(new THREE.SphereGeometry(9.5, 24, 16)),
      track(new THREE.MeshBasicMaterial({ color: 0xeef7ff, transparent: true, opacity: 0.86, fog: false }))
    );
    altairDisc.position.set(22, 64, -172);
    const altairGlow = new THREE.Mesh(
      track(new THREE.SphereGeometry(24, 20, 14)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x99ccff,
          transparent: true,
          opacity: 0.22,
          fog: false,
          depthWrite: false,
        })
      )
    );
    altairGlow.position.copy(altairDisc.position);
    scene.add(altairDisc, altairGlow);

    // Lighting (crisp icy blue key from Altaïr + subtle cool hemisphere + warm bounce near vault/city)
    scene.add(new THREE.HemisphereLight(0xd9ecff, 0x263950, 1.38));
    const dirLight = new THREE.DirectionalLight(0xe0f2fe, 1.75);
    dirLight.position.set(34, 58, -42);
    scene.add(dirLight);
    const backFillLight = new THREE.DirectionalLight(0x88b4e6, 0.55);
    backFillLight.position.set(-40, 26, 60);
    scene.add(backFillLight);

    const cityWarmLight = new THREE.PointLight(0xffb86b, 20, 74, 1.3);
    cityWarmLight.position.set(CITY_CENTER.x, 10.5, CITY_CENTER.z);
    scene.add(cityWarmLight);

    const portalLight = new THREE.PointLight(0x22d3ee, 11, 26, 1.45);
    portalLight.position.set(PORTAL_POS.x, 3.2, PORTAL_POS.z);
    scene.add(portalLight);

    // Realistic sculpted high-detail snow terrain (320x320, 128x128 segments) for the expanded city
    const { map: snowMap, bump: snowBump, roughness: snowRough } = createSnowTextures(maxAniso);
    track(snowMap);
    track(snowBump);
    track(snowRough);
    const terrainGeo = track(new THREE.PlaneGeometry(320, 320, 128, 128));
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      posAttr.setY(i, getTerrainHeight(vx, vz));
    }
    terrainGeo.computeVertexNormals();
    const terrainMat = track(
      new THREE.MeshStandardMaterial({
        map: snowMap,
        bumpMap: snowBump,
        bumpScale: 0.34,
        roughnessMap: snowRough,
        roughness: 0.86,
        metalness: 0.06,
      })
    );
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrain);

    // Shared realistic rock & translucent glacier ice materials
    const { map: rockMap, bump: rockBump } = createGlacialRockTextures(maxAniso);
    track(rockMap);
    track(rockBump);
    const glacierIceTex = track(createGlacierIceTexture(maxAniso));
    const rockMat = track(
      new THREE.MeshStandardMaterial({
        map: rockMap,
        bumpMap: rockBump,
        bumpScale: 0.42,
        color: 0x73889e,
        roughness: 0.9,
        metalness: 0.08,
      })
    );
    const iceMat = track(
      new THREE.MeshPhysicalMaterial({
        map: glacierIceTex,
        color: 0x99e0ff,
        emissive: 0x0c4a6e,
        emissiveIntensity: 0.2,
        roughness: 0.16,
        metalness: 0.18,
        clearcoat: 0.85,
        transparent: true,
        opacity: 0.92,
      })
    );
    const snowCapMat = track(
      new THREE.MeshStandardMaterial({
        map: snowMap,
        bumpMap: snowBump,
        bumpScale: 0.18,
        color: 0xeaf4fc,
        roughness: 0.84,
        metalness: 0.03,
      })
    );

    // Initialize player safely on ground height facing the "P" arrival clearing
    posRef.current.set(SPAWN_POS.x, getTerrainHeight(SPAWN_POS.x, SPAWN_POS.z) + EYE_HEIGHT, SPAWN_POS.z);

    // Crisp recessed bootprint pairs leading from spawn past the "P" terrace into the hidden canyon
    const printGeo = track(new THREE.CircleGeometry(0.24, 12));
    const printMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x4b6a88,
        roughness: 0.95,
        metalness: 0.02,
        transparent: true,
        opacity: 0.78,
      })
    );
    const printRimMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xeef6fc,
        roughness: 0.9,
        transparent: true,
        opacity: 0.48,
      })
    );
    const addFootprint = (fx: number, fz: number, yaw: number) => {
      const fy = getTerrainHeight(fx, fz) + 0.03;
      const rim = new THREE.Mesh(printGeo, printRimMat);
      rim.rotation.set(-Math.PI / 2, 0, yaw);
      rim.scale.set(0.95, 1.55, 1);
      rim.position.set(fx, fy - 0.005, fz);
      const print = new THREE.Mesh(printGeo, printMat);
      print.rotation.set(-Math.PI / 2, 0, yaw);
      print.scale.set(0.68, 1.24, 1);
      print.position.set(fx, fy, fz);
      scene.add(rim, print);
    };
    let stepIdx = 0;
    for (let z = 81.2; z >= -34; z -= 1.48) {
      let tx = trailXAtZ(z);
      if (z > 62) {
        // Gently bend the trail from spawn around the west side of the "P" puzzle terrace
        const blend = THREE.MathUtils.smoothstep(z, 62, 74);
        tx = THREE.MathUtils.lerp(trailXAtZ(z), z > 76 ? -0.4 : -3.4, blend);
      }
      const nextZ = z - 1.48;
      let nextTx = trailXAtZ(nextZ);
      if (nextZ > 62) {
        const blend = THREE.MathUtils.smoothstep(nextZ, 62, 74);
        nextTx = THREE.MathUtils.lerp(trailXAtZ(nextZ), nextZ > 76 ? -0.4 : -3.4, blend);
      }
      const yaw = Math.atan2(nextTx - tx, nextZ - z);
      const side = stepIdx % 2 === 0 ? -0.28 : 0.28;
      addFootprint(tx + side, z, yaw);
      stepIdx++;
    }

    // Weathered expedition trail marker poles with solar cages & tiny fluttering pennants
    const poleMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.42 }));
    const beaconGlowMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    const pennantMat = track(
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.88, side: THREE.DoubleSide })
    );
    const markerFlags: THREE.Mesh[] = [];
    for (let z = 62; z >= -28; z -= 15) {
      const bx = trailXAtZ(z) + (z % 30 === 0 ? 3.5 : -3.5);
      const by = getTerrainHeight(bx, z);
      const poleGrp = new THREE.Group();
      poleGrp.position.set(bx, by, z);
      poleGrp.rotation.z = (z % 2 === 0 ? 1 : -1) * 0.06;
      const baseRock = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.45, 0)), rockMat);
      baseRock.scale.set(1.2, 0.55, 1.2);
      baseRock.position.y = 0.14;
      const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.09, 2.75, 8)), poleMat);
      pole.position.y = 1.38;
      const lamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 10, 8)), beaconGlowMat);
      lamp.position.y = 2.82;
      const flag = new THREE.Mesh(track(new THREE.PlaneGeometry(0.65, 0.24)), pennantMat);
      flag.position.set(0.35, 2.38, 0);
      poleGrp.add(baseRock, pole, lamp, flag);
      scene.add(poleGrp);
      markerFlags.push(flag);
    }

    // Helper for clearing check so trees/boulders never hide the arrival "P", bunker, or snowballs
    // 17 pickable snowballs for 12 sockets (a few extras scattered naturally so players have margin)
    const snowballSpawns: [number, number][] = [
      [-4.2, 81.2],
      [3.9, 80.8],
      [-6.8, 77.2],
      [1.2, 74.6],
      [-5.1, 71.8],
      [3.4, 71.2],
      [-8.5, 72.8],
      [-2.8, 66.8],
      [1.8, 67.2],
      [-5.8, 65.4],
      [5.2, 84.4],
      [-4.6, 86.2],
      [-1.9, 78.6],
      [2.6, 83.2],
      [-6.4, 83.4],
      [0.4, 70.4],
      [-3.5, 75.1],
    ];
    const isClearOfKeyAreas = (x: number, z: number, minPad = 2.4): boolean => {
      if (Math.hypot(x - SPAWN_POS.x, z - SPAWN_POS.z) < 4.5 + minPad) return false;
      if (Math.hypot(x - PUZZLE_CENTER.x, z - PUZZLE_CENTER.z) < 4.2 + minPad) return false;
      if (Math.hypot(x - VAULT_POS.x, z - VAULT_POS.z) < 5.2 + minPad) return false;
      if (Math.hypot(x - CITY_CENTER.x, z - CITY_CENTER.z) < SHIELD_RADIUS + 4.0) return false;
      if (z > -32 && z < 66 && Math.abs(x - trailXAtZ(z)) < 5.0 + minPad * 0.5) return false;
      for (const [sx, sz] of snowballSpawns) {
        if (Math.hypot(x - sx, z - sz) < 1.8) return false;
      }
      return true;
    };

    // === 1. DISTANT 360° ALPINE GLACIER MOUNTAIN PANORAMA ===
    const mountainRng = seededRand(7741);
    const peakGeo = track(new THREE.ConeGeometry(22, 48, 7));
    const capGeo = track(new THREE.ConeGeometry(13.2, 22, 7));
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + (mountainRng() - 0.5) * 0.08;
      const dist = 152 + mountainRng() * 32;
      const mx = Math.sin(a) * dist;
      const mz = Math.cos(a) * dist - 14;
      const mGrp = new THREE.Group();
      const sXZ = 0.9 + mountainRng() * 0.95;
      const sY = 0.85 + mountainRng() * 1.1;
      const body = new THREE.Mesh(peakGeo, rockMat);
      body.scale.set(sXZ, sY, sXZ * (0.85 + mountainRng() * 0.3));
      body.position.y = 18 * sY;
      body.rotation.y = mountainRng() * Math.PI;
      const cap = new THREE.Mesh(capGeo, snowCapMat);
      cap.scale.set(sXZ * 0.96, sY * 0.88, sXZ * 0.92);
      cap.position.y = 30.8 * sY;
      cap.rotation.y = body.rotation.y + 0.12;
      mGrp.add(body, cap);
      mGrp.position.set(mx, -2, mz);
      scene.add(mGrp);
    }

    // === 2. SCULPTED GLACIAL CLIFFS, LAYERED BOULDERS & BLUE ICE SERACS ===
    const rockRng = seededRand(3108);
    const boulderGeo = track(new THREE.DodecahedronGeometry(1.0, 1));
    {
      const bp = boulderGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < bp.count; i++) {
        const vx = bp.getX(i);
        const vy = bp.getY(i);
        const vz = bp.getZ(i);
        const warp = 0.82 + 0.32 * Math.sin(vx * 3.1 + vz * 2.4) * Math.cos(vy * 2.7);
        bp.setXYZ(i, vx * warp, vy * warp * 0.82, vz * warp);
      }
      boulderGeo.computeVertexNormals();
    }
    const seracGeo = track(new THREE.CylinderGeometry(0.18, 1.0, 4.6, 5));
    const snowDrapGeo = track(new THREE.SphereGeometry(0.95, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.5));

    // Canyon cliff outcrops & crystalline serac ridges
    for (let i = 0; i < 64; i++) {
      const z = 92 - i * 2.85;
      const cx = z < -28 ? CITY_CENTER.x : trailXAtZ(z);
      const side = i % 2 === 0 ? -1 : 1;
      const distOut = z < -28 ? 48 + rockRng() * 18 : z > 62 ? 13.5 + rockRng() * 11 : 11.5 + rockRng() * 9;
      const rx = cx + side * distOut;
      if (!isClearOfKeyAreas(rx, z, 2.2)) continue;
      const ry = getTerrainHeight(rx, z);

      if (i % 4 === 0) {
        // Translucent jagged blue glacier ice serac cluster
        const serac = new THREE.Group();
        serac.position.set(rx, ry - 0.6, z);
        const count = 2 + Math.floor(rockRng() * 2);
        for (let k = 0; k < count; k++) {
          const hScale = 0.9 + rockRng() * 1.9;
          const shard = new THREE.Mesh(seracGeo, iceMat);
          shard.scale.set(0.75 + rockRng() * 1.0, hScale, 0.75 + rockRng() * 0.9);
          shard.position.set((rockRng() - 0.5) * 2.1, hScale * 1.4, (rockRng() - 0.5) * 2.1);
          shard.rotation.set((rockRng() - 0.5) * 0.36, rockRng() * Math.PI, (rockRng() - 0.5) * 0.38);
          serac.add(shard);
        }
        scene.add(serac);
      } else {
        // Layered dark granite cliff boulder topped with a snow pillow
        const bGrp = new THREE.Group();
        bGrp.position.set(rx, ry - 0.45, z);
        const sx = 2.0 + rockRng() * 3.8;
        const sy = 1.6 + rockRng() * 4.4;
        const sz = 2.0 + rockRng() * 3.4;
        const stone = new THREE.Mesh(boulderGeo, rockMat);
        stone.scale.set(sx, sy, sz);
        stone.position.y = sy * 0.48;
        stone.rotation.set(rockRng() * 0.3, rockRng() * Math.PI, rockRng() * 0.3);
        const snowTop = new THREE.Mesh(snowDrapGeo, snowCapMat);
        snowTop.scale.set(sx * 0.86, Math.max(0.55, sy * 0.28), sz * 0.84);
        snowTop.position.y = sy * 0.88;
        bGrp.add(stone, snowTop);
        scene.add(bGrp);
      }
    }

    // Small foreground snow-dusted rocks around the arrival clearing for realistic micro-detail
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + rockRng() * 0.22;
      const rad = 5.6 + rockRng() * 9.5;
      const rx = PUZZLE_CENTER.x + Math.cos(ang) * rad;
      const rz = PUZZLE_CENTER.z + Math.sin(ang) * rad + 2.0;
      if (!isClearOfKeyAreas(rx, rz, 0.2)) continue;
      const ry = getTerrainHeight(rx, rz);
      const stone = new THREE.Mesh(boulderGeo, i % 5 === 0 ? iceMat : rockMat);
      const sc = 0.32 + rockRng() * 0.65;
      stone.scale.set(sc * 1.35, sc * 0.68, sc * 1.15);
      stone.position.set(rx, ry + sc * 0.14, rz);
      stone.rotation.set(rockRng() * 0.4, rockRng() * Math.PI, rockRng() * 0.3);
      scene.add(stone);
    }

    // === 3. REALISTIC SNOW-LADEN BOREAL ALPINE PINES ===
    const treeRng = seededRand(9407);
    const barkMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2f28, roughness: 0.96, metalness: 0.02 }));
    const pineNeedlesMat = track(
      new THREE.MeshStandardMaterial({ color: 0x203b38, roughness: 0.92, metalness: 0.02 })
    );
    const pineFrostMat = track(
      new THREE.MeshStandardMaterial({ color: 0xdcebf7, roughness: 0.88, metalness: 0.02 })
    );
    const trunkGeo = track(new THREE.CylinderGeometry(0.08, 0.22, 2.2, 7));
    const boughGeo = track(new THREE.ConeGeometry(1.0, 1.55, 7));
    const frostCapGeo = track(new THREE.ConeGeometry(0.92, 0.72, 7));

    const addAlpinePine = (tx: number, tz: number, scale: number) => {
      const ty = getTerrainHeight(tx, tz);
      const g = new THREE.Group();
      g.position.set(tx, ty - 0.15, tz);
      g.scale.setScalar(scale);
      g.rotation.y = treeRng() * Math.PI * 2;
      g.rotation.z = (treeRng() - 0.5) * 0.08;

      const trunk = new THREE.Mesh(trunkGeo, barkMat);
      trunk.position.y = 1.05;
      g.add(trunk);

      const tiers = 4;
      for (let t = 0; t < tiers; t++) {
        const frac = t / (tiers - 1);
        const radius = THREE.MathUtils.lerp(1.55, 0.58, frac);
        const y = 1.65 + t * 1.15;
        const bough = new THREE.Mesh(boughGeo, pineNeedlesMat);
        bough.scale.set(radius, 0.92 + frac * 0.15, radius);
        bough.position.y = y;
        bough.rotation.y = t * 0.6;
        const snowDust = new THREE.Mesh(frostCapGeo, pineFrostMat);
        snowDust.scale.set(radius * 0.96, 0.68, radius * 0.96);
        snowDust.position.y = y + 0.34;
        snowDust.rotation.y = t * 0.6;
        g.add(bough, snowDust);
      }
      scene.add(g);
    };

    for (let i = 0; i < 96; i++) {
      const z = 92 - treeRng() * 172;
      const cx = z < -28 ? CITY_CENTER.x : trailXAtZ(z);
      const side = i % 2 === 0 ? -1 : 1;
      const distOut = z < -28 ? 44 + treeRng() * 24 : z > 60 ? 7.8 + treeRng() * 18 : 7.5 + treeRng() * 16;
      const tx = cx + side * distOut;
      if (!isClearOfKeyAreas(tx, z, 1.4)) continue;
      if (getTerrainHeight(tx, z) > 10.5) continue;
      addAlpinePine(tx, z, 0.78 + treeRng() * 0.98);
    }

    // Extra scenic pines framing the arrival ridge (never obstructing the "P" or snowballs)
    const arrivalPines: [number, number, number][] = [
      [-10.2, 82.0, 1.25],
      [-11.8, 75.5, 1.45],
      [-9.5, 67.2, 1.18],
      [9.4, 82.5, 1.32],
      [10.8, 76.2, 1.12],
      [8.6, 62.5, 1.28],
    ];
    arrivalPines.forEach(([tx, tz, sc]) => {
      if (isClearOfKeyAreas(tx, tz, 0.2)) addAlpinePine(tx, tz, sc);
    });

    // Subtle low-lying drifting ground mist / spindrift patches sweeping across the snow
    const mistPatchMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xdcebf7,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const mistGeo = track(new THREE.CircleGeometry(6.5, 16));
    const groundMists: { mesh: THREE.Mesh; baseX: number; speed: number; phase: number }[] = [];
    for (let i = 0; i < 16; i++) {
      const mz = 82 - i * 8.2;
      const mx = (mz > 62 ? PUZZLE_CENTER.x : trailXAtZ(mz)) + (i % 2 === 0 ? -4.5 : 4.5);
      const my = getTerrainHeight(mx, mz) + 0.45;
      const m = new THREE.Mesh(mistGeo, mistPatchMat);
      m.rotation.x = -Math.PI * 0.5;
      m.position.set(mx, my, mz);
      scene.add(m);
      groundMists.push({ mesh: m, baseX: mx, speed: 0.45 + (i % 4) * 0.18, phase: i * 1.1 });
    }

    // ===== PROTECTED ICE CITY INSIDE THE HIDDEN VALLEY =====
    const cityGroup = new THREE.Group();
    cityGroup.position.copy(CITY_CENTER);
    scene.add(cityGroup);

    // Paved icy plaza floor inside the dome
    const plazaMat = track(
      new THREE.MeshStandardMaterial({ color: 0x8fb0cf, roughness: 0.32, metalness: 0.25 })
    );
    const plaza = new THREE.Mesh(track(new THREE.CircleGeometry(SHIELD_RADIUS - 0.8, 48)), plazaMat);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 0.04;
    cityGroup.add(plaza);

    // Concentric glowing heating grid rings + radial avenues across the expanded plaza
    const warmAmberMat = track(new THREE.MeshBasicMaterial({ color: 0xffc873 }));
    const cyanGlowMat = track(new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    [6.5, 14.5, 23.5, 32.5].forEach((r, idx) => {
      const ring = new THREE.Mesh(
        track(new THREE.TorusGeometry(r, 0.1, 6, 64)),
        idx % 2 === 1 ? warmAmberMat : cyanGlowMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.07;
      cityGroup.add(ring);
    });
    const walkwayMat = track(
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.35 })
    );
    [0, Math.PI * 0.5, Math.PI * 0.25, -Math.PI * 0.25].forEach((ang, i) => {
      const strip = new THREE.Mesh(
        track(new THREE.BoxGeometry(i < 2 ? 3.2 : 1.8, 0.06, SHIELD_RADIUS * 1.9)),
        walkwayMat
      );
      strip.rotation.y = ang;
      strip.position.y = 0.05;
      cityGroup.add(strip);
    });

    // Realistic Ice-Crystal Towers (12 soaring spires forming an expansive skyline inside the dome)
    const glassTowerMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd0f0ff,
        emissive: 0x0c4a6e,
        emissiveIntensity: 0.32,
        roughness: 0.12,
        metalness: 0.5,
      })
    );
    const darkMetalMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.78 })
    );
    const towerSpecs = [
      { x: -13.5, z: -7.5, h: 17.5, r: 2.3 },
      { x: 13.8, z: -6.8, h: 19.2, r: 2.5 },
      { x: -10.5, z: -18.5, h: 15.0, r: 2.1 },
      { x: 11.2, z: -17.8, h: 16.5, r: 2.2 },
      { x: -20.5, z: 6.5, h: 13.5, r: 2.0 },
      { x: 20.6, z: 6.8, h: 14.2, r: 2.1 },
      { x: -25.8, z: -5.5, h: 21.5, r: 2.6 },
      { x: 26.2, z: -6.2, h: 22.8, r: 2.7 },
      { x: -22.5, z: -18.2, h: 18.8, r: 2.35 },
      { x: 22.8, z: -18.0, h: 19.4, r: 2.4 },
      { x: -16.8, z: 19.5, h: 12.6, r: 1.9 },
      { x: 17.2, z: 19.2, h: 13.0, r: 1.95 },
    ];
    towerSpecs.forEach((t) => {
      const tg = new THREE.Group();
      tg.position.set(t.x, 0, t.z);
      const base = new THREE.Mesh(track(new THREE.CylinderGeometry(t.r * 1.15, t.r * 1.32, 2.2, 8)), darkMetalMat);
      base.position.y = 1.1;
      const body = new THREE.Mesh(track(new THREE.CylinderGeometry(t.r * 0.58, t.r, t.h, 8)), glassTowerMat);
      body.position.y = t.h * 0.5 + 1.4;
      const crown = new THREE.Mesh(track(new THREE.ConeGeometry(t.r * 0.72, 3.8, 8)), iceMat);
      crown.position.y = t.h + 3.2;
      tg.add(base, body, crown);

      // Warm lit habitat window rings
      for (let y = 4; y < t.h - 1; y += 2.6) {
        const wRing = new THREE.Mesh(
          track(new THREE.TorusGeometry(t.r * (1 - (y / t.h) * 0.36), 0.11, 6, 8)),
          warmAmberMat
        );
        wRing.rotation.x = Math.PI / 2;
        wRing.position.y = y;
        tg.add(wRing);
      }
      cityGroup.add(tg);
    });

    // Subtle elevated sky-bridges linking paired crystalline districts
    [
      { x1: -13.5, z1: -7.5, x2: -25.8, z2: -5.5, y: 10.5 },
      { x1: 13.8, z1: -6.8, x2: 26.2, z2: -6.2, y: 11.2 },
    ].forEach(({ x1, z1, x2, z2, y }) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.85, len)), glassTowerMat);
      bridge.position.set((x1 + x2) * 0.5, y, (z1 + z2) * 0.5);
      bridge.rotation.y = Math.atan2(x2 - x1, z2 - z1);
      cityGroup.add(bridge);
    });

    // Realistic insulated shelters / dome-igloo habitats across inner & outer neighborhoods (10 total!)
    const shelterSpecs = [
      { x: -8.2, z: 7.5, rot: 0.75 },
      { x: 8.4, z: 7.2, rot: -0.75 },
      { x: -10.5, z: 0.5, rot: 1.2 },
      { x: 10.6, z: 0.4, rot: -1.2 },
      { x: -18.5, z: 12.8, rot: 0.55 },
      { x: 18.8, z: 12.5, rot: -0.55 },
      { x: -24.5, z: 1.8, rot: 1.4 },
      { x: 24.8, z: 1.5, rot: -1.4 },
      { x: -16.2, z: -12.8, rot: 0.45 },
      { x: 16.4, z: -12.5, rot: -0.45 },
    ];
    shelterSpecs.forEach((s) => {
      const sg = new THREE.Group();
      sg.position.set(s.x, 0, s.z);
      sg.rotation.y = s.rot;

      const dome = new THREE.Mesh(
        track(new THREE.SphereGeometry(2.6, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
        track(new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.42, metalness: 0.18 }))
      );
      const ribs = new THREE.Mesh(
        track(new THREE.TorusGeometry(2.62, 0.08, 6, 20, Math.PI)),
        darkMetalMat
      );
      const airlock = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.8, 1.4)), darkMetalMat);
      airlock.position.set(0, 0.9, 2.35);
      const doorGlow = new THREE.Mesh(track(new THREE.BoxGeometry(0.86, 1.38, 0.08)), warmAmberMat);
      doorGlow.position.set(0, 0.78, 3.06);
      const roofBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 8, 6)), warmAmberMat);
      roofBeacon.position.set(0, 2.72, 0);
      sg.add(dome, ribs, airlock, doorGlow, roofBeacon);
      cityGroup.add(sg);
    });

    // === MOUNTAIN-INTEGRATED SHELTERS carved directly into the rear glacial cliff (7 grand bunkers!) ===
    const mountainShelterMat = rockMat;
    const mountainAngles = [-1.26, -0.88, -0.48, 0, 0.48, 0.88, 1.26];
    mountainAngles.forEach((ang, idx) => {
      const mr = SHIELD_RADIUS + 5.2;
      const mx = Math.sin(ang) * mr;
      const mz = -Math.cos(ang) * mr;
      const cave = new THREE.Group();
      cave.position.set(mx, 0, mz);
      cave.rotation.y = -ang;

      // Sculpted rock/mountain cliff buttress surrounding the recessed shelter
      const rockMound = new THREE.Mesh(
        track(new THREE.DodecahedronGeometry(7.6, 1)),
        mountainShelterMat
      );
      rockMound.scale.set(1.32, 1.18, 0.95);
      rockMound.position.set(0, 4.6, -3.9);
      const snowCap = new THREE.Mesh(
        track(new THREE.SphereGeometry(6.2, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45)),
        snowCapMat
      );
      snowCap.scale.set(1.36, 0.58, 1.0);
      snowCap.position.set(0, 10.1, -3.9);

      // Titanium arched bulkhead embedded right inside the rock cliff
      const archFrame = new THREE.Mesh(
        track(new THREE.TorusGeometry(3.4, 0.44, 10, 20, Math.PI)),
        darkMetalMat
      );
      archFrame.position.set(0, 0.4, 0.45);
      const recessWall = new THREE.Mesh(
        track(new THREE.CylinderGeometry(3.35, 3.35, 1.6, 16, 1, false, 0, Math.PI)),
        darkMetalMat
      );
      recessWall.rotation.set(0, Math.PI * 0.5, Math.PI * 0.5);
      recessWall.position.set(0, 0.4, -0.35);

      // Warm glowing residential windows & recessed shelter airlock door
      const door = new THREE.Mesh(track(new THREE.BoxGeometry(1.55, 2.35, 0.24)), warmAmberMat);
      door.position.set(0, 1.25, 0.52);
      [-1.8, 1.8].forEach((wx) => {
        const win = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 1.05, 0.16)), warmAmberMat);
        win.position.set(wx, 1.95, 0.5);
        cave.add(win);
      });
      if (idx === 3 || idx === 1 || idx === 5) {
        // Upper terrace bunker window inside the mountain cliffs
        const upperWin = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 0.95, 0.18)), cyanGlowMat);
        upperWin.position.set(0, 5.4, 0.2);
        cave.add(upperWin);
      }

      cave.add(rockMound, snowCap, archFrame, recessWall, door);
      cityGroup.add(cave);
    });

    // Translucent Hexagonal Force Field Dome protecting the entire Ice City!
    const hexTex = track(createHexShieldTexture());
    const shieldMat = track(
      new THREE.MeshBasicMaterial({
        map: hexTex,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const shieldDome = new THREE.Mesh(
      track(new THREE.SphereGeometry(SHIELD_RADIUS, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.54)),
      shieldMat
    );
    shieldDome.position.y = -0.5;
    cityGroup.add(shieldDome);

    // Shield emitter base ring & glowing south entrance arch
    const baseRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(SHIELD_RADIUS - 0.15, 0.36, 10, 64)),
      darkMetalMat
    );
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.25;
    cityGroup.add(baseRing);

    const gateArch = new THREE.Mesh(
      track(new THREE.TorusGeometry(4.2, 0.32, 10, 32, Math.PI)),
      cyanGlowMat
    );
    gateArch.position.set(0, 0.2, SHIELD_RADIUS - 0.35);
    cityGroup.add(gateArch);

    // Futuristic Weapon Deposit Rack just inside the Ice City dome entrance
    const rackGroup = new THREE.Group();
    const rackWorldX = 3.5;
    const rackWorldZ = -34.4;
    rackGroup.position.set(rackWorldX, getTerrainHeight(rackWorldX, rackWorldZ), rackWorldZ);
    rackGroup.rotation.y = -0.36;
    const rackPlinth = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 0.36, 0.92)), darkMetalMat);
    rackPlinth.position.y = 0.18;
    const rackCollar = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.44, 0.08, 1.0)),
      track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.28 }))
    );
    rackCollar.position.y = 0.36;
    const rackBackPanel = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.1, 1.85, 0.18)),
      track(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.35 }))
    );
    rackBackPanel.position.set(0, 1.24, -0.32);
    const rackSignMat = track(
      new THREE.MeshBasicMaterial({ map: track(createWeaponRackSignTexture(maxAniso)) })
    );
    const rackSign = new THREE.Mesh(track(new THREE.PlaneGeometry(1.62, 0.8)), rackSignMat);
    rackSign.position.set(0, 1.66, -0.22);
    const rackClampMat = track(new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    const clampL = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.36, 0.28)), rackClampMat);
    clampL.position.set(-0.56, 0.98, -0.14);
    const clampR = clampL.clone();
    clampR.position.x = 0.56;
    const rackShelf = new THREE.Mesh(track(new THREE.BoxGeometry(1.88, 0.08, 0.44)), darkMetalMat);
    rackShelf.position.set(0, 0.76, -0.06);
    const rackLight = new THREE.PointLight(0x38bdf8, 2.2, 9, 1.5);
    rackLight.position.set(0, 1.8, 0.65);

    const depositedRifle = buildCryoPlasmaRifle(track);
    depositedRifle.group.scale.setScalar(0.86);
    depositedRifle.group.rotation.set(0, Math.PI * 0.5, 0);
    depositedRifle.group.position.set(-0.08, 1.0, 0.02);
    depositedRifle.group.visible = false;

    const rackHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.55, 2.25, 1.25)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    rackHit.position.set(0, 1.15, 0.05);
    rackHit.layers.set(1);
    rackHit.userData = {
      kind: 'weapon_rack',
      label: '🛡️ Râtelier de la Cité · Déposer l’arme',
    };
    rackGroup.add(
      rackPlinth,
      rackCollar,
      rackBackPanel,
      rackSign,
      clampL,
      clampR,
      rackShelf,
      rackLight,
      depositedRifle.group,
      rackHit
    );
    scene.add(rackGroup);

    // Interactive black-and-red mystery box among the rocks with a hilarious surprise inside!
    const relic = new THREE.Group();
    const relicY = getTerrainHeight(11.5, -24);
    relic.position.set(11.5, relicY + 0.42, -24);
    relic.rotation.set(0.08, -0.58, 0.06);

    const relicBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 0.92, 1.22)), darkMetalMat);
    relicBase.position.y = 0.0;
    const relicRedTrim = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.46, 0.1, 1.26)),
      track(new THREE.MeshBasicMaterial({ color: 0xef4444 }))
    );
    relicRedTrim.position.y = 0.36;
    const relicEye = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.76, 0.16, 0.1)),
      track(new THREE.MeshBasicMaterial({ color: 0xff2a3c }))
    );
    relicEye.position.set(0, 0.06, 0.62);

    // Hinged lid pivoted at the back top edge so it flings open!
    const relicLid = new THREE.Group();
    relicLid.position.set(0, 0.46, -0.61);
    const lidMesh = new THREE.Mesh(track(new THREE.BoxGeometry(1.46, 0.22, 1.26)), darkMetalMat);
    lidMesh.position.set(0, 0.11, 0.61);
    const lidStripe = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.95, 0.04, 0.22)),
      track(new THREE.MeshBasicMaterial({ color: 0xff2a3c }))
    );
    lidStripe.position.set(0, 0.23, 0.61);
    relicLid.add(lidMesh, lidStripe);

    // Hilarious jack-in-the-box mini-robot + rubber ducky + party hat + cardboard sign!
    const surpriseGroup = new THREE.Group();
    surpriseGroup.position.set(0, 0.15, 0);
    surpriseGroup.scale.setScalar(0.01);
    surpriseGroup.visible = false;

    const springMat = track(
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 })
    );
    const springGroup = new THREE.Group();
    for (let s = 0; s < 5; s++) {
      const coil = new THREE.Mesh(track(new THREE.TorusGeometry(0.18, 0.026, 6, 16)), springMat);
      coil.rotation.x = Math.PI * 0.5;
      coil.position.y = s * 0.16;
      springGroup.add(coil);
    }
    const bobHead = new THREE.Group();
    bobHead.position.y = 0.88;

    const miniBotBody = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.56, 0.5, 0.44)),
      track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.35 }))
    );
    // Giant goofy white googly eyes
    const googlyWhiteMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const googlyPupilMat = track(new THREE.MeshBasicMaterial({ color: 0x0f172a }));
    const gEyeL = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 10, 8)), googlyWhiteMat);
    gEyeL.position.set(-0.14, 0.08, 0.22);
    const gPupL = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 8, 6)), googlyPupilMat);
    gPupL.position.set(-0.11, 0.12, 0.31);
    const gEyeR = new THREE.Mesh(track(new THREE.SphereGeometry(0.13, 10, 8)), googlyWhiteMat);
    gEyeR.position.set(0.15, 0.06, 0.22);
    const gPupR = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 8, 6)), googlyPupilMat);
    gPupR.position.set(0.18, 0.02, 0.32);

    // Goofy striped birthday party hat + golden pom-pom!
    const partyHat = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.22, 0.48, 12)),
      track(new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.6 }))
    );
    partyHat.position.set(0, 0.46, 0);
    partyHat.rotation.z = -0.18;
    const pomPom = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.075, 10, 8)),
      track(new THREE.MeshBasicMaterial({ color: 0xfde047 }))
    );
    pomPom.position.set(0.05, 0.72, 0);

    // Tiny waving stick arms: left holds a funny "PAUSE CAFÉ" sign, right holds a yellow rubber duck!
    const armLeft = new THREE.Group();
    armLeft.position.set(-0.3, 0.02, 0.04);
    const stickL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 6)), springMat);
    stickL.rotation.z = 0.5;
    stickL.position.set(-0.22, 0.22, 0);
    const signTex = track(createFunnySignTexture(maxAniso));
    const signMesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.92, 0.46, 0.04)),
      track(new THREE.MeshBasicMaterial({ map: signTex }))
    );
    signMesh.position.set(-0.52, 0.52, 0.14);
    signMesh.rotation.z = 0.12;
    armLeft.add(stickL, signMesh);

    const armRight = new THREE.Group();
    armRight.position.set(0.3, 0.02, 0.04);
    const stickR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 6)), springMat);
    stickR.rotation.z = -0.5;
    stickR.position.set(0.18, 0.16, 0);
    // Bright yellow rubber ducky perched on the robot's hand!
    const duckMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 }));
    const duckBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.13, 10, 8)), duckMat);
    duckBody.scale.set(1.0, 0.82, 1.32);
    duckBody.position.set(0.34, 0.32, 0.04);
    const duckHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 10, 8)), duckMat);
    duckHead.position.set(0.34, 0.46, 0.12);
    const duckBeak = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.045, 0.11, 6)),
      track(new THREE.MeshBasicMaterial({ color: 0xf97316 }))
    );
    duckBeak.rotation.x = Math.PI * 0.5;
    duckBeak.position.set(0.34, 0.45, 0.24);
    armRight.add(stickR, duckBody, duckHead, duckBeak);

    bobHead.add(miniBotBody, gEyeL, gPupL, gEyeR, gPupR, partyHat, pomPom, armLeft, armRight);
    surpriseGroup.add(springGroup, bobHead);

    // Pre-allocated colorful confetti burst particles around the box
    const confettiColors = [0xf43f5e, 0xfacc15, 0x22d3ee, 0xa855f7, 0x4ade80, 0xfb923c];
    const confettiGeo = track(new THREE.PlaneGeometry(0.11, 0.07));
    const confettiItems: {
      mesh: THREE.Mesh;
      vx: number;
      vy: number;
      vz: number;
      rotSpeed: number;
      life: number;
    }[] = [];
    for (let c = 0; c < 18; c++) {
      const cm = new THREE.Mesh(
        confettiGeo,
        track(
          new THREE.MeshBasicMaterial({
            color: confettiColors[c % confettiColors.length],
            side: THREE.DoubleSide,
          })
        )
      );
      cm.visible = false;
      relic.add(cm);
      confettiItems.push({ mesh: cm, vx: 0, vy: 0, vz: 0, rotSpeed: 0, life: 0 });
    }

    const relicHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.9, 1.8, 1.9)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    relicHit.position.set(0, 0.45, 0);
    relicHit.layers.set(1);
    relicHit.userData = {
      kind: 'mystery_box',
      label: '📦 Boîte noire et rouge · Ouvrir',
    };

    relic.add(relicBase, relicRedTrim, relicEye, relicLid, surpriseGroup, relicHit);
    scene.add(relic);

    let relicOpen = false;
    let relicBounceTime = 0;
    let blizzardTimer = 0;
    let blizzardIntensity = 0;
    let blizzardUiShown = false;
    const normalFogColor = new THREE.Color(0x6e8dad);
    const blizzardFogColor = new THREE.Color(0xdbe8f5);
    const playBlizzardWind = () => {
      try {
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ac = new AudioCtx();
        const dur = 9.5;
        const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < ch.length; i++) {
          ch[i] = (Math.random() * 2 - 1) * 0.85;
        }
        const src = ac.createBufferSource();
        src.buffer = buf;
        const filter = ac.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(280, ac.currentTime);
        filter.frequency.exponentialRampToValueAtTime(920, ac.currentTime + 2.2);
        filter.frequency.exponentialRampToValueAtTime(420, ac.currentTime + 5.8);
        filter.frequency.exponentialRampToValueAtTime(260, ac.currentTime + dur);
        filter.Q.value = 2.6;
        const gain = ac.createGain();
        gain.gain.setValueAtTime(0.001, ac.currentTime);
        gain.gain.linearRampToValueAtTime(0.32, ac.currentTime + 0.55);
        gain.gain.setValueAtTime(0.28, ac.currentTime + 6.4);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ac.destination);
        src.start();
        window.setTimeout(() => {
          ac.close().catch(() => {});
        }, (dur + 0.4) * 1000);
      } catch {
        // Ignore if autoplay audio is restricted
      }
    };
    blizzardDismissRef.current = () => {
      blizzardTimer = 0;
      relicOpen = false;
      relicHit.userData.label = '📦 Boîte noire et rouge · Ouvrir';
      if (blizzardUiShown) {
        blizzardUiShown = false;
        setBlizzardActive(false);
      }
    };

    // Sculpted ice message inscribed directly on the snow ground when the blizzard erupts
    const groundMsgGroup = new THREE.Group();
    groundMsgGroup.visible = false;
    const groundMsgMat = track(
      new THREE.MeshBasicMaterial({
        map: track(createGroundIceMessageTexture(maxAniso)),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    const groundMsgMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(4.5, 1.7)), groundMsgMat);
    groundMsgMesh.rotation.x = -Math.PI * 0.5;
    groundMsgMesh.renderOrder = 5;
    groundMsgGroup.add(groundMsgMesh);
    scene.add(groundMsgGroup);
    let groundMsgReveal = 0;

    // ===== 3D QUANTUM RETURN PORTAL TO TITAN AI SANCTUARY =====
    const portalGroup = new THREE.Group();
    portalGroup.position.copy(PORTAL_POS);
    const portalFrame = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.55, 0.24, 12, 42)),
      darkMetalMat
    );
    portalFrame.position.y = 2.65;
    const portalRim = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.42, 0.08, 8, 42)),
      cyanGlowMat
    );
    portalRim.position.y = 2.65;
    const portalDisc = new THREE.Mesh(
      track(new THREE.CircleGeometry(2.35, 36)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x06b6d4,
          transparent: true,
          opacity: 0.52,
          side: THREE.DoubleSide,
        })
      )
    );
    portalDisc.position.y = 2.65;
    const portalBase = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.8, 0.32, 1.8)),
      darkMetalMat
    );
    portalBase.position.y = 0.16;
    portalGroup.add(portalFrame, portalRim, portalDisc, portalBase);
    scene.add(portalGroup);

    const portalHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.2, 5.2, 1.4)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    portalHit.position.set(0, 2.65, 0);
    portalHit.layers.set(1);
    portalHit.userData = {
      kind: 'return_portal',
      label: '🌀 Portail Quantique · Retour au Sanctuaire IA de Titan',
    };
    portalGroup.add(portalHit);

    // ===== REALISTIC GHOSTLY LIFEFORMS INSIDE THE DOME =====
    const passiveSpirits: {
      rig: ReturnType<typeof buildRealisticSpirit>;
      rx: number;
      rz: number;
      speed: number;
      phase: number;
      cx: number;
      cz: number;
    }[] = [];
    for (let i = 0; i < 14; i++) {
      const rig = buildRealisticSpirit(track, false);
      scene.add(rig.group);
      const ringDist = 6 + (i % 4) * 5.2;
      const baseAng = (i / 14) * Math.PI * 2;
      passiveSpirits.push({
        rig,
        rx: 4.5 + (i % 3) * 4.2,
        rz: 3.5 + (i % 2) * 3.8,
        speed: 0.18 + (i % 3) * 0.07,
        phase: baseAng,
        cx: CITY_CENTER.x + Math.cos(baseAng) * ringDist * 0.65,
        cz: CITY_CENTER.z + Math.sin(baseAng) * ringDist * 0.55,
      });
    }

    // THE ONE spirit that stops and talks to the player
    const speakerRig = buildRealisticSpirit(track, true);
    speakerRig.group.position.set(CITY_CENTER.x, 0.1, CITY_CENTER.z + 2.5);
    scene.add(speakerRig.group);
    const speakerLight = new THREE.PointLight(0xfde68a, 5.2, 14, 1.5);
    speakerLight.position.set(0, 2.2, 0);
    speakerRig.group.add(speakerLight);

    const speakerHit = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.95, 0.95, 2.8, 12)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    speakerHit.position.y = 1.4;
    speakerHit.layers.set(1);
    speakerHit.userData = {
      kind: 'speaker_spirit',
      label: '👻 L’Écho d’Aérya · Écouter son histoire',
    };
    speakerRig.group.add(speakerHit);

    // === SUBTLE VERTICAL ROCK FISSURE HIDING THE WEAPON (slightly more readable!) ===
    const vaultY = getTerrainHeight(VAULT_POS.x, VAULT_POS.z);
    const vaultGroup = new THREE.Group();
    vaultGroup.position.set(VAULT_POS.x, vaultY, VAULT_POS.z);
    vaultGroup.rotation.y = -1.08;
    scene.add(vaultGroup);

    // Distinct vertical rock fault framed by dark fractured glacial cliffs + faint icy seam
    const vaultRockMain = new THREE.Mesh(boulderGeo, rockMat);
    vaultRockMain.scale.set(6.4, 4.9, 4.8);
    vaultRockMain.position.set(0, 2.7, -3.55);
    const vaultRockL = new THREE.Mesh(boulderGeo, rockMat);
    vaultRockL.scale.set(3.2, 4.0, 3.3);
    vaultRockL.position.set(-3.95, 1.85, -1.0);
    const vaultRockR = new THREE.Mesh(boulderGeo, rockMat);
    vaultRockR.scale.set(3.2, 4.0, 3.3);
    vaultRockR.position.set(3.95, 1.85, -1.0);
    const vaultRockCrown = new THREE.Mesh(boulderGeo, rockMat);
    vaultRockCrown.scale.set(5.1, 1.7, 2.75);
    vaultRockCrown.position.set(0, 4.5, -1.12);
    const vaultSnow = new THREE.Mesh(snowDrapGeo, snowCapMat);
    vaultSnow.scale.set(6.2, 2.0, 4.5);
    vaultSnow.position.set(0, 5.6, -3.0);

    // Distinct glowing glacier crystal shards framing the open fissure so it's clearly visible!
    const flankCrystalL = new THREE.Mesh(seracGeo, iceMat);
    flankCrystalL.scale.set(0.45, 0.82, 0.45);
    flankCrystalL.position.set(-1.95, 1.25, 0.48);
    flankCrystalL.rotation.set(0.12, 0.4, -0.2);
    const flankCrystalR = new THREE.Mesh(seracGeo, iceMat);
    flankCrystalR.scale.set(0.42, 0.72, 0.42);
    flankCrystalR.position.set(1.98, 1.12, 0.5);
    flankCrystalR.rotation.set(-0.08, -0.3, 0.22);
    vaultGroup.add(flankCrystalL, flankCrystalR);

    // Natural hanging icicles along the rock overhang
    const icicleGeo = track(new THREE.ConeGeometry(0.11, 0.72, 6));
    icicleGeo.rotateX(Math.PI);
    [-1.55, -0.9, -0.3, 0.36, 1.05, 1.62].forEach((ix, k) => {
      const ic = new THREE.Mesh(icicleGeo, iceMat);
      ic.scale.set(0.9, 0.65 + (k % 3) * 0.42, 0.9);
      ic.position.set(ix, 3.45, 0.44);
      vaultGroup.add(ic);
    });

    const cleftShadowMat = track(
      new THREE.MeshStandardMaterial({ color: 0x0d1c2e, roughness: 0.94, metalness: 0.12 })
    );
    const vaultFrame = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 3.85, 1.35)), cleftShadowMat);
    vaultFrame.position.set(0, 1.9, -0.62);
    const vaultInterior = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.35, 3.2, 2.85)),
      track(new THREE.MeshBasicMaterial({ color: 0x0a2540 }))
    );
    vaultInterior.position.set(0, 1.62, -1.72);
    // Soft luminous backdrop panel inside the fissure so the weapon silhouette pops crisply!
    const vaultBackGlow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(3.0, 2.9)),
      track(new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.22 }))
    );
    vaultBackGlow.position.set(0, 1.6, -2.18);

    // Translucent crystalline glacier ice-barrier sealing the fissure — you CLEARLY see the weapon behind it!
    const vaultDoorMat = track(
      new THREE.MeshPhysicalMaterial({
        map: glacierIceTex,
        color: 0x7dd3fc,
        emissive: 0x0284c7,
        emissiveIntensity: 0.28,
        roughness: 0.14,
        metalness: 0.12,
        clearcoat: 0.92,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    const vaultDoor = new THREE.Mesh(track(new THREE.BoxGeometry(3.26, 3.18, 0.16)), vaultDoorMat);
    vaultDoor.position.set(0, 1.58, 0.18);
    // Crisp thin icy energy ribs on the barrier edges so the center stays crystal-clear
    const ribMat = track(new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.72 }));
    [-1.48, 1.48].forEach((rx) => {
      const sideRib = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 3.12, 0.2)), ribMat);
      sideRib.position.set(rx, 0, 0);
      vaultDoor.add(sideRib);
    });
    const topRib = new THREE.Mesh(track(new THREE.BoxGeometry(3.26, 0.12, 0.22)), ribMat);
    topRib.position.set(0, 1.52, 0);
    const botRib = new THREE.Mesh(track(new THREE.BoxGeometry(3.26, 0.1, 0.22)), ribMat);
    botRib.position.set(0, -1.52, 0);
    vaultDoor.add(topRib, botRib);
    vaultGroup.add(
      vaultRockMain,
      vaultRockL,
      vaultRockR,
      vaultRockCrown,
      vaultSnow,
      vaultFrame,
      vaultInterior,
      vaultBackGlow,
      vaultDoor
    );

    // Detailed futuristic Cryo-Nova MK-IV Plasma Rail-Rifle clearly visible hovering behind the crystal-clear ice barrier
    const weaponGroup = new THREE.Group();
    weaponGroup.position.set(0, 1.56, -0.74);
    const vaultRifle = buildCryoPlasmaRifle(track);
    vaultRifle.group.scale.setScalar(1.18);
    vaultRifle.group.position.set(0, 0.06, -0.14);
    vaultRifle.group.rotation.set(0.06, Math.PI * 0.45, -0.08);
    const wHaloRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.95, 0.03, 8, 32)),
      track(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.62 }))
    );
    wHaloRing.rotation.x = Math.PI * 0.5;
    wHaloRing.position.set(0, -0.64, 0);
    weaponGroup.add(vaultRifle.group, wHaloRing);
    const weaponLight = new THREE.PointLight(0x38bdf8, 5.2, 16, 1.25);
    weaponLight.position.set(0, 0.58, 1.05);
    weaponGroup.add(weaponLight);
    vaultGroup.add(weaponGroup);

    // First-person equipped Cryo-Nova rifle viewmodel (visible ONLY once armed and outside the dome)
    const fpWeaponAnchor = new THREE.Group();
    fpWeaponAnchor.position.set(0.28, -0.24, -0.50);
    fpWeaponAnchor.visible = false;
    const fpRifle = buildCryoPlasmaRifle(track);
    fpRifle.group.scale.setScalar(0.29);
    fpRifle.group.rotation.set(0.02, Math.PI - 0.06, 0.0);
    fpWeaponAnchor.add(fpRifle.group);
    camera.add(fpWeaponAnchor);
    let fpRecoil = 0;
    let fpFlashTimer = 0;

    const weaponHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.6, 2.5, 2.2)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    weaponHit.position.set(0, 1.55, -0.65);
    weaponHit.layers.set(1);
    weaponHit.visible = true; // Hoverable/clickable even while locked to explain how to break the ice barrier
    weaponHit.userData = {
      kind: 'super_weapon',
      label: '🔒 Lance-Plasma Cryo-Nova MK-IV · Scellé par la glace',
    };
    vaultGroup.add(weaponHit);

    // Tiny, heavily concealed stone "P" tucked deep inside a shadowed rock cleft angled away from spawn
    const puzzleY = getTerrainHeight(PUZZLE_CENTER.x, PUZZLE_CENTER.z);
    const puzzleGroup = new THREE.Group();
    puzzleGroup.position.set(PUZZLE_CENTER.x, puzzleY - 0.05, PUZZLE_CENTER.z);
    puzzleGroup.rotation.y = -1.05; // Turned discreetly sideways so it stays hidden from the arrival trail
    scene.add(puzzleGroup);

    const wallBoard = new THREE.Group();
    wallBoard.position.set(-0.04, 0.88, -0.68);
    wallBoard.scale.setScalar(0.38);
    puzzleGroup.add(wallBoard);

    const runeSlateTex = track(createRuneSlateTexture(maxAniso));
    const slateSlab = new THREE.Mesh(
      track(new THREE.BoxGeometry(P_SLAB_W, 0.14, P_SLAB_D)),
      track(
        new THREE.MeshStandardMaterial({
          map: runeSlateTex,
          roughness: 0.96,
          metalness: 0.02,
        })
      )
    );
    // Rotate upright (+Y -> +Z toward player, -Z top -> +Y up, +X right)
    slateSlab.rotation.x = Math.PI * 0.5;
    wallBoard.add(slateSlab);

    // Natural split-granite rock alcove sheltering the vertical wall "P" deep in shadow
    const wolfShadowTex = track(createWolfShadowTexture());
    const shelterGroup = new THREE.Group();
    const shelterShadow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(3.4, 3.4)),
      track(
        new THREE.MeshBasicMaterial({
          map: wolfShadowTex,
          transparent: true,
          opacity: 0.58,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      )
    );
    shelterShadow.rotation.x = -Math.PI * 0.5;
    shelterShadow.position.set(0, 0.08, -0.18);
    shelterGroup.add(shelterShadow);

    const alcoveBackMain = new THREE.Mesh(boulderGeo, rockMat);
    alcoveBackMain.scale.set(2.6, 2.28, 1.15);
    alcoveBackMain.position.set(0, 1.25, -1.92);
    alcoveBackMain.rotation.set(0.05, 0.16, -0.03);

    const alcoveBackLow = new THREE.Mesh(boulderGeo, rockMat);
    alcoveBackLow.scale.set(2.8, 0.95, 1.0);
    alcoveBackLow.position.set(0.04, 0.42, -1.82);

    const alcoveLeft = new THREE.Mesh(boulderGeo, rockMat);
    alcoveLeft.scale.set(0.95, 2.05, 2.2);
    alcoveLeft.position.set(-1.58, 1.1, -0.42);
    alcoveLeft.rotation.set(0.04, 0.24, -0.1);

    const alcoveRight = new THREE.Mesh(boulderGeo, rockMat);
    alcoveRight.scale.set(0.95, 1.95, 2.08);
    alcoveRight.position.set(1.58, 1.04, -0.34);
    alcoveRight.rotation.set(-0.04, -0.22, 0.12);

    const alcoveRoof = new THREE.Mesh(boulderGeo, rockMat);
    alcoveRoof.scale.set(2.8, 0.78, 2.38);
    alcoveRoof.position.set(0.04, 2.16, -0.45);
    alcoveRoof.rotation.set(-0.18, 0.06, 0.02);

    const alcoveSnowTop = new THREE.Mesh(snowDrapGeo, snowCapMat);
    alcoveSnowTop.scale.set(2.55, 0.62, 2.08);
    alcoveSnowTop.position.set(0.05, 2.48, -0.48);

    const alcoveShoulderL = new THREE.Mesh(snowDrapGeo, snowCapMat);
    alcoveShoulderL.scale.set(0.95, 0.36, 1.38);
    alcoveShoulderL.position.set(-1.5, 1.88, -0.36);

    const alcoveShoulderR = new THREE.Mesh(snowDrapGeo, snowCapMat);
    alcoveShoulderR.scale.set(0.92, 0.34, 1.28);
    alcoveShoulderR.position.set(1.52, 1.78, -0.28);

    // Screening foreground boulders narrowing the cleft opening without blocking player access once discovered
    const alcoveScreenL = new THREE.Mesh(boulderGeo, rockMat);
    alcoveScreenL.scale.set(0.80, 1.38, 0.92);
    alcoveScreenL.position.set(-1.32, 0.68, 0.56);
    alcoveScreenL.rotation.set(0.12, 0.52, -0.14);

    const alcoveScreenR = new THREE.Mesh(boulderGeo, rockMat);
    alcoveScreenR.scale.set(0.80, 1.30, 0.88);
    alcoveScreenR.position.set(1.28, 0.64, 0.62);
    alcoveScreenR.rotation.set(-0.08, -0.46, 0.16);

    const alcoveScreenDrift = new THREE.Mesh(snowDrapGeo, snowCapMat);
    alcoveScreenDrift.scale.set(1.45, 0.28, 0.72);
    alcoveScreenDrift.position.set(0.0, 0.08, 0.76);

    shelterGroup.add(
      alcoveBackMain,
      alcoveBackLow,
      alcoveLeft,
      alcoveRight,
      alcoveRoof,
      alcoveSnowTop,
      alcoveShoulderL,
      alcoveShoulderR,
      alcoveScreenL,
      alcoveScreenR,
      alcoveScreenDrift
    );

    // Natural icicles veiling the top lip of the narrow rock cleft
    [-1.02, -0.68, -0.34, 0.02, 0.38, 0.72, 1.05].forEach((ix, k) => {
      const ic = new THREE.Mesh(icicleGeo, iceMat);
      ic.scale.set(0.46, 0.38 + (k % 3) * 0.2, 0.46);
      ic.position.set(ix, 1.72 - (k % 2) * 0.08, 0.58);
      shelterGroup.add(ic);
    });
    puzzleGroup.add(shelterGroup);

    // Small organic handheld snowball geometry reused across pickups and placed sockets
    const smallSnowballGeo = track(new THREE.SphereGeometry(0.13, 14, 10));
    {
      const sp = smallSnowballGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < sp.count; i++) {
        const vx = sp.getX(i);
        const vy = sp.getY(i);
        const vz = sp.getZ(i);
        const bump = 0.92 + 0.11 * Math.sin(vx * 36 + vy * 24) * Math.cos(vz * 32);
        sp.setXYZ(i, vx * bump, vy * bump, vz * bump);
      }
      smallSnowballGeo.computeVertexNormals();
    }

    const pedestals: {
      group: THREE.Group;
      placedBall: THREE.Mesh;
      ringMat: THREE.MeshBasicMaterial;
      hitMesh: THREE.Mesh;
      filled: boolean;
    }[] = [];
    const socketStoneMat = track(
      new THREE.MeshStandardMaterial({ color: 0x455668, roughness: 0.99, metalness: 0.01 })
    );
    const placedBallMat = track(
      new THREE.MeshStandardMaterial({
        map: snowMap,
        color: 0xf4faff,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.02,
        roughness: 0.76,
        metalness: 0.02,
      })
    );
    P_SOCKET_OFFSETS.forEach(([ox, oz], i) => {
      const pGrp = new THREE.Group();
      // Map top-down (ox, oz) onto the vertical rock wall face (x = ox, y = -oz, z = +0.07)
      pGrp.position.set(ox, -oz, 0.07);
      pGrp.rotation.x = Math.PI * 0.5;

      // Nearly invisible rock-matched dimple until a snowball is placed inside
      const cup = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.076, 0.098, 0.018, 12)),
        socketStoneMat
      );
      cup.position.y = 0.009;
      const ringMat = track(new THREE.MeshBasicMaterial({ color: 0x425466, transparent: true, opacity: 0.09 }));
      const runeRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.084, 0.006, 8, 20)), ringMat);
      runeRing.rotation.x = Math.PI * 0.5;
      runeRing.position.y = 0.02;

      const placedBall = new THREE.Mesh(smallSnowballGeo, placedBallMat);
      placedBall.scale.setScalar(0.76);
      placedBall.position.y = 0.084;
      placedBall.visible = false;

      // Non-overlapping click proxy sized cleanly for the tighter X diagonals
      const hitMesh = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.142, 0.142, 0.48, 10)),
        track(new THREE.MeshBasicMaterial({ visible: false }))
      );
      hitMesh.position.y = 0.2;
      hitMesh.layers.set(1);
      hitMesh.userData = {
        kind: 'snow_pedestal',
        pedestalIndex: i,
        label: `Creux mural (${i + 1}/${TOTAL_PUZZLE_BALLS}) · Poser une boule`,
      };
      pGrp.add(cup, runeRing, placedBall, hitMesh);
      wallBoard.add(pGrp);
      pedestals.push({ group: pGrp, placedBall, ringMat, hitMesh, filled: false });
    });

    // Small natural pickable snowballs scattered discreetly around the arrival clearing (17 balls > 12 sockets)
    const snowballs: {
      group: THREE.Group;
      hitMesh: THREE.Mesh;
      collected: boolean;
    }[] = [];
    const pickBallMat = track(
      new THREE.MeshStandardMaterial({
        map: snowMap,
        color: 0xffffff,
        emissive: 0x60a5fa,
        emissiveIntensity: 0.04,
        roughness: 0.66,
        metalness: 0.02,
      })
    );
    snowballSpawns.forEach(([sx, sz], i) => {
      const sy = getTerrainHeight(sx, sz);
      const sbGrp = new THREE.Group();
      sbGrp.position.set(sx, sy, sz);
      const sphere = new THREE.Mesh(smallSnowballGeo, pickBallMat);
      sphere.scale.setScalar(0.84);
      sphere.position.y = 0.108;
      const halo = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.15, 0.01, 6, 18)),
        track(new THREE.MeshBasicMaterial({ color: 0x9ec5e6, transparent: true, opacity: 0.15 }))
      );
      halo.rotation.x = Math.PI * 0.5;
      halo.position.y = 0.022;
      // Generous invisible hitbox around each tiny snowball so clicking feels effortless
      const hitMesh = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.44, 8, 6)),
        track(new THREE.MeshBasicMaterial({ visible: false }))
      );
      hitMesh.position.y = 0.2;
      hitMesh.layers.set(1);
      hitMesh.userData = {
        kind: 'snowball_pickup',
        ballIndex: i,
        label: '❄️ Petite boule de neige · Cliquer pour ramasser',
      };
      sbGrp.add(sphere, halo, hitMesh);
      scene.add(sbGrp);
      snowballs.push({ group: sbGrp, hitMesh, collected: false });
    });

    // ===== 8 REALISTIC ARCTIC WOLVES (prowling outside force field!) =====
    const { map: wolfFurMap, bump: wolfFurBump } = createWolfFurTextures(maxAniso);
    track(wolfFurMap);
    track(wolfFurBump);
    const beastSpawns: [number, number, number][] = [
      [trailXAtZ(56) - 6, 56, 7.5],
      [trailXAtZ(38) + 6, 38, 8.2],
      [trailXAtZ(18) - 5, 18, 9.0],
      [trailXAtZ(-2) + 5, -2, 8.0],
      [trailXAtZ(-16) - 6, -16, 8.5],
      [-45, -48, 8.5],
      [45, -48, 8.5],
      [44, -78, 9.0],
    ];
    const beasts: HostileBeast[] = beastSpawns.map(([x, z, r], i) => {
      const b = buildIceBeast(track, x, z, r, i, wolfFurMap, wolfFurBump, wolfShadowTex);
      scene.add(b.group);
      return b;
    });

    // ===== EVIL FLYING ICE DRAGON patrolling the valley skies =====
    const dragon = buildIceDragon(track);
    dragon.group.position.set(12, 22, 18);
    scene.add(dragon.group);

    // Pool of cyan/violet cryo-plasma bolts
    const MAX_BOLTS = 16;
    const boltGeo = track(new THREE.CylinderGeometry(0.06, 0.09, 1.8, 6));
    boltGeo.rotateX(Math.PI / 2);
    const boltMat = track(new THREE.MeshBasicMaterial({ color: 0x38f9ff }));
    const superBoltMat = track(new THREE.MeshBasicMaterial({ color: 0xd946ef }));
    const bolts: { mesh: THREE.Mesh; vel: THREE.Vector3; life: number; active: boolean; dmg: number }[] = [];
    for (let i = 0; i < MAX_BOLTS; i++) {
      const m = new THREE.Mesh(boltGeo, boltMat);
      m.visible = false;
      scene.add(m);
      bolts.push({ mesh: m, vel: new THREE.Vector3(), life: 0, active: false, dmg: 1 });
    }
    let nextBoltIdx = 0;

    const allHits: THREE.Object3D[] = [
      speakerHit,
      portalHit,
      rackHit,
      weaponHit,
      relicHit,
      dragon.hitMesh,
      ...snowballs.map((s) => s.hitMesh),
      ...pedestals.map((p) => p.hitMesh),
      ...beasts.map((b) => b.hitMesh),
    ];

    const toggleWeaponRack = () => {
      if (!superWeaponRef.current && !weaponDepositedRef.current) {
        navRef.current.quip(
          '🔒 Râtelier de la Cité : aucune arme détectée sur toi pour l’instant.'
        );
        return;
      }
      if (!weaponDepositedRef.current) {
        weaponDepositedRef.current = true;
        setWeaponDeposited(true);
        depositedRifle.group.visible = true;
        rackClampMat.color.setHex(0x22d3ee);
        rackHit.userData.label = '⚡ Reprendre le Lance-Plasma MK-IV';
        navRef.current.playSound('ok');
        navRef.current.quip(
          '🛡️ Lance-Plasma MK-IV déposé au râtelier. Tu es désormais désarmé dans la Cité de Glace !'
        );
      } else {
        weaponDepositedRef.current = false;
        setWeaponDeposited(false);
        depositedRifle.group.visible = false;
        rackClampMat.color.setHex(0xf59e0b);
        rackHit.userData.label = '🛡️ Râtelier de la Cité · Déposer l’arme';
        navRef.current.playSound('ok');
        navRef.current.quip(
          '⚡ Lance-Plasma MK-IV récupéré ! Il restera inactif tant que tu es sous le dôme.'
        );
      }
    };
    rackToggleRef.current = toggleWeaponRack;

    const triggerPlayerDeathRespawn = (reason: string) => {
      const sy = getTerrainHeight(SPAWN_POS.x, SPAWN_POS.z);
      hpRef.current = 100;
      setHp(100);
      posRef.current.set(SPAWN_POS.x, sy + EYE_HEIGHT, SPAWN_POS.z);
      yawRef.current = 0;
      targetYawRef.current = 0;
      pitchRef.current = 0;
      targetPitchRef.current = 0;
      // Reset enemies to starting positions so the player genuinely restarts the valley run
      beasts.forEach((b) => {
        b.alive = true;
        b.dying = false;
        b.deathTimer = 0;
        b.hp = b.maxHp;
        b.group.visible = true;
        b.group.rotation.z = 0;
        b.bodyGroup.rotation.set(0, 0, 0);
        b.bodyGroup.position.set(0, 0, 0);
        b.shadow.visible = true;
        b.group.position.set(b.homeX, getTerrainHeight(b.homeX, b.homeZ), b.homeZ);
        b.state = 'patrol';
        b.stateTimer = 2.5;
        b.currentSpeed = 1.4;
        b.chasing = false;
      });
      if (dragon.alive || dragon.dying) {
        dragon.alive = true;
        dragon.dying = false;
        dragon.deathTimer = 0;
        dragon.hp = dragon.maxHp;
        dragon.group.visible = true;
        dragon.group.rotation.set(0, 0, 0);
        dragon.orbitAngle = 0.4;
      }
      setRespawnBanner(true);
      window.setTimeout(() => setRespawnBanner(false), 3800);
      navRef.current.quip(reason);
    };

    const damageBeast = (beast: HostileBeast, amount: number, pushDir?: THREE.Vector3) => {
      if (!beast.alive || beast.dying) return;
      beast.hp -= amount;
      beast.hitFlash = 0.22;
      if (pushDir) {
        beast.group.position.addScaledVector(pushDir, 1.4);
      }
      if (beast.hp <= 0) {
        beast.alive = false;
        beast.dying = true;
        beast.deathTimer = 1.4;
        beast.respawnTimer = 120;
        setKills((k) => k + 1);
        navRef.current.playSound('ok');
      }
    };

    const damageDragon = (amount: number) => {
      if (!dragon.alive || dragon.dying) return;
      dragon.hp = Math.max(0, dragon.hp - amount);
      dragon.hitFlash = 0.2;
      setDragonHp(dragon.hp);
      if (dragon.hp <= 0) {
        dragon.alive = false;
        dragon.dying = true;
        dragon.deathTimer = 2.6;
        setDragonAlive(false);
        setKills((k) => k + 1);
        navRef.current.playSound('ok');
        navRef.current.quip('🐉 Le Dragon de Givre a été abattu ! Le ciel de Cryos-Altaïr est libre !');
      }
    };

    let lastUnarmedQuip = 0;
    const firePlasmaBolt = () => {
      if (!superWeaponRef.current) {
        const nowMs = performance.now();
        if (nowMs - lastUnarmedQuip > 1800) {
          lastUnarmedQuip = nowMs;
          navRef.current.playSound('ko');
          navRef.current.quip(
            `Arme verrouillée ! Place ${TOTAL_PUZZLE_BALLS} petites boules de neige en « X » au début de la vallée pour ouvrir la faille.`
          );
        }
        return;
      }
      if (weaponDepositedRef.current) {
        const nowMs = performance.now();
        if (nowMs - lastUnarmedQuip > 1800) {
          lastUnarmedQuip = nowMs;
          navRef.current.quip('🛡️ Ton arme est déposée au râtelier d’entrée de la Cité de Glace.');
        }
        return;
      }
      // Strictly disable the weapon once inside the protective city dome
      const inDomeNow =
        Math.hypot(posRef.current.x - CITY_CENTER.x, posRef.current.z - CITY_CENTER.z) < SHIELD_RADIUS;
      if (inDomeNow) {
        const nowMs = performance.now();
        if (nowMs - lastUnarmedQuip > 1800) {
          lastUnarmedQuip = nowMs;
          navRef.current.quip('🛡️ Arme neutralisée sous le dôme protecteur de la Cité de Glace.');
        }
        return;
      }
      const b = bolts[nextBoltIdx % MAX_BOLTS];
      nextBoltIdx++;
      b.mesh.material = superBoltMat;
      b.mesh.scale.set(1.85, 1.85, 1.6);
      b.dmg = 3;
      camera.getWorldDirection(_tmpDir);
      b.mesh.position.copy(camera.position).addScaledVector(_tmpDir, 0.9);
      b.mesh.position.y -= 0.18;
      b.mesh.lookAt(_tmpPos.copy(b.mesh.position).add(_tmpDir));
      b.vel.copy(_tmpDir).multiplyScalar(76);
      b.life = 1.6;
      b.active = true;
      b.mesh.visible = true;
      fpRecoil = 1.0;
      fpFlashTimer = 0.08;
      setMuzzleFlash(true);
      window.setTimeout(() => setMuzzleFlash(false), 75);
      navRef.current.playSound('ok');
    };
    fireFnRef.current = firePlasmaBolt;

    // Dense atmospheric falling snow filling the valley
    const SNOW_COUNT = 2200;
    const snowPositions = new Float32Array(SNOW_COUNT * 3);
    const snowSpeeds = new Float32Array(SNOW_COUNT);
    for (let i = 0; i < SNOW_COUNT; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 76;
      snowPositions[i * 3 + 1] = Math.random() * 28;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 76;
      snowSpeeds[i] = 3.2 + Math.random() * 4.4;
    }
    const snowTex = track(createSoftSnowflakeTexture());
    const snowGeo = track(new THREE.BufferGeometry());
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowMat = track(
      new THREE.PointsMaterial({
        color: 0xffffff,
        map: snowTex,
        size: 0.36,
        alphaTest: 0.02,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      })
    );
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    scene.add(snowPoints);

    // Extra dense close-range blizzard snowflake swarm (fills entire view during box storm)
    const BLIZZARD_COUNT = 5200;
    const blizPositions = new Float32Array(BLIZZARD_COUNT * 3);
    const blizSpeeds = new Float32Array(BLIZZARD_COUNT);
    for (let i = 0; i < BLIZZARD_COUNT; i++) {
      blizPositions[i * 3] = (Math.random() - 0.5) * 30;
      blizPositions[i * 3 + 1] = Math.random() * 16 - 2;
      blizPositions[i * 3 + 2] = (Math.random() - 0.5) * 30;
      blizSpeeds[i] = 5.5 + Math.random() * 9.5;
    }
    const blizGeo = track(new THREE.BufferGeometry());
    blizGeo.setAttribute('position', new THREE.BufferAttribute(blizPositions, 3));
    const blizMat = track(
      new THREE.PointsMaterial({
        color: 0xf8fbff,
        map: snowTex,
        size: 0.58,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
      })
    );
    const blizPoints = new THREE.Points(blizGeo, blizMat);
    blizPoints.visible = false;
    blizPoints.frustumCulled = false;
    scene.add(blizPoints);

    // Swirling close-range whiteout snow squall sheets enveloping the player during the storm
    const squallTex = track(createSquallCloudTexture());
    const squallGroup = new THREE.Group();
    squallGroup.visible = false;
    const squallMat = track(
      new THREE.MeshBasicMaterial({
        map: squallTex,
        color: 0xe6f2fc,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        fog: false,
      })
    );
    const squallSheets: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(track(new THREE.PlaneGeometry(18, 10)), squallMat);
      const a = (i / 4) * Math.PI * 2;
      m.position.set(Math.sin(a) * 4.4, 0.2 + (i % 2) * 1.1, Math.cos(a) * 4.4);
      m.lookAt(0, 0.2, 0);
      squallGroup.add(m);
      squallSheets.push(m);
    }
    scene.add(squallGroup);

    // Input handlers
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
          0.75
        );
      }
      if (!dragging) {
        _raycaster.layers.set(1);
        _raycaster.setFromCamera(_vec2, camera);
        const hits = _raycaster.intersectObjects(allHits, false);
        const lbl = hits.length > 0 ? String(hits[0].object.userData.label || '') : null;
        setHoverLabel((prev) => (prev !== lbl ? lbl : prev));
        canvas.style.cursor = lbl ? 'pointer' : 'crosshair';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activePointerId) return;
      activePointerId = null;
      const wasClick = pointerDown && !dragging && movedDist < 7;
      pointerDown = false;
      dragging = false;
      if (wasClick) {
        const rect = canvas.getBoundingClientRect();
        _vec2.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _vec2.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.layers.set(1);
        _raycaster.setFromCamera(_vec2, camera);
        const hits = _raycaster.intersectObjects(allHits, false);
        if (hits.length > 0) {
          const kind = hits[0].object.userData.kind;
          if (kind === 'speaker_spirit') {
            setChapterIdx(0);
            setStoryOpen(true);
            navRef.current.playSound('ok');
          } else if (kind === 'return_portal') {
            navRef.current.playSound('ok');
            navRef.current.quip('Retour quantique dans le Sanctuaire IA de Titan !');
            navRef.current.navigatePlanet('titan_ai');
          } else if (kind === 'snowball_pickup') {
            const idx = Number(hits[0].object.userData.ballIndex);
            const sb = snowballs[idx];
            if (sb && !sb.collected) {
              sb.collected = true;
              sb.group.visible = false;
              sb.hitMesh.visible = false;
              carriedRef.current += 1;
              setCarriedSnowballs(carriedRef.current);
              navRef.current.playSound('ok');
              navRef.current.quip(
                `❄️ Petite boule ramassée (${carriedRef.current} en poche). Place-la dans le « X » gravé sur la paroi rocheuse !`
              );
            }
          } else if (kind === 'snow_pedestal') {
            const idx = Number(hits[0].object.userData.pedestalIndex);
            const ped = pedestals[idx];
            if (ped && !ped.filled) {
              if (carriedRef.current > 0) {
                carriedRef.current -= 1;
                setCarriedSnowballs(carriedRef.current);
                ped.filled = true;
                ped.placedBall.visible = true;
                ped.ringMat.color.setHex(0x76a89c);
                ped.ringMat.opacity = 0.85;
                placedRef.current += 1;
                setPlacedSnowballs(placedRef.current);
                navRef.current.playSound('ok');
                if (placedRef.current >= TOTAL_PUZZLE_BALLS && !vaultUnlockedRef.current) {
                  vaultUnlockedRef.current = true;
                  weaponHit.userData.label = '⚡ Prendre le Lance-Plasma Cryo-Nova MK-IV';
                  setVaultUnlocked(true);
                  navRef.current.quip(
                    '🔓 La barrière de glace de la faille se lève… va récupérer le Lance-Plasma Cryo-Nova !'
                  );
                }
              } else {
                navRef.current.quip(
                  'Ramasse d’abord une des petites boules de neige autour de l’aire d’arrivée !'
                );
              }
            }
          } else if (kind === 'weapon_rack') {
            toggleWeaponRack();
          } else if (kind === 'mystery_box') {
            relicOpen = !relicOpen;
            if (relicOpen) {
              blizzardTimer = 11.5;
              groundMsgReveal = 0;
              // Position the etched ice message directly on the snow in front of the player
              const fwdX = -Math.sin(yawRef.current);
              const fwdZ = -Math.cos(yawRef.current);
              const gx = posRef.current.x + fwdX * 2.85;
              const gz = posRef.current.z + fwdZ * 2.85;
              groundMsgGroup.position.set(gx, getTerrainHeight(gx, gz) + 0.14, gz);
              groundMsgGroup.rotation.y = yawRef.current;
              groundMsgGroup.visible = true;
              surpriseGroup.visible = false;
              relicHit.userData.label = '❄️ Calmer la tempête et refermer la boîte';
              if (!blizzardUiShown) {
                blizzardUiShown = true;
                setBlizzardActive(true);
              }
              playBlizzardWind();
              navRef.current.playSound('ko');
              navRef.current.quip('🌨️ Une terrible tempête de neige éclate… regarde au sol !');
            } else {
              blizzardTimer = 0;
              relicHit.userData.label = '📦 Boîte noire et rouge · Ouvrir';
              if (blizzardUiShown) {
                blizzardUiShown = false;
                setBlizzardActive(false);
              }
              navRef.current.playSound('ok');
            }
          } else if (kind === 'super_weapon') {
            if (!vaultUnlockedRef.current) {
              navRef.current.playSound('ko');
              navRef.current.quip(
                '🔒 La barrière de glace est scellée ! Regarde attentivement la paroi rocheuse abritée toute proche.'
              );
            } else if (!superWeaponRef.current) {
              superWeaponRef.current = true;
              weaponDepositedRef.current = false;
              setWeaponDeposited(false);
              weaponGroup.visible = false;
              weaponHit.visible = false;
              setHasSuperWeapon(true);
              beasts.forEach((b) => {
                b.hitMesh.userData.label = '🐺 Loup de Glace · Cliquer ou [Espace] pour tirer';
              });
              dragon.hitMesh.userData.label = '🐉 Dragon de Givre · Cliquer ou [Espace] pour tirer';
              navRef.current.playSound('ok');
              navRef.current.quip(
                '⚡ Lance-Plasma Cryo-Nova MK-IV équipé ! Tu peux maintenant tirer sur les loups et le dragon !'
              );
            }
          } else if (kind === 'ice_beast') {
            const inDomeNow =
              Math.hypot(posRef.current.x - CITY_CENTER.x, posRef.current.z - CITY_CENTER.z) < SHIELD_RADIUS;
            if (!inDomeNow && !weaponDepositedRef.current) {
              firePlasmaBolt();
              if (superWeaponRef.current) {
                const idx = Number(hits[0].object.userData.beastIndex);
                const beast = beasts[idx];
                if (beast && beast.alive && !beast.dying) {
                  damageBeast(beast, 3);
                }
              }
            }
          } else if (kind === 'ice_dragon') {
            const inDomeNow =
              Math.hypot(posRef.current.x - CITY_CENTER.x, posRef.current.z - CITY_CENTER.z) < SHIELD_RADIUS;
            if (!inDomeNow && !weaponDepositedRef.current) {
              firePlasmaBolt();
              if (superWeaponRef.current && dragon.alive && !dragon.dying) {
                damageDragon(3);
              }
            }
          }
        } else if (superWeaponRef.current && !weaponDepositedRef.current) {
          const inDomeNow =
            Math.hypot(posRef.current.x - CITY_CENTER.x, posRef.current.z - CITY_CENTER.z) < SHIELD_RADIUS;
          if (!inDomeNow) {
            firePlasmaBolt();
          }
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      heldKeysRef.current.add(e.code);
      if (e.code === 'Space' || e.key === 'f' || e.key === 'F') {
        firePlasmaBolt();
      }
      if (e.key === 'h' || e.key === 'H') setHudOpen((v) => !v);
      if (e.key === 'e' || e.key === 'E') {
        const dSp = Math.hypot(
          posRef.current.x - speakerRig.group.position.x,
          posRef.current.z - speakerRig.group.position.z
        );
        const dPo = Math.hypot(posRef.current.x - PORTAL_POS.x, posRef.current.z - PORTAL_POS.z);
        const dRk = Math.hypot(
          posRef.current.x - rackGroup.position.x,
          posRef.current.z - rackGroup.position.z
        );
        if (dPo < 6.5) {
          navRef.current.navigatePlanet('titan_ai');
        } else if (dRk < 7.0) {
          toggleWeaponRack();
        } else if (dSp < 9.5) {
          setChapterIdx(0);
          setStoryOpen(true);
          navRef.current.playSound('ok');
        }
      }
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
    let uiTick = 0;
    const swTimerRef = { current: 0 };

    const animate = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      elapsed += dt;

      // Keyboard movement
      const keys = heldKeysRef.current;
      if (keys.has('ArrowLeft') || keys.has('KeyQ') || keys.has('KeyA')) {
        targetYawRef.current += 2.05 * dt;
      }
      if (keys.has('ArrowRight') || keys.has('KeyD')) {
        targetYawRef.current -= 2.05 * dt;
      }
      yawRef.current += (targetYawRef.current - yawRef.current) * Math.min(1, dt * 10);
      pitchRef.current += (targetPitchRef.current - pitchRef.current) * Math.min(1, dt * 10);

      let moveZ = 0;
      if (keys.has('ArrowUp') || keys.has('KeyW') || keys.has('KeyZ')) moveZ += 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) moveZ -= 1;

      if (moveZ !== 0) {
        _fwd.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
        _right.crossVectors(_fwd, _up).normalize();
        const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 10.5 : 7.6) * dt;
        const nx = THREE.MathUtils.clamp(posRef.current.x + _fwd.x * moveZ * speed, -112, 112);
        const nz = THREE.MathUtils.clamp(posRef.current.z + _fwd.z * moveZ * speed, -104, 94);
        const targetH = getTerrainHeight(nx, nz);
        if (targetH < 13.5) {
          posRef.current.x = nx;
          posRef.current.z = nz;
        }
      }

      const groundY = getTerrainHeight(posRef.current.x, posRef.current.z);
      posRef.current.y += (groundY + EYE_HEIGHT - posRef.current.y) * Math.min(1, dt * 12);
      camera.position.copy(posRef.current);
      camera.rotation.y = yawRef.current;
      camera.rotation.x = pitchRef.current;

      const dCityNow = Math.hypot(posRef.current.x - CITY_CENTER.x, posRef.current.z - CITY_CENTER.z);
      const inShieldNow = dCityNow < SHIELD_RADIUS;

      // Box-triggered blizzard timer & fierce whiteout ramp
      if (blizzardTimer > 0) {
        blizzardTimer = Math.max(0, blizzardTimer - dt);
        if (blizzardTimer === 0 && blizzardUiShown) {
          blizzardUiShown = false;
          relicOpen = false;
          relicHit.userData.label = '📦 Boîte noire et rouge · Ouvrir';
          setBlizzardActive(false);
        }
      }
      blizzardIntensity = THREE.MathUtils.damp(
        blizzardIntensity,
        blizzardTimer > 0 ? 1 : 0,
        blizzardTimer > 0 ? 4.2 : 1.35,
        dt
      );
      camera.rotation.z = Math.sin(elapsed * 18.5) * 0.0085 * blizzardIntensity;

      // Smoothly soften fog inside the protected city dome, or plunge into near-zero whiteout during blizzard!
      const baseTargetFog = inShieldNow ? 0.014 : 0.032;
      const targetFog = THREE.MathUtils.lerp(baseTargetFog, 0.3, blizzardIntensity);
      fog.density += (targetFog - fog.density) * Math.min(1, dt * (blizzardIntensity > 0.05 ? 4.8 : 2.5));
      fog.color.copy(normalFogColor).lerp(blizzardFogColor, blizzardIntensity * 0.96);

      // Gentle shield shimmer & arctic wind motion on flags and ground spindrift
      hexTex.offset.y += dt * 0.03;
      shieldMat.opacity = 0.21 + Math.sin(elapsed * 2.1) * 0.04;
      portalDisc.rotation.z = elapsed * 0.7;
      markerFlags.forEach((flag, fi) => {
        flag.rotation.y = Math.sin(elapsed * (5.2 + blizzardIntensity * 12) + fi * 1.4) * (0.26 + blizzardIntensity * 0.5);
      });
      groundMists.forEach((gm) => {
        gm.mesh.position.x = gm.baseX + Math.sin(elapsed * gm.speed + gm.phase) * 3.8;
      });

      // Gentle HP regen inside the safe force field!
      if (inShieldNow && hpRef.current < 100) {
        hpRef.current = Math.min(100, hpRef.current + dt * 9);
      }

      // Blowing snow follows player (turns into blinding horizontal whiteout during box blizzard)
      const sArr = snowGeo.attributes.position.array as Float32Array;
      const windX = (inShieldNow ? 0.7 : 4.2) + blizzardIntensity * 30.0;
      const windZ = (inShieldNow ? 0.2 : 1.5) + blizzardIntensity * 14.0;
      const fallMult = (inShieldNow ? 0.45 : 1.0) + blizzardIntensity * 3.1;
      for (let i = 0; i < SNOW_COUNT; i++) {
        sArr[i * 3] -= dt * windX;
        sArr[i * 3 + 1] -= dt * snowSpeeds[i] * fallMult;
        sArr[i * 3 + 2] += dt * windZ;
        if (sArr[i * 3 + 1] < 0) sArr[i * 3 + 1] = 22 + Math.random() * 3;
        if (sArr[i * 3] < -34) sArr[i * 3] = 34;
        if (sArr[i * 3 + 2] > 34) sArr[i * 3 + 2] = -34;
      }
      snowGeo.attributes.position.needsUpdate = true;
      snowPoints.position.set(posRef.current.x, groundY, posRef.current.z);
      snowMat.size = THREE.MathUtils.lerp(0.34, 0.78, blizzardIntensity);
      snowMat.opacity = Math.min(1, (inShieldNow ? 0.22 : 0.92) + blizzardIntensity * 0.95);

      // Dense close-range swirling blizzard flakes + drifting whiteout squall sheets
      if (blizzardIntensity > 0.02) {
        blizPoints.visible = true;
        blizMat.opacity = Math.min(0.96, blizzardIntensity * 1.05);
        const bArr = blizGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < BLIZZARD_COUNT; i++) {
          const gust = Math.sin(elapsed * 4.5 + i * 0.07) * 5.0;
          bArr[i * 3] -= dt * (24.0 + blizSpeeds[i] * 1.4 + gust);
          bArr[i * 3 + 1] -= dt * blizSpeeds[i] * 1.35;
          bArr[i * 3 + 2] += dt * (11.0 + Math.cos(elapsed * 3.8 + i * 0.05) * 4.5);
          if (bArr[i * 3 + 1] < -2.2) bArr[i * 3 + 1] = 14 + Math.random() * 2;
          if (bArr[i * 3] < -15) bArr[i * 3] = 15;
          if (bArr[i * 3 + 2] > 15) bArr[i * 3 + 2] = -15;
        }
        blizGeo.attributes.position.needsUpdate = true;
        blizPoints.position.set(posRef.current.x, posRef.current.y - 1.2, posRef.current.z);

        squallGroup.visible = true;
        squallGroup.position.set(posRef.current.x, posRef.current.y, posRef.current.z);
        squallGroup.rotation.y += dt * 1.35;
        squallMat.opacity = blizzardIntensity * 0.62;
        squallSheets.forEach((sq, si) => {
          sq.position.y = Math.sin(elapsed * 2.2 + si * 1.7) * 0.9;
        });
      } else {
        blizPoints.visible = false;
        squallGroup.visible = false;
      }

      // Progressive ground ice-letter reveal right in front of the player
      if (blizzardIntensity > 0.05 && blizzardTimer > 0) {
        groundMsgReveal = Math.min(1, groundMsgReveal + dt * 0.85);
        groundMsgGroup.visible = true;
        groundMsgMat.opacity = groundMsgReveal * Math.min(1, blizzardIntensity * 1.3);
      } else {
        groundMsgMat.opacity = THREE.MathUtils.damp(groundMsgMat.opacity, 0, 1.1, dt);
        if (groundMsgMat.opacity < 0.02) groundMsgGroup.visible = false;
      }

      // Slide translucent ice barrier smoothly upward once solved & brighten weapon glow inside
      if (vaultUnlockedRef.current) {
        vaultDoor.position.y += (4.55 - vaultDoor.position.y) * Math.min(1, dt * 2.6);
        weaponLight.intensity += (7.0 - weaponLight.intensity) * Math.min(1, dt * 3.0);
      }
      if (!superWeaponRef.current) {
        // Showcase the rifle in a clear 3/4 side profile so its sci-fi silhouette reads unmistakably behind the ice
        vaultRifle.group.rotation.y = Math.PI * 0.45 + Math.sin(elapsed * 0.9) * 0.42;
        weaponGroup.position.y = 1.56 + Math.sin(elapsed * 2.4) * 0.11;
      }

      // First-person rifle viewmodel: shown ONLY when armed, not deposited, and outside the protective dome
      fpWeaponAnchor.visible = superWeaponRef.current && !weaponDepositedRef.current && !inShieldNow;
      if (fpWeaponAnchor.visible) {
        fpRecoil = THREE.MathUtils.damp(fpRecoil, 0, 14, dt);
        if (fpFlashTimer > 0) {
          fpFlashTimer = Math.max(0, fpFlashTimer - dt);
          fpRifle.muzzleFlash.visible = fpFlashTimer > 0;
        } else {
          fpRifle.muzzleFlash.visible = false;
        }
        const walkAmt = moveZ !== 0 ? 1 : 0;
        const bobX = Math.sin(elapsed * 6.5) * 0.011 * walkAmt + Math.sin(elapsed * 1.6) * 0.004;
        const bobY = Math.abs(Math.cos(elapsed * 6.5)) * 0.01 * walkAmt + Math.cos(elapsed * 2.2) * 0.003;
        fpWeaponAnchor.position.set(0.28 + bobX, -0.24 - bobY + fpRecoil * 0.018, -0.50 + fpRecoil * 0.075);
        fpWeaponAnchor.rotation.set(fpRecoil * 0.09, 0, -fpRecoil * 0.025);
      }

      // Animate black-and-red mystery box lid flipping open to unleash the blizzard
      const targetLid = relicOpen ? -2.15 : 0;
      relicLid.rotation.x = THREE.MathUtils.damp(relicLid.rotation.x, targetLid, 8.5, dt);
      surpriseGroup.visible = false;
      void relicBounceTime;
      void bobHead;
      void armLeft;
      void armRight;
      confettiItems.forEach((ci) => {
        if (ci.life <= 0) return;
        ci.life -= dt;
        ci.vy -= 5.8 * dt;
        ci.mesh.position.x += ci.vx * dt;
        ci.mesh.position.y += ci.vy * dt;
        ci.mesh.position.z += ci.vz * dt;
        ci.mesh.rotation.x += ci.rotSpeed * dt;
        ci.mesh.rotation.z += ci.rotSpeed * 0.7 * dt;
        if (ci.life <= 0 || ci.mesh.position.y < -0.5) {
          ci.life = 0;
          ci.mesh.visible = false;
        }
      });

      // Enemies stay strictly passive until the player is BOTH armed AND has advanced into the valley
      const combatActive = superWeaponRef.current && posRef.current.z < 52;

      // Animate plasma bolts + wolf & flying dragon collisions
      bolts.forEach((b) => {
        if (!b.active) return;
        b.life -= dt;
        b.mesh.position.addScaledVector(b.vel, dt);
        if (b.life <= 0) {
          b.active = false;
          b.mesh.visible = false;
          return;
        }
        if (dragon.alive && !dragon.dying) {
          const dDist = b.mesh.position.distanceTo(dragon.group.position);
          if (dDist < 5.6) {
            b.active = false;
            b.mesh.visible = false;
            damageDragon(b.dmg);
            return;
          }
        }
        for (const beast of beasts) {
          if (!beast.alive || beast.dying) continue;
          const hitDist = Math.hypot(
            b.mesh.position.x - beast.group.position.x,
            b.mesh.position.y - (beast.group.position.y + 1.1),
            b.mesh.position.z - beast.group.position.z
          );
          if (hitDist < (superWeaponRef.current ? 2.3 : 1.85)) {
            b.active = false;
            b.mesh.visible = false;
            _tmpDir.copy(b.vel).setY(0).normalize();
            damageBeast(beast, b.dmg, _tmpDir);
            break;
          }
        }
      });

      // Animate evil flying dragon (organic wing flapping, gliding loops, swoops & natural crash death)
      if (dragon.dying) {
        dragon.deathTimer -= dt;
        dragon.group.position.y -= dt * 7.5;
        dragon.group.rotation.z += dt * 3.2;
        dragon.group.rotation.x += dt * 1.1;
        dragon.group.scale.multiplyScalar(Math.max(0.05, 1 - dt * 0.45));
        if (dragon.deathTimer <= 0) {
          dragon.dying = false;
          dragon.group.visible = false;
        }
      } else if (dragon.alive) {
        if (dragon.hitFlash > 0) {
          dragon.hitFlash -= dt;
          dragon.bodyMat.emissive.setHex(0xf472b6);
          dragon.bodyMat.emissiveIntensity = 1.65;
          dragon.wingMat.emissive.setHex(0x67e8f9);
          dragon.wingMat.emissiveIntensity = 1.2;
        } else {
          dragon.bodyMat.emissive.setHex(0x0a1628);
          dragon.bodyMat.emissiveIntensity = 0.25;
          dragon.wingMat.emissive.setHex(0x0c4a6e);
          dragon.wingMat.emissiveIntensity = 0.18;
        }

        dragon.orbitAngle += dt * 0.26;
        const targetX = Math.cos(dragon.orbitAngle) * 32;
        // Keep dragon circling majestically over the gorge ahead so arrival clearing stays fair
        const targetZ = 4 + Math.sin(dragon.orbitAngle * 0.72) * 32;
        const distPlayerD = Math.hypot(posRef.current.x - dragon.group.position.x, posRef.current.z - dragon.group.position.z);
        const swooping = combatActive && distPlayerD < 26 && !inShieldNow;
        dragon.swoopAmount += ((swooping ? 1 : 0) - dragon.swoopAmount) * Math.min(1, dt * 1.6);

        const baseFlyY = 17.5 + Math.sin(elapsed * 0.9) * 3.2;
        const destY = THREE.MathUtils.lerp(baseFlyY, getTerrainHeight(posRef.current.x, posRef.current.z) + 5.8, dragon.swoopAmount * 0.7);
        const prevX = dragon.group.position.x;
        const prevZ = dragon.group.position.z;
        dragon.group.position.x += (targetX - dragon.group.position.x) * Math.min(1, dt * 0.9);
        dragon.group.position.z += (targetZ - dragon.group.position.z) * Math.min(1, dt * 0.9);
        dragon.group.position.y += (destY - dragon.group.position.y) * Math.min(1, dt * 1.2);
        dragon.group.rotation.y = Math.atan2(dragon.group.position.x - prevX, dragon.group.position.z - prevZ);

        // Articulated heavy wing flap
        const flap = Math.sin(elapsed * (swooping ? 6.8 : 4.2)) * 0.56;
        dragon.wingL.rotation.z = flap;
        dragon.wingR.rotation.z = -flap;
        dragon.jaw.rotation.x = Math.PI * 0.6 + (swooping ? 0.28 + Math.sin(elapsed * 6) * 0.08 : 0.04);
        dragon.tailSegments.forEach((seg, si) => {
          seg.rotation.y = Math.sin(elapsed * 3.6 - si * 0.85) * 0.22;
          seg.rotation.x = Math.cos(elapsed * 2.4 - si * 0.6) * 0.08;
        });

        // Dragon frost-breath swoop attack ONLY once player is armed and deeper in the valley
        dragon.attackCooldown = Math.max(0, dragon.attackCooldown - dt);
        if (combatActive && swooping && distPlayerD < 12.5 && dragon.attackCooldown <= 0 && !inShieldNow) {
          dragon.attackCooldown = 2.8;
          hpRef.current = Math.max(0, hpRef.current - 20);
          setDamageFlash(true);
          window.setTimeout(() => setDamageFlash(false), 260);
          navRef.current.playSound('ko');
          if (hpRef.current <= 0) {
            triggerPlayerDeathRespawn('Terrassé par le Dragon de Givre ! Retour au début de la vallée.');
          }
        }
      }

      // Animate prowling arctic wolves (natural waypoint AI, pause/sniff, pack separation, slope alignment & 2-joint trot/gallop!)
      let anyChasing = false;
      beasts.forEach((beast, idx) => {
        if (beast.dying) {
          beast.deathTimer -= dt;
          // Smooth natural collapse sideways onto snow slope
          beast.bodyGroup.rotation.z = THREE.MathUtils.damp(beast.bodyGroup.rotation.z, Math.PI * 0.46, 5.5, dt);
          beast.bodyGroup.position.y = THREE.MathUtils.damp(beast.bodyGroup.position.y, 0.16, 4.5, dt);
          beast.headNeck.rotation.x = THREE.MathUtils.damp(beast.headNeck.rotation.x, 0.35, 4.0, dt);
          beast.jaw.rotation.x = THREE.MathUtils.damp(beast.jaw.rotation.x, 0.25, 4.0, dt);
          beast.legs.forEach((leg, li) => {
            leg.hip.rotation.x = THREE.MathUtils.damp(leg.hip.rotation.x, leg.restHipX + (li % 2 === 0 ? 0.35 : -0.18), 4.0, dt);
            leg.knee.rotation.x = THREE.MathUtils.damp(leg.knee.rotation.x, leg.restKneeX * 0.5, 4.0, dt);
          });
          beast.shadow.visible = false;
          if (beast.deathTimer <= 0) {
            beast.dying = false;
            beast.group.visible = false;
            beast.bodyGroup.rotation.set(0, 0, 0);
            beast.bodyGroup.position.set(0, 0, 0);
          }
          return;
        }
        if (!beast.alive) {
          beast.respawnTimer -= dt;
          if (beast.respawnTimer <= 0) {
            beast.alive = true;
            beast.hp = beast.maxHp;
            beast.group.visible = true;
            beast.bodyGroup.rotation.set(0, 0, 0);
            beast.bodyGroup.position.set(0, 0, 0);
            beast.shadow.visible = true;
            beast.state = 'patrol';
            beast.stateTimer = 2.8;
            beast.currentSpeed = 1.4;
            beast.group.position.set(beast.homeX, getTerrainHeight(beast.homeX, beast.homeZ), beast.homeZ);
          }
          return;
        }

        if (beast.hitFlash > 0) {
          beast.hitFlash -= dt;
          beast.bodyMat.emissive.setHex(0x67e8f9);
          beast.bodyMat.emissiveIntensity = 1.35;
        } else {
          beast.bodyMat.emissive.setHex(0x0b1520);
          beast.bodyMat.emissiveIntensity = 0.06;
        }

        beast.attackCooldown = Math.max(0, beast.attackCooldown - dt);
        const bx = beast.group.position.x;
        const bz = beast.group.position.z;
        const dx = posRef.current.x - bx;
        const dz = posRef.current.z - bz;
        const distPlayer = Math.hypot(dx, dz);

        let desiredSpeed = 0;
        let moveX = 0;
        let moveZ = 0;
        let desiredHeadPitch = 0;
        let desiredLookYaw = 0;
        let desiredTailPitch = -0.82;
        let desiredJaw = 0.02;
        let earsBack = 0;

        if (combatActive && distPlayer < 22.0 && !inShieldNow) {
          if (distPlayer < 16.5 || (beast.state === 'stalk' && beast.stateTimer <= 0)) {
            beast.state = 'chase';
            beast.chasing = true;
            anyChasing = true;
          } else if (beast.state !== 'chase') {
            if (beast.state !== 'stalk') {
              beast.state = 'stalk';
              beast.stateTimer = 1.25 + (idx % 3) * 0.25;
            }
            beast.stateTimer -= dt;
            beast.chasing = false;
          }
        } else {
          beast.chasing = false;
          if (beast.state === 'chase' || beast.state === 'stalk') {
            beast.state = 'pause';
            beast.stateTimer = 1.4;
          }
          beast.stateTimer -= dt;
        }

        if (beast.state === 'chase') {
          const invD = 1 / (distPlayer || 1);
          moveX = dx * invD;
          moveZ = dz * invD;
          desiredSpeed = distPlayer > 2.0 ? 5.85 : 1.2;
          beast.targetYaw = Math.atan2(dx, dz);
          desiredHeadPitch = 0.14;
          desiredTailPitch = -0.08; // Tail streams straight behind during gallop
          desiredJaw = 0.18 + Math.sin(elapsed * 8.0 + idx) * 0.05;
          earsBack = 0.48;
        } else if (beast.state === 'stalk') {
          const invD = 1 / (distPlayer || 1);
          moveX = dx * invD;
          moveZ = dz * invD;
          desiredSpeed = 1.55;
          beast.targetYaw = Math.atan2(dx, dz);
          desiredHeadPitch = 0.34; // Tense lowered head locked on prey
          desiredTailPitch = -0.24;
          desiredJaw = 0.08;
          earsBack = 0.35;
        } else if (beast.state === 'pause') {
          desiredSpeed = 0;
          desiredLookYaw = Math.sin(elapsed * 1.15 + idx * 1.7) * 0.42;
          desiredHeadPitch = 0.04;
          desiredTailPitch = -0.62;
          if (beast.stateTimer <= 0) {
            const ang = (beast.patrolAngle += 1.65 + ((idx * 1.37) % 1.9));
            const rad = beast.patrolRadius * (0.45 + 0.55 * Math.abs(Math.sin(elapsed * 0.17 + idx)));
            beast.waypointX = beast.homeX + Math.cos(ang) * rad;
            beast.waypointZ = beast.homeZ + Math.sin(ang * 0.92 + idx) * rad;
            beast.state = 'patrol';
            beast.stateTimer = 4.2 + (idx % 4) * 1.1;
          }
        } else if (beast.state === 'sniff') {
          desiredSpeed = 0;
          desiredHeadPitch = 0.72 + Math.sin(elapsed * 3.8 + idx) * 0.07; // Nose dipped to snow
          desiredLookYaw = Math.sin(elapsed * 1.9 + idx) * 0.24;
          desiredTailPitch = -0.45;
          if (beast.stateTimer <= 0) {
            beast.state = 'pause';
            beast.stateTimer = 1.1 + (idx % 3) * 0.4;
          }
        } else {
          // Natural wandering patrol trot between territory waypoints
          const wx = beast.waypointX - bx;
          const wz = beast.waypointZ - bz;
          const wd = Math.hypot(wx, wz);
          if (wd < 1.35 || beast.stateTimer <= 0) {
            if ((Math.floor(elapsed * 0.5) + idx) % 3 === 0) {
              beast.state = 'sniff';
              beast.stateTimer = 2.6 + (idx % 3) * 0.7;
            } else {
              beast.state = 'pause';
              beast.stateTimer = 1.8 + (idx % 3) * 0.6;
            }
          } else {
            // Subtle meandering sway so wolves don't march in robotic straight lines
            const baseYaw = Math.atan2(wx, wz);
            const wanderYaw = baseYaw + Math.sin(elapsed * 0.85 + idx * 2.1) * 0.16;
            moveX = Math.sin(wanderYaw);
            moveZ = Math.cos(wanderYaw);
            beast.targetYaw = wanderYaw;
            desiredSpeed = 1.95 + (idx % 3) * 0.22;
            desiredHeadPitch = 0.1 + Math.sin(elapsed * 0.9 + idx) * 0.08;
            desiredLookYaw = Math.sin(elapsed * 0.65 + idx * 1.3) * 0.18;
          }
        }

        // Gentle pack separation steering so wolves never clip through each other
        for (let j = 0; j < beasts.length; j++) {
          if (j === idx) continue;
          const other = beasts[j];
          if (!other.alive || other.dying) continue;
          const sx = bx - other.group.position.x;
          const sz = bz - other.group.position.z;
          const sd = Math.hypot(sx, sz);
          if (sd > 0.01 && sd < 2.8) {
            const push = (2.8 - sd) / 2.8;
            moveX += (sx / sd) * push * 0.65;
            moveZ += (sz / sd) * push * 0.65;
          }
        }
        const mLen = Math.hypot(moveX, moveZ);
        if (mLen > 0.001) {
          moveX /= mLen;
          moveZ /= mLen;
          if (desiredSpeed > 0.2) {
            beast.targetYaw = Math.atan2(moveX, moveZ);
          }
        }

        // Smooth acceleration, deceleration & wrapped shortest-angle steering
        beast.currentSpeed = THREE.MathUtils.damp(beast.currentSpeed, desiredSpeed, beast.state === 'chase' ? 6.0 : 3.8, dt);
        const yawDelta = wrapAngleDiff(beast.targetYaw, beast.yaw);
        const turnRate = beast.state === 'chase' ? 6.5 : 3.2;
        beast.yaw += yawDelta * Math.min(1, dt * turnRate);

        let nx = bx + Math.sin(beast.yaw) * beast.currentSpeed * dt;
        let nz = bz + Math.cos(beast.yaw) * beast.currentSpeed * dt;

        // Force field strictly blocks wolves from entering the Ice City!
        const bdCity = Math.hypot(nx - CITY_CENTER.x, nz - CITY_CENTER.z);
        if (bdCity < SHIELD_RADIUS + 1.8) {
          const pushAngle = Math.atan2(nz - CITY_CENTER.z, nx - CITY_CENTER.x);
          nx = CITY_CENTER.x + Math.cos(pushAngle) * (SHIELD_RADIUS + 1.9);
          nz = CITY_CENTER.z + Math.sin(pushAngle) * (SHIELD_RADIUS + 1.9);
        }

        // Terrain slope alignment (pitch up/down snow drifts & roll across side slopes)
        const gy = getTerrainHeight(nx, nz);
        const fwdX = Math.sin(beast.yaw);
        const fwdZ = Math.cos(beast.yaw);
        const rightX = Math.cos(beast.yaw);
        const rightZ = -Math.sin(beast.yaw);
        const hF = getTerrainHeight(nx + fwdX * 0.9, nz + fwdZ * 0.9);
        const hB = getTerrainHeight(nx - fwdX * 0.9, nz - fwdZ * 0.9);
        const hR = getTerrainHeight(nx + rightX * 0.4, nz + rightZ * 0.4);
        const hL = getTerrainHeight(nx - rightX * 0.4, nz - rightZ * 0.4);
        const targetSlopePitch = Math.atan2(hB - hF, 1.8) * 0.85;
        const targetSlopeRoll = Math.atan2(hR - hL, 0.8) * 0.55;
        const bankRoll = THREE.MathUtils.clamp(yawDelta * beast.currentSpeed * 0.055, -0.18, 0.18);

        beast.pitch = THREE.MathUtils.damp(beast.pitch, targetSlopePitch, 7.0, dt);
        beast.roll = THREE.MathUtils.damp(beast.roll, targetSlopeRoll + bankRoll, 6.5, dt);

        beast.group.position.set(nx, gy, nz);
        beast.group.rotation.y = beast.yaw;

        // Velocity-locked phase-offset quadruped gait (zero moonwalking!)
        const isGallop = beast.state === 'chase' && beast.currentSpeed > 3.2;
        const freqScale = isGallop ? 2.15 : 2.85;
        beast.gaitPhase += dt * beast.currentSpeed * freqScale;
        const targetBlend = THREE.MathUtils.clamp(beast.currentSpeed / 1.4, 0, 1);
        beast.gaitBlend = THREE.MathUtils.damp(beast.gaitBlend, targetBlend, 7.5, dt);

        const ampHip = (isGallop ? 0.62 : 0.34) * beast.gaitBlend;
        const ampKnee = (isGallop ? 0.72 : 0.42) * beast.gaitBlend;

        // Diagonal trot offsets vs rotary gallop bounding offsets
        beast.legs.forEach((leg, li) => {
          const phaseOffset = isGallop
            ? li === 0 ? 0 : li === 1 ? 0.45 : li === 2 ? Math.PI : Math.PI + 0.45
            : li === 0 ? 0 : li === 1 ? Math.PI : li === 2 ? Math.PI + 0.25 : 0.25;
          const p = beast.gaitPhase + phaseOffset;
          const s = Math.sin(p);
          const lift = Math.max(0, Math.cos(p));
          // Negate sin so forward swing happens when lift > 0 (paw clears snow naturally)
          leg.hip.rotation.x = leg.restHipX - s * ampHip;
          const kneeSign = leg.isFront ? 1 : -1;
          leg.knee.rotation.x = leg.restKneeX + kneeSign * lift * ampKnee;
        });

        // Subtle body bob, breathing chest expansion & dynamic gallop spine flexion
        const bobAmp = (isGallop ? 0.095 : 0.032) * beast.gaitBlend;
        const breath = Math.sin(elapsed * 2.1 + idx) * (1 - beast.gaitBlend * 0.6);
        const spineFlex = isGallop ? Math.sin(beast.gaitPhase) * 0.085 * beast.gaitBlend : Math.sin(beast.gaitPhase * 2) * 0.015 * beast.gaitBlend;
        beast.bodyGroup.position.y = Math.abs(Math.sin(beast.gaitPhase)) * bobAmp + breath * 0.008;
        beast.bodyGroup.rotation.x = beast.pitch + spineFlex + (beast.state === 'stalk' ? 0.08 : 0);
        beast.bodyGroup.rotation.z = beast.roll;

        // Expressive head/neck scanning, ear twitches, panting jaw & articulated tail sway
        beast.lookYaw = THREE.MathUtils.damp(beast.lookYaw, desiredLookYaw, 4.5, dt);
        beast.headPitch = THREE.MathUtils.damp(beast.headPitch, desiredHeadPitch + (beast.gaitBlend * Math.sin(beast.gaitPhase * 2) * 0.035), 5.0, dt);
        beast.headNeck.rotation.y = beast.lookYaw + THREE.MathUtils.clamp(yawDelta * 0.35, -0.35, 0.35);
        beast.headNeck.rotation.x = beast.headPitch;

        beast.jaw.rotation.x = THREE.MathUtils.damp(
          beast.jaw.rotation.x,
          beast.attackCooldown > 0.85 ? 0.42 : desiredJaw,
          10.0,
          dt
        );

        beast.earTwitchTimer -= dt;
        if (beast.earTwitchTimer <= 0) {
          beast.earTwitchTimer = 2.4 + ((idx * 1.13 + elapsed) % 3.5);
          beast.earTwitchAmt = 0.28;
        }
        beast.earTwitchAmt = THREE.MathUtils.damp(beast.earTwitchAmt, 0, 12.0, dt);
        beast.earL.rotation.x = -0.12 - earsBack - beast.earTwitchAmt;
        beast.earR.rotation.x = -0.12 - earsBack;

        const tailFreq = beast.state === 'chase' ? 6.2 : 2.6;
        const tailAmp = beast.state === 'chase' ? 0.12 : 0.22;
        beast.tailBase.rotation.x = THREE.MathUtils.damp(beast.tailBase.rotation.x, desiredTailPitch, 4.2, dt);
        beast.tailBase.rotation.y = Math.sin(elapsed * tailFreq + idx) * tailAmp;
        beast.tailTip.rotation.y = Math.sin(elapsed * tailFreq - 0.85 + idx) * (tailAmp * 1.25);

        // Bite attack ONLY once player is armed and deeper in the valley
        if (combatActive && beast.chasing && distPlayer < 2.25 && beast.attackCooldown <= 0 && !inShieldNow) {
          beast.attackCooldown = 1.15;
          hpRef.current = Math.max(0, hpRef.current - 18);
          setDamageFlash(true);
          window.setTimeout(() => setDamageFlash(false), 240);
          navRef.current.playSound('ko');
          if (hpRef.current <= 0) {
            triggerPlayerDeathRespawn('Vous n’avez plus de points de vie ! Retour au début de la vallée…');
          }
        }
      });

      // Animate 7 nonchalant realistic spirits inside the Ice City
      passiveSpirits.forEach((sp, idx) => {
        const a = elapsed * sp.speed + sp.phase;
        const sx = sp.cx + Math.cos(a) * sp.rx;
        const sz = sp.cz + Math.sin(a * 0.85) * sp.rz;
        const dx = -Math.sin(a) * sp.rx * sp.speed;
        const dz = Math.cos(a * 0.85) * sp.rz * sp.speed * 0.85;
        sp.rig.group.position.set(sx, 0.1 + Math.sin(elapsed * 1.5 + idx) * 0.12, sz);
        sp.rig.group.rotation.y = Math.atan2(dx, dz);
        sp.rig.armL.rotation.x = Math.sin(elapsed * 1.4 + idx) * 0.16;
        sp.rig.armR.rotation.x = -Math.sin(elapsed * 1.4 + idx) * 0.16;
      });

      // Animate THE ONE interactive Guardian Spirit (stops and greets player!)
      const dSpeaker = Math.hypot(
        posRef.current.x - speakerRig.group.position.x,
        posRef.current.z - speakerRig.group.position.z
      );
      if (dSpeaker >= 9.5) {
        const sa = elapsed * 0.28;
        speakerRig.group.position.x += (CITY_CENTER.x + Math.sin(sa) * 3.5 - speakerRig.group.position.x) * Math.min(1, dt * 1.4);
        speakerRig.group.position.z += (CITY_CENTER.z + 2.5 + Math.cos(sa) * 2.0 - speakerRig.group.position.z) * Math.min(1, dt * 1.4);
        speakerRig.group.rotation.y = Math.atan2(Math.cos(sa), -Math.sin(sa));
        speakerRig.armR.rotation.z = -0.1;
      } else {
        speakerRig.group.rotation.y = Math.atan2(
          posRef.current.x - speakerRig.group.position.x,
          posRef.current.z - speakerRig.group.position.z
        );
        // Gentle beckoning gesture
        speakerRig.armR.rotation.x = -0.65 + Math.sin(elapsed * 2.2) * 0.12;
        speakerRig.armR.rotation.z = -0.25;
      }
      speakerRig.group.position.y = 0.12 + Math.sin(elapsed * 1.9) * 0.1;

      uiTick += dt;
      if (uiTick > 0.18) {
        uiTick = 0;
        const dPortal = Math.hypot(posRef.current.x - PORTAL_POS.x, posRef.current.z - PORTAL_POS.z);
        const dRack = Math.hypot(
          posRef.current.x - rackGroup.position.x,
          posRef.current.z - rackGroup.position.z
        );
        setDistCity(Math.max(0, Math.round(dCityNow - SHIELD_RADIUS)));
        setInsideDome(inShieldNow);
        setNearSpeaker(dSpeaker < 9.5);
        setNearPortal(dPortal < 7.0);
        setNearRack(dRack < 7.2);
        setHp(Math.round(hpRef.current));
        setBeastAlert(anyChasing);
      }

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
  }, []);

  const chapter = SPIRIT_STORY[chapterIdx];

  return (
    <div className="space-y-3">
      <div className="relative h-[calc(100vh-148px)] min-h-[480px] w-full overflow-hidden rounded-2xl border border-sky-300/35 bg-[#122030] shadow-2xl">
        <div ref={mountRef} className="h-full w-full" />

        {/* Subtle hit & muzzle overlays */}
        {damageFlash && (
          <div className="pointer-events-none absolute inset-0 z-10 border-[10px] border-rose-500/75 bg-rose-600/20" />
        )}
        {muzzleFlash && (
          <div className="pointer-events-none absolute bottom-10 left-1/2 z-10 h-20 w-20 -translate-x-1/2 rounded-full bg-cyan-300/40" />
        )}

        {/* High-contrast tactical reticle — ONLY visible outside the protective dome when armed */}
        {!storyOpen && hasSuperWeapon && !weaponDeposited && !insideDome && (
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-11 w-11 -translate-x-1/2 -translate-y-1/2">
            {/* Outer high-contrast circular ring */}
            <div className="absolute inset-1 rounded-full border-2 border-cyan-300 shadow-[0_0_6px_rgba(0,0,0,0.95),0_0_12px_rgba(34,211,238,0.85)]" />
            {/* 4 crisp crosshair ticks with dark outline for visibility on snow & dark rock */}
            <div className="absolute left-1/2 top-0 h-2.5 w-[3px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_4px_rgba(0,0,0,1)]" />
            <div className="absolute bottom-0 left-1/2 h-2.5 w-[3px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_4px_rgba(0,0,0,1)]" />
            <div className="absolute left-0 top-1/2 h-[3px] w-2.5 -translate-y-1/2 rounded-full bg-white shadow-[0_0_4px_rgba(0,0,0,1)]" />
            <div className="absolute right-0 top-1/2 h-[3px] w-2.5 -translate-y-1/2 rounded-full bg-white shadow-[0_0_4px_rgba(0,0,0,1)]" />
            {/* Bright center dot */}
            <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300 ring-2 ring-black/90" />
          </div>
        )}

        {contextLost && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#0e1b29]/95 p-6 text-center">
            <div className="max-w-sm rounded-xl border border-sky-300/40 bg-[#182d44] p-5 text-sm text-sky-100">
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-300/55 bg-[#0c2138]/92 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-[#153659] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Sanctuaire IA (Titan)
            </button>
            <button
              type="button"
              onClick={() => navigatePlanet('solar')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300/40 bg-[#1b2f47]/90 px-3 py-1.5 text-xs font-semibold text-sky-100 hover:bg-[#264363] cursor-pointer"
            >
              Système solaire
            </button>
            <div className="inline-flex items-center gap-2 rounded-lg border border-sky-300/35 bg-[#102236]/92 px-2.5 py-1.5 text-xs font-semibold text-sky-100">
              <Heart className={`h-3.5 w-3.5 ${hp < 40 ? 'text-rose-400' : 'text-emerald-300'}`} />
              <span>{hp} %</span>
              <span className="text-sky-300/45">|</span>
              <Snowflake className="h-3.5 w-3.5 text-cyan-300" />
              <span>{placedSnowballs}/{TOTAL_PUZZLE_BALLS}</span>
              {carriedSnowballs > 0 && <span className="text-cyan-200">(+{carriedSnowballs})</span>}
              <span className="text-sky-300/45">|</span>
              <span className="text-amber-200">{kills} vaincus</span>
              {dragonAlive && (
                <>
                  <span className="text-sky-300/45">|</span>
                  <Flame className="h-3.5 w-3.5 text-rose-400" />
                  <span className="text-rose-200">Dragon {dragonHp}/10</span>
                </>
              )}
              {hasSuperWeapon && !weaponDeposited && !insideDome && (
                <>
                  <span className="text-sky-300/45">|</span>
                  <Zap className="h-3.5 w-3.5 text-purple-300" />
                  <span className="text-purple-200">MK-IV</span>
                </>
              )}
              {hasSuperWeapon && (insideDome || weaponDeposited) && (
                <>
                  <span className="text-sky-300/45">|</span>
                  <Shield className="h-3.5 w-3.5 text-cyan-300" />
                  <span className="text-cyan-200">{weaponDeposited ? 'Arme déposée' : 'Arme inactive'}</span>
                </>
              )}
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={resetToStart}
              title="Revenir au début des traces"
              className="rounded-lg border border-sky-300/35 bg-[#182c42]/90 p-1.5 text-sky-100 hover:bg-[#24405f] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setHudOpen((v) => !v)}
              title="Afficher / masquer l'interface (H)"
              className="rounded-lg border border-sky-300/35 bg-[#182c42]/90 p-1.5 text-sky-100 hover:bg-[#24405f] cursor-pointer"
            >
              {hudOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <SceneFullscreenButton targetRef={mountRef} />
          </div>
        </div>

        {/* Respawn notice */}
        {respawnBanner && (
          <div className="pointer-events-none absolute inset-x-0 top-24 z-30 flex justify-center px-4">
            <div className="rounded-xl border border-rose-400/75 bg-rose-950/95 px-4 py-2.5 text-center text-xs sm:text-sm font-bold text-rose-100 shadow-2xl">
              Vous n’avez plus de points de vie ! Retour au début de la vallée pour recommencer le trajet.
            </div>
          </div>
        )}

        {/* Subtle non-blocking calm button during the 3D snowstorm */}
        {blizzardActive && !storyOpen && (
          <div className="pointer-events-auto absolute bottom-20 left-1/2 z-30 -translate-x-1/2">
            <button
              type="button"
              onClick={() => blizzardDismissRef.current()}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/70 bg-[#12263b]/80 px-4 py-1.5 text-xs font-semibold text-sky-100 shadow-lg hover:bg-[#1c3856] cursor-pointer"
            >
              <Snowflake className="h-3.5 w-3.5 text-sky-300" />
              Calmer la tempête
            </button>
          </div>
        )}

        {/* Status / Navigation card */}
        {hudOpen && !storyOpen && (
          <div className="pointer-events-none absolute left-3 top-14 z-20 max-w-xs rounded-xl border border-sky-200/35 bg-[#132539]/90 px-3.5 py-2.5 text-sky-50 shadow-lg">
            <div className="flex items-center gap-1.5 text-sm font-bold text-sky-200">
              {insideDome ? (
                <Shield className="h-4 w-4 text-cyan-300" />
              ) : (
                <Snowflake className="h-4 w-4 text-sky-300" />
              )}
              {insideDome ? 'Cité de Glace · Abris & Bouclier' : 'Cryos-Altaïr · Gorge du Blizzard'}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-sky-100/85">
              {insideDome
                ? weaponDeposited
                  ? 'Ton arme est déposée au râtelier d’entrée. Tu es en sécurité sous le grand dôme : explore la cité, parle à L’Écho d’Aérya ou franchis le portail.'
                  : hasSuperWeapon
                    ? 'Tu es en sécurité sous le grand dôme (arme désactivée). Tu peux déposer ton fusil au râtelier juste à l’entrée !'
                    : 'Tu es en sécurité sous le grand dôme. Explore les quartiers et les abris creusés dans la montagne, parle à L’Écho d’Aérya ou franchis le portail au fond.'
                : !vaultUnlocked
                  ? `Observe attentivement les abords enneigés dès l’arrivée… quelque chose se cache sous la neige (${placedSnowballs}/${TOTAL_PUZZLE_BALLS}). Tu ne peux pas encore tirer.`
                  : !hasSuperWeapon
                    ? 'Une faille secrète vient de s’ouvrir dans la roche voisine… récupère ce qu’elle protège.'
                    : weaponDeposited
                      ? `Ton arme est restée au râtelier de la Cité (${distCity} m).`
                      : beastAlert
                        ? `⚠️ Meute en chasse et Dragon en vol ! Abats-les avec [Espace] / clic ! Cité à ~${distCity} m.`
                        : `Lance-Plasma MK-IV actif ! Cité protégée à ~${distCity} m. Attention dans la vallée !`}
            </p>
          </div>
        )}

        {/* Hover label */}
        {hoverLabel && !storyOpen && (
          <div className="pointer-events-none absolute left-1/2 top-16 z-30 -translate-x-1/2 rounded-full border border-amber-300/65 bg-[#112438]/95 px-3.5 py-1 text-xs font-semibold text-amber-100 shadow-lg">
            {hoverLabel}
          </div>
        )}

        {/* Contextual action buttons */}
        {!storyOpen && (
          <div className="absolute bottom-14 right-3 z-20 flex flex-wrap justify-end gap-2 sm:bottom-6">
            {!insideDome && hasSuperWeapon && !weaponDeposited && (
              <button
                type="button"
                onClick={() => fireFnRef.current()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300/70 bg-cyan-700/90 px-3.5 py-2 text-xs font-bold text-white shadow-lg hover:bg-cyan-600 cursor-pointer"
              >
                <Crosshair className="h-3.5 w-3.5" />
                Tirer (Espace)
              </button>
            )}
            {nearRack && hasSuperWeapon && (
              <button
                type="button"
                onClick={() => rackToggleRef.current()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/75 bg-[#0f2942]/95 px-3.5 py-2 text-xs font-bold text-amber-100 shadow-lg hover:bg-[#174066] cursor-pointer"
              >
                <Shield className="h-3.5 w-3.5 text-cyan-300" />
                {weaponDeposited ? 'Reprendre l’arme (E)' : 'Déposer l’arme (E)'}
              </button>
            )}
            {nearSpeaker && (
              <button
                type="button"
                onClick={openStory}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/75 bg-[#0f2942]/95 px-3.5 py-2 text-xs font-bold text-amber-100 shadow-lg hover:bg-[#174066] cursor-pointer"
              >
                <Ghost className="h-3.5 w-3.5 text-amber-300" />
                Parler à L’Écho d’Aérya (E)
              </button>
            )}
            {nearPortal && (
              <button
                type="button"
                onClick={goTitanAi}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300/75 bg-cyan-600/95 px-3.5 py-2 text-xs font-bold text-white shadow-lg hover:bg-cyan-500 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Retour → Sanctuaire IA
              </button>
            )}
          </div>
        )}

        {/* Story dialogue modal */}
        {storyOpen && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#091422]/88 p-4">
            <div className="w-full max-w-xl rounded-2xl border border-sky-300/45 bg-[#12263b] p-5 text-sky-50 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                    <Ghost className="h-3.5 w-3.5" />
                    {chapter.speaker}
                  </div>
                  <h2 className="mt-1 font-display text-lg font-bold text-white">
                    {chapter.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setStoryOpen(false)}
                  className="rounded-lg border border-sky-300/30 bg-[#1a3450] p-1.5 text-sky-200 hover:bg-[#23476c] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 rounded-xl border border-sky-200/20 bg-[#0d1c2e] p-4 text-sm leading-relaxed text-sky-100">
                {chapter.body}
              </p>

              <div className="mt-4 flex items-center justify-center gap-2">
                {SPIRIT_STORY.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setChapterIdx(idx)}
                    aria-label={`Chapitre ${idx + 1}`}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      idx === chapterIdx ? 'w-7 bg-amber-300' : 'w-2.5 bg-sky-300/35 hover:bg-sky-200/60'
                    }`}
                  />
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={chapterIdx === 0}
                  onClick={() => setChapterIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-300/35 bg-[#19334f] px-3 py-2 text-xs font-semibold text-sky-100 disabled:opacity-40 hover:bg-[#22456b] cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Précédent
                </button>

                {chapterIdx < SPIRIT_STORY.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setChapterIdx((i) => Math.min(SPIRIT_STORY.length - 1, i + 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-300/60 bg-amber-500/25 px-4 py-2 text-xs font-bold text-amber-100 hover:bg-amber-500/40 cursor-pointer"
                  >
                    Suite du récit
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setStoryOpen(false)}
                      className="rounded-lg border border-sky-300/35 bg-[#19334f] px-3 py-2 text-xs font-semibold text-sky-100 hover:bg-[#22456b] cursor-pointer"
                    >
                      Explorer
                    </button>
                    <button
                      type="button"
                      onClick={goTitanAi}
                      className="rounded-lg border border-cyan-300/60 bg-cyan-600/85 px-3.5 py-2 text-xs font-bold text-white hover:bg-cyan-500 cursor-pointer"
                    >
                      Retour au Sanctuaire IA
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {!storyOpen && <TouchDPad onHold={holdKey} />}
      </div>
    </div>
  );
}
