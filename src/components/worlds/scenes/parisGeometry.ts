import * as THREE from 'three';
import { PARIS_PROTOCOL_BOOKS, type ProtocolBookDef } from '../../../data/parisProtocolBooks';
import {
  buildParisSecretCavern,
  type ParisSecretCavernAssets,
} from './parisCavernGeometry';
import { createRealisticVehicleLibrary, type VehicleKind } from '../../../utils/realisticVehicles';

export interface TorchRig {
  group: THREE.Group;
  flameGroup: THREE.Group;
  flameLayers: THREE.Mesh[];
  glowSprite: THREE.Sprite;
  sparks: THREE.Points;
  light?: THREE.PointLight;
  phase: number;
}

export interface EyePairRig {
  group: THREE.Group;
  leftIris: THREE.Mesh;
  rightIris: THREE.Mesh;
  leftLid: THREE.Mesh;
  rightLid: THREE.Mesh;
  phase: number;
  baseY: number;
}

export interface BookShelfRig {
  book: ProtocolBookDef;
  group: THREE.Group;
  bookMeshGroup: THREE.Group;
  hitMesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
}

export interface BoxObstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ParisPedestrianRig {
  group: THREE.Group;
  leftLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightLeg: THREE.Group;
  rightKnee: THREE.Group;
  leftArm: THREE.Group;
  leftElbow: THREE.Group;
  rightArm: THREE.Group;
  rightElbow: THREE.Group;
  torso: THREE.Group;
  headGroup: THREE.Group;
  mode: 'walk_z' | 'walk_x' | 'idle';
  baseX: number;
  baseZ: number;
  range: number;
  speed: number;
  phase: number;
  baseYaw: number;
}

export interface CameoNpcRig {
  id: string;
  label: string;
  group: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup?: THREE.Group;
  leftLeg?: THREE.Group;
  leftKnee?: THREE.Group;
  rightLeg?: THREE.Group;
  rightKnee?: THREE.Group;
  leftArm?: THREE.Group;
  leftElbow?: THREE.Group;
  rightArm?: THREE.Group;
  rightElbow?: THREE.Group;
  keepLeftArmPose?: boolean;
  baseY: number;
  phase: number;
  seated?: boolean;
  walkWaypoints?: { x: number; z: number }[];
  walkProgress?: number;
  walkSpeed?: number;
  lateralOffset?: number;
}

export interface KnightBonePiece {
  mesh: THREE.Object3D;
  pilePos: THREE.Vector3;
  pileRot: THREE.Euler;
  seatPos: THREE.Vector3;
  seatRot: THREE.Euler;
  hopFreq: number;
  hopAmp: number;
  phase: number;
  rollSpin: number;
}

export interface ParisSceneAssets {
  outdoorsGroup: THREE.Group;
  undergroundGroup: THREE.Group;
  metroStationGroup: THREE.Group;
  cloudGroup: THREE.Group;
  trainGroup: THREE.Group;
  trainDoorLeft: THREE.Mesh;
  trainDoorRight: THREE.Mesh;
  trainHeadSpot: THREE.SpotLight;
  outdoorObstacles: BoxObstacle[];
  pedestrians: ParisPedestrianRig[];
  cameoNpcs: CameoNpcRig[];
  treeCanopies: { group: THREE.Group; phase: number }[];
  eiffelLights: THREE.Mesh[];
  eternalFlameGroup: THREE.Group;
  eternalFlameLayers: THREE.Mesh[];
  eternalSparks: THREE.Points;
  eternalGlowSprite: THREE.Sprite;
  eternalLight: THREE.PointLight;
  metroHit: THREE.Mesh;
  metroTrainHit: THREE.Mesh;
  secretDoorPivot: THREE.Group;
  secretStoneMesh: THREE.Mesh;
  secretDoorHit: THREE.Mesh;
  ancientDoorLeftPivot: THREE.Group;
  ancientDoorPivot: THREE.Group;
  ancientDoorHit: THREE.Mesh;
  eastDoorPlug: THREE.Mesh;
  arcPlazaCoverMesh: THREE.Mesh;
  wallTorch: TorchRig;
  wallTorchHit: THREE.Mesh;
  eyePairs: EyePairRig[];
  hallTorches: TorchRig[];
  dustPoints: THREE.Points;
  libraryDustPoints: THREE.Points;
  cryptMistPoints: THREE.Points;
  stairMistPoints: THREE.Points;
  outdoorMistPoints: THREE.Points;
  hangingChains: THREE.Group[];
  knightGroup: THREE.Group;
  knightBodyPivot: THREE.Group;
  knightTorsoPivot: THREE.Group;
  knightSkirtGroup: THREE.Group;
  knightMantleGroup: THREE.Group;
  knightScabbardPivot: THREE.Group;
  knightHeadGroup: THREE.Group;
  knightLeftEyeLid: THREE.Mesh;
  knightRightEyeLid: THREE.Mesh;
  knightLeftLeg: THREE.Group;
  knightLeftKnee: THREE.Group;
  knightLeftAnkle: THREE.Group;
  knightRightLeg: THREE.Group;
  knightRightKnee: THREE.Group;
  knightRightAnkle: THREE.Group;
  knightLeftArm: THREE.Group;
  knightLeftElbow: THREE.Group;
  knightLeftWrist: THREE.Group;
  knightRightArm: THREE.Group;
  knightRightElbow: THREE.Group;
  knightRightWrist: THREE.Group;
  knightSheathedSword: THREE.Group;
  knightDrawnSword: THREE.Group;
  knightDroppedSword: THREE.Group;
  knightBonePileGroup: THREE.Group;
  knightBonePieces: KnightBonePiece[];
  knightHit: THREE.Mesh;
  vaultLeftPivot: THREE.Group;
  vaultRightPivot: THREE.Group;
  vaultDoorHit: THREE.Mesh;
  chestLidPivot: THREE.Group;
  chestPadlockGroup: THREE.Group;
  chestGlassesGroup: THREE.Group;
  chestHit: THREE.Mesh;
  bookShelves: BookShelfRig[];
  libSecretDoorPivot: THREE.Group;
  libSecretDoorHit: THREE.Mesh;
  libClueBookPivot: THREE.Group;
  updateVaultCluePlaque: (subtitle: string) => void;
  cavern: ParisSecretCavernAssets;
  interactiveHits: THREE.Object3D[];
}

function createCloudyParisSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  // Bright overcast Parisian sky gradient (soft slate-blue zenith melting into pearl-grey horizon)
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#627994');
  grad.addColorStop(0.24, '#849bb3');
  grad.addColorStop(0.5, '#adbccc');
  grad.addColorStop(0.75, '#ced7e0');
  grad.addColorStop(0.92, '#dfe3e8');
  grad.addColorStop(1, '#d8d5cf');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft atmospheric stratocumulus, altostratus & cumulus cloud decks covering ~88% of the sky dome
  const drawCloudBank = (cx: number, cy: number, rx: number, ry: number, shade: string) => {
    const g = ctx.createRadialGradient(cx, cy - ry * 0.18, rx * 0.08, cx, cy, rx);
    g.addColorStop(0, shade);
    g.addColorStop(0.58, shade.replace(/[\d.]+\)$/, '0.36)'));
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // High diffuse overcast cloud veil
  for (let i = 0; i < 48; i++) {
    const cx = (i * 193 + 25) % 1024;
    const cy = 20 + ((i * 47) % 235);
    drawCloudBank(cx, cy, 140 + (i % 4) * 35, 34 + (i % 3) * 14, 'rgba(226, 232, 240, 0.42)');
  }

  // Dense multi-layered Parisian cumulus & stratocumulus banks (deep slate undersides + bright pearl tops)
  for (let i = 0; i < 128; i++) {
    const cx = (i * 139 + 18) % 1024;
    const cy = 26 + ((i * 59) % 245);
    const rx = 82 + (i % 5) * 30;
    const ry = 24 + (i % 4) * 12;
    // Cool slate-grey cloud base shadow
    drawCloudBank(cx, cy + ry * 0.42, rx * 1.12, ry * 0.96, 'rgba(116, 130, 149, 0.68)');
    // Silver-grey cloud body
    drawCloudBank(cx - rx * 0.12, cy + ry * 0.08, rx, ry * 0.95, 'rgba(203, 213, 225, 0.8)');
    // Sunlit ivory/pearl cloud rim
    drawCloudBank(cx + rx * 0.1, cy - ry * 0.28, rx * 0.84, ry * 0.72, 'rgba(248, 250, 252, 0.88)');
  }

  // Soft misty Parisian horizon band blending seamlessly into FogExp2 (#d2dce6)
  const haze = ctx.createLinearGradient(0, 215, 0, 445);
  haze.addColorStop(0, 'rgba(210, 220, 230, 0)');
  haze.addColorStop(0.58, 'rgba(210, 220, 230, 0.58)');
  haze.addColorStop(1, 'rgba(210, 220, 230, 0.92)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 215, 1024, 230);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCloudPuffTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const puffs = [
    { x: 128, y: 74, r: 62, col: 'rgba(148, 163, 184, 0.86)' },
    { x: 76, y: 78, r: 48, col: 'rgba(162, 175, 192, 0.8)' },
    { x: 180, y: 76, r: 50, col: 'rgba(162, 175, 192, 0.8)' },
    { x: 128, y: 62, r: 54, col: 'rgba(226, 232, 240, 0.9)' },
    { x: 96, y: 54, r: 44, col: 'rgba(241, 245, 249, 0.92)' },
    { x: 158, y: 52, r: 44, col: 'rgba(255, 255, 255, 0.94)' },
    { x: 128, y: 42, r: 38, col: 'rgba(255, 255, 255, 0.96)' },
  ];
  puffs.forEach((p) => {
    const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r);
    g.addColorStop(0, p.col);
    g.addColorStop(0.55, p.col.replace(/[\d.]+\)$/, '0.48)'));
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRealisticFlameTexture(innerCore = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 256);

  // Soft outer orange/amber heat aura
  const aura = ctx.createRadialGradient(64, 178, 8, 64, 148, 84);
  aura.addColorStop(0, innerCore ? 'rgba(255, 252, 220, 0.95)' : 'rgba(255, 160, 48, 0.88)');
  aura.addColorStop(0.45, innerCore ? 'rgba(253, 224, 71, 0.6)' : 'rgba(234, 88, 12, 0.45)');
  aura.addColorStop(1, 'rgba(185, 28, 28, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 40, 128, 216);

  // Overlapping organic flickering flame tongues with irregular bezier silhouettes
  const tongues = [
    { cx: 64, baseY: 222, topY: 24, w: 34, c0: '#fffbeb', c1: '#fb923c', c2: 'rgba(220,38,38,0)' },
    { cx: 48, baseY: 220, topY: 74, w: 22, c0: '#fef08a', c1: '#f97316', c2: 'rgba(234,88,12,0)' },
    { cx: 80, baseY: 220, topY: 64, w: 22, c0: '#fef08a', c1: '#f97316', c2: 'rgba(234,88,12,0)' },
  ];

  tongues.forEach((t, idx) => {
    const grad = ctx.createLinearGradient(t.cx, t.baseY, t.cx, t.topY);
    grad.addColorStop(0, t.c0);
    grad.addColorStop(0.42, t.c1);
    grad.addColorStop(0.82, 'rgba(234, 88, 12, 0.36)');
    grad.addColorStop(1, t.c2);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(t.cx, t.baseY);
    ctx.bezierCurveTo(
      t.cx - t.w * 1.15,
      t.baseY - 38,
      t.cx - t.w * (idx === 1 ? 0.95 : 0.45),
      (t.baseY + t.topY) * 0.52,
      t.cx + (idx === 1 ? -10 : idx === 2 ? 12 : 4),
      t.topY
    );
    ctx.bezierCurveTo(
      t.cx + t.w * (idx === 2 ? 0.95 : 0.45),
      (t.baseY + t.topY) * 0.54,
      t.cx + t.w * 1.15,
      t.baseY - 38,
      t.cx,
      t.baseY
    );
    ctx.closePath();
    ctx.fill();
  });

  // Incandescent inner blue-white fuel base hint
  const baseGlow = ctx.createRadialGradient(64, 206, 2, 64, 206, 26);
  baseGlow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  baseGlow.addColorStop(0.55, 'rgba(254, 240, 138, 0.65)');
  baseGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = baseGlow;
  ctx.beginPath();
  ctx.arc(64, 206, 26, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHaloSpriteTexture(innerColor: string, midColor: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.38, midColor);
  g.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAncientWoodDoorTexture(maxAniso: number, bumpOnly = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Base aged bare dark oak underneath flaking mineral paint
  ctx.fillStyle = bumpOnly ? '#686868' : '#2a1d14';
  ctx.fillRect(0, 0, 512, 512);

  const plankCount = 8;
  const pw = 512 / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const x0 = p * pw;
    const tone = ((p * 19) % 20) - 10;

    // 1) Bare weathered timber plank base
    ctx.fillStyle = bumpOnly
      ? `rgb(${110 + tone}, ${110 + tone}, ${110 + tone})`
      : `rgb(${49 + tone}, ${34 + Math.round(tone * 0.6)}, ${24 + Math.round(tone * 0.4)})`;
    ctx.fillRect(x0 + 1.5, 0, pw - 3, 512);

    // 2) Peeling faded celadon / verdigris-blue antique mineral paint coating (matching reference door!)
    for (let segY = 0; segY < 512; segY += 8) {
      const hash = Math.abs(Math.sin((p * 37 + segY * 13) * 12.9898) * 43758.5453) % 1;
      // More bare dark wood flaking near the top crest & worn edges
      const topWear = segY < 46 ? 0.58 : segY > 460 ? 0.35 : 0.16;
      if (hash > topWear) {
        const shade = ((p * 11 + segY * 5) % 26) - 13;
        ctx.fillStyle = bumpOnly
          ? `rgb(${182 + shade}, ${182 + shade}, ${182 + shade})`
          : `rgb(${132 + shade}, ${173 + shade}, ${176 + shade})`;
        ctx.fillRect(x0 + 2.5, segY, pw - 5, 8.5);
      }
    }

    // 3) Deep vertical wood grain fissures & cracking paint splits
    for (let g = 0; g < 28; g++) {
      const gx = x0 + 3 + ((g * 17 + p * 9) % (pw - 6));
      ctx.strokeStyle = bumpOnly
        ? g % 3 === 0
          ? 'rgba(30, 30, 30, 0.55)'
          : 'rgba(220, 220, 220, 0.25)'
        : g % 3 === 0
          ? 'rgba(24, 15, 10, 0.55)'
          : 'rgba(178, 212, 214, 0.32)';
      ctx.lineWidth = g % 5 === 0 ? 1.7 : 0.9;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(
        gx + Math.sin(g + p) * 2.5,
        165,
        gx - Math.cos(g * 0.8) * 2.5,
        345,
        gx + ((g % 3) - 1) * 1.5,
        512
      );
      ctx.stroke();
    }

    // 4) Flaked dark-oak wear chips, wormholes & iron-rust streaks
    for (let k = 0; k < 14; k++) {
      const cx = x0 + 6 + ((k * 29 + p * 17) % (pw - 12));
      const cy = (k * 43 + p * 71) % 500;
      const cw = 4 + ((k * 7) % 10);
      const ch = 6 + ((k * 11) % 18);
      ctx.fillStyle = bumpOnly ? 'rgba(40,40,40,0.65)' : 'rgba(38, 25, 17, 0.72)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw * 0.5, ch * 0.5, (k % 3) * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Deep vertical plank groove
    ctx.fillStyle = bumpOnly ? '#181818' : '#160e08';
    ctx.fillRect(x0, 0, 2.2, 512);
  }

  // Aged dust, lichen & soot grime settling along top edge and bottom threshold
  if (!bumpOnly) {
    const topRot = ctx.createLinearGradient(0, 0, 0, 52);
    topRot.addColorStop(0, 'rgba(36, 24, 16, 0.78)');
    topRot.addColorStop(1, 'rgba(36, 24, 16, 0)');
    ctx.fillStyle = topRot;
    ctx.fillRect(0, 0, 512, 52);

    const dampGrad = ctx.createLinearGradient(0, 390, 0, 512);
    dampGrad.addColorStop(0, 'rgba(20, 22, 18, 0)');
    dampGrad.addColorStop(1, 'rgba(22, 20, 15, 0.65)');
    ctx.fillStyle = dampGrad;
    ctx.fillRect(0, 390, 512, 122);
  }

  const tex = new THREE.CanvasTexture(c);
  if (!bumpOnly) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = maxAniso;
  return tex;
}

function createHumanIrisTexture(irisHex: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const col = new THREE.Color(irisHex);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);

  ctx.fillStyle = '#0c111b';
  ctx.fillRect(0, 0, 128, 128);

  // Outer dark limbal ring tapering smoothly into main iris stroma
  const irisGrad = ctx.createRadialGradient(64, 64, 16, 64, 64, 59);
  irisGrad.addColorStop(0, `rgb(${Math.min(255, r + 52)}, ${Math.min(255, g + 40)}, ${Math.min(255, b + 24)})`);
  irisGrad.addColorStop(0.28, `rgb(${Math.min(255, r + 24)}, ${Math.min(255, g + 18)}, ${Math.min(255, b + 12)})`);
  irisGrad.addColorStop(0.72, `rgb(${r}, ${g}, ${b})`);
  irisGrad.addColorStop(0.91, `rgb(${Math.max(12, Math.round(r * 0.34))}, ${Math.max(12, Math.round(g * 0.34))}, ${Math.max(14, Math.round(b * 0.38))})`);
  irisGrad.addColorStop(1, '#080c14');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(64, 64, 59, 0, Math.PI * 2);
  ctx.fill();

  // Warm golden-amber inner collarette ring
  ctx.strokeStyle = `rgba(${Math.min(255, r + 70)}, ${Math.min(255, g + 52)}, ${Math.max(40, b)}, 0.32)`;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(64, 64, 28, 0, Math.PI * 2);
  ctx.stroke();

  // Fine radial iris stromal fibers & crypts
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.24)';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(64 + Math.cos(a) * 20, 64 + Math.sin(a) * 20);
    ctx.lineTo(64 + Math.cos(a) * (49 + (i % 3) * 2.5), 64 + Math.sin(a) * (49 + (i % 3) * 2.5));
    ctx.stroke();
  }

  // Deep pupil & natural dual catchlights
  ctx.fillStyle = '#04060a';
  ctx.beginPath();
  ctx.arc(64, 64, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.beginPath();
  ctx.arc(53, 51, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220, 238, 255, 0.38)';
  ctx.beginPath();
  ctx.arc(73, 73, 2.4, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHumanSkinBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  // Micro skin pores & natural epidermal grain
  for (let i = 0; i < 2600; i++) {
    const x = (i * 137) % 256;
    const y = (i * 211) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(65,65,65,0.22)' : 'rgba(185,185,185,0.16)';
    ctx.fillRect(x, y, 1.3, 1.3);
  }
  // Subtle fine vertical lip creases around y=161 (323/2)
  ctx.strokeStyle = 'rgba(55,55,55,0.28)';
  ctx.lineWidth = 0.9;
  for (let x = 119; x <= 137; x += 2) {
    ctx.beginPath();
    ctx.moveTo(x, 159);
    ctx.lineTo(x + ((x % 4) - 2) * 0.3, 165);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  return tex;
}

function createFabricWeaveTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#efefef';
  ctx.fillRect(0, 0, 128, 128);

  // Fine herringbone wool/cotton weave (neutral bright base so material color tints cleanly)
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      const shift = ((x / 4 + y / 4) % 2) === 0;
      ctx.fillStyle = shift ? 'rgba(195, 198, 204, 0.32)' : 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(x, y, 2, 4);
      ctx.fillStyle = shift ? 'rgba(225, 228, 232, 0.22)' : 'rgba(182, 186, 194, 0.28)';
      ctx.fillRect(x + 2, y, 2, 4);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = maxAniso;
  return tex;
}

function createPlaneTreeBarkTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = 256;
  b.height = 512;
  const btx = b.getContext('2d')!;

  ctx.fillStyle = '#6c5f4e';
  ctx.fillRect(0, 0, 256, 512);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, 256, 512);

  // Characteristic Parisian London Plane (Platane) exfoliating pale-taupe, warm olive-grey & bark plates
  const plateColors = ['#9c8f77', '#82745e', '#b3a78c', '#57493a', '#766b56', '#8d856f'];
  for (let i = 0; i < 120; i++) {
    const px = ((i * 73) % 256);
    const py = ((i * 131) % 512);
    const w = 16 + ((i * 19) % 30);
    const h = 30 + ((i * 37) % 62);
    ctx.fillStyle = plateColors[i % plateColors.length];
    ctx.beginPath();
    ctx.ellipse(px, py, w * 0.52, h * 0.5, ((i % 5) - 2) * 0.1, 0, Math.PI * 2);
    ctx.fill();

    btx.fillStyle = i % 3 === 0 ? '#acacac' : i % 3 === 1 ? '#5e5e5e' : '#858585';
    btx.beginPath();
    btx.ellipse(px, py, w * 0.52, h * 0.5, ((i % 5) - 2) * 0.1, 0, Math.PI * 2);
    btx.fill();
  }

  // Vertical bark crevices & weathered fissures
  for (let i = 0; i < 150; i++) {
    const x = (i * 43) % 256;
    const y = (i * 89) % 512;
    const len = 35 + ((i * 29) % 85);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(42, 33, 24, 0.52)' : 'rgba(182, 172, 146, 0.28)';
    ctx.lineWidth = 1.2 + (i % 3) * 0.65;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - 4, y + len * 0.35, x + 5, y + len * 0.7, x - 1, y + len);
    ctx.stroke();

    btx.strokeStyle = 'rgba(26, 26, 26, 0.74)';
    btx.lineWidth = 1.6 + (i % 3) * 0.75;
    btx.beginPath();
    btx.moveTo(x, y);
    btx.bezierCurveTo(x - 4, y + len * 0.35, x + 5, y + len * 0.7, x - 1, y + len);
    btx.stroke();
  }

  const moss = ctx.createLinearGradient(0, 390, 0, 512);
  moss.addColorStop(0, 'rgba(62, 82, 44, 0)');
  moss.addColorStop(1, 'rgba(54, 70, 38, 0.34)');
  ctx.fillStyle = moss;
  ctx.fillRect(0, 390, 256, 122);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 4);
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 4);
  bumpMap.anisotropy = maxAniso;
  return { map, bumpMap };
}

function createChestnutLeafClusterTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // Slender olive-brown twigs radiating into broad 5-lobed palmate Parisian plane leaves (platanes)
  ctx.strokeStyle = '#5a4a33';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(256, 488);
  ctx.quadraticCurveTo(252, 340, 256, 175);
  ctx.moveTo(254, 345);
  ctx.quadraticCurveTo(165, 290, 108, 195);
  ctx.moveTo(258, 330);
  ctx.quadraticCurveTo(345, 280, 402, 190);
  ctx.stroke();

  const drawPalmatePlaneLeaf = (
    cx: number,
    cy: number,
    angle: number,
    scale: number,
    baseHex: string,
    midHex: string,
    tipHex: string
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    // Petiole stem
    ctx.strokeStyle = '#625634';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, 0);
    ctx.stroke();

    const grad = ctx.createRadialGradient(0, -34, 6, 0, -40, 72);
    grad.addColorStop(0, baseHex);
    grad.addColorStop(0.55, midHex);
    grad.addColorStop(1, tipHex);
    ctx.fillStyle = grad;

    // Classic 5-lobed pointed Platanus (Plane Tree) palmate silhouette
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-22, 6);
    ctx.lineTo(-42, -4);
    ctx.lineTo(-34, -14);
    ctx.lineTo(-54, -28);
    ctx.lineTo(-36, -34);
    ctx.lineTo(-44, -56);
    ctx.lineTo(-22, -48);
    ctx.lineTo(-26, -72);
    ctx.lineTo(-12, -62);
    ctx.lineTo(0, -88);
    ctx.lineTo(12, -62);
    ctx.lineTo(26, -72);
    ctx.lineTo(22, -48);
    ctx.lineTo(44, -56);
    ctx.lineTo(36, -34);
    ctx.lineTo(54, -28);
    ctx.lineTo(34, -14);
    ctx.lineTo(42, -4);
    ctx.lineTo(22, 6);
    ctx.closePath();
    ctx.fill();

    // Palmate radiating leaf veins
    ctx.strokeStyle = 'rgba(220, 242, 140, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    [
      [0, -80],
      [-40, -50],
      [40, -50],
      [-38, -6],
      [38, -6],
    ].forEach(([vx, vy]) => {
      ctx.moveTo(0, 0);
      ctx.lineTo(vx, vy);
    });
    ctx.stroke();
    ctx.restore();
  };

  // Three lush overlapping depth layers matching the sunlit backlit lime-to-emerald plane foliage
  const leafCount = 30;
  for (let i = 0; i < leafCount; i++) {
    const ring = i < 11 ? 0 : i < 22 ? 1 : 2;
    const ang = ((i * 2.39996) % (Math.PI * 2));
    const rad = ring === 0 ? 118 + (i % 3) * 26 : ring === 1 ? 68 + (i % 3) * 20 : 18 + (i % 3) * 16;
    const lx = 256 + Math.cos(ang) * rad;
    const ly = 248 + Math.sin(ang) * rad;
    const leafRot = ang + Math.PI * 0.5 + ((i % 3) - 1) * 0.35;
    const sc = ring === 0 ? 1.15 + (i % 3) * 0.14 : ring === 1 ? 1.04 + (i % 2) * 0.15 : 0.94 + (i % 2) * 0.12;
    if (ring === 0) {
      drawPalmatePlaneLeaf(lx, ly, leafRot, sc, '#2b581e', '#3a6e24', '#4d822a');
    } else if (ring === 1) {
      drawPalmatePlaneLeaf(lx, ly, leafRot, sc, '#3f7623', '#569128', '#6da92c');
    } else {
      drawPalmatePlaneLeaf(lx, ly, leafRot, sc, '#5d9826', '#7cb82f', '#9cd442');
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createRealisticHumanFaceTexture(opts: {
  skinHex: number;
  hairHex: number;
  lipHex?: number;
  smile?: number;
  freckles?: boolean;
  facialHair?: 'none' | 'stubble' | 'beard' | 'mustache' | 'goatee';
  ageLines?: boolean;
  makeup?: boolean;
}): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const skinCol = new THREE.Color(opts.skinHex);
  const sr = Math.round(skinCol.r * 255);
  const sg = Math.round(skinCol.g * 255);
  const sb = Math.round(skinCol.b * 255);

  ctx.fillStyle = `rgb(${sr}, ${sg}, ${sb})`;
  ctx.fillRect(0, 0, 512, 512);

  // Forehead, nose-bridge & cheek subsurface blood-flow warmth (UV-calibrated: eye y=240, nose y=286, lip y=323)
  const tZone = ctx.createRadialGradient(256, 250, 14, 256, 258, 128);
  tZone.addColorStop(0, `rgba(${Math.min(255, sr + 16)}, ${Math.min(255, sg + 11)}, ${Math.min(255, sb + 9)}, 0.44)`);
  tZone.addColorStop(0.68, `rgba(${sr}, ${sg}, ${sb}, 0)`);
  ctx.fillStyle = tZone;
  ctx.fillRect(100, 120, 312, 290);

  // Nasal bridge soft specular sheen
  const noseHighlight = ctx.createLinearGradient(256, 232, 256, 290);
  noseHighlight.addColorStop(0, `rgba(${Math.min(255, sr + 22)}, ${Math.min(255, sg + 16)}, ${Math.min(255, sb + 12)}, 0.34)`);
  noseHighlight.addColorStop(1, `rgba(${Math.min(255, sr + 24)}, ${Math.min(255, sg + 14)}, ${Math.min(255, sb + 10)}, 0.16)`);
  ctx.fillStyle = noseHighlight;
  ctx.beginPath();
  ctx.ellipse(256, 263, 6.5, 27, 0, 0, Math.PI * 2);
  ctx.fill();

  [-1, 1].forEach((side) => {
    // Natural malar cheek blush
    const cx = 256 + side * 40;
    const blush = ctx.createRadialGradient(cx, 274, 3, cx, 274, 27);
    blush.addColorStop(0, opts.makeup ? 'rgba(198, 78, 76, 0.28)' : 'rgba(188, 86, 78, 0.19)');
    blush.addColorStop(1, 'rgba(188, 86, 78, 0)');
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(cx, 274, 27, 0, Math.PI * 2);
    ctx.fill();

    // Soft temporal contour shadow
    const temple = ctx.createRadialGradient(256 + side * 62, 224, 4, 256 + side * 62, 224, 34);
    temple.addColorStop(0, 'rgba(84, 48, 34, 0.18)');
    temple.addColorStop(1, 'rgba(84, 48, 34, 0)');
    ctx.fillStyle = temple;
    ctx.beginPath();
    ctx.arc(256 + side * 62, 224, 34, 0, Math.PI * 2);
    ctx.fill();

    // Soft orbital eye-socket depth & natural under-eye tear-trough warmth (eye center x=256±29, y=240)
    const orb = ctx.createRadialGradient(256 + side * 29, 240, 4, 256 + side * 29, 240, 21);
    orb.addColorStop(0, 'rgba(64, 34, 22, 0.36)');
    orb.addColorStop(0.58, 'rgba(92, 52, 36, 0.16)');
    orb.addColorStop(1, 'rgba(92, 52, 36, 0)');
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.ellipse(256 + side * 29, 240, 21, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle upper eyelid crease & natural lash shadow
    ctx.strokeStyle = opts.makeup ? 'rgba(34, 18, 16, 0.56)' : 'rgba(54, 28, 18, 0.44)';
    ctx.lineWidth = opts.makeup ? 1.9 : 1.4;
    ctx.beginPath();
    ctx.arc(256 + side * 29, 240, 12.5, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Nasal side shading
    ctx.fillStyle = 'rgba(96, 54, 38, 0.14)';
    ctx.beginPath();
    ctx.ellipse(256 + side * 11, 266, 4.2, 20, side * -0.1, 0, Math.PI * 2);
    ctx.fill();
  });

  // Feathered multi-stroke eyebrows aligned at y=211 (supraorbital ridge y=0.032)
  const hairCol = new THREE.Color(opts.hairHex);
  const hr = Math.max(20, Math.round(hairCol.r * 205));
  const hg = Math.max(15, Math.round(hairCol.g * 195));
  const hb = Math.max(12, Math.round(hairCol.b * 185));
  [-1, 1].forEach((side) => {
    const startX = 256 + side * 12.5;
    const endX = 256 + side * 43;
    const archH = opts.makeup ? 6.2 : 4.2;
    const strokeCount = opts.makeup ? 20 : 26;
    for (let k = 0; k < strokeCount; k++) {
      const t = k / (strokeCount - 1);
      const hx = THREE.MathUtils.lerp(startX, endX, t);
      const hy = 212 - Math.sin(t * Math.PI) * archH;
      ctx.strokeStyle = `rgba(${hr}, ${hg}, ${hb}, ${0.58 - t * 0.24})`;
      ctx.lineWidth = opts.makeup ? 1.15 : 1.45;
      ctx.beginPath();
      ctx.moveTo(hx, hy + 2.4);
      ctx.lineTo(hx + side * 3.1, hy - 2.9);
      ctx.stroke();
    }
  });

  // Soft nostril shadows & philtrum bow at y=286..308
  ctx.fillStyle = 'rgba(72, 36, 24, 0.34)';
  ctx.beginPath();
  ctx.ellipse(250, 287, 3.8, 2.3, -0.22, 0, Math.PI * 2);
  ctx.ellipse(262, 287, 3.8, 2.3, 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(104, 58, 40, 0.14)';
  ctx.fillRect(253.8, 292, 4.4, 21);

  // Natural nasolabial fold lines & optional age expression lines
  const smile = opts.smile ?? 0.25;
  ctx.strokeStyle = `rgba(108, 62, 44, ${0.15 + smile * 0.11})`;
  ctx.lineWidth = 1.3;
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(256 + side * 13.5, 290);
    ctx.quadraticCurveTo(256 + side * 23, 308, 256 + side * 20.5, 329);
    ctx.stroke();
    if (opts.ageLines) {
      ctx.strokeStyle = 'rgba(96, 54, 38, 0.24)';
      ctx.lineWidth = 1.05;
      for (let cLine = 0; cLine < 2; cLine++) {
        ctx.beginPath();
        ctx.moveTo(256 + side * 40, 240 + cLine * 3);
        ctx.lineTo(256 + side * 48, 238 + cLine * 5);
        ctx.stroke();
      }
    }
  });

  // Subtle Stubble or Beard Shading integrated smoothly into lower face skin (around jaw y=300..405)
  const fh = opts.facialHair ?? 'none';
  if (fh === 'stubble' || fh === 'beard' || fh === 'goatee') {
    const hairDensity = fh === 'stubble' ? 0.18 : 0.44;
    ctx.fillStyle = `rgba(${hr}, ${hg}, ${hb}, ${hairDensity})`;
    if (fh === 'goatee') {
      ctx.beginPath();
      ctx.ellipse(256, 354, 24, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(192, 275);
      ctx.quadraticCurveTo(205, 368, 256, 396);
      ctx.quadraticCurveTo(307, 368, 320, 275);
      ctx.quadraticCurveTo(290, 315, 256, 316);
      ctx.quadraticCurveTo(222, 315, 192, 275);
      ctx.fill();
    }
    // Fine individual hair grains in beard/stubble region
    const grainCount = fh === 'stubble' ? 900 : 1400;
    ctx.fillStyle = `rgba(${Math.max(10, hr - 20)}, ${Math.max(10, hg - 20)}, ${Math.max(10, hb - 20)}, ${fh === 'stubble' ? 0.34 : 0.48})`;
    for (let i = 0; i < grainCount; i++) {
      const gx = fh === 'goatee' ? 236 + ((i * 37) % 40) : 196 + ((i * 41) % 120);
      const gy = 304 + ((i * 59) % 86);
      if (Math.hypot((gx - 256) * 0.85, gy - 323) < 22) continue; // keep lips clean!
      ctx.fillRect(gx, gy, 1.3, 2.2);
    }
  }
  if (fh === 'mustache' || fh === 'beard' || fh === 'goatee') {
    ctx.fillStyle = `rgba(${hr}, ${hg}, ${hb}, ${fh === 'mustache' ? 0.72 : 0.62})`;
    ctx.beginPath();
    ctx.moveTo(234, 318);
    ctx.quadraticCurveTo(247, 307, 256, 311);
    ctx.quadraticCurveTo(265, 307, 278, 318);
    ctx.quadraticCurveTo(256, 317, 234, 318);
    ctx.fill();
  }

  // UV-calibrated sculpted vermilion lips with Cupid's bow & parting line at y=323 (matches 3D y=-0.048!)
  const defaultLip = opts.makeup ? 0xa8434a : 0xb56b60;
  const lipCol = new THREE.Color(opts.lipHex ?? defaultLip);
  const lr = Math.round(lipCol.r * 255);
  const lg = Math.round(lipCol.g * 255);
  const lb = Math.round(lipCol.b * 255);
  // Upper lip
  ctx.fillStyle = `rgba(${Math.max(38, lr - 18)}, ${Math.max(26, lg - 16)}, ${Math.max(26, lb - 14)}, ${opts.makeup ? 0.92 : 0.84})`;
  ctx.beginPath();
  ctx.moveTo(237, 323);
  ctx.quadraticCurveTo(248, 315.5, 256, 319);
  ctx.quadraticCurveTo(264, 315.5, 275, 323);
  ctx.quadraticCurveTo(256, 324.5 - smile * 1.4, 237, 323);
  ctx.fill();
  // Lower lip + natural moist highlight
  ctx.fillStyle = `rgba(${Math.min(240, lr + 12)}, ${Math.min(210, lg + 4)}, ${Math.min(210, lb + 4)}, ${opts.makeup ? 0.9 : 0.82})`;
  ctx.beginPath();
  ctx.moveTo(239, 323.5);
  ctx.quadraticCurveTo(256, 333.5 + smile * 2.4, 273, 323.5);
  ctx.quadraticCurveTo(256, 324.5, 239, 323.5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 236, 232, 0.24)';
  ctx.beginPath();
  ctx.ellipse(256, 327, 8, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lip parting line & soft mouth corner shadows
  ctx.strokeStyle = 'rgba(62, 24, 22, 0.68)';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(236, 323 - smile * 0.8);
  ctx.quadraticCurveTo(256, 325.2 - smile * 3.0, 276, 323 - smile * 0.8);
  ctx.stroke();

  // Soft jaw & sub-chin shadow
  const neckShadow = ctx.createLinearGradient(0, 370, 0, 512);
  neckShadow.addColorStop(0, 'rgba(64, 36, 22, 0)');
  neckShadow.addColorStop(0.55, 'rgba(64, 36, 22, 0.22)');
  neckShadow.addColorStop(1, 'rgba(52, 28, 18, 0.35)');
  ctx.fillStyle = neckShadow;
  ctx.fillRect(0, 370, 512, 142);

  // Subtle organic skin pores & micro-variation
  for (let i = 0; i < 1800; i++) {
    const px = (i * 197) % 512;
    const py = (i * 293) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(130, 78, 52, 0.04)' : 'rgba(255, 244, 232, 0.03)';
    ctx.fillRect(px, py, 1.4, 1.4);
  }
  if (opts.freckles) {
    ctx.fillStyle = 'rgba(132, 70, 40, 0.3)';
    for (let f = 0; f < 28; f++) {
      const fx = 222 + ((f * 19) % 68);
      const fy = 262 + ((f * 11) % 22);
      ctx.beginPath();
      ctx.arc(fx, fy, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCobblePlazaTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#625e57';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 22;
  const cols = 18;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const n = ((r * 31 + col * 19) % 26) - 13;
      const base = 114 + n;
      ctx.fillStyle = `rgb(${base + 6}, ${base + 2}, ${base - 4})`;
      ctx.fillRect(col * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      ctx.fillStyle = 'rgba(255,248,235,0.12)';
      ctx.fillRect(col * cw + off + 2, r * rh + 2, cw - 4, 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.anisotropy = maxAniso;
  return tex;
}

function createAsphaltAvenueTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#474c56';
  ctx.fillRect(0, 0, 512, 512);

  const trackGrad = ctx.createLinearGradient(0, 0, 512, 0);
  trackGrad.addColorStop(0, 'rgba(0,0,0,0.12)');
  trackGrad.addColorStop(0.25, 'rgba(255,255,255,0.06)');
  trackGrad.addColorStop(0.5, 'rgba(0,0,0,0.04)');
  trackGrad.addColorStop(0.75, 'rgba(255,255,255,0.06)');
  trackGrad.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = trackGrad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4200; i++) {
    const x = (i * 79) % 512;
    const y = (i * 137) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(128, y, 5, 34);
    ctx.fillRect(253, y, 6, 36);
    ctx.fillRect(380, y, 5, 34);
  }

  ctx.fillStyle = '#6c7380';
  ctx.fillRect(0, 0, 26, 512);
  ctx.fillRect(486, 0, 26, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 16);
  tex.anisotropy = maxAniso;
  return tex;
}

function createLimestoneTexture(maxAniso: number, dark = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = dark ? '#1a1e26' : '#dcd0b8';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 12;
  const cols = 6;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const delta = ((r * 23 + col * 13) % 18) - 9;
      if (dark) {
        const v = 29 + delta;
        ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 6})`;
      } else {
        ctx.fillStyle = `rgb(${218 + delta}, ${207 + delta}, ${183 + delta})`;
      }
      ctx.fillRect(col * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      if (dark) {
        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        ctx.fillRect(col * cw + off + 3, r * rh + 3, cw - 6, 2);
      } else {
        ctx.fillStyle = 'rgba(255,252,240,0.22)';
        ctx.fillRect(col * cw + off + 3, r * rh + 3, cw - 6, 2);
      }
    }
  }

  for (let i = 0; i < 3200; i++) {
    const x = (i * 83) % 512;
    const y = (i * 149) % 512;
    ctx.fillStyle = dark
      ? i % 2 === 0
        ? 'rgba(0,0,0,0.26)'
        : 'rgba(148,163,184,0.06)'
      : i % 2 === 0
        ? 'rgba(85,72,52,0.07)'
        : 'rgba(255,250,235,0.09)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createHaussmannTexture(seed: number, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = seed % 2 === 0 ? '#e8dec6' : '#ddd1b7';
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = 'rgba(95, 82, 64, 0.14)';
  for (let y = 0; y < 512; y += 16) {
    ctx.fillRect(0, y, 512, 1.5);
  }

  // Ground floor rusticated stone & classic Parisian storefront
  ctx.fillStyle = '#b4a78c';
  ctx.fillRect(0, 410, 512, 102);
  ctx.fillStyle = seed % 3 === 0 ? '#72191e' : seed % 3 === 1 ? '#1b3b4e' : '#1d4531';
  ctx.fillRect(10, 418, 492, 94);

  [28, 188, 348].forEach((vx) => {
    const grd = ctx.createLinearGradient(vx, 428, vx, 506);
    grd.addColorStop(0, '#fef9c3');
    grd.addColorStop(0.45, '#fde68a');
    grd.addColorStop(1, '#92400e');
    ctx.fillStyle = grd;
    ctx.fillRect(vx, 430, 134, 76);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.strokeRect(vx, 430, 134, 76);
  });

  // 4 upper Haussmannian stories with stone pediments & French windows
  const floorYs = [24, 122, 222, 320];
  const cols = 5;
  floorYs.forEach((fy, fIdx) => {
    ctx.fillStyle = '#c8baa0';
    ctx.fillRect(0, fy + 82, 512, 7);

    for (let col = 0; col < cols; col++) {
      const wx = 24 + col * 96;
      const hash = Math.abs(Math.sin((seed * 23 + fIdx * 13 + col * 7) * 19.1) * 999) % 1;
      ctx.fillStyle = '#bcb097';
      ctx.fillRect(wx - 6, fy - 11, 64, 7);

      ctx.fillStyle = '#4a4337';
      ctx.fillRect(wx - 4, fy - 4, 60, 82);

      if (hash < 0.35) {
        const wg = ctx.createLinearGradient(wx, fy, wx, fy + 74);
        wg.addColorStop(0, '#fef08a');
        wg.addColorStop(1, '#f59e0b');
        ctx.fillStyle = wg;
      } else {
        const wg = ctx.createLinearGradient(wx, fy, wx, fy + 74);
        wg.addColorStop(0, '#64748b');
        wg.addColorStop(0.5, '#334155');
        wg.addColorStop(1, '#1e293b');
        ctx.fillStyle = wg;
      }
      ctx.fillRect(wx, fy, 52, 74);

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, fy, 52, 74);
      ctx.beginPath();
      ctx.moveTo(wx + 26, fy);
      ctx.lineTo(wx + 26, fy + 74);
      ctx.moveTo(wx, fy + 26);
      ctx.lineTo(wx + 52, fy + 26);
      ctx.moveTo(wx, fy + 50);
      ctx.lineTo(wx + 52, fy + 50);
      ctx.stroke();

      ctx.fillStyle = '#c4b89f';
      ctx.fillRect(wx - 12, fy, 10, 74);
      ctx.fillRect(wx + 54, fy, 10, 74);
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createAgedBoneTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 118, 20, 128, 128, 138);
  grad.addColorStop(0, '#ebe2ce');
  grad.addColorStop(0.55, '#d8cab0');
  grad.addColorStop(0.85, '#bcae92');
  grad.addColorStop(1, '#98886e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle porous bone speckles & ancient crypt patina
  for (let i = 0; i < 420; i++) {
    const px = ((i * 73) % 251) + 2;
    const py = ((i * 137) % 251) + 2;
    const alpha = 0.04 + (i % 5) * 0.018;
    ctx.fillStyle = i % 3 === 0 ? `rgba(82, 68, 48, ${alpha})` : `rgba(248, 243, 232, ${alpha * 0.8})`;
    ctx.fillRect(px, py, 1.5, 1.5);
  }

  // Faint cranial suture seams & hairline weathering cracks
  ctx.strokeStyle = 'rgba(78, 64, 46, 0.28)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(128, 18);
  for (let y = 26; y <= 112; y += 8) {
    ctx.lineTo(128 + ((y % 16 === 0 ? 1 : -1) * 3.5), y);
  }
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(46, 86);
  for (let x = 58; x <= 210; x += 12) {
    ctx.lineTo(x, 86 + Math.sin(x * 0.25) * 4);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createChainmailTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2d3440';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#aeb9c8';
  ctx.lineWidth = 1.65;
  for (let y = 4; y < 256; y += 6) {
    const off = ((y / 6) % 2) * 3.0;
    for (let x = 4; x < 256; x += 6) {
      ctx.beginPath();
      ctx.arc(x + off, y, 2.7, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = maxAniso;
  return tex;
}

function createPleatedWhiteTunicTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ece5d3';
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x += 24) {
    const g = ctx.createLinearGradient(x, 0, x + 24, 0);
    g.addColorStop(0, 'rgba(128, 108, 80, 0.24)');
    g.addColorStop(0.45, 'rgba(255, 252, 245, 0.26)');
    g.addColorStop(1, 'rgba(104, 86, 62, 0.30)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 24, 512);
  }

  // Subtle woven linen horizontal cross-hatch & aged hem dust
  ctx.fillStyle = 'rgba(120, 102, 76, 0.06)';
  for (let y = 0; y < 512; y += 6) {
    ctx.fillRect(0, y, 512, 1.5);
  }
  const grime = ctx.createLinearGradient(0, 360, 0, 512);
  grime.addColorStop(0, 'rgba(72, 58, 42, 0)');
  grime.addColorStop(1, 'rgba(58, 45, 32, 0.42)');
  ctx.fillStyle = grime;
  ctx.fillRect(0, 360, 512, 152);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createPlaqueCanvas(
  title: string,
  subtitle: string,
  accent: string,
  bg = '#0f172a'
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = accent;
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title.slice(0, 32), 256, 78);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(subtitle.slice(0, 38), 256, 134);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTemplarCrossGeometry(size: number, depth: number): THREE.ExtrudeGeometry {
  const s = size * 0.5;
  const w = s * 0.46;
  const n = s * 0.2;
  const shape = new THREE.Shape();
  shape.moveTo(-w, s);
  shape.lineTo(w, s);
  shape.lineTo(n, n);
  shape.lineTo(s, w);
  shape.lineTo(s, -w);
  shape.lineTo(n, -n);
  shape.lineTo(w, -s);
  shape.lineTo(-w, -s);
  shape.lineTo(-n, -n);
  shape.lineTo(-s, -w);
  shape.lineTo(-s, w);
  shape.lineTo(-n, n);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createForgedSteelTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#c2cad6');
  grad.addColorStop(0.28, '#e8eef5');
  grad.addColorStop(0.5, '#9aa5b4');
  grad.addColorStop(0.72, '#e8eef5');
  grad.addColorStop(1, '#c2cad6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Subtle longitudinal polish streaks & micro hammer-forged grain
  for (let i = 0; i < 240; i++) {
    const x = (i * 37) % 256;
    const y = (i * 73) % 512;
    const h = 24 + (i % 7) * 14;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(51,65,85,0.09)';
    ctx.fillRect(x, y, 2, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createSwordBladeGeometry(
  bladeLen: number,
  baseHalfW: number,
  tipHalfW: number,
  tipLen: number,
  baseHalfT: number
): THREE.BufferGeometry {
  const slices = [0, 0.14, 0.36, 0.56, 0.66, 0.74, 0.84, 0.91, 0.96, 0.985];
  const bodyEndRatio = (bladeLen - tipLen) / bladeLen;

  const rings: [number, number, number][][] = [];
  const ringColors: [number, number, number][][] = [];

  for (let sIdx = 0; sIdx < slices.length; sIdx++) {
    const t = slices[sIdx];
    const y = t * bladeLen;

    let hw: number;
    let th: number;
    if (t <= bodyEndRatio) {
      const bt = t / bodyEndRatio;
      hw = THREE.MathUtils.lerp(baseHalfW, tipHalfW, bt);
      th = THREE.MathUtils.lerp(baseHalfT, baseHalfT * 0.68, bt);
    } else {
      const tt = (t - bodyEndRatio) / (1 - bodyEndRatio);
      const curve = Math.pow(Math.max(0, 1 - tt), 0.72);
      hw = Math.max(0.002, tipHalfW * curve);
      th = Math.max(0.0012, baseHalfT * 0.68 * Math.pow(Math.max(0, 1 - tt), 0.8));
    }

    // Smooth fuller blend: crisp recessed fuller from y=0.05..0.58, transitioning into central diamond spine
    const fullerFactor =
      t < 0.04
        ? THREE.MathUtils.smoothstep(t, 0.0, 0.04)
        : t < 0.58
          ? 1.0
          : 1.0 - THREE.MathUtils.smoothstep(t, 0.58, 0.7);

    const rw = hw * 0.44;
    const fw = hw * (0.28 * fullerFactor + 0.06 * (1 - fullerFactor));
    const ft = th * THREE.MathUtils.lerp(1.06, 0.44, fullerFactor);
    const rimT = th * THREE.MathUtils.lerp(1.0, 0.93, fullerFactor);

    const ring: [number, number, number][] = [
      [hw, y, 0],
      [rw, y, th],
      [fw, y, rimT],
      [0, y, ft],
      [-fw, y, rimT],
      [-rw, y, th],
      [-hw, y, 0],
      [-rw, y, -th],
      [-fw, y, -rimT],
      [0, y, -ft],
      [fw, y, -rimT],
      [rw, y, -th],
    ];
    rings.push(ring);

    const cEdge: [number, number, number] = [0.95, 0.97, 1.0];
    const cBevel: [number, number, number] = [0.85, 0.88, 0.93];
    const fDark = THREE.MathUtils.lerp(0.86, 0.36, fullerFactor);
    const cFuller: [number, number, number] = [fDark, fDark + 0.03, fDark + 0.08];
    ringColors.push([
      cEdge,
      cBevel,
      cBevel,
      cFuller,
      cBevel,
      cBevel,
      cEdge,
      cBevel,
      cBevel,
      cFuller,
      cBevel,
      cBevel,
    ]);
  }

  const positions: number[] = [];
  const colors: number[] = [];
  const pushTri = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    c0: [number, number, number],
    c1: [number, number, number],
    c2: [number, number, number]
  ) => {
    positions.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
    colors.push(c0[0], c0[1], c0[2], c1[0], c1[1], c1[2], c2[0], c2[1], c2[2]);
  };

  // Base cap at y = 0 (facing -Y)
  const baseCenter: [number, number, number] = [0, 0, 0];
  const baseCol: [number, number, number] = [0.7, 0.74, 0.8];
  for (let i = 0; i < 12; i++) {
    const j = (i + 1) % 12;
    pushTri(baseCenter, rings[0][i], rings[0][j], baseCol, ringColors[0][i], ringColors[0][j]);
  }

  // Side quads along the blade body
  for (let r = 0; r < rings.length - 1; r++) {
    const A = rings[r];
    const B = rings[r + 1];
    const cA = ringColors[r];
    const cB = ringColors[r + 1];
    for (let i = 0; i < 12; i++) {
      const j = (i + 1) % 12;
      pushTri(A[i], B[i], B[j], cA[i], cB[i], cB[j]);
      pushTri(A[i], B[j], A[j], cA[i], cB[j], cA[j]);
    }
  }

  // Acute lenticular/diamond point apex
  const tipApex: [number, number, number] = [0, bladeLen, 0];
  const tipCol: [number, number, number] = [0.96, 0.98, 1.0];
  const lastR = rings[rings.length - 1];
  const lastC = ringColors[ringColors.length - 1];
  for (let i = 0; i < 12; i++) {
    const j = (i + 1) % 12;
    pushTri(lastR[i], tipApex, lastR[j], lastC[i], tipCol, lastC[j]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildTemplarSwordGroup(
  track: <T extends { dispose(): void }>(d: T) => T,
  mats: {
    bladeMat: THREE.Material;
    brassMat: THREE.Material;
    gripLeatherMat: THREE.Material;
    steelMat: THREE.Material;
    crimsonMat: THREE.Material;
  },
  scale = 1.0
): THREE.Group {
  const sword = new THREE.Group();
  // Local origin (0,0,0) = center of leather grip so hand holds cleanly at (0,0,0);
  // +Y = crossguard & blade up to tip; -Y = fluted medieval pommel
  const gripLen = 0.25;
  const guardY = gripLen * 0.5 + 0.015; // +0.14m

  // 1. Waisted Ribbed Leather-Wrapped Grip (LatheGeometry)
  const gripPts = [
    new THREE.Vector2(0.019, -gripLen * 0.5),
    new THREE.Vector2(0.022, -gripLen * 0.28),
    new THREE.Vector2(0.026, -0.015),
    new THREE.Vector2(0.027, 0.0),
    new THREE.Vector2(0.025, 0.02),
    new THREE.Vector2(0.022, gripLen * 0.28),
    new THREE.Vector2(0.02, gripLen * 0.5),
  ];
  const gripGeo = track(new THREE.LatheGeometry(gripPts, 14));
  const gripMesh = new THREE.Mesh(gripGeo, mats.gripLeatherMat);
  gripMesh.scale.set(1.08, 1, 0.82);
  sword.add(gripMesh);

  // Brass wire cord risers & ferrules on grip
  [-gripLen * 0.46, 0, gripLen * 0.46].forEach((ry, idx) => {
    const ring = new THREE.Mesh(
      track(new THREE.TorusGeometry(idx === 1 ? 0.0265 : 0.0215, 0.0042, 8, 16)),
      mats.brassMat
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.scale.set(1.06, 0.84, 1);
    ring.position.y = ry;
    sword.add(ring);
  });

  // 2. Sculpted Fluted Pear / Wheel Medieval Pommel (matching portrait!)
  const pommelGroup = new THREE.Group();
  pommelGroup.position.y = -gripLen * 0.5 - 0.042;
  const pommelPts = [
    new THREE.Vector2(0.004, -0.056),
    new THREE.Vector2(0.018, -0.048),
    new THREE.Vector2(0.044, -0.016),
    new THREE.Vector2(0.046, 0.012),
    new THREE.Vector2(0.028, 0.036),
    new THREE.Vector2(0.016, 0.044),
  ];
  const pommelCore = new THREE.Mesh(track(new THREE.LatheGeometry(pommelPts, 16)), mats.steelMat);
  pommelCore.scale.set(1.04, 1.0, 0.72);
  pommelGroup.add(pommelCore);

  // Fluted ribs + brass peen button at base of pommel
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(track(new THREE.CylinderGeometry(0.005, 0.007, 0.072, 6)), mats.steelMat);
    rib.position.set(Math.cos(a) * 0.038, -0.006, Math.sin(a) * 0.027);
    pommelGroup.add(rib);
  }
  const peenButton = new THREE.Mesh(track(new THREE.SphereGeometry(0.014, 10, 8)), mats.brassMat);
  peenButton.position.y = -0.058;
  pommelGroup.add(peenButton);
  sword.add(pommelGroup);

  // 3. Cruciform Crossguard (Ecusson + Slightly Curved Quillons + Lobed Finials + Templar Inlay)
  const guardGroup = new THREE.Group();
  guardGroup.position.y = guardY;

  const ecusson = new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.044, 0.052, 6)), mats.brassMat);
  ecusson.scale.set(1.45, 1, 0.78);
  guardGroup.add(ecusson);

  const ricassoCollar = new THREE.Mesh(track(new THREE.BoxGeometry(0.095, 0.024, 0.036)), mats.brassMat);
  ricassoCollar.position.y = 0.028;
  guardGroup.add(ricassoCollar);

  // Engraved Crimson Templar Cross Medallions on front & back of Ecusson
  const miniCrossGeo = track(createTemplarCrossGeometry(0.032, 0.005));
  [-1, 1].forEach((side) => {
    const inlay = new THREE.Mesh(miniCrossGeo, mats.crimsonMat);
    inlay.position.set(0, 0, side * 0.034);
    guardGroup.add(inlay);

    // Swept forged steel/brass quillon bar tapering outward with slight downward arch
    const qCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.035, 0.0, 0),
      new THREE.Vector3(side * 0.115, 0.012, 0),
      new THREE.Vector3(side * 0.185, 0.026, 0),
    ]);
    const quillon = new THREE.Mesh(track(new THREE.TubeGeometry(qCurve, 10, 0.014, 8, false)), mats.brassMat);
    quillon.scale.set(1, 0.9, 1.15);
    const qRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.017, 0.0045, 8, 12)), mats.brassMat);
    qRing.rotation.y = Math.PI * 0.5;
    qRing.position.set(side * 0.168, 0.022, 0);
    const qFinial = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 10, 8)), mats.brassMat);
    qFinial.scale.set(1.15, 0.92, 0.92);
    qFinial.position.set(side * 0.195, 0.029, 0);
    guardGroup.add(quillon, qRing, qFinial);
  });
  sword.add(guardGroup);

  // 4. Forged Double-Edged Beveled Blade with Central Fuller & Acute Diamond Point
  const bladeGeo = track(createSwordBladeGeometry(1.16, 0.044, 0.028, 0.21, 0.011));
  const bladeMesh = new THREE.Mesh(bladeGeo, mats.bladeMat);
  bladeMesh.position.y = guardY + 0.022;
  bladeMesh.castShadow = true;
  sword.add(bladeMesh);

  sword.scale.setScalar(scale);
  return sword;
}

function createArchSpandrelGeometry(
  outerW: number,
  outerH: number,
  archRadius: number,
  archSpringY: number,
  depth: number
): THREE.ExtrudeGeometry {
  const hw = outerW / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-archRadius, 0);
  shape.lineTo(-archRadius, archSpringY);
  shape.absarc(0, archSpringY, archRadius, Math.PI, 0, true);
  shape.lineTo(archRadius, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, outerH);
  shape.lineTo(-hw, outerH);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
    curveSegments: 28,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function buildOrganicFlameCluster(
  track: <T extends { dispose(): void }>(d: T) => T,
  flameTex: THREE.Texture,
  coreTex: THREE.Texture,
  haloTex: THREE.Texture,
  width: number,
  height: number,
  sparkCount: number
) {
  const flameGroup = new THREE.Group();
  const flameLayers: THREE.Mesh[] = [];

  const outerMat = track(
    new THREE.MeshBasicMaterial({
      map: flameTex,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const coreMat = track(
    new THREE.MeshBasicMaterial({
      map: coreTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const cardGeo = track(new THREE.PlaneGeometry(width, height));
  cardGeo.translate(0, height * 0.44, 0);
  [0, Math.PI / 3, (Math.PI * 2) / 3].forEach((rotY) => {
    const card = new THREE.Mesh(cardGeo, outerMat);
    card.rotation.y = rotY;
    flameGroup.add(card);
    flameLayers.push(card);
  });

  const coreGeo = track(new THREE.PlaneGeometry(width * 0.65, height * 0.72));
  coreGeo.translate(0, height * 0.34, 0);
  [0.3, 1.85].forEach((rotY) => {
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.rotation.y = rotY;
    flameGroup.add(core);
    flameLayers.push(core);
  });

  const glowSprite = new THREE.Sprite(
    track(
      new THREE.SpriteMaterial({
        map: haloTex,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  glowSprite.scale.set(width * 2.5, height * 1.45, 1);
  glowSprite.position.y = height * 0.42;
  flameGroup.add(glowSprite);

  const sparkPositions = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    const a = i * 2.39;
    const rad = ((i * 19) % 10) * 0.022 * width;
    sparkPositions[i * 3] = Math.cos(a) * rad;
    sparkPositions[i * 3 + 1] = ((i * 37) % 100) * 0.014 * height;
    sparkPositions[i * 3 + 2] = Math.sin(a) * rad;
  }
  const sparkGeo = track(new THREE.BufferGeometry());
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  const sparks = new THREE.Points(
    sparkGeo,
    track(
      new THREE.PointsMaterial({
        color: 0xfde047,
        size: Math.max(0.032, width * 0.075),
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  flameGroup.add(sparks);

  return { flameGroup, flameLayers, glowSprite, sparks };
}

function buildTorch(
  track: <T extends { dispose(): void }>(d: T) => T,
  flameTex: THREE.Texture,
  coreTex: THREE.Texture,
  haloTex: THREE.Texture,
  withLight: boolean,
  phase: number,
  lightIntensity = 6.8,
  lightDistance = 13
): TorchRig {
  const group = new THREE.Group();

  const ironMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.78 })
  );
  const woodMat = track(
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9, metalness: 0.05 })
  );

  const bracket = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.24, 0.22)), ironMat);
  bracket.position.set(0, -0.1, 0.08);
  group.add(bracket);

  const stick = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.04, 0.62, 10)), woodMat);
  stick.rotation.x = 0.28;
  stick.position.set(0, 0.14, 0.2);
  group.add(stick);

  const bowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.06, 0.14, 12)), ironMat);
  bowl.position.set(0, 0.42, 0.28);
  group.add(bowl);

  const ember = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.07, 10, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0xf97316 }))
  );
  ember.position.set(0, 0.46, 0.28);
  group.add(ember);

  const organic = buildOrganicFlameCluster(track, flameTex, coreTex, haloTex, 0.36, 0.56, 12);
  organic.flameGroup.position.set(0, 0.45, 0.28);
  group.add(organic.flameGroup);

  let light: THREE.PointLight | undefined;
  if (withLight) {
    light = new THREE.PointLight(0xff9436, lightIntensity, lightDistance, 1.45);
    light.position.set(0, 0.82, 0.44);
    group.add(light);
  }

  return {
    group,
    flameGroup: organic.flameGroup,
    flameLayers: organic.flameLayers,
    glowSprite: organic.glowSprite,
    sparks: organic.sparks,
    light,
    phase,
  };
}

function addCobwebCluster(
  parent: THREE.Group,
  track: <T extends { dispose(): void }>(d: T) => T,
  x: number,
  y: number,
  z: number,
  radius: number,
  rotY: number,
  rotX = 0
): void {
  const pts: number[] = [];
  const spokes = 8;
  const rings = 4;
  for (let s = 0; s < spokes; s++) {
    const a = (s / spokes) * Math.PI * 0.72 - Math.PI * 0.36;
    pts.push(0, 0, 0, Math.sin(a) * radius, -Math.cos(a) * radius * 0.9, 0);
  }
  for (let r = 1; r <= rings; r++) {
    const rad = (r / rings) * radius * 0.88;
    for (let s = 0; s < spokes - 1; s++) {
      const a0 = (s / spokes) * Math.PI * 0.72 - Math.PI * 0.36;
      const a1 = ((s + 1) / spokes) * Math.PI * 0.72 - Math.PI * 0.36;
      const sag = 0.88 + (r % 2) * 0.05;
      pts.push(
        Math.sin(a0) * rad,
        -Math.cos(a0) * rad * sag,
        0,
        Math.sin(a1) * rad,
        -Math.cos(a1) * rad * sag,
        0
      );
    }
  }
  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const mat = track(
    new THREE.LineBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.44,
    })
  );
  const web = new THREE.LineSegments(geo, mat);
  web.position.set(x, y, z);
  web.rotation.set(rotX, rotY, 0);
  parent.add(web);
}

interface HaussmannBuildingOptions {
  track: <T extends { dispose(): void }>(d: T) => T;
  facadeMat: THREE.Material;
  limestoneMat: THREE.Material;
  mansardMat: THREE.Material;
  ironMat: THREE.Material;
  chimneyMat: THREE.Material;
  awningMat: THREE.Material;
  bistroTableMat: THREE.Material;
  width: number;
  height: number;
  depth: number;
  withCafe?: boolean;
}

function buildHaussmannBlock(opts: HaussmannBuildingOptions): THREE.Group {
  const {
    track,
    facadeMat,
    limestoneMat,
    mansardMat,
    ironMat,
    chimneyMat,
    awningMat,
    bistroTableMat,
    width,
    height,
    depth,
    withCafe = false,
  } = opts;
  const g = new THREE.Group();

  const body = new THREE.Mesh(track(new THREE.BoxGeometry(width, height, depth)), facadeMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  [5.9, 12.6].forEach((balY) => {
    const ledge = new THREE.Mesh(track(new THREE.BoxGeometry(width + 0.2, 0.22, 0.55)), limestoneMat);
    ledge.position.set(0, balY, depth / 2 + 0.22);
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(width + 0.16, 0.62, 0.08)), ironMat);
    rail.position.set(0, balY + 0.42, depth / 2 + 0.46);
    g.add(ledge, rail);
  });

  const roof = new THREE.Mesh(track(new THREE.CylinderGeometry(width * 0.4, width * 0.68, 3.4, 4)), mansardMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.02, 1, depth / width);
  roof.position.y = height + 1.65;
  g.add(roof);

  [-width * 0.28, 0, width * 0.28].forEach((dx) => {
    const dormer = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 1.25, 0.9)), limestoneMat);
    dormer.position.set(dx, height + 1.25, depth / 2 - 0.55);
    g.add(dormer);
  });

  [-width * 0.22, width * 0.22].forEach((cx) => {
    const stack = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 1.8, 0.7)), limestoneMat);
    stack.position.set(cx, height + 3.6, 0);
    const pot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 0.55, 8)), chimneyMat);
    pot.position.set(cx, height + 4.7, 0);
    g.add(stack, pot);
  });

  if (withCafe) {
    const awning = new THREE.Mesh(track(new THREE.BoxGeometry(width * 0.78, 0.14, 2.2)), awningMat);
    awning.position.set(0, 3.35, depth / 2 + 1.0);
    awning.rotation.x = 0.26;
    g.add(awning);

    [-width * 0.25, 0, width * 0.25].forEach((tx) => {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.22, 0.72, 8)), ironMat);
      leg.position.set(tx, 0.5, depth / 2 + 1.35);
      const top = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 12)), bistroTableMat);
      top.position.set(tx, 0.88, depth / 2 + 1.35);
      g.add(leg, top);
    });
  }

  return g;
}

/**
 * Open-lattice parabolic Eiffel Tower (~74m tall) with masonry base piers,
 * 4 ornate base arches, 1st & 2nd floor observation decks, diagonal iron trusses,
 * and summit lantern mast.
 */
function buildRealisticEiffelTower(
  track: <T extends { dispose(): void }>(d: T) => T,
  limestoneMat: THREE.Material,
  goldMat: THREE.Material
): { group: THREE.Group; lights: THREE.Mesh[] } {
  const group = new THREE.Group();

  const ironTowerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x6f5741,
      metalness: 0.74,
      roughness: 0.36,
    })
  );
  const darkGirderMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x4b3a2b,
      metalness: 0.82,
      roughness: 0.34,
    })
  );
  const latticeLineMat = track(
    new THREE.LineBasicMaterial({ color: 0x3b2d21, transparent: true, opacity: 0.9 })
  );
  const glassDeckMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0xfef08a,
      emissiveIntensity: 0.42,
      roughness: 0.18,
      metalness: 0.75,
    })
  );

  // Real-inspired parabolic half-width curve w(y) for Eiffel Tower silhouette
  const halfSpanAt = (y: number): number => {
    if (y <= 15) return THREE.MathUtils.lerp(8.2, 4.9, Math.pow(y / 15, 0.82));
    if (y <= 32) return THREE.MathUtils.lerp(4.9, 2.75, (y - 15) / 17);
    return THREE.MathUtils.lerp(2.75, 0.72, Math.pow((y - 32) / 34, 0.82));
  };

  // 1. Four Masonry Foundation Plinths + Open-Lattice Curved Legs up to 2nd Floor
  const latticePts: number[] = [];
  const addSegmentLine = (ax: number, ay: number, az: number, bx: number, by: number, bz: number) => {
    latticePts.push(ax, ay, az, bx, by, bz);
  };

  const legLevels = [0, 3.8, 7.5, 11.2, 14.8, 19.2, 23.6, 28.0, 32.0];
  const cornerSigns: [number, number][] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];

  // Collect cylindrical girder segments for an InstancedMesh for crisp open-truss look
  const beamTransforms: { p1: THREE.Vector3; p2: THREE.Vector3; radius: number }[] = [];

  for (let i = 0; i < legLevels.length - 1; i++) {
    const y0 = legLevels[i];
    const y1 = legLevels[i + 1];
    const w0 = halfSpanAt(y0);
    const w1 = halfSpanAt(y1);
    const legOff0 = y0 < 15 ? 1.55 : y0 < 32 ? 1.0 : 0.55;
    const legOff1 = y1 < 15 ? 1.48 : y1 < 32 ? 0.92 : 0.48;

    cornerSigns.forEach(([sx, sz]) => {
      // 4 corner chords of each leg create true open-box truss legs!
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].forEach(([ox, oz]) => {
        const p0 = new THREE.Vector3(sx * w0 + ox * legOff0, y0, sz * w0 + oz * legOff0);
        const p1 = new THREE.Vector3(sx * w1 + ox * legOff1, y1, sz * w1 + oz * legOff1);
        beamTransforms.push({ p1: p0, p2: p1, radius: y0 < 15 ? 0.22 : 0.15 });
      });

      // X-brace lattice wires inside each leg bay
      const cx0 = sx * w0;
      const cz0 = sz * w0;
      const cx1 = sx * w1;
      const cz1 = sz * w1;
      addSegmentLine(cx0 - legOff0, y0, cz0 + legOff0, cx1 + legOff1, y1, cz1 + legOff1);
      addSegmentLine(cx0 + legOff0, y0, cz0 + legOff0, cx1 - legOff1, y1, cz1 + legOff1);
      addSegmentLine(cx0 - legOff0, y0, cz0 - legOff0, cx1 + legOff1, y1, cz1 - legOff1);
      addSegmentLine(cx0 + legOff0, y0, cz0 - legOff0, cx1 - legOff1, y1, cz1 - legOff1);
      addSegmentLine(cx0 + legOff0, y0, cz0 - legOff0, cx1 + legOff1, y1, cz1 + legOff1);
      addSegmentLine(cx0 + legOff0, y0, cz0 + legOff0, cx1 + legOff1, y1, cz1 - legOff1);
      addSegmentLine(cx0 - legOff0, y0, cz0 - legOff0, cx1 - legOff1, y1, cz1 + legOff1);
      addSegmentLine(cx0 - legOff0, y0, cz0 + legOff0, cx1 - legOff1, y1, cz1 - legOff1);
    });
  }

  // Upper Tower Open-Lattice Spire (y = 32..66)
  const spireLevels = [32, 37, 42, 47, 52, 57, 62, 66];
  for (let i = 0; i < spireLevels.length - 1; i++) {
    const y0 = spireLevels[i];
    const y1 = spireLevels[i + 1];
    const w0 = halfSpanAt(y0);
    const w1 = halfSpanAt(y1);
    for (let c = 0; c < 4; c++) {
      const [sx0, sz0] = cornerSigns[c];
      const [sx1, sz1] = cornerSigns[(c + 1) % 4];
      const pA0 = new THREE.Vector3(sx0 * w0, y0, sz0 * w0);
      const pA1 = new THREE.Vector3(sx0 * w1, y1, sz0 * w1);
      beamTransforms.push({ p1: pA0, p2: pA1, radius: 0.14 });
      // Cross braces across all 4 tower faces
      addSegmentLine(sx0 * w0, y0, sz0 * w0, sx1 * w1, y1, sz1 * w1);
      addSegmentLine(sx1 * w0, y0, sz1 * w0, sx0 * w1, y1, sz0 * w1);
      addSegmentLine(sx0 * w1, y1, sz0 * w1, sx1 * w1, y1, sz1 * w1);
    }
  }

  // Instantiate all main structural chords cleanly
  const girderGeo = track(new THREE.CylinderGeometry(1, 1, 1, 6));
  const girderInst = new THREE.InstancedMesh(girderGeo, ironTowerMat, beamTransforms.length);
  const _upY = new THREE.Vector3(0, 1, 0);
  const _dir = new THREE.Vector3();
  const _mid = new THREE.Vector3();
  const _quat = new THREE.Quaternion();
  const _scale = new THREE.Vector3();
  const _mat = new THREE.Matrix4();

  beamTransforms.forEach((b, idx) => {
    _dir.subVectors(b.p2, b.p1);
    const len = _dir.length();
    _mid.addVectors(b.p1, b.p2).multiplyScalar(0.5);
    _quat.setFromUnitVectors(_upY, _dir.clone().normalize());
    _scale.set(b.radius, len, b.radius);
    _mat.compose(_mid, _quat, _scale);
    girderInst.setMatrixAt(idx, _mat);
  });
  girderInst.instanceMatrix.needsUpdate = true;
  girderInst.computeBoundingSphere();
  group.add(girderInst);

  const latticeGeo = track(new THREE.BufferGeometry());
  latticeGeo.setAttribute('position', new THREE.Float32BufferAttribute(latticePts, 3));
  const latticeLines = new THREE.LineSegments(latticeGeo, latticeLineMat);
  group.add(latticeLines);

  // Masonry corner pedestals at y = 0
  cornerSigns.forEach(([sx, sz]) => {
    const pad = new THREE.Mesh(track(new THREE.BoxGeometry(4.1, 1.5, 4.1)), limestoneMat);
    pad.position.set(sx * 8.2, 0.75, sz * 8.2);
    group.add(pad);
  });

  // 4 Iconic Ornate Semicircular Base Arches linking the 4 feet
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rotY, idx) => {
    const archWrap = new THREE.Group();
    archWrap.rotation.y = rotY;
    const archSpan = idx % 2 === 0 ? 5.6 : 5.6;
    const archRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(archSpan, 0.34, 8, 22, Math.PI)),
      darkGirderMat
    );
    archRing.position.set(0, 5.2, 7.6);
    const archInner = new THREE.Mesh(
      track(new THREE.TorusGeometry(archSpan - 0.85, 0.18, 6, 20, Math.PI)),
      ironTowerMat
    );
    archInner.position.set(0, 5.2, 7.6);
    archWrap.add(archRing, archInner);
    group.add(archWrap);
  });

  // 1st Floor Cantilevered Observation Deck (y = 14.8m)
  const deck1Base = new THREE.Mesh(track(new THREE.BoxGeometry(11.8, 1.3, 11.8)), darkGirderMat);
  deck1Base.position.y = 14.8;
  const deck1Gallery = new THREE.Mesh(track(new THREE.BoxGeometry(10.8, 1.35, 10.8)), glassDeckMat);
  deck1Gallery.position.y = 16.05;
  const deck1Frieze = new THREE.Mesh(track(new THREE.BoxGeometry(12.2, 0.36, 12.2)), goldMat);
  deck1Frieze.position.y = 15.5;
  const deck1Roof = new THREE.Mesh(track(new THREE.BoxGeometry(11.2, 0.35, 11.2)), ironTowerMat);
  deck1Roof.position.y = 16.8;
  group.add(deck1Base, deck1Gallery, deck1Frieze, deck1Roof);

  // 2nd Floor Tiered Observation Deck (y = 32.0m)
  const deck2Base = new THREE.Mesh(track(new THREE.BoxGeometry(7.0, 1.0, 7.0)), darkGirderMat);
  deck2Base.position.y = 32.0;
  const deck2Gallery = new THREE.Mesh(track(new THREE.BoxGeometry(6.2, 1.05, 6.2)), glassDeckMat);
  deck2Gallery.position.y = 33.0;
  const deck2Rail = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.3, 7.2)), goldMat);
  deck2Rail.position.y = 32.55;
  group.add(deck2Base, deck2Gallery, deck2Rail);

  // 3rd Floor Summit Pavilion & Broadcast Mast (y = 66..75m)
  const summitBase = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.9, 2.6)), darkGirderMat);
  summitBase.position.y = 66.0;
  const summitLantern = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 1.05, 1.8, 12)), glassDeckMat);
  summitLantern.position.y = 67.35;
  const summitCap = new THREE.Mesh(track(new THREE.ConeGeometry(1.15, 2.0, 12)), ironTowerMat);
  summitCap.position.y = 69.2;
  const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.28, 5.8, 8)), ironTowerMat);
  mast.position.y = 72.8;
  const beaconOrb = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.48, 10, 10)),
    track(new THREE.MeshBasicMaterial({ color: 0xfef08a }))
  );
  beaconOrb.position.y = 75.8;
  group.add(summitBase, summitLantern, summitCap, mast, beaconOrb);

  // Golden Sparkle Bulbs arrayed gracefully along the iron lattice
  const lights: THREE.Mesh[] = [];
  const sparkleGeo = track(new THREE.SphereGeometry(0.18, 6, 6));
  for (let i = 0; i < 40; i++) {
    const h = 5 + (i / 40) * 61;
    const w = halfSpanAt(h) * 1.05;
    const corner = cornerSigns[i % 4];
    const sp = new THREE.Mesh(
      sparkleGeo,
      track(new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.9 }))
    );
    sp.position.set(corner[0] * w, h, corner[1] * w);
    group.add(sp);
    lights.push(sp);
  }

  return { group, lights };
}

/**
 * Undead Templar Skeleton (Chevalier Jean de Toulix) wearing his full Templar habit:
 * - Sculpted aged ivory skull, cervical spine vertebrae, deep eye sockets, cheekbones, jaw & teeth
 * - Full Templar garments intact: chainmail camail, sleeves & chausses, pleated white surcoat tunic/skirt,
 *   draped cream-white Templar mantle + gold clasp, crimson Templar crosses, belt, scabbard, sword & boots
 * - Exposed bony wrists & articulated skeletal hands emerging from the chainmail cuffs
 */
function buildTemplarKnightRig(
  track: <T extends { dispose(): void }>(d: T) => T,
  maxAniso: number,
  goldMat: THREE.Material
) {
  const knightGroup = new THREE.Group();
  knightGroup.position.set(30.3, -11.5, -45.8);
  knightGroup.rotation.y = 0;

  // Pelvis / Hip Pivot at realistic 0.94m standing height (thigh 0.43 + shin 0.42 + foot 0.09 = 0.94m)
  const knightBodyPivot = new THREE.Group();
  knightBodyPivot.position.set(0, 0.94, 0);
  knightGroup.add(knightBodyPivot);

  const boneTex = track(createAgedBoneTexture(maxAniso));
  const chainmailTex = track(createChainmailTexture(maxAniso));
  const tunicTex = track(createPleatedWhiteTunicTexture(maxAniso));

  const boneMat = track(
    new THREE.MeshStandardMaterial({ map: boneTex, roughness: 0.7, metalness: 0.04 })
  );
  const toothMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf2ebd9, roughness: 0.38, metalness: 0.06 })
  );
  const cavityMat = track(
    new THREE.MeshStandardMaterial({ color: 0x090a0e, roughness: 0.96, metalness: 0.0 })
  );
  const socketEmberMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffc66e,
      emissive: 0xff8c24,
      emissiveIntensity: 1.5,
      roughness: 0.3,
    })
  );
  const chainMat = track(
    new THREE.MeshStandardMaterial({ map: chainmailTex, roughness: 0.36, metalness: 0.84 })
  );
  const tunicMat = track(
    new THREE.MeshStandardMaterial({ map: tunicTex, roughness: 0.86, metalness: 0.03 })
  );
  const mantleOuterMat = track(
    new THREE.MeshStandardMaterial({ color: 0xebe2ce, roughness: 0.84, metalness: 0.03, side: THREE.DoubleSide })
  );
  const mantleInnerMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb29f83, roughness: 0.9, metalness: 0.02, side: THREE.BackSide })
  );
  const crimsonMat = track(
    new THREE.MeshStandardMaterial({ color: 0x9b1c1f, roughness: 0.68, metalness: 0.06 })
  );
  const leatherMat = track(
    new THREE.MeshStandardMaterial({ color: 0x764420, roughness: 0.72, metalness: 0.1 })
  );
  const darkBootMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1c1816, roughness: 0.58, metalness: 0.28 })
  );
  const steelTex = track(createForgedSteelTexture(maxAniso));
  const steelMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd1dae6, roughness: 0.2, metalness: 0.94 })
  );
  const forgedBladeMat = track(
    new THREE.MeshStandardMaterial({
      map: steelTex,
      vertexColors: true,
      roughness: 0.22,
      metalness: 0.94,
    })
  );
  const gripLeatherMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b1d0e, roughness: 0.78, metalness: 0.06 })
  );
  const brassHiltMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc99c38,
      emissive: 0x452b05,
      emissiveIntensity: 0.22,
      roughness: 0.28,
      metalness: 0.88,
    })
  );

  // 1. Multi-Joint Articulated Human Legs (Hip -> Thigh -> Knee -> Shin/Calf -> Ankle -> Boot)
  const buildLeg = (lx: number) => {
    const leg = new THREE.Group();
    leg.position.set(lx, 0, 0);

    const hipCap = new THREE.Mesh(track(new THREE.SphereGeometry(0.088, 12, 10)), chainMat);
    const thigh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.068, 0.43, 14)), chainMat);
    thigh.position.y = -0.215;

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.43, 0);
    const kneeCap = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 12, 10)), chainMat);
    kneeCap.scale.set(0.95, 0.95, 1.05);

    const shinUpper = new THREE.Mesh(track(new THREE.CylinderGeometry(0.068, 0.072, 0.17, 14)), chainMat);
    shinUpper.position.set(0, -0.085, -0.006); // natural calf contour
    const shinLower = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.048, 0.25, 14)), chainMat);
    shinLower.position.y = -0.295;

    const anklePivot = new THREE.Group();
    anklePivot.position.set(0, -0.42, 0);
    const ankleJoint = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 10, 8)), darkBootMat);
    const heel = new THREE.Mesh(track(new THREE.BoxGeometry(0.086, 0.085, 0.095)), darkBootMat);
    heel.position.set(0, -0.045, -0.01);
    const instep = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.048, 0.15, 10)), darkBootMat);
    instep.rotation.x = Math.PI * 0.46;
    instep.position.set(0, -0.052, 0.075);
    const sole = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.02, 0.23)), darkBootMat);
    sole.position.set(0, -0.08, 0.065);
    const poulaine = new THREE.Mesh(track(new THREE.ConeGeometry(0.04, 0.11, 8)), darkBootMat);
    poulaine.rotation.x = Math.PI * 0.48;
    poulaine.position.set(0, -0.068, 0.21);

    anklePivot.add(ankleJoint, heel, instep, sole, poulaine);
    kneePivot.add(kneeCap, shinUpper, shinLower, anklePivot);
    leg.add(hipCap, thigh, kneePivot);
    return { leg, kneePivot, anklePivot };
  };
  // Consistent anatomical sides when knight faces +Z: Left = +X, Right = -X
  const leftLegRig = buildLeg(0.125);
  const rightLegRig = buildLeg(-0.125);
  const knightLeftLeg = leftLegRig.leg;
  const knightRightLeg = rightLegRig.leg;
  knightBodyPivot.add(knightLeftLeg, knightRightLeg);

  // Pelvis core & articulated Lower Surcoat Skirt + Hauberk (lifts smoothly when sitting!)
  const pelvisCore = new THREE.Mesh(track(new THREE.CylinderGeometry(0.21, 0.22, 0.14, 20)), chainMat);
  pelvisCore.scale.set(1.06, 1, 0.78);
  knightBodyPivot.add(pelvisCore);

  const knightSkirtGroup = new THREE.Group();
  knightSkirtGroup.position.set(0, 0.06, 0);
  const skirtProfile = [
    new THREE.Vector2(0.32, -0.46),
    new THREE.Vector2(0.28, -0.26),
    new THREE.Vector2(0.24, -0.08),
    new THREE.Vector2(0.215, 0.02),
  ];
  const skirtGeo = track(new THREE.LatheGeometry(skirtProfile, 28));
  skirtGeo.scale(1.06, 1, 0.82);
  const skirtMesh = new THREE.Mesh(skirtGeo, tunicMat);
  skirtMesh.castShadow = true;
  const hauberkSkirt = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.295, 0.34, 0.16, 24, 1, true)),
    chainMat
  );
  hauberkSkirt.scale.set(1.06, 1, 0.82);
  hauberkSkirt.position.set(0, -0.52, 0);
  knightSkirtGroup.add(skirtMesh, hauberkSkirt);
  knightBodyPivot.add(knightSkirtGroup);

  // 2. Waist / Lumbar Spine Pivot (Natural Upper Torso Bending, Twisting & Breathing)
  const knightTorsoPivot = new THREE.Group();
  knightTorsoPivot.position.set(0, 0.04, 0);
  knightBodyPivot.add(knightTorsoPivot);

  const torsoProfile = [
    new THREE.Vector2(0.215, -0.02),
    new THREE.Vector2(0.23, 0.14),
    new THREE.Vector2(0.265, 0.34),
    new THREE.Vector2(0.275, 0.48),
    new THREE.Vector2(0.155, 0.56),
  ];
  const torsoGeo = track(new THREE.LatheGeometry(torsoProfile, 28));
  torsoGeo.scale(1.06, 1.0, 0.78);
  const tunicMesh = new THREE.Mesh(torsoGeo, tunicMat);
  tunicMesh.castShadow = true;
  knightTorsoPivot.add(tunicMesh);

  // Sculpted 3D Beveled Crimson Templar Cross on Left Chest
  const chestCrossGeo = track(createTemplarCrossGeometry(0.2, 0.018));
  const chestCross = new THREE.Mesh(chestCrossGeo, crimsonMat);
  chestCross.position.set(0.095, 0.36, 0.215);
  chestCross.rotation.y = 0.24;
  chestCross.rotation.x = -0.1;
  knightTorsoPivot.add(chestCross);

  // Chainmail Camail Collar + Gold Throat Clasp
  const camailPts = [
    new THREE.Vector2(0.285, 0.45),
    new THREE.Vector2(0.225, 0.52),
    new THREE.Vector2(0.145, 0.57),
    new THREE.Vector2(0.105, 0.62),
  ];
  const camailGeo = track(new THREE.LatheGeometry(camailPts, 24));
  camailGeo.scale(1.1, 1.0, 0.85);
  const camailMesh = new THREE.Mesh(camailGeo, chainMat);
  const throatClasp = new THREE.Mesh(track(new THREE.BoxGeometry(0.095, 0.095, 0.04)), goldMat);
  throatClasp.position.set(0, 0.49, 0.215);
  knightTorsoPivot.add(camailMesh, throatClasp);

  // Draped Cream-White Templar Mantle pivoted at shoulders so it trails naturally!
  const knightMantleGroup = new THREE.Group();
  knightMantleGroup.position.set(0, 0.53, -0.03);
  const mantlePts = [
    new THREE.Vector2(0.51, -1.16),
    new THREE.Vector2(0.46, -0.78),
    new THREE.Vector2(0.40, -0.38),
    new THREE.Vector2(0.35, -0.10),
    new THREE.Vector2(0.29, 0.02),
    new THREE.Vector2(0.16, 0.06),
  ];
  const mantleGeoOuter = track(new THREE.LatheGeometry(mantlePts, 28, Math.PI * 0.26, Math.PI * 1.48));
  mantleGeoOuter.scale(1.06, 1.0, 0.88);
  const mantleOuter = new THREE.Mesh(mantleGeoOuter, mantleOuterMat);
  mantleOuter.castShadow = true;
  const mantleInner = new THREE.Mesh(mantleGeoOuter, mantleInnerMat);
  const shoulderCrossGeo = track(createTemplarCrossGeometry(0.23, 0.02));
  const shoulderCross = new THREE.Mesh(shoulderCrossGeo, crimsonMat);
  shoulderCross.position.set(0.34, -0.18, 0.05);
  shoulderCross.rotation.y = Math.PI * 0.44;
  shoulderCross.rotation.x = -0.18;
  knightMantleGroup.add(mantleOuter, mantleInner, shoulderCross);
  knightTorsoPivot.add(knightMantleGroup);

  // Leather Waist Belt, Gold Buckle & Diagonal Sword Strap
  const belt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.232, 0.236, 0.065, 24)), leatherMat);
  belt.scale.set(1.06, 1, 0.8);
  belt.position.set(0, 0.05, 0);
  const buckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.085, 0.085, 0.04)), goldMat);
  buckle.position.set(-0.04, 0.05, 0.195);
  const diagStrap = new THREE.Mesh(track(new THREE.BoxGeometry(0.044, 0.42, 0.028)), leatherMat);
  diagStrap.position.set(0.14, -0.06, 0.175);
  diagStrap.rotation.z = 0.62;
  knightTorsoPivot.add(belt, buckle, diagStrap);

  // Articulated Stitched-Leather Scabbard on Left Hip (+X) with Brass Throat Locket, Suspension Rings & Chape
  const knightScabbardPivot = new THREE.Group();
  knightScabbardPivot.position.set(0.25, -0.06, 0.08);
  knightScabbardPivot.rotation.z = 0.26;
  knightScabbardPivot.rotation.x = -0.44;

  const scabbardBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.026, 0.96, 14)), gripLeatherMat);
  scabbardBody.scale.set(1.22, 1, 0.48);
  scabbardBody.position.y = -0.4;
  const scabbardSpine = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 0.9, 0.044)), leatherMat);
  scabbardSpine.position.y = -0.4;
  const scabbardLocket = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.043, 0.085, 14)), brassHiltMat);
  scabbardLocket.scale.set(1.25, 1, 0.54);
  scabbardLocket.position.y = 0.08;
  const scabbardMidBand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.034, 0.052, 14)), brassHiltMat);
  scabbardMidBand.scale.set(1.25, 1, 0.54);
  scabbardMidBand.position.y = -0.3;
  const scabbardChape = new THREE.Mesh(track(new THREE.ConeGeometry(0.03, 0.14, 8)), brassHiltMat);
  scabbardChape.scale.set(1.18, 1, 0.54);
  scabbardChape.rotation.x = Math.PI;
  scabbardChape.position.y = -0.92;
  [-1, 1].forEach((side) => {
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.018, 0.0045, 8, 12)), brassHiltMat);
    ring.position.set(side * 0.058, 0.065, 0);
    knightScabbardPivot.add(ring);
  });
  knightScabbardPivot.add(scabbardBody, scabbardSpine, scabbardLocket, scabbardMidBand, scabbardChape);

  // Realistic Templar Sword SHEATHED inside the scabbard by default (blade points down -Y into sheath!)
  const knightSheathedSword = new THREE.Group();
  const sheathedModel = buildTemplarSwordGroup(
    track,
    {
      bladeMat: forgedBladeMat,
      brassMat: brassHiltMat,
      gripLeatherMat,
      steelMat,
      crimsonMat,
    },
    0.78
  );
  sheathedModel.rotation.z = Math.PI;
  sheathedModel.position.y = 0.255;
  knightSheathedSword.add(sheathedModel);
  knightScabbardPivot.add(knightSheathedSword);
  knightTorsoPivot.add(knightScabbardPivot);

  // 3. Sculpted Undead Templar Skull, Cervical Spine, Hollow Eye Sockets & Articulated Mandible
  const knightHeadGroup = new THREE.Group();
  knightHeadGroup.position.set(0, 0.72, 0.01);

  // Cervical vertebral column emerging from the chainmail camail
  const spineCore = new THREE.Mesh(track(new THREE.CylinderGeometry(0.021, 0.025, 0.175, 10)), boneMat);
  spineCore.position.set(0, -0.095, -0.01);
  knightHeadGroup.add(spineCore);

  for (let v = 0; v < 5; v++) {
    const vy = -0.155 + v * 0.031;
    const vertebra = new THREE.Mesh(track(new THREE.TorusGeometry(0.024, 0.0082, 6, 12)), boneMat);
    vertebra.rotation.x = Math.PI * 0.5;
    vertebra.scale.set(1.08, 0.95, 0.8);
    vertebra.position.set(0, vy, -0.01);
    const spinous = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 0.014, 0.028)), boneMat);
    spinous.position.set(0, vy - 0.004, -0.036);
    spinous.rotation.x = 0.28;
    knightHeadGroup.add(vertebra, spinous);
  }

  // Cranial vault (parietal/frontal dome + occipital taper)
  const craniumGeo = track(new THREE.SphereGeometry(0.098, 28, 22));
  craniumGeo.scale(0.86, 1.0, 1.08);
  const cranium = new THREE.Mesh(craniumGeo, boneMat);
  cranium.position.set(0, 0.044, -0.01);
  cranium.castShadow = true;
  knightHeadGroup.add(cranium);

  // Frontal forehead ridge & supraorbital brow arches
  const browBridge = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.014, 0.068, 6, 10)), boneMat);
  browBridge.rotation.z = Math.PI * 0.5;
  browBridge.position.set(0, 0.042, 0.082);
  knightHeadGroup.add(browBridge);

  [-1, 1].forEach((side) => {
    const browArch = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.011, 0.036, 6, 10)), boneMat);
    browArch.rotation.z = side * (Math.PI * 0.44);
    browArch.rotation.y = side * -0.22;
    browArch.position.set(side * 0.038, 0.038, 0.083);
    knightHeadGroup.add(browArch);
  });

  // Slender nasal bone bridge descending between the eye orbits
  const nasalBridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.014, 0.034, 0.024)), boneMat);
  nasalBridge.position.set(0, 0.018, 0.092);
  nasalBridge.rotation.x = -0.32;
  knightHeadGroup.add(nasalBridge);

  // Deep Hollow Eye Orbits + Subtle Crypt Soul-Ember + Invisible Blink Anchors
  const buildEyeSocket = (ex: number) => {
    const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.021, 0.0068, 8, 18)), boneMat);
    rim.scale.set(1.06, 0.92, 0.8);
    rim.rotation.y = ex > 0 ? 0.22 : -0.22;
    rim.position.set(ex, 0.013, 0.082);

    const hollow = new THREE.Mesh(track(new THREE.SphereGeometry(0.019, 14, 10)), cavityMat);
    hollow.scale.set(1.05, 0.9, 0.65);
    hollow.position.set(ex, 0.013, 0.078);

    const ember = new THREE.Mesh(track(new THREE.SphereGeometry(0.0044, 8, 8)), socketEmberMat);
    ember.position.set(ex, 0.013, 0.075);

    // Keep lightweight hidden eyelid anchors so ParisWorld3D animation loop remains compatible
    const lid = new THREE.Mesh(track(new THREE.BoxGeometry(0.001, 0.001, 0.001)), cavityMat);
    lid.visible = false;
    lid.position.set(ex, 0.013, 0.082);

    knightHeadGroup.add(rim, hollow, ember, lid);
    return lid;
  };
  const knightLeftEyeLid = buildEyeSocket(0.036);
  const knightRightEyeLid = buildEyeSocket(-0.036);

  // Sculpted Zygomatic Cheekbones, Zygomatic Arches, Temporal Acoustic Openings & Mastoids
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 12, 10)), boneMat);
    cheek.scale.set(0.95, 0.82, 0.95);
    cheek.position.set(side * 0.056, -0.014, 0.068);

    const zygomaticArch = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.0068, 0.055, 4, 8)), boneMat);
    zygomaticArch.rotation.x = Math.PI * 0.5;
    zygomaticArch.rotation.z = side * -0.24;
    zygomaticArch.position.set(side * 0.072, -0.013, 0.036);

    const earHole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0075, 0.0075, 0.012, 10)), cavityMat);
    earHole.rotation.z = Math.PI * 0.5;
    earHole.position.set(side * 0.079, -0.012, -0.008);

    const mastoid = new THREE.Mesh(track(new THREE.SphereGeometry(0.014, 10, 8)), boneMat);
    mastoid.scale.set(0.7, 1.25, 0.85);
    mastoid.position.set(side * 0.072, -0.026, -0.024);

    knightHeadGroup.add(cheek, zygomaticArch, earHole, mastoid);
  });

  // Recessed Dark Piriform Nasal Cavity + Vomer Nasal Septum
  const nasalVoid = new THREE.Mesh(track(new THREE.ConeGeometry(0.0145, 0.028, 3)), cavityMat);
  nasalVoid.scale.set(1.05, 1.0, 0.65);
  nasalVoid.position.set(0, -0.014, 0.09);
  const nasalSeptum = new THREE.Mesh(track(new THREE.BoxGeometry(0.0024, 0.022, 0.012)), boneMat);
  nasalSeptum.position.set(0, -0.016, 0.092);
  knightHeadGroup.add(nasalVoid, nasalSeptum);

  // Maxilla (Upper Jaw Arch) + Dark Oral Void + Sculpted Upper Teeth
  const maxillaArch = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.044, 0.041, 0.026, 16, 1, false, -Math.PI * 0.44, Math.PI * 0.88)),
    boneMat
  );
  maxillaArch.position.set(0, -0.038, 0.056);
  const oralCavity = new THREE.Mesh(track(new THREE.CylinderGeometry(0.037, 0.035, 0.048, 14)), cavityMat);
  oralCavity.position.set(0, -0.064, 0.056);
  knightHeadGroup.add(maxillaArch, oralCavity);

  for (let t = 0; t < 7; t++) {
    const angle = (t - 3) * 0.24;
    const tx = Math.sin(angle) * 0.041;
    const tz = 0.056 + Math.cos(angle) * 0.042;
    const upperTooth = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.0046, 0.007, 4, 6)), toothMat);
    upperTooth.position.set(tx, -0.054, tz);
    const lowerTooth = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.0042, 0.006, 4, 6)), toothMat);
    lowerTooth.position.set(tx * 0.94, -0.076, tz - 0.003);
    knightHeadGroup.add(upperTooth, lowerTooth);
  }

  // Articulated Lower Jaw (Mandible) + Chin Symphysis + Ascending Rami
  const chinBone = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.024, 0.026)), boneMat);
  chinBone.position.set(0, -0.096, 0.076);
  const jawBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.042, 0.044, 0.02, 16, 1, false, -Math.PI * 0.46, Math.PI * 0.92)),
    boneMat
  );
  jawBody.position.set(0, -0.09, 0.05);
  knightHeadGroup.add(chinBone, jawBody);

  [-1, 1].forEach((side) => {
    const jawCorner = new THREE.Mesh(track(new THREE.SphereGeometry(0.012, 8, 8)), boneMat);
    jawCorner.position.set(side * 0.045, -0.088, 0.032);
    const ramus = new THREE.Mesh(track(new THREE.BoxGeometry(0.011, 0.066, 0.022)), boneMat);
    ramus.position.set(side * 0.056, -0.056, 0.022);
    ramus.rotation.x = 0.24;
    ramus.rotation.z = side * -0.14;
    knightHeadGroup.add(jawCorner, ramus);
  });

  knightTorsoPivot.add(knightHeadGroup);

  // 4. Multi-Joint Articulated Arms (Chainmail Sleeves + Tunic Cuff + Bony Wrist & Skeletal Hand)
  const buildArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.285, 0.49, 0.0);

    const shoulderCap = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 12, 10)), chainMat);
    const upper = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.052, 0.27, 12)), chainMat);
    upper.position.y = -0.135;

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.27, 0);
    const elbowCap = new THREE.Mesh(track(new THREE.SphereGeometry(0.052, 10, 8)), chainMat);
    const forearm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.052, 0.042, 0.23, 12)), chainMat);
    forearm.position.y = -0.115;
    const cuff = new THREE.Mesh(track(new THREE.TorusGeometry(0.044, 0.011, 8, 14)), tunicMat);
    cuff.rotation.x = Math.PI * 0.5;
    cuff.position.y = -0.215;

    // Exposed skeletal radius & ulna bones peeking out of the chainmail cuff
    const radiusBone = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0065, 0.0075, 0.055, 8)), boneMat);
    radiusBone.position.set(side * -0.008, -0.235, 0.003);
    const ulnaBone = new THREE.Mesh(track(new THREE.CylinderGeometry(0.006, 0.0068, 0.055, 8)), boneMat);
    ulnaBone.position.set(side * 0.008, -0.235, -0.003);

    const wristPivot = new THREE.Group();
    wristPivot.position.set(0, -0.25, 0);
    const handGroup = buildSkeletalHand(track, side, boneMat, 1.16);
    wristPivot.add(handGroup);

    elbowPivot.add(elbowCap, forearm, cuff, radiusBone, ulnaBone, wristPivot);
    arm.add(shoulderCap, upper, elbowPivot);
    return { arm, elbowPivot, wristPivot };
  };
  const leftArmRig = buildArm(1);
  const rightArmRig = buildArm(-1);
  const knightLeftArm = leftArmRig.arm;
  const knightRightArm = rightArmRig.arm;
  knightTorsoPivot.add(knightLeftArm, knightRightArm);

  // Drawn Heavy Templar Broadsword inside Right Hand Grip (HIDDEN until wrong answer!)
  const knightDrawnSword = buildTemplarSwordGroup(
    track,
    {
      bladeMat: forgedBladeMat,
      brassMat: brassHiltMat,
      gripLeatherMat,
      steelMat,
      crimsonMat,
    },
    1.14
  );
  knightDrawnSword.position.set(0, -0.055, 0.022);
  knightDrawnSword.rotation.x = Math.PI * 0.52;
  knightDrawnSword.visible = false;
  rightArmRig.wristPivot.add(knightDrawnSword);

  // 5. Collapsible Pile of Bones + Templar Attire (visible when knight collapses in frustration)
  const knightBonePileGroup = new THREE.Group();
  knightBonePileGroup.visible = false;
  knightGroup.add(knightBonePileGroup);

  const knightBonePieces: KnightBonePiece[] = [];
  const registerPilePiece = (
    mesh: THREE.Object3D,
    px: number,
    py: number,
    pz: number,
    rx: number,
    ry: number,
    rz: number,
    sx: number,
    sy: number,
    sz: number,
    srx: number,
    sry: number,
    srz: number,
    hopFreq: number,
    hopAmp: number,
    phase: number,
    rollSpin: number
  ) => {
    mesh.position.set(px, py, pz);
    mesh.rotation.set(rx, ry, rz);
    knightBonePileGroup.add(mesh);
    knightBonePieces.push({
      mesh,
      pilePos: new THREE.Vector3(px, py, pz),
      pileRot: new THREE.Euler(rx, ry, rz),
      seatPos: new THREE.Vector3(sx, sy, sz),
      seatRot: new THREE.Euler(srx, sry, srz),
      hopFreq,
      hopAmp,
      phase,
      rollSpin,
    });
  };

  // Helper to build a classic sculpted long bone (femur / humerus / tibia) with joint condyles
  const buildLongBone = (len: number, radius: number) => {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(radius, radius * 0.92, len, 8)), boneMat);
    shaft.rotation.z = Math.PI * 0.5;
    const endL1 = new THREE.Mesh(track(new THREE.SphereGeometry(radius * 1.45, 8, 6)), boneMat);
    endL1.position.set(-len * 0.5, radius * 0.4, 0);
    const endL2 = new THREE.Mesh(track(new THREE.SphereGeometry(radius * 1.35, 8, 6)), boneMat);
    endL2.position.set(-len * 0.5, -radius * 0.4, 0);
    const endR1 = new THREE.Mesh(track(new THREE.SphereGeometry(radius * 1.45, 8, 6)), boneMat);
    endR1.position.set(len * 0.5, radius * 0.4, 0);
    const endR2 = new THREE.Mesh(track(new THREE.SphereGeometry(radius * 1.35, 8, 6)), boneMat);
    endR2.position.set(len * 0.5, -radius * 0.4, 0);
    g.add(shaft, endL1, endL2, endR1, endR2);
    return g;
  };

  // A) Pile Skull (perched prominently on top of the crumpled Templar mantle)
  const pileSkull = new THREE.Group();
  const pCranium = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 20, 16)), boneMat);
  pCranium.scale.set(0.86, 1.0, 1.06);
  pCranium.position.set(0, 0.04, -0.01);
  const pJaw = new THREE.Mesh(track(new THREE.BoxGeometry(0.056, 0.032, 0.044)), boneMat);
  pJaw.position.set(0, -0.068, 0.058);
  const pNasal = new THREE.Mesh(track(new THREE.ConeGeometry(0.014, 0.024, 3)), cavityMat);
  pNasal.position.set(0, -0.012, 0.088);
  [-1, 1].forEach((side) => {
    const pOrb = new THREE.Mesh(track(new THREE.SphereGeometry(0.019, 10, 8)), cavityMat);
    pOrb.scale.set(1.05, 0.9, 0.65);
    pOrb.position.set(side * 0.035, 0.012, 0.078);
    const pEmber = new THREE.Mesh(track(new THREE.SphereGeometry(0.0044, 6, 6)), socketEmberMat);
    pEmber.position.set(side * 0.035, 0.012, 0.082);
    pileSkull.add(pOrb, pEmber);
  });
  for (let t = -2; t <= 2; t++) {
    const tooth = new THREE.Mesh(track(new THREE.BoxGeometry(0.007, 0.012, 0.006)), toothMat);
    tooth.position.set(t * 0.01, -0.048, 0.084);
    pileSkull.add(tooth);
  }
  pileSkull.add(pCranium, pJaw, pNasal);
  registerPilePiece(pileSkull, 0.04, 0.145, 0.11, -0.22, 0.35, 0.16, 0, 1.32, 0.06, 0.12, 0, 0, 14, 0.16, 0.2, 0.45);

  // B) Crumpled White Templar Mantle + Surcoat Cloth with 3D Crimson Templar Cross
  const pileCloak = new THREE.Group();
  const cloakFold1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.44, 0.05, 16)), mantleOuterMat);
  cloakFold1.scale.set(1.15, 1, 0.92);
  const cloakFold2 = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 14, 10)), tunicMat);
  cloakFold2.scale.set(1.2, 0.28, 1.0);
  cloakFold2.position.set(0.04, 0.025, -0.04);
  const pileCross = new THREE.Mesh(track(createTemplarCrossGeometry(0.22, 0.018)), crimsonMat);
  pileCross.rotation.x = -Math.PI * 0.46;
  pileCross.position.set(0.02, 0.068, 0.05);
  pileCloak.add(cloakFold1, cloakFold2, pileCross);
  registerPilePiece(pileCloak, 0, 0.03, 0, 0, 0.2, 0, 0, 0.84, -0.05, 0, 0, 0, 11, 0.08, 0.7, 0.15);

  // C) Ribcage & Spine Cluster peeking from the cloak
  const pileRibcage = new THREE.Group();
  const pSpine = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.024, 0.32, 8)), boneMat);
  pSpine.rotation.x = Math.PI * 0.5;
  pileRibcage.add(pSpine);
  for (let r = 0; r < 4; r++) {
    const rib = new THREE.Mesh(track(new THREE.TorusGeometry(0.088 - r * 0.008, 0.011, 6, 12, Math.PI * 1.35)), boneMat);
    rib.rotation.z = -Math.PI * 0.18;
    rib.position.set(0, 0.02, -0.1 + r * 0.065);
    pileRibcage.add(rib);
  }
  registerPilePiece(pileRibcage, -0.06, 0.09, -0.08, 0.18, -0.4, 0.35, 0, 0.88, 0.02, 0, 0, 0, 12.5, 0.12, 1.3, 0.3);

  // D) Chainmail Camail & Gold Throat Clasp
  const pileCamail = new THREE.Group();
  const pMailRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.14, 0.036, 8, 16)), chainMat);
  pMailRing.rotation.x = Math.PI * 0.48;
  const pClasp = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.024, 0.075)), goldMat);
  pClasp.position.set(0, 0.03, 0.13);
  pileCamail.add(pMailRing, pClasp);
  registerPilePiece(pileCamail, -0.18, 0.06, -0.18, 0.1, 0.6, -0.14, 0, 1.08, 0.03, 0, 0, 0, 13, 0.1, 1.9, 0.22);

  // E) Stitched Scabbard with the STUCK Templar Sword + Belt & Buckle
  const pileScabbard = new THREE.Group();
  const pSheath = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.026, 0.92, 12)), gripLeatherMat);
  pSheath.scale.set(1.2, 1, 0.48);
  const pStuckSword = buildTemplarSwordGroup(
    track,
    { bladeMat: forgedBladeMat, brassMat: brassHiltMat, gripLeatherMat, steelMat, crimsonMat },
    0.78
  );
  pStuckSword.rotation.z = Math.PI;
  pStuckSword.position.y = 0.64;
  const pBeltRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.16, 0.024, 6, 14)), leatherMat);
  pBeltRing.rotation.x = Math.PI * 0.5;
  pBeltRing.position.set(0.12, 0.22, 0);
  pileScabbard.add(pSheath, pStuckSword, pBeltRing);
  registerPilePiece(
    pileScabbard,
    0.26,
    0.055,
    0.26,
    Math.PI * 0.48,
    0.35,
    0.92,
    0.24,
    0.6,
    0.08,
    -0.95,
    0,
    0.26,
    10.5,
    0.11,
    2.4,
    0.25
  );

  // F) Femurs, Tibias + Dark Boots, Humeri + Skeletal Hands, and Loose Scattered Bones
  const leftFemur = buildLongBone(0.4, 0.02);
  registerPilePiece(leftFemur, 0.36, 0.038, 0.18, 0.08, 0.85, 0.06, 0.13, 0.54, 0.22, 0, Math.PI * 0.5, 0, 15, 0.14, 0.5, 0.5);

  const rightFemur = buildLongBone(0.4, 0.02);
  registerPilePiece(rightFemur, -0.38, 0.038, 0.14, -0.06, -0.72, 0.08, -0.13, 0.54, 0.22, 0, Math.PI * 0.5, 0, 14.5, 0.14, 1.1, 0.5);

  const buildBootTibia = () => {
    const g = new THREE.Group();
    const tib = buildLongBone(0.36, 0.017);
    tib.rotation.z = Math.PI * 0.5;
    const boot = new THREE.Mesh(track(new THREE.BoxGeometry(0.085, 0.09, 0.21)), darkBootMat);
    boot.position.set(0, -0.19, 0.05);
    g.add(tib, boot);
    return g;
  };
  registerPilePiece(buildBootTibia(), 0.34, 0.055, -0.28, Math.PI * 0.48, 0.2, 0.65, 0.13, 0.26, 0.42, 0, 0, 0, 12, 0.12, 2.8, 0.35);
  registerPilePiece(buildBootTibia(), -0.34, 0.055, -0.3, Math.PI * 0.48, -0.25, -0.75, -0.13, 0.26, 0.42, 0, 0, 0, 12.2, 0.12, 3.3, 0.35);

  const buildBoneArm = (side: -1 | 1) => {
    const g = new THREE.Group();
    const hum = buildLongBone(0.28, 0.015);
    hum.position.x = -side * 0.14;
    const sleeve = new THREE.Mesh(track(new THREE.CylinderGeometry(0.044, 0.038, 0.14, 10)), chainMat);
    sleeve.rotation.z = Math.PI * 0.5;
    sleeve.position.x = -side * 0.04;
    const skelHand = buildSkeletalHand(track, side, boneMat, 1.1);
    skelHand.rotation.z = side * Math.PI * 0.5;
    skelHand.position.x = side * 0.04;
    g.add(hum, sleeve, skelHand);
    return g;
  };
  registerPilePiece(buildBoneArm(1), 0.44, 0.042, -0.02, 0.12, -0.45, 0.08, 0.28, 0.78, 0.14, 0, 0, 0, 16, 0.15, 3.7, 0.42);
  registerPilePiece(buildBoneArm(-1), -0.44, 0.042, -0.05, -0.1, 0.52, -0.06, -0.28, 0.78, 0.14, 0, 0, 0, 15.5, 0.15, 4.1, 0.42);

  // 4 extra loose ribs / collarbones around the pile perimeter
  [
    [0.46, 0.028, 0.32, 0.5],
    [-0.48, 0.028, 0.28, 1.4],
    [0.14, 0.028, -0.42, 2.2],
    [-0.16, 0.028, 0.44, 3.1],
  ].forEach(([lx, ly, lz, lPhase], idx) => {
    const looseBone = buildLongBone(0.19, 0.011);
    registerPilePiece(
      looseBone,
      lx,
      ly,
      lz,
      0.05,
      idx * 1.1,
      0.04,
      0,
      0.92,
      0.04,
      0,
      0,
      0,
      17 + idx,
      0.16,
      lPhase,
      0.6
    );
  });

  const knightHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.4, 2.8, 2.2)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  knightHit.position.set(0, 1.35, 0);
  knightHit.userData = { interactKind: 'knight' };
  knightGroup.add(knightHit);

  return {
    knightGroup,
    knightBodyPivot,
    knightTorsoPivot,
    knightSkirtGroup,
    knightMantleGroup,
    knightScabbardPivot,
    knightHeadGroup,
    knightLeftEyeLid,
    knightRightEyeLid,
    knightLeftLeg,
    knightLeftKnee: leftLegRig.kneePivot,
    knightLeftAnkle: leftLegRig.anklePivot,
    knightRightLeg,
    knightRightKnee: rightLegRig.kneePivot,
    knightRightAnkle: rightLegRig.anklePivot,
    knightLeftArm,
    knightLeftElbow: leftArmRig.elbowPivot,
    knightLeftWrist: leftArmRig.wristPivot,
    knightRightArm,
    knightRightElbow: rightArmRig.elbowPivot,
    knightRightWrist: rightArmRig.wristPivot,
    knightSheathedSword,
    knightDrawnSword,
    knightBonePileGroup,
    knightBonePieces,
    knightHit,
  };
}

function buildAnatomicalEar(
  track: <T extends { dispose(): void }>(d: T) => T,
  side: -1 | 1,
  skinMat: THREE.Material,
  scale = 1.0
): THREE.Group {
  const ear = new THREE.Group();
  const pinna = new THREE.Mesh(track(new THREE.SphereGeometry(0.017, 12, 10)), skinMat);
  pinna.scale.set(0.28, 1.24, 0.72);
  const helix = new THREE.Mesh(track(new THREE.TorusGeometry(0.014, 0.0038, 6, 12, Math.PI * 1.4)), skinMat);
  helix.rotation.y = side * Math.PI * 0.42;
  helix.rotation.z = side > 0 ? -0.35 : 0.35;
  helix.scale.set(0.75, 1.2, 0.9);
  helix.position.set(side * 0.002, 0.001, -0.001);
  const lobe = new THREE.Mesh(track(new THREE.SphereGeometry(0.0068, 8, 8)), skinMat);
  lobe.scale.set(0.65, 1.05, 0.78);
  lobe.position.set(side * 0.001, -0.016, 0.002);
  ear.add(pinna, helix, lobe);
  ear.rotation.y = side * 0.22;
  ear.rotation.x = -0.1;
  ear.scale.setScalar(scale);
  return ear;
}

function buildSculptedHumanHand(
  track: <T extends { dispose(): void }>(d: T) => T,
  side: -1 | 1,
  skinMat: THREE.Material,
  scale = 1.0
): THREE.Group {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(track(new THREE.SphereGeometry(0.025, 12, 10)), skinMat);
  palm.scale.set(0.84, 1.32, 0.48);
  palm.position.y = -0.032;
  hand.add(palm);

  // 4 slender anatomical fingers with natural curl
  const fingerOffsets = [
    { x: -side * 0.013, len: 0.031, r: 0.0041, curl: 0.24 },
    { x: -side * 0.004, len: 0.035, r: 0.0043, curl: 0.28 },
    { x: side * 0.005, len: 0.032, r: 0.0041, curl: 0.32 },
    { x: side * 0.014, len: 0.024, r: 0.0036, curl: 0.36 },
  ];
  fingerOffsets.forEach((f) => {
    const fg = new THREE.Mesh(track(new THREE.CapsuleGeometry(f.r, f.len, 4, 6)), skinMat);
    fg.position.set(f.x, -0.068 - f.len * 0.25, 0.005);
    fg.rotation.x = f.curl;
    hand.add(fg);
  });

  const thumb = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.0052, 0.023, 4, 6)), skinMat);
  thumb.position.set(-side * 0.022, -0.038, 0.014);
  thumb.rotation.z = side * 0.48;
  thumb.rotation.x = -0.28;
  hand.add(thumb);
  hand.scale.setScalar(scale);
  return hand;
}

function buildSkeletalHand(
  track: <T extends { dispose(): void }>(d: T) => T,
  side: -1 | 1,
  boneMat: THREE.Material,
  scale = 1.0
): THREE.Group {
  const hand = new THREE.Group();

  // Carpal wrist bone cluster
  const carpals = new THREE.Mesh(track(new THREE.BoxGeometry(0.028, 0.014, 0.015)), boneMat);
  carpals.position.set(0, -0.008, 0);
  hand.add(carpals);

  // 4 diverging metacarpals + knuckle condyles + curled two-phalanx skeletal fingers
  const fingers = [
    { baseX: -side * 0.011, tipX: -side * 0.015, len: 0.032, curl: 0.34 },
    { baseX: -side * 0.0035, tipX: -side * 0.005, len: 0.036, curl: 0.38 },
    { baseX: side * 0.004, tipX: side * 0.006, len: 0.033, curl: 0.42 },
    { baseX: side * 0.011, tipX: side * 0.015, len: 0.026, curl: 0.46 },
  ];

  fingers.forEach((f) => {
    const meta = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0032, 0.0036, 0.035, 6)), boneMat);
    meta.position.set((f.baseX + f.tipX) * 0.5, -0.031, 0.001);
    meta.rotation.z = (f.tipX - f.baseX) * 5.2;

    const knuckle = new THREE.Mesh(track(new THREE.SphereGeometry(0.0046, 8, 6)), boneMat);
    knuckle.position.set(f.tipX, -0.049, 0.002);

    const proxPhalanx = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0029, 0.0033, f.len * 0.56, 6)), boneMat);
    proxPhalanx.position.set(f.tipX, -0.059, 0.006);
    proxPhalanx.rotation.x = f.curl * 0.6;

    const midJoint = new THREE.Mesh(track(new THREE.SphereGeometry(0.0038, 6, 6)), boneMat);
    midJoint.position.set(f.tipX, -0.068, 0.01);

    const distPhalanx = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0023, 0.0029, f.len * 0.48, 6)), boneMat);
    distPhalanx.position.set(f.tipX, -0.077, 0.016);
    distPhalanx.rotation.x = f.curl * 1.15;

    hand.add(meta, knuckle, proxPhalanx, midJoint, distPhalanx);
  });

  // Articulated skeletal thumb
  const thumbMeta = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0034, 0.004, 0.022, 6)), boneMat);
  thumbMeta.position.set(-side * 0.018, -0.022, 0.007);
  thumbMeta.rotation.z = side * 0.56;
  thumbMeta.rotation.x = -0.28;

  const thumbJoint = new THREE.Mesh(track(new THREE.SphereGeometry(0.0042, 6, 6)), boneMat);
  thumbJoint.position.set(-side * 0.025, -0.032, 0.012);

  const thumbDistal = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0026, 0.0034, 0.019, 6)), boneMat);
  thumbDistal.position.set(-side * 0.026, -0.044, 0.018);
  thumbDistal.rotation.z = side * 0.18;
  thumbDistal.rotation.x = 0.36;

  hand.add(thumbMeta, thumbJoint, thumbDistal);
  hand.scale.setScalar(scale);
  return hand;
}

type HumanHairStyle =
  | 'short_part'
  | 'slick_back'
  | 'curly_crop'
  | 'bob'
  | 'bun'
  | 'wavy_long'
  | 'shoulder_layers'
  | 'luffy_messy'
  | 'zoro_spiky'
  | 'sanji_sweep'
  | 'usopp_curls';

function createSculptedHumanHeadGeometry(longNose = false, feminine = false): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.106, 48, 36);
  geo.rotateY(-Math.PI * 0.5); // UV center u=0.5 faces straight +Z
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * (feminine ? 0.82 : 0.855);
    let y = pos.getY(i) * 1.13;
    let z = pos.getZ(i) * 0.96;

    // Subtle cranial temporal hollow & parietal fullness
    if (y > 0.015 && z > -0.01 && Math.abs(x) > 0.055) {
      const dTemple = Math.hypot((Math.abs(x) - 0.072) / 0.02, (y - 0.032) / 0.028);
      x -= Math.sign(x) * 0.0055 * Math.exp(-dTemple * dTemple);
    }

    // Tapered human jawline & sculpted chin below cheekbones
    if (y < -0.018) {
      const jawT = Math.min(1, (-0.018 - y) / 0.102);
      const jawTaper = feminine ? 0.39 : 0.32;
      x *= 1 - jawTaper * jawT * jawT;
      if (z > 0) {
        z += (feminine ? 0.0095 : 0.012) * Math.sin(jawT * Math.PI) * Math.max(0, 1 - Math.abs(x) / 0.062);
      } else {
        z *= 1 - 0.24 * jawT * jawT;
      }
    }

    if (z > 0.026) {
      // Recessed orbital eye sockets
      const dEye = Math.hypot((Math.abs(x) - 0.032) / 0.022, (y - 0.012) / 0.017);
      z -= 0.0145 * Math.exp(-dEye * dEye);

      // Supraorbital brow ridge
      const dBrow = Math.hypot((Math.abs(x) - 0.027) / 0.032, (y - 0.033) / 0.012);
      z += (feminine ? 0.005 : 0.0075) * Math.exp(-dBrow * dBrow);

      // Zygomatic cheekbones
      const dCheek = Math.hypot((Math.abs(x) - 0.044) / 0.024, (y + 0.014) / 0.018);
      z += 0.009 * Math.exp(-dCheek * dCheek);

      // Smooth continuous nasal bridge, rounded nasal tip & alae nostril wings
      if (y > -0.028 && y < 0.028 && Math.abs(x) < 0.028) {
        const tNose = Math.min(1, Math.max(0, (0.026 - y) / 0.052));
        const profile = Math.sin(Math.pow(tNose, 0.7) * Math.PI);
        const w = 0.0085 + 0.0045 * tNose;
        z += (longNose ? 0.068 : 0.023) * profile * Math.exp(-(x * x) / (w * w));
      }
      const dAla = Math.hypot((Math.abs(x) - 0.0115) / 0.0075, (y + 0.02) / 0.0065);
      z += 0.0052 * Math.exp(-dAla * dAla);

      // Subtle philtrum dimple
      const dPhil = Math.hypot(x / 0.0055, (y + 0.034) / 0.008);
      z -= 0.0032 * Math.exp(-dPhil * dPhil);

      // UV-calibrated sculpted Cupid's-bow upper lip, parting crease (y=-0.048) & fuller lower lip
      const lipW = Math.exp(-(x * x) / (0.0205 * 0.0205));
      const uLip = Math.exp(-Math.pow((y + 0.0425) / 0.0058, 2));
      const partLine = Math.exp(-Math.pow((y + 0.0485) / 0.003, 2));
      const lLip = Math.exp(-Math.pow((y + 0.055) / 0.0066, 2));
      z += (0.0065 * uLip - 0.0044 * partLine + 0.0072 * lLip) * lipW;

      // Chin prominence & subtle labiomental crease
      const dChin = Math.hypot(x / 0.023, (y + 0.088) / 0.018);
      z += 0.0055 * Math.exp(-dChin * dChin);
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

function addRealisticHumanHead(
  headGroup: THREE.Group,
  track: <T extends { dispose(): void }>(d: T) => T,
  opts: {
    skinMat: THREE.Material;
    hairMat: THREE.Material;
    skinBumpTex?: THREE.Texture;
    irisHex?: number;
    lipHex?: number;
    hairStyle?: HumanHairStyle;
    smile?: number;
    scarLeftEye?: boolean;
    scarCheek?: boolean;
    longNose?: boolean;
    curlyBrow?: boolean;
    freckles?: boolean;
    facialHair?: 'none' | 'stubble' | 'beard' | 'mustache' | 'goatee';
    ageLines?: boolean;
    makeup?: boolean;
    feminine?: boolean;
    glasses?: 'none' | 'round' | 'tortoise';
  }
) {
  const skinColor =
    opts.skinMat instanceof THREE.MeshStandardMaterial ? opts.skinMat.color.getHex() : 0xf1c29b;
  const hairColor =
    opts.hairMat instanceof THREE.MeshStandardMaterial ? opts.hairMat.color.getHex() : 0x292524;

  const faceTex = track(
    createRealisticHumanFaceTexture({
      skinHex: skinColor,
      hairHex: hairColor,
      lipHex: opts.lipHex,
      smile: opts.smile,
      freckles: opts.freckles,
      facialHair: opts.facialHair,
      ageLines: opts.ageLines,
      makeup: opts.makeup,
    })
  );
  const sculptedSkinMat = track(
    new THREE.MeshStandardMaterial({
      map: faceTex,
      bumpMap: opts.skinBumpTex ?? null,
      bumpScale: 0.0022,
      roughness: 0.56,
      metalness: 0.01,
    })
  );

  // Tapered natural neck blending smoothly into shirt collars
  const neckRadius = opts.feminine ? 0.043 : 0.049;
  const neckGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(neckRadius + 0.017, -0.155),
        new THREE.Vector2(neckRadius + 0.005, -0.095),
        new THREE.Vector2(neckRadius, -0.025),
      ],
      16
    )
  );
  const neck = new THREE.Mesh(neckGeo, opts.skinMat);

  // Continuous anatomically sculpted head
  const headGeo = track(createSculptedHumanHeadGeometry(Boolean(opts.longNose), Boolean(opts.feminine)));
  const cranium = new THREE.Mesh(headGeo, sculptedSkinMat);
  cranium.castShadow = true;

  // Anatomical Sculpted Ears with outer helix & lobe
  [-1, 1].forEach((side) => {
    const ear = buildAnatomicalEar(track, side as -1 | 1, opts.skinMat, 0.96);
    ear.position.set(side * (opts.feminine ? 0.083 : 0.087), -0.006, -0.008);
    headGroup.add(ear);
  });

  // Deep-set PBR Eyes with Curved Corneal Iris Cap & Natural Eyelids (no flat stickers!)
  const scleraMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0xf8f6f0, roughness: 0.12, clearcoat: 0.95, clearcoatRoughness: 0.05 })
  );
  const irisTex = track(createHumanIrisTexture(opts.irisHex ?? 0x3b4d63));
  const irisMat = track(
    new THREE.MeshPhysicalMaterial({ map: irisTex, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.04 })
  );
  const lashMat = track(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.58 }));

  [-1, 1].forEach((side) => {
    const ex = side * 0.0315;
    const isScarredClosed = Boolean(opts.scarLeftEye && side > 0);
    if (isScarredClosed) {
      const shutLid = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.004, 0.02, 4, 8)), opts.skinMat);
      shutLid.rotation.z = Math.PI * 0.5;
      shutLid.position.set(ex, 0.012, 0.091);
      const scar = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.0036, 0.052, 0.006)),
        track(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.72 }))
      );
      scar.position.set(ex, 0.012, 0.095);
      scar.rotation.z = -0.18;
      headGroup.add(shutLid, scar);
    } else {
      const ew = new THREE.Mesh(track(new THREE.SphereGeometry(0.0138, 16, 12)), scleraMat);
      ew.scale.set(1.06, 0.88, 0.86);
      ew.position.set(ex, 0.012, 0.091);
      const ir = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.0141, 16, 12, 0, Math.PI * 2, 0, 0.56)),
        irisMat
      );
      ir.rotation.x = Math.PI * 0.5;
      ir.position.set(ex, 0.012, 0.091);
      const glint = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.0022, 6, 6)),
        track(new THREE.MeshBasicMaterial({ color: 0xffffff }))
      );
      glint.position.set(ex - 0.0026, 0.0155, 0.1045);
      const upperLid = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.0144, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.36)),
        opts.skinMat
      );
      upperLid.scale.set(1.08, 0.9, 0.94);
      upperLid.position.set(ex, 0.0168, 0.091);
      upperLid.rotation.x = -0.82;
      const lashRim = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.0126, 0.0014, 5, 14, Math.PI * 0.88)),
        lashMat
      );
      lashRim.position.set(ex, 0.0135, 0.0965);
      lashRim.rotation.z = Math.PI * 0.06;
      lashRim.rotation.x = 0.28;
      const lowerLid = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.012, 0.0014, 5, 14, Math.PI * 0.88)),
        opts.skinMat
      );
      lowerLid.rotation.z = Math.PI * 1.06;
      lowerLid.rotation.x = -0.24;
      lowerLid.position.set(ex, 0.0075, 0.0955);
      headGroup.add(ew, ir, glint, upperLid, lashRim, lowerLid);
    }
    if (opts.curlyBrow && side < 0) {
      const swirl = new THREE.Mesh(track(new THREE.TorusGeometry(0.0075, 0.0022, 6, 10, Math.PI * 1.4)), opts.hairMat);
      swirl.position.set(ex - 0.01, 0.032, 0.1);
      headGroup.add(swirl);
    }
  });

  // Subtle 3D sculpted mustache/beard volume when bearded
  if (opts.facialHair === 'beard' || opts.facialHair === 'mustache' || opts.facialHair === 'goatee') {
    [-1, 1].forEach((side) => {
      const stacheCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.004, -0.036, 0.097),
        new THREE.Vector3(side * 0.02, -0.04, 0.093),
        new THREE.Vector3(side * 0.033, -0.048, 0.085),
      ]);
      headGroup.add(new THREE.Mesh(track(new THREE.TubeGeometry(stacheCurve, 6, 0.0055, 6, false)), opts.hairMat));
    });
    if (opts.facialHair === 'beard' || opts.facialHair === 'goatee') {
      const chinHair = new THREE.Mesh(track(new THREE.SphereGeometry(0.034, 12, 10)), opts.hairMat);
      chinHair.scale.set(opts.facialHair === 'beard' ? 1.55 : 0.92, 1.12, 0.92);
      chinHair.position.set(0, -0.084, 0.062);
      headGroup.add(chinHair);
    }
  }

  // Optional Parisian Eyeglasses
  if (opts.glasses && opts.glasses !== 'none') {
    const frameMat = track(
      new THREE.MeshPhysicalMaterial({
        color: opts.glasses === 'tortoise' ? 0x5c3317 : 0x27272a,
        metalness: opts.glasses === 'round' ? 0.8 : 0.15,
        roughness: opts.glasses === 'round' ? 0.25 : 0.35,
        clearcoat: 0.7,
      })
    );
    [-1, 1].forEach((side) => {
      const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.0165, 0.0018, 6, 18)), frameMat);
      rim.position.set(side * 0.0315, 0.012, 0.101);
      const temple = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0014, 0.0014, 0.098, 6)), frameMat);
      temple.rotation.x = Math.PI * 0.5;
      temple.position.set(side * 0.052, 0.014, 0.052);
      temple.rotation.y = side * -0.3;
      headGroup.add(rim, temple);
    });
    const bridge = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0016, 0.0016, 0.028, 6)), frameMat);
    bridge.rotation.z = Math.PI * 0.5;
    bridge.position.set(0, 0.015, 0.102);
    headGroup.add(bridge);
  }

  if (opts.scarCheek) {
    const cheekScar = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.02, 0.0032, 0.005)),
      track(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.7 }))
    );
    cheekScar.position.set(0.038, -0.01, 0.092);
    cheekScar.rotation.z = -0.14;
    headGroup.add(cheekScar);
  }

  headGroup.add(neck, cranium);

  // Soft Layered Hair Cap + Organic Swept Strands hugging skull closely
  const style = opts.hairStyle ?? 'short_part';
  const hairW = opts.feminine ? 0.855 : 0.885;
  const hairCap = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.11, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    opts.hairMat
  );
  hairCap.scale.set(hairW, 1.11, 0.99);
  hairCap.position.set(0, 0.015, -0.018);
  hairCap.rotation.x = -0.42;
  headGroup.add(hairCap);

  if (style === 'short_part' || style === 'slick_back') {
    [-1, 1].forEach((side) => {
      const sideburn = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.01, 0.04, 4, 6)), opts.hairMat);
      sideburn.position.set(side * 0.082, 0.014, 0.024);
      headGroup.add(sideburn);
    });
    const bangCurve = new THREE.CatmullRomCurve3(
      style === 'slick_back'
        ? [
            new THREE.Vector3(-0.042, 0.088, 0.042),
            new THREE.Vector3(0.0, 0.112, 0.01),
            new THREE.Vector3(0.042, 0.096, -0.045),
          ]
        : [
            new THREE.Vector3(-0.045, 0.092, 0.036),
            new THREE.Vector3(0.0, 0.084, 0.072),
            new THREE.Vector3(0.054, 0.066, 0.066),
          ]
    );
    headGroup.add(new THREE.Mesh(track(new THREE.TubeGeometry(bangCurve, 10, 0.019, 8, false)), opts.hairMat));
  } else if (style === 'curly_crop') {
    for (let cIdx = 0; cIdx < 16; cIdx++) {
      const phi = (cIdx / 16) * Math.PI * 2;
      const elev = 0.25 + (cIdx % 3) * 0.35;
      const curl = new THREE.Mesh(track(new THREE.SphereGeometry(0.026, 8, 8)), opts.hairMat);
      curl.position.set(
        Math.cos(phi) * Math.cos(elev) * 0.082,
        0.045 + Math.sin(elev) * 0.078,
        Math.sin(phi) * Math.cos(elev) * 0.088 - 0.012
      );
      headGroup.add(curl);
    }
  } else if (style === 'bob' || style === 'wavy_long' || style === 'shoulder_layers') {
    const len = style === 'wavy_long' ? -0.22 : style === 'shoulder_layers' ? -0.17 : -0.115;
    [-1, 1].forEach((side) => {
      [0.015, -0.03, -0.072].forEach((zOff, idx) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.08, 0.042, zOff),
          new THREE.Vector3(side * 0.098, -0.045, zOff - 0.008),
          new THREE.Vector3(side * 0.104, len, zOff + (idx === 0 ? 0.014 : -0.01)),
        ]);
        headGroup.add(
          new THREE.Mesh(track(new THREE.TubeGeometry(curve, 12, 0.021, 8, false)), opts.hairMat)
        );
      });
    });
    const hairBack = new THREE.Mesh(
      track(
        new THREE.CylinderGeometry(
          0.091,
          0.108,
          style === 'wavy_long' ? 0.3 : style === 'shoulder_layers' ? 0.24 : 0.17,
          16,
          1,
          false,
          Math.PI * 0.56,
          Math.PI * 0.88
        )
      ),
      opts.hairMat
    );
    hairBack.position.set(0, style === 'wavy_long' ? -0.11 : style === 'shoulder_layers' ? -0.08 : -0.045, -0.024);
    headGroup.add(hairBack);
  } else if (style === 'bun') {
    const bun = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 14, 12)), opts.hairMat);
    bun.position.set(0, 0.056, -0.105);
    headGroup.add(bun);
  } else if (style === 'luffy_messy' || style === 'usopp_curls') {
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 1.6 - Math.PI * 0.8;
      const spike = new THREE.Mesh(
        track(new THREE.ConeGeometry(0.022, style === 'usopp_curls' ? 0.062 : 0.082, 6)),
        opts.hairMat
      );
      spike.position.set(Math.sin(ang) * 0.092, 0.045, Math.cos(ang) * 0.092);
      spike.rotation.z = -Math.sin(ang) * 0.85;
      spike.rotation.x = Math.cos(ang) * 0.85;
      headGroup.add(spike);
    }
  } else if (style === 'zoro_spiky') {
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      const spike = new THREE.Mesh(track(new THREE.ConeGeometry(0.022, 0.076, 6)), opts.hairMat);
      spike.position.set(Math.sin(ang) * 0.072, 0.095 + (i % 2) * 0.02, Math.cos(ang) * 0.072);
      spike.rotation.z = -Math.sin(ang) * 0.55;
      spike.rotation.x = Math.cos(ang) * 0.55;
      headGroup.add(spike);
    }
  } else if (style === 'sanji_sweep') {
    const bangCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.09, 0.04),
      new THREE.Vector3(0.025, 0.05, 0.09),
      new THREE.Vector3(0.042, -0.006, 0.098),
    ]);
    headGroup.add(
      new THREE.Mesh(track(new THREE.TubeGeometry(bangCurve, 8, 0.024, 8, false)), opts.hairMat)
    );
  }
}

function buildArticulatedHumanLimbs(
  track: <T extends { dispose(): void }>(d: T) => T,
  mats: {
    pantsMat: THREE.Material;
    coatMat: THREE.Material;
    skinMat: THREE.Material;
    shoeMat: THREE.Material;
    cuffMat?: THREE.Material;
    shorts?: boolean;
    feminine?: boolean;
  }
) {
  const thighR = mats.feminine ? 0.068 : 0.076;
  const armR = mats.feminine ? 0.043 : 0.051;

  const makeLeg = (lx: number) => {
    const leg = new THREE.Group();
    leg.position.set(lx, 0.86, 0);
    const hipCap = new THREE.Mesh(track(new THREE.SphereGeometry(thighR * 0.96, 12, 10)), mats.pantsMat);
    const thigh = new THREE.Mesh(track(new THREE.CylinderGeometry(thighR, thighR * 0.76, 0.4, 14)), mats.pantsMat);
    thigh.position.y = -0.2;

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.4, 0);
    const shinMat = mats.shorts ? mats.skinMat : mats.pantsMat;
    const kneeCap = new THREE.Mesh(track(new THREE.SphereGeometry(thighR * 0.74, 10, 8)), shinMat);
    const calfGeo = track(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(thighR * 0.54, -0.4),
          new THREE.Vector2(thighR * 0.78, -0.18),
          new THREE.Vector2(thighR * 0.8, -0.08),
          new THREE.Vector2(thighR * 0.74, 0.0),
        ],
        14
      )
    );
    const shinMesh = new THREE.Mesh(calfGeo, shinMat);

    // Sculpted Leather Shoe / Boot
    const heel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.038, 0.065, 10)), mats.shoeMat);
    heel.position.set(0, -0.425, -0.008);
    const vamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.039, 12, 10)), mats.shoeMat);
    vamp.scale.set(0.96, 0.74, 1.85);
    vamp.position.set(0, -0.432, 0.058);
    const sole = new THREE.Mesh(track(new THREE.BoxGeometry(0.076, 0.014, 0.195)), mats.shoeMat);
    sole.position.set(0, -0.454, 0.048);

    kneePivot.add(kneeCap, shinMesh, heel, vamp, sole);
    leg.add(hipCap, thigh, kneePivot);
    return { leg, kneePivot };
  };

  const makeArm = (side: -1 | 1, armSkin?: boolean) => {
    const arm = new THREE.Group();
    arm.position.set(side * (mats.feminine ? 0.2 : 0.225), 0.51, 0);
    const upperMat = armSkin ? mats.skinMat : mats.coatMat;
    const shoulderCap = new THREE.Mesh(track(new THREE.SphereGeometry(armR * 1.08, 12, 10)), upperMat);
    const upperGeo = track(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(armR * 0.86, -0.25),
          new THREE.Vector2(armR * 0.96, -0.12),
          new THREE.Vector2(armR * 1.04, 0.0),
        ],
        12
      )
    );
    const upper = new THREE.Mesh(upperGeo, upperMat);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.25, 0);
    const elbowCap = new THREE.Mesh(track(new THREE.SphereGeometry(armR * 0.84, 10, 8)), upperMat);
    const forearmGeo = track(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(armR * 0.64, -0.23),
          new THREE.Vector2(armR * 0.78, -0.1),
          new THREE.Vector2(armR * 0.86, 0.0),
        ],
        12
      )
    );
    const forearm = new THREE.Mesh(forearmGeo, upperMat);
    if (mats.cuffMat && !armSkin) {
      const cuff = new THREE.Mesh(track(new THREE.TorusGeometry(armR * 0.7, 0.007, 6, 12)), mats.cuffMat);
      cuff.rotation.x = Math.PI * 0.5;
      cuff.position.y = -0.22;
      elbowPivot.add(cuff);
    }
    const handGroup = buildSculptedHumanHand(track, side, mats.skinMat, mats.feminine ? 0.9 : 1.0);
    handGroup.position.y = -0.226;

    elbowPivot.add(elbowCap, forearm, handGroup);
    arm.add(shoulderCap, upper, elbowPivot);
    return { arm, elbowPivot };
  };

  return { makeLeg, makeArm };
}

function buildParisianPersonRig(
  track: <T extends { dispose(): void }>(d: T) => T,
  opts: {
    coatHex: number;
    pantsHex: number;
    skinHex: number;
    hairHex: number;
    hatKind?: 'none' | 'beret' | 'fedora' | 'scarf';
    hairStyle?: HumanHairStyle;
    longCoat?: boolean;
    prop?: 'none' | 'bag' | 'baguette' | 'coffee_cup' | 'tote';
    scale?: number;
    fabricTex?: THREE.Texture;
    skinBumpTex?: THREE.Texture;
    irisHex?: number;
    facialHair?: 'none' | 'stubble' | 'beard' | 'mustache' | 'goatee';
    glasses?: 'none' | 'round' | 'tortoise';
    ageLines?: boolean;
    freckles?: boolean;
    feminine?: boolean;
  }
): {
  group: THREE.Group;
  leftLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightLeg: THREE.Group;
  rightKnee: THREE.Group;
  leftArm: THREE.Group;
  leftElbow: THREE.Group;
  rightArm: THREE.Group;
  rightElbow: THREE.Group;
  torso: THREE.Group;
  headGroup: THREE.Group;
} {
  const s = opts.scale ?? 1.0;
  const group = new THREE.Group();
  group.scale.setScalar(s);

  const coatMat = track(
    new THREE.MeshStandardMaterial({
      color: opts.coatHex,
      map: opts.fabricTex ?? null,
      roughness: 0.84,
      metalness: 0.02,
    })
  );
  const pantsMat = track(
    new THREE.MeshStandardMaterial({
      color: opts.pantsHex,
      map: opts.fabricTex ?? null,
      roughness: 0.86,
      metalness: 0.02,
    })
  );
  const shirtMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72 }));
  const skinMat = track(new THREE.MeshStandardMaterial({ color: opts.skinHex, roughness: 0.56 }));
  const hairMat = track(new THREE.MeshStandardMaterial({ color: opts.hairHex, roughness: 0.74 }));
  const shoeMat = track(new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.36, metalness: 0.22 }));
  const leatherMat = track(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.48, metalness: 0.14 }));
  const brassMat = track(new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.28, metalness: 0.85 }));

  const { makeLeg, makeArm } = buildArticulatedHumanLimbs(track, {
    pantsMat,
    coatMat,
    skinMat,
    shoeMat,
    cuffMat: shirtMat,
    feminine: opts.feminine,
  });
  const lLeg = makeLeg(opts.feminine ? 0.092 : 0.102);
  const rLeg = makeLeg(opts.feminine ? -0.092 : -0.102);
  group.add(lLeg.leg, rLeg.leg);

  // Anatomical Tailored Torso (smooth anatomical chest/waist/shoulders + beveled lapels + belt & buttons)
  const torso = new THREE.Group();
  torso.position.set(0, 0.86, 0);
  const hipW = opts.feminine ? 0.172 : 0.175;
  const waistW = opts.feminine ? 0.142 : 0.16;
  const chestW = opts.feminine ? 0.18 : 0.205;
  const torsoPts = [
    new THREE.Vector2(hipW, -0.02),
    new THREE.Vector2(waistW, 0.15),
    new THREE.Vector2(chestW * 0.94, 0.34),
    new THREE.Vector2(chestW, 0.47),
    new THREE.Vector2(0.115, 0.56),
  ];
  const torsoGeo = track(new THREE.LatheGeometry(torsoPts, 22));
  torsoGeo.scale(1.06, 1, 0.74);
  const jacket = new THREE.Mesh(torsoGeo, coatMat);
  jacket.castShadow = true;

  // Tailored collar & bevelled lapels instead of flat boxes
  const shirtV = new THREE.Mesh(track(new THREE.CylinderGeometry(0.058, 0.032, 0.23, 10)), shirtMat);
  shirtV.scale.set(1, 1, 0.45);
  shirtV.position.set(0, 0.43, 0.128);

  const belt = new THREE.Mesh(track(new THREE.CylinderGeometry(waistW + 0.01, hipW, 0.044, 20)), leatherMat);
  belt.scale.set(1.06, 1, 0.76);
  belt.position.y = 0.07;
  const buckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.036, 0.036, 0.012)), brassMat);
  buckle.position.set(0, 0.07, 0.132);
  torso.add(jacket, shirtV, belt, buckle);

  [-1, 1].forEach((side) => {
    const lapelShape = new THREE.Shape();
    lapelShape.moveTo(0, 0);
    lapelShape.lineTo(side * 0.046, 0.03);
    lapelShape.lineTo(side * 0.032, 0.22);
    lapelShape.lineTo(0, 0.2);
    lapelShape.closePath();
    const lapelGeo = track(
      new THREE.ExtrudeGeometry(lapelShape, {
        depth: 0.014,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 2,
      })
    );
    const lapel = new THREE.Mesh(lapelGeo, coatMat);
    lapel.position.set(side * 0.014, 0.31, 0.13);
    lapel.rotation.y = side * -0.18;
    torso.add(lapel);
  });

  if (opts.longCoat) {
    const skirtGeo = track(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.235, -0.34),
          new THREE.Vector2(0.2, -0.14),
          new THREE.Vector2(hipW + 0.006, 0.02),
        ],
        22,
        Math.PI * 0.14,
        Math.PI * 1.72
      )
    );
    skirtGeo.scale(1.06, 1, 0.78);
    torso.add(new THREE.Mesh(skirtGeo, coatMat));
  }

  // Sculpted Realistic Human Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.7, 0.01);
  addRealisticHumanHead(headGroup, track, {
    skinMat,
    hairMat,
    skinBumpTex: opts.skinBumpTex,
    irisHex: opts.irisHex,
    hairStyle: opts.hairStyle ?? (opts.feminine || opts.longCoat ? 'bob' : 'short_part'),
    smile: 0.28,
    facialHair: opts.facialHair,
    glasses: opts.glasses,
    ageLines: opts.ageLines,
    freckles: opts.freckles,
    makeup: opts.feminine,
    feminine: opts.feminine,
  });
  torso.add(headGroup);

  if (opts.hatKind === 'beret') {
    const beretMat = track(
      new THREE.MeshStandardMaterial({ color: 0x991b1b, map: opts.fabricTex ?? null, roughness: 0.84 })
    );
    const beret = new THREE.Mesh(track(new THREE.CylinderGeometry(0.132, 0.102, 0.052, 18)), beretMat);
    beret.position.set(0.015, 0.112, -0.01);
    beret.rotation.z = -0.2;
    headGroup.add(beret);
  } else if (opts.hatKind === 'fedora') {
    const hatMat = track(
      new THREE.MeshStandardMaterial({ color: 0x27272a, map: opts.fabricTex ?? null, roughness: 0.78 })
    );
    const brim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.185, 0.185, 0.016, 18)), hatMat);
    brim.position.y = 0.088;
    const crown = new THREE.Mesh(track(new THREE.CylinderGeometry(0.092, 0.112, 0.092, 16)), hatMat);
    crown.position.y = 0.13;
    const band = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.114, 0.115, 0.018, 16)),
      track(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 }))
    );
    band.position.y = 0.102;
    headGroup.add(brim, crown, band);
  } else if (opts.hatKind === 'scarf') {
    const scarfMat = track(
      new THREE.MeshStandardMaterial({ color: 0x9f1239, map: opts.fabricTex ?? null, roughness: 0.88 })
    );
    const scarf = new THREE.Mesh(track(new THREE.TorusGeometry(0.088, 0.032, 8, 16)), scarfMat);
    scarf.rotation.x = Math.PI * 0.5;
    scarf.position.y = 0.56;
    const scarfTail = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.026, 0.18, 4, 8)), scarfMat);
    scarfTail.scale.set(1.15, 1, 0.45);
    scarfTail.position.set(0.048, 0.45, 0.142);
    torso.add(scarf, scarfTail);
  }

  const lArm = makeArm(1);
  const rArm = makeArm(-1);
  if (opts.prop === 'bag') {
    const briefcase = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.24, 0.31)), leatherMat);
    briefcase.position.set(0, -0.37, 0.02);
    rArm.elbowPivot.add(briefcase);
  } else if (opts.prop === 'tote') {
    const toteMat = track(new THREE.MeshStandardMaterial({ color: 0xd6c7a9, map: opts.fabricTex ?? null, roughness: 0.86 }));
    const tote = new THREE.Mesh(track(new THREE.BoxGeometry(0.085, 0.28, 0.26)), toteMat);
    tote.position.set(0.02, -0.34, 0.02);
    lArm.elbowPivot.add(tote);
  } else if (opts.prop === 'baguette') {
    const breadMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.78 }));
    const baguette = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.03, 0.42, 6, 10)), breadMat);
    baguette.rotation.x = Math.PI * 0.35;
    baguette.position.set(0.04, -0.18, 0.08);
    lArm.elbowPivot.add(baguette);
  } else if (opts.prop === 'coffee_cup') {
    const cupMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }));
    const sleeveMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 }));
    const cup = new THREE.Mesh(track(new THREE.CylinderGeometry(0.034, 0.026, 0.095, 12)), cupMat);
    cup.position.set(0, -0.275, 0.045);
    const sleeve = new THREE.Mesh(track(new THREE.CylinderGeometry(0.033, 0.03, 0.042, 12)), sleeveMat);
    sleeve.position.set(0, -0.275, 0.045);
    rArm.elbowPivot.add(cup, sleeve);
  }
  torso.add(lArm.arm, rArm.arm);
  group.add(torso);

  return {
    group,
    leftLeg: lLeg.leg,
    leftKnee: lLeg.kneePivot,
    rightLeg: rLeg.leg,
    rightKnee: rLeg.kneePivot,
    leftArm: lArm.arm,
    leftElbow: lArm.elbowPivot,
    rightArm: rArm.arm,
    rightElbow: rArm.elbowPivot,
    torso,
    headGroup,
  };
}

function buildMasterYodaRig(track: <T extends { dispose(): void }>(d: T) => T, seated = false): CameoNpcRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  if (seated) {
    bodyPivot.position.y = 0.25;
  }
  group.add(bodyPivot);

  const greenSkin = track(new THREE.MeshStandardMaterial({ color: 0x6b9e56, roughness: 0.62 }));
  const deepGreenSkin = track(new THREE.MeshStandardMaterial({ color: 0x4d7c3d, roughness: 0.68 }));
  const tunicMat = track(new THREE.MeshStandardMaterial({ color: 0xd6c7a9, roughness: 0.86 }));
  const robeMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.88, side: THREE.DoubleSide }));
  const whiteHairMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.76 }));
  const woodCaneMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2210, roughness: 0.85 }));
  const hiltMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.24 }));
  const saberGlowMat = track(new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
  const porcelainMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.04 }));
  const espressoMat = track(new THREE.MeshStandardMaterial({ color: 0x2c1608, roughness: 0.2 }));
  const scleraMat = track(new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.25 }));
  const irisAmberMat = track(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.2 }));
  const eyeDarkMat = track(new THREE.MeshBasicMaterial({ color: 0x0f172a }));

  // Layered Linen Jedi Tunic + Draped Outer Brown Robe (~0.84m Jedi Master)
  const tunicGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(seated ? 0.21 : 0.24, seated ? 0.08 : 0.0),
        new THREE.Vector2(0.19, 0.24),
        new THREE.Vector2(0.145, 0.48),
        new THREE.Vector2(0.08, 0.56),
      ],
      22
    )
  );
  const tunic = new THREE.Mesh(tunicGeo, tunicMat);
  tunic.castShadow = true;
  const robeGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(seated ? 0.24 : 0.275, seated ? 0.08 : 0.0),
        new THREE.Vector2(0.215, 0.24),
        new THREE.Vector2(0.17, 0.49),
        new THREE.Vector2(0.105, 0.57),
      ],
      22,
      Math.PI * 0.22,
      Math.PI * 1.56
    )
  );
  const robe = new THREE.Mesh(robeGeo, robeMat);
  robe.castShadow = true;
  const hoodFold = new THREE.Mesh(track(new THREE.TorusGeometry(0.125, 0.042, 8, 14, Math.PI * 1.4)), robeMat);
  hoodFold.rotation.x = Math.PI * 0.45;
  hoodFold.rotation.z = Math.PI * 0.8;
  hoodFold.position.set(0, 0.53, -0.04);
  const belt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.165, 0.175, 0.055, 16)), woodCaneMat);
  belt.position.y = 0.34;
  bodyPivot.add(tunic, robe, hoodFold, belt);

  if (seated) {
    // Draped lap knees & small 3-toed green feet dangling forward over the bistro chair edge
    [-1, 1].forEach((side) => {
      const lapKnee = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.055, 0.12, 6, 8)), tunicMat);
      lapKnee.rotation.x = Math.PI * 0.5;
      lapKnee.position.set(side * 0.085, 0.16, 0.14);
      const shin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.03, 0.14, 8)), greenSkin);
      shin.position.set(side * 0.085, 0.06, 0.2);
      const foot = new THREE.Mesh(track(new THREE.BoxGeometry(0.064, 0.03, 0.095)), greenSkin);
      foot.position.set(side * 0.085, -0.01, 0.23);
      bodyPivot.add(lapKnee, shin, foot);
    });
  }

  // Sculpted Aged Jedi Cranium, Wrinkled Brow Ridges, Crooked Nose, Expressive Eyelids & Long Pointed Ears
  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.124, 20, 16)), greenSkin);
  head.scale.set(1.06, 0.92, 0.98);
  head.position.set(0, 0.67, 0.01);
  const jaw = new THREE.Mesh(track(new THREE.SphereGeometry(0.072, 12, 10)), greenSkin);
  jaw.scale.set(1.15, 0.72, 0.95);
  jaw.position.set(0, 0.585, 0.04);
  const nose = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.02, 0.05, 8)), greenSkin);
  nose.rotation.x = -0.35;
  nose.position.set(0, 0.655, 0.125);
  const wrinkle1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.01, 0.018)), deepGreenSkin);
  wrinkle1.position.set(0, 0.728, 0.108);
  const wrinkle2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.008, 0.016)), deepGreenSkin);
  wrinkle2.position.set(0, 0.746, 0.098);
  const mouth = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.008, 0.012)), deepGreenSkin);
  mouth.position.set(0, 0.61, 0.105);
  bodyPivot.add(head, jaw, nose, wrinkle1, wrinkle2, mouth);

  const earGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.004, 0.28),
        new THREE.Vector2(0.022, 0.18),
        new THREE.Vector2(0.044, 0.08),
        new THREE.Vector2(0.048, 0.0),
      ],
      10
    )
  );
  earGeo.scale(0.45, 1, 0.85);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(earGeo, greenSkin);
    ear.rotation.z = -side * 1.44;
    ear.rotation.y = side * 0.14;
    ear.position.set(side * 0.11, 0.67, -0.01);

    // Wispy white Jedi hair locks sweeping back behind ears
    const hairCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.085, 0.74, 0.01),
      new THREE.Vector3(side * 0.118, 0.72, -0.05),
      new THREE.Vector3(side * 0.09, 0.65, -0.11),
    ]);
    const hairLock = new THREE.Mesh(track(new THREE.TubeGeometry(hairCurve, 10, 0.018, 7, false)), whiteHairMat);

    const sclera = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 10, 8)), scleraMat);
    sclera.scale.set(1.1, 0.82, 0.72);
    sclera.position.set(side * 0.046, 0.68, 0.108);
    const iris = new THREE.Mesh(track(new THREE.SphereGeometry(0.013, 8, 8)), irisAmberMat);
    iris.position.set(side * 0.046, 0.68, 0.12);
    const pupil = new THREE.Mesh(track(new THREE.SphereGeometry(0.0065, 6, 6)), eyeDarkMat);
    pupil.position.set(side * 0.046, 0.68, 0.126);
    const upperLid = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.024, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5)),
      greenSkin
    );
    upperLid.scale.set(1.12, 0.86, 0.8);
    upperLid.position.set(side * 0.046, 0.685, 0.108);
    upperLid.rotation.x = -0.35;
    bodyPivot.add(ear, hairLock, sclera, iris, pupil, upperLid);
  });

  // Articulated Right Arm (sipping espresso when seated, or resting on Gimer cane!)
  const rightArmGroup = new THREE.Group();
  rightArmGroup.position.set(-0.16, 0.48, 0.02);
  const rArm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.058, 0.22, 10)), robeMat);
  rArm.position.set(0, -0.08, 0.08);
  rArm.rotation.x = seated ? -0.95 : -0.65;
  const rHand = new THREE.Mesh(track(new THREE.SphereGeometry(0.03, 8, 8)), greenSkin);
  rHand.position.set(0, seated ? -0.05 : -0.14, seated ? 0.19 : 0.16);
  rightArmGroup.add(rArm, rHand);

  if (seated) {
    // Porcelain espresso cup held gently by Yoda
    const cup = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.024, 0.048, 12)), porcelainMat);
    cup.position.set(0.01, -0.03, 0.22);
    const coffee = new THREE.Mesh(track(new THREE.CircleGeometry(0.028, 10)), espressoMat);
    coffee.rotation.x = -Math.PI * 0.5;
    coffee.position.set(0.01, -0.007, 0.22);
    rightArmGroup.add(cup, coffee);

    // Gimer cane leaning beside his bistro chair
    const caneCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, -0.25, 0.14),
      new THREE.Vector3(-0.22, 0.05, 0.09),
      new THREE.Vector3(-0.2, 0.34, 0.04),
      new THREE.Vector3(-0.2, 0.39, 0.09),
    ]);
    bodyPivot.add(new THREE.Mesh(track(new THREE.TubeGeometry(caneCurve, 12, 0.012, 8, false)), woodCaneMat));
  } else {
    const caneCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.175, 0.0, 0.21),
      new THREE.Vector3(-0.175, 0.26, 0.195),
      new THREE.Vector3(-0.175, 0.46, 0.185),
      new THREE.Vector3(-0.175, 0.51, 0.23),
    ]);
    bodyPivot.add(new THREE.Mesh(track(new THREE.TubeGeometry(caneCurve, 12, 0.013, 8, false)), woodCaneMat));
  }

  const lArm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.044, 0.062, 0.24, 10)), robeMat);
  lArm.position.set(0.175, 0.44, 0.06);
  lArm.rotation.x = -0.45;
  const lHand = new THREE.Mesh(track(new THREE.SphereGeometry(0.032, 8, 8)), greenSkin);
  lHand.position.set(0.175, 0.35, 0.14);
  bodyPivot.add(rightArmGroup, lArm, lHand);

  if (!seated) {
    const saberHilt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 0.14, 8)), hiltMat);
    saberHilt.position.set(0.15, 0.3, 0.08);
    saberHilt.rotation.x = 0.3;
    const saberBlade = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 8)), saberGlowMat);
    saberBlade.position.set(0.175, 0.52, 0.24);
    saberBlade.rotation.x = 0.55;
    bodyPivot.add(saberHilt, saberBlade);
  } else {
    const beltHilt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8)), hiltMat);
    beltHilt.position.set(0.16, 0.3, 0.05);
    beltHilt.rotation.x = 0.2;
    bodyPivot.add(beltHilt);
  }

  return {
    id: 'yoda',
    label: 'Maître Yoda',
    group,
    bodyPivot,
    rightArm: rightArmGroup,
    baseY: 0,
    phase: 0.4,
    seated,
  };
}

function buildDarthVaderRig(track: <T extends { dispose(): void }>(d: T) => T): CameoNpcRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const glossArmorMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0d1016,
      roughness: 0.16,
      metalness: 0.55,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );
  const matteSuitMat = track(
    new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.82, metalness: 0.12 })
  );
  const capeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x090b0f, roughness: 0.9, side: THREE.DoubleSide })
  );
  const gunmetalMat = track(
    new THREE.MeshStandardMaterial({ color: 0x7c8696, roughness: 0.28, metalness: 0.86 })
  );
  const lensMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0x05070c, roughness: 0.05, metalness: 0.2, clearcoat: 1.0 })
  );
  const redLedMat = track(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  const blueLedMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const greenLedMat = track(new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
  const porcelainMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.04 }));
  const espressoMat = track(new THREE.MeshStandardMaterial({ color: 0x2c1608, roughness: 0.2 }));

  // 1. Seated Articulated Sith Legs & Heavy Polished Boots
  [-1, 1].forEach((side) => {
    const thigh = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.072, 0.28, 6, 10)), matteSuitMat);
    thigh.rotation.x = Math.PI * 0.5;
    thigh.position.set(side * 0.115, 0.49, 0.16);
    const kneeArmor = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 10, 8)), glossArmorMat);
    kneeArmor.position.set(side * 0.115, 0.48, 0.34);
    const shin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.064, 0.054, 0.34, 12)), glossArmorMat);
    shin.position.set(side * 0.115, 0.25, 0.34);
    const boot = new THREE.Mesh(track(new THREE.BoxGeometry(0.096, 0.088, 0.24)), glossArmorMat);
    boot.position.set(side * 0.115, 0.044, 0.39);
    bodyPivot.add(thigh, kneeArmor, shin, boot);
  });

  // 2. Sculpted Armored Torso, Pauldrons, Life-Support Chest Box, Utility Belt & Flowing Cape
  const torsoGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.185, 0.48),
        new THREE.Vector2(0.18, 0.64),
        new THREE.Vector2(0.225, 0.86),
        new THREE.Vector2(0.245, 1.02),
        new THREE.Vector2(0.12, 1.1),
      ],
      22
    )
  );
  torsoGeo.scale(1.1, 1, 0.78);
  const torso = new THREE.Mesh(torsoGeo, matteSuitMat);
  torso.castShadow = true;

  // Ribbed glossy shoulder armor yoke
  const shoulderYoke = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.08, 0.28)), glossArmorMat);
  shoulderYoke.position.set(0, 1.04, 0.0);
  [-1, 1].forEach((side) => {
    const pauldron = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.125, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)),
      glossArmorMat
    );
    pauldron.scale.set(1.05, 0.72, 1.18);
    pauldron.position.set(side * 0.245, 1.01, 0.0);
    pauldron.rotation.z = -side * 0.28;
    bodyPivot.add(pauldron);
  });

  // Iconic Life-Support Chest Control Panel
  const chestBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.145, 0.155, 0.042)), glossArmorMat);
  chestBox.position.set(0, 0.87, 0.188);
  const chestFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.152, 0.162, 0.012)), gunmetalMat);
  chestFrame.position.set(0, 0.87, 0.174);
  const btnRed = new THREE.Mesh(track(new THREE.BoxGeometry(0.032, 0.03, 0.012)), redLedMat);
  btnRed.position.set(-0.035, 0.905, 0.208);
  const btnBlue = new THREE.Mesh(track(new THREE.BoxGeometry(0.032, 0.03, 0.012)), blueLedMat);
  btnBlue.position.set(0.035, 0.905, 0.208);
  const btnGreen = new THREE.Mesh(track(new THREE.BoxGeometry(0.026, 0.024, 0.012)), greenLedMat);
  btnGreen.position.set(0, 0.84, 0.208);

  // Silver-Buckled Belt & Lightsaber Hilt
  const belt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.195, 0.198, 0.068, 20)), glossArmorMat);
  belt.scale.set(1.1, 1, 0.8);
  belt.position.set(0, 0.56, 0);
  const buckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.088, 0.064, 0.032)), gunmetalMat);
  buckle.position.set(0, 0.56, 0.165);

  // Flowing Black Sith Cape Draped Behind Chair Backrest
  const capeGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.36, 0.06),
        new THREE.Vector2(0.3, 0.42),
        new THREE.Vector2(0.24, 0.82),
        new THREE.Vector2(0.16, 1.06),
      ],
      20,
      Math.PI * 0.55,
      Math.PI * 0.9
    )
  );
  capeGeo.scale(1.12, 1, 0.85);
  const cape = new THREE.Mesh(capeGeo, capeMat);
  cape.position.set(0, 0, -0.04);
  cape.castShadow = true;

  bodyPivot.add(torso, shoulderYoke, chestBox, chestFrame, btnRed, btnBlue, btnGreen, belt, buckle, cape);

  // 3. Sculpted Iconic Darth Vader Helmet (Dome + Flared Neck Guard + Brow + Lenses + Triangular Grille)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.24, 0.01);

  const dome = new THREE.Mesh(track(new THREE.SphereGeometry(0.122, 24, 18)), glossArmorMat);
  dome.scale.set(0.95, 1.08, 1.04);
  dome.position.y = 0.035;

  // Flared Samurai-style lower helmet skirt curving around sides & back
  const flareGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.165, -0.115),
        new THREE.Vector2(0.132, -0.03),
        new THREE.Vector2(0.118, 0.045),
      ],
      24,
      Math.PI * 0.22,
      Math.PI * 1.56
    )
  );
  flareGeo.scale(1.06, 1, 1.08);
  const helmetFlare = new THREE.Mesh(flareGeo, glossArmorMat);

  // Central cranial crest & menacing brow ridge
  const crest = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.12, 0.24)), glossArmorMat);
  crest.position.set(0, 0.115, 0.005);
  const brow = new THREE.Mesh(track(new THREE.BoxGeometry(0.165, 0.028, 0.085)), glossArmorMat);
  brow.position.set(0, 0.042, 0.095);

  // Angular Dark Eye Lenses
  [-1, 1].forEach((side) => {
    const lens = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.034, 0.03)), lensMat);
    lens.position.set(side * 0.044, 0.016, 0.106);
    lens.rotation.y = side * -0.26;
    lens.rotation.z = side * -0.14;

    const cheekFin = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.095, 0.055)), glossArmorMat);
    cheekFin.position.set(side * 0.072, -0.045, 0.078);
    cheekFin.rotation.z = side * 0.24;
    headGroup.add(lens, cheekFin);
  });

  // Pronounced Triangular Metallic Respirator Grille & Chin Vent
  const snout = new THREE.Mesh(track(new THREE.ConeGeometry(0.062, 0.105, 3)), glossArmorMat);
  snout.rotation.y = Math.PI;
  snout.position.set(0, -0.052, 0.102);
  const grille = new THREE.Mesh(track(new THREE.ConeGeometry(0.044, 0.078, 3)), gunmetalMat);
  grille.rotation.y = Math.PI;
  grille.position.set(0, -0.054, 0.114);
  const chinVent = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.018, 0.028, 10)), gunmetalMat);
  chinVent.rotation.x = Math.PI * 0.5;
  chinVent.position.set(0, -0.098, 0.116);

  headGroup.add(dome, helmetFlare, crest, brow, snout, grille, chinVent);
  bodyPivot.add(headGroup);

  // 4. Articulated Left & Right Armored Arms (Right gloved hand holding porcelain espresso cup!)
  const lArm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.054, 0.044, 0.3, 12)), matteSuitMat);
  lArm.position.set(0.265, 0.85, 0.06);
  lArm.rotation.x = -0.35;
  lArm.rotation.z = 0.12;
  const lForearm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.046, 0.038, 0.26, 12)), glossArmorMat);
  lForearm.position.set(0.255, 0.72, 0.22);
  lForearm.rotation.x = -1.28;
  const lGlove = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 10, 8)), glossArmorMat);
  lGlove.position.set(0.255, 0.73, 0.35);
  bodyPivot.add(lArm, lForearm, lGlove);

  const rightArmGroup = new THREE.Group();
  rightArmGroup.position.set(-0.26, 0.96, 0.02);
  const rUpper = new THREE.Mesh(track(new THREE.CylinderGeometry(0.054, 0.044, 0.28, 12)), matteSuitMat);
  rUpper.position.set(0, -0.12, 0.06);
  rUpper.rotation.x = -0.45;
  const rFore = new THREE.Mesh(track(new THREE.CylinderGeometry(0.046, 0.038, 0.26, 12)), glossArmorMat);
  rFore.position.set(0.04, -0.18, 0.22);
  rFore.rotation.x = -1.15;
  rFore.rotation.y = 0.22;
  const rGlove = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 10, 8)), glossArmorMat);
  rGlove.position.set(0.07, -0.14, 0.34);
  const vaderCup = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.028, 0.055, 12)), porcelainMat);
  vaderCup.position.set(0.08, -0.11, 0.38);
  const vaderCoffee = new THREE.Mesh(track(new THREE.CircleGeometry(0.031, 10)), espressoMat);
  vaderCoffee.rotation.x = -Math.PI * 0.5;
  vaderCoffee.position.set(0.08, -0.083, 0.38);
  rightArmGroup.add(rUpper, rFore, rGlove, vaderCup, vaderCoffee);
  bodyPivot.add(rightArmGroup);

  return {
    id: 'vader',
    label: 'Dark Vador',
    group,
    bodyPivot,
    rightArm: rightArmGroup,
    baseY: 0,
    phase: 1.9,
    seated: true,
  };
}

function buildStrawHatCrewMember(
  track: <T extends { dispose(): void }>(d: T) => T,
  member: 'luffy' | 'zoro' | 'nami' | 'sanji' | 'usopp' | 'chopper',
  sharedTextures?: { skinBumpTex?: THREE.Texture; fabricTex?: THREE.Texture }
): CameoNpcRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const skinWarm = track(new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.56 }));
  const skinTan = track(new THREE.MeshStandardMaterial({ color: 0xd99f72, roughness: 0.6 }));
  const blackMat = track(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.78 }));
  const whiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }));

  if (member === 'chopper') {
    const furMat = track(new THREE.MeshStandardMaterial({ color: 0xb47b4e, roughness: 0.84 }));
    const pinkHatMat = track(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.74 }));
    const antlerMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3618, roughness: 0.85 }));
    const packMat = track(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.75 }));
    const hoofMat = track(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6 }));
    const eyeDark = track(new THREE.MeshBasicMaterial({ color: 0x0f172a }));

    const torso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.125, 0.145, 0.34, 14)), furMat);
    torso.position.y = 0.34;
    const pack = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.22, 0.1)), packMat);
    pack.position.set(0, 0.35, -0.14);

    const legLPivot = new THREE.Group();
    legLPivot.position.set(0.065, 0.2, 0);
    const legRPivot = new THREE.Group();
    legRPivot.position.set(-0.065, 0.2, 0);
    const armLPivot = new THREE.Group();
    armLPivot.position.set(0.14, 0.44, 0.02);
    const armRPivot = new THREE.Group();
    armRPivot.position.set(-0.14, 0.44, 0.02);

    [
      { side: 1, legP: legLPivot, armP: armLPivot },
      { side: -1, legP: legRPivot, armP: armRPivot },
    ].forEach(({ side, legP, armP }) => {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.046, 0.04, 0.18, 10)), furMat);
      leg.position.set(0, -0.09, 0);
      const hoof = new THREE.Mesh(track(new THREE.CylinderGeometry(0.044, 0.048, 0.05, 10)), hoofMat);
      hoof.position.set(0, -0.175, 0);
      legP.add(leg, hoof);

      const arm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.032, 0.2, 8)), furMat);
      arm.position.set(side * 0.02, -0.09, 0.02);
      arm.rotation.z = side * 0.28;
      armP.add(arm);

      const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 10, 8)), eyeDark);
      eye.position.set(side * 0.052, 0.59, 0.122);
      const gleam = new THREE.Mesh(track(new THREE.SphereGeometry(0.008, 6, 6)), whiteMat);
      gleam.position.set(side * 0.056, 0.6, 0.14);
      const ant = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.022, 0.17, 6)), antlerMat);
      ant.position.set(side * 0.16, 0.74, 0);
      ant.rotation.z = -side * 0.55;
      const prong = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.014, 0.08, 6)), antlerMat);
      prong.position.set(side * 0.21, 0.81, 0.02);
      prong.rotation.z = -side * 0.15;
      bodyPivot.add(legP, armP, eye, gleam, ant, prong);
    });
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.145, 16, 14)), furMat);
    head.position.set(0, 0.57, 0);
    const snout = new THREE.Mesh(track(new THREE.SphereGeometry(0.058, 12, 10)), skinWarm);
    snout.scale.set(1.15, 0.85, 1.0);
    snout.position.set(0, 0.535, 0.122);
    const blueNose = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.026, 10, 8)),
      track(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.32 }))
    );
    blueNose.position.set(0, 0.555, 0.168);
    const hatBrim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.245, 0.245, 0.03, 18)), pinkHatMat);
    hatBrim.position.y = 0.68;
    const hatTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.152, 0.22, 16)), pinkHatMat);
    hatTop.position.y = 0.8;
    const xBar1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.025, 0.02)), whiteMat);
    xBar1.position.set(0, 0.8, 0.148);
    xBar1.rotation.z = 0.78;
    const xBar2 = xBar1.clone();
    xBar2.rotation.z = -0.78;
    bodyPivot.add(torso, pack, head, snout, blueNose, hatBrim, hatTop, xBar1, xBar2);
    return {
      id: 'chopper',
      label: 'Tony Tony Chopper',
      group,
      bodyPivot,
      leftLeg: legLPivot,
      rightLeg: legRPivot,
      leftArm: armLPivot,
      rightArm: armRPivot,
      baseY: 0,
      phase: 2.1,
    };
  }

  const heightScale = member === 'luffy' ? 0.96 : member === 'nami' ? 0.95 : 1.03;
  group.scale.setScalar(heightScale);

  const shirtHex =
    member === 'luffy'
      ? 0xdc2626
      : member === 'zoro'
        ? 0x166534
        : member === 'nami'
          ? 0x0284c7
          : member === 'sanji'
            ? 0x111827
            : 0x65a30d;
  const pantsHex =
    member === 'luffy'
      ? 0x1d4ed8
      : member === 'zoro'
        ? 0x14532d
        : member === 'nami'
          ? 0x0f766e
          : member === 'sanji'
            ? 0x0f172a
            : 0x78350f;
  const hairHex =
    member === 'luffy'
      ? 0x111827
      : member === 'zoro'
        ? 0x16a34a
        : member === 'nami'
          ? 0xf97316
          : member === 'sanji'
            ? 0xfacc15
            : 0x1c1917;

  const coatMat = track(
    new THREE.MeshStandardMaterial({
      color: shirtHex,
      map: sharedTextures?.fabricTex ?? null,
      roughness: 0.78,
    })
  );
  const pantsMat = track(
    new THREE.MeshStandardMaterial({
      color: pantsHex,
      map: sharedTextures?.fabricTex ?? null,
      roughness: 0.82,
    })
  );
  const hairMat = track(new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.72 }));
  const headSkinMat = member === 'usopp' ? skinTan : skinWarm;
  const isFeminine = member === 'nami';
  const shoeMat = track(
    new THREE.MeshStandardMaterial({
      color: member === 'luffy' ? 0xd9a066 : 0x111827,
      roughness: 0.52,
    })
  );

  // Articulated anatomical human legs & arms
  const { makeLeg, makeArm } = buildArticulatedHumanLimbs(track, {
    pantsMat,
    coatMat,
    skinMat: headSkinMat,
    shoeMat,
    shorts: member === 'luffy',
    feminine: isFeminine,
  });
  const lLeg = makeLeg(isFeminine ? 0.092 : 0.1);
  const rLeg = makeLeg(isFeminine ? -0.092 : -0.1);
  bodyPivot.add(lLeg.leg, rLeg.leg);

  // Sculpted Lathe torso
  const torsoPts = isFeminine
    ? [
        new THREE.Vector2(0.165, 0.84),
        new THREE.Vector2(0.138, 1.01),
        new THREE.Vector2(0.178, 1.23),
        new THREE.Vector2(0.185, 1.34),
        new THREE.Vector2(0.105, 1.42),
      ]
    : [
        new THREE.Vector2(0.172, 0.84),
        new THREE.Vector2(0.158, 1.0),
        new THREE.Vector2(0.19, 1.22),
        new THREE.Vector2(0.205, 1.34),
        new THREE.Vector2(0.115, 1.42),
      ];
  const torsoGeo = track(new THREE.LatheGeometry(torsoPts, 20));
  torsoGeo.scale(isFeminine ? 1.04 : 1.06, 1, isFeminine ? 0.71 : 0.74);
  const torsoMesh = new THREE.Mesh(torsoGeo, coatMat);
  torsoMesh.castShadow = true;
  bodyPivot.add(torsoMesh);

  const lArm = makeArm(1, member === 'luffy' || member === 'nami');
  const rArm = makeArm(-1, member === 'luffy' || member === 'nami');
  lArm.arm.position.y = 1.37;
  rArm.arm.position.y = 1.37;
  bodyPivot.add(lArm.arm, rArm.arm);

  // Expressive Realistic Facial Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.56, 0.01);
  addRealisticHumanHead(headGroup, track, {
    skinMat: headSkinMat,
    hairMat,
    skinBumpTex: sharedTextures?.skinBumpTex,
    irisHex: member === 'nami' ? 0xb45309 : member === 'sanji' ? 0x2563eb : 0x1e293b,
    lipHex: isFeminine ? 0xc2615b : undefined,
    hairStyle:
      member === 'luffy'
        ? 'luffy_messy'
        : member === 'zoro'
          ? 'zoro_spiky'
          : member === 'nami'
            ? 'wavy_long'
            : member === 'sanji'
              ? 'sanji_sweep'
              : 'usopp_curls',
    smile: member === 'luffy' ? 0.8 : member === 'nami' ? 0.55 : 0.2,
    scarLeftEye: member === 'zoro',
    scarCheek: member === 'luffy',
    longNose: member === 'usopp',
    curlyBrow: member === 'sanji',
    freckles: member === 'usopp',
    makeup: isFeminine,
    feminine: isFeminine,
  });
  bodyPivot.add(headGroup);

  if (member === 'luffy') {
    const chestPatch = new THREE.Mesh(track(new THREE.BoxGeometry(0.135, 0.34, 0.04)), skinWarm);
    chestPatch.position.set(0, 1.15, 0.13);
    const xScarMat = track(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.75 }));
    const xs1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.014, 0.01)), xScarMat);
    xs1.position.set(0, 1.18, 0.152);
    xs1.rotation.z = 0.78;
    const xs2 = xs1.clone();
    xs2.rotation.z = -0.78;
    const sashMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 }));
    const sash = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.18, 0.075, 16)), sashMat);
    sash.scale.set(1.06, 1, 0.76);
    sash.position.y = 0.88;
    const strawMat = track(new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.72 }));
    const ribbonMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 }));
    const strawBrim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.29, 0.025, 22)), strawMat);
    strawBrim.position.set(0, 0.085, -0.01);
    strawBrim.rotation.x = -0.1;
    const strawCrown = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.13, 0.105, 18)), strawMat);
    strawCrown.position.set(0, 0.145, -0.01);
    strawCrown.rotation.x = -0.1;
    const strawBand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.133, 0.136, 0.032, 18)), ribbonMat);
    strawBand.position.set(0, 0.11, -0.01);
    strawBand.rotation.x = -0.1;
    headGroup.add(strawBrim, strawCrown, strawBand);
    bodyPivot.add(chestPatch, xs1, xs2, sash);
  } else if (member === 'zoro') {
    const haramakiMat = track(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.82 }));
    const sash = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.188, 0.14, 16)), haramakiMat);
    sash.scale.set(1.06, 1, 0.76);
    sash.position.y = 0.9;
    bodyPivot.add(sash);
    const goldTsuba = track(new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.25 }));
    [0, 0.12, -0.12].forEach((rotOff, kIdx) => {
      const scabbard = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.014, 0.78, 8)), blackMat);
      scabbard.rotation.x = -1.15 + rotOff;
      scabbard.position.set(0.21, 0.86 + kIdx * 0.04, -0.06);
      const tsuba = new THREE.Mesh(track(new THREE.CylinderGeometry(0.034, 0.034, 0.012, 10)), goldTsuba);
      tsuba.rotation.x = -1.15 + rotOff;
      tsuba.position.set(0.21, 0.99 + kIdx * 0.04, 0.27);
      bodyPivot.add(scabbard, tsuba);
    });
  } else if (member === 'nami') {
    const climatact = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 10)),
      track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.55, roughness: 0.3 }))
    );
    climatact.position.set(0, -0.25, 0.18);
    climatact.rotation.x = 0.35;
    rArm.elbowPivot.add(climatact);
  } else if (member === 'sanji') {
    const shirtV = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.24, 0.032)), whiteMat);
    shirtV.position.set(0, 1.25, 0.135);
    const tie = new THREE.Mesh(track(new THREE.BoxGeometry(0.025, 0.22, 0.018)), blackMat);
    tie.position.set(0, 1.24, 0.152);
    const tray = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.18, 0.16, 0.02, 16)),
      track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.22 }))
    );
    tray.position.set(0.04, -0.24, 0.14);
    const croissant = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.046, 0.018, 6, 10, Math.PI * 1.2)),
      track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 }))
    );
    croissant.rotation.x = Math.PI * 0.5;
    croissant.position.set(0.04, -0.21, 0.14);
    lArm.arm.rotation.x = -0.55;
    lArm.elbowPivot.rotation.x = -0.75;
    lArm.elbowPivot.add(tray, croissant);
    bodyPivot.add(shirtV, tie);
  } else if (member === 'usopp') {
    const goggleStrap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.118, 0.118, 0.028, 14)), blackMat);
    goggleStrap.position.y = 0.07;
    const brassGoggle = track(new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.75, roughness: 0.3 }));
    [-0.035, 0.035].forEach((gx) => {
      const lens = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 10)), brassGoggle);
      lens.rotation.x = Math.PI * 0.5;
      lens.position.set(gx, 0.075, 0.105);
      headGroup.add(lens);
    });
    headGroup.add(goggleStrap);
    const kabutoShaft = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.018, 0.018, 1.08, 8)),
      track(new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.72 }))
    );
    kabutoShaft.position.set(0, -0.22, 0.15);
    kabutoShaft.rotation.x = 0.3;
    rArm.elbowPivot.add(kabutoShaft);
  }

  const labelMap: Record<'luffy' | 'zoro' | 'nami' | 'sanji' | 'usopp', string> = {
    luffy: 'Monkey D. Luffy',
    zoro: 'Roronoa Zoro',
    nami: 'Nami',
    sanji: 'Sanji',
    usopp: 'Usopp',
  };

  return {
    id: member,
    label: labelMap[member],
    group,
    bodyPivot,
    headGroup,
    leftLeg: lLeg.leg,
    leftKnee: lLeg.kneePivot,
    rightLeg: rLeg.leg,
    rightKnee: rLeg.kneePivot,
    leftArm: lArm.arm,
    leftElbow: lArm.elbowPivot,
    rightArm: rArm.arm,
    rightElbow: rArm.elbowPivot,
    keepLeftArmPose: member === 'sanji',
    baseY: 0,
    phase: Math.random() * 6.28,
  };
}

export function buildParisScene(
  track: <T extends { dispose(): void }>(d: T) => T,
  maxAniso: number
): ParisSceneAssets {
  const interactiveHits: THREE.Object3D[] = [];
  const outdoorObstacles: BoxObstacle[] = [];
  const treeCanopies: { group: THREE.Group; phase: number }[] = [];

  const sharedSkinBumpTex = track(createHumanSkinBumpTexture());
  const sharedFabricWeaveTex = track(createFabricWeaveTexture(maxAniso));
  const plazaTex = track(createCobblePlazaTexture(maxAniso));
  const roadTex = track(createAsphaltAvenueTexture(maxAniso));
  const limestoneTex = track(createLimestoneTexture(maxAniso, false));
  limestoneTex.repeat.set(3, 3);
  const darkStoneTex = track(createLimestoneTexture(maxAniso, true));
  darkStoneTex.repeat.set(4, 4);

  const plazaMat = track(
    new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.68, metalness: 0.08 })
  );
  const roadMat = track(
    new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.62, metalness: 0.12 })
  );
  const sidewalkMat = track(
    new THREE.MeshStandardMaterial({ color: 0xbcb3a2, roughness: 0.84, metalness: 0.04 })
  );
  const limestoneMat = track(
    new THREE.MeshStandardMaterial({ map: limestoneTex, roughness: 0.72, metalness: 0.04 })
  );
  const darkStoneMat = track(
    new THREE.MeshStandardMaterial({ map: darkStoneTex, roughness: 0.9, metalness: 0.06 })
  );
  const deepCryptMat = track(
    new THREE.MeshStandardMaterial({ color: 0x161a24, roughness: 0.94, metalness: 0.08 })
  );
  const bronzeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.38, metalness: 0.84 })
  );
  const ironMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.84 })
  );
  const parisGreenMat = track(
    new THREE.MeshStandardMaterial({ color: 0x14533c, roughness: 0.42, metalness: 0.48 })
  );
  const oakMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.82, metalness: 0.08 })
  );
  const darkOakMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2c190d, roughness: 0.86, metalness: 0.06 })
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0x92400e,
      emissiveIntensity: 0.38,
      roughness: 0.24,
      metalness: 0.88,
    })
  );

  // =========================================================================
  // 1. OPEN 360° PARISIAN CITYSCAPE (Bright Sky, Open Boulevards, No Box Walls)
  // =========================================================================
  const outdoorsGroup = new THREE.Group();

  const skyTex = track(createCloudyParisSkyTexture());
  const skyDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(280, 32, 20)),
    track(new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }))
  );
  outdoorsGroup.add(skyDome);

  // Rich multi-layered drifting Parisian overcast cloud deck overhead (y = 58..108m)
  const cloudPuffTex = track(createCloudPuffTexture());
  const cloudGroup = new THREE.Group();
  const cloudMatA = track(
    new THREE.SpriteMaterial({ map: cloudPuffTex, color: 0xf8fafc, transparent: true, opacity: 0.86, depthWrite: false })
  );
  const cloudMatB = track(
    new THREE.SpriteMaterial({
      map: cloudPuffTex,
      color: 0xdbe3ec,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    })
  );
  const cloudMatC = track(
    new THREE.SpriteMaterial({
      map: cloudPuffTex,
      color: 0xb8c5d6,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  for (let i = 0; i < 84; i++) {
    const layer = i % 3;
    const a = (i / 84) * Math.PI * 2 + layer * 0.27;
    const rad = 16 + (i % 7) * 28;
    const cx = Math.cos(a) * rad;
    const cz = -34 + Math.sin(a) * rad;
    const cy = layer === 0 ? 58 + (i % 4) * 6 : layer === 1 ? 74 + (i % 5) * 6 : 92 + (i % 4) * 6;
    const mat = layer === 0 ? cloudMatC : layer === 1 ? cloudMatB : cloudMatA;
    const puff = new THREE.Sprite(mat);
    const s = 46 + (i % 5) * 16;
    puff.scale.set(s * 2.05, s * 0.9, 1);
    puff.position.set(cx, cy, cz);
    cloudGroup.add(puff);
  }
  outdoorsGroup.add(cloudGroup);

  // Light drifting Parisian morning mist wisps floating softly along avenues & Place de l'Étoile
  const outdoorMistTex = track(createHaloSpriteTexture('rgba(226, 232, 240, 0.16)', 'rgba(203, 213, 225, 0.04)'));
  const outdoorMistCount = 140;
  const outdoorMistPos = new Float32Array(outdoorMistCount * 3);
  for (let i = 0; i < outdoorMistCount; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const r = 12 + ((i * 37) % 105);
    outdoorMistPos[i * 3] = Math.cos(a) * r;
    outdoorMistPos[i * 3 + 1] = 0.75 + ((i * 19) % 45) * 0.1;
    outdoorMistPos[i * 3 + 2] = -20 + Math.sin(a) * r + (i % 3 === 0 ? 45 : 0);
  }
  const outdoorMistGeo = track(new THREE.BufferGeometry());
  outdoorMistGeo.setAttribute('position', new THREE.BufferAttribute(outdoorMistPos, 3));
  const outdoorMistMat = track(
    new THREE.PointsMaterial({
      map: outdoorMistTex,
      size: 7.5,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  const outdoorMistPoints = new THREE.Points(outdoorMistGeo, outdoorMistMat);
  outdoorsGroup.add(outdoorMistPoints);

  const flameTex = track(createRealisticFlameTexture(false));
  const flameCoreTex = track(createRealisticFlameTexture(true));
  const flameHaloTex = track(createHaloSpriteTexture('rgba(255, 220, 110, 0.88)', 'rgba(249, 115, 22, 0.36)'));

  const parkMat = track(new THREE.MeshStandardMaterial({ color: 0x3b5239, roughness: 0.94 }));
  // Split ground apron cleanly around BOTH:
  // 1) Metro stairwell cutout (x = 10.4..14.35, z = 13.65..16.35)
  // 2) Arc de Triomphe stairwell cutout (x = 5.80..14.0, z = -35.25..-32.75)
  [
    { x: -112.1, z: -20, w: 235.8, d: 460 }, // West of both cutouts (x = -230 .. +5.80)
    { x: 8.1, z: -147.625, w: 4.6, d: 224.75 }, // North of Arc cutout (x = 5.80..10.4, z = -260..-35.25)
    { x: 8.1, z: 88.625, w: 4.6, d: 242.75 }, // South of Arc cutout (x = 5.80..10.4, z = -32.75..+210)
    { x: 12.2, z: -147.625, w: 3.6, d: 224.75 }, // Strip between x=10.4..14.0 North of Arc (-260..-35.25)
    { x: 12.2, z: -9.55, w: 3.6, d: 46.4 }, // Strip between Arc (-32.75) & Metro (+13.65)
    { x: 12.375, z: 113.175, w: 3.95, d: 193.65 }, // Strip South of Metro (x=10.4..14.35, z=16.35..210)
    { x: 14.175, z: -18.175, w: 0.35, d: 63.65 }, // Thin strip x=14.0..14.35 North of Metro
    { x: 122.175, z: -20, w: 215.65, d: 460 }, // East of both cutouts (x = +14.35 .. +230)
  ].forEach((ga) => {
    const patch = new THREE.Mesh(track(new THREE.PlaneGeometry(ga.w, ga.d)), parkMat);
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(ga.x, -0.05, ga.z);
    patch.receiveShadow = true;
    outdoorsGroup.add(patch);
  });

  // Eiffel Tower coordinates placed in open Champ-de-Mars park down SW avenue
  const eiffelAxisAngle = -Math.PI * 0.65;
  const eDirX = Math.cos(eiffelAxisAngle);
  const eDirZ = Math.sin(eiffelAxisAngle);
  const ePerpX = -eDirZ;
  const ePerpZ = eDirX;
  const eiffelDist = 112;
  const eiffelX = eDirX * eiffelDist;
  const eiffelZ = -34 + eDirZ * eiffelDist;
  const isNearEiffel = (px: number, pz: number, clearance = 35) =>
    Math.hypot(px - eiffelX, pz - eiffelZ) < clearance;

  // Distant Paris Skyline Haussmann Silhouettes (r = 152..180m) — guarded so NONE sit on avenue vistas!
  const skylineMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc2b7a3, roughness: 0.82, metalness: 0.05 })
  );
  const skylineRoofMat = track(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.62, metalness: 0.25 })
  );

  // Clean Radiating Étoile Avenues (fan out North, East & West so NONE ever slice across Champs-Élysées or Cross-Streets!)
  const radAvenueAngles = [
    Math.PI * 0.5, // +Z Champs-Élysées
    0.0, // +X Avenue de Friedland
    Math.PI, // -X Avenue de la Grande Armée
    -Math.PI * 0.26, // NE Avenue Hoche
    -Math.PI * 0.5, // -Z Avenue de Wagram
    eiffelAxisAngle, // SW-NW Avenue d'Iéna -> Tour Eiffel
    -Math.PI * 0.84, // NW Avenue Foch
  ];

  // Single Source-of-Truth Roadway + Sidewalk + Vista Corridor Overlap Guard
  // Guarantees ZERO Haussmann or skyline buildings EVER sit on ANY roadway, sidewalk, or vista!
  const crossStreetCenters = [40, 80];
  const sideStreetX = [-62, 62];
  const pointHitsAnyCorridor = (px: number, pz: number, margin = 0.55): boolean => {
    // 1. Place de l'Étoile Plaza + Perimeter Sidewalk Ring
    if (Math.hypot(px, pz + 34) < 42.6 + margin) return true;
    // 2. Champs-Élysées (roadway x=-8..8, sidewalks x=-16.5..16.5, open vista to skyline)
    if (Math.abs(px) < 16.5 + margin && pz > -36 && pz < 220) return true;
    // 3. Cross-Streets at z=40 & z=80 (roadway ±4.8, sidewalks ±7.2, wider vista clearance at skyline)
    for (const csZ of crossStreetCenters) {
      const w = Math.abs(px) > 115 ? 8.6 : 7.4;
      if (Math.abs(pz - csZ) < w + margin && Math.abs(px) < 220) return true;
    }
    // 4. Parallel N-S Parisian Side-Streets at x = ±62 (connecting z=-34 Friedland/Grande Armée -> z=116, clear to skyline!)
    for (const sx of sideStreetX) {
      const w = pz > 118 ? 8.6 : 7.4;
      if (Math.abs(px - sx) < w + margin && pz > -38 && pz < 220) return true;
    }
    // 5. Radiating Boulevards from Place de l'Étoile (roadway ±7.5, sidewalks ±14.8, open vista to skyline)
    for (const ra of radAvenueAngles) {
      if (Math.abs(ra - Math.PI * 0.5) < 0.05) continue;
      const dx = Math.cos(ra);
      const dz = Math.sin(ra);
      const relX = px;
      const relZ = pz + 34;
      const along = relX * dx + relZ * dz;
      const perp = Math.abs(-relX * dz + relZ * dx);
      if (along > 26 && along < 220 && perp < 15.0 + margin) return true;
    }
    // 6. Champ-de-Mars / Tour Eiffel Promenade
    if (isNearEiffel(px, pz, 35.0)) return true;
    return false;
  };

  const footprintHitsRoad = (cx: number, cz: number, width: number, depth: number, rotY: number): boolean => {
    const hw = width * 0.5;
    const hdBack = depth * 0.5;
    const hdFront = depth * 0.5 + 1.8; // include bistro awning & balcony projection (+Z)
    const c = Math.cos(rotY);
    const s = Math.sin(rotY);
    for (let ix = -3; ix <= 3; ix++) {
      for (let iz = -3; iz <= 3; iz++) {
        const lx = (ix / 3) * hw;
        const t = (iz + 3) / 6;
        const lz = THREE.MathUtils.lerp(-hdBack, hdFront, t);
        const wx = cx + lx * c + lz * s;
        const wz = cz - lx * s + lz * c;
        if (pointHitsAnyCorridor(wx, wz, 0.55)) return true;
      }
    }
    return false;
  };

  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const rad = 154 + (i % 4) * 9;
    const bx = Math.cos(a) * rad;
    const bz = -34 + Math.sin(a) * rad;
    const rotY = -a + Math.PI / 2;
    if (footprintHitsRoad(bx, bz, 16.5, 11.5, rotY)) continue;
    const bh = 14.5 + (i % 4) * 3.0;
    const hGroup = new THREE.Group();
    const block = new THREE.Mesh(track(new THREE.BoxGeometry(16.5, bh, 11.5)), skylineMat);
    block.position.y = bh / 2 - 0.5;
    const mansard = new THREE.Mesh(track(new THREE.CylinderGeometry(6.8, 10.2, 3.2, 4)), skylineRoofMat);
    mansard.rotation.y = Math.PI / 4;
    mansard.scale.set(1.15, 1, 0.78);
    mansard.position.y = bh + 1.0;
    hGroup.add(block, mansard);
    hGroup.position.set(bx, 0, bz);
    hGroup.rotation.y = rotY;
    outdoorsGroup.add(hGroup);
  }

  // Champs-Élysées Avenue extending openly South down toward Concorde (z = -24..+128)
  const road = new THREE.Mesh(track(new THREE.PlaneGeometry(16.0, 152)), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.008, 52);
  road.receiveShadow = true;
  outdoorsGroup.add(road);

  // Two Intersecting Parisian Cross-Streets (z=40 & z=80) + Two Parallel N-S Side-Streets (x=-62 & x=+62)
  crossStreetCenters.forEach((csZ) => {
    [-1, 1].forEach((side) => {
      const armRoad = new THREE.Mesh(track(new THREE.PlaneGeometry(102, 9.6)), roadMat);
      armRoad.rotation.x = -Math.PI / 2;
      armRoad.position.set(side * 59, 0.007, csZ);
      armRoad.receiveShadow = true;
      outdoorsGroup.add(armRoad);

      [-1, 1].forEach((sz) => {
        // Sidewalk between Champs-Élysées (|x|=16.5) and Side-Street (|x|=54.8) + outside Side-Street (|x|=69.2..110)
        const swInner = new THREE.Mesh(track(new THREE.BoxGeometry(38.3, 0.16, 2.4)), sidewalkMat);
        swInner.position.set(side * 35.65, 0.06, csZ + sz * 6.0);
        swInner.receiveShadow = true;
        const swOuter = new THREE.Mesh(track(new THREE.BoxGeometry(40.8, 0.16, 2.4)), sidewalkMat);
        swOuter.position.set(side * 89.6, 0.06, csZ + sz * 6.0);
        swOuter.receiveShadow = true;
        outdoorsGroup.add(swInner, swOuter);
      });
    });
  });

  // N-S Secondary Streets at x = ±62 connecting Friedland/Grande Armée (z=-34) through z=40 & z=80 down to z=116
  sideStreetX.forEach((sx) => {
    const ssRoad = new THREE.Mesh(track(new THREE.PlaneGeometry(9.6, 150)), roadMat);
    ssRoad.rotation.x = -Math.PI / 2;
    ssRoad.position.set(sx, 0.0085, 41);
    ssRoad.receiveShadow = true;
    outdoorsGroup.add(ssRoad);

    [-1, 1].forEach((side) => {
      [
        { z: 6.4, len: 52.8 }, // -20 .. 32.8 (cleanly south of Friedland sidewalk z=-20)
        { z: 60.0, len: 25.6 }, // 47.2 .. 72.8
        { z: 101.6, len: 28.8 }, // 87.2 .. 116.0
      ].forEach((seg) => {
        const sw = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.16, seg.len)), sidewalkMat);
        sw.position.set(sx + side * 6.0, 0.06, seg.z);
        sw.receiveShadow = true;
        outdoorsGroup.add(sw);
      });
    });
  });

  // Raised Champs-Élysées Sidewalks (x = ±8.0 .. ±16.5), notched cleanly around Cross-Streets & Metro Stairwell!
  [
    { z: 5.4, len: 58.8 }, // -24 .. 34.8
    { z: 60.0, len: 29.2 }, // 45.4 .. 74.6
    { z: 102.4, len: 34.4 }, // 85.2 .. 119.6
  ].forEach((seg) => {
    const sw = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 0.16, seg.len)), sidewalkMat);
    sw.position.set(-12.2, 0.06, seg.z);
    sw.receiveShadow = true;
    outdoorsGroup.add(sw);
  });

  [
    { x: 12.2, z: -5.175, w: 8.6, len: 37.65 }, // -24 .. 13.65
    { x: 12.2, z: 25.575, w: 8.6, len: 18.45 }, // 16.35 .. 34.8
    { x: 9.2, z: 15.0, w: 2.6, len: 2.7 }, // West lip of Metro stairwell
    { x: 15.425, z: 15.0, w: 2.15, len: 2.7 }, // East lip of Metro stairwell
    { x: 12.2, z: 60.0, w: 8.6, len: 29.2 }, // 45.4 .. 74.6
    { x: 12.2, z: 102.4, w: 8.6, len: 34.4 }, // 85.2 .. 119.6
  ].forEach((seg) => {
    const sw = new THREE.Mesh(track(new THREE.BoxGeometry(seg.w, 0.16, seg.len)), sidewalkMat);
    sw.position.set(seg.x, 0.06, seg.z);
    sw.receiveShadow = true;
    outdoorsGroup.add(sw);
  });

  // Crosswalk stripes on Champs-Élysées, cross-streets & side-streets (including T-junctions at z=-34)
  const stripeMat = track(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  [-21.5, 8.0, 33.2, 46.8, 73.2, 86.8].forEach((cz) => {
    for (let sx = -6.2; sx <= 6.2; sx += 1.55) {
      const st = new THREE.Mesh(track(new THREE.PlaneGeometry(0.75, 3.0)), stripeMat);
      st.rotation.x = -Math.PI / 2;
      st.position.set(sx, 0.016, cz);
      outdoorsGroup.add(st);
    }
  });
  crossStreetCenters.forEach((csZ) => {
    [-9.5, 9.5, -55.8, -68.2, 55.8, 68.2, -98, 98].forEach((cx) => {
      for (let sz = -3.4; sz <= 3.4; sz += 1.35) {
        const st = new THREE.Mesh(track(new THREE.PlaneGeometry(2.4, 0.62)), stripeMat);
        st.rotation.x = -Math.PI / 2;
        st.position.set(cx, 0.016, csZ + sz);
        outdoorsGroup.add(st);
      }
    });
  });
  sideStreetX.forEach((sx) => {
    [-25.0, 33.2, 46.8, 73.2, 86.8].forEach((cz) => {
      for (let ox = -3.4; ox <= 3.4; ox += 1.35) {
        const st = new THREE.Mesh(track(new THREE.PlaneGeometry(0.62, 2.4)), stripeMat);
        st.rotation.x = -Math.PI / 2;
        st.position.set(sx + ox, 0.016, cz);
        outdoorsGroup.add(st);
      }
    });
  });

  // Place Charles de Gaulle Circular Cobble Plaza WITH Stairwell Cutout (x=5.80..14.0, z=-35.25..-32.75)
  // Plus toggleable cobble cover slab outside East Pier (x=7.75..14.0) so outdoors plaza looks 100% seamless!
  const plazaShape = new THREE.Shape();
  plazaShape.absarc(0, 0, 37, 0, Math.PI * 2, false);
  const arcStairHole = new THREE.Path();
  arcStairHole.moveTo(5.8, -1.25);
  arcStairHole.lineTo(14.0, -1.25);
  arcStairHole.lineTo(14.0, 1.25);
  arcStairHole.lineTo(5.8, 1.25);
  arcStairHole.closePath();
  plazaShape.holes.push(arcStairHole);
  const plazaGeo = track(new THREE.ShapeGeometry(plazaShape, 48));
  const pPos = plazaGeo.attributes.position as THREE.BufferAttribute;
  const pUv = plazaGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pPos.count; i++) {
    const sx = pPos.getX(i);
    const sy = pPos.getY(i);
    pUv.setXY(i, (sx + 37) / 74, (sy + 37) / 74);
  }
  pUv.needsUpdate = true;
  plazaGeo.rotateX(-Math.PI / 2);
  const plaza = new THREE.Mesh(plazaGeo, plazaMat);
  plaza.position.set(0, -0.004, -34);
  plaza.receiveShadow = true;
  outdoorsGroup.add(plaza);

  const arcPlazaCoverGeo = track(new THREE.PlaneGeometry(6.4, 2.6));
  const acUv = arcPlazaCoverGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < acUv.count; i++) {
    const u = acUv.getX(i);
    const v = acUv.getY(i);
    acUv.setXY(i, (7.7 + u * 6.4 + 37) / 74, (-1.3 + v * 2.6 + 37) / 74);
  }
  acUv.needsUpdate = true;
  arcPlazaCoverGeo.rotateX(-Math.PI / 2);
  const arcPlazaCoverMesh = new THREE.Mesh(arcPlazaCoverGeo, plazaMat);
  arcPlazaCoverMesh.position.set(10.9, -0.004, -34);
  arcPlazaCoverMesh.receiveShadow = true;
  outdoorsGroup.add(arcPlazaCoverMesh);

  const starRingMat = track(new THREE.MeshStandardMaterial({ color: 0x8f8778, roughness: 0.78 }));
  const innerStarDisc = new THREE.Mesh(track(new THREE.RingGeometry(11.4, 12.8, 48)), starRingMat);
  innerStarDisc.rotation.x = -Math.PI / 2;
  innerStarDisc.position.set(0, 0.012, -34);
  const outerEtoileSidewalk = new THREE.Mesh(track(new THREE.RingGeometry(36.0, 42.5, 56)), sidewalkMat);
  outerEtoileSidewalk.rotation.x = -Math.PI / 2;
  outerEtoileSidewalk.position.set(0, 0.035, -34);
  outerEtoileSidewalk.receiveShadow = true;
  outdoorsGroup.add(innerStarDisc, outerEtoileSidewalk);

  // Open Radiating Avenues from Place de l'Étoile (all clean, zero overlap with cross-streets!)
  radAvenueAngles.forEach((a) => {
    if (Math.abs(a - Math.PI * 0.5) < 0.05) return; // Champs-Élysées already built
    const dirX = Math.cos(a);
    const dirZ = Math.sin(a);
    const perpX = -dirZ;
    const perpZ = dirX;
    const isEiffelAve = Math.abs(a - eiffelAxisAngle) < 0.02;
    const len = isEiffelAve ? 72 : 84;
    const midDist = isEiffelAve ? 58 : 72;
    const ave = new THREE.Mesh(track(new THREE.PlaneGeometry(15.0, len)), roadMat);
    ave.rotation.x = -Math.PI / 2;
    ave.rotation.z = -a + Math.PI / 2;
    ave.position.set(dirX * midDist, 0.006, -34 + dirZ * midDist);
    ave.receiveShadow = true;
    outdoorsGroup.add(ave);

    [-1, 1].forEach((side) => {
      const aveSw = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.15, len)), sidewalkMat);
      aveSw.rotation.y = -a + Math.PI / 2;
      aveSw.position.set(dirX * midDist + perpX * side * 10.9, 0.055, -34 + dirZ * midDist + perpZ * side * 10.9);
      aveSw.receiveShadow = true;
      outdoorsGroup.add(aveSw);
    });
  });

  // Open Champ-de-Mars Park Lawn & Stone Promenade around Eiffel Tower
  const champMarsLawn = new THREE.Mesh(
    track(new THREE.CircleGeometry(33, 48)),
    track(new THREE.MeshStandardMaterial({ color: 0x3b633d, roughness: 0.92 }))
  );
  champMarsLawn.rotation.x = -Math.PI / 2;
  champMarsLawn.position.set(eiffelX, 0.003, eiffelZ);
  champMarsLawn.receiveShadow = true;
  const eiffelPromenade = new THREE.Mesh(track(new THREE.CircleGeometry(19, 48)), sidewalkMat);
  eiffelPromenade.rotation.x = -Math.PI / 2;
  eiffelPromenade.position.set(eiffelX, 0.01, eiffelZ);
  eiffelPromenade.receiveShadow = true;
  outdoorsGroup.add(champMarsLawn, eiffelPromenade);

  // Shared Haussmann Materials
  const mansardMat = track(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.35 })
  );
  const chimneyMat = track(new THREE.MeshStandardMaterial({ color: 0x9a5b3b, roughness: 0.8 }));
  const facadeTexA = track(createHaussmannTexture(0, maxAniso));
  const facadeTexB = track(createHaussmannTexture(1, maxAniso));
  const facadeTexC = track(createHaussmannTexture(2, maxAniso));
  const facadeMatA = track(new THREE.MeshStandardMaterial({ map: facadeTexA, roughness: 0.7 }));
  const facadeMatB = track(new THREE.MeshStandardMaterial({ map: facadeTexB, roughness: 0.7 }));
  const facadeMatC = track(new THREE.MeshStandardMaterial({ map: facadeTexC, roughness: 0.7 }));
  const awningMatRed = track(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.68 }));
  const awningMatNavy = track(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.68 }));
  const bistroTableMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }));

  const addCheckedBuilding = (cfg: {
    bx: number;
    bz: number;
    rotY: number;
    width: number;
    height: number;
    depth: number;
    facadeMat: THREE.Material;
    awningMat: THREE.Material;
    withCafe?: boolean;
    addCollision?: boolean;
  }) => {
    if (footprintHitsRoad(cfg.bx, cfg.bz, cfg.width, cfg.depth, cfg.rotY)) return;
    const bldg = buildHaussmannBlock({
      track,
      facadeMat: cfg.facadeMat,
      limestoneMat,
      mansardMat,
      ironMat,
      chimneyMat,
      awningMat: cfg.awningMat,
      bistroTableMat,
      width: cfg.width,
      height: cfg.height,
      depth: cfg.depth,
      withCafe: cfg.withCafe,
    });
    bldg.position.set(cfg.bx, 0, cfg.bz);
    bldg.rotation.y = cfg.rotY;
    outdoorsGroup.add(bldg);
    if (cfg.addCollision !== false) {
      const c = Math.abs(Math.cos(cfg.rotY));
      const s = Math.abs(Math.sin(cfg.rotY));
      const rx = (cfg.width * c + cfg.depth * s) * 0.5;
      const rz = (cfg.width * s + cfg.depth * c) * 0.5;
      outdoorObstacles.push({
        minX: cfg.bx - rx,
        maxX: cfg.bx + rx,
        minZ: cfg.bz - rz,
        maxZ: cfg.bz + rz,
      });
    }
  };

  // 1) Continuous Block-by-Block Haussmann Buildings Lining Champs-Élysées Sidewalks (|x| = 16.5..29.5)
  [-1, 1].forEach((side) => {
    const champsZSlots = [21.8, 54.4, 65.6, 94.5, 108.0];
    champsZSlots.forEach((bz, idx) => {
      addCheckedBuilding({
        bx: side * 24.4,
        bz,
        rotY: side > 0 ? -Math.PI / 2 : Math.PI / 2,
        width: 11.4,
        height: 16.6 + (idx % 3) * 1.1,
        depth: 10.2,
        facadeMat: (idx + (side > 0 ? 1 : 0)) % 3 === 0 ? facadeMatA : idx % 2 === 0 ? facadeMatB : facadeMatC,
        awningMat: idx % 2 === 0 ? awningMatRed : awningMatNavy,
        withCafe: idx === 0 || idx === 2 || idx === 4,
      });
    });

    // 2) Haussmann Facades Flush Along Both Sides of Cross-Streets (z=40 & z=80)!
    crossStreetCenters.forEach((csZ, sIdx) => {
      [-1, 1].forEach((sz) => {
        [35.0, 47.8, 77.0, 90.2].forEach((ax, aIdx) => {
          addCheckedBuilding({
            bx: side * ax,
            bz: csZ + sz * 15.0,
            rotY: sz < 0 ? 0 : Math.PI,
            width: 12.0,
            height: 16.4 + ((aIdx + sIdx) % 2) * 1.5,
            depth: 10.0,
            facadeMat: (aIdx + sIdx + (side > 0 ? 1 : 0)) % 3 === 0 ? facadeMatA : aIdx % 2 === 0 ? facadeMatB : facadeMatC,
            awningMat: aIdx % 2 === 0 ? awningMatNavy : awningMatRed,
            withCafe: aIdx === 0 && sz < 0,
          });
        });
      });
    });

    // 2b) Haussmann Facades Lining Both Sides of Secondary N-S Streets (x = ±62 -> building centers at ±47.2 & ±76.8)
    [
      { xOff: 47.2, rot: Math.PI / 2 },
      { xOff: 76.8, rot: -Math.PI / 2 },
    ].forEach((col, cIdx) => {
      [-11.8, 2.0, 18.0, 54.5, 65.5, 95.0, 108.5].forEach((bz, zIdx) => {
        addCheckedBuilding({
          bx: side * col.xOff,
          bz,
          rotY: side > 0 ? col.rot : -col.rot,
          width: 12.2,
          height: 16.0 + ((zIdx + cIdx) % 3) * 1.2,
          depth: 9.8,
          facadeMat: (zIdx + cIdx + (side > 0 ? 1 : 0)) % 3 === 0 ? facadeMatC : zIdx % 2 === 0 ? facadeMatA : facadeMatB,
          awningMat: (zIdx + cIdx) % 2 === 0 ? awningMatRed : awningMatNavy,
          withCafe: zIdx === 2 || zIdx === 4,
        });
      });
    });
  });

  // 3) Place de l'Étoile Ring & Flush Haussmann Facades Behind Roundabout Sidewalk (never blocking side streets!)
  [
    { rad: 50.8, count: 18, withCafe: true, addCol: true },
    { rad: 74.0, count: 24, withCafe: false, addCol: false },
  ].forEach((ring) => {
    for (let i = 0; i < ring.count; i++) {
      const a = (i / ring.count) * Math.PI * 2;
      const cx = Math.cos(a) * ring.rad;
      const cz = -34 + Math.sin(a) * ring.rad;
      addCheckedBuilding({
        bx: cx,
        bz: cz,
        rotY: Math.atan2(-cx, -34 - cz),
        width: 13.0,
        height: 16.8 + (i % 3) * 1.4,
        depth: 10.0,
        facadeMat: i % 3 === 0 ? facadeMatA : i % 3 === 1 ? facadeMatB : facadeMatC,
        awningMat: i % 2 === 0 ? awningMatRed : awningMatNavy,
        withCafe: ring.withCafe,
        addCollision: ring.addCol,
      });
    }
  });

  // 4) Flush Contiguous Haussmann Blocks Lining ALL Radiating Avenues Right Along Their Sidewalks!
  radAvenueAngles.forEach((a) => {
    if (Math.abs(a - Math.PI * 0.5) < 0.05) return;
    const dirX = Math.cos(a);
    const dirZ = Math.sin(a);
    const perpX = -dirZ;
    const perpZ = dirX;
    const isEiffelAve = Math.abs(a - eiffelAxisAngle) < 0.02;
    const dists = isEiffelAve ? [52, 66] : [48, 78, 92, 106];
    dists.forEach((dist, idx) => {
      [-1, 1].forEach((side) => {
        const bx = dirX * dist + perpX * side * 22.6;
        const bz = -34 + dirZ * dist + perpZ * side * 22.6;
        addCheckedBuilding({
          bx,
          bz,
          rotY: Math.atan2(-side * perpX, -side * perpZ),
          width: 13.0,
          height: 16.6 + (idx % 2) * 1.2,
          depth: 10.0,
          facadeMat: (idx + (side > 0 ? 1 : 0)) % 2 === 0 ? facadeMatB : facadeMatC,
          awningMat: idx % 2 === 0 ? awningMatNavy : awningMatRed,
          withCafe: idx === 0,
        });
      });
    });
  });

  // Parisian Streetlamps (with warm glow halos), Chestnut Trees, Cross-Street Lamps & Vintage Cars
  const haloTex = track(createHaloSpriteTexture('rgba(254, 240, 138, 0.72)', 'rgba(251, 191, 36, 0.25)'));
  const haloMat = track(
    new THREE.SpriteMaterial({ map: haloTex, transparent: true, opacity: 0.55, depthWrite: false })
  );
  const lampGlobeMat = track(new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
  const barkTex = createPlaneTreeBarkTextures(maxAniso);
  track(barkTex.map);
  track(barkTex.bumpMap);
  const barkMat = track(
    new THREE.MeshStandardMaterial({
      map: barkTex.map,
      bumpMap: barkTex.bumpMap,
      bumpScale: 0.055,
      roughness: 0.86,
      metalness: 0.02,
    })
  );
  const soilMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2c1e, roughness: 0.96, metalness: 0.0 }));
  const leafClusterTex = track(createChestnutLeafClusterTexture(maxAniso));
  const leafCardMats = [0xf6fbe8, 0xddf0c2, 0xbcd896].map((tint, ti) =>
    track(
      new THREE.MeshStandardMaterial({
        map: leafClusterTex,
        color: tint,
        alphaTest: 0.38,
        side: THREE.DoubleSide,
        roughness: 0.72,
        metalness: 0.02,
        emissive: ti === 0 ? 0x26440a : 0x162b06,
        emissiveIntensity: ti === 0 ? 0.18 : 0.09,
      })
    )
  );
  const innerCanopyMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38661e,
      roughness: 0.88,
      metalness: 0.01,
    })
  );

  // Shared ornate grate & stately plane-tree flared root collar geometries
  const grateRingGeo = track(new THREE.RingGeometry(0.48, 1.04, 18));
  grateRingGeo.rotateX(-Math.PI / 2);
  const grateRimGeo = track(new THREE.TorusGeometry(1.03, 0.032, 6, 20));
  grateRimGeo.rotateX(Math.PI / 2);
  const soilDiscGeo = track(new THREE.CylinderGeometry(1.0, 1.0, 0.04, 16));
  const grateBarGeo = track(new THREE.BoxGeometry(2.04, 0.022, 0.04));

  const rootCollarGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.56, 0.0),
        new THREE.Vector2(0.42, 0.18),
        new THREE.Vector2(0.32, 0.48),
        new THREE.Vector2(0.28, 0.92),
      ],
      14
    )
  );

  // Broad feathered palmate leaf sprig cards that form a dense canopy hiding all upper branch tips
  const leafSprigGeo = track(new THREE.PlaneGeometry(2.55, 2.55, 2, 2));
  {
    const pos = leafSprigGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const dist = Math.hypot(vx, vy);
      pos.setZ(i, 0.3 - dist * 0.22);
    }
    pos.needsUpdate = true;
    leafSprigGeo.computeVertexNormals();
  }

  // Organic dappled upper crown cores (enveloping upper branch ends cleanly inside the leaf dome)
  const innerFoliageGeo = track(new THREE.IcosahedronGeometry(0.95, 1));
  {
    const pos = innerFoliageGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const jitter = 0.84 + 0.26 * Math.sin(vx * 3.9 + vy * 5.3 + vz * 2.7);
      pos.setXYZ(i, vx * jitter, vy * (jitter * 0.78), vz * jitter);
    }
    pos.needsUpdate = true;
    innerFoliageGeo.computeVertexNormals();
  }

  // 3 tall stately V/Y-forked Parisian plane-tree structural templates
  // Trunk forks around y = 4.35..4.65m; all bough & twig tips terminate strictly inside the leaf dome (y <= 8.45m, r <= 2.15m)
  const treeBranchTemplates: {
    trunkGeo: THREE.BufferGeometry;
    boughs: THREE.BufferGeometry[];
  }[] = [0, 1, 2].map((v) => {
    const leanX = v === 0 ? 0.22 : v === 1 ? 0.16 : 0.25;
    const leanZ = v === 0 ? -0.09 : v === 1 ? 0.12 : -0.07;
    const forkY = 4.35 + v * 0.14;
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.45, 0),
      new THREE.Vector3(leanX * 0.25, 1.85, leanZ * 0.25),
      new THREE.Vector3(leanX * 0.65, 3.2, leanZ * 0.6),
      new THREE.Vector3(leanX, forkY, leanZ),
    ]);
    const trunkGeo = track(new THREE.TubeGeometry(trunkCurve, 14, 0.26, 10, false));

    const boughs: THREE.BufferGeometry[] = [];
    // Steep V-shaped ascending limbs terminating well inside the leaf canopy (r <= 2.1m, hTop <= 8.2m)
    const branchSpecs = [
      { ang: 0.05 + (v - 1) * 0.15, h0: forkY - 0.15, rOut: 2.12, hTop: 7.45, rad: 0.145 },
      { ang: 0.98 + v * 0.16, h0: forkY - 0.05, rOut: 1.82, hTop: 7.85, rad: 0.13 },
      { ang: -0.92 + v * 0.14, h0: forkY - 0.08, rOut: 1.86, hTop: 7.75, rad: 0.128 },
      { ang: 2.32 + v * 0.18, h0: forkY + 0.06, rOut: 1.68, hTop: 7.95, rad: 0.12 },
      { ang: -2.42 + v * 0.16, h0: forkY + 0.1, rOut: 1.62, hTop: 8.1, rad: 0.115 },
      { ang: 0.3 - v * 0.18, h0: forkY + 0.28, rOut: 0.85, hTop: 8.35, rad: 0.1 },
    ];
    branchSpecs.forEach((bs, bi) => {
      const ca = Math.cos(bs.ang);
      const sa = Math.sin(bs.ang);
      const midR = bs.rOut * 0.48;
      const midY = THREE.MathUtils.lerp(bs.h0, bs.hTop, 0.54);
      const bCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(leanX + ca * 0.05, bs.h0, leanZ + sa * 0.05),
        new THREE.Vector3(leanX * 0.8 + ca * midR, midY, leanZ * 0.8 + sa * midR),
        new THREE.Vector3(leanX * 0.45 + ca * bs.rOut, bs.hTop, leanZ * 0.45 + sa * bs.rOut),
      ]);
      boughs.push(track(new THREE.TubeGeometry(bCurve, 10, bs.rad, 7, false)));

      // Inner secondary fork staying tucked inside the leaf envelope (never extending beyond leaves)
      const subAng = bs.ang + (bi % 2 === 0 ? 0.52 : -0.52);
      const subR = Math.min(2.05, midR + 0.88);
      const subCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(leanX * 0.8 + ca * midR, midY, leanZ * 0.8 + sa * midR),
        new THREE.Vector3(
          leanX * 0.45 + ca * midR * 0.7 + Math.cos(subAng) * (subR * 0.65),
          bs.hTop - 0.12,
          leanZ * 0.45 + sa * midR * 0.7 + Math.sin(subAng) * (subR * 0.65)
        ),
      ]);
      boughs.push(track(new THREE.TubeGeometry(subCurve, 6, bs.rad * 0.54, 6, false)));
    });
    return { trunkGeo, boughs };
  });

  // High lush palmate foliage vault completely enveloping all branch tips (y_canopy = 1.5 .. 4.75 -> world y = 6.2 .. 9.45m)
  const sprigLayouts: { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number; m: number }[] = [];
  for (let i = 0; i < 38; i++) {
    const ring = i < 16 ? 0 : i < 28 ? 1 : 2;
    const ang = (i * 2.39996) % (Math.PI * 2);
    const rad = ring === 0 ? 2.15 + (i % 3) * 0.34 : ring === 1 ? 1.45 + (i % 3) * 0.28 : 0.45 + (i % 2) * 0.38;
    const cy = ring === 0 ? 1.65 + (i % 4) * 0.38 : ring === 1 ? 3.0 + (i % 3) * 0.38 : 4.15 + (i % 3) * 0.28;
    sprigLayouts.push({
      x: 0.35 + Math.cos(ang) * rad,
      y: cy,
      z: Math.sin(ang) * rad,
      rx: -Math.PI * 0.34 + ((i * 7) % 5) * 0.13,
      ry: ang + ((i % 3) - 1) * 0.5,
      rz: ((i % 5) - 2) * 0.18,
      s: ring === 0 ? 1.12 + (i % 3) * 0.14 : ring === 1 ? 1.04 + (i % 2) * 0.15 : 0.96 + (i % 2) * 0.12,
      m: i % 3,
    });
  }

  let treeIdx = 0;
  const addStreetlamp = (lx: number, lz: number, rotY: number) => {
    const lg = new THREE.Group();
    lg.position.set(lx, 0, lz);
    lg.rotation.y = rotY;
    const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.24, 1.0, 10)), parisGreenMat);
    base.position.y = 0.6;
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.12, 3.6, 10)), parisGreenMat);
    shaft.position.y = 2.8;
    const crossbar = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.07, 0.07)), parisGreenMat);
    crossbar.position.set(0.2, 4.45, 0);
    lg.add(base, shaft, crossbar);
    [-0.32, 0.32].forEach((oz) => {
      const globe = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 10, 10)), lampGlobeMat);
      globe.position.set(0.2, 4.65, oz);
      lg.add(globe);
      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(1.3, 1.3, 1);
      halo.position.set(0.2, 4.65, oz);
      lg.add(halo);
    });
    outdoorsGroup.add(lg);
  };

  const buildRealisticParisTree = (tx: number, tz: number, inwardYaw?: number) => {
    const idx = treeIdx++;
    const variant = treeBranchTemplates[idx % treeBranchTemplates.length];
    const groundY = Math.abs(tx) <= 16.5 && tz >= -24 ? 0.14 : 0.04;
    const treeScale = 0.94 + ((idx * 17) % 7) * 0.032;
    const jitterYaw = (((idx * 1.73) % 1) - 0.5) * 0.55;
    const treeYaw = inwardYaw !== undefined ? inwardYaw + jitterYaw : ((idx * 1.97) % (Math.PI * 2));

    const treeGroup = new THREE.Group();
    treeGroup.position.set(tx, groundY, tz);
    treeGroup.rotation.y = treeYaw;
    treeGroup.scale.setScalar(treeScale);

    // Ornate Parisian cast-iron tree grate & soil bed
    const soilDisc = new THREE.Mesh(soilDiscGeo, soilMat);
    soilDisc.position.y = 0.015;
    const grateRing = new THREE.Mesh(grateRingGeo, ironMat);
    grateRing.position.y = 0.04;
    const grateRim = new THREE.Mesh(grateRimGeo, ironMat);
    grateRim.position.y = 0.04;
    const barA = new THREE.Mesh(grateBarGeo, ironMat);
    barA.position.y = 0.04;
    const barB = new THREE.Mesh(grateBarGeo, ironMat);
    barB.position.y = 0.04;
    barB.rotation.y = Math.PI * 0.5;
    treeGroup.add(soilDisc, grateRing, grateRim, barA, barB);

    // Flared root buttresses + tall mottled plane-tree trunk & sweeping V-forked limbs
    const rootCollar = new THREE.Mesh(rootCollarGeo, barkMat);
    rootCollar.castShadow = true;
    const trunkMesh = new THREE.Mesh(variant.trunkGeo, barkMat);
    trunkMesh.castShadow = true;
    treeGroup.add(rootCollar, trunkMesh);
    for (let b = 0; b < variant.boughs.length; b++) {
      const bMesh = new THREE.Mesh(variant.boughs[b], barkMat);
      bMesh.castShadow = true;
      treeGroup.add(bMesh);
    }

    // High, sunlit cathedral canopy vault pivoted above the V-fork (y = 4.7m)
    const canopyGroup = new THREE.Group();
    canopyGroup.position.set(0.15, 4.7, 0);

    const corePositions: [number, number, number, number][] = [
      [0.35, 3.45, 0, 1.45],
      [1.35, 2.55, 0.85, 1.15],
      [-0.75, 2.6, 0.95, 1.1],
      [1.05, 2.65, -1.0, 1.12],
      [-0.55, 3.05, -0.9, 1.05],
    ];
    corePositions.forEach(([cx, cy, cz, cs], ci) => {
      const core = new THREE.Mesh(innerFoliageGeo, innerCanopyMat);
      core.position.set(cx, cy, cz);
      core.scale.set(cs * 1.18, cs * 0.72, cs * 1.18);
      core.rotation.set(ci * 0.7, ci * 1.3, 0);
      core.castShadow = true;
      canopyGroup.add(core);
    });

    sprigLayouts.forEach((sp) => {
      const card = new THREE.Mesh(leafSprigGeo, leafCardMats[sp.m]);
      card.position.set(sp.x, sp.y, sp.z);
      card.rotation.set(sp.rx, sp.ry, sp.rz);
      card.scale.setScalar(sp.s);
      canopyGroup.add(card);
    });

    treeGroup.add(canopyGroup);
    outdoorsGroup.add(treeGroup);
    treeCanopies.push({ group: canopyGroup, phase: idx * 0.73 });
  };

  [-1, 1].forEach((side) => {
    [102, 90, 68, 54, 28, 10, -2, -16].forEach((lz) => {
      addStreetlamp(side * 9.8, lz, side < 0 ? 0 : Math.PI);
      // Arch primary canopy limbs inward toward the Champs-Élysées promenade & sidewalk!
      buildRealisticParisTree(side * 11.4, lz - 4.2, side < 0 ? 0 : Math.PI);
    });
    crossStreetCenters.forEach((csZ) => {
      [28, 44, 76].forEach((ax) => {
        addStreetlamp(side * ax, csZ - 5.4, Math.PI * 0.5);
        addStreetlamp(side * ax, csZ + 5.4, -Math.PI * 0.5);
      });
    });
  });

  radAvenueAngles.forEach((a) => {
    if (Math.abs(a - Math.PI * 0.5) < 0.05) return;
    const dirX = Math.cos(a);
    const dirZ = Math.sin(a);
    const perpX = -dirZ;
    const perpZ = dirX;
    [48, 76, 92].forEach((dist) => {
      [-1, 1].forEach((side) => {
        const lx = dirX * dist + perpX * side * 9.4;
        const lz = -34 + dirZ * dist + perpZ * side * 9.4;
        if (isNearEiffel(lx, lz, 26)) return;
        if (Math.abs(Math.abs(lx) - 62) < 6.5 && lz > -46) return;
        addStreetlamp(lx, lz, Math.atan2(-side * perpX, -side * perpZ));
        const tx = dirX * (dist + 5) + perpX * side * 11.2;
        const tz = -34 + dirZ * (dist + 5) + perpZ * side * 11.2;
        if (Math.abs(Math.abs(tx) - 62) < 7.5 && tz > -46) return;
        // Local +X after rotation.y = yaw points to (cos(yaw), 0, -sin(yaw)); orient inward along (-side * perp)
        const inwardYaw = Math.atan2(side * perpZ, -side * perpX);
        buildRealisticParisTree(tx, tz, inwardYaw);
      });
    });
  });

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const nearBoulevard = radAvenueAngles.some((ra) => {
      const diff = Math.abs(Math.atan2(Math.sin(a - ra), Math.cos(a - ra)));
      return diff < 0.30;
    });
    if (nearBoulevard) continue;
    const lx = Math.cos(a) * 35.6;
    const lz = -34 + Math.sin(a) * 35.6;
    addStreetlamp(lx, lz, -a + Math.PI);
  }

  // Shared metal & light materials reused further down by the Paris Métro train
  const carAlloyMat = track(new THREE.MeshStandardMaterial({ color: 0xd4dce6, roughness: 0.22, metalness: 0.88 }));
  const headlightMat = track(new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
  const taillightMat = track(new THREE.MeshBasicMaterial({ color: 0xef4444 }));

  // Automotive-Grade Realistic Parked Parisian Vehicles (Sedans, Hatchbacks, SUV & Taxis Parisiens)
  const parisVehicles = createRealisticVehicleLibrary(track, maxAniso, { city: 'paris' });

  (
    [
      { x: -6.95, z: 62, rotY: 0, kind: 'sedan', color: 0x94a3b8, caliper: 0xdc2626, plate: 'GH-418-PA' },
      { x: -6.95, z: 26, rotY: 0, kind: 'paris_taxi', color: 0x1d3557, caliper: 0x334155, plate: 'TX-752-PA' },
      { x: -6.95, z: -6, rotY: 0, kind: 'suv', color: 0x27272a, caliper: 0xf59e0b, plate: 'EV-309-FR' },
      { x: 6.95, z: 58, rotY: Math.PI, kind: 'hatchback', color: 0x1e3a8a, caliper: 0x0ea5e9, plate: 'FN-821-PA' },
      { x: 6.95, z: 28, rotY: Math.PI, kind: 'sedan', color: 0x7f1d1d, caliper: 0xdc2626, plate: 'CL-514-PA' },
      { x: 6.95, z: -6, rotY: Math.PI, kind: 'paris_taxi', color: 0x18181b, caliper: 0x334155, plate: 'TX-198-PA' },
      { x: 26.0, z: 36.4, rotY: Math.PI * 0.5, kind: 'hatchback', color: 0xd6d3d1, caliper: 0x475569, plate: 'DP-642-FR' },
      { x: -26.0, z: 43.6, rotY: -Math.PI * 0.5, kind: 'sedan', color: 0x6b1d2e, caliper: 0xf59e0b, plate: 'RK-905-PA' },
      { x: 58.4, z: 60.0, rotY: Math.PI, kind: 'suv', color: 0x475569, caliper: 0xdc2626, plate: 'AZ-277-PA' },
    ] as {
      x: number;
      z: number;
      rotY: number;
      kind: VehicleKind;
      color: number;
      caliper: number;
      plate: string;
    }[]
  ).forEach((c) => {
    const built = parisVehicles.build(c.kind, c.color, {
      caliperColor: c.caliper,
      plateText: c.plate,
      roofSign: c.kind === 'paris_taxi',
    });
    built.group.position.set(c.x, 0, c.z);
    // Factory builds front nose at +Z; rotate +PI to preserve Paris original -Z heading
    built.group.rotation.y = c.rotY + Math.PI;
    outdoorsGroup.add(built.group);
    const halfX = Math.abs(Math.sin(c.rotY)) > 0.7 ? 2.35 : 1.05;
    const halfZ = Math.abs(Math.sin(c.rotY)) > 0.7 ? 1.05 : 2.35;
    outdoorObstacles.push({
      minX: c.x - halfX,
      maxX: c.x + halfX,
      minZ: c.z - halfZ,
      maxZ: c.z + halfZ,
    });
  });

  // =========================================================================
  // ANIMATED REALISTIC PARISIAN PEDESTRIANS + MAÎTRE YODA + LUFFY & CREW
  // =========================================================================
  const pedestrians: ParisPedestrianRig[] = [];
  const cameoNpcs: CameoNpcRig[] = [];

  const crowdSpecs: {
    x: number;
    z: number;
    mode: 'walk_z' | 'walk_x' | 'idle';
    range: number;
    speed: number;
    yaw: number;
    coat: number;
    pants: number;
    skin: number;
    hair: number;
    hat?: 'none' | 'beret' | 'fedora' | 'scarf';
    hairStyle?: HumanHairStyle;
    longCoat?: boolean;
    prop?: 'none' | 'bag' | 'baguette' | 'coffee_cup' | 'tote';
    scale?: number;
    irisHex?: number;
    facialHair?: 'none' | 'stubble' | 'beard' | 'mustache' | 'goatee';
    glasses?: 'none' | 'round' | 'tortoise';
    ageLines?: boolean;
    freckles?: boolean;
    feminine?: boolean;
  }[] = [
    { x: -12.6, z: 24, mode: 'walk_z', range: 9, speed: 1.45, yaw: 0, coat: 0x334155, pants: 0x1e293b, skin: 0xf4c7a1, hair: 0x3b2414, hat: 'beret', hairStyle: 'shoulder_layers', longCoat: true, prop: 'baguette', scale: 0.96, irisHex: 0x2563eb, freckles: true, feminine: true },
    { x: -13.8, z: 10, mode: 'walk_z', range: 11, speed: 1.6, yaw: Math.PI, coat: 0xa16207, pants: 0x27272a, skin: 0xe6b18a, hair: 0x18181b, hat: 'scarf', hairStyle: 'slick_back', prop: 'bag', scale: 1.02, irisHex: 0x451a03, facialHair: 'stubble', glasses: 'tortoise' },
    { x: -11.4, z: -8, mode: 'walk_z', range: 9, speed: 1.35, yaw: 0, coat: 0x7f1d1d, pants: 0x111827, skin: 0xf1c29b, hair: 0x78350f, hat: 'none', hairStyle: 'wavy_long', longCoat: true, prop: 'tote', scale: 0.95, irisHex: 0x166534, feminine: true },
    { x: -14.2, z: 58, mode: 'walk_z', range: 11, speed: 1.5, yaw: Math.PI, coat: 0x1e3a5f, pants: 0x334155, skin: 0xc88a5b, hair: 0x0f172a, hat: 'fedora', hairStyle: 'curly_crop', prop: 'bag', scale: 1.03, irisHex: 0x292524, facialHair: 'goatee' },
    { x: -12.2, z: 95, mode: 'walk_z', range: 10, speed: 1.4, yaw: 0, coat: 0x3f6212, pants: 0x1c1917, skin: 0xf1c29b, hair: 0xb45309, hat: 'none', hairStyle: 'bun', longCoat: true, prop: 'coffee_cup', scale: 0.97, irisHex: 0x475569, feminine: true },
    { x: 13.6, z: 4, mode: 'walk_z', range: 8, speed: 1.55, yaw: Math.PI, coat: 0x1f2937, pants: 0x0f172a, skin: 0xe6b18a, hair: 0x6b7280, hat: 'fedora', hairStyle: 'slick_back', prop: 'bag', scale: 1.04, irisHex: 0x2563eb, facialHair: 'mustache', ageLines: true, glasses: 'round' },
    { x: 12.6, z: -12, mode: 'walk_z', range: 8, speed: 1.3, yaw: 0, coat: 0x9f1239, pants: 0x1e293b, skin: 0xf4c7a1, hair: 0x292524, hat: 'beret', hairStyle: 'bob', longCoat: true, prop: 'tote', scale: 0.95, irisHex: 0x451a03, feminine: true },
    { x: 14.0, z: 58, mode: 'walk_z', range: 10, speed: 1.5, yaw: Math.PI, coat: 0x0f766e, pants: 0x18181b, skin: 0x9a623c, hair: 0x111827, hat: 'scarf', hairStyle: 'curly_crop', prop: 'baguette', scale: 1.0, irisHex: 0x1e293b, facialHair: 'beard' },
    { x: 12.8, z: 94, mode: 'walk_z', range: 10, speed: 1.4, yaw: 0, coat: 0x57534e, pants: 0x27272a, skin: 0xf1c29b, hair: 0xd97706, hat: 'none', hairStyle: 'shoulder_layers', longCoat: true, scale: 0.96, irisHex: 0x166534, freckles: true, feminine: true },
    { x: 30.0, z: 34.0, mode: 'walk_x', range: 11, speed: 1.4, yaw: Math.PI * 0.5, coat: 0x1d4ed8, pants: 0x1e293b, skin: 0xe6b18a, hair: 0x27272a, hat: 'beret', hairStyle: 'short_part', prop: 'coffee_cup', scale: 1.01, irisHex: 0x451a03, facialHair: 'stubble' },
    { x: -30.0, z: 46.0, mode: 'walk_x', range: 11, speed: 1.5, yaw: -Math.PI * 0.5, coat: 0x7c2d12, pants: 0x0f172a, skin: 0xf1c29b, hair: 0x451a03, hat: 'scarf', hairStyle: 'bun', longCoat: true, scale: 0.96, irisHex: 0x2563eb, glasses: 'tortoise', feminine: true },
    { x: 34.0, z: 74.0, mode: 'walk_x', range: 11, speed: 1.35, yaw: Math.PI * 0.5, coat: 0x374151, pants: 0x111827, skin: 0xd99f72, hair: 0x18181b, hat: 'fedora', hairStyle: 'slick_back', prop: 'bag', scale: 1.03, irisHex: 0x292524, facialHair: 'beard' },
    { x: 56.0, z: 60.0, mode: 'walk_z', range: 10, speed: 1.4, yaw: 0, coat: 0x4338ca, pants: 0x1e293b, skin: 0xf4c7a1, hair: 0x78350f, hat: 'none', hairStyle: 'bob', longCoat: true, prop: 'tote', scale: 0.97, irisHex: 0x166534, feminine: true },
    { x: -56.0, z: 60.0, mode: 'walk_z', range: 10, speed: 1.4, yaw: Math.PI, coat: 0x831843, pants: 0x18181b, skin: 0xe6b18a, hair: 0x292524, hat: 'scarf', hairStyle: 'short_part', prop: 'baguette', scale: 1.01, irisHex: 0x475569, facialHair: 'stubble' },
    { x: -15.4, z: 16.5, mode: 'idle', range: 0, speed: 0, yaw: 1.4, coat: 0x92400e, pants: 0x1e293b, skin: 0xf1c29b, hair: 0x57534e, hat: 'beret', hairStyle: 'short_part', prop: 'coffee_cup', scale: 1.0, irisHex: 0x2563eb, facialHair: 'mustache', ageLines: true },
    { x: -15.2, z: 17.8, mode: 'idle', range: 0, speed: 0, yaw: 2.1, coat: 0x065f46, pants: 0x18181b, skin: 0xe6b18a, hair: 0x9a3412, hat: 'none', hairStyle: 'wavy_long', longCoat: true, scale: 0.95, irisHex: 0x166534, glasses: 'round', feminine: true },
    { x: -15.1, z: 2.5, mode: 'idle', range: 0, speed: 0, yaw: 1.2, coat: 0x4338ca, pants: 0x0f172a, skin: 0xf1c29b, hair: 0x78350f, hat: 'scarf', hairStyle: 'bun', longCoat: true, prop: 'tote', scale: 0.96, irisHex: 0x451a03, feminine: true },
    { x: -14.8, z: 3.6, mode: 'idle', range: 0, speed: 0, yaw: 2.3, coat: 0xb45309, pants: 0x1e293b, skin: 0xc88a5b, hair: 0x18181b, hat: 'none', hairStyle: 'curly_crop', prop: 'bag', scale: 1.02, irisHex: 0x1e293b, facialHair: 'goatee' },
    { x: 15.1, z: -2.0, mode: 'idle', range: 0, speed: 0, yaw: -1.4, coat: 0x831843, pants: 0x18181b, skin: 0xf4c7a1, hair: 0x27272a, hat: 'beret', hairStyle: 'shoulder_layers', longCoat: true, scale: 0.95, irisHex: 0x2563eb, feminine: true },
    { x: 15.0, z: -0.9, mode: 'idle', range: 0, speed: 0, yaw: -2.1, coat: 0x1e293b, pants: 0x0f172a, skin: 0xe6b18a, hair: 0x451a03, hat: 'fedora', hairStyle: 'slick_back', prop: 'coffee_cup', scale: 1.04, irisHex: 0x451a03, facialHair: 'beard', glasses: 'tortoise' },
    // Pedestrians around Place de l'Étoile & Champ-de-Mars Tour Eiffel
    { x: -14.5, z: -34.0, mode: 'walk_z', range: 8, speed: 1.3, yaw: 0, coat: 0x475569, pants: 0x18181b, skin: 0xf1c29b, hair: 0x3b2414, hat: 'scarf', hairStyle: 'short_part', scale: 1.01, irisHex: 0x475569, facialHair: 'stubble' },
    { x: 14.5, z: -28.0, mode: 'walk_z', range: 7, speed: 1.25, yaw: Math.PI, coat: 0x991b1b, pants: 0x1e293b, skin: 0xe6b18a, hair: 0x18181b, hat: 'beret', hairStyle: 'wavy_long', longCoat: true, prop: 'tote', scale: 0.96, irisHex: 0x166534, feminine: true },
    { x: -8.0, z: -49.0, mode: 'walk_x', range: 8, speed: 1.35, yaw: Math.PI * 0.5, coat: 0x1e3a8a, pants: 0x111827, skin: 0x9a623c, hair: 0x18181b, hat: 'none', hairStyle: 'curly_crop', prop: 'bag', scale: 1.03, irisHex: 0x1e293b, glasses: 'round' },
    { x: eiffelX + 11, z: eiffelZ + 11, mode: 'idle', range: 0, speed: 0, yaw: -2.3, coat: 0xbe123c, pants: 0x1e293b, skin: 0xf4c7a1, hair: 0x292524, hat: 'beret', hairStyle: 'bun', longCoat: true, scale: 0.95, irisHex: 0x2563eb, freckles: true, feminine: true },
    { x: eiffelX + 12.2, z: eiffelZ + 10.2, mode: 'idle', range: 0, speed: 0, yaw: -1.8, coat: 0x0369a1, pants: 0x0f172a, skin: 0xd99f72, hair: 0x6b7280, hat: 'fedora', hairStyle: 'slick_back', prop: 'coffee_cup', scale: 1.03, irisHex: 0x451a03, facialHair: 'beard', ageLines: true },
    { x: eiffelX - 10, z: eiffelZ + 12, mode: 'walk_x', range: 7, speed: 1.25, yaw: Math.PI * 0.5, coat: 0x15803d, pants: 0x18181b, skin: 0xf1c29b, hair: 0x9a3412, hat: 'scarf', hairStyle: 'bob', longCoat: true, scale: 0.97, irisHex: 0x166534, feminine: true },
    { x: eiffelX - 14, z: eiffelZ - 6, mode: 'walk_z', range: 8, speed: 1.3, yaw: 0, coat: 0x581c87, pants: 0x1e293b, skin: 0xe6b18a, hair: 0x27272a, hat: 'none', hairStyle: 'short_part', prop: 'baguette', scale: 1.0, irisHex: 0x451a03, facialHair: 'stubble' },
    // Extra lively crowd along Champs-Élysées sidewalks, plazas & cross-streets
    { x: -11.9, z: 38, mode: 'walk_z', range: 12, speed: 1.52, yaw: 0, coat: 0x0f172a, pants: 0x334155, skin: 0xf3c6a0, hair: 0x1c1917, hat: 'none', hairStyle: 'slick_back', prop: 'coffee_cup', scale: 1.01, irisHex: 0x2563eb },
    { x: -13.1, z: 46, mode: 'walk_z', range: 10, speed: 1.38, yaw: Math.PI, coat: 0x9d174d, pants: 0x1f2937, skin: 0xe6b18a, hair: 0x451a03, hat: 'beret', hairStyle: 'wavy_long', longCoat: true, prop: 'tote', scale: 0.94, irisHex: 0x166534, feminine: true },
    { x: -12.4, z: 72, mode: 'walk_z', range: 11, speed: 1.48, yaw: 0, coat: 0x0369a1, pants: 0x1e293b, skin: 0xc88a5b, hair: 0x0f172a, hat: 'scarf', hairStyle: 'curly_crop', prop: 'bag', scale: 1.03, irisHex: 0x292524, facialHair: 'stubble' },
    { x: -13.6, z: 82, mode: 'walk_z', range: 10, speed: 1.36, yaw: Math.PI, coat: 0x713f12, pants: 0x111827, skin: 0xf4c7a1, hair: 0x7c2d12, hat: 'none', hairStyle: 'bun', longCoat: true, prop: 'baguette', scale: 0.96, irisHex: 0x475569, feminine: true },
    { x: -12.0, z: 6, mode: 'walk_z', range: 9, speed: 1.56, yaw: 0, coat: 0x1e40af, pants: 0x18181b, skin: 0xe6b18a, hair: 0x3b2414, hat: 'fedora', hairStyle: 'short_part', prop: 'bag', scale: 1.02, irisHex: 0x2563eb, glasses: 'round' },
    { x: -13.5, z: -18, mode: 'walk_z', range: 8, speed: 1.42, yaw: Math.PI, coat: 0x047857, pants: 0x1f2937, skin: 0xf1c29b, hair: 0x292524, hat: 'scarf', hairStyle: 'shoulder_layers', longCoat: true, prop: 'coffee_cup', scale: 0.95, irisHex: 0x166534, feminine: true },
    { x: 12.1, z: 16, mode: 'walk_z', range: 12, speed: 1.44, yaw: 0, coat: 0x3f6212, pants: 0x111827, skin: 0xd99f72, hair: 0x18181b, hat: 'none', hairStyle: 'curly_crop', prop: 'coffee_cup', scale: 1.0, irisHex: 0x451a03, facialHair: 'goatee' },
    { x: 13.3, z: 28, mode: 'walk_z', range: 11, speed: 1.58, yaw: Math.PI, coat: 0xb91c1c, pants: 0x1e293b, skin: 0xf4c7a1, hair: 0x92400e, hat: 'beret', hairStyle: 'bob', longCoat: true, prop: 'tote', scale: 0.95, irisHex: 0x2563eb, freckles: true, feminine: true },
    { x: 12.5, z: 42, mode: 'walk_z', range: 10, speed: 1.34, yaw: 0, coat: 0x334155, pants: 0x0f172a, skin: 0xe6b18a, hair: 0x57534e, hat: 'fedora', hairStyle: 'slick_back', prop: 'bag', scale: 1.04, irisHex: 0x475569, facialHair: 'mustache', ageLines: true },
    { x: 13.8, z: 70, mode: 'walk_z', range: 11, speed: 1.49, yaw: Math.PI, coat: 0x6d28d9, pants: 0x18181b, skin: 0xf1c29b, hair: 0x27272a, hat: 'none', hairStyle: 'wavy_long', longCoat: true, prop: 'tote', scale: 0.96, irisHex: 0x166534, feminine: true },
    { x: 12.3, z: 82, mode: 'walk_z', range: 10, speed: 1.41, yaw: 0, coat: 0x0e7490, pants: 0x1e293b, skin: 0x9a623c, hair: 0x111827, hat: 'scarf', hairStyle: 'short_part', prop: 'baguette', scale: 1.01, irisHex: 0x1e293b },
    { x: 13.2, z: -20, mode: 'walk_z', range: 9, speed: 1.35, yaw: Math.PI, coat: 0xa16207, pants: 0x27272a, skin: 0xf4c7a1, hair: 0x451a03, hat: 'beret', hairStyle: 'bun', longCoat: true, scale: 0.96, irisHex: 0x451a03, feminine: true },
    { x: -24.0, z: 34.0, mode: 'walk_x', range: 10, speed: 1.42, yaw: Math.PI * 0.5, coat: 0x155e75, pants: 0x0f172a, skin: 0xf1c29b, hair: 0x18181b, hat: 'none', hairStyle: 'bob', longCoat: true, prop: 'coffee_cup', scale: 0.95, irisHex: 0x2563eb, feminine: true },
    { x: 24.0, z: 46.0, mode: 'walk_x', range: 10, speed: 1.46, yaw: -Math.PI * 0.5, coat: 0x7c2d12, pants: 0x1e293b, skin: 0xe6b18a, hair: 0x3b2414, hat: 'fedora', hairStyle: 'slick_back', prop: 'bag', scale: 1.03, irisHex: 0x451a03, facialHair: 'beard' },
    { x: -34.0, z: 74.0, mode: 'walk_x', range: 12, speed: 1.39, yaw: Math.PI * 0.5, coat: 0xbe123c, pants: 0x111827, skin: 0xf4c7a1, hair: 0x78350f, hat: 'scarf', hairStyle: 'shoulder_layers', longCoat: true, prop: 'tote', scale: 0.96, irisHex: 0x166534, feminine: true },
    { x: 14.8, z: 24.0, mode: 'idle', range: 0, speed: 0, yaw: -1.6, coat: 0x1d4ed8, pants: 0x1e293b, skin: 0xf1c29b, hair: 0x18181b, hat: 'beret', hairStyle: 'short_part', prop: 'coffee_cup', scale: 1.01, irisHex: 0x2563eb },
    { x: 14.9, z: 25.1, mode: 'idle', range: 0, speed: 0, yaw: -2.2, coat: 0x86198f, pants: 0x18181b, skin: 0xe6b18a, hair: 0x451a03, hat: 'none', hairStyle: 'wavy_long', longCoat: true, scale: 0.95, irisHex: 0x166534, feminine: true },
    { x: -14.9, z: 36.0, mode: 'idle', range: 0, speed: 0, yaw: 1.3, coat: 0x065f46, pants: 0x0f172a, skin: 0xd99f72, hair: 0x18181b, hat: 'scarf', hairStyle: 'curly_crop', prop: 'baguette', scale: 1.02, irisHex: 0x292524, facialHair: 'stubble' },
    { x: -15.1, z: 37.2, mode: 'idle', range: 0, speed: 0, yaw: 2.1, coat: 0x9f1239, pants: 0x1e293b, skin: 0xf4c7a1, hair: 0xb45309, hat: 'none', hairStyle: 'bun', longCoat: true, scale: 0.94, irisHex: 0x2563eb, feminine: true },
    { x: 9.0, z: -48.0, mode: 'walk_x', range: 9, speed: 1.36, yaw: -Math.PI * 0.5, coat: 0x4338ca, pants: 0x111827, skin: 0xf1c29b, hair: 0x292524, hat: 'beret', hairStyle: 'bob', longCoat: true, prop: 'tote', scale: 0.95, irisHex: 0x451a03, feminine: true },
    { x: eiffelX + 4, z: eiffelZ + 14, mode: 'walk_x', range: 8, speed: 1.28, yaw: Math.PI * 0.5, coat: 0x0f766e, pants: 0x18181b, skin: 0xc88a5b, hair: 0x111827, hat: 'none', hairStyle: 'short_part', prop: 'coffee_cup', scale: 1.02, irisHex: 0x1e293b },
    { x: eiffelX + 14, z: eiffelZ - 4, mode: 'walk_z', range: 9, speed: 1.32, yaw: Math.PI, coat: 0x92400e, pants: 0x1e293b, skin: 0xf4c7a1, hair: 0x3b2414, hat: 'scarf', hairStyle: 'shoulder_layers', longCoat: true, scale: 0.96, irisHex: 0x166534, feminine: true },
  ];

  crowdSpecs.forEach((sp, idx) => {
    const rig = buildParisianPersonRig(track, {
      coatHex: sp.coat,
      pantsHex: sp.pants,
      skinHex: sp.skin,
      hairHex: sp.hair,
      hatKind: sp.hat,
      hairStyle: sp.hairStyle,
      longCoat: sp.longCoat,
      prop: sp.prop,
      scale: sp.scale,
      fabricTex: sharedFabricWeaveTex,
      skinBumpTex: sharedSkinBumpTex,
      irisHex: sp.irisHex,
      facialHair: sp.facialHair,
      glasses: sp.glasses,
      ageLines: sp.ageLines,
      freckles: sp.freckles,
      feminine: sp.feminine,
    });
    const baseY = Math.abs(sp.x) >= 8.0 && Math.abs(sp.x) <= 16.5 && sp.z >= -24 ? 0.14 : 0.02;
    rig.group.position.set(sp.x, baseY, sp.z);
    rig.group.rotation.y = sp.yaw;
    outdoorsGroup.add(rig.group);
    pedestrians.push({
      ...rig,
      mode: sp.mode,
      baseX: sp.x,
      baseZ: sp.z,
      range: sp.range,
      speed: sp.speed,
      phase: idx * 0.93,
      baseYaw: sp.yaw,
    });
  });

  // Iconic Cameo 1: Maître Yoda & Dark Vador Seated Face-to-Face Taking Coffee at West Champs-Élysées Café Terrace!
  const terraceX = -15.0;
  const terraceZ = 21.8;
  const terraceGroup = new THREE.Group();
  terraceGroup.position.set(terraceX, 0.14, terraceZ);

  const bistroMarbleMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.05 }));
  const bistroBrassRim = track(new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.28, metalness: 0.82 }));
  const wickerMat = track(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.72 }));
  const croissantMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 }));

  // Round Parisian marble bistro table with cast-iron pedestal + brass trim
  const tPedestal = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.18, 0.7, 12)), ironMat);
  tPedestal.position.y = 0.35;
  const tTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.48, 0.48, 0.045, 22)), bistroMarbleMat);
  tTop.position.y = 0.72;
  tTop.castShadow = true;
  tTop.receiveShadow = true;
  const tRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.48, 0.014, 8, 28)), bistroBrassRim);
  tRim.rotation.x = Math.PI * 0.5;
  tRim.position.y = 0.72;
  terraceGroup.add(tPedestal, tTop, tRim);

  // Porcelain saucers, sugar bowl & plate of French croissants on the café table
  [-0.24, 0.24].forEach((sz) => {
    const saucer = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.055, 0.012, 14)), bistroMarbleMat);
    saucer.position.set(sz > 0 ? -0.06 : 0.06, 0.748, sz);
    const spoon = new THREE.Mesh(track(new THREE.BoxGeometry(0.065, 0.004, 0.01)), bistroBrassRim);
    spoon.position.set(sz > 0 ? -0.14 : 0.14, 0.75, sz + 0.02);
    spoon.rotation.y = 0.4;
    terraceGroup.add(saucer, spoon);
  });
  const plate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.11, 0.015, 16)), bistroMarbleMat);
  plate.position.set(0.04, 0.75, 0);
  const croissantA = new THREE.Mesh(track(new THREE.TorusGeometry(0.048, 0.018, 8, 12, Math.PI * 1.15)), croissantMat);
  croissantA.rotation.x = Math.PI * 0.5;
  croissantA.position.set(0.01, 0.77, -0.025);
  const croissantB = croissantA.clone();
  croissantB.rotation.z = 1.4;
  croissantB.position.set(0.06, 0.77, 0.03);
  const sugarPot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.036, 0.068, 12)), bistroMarbleMat);
  sugarPot.position.set(-0.14, 0.775, 0.02);
  terraceGroup.add(plate, croissantA, croissantB, sugarPot);

  // Two wrought-iron & woven Parisian bistro chairs facing the table
  [-0.68, 0.68].forEach((cz, idx) => {
    const chair = new THREE.Group();
    chair.position.set(0, 0, cz);
    chair.rotation.y = idx === 0 ? 0 : Math.PI;
    [
      [-0.17, -0.17],
      [0.17, -0.17],
      [-0.17, 0.17],
      [0.17, 0.17],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.012, 0.44, 8)), ironMat);
      leg.position.set(lx, 0.22, lz);
      chair.add(leg);
    });
    const seat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 14)), wickerMat);
    seat.position.y = 0.44;
    const seatRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.21, 0.014, 6, 16)), ironMat);
    seatRing.rotation.x = Math.PI * 0.5;
    seatRing.position.y = 0.44;
    const backArch = new THREE.Mesh(track(new THREE.TorusGeometry(0.19, 0.014, 6, 16, Math.PI)), ironMat);
    backArch.position.set(0, 0.68, -0.18);
    [-0.18, 0.18].forEach((bx) => {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6)), ironMat);
      post.position.set(bx, 0.56, -0.18);
      chair.add(post);
    });
    chair.add(seat, seatRing, backArch);
    terraceGroup.add(chair);
  });

  // Subtle decorative café terrace curb stanchions beside the table
  [-1.05, 1.05].forEach((bz) => {
    const stanchion = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.032, 0.85, 8)), ironMat);
    stanchion.position.set(0.78, 0.425, bz);
    const finial = new THREE.Mesh(track(new THREE.SphereGeometry(0.038, 8, 8)), bistroBrassRim);
    finial.position.set(0.78, 0.87, bz);
    terraceGroup.add(stanchion, finial);
  });
  const barrierRail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 2.1, 8)), bistroBrassRim);
  barrierRail.rotation.x = Math.PI * 0.5;
  barrierRail.position.set(0.78, 0.72, 0);
  terraceGroup.add(barrierRail);
  outdoorsGroup.add(terraceGroup);

  outdoorObstacles.push({
    minX: terraceX - 0.65,
    maxX: terraceX + 0.65,
    minZ: terraceZ - 1.15,
    maxZ: terraceZ + 1.15,
  });

  // Maître Yoda seated on the North bistro chair facing Dark Vador
  const yodaRig = buildMasterYodaRig(track, true);
  yodaRig.group.position.set(terraceX, 0.14, terraceZ - 0.68);
  yodaRig.group.rotation.y = 0;
  yodaRig.baseY = 0.14;
  const yodaHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.3, 1.5, 1.3)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  yodaHit.position.set(0, 0.65, 0);
  yodaHit.userData = { interactKind: 'npc_cameo', cameoId: 'yoda' };
  yodaRig.group.add(yodaHit);
  interactiveHits.push(yodaHit);
  outdoorsGroup.add(yodaRig.group);
  cameoNpcs.push(yodaRig);

  // Dark Vador seated across the table on the South bistro chair facing Maître Yoda
  const vaderRig = buildDarthVaderRig(track);
  vaderRig.group.position.set(terraceX, 0.14, terraceZ + 0.68);
  vaderRig.group.rotation.y = Math.PI;
  vaderRig.baseY = 0.14;
  const vaderHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.3, 1.9, 1.3)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  vaderHit.position.set(0, 0.85, 0);
  vaderHit.userData = { interactKind: 'npc_cameo', cameoId: 'vader' };
  vaderRig.group.add(vaderHit);
  interactiveHits.push(vaderHit);
  outdoorsGroup.add(vaderRig.group);
  cameoNpcs.push(vaderRig);

  // Iconic Cameo 2: Luffy au Chapeau de Paille & Son Équipage (Mugiwara) strolling together through the Parisian streets!
  const crewWalkLoop: { x: number; z: number }[] = [
    { x: 13.8, z: 22.0 }, // East Champs-Élysées sidewalk South of covered Metro
    { x: 13.8, z: 38.2 },
    { x: 56.0, z: 39.2 }, // Strolling down East cross-street toward secondary avenue
    { x: 61.6, z: 40.5 },
    { x: 61.6, z: 79.5 }, // South down secondary Parisian avenue (x = 62)
    { x: 13.8, z: 79.5 }, // Back West down 2nd cross-street toward Champs-Élysées
    { x: -13.2, z: 79.5 }, // Crossing Champs-Élysées
    { x: -13.2, z: 38.5 }, // North along West Champs-Élysées sidewalk
    { x: -13.2, z: 16.0 }, // Passing right past Yoda & Dark Vador's café terrace
    { x: -13.2, z: -16.0 }, // Up to Place de l'Étoile
    { x: 0.0, z: -18.5 }, // Crossing Place de l'Étoile before the Arc de Triomphe
    { x: 15.2, z: -16.0 }, // Entering North-East sidewalk
    { x: 15.2, z: 19.5 }, // Passing East of covered Guimard Metro entrance
  ];

  const crewPlacements: {
    member: 'luffy' | 'zoro' | 'nami' | 'sanji' | 'usopp' | 'chopper';
    startDist: number;
    lateral: number;
    speed: number;
  }[] = [
    { member: 'luffy', startDist: 5.5, lateral: 0.0, speed: 1.75 },
    { member: 'zoro', startDist: 3.8, lateral: 0.55, speed: 1.75 },
    { member: 'nami', startDist: 3.1, lateral: -0.55, speed: 1.75 },
    { member: 'sanji', startDist: 1.8, lateral: 0.48, speed: 1.75 },
    { member: 'usopp', startDist: 1.1, lateral: -0.48, speed: 1.75 },
    { member: 'chopper', startDist: 0.0, lateral: 0.05, speed: 1.75 },
  ];

  crewPlacements.forEach((cp, idx) => {
    const npc = buildStrawHatCrewMember(track, cp.member, {
      skinBumpTex: sharedSkinBumpTex,
      fabricTex: sharedFabricWeaveTex,
    });
    npc.walkWaypoints = crewWalkLoop;
    npc.walkProgress = cp.startDist;
    npc.walkSpeed = cp.speed;
    npc.lateralOffset = cp.lateral;
    npc.phase = idx * 0.95;
    npc.group.position.set(13.8 + cp.lateral, 0.14, 22.0);
    npc.baseY = 0.14;
    const hit = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.1, 1.9, 1.1)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    hit.position.set(0, 0.9, 0);
    hit.userData = { interactKind: 'npc_cameo', cameoId: cp.member };
    npc.group.add(hit);
    interactiveHits.push(hit);
    outdoorsGroup.add(npc.group);
    cameoNpcs.push(npc);
  });

  // =========================================================================
  // REALISTIC HECTOR GUIMARD PARIS MÉTRO ENTRANCE + STREET-VISIBLE STAIRS
  // Opening spans world x = 10.4 .. 14.35, z = 13.65 .. 16.35 (descending +X)
  // Note: with metroGroup.rotation.y = -PI/2: local (+X -> +Z, -Z -> +X)!
  // =========================================================================
  const metroGroup = new THREE.Group();
  metroGroup.position.set(10.4, 0.14, 15.0);
  metroGroup.rotation.y = -Math.PI / 2;

  const marquiseGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd9f99d,
      roughness: 0.18,
      metalness: 0.05,
      transparent: true,
      opacity: 0.46,
      side: THREE.DoubleSide,
    })
  );
  const guimardLampMat = track(new THREE.MeshBasicMaterial({ color: 0xfb923c }));
  const metroRedRingMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 }));
  const metroYellowSignMat = track(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));

  // Granite perimeter coping curbs framing the open stairwell (N, S, E; open West for entry!)
  [-1.44, 1.44].forEach((rx) => {
    const coping = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.24, 4.18)), limestoneMat);
    coping.position.set(rx, 0.12, -2.0);
    coping.castShadow = true;
    coping.receiveShadow = true;

    // Lower cast-iron plinth + top bronze handrail spanning full 4.0m stairwell opening
    const lowerBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.14, 4.04)), parisGreenMat);
    lowerBar.position.set(rx, 0.3, -2.0);
    const midBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.06, 4.04)), parisGreenMat);
    midBar.position.set(rx, 0.68, -2.0);
    const topRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.07, 4.12)), bronzeMat);
    topRail.position.set(rx, 1.08, -2.0);
    metroGroup.add(coping, lowerBar, midBar, topRail);

    // Art Nouveau vertical stanchions + scrolled iron arches along each balustrade
    [-0.08, -1.02, -2.0, -2.98, -3.96].forEach((pz, pIdx) => {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.072, 0.92, 10)), parisGreenMat);
      post.position.set(rx, 0.62, pz);
      const knob = new THREE.Mesh(track(new THREE.SphereGeometry(0.075, 10, 8)), bronzeMat);
      knob.position.set(rx, 1.12, pz);
      metroGroup.add(post, knob);

      if (pIdx < 4) {
        const bayMidZ = pz - 0.47;
        const archScroll = new THREE.Mesh(
          track(new THREE.TorusGeometry(0.38, 0.026, 6, 14, Math.PI)),
          parisGreenMat
        );
        archScroll.rotation.y = Math.PI / 2;
        archScroll.position.set(rx, 0.68, bayMidZ);
        const crestMedallion = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12)),
          bronzeMat
        );
        crestMedallion.rotation.z = Math.PI / 2;
        crestMedallion.position.set(rx, 0.66, bayMidZ);
        metroGroup.add(archScroll, crestMedallion);
      }
    });
  });

  // Back East parapet curb & scrolled iron balustrade at worldX = 14.38 (local z = -3.98)
  const backCoping = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.24, 0.34)), limestoneMat);
  backCoping.position.set(0, 0.12, -3.98);
  const backLower = new THREE.Mesh(track(new THREE.BoxGeometry(2.88, 0.14, 0.08)), parisGreenMat);
  backLower.position.set(0, 0.3, -3.98);
  const backTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.96, 0.07, 0.09)), bronzeMat);
  backTop.position.set(0, 1.08, -3.98);
  metroGroup.add(backCoping, backLower, backTop);
  [-0.75, 0, 0.75].forEach((bx) => {
    const bp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.06, 0.9, 8)), parisGreenMat);
    bp.position.set(bx, 0.62, -3.98);
    metroGroup.add(bp);
  });

  // Twin Hector Guimard Sinuous "Brin de Muguet" Cast-Iron Lamp Stalks flanking entry (local z = +0.42)
  [-1.44, 1.44].forEach((rx) => {
    const sideSign = rx > 0 ? 1 : -1;
    const stalkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx, 1.05, 0.04),
      new THREE.Vector3(rx + sideSign * 0.14, 2.05, 0.34),
      new THREE.Vector3(rx + sideSign * 0.04, 2.95, 0.52),
      new THREE.Vector3(rx - sideSign * 0.18, 3.45, 0.66),
    ]);
    const stalk = new THREE.Mesh(
      track(new THREE.TubeGeometry(stalkCurve, 16, 0.055, 8, false)),
      parisGreenMat
    );
    const calyx = new THREE.Mesh(track(new THREE.ConeGeometry(0.18, 0.22, 10)), parisGreenMat);
    calyx.rotation.x = Math.PI;
    calyx.position.set(rx - sideSign * 0.18, 3.42, 0.66);
    const tulipBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 14, 12)), guimardLampMat);
    tulipBulb.scale.set(0.88, 1.38, 0.88);
    tulipBulb.position.set(rx - sideSign * 0.18, 3.65, 0.66);
    const tulipHalo = new THREE.Sprite(haloMat);
    tulipHalo.scale.set(1.5, 1.5, 1);
    tulipHalo.position.copy(tulipBulb.position);
    metroGroup.add(stalk, calyx, tulipBulb, tulipHalo);
  });

  // Ornate Art Nouveau "MÉTROPOLITAIN" Arch Frame at front threshold
  const signArchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.42, 2.56, 0.42),
    new THREE.Vector3(-0.7, 2.8, 0.44),
    new THREE.Vector3(0, 2.88, 0.44),
    new THREE.Vector3(0.7, 2.8, 0.44),
    new THREE.Vector3(1.42, 2.56, 0.42),
  ]);
  const signArch = new THREE.Mesh(track(new THREE.TubeGeometry(signArchCurve, 18, 0.05, 8, false)), parisGreenMat);
  const metroSignTex = track(
    createPlaqueCanvas('MÉTROPOLITAIN', 'Station Étoile · Ligne 1', '#fde047', '#14533c')
  );
  const metroSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.68, 0.56, 0.12)),
    track(new THREE.MeshBasicMaterial({ map: metroSignTex }))
  );
  metroSign.position.set(0, 3.06, 0.44);
  metroGroup.add(signArch, metroSign);

  // Full-Length Covered Hector Guimard Art Nouveau Glass & Cast-Iron Canopy (Marquise)
  // Covers the ENTIRE staircase from entrance threshold (z = +0.55) to rear parapet (z = -4.08)
  const marquiseFrameMat = track(
    new THREE.MeshStandardMaterial({ color: 0x165b41, roughness: 0.42, metalness: 0.52 })
  );
  const canopyPostsZ = [-0.08, -1.02, -2.0, -2.98, -3.96];
  [-1.44, 1.44].forEach((rx) => {
    const sideSign = rx > 0 ? 1 : -1;
    // Longitudinal iron eaves beam & scalloped green fascia along the full covered canopy
    const eaveBeam = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.14, 4.65)), marquiseFrameMat);
    eaveBeam.position.set(rx, 2.52, -1.78);
    metroGroup.add(eaveBeam);

    // Tall iron canopy pillars + curved Art Nouveau spandrel arches rising cleanly from the balustrade
    canopyPostsZ.forEach((pz, pIdx) => {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.062, 1.48, 8)), marquiseFrameMat);
      col.position.set(rx, 1.82, pz);
      metroGroup.add(col);
      if (pIdx < canopyPostsZ.length - 1) {
        const midZ = pz - 0.48;
        const eaveArch = new THREE.Mesh(
          track(new THREE.TorusGeometry(0.45, 0.028, 6, 14, Math.PI)),
          marquiseFrameMat
        );
        eaveArch.rotation.y = Math.PI / 2;
        eaveArch.position.set(rx, 2.08, midZ);
        metroGroup.add(eaveArch);
      }
    });

    // Side glazed upper fanlight screen sheltering stairs from rain while keeping full street visibility
    const sideGlazing = new THREE.Mesh(track(new THREE.PlaneGeometry(4.0, 0.48)), marquiseGlassMat);
    sideGlazing.rotation.y = Math.PI / 2;
    sideGlazing.position.set(rx - sideSign * 0.02, 2.26, -2.02);
    metroGroup.add(sideGlazing);

    // Sinuous Guimard iron cantilever brackets supporting the projecting front glass awning visor
    const bracketCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx, 2.08, -0.06),
      new THREE.Vector3(rx, 2.38, 0.25),
      new THREE.Vector3(rx, 2.54, 0.62),
    ]);
    const frontBracket = new THREE.Mesh(
      track(new THREE.TubeGeometry(bracketCurve, 10, 0.038, 6, false)),
      marquiseFrameMat
    );
    metroGroup.add(frontBracket);
  });

  // Upward-arching glass barrel vault covering the entire stairwell & threshold (rotateX(-PI/2) -> +Z arches UP!)
  const marquiseGeo = track(
    new THREE.CylinderGeometry(1.58, 1.58, 4.72, 20, 1, true, -Math.PI * 0.42, Math.PI * 0.84)
  );
  marquiseGeo.rotateX(-Math.PI / 2);
  const marquiseRoof = new THREE.Mesh(marquiseGeo, marquiseGlassMat);
  marquiseRoof.scale.set(1.06, 0.46, 1);
  marquiseRoof.position.set(0, 2.34, -1.75);
  metroGroup.add(marquiseRoof);

  // Ornamental Art Nouveau curved cast-iron roof ribs & spine ridge spanning the full canopy
  const spineRidge = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.09, 4.76)), marquiseFrameMat);
  spineRidge.position.set(0, 3.07, -1.75);
  metroGroup.add(spineRidge);

  [0.52, -0.08, -1.02, -2.0, -2.98, -3.98].forEach((rz) => {
    const rib = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.58, 0.042, 6, 22, Math.PI * 0.84)),
      marquiseFrameMat
    );
    rib.scale.set(1.06, 0.46, 1);
    rib.rotation.z = Math.PI * 0.08;
    rib.position.set(0, 2.34, rz);
    metroGroup.add(rib);
  });

  // Rear glazed Art Nouveau gable wall & cast-iron vertical mullions closing the back of the covered canopy
  const rearGableGlass = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.54, 20, 0, Math.PI)),
    marquiseGlassMat
  );
  rearGableGlass.scale.set(1.04, 0.45, 1);
  rearGableGlass.position.set(0, 2.34, -4.02);
  const rearTransom = new THREE.Mesh(track(new THREE.BoxGeometry(2.96, 0.08, 0.08)), marquiseFrameMat);
  rearTransom.position.set(0, 2.48, -4.0);
  const rearGlazePanel = new THREE.Mesh(track(new THREE.PlaneGeometry(2.88, 1.38)), marquiseGlassMat);
  rearGlazePanel.position.set(0, 1.78, -4.0);
  metroGroup.add(rearGableGlass, rearTransom, rearGlazePanel);

  // Classic Red/Yellow "M" Parisian Metro Totem Pole beside curb
  const totemPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.07, 3.4, 10)), parisGreenMat);
  totemPole.position.set(-1.92, 1.7, 0.35);
  const totemRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.065, 8, 22)), metroRedRingMat);
  totemRing.position.set(-1.92, 3.45, 0.35);
  const totemDisc = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 20)), metroYellowSignMat);
  totemDisc.rotation.x = Math.PI / 2;
  totemDisc.position.set(-1.92, 3.45, 0.35);
  const totemMLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.28, 0.08)), parisGreenMat);
  totemMLeft.position.set(-2.0, 3.45, 0.35);
  const totemMRight = totemMLeft.clone();
  totemMRight.position.x = -1.84;
  const totemMV1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.18, 0.08)), parisGreenMat);
  totemMV1.position.set(-1.95, 3.48, 0.35);
  totemMV1.rotation.z = 0.45;
  const totemMV2 = totemMV1.clone();
  totemMV2.position.x = -1.89;
  totemMV2.rotation.z = -0.45;
  metroGroup.add(totemPole, totemRing, totemDisc, totemMLeft, totemMRight, totemMV1, totemMV2);

  const metroHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.2, 3.4, 2.8)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  metroHit.position.set(0, 1.6, -0.35);
  metroHit.userData = { interactKind: 'metro_descend' };
  metroGroup.add(metroHit);
  interactiveHits.push(metroHit);
  outdoorsGroup.add(metroGroup);

  // Underground Paris Métro Station (Station Étoile — Ligne 1) + Dark Unlit Tunnel strictly BELOW y = 0!
  // Kept separate from outdoorsGroup so street buildings NEVER leak into the Metro view.
  const metroStationGroup = new THREE.Group();
  const metroTileTex = track(
    (() => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 128;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, 256, 128);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      for (let r = 0; r < 4; r++) {
        const y = r * 32;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
        const off = (r % 2) * 32;
        for (let x = -32; x <= 256; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x + off, y);
          ctx.lineTo(x + off, y + 32);
          ctx.stroke();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(8, 3);
      tex.anisotropy = maxAniso;
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    })()
  );
  const metroTileMat = track(
    new THREE.MeshStandardMaterial({ map: metroTileTex, roughness: 0.28, metalness: 0.06, side: THREE.DoubleSide })
  );
  const metroPlatformMat = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.12 })
  );
  const metroStepGraniteMat = track(
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78, metalness: 0.08 })
  );
  const metroDarkConcreteMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0b0e14, roughness: 0.94, metalness: 0.06, side: THREE.DoubleSide })
  );
  const metroYellowEdgeMat = track(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  const ratpJadeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x00a88f,
      roughness: 0.24,
      metalness: 0.42,
      clearcoat: 0.88,
    })
  );
  const ratpNavyMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e3a8a,
      roughness: 0.28,
      metalness: 0.35,
      clearcoat: 0.75,
    })
  );
  const metroCoachWhiteMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.2,
      metalness: 0.32,
      clearcoat: 0.9,
    })
  );

  // Top landing sill meeting the street curb flush at x = 10.52 (y = 0.06) + 19 realistic granite steps
  const topLanding = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.24, 2.58)), sidewalkMat);
  topLanding.position.set(10.5, 0.02, 15.0);
  metroStationGroup.add(topLanding);

  const mSteps = 19;
  for (let s = 0; s < mSteps; s++) {
    const t = s / (mSteps - 1);
    const sx = THREE.MathUtils.lerp(10.75, 18.52, t);
    const sy = THREE.MathUtils.lerp(-0.08, -5.2, t);
    const riser = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.38, 2.54)), metroStepGraniteMat);
    riser.position.set(sx, sy - 0.04, 15.0);
    riser.receiveShadow = true;
    const tread = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.06, 2.56)), sidewalkMat);
    tread.position.set(sx - 0.02, sy + 0.16, 15.0);
    const brassNose = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.04, 2.54)), bronzeMat);
    brassNose.position.set(sx + 0.21, sy + 0.175, 15.0);
    metroStationGroup.add(riser, tread, brassNose);
  }

  // Descending stairwell tiled side walls + handrails + recessed lights + sloped opaque ceiling
  const mWallShape = new THREE.Shape();
  mWallShape.moveTo(10.35, -2.6);
  mWallShape.lineTo(18.6, -5.6);
  mWallShape.lineTo(18.6, -0.3);
  mWallShape.lineTo(14.35, 0.12);
  mWallShape.lineTo(10.35, 0.12);
  mWallShape.closePath();
  const mWallGeo = track(new THREE.ExtrudeGeometry(mWallShape, { depth: 0.32, bevelEnabled: false }));
  [13.48, 16.2].forEach((wz) => {
    const mw = new THREE.Mesh(mWallGeo, metroTileMat);
    mw.position.set(0, 0, wz);
    metroStationGroup.add(mw);
  });

  // Sloped brass handrails inside the white-tiled stairwell walls
  const stairLen = Math.hypot(8.0, 5.2);
  const stairAngle = Math.atan2(5.2, 8.0);
  [13.9, 16.1].forEach((hz) => {
    const stairRail = new THREE.Mesh(track(new THREE.BoxGeometry(stairLen, 0.055, 0.06)), bronzeMat);
    stairRail.position.set(14.6, -1.72, hz);
    stairRail.rotation.z = -stairAngle;
    metroStationGroup.add(stairRail);
  });

  // Recessed warm stairwell wall lamps + enamel "LIGNE 1" plaque visible right from the street!
  [12.4, 15.6].forEach((lx, idx) => {
    const ly = idx === 0 ? -0.45 : -2.2;
    const bezel = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.14, 0.16)), ironMat);
    bezel.position.set(lx, ly, 13.86);
    const lens = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.52, 0.08, 0.14)),
      track(new THREE.MeshBasicMaterial({ color: 0xfef3c7 }))
    );
    lens.position.set(lx, ly - 0.02, 13.88);
    const stairLight = new THREE.PointLight(0xfef3c7, 5.8, 9.5, 1.5);
    stairLight.position.set(lx, ly - 0.35, 15.0);
    metroStationGroup.add(bezel, lens, stairLight);
  });

  const mSlopeLen = Math.hypot(4.35, 1.6);
  const mSlopeCeil = new THREE.Mesh(track(new THREE.BoxGeometry(mSlopeLen, 0.28, 3.0)), metroTileMat);
  mSlopeCeil.position.set(16.45, -0.82, 15.0);
  mSlopeCeil.rotation.z = -Math.atan2(1.6, 4.35);
  metroStationGroup.add(mSlopeCeil);

  // Main Vaulted Underground Station Hall (x = 18.2..34.0, z = 11.2..21.6, floor y = -5.2)
  const stationFloor = new THREE.Mesh(track(new THREE.BoxGeometry(16.2, 0.4, 6.0)), metroPlatformMat);
  stationFloor.position.set(26.1, -5.4, 14.2);
  const tactileEdge = new THREE.Mesh(track(new THREE.BoxGeometry(15.8, 0.04, 0.28)), metroYellowEdgeMat);
  tactileEdge.position.set(26.1, -5.19, 16.85);
  metroStationGroup.add(stationFloor, tactileEdge);

  // Continuous Track Bed, Running Rails & Sleepers extending from West stub (x=4) -> Station -> Deep Unlit East Tunnel (x=156)
  const fullTrackPitFloor = new THREE.Mesh(track(new THREE.BoxGeometry(154.0, 0.3, 4.8)), deepCryptMat);
  fullTrackPitFloor.position.set(80.0, -6.25, 19.0);
  metroStationGroup.add(fullTrackPitFloor);

  [17.9, 19.7].forEach((rz) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(152.0, 0.14, 0.1)), carAlloyMat);
    rail.position.set(80.0, -6.02, rz);
    metroStationGroup.add(rail);
  });
  const sleeperGeo = track(new THREE.BoxGeometry(0.24, 0.1, 2.4));
  const sleeperInstCount = 152;
  const sleeperInst = new THREE.InstancedMesh(sleeperGeo, darkOakMat, sleeperInstCount);
  const sleeperMat4 = new THREE.Matrix4();
  for (let i = 0; i < sleeperInstCount; i++) {
    sleeperMat4.makeTranslation(4.5 + i * 1.0, -6.08, 18.8);
    sleeperInst.setMatrixAt(i, sleeperMat4);
  }
  sleeperInst.instanceMatrix.needsUpdate = true;
  sleeperInst.computeBoundingSphere();
  metroStationGroup.add(sleeperInst);

  // Fully Sealed Station Walls & True Concave White-Tile Barrel Vault (100% opaque — zero view of buildings above!)
  const stNorthWall = new THREE.Mesh(track(new THREE.BoxGeometry(16.4, 5.0, 0.4)), metroTileMat);
  stNorthWall.position.set(26.1, -3.5, 11.4);
  const stSouthWall = new THREE.Mesh(track(new THREE.BoxGeometry(16.4, 5.2, 0.4)), metroTileMat);
  stSouthWall.position.set(26.1, -3.6, 21.4);
  const stEastUpperBulk = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 5.8)), metroTileMat);
  stEastUpperBulk.position.set(34.1, -3.6, 14.1);
  const stEastTunnelPortalTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 1.8, 5.2)), metroTileMat);
  stEastTunnelPortalTop.position.set(34.1, -1.6, 19.0);
  const stWestWallNorth = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.0, 2.4)), metroTileMat);
  stWestWallNorth.position.set(18.2, -3.5, 12.5);
  const stWestStairLintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 2.1, 3.0)), metroTileMat);
  stWestStairLintel.position.set(18.2, -1.35, 15.0);
  const stWestTunnelPortalTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 1.8, 5.2)), metroTileMat);
  stWestTunnelPortalTop.position.set(18.2, -1.6, 19.0);
  const stWestTrackSide = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 3.6, 0.6)), metroTileMat);
  stWestTrackSide.position.set(18.2, -4.4, 16.6);
  metroStationGroup.add(
    stNorthWall,
    stSouthWall,
    stEastUpperBulk,
    stEastTunnelPortalTop,
    stWestWallNorth,
    stWestStairLintel,
    stWestTunnelPortalTop,
    stWestTrackSide
  );

  // True Upward Barrel Vault Arch spanning z = 11.2 .. 21.6 (peak at y = -0.35, side springing at y = -1.6)
  const stVaultShape = new THREE.Shape();
  stVaultShape.moveTo(-5.2, -1.6);
  stVaultShape.absarc(0, -1.6, 5.2, Math.PI, 0, true);
  stVaultShape.lineTo(5.6, -1.6);
  stVaultShape.lineTo(5.6, 0.05);
  stVaultShape.lineTo(-5.6, 0.05);
  stVaultShape.closePath();
  const stVaultGeo = track(
    new THREE.ExtrudeGeometry(stVaultShape, { depth: 16.4, bevelEnabled: false, curveSegments: 24 })
  );
  stVaultGeo.rotateY(Math.PI / 2);
  const stVault = new THREE.Mesh(stVaultGeo, metroTileMat);
  // In local coords after +90° Y rotation, old +Z extrusion becomes +X, old +X becomes -Z -> position at x=17.9, z=16.4
  stVault.position.set(17.9, -0.35, 16.4);
  stVault.scale.set(1, 0.32, 1);
  // Extra solid flat roof cap right above vault so zero stray rays leak down
  const stRoofCap = new THREE.Mesh(track(new THREE.BoxGeometry(17.0, 0.32, 11.2)), metroDarkConcreteMat);
  stRoofCap.position.set(26.1, -0.32, 16.4);
  metroStationGroup.add(stVault, stRoofCap);

  // Dark Unlit East Tunnel (x = 34.0 .. 156.0, z = 16.5 .. 21.5) — ZERO lights inside!
  const eastTunnelLen = 122.0;
  const eastTunnelMidX = 34.0 + eastTunnelLen / 2;
  const eastTunNorthWall = new THREE.Mesh(
    track(new THREE.BoxGeometry(eastTunnelLen, 5.0, 0.4)),
    metroDarkConcreteMat
  );
  eastTunNorthWall.position.set(eastTunnelMidX, -3.9, 16.5);
  const eastTunSouthWall = new THREE.Mesh(
    track(new THREE.BoxGeometry(eastTunnelLen, 5.0, 0.4)),
    metroDarkConcreteMat
  );
  eastTunSouthWall.position.set(eastTunnelMidX, -3.9, 21.5);
  const eastTunCeil = new THREE.Mesh(
    track(new THREE.BoxGeometry(eastTunnelLen, 0.45, 5.4)),
    metroDarkConcreteMat
  );
  eastTunCeil.position.set(eastTunnelMidX, -1.45, 19.0);
  const eastTunEndWall = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.6, 5.4, 5.4)),
    metroDarkConcreteMat
  );
  eastTunEndWall.position.set(156.0, -3.9, 19.0);
  metroStationGroup.add(eastTunNorthWall, eastTunSouthWall, eastTunCeil, eastTunEndWall);

  // Concrete Tunnel Structural Ribs along the dark East tunnel (only visible in train headlights!)
  const ribGeo = track(new THREE.BoxGeometry(0.38, 4.6, 0.24));
  const topRibGeo = track(new THREE.BoxGeometry(0.38, 0.35, 4.8));
  for (let rx = 38; rx <= 148; rx += 7.5) {
    const rN = new THREE.Mesh(ribGeo, deepCryptMat);
    rN.position.set(rx, -4.0, 16.72);
    const rS = new THREE.Mesh(ribGeo, deepCryptMat);
    rS.position.set(rx, -4.0, 21.28);
    const rT = new THREE.Mesh(topRibGeo, deepCryptMat);
    rT.position.set(rx, -1.78, 19.0);
    metroStationGroup.add(rN, rS, rT);
  }
  // Subtle green wayside departure signal just past the station portal (x = 41), then complete darkness beyond!
  const sigPost = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.72, 0.14)), ironMat);
  sigPost.position.set(41.5, -3.7, 16.82);
  const sigGreen = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.09, 8, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0x22c55e }))
  );
  sigGreen.position.set(41.4, -3.55, 16.82);
  metroStationGroup.add(sigPost, sigGreen);

  // West Tunnel Stub (x = 3.0 .. 18.2, z = 16.6 .. 21.5) enclosing the trailing Metro car cleanly
  const westTunLen = 15.2;
  const westTunMidX = 10.6;
  const westTunN = new THREE.Mesh(track(new THREE.BoxGeometry(westTunLen, 5.0, 0.4)), metroDarkConcreteMat);
  westTunN.position.set(westTunMidX, -3.9, 16.6);
  const westTunS = new THREE.Mesh(track(new THREE.BoxGeometry(westTunLen, 5.0, 0.4)), metroDarkConcreteMat);
  westTunS.position.set(westTunMidX, -3.9, 21.4);
  const westTunC = new THREE.Mesh(track(new THREE.BoxGeometry(westTunLen, 0.45, 5.2)), metroDarkConcreteMat);
  westTunC.position.set(westTunMidX, -1.45, 19.0);
  const westTunCap = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 5.2, 5.2)), metroDarkConcreteMat);
  westTunCap.position.set(3.0, -3.9, 19.0);
  metroStationGroup.add(westTunN, westTunS, westTunC, westTunCap);

  // Iconic Enamel "ÉTOILE · Ligne 1" Platform Plaques + Parisian Metro Bench + Warm Station Lights
  const etoileSignTex = track(
    createPlaqueCanvas('ÉTOILE · LIGNE 1', 'Direction : Tunnel -> Retour Terre', '#ffffff', '#1e3a8a')
  );
  [23.0, 29.0].forEach((px) => {
    const sign = new THREE.Mesh(
      track(new THREE.PlaneGeometry(3.4, 1.08)),
      track(new THREE.MeshBasicMaterial({ map: etoileSignTex }))
    );
    sign.position.set(px, -3.1, 11.65);
    metroStationGroup.add(sign);

    const lampPanel = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.8, 0.14, 0.55)),
      track(new THREE.MeshBasicMaterial({ color: 0xfef9c3 }))
    );
    lampPanel.position.set(px, -1.55, 14.5);
    const stLight = new THREE.PointLight(0xfffbeb, 10.0, 14, 1.6);
    stLight.position.set(px, -1.9, 14.5);
    metroStationGroup.add(lampPanel, stLight);
  });

  const benchSeat = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.12, 0.56)), oakMat);
  benchSeat.position.set(25.5, -4.72, 12.15);
  const benchBack = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.48, 0.1)), oakMat);
  benchBack.position.set(25.5, -4.45, 11.9);
  [-0.95, 0.95].forEach((bx) => {
    const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.48, 0.48)), ratpJadeMat);
    leg.position.set(25.5 + bx, -4.96, 12.15);
    metroStationGroup.add(leg);
  });
  metroStationGroup.add(benchSeat, benchBack);

  // =========================================================================
  // REALISTIC ARTICULATED PARIS MÉTRO RATP MP 05 TRAIN (Ligne 1 · Sculpted Contoured Moquette Seats, See-Through Tinted Glass, Curved Body Profile & Panoramic ATO Front)
  // =========================================================================
  const trainGroup = new THREE.Group();
  trainGroup.position.set(25.8, -5.98, 18.8);

  const metroRubberMat = track(new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.92, metalness: 0.05 }));
  const metroBlackMaskMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0x090e17, roughness: 0.14, metalness: 0.38, clearcoat: 0.94 })
  );
  const metroGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xcfe8ff,
      roughness: 0.06,
      metalness: 0.1,
      transparent: true,
      opacity: 0.34,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const metroSeatShellMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.38, metalness: 0.08 })
  );
  const metroDarkTrimMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.36 })
  );
  const metroSteelMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.22, metalness: 0.88 })
  );
  const metroLedStripMat = track(new THREE.MeshBasicMaterial({ color: 0xfefce8 }));
  const metroDoorActiveMat = track(new THREE.MeshBasicMaterial({ color: 0x22c55e }));

  // Authentic RATP MP 05 woven moquette fabric textures (cobalt/turquoise geometric dot weave + saffron priority weave)
  const createMoquetteTexture = (baseHex: string, accents: string[]) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle woven textile warp/weft grain
    for (let y = 0; y < 256; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, y, 256, 2);
    }
    for (let x = 0; x < 256; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(x, 0, 2, 256);
    }

    // Iconic Parisian geometric speckled upholstery motif
    for (let i = 0; i < 220; i++) {
      const px = (i * 59 + 17) % 256;
      const py = (i * 103 + 29) % 256;
      ctx.fillStyle = accents[i % accents.length];
      ctx.globalAlpha = 0.78;
      if (i % 4 === 0) {
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (i % 4 === 1) {
        ctx.fillRect(px, py, 6, 3);
      } else {
        ctx.beginPath();
        ctx.arc(px, py, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.2, 2.2);
    tex.anisotropy = maxAniso;
    return tex;
  };

  const moquetteBlueTex = track(createMoquetteTexture('#0f3d7a', ['#2dd4bf', '#38bdf8', '#facc15', '#e0f2fe']));
  const moquettePriorityTex = track(createMoquetteTexture('#b45309', ['#fbbf24', '#fde047', '#fff7ed', '#f97316']));
  const metroSeatMoquetteMat = track(
    new THREE.MeshStandardMaterial({ map: moquetteBlueTex, roughness: 0.88, metalness: 0.03 })
  );
  const metroPrioritySeatMat = track(
    new THREE.MeshStandardMaterial({ map: moquettePriorityTex, roughness: 0.86, metalness: 0.03 })
  );

  const metroFloorTex = track(
    (() => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 620; i++) {
        const px = (i * 53 + 11) % 256;
        const py = (i * 97 + 19) % 256;
        ctx.fillStyle = i % 3 === 0 ? '#94a3b8' : i % 3 === 1 ? '#0f172a' : '#38bdf8';
        ctx.globalAlpha = i % 3 === 2 ? 0.25 : 0.42;
        ctx.fillRect(px, py, 2, 2);
      }
      ctx.globalAlpha = 1;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(10, 2);
      tex.anisotropy = maxAniso;
      return tex;
    })()
  );
  const metroCabinFloorMat = track(
    new THREE.MeshStandardMaterial({ map: metroFloorTex, roughness: 0.74, metalness: 0.08 })
  );

  const routeMapTex = track(
    (() => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 76;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 512, 76);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 512, 24);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(14, 4, 24, 16);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText('1', 22, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('ÉTOILE  →  CONCORDE  →  CHÂTELET  →  TERRE', 48, 16);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(24, 44, 464, 7);
      for (let i = 0; i < 12; i++) {
        const sx = 34 + i * 40;
        ctx.fillStyle = i === 0 ? '#16a34a' : '#0f172a';
        ctx.beginPath();
        ctx.arc(sx, 47.5, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = i === 0 ? '#bbf7d0' : '#ffffff';
        ctx.beginPath();
        ctx.arc(sx, 47.5, 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      return tex;
    })()
  );
  const routeMapMat = track(
    new THREE.MeshStandardMaterial({
      map: routeMapTex,
      emissiveMap: routeMapTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.42,
    })
  );

  // Reusable sculpted ergonomic MP 05 seat geometries (2D side profile extruded cleanly to 0.41m seat width)
  const seatShellShape = new THREE.Shape();
  seatShellShape.moveTo(-0.2, 0.0);
  seatShellShape.lineTo(0.2, 0.0);
  seatShellShape.quadraticCurveTo(0.24, 0.01, 0.24, 0.06);
  seatShellShape.lineTo(-0.08, 0.07);
  seatShellShape.quadraticCurveTo(-0.15, 0.22, -0.18, 0.48);
  seatShellShape.quadraticCurveTo(-0.19, 0.66, -0.14, 0.72);
  seatShellShape.lineTo(-0.2, 0.72);
  seatShellShape.quadraticCurveTo(-0.25, 0.54, -0.24, 0.26);
  seatShellShape.quadraticCurveTo(-0.23, 0.05, -0.2, 0.0);
  seatShellShape.closePath();
  const seatShellGeo = track(
    new THREE.ExtrudeGeometry(seatShellShape, {
      depth: 0.4,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 3,
      curveSegments: 10,
    })
  );
  seatShellGeo.translate(0, 0, -0.2);

  const seatBaseCushionShape = new THREE.Shape();
  seatBaseCushionShape.moveTo(-0.12, 0.06);
  seatBaseCushionShape.lineTo(0.2, 0.045);
  seatBaseCushionShape.quadraticCurveTo(0.25, 0.05, 0.25, 0.1);
  seatBaseCushionShape.quadraticCurveTo(0.23, 0.13, 0.17, 0.135);
  seatBaseCushionShape.quadraticCurveTo(0.02, 0.115, -0.12, 0.13);
  seatBaseCushionShape.closePath();
  const seatBaseCushionGeo = track(
    new THREE.ExtrudeGeometry(seatBaseCushionShape, {
      depth: 0.37,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.015,
      bevelSegments: 3,
      curveSegments: 8,
    })
  );
  seatBaseCushionGeo.translate(0, 0, -0.185);

  const seatBackPadShape = new THREE.Shape();
  seatBackPadShape.moveTo(-0.14, 0.13);
  seatBackPadShape.lineTo(-0.08, 0.135);
  seatBackPadShape.quadraticCurveTo(-0.07, 0.32, -0.11, 0.56);
  seatBackPadShape.quadraticCurveTo(-0.11, 0.68, -0.145, 0.7);
  seatBackPadShape.lineTo(-0.185, 0.68);
  seatBackPadShape.quadraticCurveTo(-0.2, 0.42, -0.14, 0.13);
  seatBackPadShape.closePath();
  const seatBackPadGeo = track(
    new THREE.ExtrudeGeometry(seatBackPadShape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 3,
      curveSegments: 8,
    })
  );
  seatBackPadGeo.translate(0, 0, -0.18);

  const grabArcGeo = track(new THREE.TorusGeometry(0.065, 0.012, 8, 12, Math.PI * 0.65));
  const seatPedestalGeo = track(new THREE.BoxGeometry(0.18, 0.06, 0.72));
  const seatArmrestGeo = track(new THREE.BoxGeometry(0.28, 0.045, 0.045));

  // Build one realistic individual contoured MP 05 bucket seat (facing +X when facingDir = 1, -X when -1)
  const buildSculptedMetroSeat = (
    localX: number,
    localZ: number,
    facingDir: 1 | -1,
    isPriority: boolean,
    isAisleSeat: boolean,
    aisleWorldSign: 1 | -1
  ) => {
    const sg = new THREE.Group();
    sg.position.set(localX, 1.15, localZ);
    if (facingDir < 0) sg.rotation.y = Math.PI;

    const aisleLocalSign = facingDir > 0 ? aisleWorldSign : -aisleWorldSign;
    const moquetteMat = isPriority ? metroPrioritySeatMat : metroSeatMoquetteMat;
    const shell = new THREE.Mesh(seatShellGeo, metroSeatShellMat);
    const bottomPad = new THREE.Mesh(seatBaseCushionGeo, moquetteMat);
    const backPad = new THREE.Mesh(seatBackPadGeo, moquetteMat);

    // Top outer stainless grab handle integrated into seat shell crest on the aisle corner
    const topGrab = new THREE.Mesh(grabArcGeo, metroSteelMat);
    topGrab.position.set(-0.16, 0.72, isAisleSeat ? aisleLocalSign * 0.16 : 0);
    topGrab.rotation.z = Math.PI * 0.25;
    sg.add(shell, bottomPad, backPad, topGrab);

    if (isAisleSeat) {
      // Sculpted dark charcoal armrest / hip guard on the aisle edge
      const arm = new THREE.Mesh(seatArmrestGeo, metroDarkTrimMat);
      const armZ = aisleLocalSign * 0.21;
      arm.position.set(0.02, 0.26, armZ);
      const armPost = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.18, 0.04)), metroDarkTrimMat);
      armPost.position.set(-0.08, 0.17, armZ);
      sg.add(arm, armPost);
    }
    return sg;
  };

  // Build a realistic folded wall-mounted RATP strapontin (jump seat) in door vestibules
  const buildFoldedStrapontin = (localX: number, wallZ: number, isPriority: boolean) => {
    const fg = new THREE.Group();
    fg.position.set(localX, 1.24, wallZ);
    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.5, 0.04)), metroSeatShellMat);
    const pad = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.4, 0.42, 0.05)),
      isPriority ? metroPrioritySeatMat : metroSeatMoquetteMat
    );
    pad.position.z = wallZ < 0 ? 0.03 : -0.03;
    const hinge = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.48, 8)), metroSteelMat);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.y = -0.22;
    fg.add(frame, pad, hinge);
    return fg;
  };

  // Authentic Paris Métro MP 05 Rubber-Tired Bogie (Michelin tires + inner steel safety wheels + 4 horizontal guide wheels + air springs + 3rd-rail pickup shoes)
  const buildMetroBogie = (bx: number) => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0, 0);
    const frameBeam = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.24, 1.72)), ironMat);
    frameBeam.position.y = 0.28;
    const crossBolster = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.28, 2.08)), ironMat);
    crossBolster.position.y = 0.34;
    bg.add(frameBeam, crossBolster);

    [-0.96, 0.96].forEach((wz) => {
      [-0.76, 0.76].forEach((wx) => {
        const tire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 22)), metroRubberMat);
        tire.rotation.x = Math.PI / 2;
        tire.position.set(wx, 0.24, wz);
        const steelWheel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.27, 0.27, 0.08, 16)), carAlloyMat);
        steelWheel.rotation.x = Math.PI / 2;
        steelWheel.position.set(wx, 0.24, wz * 0.78);
        const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 0.27, 12)), metroSteelMat);
        hub.rotation.x = Math.PI / 2;
        hub.position.set(wx, 0.24, wz);
        const airBellow = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.12, 0.24, 12)), metroRubberMat);
        airBellow.position.set(wx * 0.84, 0.42, wz * 0.82);
        bg.add(tire, steelWheel, hub, airBellow);
      });
      // Horizontal corner guide wheels gripping the guide rails
      [-1.18, 1.18].forEach((gx) => {
        const guideTire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 14)), metroRubberMat);
        guideTire.position.set(gx, 0.22, wz * 1.18);
        bg.add(guideTire);
      });
      // 3rd-rail power collector shoe beam
      const shoeBeam = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.08, 0.1)), metroDarkTrimMat);
      shoeBeam.position.set(0, 0.16, wz * 1.14);
      const copperShoe = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.05, 0.14)), bronzeMat);
      copperShoe.position.set(0, 0.12, wz * 1.18);
      bg.add(shoeBeam, copperShoe);
    });
    return bg;
  };

  // Closed RATP MP 05 double sliding door pair (jade-turquoise leaves + large clear tinted windows + push button + status bar)
  const buildClosedDoubleDoor = (cx: number, cz: number) => {
    const dg = new THREE.Group();
    dg.position.set(cx, 0, cz);
    const outSign = cz < 0 ? -1 : 1;

    const sill = new THREE.Mesh(track(new THREE.BoxGeometry(1.76, 0.06, 0.18)), metroSteelMat);
    sill.position.y = 0.81;
    const header = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 0.42, 0.14)), metroCoachWhiteMat);
    header.position.y = 2.74;
    const headerNavy = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 0.09, 0.15)), ratpNavyMat);
    headerNavy.position.y = 2.53;
    const statusLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.045, 0.05)), metroDoorActiveMat);
    statusLed.position.set(0, 2.86, outSign * 0.075);
    dg.add(sill, header, headerNavy, statusLed);

    // Illuminated dynamic Ligne 1 route map over interior door header
    const doorRouteMap = new THREE.Mesh(track(new THREE.PlaneGeometry(1.52, 0.22)), routeMapMat);
    doorRouteMap.position.set(0, 2.68, -outSign * 0.08);
    if (outSign > 0) doorRouteMap.rotation.y = Math.PI;
    dg.add(doorRouteMap);

    [-0.43, 0.43].forEach((lx) => {
      const leaf = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 1.9, 0.075)), ratpJadeMat);
      leaf.position.set(lx, 1.77, 0);
      // Framed panoramic see-through glass window (left, right, top, bottom mullions + real glass center)
      const frameTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.1, 0.085)), metroBlackMaskMat);
      frameTop.position.set(0, 0.72, 0);
      const frameBot = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.08, 0.085)), metroBlackMaskMat);
      frameBot.position.set(0, -0.24, 0);
      const frameL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.94, 0.085)), metroBlackMaskMat);
      frameL.position.set(-0.3, 0.24, 0);
      const frameR = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.94, 0.085)), metroBlackMaskMat);
      frameR.position.set(0.3, 0.24, 0);
      const pane = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.86, 0.03)), metroGlassMat);
      pane.position.set(0, 0.24, 0);
      const rubber = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 1.88, 0.095)), metroRubberMat);
      rubber.position.set(lx < 0 ? 0.4 : -0.4, 0, 0);
      const handle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8)), metroSteelMat);
      handle.position.set(lx < 0 ? 0.26 : -0.26, -0.06, outSign * 0.055);
      // Glowing green RATP door-open button
      const btnRing = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.042, 0.02, 12)), metroDoorActiveMat);
      btnRing.rotation.x = Math.PI / 2;
      btnRing.position.set(lx < 0 ? 0.24 : -0.24, -0.34, outSign * 0.045);
      leaf.add(frameTop, frameBot, frameL, frameR, pane, rubber, handle, btnRing);
      dg.add(leaf);
    });
    return dg;
  };

  // Curved MP 05 Lower Body Profile Extrusion Helper (authentic tumblehome flare from sill y=0.72 up to beltline y=1.52)
  const buildCurvedCoachWallSection = (widthX: number, centerX: number, sideZ: number) => {
    const wg = new THREE.Group();
    const outSign = sideZ < 0 ? -1 : 1;

    // Lower pearl-white sculpted body panel with subtle outward tumblehome curve
    const lowerProfile = new THREE.Shape();
    lowerProfile.moveTo(0, 0.72);
    lowerProfile.lineTo(0.11, 0.72);
    lowerProfile.quadraticCurveTo(0.17, 1.12, 0.14, 1.52);
    lowerProfile.lineTo(0.0, 1.52);
    lowerProfile.closePath();
    const lowerGeo = track(
      new THREE.ExtrudeGeometry(lowerProfile, { depth: widthX, bevelEnabled: false, curveSegments: 6 })
    );
    if (outSign > 0) {
      lowerGeo.rotateY(-Math.PI / 2);
      lowerGeo.translate(centerX + widthX / 2, 0, 1.24);
    } else {
      lowerGeo.rotateY(Math.PI / 2);
      lowerGeo.translate(centerX - widthX / 2, 0, -1.24);
    }
    const lowerHull = new THREE.Mesh(lowerGeo, metroCoachWhiteMat);

    // Crisp RATP Jade-Turquoise lower belt stripe
    const jadeAccent = new THREE.Mesh(track(new THREE.BoxGeometry(widthX, 0.14, 0.03)), ratpJadeMat);
    jadeAccent.position.set(centerX, 1.46, outSign * 1.385);

    // Continuous glossy black window perimeter mullions (top, bottom, left, right — open center for real see-through glass!)
    const winBotRail = new THREE.Mesh(track(new THREE.BoxGeometry(widthX, 0.09, 0.11)), metroBlackMaskMat);
    winBotRail.position.set(centerX, 1.56, sideZ);
    const winTopRail = new THREE.Mesh(track(new THREE.BoxGeometry(widthX, 0.1, 0.11)), metroBlackMaskMat);
    winTopRail.position.set(centerX, 2.52, sideZ);
    [-widthX * 0.46, widthX * 0.46].forEach((px) => {
      const pillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.92, 0.11)), metroBlackMaskMat);
      pillar.position.set(centerX + px, 2.04, sideZ);
      wg.add(pillar);
    });
    // Horizontal upper hopper vent transom bar (authentic MP 05 tilting upper window!)
    const hopperBar = new THREE.Mesh(track(new THREE.BoxGeometry(widthX - 0.18, 0.035, 0.09)), metroBlackMaskMat);
    hopperBar.position.set(centerX, 2.31, sideZ);

    // True semi-transparent tinted tempered glass pane (shows interior seats & passengers cleanly!)
    const glassPane = new THREE.Mesh(track(new THREE.BoxGeometry(widthX - 0.18, 0.88, 0.025)), metroGlassMat);
    glassPane.position.set(centerX, 2.04, sideZ);

    // Upper cant-rail white frieze + slate-navy roof edge
    const upperWhite = new THREE.Mesh(track(new THREE.BoxGeometry(widthX, 0.34, 0.12)), metroCoachWhiteMat);
    upperWhite.position.set(centerX, 2.74, sideZ * 0.985);
    const navyRibbon = new THREE.Mesh(track(new THREE.BoxGeometry(widthX, 0.1, 0.13)), ratpNavyMat);
    navyRibbon.position.set(centerX, 2.6, sideZ * 0.99);

    // Interior dynamic Ligne 1 route strip mounted inside above the side window
    const routePanel = new THREE.Mesh(track(new THREE.PlaneGeometry(Math.min(1.68, widthX - 0.24), 0.22)), routeMapMat);
    routePanel.position.set(centerX, 2.67, sideZ - outSign * 0.08);
    if (outSign > 0) routePanel.rotation.y = Math.PI;

    wg.add(lowerHull, jadeAccent, winBotRail, winTopRail, hopperBar, glassPane, upperWhite, navyRibbon, routePanel);
    return wg;
  };

  // Detailed MP 05 Coach Side Bay: curved exterior walls, closed center door, face-to-face sculpted seat carrés, glass windbreaks & tripod poles
  const buildCoachSideBay = (centerX: number, bayWidth: number, hasMidClosedDoor: boolean) => {
    const bay = new THREE.Group();
    bay.position.x = centerX;

    const sectionWidth = hasMidClosedDoor ? (bayWidth - 1.76) * 0.5 : bayWidth;
    const sectionOffsets = hasMidClosedDoor
      ? [-(0.88 + sectionWidth * 0.5), 0.88 + sectionWidth * 0.5]
      : [0];

    sectionOffsets.forEach((sx, sIdx) => {
      bay.add(buildCurvedCoachWallSection(sectionWidth, sx, 1.32));
      bay.add(buildCurvedCoachWallSection(sectionWidth, sx, -1.32));

      // Face-to-face 4-seat transverse bay ("carré de 4 places") on BOTH -Z and +Z sides!
      [-1, 1].forEach((szSign) => {
        // Cantilevered wall-mounted aluminum support beam under each 2-seat row
        [-0.58, 0.58].forEach((rx) => {
          const beam = new THREE.Mesh(seatPedestalGeo, metroDarkTrimMat);
          beam.position.set(sx + rx, 1.12, szSign * 0.92);
          const wallFoot = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.36, 0.08)), metroDarkTrimMat);
          wallFoot.position.set(sx + rx, 0.92, szSign * 1.22);
          bay.add(beam, wallFoot);
        });

        const isPriorityRow = sIdx === 0 && szSign < 0;
        const aisleWorldSign = (szSign < 0 ? 1 : -1) as 1 | -1;
        // Row facing +X (outer window seat + aisle seat)
        bay.add(buildSculptedMetroSeat(sx - 0.58, szSign * 1.04, 1, isPriorityRow, false, aisleWorldSign));
        bay.add(buildSculptedMetroSeat(sx - 0.58, szSign * 0.62, 1, isPriorityRow, true, aisleWorldSign));
        // Opposing row facing -X (outer window seat + aisle seat)
        bay.add(buildSculptedMetroSeat(sx + 0.58, szSign * 1.04, -1, false, false, aisleWorldSign));
        bay.add(buildSculptedMetroSeat(sx + 0.58, szSign * 0.62, -1, false, true, aisleWorldSign));
      });
    });

    if (hasMidClosedDoor) {
      bay.add(buildClosedDoubleDoor(0, 1.32), buildClosedDoubleDoor(0, -1.32));

      // Clear tempered-glass + brushed-stainless windbreak screens flanking the doorway
      [-0.94, 0.94].forEach((wx) => {
        [-0.86, 0.86].forEach((wz) => {
          const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 1.88, 8)), metroSteelMat);
          post.position.set(wx, 1.72, wz);
          const wallPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 1.88, 8)), metroSteelMat);
          wallPost.position.set(wx, 1.72, wz * 1.44);
          const topBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8)), metroSteelMat);
          topBar.rotation.x = Math.PI / 2;
          topBar.position.set(wx, 2.34, wz * 1.22);
          const screen = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 1.08, 0.42)), metroGlassMat);
          screen.position.set(wx, 1.78, wz * 1.22);
          bay.add(post, wallPost, topBar, screen);
        });
      });

      // Central tripod stanchion pole in the closed-door vestibule (out of the center boarding vestibule!)
      const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.026, 0.026, 2.18, 10)), metroSteelMat);
      pole.position.set(0, 1.88, 0);
      const gripRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.08, 0.018, 8, 18)), metroPrioritySeatMat);
      gripRing.rotation.x = Math.PI / 2;
      gripRing.position.set(0, 1.92, 0);
      bay.add(pole, gripRing);
    }

    return bay;
  };

  // Helper: hanging ergonomic passenger grab straps along overhead handrails
  const addGrabStraps = (xStart: number, xEnd: number, zPos: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const sx = THREE.MathUtils.lerp(xStart, xEnd, (i + 0.5) / count);
      const stem = new THREE.Mesh(track(new THREE.BoxGeometry(0.024, 0.22, 0.024)), metroRubberMat);
      stem.position.set(sx, 2.43, zPos);
      const ringLoop = new THREE.Mesh(track(new THREE.TorusGeometry(0.052, 0.013, 6, 14)), metroPrioritySeatMat);
      ringLoop.position.set(sx, 2.28, zPos);
      trainGroup.add(stem, ringLoop);
    }
  };

  // --- CAR 1 (Lead Automated Motor Car: local x = -7.0 .. +7.0) ---
  const car1Floor = new THREE.Mesh(track(new THREE.BoxGeometry(14.0, 0.16, 2.76)), metroCabinFloorMat);
  car1Floor.position.set(0, 0.72, 0);
  const car1Skirt = new THREE.Mesh(track(new THREE.BoxGeometry(13.8, 0.32, 2.54)), ironMat);
  car1Skirt.position.set(0, 0.5, 0);

  // Underbody traction inverter, brake resistors & air reservoir tanks
  [-1.85, 1.85].forEach((ux) => {
    const invBox = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.34, 2.22)), carAlloyMat);
    invBox.position.set(ux, 0.42, 0);
    const airTank = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.16, 1.4, 12)), ratpNavyMat);
    airTank.rotation.z = Math.PI / 2;
    airTank.position.set(ux, 0.36, -1.14);
    trainGroup.add(invBox, airTank);
  });

  // Curved Arched Pearl-White Roof (visible curved ceiling vault inside + aerodynamic exterior shell) + Rooftop HVAC Units + Twin Ceiling LED Cove Diffusers
  const roofArcGeo = track(new THREE.CylinderGeometry(1.42, 1.42, 14.0, 24, 1, false, -Math.PI * 0.37, Math.PI * 0.74));
  roofArcGeo.rotateZ(Math.PI / 2);
  roofArcGeo.rotateX(-Math.PI / 2);
  const metroRoofVaultMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.22,
      metalness: 0.28,
      clearcoat: 0.85,
      side: THREE.DoubleSide,
    })
  );
  const car1Roof = new THREE.Mesh(roofArcGeo, metroRoofVaultMat);
  car1Roof.scale.set(1, 0.36, 1.05);
  car1Roof.position.set(0, 2.75, 0);
  [-1.33, 1.33].forEach((rz) => {
    const roofNavyTrim = new THREE.Mesh(track(new THREE.BoxGeometry(13.9, 0.08, 0.1)), ratpNavyMat);
    roofNavyTrim.position.set(0, 2.93, rz);
    trainGroup.add(roofNavyTrim);
  });
  [-3.8, 3.8].forEach((hx) => {
    const hvac = new THREE.Mesh(track(new THREE.BoxGeometry(2.55, 0.22, 1.72)), carAlloyMat);
    hvac.position.set(hx, 3.31, 0);
    const hvacGrille = new THREE.Mesh(track(new THREE.BoxGeometry(2.15, 0.05, 1.35)), ironMat);
    hvacGrille.position.set(hx, 3.44, 0);
    trainGroup.add(hvac, hvacGrille);
  });
  [-0.56, 0.56].forEach((lz) => {
    const ledCove = new THREE.Mesh(track(new THREE.BoxGeometry(13.2, 0.045, 0.18)), metroLedStripMat);
    ledCove.position.set(0, 3.16, lz);
    trainGroup.add(ledCove);
  });

  trainGroup.add(car1Floor, car1Skirt, car1Roof);
  trainGroup.add(buildMetroBogie(-4.6), buildMetroBogie(4.6));
  trainGroup.add(buildCoachSideBay(-4.15, 5.7, true), buildCoachSideBay(4.15, 5.7, true));

  // Brushed Steel Overhead Handrails & Hanging Grab Loops running cleanly down Car 1
  [-0.48, 0.48].forEach((rz) => {
    const overheadRail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 13.0, 8)), metroSteelMat);
    overheadRail.rotation.z = Math.PI / 2;
    overheadRail.position.set(0, 2.56, rz);
    trainGroup.add(overheadRail);
    addGrabStraps(-6.0, 6.0, rz, 7);
  });

  // Center Vestibule: Clear Boarding Threshold, Folded Wall Strapontins (+Z), Windscreen Partitions & Animated Sliding Doors (-Z)
  const centerSill = new THREE.Mesh(track(new THREE.BoxGeometry(2.68, 0.06, 0.24)), metroSteelMat);
  centerSill.position.set(0, 0.81, -1.32);
  const gapFiller = new THREE.Mesh(track(new THREE.BoxGeometry(2.46, 0.04, 0.18)), metroYellowEdgeMat);
  gapFiller.position.set(0, 0.78, -1.46);
  const doorHeader = new THREE.Mesh(track(new THREE.BoxGeometry(2.74, 0.44, 0.16)), metroCoachWhiteMat);
  doorHeader.position.set(0, 2.78, -1.32);
  const doorHeaderNavy = new THREE.Mesh(track(new THREE.BoxGeometry(2.74, 0.1, 0.17)), ratpNavyMat);
  doorHeaderNavy.position.set(0, 2.54, -1.32);
  const centerDoorStatus = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.05, 0.06)), metroDoorActiveMat);
  centerDoorStatus.position.set(0, 2.89, -1.42);

  // Opposite (+Z) center closed double doors + folded strapontins flanking the doorway
  trainGroup.add(
    centerSill,
    gapFiller,
    doorHeader,
    doorHeaderNavy,
    centerDoorStatus,
    buildClosedDoubleDoor(0, 1.32),
    buildFoldedStrapontin(-1.12, 1.24, false),
    buildFoldedStrapontin(1.12, 1.24, true)
  );

  // Tempered-glass windbreaks flanking the central boarding vestibule (-1.35 & +1.35)
  [-1.32, 1.32].forEach((wx) => {
    [-0.86, 0.86].forEach((wz) => {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 1.88, 8)), metroSteelMat);
      post.position.set(wx, 1.72, wz);
      const screen = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 1.08, 0.42)), metroGlassMat);
      screen.position.set(wx, 1.78, wz * 1.22);
      trainGroup.add(post, screen);
    });
  });

  // Animated Center Sliding Double Doors (must remain named trainDoorLeft & trainDoorRight directly under trainGroup!)
  const buildSlidingDoorLeaf = (initX: number) => {
    const leaf = new THREE.Mesh(track(new THREE.BoxGeometry(1.26, 1.96, 0.085)), ratpJadeMat);
    leaf.position.set(initX, 1.78, -1.24);
    const frameTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.1, 0.095)), metroBlackMaskMat);
    frameTop.position.set(0, 0.76, 0);
    const frameBot = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.09, 0.095)), metroBlackMaskMat);
    frameBot.position.set(0, -0.28, 0);
    const frameL = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 1.04, 0.095)), metroBlackMaskMat);
    frameL.position.set(-0.42, 0.24, 0);
    const frameR = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 1.04, 0.095)), metroBlackMaskMat);
    frameR.position.set(0.42, 0.24, 0);
    const windowPane = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.94, 0.03)), metroGlassMat);
    windowPane.position.set(0, 0.24, 0);
    const doorSeal = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.94, 0.105)), metroRubberMat);
    doorSeal.position.set(initX < 0 ? 0.6 : -0.6, 0, 0);
    const handle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.46, 8)), metroSteelMat);
    handle.position.set(initX < 0 ? 0.4 : -0.4, -0.05, -0.055);
    const safetyStripe = new THREE.Mesh(track(new THREE.BoxGeometry(1.08, 0.055, 0.095)), metroPrioritySeatMat);
    safetyStripe.position.set(0, -0.78, 0);
    leaf.add(frameTop, frameBot, frameL, frameR, windowPane, doorSeal, handle, safetyStripe);
    trainGroup.add(leaf);
    return leaf;
  };
  const trainDoorLeft = buildSlidingDoorLeaf(-1.82);
  const trainDoorRight = buildSlidingDoorLeaf(1.82);

  // Sleek Aerodynamic MP 05 Front Nose (x = +6.95..+8.65): Pearl-White Brow + RATP Jade Nose + Panoramic ATO Windshield (see-through into tunnel!)
  const noseShape = new THREE.Shape();
  noseShape.moveTo(0, 0.36);
  noseShape.lineTo(1.24, 0.36);
  noseShape.quadraticCurveTo(1.66, 0.62, 1.48, 1.46);
  noseShape.lineTo(0.84, 1.48);
  noseShape.lineTo(0, 1.48);
  noseShape.closePath();
  const noseGeo = track(
    new THREE.ExtrudeGeometry(noseShape, { depth: 2.52, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 4 })
  );
  noseGeo.translate(0, 0, -1.26);
  const frontNose = new THREE.Mesh(noseGeo, ratpJadeMat);
  frontNose.position.set(6.95, 0, 0);

  // Sculpted upper pearl-white aerodynamic brow & A-pillars framing the panoramic front windshield
  const browShape = new THREE.Shape();
  browShape.moveTo(0, 2.74);
  browShape.lineTo(0.76, 2.74);
  browShape.quadraticCurveTo(0.62, 3.08, 0, 3.14);
  browShape.closePath();
  const browGeo = track(
    new THREE.ExtrudeGeometry(browShape, { depth: 2.48, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 3 })
  );
  browGeo.translate(0, 0, -1.24);
  const frontBrow = new THREE.Mesh(browGeo, metroCoachWhiteMat);
  frontBrow.position.set(6.95, 0, 0);

  // Open A-pillar black visor surrounds (left & right + lower + upper, leaving clear panoramic glass in the center!)
  [-1.2, 1.2].forEach((pz) => {
    const aPillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.56, 0.22)), metroBlackMaskMat);
    aPillar.position.set(7.84, 2.08, pz);
    aPillar.rotation.z = 0.38;
    const cabSideWin = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 0.96, 0.04)), metroGlassMat);
    cabSideWin.position.set(7.38, 2.06, pz * 1.07);
    const mirror = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.24, 0.12)), metroBlackMaskMat);
    mirror.position.set(7.52, 2.28, pz * 1.15);
    trainGroup.add(aPillar, cabSideWin, mirror);
  });
  const frontWindshield = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 1.28, 2.18)), metroGlassMat);
  frontWindshield.position.set(7.86, 2.08, 0);
  frontWindshield.rotation.z = 0.38;
  const wiperArm = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.72, 0.04)), metroRubberMat);
  wiperArm.position.set(7.98, 1.9, -0.2);
  wiperArm.rotation.set(0.32, 0, 0.38);

  // Lower black energy-absorbing bumper skirt + corner rub-strips + Automatic Scharfenberg coupler
  const frontBumper = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.32, 2.6)), metroRubberMat);
  frontBumper.position.set(8.46, 0.5, 0);
  const couplerShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 10)), ironMat);
  couplerShaft.rotation.z = Math.PI / 2;
  couplerShaft.position.set(8.66, 0.44, 0);
  const couplerHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.22, 0.34)), ironMat);
  couplerHead.position.set(8.96, 0.44, 0);

  // Illuminated LED matrix destination sign integrated cleanly in upper windshield brow
  const destMarqueeTex = track(createPlaqueCanvas('1 · TERRE', 'Direct · Tunnel Étoile', '#fde047', '#090d16'));
  const frontDestMarquee = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.42, 0.3)),
    track(new THREE.MeshBasicMaterial({ map: destMarqueeTex }))
  );
  frontDestMarquee.rotation.y = Math.PI / 2;
  frontDestMarquee.position.set(7.72, 2.66, 0);

  // Twin recessed projector LED headlights + red marker tail lights
  [-0.86, 0.86].forEach((hz) => {
    const bezel = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.42, 0.46)), metroBlackMaskMat);
    bezel.position.set(8.42, 1.12, hz);
    const hl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 12)), headlightMat);
    hl.rotation.z = Math.PI / 2;
    hl.position.set(8.46, 1.05, hz);
    const tl = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.1, 0.24)), taillightMat);
    tl.position.set(8.44, 1.25, hz);
    trainGroup.add(bezel, hl, tl);
  });

  const trainHeadSpot = new THREE.SpotLight(0xfffbeb, 56.0, 82, Math.PI * 0.27, 0.44, 1.05);
  trainHeadSpot.position.set(8.5, 1.25, 0);
  const trainSpotTarget = new THREE.Object3D();
  trainSpotTarget.position.set(36.0, 0.75, 0);
  trainGroup.add(trainHeadSpot, trainSpotTarget);
  trainHeadSpot.target = trainSpotTarget;

  // Open Driverless Ligne 1 ATO Observation Desk + Stainless Panoramic Leaning Rail (clear front view out the windshield!)
  const cabConsole = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.62, 1.98)), metroDarkTrimMat);
  cabConsole.position.set(7.42, 1.15, 0);
  const cabScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.42, 0.22)),
    track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
  );
  cabScreen.rotation.y = -Math.PI / 2;
  cabScreen.rotation.x = -0.35;
  cabScreen.position.set(7.16, 1.5, 0.25);
  const emergButton = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 10)), taillightMat);
  emergButton.position.set(7.24, 1.48, -0.35);
  const frontLeanRail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 1.85, 8)), metroSteelMat);
  frontLeanRail.rotation.x = Math.PI / 2;
  frontLeanRail.position.set(6.95, 1.66, 0);
  [-0.86, 0.86].forEach((lz) => {
    const railLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.9, 8)), metroSteelMat);
    railLeg.position.set(6.95, 1.22, lz);
    trainGroup.add(railLeg);
  });

  trainGroup.add(
    frontNose,
    frontBrow,
    frontWindshield,
    wiperArm,
    frontBumper,
    couplerShaft,
    couplerHead,
    frontDestMarquee,
    cabConsole,
    cabScreen,
    emergButton,
    frontLeanRail
  );

  // --- RIBBED BOA INTER-CAR GANGWAY (-8.0..-7.0) + CAR 2 (Trailing Car: -21.0..-8.0) ---
  for (let b = 0; b < 7; b++) {
    const isOuter = b % 2 === 0;
    const rib = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.15, isOuter ? 2.38 : 2.24, isOuter ? 2.26 : 2.12)),
      metroRubberMat
    );
    rib.position.set(-7.08 - b * 0.15, 1.86, 0);
    trainGroup.add(rib);
  }
  const gangwayFloor = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.14, 2.0)), metroSteelMat);
  gangwayFloor.position.set(-7.5, 0.74, 0);

  const car2Floor = new THREE.Mesh(track(new THREE.BoxGeometry(13.0, 0.16, 2.76)), metroCabinFloorMat);
  car2Floor.position.set(-14.5, 0.72, 0);
  const car2Skirt = new THREE.Mesh(track(new THREE.BoxGeometry(12.8, 0.32, 2.54)), ironMat);
  car2Skirt.position.set(-14.5, 0.5, 0);
  const car2Roof = new THREE.Mesh(roofArcGeo, metroRoofVaultMat);
  car2Roof.scale.set(0.92, 0.36, 1.05);
  car2Roof.position.set(-14.5, 2.75, 0);
  [-1.33, 1.33].forEach((rz) => {
    const c2NavyTrim = new THREE.Mesh(track(new THREE.BoxGeometry(12.9, 0.08, 0.1)), ratpNavyMat);
    c2NavyTrim.position.set(-14.5, 2.93, rz);
    trainGroup.add(c2NavyTrim);
  });
  const car2Hvac = new THREE.Mesh(track(new THREE.BoxGeometry(2.55, 0.22, 1.72)), carAlloyMat);
  car2Hvac.position.set(-14.5, 3.31, 0);
  [-0.56, 0.56].forEach((lz) => {
    const c2Led = new THREE.Mesh(track(new THREE.BoxGeometry(12.2, 0.045, 0.18)), metroLedStripMat);
    c2Led.position.set(-14.5, 3.16, lz);
    trainGroup.add(c2Led);
  });
  const car2TailWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 2.42, 2.68)), ratpJadeMat);
  car2TailWall.position.set(-21.0, 1.88, 0);
  const car2EndLightL = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.22, 0.32)), taillightMat);
  car2EndLightL.position.set(-21.12, 1.15, -0.82);
  const car2EndLightR = car2EndLightL.clone();
  car2EndLightR.position.z = 0.82;
  trainGroup.add(
    gangwayFloor,
    car2Floor,
    car2Skirt,
    car2Roof,
    car2Hvac,
    car2TailWall,
    car2EndLightL,
    car2EndLightR
  );
  trainGroup.add(buildMetroBogie(-11.2), buildMetroBogie(-17.8));
  trainGroup.add(buildCoachSideBay(-11.3, 6.2, true), buildCoachSideBay(-17.7, 6.2, true));

  // Warm interior passenger cabin lighting across Car 1 & Car 2 + illuminated destination plaque above center doors
  const trainInteriorLight = new THREE.PointLight(0xfef3c7, 11.5, 16, 1.3);
  trainInteriorLight.position.set(0, 2.72, 0);
  const car1ForeLight = new THREE.PointLight(0xfef3c7, 8.5, 12, 1.4);
  car1ForeLight.position.set(4.5, 2.72, 0);
  const car1AftLight = new THREE.PointLight(0xfef3c7, 8.5, 12, 1.4);
  car1AftLight.position.set(-4.5, 2.72, 0);
  const car2InteriorLight = new THREE.PointLight(0xfef3c7, 8.0, 15, 1.4);
  car2InteriorLight.position.set(-14.0, 2.72, 0);
  trainGroup.add(trainInteriorLight, car1ForeLight, car1AftLight, car2InteriorLight);

  const trainDestTex = track(
    createPlaqueCanvas('LIGNE 1 · TERRE', 'Monte à bord : la rame démarre !', '#fef08a', '#065f46')
  );
  const trainDestSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.65, 0.52)),
    track(new THREE.MeshBasicMaterial({ map: trainDestTex }))
  );
  trainDestSign.rotation.y = Math.PI;
  trainDestSign.position.set(0, 2.8, -1.44);
  trainGroup.add(trainDestSign);

  // Interactive Boarding Hitbox right inside the open Metro carriage
  const metroTrainHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.4, 2.6, 2.9)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  metroTrainHit.position.set(0, 1.9, -0.2);
  metroTrainHit.userData = { interactKind: 'metro_board' };
  trainGroup.add(metroTrainHit);
  interactiveHits.push(metroTrainHit);

  metroStationGroup.add(trainGroup);

  // Realistic Open-Lattice Eiffel Tower centered cleanly in open Champ-de-Mars Park
  const eiffel = buildRealisticEiffelTower(track, limestoneMat, goldMat);
  eiffel.group.position.set(eiffelX, 0, eiffelZ);
  eiffel.group.rotation.y = Math.PI * 0.18;
  outdoorsGroup.add(eiffel.group);

  // =========================================================================
  // 2. MONUMENTAL REALISTIC ARC DE TRIOMPHE centered at (0, 0, -34)
  //    - 4 Corner Piers supporting true Open Barrel Vaults N-S & E-W!
  //    - Secret Door placed INSIDE the Arc's inner East Pier face (x = +3.04)
  //    - Organic Multi-Layered Eternal Flame under the central vault
  // =========================================================================
  const arcGroup = new THREE.Group();
  arcGroup.position.set(0, 0, -34);

  // Outer West Pier (x = -7.75 .. -3.0) & East Pier (x = +3.0 .. +7.75), North/South span z = -4.25 .. +4.25
  const westPlinth = new THREE.Mesh(track(new THREE.BoxGeometry(5.0, 1.35, 8.8)), limestoneMat);
  westPlinth.position.set(-5.35, 0.675, 0);
  westPlinth.castShadow = true;
  westPlinth.receiveShadow = true;
  const westPier = new THREE.Mesh(track(new THREE.BoxGeometry(4.75, 9.6, 8.4)), limestoneMat);
  westPier.position.set(-5.35, 6.1, 0);
  westPier.castShadow = true;
  westPier.receiveShadow = true;
  arcGroup.add(westPlinth, westPier);

  // East Pier hollowed cleanly for the INNER corridor + stairwell while keeping OUTER East facade 100% solid!
  const eastUpper = new THREE.Mesh(track(new THREE.BoxGeometry(4.75, 7.2, 8.4)), limestoneMat);
  eastUpper.position.set(5.35, 7.3, 0);
  eastUpper.castShadow = true;
  const eastOuterNorthWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 3.7, 3.16)), limestoneMat);
  eastOuterNorthWall.position.set(7.4, 1.85, -2.62);
  eastOuterNorthWall.castShadow = true;
  eastOuterNorthWall.receiveShadow = true;
  const eastOuterSouthWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 3.7, 3.16)), limestoneMat);
  eastOuterSouthWall.position.set(7.4, 1.85, 2.62);
  eastOuterSouthWall.castShadow = true;
  eastOuterSouthWall.receiveShadow = true;
  const eastOuterLintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 1.18, 2.08)), limestoneMat);
  eastOuterLintel.position.set(7.4, 3.11, 0);
  eastOuterLintel.castShadow = true;
  // Toggleable doorway plug on outer East facade (solid when viewed outdoors, hides when inside corridor!)
  const eastDoorPlug = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 2.52, 2.08)), limestoneMat);
  eastDoorPlug.position.set(7.4, 1.26, 0);
  eastDoorPlug.castShadow = true;
  eastDoorPlug.receiveShadow = true;

  const eastNorthPierWall = new THREE.Mesh(track(new THREE.BoxGeometry(4.1, 3.7, 3.16)), limestoneMat);
  eastNorthPierWall.position.set(5.025, 1.85, -2.62);
  eastNorthPierWall.castShadow = true;
  const eastSouthPierWall = new THREE.Mesh(track(new THREE.BoxGeometry(4.1, 3.7, 3.16)), limestoneMat);
  eastSouthPierWall.position.set(5.025, 1.85, 2.62);
  eastSouthPierWall.castShadow = true;
  const eastDoorLintel = new THREE.Mesh(track(new THREE.BoxGeometry(4.1, 1.18, 2.08)), limestoneMat);
  eastDoorLintel.position.set(5.025, 3.11, 0);
  eastDoorLintel.castShadow = true;
  arcGroup.add(
    eastUpper,
    eastOuterNorthWall,
    eastOuterSouthWall,
    eastOuterLintel,
    eastDoorPlug,
    eastNorthPierWall,
    eastSouthPierWall,
    eastDoorLintel
  );

  // Main Extruded Central Arch Vault & Coffered Barrel Ceiling (spanning x = -3.0..+3.0, height = 13.8)
  const spandrelGeo = track(createArchSpandrelGeometry(15.6, 6.0, 3.0, 1.3, 8.4));
  const spandrelMesh = new THREE.Mesh(spandrelGeo, limestoneMat);
  spandrelMesh.position.set(0, 8.2, 0);
  spandrelMesh.castShadow = true;
  arcGroup.add(spandrelMesh);

  // Coffered Stone Vault Ribs Inside the Barrel Ceiling
  [-3.4, -1.7, 0, 1.7, 3.4].forEach((rz) => {
    const rib = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.02, 0.18, 8, 24, Math.PI)),
      limestoneMat
    );
    rib.position.set(0, 9.5, rz);
    arcGroup.add(rib);
  });

  // Molded Archivolts & Sculpted Keystone on North and South Main Facades
  [-4.24, 4.24].forEach((fz) => {
    const archivolt = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.15, 0.28, 10, 28, Math.PI)),
      limestoneMat
    );
    archivolt.position.set(0, 9.5, fz);
    const keystone = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 1.05, 0.42)), limestoneMat);
    keystone.position.set(0, 12.65, fz + (fz > 0 ? 0.14 : -0.14));
    arcGroup.add(archivolt, keystone);
  });

  // Sculpted Multi-Part Neoclassical High-Reliefs (*La Marseillaise*, *Triomphe*) on all 4 main piers!
  [-5.35, 5.35].forEach((px) => {
    [-4.28, 4.28].forEach((fz) => {
      const dirZ = fz > 0 ? 1 : -1;
      const ped = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 1.0, 0.42)), limestoneMat);
      ped.position.set(px, 1.85, fz);
      const backTablet = new THREE.Mesh(track(new THREE.BoxGeometry(2.45, 4.3, 0.24)), limestoneMat);
      backTablet.position.set(px, 4.55, fz);
      const corniceBar = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.34, 0.56)), limestoneMat);
      corniceBar.position.set(px, 6.85, fz);

      const heroTorso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.36, 1.85, 10)), limestoneMat);
      heroTorso.position.set(px, 4.6, fz + dirZ * 0.24);
      const heroHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 10, 10)), limestoneMat);
      heroHead.position.set(px, 5.75, fz + dirZ * 0.26);
      [-1, 1].forEach((ws) => {
        const wing = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.65, 0.14)), limestoneMat);
        wing.position.set(px + ws * 0.68, 5.35, fz + dirZ * 0.22);
        wing.rotation.z = ws * 0.42;
        const flankSoldier = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.2, 0.25, 1.5, 8)),
          limestoneMat
        );
        flankSoldier.position.set(px + ws * 0.72, 3.65, fz + dirZ * 0.2);
        arcGroup.add(wing, flankSoldier);
      });
      const shield = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 14)), bronzeMat);
      shield.rotation.x = Math.PI / 2;
      shield.position.set(px - 0.35, 4.05, fz + dirZ * 0.32);

      arcGroup.add(ped, backTablet, corniceBar, heroTorso, heroHead, shield);
    });
  });

  // Sculpted East/West Flank Panels (outer facades solid stone)
  [-7.78, 7.78].forEach((fx) => {
    const dirX = fx > 0 ? 1 : -1;
    const sidePanel = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 2.1, 4.6)), limestoneMat);
    sidePanel.position.set(fx + dirX * 0.08, 7.6, 0);
    arcGroup.add(sidePanel);
  });

  // Grand Entablature, Carved Frieze, Dentil Cornice, Attic Story & 30 Bronze Victory Shields
  const frieze = new THREE.Mesh(track(new THREE.BoxGeometry(16.1, 1.15, 8.7)), limestoneMat);
  frieze.position.set(0, 14.3, 0);
  const cornice = new THREE.Mesh(track(new THREE.BoxGeometry(17.1, 0.58, 9.6)), limestoneMat);
  cornice.position.set(0, 15.1, 0);
  const attic = new THREE.Mesh(track(new THREE.BoxGeometry(16.2, 2.35, 8.7)), limestoneMat);
  attic.position.set(0, 16.5, 0);
  attic.castShadow = true;
  const topCrown = new THREE.Mesh(track(new THREE.BoxGeometry(16.9, 0.45, 9.2)), limestoneMat);
  topCrown.position.set(0, 17.85, 0);
  arcGroup.add(frieze, cornice, attic, topCrown);

  for (let i = -3; i <= 3; i++) {
    [-4.42, 4.42].forEach((fz) => {
      const shieldMed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.48, 0.48, 0.14, 14)), bronzeMat);
      shieldMed.rotation.x = Math.PI / 2;
      shieldMed.position.set(i * 2.1, 16.5, fz);
      arcGroup.add(shieldMed);
    });
  }

  // TOMBEAU DU SOLDAT INCONNU & REALISTIC ORGANIC ETERNAL FLAME under the center of the Arc
  const tombGranite = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.0, 0.22, 2.2)),
    track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.25 }))
  );
  tombGranite.position.set(0, 0.11, 0);
  const tombBrassTrim = new THREE.Mesh(track(new THREE.BoxGeometry(3.12, 0.08, 2.32)), goldMat);
  tombBrassTrim.position.set(0, 0.22, 0);
  const brazierBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.85, 0.98, 0.24, 20)), bronzeMat);
  brazierBase.position.set(0, 0.34, 0);
  const brazierRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.75, 0.09, 10, 22)), goldMat);
  brazierRing.rotation.x = Math.PI / 2;
  brazierRing.position.set(0, 0.46, 0);
  const brazierEmberBed = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.55, 0.6, 0.1, 16)),
    track(new THREE.MeshBasicMaterial({ color: 0xea580c }))
  );
  brazierEmberBed.position.set(0, 0.46, 0);

  // Ceremonial brass bollards framing the Tomb (leaving a 1.15m walkway beside the inner East pier wall!)
  [
    [-1.72, -1.25],
    [0, -1.35],
    [1.72, -1.25],
    [-1.72, 1.25],
    [0, 1.35],
    [1.72, 1.25],
  ].forEach(([bx, bz]) => {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.08, 0.72, 10)), bronzeMat);
    post.position.set(bx, 0.36, bz);
    const finial = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 8, 8)), goldMat);
    finial.position.set(bx, 0.74, bz);
    arcGroup.add(post, finial);
  });

  const eternalOrganic = buildOrganicFlameCluster(
    track,
    flameTex,
    flameCoreTex,
    flameHaloTex,
    1.15,
    1.75,
    24
  );
  eternalOrganic.flameGroup.position.set(0, 0.48, 0);

  const eternalLight = new THREE.PointLight(0xff7b1c, 8.8, 11.5, 1.45);
  eternalLight.position.set(0, 1.5, 0);
  arcGroup.add(
    tombGranite,
    tombBrassTrim,
    brazierBase,
    brazierRing,
    brazierEmberBed,
    eternalOrganic.flameGroup,
    eternalLight
  );

  // Virtually Invisible Discreet Secret Door ON THE INNER FACE of the East Pier (local x = 3.04, flush with pier ashlar stone!)
  const secretDoorPivot = new THREE.Group();
  secretDoorPivot.position.set(3.04, 0, 1.04);
  const secretDoorPanel = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 2.52, 2.08)), limestoneMat);
  secretDoorPanel.position.set(0, 1.26, -1.04);
  secretDoorPanel.castShadow = true;
  secretDoorPanel.receiveShadow = true;
  secretDoorPivot.add(secretDoorPanel);

  // Discreetly Visually Identifiable Carved Trigger Ashlar Stone ("la pierre secrète") right beside the hidden doorway!
  // Slightly weathered stone protruding just 2.5cm from the East Pier wall with a subtle engraved Templar cross sigil.
  const secretStoneMat = track(
    new THREE.MeshStandardMaterial({
      map: limestoneTex,
      color: 0xd0c3a8,
      roughness: 0.93,
      metalness: 0.03,
    })
  );
  const secretCarveMat = track(
    new THREE.MeshStandardMaterial({ color: 0x998b74, roughness: 0.96, metalness: 0.02 })
  );
  const secretStoneMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.21, 0.34)), secretStoneMat);
  secretStoneMesh.position.set(2.99, 1.18, 1.28);
  secretStoneMesh.castShadow = true;
  secretStoneMesh.receiveShadow = true;
  // Subtle recessed mason's chisel hairline & miniature weathered cross carved onto the -X stone face
  const stoneFrameBevel = new THREE.Mesh(track(new THREE.BoxGeometry(0.008, 0.175, 0.3)), secretCarveMat);
  stoneFrameBevel.position.set(-0.038, 0, 0);
  const secretStoneSigil = new THREE.Mesh(track(createTemplarCrossGeometry(0.085, 0.006)), secretCarveMat);
  secretStoneSigil.rotation.y = -Math.PI * 0.5;
  secretStoneSigil.position.set(-0.041, 0, 0);
  secretStoneMesh.add(stoneFrameBevel, secretStoneSigil);
  secretStoneMesh.userData = { interactKind: 'secret_door' };
  interactiveHits.push(secretStoneMesh);
  arcGroup.add(secretStoneMesh);

  // Carved stone doorway portal architrave inside East Pier mouth (visible the instant the door swings open!)
  const portalStepSill = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.14, 2.16)), limestoneMat);
  portalStepSill.position.set(3.2, 0.05, 0);
  [-1.08, 1.08].forEach((pz) => {
    const stoneJamb = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 2.58, 0.22)), limestoneMat);
    stoneJamb.position.set(3.26, 1.29, pz);
    arcGroup.add(stoneJamb);
  });
  const stoneHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.44, 0.28, 2.38)), limestoneMat);
  stoneHeader.position.set(3.26, 2.58, 0);
  arcGroup.add(portalStepSill, stoneHeader);

  const secretDoorHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.6, 2.6, 2.4)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  secretDoorHit.position.set(-0.45, 1.3, -1.04);
  secretDoorHit.userData = { interactKind: 'secret_door' };
  secretDoorPivot.add(secretDoorHit);
  interactiveHits.push(secretDoorHit);

  arcGroup.add(secretDoorPivot);
  outdoorsGroup.add(arcGroup);

  // =========================================================================
  // 3. UNDERGROUND: POORLY LIT CORRIDOR -> ANCIENT WOODEN DOOR -> STAIRCASE
  // =========================================================================
  const undergroundGroup = new THREE.Group();

  const abyssStoneMat = track(
    new THREE.MeshStandardMaterial({
      map: darkStoneTex,
      color: 0x2a303c,
      roughness: 0.94,
      metalness: 0.06,
    })
  );
  const corridorStoneMat = track(
    new THREE.MeshStandardMaterial({
      map: darkStoneTex,
      color: 0x3a3f4a,
      roughness: 0.9,
      metalness: 0.05,
    })
  );
  const abyssCeilMat = track(
    new THREE.MeshStandardMaterial({ color: 0x05070c, roughness: 0.98, metalness: 0.04 })
  );
  const stairRiserDarkMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f1218, roughness: 0.94, metalness: 0.08 })
  );
  const stairTreadEntryMat = track(
    new THREE.MeshStandardMaterial({ color: 0x5c6677, roughness: 0.72, metalness: 0.12 })
  );
  const stairTreadDeepMat = track(
    new THREE.MeshStandardMaterial({ color: 0x262f3e, roughness: 0.85, metalness: 0.08 })
  );
  const stairNosingEntryMat = track(
    new THREE.MeshStandardMaterial({ color: 0xbac4d2, roughness: 0.46, metalness: 0.34 })
  );
  const wetStepLipMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1c222e, roughness: 0.65, metalness: 0.14 })
  );

  // A) SMALL POORLY-LIT CORRIDOR INSIDE THE PIER (x = 3.04 .. 5.85, z = -35.04 .. -32.96, y = 0 .. 2.48)
  const corridorFloor = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 0.24, 2.2)), corridorStoneMat);
  corridorFloor.position.set(4.45, -0.12, -34.0);
  corridorFloor.receiveShadow = true;
  undergroundGroup.add(corridorFloor);

  [-35.14, -32.86].forEach((wz) => {
    const corrWall = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 2.65, 0.24)), corridorStoneMat);
    corrWall.position.set(4.45, 1.32, wz);
    corrWall.receiveShadow = true;
    undergroundGroup.add(corrWall);
  });
  const corrCeiling = new THREE.Mesh(track(new THREE.BoxGeometry(2.96, 0.3, 2.4)), abyssCeilMat);
  corrCeiling.position.set(4.45, 2.55, -34.0);
  undergroundGroup.add(corrCeiling);

  // Rough stone pilasters, iron ring mounts & upper corner cobwebs inside the corridor
  [3.65, 5.15].forEach((cx, cIdx) => {
    [-35.0, -33.0].forEach((cz) => {
      const pilaster = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 2.42, 0.14)), abyssStoneMat);
      pilaster.position.set(cx, 1.21, cz);
      undergroundGroup.add(pilaster);
    });
    addCobwebCluster(undergroundGroup, track, cx + 0.12, 2.22, -34.96, 1.05, cIdx * 0.5);
    addCobwebCluster(undergroundGroup, track, cx + 0.12, 2.22, -33.04, 1.05, -cIdx * 0.5 + Math.PI);
  });

  // Dimly flickering staircase-entrance sconce + permanent wrought-iron ring bracket (allows picking up & reposing torch!)
  const corridorDimLight = new THREE.PointLight(0x8c7352, 0.52, 4.6, 2.0);
  corridorDimLight.position.set(4.55, 2.1, -34.0);
  undergroundGroup.add(corridorDimLight);

  const sconceMount = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.16, 0.04)), ironMat);
  sconceMount.position.set(5.28, 1.28, -32.98);
  const sconceArm = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.04, 0.12)), ironMat);
  sconceArm.position.set(5.28, 1.26, -33.04);
  const sconceRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.055, 0.013, 6, 12)), ironMat);
  sconceRing.rotation.x = Math.PI * 0.5;
  sconceRing.position.set(5.28, 1.26, -33.09);
  undergroundGroup.add(sconceMount, sconceArm, sconceRing);

  const wallTorch = buildTorch(track, flameTex, flameCoreTex, flameHaloTex, true, 0.3, 0.85, 4.6);
  wallTorch.group.position.set(5.28, 1.18, -33.06);
  wallTorch.group.rotation.y = Math.PI;
  undergroundGroup.add(wallTorch.group);

  const wallTorchHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.8, 2.2, 1.8)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  wallTorchHit.position.set(5.28, 1.05, -33.55);
  wallTorchHit.userData = { interactKind: 'take_torch' };
  undergroundGroup.add(wallTorchHit);
  interactiveHits.push(wallTorchHit);

  // B) ANCIENT WEATHERED DOUBLE-LEAF COFFERED & RIVETED WOODEN DOOR (x = 5.85, matching reference!)
  const ancientWoodTex = track(createAncientWoodDoorTexture(maxAniso, false));
  const ancientWoodBump = track(createAncientWoodDoorTexture(maxAniso, true));
  const ancientWoodMat = track(
    new THREE.MeshStandardMaterial({
      map: ancientWoodTex,
      bumpMap: ancientWoodBump,
      bumpScale: 0.028,
      roughness: 0.88,
      metalness: 0.04,
    })
  );
  const ancientFrameMat = track(
    new THREE.MeshStandardMaterial({
      map: ancientWoodTex,
      bumpMap: ancientWoodBump,
      bumpScale: 0.022,
      color: 0xd4e2e3,
      roughness: 0.86,
      metalness: 0.05,
    })
  );
  const rustedIronStudMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b3533, roughness: 0.58, metalness: 0.72 })
  );

  // Heavy dark stone doorway portal framing the ancient double-leaf wooden door
  [-35.02, -32.98].forEach((jz) => {
    const jamb = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 2.48, 0.24)), abyssStoneMat);
    jamb.position.set(5.85, 1.24, jz);
    undergroundGroup.add(jamb);
  });
  const woodPortalLintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.32, 2.34)), abyssStoneMat);
  woodPortalLintel.position.set(5.85, 2.4, -34.0);
  undergroundGroup.add(woodPortalLintel);

  const ancientDoorLeftPivot = new THREE.Group();
  ancientDoorLeftPivot.position.set(5.85, 0, -34.92);
  const ancientDoorPivot = new THREE.Group();
  ancientDoorPivot.position.set(5.85, 0, -33.08);

  const studGeo = track(new THREE.SphereGeometry(0.016, 8, 6));
  const leafWidth = 0.916;
  const buildAncientLeaf = (leafPivot: THREE.Group, dirZ: 1 | -1, isRightLeaf: boolean) => {
    const zMid = dirZ * (leafWidth * 0.5);
    // Recessed vertical-plank core panel (top crest worn slightly irregular like antique timber!)
    const backing = new THREE.Mesh(track(new THREE.BoxGeometry(0.068, 2.26, leafWidth - 0.01)), ancientWoodMat);
    backing.position.set(0, 1.13, zMid);
    backing.castShadow = true;
    backing.receiveShadow = true;
    leafPivot.add(backing);

    // 4 raised vertical stiles & 6 raised horizontal rails -> 3x5 deep recessed coffered panels per leaf!
    const vStilePositions = [0.05, 0.34, 0.62, 0.865];
    const hRailPositions = [0.09, 0.52, 0.96, 1.40, 1.84, 2.18];

    vStilePositions.forEach((vz) => {
      const stile = new THREE.Mesh(track(new THREE.BoxGeometry(0.118, 2.22, 0.092)), ancientFrameMat);
      stile.position.set(0, 1.13, dirZ * vz);
      stile.castShadow = true;
      stile.receiveShadow = true;
      leafPivot.add(stile);
    });

    hRailPositions.forEach((hy) => {
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.114, 0.088, leafWidth - 0.01)), ancientFrameMat);
      rail.position.set(0, hy, zMid);
      rail.castShadow = true;
      rail.receiveShadow = true;
      leafPivot.add(rail);
    });

    // Dense forged-iron dome rivet studs at every intersection + mid-rail points on corridor face!
    vStilePositions.forEach((vz) => {
      hRailPositions.forEach((hy, rIdx) => {
        const stud = new THREE.Mesh(studGeo, rustedIronStudMat);
        stud.scale.set(0.65, 1, 1);
        stud.position.set(-0.06, hy, dirZ * vz);
        leafPivot.add(stud);
        if (rIdx < hRailPositions.length - 1) {
          const midStud = new THREE.Mesh(studGeo, rustedIronStudMat);
          midStud.scale.set(0.6, 0.9, 0.9);
          midStud.position.set(-0.06, (hy + hRailPositions[rIdx + 1]) * 0.5, dirZ * vz);
          leafPivot.add(midStud);
        }
      });
    });

    // Side forged iron pintle hinge lugs on outer edge
    [0.24, 1.98].forEach((py) => {
      const pintle = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.045, 0.075)), rustedIronStudMat);
      pintle.position.set(0, py, dirZ * -0.025);
      leafPivot.add(pintle);
    });

    // Right leaf authentic details from reference photo: hanging forged iron chain + keyhole escutcheon!
    if (isRightLeaf) {
      const chainAnchor = dirZ * 0.62;
      for (let lk = 0; lk < 5; lk++) {
        const link = new THREE.Mesh(track(new THREE.TorusGeometry(0.026, 0.007, 6, 12)), rustedIronStudMat);
        link.scale.set(0.75, 1.35, 1.0);
        link.rotation.y = lk % 2 === 0 ? Math.PI * 0.45 : 0.1;
        link.position.set(-0.078, 1.82 - lk * 0.056, chainAnchor);
        leafPivot.add(link);
      }
      const ancientLockPlate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 12)), rustedIronStudMat);
      ancientLockPlate.rotation.z = Math.PI * 0.5;
      ancientLockPlate.position.set(-0.062, 1.39, dirZ * 0.49);
      const keySlot = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.012, 0.028, 0.011)),
        track(new THREE.MeshBasicMaterial({ color: 0x050505 }))
      );
      keySlot.position.set(-0.071, 1.388, dirZ * 0.49);
      leafPivot.add(ancientLockPlate, keySlot);
    }
  };

  buildAncientLeaf(ancientDoorLeftPivot, 1, false);
  buildAncientLeaf(ancientDoorPivot, -1, true);

  const ancientDoorHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.5, 2.4, 2.1)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  ancientDoorHit.position.set(-0.35, 1.18, -0.92);
  ancientDoorHit.userData = { interactKind: 'ancient_door' };
  ancientDoorPivot.add(ancientDoorHit);
  interactiveHits.push(ancientDoorHit);
  undergroundGroup.add(ancientDoorLeftPivot, ancientDoorPivot);

  // C) DESCENDING STAIRCASE DIRECTLY BEHIND THE ANCIENT WOODEN DOOR (x = 5.95 .. 20.4, y = 0 .. -11.5)
  const threshold = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.24, 2.2)), stairRiserDarkMat);
  threshold.position.set(5.98, -0.12, -34.0);
  undergroundGroup.add(threshold);

  // 32 distinct steps starting immediately behind the wooden door (x = 6.18 .. 20.32)
  const stepCount = 32;
  const riserGeo = track(new THREE.BoxGeometry(0.46, 0.38, 2.16));
  const treadGeo = track(new THREE.BoxGeometry(0.5, 0.068, 2.18));
  const lipGeo = track(new THREE.BoxGeometry(0.09, 0.058, 2.16));

  for (let i = 0; i < stepCount; i++) {
    const t = i / (stepCount - 1);
    const sx = THREE.MathUtils.lerp(6.2, 20.32, t);
    const sy = THREE.MathUtils.lerp(-0.22, -11.5, t);
    const isTopEntryStep = i < 12;
    const riser = new THREE.Mesh(riserGeo, stairRiserDarkMat);
    riser.position.set(sx, sy - 0.12, -34.0);
    riser.receiveShadow = true;
    const tread = new THREE.Mesh(treadGeo, isTopEntryStep ? stairTreadEntryMat : stairTreadDeepMat);
    tread.position.set(sx - 0.02, sy + 0.075, -34.0);
    tread.receiveShadow = true;
    const lip = new THREE.Mesh(lipGeo, isTopEntryStep ? stairNosingEntryMat : wetStepLipMat);
    lip.position.set(sx + 0.2, sy + 0.088, -34.0);
    undergroundGroup.add(riser, tread, lip);
  }

  // Wrought-iron Staircase Handrails & Stanchions visible immediately behind the wooden door!
  const entryRailLen = Math.hypot(14.3, 11.4);
  const entryRailAngle = Math.atan2(11.4, 14.3);
  [-34.98, -33.02].forEach((rz) => {
    const topNewel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.062, 1.02, 10)), ironMat);
    topNewel.position.set(6.14, 0.44, rz);
    const newelFinial = new THREE.Mesh(track(new THREE.SphereGeometry(0.07, 10, 8)), bronzeMat);
    newelFinial.position.set(6.14, 0.98, rz);
    const handrail = new THREE.Mesh(track(new THREE.BoxGeometry(entryRailLen, 0.055, 0.055)), ironMat);
    handrail.position.set(13.25, -4.96, rz);
    handrail.rotation.z = -entryRailAngle;
    undergroundGroup.add(topNewel, newelFinial, handrail);

    for (let k = 0; k <= 5; k++) {
      const px = 7.2 + k * 2.45;
      const py = -11.5 * Math.min(1, Math.max(0, (px - 6.08) / 14.32));
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.036, 0.9, 8)), ironMat);
      post.position.set(px, py + 0.4, rz);
      undergroundGroup.add(post);
    }
  });

  // Sloped Dark Stone Stair Shaft Cheek Walls & Low Oppressive Ceiling (x = 5.95 .. 20.8)
  const slopedShaftWallShape = new THREE.Shape();
  slopedShaftWallShape.moveTo(5.95, -3.5);
  slopedShaftWallShape.lineTo(20.8, -12.3);
  slopedShaftWallShape.lineTo(20.8, -8.35);
  slopedShaftWallShape.lineTo(5.95, 2.65);
  slopedShaftWallShape.closePath();

  const slopedShaftWallGeo = track(
    new THREE.ExtrudeGeometry(slopedShaftWallShape, { depth: 0.45, bevelEnabled: false })
  );
  [-35.67, -32.77].forEach((wz) => {
    const sw = new THREE.Mesh(slopedShaftWallGeo, abyssStoneMat);
    sw.position.set(0, 0, wz);
    undergroundGroup.add(sw);
  });

  const shaftRun = 14.85;
  const shaftDrop = 10.95;
  const shaftLenDiag = Math.hypot(shaftRun, shaftDrop);
  const shaftSlopeAngle = Math.atan2(shaftDrop, shaftRun);
  const stairCeil = new THREE.Mesh(track(new THREE.BoxGeometry(shaftLenDiag, 0.36, 3.1)), abyssCeilMat);
  stairCeil.position.set(13.375, -2.85, -34.0);
  stairCeil.rotation.z = -shaftSlopeAngle;
  undergroundGroup.add(stairCeil);

  [8.4, 11.2, 14.0, 16.8, 19.2].forEach((rx, rIdx) => {
    const stairFloorY = -11.5 * Math.min(1, Math.max(0, (rx - 6.08) / 14.32));
    const lowLintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.72, 2.75)), abyssCeilMat);
    lowLintel.position.set(rx, stairFloorY + 2.55, -34.0);
    undergroundGroup.add(lowLintel);

    [-35.14, -32.86].forEach((pz) => {
      const pilaster = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 3.1, 0.24)), abyssStoneMat);
      pilaster.position.set(rx, stairFloorY + 1.32, pz);
      const ringMount = new THREE.Mesh(track(new THREE.TorusGeometry(0.08, 0.022, 6, 12)), ironMat);
      ringMount.rotation.y = Math.PI * 0.5;
      ringMount.position.set(rx, stairFloorY + 1.45, pz + (pz < -34 ? 0.14 : -0.14));
      undergroundGroup.add(pilaster, ringMount);
    });

    addCobwebCluster(undergroundGroup, track, rx + 0.3, stairFloorY + 2.2, -35.05, 1.35, rIdx * 0.4);
    addCobwebCluster(undergroundGroup, track, rx + 0.3, stairFloorY + 2.2, -32.95, 1.35, -rIdx * 0.4 + Math.PI);
  });

  // Low creeping mist wisps drifting down the suffocating stairwell
  const stairMistTex = track(createHaloSpriteTexture('rgba(100, 116, 139, 0.26)', 'rgba(30, 41, 59, 0.08)'));
  const stairMistArr = new Float32Array(72 * 3);
  for (let i = 0; i < 72; i++) {
    const mx = 7.2 + ((i * 53) % 100) * 0.13;
    const my = -11.5 * Math.min(1, Math.max(0, (mx - 6.08) / 14.32)) + 0.28 + (i % 4) * 0.22;
    const mz = -34.9 + ((i * 31) % 100) * 0.018;
    stairMistArr[i * 3] = mx;
    stairMistArr[i * 3 + 1] = my;
    stairMistArr[i * 3 + 2] = mz;
  }
  const stairMistGeo = track(new THREE.BufferGeometry());
  stairMistGeo.setAttribute('position', new THREE.BufferAttribute(stairMistArr, 3));
  const stairMistPoints = new THREE.Points(
    stairMistGeo,
    track(
      new THREE.PointsMaterial({
        map: stairMistTex,
        size: 1.9,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      })
    )
  );
  undergroundGroup.add(stairMistPoints);

  // Dim cool-slate grazing rim lights right behind the ancient wooden door so descending steps & handrails are unmistakably visible!
  const entryStepGrazingLight = new THREE.PointLight(0xa3b4cc, 1.65, 8.2, 1.85);
  entryStepGrazingLight.position.set(6.55, 1.85, -34.0);
  const lowerStepGrazingLight = new THREE.PointLight(0x64748b, 0.78, 6.4, 2.0);
  lowerStepGrazingLight.position.set(9.4, -0.45, -34.0);
  undergroundGroup.add(entryStepGrazingLight, lowerStepGrazingLight);

  // Dark Shadowy Eyes lurking along BOTH the staircase AND deep dark crypt recesses!
  const eyePairs: EyePairRig[] = [];
  const eyeShadowMat = track(new THREE.MeshBasicMaterial({ color: 0x010204 }));
  const eyeGlowMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85 })
  );
  const eyeCrimsonMat = track(
    new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.88 })
  );
  const eyeSpecs: [number, number, number, boolean][] = [
    [9.2, -35.2, 0, false],
    [11.2, -32.8, Math.PI, true],
    [13.2, -35.2, 0, false],
    [15.2, -32.8, Math.PI, true],
    [17.1, -35.2, 0, false],
    [19.0, -32.8, Math.PI, true],
    // Looming crypt stalkers in dark wall niches & behind guardroom pillars
    [21.4, -41.4, 0, true],
    [25.6, -26.4, Math.PI, false],
    [35.8, -26.4, Math.PI, true],
    [38.8, -41.4, 0, true],
    [28.1, -42.4, 0, true],
    [32.4, -42.4, 0, false],
  ];

  eyeSpecs.forEach(([ex, ez, rotY, crimson], idx) => {
    const ey =
      ex < 20.4
        ? -11.5 * Math.min(1, Math.max(0, (ex - 6.08) / 14.32)) + 1.45
        : -9.85 + (idx % 3) * 0.45;
    const eg = new THREE.Group();
    eg.position.set(ex, ey, ez);
    eg.rotation.y = rotY;

    const silhouette = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 1.05, 0.08)), eyeShadowMat);
    silhouette.position.z = 0.02;
    eg.add(silhouette);

    const makeEye = (ox: number) => {
      const iris = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.058, 8, 8)),
        crimson ? eyeCrimsonMat : eyeGlowMat
      );
      iris.scale.set(1.25, 0.65, 0.4);
      iris.position.set(ox, 0.08, 0.08);
      eg.add(iris);

      const lid = new THREE.Mesh(track(new THREE.BoxGeometry(0.15, 0.095, 0.04)), eyeShadowMat);
      lid.position.set(ox, 0.14, 0.095);
      lid.scale.y = 0.05;
      eg.add(lid);
      return { iris, lid };
    };

    const l = makeEye(-0.11);
    const r = makeEye(0.11);
    undergroundGroup.add(eg);
    eyePairs.push({
      group: eg,
      leftIris: l.iris,
      rightIris: r.iris,
      leftLid: l.lid,
      rightLid: r.lid,
      phase: idx * 1.37,
      baseY: ey,
    });
  });

  // =========================================================================
  // 4. OPPRESSIVE, ANXIETY-INDUCING CRYPT HALL + GUARDROOM + ANTIQUE ARMCHAIR (x = 20.4 .. 40.0)
  // =========================================================================
  const hallFloor = new THREE.Mesh(track(new THREE.BoxGeometry(19.6, 0.4, 16.4)), darkStoneMat);
  hallFloor.position.set(30.2, -11.7, -34.0);
  hallFloor.receiveShadow = true;
  const hallCeil = new THREE.Mesh(track(new THREE.BoxGeometry(19.6, 0.5, 16.4)), deepCryptMat);
  hallCeil.position.set(30.2, -4.4, -34.0);
  undergroundGroup.add(hallFloor, hallCeil);

  const hallSouth = new THREE.Mesh(track(new THREE.BoxGeometry(19.6, 7.6, 0.6)), darkStoneMat);
  hallSouth.position.set(30.2, -8.1, -25.9);
  undergroundGroup.add(hallSouth);

  const hallNorthW = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 7.6, 0.6)), darkStoneMat);
  hallNorthW.position.set(24.3, -8.1, -42.1);
  const hallNorthE = new THREE.Mesh(track(new THREE.BoxGeometry(8.0, 7.6, 0.6)), darkStoneMat);
  hallNorthE.position.set(36.3, -8.1, -42.1);
  const hallNorthArchLintel = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 3.6, 0.65)), darkStoneMat);
  hallNorthArchLintel.position.set(30.3, -6.1, -42.1);
  const archFrameRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.0, 0.25, 8, 20, Math.PI)), darkStoneMat);
  archFrameRing.position.set(30.3, -9.2, -41.8);
  undergroundGroup.add(hallNorthW, hallNorthE, hallNorthArchLintel, archFrameRing);

  // Raised iron portcullis teeth looming above the dark Guardroom archway
  for (let gx = 28.7; gx <= 31.9; gx += 0.46) {
    const bar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 1.35, 6)), ironMat);
    bar.position.set(gx, -8.35, -41.85);
    const spike = new THREE.Mesh(track(new THREE.ConeGeometry(0.055, 0.22, 6)), ironMat);
    spike.rotation.x = Math.PI;
    spike.position.set(gx, -9.08, -41.85);
    undergroundGroup.add(bar, spike);
  }

  const adjFloor = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 0.4, 7.4)), darkStoneMat);
  adjFloor.position.set(30.3, -11.7, -45.6);
  const adjCeil = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 0.5, 7.4)), deepCryptMat);
  adjCeil.position.set(30.3, -5.0, -45.6);
  const adjBack = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 7.0, 0.6)), darkStoneMat);
  adjBack.position.set(30.3, -8.4, -49.2);
  const adjLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 7.0, 7.4)), darkStoneMat);
  adjLeft.position.set(26.2, -8.4, -45.6);
  const adjRight = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 7.0, 7.4)), darkStoneMat);
  adjRight.position.set(34.4, -8.4, -45.6);
  undergroundGroup.add(adjFloor, adjCeil, adjBack, adjLeft, adjRight);

  const adjTable = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 0.9, 1.1)), oakMat);
  adjTable.position.set(27.8, -11.05, -47.2);
  undergroundGroup.add(adjTable);

  // Interactive Iron-Bound Guardroom Treasure Chest hiding Enterprise & Death Star Blueprints
  const adjChestGroup = new THREE.Group();
  adjChestGroup.position.set(32.8, -11.5, -47.8);
  adjChestGroup.rotation.y = -0.18;

  const chestInnerVelvetMat = track(
    new THREE.MeshStandardMaterial({ color: 0x450a0a, roughness: 0.9, metalness: 0.04 })
  );
  const chestBottom = new THREE.Mesh(track(new THREE.BoxGeometry(1.36, 0.08, 0.84)), darkOakMat);
  chestBottom.position.y = 0.04;
  const chestVelvetBed = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.04, 0.68)), chestInnerVelvetMat);
  chestVelvetBed.position.y = 0.1;
  const chestFrontWall = new THREE.Mesh(track(new THREE.BoxGeometry(1.34, 0.5, 0.07)), darkOakMat);
  chestFrontWall.position.set(0, 0.29, 0.375);
  const chestBackWall = new THREE.Mesh(track(new THREE.BoxGeometry(1.34, 0.5, 0.07)), darkOakMat);
  chestBackWall.position.set(0, 0.29, -0.375);
  const chestLeftWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.5, 0.72)), darkOakMat);
  chestLeftWall.position.set(-0.635, 0.29, 0);
  const chestRightWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.5, 0.72)), darkOakMat);
  chestRightWall.position.set(0.635, 0.29, 0);
  adjChestGroup.add(chestBottom, chestVelvetBed, chestFrontWall, chestBackWall, chestLeftWall, chestRightWall);

  // Wrought-iron chest strapping, corner brackets, brass lockplate & side rings
  [-0.58, 0, 0.58].forEach((bx) => {
    const fStrap = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.54, 0.025)), ironMat);
    fStrap.position.set(bx, 0.28, 0.415);
    const bStrap = fStrap.clone();
    bStrap.position.z = -0.415;
    adjChestGroup.add(fStrap, bStrap);
  });
  [-0.685, 0.685].forEach((rx) => {
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.08, 0.016, 8, 14)), ironMat);
    ring.rotation.y = Math.PI * 0.5;
    ring.position.set(rx, 0.32, 0);
    adjChestGroup.add(ring);
  });
  const lockPlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.18, 0.03)), goldMat);
  lockPlate.position.set(0, 0.44, 0.42);
  adjChestGroup.add(lockPlate);

  // Padlock Assembly on the Front Clasp (hidden once unlocked with the 4-digit code!)
  const chestPadlockGroup = new THREE.Group();
  chestPadlockGroup.position.set(0, 0.42, 0.445);
  const lockBodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 })
  );
  const lockShackle = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.055, 0.014, 8, 16, Math.PI)),
    goldMat
  );
  lockShackle.position.y = 0.045;
  const lockBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.14, 0.045)), lockBodyMat);
  lockBody.position.y = -0.02;
  const lockHoloSlot = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.075, 0.032, 0.01)),
    track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
  );
  lockHoloSlot.position.set(0, -0.02, 0.026);
  chestPadlockGroup.add(lockShackle, lockBody, lockHoloSlot);
  adjChestGroup.add(chestPadlockGroup);

  // Futuristic 3D Holographic Glasses resting on the crimson velvet cushion inside the chest!
  const chestGlassesGroup = new THREE.Group();
  chestGlassesGroup.position.set(0, 0.18, 0.04);
  chestGlassesGroup.rotation.set(-0.22, 0.12, 0);

  const glassesFrameMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.86 })
  );
  const glassesCyanLensMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.52,
      roughness: 0.12,
      metalness: 0.2,
      transparent: true,
      opacity: 0.78,
    })
  );
  const glassesRedLensMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf43f5e,
      emissive: 0xdc2626,
      emissiveIntensity: 0.48,
      roughness: 0.12,
      metalness: 0.2,
      transparent: true,
      opacity: 0.78,
    })
  );
  const glassesRimGoldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.3,
      roughness: 0.2,
      metalness: 0.9,
    })
  );

  // Brow bar, nose bridge, twin 3D cyan/crimson lenses, temples & power indicator LED
  const gBrow = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.032, 0.042)), glassesFrameMat);
  gBrow.position.set(0, 0.06, 0.14);
  const gBridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.03, 0.038)), glassesRimGoldMat);
  gBridge.position.set(0, 0.03, 0.145);

  const gLensL = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.13, 0.025)), glassesCyanLensMat);
  gLensL.position.set(-0.145, 0.0, 0.142);
  const gLensLFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.245, 0.155, 0.018)), glassesFrameMat);
  gLensLFrame.position.set(-0.145, 0.0, 0.134);

  const gLensR = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.13, 0.025)), glassesRedLensMat);
  gLensR.position.set(0.145, 0.0, 0.142);
  const gLensRFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.245, 0.155, 0.018)), glassesFrameMat);
  gLensRFrame.position.set(0.145, 0.0, 0.134);

  [-0.28, 0.28].forEach((tx) => {
    const temple = new THREE.Mesh(track(new THREE.BoxGeometry(0.028, 0.036, 0.36)), glassesFrameMat);
    temple.position.set(tx, 0.055, -0.02);
    const earTip = new THREE.Mesh(track(new THREE.BoxGeometry(0.026, 0.06, 0.06)), glassesRimGoldMat);
    earTip.position.set(tx, 0.035, -0.2);
    chestGlassesGroup.add(temple, earTip);
  });
  const gPowerLed = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.016, 8, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0x22d3ee }))
  );
  gPowerLed.position.set(0.285, 0.06, 0.12);
  chestGlassesGroup.add(gBrow, gBridge, gLensLFrame, gLensL, gLensRFrame, gLensR, gPowerLed);
  adjChestGroup.add(chestGlassesGroup);

  // Hinged Vaulted Chest Lid pivoted at the back edge (swings smoothly open on interaction!)
  const chestLidPivot = new THREE.Group();
  chestLidPivot.position.set(0, 0.54, -0.4);
  const lidDome = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.41, 0.41, 1.36, 16, 1, false, 0, Math.PI)),
    darkOakMat
  );
  lidDome.rotation.z = Math.PI * 0.5;
  lidDome.scale.set(0.68, 1, 1);
  lidDome.position.set(0, 0, 0.4);
  chestLidPivot.add(lidDome);

  [-0.58, 0, 0.58].forEach((bx) => {
    const lidBand = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.415, 0.024, 6, 16, Math.PI)),
      ironMat
    );
    lidBand.rotation.y = Math.PI * 0.5;
    lidBand.scale.set(1, 0.68, 1);
    lidBand.position.set(bx, 0, 0.4);
    chestLidPivot.add(lidBand);
  });
  const lidClasp = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.12, 0.04)), goldMat);
  lidClasp.position.set(0, -0.02, 0.81);
  chestLidPivot.add(lidClasp);
  adjChestGroup.add(chestLidPivot);

  const chestHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.7, 1.35, 1.3)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  chestHit.position.set(0, 0.5, 0.05);
  chestHit.userData = { interactKind: 'secret_chest' };
  adjChestGroup.add(chestHit);
  interactiveHits.push(chestHit);

  undergroundGroup.add(adjChestGroup);

  const adjTorch = buildTorch(track, flameTex, flameCoreTex, flameHaloTex, true, 0.9, 4.2, 9.5);
  adjTorch.group.position.set(30.3, -8.6, -48.78);
  undergroundGroup.add(adjTorch.group);

  const entryBulkN = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 7.6, 6.7)), darkStoneMat);
  entryBulkN.position.set(20.6, -8.1, -38.8);
  const entryBulkS = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 7.6, 6.7)), darkStoneMat);
  entryBulkS.position.set(20.6, -8.1, -29.2);
  undergroundGroup.add(entryBulkN, entryBulkS);

  // Rusted Hanging Iron Chains & Shackles swaying in the dark stairwell and crypt ceiling
  const hangingChains: THREE.Group[] = [];
  const buildHangingChain = (cx: number, cy: number, cz: number, length: number) => {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    const linkCount = Math.max(4, Math.floor(length / 0.34));
    for (let k = 0; k < linkCount; k++) {
      const link = new THREE.Mesh(track(new THREE.TorusGeometry(0.085, 0.022, 6, 10)), ironMat);
      link.position.y = -0.18 - k * 0.28;
      link.rotation.y = (k % 2) * (Math.PI / 2);
      cg.add(link);
    }
    const shackle = new THREE.Mesh(track(new THREE.TorusGeometry(0.18, 0.036, 8, 14)), ironMat);
    shackle.position.y = -0.22 - linkCount * 0.28;
    cg.add(shackle);
    undergroundGroup.add(cg);
    hangingChains.push(cg);
  };
  buildHangingChain(12.2, -3.2, -33.2, 1.3);
  buildHangingChain(16.6, -5.9, -34.8, 1.4);
  buildHangingChain(22.8, -4.65, -38.8, 2.5);
  buildHangingChain(26.2, -4.65, -29.2, 2.7);
  buildHangingChain(34.6, -4.65, -38.8, 2.4);
  buildHangingChain(37.5, -4.65, -29.2, 2.8);

  // Somber Carved Stone Sarcophagi / Reliquary Alcoves along Crypt Sides
  [24.5, 36.2].forEach((sx) => {
    const sarc = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.88, 1.15)), darkStoneMat);
    sarc.position.set(sx, -11.06, -26.85);
    const lid = new THREE.Mesh(track(new THREE.BoxGeometry(2.42, 0.22, 1.24)), deepCryptMat);
    lid.position.set(sx, -10.52, -26.85);
    undergroundGroup.add(sarc, lid);
  });

  const hallTorches: TorchRig[] = [adjTorch];
  [23.3, 28.0, 32.8, 37.3].forEach((tx, idx) => {
    [-41.72, -26.28].forEach((tz, sideIdx) => {
      if (sideIdx === 0 && tx > 27.5 && tx < 33.0) return;
      const t = buildTorch(
        track,
        flameTex,
        flameCoreTex,
        flameHaloTex,
        sideIdx === 0 || idx % 2 === 0,
        idx * 1.1 + sideIdx * 2.2,
        3.5,
        9.8
      );
      t.group.position.set(tx, -8.8, tz);
      t.group.rotation.y = sideIdx === 0 ? 0 : Math.PI;
      undergroundGroup.add(t.group);
      hallTorches.push(t);
    });

    [-39.4, -28.6].forEach((pz) => {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.56, 7.2, 10)), darkStoneMat);
      col.position.set(tx, -8.0, pz);
      undergroundGroup.add(col);
      addCobwebCluster(undergroundGroup, track, tx, -5.2, pz, 1.85, tx);
    });

    const rib = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.45, 16.0)), darkStoneMat);
    rib.position.set(tx, -4.75, -34.0);
    undergroundGroup.add(rib);
  });

  [
    [22.3, -40.2],
    [23.3, -27.4],
    [38.0, -27.6],
  ].forEach(([bx, bz]) => {
    const barrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.44, 0.4, 1.05, 12)), oakMat);
    barrel.position.set(bx, -10.97, bz);
    const hoop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 12)), ironMat);
    hoop.position.set(bx, -10.72, bz);
    undergroundGroup.add(barrel, hoop);
  });

  // Antique Medieval Oak & Crimson Velvet Armchair (Fauteuil) at realistic ergonomic seat height (cushion top 0.51m)
  const armchairGroup = new THREE.Group();
  armchairGroup.position.set(35.2, -11.5, -39.0);
  armchairGroup.rotation.y = -Math.PI * 0.25;
  const velvetMat = track(new THREE.MeshStandardMaterial({ color: 0x6b141a, roughness: 0.85, metalness: 0.04 }));
  const chairSeatBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.06, 0.12, 0.96)), darkOakMat);
  chairSeatBase.position.set(0, 0.36, 0);
  const chairCushion = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.12, 0.86)), velvetMat);
  chairCushion.position.set(0, 0.45, 0.02);
  const chairBackFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.08, 1.32, 0.14)), darkOakMat);
  chairBackFrame.position.set(0, 1.02, -0.44);
  const chairBackPad = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 1.1, 0.12)), velvetMat);
  chairBackPad.position.set(0, 1.04, -0.36);
  armchairGroup.add(chairSeatBase, chairCushion, chairBackFrame, chairBackPad);
  [-0.48, 0.48].forEach((ax) => {
    [-0.4, 0.4].forEach((az) => {
      const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.36, 0.11)), darkOakMat);
      leg.position.set(ax, 0.18, az);
      armchairGroup.add(leg);
    });
    const armSupport = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.06, 0.38, 8)), oakMat);
    armSupport.position.set(ax, 0.58, 0.36);
    const armRest = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.09, 0.92)), oakMat);
    armRest.position.set(ax, 0.78, 0);
    const backPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.065, 1.54, 8)), darkOakMat);
    backPost.position.set(ax * 1.04, 1.02, -0.44);
    const finial = new THREE.Mesh(track(new THREE.ConeGeometry(0.08, 0.22, 8)), goldMat);
    finial.position.set(ax * 1.04, 1.88, -0.44);
    armchairGroup.add(armSupport, armRest, backPost, finial);
  });
  undergroundGroup.add(armchairGroup);

  // Dropped Heavy Templar Broadsword resting on the Crypt flagstones once Jean de Toulix crawls to his armchair
  const droppedBladeTex = track(createForgedSteelTexture(maxAniso));
  const droppedBladeMat = track(
    new THREE.MeshStandardMaterial({
      map: droppedBladeTex,
      vertexColors: true,
      roughness: 0.22,
      metalness: 0.94,
    })
  );
  const droppedGripMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b1d0e, roughness: 0.78, metalness: 0.06 })
  );
  const droppedBrassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc99c38,
      emissive: 0x452b05,
      emissiveIntensity: 0.22,
      roughness: 0.28,
      metalness: 0.88,
    })
  );
  const droppedSteelMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd1dae6, roughness: 0.2, metalness: 0.94 })
  );
  const droppedCrimsonMat = track(
    new THREE.MeshStandardMaterial({ color: 0x9b1c1f, roughness: 0.68, metalness: 0.06 })
  );
  const knightDroppedSword = buildTemplarSwordGroup(
    track,
    {
      bladeMat: droppedBladeMat,
      brassMat: droppedBrassMat,
      gripLeatherMat: droppedGripMat,
      steelMat: droppedSteelMat,
      crimsonMat: droppedCrimsonMat,
    },
    1.14
  );
  knightDroppedSword.position.set(29.8, -11.45, -33.6);
  knightDroppedSword.rotation.set(Math.PI / 2, 0.42, 0.04);
  knightDroppedSword.visible = false;
  undergroundGroup.add(knightDroppedSword);

  addCobwebCluster(undergroundGroup, track, 21.0, -4.8, -41.5, 2.6, -Math.PI * 0.25);
  addCobwebCluster(undergroundGroup, track, 21.0, -4.8, -26.5, 2.6, -Math.PI * 0.75);
  addCobwebCluster(undergroundGroup, track, 39.2, -4.8, -41.5, 2.6, Math.PI * 0.25);
  addCobwebCluster(undergroundGroup, track, 39.2, -4.8, -26.5, 2.6, Math.PI * 0.75);
  addCobwebCluster(undergroundGroup, track, 21.0, -7.2, -35.2, 1.9, -Math.PI * 0.4);
  addCobwebCluster(undergroundGroup, track, 21.0, -7.2, -32.8, 1.9, -Math.PI * 0.6);

  const dustCount = 420;
  const dustArr = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustArr[i * 3] = 21.4 + ((i * 73) % 100) * 0.18;
    dustArr[i * 3 + 1] = -11.2 + ((i * 37) % 100) * 0.062;
    dustArr[i * 3 + 2] = -41.4 + ((i * 59) % 100) * 0.148;
  }
  const dustGeo = track(new THREE.BufferGeometry());
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustArr, 3));
  const dustMat = track(
    new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.055, transparent: true, opacity: 0.36 })
  );
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  undergroundGroup.add(dustPoints);

  // Cold Low-Lying Crypt Floor Mist (adds eerie creeping fog across the flagstones)
  const mistTex = track(createHaloSpriteTexture('rgba(148, 163, 184, 0.22)', 'rgba(71, 85, 105, 0.08)'));
  const mistCount = 160;
  const mistArr = new Float32Array(mistCount * 3);
  for (let i = 0; i < mistCount; i++) {
    mistArr[i * 3] = 21.2 + ((i * 83) % 100) * 0.18;
    mistArr[i * 3 + 1] = -11.35 + ((i * 29) % 100) * 0.009;
    mistArr[i * 3 + 2] = -41.2 + ((i * 61) % 100) * 0.145;
  }
  const mistGeo = track(new THREE.BufferGeometry());
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mistArr, 3));
  const mistMat = track(
    new THREE.PointsMaterial({
      map: mistTex,
      size: 2.4,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
  );
  const cryptMistPoints = new THREE.Points(mistGeo, mistMat);
  undergroundGroup.add(cryptMistPoints);

  // =========================================================================
  // 5. MUSEUM-GRADE CHEVALIER JEAN DE TOULIX
  // =========================================================================
  const knight = buildTemplarKnightRig(track, maxAniso, goldMat);
  interactiveHits.push(knight.knightHit);
  undergroundGroup.add(knight.knightGroup);

  // =========================================================================
  // 6. SEALED COMBINATION DOOR & RIDDLE TABLET (x = 40.0, z = -34.0, y = -11.5)
  // =========================================================================
  const vaultBulkN = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 7.6, 6.2)), darkStoneMat);
  vaultBulkN.position.set(40.0, -8.1, -39.1);
  const vaultBulkS = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 7.6, 6.2)), darkStoneMat);
  vaultBulkS.position.set(40.0, -8.1, -28.9);
  const vaultLintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 3.0, 4.6)), darkStoneMat);
  vaultLintel.position.set(40.0, -5.8, -34.0);
  undergroundGroup.add(vaultBulkN, vaultBulkS, vaultLintel);

  const vaultLeftPivot = new THREE.Group();
  vaultLeftPivot.position.set(40.0, -11.5, -36.0);
  const vLeftLeaf = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 4.3, 2.0)), oakMat);
  vLeftLeaf.position.set(0, 2.15, 1.0);
  const vLeftBand = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.18, 1.9)), ironMat);
  vLeftBand.position.set(0, 3.3, 1.0);
  const vLeftBand2 = vLeftBand.clone();
  vLeftBand2.position.y = 1.1;
  vaultLeftPivot.add(vLeftLeaf, vLeftBand, vLeftBand2);
  undergroundGroup.add(vaultLeftPivot);

  const vaultRightPivot = new THREE.Group();
  vaultRightPivot.position.set(40.0, -11.5, -32.0);
  const vRightLeaf = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 4.3, 2.0)), oakMat);
  vRightLeaf.position.set(0, 2.15, -1.0);
  const vRightBand = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.18, 1.9)), ironMat);
  vRightBand.position.set(0, 3.3, -1.0);
  const vRightBand2 = vRightBand.clone();
  vRightBand2.position.y = 1.1;
  vaultRightPivot.add(vRightLeaf, vRightBand, vRightBand2);
  undergroundGroup.add(vaultRightPivot);

  const lockBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.85, 0.65)), bronzeMat);
  lockBox.position.set(39.48, -9.9, -31.35);
  const dialRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.18, 0.04, 8, 18)), goldMat);
  dialRing.rotation.y = Math.PI / 2;
  dialRing.position.set(39.35, -9.9, -31.35);
  undergroundGroup.add(lockBox, dialRing);

  const clueCanvas = document.createElement('canvas');
  clueCanvas.width = 512;
  clueCanvas.height = 192;
  const clueCtx = clueCanvas.getContext('2d')!;
  const clueTex = track(new THREE.CanvasTexture(clueCanvas));
  clueTex.colorSpace = THREE.SRGBColorSpace;
  const updateVaultCluePlaque = (subtitle: string) => {
    clueCtx.fillStyle = '#141923';
    clueCtx.fillRect(0, 0, 512, 192);
    clueCtx.strokeStyle = '#fbbf24';
    clueCtx.lineWidth = 6;
    clueCtx.strokeRect(8, 8, 496, 176);
    clueCtx.fillStyle = '#fbbf24';
    clueCtx.font = 'bold 26px system-ui, sans-serif';
    clueCtx.textAlign = 'center';
    clueCtx.fillText('SCEAU DES PROTOCOLES · PORT IT', 256, 62);
    clueCtx.fillStyle = '#e2e8f0';
    clueCtx.font = 'bold 17px system-ui, sans-serif';
    clueCtx.fillText(subtitle.slice(0, 56), 256, 114);
    if (subtitle.length > 56) {
      clueCtx.fillText(subtitle.slice(56, 110), 256, 144);
    }
    clueCtx.textAlign = 'left';
    clueTex.needsUpdate = true;
  };
  updateVaultCluePlaque('HTTP (clair) + SSH (chiffré) = 4 chiffres');

  const clueSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.0, 0.78)),
    track(new THREE.MeshBasicMaterial({ map: clueTex }))
  );
  clueSign.rotation.y = -Math.PI / 2;
  clueSign.position.set(39.52, -9.65, -36.9);
  undergroundGroup.add(clueSign);

  const vaultDoorHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.8, 4.4, 5.2)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  vaultDoorHit.position.set(39.8, -9.3, -34.0);
  vaultDoorHit.userData = { interactKind: 'vault_door' };
  undergroundGroup.add(vaultDoorHit);
  interactiveHits.push(vaultDoorHit);

  // =========================================================================
  // 7. IMMENSE DUSTY SPIDERWEBBED PROTOCOL LIBRARY (x = 40.0 .. 82.4)
  // =========================================================================
  const libFloor = new THREE.Mesh(track(new THREE.BoxGeometry(42.4, 0.4, 28.6)), darkStoneMat);
  libFloor.position.set(61.2, -11.7, -34.0);
  libFloor.receiveShadow = true;
  const libCeil = new THREE.Mesh(track(new THREE.BoxGeometry(42.4, 0.5, 28.6)), deepCryptMat);
  libCeil.position.set(61.2, -0.7, -34.0);
  undergroundGroup.add(libFloor, libCeil);

  const libNorthWall = new THREE.Mesh(track(new THREE.BoxGeometry(42.4, 11.4, 0.6)), darkStoneMat);
  libNorthWall.position.set(61.2, -6.2, -48.2);
  undergroundGroup.add(libNorthWall);

  // South library wall split cleanly around the hidden secret doorway behind bookcase #9 (x = 75.5 .. 78.5, y = -11.5 .. -7.75)
  const libSouthWallW = new THREE.Mesh(track(new THREE.BoxGeometry(35.5, 11.4, 0.6)), darkStoneMat);
  libSouthWallW.position.set(57.75, -6.2, -19.8);
  const libSouthWallE = new THREE.Mesh(track(new THREE.BoxGeometry(3.9, 11.4, 0.6)), darkStoneMat);
  libSouthWallE.position.set(80.45, -6.2, -19.8);
  const libSouthLintel = new THREE.Mesh(track(new THREE.BoxGeometry(3.0, 7.25, 0.6)), darkStoneMat);
  libSouthLintel.position.set(77.0, -4.125, -19.8);
  undergroundGroup.add(libSouthWallW, libSouthWallE, libSouthLintel);

  const libBackWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 11.4, 28.8)), darkStoneMat);
  libBackWall.position.set(82.2, -6.2, -34.0);
  const libFrontUpper = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 4.8, 28.8)), darkStoneMat);
  libFrontUpper.position.set(40.2, -3.1, -34.0);
  undergroundGroup.add(libBackWall, libFrontUpper);

  [46, 54, 62, 70, 78].forEach((ax, idx) => {
    [-41.6, -26.4].forEach((az) => {
      const pillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.56, 10.8, 10)), darkStoneMat);
      pillar.position.set(ax, -6.1, az);
      undergroundGroup.add(pillar);
    });

    const beam = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.55, 15.8)), darkOakMat);
    beam.position.set(ax, -1.5, -34.0);
    undergroundGroup.add(beam);

    if (idx % 2 === 0) {
      const chain = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6)), ironMat);
      chain.position.set(ax, -2.8, -34.0);
      const wheel = new THREE.Mesh(track(new THREE.TorusGeometry(1.45, 0.08, 8, 22)), ironMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(ax, -4.4, -34.0);
      undergroundGroup.add(chain, wheel);

      const glow = new THREE.PointLight(0xfbbf24, ax >= 78 ? 10.5 : 12.0, ax >= 78 ? 16.5 : 22, 1.35);
      glow.position.set(ax, -4.5, -34.0);
      undergroundGroup.add(glow);

      addCobwebCluster(undergroundGroup, track, ax, -4.2, -34.0, 1.65, idx * 0.8, 0.25);
    }

    addCobwebCluster(undergroundGroup, track, ax, -1.6, -41.6, 2.8, 0);
    addCobwebCluster(undergroundGroup, track, ax, -1.6, -26.4, 2.8, Math.PI);
    addCobwebCluster(undergroundGroup, track, ax, -1.5, -47.6, 3.0, Math.PI * 0.2);
    addCobwebCluster(undergroundGroup, track, ax, -1.5, -20.4, 3.0, -Math.PI * 0.8);
  });

  const shelfFramePositions: { x: number; z: number; rotY: number; w: number; h: number }[] = [];
  [46, 54, 62, 70, 77].forEach((sx) => {
    shelfFramePositions.push({ x: sx, z: -47.45, rotY: 0, w: 6.4, h: 7.4 });
    shelfFramePositions.push({ x: sx, z: -20.55, rotY: Math.PI, w: 6.4, h: 7.4 });
  });
  [-41.5, -34.0, -26.5].forEach((bz) => {
    shelfFramePositions.push({ x: 81.3, z: bz, rotY: -Math.PI / 2, w: 6.4, h: 8.6 });
  });
  [50, 62, 74].forEach((sx) => {
    shelfFramePositions.push({ x: sx, z: -42.4, rotY: 0, w: 5.2, h: 5.6 });
    shelfFramePositions.push({ x: sx, z: -25.6, rotY: Math.PI, w: 5.2, h: 5.6 });
  });

  const bookMatrices: THREE.Matrix4[] = [];
  const bookColors: THREE.Color[] = [];
  const spinePalette = [0x7f1d1d, 0x1e3a8a, 0x065f46, 0x78350f, 0x4c1d95, 0x334155, 0x9a3412, 0x134e4a];
  const tmpObj = new THREE.Object3D();

  const grimoireSlots = [
    { sIdx: 0, tier: 1, col: 7 },
    { sIdx: 1, tier: 2, col: 14 },
    { sIdx: 13, tier: 1, col: 6 },
    { sIdx: 4, tier: 1, col: 10 },
    { sIdx: 14, tier: 2, col: 11 },
    { sIdx: 7, tier: 2, col: 5 },
    { sIdx: 10, tier: 1, col: 9 },
    { sIdx: 11, tier: 2, col: 12 },
    { sIdx: 12, tier: 1, col: 8 },
    { sIdx: 8, tier: 1, col: 16 },
  ];

  // Disguised Pivoting Secret Bookcase Door inside shelf #9 (x = 75.6 .. 78.4, y = -11.5 .. -7.78)
  const libSecretDoorPivot = new THREE.Group();
  libSecretDoorPivot.position.set(75.6, -11.5, -20.27);
  const doorBack = new THREE.Mesh(track(new THREE.BoxGeometry(2.78, 3.68, 0.24)), darkOakMat);
  doorBack.position.set(1.4, 1.84, 0.0);
  libSecretDoorPivot.add(doorBack);

  for (let t = 0; t <= 2; t++) {
    const dPlank = new THREE.Mesh(track(new THREE.BoxGeometry(2.78, 0.1, 0.72)), oakMat);
    dPlank.position.set(1.4, 0.4 + t * 1.12, -0.28);
    libSecretDoorPivot.add(dPlank);
  }
  [0.06, 2.74].forEach((sx) => {
    const stile = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 3.68, 0.72)), oakMat);
    stile.position.set(sx, 1.84, -0.28);
    libSecretDoorPivot.add(stile);
  });
  const doorBookGeo = track(new THREE.BoxGeometry(1, 1, 1));

  const libClueBookPivot = new THREE.Group();
  libClueBookPivot.rotation.x = -0.13;
  libSecretDoorPivot.add(libClueBookPivot);

  const libSecretDoorHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.15, 1.45, 0.95)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  libSecretDoorHit.position.set(1.38, 1.93, -0.45);
  libSecretDoorHit.userData = { interactKind: 'secret_door_1' };
  libSecretDoorPivot.add(libSecretDoorHit);
  interactiveHits.push(libSecretDoorHit);
  undergroundGroup.add(libSecretDoorPivot);

  // Very faint scuff mark on stone floor hinting at hidden pivot sweep
  const secretScuff = new THREE.Mesh(
    track(new THREE.RingGeometry(2.45, 2.72, 20, 1, 0, Math.PI * 0.44)),
    track(new THREE.MeshBasicMaterial({ color: 0x0b0e14, transparent: true, opacity: 0.2, side: THREE.DoubleSide }))
  );
  secretScuff.rotation.x = -Math.PI * 0.5;
  secretScuff.position.set(75.6, -11.49, -20.27);
  undergroundGroup.add(secretScuff);

  const bookShelves: BookShelfRig[] = [];
  const pageMat = track(new THREE.MeshStandardMaterial({ color: 0xf5ecd8, roughness: 0.9 }));
  const _slotWorld = new THREE.Vector3();

  shelfFramePositions.forEach((sf, sIdx) => {
    const isSecretBay = sIdx === 9;
    const frame = new THREE.Group();
    frame.position.set(sf.x, -11.5, sf.z);
    frame.rotation.y = sf.rotY;

    if (isSecretBay) {
      const upperBack = new THREE.Mesh(track(new THREE.BoxGeometry(sf.w, 3.68, 0.24)), darkOakMat);
      upperBack.position.set(0, 5.56, -0.28);
      const wingBackL = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 3.72, 0.24)), darkOakMat);
      wingBackL.position.set(-2.31, 1.86, -0.28);
      const wingBackR = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 3.72, 0.24)), darkOakMat);
      wingBackR.position.set(2.31, 1.86, -0.28);
      frame.add(upperBack, wingBackL, wingBackR);
    } else {
      const back = new THREE.Mesh(track(new THREE.BoxGeometry(sf.w, sf.h, 0.24)), darkOakMat);
      back.position.set(0, sf.h / 2, -0.28);
      frame.add(back);
    }

    const tiers = Math.floor(sf.h / 1.15);
    for (let t = 0; t <= tiers; t++) {
      if (isSecretBay && t <= 2) {
        const wingL = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 0.1, 0.72)), oakMat);
        wingL.position.set(-2.31, 0.4 + t * 1.12, 0);
        const wingR = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 0.1, 0.72)), oakMat);
        wingR.position.set(2.31, 0.4 + t * 1.12, 0);
        frame.add(wingL, wingR);
      } else {
        const plank = new THREE.Mesh(track(new THREE.BoxGeometry(sf.w, 0.1, 0.72)), oakMat);
        plank.position.set(0, 0.4 + t * 1.12, 0);
        frame.add(plank);
      }
    }

    [-sf.w / 2 + 0.1, sf.w / 2 - 0.1].forEach((sx) => {
      const side = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, sf.h, 0.74)), oakMat);
      side.position.set(sx, sf.h / 2, 0);
      frame.add(side);
    });
    undergroundGroup.add(frame);

    addCobwebCluster(undergroundGroup, track, sf.x, -11.5 + sf.h - 0.3, sf.z, 1.35, sf.rotY);

    frame.updateMatrixWorld(true);
    const cols = Math.floor((sf.w - 0.5) / 0.26);
    for (let t = 0; t < tiers; t++) {
      for (let c = 0; c < cols; c++) {
        const grimoireIdx = grimoireSlots.findIndex(
          (g) => g.sIdx === sIdx && g.tier === t && (g.col === c || g.col + 1 === c)
        );
        if (grimoireIdx !== -1) {
          if (grimoireSlots[grimoireIdx].col === c) {
            const book = PARIS_PROTOCOL_BOOKS[grimoireIdx];
            const localX = -sf.w / 2 + 0.44 + c * 0.26;
            const localY = 0.45 + t * 1.12 + 0.36;

            const slotGroup = new THREE.Group();
            slotGroup.position.set(localX, localY, 0.24);
            frame.add(slotGroup);

            const bookMeshGroup = new THREE.Group();
            bookMeshGroup.rotation.set(0.12, 0.18, 0);

            const coverMat = track(
              new THREE.MeshStandardMaterial({
                color: book.coverHex,
                roughness: 0.48,
                metalness: 0.22,
              })
            );
            const spineBandMat = track(
              new THREE.MeshStandardMaterial({
                color: book.spineAccentHex,
                emissive: book.spineAccentHex,
                emissiveIntensity: 0.45,
                roughness: 0.26,
                metalness: 0.72,
              })
            );

            const spineMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.66, 0.46)), coverMat);
            const goldBandTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.172, 0.05, 0.04)), spineBandMat);
            goldBandTop.position.set(0, 0.22, 0.22);
            const goldBandMid = new THREE.Mesh(track(new THREE.BoxGeometry(0.172, 0.12, 0.045)), spineBandMat);
            goldBandMid.position.set(0, 0.0, 0.225);
            const goldBandBot = new THREE.Mesh(track(new THREE.BoxGeometry(0.172, 0.05, 0.04)), spineBandMat);
            goldBandBot.position.set(0, -0.22, 0.22);
            const edgePages = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.61, 0.42)), pageMat);
            edgePages.position.set(0, 0, -0.01);
            bookMeshGroup.add(spineMesh, goldBandTop, goldBandMid, goldBandBot, edgePages);
            slotGroup.add(bookMeshGroup);

            const hitMesh = new THREE.Mesh(
              track(new THREE.BoxGeometry(0.9, 1.35, 1.15)),
              track(new THREE.MeshBasicMaterial({ visible: false }))
            );
            hitMesh.position.set(0, 0, 0.25);
            hitMesh.userData = { interactKind: 'book_pickup', bookId: book.id };
            slotGroup.add(hitMesh);
            interactiveHits.push(hitMesh);

            slotGroup.updateMatrixWorld(true);
            slotGroup.getWorldPosition(_slotWorld);
            bookShelves.push({
              book,
              group: slotGroup,
              bookMeshGroup,
              hitMesh,
              x: _slotWorld.x,
              y: _slotWorld.y,
              z: _slotWorld.z,
            });
          }
          continue;
        }

        const localX = -sf.w / 2 + 0.36 + c * 0.26;
        const bh = 0.65 + ((c * 17 + t * 29 + sIdx) % 5) * 0.06;
        const localY = 0.45 + t * 1.12 + bh / 2;

        // Attach books inside the secret doorway opening directly to libSecretDoorPivot so they swing with it!
        if (isSecretBay && t <= 2 && Math.abs(localX) <= 1.32) {
          const isClueBook = t === 1 && c === 11;
          if (!isClueBook && (sIdx * 13 + t * 7 + c * 5) % 11 === 0) continue;
          const bCol = isClueBook ? 0x6b1d2f : spinePalette[(sIdx + t * 3 + c) % spinePalette.length];
          const dMat = track(
            new THREE.MeshStandardMaterial({
              color: bCol,
              roughness: isClueBook ? 0.55 : 0.72,
              metalness: isClueBook ? 0.18 : 0.08,
            })
          );
          const db = new THREE.Mesh(doorBookGeo, dMat);
          db.scale.set(0.19, bh, 0.44);
          if (isClueBook) {
            const bookX = 77 - localX - 75.6;
            const shelfBottomY = 0.45 + t * 1.12;
            libClueBookPivot.position.set(bookX, shelfBottomY, -0.32);
            db.position.set(0, bh / 2, -0.09);
            const subtleBand = new THREE.Mesh(
              track(new THREE.BoxGeometry(0.195, 0.06, 0.03)),
              track(new THREE.MeshStandardMaterial({ color: 0x9a7b38, roughness: 0.4, metalness: 0.7 }))
            );
            subtleBand.position.set(0, bh / 2 + 0.12, -0.31);
            libClueBookPivot.add(db, subtleBand);
          } else {
            db.position.set(77 - localX - 75.6, localY, -0.32);
            db.rotation.z = (c + t) % 9 === 0 ? 0.12 : 0;
            libSecretDoorPivot.add(db);
          }
          continue;
        }

        if ((sIdx * 13 + t * 7 + c * 5) % 11 === 0) continue;
        tmpObj.position.set(localX, localY, 0.04);
        tmpObj.rotation.set(0, 0, (c + t) % 9 === 0 ? 0.14 : 0);
        tmpObj.scale.set(0.19, bh, 0.44);
        tmpObj.updateMatrix();
        const worldMat = new THREE.Matrix4().multiplyMatrices(frame.matrixWorld, tmpObj.matrix);
        bookMatrices.push(worldMat);
        bookColors.push(new THREE.Color(spinePalette[(sIdx + t * 3 + c) % spinePalette.length]));
      }
    }
  });

  const bookInstGeo = track(new THREE.BoxGeometry(1, 1, 1));
  const bookInstMat = track(new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.08 }));
  const bookInst = new THREE.InstancedMesh(bookInstGeo, bookInstMat, bookMatrices.length);
  bookMatrices.forEach((m, i) => {
    bookInst.setMatrixAt(i, m);
    bookInst.setColorAt(i, bookColors[i]);
  });
  bookInst.instanceMatrix.needsUpdate = true;
  if (bookInst.instanceColor) bookInst.instanceColor.needsUpdate = true;
  bookInst.computeBoundingSphere();
  undergroundGroup.add(bookInst);

  const libDustCount = 520;
  const libDustArr = new Float32Array(libDustCount * 3);
  for (let i = 0; i < libDustCount; i++) {
    libDustArr[i * 3] = 41.5 + ((i * 67) % 100) * 0.39;
    libDustArr[i * 3 + 1] = -11.1 + ((i * 53) % 100) * 0.095;
    libDustArr[i * 3 + 2] = -47.2 + ((i * 89) % 100) * 0.265;
  }
  const libDustGeo = track(new THREE.BufferGeometry());
  libDustGeo.setAttribute('position', new THREE.BufferAttribute(libDustArr, 3));
  const libDustMat = track(
    new THREE.PointsMaterial({ color: 0xfef3c7, size: 0.065, transparent: true, opacity: 0.45 })
  );
  const libraryDustPoints = new THREE.Points(libDustGeo, libDustMat);
  undergroundGroup.add(libraryDustPoints);

  // =========================================================================
  // 8. CENTRAL ANTIQUE READING TABLE IN THE DUSTY LIBRARY (books hidden in shelves!)
  // =========================================================================
  const readTableGroup = new THREE.Group();
  readTableGroup.position.set(61.0, -11.5, -34.0);
  const rtTop = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.18, 2.2)), oakMat);
  rtTop.position.y = 1.05;
  [-1.85, 1.85].forEach((tx) => {
    [-0.85, 0.85].forEach((tz) => {
      const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.05, 0.18)), darkOakMat);
      leg.position.set(tx, 0.525, tz);
      readTableGroup.add(leg);
    });
  });
  const candBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.18, 0.38, 10)), bronzeMat);
  candBase.position.set(-1.3, 1.32, 0.3);
  const scroll = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 0.65, 10)), pageMat);
  scroll.rotation.z = Math.PI / 2;
  scroll.rotation.y = 0.42;
  scroll.position.set(0.35, 1.2, -0.2);
  readTableGroup.add(rtTop, candBase, scroll);
  addCobwebCluster(undergroundGroup, track, 59.0, -10.35, -34.9, 1.4, 0.6);
  undergroundGroup.add(readTableGroup);

  // =========================================================================
  // 9. SECRET CORRIDORS, 3 NETWORK PUZZLE DOORS, DARK FORCE FIELD &
  //    IMMENSE CAVERN WITH CEILING CLOUDS + VERDANT ECO-FUTURISTIC CITY
  // =========================================================================
  const cavern = buildParisSecretCavern(
    undergroundGroup,
    interactiveHits,
    track,
    {
      darkStoneMat,
      deepCryptMat,
      ironMat,
      bronzeMat,
      goldMat,
      oakMat,
    },
    {
      createHaloSpriteTexture,
      addCobwebCluster,
    },
    maxAniso
  );

  return {
    outdoorsGroup,
    undergroundGroup,
    metroStationGroup,
    cloudGroup,
    trainGroup,
    trainDoorLeft,
    trainDoorRight,
    trainHeadSpot,
    outdoorObstacles,
    pedestrians,
    cameoNpcs,
    treeCanopies,
    eiffelLights: eiffel.lights,
    eternalFlameGroup: eternalOrganic.flameGroup,
    eternalFlameLayers: eternalOrganic.flameLayers,
    eternalSparks: eternalOrganic.sparks,
    eternalGlowSprite: eternalOrganic.glowSprite,
    eternalLight,
    metroHit,
    metroTrainHit,
    secretDoorPivot,
    secretStoneMesh,
    secretDoorHit,
    ancientDoorLeftPivot,
    ancientDoorPivot,
    ancientDoorHit,
    eastDoorPlug,
    arcPlazaCoverMesh,
    wallTorch,
    wallTorchHit,
    eyePairs,
    hallTorches,
    dustPoints,
    libraryDustPoints,
    cryptMistPoints,
    stairMistPoints,
    outdoorMistPoints,
    hangingChains,
    knightGroup: knight.knightGroup,
    knightBodyPivot: knight.knightBodyPivot,
    knightTorsoPivot: knight.knightTorsoPivot,
    knightSkirtGroup: knight.knightSkirtGroup,
    knightMantleGroup: knight.knightMantleGroup,
    knightScabbardPivot: knight.knightScabbardPivot,
    knightHeadGroup: knight.knightHeadGroup,
    knightLeftEyeLid: knight.knightLeftEyeLid,
    knightRightEyeLid: knight.knightRightEyeLid,
    knightLeftLeg: knight.knightLeftLeg,
    knightLeftKnee: knight.knightLeftKnee,
    knightLeftAnkle: knight.knightLeftAnkle,
    knightRightLeg: knight.knightRightLeg,
    knightRightKnee: knight.knightRightKnee,
    knightRightAnkle: knight.knightRightAnkle,
    knightLeftArm: knight.knightLeftArm,
    knightLeftElbow: knight.knightLeftElbow,
    knightLeftWrist: knight.knightLeftWrist,
    knightRightArm: knight.knightRightArm,
    knightRightElbow: knight.knightRightElbow,
    knightRightWrist: knight.knightRightWrist,
    knightSheathedSword: knight.knightSheathedSword,
    knightDrawnSword: knight.knightDrawnSword,
    knightDroppedSword,
    knightBonePileGroup: knight.knightBonePileGroup,
    knightBonePieces: knight.knightBonePieces,
    knightHit: knight.knightHit,
    vaultLeftPivot,
    vaultRightPivot,
    vaultDoorHit,
    chestLidPivot,
    chestPadlockGroup,
    chestGlassesGroup,
    chestHit,
    bookShelves,
    libSecretDoorPivot,
    libSecretDoorHit,
    libClueBookPivot,
    updateVaultCluePlaque,
    cavern,
    interactiveHits,
  };
}
