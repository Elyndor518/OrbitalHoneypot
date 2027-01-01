import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChevronDown, ChevronUp, Compass, Orbit, Sparkles } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import type { PlanetId } from '../../types/quest';
import {
  attachStudioEnvironment,
  buildSpaceStation3D,
  createDetailedEarthTexture,
  createPlanetSurfaceTexture,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';
import { AgentBottomBar } from './AgentBottomBar';

interface SolarDestination {
  id: PlanetId;
  name: string;
  subtitle: string;
  badge: string;
  kind: 'planet' | 'moon' | 'station' | 'buoy' | 'wormhole';
  accent: string;
  orbitRadius: number;
  orbitSpeed: number;
  orbitPhase: number;
  orbitTilt?: number;
  bodyRadius: number;
  parentId?: PlanetId;
}

const SOLAR_DESTINATIONS: SolarDestination[] = [
  {
    id: 'venus',
    name: '🟡 Vénus',
    subtitle: 'Bases de données · SQL, Oracle, PostgreSQL & NoSQL',
    badge: 'Planète tellurique',
    kind: 'planet',
    accent: '#f59e0b',
    orbitRadius: 9,
    orbitSpeed: 0.16,
    orbitPhase: 3.1,
    bodyRadius: 1.28,
  },
  {
    id: 'earth',
    name: '🌍 Terre',
    subtitle: 'Globe central · Hub des missions terrestres',
    badge: 'Système interne',
    kind: 'planet',
    accent: '#38bdf8',
    orbitRadius: 13,
    orbitSpeed: 0.12,
    orbitPhase: 0.4,
    bodyRadius: 1.55,
  },
  {
    id: 'station',
    name: '🛰️ Station orbitale',
    subtitle: 'Sas interplanétaires · Coupole d’observation',
    badge: 'Orbite basse',
    kind: 'station',
    accent: '#e2e8f0',
    orbitRadius: 3.3,
    orbitSpeed: -0.7,
    orbitPhase: 4.5,
    bodyRadius: 0.65,
    parentId: 'earth',
  },
  {
    id: 'moon',
    name: '🌙 Lune',
    subtitle: 'Cratères & Réseau WAN / Routage avancé',
    badge: 'Satellite terrestre',
    kind: 'moon',
    accent: '#cbd5e1',
    orbitRadius: 4.5,
    orbitSpeed: 0.48,
    orbitPhase: 1.6,
    bodyRadius: 0.56,
    parentId: 'earth',
  },
  {
    id: 'mars',
    name: '🔴 Mars',
    subtitle: 'Google Workspace & Microsoft Teams',
    badge: 'Planète tellurique',
    kind: 'planet',
    accent: '#f97316',
    orbitRadius: 21,
    orbitSpeed: 0.085,
    orbitPhase: 2.15,
    bodyRadius: 1.32,
  },
  {
    id: 'jupiter',
    name: '🟠 Jupiter',
    subtitle: 'Cloud, Conteneurs & Architecture distribuée',
    badge: 'Géante gazeuse',
    kind: 'planet',
    accent: '#fb923c',
    orbitRadius: 31,
    orbitSpeed: 0.055,
    orbitPhase: 4.15,
    bodyRadius: 2.75,
  },
  {
    id: 'europe',
    name: '🧊 Europe',
    subtitle: 'Banquise · Active Directory & Exchange',
    badge: 'Lune de Jupiter',
    kind: 'moon',
    accent: '#93c5fd',
    orbitRadius: 4.9,
    orbitSpeed: 0.55,
    orbitPhase: 0.9,
    bodyRadius: 0.62,
    parentId: 'jupiter',
  },
  {
    id: 'saturn',
    name: '🪐 Saturne',
    subtitle: 'Anneaux cryogéniques · Certificats & PKI',
    badge: 'Géante aux anneaux',
    kind: 'planet',
    accent: '#fbbf24',
    orbitRadius: 43,
    orbitSpeed: 0.038,
    orbitPhase: 5.55,
    bodyRadius: 2.35,
  },
  {
    id: 'titan',
    name: '🌀 Titan (Base Stargate)',
    subtitle: 'Salle Stargate SG-1 & Livre de coordonnées',
    badge: 'Lune de Saturne',
    kind: 'moon',
    accent: '#38bdf8',
    orbitRadius: 5.8,
    orbitSpeed: 0.44,
    orbitPhase: 2.7,
    bodyRadius: 0.72,
    parentId: 'saturn',
  },
  {
    id: 'forb',
    name: '🌋 Planète interdite (Chaos)',
    subtitle: 'Forteresse volcanique · Secteur de crise',
    badge: 'Orbite externe',
    kind: 'planet',
    accent: '#ef4444',
    orbitRadius: 54,
    orbitSpeed: 0.028,
    orbitPhase: 1.1,
    orbitTilt: 0.05,
    bodyRadius: 1.48,
  },
  {
    id: 'cybermoon',
    name: '🟣 Lune Cyber',
    subtitle: 'Bastion Cybersécurité & Pare-feux',
    badge: 'Lune du Chaos',
    kind: 'moon',
    accent: '#c084fc',
    orbitRadius: 3.8,
    orbitSpeed: 0.68,
    orbitPhase: 1.9,
    bodyRadius: 0.56,
    parentId: 'forb',
  },
  {
    id: 'pluton',
    name: '🟤 Pluton',
    subtitle: 'Ceinture glacée · Systèmes Windows & Linux',
    badge: 'Planète naine',
    kind: 'planet',
    accent: '#d6b49e',
    orbitRadius: 64,
    orbitSpeed: 0.02,
    orbitPhase: 3.3,
    orbitTilt: -0.07,
    bodyRadius: 1.05,
  },
  {
    id: 'pandora',
    name: '🩵 Trou de ver · Sylvana',
    subtitle: 'Vortex spatio-temporel vers l’Arbre-Monde (IA & Futur)',
    badge: 'Trou de ver · Galaxie Alpha',
    kind: 'wormhole',
    accent: '#c084fc',
    orbitRadius: 76,
    orbitSpeed: 0,
    orbitPhase: 0.48,
    orbitTilt: 0.12,
    bodyRadius: 3.4,
  },
  {
    id: 'tataouine',
    name: '☀️ Trou de ver · Solis-II',
    subtitle: 'Vortex stellaire vers le désert aux Soleils Jumeaux',
    badge: 'Trou de ver · Bordure',
    kind: 'wormhole',
    accent: '#fbbf24',
    orbitRadius: 77,
    orbitSpeed: 0,
    orbitPhase: 2.52,
    orbitTilt: -0.1,
    bodyRadius: 3.4,
  },
  {
    id: 'arakis',
    name: '🪱 Trou de ver · Kharūn',
    subtitle: 'Vortex profond vers l’océan de dunes & vers géants',
    badge: 'Trou de ver · Canopus',
    kind: 'wormhole',
    accent: '#f97316',
    orbitRadius: 78,
    orbitSpeed: 0,
    orbitPhase: 4.56,
    orbitTilt: 0.08,
    bodyRadius: 3.4,
  },
];

const DEST_BY_ID: Record<string, SolarDestination> = Object.fromEntries(
  SOLAR_DESTINATIONS.map((d) => [d.id, d])
);

function createSunTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#f59e0b');
  grad.addColorStop(0.5, '#fef08a');
  grad.addColorStop(1, '#ea580c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 160; i++) {
    const x = (i * 83) % 512;
    const y = (i * 47) % 256;
    const r = 6 + (i % 6) * 5;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,240,0.68)' : 'rgba(234,88,12,0.52)');
    g.addColorStop(1, 'rgba(245,158,11,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHaloSpriteTexture(innerHex: string, midHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, innerHex);
  g.addColorStop(0.38, midHex);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSaturnRingTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 64);

  for (let x = 0; x < 512; x++) {
    const u = x / 512;
    if (u < 0.08 || u > 0.96 || (u > 0.56 && u < 0.62)) continue;
    const alpha =
      u < 0.56
        ? 0.45 + Math.sin(u * 48) * 0.18
        : 0.34 + Math.cos(u * 64) * 0.16;
    ctx.fillStyle = `rgba(246, 217, 152, ${alpha.toFixed(2)})`;
    ctx.fillRect(x, 0, 1, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createWormholeVortexTexture(primary: string, secondary: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 122);
  g.addColorStop(0, '#02040b');
  g.addColorStop(0.24, '#050817');
  g.addColorStop(0.42, primary);
  g.addColorStop(0.72, secondary);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();

  for (let arm = 0; arm < 5; arm++) {
    ctx.strokeStyle = 'rgba(255,255,255,0.52)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let t = 0; t <= 1; t += 0.04) {
      const ang = (arm / 5) * Math.PI * 2 + t * 4.4;
      const rad = 24 + t * 92;
      const px = 128 + Math.cos(ang) * rad;
      const py = 128 + Math.sin(ang) * rad;
      if (t === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabelBillboard(title: string, badge: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 128);

  ctx.fillStyle = 'rgba(8, 15, 32, 0.88)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(14, 14, 484, 100, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 31px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 56);

  ctx.fillStyle = accent;
  ctx.font = '600 21px system-ui, sans-serif';
  ctx.fillText(badge, 256, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _targetFocus = new THREE.Vector3();
const _camOffset = new THREE.Vector3();

export function SolarSystem3D() {
  const { player, navigatePlanet, sayPing } = useQuest();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [hoveredId, setHoveredId] = useState<PlanetId | null>(null);
  const [focusedId, setFocusedId] = useState<PlanetId | null>(null);
  const [dockOpen, setDockOpen] = useState(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 640
  );
  const [paused, setPaused] = useState(false);

  const focusRef = useRef<PlanetId | null>(null);
  const pauseRef = useRef(false);
  const orbitRef = useRef({
    yaw: 0.52,
    pitch: 0.44,
    dist: 94,
    targetYaw: 0.52,
    targetPitch: 0.44,
    targetDist: 94,
    dragging: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    keys: new Set<string>(),
  });

  const navRef = useRef(navigatePlanet);
  navRef.current = navigatePlanet;
  const pingRef = useRef(sayPing);
  pingRef.current = sayPing;

  useEffect(() => {
    pingRef.current(
      'Carte du Système solaire 🌌 : clique sur une planète, une lune ou un trou de ver lointain (Sylvana, Solis-II, Kharūn) pour voyager !'
    );
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020510);
    scene.fog = new THREE.FogExp2(0x020510, 0.0022);
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      52,
      (container.clientWidth || 900) / (container.clientHeight || 600),
      0.2,
      460
    );

    const disposables: { dispose: () => void }[] = [envTex];
    const hitMeshes: THREE.Object3D[] = [];
    const nodeGroups = new Map<PlanetId, THREE.Group>();
    const spinTargets: { obj: THREE.Object3D; speed: number; axis?: 'y' | 'z' }[] = [];

    // Lighting
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.72);
    const sunLight = new THREE.PointLight(0xfff4d6, 260, 260, 1.35);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.42);
    rimLight.position.set(-40, 35, -60);
    scene.add(hemi, sunLight, rimLight);

    // 1. Deep-Space Starfield + Subtle Milky Way Dust
    const starCount = 1800;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const sCol = new THREE.Color();
    for (let i = 0; i < starCount; i++) {
      const theta = (i * 2.39996) % (Math.PI * 2);
      const u = ((i * 73) % 1000) / 1000;
      const phi = Math.acos(2 * u - 1);
      const r = 165 + (i % 7) * 14;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) * 0.75;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const tint = i % 5 === 0 ? 0xbae6fd : i % 7 === 0 ? 0xfde68a : i % 11 === 0 ? 0xe9d5ff : 0xf8fafc;
      sCol.setHex(tint);
      starCol[i * 3] = sCol.r;
      starCol[i * 3 + 1] = sCol.g;
      starCol[i * 3 + 2] = sCol.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.75,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      fog: false,
    });
    scene.add(new THREE.Points(starGeo, starMat));
    disposables.push(starGeo, starMat);

    // 2. Central Sun + Multi-layer Corona
    const sunTex = createSunTexture();
    const sunGeo = new THREE.SphereGeometry(5.6, 36, 26);
    const sunMat = new THREE.MeshBasicMaterial({ map: sunTex });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    scene.add(sunMesh);
    spinTargets.push({ obj: sunMesh, speed: 0.08 });

    const sunGlowTex = createHaloSpriteTexture('rgba(255,250,210,0.95)', 'rgba(249,115,22,0.42)');
    const sunGlowMat = new THREE.SpriteMaterial({
      map: sunGlowTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sunHalo = new THREE.Sprite(sunGlowMat);
    sunHalo.scale.set(22, 22, 1);
    scene.add(sunHalo);
    disposables.push(sunTex, sunGeo, sunMat, sunGlowTex, sunGlowMat);

    // Shared texture resources
    const earthTex = createDetailedEarthTexture(maxAniso);
    const venusTex = createPlanetSurfaceTexture('venus', maxAniso);
    const marsTex = createPlanetSurfaceTexture('mars', maxAniso);
    const europeTex = createPlanetSurfaceTexture('europe', maxAniso);
    const jupiterTex = createPlanetSurfaceTexture('jupiter', maxAniso);
    const saturnTex = createPlanetSurfaceTexture('saturn', maxAniso);
    const saturnRingTex = createSaturnRingTexture(maxAniso);
    const forbTex = createPlanetSurfaceTexture('forb', maxAniso);
    const cyberTex = createPlanetSurfaceTexture('cybermoon', maxAniso);
    const plutonTex = createPlanetSurfaceTexture('pluton', maxAniso);
    disposables.push(
      earthTex,
      venusTex,
      marsTex,
      europeTex,
      jupiterTex,
      saturnTex,
      saturnRingTex,
      forbTex,
      cyberTex,
      plutonTex
    );

    // Helper for orbit ring lines
    const addOrbitRing = (
      radius: number,
      colorHex: number,
      opacity: number,
      tilt = 0,
      parent: THREE.Object3D = scene
    ) => {
      const pts: THREE.Vector3[] = [];
      const segs = radius > 30 ? 96 : 64;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * Math.sin(tilt) * radius * 0.2, Math.sin(a) * radius));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity });
      const line = new THREE.Line(geo, mat);
      parent.add(line);
      disposables.push(geo, mat);
    };

    // 3. Build Planets, Moons, Earth Satellites & Outer Wormholes
    const labelSprites: THREE.Sprite[] = [];

    SOLAR_DESTINATIONS.forEach((dest) => {
      const group = new THREE.Group();
      const parentObj = dest.parentId ? nodeGroups.get(dest.parentId) ?? scene : scene;
      parentObj.add(group);
      nodeGroups.set(dest.id, group);

      if (dest.kind !== 'wormhole') {
        addOrbitRing(
          dest.orbitRadius,
          dest.parentId ? 0x64748b : 0x334155,
          dest.parentId ? 0.34 : 0.45,
          dest.orbitTilt ?? 0,
          parentObj
        );
      }

      if (dest.kind === 'wormhole') {
        // Outer space relativistic swirling wormhole gate
        const pColor = dest.id === 'pandora' ? '#a855f7' : dest.id === 'tataouine' ? '#fbbf24' : '#ea580c';
        const sColor = dest.id === 'pandora' ? 'rgba(45,212,191,0.58)' : dest.id === 'tataouine' ? 'rgba(245,158,11,0.55)' : 'rgba(194,65,12,0.6)';
        const vTex = createWormholeVortexTexture(pColor, sColor);
        const discGeo = new THREE.CircleGeometry(dest.bodyRadius * 1.18, 40);
        const discMat = new THREE.MeshBasicMaterial({
          map: vTex,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const disc = new THREE.Mesh(discGeo, discMat);
        group.add(disc);
        spinTargets.push({ obj: disc, speed: 0.72, axis: 'z' });

        // Warped gravitational tunnel throat behind disk
        const throatGeo = new THREE.CylinderGeometry(dest.bodyRadius * 0.42, dest.bodyRadius * 1.1, 4.8, 28, 1, true);
        throatGeo.rotateX(Math.PI / 2);
        const throatMat = new THREE.MeshBasicMaterial({
          color: dest.accent,
          transparent: true,
          opacity: 0.28,
          wireframe: true,
        });
        const throat = new THREE.Mesh(throatGeo, throatMat);
        throat.position.z = -2.3;
        group.add(throat);

        // Glowing relativistic accretion torus
        const ringGeo = new THREE.TorusGeometry(dest.bodyRadius * 1.15, 0.22, 14, 48);
        const ringMat = new THREE.MeshStandardMaterial({
          color: dest.accent,
          emissive: dest.accent,
          emissiveIntensity: 1.4,
          roughness: 0.2,
          metalness: 0.5,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        group.add(ring);
        spinTargets.push({ obj: ring, speed: -0.45, axis: 'z' });

        // Orthogonal gravitational lensing halo ring
        const lensGeo = new THREE.TorusGeometry(dest.bodyRadius * 1.32, 0.08, 10, 44);
        const lensMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.55,
        });
        const lens = new THREE.Mesh(lensGeo, lensMat);
        lens.rotation.x = Math.PI / 2.3;
        group.add(lens);
        spinTargets.push({ obj: lens, speed: 0.35, axis: 'y' });

        disposables.push(vTex, discGeo, discMat, throatGeo, throatMat, ringGeo, ringMat, lensGeo, lensMat);
      } else if (dest.kind === 'station') {
        const stationBuilt = buildSpaceStation3D((d) => disposables.push(d));
        stationBuilt.group.scale.setScalar(0.11);
        group.add(stationBuilt.group);
        spinTargets.push({ obj: stationBuilt.group, speed: 0.25 });
      } else if (dest.kind === 'buoy') {
        const coreGeo = new THREE.OctahedronGeometry(dest.bodyRadius, 1);
        const ringGeo = new THREE.TorusGeometry(dest.bodyRadius * 1.45, 0.06, 8, 24);
        const mat = new THREE.MeshStandardMaterial({
          color: dest.accent,
          emissive: dest.accent,
          emissiveIntensity: 0.85,
          roughness: 0.25,
          metalness: 0.65,
        });
        const mesh = new THREE.Mesh(coreGeo, mat);
        const ring = new THREE.Mesh(ringGeo, mat);
        ring.rotation.x = Math.PI / 2;
        group.add(mesh, ring);
        spinTargets.push({ obj: mesh, speed: 0.9 });
        disposables.push(coreGeo, ringGeo, mat);
      } else {
        // Planet or Moon Sphere
        const sphereGeo = new THREE.SphereGeometry(dest.bodyRadius, 32, 24);
        const mapTex =
          dest.id === 'earth'
            ? earthTex
            : dest.id === 'venus'
              ? venusTex
              : dest.id === 'mars'
                ? marsTex
              : dest.id === 'europe'
                ? europeTex
                : dest.id === 'jupiter'
                  ? jupiterTex
                  : dest.id === 'saturn'
                    ? saturnTex
                    : dest.id === 'forb'
                      ? forbTex
                      : dest.id === 'cybermoon'
                        ? cyberTex
                        : dest.id === 'pluton'
                          ? plutonTex
                          : null;

        const mat = new THREE.MeshStandardMaterial({
          map: mapTex ?? undefined,
          color: mapTex ? 0xffffff : dest.id === 'titan' ? 0xe69f45 : 0xcbd5e1,
          roughness: dest.id === 'europe' ? 0.35 : 0.72,
          metalness: 0.08,
          emissive: dest.id === 'forb' ? 0x7f1d1d : dest.id === 'titan' ? 0x78350f : 0x000000,
          emissiveIntensity: dest.id === 'forb' ? 0.38 : 0.16,
        });
        const mesh = new THREE.Mesh(sphereGeo, mat);
        group.add(mesh);
        spinTargets.push({ obj: mesh, speed: dest.id === 'jupiter' ? 0.42 : 0.22 });
        disposables.push(sphereGeo, mat);

        if (dest.id === 'earth' || dest.id === 'titan') {
          const atmoGeo = new THREE.SphereGeometry(dest.bodyRadius * 1.07, 24, 18);
          const atmoMat = new THREE.MeshBasicMaterial({
            color: dest.id === 'earth' ? 0x38bdf8 : 0xf59e0b,
            transparent: true,
            opacity: 0.22,
            side: THREE.BackSide,
          });
          group.add(new THREE.Mesh(atmoGeo, atmoMat));
          disposables.push(atmoGeo, atmoMat);
        }

        if (dest.id === 'saturn') {
          const ringGeo = new THREE.RingGeometry(dest.bodyRadius * 1.35, dest.bodyRadius * 2.35, 64);
          ringGeo.rotateX(-Math.PI / 2);
          const posAttr = ringGeo.attributes.position as THREE.BufferAttribute;
          const uvAttr = ringGeo.attributes.uv as THREE.BufferAttribute;
          for (let i = 0; i < posAttr.count; i++) {
            const x = posAttr.getX(i);
            const z = posAttr.getZ(i);
            const r = Math.hypot(x, z);
            const u = (r - dest.bodyRadius * 1.35) / (dest.bodyRadius * 1.0);
            uvAttr.setXY(i, u, 0.5);
          }
          const ringMat = new THREE.MeshBasicMaterial({
            map: saturnRingTex,
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
          const rings = new THREE.Mesh(ringGeo, ringMat);
          rings.rotation.z = 0.28;
          group.add(rings);
          disposables.push(ringGeo, ringMat);
        }
      }

      // Floating Readable Label above body
      const lblTex = createLabelBillboard(dest.name, dest.badge, dest.accent);
      const lblMat = new THREE.SpriteMaterial({
        map: lblTex,
        transparent: true,
        depthWrite: false,
      });
      const lbl = new THREE.Sprite(lblMat);
      const lblW = dest.kind === 'wormhole' ? 8.2 : dest.parentId ? 3.8 : 5.6;
      lbl.scale.set(lblW, lblW * 0.25, 1);
      lbl.position.set(0, dest.bodyRadius + (dest.kind === 'wormhole' ? 1.85 : 1.1), 0);
      group.add(lbl);
      labelSprites.push(lbl);
      disposables.push(lblTex, lblMat);

      // Generous Invisible Hit Sphere for Effortless Raycast Selection
      const hitRadius = Math.max(dest.bodyRadius * 1.5, dest.kind === 'wormhole' ? 4.4 : 1.45);
      const hitGeo = new THREE.SphereGeometry(hitRadius, 12, 10);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.userData = { planetId: dest.id };
      group.add(hit);
      hitMeshes.push(hit);
      disposables.push(hitGeo, hitMat);
    });

    // Subtle cosmic dust ring connecting the wormhole frontier
    addOrbitRing(77, 0xa855f7, 0.22, 0.04, scene);

    const onResize = () => {
      if (!container) return;
      camera.aspect = (container.clientWidth || 900) / (container.clientHeight || 600);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth || 900, container.clientHeight || 600);
    };
    window.addEventListener('resize', onResize);

    const pickTarget = (clientX: number, clientY: number): PlanetId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.planetId as PlanetId) ?? null;
      }
      return null;
    };

    const activePointers = new Map<number, { x: number; y: number }>();
    let downPos = { x: 0, y: 0 };
    let pinchStartDist: number | null = null;
    let pinchStartTargetDist = orbitRef.current.targetDist;
    let hadMultiTouch = false;

    const getPinchDistance = () => {
      const pts = Array.from(activePointers.values());
      if (pts.length < 2) return null;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    };

    const onPointerDown = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const o = orbitRef.current;
      if (activePointers.size >= 2) {
        hadMultiTouch = true;
        o.dragging = false;
        pinchStartDist = getPinchDistance();
        pinchStartTargetDist = o.targetDist;
        return;
      }
      hadMultiTouch = false;
      downPos = { x: e.clientX, y: e.clientY };
      o.dragging = true;
      o.moved = false;
      o.lastX = e.clientX;
      o.lastY = e.clientY;
    };

    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      const o = orbitRef.current;
      if (activePointers.size === 2 && pinchStartDist !== null) {
        const curDist = getPinchDistance();
        if (curDist && curDist > 10) {
          o.targetDist = THREE.MathUtils.clamp(pinchStartTargetDist * (pinchStartDist / curDist), 9, 155);
        }
        return;
      }
      if (o.dragging) {
        const dx = e.clientX - o.lastX;
        const dy = e.clientY - o.lastY;
        if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) >= 12) o.moved = true;
        o.lastX = e.clientX;
        o.lastY = e.clientY;
        o.targetYaw -= dx * 0.0055;
        o.targetPitch = THREE.MathUtils.clamp(o.targetPitch + dy * 0.0045, 0.08, 1.38);
        return;
      }

      if (e.pointerType !== 'touch') {
        const now = performance.now();
        if (now - lastHoverCheck < 50) return;
        lastHoverCheck = now;
        setHoveredId(pickTarget(e.clientX, e.clientY));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) {
        pinchStartDist = null;
      }
      const o = orbitRef.current;
      const tapThreshold = e.pointerType === 'touch' ? 16 : 12;
      const wasClick =
        !hadMultiTouch &&
        o.dragging &&
        !o.moved &&
        Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < tapThreshold;
      o.dragging = false;
      if (!wasClick) return;

      const hit = pickTarget(e.clientX, e.clientY);
      if (hit) {
        if (focusRef.current === hit || DEST_BY_ID[hit]?.kind === 'wormhole') {
          navRef.current(hit);
        } else {
          focusRef.current = hit;
          setFocusedId(hit);
          o.targetDist = DEST_BY_ID[hit]?.parentId ? 14 : 22;
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const normalizedDelta =
        e.deltaMode === 1 ? e.deltaY * 18 : e.deltaMode === 2 ? e.deltaY * 120 : e.deltaY;
      orbitRef.current.targetDist = THREE.MathUtils.clamp(
        orbitRef.current.targetDist + normalizedDelta * 0.055,
        9,
        155
      );
    };

    const onPointerCancelOrBlur = () => {
      activePointers.clear();
      pinchStartDist = null;
      hadMultiTouch = false;
      orbitRef.current.dragging = false;
      orbitRef.current.keys.clear();
    };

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
      orbitRef.current.keys.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      orbitRef.current.keys.delete(e.code);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancelOrBlur);
    window.addEventListener('blur', onPointerCancelOrBlur);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    let frameId = 0;
    const timerRef = { current: 0 };
    let prev = performance.now();
    let simTime = 0;
    let disposed = false;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!pauseRef.current) simTime += dt;

      // Update orbital positions
      SOLAR_DESTINATIONS.forEach((dest) => {
        const grp = nodeGroups.get(dest.id);
        if (!grp) return;
        const ang = dest.orbitPhase + simTime * dest.orbitSpeed;
        const tilt = dest.orbitTilt ?? 0;
        grp.position.set(
          Math.cos(ang) * dest.orbitRadius,
          Math.sin(ang) * Math.sin(tilt) * dest.orbitRadius * 0.2 +
            (dest.kind === 'wormhole' ? 4.5 + Math.sin(now * 0.0014 + dest.orbitPhase) * 0.9 : 0),
          Math.sin(ang) * dest.orbitRadius
        );
        if (dest.kind === 'wormhole') {
          grp.lookAt(0, 2, 0);
        }
      });

      spinTargets.forEach((item) => {
        if (item.axis === 'z') item.obj.rotation.z += item.speed * dt;
        else item.obj.rotation.y += item.speed * dt;
      });

      // Keyboard orbit & zoom controls + smooth damped camera orbit
      const o = orbitRef.current;
      if (o.keys.has('ArrowLeft') || o.keys.has('KeyA') || o.keys.has('KeyQ')) o.targetYaw -= 1.55 * dt;
      if (o.keys.has('ArrowRight') || o.keys.has('KeyD')) o.targetYaw += 1.55 * dt;
      if (o.keys.has('ArrowUp') || o.keys.has('KeyW') || o.keys.has('KeyZ')) {
        o.targetDist = THREE.MathUtils.clamp(o.targetDist - 38 * dt, 9, 155);
      }
      if (o.keys.has('ArrowDown') || o.keys.has('KeyS')) {
        o.targetDist = THREE.MathUtils.clamp(o.targetDist + 38 * dt, 9, 155);
      }
      if (o.keys.has('PageUp')) {
        o.targetPitch = THREE.MathUtils.clamp(o.targetPitch + 0.9 * dt, 0.08, 1.38);
      }
      if (o.keys.has('PageDown')) {
        o.targetPitch = THREE.MathUtils.clamp(o.targetPitch - 0.9 * dt, 0.08, 1.38);
      }

      o.yaw = THREE.MathUtils.damp(o.yaw, o.targetYaw, 6, dt);
      o.pitch = THREE.MathUtils.damp(o.pitch, o.targetPitch, 6, dt);
      o.dist = THREE.MathUtils.damp(o.dist, o.targetDist, 6, dt);

      if (focusRef.current && nodeGroups.has(focusRef.current)) {
        nodeGroups.get(focusRef.current)!.getWorldPosition(_camOffset);
        _targetFocus.lerp(_camOffset, 1 - Math.exp(-6 * dt));
      } else {
        _targetFocus.lerp(_targetFocus.clone().set(0, 0, 0), 1 - Math.exp(-6 * dt));
      }

      const horiz = Math.cos(o.pitch) * o.dist;
      camera.position.set(
        _targetFocus.x + Math.sin(o.yaw) * horiz,
        _targetFocus.y + Math.sin(o.pitch) * o.dist,
        _targetFocus.z + Math.cos(o.yaw) * horiz
      );
      camera.lookAt(_targetFocus);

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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancelOrBlur);
      window.removeEventListener('blur', onPointerCancelOrBlur);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const focusDestination = (id: PlanetId | null) => {
    focusRef.current = id;
    setFocusedId(id);
    if (!id) {
      orbitRef.current.targetDist = 94;
      orbitRef.current.targetPitch = 0.44;
      return;
    }
    const d = DEST_BY_ID[id];
    orbitRef.current.targetDist = d?.parentId ? 14 : d?.kind === 'wormhole' ? 24 : 22;
    orbitRef.current.targetPitch = d?.kind === 'wormhole' ? 0.28 : 0.38;
  };

  const togglePause = () => {
    setPaused((p) => {
      const next = !p;
      pauseRef.current = next;
      return next;
    });
  };

  const holdKey = (code: string, active: boolean) => {
    if (active) orbitRef.current.keys.add(code);
    else orbitRef.current.keys.delete(code);
  };

  const activeInfo = (hoveredId && DEST_BY_ID[hoveredId]) || (focusedId && DEST_BY_ID[focusedId]) || null;
  const solarPlanets = SOLAR_DESTINATIONS.filter((d) => d.kind !== 'wormhole');
  const wormholes = SOLAR_DESTINATIONS.filter((d) => d.kind === 'wormhole');

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white">
            🌌 Système solaire &amp; Trous de ver lointains
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-300">
            Fais pivoter et zoome la carte spatiale 3D. Sélectionne une planète du système solaire ou
            traverse un <strong>Trou de ver</strong> aux confins de l’espace pour rejoindre Sylvana, Solis-II ou Kharūn.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => focusDestination(null)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-xs font-semibold text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <Orbit className="h-3.5 w-3.5 text-teal-300" />
            Vue globale du système
          </button>
          <button
            type="button"
            onClick={togglePause}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-teal-900/50 cursor-pointer"
          >
            {paused ? '▶ Reprendre orbites' : '⏸ Figer orbites'}
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet(player.loc === 'solar' ? 'earth' : player.loc)}
            className="rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-500 cursor-pointer"
          >
            ↩ Retour planète
          </button>
        </div>
      </div>

      {/* Large 3D Solar System Viewport */}
      <div
        ref={viewportRef}
        className="relative game-viewport w-full overflow-hidden rounded-xl border-2 border-teal-700/60 bg-[#020510] shadow-2xl touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div
          ref={mountRef}
          className={`h-full w-full ${
            hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
          }`}
        />

        {/* Minimal Top-Left Selected / Hovered Target Card */}
        {activeInfo && (
          <div className="absolute left-3 top-3 sm:left-4 sm:top-4 z-10 max-w-[calc(100%-68px)] sm:max-w-sm rounded-xl border border-teal-500/45 bg-[#07161b]/92 p-3 text-xs text-teal-50 shadow-xl">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
              {activeInfo.badge}
            </div>
            <div className="mt-0.5 text-base font-extrabold text-white">{activeInfo.name}</div>
            <p className="mt-1 text-teal-100/80">{activeInfo.subtitle}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => navigatePlanet(activeInfo.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-500 cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" />
                {activeInfo.kind === 'wormhole' ? 'Traverser le trou de ver' : 'Atterrir sur ce monde'}
              </button>
              {focusedId && (
                <button
                  type="button"
                  onClick={() => focusDestination(null)}
                  className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-2.5 py-1.5 text-xs text-teal-100 hover:bg-teal-900/50 cursor-pointer"
                >
                  Dézoomer
                </button>
              )}
            </div>
          </div>
        )}

        {/* Collapsible Bottom Control Dock */}
        <div className="absolute bottom-3 left-1/2 z-20 flex w-[min(1040px,95%)] -translate-x-1/2 flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((o) => !o)}
            className={`inline-flex items-center gap-1.5 border border-teal-700/70 bg-[#07161b]/95 text-[11px] font-semibold text-teal-100 hover:text-white cursor-pointer ${
              dockOpen ? 'mb-1.5 rounded-t-lg border-b-0 px-3 py-1.5' : 'rounded-lg px-3.5 py-1.5 shadow-lg'
            }`}
          >
            {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {dockOpen ? 'Masquer la carte stellaire' : 'Planètes & trous de ver'}
          </button>

          {dockOpen && (
            <div className="max-h-[45dvh] w-full space-y-2.5 overflow-y-auto rounded-xl border border-teal-700/70 bg-[#07161b]/95 p-3 shadow-2xl">
              {/* Row 1: Solar System Planets & Moons */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-teal-300/80">
                  Système solaire :
                </span>
                {solarPlanets.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      if (focusedId === d.id) navigatePlanet(d.id);
                      else focusDestination(d.id);
                    }}
                    title="Toucher pour centrer · Toucher à nouveau pour y aller"
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      focusedId === d.id
                        ? 'bg-teal-600 text-white'
                        : 'border border-teal-800/75 bg-[#0b2228] text-teal-100 hover:bg-teal-900/50 hover:text-white'
                    }`}
                  >
                    {d.name}
                  </button>
                ))}
              </div>

              {/* Row 2: Outer Space Wormholes */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-teal-800/70 pt-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-purple-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Trous de ver (galaxies lointaines) :
                  </span>
                  {wormholes.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => navigatePlanet(w.id)}
                      className="rounded-lg border border-purple-500/45 bg-purple-950/60 px-3 py-1.5 text-xs font-bold text-purple-100 hover:bg-purple-900/80 cursor-pointer"
                    >
                      {w.name} →
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-teal-200/70">
                  Toucher 1 : centrer · Toucher 2 : atterrir · Pincer : zoomer
                </span>
              </div>
            </div>
          )}
        </div>

        <TouchDPad
          onHold={holdKey}
          leftLabel="Orbiter à gauche"
          rightLabel="Orbiter à droite"
          upLabel="Zoomer"
          downLabel="Dézoomer"
        />
      </div>

      <AgentBottomBar />
    </div>
  );
}
