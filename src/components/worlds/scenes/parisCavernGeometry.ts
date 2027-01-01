import * as THREE from 'three';
import { CAVERN_ROBOTS, PARACHUTE_PACKS, type PortLockDef } from '../../../data/cavernRobots';

export const DEEP_CITY_Y = -232.0;

export interface CavernLightRig {
  corridorLights: THREE.PointLight[];
  corridorSconceMeshes: THREE.Mesh[];
  cavernLights: THREE.Light[];
  cavernSun: THREE.DirectionalLight;
  hellCorridorLights: THREE.PointLight[];
  hellCorridorFlames: THREE.Mesh[];
  hellPanoramaLights: THREE.PointLight[];
}

export interface CavernShuttleRig {
  group: THREE.Group;
  centerX: number;
  centerZ: number;
  baseY: number;
  rx: number;
  rz: number;
  speed: number;
  phase: number;
}

export interface CavernWaterfallRig {
  mesh: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  sprayPoints: THREE.Points;
}

export interface CavernRobotRig {
  id: string;
  name: string;
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Group;
  visorMat: THREE.MeshBasicMaterial;
  role: 'citizen' | 'gardener' | 'engineer';
  centerX: number;
  centerZ: number;
  rx: number;
  rz: number;
  speed: number;
  phase: number;
  stationary: boolean;
}

export interface TorchPedestalRig {
  group: THREE.Group;
  flameGroup: THREE.Group;
  light: THREE.PointLight;
  hit: THREE.Mesh;
}

export interface WallScreenHitRect {
  x: number;
  y: number;
  w: number;
  h: number;
  onClick: () => void;
}

export interface WallScreenCallbacks {
  onSolve: (idx: 0 | 1 | 2) => void;
  onWrong: (msg: string) => void;
  onHint: (msg: string) => void;
}

export interface CorridorWallScreenRig {
  group: THREE.Group;
  screenMesh: THREE.Mesh;
  ledMat: THREE.MeshBasicMaterial;
  updateSolved: (solved: boolean) => void;
  handleCanvasClick: (u: number, v: number, callbacks: WallScreenCallbacks) => boolean;
}

export interface HellDevilRig {
  group: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Group;
  jaw: THREE.Group;
  tail: THREE.Group;
}

export interface HellDemonBearRig {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
}

export interface LedgeStoneRig {
  id: 'sun' | 'abyss' | 'emerald';
  idx: 0 | 1 | 2;
  name: string;
  symbol: string;
  colorHex: number;
  cssColor: string;
  group: THREE.Group;
  runeMat: THREE.MeshStandardMaterial;
  haloMesh: THREE.Mesh;
  hit: THREE.Mesh;
  startX: number;
  startZ: number;
  x: number;
  y: number;
  z: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  placedOnSocketIdx: number | null;
}

export interface LedgeSocketRig {
  idx: 0 | 1 | 2;
  expectedStoneId: 'sun' | 'abyss' | 'emerald';
  name: string;
  symbol: string;
  colorHex: number;
  cssColor: string;
  group: THREE.Group;
  ringMat: THREE.MeshBasicMaterial;
  conduitMat: THREE.MeshBasicMaterial;
  hit: THREE.Mesh;
  x: number;
  z: number;
}

export interface ParisSecretCavernAssets {
  corridorWallScreens: CorridorWallScreenRig[];
  updateCorridorWallScreen: (idx: 0 | 1 | 2, solved: boolean) => void;
  handleCorridorWallScreenClick: (
    idx: 0 | 1 | 2,
    u: number,
    v: number,
    callbacks: WallScreenCallbacks
  ) => boolean;
  corridor1DoorLeftPivot: THREE.Group;
  corridor1DoorRightPivot: THREE.Group;
  corridor1DoorHit: THREE.Mesh;
  corridor2DoorLeftPivot: THREE.Group;
  corridor2DoorRightPivot: THREE.Group;
  corridor2DoorHit: THREE.Mesh;
  door2NodeLeds: THREE.Mesh[];
  corridor3DoorLeftPivot: THREE.Group;
  corridor3DoorRightPivot: THREE.Group;
  corridor3DoorHit: THREE.Mesh;
  door3ConduitBeams: THREE.Mesh[];
  forceFieldGroup: THREE.Group;
  forceFieldMat: THREE.ShaderMaterial;
  forceFieldParticles: THREE.Points;
  forceFieldHit: THREE.Mesh;
  corridorEyes: {
    group: THREE.Group;
    leftIris: THREE.Mesh;
    rightIris: THREE.Mesh;
    leftLid: THREE.Mesh;
    rightLid: THREE.Mesh;
    phase: number;
  }[];
  corridorChains: THREE.Group[];
  corridorMistPoints: THREE.Points;
  cavernGroup: THREE.Group;
  cavernCloudLayers: THREE.Group[];
  cavernShuttles: CavernShuttleRig[];
  cavernWaterfalls: CavernWaterfallRig[];
  cavernLightRig: CavernLightRig;
  ledgeTorchPedestal: TorchPedestalRig;
  cityTorchPedestal: TorchPedestalRig;
  parachuteClosetGroup: THREE.Group;
  closetRockCover: THREE.Group;
  closetLeftDoorPivot: THREE.Group;
  closetRightDoorPivot: THREE.Group;
  closetInteriorLight: THREE.PointLight;
  closetLedMat: THREE.MeshBasicMaterial;
  closetPackMeshes: Record<string, THREE.Group>;
  ledgeStones: LedgeStoneRig[];
  ledgeSockets: LedgeSocketRig[];
  updateClosetCluePlaque: (placedCorrect: number, total: number, unlocked: boolean) => void;
  cliffJumpGroup: THREE.Group;
  cliffJumpRingMat: THREE.MeshBasicMaterial;
  cityReturnPadGroup: THREE.Group;
  cavernRobots: CavernRobotRig[];
  hellDoorLeftPivot: THREE.Group;
  hellDoorRightPivot: THREE.Group;
  hellDoorHit: THREE.Mesh;
  updateHellCluePlaque: (lock: PortLockDef) => void;
  hellGroup: THREE.Group;
  b2RearGroup: THREE.Group;
  b2DoorBlind: THREE.Mesh;
  devilSpeechBubble: THREE.Mesh;
  hellFlameMat: THREE.ShaderMaterial;
  hellEmberPoints: THREE.Points;
  hellLavaMat: THREE.ShaderMaterial;
  hellGeyserMat: THREE.ShaderMaterial;
  hellCaveDomeMat: THREE.MeshStandardMaterial;
  hellStormCloudGroup: THREE.Group;
  hellLightningLight: THREE.PointLight;
  hellChaosGeysers: { mesh: THREE.Mesh; baseScaleY: number; phase: number }[];
  hellChaosBoulders: { mesh: THREE.Group; baseX: number; baseY: number; baseZ: number; phase: number }[];
  hellChaosBolts: { line: THREE.LineSegments; phase: number }[];
  hellChaosMeteors: {
    mesh: THREE.Group;
    phase: number;
    speed: number;
    startX: number;
    startY: number;
    startZ: number;
    dirX: number;
    dirZ: number;
  }[];
  hellChaosAshPoints: THREE.Points;
  hellChaosLever: THREE.Group;
  hellChaosSwitchMat: THREE.MeshBasicMaterial;
  hellChaosSwitchLight: THREE.PointLight;
  hellDevil: HellDevilRig;
  hellDemonBears: HellDemonBearRig[];
}

function createCavernCloudTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const puffs = [
    { x: 128, y: 74, r: 62, col: 'rgba(130, 175, 200, 0.85)' },
    { x: 74, y: 78, r: 50, col: 'rgba(110, 158, 186, 0.80)' },
    { x: 182, y: 76, r: 52, col: 'rgba(110, 158, 186, 0.80)' },
    { x: 128, y: 58, r: 54, col: 'rgba(206, 232, 245, 0.94)' },
    { x: 96, y: 50, r: 44, col: 'rgba(224, 244, 255, 0.95)' },
    { x: 160, y: 50, r: 44, col: 'rgba(224, 244, 255, 0.95)' },
    { x: 128, y: 40, r: 38, col: 'rgba(240, 250, 255, 0.97)' },
  ];
  puffs.forEach((p) => {
    const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r);
    g.addColorStop(0, p.col);
    g.addColorStop(0.55, p.col.replace(/[\d.]+\)$/, '0.52)'));
    g.addColorStop(1, 'rgba(220, 242, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEcoFacadeTexture(seed: number, accentHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#0c2338');
  grad.addColorStop(0.55, '#0a1b2d');
  grad.addColorStop(1, '#07121f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  ctx.strokeStyle = 'rgba(148, 210, 235, 0.22)';
  ctx.lineWidth = 2;
  for (let x = 16; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  for (let y = 12; y < 500; y += 18) {
    const isLitBand = ((y + seed * 7) % 5) === 0;
    if (isLitBand) {
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(10, y, 236, 4);
      ctx.globalAlpha = 1;
    } else {
      for (let x = 14; x < 238; x += 24) {
        const lit = ((x * 13 + y * 29 + seed * 19) % 7) > 2;
        ctx.fillStyle = lit
          ? ((x + y + seed) % 5 === 0 ? '#fde68a' : '#7dd3fc')
          : 'rgba(15, 23, 42, 0.78)';
        ctx.fillRect(x, y, 16, 10);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createDarkStoneTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#181a20';
  ctx.fillRect(0, 0, 256, 256);

  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    const offset = (row % 2) * 32;
    for (let col = -1; col < 5; col++) {
      const x = col * 64 + offset;
      const shade = 22 + ((row * 17 + col * 29) & 15);
      ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 7})`;
      ctx.fillRect(x + 2, y + 2, 60, 28);
      ctx.strokeStyle = 'rgba(5, 6, 9, 0.88)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, 62, 30);
    }
  }
  for (let i = 0; i < 45; i++) {
    const gx = (i * 59) % 256;
    const gy = (i * 43) % 256;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.fillRect(gx, gy, 5, 22 + (i % 24));
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function createSignCanvasTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  bgHex: string,
  line2?: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = accentHex;
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 56);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(subtitle, 256, 108);

  if (line2) {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '16px sans-serif';
    ctx.fillText(line2, 256, 146);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function mergeCavernGeometries(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const normalized = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  let totalVerts = 0;
  let hasUv = true;
  for (const g of normalized) {
    const pos = g.getAttribute('position');
    totalVerts += pos.count;
    if (!g.getAttribute('uv')) hasUv = false;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = hasUv ? new Float32Array(totalVerts * 2) : null;

  let offset = 0;
  for (const g of normalized) {
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const pos = g.getAttribute('position') as THREE.BufferAttribute;
    const norm = g.getAttribute('normal') as THREE.BufferAttribute;
    const uv = hasUv ? (g.getAttribute('uv') as THREE.BufferAttribute) : null;
    for (let i = 0; i < pos.count; i++) {
      const idx3 = (offset + i) * 3;
      positions[idx3] = pos.getX(i);
      positions[idx3 + 1] = pos.getY(i);
      positions[idx3 + 2] = pos.getZ(i);
      normals[idx3] = norm.getX(i);
      normals[idx3 + 1] = norm.getY(i);
      normals[idx3 + 2] = norm.getZ(i);
      if (uvs && uv) {
        const idx2 = (offset + i) * 2;
        uvs[idx2] = uv.getX(i);
        uvs[idx2 + 1] = uv.getY(i);
      }
    }
    offset += pos.count;
    if (g !== geos[geos.indexOf(g)]) g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  if (uvs) merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return merged;
}

function createCavernBarkTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3b2b1e';
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 160; i++) {
    const x = (i * 41) % 256;
    const y = (i * 83) % 512;
    const len = 40 + ((i * 23) % 100);
    ctx.strokeStyle =
      i % 3 === 0
        ? 'rgba(24, 16, 10, 0.72)'
        : i % 3 === 1
          ? 'rgba(92, 68, 46, 0.55)'
          : 'rgba(42, 74, 44, 0.36)';
    ctx.lineWidth = 1.4 + (i % 4) * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - 5, y + len * 0.35, x + 6, y + len * 0.7, x - 2, y + len);
    ctx.stroke();
  }

  // Soft mossy gradient toward tree base
  const mossGrad = ctx.createLinearGradient(0, 310, 0, 512);
  mossGrad.addColorStop(0, 'rgba(34, 84, 48, 0)');
  mossGrad.addColorStop(1, 'rgba(26, 92, 52, 0.62)');
  ctx.fillStyle = mossGrad;
  ctx.fillRect(0, 310, 256, 202);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  return tex;
}

function createCavernFoliageSprayTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // Branchlet & twigs radiating into dense rainforest foliage
  ctx.strokeStyle = '#3f2e1f';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(256, 496);
  ctx.quadraticCurveTo(248, 340, 256, 170);
  ctx.moveTo(252, 370);
  ctx.quadraticCurveTo(160, 315, 96, 210);
  ctx.moveTo(258, 352);
  ctx.quadraticCurveTo(354, 295, 418, 200);
  ctx.moveTo(254, 255);
  ctx.quadraticCurveTo(192, 188, 152, 108);
  ctx.moveTo(258, 245);
  ctx.quadraticCurveTo(324, 178, 366, 106);
  ctx.stroke();

  const drawBotanicalLeaf = (
    cx: number,
    cy: number,
    rot: number,
    sc: number,
    cDark: string,
    cMid: string,
    cTip: string
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(sc, sc);

    // Petiole
    ctx.strokeStyle = '#4f5d2f';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(0, 0);
    ctx.stroke();

    const grad = ctx.createLinearGradient(0, 0, 0, -92);
    grad.addColorStop(0, cDark);
    grad.addColorStop(0.55, cMid);
    grad.addColorStop(1, cTip);
    ctx.fillStyle = grad;

    // Serrated-edge ovate leaf blade
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-24, -10, -34, -36, -24, -62);
    ctx.bezierCurveTo(-17, -76, -7, -86, 0, -96);
    ctx.bezierCurveTo(7, -86, 17, -76, 24, -62);
    ctx.bezierCurveTo(34, -36, 24, -10, 0, 0);
    ctx.closePath();
    ctx.fill();

    // Central midrib & lateral veins
    ctx.strokeStyle = 'rgba(187, 247, 208, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -88);
    for (let v = 1; v <= 4; v++) {
      const vy = -16 * v;
      const vw = v === 4 ? 10 : 18 - v * 2;
      ctx.moveTo(0, vy);
      ctx.lineTo(-vw, vy - 11);
      ctx.moveTo(0, vy);
      ctx.lineTo(vw, vy - 11);
    }
    ctx.stroke();
    ctx.restore();
  };

  // 42 overlapping multi-depth leaves (dark inner canopy -> emerald mid -> luminous crown tips)
  for (let i = 0; i < 42; i++) {
    const ring = i < 16 ? 0 : i < 31 ? 1 : 2;
    const ang = (i * 2.39996) % (Math.PI * 2);
    const rad = ring === 0 ? 114 + (i % 4) * 20 : ring === 1 ? 66 + (i % 3) * 18 : 16 + (i % 3) * 14;
    const lx = 256 + Math.cos(ang) * rad;
    const ly = 248 + Math.sin(ang) * rad * 0.92;
    const rot = ang + Math.PI * 0.5 + ((i % 5) - 2) * 0.24;
    const sc = ring === 0 ? 1.15 + (i % 3) * 0.14 : ring === 1 ? 1.02 + (i % 2) * 0.16 : 0.88 + (i % 3) * 0.1;
    if (ring === 0) {
      drawBotanicalLeaf(lx, ly, rot, sc, '#0b3d24', '#145a32', '#1d7a46');
    } else if (ring === 1) {
      drawBotanicalLeaf(lx, ly, rot, sc, '#14532d', '#16803d', '#22a354');
    } else {
      drawBotanicalLeaf(lx, ly, rot, sc, '#166534', '#22c55e', '#86efac');
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCavernPalmFrondTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // Central rachis stem from bottom (256, 502) to apex (256, 22)
  const rachisGrad = ctx.createLinearGradient(0, 502, 0, 22);
  rachisGrad.addColorStop(0, '#365314');
  rachisGrad.addColorStop(0.5, '#4d7c0f');
  rachisGrad.addColorStop(1, '#84cc16');
  ctx.strokeStyle = rachisGrad;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(256, 504);
  ctx.quadraticCurveTo(252, 260, 256, 20);
  ctx.stroke();

  // 26 pairs of slender tapered pinnate leaflets curving gently down
  const pairs = 26;
  for (let i = 0; i < pairs; i++) {
    const t = i / (pairs - 1); // 0 = base, 1 = tip
    const y = 472 - t * 432;
    const span = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.94) * 205 + 22 * (1 - t);
    const droop = 18 + (1 - t) * 26;
    const width = 10.5 * (1 - t * 0.45);
    const shade = Math.round(92 + t * 72);
    const leafletCol = `rgb(${Math.round(24 + t * 34)}, ${shade + 42}, ${Math.round(44 + t * 28)})`;
    const highlightCol = `rgb(${Math.round(62 + t * 56)}, ${shade + 76}, ${Math.round(74 + t * 36)})`;

    [-1, 1].forEach((side) => {
      const grad = ctx.createLinearGradient(256, y, 256 + side * span, y - 24 + droop);
      grad.addColorStop(0, leafletCol);
      grad.addColorStop(0.75, highlightCol);
      grad.addColorStop(1, '#a7f3d0');
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(256, y - width * 0.45);
      ctx.quadraticCurveTo(
        256 + side * span * 0.56,
        y - 26 - width * 0.5,
        256 + side * span,
        y - 20 + droop
      );
      ctx.quadraticCurveTo(
        256 + side * span * 0.52,
        y - 8 + width * 0.65,
        256,
        y + width * 0.55
      );
      ctx.closePath();
      ctx.fill();
    });
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCavernBushSprayTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // Woody stems rising from the soil line
  ctx.strokeStyle = '#3b2b1d';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let s = -3; s <= 3; s++) {
    ctx.beginPath();
    ctx.moveTo(256 + s * 10, 502);
    ctx.quadraticCurveTo(256 + s * 32, 360, 256 + s * 56, 175 + Math.abs(s) * 26);
    ctx.stroke();
  }

  // Dense multi-tone forest shrub leaves + delicate luminous cavern blossoms
  for (let i = 0; i < 64; i++) {
    const t = i / 64;
    const ang = (i * 2.39996) % (Math.PI * 2);
    const rad = 28 + Math.sqrt(t) * 195;
    const lx = 256 + Math.cos(ang) * rad;
    const ly = 290 + Math.sin(ang) * rad * 0.84;
    if (ly > 488 || ly < 42) continue;

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang + ((i % 3) - 1) * 0.45);
    const lScale = 0.72 + (i % 4) * 0.16;
    ctx.scale(lScale, lScale);

    const g = ctx.createLinearGradient(0, 0, 0, -48);
    if (i % 3 === 0) {
      g.addColorStop(0, '#064e3b');
      g.addColorStop(1, '#10b981');
    } else if (i % 3 === 1) {
      g.addColorStop(0, '#14532d');
      g.addColorStop(1, '#22c55e');
    } else {
      g.addColorStop(0, '#166534');
      g.addColorStop(1, '#6ee7b7');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-18, -10, -20, -32, 0, -50);
    ctx.bezierCurveTo(20, -32, 18, -10, 0, 0);
    ctx.fill();
    ctx.restore();

    if (i % 11 === 0) {
      ctx.fillStyle = i % 22 === 0 ? '#a7f3d0' : '#fef3c7';
      ctx.beginPath();
      ctx.arc(lx, ly - 16, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =========================================================================
// INTERACTIVE 3D WALL-SCREEN PUZZLE RENDERER + HITBOX CONTROLLER (ZERO POPUPS)
// =========================================================================
function buildInteractiveWallScreen(
  screenIdx: 0 | 1 | 2,
  cfg: { x: number; y: number; z: number; rotY: number },
  track: <T extends { dispose(): void }>(d: T) => T,
  obsidianMat: THREE.Material,
  wallScreenBezelMat: THREE.Material
): CorridorWallScreenRig {
  const sg = new THREE.Group();
  sg.position.set(cfg.x, cfg.y, cfg.z);
  sg.rotation.y = cfg.rotY;

  const nicheBack = new THREE.Mesh(track(new THREE.BoxGeometry(2.34, 1.44, 0.14)), obsidianMat);
  const frameTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.34, 0.09, 0.18)), wallScreenBezelMat);
  frameTop.position.set(0, 0.675, 0.035);
  const frameBot = new THREE.Mesh(track(new THREE.BoxGeometry(2.34, 0.09, 0.18)), wallScreenBezelMat);
  frameBot.position.set(0, -0.675, 0.035);
  const frameL = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 1.35, 0.18)), wallScreenBezelMat);
  frameL.position.set(-1.125, 0, 0.035);
  const frameR = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 1.35, 0.18)), wallScreenBezelMat);
  frameR.position.set(1.125, 0, 0.035);

  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;

  const screenMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.12, 1.26)),
    track(new THREE.MeshBasicMaterial({ map: tex }))
  );
  screenMesh.position.z = 0.085;
  screenMesh.userData = { interactKind: 'wall_screen', screenIdx };

  const ledMat = track(
    new THREE.MeshBasicMaterial({
      color: screenIdx === 0 ? 0xf59e0b : screenIdx === 1 ? 0x38bdf8 : 0xc084fc,
    })
  );
  const led = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.04, 0.04)), ledMat);
  led.position.set(0, -0.675, 0.14);

  const sLight = new THREE.PointLight(
    screenIdx === 0 ? 0xf59e0b : screenIdx === 1 ? 0x06b6d4 : 0xa855f7,
    1.25,
    4.6,
    1.85
  );
  sLight.position.set(0, 0, 0.72);

  sg.add(nicheBack, frameTop, frameBot, frameL, frameR, screenMesh, led, sLight);

  // Per-screen interactive state
  let solved = false;
  let feedbackMsg = '';
  let feedbackType: 'info' | 'err' | 'ok' = 'info';

  // Screen 0 state (ToIP Cisco 4-dial boot & QoS)
  const p1Cols = [
    { label: 'DHCP TFTP', opts: ['Opt 66', 'Opt 150', 'Opt 43', 'Opt 82'], answer: 'Opt 150' },
    { label: 'SIP TLS', opts: ['5060 UDP', '5061 TLS', '443 HTTPS', '1720 H323'], answer: '5061 TLS' },
    { label: 'PRÉFIXE ID', opts: ['DEV+MAC', 'CIS+IP', 'SEP+MAC', 'SIP+UID'], answer: 'SEP+MAC' },
    { label: 'QOS RTP', opts: ['BE (0)', 'CS1 (8)', 'EF (46)', 'AF11'], answer: 'EF (46)' },
  ];
  const p1Idx = [0, 0, 0, 0];

  // Screen 1 state (Expressway DMZ traversal + BFCP)
  const p2Order = ['EXP-C', 'SRTP/ICE', 'TERM EXT', 'EXP-E'];
  const p2TargetOrder = ['TERM EXT', 'EXP-E', 'EXP-C', 'SRTP/ICE'];
  const p2ZoneLabels = ['INTERNET', 'ZONE DMZ', 'LAN', 'MÉDIA'];
  const p2Protos = ['SNMP', 'BFCP', 'LLDP', 'TFTP'];
  let p2Proto = 'SNMP';

  // Screen 2 state (Optical fiber patchbay)
  const p3Lefts = ['OSPF', 'BGP', 'LDAPS', 'NTP'];
  const p3Rights = ['TCP 179 · AS', 'UDP 123 · TIME', 'IP 89 · OSPF', 'TCP 636 · TLS'];
  const p3Target: Record<string, string> = {
    OSPF: 'IP 89 · OSPF',
    BGP: 'TCP 179 · AS',
    LDAPS: 'TCP 636 · TLS',
    NTP: 'UDP 123 · TIME',
  };
  let p3SelectedLeft: string | null = null;
  let p3Pairs: Record<string, string> = {};
  const p3WireCols = ['#22d3ee', '#c084fc', '#34d399', '#fbbf24'];

  let hitRects: WallScreenHitRect[] = [];

  const renderCanvas = () => {
    const w = canvas.width;
    const h = canvas.height;
    hitRects = [];
    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, solved ? '#041f28' : '#0b101b');
    bg.addColorStop(1, solved ? '#021217' : '#05070c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = solved ? 'rgba(34, 211, 238, 0.14)' : 'rgba(245, 158, 11, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 32) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 32) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    const accent = solved ? '#22d3ee' : screenIdx === 0 ? '#f59e0b' : screenIdx === 1 ? '#38bdf8' : '#c084fc';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Header bar
    ctx.fillStyle = solved ? 'rgba(16, 185, 129, 0.22)' : 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(14, 14, w - 28, 44);
    ctx.fillStyle = accent;
    ctx.font = 'bold 19px monospace';
    ctx.textAlign = 'left';
    const titles = [
      'TERMINAL 01 · BOOT ToIP CISCO (CLIC DIRECT)',
      'TERMINAL 02 · TRAVERSÉE EXPRESSWAY DMZ',
      'TERMINAL 03 · MATRICE FIBRE PROTOCOLES',
    ];
    ctx.fillText(titles[screenIdx], 24, 42);

    ctx.fillStyle = solved ? '#34d399' : '#fde047';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(solved ? '[DÉVERROUILLÉ]' : '[INTERACTIF]', w - 24, 42);
    ctx.textAlign = 'left';

    const drawBtn = (
      x: number,
      y: number,
      bw: number,
      bh: number,
      label: string,
      fill: string,
      stroke: string,
      textCol: string,
      onClick: () => void,
      fontSize = 14
    ) => {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, bw, bh);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, bw, bh);
      ctx.fillStyle = textCol;
      ctx.font = `bold ${fontSize}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(label, x + bw / 2, y + bh / 2 + 5);
      ctx.textAlign = 'left';
      hitRects.push({ x, y, w: bw, h: bh, onClick });
    };

    if (screenIdx === 0) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '14px sans-serif';
      ctx.fillText('Clique sur les cadrans (< / >) pour régler la séquence de démarrage CUCM :', 24, 80);

      p1Cols.forEach((col, i) => {
        const bx = 24 + i * 150;
        const by = 96;
        const bw = 138;
        const bh = 166;
        const val = solved ? col.answer : col.opts[p1Idx[i]];

        ctx.fillStyle = '#121826';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = solved ? '#34d399' : '#d97706';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(bx, by, bw, bh);

        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(col.label, bx + bw / 2, by + 26);

        ctx.fillStyle = '#070b12';
        ctx.fillRect(bx + 10, by + 44, bw - 20, 48);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx + 10, by + 44, bw - 20, 48);

        ctx.fillStyle = solved ? '#67e8f9' : '#f8fafc';
        ctx.font = 'bold 16px monospace';
        ctx.fillText(val, bx + bw / 2, by + 74);
        ctx.textAlign = 'left';

        if (!solved) {
          drawBtn(bx + 10, by + 106, 54, 44, '◀', '#1e293b', '#f59e0b', '#fef3c7', () => {
            p1Idx[i] = (p1Idx[i] - 1 + col.opts.length) % col.opts.length;
            feedbackMsg = '';
            renderCanvas();
          }, 18);
          drawBtn(bx + 74, by + 106, 54, 44, '▶', '#1e293b', '#f59e0b', '#fef3c7', () => {
            p1Idx[i] = (p1Idx[i] + 1) % col.opts.length;
            feedbackMsg = '';
            renderCanvas();
          }, 18);
        }
      });
    } else if (screenIdx === 1) {
      ctx.fillStyle = '#bae6fd';
      ctx.font = '14px sans-serif';
      ctx.fillText('1. Ordonne le flux DMZ (◀ ▶)   2. Active le protocole de partage visio :', 24, 78);

      // Vertical DMZ firewall divider line
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(168, 86);
      ctx.lineTo(168, 222);
      ctx.moveTo(318, 86);
      ctx.lineTo(318, 222);
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const bx = 24 + i * 150;
        const by = 92;
        const bw = 138;
        const bh = 122;
        const label = solved ? p2TargetOrder[i] : p2Order[i];

        ctx.fillStyle = '#091827';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = solved ? '#22d3ee' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p2ZoneLabels[i], bx + bw / 2, by + 22);

        ctx.fillStyle = solved ? '#67e8f9' : '#f8fafc';
        ctx.font = 'bold 16px monospace';
        ctx.fillText(label, bx + bw / 2, by + 56);
        ctx.textAlign = 'left';

        if (!solved) {
          if (i > 0) {
            drawBtn(bx + 10, by + 76, 54, 34, '◀', '#0f2537', '#38bdf8', '#e0f2fe', () => {
              const tmp = p2Order[i];
              p2Order[i] = p2Order[i - 1];
              p2Order[i - 1] = tmp;
              feedbackMsg = '';
              renderCanvas();
            }, 15);
          }
          if (i < 3) {
            drawBtn(bx + 74, by + 76, 54, 34, '▶', '#0f2537', '#38bdf8', '#e0f2fe', () => {
              const tmp = p2Order[i];
              p2Order[i] = p2Order[i + 1];
              p2Order[i + 1] = tmp;
              feedbackMsg = '';
              renderCanvas();
            }, 15);
          }
        }
      }

      // Protocol pills row
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 13px monospace';
      ctx.fillText('PARTAGE PRÉSENTATION SIP :', 24, 248);
      p2Protos.forEach((pr, idx) => {
        const px = 264 + idx * 88;
        const active = (solved ? 'BFCP' : p2Proto) === pr;
        drawBtn(
          px,
          226,
          80,
          36,
          pr,
          active ? '#0e7490' : '#0f172a',
          active ? '#22d3ee' : '#475569',
          active ? '#ffffff' : '#cbd5e1',
          () => {
            if (!solved) {
              p2Proto = pr;
              feedbackMsg = '';
              renderCanvas();
            }
          },
          15
        );
      });
    } else {
      ctx.fillStyle = '#ddd6fe';
      ctx.font = '14px sans-serif';
      ctx.fillText('Clique un protocole à gauche puis son port/signature à droite :', 24, 78);

      // Draw optic cables first
      p3Lefts.forEach((lName, idx) => {
        const target = solved ? p3Target[lName] : p3Pairs[lName];
        if (!target) return;
        const rIdx = p3Rights.indexOf(target);
        if (rIdx === -1) return;
        const ly = 92 + idx * 46 + 18;
        const ry = 92 + rIdx * 46 + 18;
        ctx.strokeStyle = p3WireCols[idx];
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(194, ly);
        ctx.bezierCurveTo(285, ly, 315, ry, 396, ry);
        ctx.stroke();
      });

      p3Lefts.forEach((lName, i) => {
        const y = 92 + i * 46;
        const isSel = !solved && p3SelectedLeft === lName;
        const isPaired = Boolean(solved ? true : p3Pairs[lName]);
        drawBtn(
          24,
          y,
          170,
          36,
          lName,
          isSel ? '#581c87' : isPaired ? '#1e1b4b' : '#130f22',
          isSel ? '#e879f9' : solved ? '#22d3ee' : '#9333ea',
          '#f8fafc',
          () => {
            if (!solved) {
              p3SelectedLeft = p3SelectedLeft === lName ? null : lName;
              feedbackMsg = '';
              renderCanvas();
            }
          },
          15
        );

        const rName = p3Rights[i];
        const rConnected = Object.values(solved ? p3Target : p3Pairs).includes(rName);
        drawBtn(
          396,
          y,
          220,
          36,
          rName,
          rConnected ? '#0f2537' : '#130f22',
          rConnected ? '#22d3ee' : '#64748b',
          '#f1f5f9',
          () => {
            if (!solved && p3SelectedLeft) {
              // Remove any previous mapping to rName
              const next: Record<string, string> = {};
              for (const [k, v] of Object.entries(p3Pairs)) {
                if (v !== rName) next[k] = v;
              }
              next[p3SelectedLeft] = rName;
              p3Pairs = next;
              p3SelectedLeft = null;
              feedbackMsg = '';
              renderCanvas();
            }
          },
          14
        );
      });
    }

    // Bottom status + interactive action bar
    if (feedbackMsg) {
      ctx.fillStyle =
        feedbackType === 'ok'
          ? 'rgba(16, 185, 129, 0.25)'
          : feedbackType === 'err'
            ? 'rgba(225, 29, 72, 0.25)'
            : 'rgba(245, 158, 11, 0.18)';
      ctx.fillRect(24, 276, w - 48, 34);
      ctx.fillStyle =
        feedbackType === 'ok' ? '#6ee7b7' : feedbackType === 'err' ? '#fda4af' : '#fde68a';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(feedbackMsg.slice(0, 74), 34, 298);
    }

    if (!solved) {
      if (screenIdx === 2) {
        drawBtn(24, 320, 126, 44, '↺ RESET', '#1e293b', '#64748b', '#e2e8f0', () => {
          p3Pairs = {};
          p3SelectedLeft = null;
          feedbackMsg = '';
          renderCanvas();
        });
      }
      drawBtn(screenIdx === 2 ? 162 : 24, 320, 148, 44, '💡 INDICE', '#291d09', '#f59e0b', '#fde68a', () => {
        const hints = [
          'DHCP Opt 150 = TFTP · SIP TLS = 5061 · Nom Cisco = SEP+MAC · Voix QoS = EF (46).',
          'Ordre : Terminal Ext → Expressway-E (DMZ) → Expressway-C (LAN) → Média SRTP/ICE + BFCP.',
          'OSPF = IP 89 · BGP = TCP 179 · LDAPS = TCP 636 · NTP = UDP 123.',
        ];
        feedbackType = 'info';
        feedbackMsg = hints[screenIdx];
        renderCanvas();
      });
      drawBtn(330, 320, 286, 44, '✓ VALIDER LA PORTE', '#065f46', '#34d399', '#ffffff', () => {
        if (screenIdx === 0) {
          const ok = p1Cols.every((col, idx) => col.opts[p1Idx[idx]] === col.answer);
          if (ok) {
            solved = true;
            feedbackType = 'ok';
            feedbackMsg = '✓ Séquence ToIP valide ! Verrou du couloir débloqué.';
            ledMat.color.setHex(0x34d399);
            sLight.color.setHex(0x22d3ee);
            renderCanvas();
            return;
          }
          feedbackType = 'err';
          feedbackMsg = '✗ Paramètres ToIP incorrects — vérifie Opt 150, 5061 TLS, SEP+MAC, EF (46).';
          renderCanvas();
          return;
        }
        if (screenIdx === 1) {
          const okOrder = p2Order.every((item, idx) => item === p2TargetOrder[idx]);
          if (okOrder && p2Proto === 'BFCP') {
            solved = true;
            feedbackType = 'ok';
            feedbackMsg = '✓ Traversée DMZ Expressway + BFCP validée ! Porte 2 ouverte.';
            ledMat.color.setHex(0x34d399);
            sLight.color.setHex(0x22d3ee);
            renderCanvas();
            return;
          }
          feedbackType = 'err';
          feedbackMsg = '✗ Ordre attendu : TERM EXT → EXP-E → EXP-C → SRTP/ICE avec BFCP.';
          renderCanvas();
          return;
        }
        const okPatch = p3Lefts.every((l) => p3Pairs[l] === p3Target[l]);
        if (okPatch) {
          solved = true;
          feedbackType = 'ok';
          feedbackMsg = '✓ Matrice optique synchronisée ! Porte 3 & Champ de force actifs.';
          ledMat.color.setHex(0x34d399);
          sLight.color.setHex(0x22d3ee);
          renderCanvas();
          return;
        }
        feedbackType = 'err';
        feedbackMsg = '✗ Certains câbles optiques sont incorrects — relie les 4 protocoles.';
        renderCanvas();
      });
    } else {
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 17px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('✓ PORTE BLINDÉE OUVERTE — TU PEUX POURSUIVRE DANS LE COULOIR', w / 2, 348);
      ctx.textAlign = 'left';
    }

    tex.needsUpdate = true;
  };

  renderCanvas();

  const updateSolved = (nextSolved: boolean) => {
    if (nextSolved === solved) return;
    solved = nextSolved;
    ledMat.color.setHex(solved ? 0x34d399 : screenIdx === 0 ? 0xf59e0b : screenIdx === 1 ? 0x38bdf8 : 0xc084fc);
    sLight.color.setHex(solved ? 0x22d3ee : screenIdx === 0 ? 0xf59e0b : screenIdx === 1 ? 0x06b6d4 : 0xa855f7);
    renderCanvas();
  };

  const handleCanvasClick = (u: number, v: number, callbacks: WallScreenCallbacks): boolean => {
    const px = u * canvas.width;
    const py = (1 - v) * canvas.height;
    const hit = hitRects.find((r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
    if (!hit) return false;
    const prevSolved = solved;
    const prevType = feedbackType;
    hit.onClick();
    if (!prevSolved && solved) {
      callbacks.onSolve(screenIdx);
    } else if (feedbackType === 'err' && prevType !== 'err') {
      callbacks.onWrong(feedbackMsg);
    } else if (feedbackType === 'info' && feedbackMsg) {
      callbacks.onHint(feedbackMsg);
    }
    return true;
  };

  return { group: sg, screenMesh, ledMat, updateSolved, handleCanvasClick };
}

export function buildParisSecretCavern(
  undergroundGroup: THREE.Group,
  interactiveHits: THREE.Object3D[],
  track: <T extends { dispose(): void }>(d: T) => T,
  materials: {
    darkStoneMat: THREE.Material;
    deepCryptMat: THREE.Material;
    ironMat: THREE.Material;
    bronzeMat: THREE.Material;
    goldMat: THREE.Material;
    oakMat: THREE.Material;
  },
  helpers: {
    createHaloSpriteTexture: (innerRgba: string, outerRgba: string) => THREE.CanvasTexture;
    addCobwebCluster: (
      parent: THREE.Group,
      trackFn: <T extends { dispose(): void }>(d: T) => T,
      cx: number,
      cy: number,
      cz: number,
      radius: number,
      rotY: number,
      rotX?: number
    ) => void;
  },
  maxAniso = 4
): ParisSecretCavernAssets {
  const { ironMat, bronzeMat, goldMat, oakMat, darkStoneMat } = materials;
  const { createHaloSpriteTexture, addCobwebCluster } = helpers;

  const darkStoneTex = track(createDarkStoneTexture());
  const corridorWallMat = track(
    new THREE.MeshStandardMaterial({
      map: darkStoneTex,
      color: 0x3b404d,
      roughness: 0.94,
      metalness: 0.08,
    })
  );
  const basaltWallMat = track(
    new THREE.MeshStandardMaterial({
      map: darkStoneTex,
      color: 0x2a2f3d,
      roughness: 0.9,
      metalness: 0.14,
    })
  );
  const obsidianMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x11131a,
      roughness: 0.72,
      metalness: 0.32,
    })
  );
  const ancientSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.42,
      metalness: 0.82,
    })
  );

  // =========================================================================
  // 1. VERY LONG DARK & OMINOUS CORRIDOR 1 (x = 77.0, z = -19.8 .. +18.0, y = -11.5)
  //    Directly open right behind the secret bookcase — NO vestibule wall blocking it!
  //    Widens into Gate Chamber 1 (z = 12.6 .. 18.0, x = 72.6 .. 79.05) so Screen 01
  //    sits directly on the front wall beside Vault Door 1 facing the player.
  // =========================================================================
  const corridorLights: THREE.PointLight[] = [];
  const corridorSconceMeshes: THREE.Mesh[] = [];
  const corridorChains: THREE.Group[] = [];
  const corridorEyes: ParisSecretCavernAssets['corridorEyes'] = [];

  const emberGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  const eyeShadowMat = track(new THREE.MeshBasicMaterial({ color: 0x020307 }));
  const eyeRedMat = track(new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.9 }));
  const eyeAmberMat = track(new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85 }));

  const buildGateAlcove = (zStart: number, zEnd: number, wallMat: THREE.Material, lightCol: number) => {
    const depth = zEnd - zStart;
    const midZ = (zStart + zEnd) * 0.5;
    const stepWall = new THREE.Mesh(track(new THREE.BoxGeometry(2.7, 4.4, 0.48)), wallMat);
    stepWall.position.set(73.75, -9.5, zStart);
    const alcoveWestWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 4.4, depth + 0.5)), wallMat);
    alcoveWestWall.position.set(72.55, -9.5, midZ);
    const alcoveFloor = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.4, depth + 0.4)), wallMat);
    alcoveFloor.position.set(73.9, -11.7, midZ);
    alcoveFloor.receiveShadow = true;
    const alcoveCeil = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.5, depth + 0.4)), obsidianMat);
    alcoveCeil.position.set(73.9, -7.35, midZ);
    const alcoveFrontWall = new THREE.Mesh(track(new THREE.BoxGeometry(3.3, 4.4, 0.65)), wallMat);
    alcoveFrontWall.position.set(74.15, -9.5, zEnd);
    const alcoveSpot = new THREE.PointLight(lightCol, 1.85, 9.2, 1.55);
    alcoveSpot.position.set(74.6, -8.35, zEnd - 2.3);
    undergroundGroup.add(stepWall, alcoveWestWall, alcoveFloor, alcoveCeil, alcoveFrontWall, alcoveSpot);
    corridorLights.push(alcoveSpot);
  };

  const c1Len = 37.8;
  const c1MidZ = -19.8 + c1Len / 2;

  const c1Floor = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.4, c1Len)), corridorWallMat);
  c1Floor.position.set(77.0, -11.7, c1MidZ);
  c1Floor.receiveShadow = true;

  const c1Ceil = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.5, c1Len)), obsidianMat);
  c1Ceil.position.set(77.0, -7.75, c1MidZ);

  const c1WallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 4.0, 32.4)), corridorWallMat);
  c1WallW.position.set(74.95, -9.7, -3.6);
  const c1WallE = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 4.0, c1Len)), corridorWallMat);
  c1WallE.position.set(79.05, -9.7, c1MidZ);
  undergroundGroup.add(c1Floor, c1Ceil, c1WallW, c1WallE);

  // Dark obsidian threshold shroud right behind the secret bookcase (shields library glow!)
  const c1ThresholdTop = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.52, 0.65)), obsidianMat);
  c1ThresholdTop.position.set(77.0, -7.96, -19.45);
  const c1ThresholdL = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 3.8, 0.65)), obsidianMat);
  c1ThresholdL.position.set(75.34, -9.6, -19.45);
  const c1ThresholdR = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 3.8, 0.65)), obsidianMat);
  c1ThresholdR.position.set(78.66, -9.6, -19.45);
  undergroundGroup.add(c1ThresholdTop, c1ThresholdL, c1ThresholdR);

  buildGateAlcove(12.6, 18.0, corridorWallMat, 0xf59e0b);

  for (let z = -17.6; z <= 16.5; z += 4.2) {
    const ribTop = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.34, 0.42)), obsidianMat);
    ribTop.position.set(77.0, -8.12, z);
    undergroundGroup.add(ribTop);

    if (z < 12.2) {
      [75.3, 78.7].forEach((px) => {
        const pilaster = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 3.6, 0.4)), obsidianMat);
        pilaster.position.set(px, -9.7, z);
        undergroundGroup.add(pilaster);
      });
    } else {
      const pilasterE = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 3.6, 0.4)), obsidianMat);
      pilasterE.position.set(78.7, -9.7, z);
      undergroundGroup.add(pilasterE);
    }

    addCobwebCluster(undergroundGroup, track, 75.4, -8.35, z + 0.3, 1.15, 0.4);
    addCobwebCluster(undergroundGroup, track, 78.6, -8.35, z - 0.3, 1.15, -2.5);

    const idx = Math.round((z + 17.6) / 4.2);
    // Keep the first ~14 meters pitch dark; only place very dim dying embers deep inside
    if (z >= -5.5 && z < 12.2 && idx % 2 === 1) {
      const sideX = idx % 4 === 1 ? 75.32 : 78.68;
      const sconce = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.38, 0.12)), ironMat);
      sconce.position.set(sideX, -9.35, z);
      const ember = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 8, 8)), emberGlowMat);
      ember.position.set(sideX + (sideX < 77 ? 0.08 : -0.08), -9.12, z);
      undergroundGroup.add(sconce, ember);
      corridorSconceMeshes.push(ember);

      const pLight = new THREE.PointLight(0xb91c1c, 0.78, 6.4, 2.0);
      pLight.position.set(sideX + (sideX < 77 ? 0.25 : -0.25), -9.05, z);
      undergroundGroup.add(pLight);
      corridorLights.push(pLight);
    }

    if (idx % 2 === 0 && z + 1.5 < 12.5) {
      const cg = new THREE.Group();
      cg.position.set(idx % 4 === 0 ? 75.95 : 78.05, -8.0, z + 1.5);
      for (let k = 0; k < 5; k++) {
        const link = new THREE.Mesh(track(new THREE.TorusGeometry(0.065, 0.016, 6, 10)), ironMat);
        link.position.y = -0.14 - k * 0.22;
        link.rotation.y = (k % 2) * (Math.PI / 2);
        cg.add(link);
      }
      undergroundGroup.add(cg);
      corridorChains.push(cg);
    }

    if (idx >= 1 && idx <= 6 && idx % 2 === 1 && z + 1.8 < 12.0) {
      const onWest = idx % 4 === 3;
      const ex = onWest ? 75.24 : 78.76;
      const eg = new THREE.Group();
      eg.position.set(ex, -9.85, z + 1.8);
      eg.rotation.y = onWest ? Math.PI * 0.5 : -Math.PI * 0.5;
      const bg = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.9, 0.06)), eyeShadowMat);
      eg.add(bg);
      const mkEye = (ox: number) => {
        const iris = new THREE.Mesh(
          track(new THREE.SphereGeometry(0.052, 8, 8)),
          onWest ? eyeRedMat : eyeAmberMat
        );
        iris.scale.set(1.2, 0.6, 0.4);
        iris.position.set(ox, 0.06, 0.05);
        const lid = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.08, 0.04)), eyeShadowMat);
        lid.position.set(ox, 0.11, 0.06);
        lid.scale.y = 0.05;
        eg.add(iris, lid);
        return { iris, lid };
      };
      const l = mkEye(-0.1);
      const r = mkEye(0.1);
      undergroundGroup.add(eg);
      corridorEyes.push({
        group: eg,
        leftIris: l.iris,
        rightIris: r.iris,
        leftLid: l.lid,
        rightLid: r.lid,
        phase: idx * 1.4,
      });
    }
  }

  const cMistTex = track(createHaloSpriteTexture('rgba(100, 116, 139, 0.22)', 'rgba(15, 23, 42, 0.06)'));
  const cMistCount = 210;
  const cMistArr = new Float32Array(cMistCount * 3);
  for (let i = 0; i < cMistCount; i++) {
    cMistArr[i * 3] = 75.6 + ((i * 37) % 100) * 0.028;
    cMistArr[i * 3 + 1] = -11.25 + (i % 5) * 0.16;
    cMistArr[i * 3 + 2] = -19.2 + ((i * 73) % 100) * 0.79;
  }
  const cMistGeo = track(new THREE.BufferGeometry());
  cMistGeo.setAttribute('position', new THREE.BufferAttribute(cMistArr, 3));
  const corridorMistPoints = new THREE.Points(
    cMistGeo,
    track(
      new THREE.PointsMaterial({
        map: cMistTex,
        size: 2.1,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
    )
  );
  undergroundGroup.add(corridorMistPoints);

  const buildHeavyVaultLeaf = (
    pivot: THREE.Group,
    dirX: 1 | -1,
    trimMat: THREE.Material,
    ringMat: THREE.Material
  ) => {
    const w = 1.05;
    const h = 3.0;
    const leaf = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, 0.26)), ancientSteelMat);
    leaf.position.set(dirX * (w * 0.5), h * 0.5, 0);
    pivot.add(leaf);
    [0.55, 1.5, 2.45].forEach((ry) => {
      const band = new THREE.Mesh(track(new THREE.BoxGeometry(w * 0.96, 0.12, 0.31)), trimMat);
      band.position.set(dirX * (w * 0.5), ry, 0);
      pivot.add(band);
    });
    const halfRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.42, 0.045, 8, 18, Math.PI)),
      ringMat
    );
    halfRing.rotation.z = dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    halfRing.position.set(dirX * w, 1.5, -0.15);
    pivot.add(halfRing);
  };

  // =========================================================================
  // 1B. FIRST SEALED GATE AT END OF LONG CORRIDOR 1 (z = +18.0) — UNLOCKED BY WALL SCREEN 01
  // =========================================================================
  const d1BulkW = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 4.0, 0.7)), obsidianMat);
  d1BulkW.position.set(75.55, -9.6, 18.0);
  const d1BulkE = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 4.0, 0.7)), obsidianMat);
  d1BulkE.position.set(78.55, -9.6, 18.0);
  const d1Lintel = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.7, 0.75)), obsidianMat);
  d1Lintel.position.set(77.0, -8.15, 18.0);
  undergroundGroup.add(d1BulkE, d1Lintel);

  const d1RunicMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.85,
    })
  );
  const corridor1DoorLeftPivot = new THREE.Group();
  corridor1DoorLeftPivot.position.set(75.95, -11.5, 18.0);
  const corridor1DoorRightPivot = new THREE.Group();
  corridor1DoorRightPivot.position.set(78.05, -11.5, 18.0);
  buildHeavyVaultLeaf(corridor1DoorLeftPivot, 1, bronzeMat, d1RunicMat);
  buildHeavyVaultLeaf(corridor1DoorRightPivot, -1, bronzeMat, d1RunicMat);
  undergroundGroup.add(corridor1DoorLeftPivot, corridor1DoorRightPivot);

  const corridor1DoorHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.2, 3.2, 0.75)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  corridor1DoorHit.position.set(77.0, -9.9, 18.0);
  corridor1DoorHit.userData = { interactKind: 'secret_door_1_gate' };
  undergroundGroup.add(corridor1DoorHit);
  interactiveHits.push(corridor1DoorHit);

  // =========================================================================
  // 2. CORRIDOR 2 (z = +18.0 .. +42.0, length = 24m) & SECOND SEALED DOOR (z = +42.0)
  // =========================================================================
  const c2Len = 24.0;
  const c2MidZ = 18.0 + c2Len / 2;

  const c2Floor = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.4, c2Len)), basaltWallMat);
  c2Floor.position.set(77.0, -11.7, c2MidZ);
  c2Floor.receiveShadow = true;
  const c2Ceil = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.5, c2Len)), obsidianMat);
  c2Ceil.position.set(77.0, -7.35, c2MidZ);
  const c2WallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 4.4, 18.6)), basaltWallMat);
  c2WallW.position.set(74.75, -9.5, 27.3);
  const c2WallE = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 4.4, c2Len)), basaltWallMat);
  c2WallE.position.set(79.25, -9.5, c2MidZ);
  undergroundGroup.add(c2Floor, c2Ceil, c2WallW, c2WallE);

  const violetVeinMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x6d28d9,
      emissive: 0x5b21b6,
      emissiveIntensity: 0.72,
      roughness: 0.35,
      metalness: 0.4,
    })
  );

  buildGateAlcove(36.6, 42.0, basaltWallMat, 0x06b6d4);

  for (let z = 21.0; z <= 40.5; z += 4.5) {
    const arch = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.36, 0.46)), obsidianMat);
    arch.position.set(77.0, -7.72, z);
    undergroundGroup.add(arch);

    if (z < 36.2) {
      [75.1, 78.9].forEach((px) => {
        const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.24, 4.0, 8)), obsidianMat);
        col.position.set(px, -9.5, z);
        undergroundGroup.add(col);
      });
    } else {
      const colE = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.24, 4.0, 8)), obsidianMat);
      colE.position.set(78.9, -9.5, z);
      undergroundGroup.add(colE);
    }

    const floorVein = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.02, 3.8)), violetVeinMat);
    floorVein.position.set(77.0 + Math.sin(z) * 0.45, -11.49, z);
    undergroundGroup.add(floorVein);

    if (Math.round(z) % 9 === 3) {
      const c2Light = new THREE.PointLight(0x7c3aed, 1.15, 9.0, 1.9);
      c2Light.position.set(77.0, -8.3, z);
      undergroundGroup.add(c2Light);
      corridorLights.push(c2Light);
    }
  }

  const d2BulkE = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 4.4, 0.75)), obsidianMat);
  d2BulkE.position.set(78.55, -9.4, 42.0);
  const d2Lintel = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.7, 0.8)), obsidianMat);
  d2Lintel.position.set(77.0, -7.85, 42.0);
  undergroundGroup.add(d2BulkE, d2Lintel);

  const d2RunicMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.85,
    })
  );

  const corridor2DoorLeftPivot = new THREE.Group();
  corridor2DoorLeftPivot.position.set(75.95, -11.5, 42.0);
  const corridor2DoorRightPivot = new THREE.Group();
  corridor2DoorRightPivot.position.set(78.05, -11.5, 42.0);

  buildHeavyVaultLeaf(corridor2DoorLeftPivot, 1, bronzeMat, d2RunicMat);
  buildHeavyVaultLeaf(corridor2DoorRightPivot, -1, bronzeMat, d2RunicMat);

  const door2NodeLeds: THREE.Mesh[] = [];
  [
    { pivot: corridor2DoorLeftPivot, x: 0.36, y: 1.98 },
    { pivot: corridor2DoorLeftPivot, x: 0.72, y: 1.98 },
    { pivot: corridor2DoorRightPivot, x: -0.72, y: 1.02 },
    { pivot: corridor2DoorRightPivot, x: -0.36, y: 1.02 },
  ].forEach((node) => {
    const socket = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.12, 0.06, 6)), bronzeMat);
    socket.rotation.x = Math.PI * 0.5;
    socket.position.set(node.x, node.y, -0.15);
    const led = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.055, 10, 10)),
      track(new THREE.MeshBasicMaterial({ color: 0xf59e0b }))
    );
    led.position.set(node.x, node.y, -0.19);
    node.pivot.add(socket, led);
    door2NodeLeds.push(led);
  });
  const d2FiberBarL = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.04, 0.04)), d2RunicMat);
  d2FiberBarL.position.set(0.68, 1.98, -0.15);
  corridor2DoorLeftPivot.add(d2FiberBarL);
  const d2FiberBarR = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.04, 0.04)), d2RunicMat);
  d2FiberBarR.position.set(-0.68, 1.02, -0.15);
  corridor2DoorRightPivot.add(d2FiberBarR);

  undergroundGroup.add(corridor2DoorLeftPivot, corridor2DoorRightPivot);

  const corridor2DoorHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.2, 3.2, 0.75)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  corridor2DoorHit.position.set(77.0, -9.9, 42.0);
  corridor2DoorHit.userData = { interactKind: 'secret_door_2' };
  undergroundGroup.add(corridor2DoorHit);
  interactiveHits.push(corridor2DoorHit);

  // =========================================================================
  // 3. CORRIDOR 3 (z = +42.0 .. +61.2, length = 19.2m) & THIRD SEALED DOOR (z = +61.2)
  // =========================================================================
  const c3Len = 19.2;
  const c3MidZ = 42.0 + c3Len / 2;

  const c3Floor = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.4, c3Len)), basaltWallMat);
  c3Floor.position.set(77.0, -11.7, c3MidZ);
  c3Floor.receiveShadow = true;
  const c3Ceil = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.5, c3Len)), obsidianMat);
  c3Ceil.position.set(77.0, -7.35, c3MidZ);
  const c3WallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 4.4, 13.8)), basaltWallMat);
  c3WallW.position.set(74.75, -9.5, 48.9);
  const c3WallE = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 4.4, c3Len)), basaltWallMat);
  c3WallE.position.set(79.25, -9.5, c3MidZ);
  undergroundGroup.add(c3Floor, c3Ceil, c3WallW, c3WallE);

  buildGateAlcove(55.8, 61.2, basaltWallMat, 0xa855f7);

  for (let z = 44.8; z <= 59.5; z += 4.5) {
    const arch = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.36, 0.46)), obsidianMat);
    arch.position.set(77.0, -7.72, z);
    undergroundGroup.add(arch);

    if (z < 55.4) {
      [75.1, 78.9].forEach((px) => {
        const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.24, 4.0, 8)), obsidianMat);
        col.position.set(px, -9.5, z);
        undergroundGroup.add(col);
      });
    } else {
      const colE = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.24, 4.0, 8)), obsidianMat);
      colE.position.set(78.9, -9.5, z);
      undergroundGroup.add(colE);
    }

    const floorVein = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.02, 3.8)), violetVeinMat);
    floorVein.position.set(77.0 + Math.sin(z) * 0.45, -11.49, z);
    undergroundGroup.add(floorVein);

    if (z < 55.4) {
      const c3Light = new THREE.PointLight(0x7c3aed, 1.15, 9.5, 1.85);
      c3Light.position.set(77.0, -8.3, z);
      undergroundGroup.add(c3Light);
      corridorLights.push(c3Light);
    }
  }

  // =========================================================================
  // 4. THIRD SEALED DOOR (z = +61.2)
  // =========================================================================
  const d3BulkE = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 4.4, 0.85)), obsidianMat);
  d3BulkE.position.set(78.65, -9.4, 61.2);
  const d3Lintel = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.8, 0.9)), obsidianMat);
  d3Lintel.position.set(77.0, -7.8, 61.2);
  undergroundGroup.add(d3BulkE, d3Lintel);

  const d3RunicMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.95,
      roughness: 0.22,
      metalness: 0.86,
    })
  );

  const corridor3DoorLeftPivot = new THREE.Group();
  corridor3DoorLeftPivot.position.set(75.85, -11.5, 61.2);
  const corridor3DoorRightPivot = new THREE.Group();
  corridor3DoorRightPivot.position.set(78.15, -11.5, 61.2);
  buildHeavyVaultLeaf(corridor3DoorLeftPivot, 1, goldMat, d3RunicMat);
  buildHeavyVaultLeaf(corridor3DoorRightPivot, -1, goldMat, d3RunicMat);
  undergroundGroup.add(corridor3DoorLeftPivot, corridor3DoorRightPivot);

  const door3ConduitBeams: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const jy = -10.8 + i * 0.56;
    const jLeft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 10)), goldMat);
    jLeft.rotation.x = Math.PI * 0.5;
    jLeft.position.set(75.92, jy, 60.75);
    const jRight = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 10)), goldMat);
    jRight.rotation.x = Math.PI * 0.5;
    jRight.position.set(78.08, jy, 60.75);
    undergroundGroup.add(jLeft, jRight);

    const beam = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.022, 0.022, 2.1, 6)),
      track(new THREE.MeshBasicMaterial({ color: 0x9333ea, transparent: true, opacity: 0.65 }))
    );
    beam.rotation.z = Math.PI * 0.5;
    beam.position.set(77.0, jy, 60.73);
    undergroundGroup.add(beam);
    door3ConduitBeams.push(beam);
  }

  const corridor3DoorHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.2, 3.4, 0.75)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  corridor3DoorHit.position.set(77.0, -9.8, 61.2);
  corridor3DoorHit.userData = { interactKind: 'secret_door_3' };
  undergroundGroup.add(corridor3DoorHit);
  interactiveHits.push(corridor3DoorHit);

  // =========================================================================
  // 4B. 3 DIRECTLY INTERACTIVE WALL-EMBEDDED PUZZLE SCREENS (ZERO POPUPS)
  //     Mounted flush on the front gate-chamber wall beside each locked vault door,
  //     facing the player straight-on (rotY = Math.PI) with zero overlap
  // =========================================================================
  const wallScreenBezelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 })
  );
  const screenConfigs: {
    idx: 0 | 1 | 2;
    x: number;
    y: number;
    z: number;
    rotY: number;
  }[] = [
    { idx: 0, x: 74.45, y: -9.65, z: 17.64, rotY: Math.PI },
    { idx: 1, x: 74.45, y: -9.55, z: 41.64, rotY: Math.PI },
    { idx: 2, x: 74.45, y: -9.55, z: 60.84, rotY: Math.PI },
  ];

  const corridorWallScreens = screenConfigs.map((cfg) => {
    const rig = buildInteractiveWallScreen(cfg.idx, cfg, track, obsidianMat, wallScreenBezelMat);
    undergroundGroup.add(rig.group);
    interactiveHits.push(rig.screenMesh);
    return rig;
  });

  const updateCorridorWallScreen = (idx: 0 | 1 | 2, solved: boolean) => {
    corridorWallScreens[idx]?.updateSolved(solved);
  };

  const handleCorridorWallScreenClick = (
    idx: 0 | 1 | 2,
    u: number,
    v: number,
    callbacks: WallScreenCallbacks
  ) => corridorWallScreens[idx]?.handleCanvasClick(u, v, callbacks) ?? false;

  // =========================================================================
  // 5. THRESHOLD CHAMBER & DARK FORCE FIELD (z = 61.2 .. 65.2, barrier at z = 63.8)
  // =========================================================================
  const fFloor = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.4, 4.4)), obsidianMat);
  fFloor.position.set(77.0, -11.7, 63.2);
  const fCeil = new THREE.Mesh(track(new THREE.BoxGeometry(5.4, 0.5, 4.2)), obsidianMat);
  fCeil.position.set(77.0, -7.25, 63.1);
  const fWallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 4.6, 4.2)), obsidianMat);
  fWallW.position.set(74.4, -9.4, 63.1);
  const fWallE = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 4.6, 4.2)), obsidianMat);
  fWallE.position.set(79.6, -9.4, 63.1);
  undergroundGroup.add(fFloor, fCeil, fWallW, fWallE);

  const forceFieldGroup = new THREE.Group();
  forceFieldGroup.position.set(77.0, -9.5, 63.8);
  forceFieldGroup.visible = false;

  const forceFieldMat = track(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uProximity: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uProximity;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float ripple = sin(uv.y * 14.0 - uTime * 3.8) * cos(uv.x * 11.0 + uTime * 2.7);
          pos.z += ripple * (0.045 + uProximity * 0.09);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uProximity;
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
        void main() {
          vec2 centered = vUv - vec2(0.5);
          float dist = length(centered * vec2(1.15, 0.85));
          float n1 = vnoise(vUv * 7.5 + vec2(uTime * 0.55, -uTime * 0.85));
          float n2 = vnoise(vUv * 15.0 - vec2(uTime * 1.1, uTime * 0.6));
          float swirl = n1 * 0.65 + n2 * 0.35;
          float pulse = 0.5 + 0.5 * sin(dist * 22.0 - uTime * 4.5 + swirl * 4.0);
          float edgeRim = smoothstep(0.32, 0.54, dist);
          vec3 abyssDark = vec3(0.02, 0.015, 0.05);
          vec3 darkViolet = vec3(0.24, 0.06, 0.45);
          vec3 crackleCyan = vec3(0.18, 0.72, 0.88);
          vec3 col = mix(abyssDark, darkViolet, swirl * 0.82 + edgeRim * 0.45);
          col += crackleCyan * pow(pulse, 4.0) * (0.35 + uProximity * 0.45);
          col += vec3(0.55, 0.25, 0.95) * edgeRim * 0.55;
          float alpha = clamp(0.76 + edgeRim * 0.22 - pow(pulse, 5.0) * 0.14, 0.62, 0.96);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const ffPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(4.7, 4.4, 24, 24)), forceFieldMat);
  forceFieldGroup.add(ffPlane);

  const ffPortalFrame = new THREE.Mesh(track(new THREE.TorusGeometry(2.35, 0.14, 10, 32)), d3RunicMat);
  ffPortalFrame.scale.set(1.0, 0.94, 1.0);
  forceFieldGroup.add(ffPortalFrame);

  const ffPartCount = 90;
  const ffPartArr = new Float32Array(ffPartCount * 3);
  for (let i = 0; i < ffPartCount; i++) {
    ffPartArr[i * 3] = (((i * 41) % 100) / 100 - 0.5) * 4.2;
    ffPartArr[i * 3 + 1] = (((i * 67) % 100) / 100 - 0.5) * 3.8;
    ffPartArr[i * 3 + 2] = (((i * 23) % 100) / 100 - 0.5) * 0.7;
  }
  const ffPartGeo = track(new THREE.BufferGeometry());
  ffPartGeo.setAttribute('position', new THREE.BufferAttribute(ffPartArr, 3));
  const forceFieldParticles = new THREE.Points(
    ffPartGeo,
    track(
      new THREE.PointsMaterial({
        color: 0xc084fc,
        size: 0.1,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  forceFieldGroup.add(forceFieldParticles);

  const forceFieldLight = new THREE.PointLight(0x7e22ce, 4.2, 12.0, 1.6);
  forceFieldLight.position.set(0, 0.2, -0.6);
  forceFieldGroup.add(forceFieldLight);

  const forceFieldHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.4, 4.0, 1.4)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  forceFieldHit.userData = { interactKind: 'dark_force_field' };
  forceFieldGroup.add(forceFieldHit);
  interactiveHits.push(forceFieldHit);

  undergroundGroup.add(forceFieldGroup);

  // =========================================================================
  // 6. IMMENSE SUBTERRANEAN CAVERN (-232 m!), CLOUD SEA + SKYSCRAPER TIPS,
  //    CHOCOLATE & MARSHMALLOW TEDDY BEARS + 3 ENTERABLE BUILDINGS
  // =========================================================================
  const cavernGroup = new THREE.Group();
  undergroundGroup.add(cavernGroup);

  const cliffRockMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x262d38,
      roughness: 0.95,
      metalness: 0.06,
    })
  );
  const cliffMossMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e4d3a,
      roughness: 0.88,
      metalness: 0.04,
    })
  );
  const titaniumMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.24,
      metalness: 0.82,
    })
  );

  // A) Walkable Rocky Cliff Ledge ("Corniche") at y = -11.5 (x = 69..85, z = 65.2..75.6)
  const ledgeTop = new THREE.Mesh(track(new THREE.BoxGeometry(17.4, 1.6, 10.6)), cliffRockMat);
  ledgeTop.position.set(77.0, -12.3, 70.5);
  ledgeTop.receiveShadow = true;
  cavernGroup.add(ledgeTop);

  // Towering 221-meter sheer rocky cliff pillar dropping from ledge (-11.5) down to DEEP_CITY_Y (-232.0)!
  const ledgeCliffDrop = new THREE.Mesh(
    track(new THREE.CylinderGeometry(9.6, 20.5, 222.0, 12)),
    cliffRockMat
  );
  ledgeCliffDrop.position.set(77.0, -122.5, 68.5);
  cavernGroup.add(ledgeCliffDrop);

  [-6.8, -5.0, -3.2, 3.2, 5.0].forEach((ox, idx) => {
    const boulder = new THREE.Mesh(
      track(new THREE.DodecahedronGeometry(0.65 + (idx % 3) * 0.2, 0)),
      idx % 2 === 0 ? cliffRockMat : cliffMossMat
    );
    boulder.scale.set(1.2, 0.72, 0.9);
    boulder.position.set(77.0 + ox, -11.2, 75.25 - (idx % 2) * 0.25);
    boulder.rotation.set(idx * 0.4, idx * 0.7, 0);
    cavernGroup.add(boulder);
  });
  for (let i = 0; i < 16; i++) {
    const mx = i < 8 ? 69.4 + (i % 4) * 1.0 : 80.5 + (i % 4) * 0.8;
    const mz = 66.0 + Math.floor((i % 8) / 4) * 5.2 + (i % 3) * 1.1;
    const tuft = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.45, 0)), cliffMossMat);
    tuft.scale.set(1.3, 0.55, 1.1);
    tuft.position.set(mx, -11.35, mz);
    cavernGroup.add(tuft);
  }

  // Torch Pedestals (Ledge & Deep City)
  const flameTex = track(createHaloSpriteTexture('rgba(254, 240, 138, 0.95)', 'rgba(234, 88, 12, 0)'));
  const buildTorchPedestal = (
    px: number,
    py: number,
    pz: number,
    interactKind: 'cavern_torch_ledge' | 'cavern_torch_city'
  ): TorchPedestalRig => {
    const g = new THREE.Group();
    g.position.set(px, py, pz);

    const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.46, 0.56, 0.34, 8)), cliffRockMat);
    base.position.y = 0.17;
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.22, 0.98, 8)), titaniumMat);
    col.position.y = 0.83;
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.045, 8, 16)), bronzeMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 1.32;
    const cradle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.12, 0.14, 8)), ironMat);
    cradle.position.y = 1.28;
    g.add(base, col, ring, cradle);

    const flameGroup = new THREE.Group();
    flameGroup.position.y = 1.32;
    flameGroup.visible = false;

    const stick = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.036, 0.026, 0.52, 8)),
      track(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 }))
    );
    stick.position.y = 0.16;
    const head = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.06, 0.04, 0.12, 8)),
      track(new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 }))
    );
    head.position.y = 0.42;
    const fMat = track(
      new THREE.MeshBasicMaterial({
        map: flameTex,
        color: 0xfb923c,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const f1 = new THREE.Mesh(track(new THREE.PlaneGeometry(0.32, 0.46)), fMat);
    f1.position.y = 0.64;
    const f2 = new THREE.Mesh(track(new THREE.PlaneGeometry(0.32, 0.46)), fMat);
    f2.position.y = 0.64;
    f2.rotation.y = Math.PI * 0.5;
    flameGroup.add(stick, head, f1, f2);
    g.add(flameGroup);

    const light = new THREE.PointLight(0xf97316, 4.5, 13.0, 1.6);
    light.position.y = 2.0;
    light.visible = false;
    g.add(light);

    const hit = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.4, 2.2, 1.4)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    hit.position.y = 1.1;
    hit.userData = { interactKind };
    g.add(hit);
    interactiveHits.push(hit);

    cavernGroup.add(g);
    return { group: g, flameGroup, light, hit };
  };

  const ledgeTorchPedestal = buildTorchPedestal(72.0, -11.5, 67.2, 'cavern_torch_ledge');
  const cityTorchPedestal = buildTorchPedestal(73.2, DEEP_CITY_Y, 88.0, 'cavern_torch_city');

  // B) Secret Parachute Closet + Clue Plaque on Cliff Ledge
  const parachuteClosetGroup = new THREE.Group();
  parachuteClosetGroup.position.set(83.45, -11.5, 71.8);
  parachuteClosetGroup.rotation.y = -Math.PI * 0.5;

  const closetBack = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 3.2, 0.2)), obsidianMat);
  closetBack.position.set(0, 1.6, -0.58);
  const closetTop = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.22, 1.25)), titaniumMat);
  closetTop.position.set(0, 3.15, 0);
  const closetBot = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.16, 1.25)), titaniumMat);
  closetBot.position.set(0, 0.08, 0);
  const closetSideL = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 3.2, 1.25)), titaniumMat);
  closetSideL.position.set(-1.62, 1.6, 0);
  const closetSideR = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 3.2, 1.25)), titaniumMat);
  closetSideR.position.set(1.62, 1.6, 0);
  const closetRackBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.035, 3.0, 8)), bronzeMat);
  closetRackBar.rotation.z = Math.PI * 0.5;
  closetRackBar.position.set(0, 2.38, -0.22);
  parachuteClosetGroup.add(closetBack, closetTop, closetBot, closetSideL, closetSideR, closetRackBar);

  const closetLedMat = track(new THREE.MeshBasicMaterial({ color: 0x334155 }));
  const closetHeaderStrip = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 0.08, 0.08)), closetLedMat);
  closetHeaderStrip.position.set(0, 2.98, 0.45);
  parachuteClosetGroup.add(closetHeaderStrip);

  const closetInteriorLight = new THREE.PointLight(0x38bdf8, 3.8, 8.5, 1.6);
  closetInteriorLight.position.set(0, 2.55, 0.25);
  closetInteriorLight.visible = false;
  parachuteClosetGroup.add(closetInteriorLight);

  const closetLeftDoorPivot = new THREE.Group();
  closetLeftDoorPivot.position.set(-1.52, 0.16, 0.58);
  const closetDoorL = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 2.88, 0.1)), ancientSteelMat);
  closetDoorL.position.set(0.75, 1.44, 0);
  const closetHandleL = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.34, 0.08)), bronzeMat);
  closetHandleL.position.set(1.38, 1.44, 0.08);
  closetLeftDoorPivot.add(closetDoorL, closetHandleL);

  const closetRightDoorPivot = new THREE.Group();
  closetRightDoorPivot.position.set(1.52, 0.16, 0.58);
  const closetDoorR = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 2.88, 0.1)), ancientSteelMat);
  closetDoorR.position.set(-0.75, 1.44, 0);
  const closetHandleR = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.34, 0.08)), bronzeMat);
  closetHandleR.position.set(-1.38, 1.44, 0.08);
  closetRightDoorPivot.add(closetDoorR, closetHandleR);
  parachuteClosetGroup.add(closetLeftDoorPivot, closetRightDoorPivot);

  const closetPackMeshes: Record<string, THREE.Group> = {};
  const rustSpotMat = track(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.92, metalness: 0.25 }));
  const silverMetalMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.14, metalness: 0.92 }));
  const ductTapeMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45, metalness: 0.22 }));
  const tearHoleMat = track(new THREE.MeshBasicMaterial({ color: 0x05070a }));

  PARACHUTE_PACKS.forEach((pack, idx) => {
    const pg = new THREE.Group();
    const ox = -1.05 + idx * 0.7;
    pg.position.set(ox, 1.75, -0.22);

    const isMint = pack.wearStyle === 'mint';
    const bagMat = track(
      new THREE.MeshStandardMaterial({
        color: pack.canopyHex,
        roughness: isMint ? 0.36 : 0.88,
        metalness: isMint ? 0.18 : 0.04,
      })
    );
    const accMat = track(
      new THREE.MeshStandardMaterial({
        color: pack.accentHex,
        roughness: isMint ? 0.28 : 0.82,
        metalness: isMint ? 0.35 : 0.08,
      })
    );

    const mainBag = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.64, 0.24)), bagMat);
    const flap = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 0.16, 0.26)), accMat);
    flap.position.set(0, 0.24, 0.02);
    const hanger = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.07, 0.015, 6, 12)),
      isMint ? silverMetalMat : rustSpotMat
    );
    hanger.position.set(0, 0.45, 0);
    pg.add(mainBag, flap, hanger);

    if (pack.wearStyle === 'mint') {
      // Crisp symmetrical straps + gleaming silver buckles + neat green seal ring
      const strapL = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.56, 0.04)), obsidianMat);
      strapL.position.set(-0.14, 0.0, 0.13);
      const strapR = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.56, 0.04)), obsidianMat);
      strapR.position.set(0.14, 0.0, 0.13);
      const buckleL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.07, 0.055)), silverMetalMat);
      buckleL.position.set(-0.14, 0.04, 0.14);
      const buckleR = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.07, 0.055)), silverMetalMat);
      buckleR.position.set(0.14, 0.04, 0.14);
      const crossStrap = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.055, 0.045)), obsidianMat);
      crossStrap.position.set(0, 0.04, 0.135);
      const sealPin = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 10)),
        track(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.3 }))
      );
      sealPin.rotation.x = Math.PI * 0.5;
      sealPin.position.set(0.14, -0.18, 0.145);
      pg.add(strapL, strapR, buckleL, buckleR, crossStrap, sealPin);
    } else if (pack.wearStyle === 'rusted') {
      pg.rotation.z = 0.095;
      mainBag.scale.set(1.04, 0.96, 1.08);
      const strapL = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.54, 0.04)), obsidianMat);
      strapL.position.set(-0.15, -0.02, 0.13);
      strapL.rotation.z = 0.08;
      const strapR = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.42, 0.04)), obsidianMat);
      strapR.position.set(0.14, 0.06, 0.13);
      strapR.rotation.z = -0.14;
      const rustBuckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.09, 0.07)), rustSpotMat);
      rustBuckle.position.set(-0.14, 0.02, 0.14);
      const stain = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 7, 7)), rustSpotMat);
      stain.scale.set(1.2, 1.4, 0.2);
      stain.position.set(0.05, -0.14, 0.12);
      const looseCord = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.012, 0.34, 5)), rustSpotMat);
      looseCord.position.set(-0.15, -0.44, 0.12);
      looseCord.rotation.z = 0.25;
      pg.add(strapL, strapR, rustBuckle, stain, looseCord);
    } else if (pack.wearStyle === 'moth') {
      pg.rotation.z = -0.08;
      flap.rotation.z = 0.09;
      const strapL = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.52, 0.04)), obsidianMat);
      strapL.position.set(-0.14, 0.0, 0.13);
      const strapR = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.52, 0.04)), obsidianMat);
      strapR.position.set(0.14, 0.0, 0.13);
      [
        [-0.04, 0.06, 0.048],
        [0.06, -0.08, 0.056],
        [-0.08, -0.19, 0.04],
        [0.08, 0.12, 0.036],
      ].forEach(([hx, hy, hr]) => {
        const hole = new THREE.Mesh(track(new THREE.CircleGeometry(hr, 8)), tearHoleMat);
        hole.position.set(hx, hy, 0.126);
        pg.add(hole);
      });
      const frayedEnd = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.008, 0.3, 5)), accMat);
      frayedEnd.position.set(0.06, -0.42, 0.1);
      frayedEnd.rotation.z = -0.18;
      pg.add(strapL, strapR, frayedEnd);
    } else {
      // patchwork_proto: duct-tape X strips + crooked saggy body + tangled cord
      pg.rotation.z = 0.055;
      mainBag.scale.set(1.08, 0.92, 1.12);
      const strapL = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.52, 0.04)), obsidianMat);
      strapL.position.set(-0.14, 0.0, 0.135);
      const strapR = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.52, 0.04)), obsidianMat);
      strapR.position.set(0.14, 0.0, 0.135);
      const tape1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.065, 0.025)), ductTapeMat);
      tape1.position.set(0, -0.04, 0.135);
      tape1.rotation.z = 0.48;
      const tape2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.065, 0.025)), ductTapeMat);
      tape2.position.set(0, -0.04, 0.14);
      tape2.rotation.z = -0.46;
      const tape3 = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.06, 0.025)), ductTapeMat);
      tape3.position.set(0.04, 0.15, 0.14);
      tape3.rotation.z = -0.18;
      const knotBall = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.045, 7, 7)),
        track(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.7 }))
      );
      knotBall.position.set(0.17, -0.26, 0.14);
      pg.add(strapL, strapR, tape1, tape2, tape3, knotBall);
    }

    parachuteClosetGroup.add(pg);
    closetPackMeshes[pack.id] = pg;
  });

  const closetRockCover = new THREE.Group();
  closetRockCover.position.set(0, 0, 0.28);
  const rockWallSlab = new THREE.Mesh(track(new THREE.BoxGeometry(3.85, 3.65, 0.95)), cliffRockMat);
  rockWallSlab.position.set(0, 1.75, 0.35);
  closetRockCover.add(rockWallSlab);
  [
    [-1.1, 1.1, 0.85, 0.72],
    [0.85, 2.35, 0.78, 0.65],
    [0.15, 0.75, 0.72, 0.58],
    [-0.75, 2.75, 0.62, 0.54],
  ].forEach(([rx, ry, rz, rad], idx) => {
    const crag = new THREE.Mesh(
      track(new THREE.DodecahedronGeometry(rad, 0)),
      idx % 2 === 0 ? cliffRockMat : cliffMossMat
    );
    crag.scale.set(1.15, 0.88, 0.62);
    crag.position.set(rx, ry, rz);
    closetRockCover.add(crag);
  });
  parachuteClosetGroup.add(closetRockCover);

  const closetHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.8, 3.4, 2.2)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  closetHit.position.set(0, 1.6, 0.65);
  closetHit.userData = { interactKind: 'parachute_closet' };
  parachuteClosetGroup.add(closetHit);
  interactiveHits.push(closetHit);
  cavernGroup.add(parachuteClosetGroup);

  // B2) 3 Ancient Movable Runic Stones & 3 Precise Target Sockets to reveal the Parachute Closet
  const makeRuneGlyphTexture = (symbol: string, cssColor: string, bgHex: string) => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = cssColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = cssColor;
    ctx.font = 'bold 58px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, 64, 66);
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  };

  const STONE_SPECS: {
    id: 'sun' | 'abyss' | 'emerald';
    idx: 0 | 1 | 2;
    name: string;
    symbol: string;
    colorHex: number;
    cssColor: string;
    startX: number;
    startZ: number;
    sockX: number;
    sockZ: number;
  }[] = [
    {
      id: 'sun',
      idx: 0,
      name: 'Pierre Solaire',
      symbol: '☀',
      colorHex: 0xf59e0b,
      cssColor: '#fbbf24',
      startX: 71.5,
      startZ: 72.3,
      sockX: 79.8,
      sockZ: 68.6,
    },
    {
      id: 'abyss',
      idx: 1,
      name: 'Pierre Abyssale',
      symbol: '◈',
      colorHex: 0x22d3ee,
      cssColor: '#38bdf8',
      startX: 74.6,
      startZ: 68.3,
      sockX: 79.3,
      sockZ: 71.2,
    },
    {
      id: 'emerald',
      idx: 2,
      name: 'Pierre Émeraude',
      symbol: '▲',
      colorHex: 0x34d399,
      cssColor: '#34d399',
      startX: 74.1,
      startZ: 73.4,
      sockX: 79.8,
      sockZ: 73.7,
    },
  ];

  const ledgeSockets: LedgeSocketRig[] = [];
  const ledgeStones: LedgeStoneRig[] = [];

  STONE_SPECS.forEach((sp) => {
    const runeTex = makeRuneGlyphTexture(sp.symbol, sp.cssColor, '#0b1220');

    // Target Socket on cliff floor right in front of the Parachute Closet
    const sockGroup = new THREE.Group();
    sockGroup.position.set(sp.sockX, -11.5, sp.sockZ);

    const plinth = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.58, 0.68, 0.045, 8)),
      cliffRockMat
    );
    plinth.position.y = 0.022;

    const glyphDiskMat = track(
      new THREE.MeshBasicMaterial({
        map: runeTex,
        color: 0x9aa3ad,
        transparent: true,
        opacity: 0.28,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const glyphDisk = new THREE.Mesh(track(new THREE.CircleGeometry(0.42, 24)), glyphDiskMat);
    glyphDisk.rotation.x = -Math.PI * 0.5;
    glyphDisk.position.y = 0.048;

    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: sp.colorHex,
        transparent: true,
        opacity: 0.12,
      })
    );
    const outerRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.54, 0.024, 8, 28)), ringMat);
    outerRing.rotation.x = Math.PI * 0.5;
    outerRing.position.y = 0.052;

    // Subtle floor conduit linking this socket to the Parachute Closet base
    const dx = 82.05 - sp.sockX;
    const dz = 71.8 - sp.sockZ;
    const dist = Math.hypot(dx, dz);
    const conduitMat = track(
      new THREE.MeshBasicMaterial({
        color: sp.colorHex,
        transparent: true,
        opacity: 0.045,
      })
    );
    const conduitMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.018, dist)), conduitMat);
    conduitMesh.position.set(dx * 0.5, 0.012, dz * 0.5);
    conduitMesh.rotation.y = Math.atan2(dx, dz);

    const sockHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.4, 1.15, 1.4)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    sockHit.position.y = 0.55;
    sockHit.userData = { interactKind: 'ledge_socket', socketIdx: sp.idx };

    sockGroup.add(plinth, glyphDisk, outerRing, conduitMesh, sockHit);
    interactiveHits.push(sockHit);
    cavernGroup.add(sockGroup);

    ledgeSockets.push({
      idx: sp.idx,
      expectedStoneId: sp.id,
      name: sp.name,
      symbol: sp.symbol,
      colorHex: sp.colorHex,
      cssColor: sp.cssColor,
      group: sockGroup,
      ringMat,
      conduitMat,
      hit: sockHit,
      x: sp.sockX,
      z: sp.sockZ,
    });

    // Discreet movable basalt stone blended into the cavern ledge rock
    const stoneGroup = new THREE.Group();
    stoneGroup.position.set(sp.startX, -11.5, sp.startZ);

    const stoneBase = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.3, 0.44, 0.46, 7)),
      cliffRockMat
    );
    stoneBase.position.y = 0.23;
    stoneBase.castShadow = true;
    stoneBase.receiveShadow = true;

    const stoneCollar = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.37, 0.42, 0.14, 7)),
      obsidianMat
    );
    stoneCollar.position.y = 0.12;

    const runeMat = track(
      new THREE.MeshStandardMaterial({
        color: sp.colorHex,
        emissive: sp.colorHex,
        emissiveIntensity: 0.05,
        roughness: 0.58,
        metalness: 0.15,
      })
    );
    const topCrystal = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.062, 0)), runeMat);
    topCrystal.position.y = 0.455;
    topCrystal.scale.y = 0.72;

    const stoneCapDisk = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.25, 24)),
      track(
        new THREE.MeshBasicMaterial({
          map: runeTex,
          color: 0x9aa3ad,
          transparent: true,
          opacity: 0.26,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      )
    );
    stoneCapDisk.rotation.x = -Math.PI * 0.5;
    stoneCapDisk.position.y = 0.464;

    const haloMesh = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.47, 0.022, 8, 24)),
      track(new THREE.MeshBasicMaterial({ color: sp.colorHex, transparent: true, opacity: 0.36 }))
    );
    haloMesh.rotation.x = Math.PI * 0.5;
    haloMesh.position.y = 0.04;
    haloMesh.visible = false;

    const stoneHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.15, 1.3, 1.15)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    stoneHit.position.y = 0.55;
    stoneHit.userData = { interactKind: 'ledge_stone', stoneIdx: sp.idx };

    stoneGroup.add(stoneBase, stoneCollar, stoneCapDisk, topCrystal, haloMesh, stoneHit);
    interactiveHits.push(stoneHit);
    cavernGroup.add(stoneGroup);

    ledgeStones.push({
      id: sp.id,
      idx: sp.idx,
      name: sp.name,
      symbol: sp.symbol,
      colorHex: sp.colorHex,
      cssColor: sp.cssColor,
      group: stoneGroup,
      runeMat,
      haloMesh,
      hit: stoneHit,
      startX: sp.startX,
      startZ: sp.startZ,
      x: sp.startX,
      y: -11.5,
      z: sp.startZ,
      targetX: sp.startX,
      targetY: -11.5,
      targetZ: sp.startZ,
      placedOnSocketIdx: null,
    });
  });

  // Interactive Clue Pedestal beside Closet guiding how to place the 3 stones
  const clueCanvas = document.createElement('canvas');
  clueCanvas.width = 512;
  clueCanvas.height = 280;
  const clueCtx = clueCanvas.getContext('2d')!;
  const clueTex = track(new THREE.CanvasTexture(clueCanvas));
  clueTex.colorSpace = THREE.SRGBColorSpace;
  clueTex.anisotropy = maxAniso;

  const updateClosetCluePlaque = (placedCorrect: number, total: number, unlocked: boolean) => {
    clueCtx.fillStyle = unlocked ? '#042026' : '#111622';
    clueCtx.fillRect(0, 0, 512, 280);
    clueCtx.strokeStyle = unlocked ? '#34d399' : '#f59e0b';
    clueCtx.lineWidth = 6;
    clueCtx.strokeRect(8, 8, 496, 264);

    clueCtx.fillStyle = unlocked ? '#34d399' : '#fbbf24';
    clueCtx.font = 'bold 21px monospace';
    clueCtx.textAlign = 'center';
    clueCtx.fillText(
      unlocked ? '✓ PLACARD DÉVOILÉ !' : '🪨 MÉCANISME · SOCLES DES PIERRES',
      256,
      44
    );

    clueCtx.fillStyle = '#f8fafc';
    clueCtx.font = 'bold 19px sans-serif';
    clueCtx.fillText(
      unlocked
        ? 'Les 3 pierres sont alignées — Ouvre le placard !'
        : `Pierres bien placées : ${placedCorrect} / ${total}`,
      256,
      88
    );

    clueCtx.fillStyle = '#bae6fd';
    clueCtx.font = '16px sans-serif';
    clueCtx.fillText('Déplace les 3 pierres runiques de la corniche', 256, 134);
    clueCtx.fillText('sur leurs emplacements gravés devant le rocher :', 256, 162);
    clueCtx.fillStyle = '#fef08a';
    clueCtx.font = 'bold 16px sans-serif';
    clueCtx.fillText('☀ Ambre (Nord) · ◈ Cyan (Centre) · ▲ Jade (Sud)', 256, 198);
    clueCtx.fillStyle = '#fde68a';
    clueCtx.font = 'bold 15px monospace';
    clueCtx.fillText('Clic pierre → socle (ou touche [E])', 256, 246);
    clueCtx.textAlign = 'left';
    clueTex.needsUpdate = true;
  };
  updateClosetCluePlaque(0, 3, false);

  const clueStandGroup = new THREE.Group();
  clueStandGroup.position.set(82.4, -11.5, 68.4);
  clueStandGroup.rotation.y = -Math.PI * 0.42;
  const cluePost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.12, 1.15, 8)), titaniumMat);
  cluePost.position.y = 0.58;
  const clueBoardBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.72, 0.98, 0.08)), obsidianMat);
  clueBoardBack.position.y = 1.48;
  const clueFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.62, 0.88)),
    track(new THREE.MeshBasicMaterial({ map: clueTex }))
  );
  clueFace.position.set(0, 1.48, 0.045);
  const clueHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.85, 1.8, 1.1)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  clueHit.position.set(0, 1.1, 0.15);
  clueHit.userData = { interactKind: 'closet_clue_plaque' };
  clueStandGroup.add(cluePost, clueBoardBack, clueFace, clueHit);
  interactiveHits.push(clueHit);
  cavernGroup.add(clueStandGroup);

  // C) Cliff Parachute Launch Rim Beacon
  const cliffJumpGroup = new THREE.Group();
  cliffJumpGroup.position.set(77.0, -11.46, 74.65);
  const cliffJumpRingMat = track(
    new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.75 })
  );
  const jumpPadRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.95, 0.055, 8, 28)), cliffJumpRingMat);
  jumpPadRing.rotation.x = Math.PI * 0.5;
  const jumpPadInner = new THREE.Mesh(track(new THREE.RingGeometry(0.5, 0.68, 24)), cliffJumpRingMat);
  jumpPadInner.rotation.x = -Math.PI * 0.5;
  jumpPadInner.position.y = 0.02;
  const jumpHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.0, 2.4, 2.0)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  jumpHit.position.y = 1.0;
  jumpHit.userData = { interactKind: 'cliff_parachute_jump' };
  cliffJumpGroup.add(jumpPadRing, jumpPadInner, jumpHit);
  cliffJumpGroup.visible = false;
  interactiveHits.push(jumpHit);
  cavernGroup.add(cliffJumpGroup);

  // Deep City Return Aero-Pad on Arrival Plaza
  const cityReturnPadGroup = new THREE.Group();
  cityReturnPadGroup.position.set(82.6, DEEP_CITY_Y + 0.04, 73.2);
  const padDisk = new THREE.Mesh(track(new THREE.CylinderGeometry(1.5, 1.65, 0.14, 24)), titaniumMat);
  const padGlowRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.35, 0.06, 8, 28)),
    track(new THREE.MeshBasicMaterial({ color: 0x34d399 }))
  );
  padGlowRing.rotation.x = Math.PI * 0.5;
  padGlowRing.position.y = 0.1;
  const padHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.2, 2.5, 3.2)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  padHit.position.y = 1.1;
  padHit.userData = { interactKind: 'city_return_ledge' };
  cityReturnPadGroup.add(padDisk, padGlowRing, padHit);
  interactiveHits.push(padHit);
  cavernGroup.add(cityReturnPadGroup);

  // D) Gargantuan Cavern Rock Dome extending cleanly past DEEP_CITY_Y = -232.0
  const cavernDomeGeo = track(new THREE.SphereGeometry(340, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.78));
  const cavernDomeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x161f2b,
      roughness: 0.96,
      metalness: 0.04,
      side: THREE.BackSide,
    })
  );
  const cavernDome = new THREE.Mesh(cavernDomeGeo, cavernDomeMat);
  cavernDome.position.set(77.0, -96.0, 185.0);
  cavernDome.scale.set(1.06, 0.96, 1.0);
  cavernGroup.add(cavernDome);

  const northCliffLeft = new THREE.Mesh(track(new THREE.BoxGeometry(175, 330, 14)), cliffRockMat);
  northCliffLeft.position.set(-12.0, -82.0, 58.0);
  const northCliffRight = new THREE.Mesh(track(new THREE.BoxGeometry(175, 330, 14)), cliffRockMat);
  northCliffRight.position.set(166.0, -82.0, 58.0);
  const northCliffAbove = new THREE.Mesh(track(new THREE.BoxGeometry(22, 125, 12)), cliffRockMat);
  northCliffAbove.position.set(77.0, 54.0, 59.0);
  cavernGroup.add(northCliffLeft, northCliffRight, northCliffAbove);

  const buttressCoords: [number, number, number, number][] = [
    [-44, 118, 30, 295],
    [-58, 184, 36, 315],
    [-36, 256, 32, 295],
    [256, 224, 30, 295],
    [238, 186, 36, 315],
    [214, 258, 32, 295],
    [26, 318, 40, 310],
    [138, 318, 38, 310],
  ];
  buttressCoords.forEach(([bx, bz, rad, bh], i) => {
    const spire = new THREE.Mesh(track(new THREE.ConeGeometry(rad, bh, 7)), cliffRockMat);
    spire.position.set(bx, DEEP_CITY_Y + bh * 0.48, bz);
    spire.rotation.y = i * 0.7;
    cavernGroup.add(spire);
  });

  // Giant Hanging Stalactites from soaring cavern ceiling
  const stalactiteGeo = track(new THREE.ConeGeometry(1, 1, 6));
  const stalactiteCount = 58;
  const stalactiteInst = new THREE.InstancedMesh(stalactiteGeo, cliffRockMat, stalactiteCount);
  const sDummy = new THREE.Object3D();
  for (let i = 0; i < stalactiteCount; i++) {
    const sx = -32 + ((i * 53) % 218);
    const sz = 88 + ((i * 71) % 210);
    const len = 18 + (i % 5) * 5.2;
    const rad = 2.8 + (i % 4) * 1.3;
    sDummy.position.set(sx, 118 - len * 0.45, sz);
    sDummy.rotation.set(Math.PI, i * 0.8, 0);
    sDummy.scale.set(rad, len, rad);
    sDummy.updateMatrix();
    stalactiteInst.setMatrixAt(i, sDummy.matrix);
  }
  stalactiteInst.instanceMatrix.needsUpdate = true;
  stalactiteInst.computeBoundingSphere();
  cavernGroup.add(stalactiteInst);

  // E) Clouds at Cavern Ceiling AND Dense Mid-Abyss Cloud Blanket (y = -62..-88)
  // From the cliff ledge (y = -11.5), only clouds + tallest skyscraper tips poking through are visible!
  const cavernCloudTex = track(createCavernCloudTexture());
  const cavernCloudMat = track(
    new THREE.MeshBasicMaterial({
      map: cavernCloudTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const denseSeaCloudMat = track(
    new THREE.MeshBasicMaterial({
      map: cavernCloudTex,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const cavernCloudLayers: THREE.Group[] = [];
  const cloudPlaneGeo = track(new THREE.PlaneGeometry(46, 24));

  // Ceiling clouds (y = +54, +68)
  for (let layer = 0; layer < 2; layer++) {
    const cg = new THREE.Group();
    const baseY = layer === 0 ? 54.0 : 68.0;
    for (let i = 0; i < 36; i++) {
      const puff = new THREE.Mesh(cloudPlaneGeo, cavernCloudMat);
      const px = -26 + ((i * 57 + layer * 29) % 210);
      const pz = 86 + ((i * 63 + layer * 41) % 205);
      const py = baseY + Math.sin(i * 1.7 + layer) * 4.2;
      puff.position.set(px, py, pz);
      puff.rotation.x = Math.PI * 0.42;
      puff.rotation.z = (i % 6) * 0.45;
      const sc = 1.0 + (i % 4) * 0.45;
      puff.scale.set(sc * 1.4, sc, 1);
      cg.add(puff);
    }
    cavernGroup.add(cg);
    cavernCloudLayers.push(cg);
  }

  // Dense Sea of Clouds masking the deep valley below (-64 .. -86)
  for (let seaIdx = 0; seaIdx < 3; seaIdx++) {
    const sg = new THREE.Group();
    const seaY = -64.0 - seaIdx * 11.0;
    for (let gx = -24; gx <= 198; gx += 26) {
      for (let gz = 78; gz <= 284; gz += 24) {
        const puff = new THREE.Mesh(cloudPlaneGeo, denseSeaCloudMat);
        const jitterX = Math.sin(gx * 0.21 + gz * 0.13 + seaIdx) * 8.0;
        const jitterZ = Math.cos(gz * 0.19 - gx * 0.11 + seaIdx) * 7.0;
        puff.position.set(gx + jitterX, seaY + Math.sin(gx + gz) * 2.8, gz + jitterZ);
        puff.rotation.x = Math.PI * 0.48;
        puff.rotation.z = ((gx + gz + seaIdx) % 5) * 0.52;
        const sc = 1.65 + ((Math.abs(gx + gz) + seaIdx) % 3) * 0.35;
        puff.scale.set(sc * 1.45, sc * 1.25, 1);
        sg.add(puff);
      }
    }
    cavernGroup.add(sg);
    cavernCloudLayers.push(sg);
  }

  const skylightGlowTex = track(
    createHaloSpriteTexture('rgba(165, 243, 252, 0.34)', 'rgba(14, 116, 144, 0)')
  );
  [
    [40, 82, 155],
    [114, 84, 190],
    [76, 80, 240],
  ].forEach(([gx, gy, gz]) => {
    const sp = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: skylightGlowTex,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    sp.position.set(gx, gy, gz);
    sp.scale.set(95, 52, 1);
    cavernGroup.add(sp);
  });

  // F) Extra-Deep Cavern Floor (DEEP_CITY_Y = -232.0): Verdant Valley, Sunken River, Waterfalls & Walkable Plaza
  const valleyTerrainMat = track(
    new THREE.MeshStandardMaterial({ color: 0x164a36, roughness: 0.9, metalness: 0.05 })
  );
  const valleyFloor = new THREE.Mesh(track(new THREE.CircleGeometry(240, 48)), valleyTerrainMat);
  valleyFloor.rotation.x = -Math.PI * 0.5;
  valleyFloor.position.set(77.0, DEEP_CITY_Y - 0.15, 185.0);
  valleyFloor.receiveShadow = true;
  cavernGroup.add(valleyFloor);

  const riverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(6, DEEP_CITY_Y - 0.55, 268),
    new THREE.Vector3(44, DEEP_CITY_Y - 0.55, 224),
    new THREE.Vector3(78, DEEP_CITY_Y - 0.55, 192),
    new THREE.Vector3(64, DEEP_CITY_Y - 0.55, 154),
    new THREE.Vector3(106, DEEP_CITY_Y - 0.55, 148),
    new THREE.Vector3(132, DEEP_CITY_Y - 0.55, 174),
  ]);
  const riverGeo = track(new THREE.TubeGeometry(riverCurve, 48, 5.4, 6, false));
  riverGeo.scale(1, 0.05, 1);
  const riverMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x0d9488,
      emissiveIntensity: 0.8,
      roughness: 0.14,
      metalness: 0.35,
    })
  );
  const riverMesh = new THREE.Mesh(riverGeo, riverMat);
  riverMesh.position.y = DEEP_CITY_Y * 0.95;
  cavernGroup.add(riverMesh);

  const plazaSlabMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.55 })
  );
  const cyanStripMat = track(new THREE.MeshBasicMaterial({ color: 0x22d3ee }));

  const arrivalPlaza = new THREE.Mesh(track(new THREE.BoxGeometry(30, 0.32, 57)), plazaSlabMat);
  arrivalPlaza.position.set(77.0, DEEP_CITY_Y - 0.16, 97.5);
  arrivalPlaza.receiveShadow = true;
  cavernGroup.add(arrivalPlaza);

  const blvdDeck = new THREE.Mesh(track(new THREE.BoxGeometry(16, 0.34, 78)), plazaSlabMat);
  blvdDeck.position.set(78.0, DEEP_CITY_Y - 0.16, 165.0);
  blvdDeck.receiveShadow = true;
  cavernGroup.add(blvdDeck);

  [-7.8, 7.8].forEach((ox) => {
    if (ox < 0) {
      const strip = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.04, 130)), cyanStripMat);
      strip.position.set(78.0 + ox, DEEP_CITY_Y + 0.02, 138.0);
      cavernGroup.add(strip);
    } else {
      // Leave the east plaza segment near Building 2's dark fissure (z = 104..124) unlit & discreet!
      const stripN = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.04, 30)), cyanStripMat);
      stripN.position.set(78.0 + ox, DEEP_CITY_Y + 0.02, 88.0);
      const stripS = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.04, 78)), cyanStripMat);
      stripS.position.set(78.0 + ox, DEEP_CITY_Y + 0.02, 164.0);
      cavernGroup.add(stripN, stripS);
    }

    for (let lz = 78; lz <= 198; lz += 16) {
      if (ox > 0 && lz >= 106 && lz <= 122) continue;
      const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.12, 3.8, 8)), titaniumMat);
      pole.position.set(78.0 + ox, DEEP_CITY_Y + 1.9, lz);
      const lamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 8, 8)), cyanStripMat);
      lamp.position.set(78.0 + ox, DEEP_CITY_Y + 3.9, lz);
      cavernGroup.add(pole, lamp);
    }
  });

  // Towering 234-meter Waterfalls ringing the entire subterranean city (with rock cliff outcrops, plunge pools & rising mist)
  const cavernWaterfalls: CavernWaterfallRig[] = [];
  const waterfallPools: { x: number; z: number; r: number }[] = [];
  const plungePoolMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x14b8a6,
      emissive: 0x0d9488,
      emissiveIntensity: 0.72,
      roughness: 0.16,
      metalness: 0.35,
      transparent: true,
      opacity: 0.9,
    })
  );
  const plungeFoamMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xdcfce7,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    })
  );

  const buildWaterfall = (wx: number, wz: number, rotY: number, width = 14.0) => {
    const wfMat = track(
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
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
            float streakA = sin(vUv.x * 46.0) * 0.5 + 0.5;
            float streakB = sin(vUv.x * 19.0 + 1.4) * 0.5 + 0.5;
            float flow1 = fract(vUv.y * 11.5 + uTime * 1.75 + streakA * 0.28);
            float flow2 = fract(vUv.y * 6.5 + uTime * 1.15 - streakB * 0.22);
            float rockStep = smoothstep(0.025, 0.0, abs(vUv.y - 0.54)) * 0.65;
            float foam = smoothstep(0.58, 1.0, flow1) * 0.45
                       + smoothstep(0.68, 1.0, flow2) * 0.32
                       + smoothstep(0.16, 0.0, vUv.y) * 0.85
                       + rockStep;
            vec3 deepWater = vec3(0.05, 0.46, 0.64);
            vec3 brightWater = vec3(0.22, 0.78, 0.88);
            vec3 baseCol = mix(deepWater, brightWater, streakB * 0.6);
            vec3 water = mix(baseCol, vec3(0.84, 0.99, 1.0), clamp(foam, 0.0, 1.0));
            float edge = smoothstep(0.0, 0.13, vUv.x) * smoothstep(1.0, 0.87, vUv.x);
            float topFade = smoothstep(1.0, 0.94, vUv.y);
            gl_FragColor = vec4(water, edge * topFade * (0.76 + clamp(foam, 0.0, 1.0) * 0.24));
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const wfMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(width, 234.0)), wfMat);
    wfMesh.position.set(wx, -115.0, wz);
    wfMesh.rotation.y = rotY;
    cavernGroup.add(wfMesh);

    // Backing cliff rock wall & mid-height stepped cascade ledge behind the waterfall
    const backDirX = -Math.sin(rotY);
    const backDirZ = -Math.cos(rotY);
    const cliffWall = new THREE.Mesh(
      track(new THREE.BoxGeometry(width + 9.0, 240.0, 7.5)),
      cliffRockMat
    );
    cliffWall.position.set(wx + backDirX * 4.4, -114.0, wz + backDirZ * 4.4);
    cliffWall.rotation.y = rotY;
    cavernGroup.add(cliffWall);

    const midLedge = new THREE.Mesh(
      track(new THREE.BoxGeometry(width + 3.2, 6.5, 5.2)),
      cliffRockMat
    );
    midLedge.position.set(wx + backDirX * 1.4, -106.0, wz + backDirZ * 1.4);
    midLedge.rotation.y = rotY;
    cavernGroup.add(midLedge);

    // Plunge pool basin + aerated foam ring at DEEP_CITY_Y (-232 m)
    const poolRadius = width * 0.92;
    const poolMesh = new THREE.Mesh(
      track(new THREE.CircleGeometry(poolRadius, 24)),
      plungePoolMat
    );
    poolMesh.rotation.x = -Math.PI * 0.5;
    poolMesh.position.set(wx - backDirX * 3.5, DEEP_CITY_Y - 0.08, wz - backDirZ * 3.5);
    cavernGroup.add(poolMesh);

    const foamRing = new THREE.Mesh(
      track(new THREE.RingGeometry(poolRadius * 0.36, poolRadius * 0.72, 24)),
      plungeFoamMat
    );
    foamRing.rotation.x = -Math.PI * 0.5;
    foamRing.position.set(wx - backDirX * 2.5, DEEP_CITY_Y - 0.04, wz - backDirZ * 2.5);
    cavernGroup.add(foamRing);

    waterfallPools.push({
      x: wx - backDirX * 3.5,
      z: wz - backDirZ * 3.5,
      r: poolRadius + 1.8,
    });

    const sprayCount = 72;
    const sprayArr = new Float32Array(sprayCount * 3);
    for (let i = 0; i < sprayCount; i++) {
      sprayArr[i * 3] = wx - backDirX * 2.5 + (((i * 29) % 100) / 100 - 0.5) * (width + 6.0);
      sprayArr[i * 3 + 1] = DEEP_CITY_Y + 0.8 + (i % 8) * 1.65;
      sprayArr[i * 3 + 2] = wz - backDirZ * 2.5 + (((i * 43) % 100) / 100 - 0.5) * (width + 4.0);
    }
    const sprayGeo = track(new THREE.BufferGeometry());
    sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayArr, 3));
    const sprayPoints = new THREE.Points(
      sprayGeo,
      track(
        new THREE.PointsMaterial({
          map: cavernCloudTex,
          size: 9.8,
          transparent: true,
          opacity: 0.48,
          depthWrite: false,
        })
      )
    );
    cavernGroup.add(sprayPoints);
    cavernWaterfalls.push({ mesh: wfMesh, mat: wfMat, sprayPoints });
  };

  // 8 scenic waterfalls encircling the city perimeter (North-West, North-East, West, South-West, South, South-East — strictly clear of Hell)
  buildWaterfall(14, 66, 0.25, 11.5);
  buildWaterfall(114, 62, -0.32, 9.5);
  buildWaterfall(-22, 114, Math.PI * 0.48, 14.5);
  buildWaterfall(-32, 172, Math.PI * 0.42, 16.0);
  buildWaterfall(-18, 236, 0.85, 14.0);
  buildWaterfall(6, 270, 0.22, 15.5);
  buildWaterfall(76, 288, 0.0, 18.0);
  buildWaterfall(152, 246, -0.58, 15.0);

  // G) Ultra-Modern Skyscrapers at DEEP_CITY_Y = -232.0 (Tallest towers pierce through -64..-86 cloud sea!)
  const buildingSpecs: {
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    style: 'twisted' | 'tiered' | 'twin' | 'dome';
    accent: string;
  }[] = [
    { x: 34, z: 142, w: 10.5, d: 10.5, h: 118, style: 'tiered', accent: '#22d3ee' },
    { x: 40, z: 112, w: 9.5, d: 9.5, h: 98, style: 'dome', accent: '#5eead4' },
    { x: 108, z: 148, w: 11.5, d: 10.5, h: 178, style: 'twin', accent: '#38bdf8' }, // tip peaks at -54 (above clouds!)
    { x: 128, z: 162, w: 10.0, d: 10.0, h: 132, style: 'tiered', accent: '#fbbf24' },
    { x: 24, z: 184, w: 12.0, d: 11.0, h: 186, style: 'twisted', accent: '#2dd4bf' }, // peaks at -46 (+13m spire)
    { x: 52, z: 176, w: 13.5, d: 12.5, h: 198, style: 'tiered', accent: '#38bdf8' }, // peaks at -34
    { x: 104, z: 176, w: 12.5, d: 12.0, h: 188, style: 'twin', accent: '#34d399' }, // peaks at -44
    { x: 134, z: 192, w: 10.5, d: 10.0, h: 142, style: 'twisted', accent: '#22d3ee' },
    { x: 158, z: 172, w: 9.5, d: 9.5, h: 105, style: 'dome', accent: '#5eead4' },
    { x: 42, z: 218, w: 12.0, d: 11.5, h: 182, style: 'twin', accent: '#38bdf8' }, // peaks at -50
    { x: 78, z: 224, w: 15.0, d: 14.0, h: 208, style: 'tiered', accent: '#22d3ee' }, // peaks at -24
    { x: 114, z: 222, w: 12.0, d: 11.5, h: 192, style: 'twisted', accent: '#34d399' }, // peaks at -40
    { x: 144, z: 214, w: 10.0, d: 10.0, h: 124, style: 'tiered', accent: '#fbbf24' },
    { x: 18, z: 226, w: 9.0, d: 9.0, h: 96, style: 'dome', accent: '#2dd4bf' },
    { x: 56, z: 256, w: 11.0, d: 11.0, h: 176, style: 'twisted', accent: '#38bdf8' }, // peaks at -56
    { x: 100, z: 258, w: 12.5, d: 11.5, h: 194, style: 'tiered', accent: '#34d399' }, // peaks at -38
    { x: 136, z: 252, w: 9.5, d: 9.5, h: 112, style: 'twin', accent: '#22d3ee' },
    { x: 108, z: 92, w: 9.0, d: 9.0, h: 94, style: 'dome', accent: '#5eead4' },
  ];

  // H) Realistic Botanical Rainforest, Palms, Leafy Bushes, Veined Ferns, Mossy Rocks & Hanging Vines around DEEP_CITY_Y = -232.0
  const isClearForCityFlora = (fx: number, fz: number, pad = 0.0): boolean => {
    // Keep Arrival Plaza & return aero-pad clear, allow greenery right up to outer curbs
    if (fx >= 61.2 - pad && fx <= 92.6 + pad && fz >= 68.4 - pad && fz <= 126.2 + pad) return false;
    // Keep Central Boulevard clear
    if (fx >= 69.2 - pad && fx <= 86.8 + pad && fz >= 125.0 - pad && fz <= 204.6 + pad) return false;
    // Keep Building 1 (Containers Lab) clear
    if (fx >= 44.8 - pad && fx <= 64.0 + pad && fz >= 82.8 - pad && fz <= 103.2 + pad) return false;
    // Keep Building 3 (Library Return Pavilion) clear
    if (fx >= 55.8 - pad && fx <= 71.2 + pad && fz >= 129.6 - pad && fz <= 142.4 + pad) return false;
    // Keep Building 2 (ordinary exterior) + ENTIRE hidden skeleton corridor & Hell sector strictly clear of trees/plants!
    if (fx >= 90.6 - pad && fx <= 105.0 + pad && fz >= 103.6 - pad && fz <= 124.6 + pad) return false;
    if (fx >= 102.0 && fz >= 74 && fz <= 152) return false;
    if (fx >= 134 && fz <= 188) return false;
    if (Math.hypot(fx - 214, fz - 114) < 92) return false;
    // Keep waterfall plunge pools clear so vegetation frames their edges naturally
    for (const wp of waterfallPools) {
      if (Math.hypot(fx - wp.x, fz - wp.z) < wp.r + pad * 0.35) return false;
    }
    // Keep skyscraper footprints clear
    for (const b of buildingSpecs) {
      if (Math.abs(fx - b.x) < b.w * 0.78 + pad && Math.abs(fz - b.z) < b.d * 0.78 + pad) {
        return false;
      }
    }
    return true;
  };

  const barkTex = track(createCavernBarkTexture());
  const foliageSprayTex = track(createCavernFoliageSprayTexture());
  const palmFrondTex = track(createCavernPalmFrondTexture());
  const bushSprayTex = track(createCavernBushSprayTexture());

  const barkMat = track(
    new THREE.MeshStandardMaterial({
      map: barkTex,
      roughness: 0.9,
      metalness: 0.02,
    })
  );
  const foliageCardMat = track(
    new THREE.MeshStandardMaterial({
      map: foliageSprayTex,
      alphaTest: 0.38,
      side: THREE.DoubleSide,
      roughness: 0.74,
      metalness: 0.03,
      emissive: 0x063b22,
      emissiveIntensity: 0.16,
    })
  );
  const palmFrondMat = track(
    new THREE.MeshStandardMaterial({
      map: palmFrondTex,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.03,
      emissive: 0x084226,
      emissiveIntensity: 0.14,
    })
  );
  const bushSprayMat = track(
    new THREE.MeshStandardMaterial({
      map: bushSprayTex,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.78,
      metalness: 0.02,
      emissive: 0x064023,
      emissiveIntensity: 0.14,
    })
  );

  // 1. Realistic Multi-Branch Forest Trees (580 trees -> gnarled forked trunks + 2,320 curved multi-sheet botanical leaf crowns)
  const treeCount = 580;
  const trunkParts: THREE.BufferGeometry[] = [];
  const mainStem = new THREE.CylinderGeometry(0.28, 0.52, 4.4, 7);
  mainStem.translate(0, 2.2, 0);
  trunkParts.push(mainStem);
  [
    { rotX: 0.42, rotY: 0.2, y: 4.9, rTop: 0.11, rBot: 0.22, len: 2.8 },
    { rotX: 0.48, rotY: 2.3, y: 4.8, rTop: 0.1, rBot: 0.2, len: 2.6 },
    { rotX: 0.44, rotY: 4.3, y: 5.0, rTop: 0.1, rBot: 0.21, len: 2.7 },
  ].forEach((br) => {
    const bGeo = new THREE.CylinderGeometry(br.rTop, br.rBot, br.len, 6);
    bGeo.translate(0, br.len * 0.5, 0);
    bGeo.rotateX(br.rotX);
    bGeo.rotateY(br.rotY);
    bGeo.translate(0, br.y - 1.1, 0);
    trunkParts.push(bGeo);
  });
  const treeTrunkGeo = track(mergeCavernGeometries(trunkParts));
  trunkParts.forEach((p) => p.dispose());

  // Composite curved 3D foliage-cluster geometry (6 intersecting cambered branch-leaf cards per cluster!)
  const makeCamberedCard = (w: number, h: number, camber: number) => {
    const g = new THREE.PlaneGeometry(w, h, 2, 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pos.count; k++) {
      const vx = pos.getX(k);
      const vy = pos.getY(k);
      const d = Math.hypot(vx, vy);
      pos.setZ(k, camber - d * 0.18);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  };

  const crownCards: THREE.BufferGeometry[] = [];
  for (let c = 0; c < 6; c++) {
    const card = makeCamberedCard(4.3, 4.1, 0.34);
    const yaw = (c / 6) * Math.PI * 2;
    const pitch = c % 2 === 0 ? -0.48 : -0.78;
    card.rotateX(pitch);
    card.rotateY(yaw);
    card.translate(Math.sin(yaw) * 0.55, c % 2 === 0 ? 0.3 : 0.75, Math.cos(yaw) * 0.55);
    crownCards.push(card);
  }
  const treeCrownGeo = track(mergeCavernGeometries(crownCards));
  crownCards.forEach((p) => p.dispose());

  const trunkInst = new THREE.InstancedMesh(treeTrunkGeo, barkMat, treeCount);
  const canopyInst = new THREE.InstancedMesh(treeCrownGeo, foliageCardMat, treeCount * 4);
  const treePalette = [0xffffff, 0xe8fced, 0xd1fae5, 0xd9f99d, 0xccfbf1, 0xbef264, 0xecfdf5];
  const tDummy = new THREE.Object3D();
  const cColor = new THREE.Color();

  let placedTrees = 0;
  for (let i = 0; i < 2400 && placedTrees < treeCount; i++) {
    const angle = (i * 2.39996) % (Math.PI * 2);
    const radius = 14 + Math.sqrt((i % 900) / 900) * 145;
    const tx = 76.0 + Math.cos(angle) * radius * 0.96;
    const tz = 166.0 + Math.sin(angle) * radius * 0.96;
    if (tz < 42 || tz > 304 || tx < -46 || tx > 192) continue;
    if (!isClearForCityFlora(tx, tz, 1.5)) continue;

    const sc = 0.85 + ((i * 19) % 8) * 0.19;
    const yaw = (i * 1.17) % (Math.PI * 2);
    tDummy.position.set(tx, DEEP_CITY_Y - 0.1, tz);
    tDummy.rotation.set(((i % 3) - 1) * 0.04, yaw, (((i + 1) % 3) - 1) * 0.04);
    tDummy.scale.set(sc, sc, sc);
    tDummy.updateMatrix();
    trunkInst.setMatrixAt(placedTrees, tDummy.matrix);

    // 4 overlapping leafy crown clusters per tree (center dome + 3 outward limb clusters)
    const crownOffsets: [number, number, number, number][] = [
      [0, 6.2, 0, 1.15],
      [Math.sin(yaw + 0.2) * 1.6, 5.1, Math.cos(yaw + 0.2) * 1.6, 0.94],
      [Math.sin(yaw + 2.3) * 1.55, 5.25, Math.cos(yaw + 2.3) * 1.55, 0.9],
      [Math.sin(yaw + 4.3) * 1.6, 5.35, Math.cos(yaw + 4.3) * 1.6, 0.92],
    ];
    crownOffsets.forEach(([ox, oy, oz, cs], ci) => {
      tDummy.position.set(tx + ox * sc, DEEP_CITY_Y + oy * sc, tz + oz * sc);
      tDummy.rotation.set(((ci % 2) - 0.5) * 0.16, yaw + ci * 1.1, 0);
      tDummy.scale.setScalar(sc * cs);
      tDummy.updateMatrix();
      const idx = placedTrees * 4 + ci;
      canopyInst.setMatrixAt(idx, tDummy.matrix);
      cColor.setHex(treePalette[(placedTrees + ci) % treePalette.length]);
      canopyInst.setColorAt(idx, cColor);
    });

    placedTrees++;
  }
  trunkInst.count = placedTrees;
  canopyInst.count = placedTrees * 4;
  trunkInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  canopyInst.computeBoundingSphere();
  cavernGroup.add(trunkInst, canopyInst);

  // 2. Realistic Pinnate Palms & Giant Tree Ferns (230 instances with arched stems & 9 curved feathered fronds!)
  const palmCount = 230;
  const palmStemGeo = track(new THREE.CylinderGeometry(0.14, 0.3, 7.2, 7));
  const palmFrondCards: THREE.BufferGeometry[] = [];
  for (let f = 0; f < 9; f++) {
    const fAng = (f / 9) * Math.PI * 2;
    const isUpper = f % 3 === 0;
    const frond = new THREE.PlaneGeometry(1.75, 4.1, 2, 4);
    const pos = frond.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pos.count; k++) {
      const vy = pos.getY(k); // -2.05 .. +2.05
      const t = (vy + 2.05) / 4.1; // 0 = base, 1 = tip
      // Shift blade so base sits at stem apex (y = 0) and arches gracefully outward & downward
      const outDist = t * (isUpper ? 3.2 : 3.85);
      const archY = Math.sin(t * Math.PI * 0.78) * (isUpper ? 1.75 : 1.15) - t * t * (isUpper ? 0.55 : 1.05);
      pos.setY(k, archY);
      pos.setZ(k, outDist);
    }
    pos.needsUpdate = true;
    frond.computeVertexNormals();
    frond.rotateY(fAng);
    palmFrondCards.push(frond);
  }
  const palmCrownGeo = track(mergeCavernGeometries(palmFrondCards));
  palmFrondCards.forEach((g) => g.dispose());

  const palmStemInst = new THREE.InstancedMesh(palmStemGeo, barkMat, palmCount);
  const palmCrownInst = new THREE.InstancedMesh(palmCrownGeo, palmFrondMat, palmCount);

  let placedPalms = 0;
  for (let i = 0; i < 1200 && placedPalms < palmCount; i++) {
    let px: number;
    let pz: number;
    if (i < 170) {
      const side = i % 5;
      if (side === 0) {
        px = 28 + ((i * 17) % 32);
        pz = 64 + ((i * 29) % 142);
      } else if (side === 1) {
        px = 24 + ((i * 23) % 98);
        pz = 52 + ((i * 13) % 16);
      } else if (side === 2) {
        px = 93 + ((i * 11) % 10);
        pz = i % 2 === 0 ? 66 + ((i * 19) % 35) : 126 + ((i * 19) % 24);
      } else if (side === 3) {
        px = 64 + ((i * 7) % 5);
        pz = 143 + ((i * 13) % 62);
      } else {
        px = 87 + ((i * 7) % 14);
        pz = 146 + ((i * 17) % 64);
      }
    } else {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 24 + ((i * 31) % 130);
      px = 76 + Math.cos(a) * r;
      pz = 172 + Math.sin(a) * r;
    }
    if (pz < 44 || pz > 296 || px < -40 || px > 186) continue;
    if (!isClearForCityFlora(px, pz, 0.85)) continue;

    const psc = 0.78 + ((i * 13) % 6) * 0.14;
    const tilt = ((i % 5) - 2) * 0.045;
    tDummy.position.set(px, DEEP_CITY_Y + 3.4 * psc, pz);
    tDummy.rotation.set(tilt, i * 0.9, -tilt * 0.8);
    tDummy.scale.set(psc, psc, psc);
    tDummy.updateMatrix();
    palmStemInst.setMatrixAt(placedPalms, tDummy.matrix);

    tDummy.position.set(px - tilt * 2.2, DEEP_CITY_Y + 6.95 * psc, pz + tilt * 2.2);
    tDummy.rotation.set(0, i * 0.65, 0);
    tDummy.scale.set(psc, psc, psc);
    tDummy.updateMatrix();
    palmCrownInst.setMatrixAt(placedPalms, tDummy.matrix);
    cColor.setHex(treePalette[(placedPalms + 2) % treePalette.length]);
    palmCrownInst.setColorAt(placedPalms, cColor);

    placedPalms++;
  }
  palmStemInst.count = placedPalms;
  palmCrownInst.count = placedPalms;
  palmStemInst.instanceMatrix.needsUpdate = true;
  palmCrownInst.instanceMatrix.needsUpdate = true;
  if (palmCrownInst.instanceColor) palmCrownInst.instanceColor.needsUpdate = true;
  palmStemInst.computeBoundingSphere();
  palmCrownInst.computeBoundingSphere();
  cavernGroup.add(palmStemInst, palmCrownInst);

  // 3. Lush Multi-Card Leafy & Flowering Shrubs (980 instances)
  const bushCount = 980;
  const bushCards: THREE.BufferGeometry[] = [];
  for (let b = 0; b < 5; b++) {
    const card = makeCamberedCard(2.6, 2.2, 0.22);
    card.translate(0, 0.82, 0);
    card.rotateX((b % 2 === 0 ? -0.18 : 0.22));
    card.rotateY((b / 5) * Math.PI);
    bushCards.push(card);
  }
  const bushGeo = track(mergeCavernGeometries(bushCards));
  bushCards.forEach((g) => g.dispose());

  const bushInst = new THREE.InstancedMesh(bushGeo, bushSprayMat, bushCount);
  const bushPalette = [0xffffff, 0xdcfce7, 0xd1fae5, 0xa7f3d0, 0xecfdf5, 0xbef264];

  let placedBushes = 0;
  for (let i = 0; i < 2300 && placedBushes < bushCount; i++) {
    let bx: number;
    let bz: number;
    if (i < 280) {
      const t = i % 6;
      if (t === 0) {
        bx = 60.4 - (i % 4) * 1.4;
        bz = 66 + ((i * 5) % 62);
      } else if (t === 1) {
        bx = 93.2 + (i % 4) * 1.4;
        bz = i % 2 === 0 ? 67 + ((i * 7) % 34) : 126 + ((i * 7) % 24);
      } else if (t === 2) {
        bx = 58 + ((i * 9) % 44);
        bz = 66.8 - (i % 3) * 1.5;
      } else if (t === 3) {
        bx = 68.2 - (i % 3) * 1.4;
        bz = 143 + ((i * 11) % 64);
      } else if (t === 4) {
        bx = 87.6 + (i % 3) * 1.4;
        bz = 146 + ((i * 11) % 64);
      } else {
        bx = 68 + ((i * 5) % 22);
        bz = 205.4 + (i % 3) * 1.4;
      }
    } else {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 16 + Math.sqrt(((i - 280) % 1000) / 1000) * 145;
      bx = 76 + Math.cos(a) * r;
      bz = 166 + Math.sin(a) * r;
    }
    if (bz < 42 || bz > 304 || bx < -46 || bx > 192) continue;
    if (!isClearForCityFlora(bx, bz, 0.25)) continue;

    const bsc = 0.72 + ((i * 17) % 7) * 0.2;
    tDummy.position.set(bx, DEEP_CITY_Y - 0.06, bz);
    tDummy.rotation.set(0, i * 0.75, 0);
    tDummy.scale.set(bsc * 1.15, bsc * 0.92, bsc * 1.15);
    tDummy.updateMatrix();
    bushInst.setMatrixAt(placedBushes, tDummy.matrix);
    cColor.setHex(bushPalette[placedBushes % bushPalette.length]);
    bushInst.setColorAt(placedBushes, cColor);
    placedBushes++;
  }
  bushInst.count = placedBushes;
  bushInst.instanceMatrix.needsUpdate = true;
  if (bushInst.instanceColor) bushInst.instanceColor.needsUpdate = true;
  bushInst.computeBoundingSphere();
  cavernGroup.add(bushInst);

  // 4. Veined Botanical Ground Fern Rosettes (1,350 instances using textured pinnate frond blades!)
  const fernBlades: THREE.BufferGeometry[] = [];
  for (let f = 0; f < 7; f++) {
    const fAng = (f / 7) * Math.PI * 2;
    const blade = new THREE.PlaneGeometry(0.95, 1.95, 1, 3);
    const pos = blade.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pos.count; k++) {
      const vy = pos.getY(k); // -0.975 .. +0.975
      const t = (vy + 0.975) / 1.95;
      const outR = 0.08 + t * 1.48;
      const archY = Math.sin(t * Math.PI * 0.78) * 0.72 - t * t * 0.24;
      pos.setY(k, archY);
      pos.setZ(k, outR);
    }
    pos.needsUpdate = true;
    blade.computeVertexNormals();
    blade.rotateY(fAng);
    fernBlades.push(blade);
  }
  const fernGeo = track(mergeCavernGeometries(fernBlades));
  fernBlades.forEach((g) => g.dispose());

  const fernCount = 1350;
  const fernInst = new THREE.InstancedMesh(fernGeo, palmFrondMat, fernCount);
  const fernPalette = [0xffffff, 0xdcfce7, 0xd1fae5, 0xbef264, 0x99f6e4];

  let placedFerns = 0;
  for (let i = 0; i < 2800 && placedFerns < fernCount; i++) {
    let fx: number;
    let fz: number;
    if (i < 400) {
      const band = i % 5;
      if (band === 0) {
        fx = 60.8 - (i % 5) * 1.1;
        fz = 66 + ((i * 3.1) % 62);
      } else if (band === 1) {
        fx = 93.0 + (i % 5) * 1.1;
        fz = i % 2 === 0 ? 67 + ((i * 4.3) % 34) : 126 + ((i * 4.3) % 24);
      } else if (band === 2) {
        fx = 58 + ((i * 7.3) % 42);
        fz = 67.2 - (i % 4) * 1.1;
      } else if (band === 3) {
        fx = 68.5 - (i % 4) * 1.1;
        fz = 143 + ((i * 6.7) % 64);
      } else {
        fx = 87.3 + (i % 4) * 1.1;
        fz = 146 + ((i * 6.7) % 64);
      }
    } else if (i < 540 && waterfallPools.length > 0) {
      // Lush fern rings directly encircling the waterfall plunge pools!
      const wp = waterfallPools[i % waterfallPools.length];
      const pa = ((i * 1.73) % (Math.PI * 2));
      const pr = wp.r + 0.6 + (i % 4) * 1.3;
      fx = wp.x + Math.cos(pa) * pr;
      fz = wp.z + Math.sin(pa) * pr;
    } else {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 14 + Math.sqrt(((i - 540) % 1100) / 1100) * 145;
      fx = 76 + Math.cos(a) * r;
      fz = 168 + Math.sin(a) * r;
    }
    if (fz < 44 || fz > 300 || fx < -44 || fx > 190) continue;
    if (!isClearForCityFlora(fx, fz, 0.1)) continue;

    const fsc = 0.72 + ((i * 11) % 7) * 0.2;
    tDummy.position.set(fx, DEEP_CITY_Y - 0.04, fz);
    tDummy.rotation.set(0, (i * 1.37) % (Math.PI * 2), 0);
    tDummy.scale.set(fsc, fsc * (0.88 + (i % 3) * 0.22), fsc);
    tDummy.updateMatrix();
    fernInst.setMatrixAt(placedFerns, tDummy.matrix);
    cColor.setHex(fernPalette[placedFerns % fernPalette.length]);
    fernInst.setColorAt(placedFerns, cColor);
    placedFerns++;
  }
  fernInst.count = placedFerns;
  fernInst.instanceMatrix.needsUpdate = true;
  if (fernInst.instanceColor) fernInst.instanceColor.needsUpdate = true;
  fernInst.computeBoundingSphere();
  cavernGroup.add(fernInst);

  // 5. Mossy Riverbank & Waterfall Pool Boulders (180 instances)
  const mossyRockGeo = track(new THREE.DodecahedronGeometry(1.35, 1));
  const mossyRockMat = track(
    new THREE.MeshStandardMaterial({ color: 0x243b32, roughness: 0.92, metalness: 0.04 })
  );
  const mossyRockInst = new THREE.InstancedMesh(mossyRockGeo, mossyRockMat, 180);
  let placedRocks = 0;
  for (let i = 0; i < 260 && placedRocks < 180; i++) {
    let rx: number;
    let rz: number;
    if (i < 96 && waterfallPools.length > 0) {
      const wp = waterfallPools[i % waterfallPools.length];
      const ra = (i * 2.11) % (Math.PI * 2);
      const rr = wp.r - 0.8 + (i % 3) * 1.4;
      rx = wp.x + Math.cos(ra) * rr;
      rz = wp.z + Math.sin(ra) * rr;
    } else {
      const t = ((i - 96) % 84) / 84;
      const pt = riverCurve.getPoint(t);
      const side = i % 2 === 0 ? 1 : -1;
      rx = pt.x + side * (5.8 + (i % 3) * 1.4);
      rz = pt.z + Math.cos(i) * 2.2;
    }
    if (!isClearForCityFlora(rx, rz, 0.2)) continue;
    const rsc = 0.65 + (i % 5) * 0.28;
    tDummy.position.set(rx, DEEP_CITY_Y + 0.15 * rsc, rz);
    tDummy.rotation.set(i * 0.5, i * 1.1, i * 0.3);
    tDummy.scale.set(rsc * 1.3, rsc * 0.68, rsc * 1.15);
    tDummy.updateMatrix();
    mossyRockInst.setMatrixAt(placedRocks++, tDummy.matrix);
  }
  mossyRockInst.count = placedRocks;
  mossyRockInst.instanceMatrix.needsUpdate = true;
  mossyRockInst.computeBoundingSphere();
  cavernGroup.add(mossyRockInst);

  // 6. Bioluminescent Glowing Flora & Mushroom Clusters (340 instances)
  const bioFloraGeo = track(new THREE.SphereGeometry(0.62, 8, 8));
  const bioFloraMat = track(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.88 }));
  const bioCount = 340;
  const bioInst = new THREE.InstancedMesh(bioFloraGeo, bioFloraMat, bioCount);
  const bioPalette = [0x5eead4, 0x2dd4bf, 0x38bdf8, 0x34d399, 0xa7f3d0];

  let placedBio = 0;
  for (let i = 0; i < 900 && placedBio < bioCount; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const r = 15 + ((i * 37) % 135);
    const bx = 76 + Math.cos(a) * r;
    const bz = 168 + Math.sin(a) * r;
    if (bz < 48 || bz > 292 || bx < -38 || bx > 184) continue;
    if (!isClearForCityFlora(bx, bz, 0.2)) continue;

    tDummy.position.set(bx, DEEP_CITY_Y + 0.28, bz);
    tDummy.rotation.set(0, i * 0.6, 0);
    const bsc = 0.5 + (i % 5) * 0.2;
    tDummy.scale.set(bsc, bsc * 0.55, bsc);
    tDummy.updateMatrix();
    bioInst.setMatrixAt(placedBio, tDummy.matrix);
    cColor.setHex(bioPalette[placedBio % bioPalette.length]);
    bioInst.setColorAt(placedBio, cColor);
    placedBio++;
  }
  bioInst.count = placedBio;
  bioInst.instanceMatrix.needsUpdate = true;
  if (bioInst.instanceColor) bioInst.instanceColor.needsUpdate = true;
  bioInst.computeBoundingSphere();
  cavernGroup.add(bioInst);

  // 7. Hanging Leafy Subterranean Vine Curtains descending from cliffs & waterfall rims (far from Hell!)
  const vineGeo = track(new THREE.CylinderGeometry(0.14, 0.04, 1.0, 5));
  const vineMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x15803d,
      emissive: 0x064e3b,
      emissiveIntensity: 0.25,
      roughness: 0.85,
    })
  );
  const vineLeafCardGeo = track(new THREE.PlaneGeometry(3.4, 5.2));
  const vineCount = 84;
  const vineInst = new THREE.InstancedMesh(vineGeo, vineMat, vineCount);
  const vineLeafInst = new THREE.InstancedMesh(vineLeafCardGeo, bushSprayMat, vineCount * 3);
  let placedVines = 0;
  for (let i = 0; i < 110 && placedVines < vineCount; i++) {
    const va = (i / 110) * Math.PI * 2;
    const vr = 104 + (i % 4) * 16;
    const vx = 76 + Math.cos(va) * vr;
    const vz = 176 + Math.sin(va) * vr;
    if (vx > 128 && vz < 185) continue;
    if (Math.hypot(vx - 214, vz - 114) < 95) continue;
    const vLen = 22 + (i % 5) * 6;
    const topY = DEEP_CITY_Y + 32 + (i % 4) * 8;
    tDummy.position.set(vx, topY - vLen * 0.5, vz);
    tDummy.rotation.set(0, 0, Math.sin(i) * 0.04);
    tDummy.scale.set(1.0 + (i % 3) * 0.35, vLen, 1.0 + (i % 3) * 0.35);
    tDummy.updateMatrix();
    vineInst.setMatrixAt(placedVines, tDummy.matrix);

    for (let vl = 0; vl < 3; vl++) {
      tDummy.position.set(vx, topY - 4 - vl * (vLen * 0.3), vz);
      tDummy.rotation.set(Math.PI, va + vl * 1.05, 0);
      tDummy.scale.set(1.0 + (vl % 2) * 0.3, 1.0 + (i % 3) * 0.25, 1.0);
      tDummy.updateMatrix();
      vineLeafInst.setMatrixAt(placedVines * 3 + vl, tDummy.matrix);
    }
    placedVines++;
  }
  vineInst.count = placedVines;
  vineLeafInst.count = placedVines * 3;
  vineInst.instanceMatrix.needsUpdate = true;
  vineLeafInst.instanceMatrix.needsUpdate = true;
  vineInst.computeBoundingSphere();
  vineLeafInst.computeBoundingSphere();
  cavernGroup.add(vineInst, vineLeafInst);

  // Build Skyscrapers
  const foliageTerraceMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x064e3b,
      emissiveIntensity: 0.28,
      roughness: 0.75,
    })
  );
  const ecoGlassDomeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      emissive: 0x0369a1,
      emissiveIntensity: 0.35,
      roughness: 0.12,
      metalness: 0.15,
      transparent: true,
      opacity: 0.72,
    })
  );

  const facadeMaterials: THREE.MeshStandardMaterial[] = ['#22d3ee', '#34d399', '#38bdf8', '#fbbf24'].map(
    (accent, idx) => {
      const tex = track(createEcoFacadeTexture(idx + 1, accent));
      return track(
        new THREE.MeshStandardMaterial({
          map: tex,
          emissiveMap: tex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.45,
          roughness: 0.18,
          metalness: 0.76,
        })
      );
    }
  );

  buildingSpecs.forEach((b, idx) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(b.x, DEEP_CITY_Y, b.z);
    const fMat = facadeMaterials[idx % facadeMaterials.length];
    const glowTrimMat = track(new THREE.MeshBasicMaterial({ color: b.accent }));

    if (b.style === 'dome') {
      const podium = new THREE.Mesh(track(new THREE.CylinderGeometry(b.w * 0.75, b.w * 0.82, 3.2, 12)), titaniumMat);
      podium.position.y = 1.6;
      const dome = new THREE.Mesh(
        track(new THREE.SphereGeometry(b.w * 0.68, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)),
        ecoGlassDomeMat
      );
      dome.position.y = 3.2;
      const spire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.4, 1.5, b.h, 8)), fMat);
      spire.position.y = b.h * 0.5;
      const halo = new THREE.Mesh(track(new THREE.TorusGeometry(b.w * 0.45, 0.22, 8, 24)), glowTrimMat);
      halo.rotation.x = Math.PI * 0.5;
      halo.position.y = b.h * 0.72;
      bGroup.add(podium, dome, spire, halo);
    } else if (b.style === 'twisted') {
      const segs = 4;
      const segH = b.h / segs;
      for (let s = 0; s < segs; s++) {
        const taper = 1 - s * 0.13;
        const block = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * taper, segH - 0.6, b.d * taper)), fMat);
        block.position.y = s * segH + segH * 0.5;
        block.rotation.y = s * 0.24;
        bGroup.add(block);

        const slab = new THREE.Mesh(
          track(new THREE.BoxGeometry(b.w * taper * 1.08, 0.6, b.d * taper * 1.08)),
          titaniumMat
        );
        slab.position.y = (s + 1) * segH - 0.2;
        slab.rotation.y = s * 0.24;
        bGroup.add(slab);

        if (s > 0 && s < segs) {
          const greenRing = new THREE.Mesh(
            track(new THREE.BoxGeometry(b.w * taper * 1.12, 0.45, b.d * taper * 1.12)),
            foliageTerraceMat
          );
          greenRing.position.y = s * segH + 0.38;
          greenRing.rotation.y = s * 0.24;
          bGroup.add(greenRing);
        }
      }
      const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.35, 13, 8)), titaniumMat);
      mast.position.y = b.h + 6.5;
      const beacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.55, 8, 8)), glowTrimMat);
      beacon.position.y = b.h + 13.0;
      bGroup.add(mast, beacon);
    } else if (b.style === 'twin') {
      [-b.w * 0.34, b.w * 0.34].forEach((ox, tIdx) => {
        const th = b.h * (tIdx === 0 ? 1.0 : 0.88);
        const tower = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * 0.44, th, b.d * 0.72)), fMat);
        tower.position.set(ox, th * 0.5, 0);
        const crown = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * 0.48, 0.85, b.d * 0.76)), titaniumMat);
        crown.position.set(ox, th + 0.42, 0);
        const rim = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * 0.5, 0.32, b.d * 0.78)), glowTrimMat);
        rim.position.set(ox, th + 0.95, 0);
        bGroup.add(tower, crown, rim);
      });
      [0.42, 0.72].forEach((frac) => {
        const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * 0.75, 1.6, b.d * 0.38)), titaniumMat);
        bridge.position.y = b.h * frac;
        const bridgeGlow = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * 0.72, 0.32, b.d * 0.42)), glowTrimMat);
        bridgeGlow.position.y = b.h * frac - 0.55;
        bGroup.add(bridge, bridgeGlow);
      });
    } else {
      const base = new THREE.Mesh(track(new THREE.BoxGeometry(b.w, b.h * 0.45, b.d)), fMat);
      base.position.y = b.h * 0.225;
      const mid = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * 0.78, b.h * 0.35, b.d * 0.78)), fMat);
      mid.position.y = b.h * 0.45 + b.h * 0.175;
      const top = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * 0.52, b.h * 0.22, b.d * 0.52)), fMat);
      top.position.y = b.h * 0.8 + b.h * 0.11;
      const gardenDeck = new THREE.Mesh(
        track(new THREE.BoxGeometry(b.w * 0.92, 0.75, b.d * 0.92)),
        foliageTerraceMat
      );
      gardenDeck.position.y = b.h * 0.45 + 0.38;
      const fin = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, b.h * 1.06, b.d * 0.28)), titaniumMat);
      fin.position.set(0, b.h * 0.53, 0);
      const glowRing = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * 0.56, 0.42, b.d * 0.56)), glowTrimMat);
      glowRing.position.y = b.h * 1.01;
      bGroup.add(base, mid, top, gardenDeck, fin, glowRing);
    }

    cavernGroup.add(bGroup);
  });

  // Elevated Skybridges beneath the cloud veil (y = -112 .. -138)
  [
    { x1: 52, z1: 176, x2: 104, z2: 176, y: -124 },
    { x1: 78, z1: 224, x2: 114, z2: 222, y: -112 },
    { x1: 52, z1: 176, x2: 78, z2: 224, y: -136 },
  ].forEach((sb) => {
    const dx = sb.x2 - sb.x1;
    const dz = sb.z2 - sb.z1;
    const len = Math.hypot(dx, dz);
    const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 1.5, len)), titaniumMat);
    bridge.position.set((sb.x1 + sb.x2) * 0.5, sb.y, (sb.z1 + sb.z2) * 0.5);
    bridge.rotation.y = Math.atan2(dx, dz);
    const strip = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.55, 0.28, len * 0.96)),
      track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
    );
    strip.position.copy(bridge.position);
    strip.position.y -= 0.55;
    strip.rotation.y = bridge.rotation.y;
    cavernGroup.add(bridge, strip);
  });

  // =========================================================================
  // G2. THREE ENTERABLE BUILDINGS AT DEEP_CITY_Y = -232.0
  // =========================================================================

  // --- BUILDING 1 (West side of Plaza: x = 46..63, z = 84..102): LABO CONTENEURS LINUX & WINDOWS ---
  const b1Group = new THREE.Group();
  const b1Floor = new THREE.Mesh(track(new THREE.BoxGeometry(17.2, 0.36, 18.2)), plazaSlabMat);
  b1Floor.position.set(54.5, DEEP_CITY_Y - 0.14, 93.0);
  const b1Ceil = new THREE.Mesh(track(new THREE.BoxGeometry(17.4, 0.45, 18.4)), titaniumMat);
  b1Ceil.position.set(54.5, DEEP_CITY_Y + 5.2, 93.0);
  const b1WallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 5.2, 18.0)), facadeMaterials[0]);
  b1WallW.position.set(46.0, DEEP_CITY_Y + 2.6, 93.0);
  const b1WallN = new THREE.Mesh(track(new THREE.BoxGeometry(17.0, 5.2, 0.5)), facadeMaterials[0]);
  b1WallN.position.set(54.5, DEEP_CITY_Y + 2.6, 84.0);
  const b1WallS = new THREE.Mesh(track(new THREE.BoxGeometry(17.0, 5.2, 0.5)), facadeMaterials[0]);
  b1WallS.position.set(54.5, DEEP_CITY_Y + 2.6, 102.0);
  // East wall split around open doorway z = 91.2..94.8
  const b1WallEN = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 5.2, 7.2)), facadeMaterials[0]);
  b1WallEN.position.set(62.8, DEEP_CITY_Y + 2.6, 87.6);
  const b1WallES = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 5.2, 7.2)), facadeMaterials[0]);
  b1WallES.position.set(62.8, DEEP_CITY_Y + 2.6, 98.4);
  const b1DoorLintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 1.5, 3.8)), titaniumMat);
  b1DoorLintel.position.set(62.8, DEEP_CITY_Y + 4.45, 93.0);
  b1Group.add(b1Floor, b1Ceil, b1WallW, b1WallN, b1WallS, b1WallEN, b1WallES, b1DoorLintel);

  // Sign over Building 1 entrance
  const b1SignTex = track(
    createSignCanvasTexture(
      '🐳 LABO CONTENEURS · OS',
      'Linux & Windows · Accès Pluton',
      '#2dd4bf',
      '#061c24',
      'Entrez pour lancer le module'
    )
  );
  const b1Sign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.4, 1.45)),
    track(new THREE.MeshBasicMaterial({ map: b1SignTex }))
  );
  b1Sign.position.set(63.16, DEEP_CITY_Y + 4.45, 93.0);
  b1Sign.rotation.y = Math.PI * 0.5;
  b1Group.add(b1Sign);

  // Decorative stacked mini-containers inside Building 1 (Linux Cyan/Amber & Windows Sky Blue)
  const dockerBlueMat = track(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4, metalness: 0.5 }));
  const linuxAmberMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.45 }));
  const winTealMat = track(new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.4, metalness: 0.5 }));
  [
    { x: 49.0, y: 0.85, z: 87.2, mat: dockerBlueMat },
    { x: 52.8, y: 0.85, z: 87.2, mat: linuxAmberMat },
    { x: 50.8, y: 2.55, z: 87.2, mat: winTealMat },
    { x: 49.2, y: 0.85, z: 98.8, mat: linuxAmberMat },
    { x: 53.0, y: 0.85, z: 98.8, mat: dockerBlueMat },
  ].forEach((c) => {
    const box = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 1.6, 2.0)), c.mat);
    box.position.set(c.x, DEEP_CITY_Y + c.y, c.z);
    b1Group.add(box);
  });

  // Interactive Terminal Console inside Building 1 (x = 49.5, z = 93.0)
  const b1TermPedestal = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 1.15, 3.2)), titaniumMat);
  b1TermPedestal.position.set(49.5, DEEP_CITY_Y + 0.58, 93.0);
  const b1TermTex = track(
    createSignCanvasTexture(
      'CONTENEURS LINUX & WINDOWS',
      'Namespaces · cgroups · Hyper-V · WSL 2',
      '#22d3ee',
      '#08131d',
      '[E] Ouvrir le Labo & Lien Pluton'
    )
  );
  const b1TermScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.8, 1.5)),
    track(new THREE.MeshBasicMaterial({ map: b1TermTex }))
  );
  b1TermScreen.position.set(49.5, DEEP_CITY_Y + 2.25, 93.0);
  b1TermScreen.rotation.y = Math.PI * 0.5;
  const b1TermHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.6, 3.2, 3.6)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  b1TermHit.position.set(49.8, DEEP_CITY_Y + 1.6, 93.0);
  b1TermHit.userData = { interactKind: 'city_containers_terminal' };
  const b1Light = new THREE.PointLight(0x2dd4bf, 18, 22, 1.4);
  b1Light.position.set(54.5, DEEP_CITY_Y + 4.1, 93.0);
  b1Group.add(b1TermPedestal, b1TermScreen, b1TermHit, b1Light);
  interactiveHits.push(b1TermHit);
  cavernGroup.add(b1Group);

  // --- BUILDING 3 (South-West off Boulevard: x = 56..70, z = 130..142): PAVILLON RETOUR BIBLIOTHÈQUE ---
  const b3Group = new THREE.Group();
  const b3Floor = new THREE.Mesh(track(new THREE.BoxGeometry(14.2, 0.36, 12.2)), darkStoneMat);
  b3Floor.position.set(63.0, DEEP_CITY_Y - 0.14, 136.0);
  const b3Ceil = new THREE.Mesh(track(new THREE.BoxGeometry(14.4, 0.45, 12.4)), obsidianMat);
  b3Ceil.position.set(63.0, DEEP_CITY_Y + 4.8, 136.0);
  const b3WallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 4.8, 12.2)), facadeMaterials[3]);
  b3WallW.position.set(56.0, DEEP_CITY_Y + 2.4, 136.0);
  const b3WallN = new THREE.Mesh(track(new THREE.BoxGeometry(14.0, 4.8, 0.5)), facadeMaterials[3]);
  b3WallN.position.set(63.0, DEEP_CITY_Y + 2.4, 130.0);
  const b3WallS = new THREE.Mesh(track(new THREE.BoxGeometry(14.0, 4.8, 0.5)), facadeMaterials[3]);
  b3WallS.position.set(63.0, DEEP_CITY_Y + 2.4, 142.0);
  // East wall split around doorway z = 134.2..137.8
  const b3WallEN = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 4.8, 4.2)), facadeMaterials[3]);
  b3WallEN.position.set(70.0, DEEP_CITY_Y + 2.4, 132.1);
  const b3WallES = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 4.8, 4.2)), facadeMaterials[3]);
  b3WallES.position.set(70.0, DEEP_CITY_Y + 2.4, 139.9);
  const b3Lintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 1.4, 3.8)), oakMat);
  b3Lintel.position.set(70.0, DEEP_CITY_Y + 4.1, 136.0);
  b3Group.add(b3Floor, b3Ceil, b3WallW, b3WallN, b3WallS, b3WallEN, b3WallES, b3Lintel);

  const b3SignTex = track(
    createSignCanvasTexture(
      '📚 RETOUR BIBLIOTHÈQUE',
      'Portail Direct · Archives de Paris',
      '#fbbf24',
      '#1e1409',
      'Entre pour remonter à la Bibliothèque'
    )
  );
  const b3Sign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.2, 1.35)),
    track(new THREE.MeshBasicMaterial({ map: b3SignTex }))
  );
  b3Sign.position.set(70.32, DEEP_CITY_Y + 4.1, 136.0);
  b3Sign.rotation.y = Math.PI * 0.5;
  b3Group.add(b3Sign);

  // Decorative Oak Bookshelf Arch + Glowing Return Portal inside Building 3 (x = 59.5, z = 136.0)
  [-4.2, 4.2].forEach((oz) => {
    const shelf = new THREE.Mesh(track(new THREE.BoxGeometry(3.5, 3.6, 0.8)), oakMat);
    shelf.position.set(61.5, DEEP_CITY_Y + 1.8, 136.0 + oz);
    b3Group.add(shelf);
  });
  const libPortalRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.55, 0.14, 10, 28)),
    goldMat
  );
  libPortalRing.rotation.y = Math.PI * 0.5;
  libPortalRing.position.set(59.2, DEEP_CITY_Y + 1.85, 136.0);
  const libPortalDisk = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.45, 24)),
    track(
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
    )
  );
  libPortalDisk.rotation.y = Math.PI * 0.5;
  libPortalDisk.position.set(59.2, DEEP_CITY_Y + 1.85, 136.0);
  const b3PortalHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.4, 3.4, 3.2)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  b3PortalHit.position.set(59.6, DEEP_CITY_Y + 1.7, 136.0);
  b3PortalHit.userData = { interactKind: 'city_return_library' };
  const b3Light = new THREE.PointLight(0xfbbf24, 16, 18, 1.4);
  b3Light.position.set(62.5, DEEP_CITY_Y + 3.8, 136.0);
  b3Group.add(libPortalRing, libPortalDisk, b3PortalHit, b3Light);
  interactiveHits.push(b3PortalHit);
  cavernGroup.add(b3Group);

  // --- BUILDING 2 (East side of Plaza: x = 91.5 .. 162.5, z = 114.0): ---
  //     PAVILLON DES OMBRES → LONG SKELETON CORRIDOR (62m!) → HELL GLASS BAY WINDOW!
  const b2Group = new THREE.Group();
  const hellCorridorLights: THREE.PointLight[] = [];
  const hellCorridorFlames: THREE.Mesh[] = [];
  const hellPanoramaLights: THREE.PointLight[] = [];

  // Discreet, utterly ordinary neutral grey-slate office building at x = 91.5..103.5, z = 104.5..123.5 (NO sign, NO neon, NO rocks!)
  const ordCanvas = document.createElement('canvas');
  ordCanvas.width = 256;
  ordCanvas.height = 512;
  const ordCtx = ordCanvas.getContext('2d')!;
  ordCtx.fillStyle = '#333b48';
  ordCtx.fillRect(0, 0, 256, 512);
  for (let row = 0; row < 10; row++) {
    const wy = 24 + row * 48;
    ordCtx.fillStyle = '#28303b';
    ordCtx.fillRect(0, wy - 6, 256, 4);
    for (let col = 0; col < 4; col++) {
      const wx = 18 + col * 58;
      ordCtx.fillStyle = (row + col) % 3 === 0 ? '#242e3b' : '#1b232e';
      ordCtx.fillRect(wx, wy, 42, 26);
      ordCtx.strokeStyle = '#475261';
      ordCtx.lineWidth = 2;
      ordCtx.strokeRect(wx, wy, 42, 26);
    }
  }
  const ordFacadeTex = track(new THREE.CanvasTexture(ordCanvas));
  ordFacadeTex.colorSpace = THREE.SRGBColorSpace;
  ordFacadeTex.wrapS = THREE.RepeatWrapping;
  ordFacadeTex.wrapT = THREE.RepeatWrapping;
  ordFacadeTex.repeat.set(2, 2);

  const ordinaryFacadeMat = track(
    new THREE.MeshStandardMaterial({
      map: ordFacadeTex,
      roughness: 0.84,
      metalness: 0.08,
    })
  );
  const ordinaryConcreteMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b4350, roughness: 0.88, metalness: 0.06 })
  );
  const ordinaryTrimMat = track(
    new THREE.MeshStandardMaterial({ color: 0x222831, roughness: 0.65, metalness: 0.35 })
  );

  // Building shell (6 floors, 24 m tall) spanning x = 91.5..103.5, z = 104.5..123.5
  const b2FaceN = new THREE.Mesh(track(new THREE.BoxGeometry(12.0, 24.0, 7.6)), ordinaryFacadeMat);
  b2FaceN.position.set(97.5, DEEP_CITY_Y + 12.0, 108.3);
  const b2FaceS = new THREE.Mesh(track(new THREE.BoxGeometry(12.0, 24.0, 7.6)), ordinaryFacadeMat);
  b2FaceS.position.set(97.5, DEEP_CITY_Y + 12.0, 119.7);
  const b2FaceUpper = new THREE.Mesh(track(new THREE.BoxGeometry(12.0, 20.4, 3.8)), ordinaryFacadeMat);
  b2FaceUpper.position.set(97.5, DEEP_CITY_Y + 13.8, 114.0);
  const b2RoofParapet = new THREE.Mesh(track(new THREE.BoxGeometry(12.4, 0.7, 19.4)), ordinaryConcreteMat);
  b2RoofParapet.position.set(97.5, DEEP_CITY_Y + 24.35, 114.0);
  const b2HvacUnit = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 1.4, 4.4)), ordinaryTrimMat);
  b2HvacUnit.position.set(98.2, DEEP_CITY_Y + 25.3, 111.2);
  b2Group.add(b2FaceN, b2FaceS, b2FaceUpper, b2RoofParapet, b2HvacUnit);

  // Plain neutral architectural doorway recess facing Plaza at x = 91.5, z = 112.1..115.9 (no signs or bright lights)
  const b2Awning = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.22, 4.6)), ordinaryTrimMat);
  b2Awning.position.set(91.05, DEEP_CITY_Y + 3.62, 114.0);
  const b2JambN = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 3.6, 0.24)), ordinaryTrimMat);
  b2JambN.position.set(91.45, DEEP_CITY_Y + 1.8, 112.12);
  const b2JambS = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 3.6, 0.24)), ordinaryTrimMat);
  b2JambS.position.set(91.45, DEEP_CITY_Y + 1.8, 115.88);
  const b2Step = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.1, 4.2)), ordinaryConcreteMat);
  b2Step.position.set(91.2, DEEP_CITY_Y + 0.03, 114.0);
  b2Group.add(b2Awning, b2JambN, b2JambS, b2Step);

  // Front vestibule of the pitch-black corridor inside Building 2 shell (x = 91.5 .. 103.5)
  const b2RearGroup = new THREE.Group();
  b2RearGroup.visible = false;

  const hcVoidMat = track(new THREE.MeshBasicMaterial({ color: 0x000000 }));
  const hcDarkMat = track(
    new THREE.MeshStandardMaterial({ color: 0x030305, roughness: 1.0, metalness: 0.0 })
  );
  const hcFrontFloor = new THREE.Mesh(track(new THREE.BoxGeometry(12.0, 0.4, 5.4)), hcVoidMat);
  hcFrontFloor.position.set(97.5, DEEP_CITY_Y - 0.18, 114.0);
  const hcFrontCeil = new THREE.Mesh(track(new THREE.BoxGeometry(12.0, 0.5, 5.6)), hcVoidMat);
  hcFrontCeil.position.set(97.5, DEEP_CITY_Y + 3.85, 114.0);
  const hcFrontWallN = new THREE.Mesh(track(new THREE.BoxGeometry(12.0, 4.0, 0.5)), hcVoidMat);
  hcFrontWallN.position.set(97.5, DEEP_CITY_Y + 1.8, 111.35);
  const hcFrontWallS = new THREE.Mesh(track(new THREE.BoxGeometry(12.0, 4.0, 0.5)), hcVoidMat);
  hcFrontWallS.position.set(97.5, DEEP_CITY_Y + 1.8, 116.65);
  const b2DoorBlind = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 4.0, 5.2)), hcVoidMat);
  b2DoorBlind.position.set(103.4, DEEP_CITY_Y + 1.8, 114.0);
  b2Group.add(hcFrontFloor, hcFrontCeil, hcFrontWallN, hcFrontWallS, b2DoorBlind);

  // Rear portion of the pitch-black corridor (x = 103.5 .. 153.5, hidden when outside Building 2!)
  const hcRearLen = 50.0;
  const hcRearMidX = 103.5 + hcRearLen * 0.5;
  const hcFloor = new THREE.Mesh(track(new THREE.BoxGeometry(hcRearLen, 0.4, 5.4)), hcDarkMat);
  hcFloor.position.set(hcRearMidX, DEEP_CITY_Y - 0.18, 114.0);
  const hcCeil = new THREE.Mesh(track(new THREE.BoxGeometry(hcRearLen, 0.5, 5.6)), hcDarkMat);
  hcCeil.position.set(hcRearMidX, DEEP_CITY_Y + 3.85, 114.0);
  const hcWallN = new THREE.Mesh(track(new THREE.BoxGeometry(hcRearLen, 4.0, 0.5)), hcDarkMat);
  hcWallN.position.set(hcRearMidX, DEEP_CITY_Y + 1.8, 111.35);
  const hcWallS = new THREE.Mesh(track(new THREE.BoxGeometry(hcRearLen, 4.0, 0.5)), hcDarkMat);
  hcWallS.position.set(hcRearMidX, DEEP_CITY_Y + 1.8, 116.65);
  b2RearGroup.add(hcFloor, hcCeil, hcWallN, hcWallS);

  // Ribbed arches, cobwebs & ONLY a few scattered teddy bear skeletons in total darkness (ZERO corridor lights!)
  const boneMat = track(new THREE.MeshStandardMaterial({ color: 0xe7dec8, roughness: 0.72, metalness: 0.05 }));
  const boneEyeDarkMat = track(new THREE.MeshBasicMaterial({ color: 0x090507 }));
  const crimsonEmberMat = track(new THREE.MeshBasicMaterial({ color: 0xef4444 }));

  const buildTeddyBearSkeleton = (sx: number, sz: number, rotY: number, slumped: boolean) => {
    const sk = new THREE.Group();
    sk.position.set(sx, DEEP_CITY_Y, sz);
    sk.rotation.y = rotY;

    // Spine & Pelvis
    const pelvis = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.14, 0.22)), boneMat);
    pelvis.position.set(0, 0.14, 0);
    const spine = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.055, 0.48, 6)), boneMat);
    spine.position.set(0, 0.4, -0.05);
    sk.add(pelvis, spine);

    // 4 curved-looking bone rib rings
    for (let r = 0; r < 4; r++) {
      const rib = new THREE.Mesh(track(new THREE.TorusGeometry(0.16 - r * 0.012, 0.02, 5, 10)), boneMat);
      rib.rotation.x = Math.PI * 0.5;
      rib.scale.set(1.2, 0.8, 1);
      rib.position.set(0, 0.34 + r * 0.085, 0);
      sk.add(rib);
    }

    // Bear Bone Skull (Round cranium + 2 round bony bear ear rings + snout socket + glowing red pin-eyes!)
    const skull = new THREE.Group();
    skull.position.set(0, 0.78, slumped ? 0.06 : 0);
    skull.rotation.x = slumped ? 0.28 : 0.1;
    const cranium = new THREE.Mesh(track(new THREE.SphereGeometry(0.21, 10, 8)), boneMat);
    const snoutBone = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.14, 8)), boneMat);
    snoutBone.rotation.x = Math.PI * 0.5;
    snoutBone.position.set(0, -0.04, 0.17);
    const noseHole = new THREE.Mesh(track(new THREE.SphereGeometry(0.032, 6, 6)), boneEyeDarkMat);
    noseHole.position.set(0, -0.02, 0.24);
    skull.add(cranium, snoutBone, noseHole);

    [-0.17, 0.17].forEach((ex) => {
      const earRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.075, 0.022, 6, 12)), boneMat);
      earRing.position.set(ex, 0.19, 0);
      skull.add(earRing);

      const eyeHole = new THREE.Mesh(track(new THREE.SphereGeometry(0.044, 6, 6)), boneEyeDarkMat);
      eyeHole.position.set(ex * 0.46, 0.04, 0.18);
      const redEyePin = new THREE.Mesh(track(new THREE.SphereGeometry(0.02, 6, 6)), crimsonEmberMat);
      redEyePin.position.set(ex * 0.46, 0.04, 0.214);
      skull.add(eyeHole, redEyePin);
    });
    sk.add(skull);

    // Skeletal bear arms & legs splayed on floor
    [-0.2, 0.2].forEach((ax) => {
      const armBone = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.025, 0.38, 6)), boneMat);
      armBone.position.set(ax * 1.15, 0.34, 0.12);
      armBone.rotation.set(0.7, 0, ax > 0 ? -0.35 : 0.35);

      const legBone = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.03, 0.42, 6)), boneMat);
      legBone.position.set(ax, 0.08, 0.24);
      legBone.rotation.set(Math.PI * 0.46, ax > 0 ? -0.35 : 0.35, 0);
      sk.add(armBone, legBone);
    });

    b2RearGroup.add(sk);
  };

  for (let x = 94.0; x <= 152.0; x += 4.2) {
    const targetParent = x < 103.5 ? b2Group : b2RearGroup;
    const rib = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.34, 4.9)), hcDarkMat);
    rib.position.set(x, DEEP_CITY_Y + 3.55, 114.0);
    targetParent.add(rib);

    [111.75, 116.25].forEach((pz) => {
      const pil = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 3.6, 0.28)), hcDarkMat);
      pil.position.set(x, DEEP_CITY_Y + 1.8, pz);
      targetParent.add(pil);
    });

    addCobwebCluster(targetParent, track, x, DEEP_CITY_Y + 3.3, 111.8, 1.1, 0.2);
    addCobwebCluster(targetParent, track, x, DEEP_CITY_Y + 3.3, 116.2, 1.1, -2.9);
  }

  // Just 4 scattered teddy bear skeletons along the pitch-dark corridor
  (
    [
      [111.0, 112.15, 0.42, true],
      [124.5, 115.85, Math.PI - 0.38, false],
      [137.5, 112.2, 0.3, true],
      [147.8, 115.8, Math.PI - 0.45, true],
    ] as [number, number, number, boolean][]
  ).forEach(([sx, sz, rot, slumped]) => {
    buildTeddyBearSkeleton(sx, sz, rot, slumped);
  });

  // Dynamic Hell Door Clue Plaque inside the Skeleton Corridor (x = 149.2, z = 111.7)
  const hellClueCanvas = document.createElement('canvas');
  hellClueCanvas.width = 512;
  hellClueCanvas.height = 192;
  const hellClueCtx = hellClueCanvas.getContext('2d')!;
  const hellClueTex = track(new THREE.CanvasTexture(hellClueCanvas));
  hellClueTex.colorSpace = THREE.SRGBColorSpace;

  const updateHellCluePlaque = (lock: PortLockDef) => {
    hellClueCtx.fillStyle = '#180609';
    hellClueCtx.fillRect(0, 0, 512, 192);
    hellClueCtx.strokeStyle = '#ef4444';
    hellClueCtx.lineWidth = 6;
    hellClueCtx.strokeRect(8, 8, 496, 176);

    hellClueCtx.fillStyle = '#f87171';
    hellClueCtx.font = 'bold 21px monospace';
    hellClueCtx.textAlign = 'center';
    hellClueCtx.fillText('🔥 SERRURE DES ABÎMES · PORT IT', 256, 48);

    hellClueCtx.fillStyle = '#fef2f2';
    hellClueCtx.font = 'bold 18px sans-serif';
    hellClueCtx.fillText(lock.engraving, 256, 102);

    hellClueCtx.fillStyle = '#fca5a5';
    hellClueCtx.font = '15px sans-serif';
    hellClueCtx.fillText('Trouve le numéro de port à 4 chiffres sur le digicode !', 256, 148);
    hellClueCtx.textAlign = 'left';
    hellClueTex.needsUpdate = true;
  };

  const hellClueSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.6, 0.96)),
    track(new THREE.MeshBasicMaterial({ map: hellClueTex }))
  );
  hellClueSign.position.set(149.2, DEEP_CITY_Y + 2.05, 111.68);
  b2RearGroup.add(hellClueSign);

  // Heavy Iron Port-Locked Door at the end of the Skeleton Corridor (x = 153.2, z = 114.0)
  const hdBulkN = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 4.0, 1.35)), obsidianMat);
  hdBulkN.position.set(153.2, DEEP_CITY_Y + 2.0, 112.1);
  const hdBulkS = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 4.0, 1.35)), obsidianMat);
  hdBulkS.position.set(153.2, DEEP_CITY_Y + 2.0, 115.9);
  const hdLintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.85, 2.6)), obsidianMat);
  hdLintel.position.set(153.2, DEEP_CITY_Y + 3.55, 114.0);
  b2RearGroup.add(hdBulkN, hdBulkS, hdLintel);

  const hellDoorGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.85,
    })
  );

  const hellDoorLeftPivot = new THREE.Group();
  hellDoorLeftPivot.position.set(153.2, DEEP_CITY_Y, 112.85);
  const hdLeafL = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 3.1, 1.15)), ancientSteelMat);
  hdLeafL.position.set(0, 1.55, 0.575);
  const hdGlowL = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.14, 0.9)), hellDoorGlowMat);
  hdGlowL.position.set(0, 1.75, 0.575);
  hellDoorLeftPivot.add(hdLeafL, hdGlowL);

  const hellDoorRightPivot = new THREE.Group();
  hellDoorRightPivot.position.set(153.2, DEEP_CITY_Y, 115.15);
  const hdLeafR = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 3.1, 1.15)), ancientSteelMat);
  hdLeafR.position.set(0, 1.55, -0.575);
  const hdGlowR = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.14, 0.9)), hellDoorGlowMat);
  hdGlowR.position.set(0, 1.75, -0.575);
  hellDoorRightPivot.add(hdLeafR, hdGlowR);
  b2RearGroup.add(hellDoorLeftPivot, hellDoorRightPivot);

  const hellDoorHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.8, 3.4, 2.8)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  hellDoorHit.position.set(152.6, DEEP_CITY_Y + 1.6, 114.0);
  hellDoorHit.userData = { interactKind: 'hell_corridor_door' };
  b2RearGroup.add(hellDoorHit);
  interactiveHits.push(hellDoorHit);

  // Hell Observation Chamber behind the Door (x = 153.2 .. 162.5, z = 108.5..119.5)
  const obsFloor = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 0.4, 11.4)), obsidianMat);
  obsFloor.position.set(157.8, DEEP_CITY_Y - 0.18, 114.0);
  const obsCeil = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 0.5, 11.4)), obsidianMat);
  obsCeil.position.set(157.8, DEEP_CITY_Y + 5.4, 114.0);
  const obsWallN = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 5.6, 0.5)), obsidianMat);
  obsWallN.position.set(157.8, DEEP_CITY_Y + 2.7, 108.4);
  const obsWallS = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 5.6, 0.5)), obsidianMat);
  obsWallS.position.set(157.8, DEEP_CITY_Y + 2.7, 119.6);
  const obsWallWN = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 5.6, 4.4)), obsidianMat);
  obsWallWN.position.set(153.2, DEEP_CITY_Y + 2.7, 110.6);
  const obsWallWS = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 5.6, 4.4)), obsidianMat);
  obsWallWS.position.set(153.2, DEEP_CITY_Y + 2.7, 117.4);
  b2RearGroup.add(obsFloor, obsCeil, obsWallN, obsWallS, obsWallWN, obsWallWS);

  // Immense Panoramic Glass Bay Window at x = 162.4 (11 m wide × 5.2 m tall!)
  const bayGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffedd5,
      emissive: 0x7c2d12,
      emissiveIntensity: 0.16,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.22,
    })
  );
  const bayGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 5.0, 10.8)), bayGlassMat);
  bayGlass.position.set(162.4, DEEP_CITY_Y + 2.6, 114.0);
  b2RearGroup.add(bayGlass);

  // Interactive Devil Quote Hitbox across the Panoramic Glass Bay Window
  const bayDevilHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.2, 4.4, 8.2)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  bayDevilHit.position.set(161.6, DEEP_CITY_Y + 2.3, 114.0);
  bayDevilHit.userData = { interactKind: 'hell_devil_quote' };
  b2RearGroup.add(bayDevilHit);
  interactiveHits.push(bayDevilHit);

  // Steel mullions framing the immense Hell Glass Bay Window
  [-5.3, -1.8, 1.8, 5.3].forEach((mz) => {
    const mullion = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 5.2, 0.16)), ancientSteelMat);
    mullion.position.set(162.4, DEEP_CITY_Y + 2.6, 114.0 + mz);
    b2RearGroup.add(mullion);
  });
  [0.2, 5.1].forEach((my) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.24, 11.0)), ancientSteelMat);
    rail.position.set(162.4, DEEP_CITY_Y + my, 114.0);
    b2RearGroup.add(rail);
  });

  // Interactive Apocalyptic Chaos Console Pedestal inside the Observation Bay (x = 160.8, z = 117.4)
  const chaosPedBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 1.05, 1.15)), obsidianMat);
  chaosPedBase.position.set(160.8, DEEP_CITY_Y + 0.52, 117.4);
  const chaosConsoleTex = track(
    createSignCanvasTexture(
      '⚡ CHAOS APOCALYPTIQUE',
      'Surcharge Magma · Éclairs · Fureur',
      '#f97316',
      '#1a0505',
      '[E] ou Clic : Activer / Couper'
    )
  );
  const chaosConsoleSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.05, 0.44)),
    track(new THREE.MeshBasicMaterial({ map: chaosConsoleTex }))
  );
  chaosConsoleSign.position.set(160.28, DEEP_CITY_Y + 0.92, 117.4);
  chaosConsoleSign.rotation.y = -Math.PI * 0.5;

  const hellChaosLever = new THREE.Group();
  hellChaosLever.position.set(160.8, DEEP_CITY_Y + 1.06, 117.4);
  const leverArm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.038, 0.48, 8)), ironMat);
  leverArm.position.y = 0.22;
  const hellChaosSwitchMat = track(new THREE.MeshBasicMaterial({ color: 0xf97316 }));
  const leverKnob = new THREE.Mesh(track(new THREE.SphereGeometry(0.08, 10, 10)), hellChaosSwitchMat);
  leverKnob.position.y = 0.46;
  hellChaosLever.add(leverArm, leverKnob);
  hellChaosLever.rotation.z = 0.45;

  const hellChaosSwitchLight = new THREE.PointLight(0xf97316, 2.4, 5.5, 1.8);
  hellChaosSwitchLight.position.set(160.6, DEEP_CITY_Y + 1.7, 117.4);

  const chaosSwitchHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.4, 2.0, 1.6)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  chaosSwitchHit.position.set(160.8, DEEP_CITY_Y + 1.0, 117.4);
  chaosSwitchHit.userData = { interactKind: 'hell_chaos_toggle' };
  b2RearGroup.add(chaosPedBase, chaosConsoleSign, hellChaosLever, hellChaosSwitchLight, chaosSwitchHit);
  interactiveHits.push(chaosSwitchHit);

  // =========================================================================
  // G3. L'ENFER VOLCANIC MOUNTAIN LANDSCAPE & APOCALYPTIC CHAOS (x = 164..290)
  // =========================================================================
  const hellGroup = new THREE.Group();
  hellGroup.visible = false;

  // Animated GLSL Boiling Cracked-Magma Sea Shader (ZERO trees anywhere near Hell!)
  const hellLavaMat = track(
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uChaos: { value: 1 } },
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
        uniform float uChaos;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                     mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        void main() {
          float t = uTime * (0.45 + uChaos * 0.9);
          vec2 p = vUv * vec2(14.0, 12.0);
          float n1 = noise(p + vec2(t * 0.35, -t * 0.25));
          float n2 = noise(p * 2.2 - vec2(t * 0.6, t * 0.45));
          float magma = n1 * 0.6 + n2 * 0.4;
          float crack = smoothstep(0.32 - uChaos * 0.14, 0.72, magma);
          float boil = sin(magma * 18.0 - t * 3.5) * 0.5 + 0.5;
          vec3 crustCol = vec3(0.11, 0.02, 0.02);
          vec3 lavaRed = vec3(0.92, 0.12, 0.03);
          vec3 lavaOrange = vec3(1.0, 0.46, 0.05);
          vec3 lavaWhite = vec3(1.0, 0.94, 0.56);
          vec3 col = mix(crustCol, lavaRed, crack);
          col = mix(col, lavaOrange, smoothstep(0.45, 0.85, crack + boil * 0.28 * uChaos));
          col = mix(col, lavaWhite, smoothstep(0.84, 1.0, crack + boil * 0.32 * uChaos) * (0.35 + uChaos * 0.65));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  const lavaSea = new THREE.Mesh(track(new THREE.PlaneGeometry(132, 134)), hellLavaMat);
  lavaSea.rotation.x = -Math.PI * 0.5;
  lavaSea.position.set(222, DEEP_CITY_Y - 1.9, 114.0);
  hellGroup.add(lavaSea);

  // Sweeping Procedural 3D Volcanic Mountain Range behind & around the Devil's magma basin
  const mtnCols = 72;
  const mtnRows = 72;
  const mtnW = 132;
  const mtnD = 138;
  const hellMountainGeo = track(new THREE.PlaneGeometry(mtnW, mtnD, mtnCols, mtnRows));
  hellMountainGeo.rotateX(-Math.PI * 0.5);
  const mtnPos = hellMountainGeo.attributes.position as THREE.BufferAttribute;
  const mtnColors = new Float32Array(mtnPos.count * 3);
  const mtnOriginX = 228.0;
  const mtnOriginZ = 114.0;

  const ridgeSample = (wx: number, wz: number) => {
    const s1 = Math.abs(Math.sin(wx * 0.068 + wz * 0.042));
    const s2 = Math.abs(Math.cos(wx * 0.13 - wz * 0.11));
    const s3 = Math.abs(Math.sin(wx * 0.24 + wz * 0.21));
    return (1 - s1) * 0.55 + (1 - s2) * 0.3 + (1 - s3) * 0.15;
  };

  for (let i = 0; i < mtnPos.count; i++) {
    const lx = mtnPos.getX(i);
    const lz = mtnPos.getZ(i);
    const wx = mtnOriginX + lx;
    const wz = mtnOriginZ + lz;

    // Keep foreground basin near Bay Window (x = 162..196, z = 96..132) open below lava sea level
    const dxCenter = wx - 178.0;
    const dzCenter = (wz - 114.0) * 1.15;
    const basinDist = Math.hypot(dxCenter, dzCenter);
    const basinMask = THREE.MathUtils.smoothstep(basinDist, 16.0, 38.0);
    const eastRise = THREE.MathUtils.smoothstep(wx, 178.0, 224.0);
    const sideMask = THREE.MathUtils.smoothstep(Math.abs(wz - 114.0), 14.0, 38.0);

    const ridge = ridgeSample(wx, wz);
    // Towering volcanic peaks & serrated mountain ridges up to 52m high
    let height = -2.8 + basinMask * (eastRise * 34.0 + sideMask * 22.0) * Math.pow(ridge, 1.25);

    // Dominant Mount Doom caldera peak on the far horizon (248, 114) + twin jagged flanking peaks
    const mainPeakDist = Math.hypot((wx - 248.0) * 0.9, (wz - 114.0) * 0.85);
    height += Math.max(0, 1 - mainPeakDist / 34.0) * 28.0 * (0.65 + ridge * 0.55);

    const northPeakDist = Math.hypot(wx - 214.0, wz - 68.0);
    height += Math.max(0, 1 - northPeakDist / 26.0) * 26.0 * (0.7 + ridge * 0.4);

    const southPeakDist = Math.hypot(wx - 216.0, wz - 160.0);
    height += Math.max(0, 1 - southPeakDist / 26.0) * 25.0 * (0.7 + ridge * 0.4);

    // Carve glowing magma gullies down the central volcano slope
    const gullyDist = Math.abs(wz - 114.0 - Math.sin(wx * 0.14) * 5.0);
    if (wx > 202.0 && wx < 252.0 && gullyDist < 3.4) {
      height -= (3.4 - gullyDist) * 1.65;
    }

    mtnPos.setY(i, height);

    // Per-vertex basalt, charred slate & glowing lower magma-lit slopes
    const rockVar = (ridge * 0.5 + 0.5) * 0.14;
    if (height < 0.4) {
      // Glowing shoreline magma tint
      mtnColors[i * 3] = 0.75;
      mtnColors[i * 3 + 1] = 0.16;
      mtnColors[i * 3 + 2] = 0.04;
    } else if (height < 9.5) {
      const f = THREE.MathUtils.clamp((height - 0.4) / 9.1, 0, 1);
      mtnColors[i * 3] = THREE.MathUtils.lerp(0.45, 0.14 + rockVar, f);
      mtnColors[i * 3 + 1] = THREE.MathUtils.lerp(0.11, 0.06 + rockVar * 0.4, f);
      mtnColors[i * 3 + 2] = THREE.MathUtils.lerp(0.03, 0.07 + rockVar * 0.35, f);
    } else {
      mtnColors[i * 3] = 0.12 + rockVar;
      mtnColors[i * 3 + 1] = 0.065 + rockVar * 0.45;
      mtnColors[i * 3 + 2] = 0.075 + rockVar * 0.4;
    }
  }
  hellMountainGeo.setAttribute('color', new THREE.BufferAttribute(mtnColors, 3));
  hellMountainGeo.computeVertexNormals();

  const hellMountainMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.08,
      flatShading: true,
    })
  );
  const hellMountainMesh = new THREE.Mesh(hellMountainGeo, hellMountainMat);
  hellMountainMesh.position.set(mtnOriginX, DEEP_CITY_Y - 1.6, mtnOriginZ);
  hellGroup.add(hellMountainMesh);

  // Flowing Glowing Lava Cascades pouring down the mountain gullies into the boiling sea
  [
    [
      new THREE.Vector3(244, DEEP_CITY_Y + 28.0, 114.0),
      new THREE.Vector3(228, DEEP_CITY_Y + 14.5, 115.8),
      new THREE.Vector3(212, DEEP_CITY_Y + 5.2, 112.5),
      new THREE.Vector3(198, DEEP_CITY_Y - 1.6, 114.2),
    ],
    [
      new THREE.Vector3(218, DEEP_CITY_Y + 21.0, 74.0),
      new THREE.Vector3(208, DEEP_CITY_Y + 10.5, 86.0),
      new THREE.Vector3(198, DEEP_CITY_Y + 2.4, 96.0),
      new THREE.Vector3(191, DEEP_CITY_Y - 1.6, 102.0),
    ],
    [
      new THREE.Vector3(220, DEEP_CITY_Y + 20.0, 154.0),
      new THREE.Vector3(209, DEEP_CITY_Y + 10.0, 141.0),
      new THREE.Vector3(199, DEEP_CITY_Y + 2.4, 131.0),
      new THREE.Vector3(192, DEEP_CITY_Y - 1.6, 125.0),
    ],
  ].forEach((pts) => {
    const lavaCurve = new THREE.CatmullRomCurve3(pts);
    const lavaTube = new THREE.Mesh(track(new THREE.TubeGeometry(lavaCurve, 20, 0.95, 7, false)), hellLavaMat);
    hellGroup.add(lavaTube);
  });

  // Sculpted Craggy Volcanic Obsidian Promontory under the Devil (replaces plain flat cylinder!)
  const devilRockBase = new THREE.Group();
  devilRockBase.position.set(177.5, DEEP_CITY_Y - 1.3, 114.0);
  const centralCrag = new THREE.Mesh(track(new THREE.DodecahedronGeometry(11.6, 1)), obsidianMat);
  centralCrag.scale.set(1.08, 0.24, 1.16);
  centralCrag.position.y = -0.15;
  devilRockBase.add(centralCrag);
  for (let c = 0; c < 10; c++) {
    const ang = (c / 10) * Math.PI * 2;
    const rad = 8.4 + (c % 3) * 1.4;
    const rockSpire = new THREE.Mesh(track(new THREE.ConeGeometry(2.1 + (c % 2) * 0.7, 3.6 + (c % 3) * 1.3, 5)), obsidianMat);
    rockSpire.position.set(Math.cos(ang) * rad, 0.1, Math.sin(ang) * rad);
    rockSpire.rotation.set((c % 2 === 0 ? 0.2 : -0.18), c * 0.7, (c % 3 - 1) * 0.22);
    devilRockBase.add(rockSpire);
  }
  hellGroup.add(devilRockBase);

  // Expanded Volcanic Storm Dome & Dark Swirling Apocalypse Storm Clouds
  const hellCaveDomeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x160306,
      emissive: 0x260406,
      emissiveIntensity: 0.9,
      roughness: 0.95,
      side: THREE.BackSide,
    })
  );
  const hellCaveDome = new THREE.Mesh(track(new THREE.SphereGeometry(96, 26, 18)), hellCaveDomeMat);
  hellCaveDome.position.set(214, DEEP_CITY_Y + 10, 114.0);
  hellGroup.add(hellCaveDome);

  const hellStormCloudGroup = new THREE.Group();
  hellStormCloudGroup.position.set(214, DEEP_CITY_Y + 36, 114.0);
  const stormCloudMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x210609,
      emissive: 0x450a0a,
      emissiveIntensity: 0.65,
      roughness: 0.95,
      transparent: true,
      opacity: 0.78,
    })
  );
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const r = 24 + (i % 4) * 13;
    const puff = new THREE.Mesh(track(new THREE.DodecahedronGeometry(9.5 + (i % 3) * 3.5, 1)), stormCloudMat);
    puff.scale.set(1.7, 0.42, 1.35);
    puff.position.set(Math.cos(ang) * r, (i % 3) * 4.5, Math.sin(ang) * r);
    hellStormCloudGroup.add(puff);
  }
  hellGroup.add(hellStormCloudGroup);

  // Roaring Animated GLSL Fire Backdrop Curtain behind the Devil & Mountains (with uChaos overdrive!)
  const hellFlameMat = track(
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uChaos: { value: 1 } },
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
        uniform float uChaos;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                     mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        void main() {
          float spd = 1.0 + uChaos * 0.95;
          float n = noise(vec2(vUv.x * (7.5 + uChaos * 3.0), vUv.y * 4.5 - uTime * 2.4 * spd)) * 0.65
                  + noise(vec2(vUv.x * 16.0 + uTime * 0.7 * spd, vUv.y * 9.0 - uTime * 3.9 * spd)) * 0.35;
          float flame = smoothstep(0.12 - uChaos * 0.05, 0.92, (1.0 - vUv.y) * (0.88 + uChaos * 0.22) + n * 0.68);
          vec3 darkRed = vec3(0.42, 0.02, 0.01);
          vec3 brightOrange = vec3(1.0, 0.32 + uChaos * 0.14, 0.02);
          vec3 hotYellow = vec3(1.0, 0.94, 0.42);
          vec3 col = mix(darkRed, brightOrange, smoothstep(0.22, 0.7, flame));
          col = mix(col, hotYellow, smoothstep(0.72, 0.97, flame));
          float alpha = smoothstep(0.16, 0.52, flame) * (1.0 - smoothstep(0.88, 1.0, vUv.y));
          gl_FragColor = vec4(col, alpha * (0.86 + uChaos * 0.14));
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const hellFlameWall = new THREE.Mesh(track(new THREE.PlaneGeometry(76, 26)), hellFlameMat);
  hellFlameWall.position.set(206, DEEP_CITY_Y + 9.5, 114.0);
  hellFlameWall.rotation.y = -Math.PI * 0.5;
  const hellFlameSideN = new THREE.Mesh(track(new THREE.PlaneGeometry(46, 20)), hellFlameMat);
  hellFlameSideN.position.set(187, DEEP_CITY_Y + 7.5, 92.5);
  const hellFlameSideS = new THREE.Mesh(track(new THREE.PlaneGeometry(46, 20)), hellFlameMat);
  hellFlameSideS.position.set(187, DEEP_CITY_Y + 7.5, 135.5);
  hellGroup.add(hellFlameWall, hellFlameSideN, hellFlameSideS);

  // Rising Incandescent Hell Ember Sparks
  const emberCount = 340;
  const emberArr = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    emberArr[i * 3] = 165 + ((i * 53) % 62);
    emberArr[i * 3 + 1] = DEEP_CITY_Y - 1.0 + ((i * 31) % 24);
    emberArr[i * 3 + 2] = 86 + ((i * 47) % 56);
  }
  const emberGeo = track(new THREE.BufferGeometry());
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberArr, 3));
  const hellEmberPoints = new THREE.Points(
    emberGeo,
    track(
      new THREE.PointsMaterial({
        color: 0xfb923c,
        size: 0.28,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  hellGroup.add(hellEmberPoints);

  // APOCALYPTIC CHAOS OVERHAUL:
  // 1) Swirling GLSL Fire-Vortex Plumes / Magma Geysers
  const hellChaosGeysers: { mesh: THREE.Mesh; baseScaleY: number; phase: number }[] = [];
  const hellGeyserMat = track(
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uChaos: { value: 1 } },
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
        uniform float uChaos;
        void main() {
          float swirl = sin(vUv.x * 25.13 - uTime * 7.5 + vUv.y * 12.0) * 0.5 + 0.5;
          float core = smoothstep(0.15, 0.9, swirl) * (1.0 - vUv.y * 0.85);
          vec3 c1 = vec3(1.0, 0.16, 0.02);
          vec3 c2 = vec3(1.0, 0.72, 0.12);
          vec3 c3 = vec3(1.0, 0.96, 0.65);
          vec3 col = mix(c1, c2, swirl);
          col = mix(col, c3, pow(core, 2.0));
          float alpha = core * (0.62 + 0.38 * uChaos) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  [
    { x: 168.5, z: 100.5, h: 15.0 },
    { x: 169.0, z: 127.5, h: 15.5 },
    { x: 189.0, z: 97.5, h: 20.0 },
    { x: 189.5, z: 130.5, h: 19.5 },
    { x: 199.0, z: 105.0, h: 24.0 },
    { x: 200.5, z: 123.0, h: 23.0 },
    { x: 214.0, z: 94.0, h: 28.0 },
    { x: 215.0, z: 134.0, h: 27.0 },
  ].forEach((gp, idx) => {
    const gGeo = track(new THREE.CylinderGeometry(1.8, 0.55, gp.h, 12, 1, true));
    gGeo.translate(0, gp.h * 0.5, 0);
    const gMesh = new THREE.Mesh(gGeo, hellGeyserMat);
    gMesh.position.set(gp.x, DEEP_CITY_Y - 1.9, gp.z);
    hellGroup.add(gMesh);
    hellChaosGeysers.push({ mesh: gMesh, baseScaleY: 1.0, phase: idx * 1.19 });
  });

  // 2) Tumbling Cracked Volcanic Boulders hovering in the updrafts
  const hellChaosBoulders: { mesh: THREE.Group; baseX: number; baseY: number; baseZ: number; phase: number }[] = [];
  const magmaCoreMat = track(new THREE.MeshBasicMaterial({ color: 0xfb923c }));
  [
    [170.5, 5.8, 103.5, 1.05],
    [172.5, 7.2, 124.5, 1.2],
    [184.5, 8.8, 102.0, 1.35],
    [185.0, 7.6, 126.0, 1.15],
    [194.0, 11.2, 108.5, 1.6],
    [195.5, 11.8, 119.5, 1.5],
    [206.0, 14.5, 98.0, 1.85],
    [208.0, 13.8, 130.0, 1.75],
    [178.0, 10.2, 98.5, 0.95],
    [179.0, 9.8, 129.5, 1.0],
  ].forEach(([bx, by, bz, rad], idx) => {
    const bg = new THREE.Group();
    const rock = new THREE.Mesh(track(new THREE.DodecahedronGeometry(rad, 0)), obsidianMat);
    rock.scale.set(1.22, 0.88, 1.06);
    const fissure = new THREE.Mesh(track(new THREE.TorusGeometry(rad * 0.64, 0.08, 5, 12)), magmaCoreMat);
    fissure.rotation.x = idx * 0.7;
    bg.add(rock, fissure);
    bg.position.set(bx, DEEP_CITY_Y + by, bz);
    hellGroup.add(bg);
    hellChaosBoulders.push({ mesh: bg, baseX: bx, baseY: DEEP_CITY_Y + by, baseZ: bz, phase: idx * 0.93 });
  });

  // 3) Jagged 3D Forked Sky Lightning Bolts above the volcanic peaks
  const hellChaosBolts: { line: THREE.LineSegments; phase: number }[] = [];
  const boltMat = track(
    new THREE.LineBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    })
  );
  [
    { x: 186, z: 102, topY: 38, botY: 3 },
    { x: 196, z: 124, topY: 42, botY: 4 },
    { x: 212, z: 112, topY: 46, botY: 8 },
    { x: 226, z: 92, topY: 48, botY: 12 },
    { x: 224, z: 136, topY: 46, botY: 11 },
    { x: 204, z: 86, topY: 40, botY: 6 },
  ].forEach((bDef, bi) => {
    const segs: number[] = [];
    let cx = bDef.x;
    let cy = DEEP_CITY_Y + bDef.topY;
    let cz = bDef.z;
    const steps = 8;
    for (let s = 0; s < steps; s++) {
      const nx = bDef.x + Math.sin(s * 2.1 + bi) * 3.8;
      const ny = DEEP_CITY_Y + THREE.MathUtils.lerp(bDef.topY, bDef.botY, (s + 1) / steps);
      const nz = bDef.z + Math.cos(s * 2.5 + bi * 1.4) * 3.6;
      segs.push(cx, cy, cz, nx, ny, nz);
      if (s === 2 || s === 5) {
        segs.push(nx, ny, nz, nx + (s === 2 ? 3.5 : -3.2), ny - 4.2, nz + (bi % 2 === 0 ? 3.2 : -3.0));
      }
      cx = nx;
      cy = ny;
      cz = nz;
    }
    const boltGeo = track(new THREE.BufferGeometry());
    boltGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(segs), 3));
    const boltLine = new THREE.LineSegments(boltGeo, boltMat);
    hellGroup.add(boltLine);
    hellChaosBolts.push({ line: boltLine, phase: bi * 1.73 });
  });

  // 4) Blazing Falling Volcanic Meteors / Lava Bombs streaking down across the sky
  const hellChaosMeteors: {
    mesh: THREE.Group;
    phase: number;
    speed: number;
    startX: number;
    startY: number;
    startZ: number;
    dirX: number;
    dirZ: number;
  }[] = [];
  const meteorCoreMat = track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const meteorTailMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
    })
  );
  for (let mi = 0; mi < 8; mi++) {
    const mg = new THREE.Group();
    const core = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.55 + (mi % 3) * 0.2, 0)), meteorCoreMat);
    const tail = new THREE.Mesh(track(new THREE.ConeGeometry(0.6, 5.2, 7)), meteorTailMat);
    tail.position.y = 2.7;
    mg.add(core, tail);
    mg.rotation.z = 0.42;
    hellGroup.add(mg);
    hellChaosMeteors.push({
      mesh: mg,
      phase: mi * 0.48,
      speed: 0.48 + (mi % 3) * 0.14,
      startX: 186 + (mi % 4) * 14,
      startY: DEEP_CITY_Y + 42 + (mi % 3) * 5,
      startZ: 88 + mi * 7.5,
      dirX: -14,
      dirZ: mi % 2 === 0 ? 5 : -5,
    });
  }

  // 5) Dense Swirling Volcanic Ash & Cinder Storm Vortex
  const ashCount = 460;
  const ashArr = new Float32Array(ashCount * 3);
  for (let i = 0; i < ashCount; i++) {
    ashArr[i * 3] = 164 + ((i * 61) % 68);
    ashArr[i * 3 + 1] = DEEP_CITY_Y - 1.0 + ((i * 29) % 28);
    ashArr[i * 3 + 2] = 82 + ((i * 43) % 64);
  }
  const ashGeo = track(new THREE.BufferGeometry());
  ashGeo.setAttribute('position', new THREE.BufferAttribute(ashArr, 3));
  const hellChaosAshPoints = new THREE.Points(
    ashGeo,
    track(
      new THREE.PointsMaterial({
        color: 0xffedd5,
        size: 0.38,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  hellGroup.add(hellChaosAshPoints);

  const hellLightningLight = new THREE.PointLight(0xffedd5, 0, 120, 0.9);
  hellLightningLight.position.set(194, DEEP_CITY_Y + 24, 114);
  hellGroup.add(hellLightningLight);

  // Realistic Sculpted 3D Arch-Demon Devil ("Diable Très Méchant") at (177.5, DEEP_CITY_Y - 0.05, 114.0)
  const devilGroup = new THREE.Group();
  devilGroup.position.set(177.5, DEEP_CITY_Y - 0.05, 114.0);
  devilGroup.rotation.y = -Math.PI * 0.5; // Facing West toward the Bay Window

  const devilSkinMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      emissive: 0x2b0505,
      emissiveIntensity: 0.55,
      roughness: 0.42,
      metalness: 0.14,
    })
  );
  const devilMuscleMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      emissive: 0x3b0707,
      emissiveIntensity: 0.45,
      roughness: 0.38,
      metalness: 0.1,
    })
  );
  const devilVeinGlowMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf97316 })
  );
  const devilWingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x230408,
      emissive: 0x160204,
      roughness: 0.72,
      side: THREE.DoubleSide,
    })
  );
  const devilHornMat = track(
    new THREE.MeshStandardMaterial({ color: 0x121014, roughness: 0.24, metalness: 0.55 })
  );
  const devilEyeMat = track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const devilIrisHaloMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.75 })
  );

  // Digitigrade demon legs (muscled thighs, reversed shins, split cloven hooves)
  [-0.46, 0.46].forEach((lx) => {
    const thigh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.21, 0.92, 10)), devilMuscleMat);
    thigh.position.set(lx, 1.28, 0.12);
    thigh.rotation.x = -0.35;
    const kneePlate = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.18, 0)), devilHornMat);
    kneePlate.position.set(lx, 0.88, 0.28);
    const shin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.13, 0.88, 10)), devilSkinMat);
    shin.position.set(lx, 0.5, 0.08);
    shin.rotation.x = 0.36;
    const hoofL = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.2, 0.28)), devilHornMat);
    hoofL.position.set(lx - 0.08, 0.1, 0.04);
    const hoofR = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.2, 0.28)), devilHornMat);
    hoofR.position.set(lx + 0.08, 0.1, 0.04);
    devilGroup.add(thigh, kneePlate, shin, hoofL, hoofR);
  });

  // Pelvis & Muscular Sculpted V-Torso with Pectorals, Abs & Glowing Magma Chest Sigil
  const dPelvis = new THREE.Mesh(track(new THREE.CylinderGeometry(0.56, 0.48, 0.48, 10)), devilSkinMat);
  dPelvis.position.y = 1.62;
  const dAbdomen = new THREE.Mesh(track(new THREE.CylinderGeometry(0.64, 0.5, 0.95, 10)), devilSkinMat);
  dAbdomen.position.y = 2.25;
  const dChest = new THREE.Mesh(track(new THREE.CylinderGeometry(1.06, 0.65, 1.1, 12)), devilMuscleMat);
  dChest.position.set(0, 3.02, 0.04);
  dChest.scale.set(1.12, 1.0, 0.72);
  devilGroup.add(dPelvis, dAbdomen, dChest);

  [-0.44, 0.44].forEach((px) => {
    const pec = new THREE.Mesh(track(new THREE.SphereGeometry(0.46, 10, 8)), devilMuscleMat);
    pec.scale.set(1.05, 0.72, 0.56);
    pec.position.set(px, 3.16, 0.48);
    const pauldron = new THREE.Mesh(track(new THREE.SphereGeometry(0.36, 10, 8)), devilHornMat);
    pauldron.scale.set(1.1, 0.85, 0.95);
    pauldron.position.set(px * 2.55, 3.42, 0.02);
    const shoulderSpike = new THREE.Mesh(track(new THREE.ConeGeometry(0.1, 0.55, 6)), devilHornMat);
    shoulderSpike.position.set(px * 2.85, 3.74, -0.04);
    shoulderSpike.rotation.z = px > 0 ? -0.55 : 0.55;
    devilGroup.add(pec, pauldron, shoulderSpike);
  });
  for (let row = 0; row < 3; row++) {
    [-0.18, 0.18].forEach((ax) => {
      const ab = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 8, 6)), devilMuscleMat);
      ab.scale.set(1.1, 0.75, 0.55);
      ab.position.set(ax, 2.02 + row * 0.28, 0.46);
      devilGroup.add(ab);
    });
  }
  // Glowing molten magma chest vein fissures
  [-0.18, 0.18].forEach((vx) => {
    const vein = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.75, 0.04)), devilVeinGlowMat);
    vein.position.set(vx, 2.82, 0.56);
    vein.rotation.z = vx > 0 ? -0.34 : 0.34;
    devilGroup.add(vein);
  });

  // Anatomical Multi-Strut Bat Wings (bone spars + angled dark webbed wing membranes + apex claws)
  const buildRealisticWing = (dir: 1 | -1) => {
    const wg = new THREE.Group();
    wg.position.set(dir * 0.62, 3.25, -0.46);

    const upperSpar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.06, 1.6, 7)), devilHornMat);
    upperSpar.position.set(dir * 0.7, 0.48, -0.18);
    upperSpar.rotation.z = -dir * 1.02;

    const foreSpar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.045, 2.1, 7)), devilHornMat);
    foreSpar.position.set(dir * 2.15, 0.92, -0.25);
    foreSpar.rotation.z = -dir * 1.26;

    const apexClaw = new THREE.Mesh(track(new THREE.ConeGeometry(0.09, 0.42, 6)), devilHornMat);
    apexClaw.position.set(dir * 1.42, 0.96, -0.15);
    apexClaw.rotation.z = -dir * 0.35;

    // 3 radiating finger struts + dark webbed membranes
    [
      { ax: 2.25, ay: 0.45, len: 2.35, rot: -0.95, mw: 1.55, mh: 1.85, mx: 1.48, my: 0.02 },
      { ax: 2.4, ay: -0.2, len: 2.25, rot: -1.42, mw: 1.45, mh: 1.75, mx: 2.35, my: 0.18 },
      { ax: 1.85, ay: -0.75, len: 1.75, rot: -1.88, mw: 1.25, mh: 1.45, mx: 0.85, my: -0.22 },
    ].forEach((s) => {
      const finger = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.015, s.len, 6)), devilHornMat);
      finger.position.set(dir * s.ax, s.ay, -0.24);
      finger.rotation.z = dir * s.rot;
      const web = new THREE.Mesh(track(new THREE.PlaneGeometry(s.mw, s.mh)), devilWingMat);
      web.position.set(dir * s.mx, s.my, -0.26);
      web.rotation.z = dir * (s.rot + 1.3);
      wg.add(finger, web);
    });

    wg.add(upperSpar, foreSpar, apexClaw);
    devilGroup.add(wg);
    return wg;
  };
  const dLeftWing = buildRealisticWing(-1);
  const dRightWing = buildRealisticWing(1);

  // Muscular Horned Arms, Clawed Hands & Ornate Infernal Trident
  const buildDevilArm = (dir: 1 | -1, withTrident: boolean) => {
    const ag = new THREE.Group();
    ag.position.set(dir * 1.18, 3.38, 0.02);
    const bicep = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.18, 0.85, 8)), devilMuscleMat);
    bicep.position.y = -0.38;
    const bracer = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.14, 0.82, 8)), devilHornMat);
    bracer.position.set(0, -1.06, 0.14);
    bracer.rotation.x = -0.32;
    const fist = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 8, 8)), devilSkinMat);
    fist.position.set(0, -1.46, 0.28);
    ag.add(bicep, bracer, fist);

    [-0.08, 0, 0.08].forEach((cx) => {
      const claw = new THREE.Mesh(track(new THREE.ConeGeometry(0.028, 0.24, 5)), devilHornMat);
      claw.position.set(cx, -1.62, 0.34);
      claw.rotation.x = Math.PI * 0.82;
      ag.add(claw);
    });

    if (withTrident) {
      const tridentDarkMat = track(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.26, metalness: 0.85 }));
      const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.05, 4.9, 10)), tridentDarkMat);
      shaft.position.set(0, -0.35, 0.34);
      const collar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.18, 0)), devilVeinGlowMat);
      collar.position.set(0, 1.98, 0.34);
      const cross = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.1, 0.1)), tridentDarkMat);
      cross.position.set(0, 2.08, 0.34);
      [-0.42, 0, 0.42].forEach((tx, idx) => {
        const prong = new THREE.Mesh(
          track(new THREE.ConeGeometry(0.075, idx === 1 ? 1.05 : 0.78, 6)),
          idx === 1 ? tridentDarkMat : devilHornMat
        );
        prong.position.set(tx, 2.52 + (idx === 1 ? 0.14 : 0), 0.34);
        ag.add(prong);
      });
      ag.add(shaft, collar, cross);
    }
    devilGroup.add(ag);
    return ag;
  };
  const dLeftArm = buildDevilArm(-1, false);
  const dRightArm = buildDevilArm(1, true);

  // Sculpted Demonic Cranium, Segmented Curved Ram Horns, Molten Eyes & Articulated Fanged Jaw
  const dHead = new THREE.Group();
  dHead.position.set(0, 3.98, 0.08);
  const dNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.36, 0.45, 8)), devilMuscleMat);
  dNeck.position.set(0, -0.32, -0.04);
  const dCranium = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.46, 1)), devilSkinMat);
  dCranium.scale.set(0.92, 1.08, 1.06);
  const dNoseBridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.28, 0.2)), devilMuscleMat);
  dNoseBridge.position.set(0, 0.0, 0.42);
  dNoseBridge.rotation.x = -0.22;
  dHead.add(dNeck, dCranium, dNoseBridge);

  // Articulated lower jaw + sharp upper & lower bone fangs
  const dJaw = new THREE.Group();
  dJaw.position.set(0, -0.18, 0.12);
  const jawMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.18, 0.42)), devilSkinMat);
  jawMesh.position.set(0, -0.06, 0.16);
  const goatee = new THREE.Mesh(track(new THREE.ConeGeometry(0.12, 0.38, 6)), devilHornMat);
  goatee.rotation.x = Math.PI;
  goatee.position.set(0, -0.28, 0.3);
  dJaw.add(jawMesh, goatee);
  [-0.14, -0.05, 0.05, 0.14].forEach((fx, fi) => {
    const lowerFang = new THREE.Mesh(track(new THREE.ConeGeometry(0.028, fi === 0 || fi === 3 ? 0.13 : 0.08, 5)), boneMat);
    lowerFang.position.set(fx, 0.06, 0.34);
    const upperFang = new THREE.Mesh(track(new THREE.ConeGeometry(0.03, fi === 0 || fi === 3 ? 0.15 : 0.09, 5)), boneMat);
    upperFang.rotation.x = Math.PI;
    upperFang.position.set(fx, -0.16, 0.46);
    dJaw.add(lowerFang);
    dHead.add(upperFang);
  });
  dHead.add(dJaw);

  [-1, 1].forEach((dir) => {
    // Multi-segment sweeping curved ram/demon horns + temple spikes
    const hSeg1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.15, 0.48, 8)), devilHornMat);
    hSeg1.position.set(dir * 0.3, 0.48, -0.04);
    hSeg1.rotation.set(-0.35, 0, -dir * 0.62);
    const hSeg2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.11, 0.56, 8)), devilHornMat);
    hSeg2.position.set(dir * 0.62, 0.72, -0.24);
    hSeg2.rotation.set(-0.65, 0, -dir * 0.85);
    const hTip = new THREE.Mesh(track(new THREE.ConeGeometry(0.075, 0.58, 7)), devilHornMat);
    hTip.position.set(dir * 0.88, 1.02, -0.08);
    hTip.rotation.set(0.32, 0, -dir * 0.28);

    const templeHorn = new THREE.Mesh(track(new THREE.ConeGeometry(0.065, 0.34, 6)), devilHornMat);
    templeHorn.position.set(dir * 0.44, 0.12, -0.08);
    templeHorn.rotation.z = -dir * 1.1;

    // Piercing glowing eyes + orange iris halo + jagged brow horn ridge
    const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.072, 8, 8)), devilEyeMat);
    eye.position.set(dir * 0.19, 0.1, 0.44);
    const eyeHalo = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 8)), devilIrisHaloMat);
    eyeHalo.position.set(dir * 0.19, 0.1, 0.42);
    const brow = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.065, 0.08)), devilHornMat);
    brow.position.set(dir * 0.2, 0.22, 0.46);
    brow.rotation.z = dir * 0.4;
    const cheek = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.12, 0.16)), devilMuscleMat);
    cheek.position.set(dir * 0.28, -0.02, 0.34);
    dHead.add(hSeg1, hSeg2, hTip, templeHorn, eye, eyeHalo, brow, cheek);
  });
  devilGroup.add(dHead);

  // Segmented whip tail with dorsal spines & obsidian barb
  const dTail = new THREE.Group();
  dTail.position.set(0, 1.55, -0.44);
  const tailSeg1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 1.1, 7)), devilSkinMat);
  tailSeg1.rotation.x = -Math.PI * 0.38;
  tailSeg1.position.set(0, -0.18, -0.45);
  const tailSeg2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.075, 1.15, 7)), devilSkinMat);
  tailSeg2.rotation.x = -Math.PI * 0.18;
  tailSeg2.position.set(0, -0.24, -1.35);
  const tailTip = new THREE.Mesh(track(new THREE.ConeGeometry(0.2, 0.42, 4)), devilHornMat);
  tailTip.rotation.x = -Math.PI * 0.45;
  tailTip.position.set(0, 0.02, -1.92);
  dTail.add(tailSeg1, tailSeg2, tailTip);
  devilGroup.add(dTail);
  hellGroup.add(devilGroup);

  // Floating 3D Speech Bubble above the Devil facing West toward the Observation Bay Window
  const devilBubbleCanvas = document.createElement('canvas');
  devilBubbleCanvas.width = 768;
  devilBubbleCanvas.height = 240;
  const dbCtx = devilBubbleCanvas.getContext('2d')!;
  dbCtx.fillStyle = '#1b0407';
  dbCtx.fillRect(14, 14, 740, 184);
  dbCtx.strokeStyle = '#f97316';
  dbCtx.lineWidth = 8;
  dbCtx.strokeRect(14, 14, 740, 184);
  dbCtx.beginPath();
  dbCtx.moveTo(356, 198);
  dbCtx.lineTo(384, 234);
  dbCtx.lineTo(412, 198);
  dbCtx.closePath();
  dbCtx.fillStyle = '#1b0407';
  dbCtx.fill();
  dbCtx.stroke();
  dbCtx.fillStyle = '#fb923c';
  dbCtx.font = 'bold 26px sans-serif';
  dbCtx.textAlign = 'center';
  dbCtx.fillText('👹 LE DIABLE', 384, 56);
  dbCtx.fillStyle = '#fef2f2';
  dbCtx.font = 'bold 31px sans-serif';
  dbCtx.fillText('« hum que c\'est bon les oursons', 384, 108);
  dbCtx.fillText('a la guimauve grillés. je vais tous les bouffer !! »', 384, 152);
  dbCtx.textAlign = 'left';

  const devilBubbleTex = track(new THREE.CanvasTexture(devilBubbleCanvas));
  devilBubbleTex.colorSpace = THREE.SRGBColorSpace;
  const devilSpeechBubble = new THREE.Mesh(
    track(new THREE.PlaneGeometry(5.6, 1.75)),
    track(new THREE.MeshBasicMaterial({ map: devilBubbleTex, transparent: true }))
  );
  devilSpeechBubble.position.set(177.5, DEEP_CITY_Y + 6.45, 114.0);
  devilSpeechBubble.rotation.y = -Math.PI * 0.5;
  hellGroup.add(devilSpeechBubble);

  const hellDevil: HellDevilRig = {
    group: devilGroup,
    leftWing: dLeftWing,
    rightWing: dRightWing,
    leftArm: dLeftArm,
    rightArm: dRightArm,
    head: dHead,
    jaw: dJaw,
    tail: dTail,
  };

  // 6 Animated Demonic Teddy Bears ("Oursons Démoniaques") dancing in Hell flames
  const demonFurMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b0d11, emissive: 0x260508, roughness: 0.72 })
  );
  const demonBellyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0x450a0a, roughness: 0.65 })
  );
  const demonEyeGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xff1414 }));
  const demonEyeHaloMat = track(
    new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.55 })
  );

  const hellDemonBears: HellDemonBearRig[] = [];
  [
    { x: 170.5, z: 109.5, y: DEEP_CITY_Y - 0.1 },
    { x: 171.2, z: 118.2, y: DEEP_CITY_Y - 0.1 },
    { x: 174.0, z: 106.2, y: DEEP_CITY_Y - 0.1 },
    { x: 174.8, z: 121.6, y: DEEP_CITY_Y - 0.1 },
    { x: 181.0, z: 108.5, y: DEEP_CITY_Y - 0.1 },
    { x: 181.5, z: 119.5, y: DEEP_CITY_Y - 0.1 },
  ].forEach((pos, idx) => {
    const db = new THREE.Group();
    db.position.set(pos.x, pos.y, pos.z);
    db.rotation.y = -Math.PI * 0.5 + (idx % 2 === 0 ? 0.25 : -0.25);

    const torso = new THREE.Mesh(track(new THREE.SphereGeometry(0.42, 12, 10)), demonFurMat);
    torso.scale.set(1, 1.15, 0.9);
    torso.position.y = 0.88;
    const belly = new THREE.Mesh(track(new THREE.SphereGeometry(0.3, 10, 8)), demonBellyMat);
    belly.scale.set(0.95, 1.05, 0.55);
    belly.position.set(0, 0.86, 0.24);
    db.add(torso, belly);

    const mkLeg = (ox: number) => {
      const lg = new THREE.Group();
      lg.position.set(ox, 0.45, 0);
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.12, 0.42, 8)), demonFurMat);
      leg.position.y = -0.21;
      lg.add(leg);
      db.add(lg);
      return lg;
    };
    const legL = mkLeg(-0.2);
    const legR = mkLeg(0.2);

    const mkArm = (ox: number, pitchfork: boolean) => {
      const ag = new THREE.Group();
      ag.position.set(ox, 1.15, 0);
      const arm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.1, 0.45, 8)), demonFurMat);
      arm.position.y = -0.22;
      ag.add(arm);
      if (pitchfork) {
        const staff = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 6)), devilHornMat);
        staff.position.set(0, -0.05, 0.18);
        const fork = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.05, 0.05)), crimsonEmberMat);
        fork.position.set(0, 0.55, 0.18);
        ag.add(staff, fork);
      }
      db.add(ag);
      return ag;
    };
    const armL = mkArm(-0.42, false);
    const armR = mkArm(0.42, true);

    const hd = new THREE.Group();
    hd.position.set(0, 1.56, 0);
    const skull = new THREE.Mesh(track(new THREE.SphereGeometry(0.33, 12, 10)), demonFurMat);
    const snout = new THREE.Mesh(track(new THREE.SphereGeometry(0.15, 8, 8)), demonBellyMat);
    snout.position.set(0, -0.06, 0.28);
    hd.add(skull, snout);
    [-0.24, 0.24].forEach((ex) => {
      const ear = new THREE.Mesh(track(new THREE.SphereGeometry(0.13, 8, 8)), demonFurMat);
      ear.position.set(ex, 0.25, 0);
      const horn = new THREE.Mesh(track(new THREE.ConeGeometry(0.055, 0.28, 6)), devilHornMat);
      horn.position.set(ex * 0.65, 0.34, 0.08);
      horn.rotation.z = ex > 0 ? -0.3 : 0.3;
      const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.052, 8, 8)), demonEyeGlowMat);
      eye.position.set(ex * 0.48, 0.06, 0.295);
      const eyeHalo = new THREE.Mesh(track(new THREE.SphereGeometry(0.088, 8, 8)), demonEyeHaloMat);
      eyeHalo.position.set(ex * 0.48, 0.06, 0.285);
      hd.add(ear, horn, eye, eyeHalo);
    });
    db.add(hd);
    hellGroup.add(db);

    hellDemonBears.push({
      group: db,
      leftArm: armL,
      rightArm: armR,
      leftLeg: legL,
      rightLeg: legR,
      baseX: pos.x,
      baseY: pos.y,
      baseZ: pos.z,
      phase: idx * 1.15,
    });
  });

  // Fiery Hell Panorama & Mountain Rim Lighting
  const hellLight1 = new THREE.PointLight(0xef4444, 110, 65, 1.15);
  hellLight1.position.set(174, DEEP_CITY_Y + 6, 114);
  const hellLight2 = new THREE.PointLight(0xf97316, 120, 95, 1.1);
  hellLight2.position.set(192, DEEP_CITY_Y + 10, 106);
  const hellLight3 = new THREE.PointLight(0xdc2626, 110, 95, 1.1);
  hellLight3.position.set(192, DEEP_CITY_Y + 10, 122);
  const hellLight4 = new THREE.PointLight(0xf97316, 185, 140, 1.0);
  hellLight4.position.set(222, DEEP_CITY_Y + 28, 114);
  hellGroup.add(hellLight1, hellLight2, hellLight3, hellLight4);
  hellPanoramaLights.push(hellLight1, hellLight2, hellLight3, hellLight4);

  cavernGroup.add(hellGroup);
  cavernGroup.add(b2Group);
  cavernGroup.add(b2RearGroup);

  // =========================================================================
  // I) 18 CHOCOLATE & MARSHMALLOW TEDDY BEARS ("Oursons Chocolat & Guimauve")
  // =========================================================================
  const cavernRobots: CavernRobotRig[] = [];
  const chocoMaterials = {
    milk: track(new THREE.MeshStandardMaterial({ color: 0x6b3519, roughness: 0.62, metalness: 0.04 })),
    dark: track(new THREE.MeshStandardMaterial({ color: 0x3b1b0d, roughness: 0.56, metalness: 0.06 })),
    caramel: track(new THREE.MeshStandardMaterial({ color: 0x9c5522, roughness: 0.58, metalness: 0.05 })),
  };
  const mallowMaterials = {
    cream: track(new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.85, metalness: 0.02 })),
    pink: track(new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.85, metalness: 0.02 })),
    mint: track(new THREE.MeshStandardMaterial({ color: 0xd1fae5, roughness: 0.85, metalness: 0.02 })),
  };
  const bearEyeMat = track(new THREE.MeshStandardMaterial({ color: 0x090504, roughness: 0.12, metalness: 0.3 }));
  const bearBowMat = track(new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.35, metalness: 0.2 }));

  CAVERN_ROBOTS.forEach((rd, idx) => {
    const furMat = chocoMaterials[rd.chocoVariant];
    const mallowMat = mallowMaterials[rd.marshmallowTint];
    const visorMat = track(
      new THREE.MeshBasicMaterial({
        color: rd.role === 'engineer' ? 0xfbbf24 : rd.role === 'gardener' ? 0x34d399 : 0xf472b6,
      })
    );
    const g = new THREE.Group();
    g.position.set(rd.cx, DEEP_CITY_Y, rd.cz);

    // Chubby teddy bear legs with marshmallow paw soles
    const buildLeg = (ox: number) => {
      const lg = new THREE.Group();
      lg.position.set(ox, 0.52, 0);
      const thigh = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 10, 8)), furMat);
      thigh.scale.set(0.95, 1.35, 1.0);
      thigh.position.y = -0.18;
      const paw = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 10, 8)), furMat);
      paw.scale.set(1.0, 0.72, 1.25);
      paw.position.set(0, -0.42, 0.06);
      const pawPad = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 6)), mallowMat);
      pawPad.scale.set(0.9, 0.65, 0.4);
      pawPad.position.set(0, -0.41, 0.2);
      lg.add(thigh, paw, pawPad);
      return lg;
    };
    const leftLeg = buildLeg(-0.18);
    const rightLeg = buildLeg(0.18);
    g.add(leftLeg, rightLeg);

    // Plump chocolate torso + fluffy marshmallow belly oval!
    const torso = new THREE.Mesh(track(new THREE.SphereGeometry(0.42, 14, 12)), furMat);
    torso.scale.set(1.02, 1.18, 0.92);
    torso.position.y = 0.92;
    const belly = new THREE.Mesh(track(new THREE.SphereGeometry(0.31, 12, 10)), mallowMat);
    belly.scale.set(0.96, 1.08, 0.55);
    belly.position.set(0, 0.9, 0.25);
    const bowTie = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.1, 0.08)), bearBowMat);
    bowTie.position.set(0, 1.32, 0.26);
    const tail = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 8)), mallowMat);
    tail.position.set(0, 0.65, -0.36);
    g.add(torso, belly, bowTie, tail);

    // Plump chocolate arms with marshmallow paw tips
    const buildArm = (ox: number, hasPad: boolean) => {
      const ag = new THREE.Group();
      ag.position.set(ox, 1.2, 0);
      const limb = new THREE.Mesh(track(new THREE.SphereGeometry(0.13, 10, 8)), furMat);
      limb.scale.set(0.9, 1.65, 0.9);
      limb.position.y = -0.22;
      const tip = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 8, 8)), mallowMat);
      tip.position.y = -0.43;
      ag.add(limb, tip);
      if (hasPad) {
        const pad = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.035, 0.17)), visorMat);
        pad.position.set(0, -0.42, 0.14);
        ag.add(pad);
      }
      return ag;
    };
    const leftArm = buildArm(-0.42, false);
    const rightArm = buildArm(0.42, rd.role !== 'citizen');
    g.add(leftArm, rightArm);

    // Round Teddy Bear Head + Round Ears + Fluffy Marshmallow Snout + Button Eyes
    const head = new THREE.Group();
    head.position.set(0, 1.62, 0);
    const cranium = new THREE.Mesh(track(new THREE.SphereGeometry(0.34, 14, 12)), furMat);
    cranium.scale.set(1.06, 0.98, 0.98);
    const snout = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 10, 8)), mallowMat);
    snout.scale.set(1.15, 0.85, 0.9);
    snout.position.set(0, -0.07, 0.26);
    const nose = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 8, 8)), bearEyeMat);
    nose.scale.set(1.25, 0.85, 0.85);
    nose.position.set(0, -0.02, 0.39);
    head.add(cranium, snout, nose);

    [-0.25, 0.25].forEach((ex) => {
      const earOuter = new THREE.Mesh(track(new THREE.SphereGeometry(0.13, 10, 8)), furMat);
      earOuter.scale.set(1, 1, 0.55);
      earOuter.position.set(ex, 0.26, -0.02);
      const earInner = new THREE.Mesh(track(new THREE.SphereGeometry(0.08, 8, 8)), mallowMat);
      earInner.scale.set(1, 1, 0.45);
      earInner.position.set(ex, 0.26, 0.03);

      const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.044, 8, 8)), bearEyeMat);
      eye.position.set(ex * 0.52, 0.07, 0.3);
      const eyeSpark = new THREE.Mesh(track(new THREE.SphereGeometry(0.014, 6, 6)), mallowMat);
      eyeSpark.position.set(ex * 0.52 + 0.014, 0.09, 0.335);
      head.add(earOuter, earInner, eye, eyeSpark);
    });
    g.add(head);

    const rHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.3, 2.2, 1.3)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    rHit.position.y = 1.1;
    rHit.userData = { interactKind: 'cavern_robot', robotId: rd.id };
    g.add(rHit);
    interactiveHits.push(rHit);

    cavernGroup.add(g);
    cavernRobots.push({
      id: rd.id,
      name: rd.name,
      group: g,
      leftLeg,
      rightLeg,
      leftArm,
      rightArm,
      head,
      visorMat,
      role: rd.role,
      centerX: rd.cx,
      centerZ: rd.cz,
      rx: rd.rx,
      rz: rd.rz,
      speed: rd.speed,
      phase: idx * 0.95,
      stationary: rd.stationary,
    });
  });

  // J) Animated Futuristic Light-Shuttles gliding across the cavern sky
  const cavernShuttles: CavernShuttleRig[] = [];
  const shuttleBodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 })
  );
  const shuttleCyanMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const shuttleGoldMat = track(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));

  for (let i = 0; i < 12; i++) {
    const sg = new THREE.Group();
    const hull = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.42, 2.5)), shuttleBodyMat);
    const glow = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.08, 0.16, 2.2)),
      i % 2 === 0 ? shuttleCyanMat : shuttleGoldMat
    );
    sg.add(hull, glow);
    cavernGroup.add(sg);
    cavernShuttles.push({
      group: sg,
      centerX: 77 + ((i % 3) - 1) * 20,
      centerZ: 175 + ((i % 4) - 1.5) * 22,
      baseY: -128 + i * 9.5,
      rx: 28 + (i % 3) * 14,
      rz: 24 + (i % 4) * 12,
      speed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 5) * 0.05),
      phase: i * 1.15,
    });
  }

  // Dedicated Cavern & Deep City Lighting
  const cavernSun = new THREE.DirectionalLight(0xcffafe, 1.7);
  cavernSun.position.set(95, 68, 120);
  cavernSun.target.position.set(77, DEEP_CITY_Y + 8, 180);
  cavernGroup.add(cavernSun, cavernSun.target);

  const cavernHemi = new THREE.HemisphereLight(0x99f6e4, 0x0f3b2e, 1.08);
  const valleyGlowLight = new THREE.PointLight(0x2dd4bf, 165, 380, 1.1);
  valleyGlowLight.position.set(77, -140, 180);
  const deepPlazaLight = new THREE.PointLight(0x7dd3fc, 110, 180, 1.2);
  deepPlazaLight.position.set(77, DEEP_CITY_Y + 22, 108);
  const deepBlvdLight = new THREE.PointLight(0x34d399, 115, 190, 1.2);
  deepBlvdLight.position.set(77, DEEP_CITY_Y + 24, 175);
  const ceilingCloudLight = new THREE.PointLight(0xe0f2fe, 130, 320, 1.15);
  ceilingCloudLight.position.set(77, 44, 175);
  cavernGroup.add(cavernHemi, valleyGlowLight, deepPlazaLight, deepBlvdLight, ceilingCloudLight);

  const cavernLights: THREE.Light[] = [
    cavernSun,
    cavernHemi,
    valleyGlowLight,
    deepPlazaLight,
    deepBlvdLight,
    ceilingCloudLight,
  ];
  cavernLights.forEach((l) => {
    l.visible = false;
  });

  return {
    corridorWallScreens,
    updateCorridorWallScreen,
    handleCorridorWallScreenClick,
    corridor1DoorLeftPivot,
    corridor1DoorRightPivot,
    corridor1DoorHit,
    corridor2DoorLeftPivot,
    corridor2DoorRightPivot,
    corridor2DoorHit,
    door2NodeLeds,
    corridor3DoorLeftPivot,
    corridor3DoorRightPivot,
    corridor3DoorHit,
    door3ConduitBeams,
    forceFieldGroup,
    forceFieldMat,
    forceFieldParticles,
    forceFieldHit,
    corridorEyes,
    corridorChains,
    corridorMistPoints,
    cavernGroup,
    cavernCloudLayers,
    cavernShuttles,
    cavernWaterfalls,
    cavernLightRig: {
      corridorLights,
      corridorSconceMeshes,
      cavernLights,
      cavernSun,
      hellCorridorLights,
      hellCorridorFlames,
      hellPanoramaLights,
    },
    ledgeTorchPedestal,
    cityTorchPedestal,
    parachuteClosetGroup,
    closetRockCover,
    closetLeftDoorPivot,
    closetRightDoorPivot,
    closetInteriorLight,
    closetLedMat,
    closetPackMeshes,
    ledgeStones,
    ledgeSockets,
    updateClosetCluePlaque,
    cliffJumpGroup,
    cliffJumpRingMat,
    cityReturnPadGroup,
    cavernRobots,
    hellDoorLeftPivot,
    hellDoorRightPivot,
    hellDoorHit,
    updateHellCluePlaque,
    hellGroup,
    b2RearGroup,
    b2DoorBlind,
    devilSpeechBubble,
    hellFlameMat,
    hellEmberPoints,
    hellLavaMat,
    hellGeyserMat,
    hellCaveDomeMat,
    hellStormCloudGroup,
    hellLightningLight,
    hellChaosGeysers,
    hellChaosBoulders,
    hellChaosBolts,
    hellChaosMeteors,
    hellChaosAshPoints,
    hellChaosLever,
    hellChaosSwitchMat,
    hellChaosSwitchLight,
    hellDevil,
    hellDemonBears,
  };
}
