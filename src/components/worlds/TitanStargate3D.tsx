import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Power,
  Rocket,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import type { PlanetId } from '../../types/quest';
import {
  attachStudioEnvironment,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { AgentBottomBar } from './AgentBottomBar';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';
import { Sg1ElevatorOverlay } from './Sg1ElevatorOverlay';

export interface StargateDestination {
  planet: PlanetId;
  label: string;
  address: string;
  chevrons: number[];
  aliases: string[];
  accent: string;
}

const STARGATE_ADDRESS_BOOK: StargateDestination[] = [
  {
    planet: 'earth',
    label: 'Terre (Tau’ri)',
    address: '27-07-15-32-12-30-01',
    chevrons: [27, 7, 15, 32, 12, 30, 1],
    aliases: ['terre', 'earth', 'tauri', 'tau ri', 'maison', 'home'],
    accent: '#38bdf8',
  },
  {
    planet: 'underwater',
    label: 'Abysses Visio 3D',
    address: '05-18-24-09-31-14-01',
    chevrons: [5, 18, 24, 9, 31, 14, 1],
    aliases: ['visio', 'underwater', 'archipel', 'ocean', 'abysses', 'sous marin'],
    accent: '#22d3ee',
  },
  {
    planet: 'newyork',
    label: 'New York · Cité ToIP',
    address: '11-04-28-19-08-33-01',
    chevrons: [11, 4, 28, 19, 8, 33, 1],
    aliases: ['new york', 'newyork', 'ny', 'nyc', 'toip', 'cucm', 'telephonie', 'sip'],
    accent: '#fbbf24',
  },
  {
    planet: 'paris',
    label: 'Paris · Crypte des Protocoles',
    address: '22-08-14-31-05-19-01',
    chevrons: [22, 8, 14, 31, 5, 19, 1],
    aliases: ['paris', 'arc de triomphe', 'templier', 'toulix', 'protocoles', 'tcp', 'bibliotheque'],
    accent: '#f59e0b',
  },
  {
    planet: 'moon',
    label: 'Lune · Réseaux',
    address: '03-14-22-09-31-17-01',
    chevrons: [3, 14, 22, 9, 31, 17, 1],
    aliases: ['lune', 'moon', 'reseau', 'reseaux', 'lan', 'wan', 'wifi'],
    accent: '#cbd5e1',
  },
  {
    planet: 'mars',
    label: 'Mars · Workspace & Teams',
    address: '08-19-25-04-34-12-01',
    chevrons: [8, 19, 25, 4, 34, 12, 1],
    aliases: ['mars', 'workspace', 'google', 'teams'],
    accent: '#f97316',
  },
  {
    planet: 'europe',
    label: 'Europe · AD & Exchange',
    address: '16-02-29-11-23-37-01',
    chevrons: [16, 2, 29, 11, 23, 37, 1],
    aliases: ['europe', 'ad', 'active directory', 'exchange'],
    accent: '#60a5fa',
  },
  {
    planet: 'saturn',
    label: 'Saturne · PKI',
    address: '21-13-06-30-18-35-01',
    chevrons: [21, 13, 6, 30, 18, 35, 1],
    aliases: ['saturne', 'saturn', 'pki', 'certificat', 'certificats'],
    accent: '#eab308',
  },
  {
    planet: 'jupiter',
    label: 'Jupiter · Cloud',
    address: '12-26-07-33-15-20-01',
    chevrons: [12, 26, 7, 33, 15, 20, 1],
    aliases: ['jupiter', 'cloud', 'kubernetes', 'k8s', 'terraform'],
    accent: '#fb923c',
  },
  {
    planet: 'pluton',
    label: 'Pluton · Windows & Linux',
    address: '09-31-14-02-28-11-01',
    chevrons: [9, 31, 14, 2, 28, 11, 1],
    aliases: ['pluton', 'pluto', 'windows', 'linux', 'poste'],
    accent: '#a8a29e',
  },
  {
    planet: 'forb',
    label: 'Planète Interdite · Chaos',
    address: '38-17-06-29-13-22-01',
    chevrons: [38, 17, 6, 29, 13, 22, 1],
    aliases: ['chaos', 'forb', 'interdite', 'sauron', 'mordor'],
    accent: '#ef4444',
  },
  {
    planet: 'cybermoon',
    label: 'Lune du Chaos · Cyber',
    address: '36-24-10-31-05-19-01',
    chevrons: [36, 24, 10, 31, 5, 19, 1],
    aliases: ['cyber', 'cybermoon', 'cybersecurite', 'soc', 'zero trust'],
    accent: '#a855f7',
  },
  {
    planet: 'station',
    label: 'Station Spatiale Orbitale',
    address: '01-02-03-04-05-06-07',
    chevrons: [1, 2, 3, 4, 5, 6, 7],
    aliases: ['station', 'orbite', 'sas', 'spatiale'],
    accent: '#38bdf8',
  },
  {
    planet: 'pandora',
    label: 'Sylvana · Arbre-Sanctuaire des Âmes',
    address: '19-07-35-11-28-04-01',
    chevrons: [19, 7, 35, 11, 28, 4, 1],
    aliases: ['sylvana', 'pandora', 'arbre', 'futur', 'quantique', 'ia'],
    accent: '#38bdf8',
  },
  {
    planet: 'tataouine',
    label: 'Solis-II · Planète aux Soleils Jumeaux',
    address: '04-21-16-38-09-27-01',
    chevrons: [4, 21, 16, 38, 9, 27, 1],
    aliases: ['solis', 'solis-ii', 'tataouine', 'tatooine', 'soleils', 'jumeaux', 'desert'],
    accent: '#fbbf24',
  },
  {
    planet: 'arakis',
    label: 'Kharūn · Planète des Sables',
    address: '31-08-22-14-36-19-01',
    chevrons: [31, 8, 22, 14, 36, 19, 1],
    aliases: ['kharun', 'kharūn', 'arrakis', 'arakis', 'epice', 'sables', 'ver'],
    accent: '#fb923c',
  },
];

const HAND_CURSOR = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><path fill='%23ffffff' stroke='%230f172a' stroke-width='2' stroke-linejoin='round' d='M12 4a2 2 0 0 1 4 0v9h1a2 2 0 0 1 4 0v1h1a2 2 0 0 1 4 0v8c0 4.4-3.6 8-8 8h-3c-3.5 0-6.2-2-7.8-5.1L4.6 19a2 2 0 0 1 3.4-2.1L10 19.5V4a2 2 0 0 1 2 0Z'/></svg>") 10 2, pointer`;

const BOOK_POS = { x: 10.15, z: -1.8 };
const BOOK_INTERACT_DIST = 4.6;

function normalizeInput(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function resolveCoordinateInput(raw: string): StargateDestination | null {
  const cleaned = normalizeInput(raw);
  if (!cleaned) return null;

  // 1. Try numeric 7-chevron match (exact or dash/space/comma separated)
  const nums = cleaned
    .split(/[^0-9]+/)
    .filter(Boolean)
    .map((n) => parseInt(n, 10));
  if (nums.length >= 6) {
    const byAddress = STARGATE_ADDRESS_BOOK.find((dest) =>
      dest.chevrons.slice(0, 6).every((val, idx) => val === nums[idx])
    );
    if (byAddress) return byAddress;
  }

  // 2. Match planet name or alias
  const byAlias = STARGATE_ADDRESS_BOOK.find(
    (dest) =>
      dest.planet === cleaned ||
      dest.aliases.some((alias) => cleaned === alias || cleaned.includes(alias))
  );
  return byAlias ?? null;
}

function createGlyphRingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, 0, 2048, 128);

  const cellW = 2048 / 39;
  for (let i = 0; i < 39; i++) {
    const cx = i * cellW + cellW / 2;
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(i * cellW + 2, 8, cellW - 4, 112);

    // Draw procedural Stargate constellation glyph
    ctx.strokeStyle = i === 0 ? '#f59e0b' : '#cbd5e1';
    ctx.fillStyle = i === 0 ? '#fbbf24' : '#94a3b8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    const pts = 4 + (i % 3);
    for (let p = 0; p < pts; p++) {
      const px = cx + Math.sin(i * 1.9 + p * 2.1) * (cellW * 0.28);
      const py = 54 + Math.cos(i * 2.7 + p * 1.7) * 26;
      if (p === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Small chevron-style constellation nodes + glyph index
    for (let p = 0; p < 3; p++) {
      const px = cx + Math.sin(i * 1.9 + p * 2.1) * (cellW * 0.28);
      const py = 54 + Math.cos(i * 2.7 + p * 1.7) * 26;
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1).padStart(2, '0'), cx, 108);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createEventHorizonTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(256, 256, 12, 256, 256, 256);
  grad.addColorStop(0, '#e0f2fe');
  grad.addColorStop(0.28, '#7dd3fc');
  grad.addColorStop(0.62, '#0284c7');
  grad.addColorStop(0.88, '#075985');
  grad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Rippling concentric plasma waves
  for (let r = 20; r < 252; r += 16) {
    ctx.strokeStyle = r % 32 === 0 ? 'rgba(224,242,254,0.45)' : 'rgba(56,189,248,0.32)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const rad = 50 + ((i * 37) % 175);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(
      256 + Math.cos(a) * rad,
      256 + Math.sin(a) * rad,
      18,
      7,
      a + Math.PI / 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createConcreteWallTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#27303d';
  ctx.fillRect(0, 0, 512, 512);

  // SGC concrete vertical ribbing
  for (let x = 0; x < 512; x += 32) {
    ctx.fillStyle = x % 64 === 0 ? 'rgba(15,23,42,0.45)' : 'rgba(148,163,184,0.06)';
    ctx.fillRect(x, 0, 8, 512);
  }
  // Horizontal expansion seams
  for (let y = 0; y < 512; y += 128) {
    ctx.fillStyle = 'rgba(15,23,42,0.55)';
    ctx.fillRect(0, y, 512, 4);
  }

  // Hazard yellow/black stripe near floor
  for (let x = -32; x < 544; x += 32) {
    ctx.fillStyle = (x / 32) % 2 === 0 ? '#ca8a04' : '#0f172a';
    ctx.beginPath();
    ctx.moveTo(x, 478);
    ctx.lineTo(x + 22, 478);
    ctx.lineTo(x + 6, 512);
    ctx.lineTo(x - 16, 512);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createDhdPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 512);

  // Concentric rings of DHD glyph keys
  [210, 140].forEach((radius, ringIdx) => {
    const count = ringIdx === 0 ? 19 : 19;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const x = 256 + Math.cos(a) * radius;
      const y = 256 + Math.sin(a) * radius;
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e0f2fe';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1 + ringIdx * 19).padStart(2, '0'), x, y);
    }
  });

  // Central glowing red dome ring
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(256, 256, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fb923c';
  ctx.lineWidth = 6;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBookWallPlaqueTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 192);
  grad.addColorStop(0, '#17120c');
  grad.addColorStop(1, '#2a1f14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('📖 LIVRE DES COORDONNÉES', 256, 74);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('Approchez-vous le long du mur pour l’ouvrir', 256, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBookCoverTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 340);
  grad.addColorStop(0, '#4c1d24');
  grad.addColorStop(1, '#280d12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 340);

  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 228, 312);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 136, 46, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 24px serif';
  ctx.textAlign = 'center';
  ctx.fillText('CODEX SGC', 128, 226);
  ctx.font = '18px serif';
  ctx.fillStyle = '#fde68a';
  ctx.fillText('COORDONNÉES', 128, 260);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _forward = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

export function TitanStargate3D() {
  const { navigatePlanet, playSound, quip, sayPing, openGlossary, setView } = useQuest();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [coordInput, setCoordInput] = useState('');
  const [statusText, setStatusText] = useState(
    'Porte des Étoiles en veille — lisez les coordonnées dans le livre le long du mur puis saisissez-les ici.'
  );
  const [lockedChevrons, setLockedChevrons] = useState<number>(0);
  const [dialingTarget, setDialingTarget] = useState<StargateDestination | null>(null);
  const [wormholeOpen, setWormholeOpen] = useState(false);
  const [isDialing, setIsDialing] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [nearBook, setNearBook] = useState(false);
  const [bookDistance, setBookDistance] = useState(11.4);
  const [nearElevator, setNearElevator] = useState(false);
  const [elevatorDir, setElevatorDir] = useState<'up' | null>(null);
  const [hoveredObj, setHoveredObj] = useState<'gate' | 'dhd' | 'book' | 'elevator' | null>(null);

  const hoveredObjRef = useRef<'gate' | 'dhd' | 'book' | 'elevator' | null>(null);

  const goSurfaceElevator = useCallback(() => {
    quip('Ascenseur Maglev SG1 : remontée panoramique vers la Surface de Titan (+120 m) !');
    setElevatorDir('up');
  }, [quip]);

  const finishElevatorUp = useCallback(() => {
    setElevatorDir(null);
    navigatePlanet('titan_surface');
  }, [navigatePlanet]);

  const gateAnimRef = useRef({
    lockedCount: 0,
    ringAngle: 0,
    targetRingAngle: 0,
    wormholeActive: false,
    kawooshTimer: 0,
  });

  const actionsRef = useRef({ navigatePlanet, playSound, quip, sayPing });
  actionsRef.current = { navigatePlanet, playSound, quip, sayPing };

  const navRef = useRef({
    posX: 0,
    posZ: 3.4,
    yaw: 0,
    pitch: 0.05,
    dragging: false,
    lastX: 0,
    lastY: 0,
    keys: new Set<string>(),
    stepPhase: 0,
    traversed: false,
    nearBook: false,
  });

  const holdKey = (code: string, active: boolean) => {
    if (active) navRef.current.keys.add(code);
    else navRef.current.keys.delete(code);
  };

  const dialingTimersRef = useRef<number[]>([]);

  const clearDialTimers = () => {
    dialingTimersRef.current.forEach((id) => window.clearTimeout(id));
    dialingTimersRef.current = [];
  };

  useEffect(() => {
    actionsRef.current.sayPing(
      'Salle Stargate SGC 🌀 : approche-toi du livre posé le long du mur à droite pour découvrir les coordonnées (Sylvana, Solis-II, Kharūn…), puis entre-les sur la console DHD !'
    );
    return () => clearDialTimers();
  }, []);

  // Build 3D Stargate SG-1 Gate Room
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b111c);
    scene.fog = new THREE.FogExp2(0x0d1524, 0.018);
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      62,
      (container.clientWidth || 800) / (container.clientHeight || 500),
      0.1,
      100
    );
    camera.rotation.order = 'YXZ';
    camera.position.set(0, 2.1, 3.4);

    // SGC Gate Room Lighting
    const hemi = new THREE.HemisphereLight(0x94a3b8, 0x1e293b, 0.95);
    scene.add(hemi);

    const overheadSpot = new THREE.DirectionalLight(0xe2e8f0, 1.9);
    overheadSpot.position.set(4, 15, 6);
    if (!isSoftwareGl) {
      overheadSpot.castShadow = true;
      overheadSpot.shadow.mapSize.set(1024, 1024);
      overheadSpot.shadow.camera.left = -16;
      overheadSpot.shadow.camera.right = 16;
      overheadSpot.shadow.camera.top = 16;
      overheadSpot.shadow.camera.bottom = -16;
      overheadSpot.shadow.bias = -0.0005;
    }
    scene.add(overheadSpot);

    const wormholeLight = new THREE.PointLight(0x38bdf8, 0, 28);
    wormholeLight.position.set(0, 4.35, -9.2);
    scene.add(wormholeLight);

    const disposables: { dispose: () => void }[] = [envTex];
    const interactiveTargets: THREE.Object3D[] = [];

    // 1. Subterranean Concrete & Steel Gate Room Enclosure
    const wallTex = createConcreteWallTexture(maxAniso);
    disposables.push(wallTex);
    const concreteMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.85,
      metalness: 0.12,
    });
    const steelFloorMat = new THREE.MeshStandardMaterial({
      color: 0x18202c,
      roughness: 0.55,
      metalness: 0.65,
    });
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.38,
      metalness: 0.82,
    });
    disposables.push(concreteMat, steelFloorMat, darkSteelMat);

    const floorGeo = new THREE.PlaneGeometry(24, 25.5);
    floorGeo.rotateX(-Math.PI / 2);
    const floor = new THREE.Mesh(floorGeo, steelFloorMat);
    floor.position.z = -1.7;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWallGeo = new THREE.BoxGeometry(24, 14, 0.8);
    const backWall = new THREE.Mesh(backWallGeo, concreteMat);
    backWall.position.set(0, 7, -14.2);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const sideWallGeo = new THREE.BoxGeometry(0.8, 14, 25.5);
    const leftWall = new THREE.Mesh(sideWallGeo, concreteMat);
    leftWall.position.set(-12, 7, -1.7);
    const rightWall = new THREE.Mesh(sideWallGeo, concreteMat);
    rightWall.position.set(12, 7, -1.7);
    scene.add(leftWall, rightWall);

    const ceilingGeo = new THREE.PlaneGeometry(24, 25.5);
    ceilingGeo.rotateX(Math.PI / 2);
    const ceiling = new THREE.Mesh(ceilingGeo, darkSteelMat);
    ceiling.position.set(0, 13.6, -1.7);
    scene.add(ceiling);

    // Rear Wall behind user (z = +10.6) directly facing the Stargate, pierced by a wide Panoramic Window
    const rearPierGeo = new THREE.BoxGeometry(4.4, 14, 0.85);
    const rearLeftPier = new THREE.Mesh(rearPierGeo, concreteMat);
    rearLeftPier.position.set(-9.8, 7, 10.6);
    const rearRightPier = new THREE.Mesh(rearPierGeo, concreteMat);
    rearRightPier.position.set(9.8, 7, 10.6);
    rearLeftPier.receiveShadow = true;
    rearRightPier.receiveShadow = true;

    const rearSillGeo = new THREE.BoxGeometry(15.2, 1.55, 0.9);
    const rearSill = new THREE.Mesh(rearSillGeo, concreteMat);
    rearSill.position.set(0, 0.775, 10.6);
    rearSill.receiveShadow = true;

    const rearHeaderGeo = new THREE.BoxGeometry(15.2, 6.2, 0.85);
    const rearHeader = new THREE.Mesh(rearHeaderGeo, concreteMat);
    rearHeader.position.set(0, 10.5, 10.6);

    const rearFrameHGeo = new THREE.BoxGeometry(15.5, 0.24, 1.0);
    const rearBottomTrim = new THREE.Mesh(rearFrameHGeo, darkSteelMat);
    rearBottomTrim.position.set(0, 1.58, 10.6);
    const rearTopTrim = new THREE.Mesh(rearFrameHGeo, darkSteelMat);
    rearTopTrim.position.set(0, 7.36, 10.6);
    const rearTransom = new THREE.Mesh(rearFrameHGeo, darkSteelMat);
    rearTransom.scale.set(0.98, 0.55, 0.52);
    rearTransom.position.set(0, 4.6, 10.6);

    const rearMullionGeo = new THREE.BoxGeometry(0.22, 5.85, 0.45);
    [-7.55, -3.8, 0, 3.8, 7.55].forEach((mx) => {
      const m = new THREE.Mesh(rearMullionGeo, darkSteelMat);
      m.position.set(mx, 4.46, 10.6);
      scene.add(m);
    });

    const rearGlassGeo = new THREE.PlaneGeometry(15.0, 5.7);
    const rearGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.08,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.78,
      ior: 1.52,
      thickness: 0.35,
      transparent: true,
      opacity: isSoftwareGl ? 0.32 : 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const rearGlass = new THREE.Mesh(rearGlassGeo, rearGlassMat);
    rearGlass.position.set(0, 4.46, 10.6);
    rearGlass.renderOrder = 6;
    scene.add(
      rearLeftPier,
      rearRightPier,
      rearSill,
      rearHeader,
      rearBottomTrim,
      rearTopTrim,
      rearTransom,
      rearGlass
    );

    // Exterior Observation Deck & Titan/Saturn Horizon Vista visible behind the rear window (z = 11..42)
    const deckFloorGeo = new THREE.BoxGeometry(20, 0.4, 4.2);
    const deckFloor = new THREE.Mesh(deckFloorGeo, darkSteelMat);
    deckFloor.position.set(0, 0.2, 13.0);
    const deckConsoleGeo = new THREE.BoxGeometry(7.6, 1.05, 0.9);
    const deckConsole = new THREE.Mesh(deckConsoleGeo, steelFloorMat);
    deckConsole.position.set(0, 0.95, 12.2);
    const deckScreenGeo = new THREE.BoxGeometry(6.8, 0.45, 0.08);
    const deckScreenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const deckScreen = new THREE.Mesh(deckScreenGeo, deckScreenMat);
    deckScreen.position.set(0, 1.65, 12.2);
    deckScreen.rotation.x = -0.35;
    scene.add(deckFloor, deckConsole, deckScreen);

    const extVistaBackdropGeo = new THREE.PlaneGeometry(54, 28);
    const extVistaBackdropMat = new THREE.MeshBasicMaterial({ color: 0x160f14 });
    const extVistaBackdrop = new THREE.Mesh(extVistaBackdropGeo, extVistaBackdropMat);
    extVistaBackdrop.position.set(0, 7.5, 36);
    extVistaBackdrop.rotation.y = Math.PI;
    scene.add(extVistaBackdrop);

    const extTitanGroundGeo = new THREE.PlaneGeometry(54, 24);
    extTitanGroundGeo.rotateX(-Math.PI / 2);
    const extTitanGroundMat = new THREE.MeshStandardMaterial({
      color: 0x7c4a1d,
      roughness: 0.9,
      metalness: 0.08,
    });
    const extTitanGround = new THREE.Mesh(extTitanGroundGeo, extTitanGroundMat);
    extTitanGround.position.set(0, 0.05, 24);
    scene.add(extTitanGround);

    const extSaturnGeo = new THREE.SphereGeometry(4.4, 28, 22);
    const extSaturnMat = new THREE.MeshStandardMaterial({
      color: 0xf4c47a,
      emissive: 0x9a5b13,
      emissiveIntensity: 0.42,
      roughness: 0.65,
    });
    const extSaturn = new THREE.Mesh(extSaturnGeo, extSaturnMat);
    extSaturn.position.set(4.5, 9.2, 31);
    const extSaturnRingGeo = new THREE.RingGeometry(5.6, 9.4, 48);
    extSaturnRingGeo.rotateX(-Math.PI / 2.35);
    const extSaturnRingMat = new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
    });
    const extSaturnRing = new THREE.Mesh(extSaturnRingGeo, extSaturnRingMat);
    extSaturnRing.position.copy(extSaturn.position);
    extSaturnRing.rotation.z = -0.25;
    scene.add(extSaturn, extSaturnRing);

    const vistaLight = new THREE.PointLight(0xfbbf24, 18, 34);
    vistaLight.position.set(0, 6.5, 16.5);
    const rearWallFill = new THREE.PointLight(0x7dd3fc, 10, 18);
    rearWallFill.position.set(0, 5.2, 7.5);
    scene.add(vistaLight, rearWallFill);

    // Structural blast ribs along ceiling & walls
    const ribGeo = new THREE.BoxGeometry(0.6, 13.6, 0.9);
    const crossBeamGeo = new THREE.BoxGeometry(23.5, 0.75, 0.9);
    [-11, -6, -1, 4, 8.8].forEach((rz) => {
      [-11.4, 11.4].forEach((rx) => {
        const rib = new THREE.Mesh(ribGeo, darkSteelMat);
        rib.position.set(rx, 6.8, rz);
        scene.add(rib);
      });
      const beam = new THREE.Mesh(crossBeamGeo, darkSteelMat);
      beam.position.set(0, 13.1, rz);
      scene.add(beam);
    });

    // SGC Upper Control Room Observation Window (top-left gallery)
    const obsFrameGeo = new THREE.BoxGeometry(6.8, 2.8, 0.5);
    const obsGlassGeo = new THREE.PlaneGeometry(6.0, 2.1);
    const obsGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0c4a6e,
      emissive: 0x0369a1,
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.8,
    });
    const obsFrame = new THREE.Mesh(obsFrameGeo, darkSteelMat);
    obsFrame.position.set(-6.4, 7.6, -13.6);
    const obsGlass = new THREE.Mesh(obsGlassGeo, obsGlassMat);
    obsGlass.position.set(-6.4, 7.6, -13.3);
    scene.add(obsFrame, obsGlass);

    // Steel Embarkation Ramp leading up to the Stargate
    const rampGeo = new THREE.BoxGeometry(4.6, 0.32, 11.5);
    const ramp = new THREE.Mesh(rampGeo, darkSteelMat);
    ramp.position.set(0, 0.42, -5.2);
    ramp.rotation.x = 0.065;
    ramp.receiveShadow = true;
    ramp.castShadow = true;
    scene.add(ramp);

    // Stargate Anchor Pedestal
    const plinthGeo = new THREE.BoxGeometry(6.4, 1.35, 1.8);
    const plinth = new THREE.Mesh(plinthGeo, darkSteelMat);
    plinth.position.set(0, 0.68, -11.5);
    scene.add(plinth);

    disposables.push(
      floorGeo,
      backWallGeo,
      sideWallGeo,
      ceilingGeo,
      rearPierGeo,
      rearSillGeo,
      rearHeaderGeo,
      rearFrameHGeo,
      rearMullionGeo,
      rearGlassGeo,
      rearGlassMat,
      deckFloorGeo,
      deckConsoleGeo,
      deckScreenGeo,
      deckScreenMat,
      extVistaBackdropGeo,
      extVistaBackdropMat,
      extTitanGroundGeo,
      extTitanGroundMat,
      extSaturnGeo,
      extSaturnMat,
      extSaturnRingGeo,
      extSaturnRingMat,
      ribGeo,
      crossBeamGeo,
      obsFrameGeo,
      obsGlassGeo,
      obsGlassMat,
      rampGeo,
      plinthGeo
    );

    // 2. Stargate SG-1 Composite 3D Ring + Rotating Glyph Ring + 9 Locking Chevrons + Event Horizon
    const gateGroup = new THREE.Group();
    gateGroup.position.set(0, 4.38, -11.5);
    scene.add(gateGroup);

    const outerRingGeo = new THREE.TorusGeometry(3.88, 0.44, 18, 64);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.85,
      roughness: 0.28,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.castShadow = true;
    gateGroup.add(outerRing);

    const trimRingGeo = new THREE.TorusGeometry(4.28, 0.09, 10, 64);
    const trimRingMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.9,
      roughness: 0.2,
    });
    const trimRing = new THREE.Mesh(trimRingGeo, trimRingMat);
    trimRing.position.z = 0.24;
    gateGroup.add(trimRing);

    // Rotating Inner Glyph Track
    const glyphTex = createGlyphRingTexture(maxAniso);
    const glyphRingGeo = new THREE.CylinderGeometry(3.52, 3.52, 0.34, 48, 1, true);
    glyphRingGeo.rotateX(Math.PI / 2);
    const glyphRingMat = new THREE.MeshStandardMaterial({
      map: glyphTex,
      roughness: 0.42,
      metalness: 0.65,
      side: THREE.DoubleSide,
    });
    const glyphDiscGeo = new THREE.RingGeometry(3.16, 3.68, 48);
    const glyphRingGroup = new THREE.Group();
    const glyphCyl = new THREE.Mesh(glyphRingGeo, glyphRingMat);
    const glyphFront = new THREE.Mesh(glyphDiscGeo, glyphRingMat);
    glyphFront.position.z = 0.22;
    glyphRingGroup.add(glyphCyl, glyphFront);
    gateGroup.add(glyphRingGroup);

    // 9 Mechanical Locking Chevrons around the outer ring (index 0 at 12 o'clock = Point of Origin)
    const chevHousingGeo = new THREE.BoxGeometry(0.68, 0.82, 0.96);
    const chevCoreGeo = new THREE.ConeGeometry(0.24, 0.56, 4);
    chevCoreGeo.rotateZ(Math.PI);
    chevCoreGeo.rotateY(Math.PI / 4);
    const chevClampGeo = new THREE.BoxGeometry(0.46, 0.3, 0.98);

    const chevrons: {
      group: THREE.Group;
      clamp: THREE.Mesh;
      coreMat: THREE.MeshStandardMaterial;
      baseR: number;
      angle: number;
    }[] = [];

    for (let i = 0; i < 9; i++) {
      // Index 0 at top (+Y), then clockwise around the gate
      const angle = Math.PI / 2 - (i / 9) * Math.PI * 2;
      const cg = new THREE.Group();
      const baseR = 4.02;
      cg.position.set(Math.cos(angle) * baseR, Math.sin(angle) * baseR, 0.08);
      cg.rotation.z = angle - Math.PI / 2;

      const housing = new THREE.Mesh(chevHousingGeo, darkSteelMat);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0xea580c,
        emissiveIntensity: 0.05,
        roughness: 0.25,
        metalness: 0.3,
      });
      disposables.push(coreMat);

      const core = new THREE.Mesh(chevCoreGeo, coreMat);
      core.position.set(0, -0.04, 0.34);

      const clamp = new THREE.Mesh(chevClampGeo, outerRingMat);
      clamp.position.set(0, 0.26, 0.05);

      cg.add(housing, core, clamp);
      gateGroup.add(cg);
      chevrons.push({ group: cg, clamp, coreMat, baseR, angle });
    }

    // Event Horizon + Kawoosh Vortex
    const horizonTex = createEventHorizonTexture(maxAniso);
    const horizonGeo = new THREE.CircleGeometry(3.22, 48);
    const horizonMat = new THREE.MeshStandardMaterial({
      map: horizonTex,
      emissiveMap: horizonTex,
      emissive: new THREE.Color(0x7dd3fc),
      emissiveIntensity: 1.35,
      transparent: true,
      opacity: 0.92,
      roughness: 0.08,
      metalness: 0.2,
      side: THREE.DoubleSide,
    });
    const horizonMesh = new THREE.Mesh(horizonGeo, horizonMat);
    horizonMesh.visible = false;
    gateGroup.add(horizonMesh);

    const kawooshGeo = new THREE.ConeGeometry(2.6, 6.2, 24, 1, true);
    kawooshGeo.rotateX(Math.PI / 2);
    const kawooshMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const kawooshMesh = new THREE.Mesh(kawooshGeo, kawooshMat);
    kawooshMesh.position.z = 2.6;
    kawooshMesh.visible = false;
    gateGroup.add(kawooshMesh);

    // Hit box on Stargate
    const gateHitGeo = new THREE.BoxGeometry(8.6, 8.6, 1.8);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const gateHit = new THREE.Mesh(gateHitGeo, hitMat);
    gateHit.userData.kind = 'gate';
    gateGroup.add(gateHit);
    interactiveTargets.push(gateHit);

    disposables.push(
      outerRingGeo,
      outerRingMat,
      trimRingGeo,
      trimRingMat,
      glyphTex,
      glyphRingGeo,
      glyphRingMat,
      glyphDiscGeo,
      chevHousingGeo,
      chevCoreGeo,
      chevClampGeo,
      horizonTex,
      horizonGeo,
      horizonMat,
      kawooshGeo,
      kawooshMat,
      gateHitGeo,
      hitMat
    );

    // 3. 3D DHD / Coordinate Dialing Console Pedestal inside Gate Room
    const dhdGroup = new THREE.Group();
    dhdGroup.position.set(3.2, 0, -4.4);
    dhdGroup.lookAt(0, 0, 3.4);
    scene.add(dhdGroup);

    const dhdPedGeo = new THREE.CylinderGeometry(0.42, 0.58, 1.15, 14);
    const dhdPed = new THREE.Mesh(dhdPedGeo, darkSteelMat);
    dhdPed.position.y = 0.58;
    dhdPed.castShadow = true;
    dhdGroup.add(dhdPed);

    const dhdTex = createDhdPanelTexture();
    const dhdTopGeo = new THREE.CylinderGeometry(0.76, 0.55, 0.22, 20);
    const dhdTopMat = new THREE.MeshStandardMaterial({
      map: dhdTex,
      emissiveMap: dhdTex,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.55,
    });
    const dhdTop = new THREE.Mesh(dhdTopGeo, dhdTopMat);
    dhdTop.position.y = 1.18;
    dhdTop.rotation.x = 0.42;
    dhdGroup.add(dhdTop);

    const dhdOrbGeo = new THREE.SphereGeometry(0.18, 16, 12);
    const dhdOrbMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.1,
      roughness: 0.15,
    });
    const dhdOrb = new THREE.Mesh(dhdOrbGeo, dhdOrbMat);
    dhdOrb.position.set(0, 1.32, 0.06);
    dhdGroup.add(dhdOrb);

    const dhdHitGeo = new THREE.BoxGeometry(1.8, 2.0, 1.8);
    const dhdHit = new THREE.Mesh(dhdHitGeo, hitMat);
    dhdHit.position.y = 1.0;
    dhdHit.userData.kind = 'dhd';
    dhdGroup.add(dhdHit);
    interactiveTargets.push(dhdHit);

    disposables.push(dhdPedGeo, dhdTex, dhdTopGeo, dhdTopMat, dhdOrbGeo, dhdOrbMat, dhdHitGeo);

    // 4. 3D Coordinates Book on a Wall Lectern & Bookshelf along the Right Wall
    const bookStation = new THREE.Group();
    bookStation.position.set(BOOK_POS.x, 0, BOOK_POS.z);
    bookStation.rotation.y = -Math.PI / 2; // Facing inward (-X) toward the center of the Gate Room
    scene.add(bookStation);

    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x451a03,
      roughness: 0.72,
      metalness: 0.1,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.28,
      metalness: 0.85,
    });
    const parchmentMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.88,
      metalness: 0.02,
    });
    const coverTex = createBookCoverTexture();
    const coverMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      roughness: 0.45,
      metalness: 0.15,
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.65,
      roughness: 0.35,
    });
    disposables.push(woodMat, brassMat, parchmentMat, coverTex, coverMat, ribbonMat);

    // Wall Bookshelf Niche mounted flush along the right wall behind the lectern
    const shelfBackGeo = new THREE.BoxGeometry(2.6, 3.3, 0.45);
    const shelfBoardGeo = new THREE.BoxGeometry(2.4, 0.12, 0.42);
    const propBookGeo = new THREE.BoxGeometry(0.18, 0.62, 0.28);
    const shelfBack = new THREE.Mesh(shelfBackGeo, woodMat);
    shelfBack.position.set(0, 1.65, -1.18);
    bookStation.add(shelfBack);

    [0.95, 1.85, 2.75].forEach((sy, sIdx) => {
      const board = new THREE.Mesh(shelfBoardGeo, brassMat);
      board.position.set(0, sy, -0.96);
      bookStation.add(board);

      for (let b = -3; b <= 3; b++) {
        if ((b + sIdx) % 3 === 0) continue;
        const tome = new THREE.Mesh(propBookGeo, b % 2 === 0 ? coverMat : darkSteelMat);
        tome.position.set(b * 0.28, sy + 0.36, -0.96);
        bookStation.add(tome);
      }
    });

    // Illuminated Wall Plaque above the book station
    const plaqueTex = createBookWallPlaqueTexture();
    const plaqueGeo = new THREE.PlaneGeometry(2.5, 0.94);
    const plaqueMat = new THREE.MeshBasicMaterial({ map: plaqueTex });
    const wallPlaque = new THREE.Mesh(plaqueGeo, plaqueMat);
    wallPlaque.position.set(0, 3.85, -1.25);
    bookStation.add(wallPlaque);

    // Carved Pedestal Lectern
    const lecBaseGeo = new THREE.CylinderGeometry(0.46, 0.62, 0.22, 12);
    const lecPostGeo = new THREE.CylinderGeometry(0.18, 0.24, 1.05, 12);
    const lecDeskGeo = new THREE.BoxGeometry(1.15, 0.1, 0.85);
    const lecBase = new THREE.Mesh(lecBaseGeo, woodMat);
    lecBase.position.y = 0.11;
    const lecPost = new THREE.Mesh(lecPostGeo, woodMat);
    lecPost.position.y = 0.72;
    const lecDesk = new THREE.Mesh(lecDeskGeo, woodMat);
    lecDesk.position.y = 1.24;
    lecDesk.rotation.x = 0.44;
    bookStation.add(lecBase, lecPost, lecDesk);

    // Ornate 3D Coordinates Codex Book sitting on the lectern slope
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0, 1.32, 0.04);
    bookGroup.rotation.x = 0.44;
    bookStation.add(bookGroup);

    const bookCoverGeo = new THREE.BoxGeometry(0.76, 0.06, 0.56);
    const bookPagesGeo = new THREE.BoxGeometry(0.7, 0.14, 0.5);
    const bookTopGeo = new THREE.BoxGeometry(0.76, 0.05, 0.56);
    const spineGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.56, 12, 1, false, 0, Math.PI);
    spineGeo.rotateX(Math.PI / 2);
    const cornerGeo = new THREE.BoxGeometry(0.12, 0.065, 0.12);
    const ribbonGeo = new THREE.BoxGeometry(0.06, 0.02, 0.24);
    const auraRingGeo = new THREE.TorusGeometry(0.56, 0.025, 8, 32);
    const auraRingMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.75,
    });

    const bottomCover = new THREE.Mesh(bookCoverGeo, coverMat);
    bottomCover.position.y = 0.02;
    const pagesBlock = new THREE.Mesh(bookPagesGeo, parchmentMat);
    pagesBlock.position.y = 0.1;
    const topCover = new THREE.Mesh(bookTopGeo, coverMat);
    topCover.position.y = 0.19;
    const spine = new THREE.Mesh(spineGeo, brassMat);
    spine.position.set(-0.37, 0.105, 0);
    spine.rotation.z = Math.PI / 2;

    const bookmark = new THREE.Mesh(ribbonGeo, ribbonMat);
    bookmark.position.set(0.16, 0.12, 0.3);
    bookmark.rotation.x = 0.25;

    bookGroup.add(bottomCover, pagesBlock, topCover, spine, bookmark);

    [
      [0.33, 0.23],
      [0.33, -0.23],
    ].forEach(([cx, cz]) => {
      const corner = new THREE.Mesh(cornerGeo, brassMat);
      corner.position.set(cx, 0.195, cz);
      bookGroup.add(corner);
    });

    const bookAura = new THREE.Mesh(auraRingGeo, auraRingMat);
    bookAura.rotation.x = Math.PI / 2;
    bookAura.position.y = 0.24;
    bookGroup.add(bookAura);

    // Warm spotlight over the Book along the wall
    const bookLight = new THREE.PointLight(0xfbbf24, 5.5, 9);
    bookLight.position.set(0, 2.9, 0.25);
    bookStation.add(bookLight);

    const bookHitGeo = new THREE.BoxGeometry(2.2, 2.6, 2.2);
    const bookHit = new THREE.Mesh(bookHitGeo, hitMat);
    bookHit.position.set(0, 1.4, -0.1);
    bookHit.userData.kind = 'book';
    bookStation.add(bookHit);
    interactiveTargets.push(bookHit);

    // 4. Ultra-Modern Panoramic Titanium & Smoked-Glass Maglev Elevator → Titan Surface!
    const ELEV_POS = { x: -10.85, z: 3.6 };
    const elevGroup = new THREE.Group();
    elevGroup.position.set(ELEV_POS.x, 0, ELEV_POS.z);
    elevGroup.rotation.y = Math.PI * 0.5;

    const elevFrame = new THREE.Mesh(new THREE.BoxGeometry(3.85, 4.45, 0.55), darkSteelMat);
    elevFrame.position.y = 2.22;
    const elevBrushedMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.94 });
    const elevCyanMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.55,
      roughness: 0.15,
    });
    const elevAmberMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    });
    const elevGlassDoorMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.42,
      roughness: 0.06,
      metalness: 0.2,
      depthWrite: false,
    });
    const elevShaftBackMat = new THREE.MeshStandardMaterial({
      color: 0x06162b,
      emissive: 0x082f49,
      emissiveIntensity: 0.75,
      roughness: 0.28,
      metalness: 0.65,
    });

    // Illuminated recessed panoramic maglev shaft interior behind the smoked-glass doors
    const shaftBack = new THREE.Mesh(new THREE.BoxGeometry(2.68, 3.35, 0.08), elevShaftBackMat);
    shaftBack.position.set(0, 1.68, 0.16);
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.32, 0.08), elevCyanMat);
    railL.position.set(-0.92, 1.68, 0.21);
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.32, 0.08), elevCyanMat);
    railR.position.set(0.92, 1.68, 0.21);
    const ceilingStrip = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.22), elevCyanMat);
    ceilingStrip.position.set(0, 3.28, 0.22);

    // Sweeping chamfered brushed-titanium portal fins flanking the doors
    const sideFinGeo = new THREE.BoxGeometry(0.28, 4.15, 0.72);
    const finL = new THREE.Mesh(sideFinGeo, elevBrushedMat);
    finL.position.set(-1.52, 2.08, 0.22);
    const finR = new THREE.Mesh(sideFinGeo, elevBrushedMat);
    finR.position.set(1.52, 2.08, 0.22);
    const sideLightGeo = new THREE.BoxGeometry(0.07, 3.55, 0.08);
    const sLightL = new THREE.Mesh(sideLightGeo, elevCyanMat);
    sLightL.position.set(-1.38, 1.85, 0.56);
    const sLightR = new THREE.Mesh(sideLightGeo, elevCyanMat);
    sLightR.position.set(1.38, 1.85, 0.56);

    // Dual smoked-glass sliding doors with thin brushed-titanium stiles & luminous laser seal
    const doorGlassGeo = new THREE.BoxGeometry(1.26, 3.3, 0.08);
    const doorLeft = new THREE.Mesh(doorGlassGeo, elevGlassDoorMat);
    doorLeft.position.set(-0.65, 1.65, 0.34);
    doorLeft.renderOrder = 2;
    const doorRight = new THREE.Mesh(doorGlassGeo, elevGlassDoorMat);
    doorRight.position.set(0.65, 1.65, 0.34);
    doorRight.renderOrder = 2;
    const doorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.04, 3.3, 0.1), elevCyanMat);
    doorSeam.position.set(0, 1.65, 0.36);
    const doorHandleGeo = new THREE.BoxGeometry(0.04, 0.85, 0.05);
    const handleL = new THREE.Mesh(doorHandleGeo, elevBrushedMat);
    handleL.position.set(-0.14, 1.48, 0.4);
    const handleR = new THREE.Mesh(doorHandleGeo, elevBrushedMat);
    handleR.position.set(0.14, 1.48, 0.4);

    // Sleek wall-mounted glass touchscreen destination kiosk
    const panelBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.86, 0.12), darkSteelMat);
    panelBox.position.set(1.88, 1.42, 0.3);
    const callScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.68), elevShaftBackMat);
    callScreen.position.set(1.88, 1.42, 0.365);
    const callBtnMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const callBtn = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.09, 20), callBtnMat);
    callBtn.position.set(1.88, 1.56, 0.372);
    const floorStrip = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.03, 0.9), elevCyanMat);
    floorStrip.position.set(0, 0.015, 0.65);

    const elevCanvas = document.createElement('canvas');
    elevCanvas.width = 512;
    elevCanvas.height = 128;
    const ectx = elevCanvas.getContext('2d')!;
    ectx.fillStyle = '#040c1c';
    ectx.fillRect(0, 0, 512, 128);
    ectx.strokeStyle = '#22d3ee';
    ectx.lineWidth = 6;
    ectx.strokeRect(4, 4, 504, 120);
    ectx.fillStyle = '#67e8f9';
    ectx.font = 'bold 22px system-ui, sans-serif';
    ectx.textAlign = 'center';
    ectx.fillText('ASCENSEUR MAGLEV SG1 · -120 m → 0 m', 256, 46);
    ectx.fillStyle = '#f8fafc';
    ectx.font = 'bold 34px system-ui, sans-serif';
    ectx.fillText('↑ SURFACE DE TITAN', 256, 96);
    const elevSignTex = new THREE.CanvasTexture(elevCanvas);
    elevSignTex.colorSpace = THREE.SRGBColorSpace;
    const elevSignGeo = new THREE.PlaneGeometry(3.45, 0.86);
    const elevSignMat = new THREE.MeshBasicMaterial({ map: elevSignTex });
    const elevSign = new THREE.Mesh(elevSignGeo, elevSignMat);
    elevSign.position.set(0, 3.86, 0.34);

    // Header accent bar
    const headerBar = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.06, 0.12), elevAmberMat);
    headerBar.position.set(0, 4.38, 0.34);

    const elevHitGeo = new THREE.BoxGeometry(4.1, 4.4, 1.8);
    const elevHit = new THREE.Mesh(elevHitGeo, hitMat);
    elevHit.position.set(0, 2.2, 0.45);
    elevHit.userData.kind = 'elevator';

    elevGroup.add(
      elevFrame,
      shaftBack,
      railL,
      railR,
      ceilingStrip,
      finL,
      finR,
      sLightL,
      sLightR,
      doorLeft,
      doorRight,
      doorSeam,
      handleL,
      handleR,
      panelBox,
      callScreen,
      callBtn,
      floorStrip,
      elevSign,
      headerBar,
      elevHit
    );
    scene.add(elevGroup);
    interactiveTargets.push(elevHit);
    disposables.push(
      elevBrushedMat,
      elevCyanMat,
      elevAmberMat,
      elevGlassDoorMat,
      elevShaftBackMat,
      sideFinGeo,
      sideLightGeo,
      doorGlassGeo,
      doorHandleGeo,
      callBtnMat,
      elevSignTex,
      elevSignGeo,
      elevSignMat,
      elevHitGeo
    );

    disposables.push(
      shelfBackGeo,
      shelfBoardGeo,
      propBookGeo,
      plaqueTex,
      plaqueGeo,
      plaqueMat,
      lecBaseGeo,
      lecPostGeo,
      lecDeskGeo,
      bookCoverGeo,
      bookPagesGeo,
      bookTopGeo,
      spineGeo,
      cornerGeo,
      ribbonGeo,
      auraRingGeo,
      auraRingMat,
      bookHitGeo
    );

    // Controls & Raycasting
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

    const pickTarget = (clientX: number, clientY: number): 'gate' | 'dhd' | 'book' | 'elevator' | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(interactiveTargets, false);
      return (hits[0]?.object.userData.kind as 'gate' | 'dhd' | 'book' | 'elevator' | undefined) ?? null;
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
        c.pitch = Math.max(-0.45, Math.min(0.55, c.pitch - dy * 0.003 * sens));
      }
      if (e.pointerType !== 'touch') {
        const now = performance.now();
        if (now - lastHover > 55) {
          lastHover = now;
          const hit = pickTarget(e.clientX, e.clientY);
          hoveredObjRef.current = hit;
          setHoveredObj(hit);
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
        if (hit === 'book') {
          const dist = Math.hypot(navRef.current.posX - BOOK_POS.x, navRef.current.posZ - BOOK_POS.z);
          if (dist <= BOOK_INTERACT_DIST) {
            actionsRef.current.playSound('ok');
            setBookOpen(true);
          } else {
            actionsRef.current.playSound('ko');
            actionsRef.current.quip(
              `Approche-toi du livre le long du mur (${dist.toFixed(1)} m) avec les flèches pour l’ouvrir !`
            );
          }
        } else if (hit === 'dhd') {
          setDockOpen(true);
          window.setTimeout(() => inputRef.current?.focus(), 40);
          actionsRef.current.quip('Console DHD prête : entre tes coordonnées !');
        } else if (hit === 'elevator') {
          actionsRef.current.quip('Ascenseur SG1 : remontée vers la Surface de Titan (+120 m) !');
          setElevatorDir('up');
        } else if (hit === 'gate' && gateAnimRef.current.wormholeActive) {
          // Dispatch custom event handled below cleanly with current target
          window.dispatchEvent(new CustomEvent('titan-stargate-enter'));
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
      if (c.keys.has('ArrowLeft') || c.keys.has('KeyQ')) c.yaw += 1.5 * dt;
      if (c.keys.has('ArrowRight') || c.keys.has('KeyD')) c.yaw -= 1.5 * dt;

      const speed = 5.8 * dt;
      _forward.set(-Math.sin(c.yaw), 0, -Math.cos(c.yaw));
      void _up;
      if (c.keys.has('ArrowUp') || c.keys.has('KeyW') || c.keys.has('KeyZ')) {
        c.posX += _forward.x * speed;
        c.posZ += _forward.z * speed;
        moving = true;
      }
      if (c.keys.has('ArrowDown') || c.keys.has('KeyS')) {
        c.posX -= _forward.x * speed;
        c.posZ -= _forward.z * speed;
        moving = true;
      }
      c.posX = THREE.MathUtils.clamp(c.posX, -9.2, 9.1);
      c.posZ = THREE.MathUtils.clamp(c.posZ, -10.8, 8.6);
      if (moving) c.stepPhase += dt * 8.5;

      // Track distance to Book along the right wall
      const distBook = Math.hypot(c.posX - BOOK_POS.x, c.posZ - BOOK_POS.z);
      const isCloseToBook = distBook <= BOOK_INTERACT_DIST;
      if (isCloseToBook !== c.nearBook) {
        c.nearBook = isCloseToBook;
        setNearBook(isCloseToBook);
        setBookDistance(Math.round(distBook * 10) / 10);
      } else if (moving) {
        setBookDistance(Math.round(distBook * 10) / 10);
      }

      const distElev = Math.hypot(c.posX - -10.85, c.posZ - 3.6);
      setNearElevator((prev) => {
        const next = distElev < 4.6;
        return prev !== next ? next : prev;
      });

      // Gently animate book aura when player is nearby
      auraRingMat.opacity = isCloseToBook ? 0.55 + Math.sin(elapsed * 4.5) * 0.35 : 0.25;
      bookAura.rotation.z = elapsed * 0.9;
      bookLight.intensity = isCloseToBook ? 6.8 + Math.sin(elapsed * 3.5) * 1.2 : 4.6;

      // Elevation follows the SGC ramp as player walks toward the Stargate
      const rampElevation = c.posZ < 0.6 ? THREE.MathUtils.clamp((-c.posZ + 0.6) * 0.072, 0, 0.85) : 0;
      camera.position.set(
        c.posX,
        2.05 + rampElevation + Math.sin(c.stepPhase) * (moving ? 0.03 : 0),
        c.posZ
      );
      camera.rotation.set(c.pitch, c.yaw, 0);

      // Walk straight into active Stargate to traverse!
      if (
        gateAnimRef.current.wormholeActive &&
        !c.traversed &&
        c.posZ < -9.8 &&
        Math.abs(c.posX) < 2.6
      ) {
        c.traversed = true;
        window.dispatchEvent(new CustomEvent('titan-stargate-enter'));
      }

      // Animate Stargate glyph ring, chevrons & Event Horizon
      const g = gateAnimRef.current;
      g.ringAngle = THREE.MathUtils.damp(g.ringAngle, g.targetRingAngle, 3.6, dt);
      glyphRingGroup.rotation.z = g.ringAngle;

      // Order in which 7 chevrons light up visually (chevrons 1..6 + top chevron 0 last!)
      const lockOrder = [1, 2, 3, 4, 5, 6, 0];
      chevrons.forEach((ch, idx) => {
        const orderIdx = lockOrder.indexOf(idx);
        const lit = orderIdx !== -1 && orderIdx < g.lockedCount;
        const targetGlow = lit ? 2.1 : 0.06;
        ch.coreMat.emissiveIntensity = THREE.MathUtils.damp(ch.coreMat.emissiveIntensity, targetGlow, 8, dt);
        const targetClampY = lit ? 0.08 : 0.26;
        ch.clamp.position.y = THREE.MathUtils.damp(ch.clamp.position.y, targetClampY, 10, dt);
      });

      if (g.wormholeActive) {
        horizonMesh.visible = true;
        horizonMesh.rotation.z = elapsed * 0.35;
        const pulse = 1 + Math.sin(elapsed * 4.2) * 0.015;
        horizonMesh.scale.set(pulse, pulse, 1);
        horizonMat.emissiveIntensity = 1.25 + Math.sin(elapsed * 6.5) * 0.25;
        wormholeLight.intensity = THREE.MathUtils.damp(wormholeLight.intensity, 18, 6, dt);

        if (g.kawooshTimer > 0) {
          g.kawooshTimer = Math.max(0, g.kawooshTimer - dt);
          kawooshMesh.visible = true;
          const u = Math.sin((g.kawooshTimer / 1.1) * Math.PI);
          kawooshMesh.scale.set(0.6 + u * 0.65, 0.6 + u * 0.65, 0.2 + u * 1.15);
          kawooshMat.opacity = u * 0.72;
        } else {
          kawooshMesh.visible = false;
        }
      } else {
        horizonMesh.visible = false;
        kawooshMesh.visible = false;
        wormholeLight.intensity = THREE.MathUtils.damp(wormholeLight.intensity, 0, 8, dt);
      }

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

  const enterWormhole = () => {
    if (!wormholeOpen || !dialingTarget) return;
    playSound('launch');
    quip(`Vortex vers ${dialingTarget.label} !`);
    sayPing(`🌀 Passage de la Porte des Étoiles vers ${dialingTarget.label} (${dialingTarget.address}).`);
    navigatePlanet(dialingTarget.planet);
  };

  useEffect(() => {
    const onEnterEvent = () => {
      enterWormhole();
    };
    window.addEventListener('titan-stargate-enter', onEnterEvent);
    return () => window.removeEventListener('titan-stargate-enter', onEnterEvent);
  });

  const startDialing = (overrideCoord?: string) => {
    const raw = (overrideCoord ?? coordInput).trim();
    const resolved = resolveCoordinateInput(raw);

    clearDialTimers();
    gateAnimRef.current.wormholeActive = false;
    gateAnimRef.current.lockedCount = 0;
    navRef.current.traversed = false;
    setWormholeOpen(false);
    setLockedChevrons(0);

    if (!resolved) {
      setIsDialing(false);
      setDialingTarget(null);
      playSound('ko');
      setStatusText(
        'Chevron 7 refusé — coordonnées inconnues. Exemple : « JUPITER », « NY », « CHAOS » ou « 12-26-07-33-15-20-01 ».'
      );
      return;
    }

    if (overrideCoord) setCoordInput(resolved.address);
    setDialingTarget(resolved);
    setIsDialing(true);
    setStatusText(`Composition en cours vers ${resolved.label} (${resolved.address})…`);

    resolved.chevrons.forEach((glyph, idx) => {
      const t = window.setTimeout(() => {
        const count = idx + 1;
        setLockedChevrons(count);
        gateAnimRef.current.lockedCount = count;
        gateAnimRef.current.targetRingAngle += (idx % 2 === 0 ? 1 : -1) * (0.48 + (glyph % 9) * 0.14);
        playSound(count === 7 ? 'win' : 'ok');

        if (count < 7) {
          setStatusText(`Chevron ${count} encodé (symbole ${String(glyph).padStart(2, '0')})…`);
        } else {
          gateAnimRef.current.wormholeActive = true;
          gateAnimRef.current.kawooshTimer = 1.1;
          setIsDialing(false);
          setWormholeOpen(true);
          setStatusText(
            `Chevron 7 verrouillé ! Vortex ouvert vers ${resolved.label}. Avancez dans la porte ou cliquez sur « Franchir la Porte ».`
          );
          sayPing(`🌀 Porte activée vers ${resolved.label} !`);
        }
      }, (idx + 1) * 320);
      dialingTimersRef.current.push(t);
    });
  };

  const closeWormhole = () => {
    clearDialTimers();
    gateAnimRef.current.wormholeActive = false;
    gateAnimRef.current.lockedCount = 0;
    navRef.current.traversed = false;
    setIsDialing(false);
    setWormholeOpen(false);
    setLockedChevrons(0);
    setDialingTarget(null);
    setStatusText('Vortex refermé · Porte des Étoiles prête pour de nouvelles coordonnées.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startDialing();
  };

  const displayChevrons = useMemo(
    () => dialingTarget?.chevrons ?? [0, 0, 0, 0, 0, 0, 0],
    [dialingTarget]
  );

  const pandoraDest = useMemo(
    () => STARGATE_ADDRESS_BOOK.find((d) => d.planet === 'pandora')!,
    []
  );
  const tataouineDest = useMemo(
    () => STARGATE_ADDRESS_BOOK.find((d) => d.planet === 'tataouine')!,
    []
  );
  const arrakisDest = useMemo(
    () => STARGATE_ADDRESS_BOOK.find((d) => d.planet === 'arakis')!,
    []
  );
  const classicDests = useMemo(
    () =>
      STARGATE_ADDRESS_BOOK.filter(
        (d) => d.planet !== 'pandora' && d.planet !== 'tataouine' && d.planet !== 'arakis'
      ),
    []
  );

  const showHandCursor =
    (hoveredObj === 'book' && nearBook) ||
    hoveredObj === 'dhd' ||
    hoveredObj === 'elevator' ||
    (hoveredObj === 'gate' && wormholeOpen);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white">
            🌀 Titan · Salle de la Porte des Étoiles (SGC)
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Déplacez-vous jusqu’au <strong>Livre des Coordonnées</strong> posé le long du mur de droite pour
            l’ouvrir, puis saisissez vos coordonnées sur la console DHD.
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
            onClick={goSurfaceElevator}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-950/70 px-3.5 py-2 text-sm font-bold text-amber-200 hover:bg-amber-900/70 cursor-pointer"
          >
            🛗 Ascenseur → Surface
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet('titan_ai')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-[#071f2e] px-3.5 py-2 text-sm font-bold text-cyan-200 hover:bg-cyan-900/60 cursor-pointer"
          >
            🤖 Sanctuaire IA (sous-sol)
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
            onClick={() => navigatePlanet('station')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <Rocket className="h-4 w-4 text-teal-300" />
            Retour à la Station
          </button>
        </div>
      </div>

      {/* 3D SGC Gate Room Viewport */}
      <div
        ref={viewportRef}
        className="relative h-[min(74dvh,760px)] min-h-[380px] sm:h-[min(86vh,780px)] sm:min-h-[540px] w-full overflow-hidden rounded-xl border-2 border-teal-700/60 bg-[#0b111c] shadow-2xl touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div
          ref={mountRef}
          style={showHandCursor ? { cursor: HAND_CURSOR } : undefined}
          className={`h-full w-full touch-none ${
            showHandCursor
              ? ''
              : hoveredObj === 'book' && !nearBook
                ? 'cursor-not-allowed'
                : 'cursor-grab active:cursor-grabbing'
          }`}
        />

        {/* Minimal Crosshair */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-teal-300/60"
        />

        {/* Top-Left Live Chevron / Gate Telemetry */}
        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[calc(100%-68px)] sm:max-w-md rounded-lg border border-teal-500/45 bg-[#07161b]/92 px-3 py-2 sm:px-3.5 text-xs text-teal-50">
          <div className="flex items-center gap-2 font-bold text-teal-300">
            <Compass className="h-3.5 w-3.5 shrink-0" />
            <span>SGC · Base Titan · {wormholeOpen ? 'Vortex actif' : isDialing ? 'Composition…' : 'En veille'}</span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {displayChevrons.map((sym, idx) => {
              const lit = idx < lockedChevrons;
              return (
                <span
                  key={idx}
                  className={`inline-flex h-6 min-w-7 items-center justify-center rounded border px-1 font-mono text-[11px] font-bold tabular-nums transition-colors ${
                    lit
                      ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                      : 'border-teal-800/75 bg-[#0b2228] text-teal-200/60'
                  }`}
                >
                  {lit ? String(sym).padStart(2, '0') : `C${idx + 1}`}
                </span>
              );
            })}
          </div>
          <div className="mt-1.5 text-[11px] text-teal-100/80">
            Déplacement : Z/Q/S/D, Flèches ou pad tactile · Livre :{' '}
            <span className={nearBook ? 'font-bold text-amber-300' : 'text-teal-200/60'}>
              {nearBook ? 'à portée !' : `${bookDistance.toFixed(1)} m`}
            </span>
          </div>
          {hoveredObj === 'book' && nearBook && (
            <div className="mt-1 font-semibold text-amber-300">
              ✋ Cliquer pour ouvrir le Livre des Coordonnées
            </div>
          )}
          {hoveredObj === 'book' && !nearBook && (
            <div className="mt-1 text-amber-200/90">
              Approchez-vous à moins de {BOOK_INTERACT_DIST} m du livre pour l’ouvrir
            </div>
          )}
          {hoveredObj === 'dhd' && (
            <div className="mt-1 text-teal-300">✋ Cliquer sur le DHD pour saisir des coordonnées</div>
          )}
          {hoveredObj === 'elevator' && (
            <div className="mt-1 text-cyan-300">✋ Cliquer sur l’ascenseur Maglev pour remonter à la surface</div>
          )}
          {hoveredObj === 'gate' && wormholeOpen && (
            <div className="mt-1 text-emerald-300">✋ Cliquer sur le vortex pour franchir la porte</div>
          )}
        </div>

        {/* Touch & quick action buttons for Book, Elevator & Active Wormhole */}
        {!bookOpen && ((nearBook && !dockOpen) || nearElevator || (wormholeOpen && dialingTarget)) && (
          <div className="absolute bottom-14 right-3 z-20 flex max-w-[calc(100%-156px)] flex-wrap justify-end gap-2 sm:bottom-16">
            {nearElevator && (
              <button
                type="button"
                onClick={goSurfaceElevator}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/70 bg-amber-600/95 px-3 py-2 text-xs font-bold text-white shadow-lg hover:bg-amber-500 cursor-pointer"
              >
                🛗 Prendre l’ascenseur → Surface de Titan
              </button>
            )}
            {nearBook && (
              <button
                type="button"
                onClick={() => {
                  playSound('ok');
                  setBookOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-600/95 px-3 py-2 text-xs font-bold text-white shadow-lg hover:bg-amber-500 cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                Ouvrir le Livre
              </button>
            )}
            {wormholeOpen && dialingTarget && (
              <button
                type="button"
                onClick={enterWormhole}
                className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300/70 bg-teal-600/95 px-3 py-2 text-xs font-bold text-white shadow-lg hover:bg-teal-500 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                Franchir → {dialingTarget.label}
              </button>
            )}
          </div>
        )}

        {!bookOpen && <TouchDPad onHold={holdKey} />}

        {/* Collapsible Stargate Coordinate Console (Collapsed by default; opens on DHD click or toggle) */}
        <div className="absolute bottom-3 left-1/2 z-20 w-[min(920px,95%)] -translate-x-1/2 flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((o) => !o)}
            className="mb-1 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-teal-700/70 bg-[#07161b]/95 px-3.5 py-1.5 text-[11px] font-semibold text-teal-200 hover:text-white cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {dockOpen ? 'Masquer la console DHD' : 'Console DHD'}
          </button>

          {dockOpen && (
            <div className="max-h-[46dvh] w-full overflow-y-auto rounded-xl border border-teal-700/70 bg-[#07161b]/95 p-3 sm:p-3.5 shadow-2xl space-y-2.5">
              {/* Coordinate typing form — user must enter coordinates manually */}
              <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
                <label className="w-full sm:flex-1 sm:min-w-[230px]">
                  <span className="sr-only">Coordonnées de la Porte des Étoiles</span>
                  <input
                    ref={inputRef}
                    type="text"
                    value={coordInput}
                    onChange={(e) => setCoordInput(e.target.value)}
                    placeholder="7 coordonnées du livre (ex : 19-07-35-11-28-04-01 ou SYLVANA)"
                    className="w-full rounded-lg border border-teal-700/80 bg-[#061519] px-3 py-2 font-mono text-xs sm:text-sm text-teal-100 placeholder:text-teal-200/40 focus:border-amber-400 focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isDialing}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs sm:text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <Send className="h-3.5 w-3.5" />
                  {isDialing ? 'Composition…' : 'Composer'}
                </button>

                {wormholeOpen && dialingTarget && (
                  <button
                    type="button"
                    onClick={enterWormhole}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-teal-500 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Franchir la Porte → {dialingTarget.label}
                  </button>
                )}

                {(wormholeOpen || isDialing) && (
                  <button
                    type="button"
                    onClick={closeWormhole}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/60 bg-rose-950/80 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-900 cursor-pointer whitespace-nowrap"
                  >
                    <Power className="h-3.5 w-3.5" />
                    Fermer
                  </button>
                )}
              </form>

              <div className="flex items-center gap-2 text-xs text-teal-100/85">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{statusText}</span>
              </div>

              <div className="flex items-center gap-2 pt-1 border-t border-teal-800/70 text-[11px] text-teal-200/70">
                <BookOpen className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>
                  Astuce : les coordonnées se trouvent dans le <strong>Livre des Coordonnées</strong> posé sur le
                  pupitre le long du mur de droite. Recopiez-les ci-dessus puis validez.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Coordinates Book Modal (2-page explorer codex; read-only so user types coordinates on DHD) */}
      {bookOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sgc-book-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-4"
        >
          <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-4 border-amber-700/80 bg-[#23140c] shadow-2xl">
            {/* Book Leather Binding Header */}
            <div className="flex items-center justify-between gap-4 border-b border-amber-800/60 bg-[#1a0f08] px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-5 w-5 text-amber-400 shrink-0" />
                <div>
                  <h2 id="sgc-book-title" className="font-display text-base sm:text-xl font-extrabold text-amber-100">
                    Codex des Coordonnées de la Porte des Étoiles
                  </h2>
                  <p className="text-xs text-amber-300/80">
                    Notez une adresse à 7 chevrons puis saisissez-la manuellement sur la console DHD.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBookOpen(false)}
                aria-label="Fermer le livre"
                className="rounded-lg border border-amber-700/70 bg-amber-950/70 p-2 text-amber-100 hover:bg-amber-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Two-Page Open Book Spread */}
            <div className="grid flex-1 gap-4 overflow-y-auto bg-[#342014] p-4 sm:p-6 md:grid-cols-2">
              {/* Left Parchment Page: Rare Extra-Galactic Coordinates */}
              <div className="flex flex-col justify-between rounded-xl border border-amber-900/35 bg-[#f7efd9] p-5 text-slate-900 shadow-inner">
                <div className="space-y-3.5">
                  <div className="border-b-2 border-amber-800/30 pb-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                      Page I · Coordonnées Rares & Mondes Légendaires
                    </div>
                    <h3 className="font-display text-lg font-extrabold text-slate-950">
                      Destinations Extra-Galactiques
                    </h3>
                  </div>

                  {/* Pandora */}
                  <div className="rounded-xl border-2 border-sky-700 bg-[#04142b] p-3.5 text-sky-50 shadow">
                    <div className="text-xs font-extrabold text-sky-300">💙 {pandoraDest.label}</div>
                    <p className="mt-1 text-[11px] leading-snug text-sky-100/90">
                      Monde bleu lumineux abritant un Arbre géant et les savoirs des technologies futures (IA, quantique…).
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="select-all font-mono text-base font-extrabold tracking-wider text-amber-300">
                        {pandoraDest.address}
                      </span>
                      <span className="text-[11px] text-sky-200">
                        Mot-clé : <strong className="font-mono">SYLVANA</strong>
                      </span>
                    </div>
                  </div>

                  {/* Solis-II */}
                  <div className="rounded-xl border-2 border-amber-700 bg-[#2a1608] p-3.5 text-amber-50 shadow">
                    <div className="text-xs font-extrabold text-amber-300">🏜️ {tataouineDest.label}</div>
                    <p className="mt-1 text-[11px] leading-snug text-amber-100/90">
                      Désert aride éclairé par deux soleils jumeaux, dômes d’adobe, condensateurs d’humidité et aéroglisseur des sables.
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="select-all font-mono text-base font-extrabold tracking-wider text-amber-300">
                        {tataouineDest.address}
                      </span>
                      <span className="text-[11px] text-amber-200">
                        Mot-clé : <strong className="font-mono">SOLIS-II</strong>
                      </span>
                    </div>
                  </div>

                  {/* Kharūn */}
                  <div className="rounded-xl border-2 border-orange-700 bg-[#271005] p-3.5 text-orange-50 shadow">
                    <div className="text-xs font-extrabold text-orange-300">🪱 {arrakisDest.label}</div>
                    <p className="mt-1 text-[11px] leading-snug text-orange-100/90">
                      Océan de dunes dorées et de poussière d’épice, citadelle rocheuse du désert, appareil à ailes battantes et ver géant des sables.
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="select-all font-mono text-base font-extrabold tracking-wider text-amber-300">
                        {arrakisDest.address}
                      </span>
                      <span className="text-[11px] text-orange-200">
                        Mot-clé : <strong className="font-mono">KHARŪN</strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 rounded-lg border border-amber-800/25 bg-amber-100/70 p-2.5 text-xs text-slate-800">
                  <strong>Mode d’emploi :</strong> refermez ce livre, cliquez sur la console DHD et saisissez
                  l’une de ces séquences manuellement.
                </div>
              </div>

              {/* Right Parchment Page: Full SGC Sector Directory */}
              <div className="rounded-xl border border-amber-900/35 bg-[#f7efd9] p-5 text-slate-900 shadow-inner">
                <div className="border-b-2 border-amber-800/30 pb-2 mb-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    Page II · Répertoire Galactique SGC
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-slate-950">
                    Autres Mondes Répertoriés
                  </h3>
                </div>

                <div className="divide-y divide-amber-900/15">
                  {classicDests.map((dest) => (
                    <div key={dest.planet} className="flex items-center justify-between gap-2 py-2 text-xs">
                      <span className="font-semibold text-slate-900">{dest.label}</span>
                      <span className="select-all rounded bg-amber-950/10 px-2 py-0.5 font-mono font-bold text-slate-900">
                        {dest.address}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Book Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-amber-800/60 bg-[#1a0f08] px-4 py-3 sm:px-6">
              <span className="text-xs text-amber-200/80">
                Fermez le livre puis tapez les coordonnées sur la console DHD.
              </span>
              <button
                type="button"
                onClick={() => {
                  setBookOpen(false);
                  setDockOpen(true);
                  window.setTimeout(() => inputRef.current?.focus(), 60);
                }}
                className="rounded-lg bg-amber-500 px-4 py-1.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
              >
                Fermer le livre et aller à la console
              </button>
            </div>
          </div>
        </div>
      )}

      <AgentBottomBar />
      <Sg1ElevatorOverlay direction={elevatorDir} onArrived={finishElevatorUp} />
    </div>
  );
}
