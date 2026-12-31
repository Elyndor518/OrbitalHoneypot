import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowDownToLine, ArrowLeft, Camera, DoorOpen, Eye, EyeOff } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import {
  attachStudioEnvironment,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';
import { Sg1ElevatorOverlay } from './Sg1ElevatorOverlay';

const EYE_HEIGHT = 1.72;
const TELEPORTER_POS = new THREE.Vector3(0, 0, 10.5);
const SG1_BUNKER_POS = new THREE.Vector3(0, 0, -20.5);

// Module-level scratch vectors to avoid GC inside render loop
const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _vec2 = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

function groundHeightAt(x: number, z: number): number {
  // Flat central corridor between the vertical teleporter (0, 10.5) and SG1 bunker (0, -20.5)
  const pathDist = Math.abs(x);
  const pathMask =
    z >= -24 && z <= 14 ? THREE.MathUtils.smoothstep(pathDist, 4.5, 13.0) : 1.0;
  const distCenter = Math.hypot(x, z + 4);
  const duneA = Math.sin(x * 0.085) * Math.cos(z * 0.07) * 1.45;
  const duneB = Math.sin(x * 0.042 + z * 0.055) * 2.1;
  const rim = Math.max(0, (distCenter - 40) * 0.16);

  // Obscuring natural hill hiding the Methane Beach & lake from the arrival spawn (0, 10.5)
  const hx = (x - 13.0) / 5.4;
  const hz = (z + 1.5) / 14.5;
  const hidingHill = 5.4 * Math.exp(-(hx * hx + hz * hz));

  // Gentle depressed basin for the hidden methane lake east of the hill
  const lakeDist = Math.hypot(x - 46, z + 12);
  const lakeDrop = lakeDist < 26 ? THREE.MathUtils.smoothstep(lakeDist, 26, 18) * 1.8 : 0;

  return Math.max(0, (duneA + duneB) * pathMask + rim + hidingHill - lakeDrop);
}

function createTitanSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#140c0a');
  grad.addColorStop(0.28, '#3b1f0f');
  grad.addColorStop(0.55, '#8c4b16');
  grad.addColorStop(0.76, '#c27428');
  grad.addColorStop(1.0, '#6e3810');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle hazy atmospheric nitrogen/methane cloud bands
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 210, 140, 0.06)' : 'rgba(120, 53, 15, 0.09)';
    ctx.beginPath();
    ctx.ellipse((i * 97) % 1024, 150 + ((i * 37) % 210), 190 + (i % 4) * 50, 16, 0.04, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTitanGroundTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5c3416';
  ctx.fillRect(0, 0, 512, 512);

  // Wind-rippled organic hydrocarbon sand dunes
  for (let y = 0; y < 512; y += 8) {
    ctx.strokeStyle = y % 16 === 0 ? 'rgba(245, 178, 92, 0.22)' : 'rgba(38, 19, 8, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 16) {
      const py = y + Math.sin(x * 0.04 + y * 0.02) * 4;
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 2800; i++) {
    const x = (i * 83) % 512;
    const y = (i * 149) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(253, 224, 171, 0.14)' : 'rgba(24, 12, 6, 0.24)';
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSaturnTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const bands = ['#8f734a', '#cbb07f', '#a6895a', '#e3cfa1', '#9c7c4e', '#d6bd8b', '#7c623d'];
  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = bands[(y / 8) % bands.length | 0];
    ctx.fillRect(0, y, 512, 8);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSurfaceSignTexture(
  kicker: string,
  title: string,
  accent: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 504, 120);
  ctx.fillStyle = accent;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(kicker.toUpperCase(), 256, 44);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(title, 256, 94);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBeachSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 492, 236);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PLAGE DE MÉTHANE', 256, 74);
  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText('EAU : -179 °C', 256, 138);
  ctx.fillStyle = '#b91c1c';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('Baignade déconseillée · UV 0', 256, 200);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createStripedParasolTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#0284c7' : '#f8fafc';
    ctx.fillRect(i * 32, 0, 32, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function TitanSurface3D() {
  const { navigatePlanet, quip } = useQuest();
  const viewportRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  const [contextLost, setContextLost] = useState(false);
  const [hudOpen, setHudOpen] = useState(true);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [nearbyZone, setNearbyZone] = useState<'teleporter' | 'sg1' | null>(null);
  const [elevatorDir, setElevatorDir] = useState<'down' | null>(null);

  const heldKeysRef = useRef<Set<string>>(new Set());
  const targetYawRef = useRef(0);
  const targetPitchRef = useRef(0.08);
  const playerRef = useRef({ x: 0, y: EYE_HEIGHT, z: 5.5 });
  const cameraPresetRef = useRef<((p: 'arrival' | 'sg1' | 'saturn') => void) | null>(null);
  const navRef = useRef({ navigatePlanet, quip });
  navRef.current = { navigatePlanet, quip };

  const goUnderground = useCallback(() => {
    quip('Descente verticale vers le Sanctuaire IA souterrain !');
    navigatePlanet('titan_ai');
  }, [navigatePlanet, quip]);

  const goSg1 = useCallback(() => {
    quip('Embarquement dans l’ascenseur Maglev vers la salle SG1 (-120 m) !');
    setElevatorDir('down');
  }, [quip]);

  const finishElevatorDown = useCallback(() => {
    setElevatorDir(null);
    navigatePlanet('titan');
  }, [navigatePlanet]);

  const goServerRoom = useCallback(() => {
    try {
      window.sessionStorage.setItem('techquest_station_spawn', 'server_room');
    } catch {
      // ignore
    }
    quip('Retour téléporté dans la salle des serveurs !');
    navigatePlanet('station');
  }, [navigatePlanet, quip]);

  const holdKey = useCallback((code: string, down: boolean) => {
    if (down) heldKeysRef.current.add(code);
    else heldKeysRef.current.delete(code);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    renderer.toneMappingExposure = 1.15;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x6e3a14);
    scene.fog = new THREE.FogExp2(0x7c4318, 0.012);
    attachStudioEnvironment(renderer, scene);

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 260);

    const disposables: Array<{ dispose(): void }> = [];
    const track = <T extends { dispose(): void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // --- SKY DOME & GIANT SATURN ---
    const skyMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(210, 32, 20)),
      track(
        new THREE.MeshBasicMaterial({
          map: track(createTitanSkyTexture()),
          side: THREE.BackSide,
          fog: false,
        })
      )
    );
    scene.add(skyMesh);

    const saturnGroup = new THREE.Group();
    saturnGroup.position.set(42, 48, -118);
    saturnGroup.rotation.z = -0.34;
    const saturnBody = new THREE.Mesh(
      track(new THREE.SphereGeometry(20, 36, 24)),
      track(
        new THREE.MeshBasicMaterial({
          map: track(createSaturnTexture()),
          transparent: true,
          opacity: 0.88,
          fog: false,
        })
      )
    );
    const saturnRing = new THREE.Mesh(
      track(new THREE.RingGeometry(25, 44, 64)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0xfde68a,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          fog: false,
        })
      )
    );
    saturnRing.rotation.x = Math.PI * 0.44;
    saturnGroup.add(saturnBody, saturnRing);
    scene.add(saturnGroup);

    // --- LIGHTING (Warm amber Titan sun + cool cyan teleporter fill) ---
    scene.add(new THREE.HemisphereLight(0xfbbf24, 0x2a1407, 0.95));
    const keyLight = new THREE.DirectionalLight(0xfde68a, 1.55);
    keyLight.position.set(30, 38, 12);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 110;
      keyLight.shadow.camera.left = -40;
      keyLight.shadow.camera.right = 40;
      keyLight.shadow.camera.top = 40;
      keyLight.shadow.camera.bottom = -40;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.03;
    }
    scene.add(keyLight);

    const tpLight = new THREE.PointLight(0x22d3ee, 28, 22, 1.5);
    tpLight.position.set(TELEPORTER_POS.x, 3.0, TELEPORTER_POS.z);
    scene.add(tpLight);

    const sgLight = new THREE.PointLight(0xf59e0b, 26, 26, 1.5);
    sgLight.position.set(SG1_BUNKER_POS.x, 4.0, SG1_BUNKER_POS.z + 4.5);
    scene.add(sgLight);

    // --- MATERIALS ---
    const groundMat = track(
      new THREE.MeshStandardMaterial({
        map: track(createTitanGroundTexture(maxAniso)),
        roughness: 0.92,
        metalness: 0.05,
      })
    );
    const titaniumMat = track(
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.88 })
    );
    const obsidianMat = track(
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.32, metalness: 0.8 })
    );
    const bunkerMat = track(
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.65 })
    );
    const rockMat = track(
      new THREE.MeshStandardMaterial({ color: 0x3a200d, roughness: 0.94, metalness: 0.04 })
    );
    const cyanGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.8,
        roughness: 0.14,
      })
    );
    const amberGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.65,
        roughness: 0.14,
      })
    );

    // --- ROLLING HYDROCARBON DUNE TERRAIN ---
    const terrGeo = track(new THREE.PlaneGeometry(180, 180, 56, 56));
    terrGeo.rotateX(-Math.PI * 0.5);
    const pos = terrGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, groundHeightAt(vx, vz));
    }
    terrGeo.computeVertexNormals();
    const terrain = new THREE.Mesh(terrGeo, groundMat);
    terrain.receiveShadow = true;
    scene.add(terrain);

    // Shimmering dark liquid-methane lake hidden behind the eastern dune ridge
    const lake = new THREE.Mesh(
      track(new THREE.CircleGeometry(24, 42)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x091a26,
          emissive: 0x16324f,
          emissiveIntensity: 0.3,
          roughness: 0.07,
          metalness: 0.9,
        })
      )
    );
    lake.rotation.x = -Math.PI * 0.5;
    lake.position.set(46, 0.38, -12);
    scene.add(lake);

    // ============================================================
    // FLOATING FROZEN MAN TRAPPED INSIDE AN ICE BLOCK ON THE LAKE
    // ============================================================
    const iceFloeGroup = new THREE.Group();
    iceFloeGroup.position.set(31.2, 0.56, -12.0);
    iceFloeGroup.rotation.y = -0.45;

    const manCoatMat = track(
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.72, metalness: 0.1 })
    );
    const manSkinMat = track(
      new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.55, metalness: 0.08 })
    );
    const manDarkMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.25 })
    );
    const frozenMan = new THREE.Group();
    // Supine/tilted explorer trapped horizontally inside the drifting ice slab
    frozenMan.rotation.x = -Math.PI * 0.44;
    frozenMan.position.y = 0.06;
    const fTorso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.21, 0.17, 0.68, 10)), manCoatMat);
    fTorso.scale.set(1.18, 1, 0.72);
    const fHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 12, 10)), manSkinMat);
    fHead.position.y = 0.5;
    const fHair = new THREE.Mesh(track(new THREE.SphereGeometry(0.165, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)), manDarkMat);
    fHair.position.set(0, 0.53, -0.02);
    const fArmL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.062, 0.052, 0.56, 8)), manCoatMat);
    fArmL.position.set(-0.31, 0.22, 0.08);
    fArmL.rotation.set(0.35, 0, 0.72);
    const fArmR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.062, 0.052, 0.56, 8)), manCoatMat);
    fArmR.position.set(0.3, 0.34, 0.12);
    fArmR.rotation.set(0.45, 0, -1.05);
    const fLegL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.068, 0.72, 8)), manDarkMat);
    fLegL.position.set(-0.12, -0.66, 0);
    fLegL.rotation.z = 0.08;
    const fLegR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.068, 0.72, 8)), manDarkMat);
    fLegR.position.set(0.12, -0.66, 0.02);
    fLegR.rotation.z = -0.14;
    frozenMan.add(fTorso, fHead, fHair, fArmL, fArmR, fLegL, fLegR);
    iceFloeGroup.add(frozenMan);

    // Translucent faceted ice slab encasing the man
    const iceBlockMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xbbeeff,
        emissive: 0x0c4a6e,
        emissiveIntensity: 0.28,
        transparent: true,
        opacity: 0.52,
        roughness: 0.12,
        metalness: 0.32,
      })
    );
    const iceBlock = new THREE.Mesh(track(new THREE.BoxGeometry(1.45, 0.78, 2.35)), iceBlockMat);
    iceBlock.position.y = 0.02;
    const iceRidge = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.55, 0)), iceBlockMat);
    iceRidge.scale.set(1.4, 0.48, 2.1);
    iceRidge.position.set(0.18, 0.26, -0.12);
    iceFloeGroup.add(iceBlock, iceRidge);

    // Subtle cold ripple ring around the floating ice slab
    const floeRipple = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.72, 0.04, 6, 32)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: 0.38,
          depthWrite: false,
        })
      )
    );
    floeRipple.rotation.x = Math.PI * 0.5;
    floeRipple.position.y = -0.14;
    iceFloeGroup.add(floeRipple);

    const frozenManHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.2, 1.4, 2.9)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    frozenManHit.position.y = 0.25;
    frozenManHit.layers.set(1);
    frozenManHit.userData = {
      kind: 'frozen_man',
      label: '🧊 Explorateur pris dans la glace (cliquer)',
    };
    iceFloeGroup.add(frozenManHit);
    scene.add(iceFloeGroup);

    // Perimeter rocky ice-hydrocarbon boulders (InstancedMesh)
    const rockGeo = track(new THREE.DodecahedronGeometry(1.4, 1));
    const ROCK_COUNT = 34;
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, ROCK_COUNT);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < ROCK_COUNT; i++) {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 24 + ((i * 5.7) % 34);
      const rx = Math.cos(a) * r;
      const rz = Math.sin(a) * r - 4;
      const s = 0.7 + (i % 5) * 0.45;
      dummy.position.set(rx, groundHeightAt(rx, rz) + s * 0.5, rz);
      dummy.rotation.set(i * 0.4, a, i * 0.25);
      dummy.scale.set(s * 1.3, s * 0.85, s);
      dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix);
    }
    rocks.instanceMatrix.needsUpdate = true;
    rocks.computeBoundingSphere();
    scene.add(rocks);

    // Illuminated beacon path guiding player from Vertical Teleporter straight to SG1 Bunker
    for (let pz = 5.5; pz >= -13.5; pz -= 3.8) {
      [-2.1, 2.1].forEach((px) => {
        const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.09, 0.85, 8)), titaniumMat);
        post.position.set(px, groundHeightAt(px, pz) + 0.42, pz);
        const cap = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 10, 8)), amberGlowMat);
        cap.position.set(px, groundHeightAt(px, pz) + 0.9, pz);
        scene.add(post, cap);
      });
    }

    // ============================================================
    // 1. VERTICAL TELEPORTER PAD (Returns DOWN to Titan Underground AI Sanctuary)
    // ============================================================
    const tpGroup = new THREE.Group();
    tpGroup.position.set(TELEPORTER_POS.x, groundHeightAt(TELEPORTER_POS.x, TELEPORTER_POS.z), TELEPORTER_POS.z);

    const tpBase = new THREE.Mesh(track(new THREE.CylinderGeometry(2.7, 3.2, 0.36, 8)), obsidianMat);
    tpBase.position.y = 0.18;
    const tpPadGlow = new THREE.Mesh(track(new THREE.TorusGeometry(2.15, 0.12, 10, 32)), cyanGlowMat);
    tpPadGlow.rotation.x = Math.PI * 0.5;
    tpPadGlow.position.y = 0.38;
    tpGroup.add(tpBase, tpPadGlow);

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const pylon = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 3.8, 0.36)), titaniumMat);
      pylon.position.set(Math.cos(a) * 2.55, 1.9, Math.sin(a) * 2.55);
      pylon.rotation.y = -a;
      const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 3.1, 0.12)), cyanGlowMat);
      bar.position.set(Math.cos(a) * 2.35, 1.95, Math.sin(a) * 2.35);
      tpGroup.add(pylon, bar);
    }

    // Translucent vertical beam column rising from ground into hazy sky
    const tpBeam = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.75, 1.95, 22, 24, 1, true)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    tpBeam.position.y = 11.2;
    tpGroup.add(tpBeam);

    // 3 descending ring pulses showing downward descent into underground sanctuary
    const tpPulseRings: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const pr = new THREE.Mesh(track(new THREE.TorusGeometry(1.88, 0.08, 8, 36)), cyanGlowMat);
      pr.rotation.x = Math.PI * 0.5;
      tpGroup.add(pr);
      tpPulseRings.push(pr);
    }

    const tpSign = new THREE.Mesh(
      track(new THREE.PlaneGeometry(4.2, 1.05)),
      track(
        new THREE.MeshBasicMaterial({
          map: track(createSurfaceSignTexture('Téléporteur vertical', '↓ Sanctuaire IA souterrain', '#22d3ee', maxAniso)),
          side: THREE.DoubleSide,
        })
      )
    );
    tpSign.position.set(0, 4.95, 0);
    tpSign.rotation.y = Math.PI;
    tpGroup.add(tpSign);

    const tpHit = new THREE.Mesh(
      track(new THREE.CylinderGeometry(2.8, 2.8, 6.2, 12)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    tpHit.position.y = 3.1;
    tpHit.layers.set(1);
    tpHit.userData = { kind: 'go_underground', label: '↓ Téléporteur : Sanctuaire IA souterrain' };
    tpGroup.add(tpHit);
    scene.add(tpGroup);

    // ============================================================
    // 2. MODERN GLASS & TITANIUM SG1 MAGLEV ELEVATOR PAVILION
    // ============================================================
    const sgGroup = new THREE.Group();
    sgGroup.position.set(SG1_BUNKER_POS.x, groundHeightAt(SG1_BUNKER_POS.x, SG1_BUNKER_POS.z), SG1_BUNKER_POS.z);

    const pavGlassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: isSoftwareGl ? 0.34 : 0.28,
        roughness: 0.06,
        metalness: 0.18,
        depthWrite: false,
      })
    );

    // Sleek raised titanium landing plaza & luminous entry guideway
    const plaza = new THREE.Mesh(track(new THREE.CylinderGeometry(7.2, 7.9, 0.36, 12)), obsidianMat);
    plaza.position.y = 0.18;
    const plazaTrim = new THREE.Mesh(track(new THREE.TorusGeometry(7.25, 0.08, 8, 36)), cyanGlowMat);
    plazaTrim.rotation.x = Math.PI * 0.5;
    plazaTrim.position.y = 0.37;
    const apronL = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.04, 4.2)), cyanGlowMat);
    apronL.position.set(-1.65, 0.38, 6.2);
    const apronR = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.04, 4.2)), cyanGlowMat);
    apronR.position.set(1.65, 0.38, 6.2);
    sgGroup.add(plaza, plazaTrim, apronL, apronR);

    // Sweeping panoramic curved glass atrium cylinder + brushed titanium base plinth
    const baseWall = new THREE.Mesh(track(new THREE.CylinderGeometry(5.6, 5.9, 0.72, 28)), bunkerMat);
    baseWall.position.y = 0.66;
    const glassAtrium = new THREE.Mesh(
      track(new THREE.CylinderGeometry(5.4, 5.4, 4.4, 32, 1, true)),
      pavGlassMat
    );
    glassAtrium.position.y = 2.9;
    glassAtrium.renderOrder = 2;

    // Sculpted hovering curved aero-canopy roof with glowing halo ring
    const canopyDome = new THREE.Mesh(
      track(new THREE.SphereGeometry(6.35, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42)),
      obsidianMat
    );
    canopyDome.scale.set(1.06, 0.34, 0.96);
    canopyDome.position.y = 5.05;
    const canopyTrim = new THREE.Mesh(track(new THREE.TorusGeometry(6.18, 0.14, 12, 48)), titaniumMat);
    canopyTrim.rotation.x = Math.PI * 0.5;
    canopyTrim.position.y = 5.12;
    const canopyGlow = new THREE.Mesh(track(new THREE.TorusGeometry(5.72, 0.07, 8, 48)), cyanGlowMat);
    canopyGlow.rotation.x = Math.PI * 0.5;
    canopyGlow.position.y = 5.05;
    sgGroup.add(baseWall, glassAtrium, canopyDome, canopyTrim, canopyGlow);

    // 6 sweeping architectural titanium ribs wrapping the glass pavilion
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const rib = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 4.9, 0.42)), titaniumMat);
      rib.position.set(Math.cos(a) * 5.45, 2.75, Math.sin(a) * 5.45);
      rib.rotation.y = -a + Math.PI * 0.5;
      const ribLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 4.1, 0.08)), i % 2 === 0 ? cyanGlowMat : amberGlowMat);
      ribLed.position.set(Math.cos(a) * 5.66, 2.75, Math.sin(a) * 5.66);
      ribLed.rotation.y = -a + Math.PI * 0.5;
      sgGroup.add(rib, ribLed);
    }

    // Visible central luminous vertical Maglev Elevator Core shaft rising through the atrium roof
    const coreShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(1.75, 1.75, 8.6, 24, 1, true)), pavGlassMat);
    coreShaft.position.y = 4.4;
    coreShaft.renderOrder = 1;
    const coreEnergyRing1 = new THREE.Mesh(track(new THREE.TorusGeometry(1.82, 0.08, 10, 32)), cyanGlowMat);
    coreEnergyRing1.rotation.x = Math.PI * 0.5;
    coreEnergyRing1.position.y = 2.6;
    const coreEnergyRing2 = new THREE.Mesh(track(new THREE.TorusGeometry(1.82, 0.08, 10, 32)), amberGlowMat);
    coreEnergyRing2.rotation.x = Math.PI * 0.5;
    coreEnergyRing2.position.y = 6.9;
    const coreCap = new THREE.Mesh(track(new THREE.CylinderGeometry(1.95, 2.05, 0.35, 24)), titaniumMat);
    coreCap.position.y = 8.75;
    const coreMast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.16, 2.6, 10)), titaniumMat);
    coreMast.position.y = 10.1;
    const coreBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 12, 10)), cyanGlowMat);
    coreBeacon.position.y = 11.45;
    for (let r = 0; r < 3; r++) {
      const ra = (r / 3) * Math.PI * 2;
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 8.4, 0.16)), titaniumMat);
      rail.position.set(Math.cos(ra) * 1.92, 4.3, Math.sin(ra) * 1.92);
      sgGroup.add(rail);
    }
    sgGroup.add(coreShaft, coreEnergyRing1, coreEnergyRing2, coreCap, coreMast, coreBeacon);

    // Sleek futuristic smoked-glass sliding airlock vestibule facing player (+Z)
    const vestFrame = new THREE.Mesh(track(new THREE.BoxGeometry(4.3, 3.85, 1.35)), obsidianMat);
    vestFrame.position.set(0, 1.92, 4.95);
    const doorArchL = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 3.75, 1.55)), titaniumMat);
    doorArchL.position.set(-1.82, 1.9, 5.05);
    const doorArchR = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 3.75, 1.55)), titaniumMat);
    doorArchR.position.set(1.82, 1.9, 5.05);
    const doorPaneL = new THREE.Mesh(track(new THREE.BoxGeometry(1.48, 3.18, 0.1)), pavGlassMat);
    doorPaneL.position.set(-0.76, 1.68, 5.58);
    doorPaneL.renderOrder = 3;
    const doorPaneR = new THREE.Mesh(track(new THREE.BoxGeometry(1.48, 3.18, 0.1)), pavGlassMat);
    doorPaneR.position.set(0.76, 1.68, 5.58);
    doorPaneR.renderOrder = 3;
    const doorSeal = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 3.18, 0.14)), cyanGlowMat);
    doorSeal.position.set(0, 1.68, 5.62);
    const doorGlow = new THREE.Mesh(track(new THREE.BoxGeometry(3.65, 0.1, 1.62)), amberGlowMat);
    doorGlow.position.set(0, 3.42, 5.08);
    sgGroup.add(vestFrame, doorArchL, doorArchR, doorPaneL, doorPaneR, doorSeal, doorGlow);

    // Rotating roof communications radar dish kept synced with animation loop
    const radarPivot = new THREE.Group();
    radarPivot.position.set(3.2, 6.45, -1.6);
    const dish = new THREE.Mesh(
      track(new THREE.SphereGeometry(1.35, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42)),
      titaniumMat
    );
    dish.rotation.x = Math.PI * 0.34;
    const feed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.1, 1.15, 8)), cyanGlowMat);
    feed.position.set(0, 0.65, 0.55);
    feed.rotation.x = Math.PI * 0.34;
    radarPivot.add(dish, feed);
    sgGroup.add(radarPivot);

    const sgSign = new THREE.Mesh(
      track(new THREE.PlaneGeometry(5.6, 1.32)),
      track(
        new THREE.MeshBasicMaterial({
          map: track(createSurfaceSignTexture('Ascenseur Maglev SG1', '↓ Descendre salle SG1 (-120 m)', '#22d3ee', maxAniso)),
        })
      )
    );
    sgSign.position.set(0, 5.75, 5.92);
    sgGroup.add(sgSign);

    const sgHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(8.5, 6.5, 4.6)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    sgHit.position.set(0, 3.0, 4.4);
    sgHit.layers.set(1);
    sgHit.userData = { kind: 'go_sg1', label: '🛗 Ascenseur Maglev SG1 : descendre (-120 m)' };
    sgGroup.add(sgHit);
    scene.add(sgGroup);

    // ============================================================
    // 3. DISCREET HUMOROUS EASTER EGG: "Plage de Méthane · -179°C"
    // Tucked off the main path by the eastern methane-lake shoreline
    // ============================================================
    const beachX = 21.8;
    const beachZ = -11.2;
    const beachGroup = new THREE.Group();
    beachGroup.position.set(beachX, Math.max(0.42, groundHeightAt(beachX, beachZ)), beachZ);
    beachGroup.rotation.y = -1.48; // facing across the methane lake toward the floating frozen man

    const woodMat = track(
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82, metalness: 0.05 })
    );
    const fabricStripeMat = track(
      new THREE.MeshStandardMaterial({
        map: track(createStripedParasolTexture()),
        roughness: 0.85,
        metalness: 0.04,
        side: THREE.DoubleSide,
      })
    );
    const towelMat = track(
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.92, metalness: 0.02 })
    );
    const drinkGlassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.55,
        roughness: 0.12,
        metalness: 0.15,
      })
    );

    // Compact contact shadow so the miniature beach kit sits grounded on the dune
    const beachShadow = new THREE.Mesh(
      track(new THREE.CircleGeometry(1.35, 18)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x1a0b04,
          transparent: true,
          opacity: 0.36,
          depthWrite: false,
        })
      )
    );
    beachShadow.rotation.x = -Math.PI * 0.5;
    beachShadow.position.y = 0.02;
    beachGroup.add(beachShadow);

    // Tilted folding beach lounger (wooden frame + bright orange towel)
    const chairGroup = new THREE.Group();
    chairGroup.position.set(-0.28, 0, 0.15);
    [-0.24, 0.24].forEach((lx) => {
      const legA = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.42, 0.04)), woodMat);
      legA.position.set(lx, 0.19, 0.34);
      legA.rotation.x = -0.35;
      const legB = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.42, 0.04)), woodMat);
      legB.position.set(lx, 0.19, -0.32);
      legB.rotation.x = 0.35;
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.045, 1.05)), woodMat);
      rail.position.set(lx, 0.3, 0);
      chairGroup.add(legA, legB, rail);
    });
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.035, 0.68)), towelMat);
    seat.position.set(0, 0.32, 0.18);
    const backrest = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.035, 0.52)), towelMat);
    backrest.position.set(0, 0.52, -0.31);
    backrest.rotation.x = 0.85;
    chairGroup.add(seat, backrest);
    beachGroup.add(chairGroup);

    // Tilted miniature striped beach parasol (gently sways in the methane breeze)
    const parasolPivot = new THREE.Group();
    parasolPivot.position.set(0.32, 0, -0.22);
    parasolPivot.rotation.set(0.18, 0, -0.14);
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.03, 1.55, 8)), titaniumMat);
    pole.position.y = 0.77;
    const canopy = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.88, 0.34, 12, 1, true)),
      fabricStripeMat
    );
    canopy.position.y = 1.48;
    const finial = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 8, 6)), amberGlowMat);
    finial.position.y = 1.66;
    parasolPivot.add(pole, canopy, finial);
    beachGroup.add(parasolPivot);

    // Small upturned crate + tiny frozen cyan cocktail with straw
    const crate = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.28, 0.36)), woodMat);
    crate.position.set(0.35, 0.14, 0.38);
    const cup = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.042, 0.16, 10)), drinkGlassMat);
    cup.position.set(0.35, 0.36, 0.38);
    const straw = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6)), towelMat);
    straw.position.set(0.38, 0.45, 0.39);
    straw.rotation.z = -0.32;
    beachGroup.add(crate, cup, straw);

    // Crooked little shoreline warning sign ("PLAGE DE MÉTHANE · EAU : -179 °C")
    const signGroup = new THREE.Group();
    signGroup.position.set(-0.98, 0, -0.38);
    signGroup.rotation.set(0.06, 0.35, -0.09);
    const signPost = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 1.02, 0.06)), woodMat);
    signPost.position.y = 0.51;
    const signBoard = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.92, 0.46, 0.045)),
      track(
        new THREE.MeshBasicMaterial({
          map: track(createBeachSignTexture(maxAniso)),
        })
      )
    );
    signBoard.position.set(0, 0.86, 0.03);
    signGroup.add(signPost, signBoard);
    beachGroup.add(signGroup);

    // Invisible layer-1 hit box for hovering/clicking the Easter egg
    const beachHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.6, 1.9, 2.0)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    beachHit.position.set(-0.1, 0.9, 0);
    beachHit.layers.set(1);
    beachHit.userData = {
      kind: 'easter_beach',
      label: '🏖️ Plage de Méthane · -179 °C (cliquer)',
    };
    beachGroup.add(beachHit);
    scene.add(beachGroup);

    const allHits = [tpHit, sgHit, beachHit, frozenManHit];

    // --- CAMERA PRESETS & CONTROLS ---
    cameraPresetRef.current = (p) => {
      if (p === 'arrival') {
        playerRef.current = { x: 0, y: EYE_HEIGHT, z: 5.5 };
        targetYawRef.current = 0;
        targetPitchRef.current = 0.08;
      } else if (p === 'sg1') {
        playerRef.current = { x: 0, y: EYE_HEIGHT, z: -10.5 };
        targetYawRef.current = 0;
        targetPitchRef.current = 0.1;
      } else {
        playerRef.current = { x: -4.5, y: EYE_HEIGHT, z: 1.5 };
        targetYawRef.current = -0.34;
        targetPitchRef.current = 0.38;
      }
    };

    let dragging = false;
    let pointerDown = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;
    let activePointerId: number | null = null;
    const canvas = renderer.domElement;
    canvas.style.cursor = 'grab';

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
        targetYawRef.current -= dx * 0.0055;
        targetPitchRef.current = THREE.MathUtils.clamp(
          targetPitchRef.current - dy * 0.0045,
          -0.45,
          0.95
        );
      }

      if (!dragging) {
        _raycaster.layers.set(1);
        _raycaster.setFromCamera(_vec2, camera);
        const hits = _raycaster.intersectObjects(allHits, false);
        const lbl = hits.length > 0 ? String(hits[0].object.userData.label || '') : null;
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
          if (kind === 'go_underground') {
            navRef.current.quip('Descente verticale vers le Sanctuaire IA souterrain !');
            navRef.current.navigatePlanet('titan_ai');
          } else if (kind === 'go_sg1') {
            navRef.current.quip('Descente en ascenseur Maglev vers la Salle SG1 (-120 m) !');
            setElevatorDir('down');
          } else if (kind === 'easter_beach') {
            navRef.current.quip(
              'Plage secrète de Titan derrière la colline : eau liquide à -179 °C, brise légère de méthane et indice UV 0,001. Crème solaire inutile, combinaison fortement conseillée !'
            );
          } else if (kind === 'frozen_man') {
            navRef.current.quip(
              'Oh non… cet explorateur a tenté un petit bain de minuit sans combi thermique dans le méthane liquide ! Heureusement qu’il flotte encore dans son glaçon.'
            );
          }
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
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

    let curYaw = 0;
    let curPitch = 0.08;
    let lastZone: 'teleporter' | 'sg1' | null = null;
    let rafId = 0;
    let disposed = false;
    const timerRef = { current: 0 };
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.08, clock.getDelta() || 0.016);
      const t = clock.elapsedTime;

      // Animate descending vertical teleporter rings + roof radar dish
      tpPulseRings.forEach((ring, i) => {
        const phase = ((t * 0.45 + i / 3) % 1);
        ring.position.y = (1 - phase) * 10.5 + 0.45;
      });
      radarPivot.rotation.y += dt * 0.35;
      saturnBody.rotation.y += dt * 0.008;
      parasolPivot.rotation.z = -0.14 + Math.sin(t * 1.45) * 0.045;
      iceFloeGroup.position.y = 0.56 + Math.sin(t * 1.15) * 0.1;
      iceFloeGroup.rotation.z = Math.sin(t * 0.8) * 0.045;
      iceFloeGroup.rotation.x = Math.cos(t * 0.65) * 0.032;
      floeRipple.scale.setScalar(1 + Math.sin(t * 1.3) * 0.08);

      const held = heldKeysRef.current;
      if (held.has('ArrowLeft')) targetYawRef.current += 1.75 * dt;
      if (held.has('ArrowRight')) targetYawRef.current -= 1.75 * dt;
      curYaw = THREE.MathUtils.damp(curYaw, targetYawRef.current, 10, dt);
      curPitch = THREE.MathUtils.damp(curPitch, targetPitchRef.current, 10, dt);

      let moveFwd = 0;
      let moveStrafe = 0;
      if (held.has('ArrowUp') || held.has('KeyW') || held.has('KeyZ')) moveFwd += 1;
      if (held.has('ArrowDown') || held.has('KeyS')) moveFwd -= 1;
      if (held.has('KeyA') || held.has('KeyQ')) moveStrafe -= 1;
      if (held.has('KeyD')) moveStrafe += 1;

      if (moveFwd !== 0 || moveStrafe !== 0) {
        const len = Math.hypot(moveFwd, moveStrafe);
        _fwd.set(-Math.sin(curYaw), 0, -Math.cos(curYaw));
        _right.crossVectors(_fwd, _up).normalize();
        const speed = 7.0;
        const nx = playerRef.current.x + (_fwd.x * (moveFwd / len) + _right.x * (moveStrafe / len)) * speed * dt;
        const nz = playerRef.current.z + (_fwd.z * (moveFwd / len) + _right.z * (moveStrafe / len)) * speed * dt;
        playerRef.current.x = THREE.MathUtils.clamp(nx, -24, 30);
        playerRef.current.z = THREE.MathUtils.clamp(nz, -18.5, 17.5);
      }

      const gy = groundHeightAt(playerRef.current.x, playerRef.current.z);
      camera.position.set(playerRef.current.x, gy + EYE_HEIGHT, playerRef.current.z);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = curYaw;
      camera.rotation.x = curPitch;

      const dTp = Math.hypot(playerRef.current.x - TELEPORTER_POS.x, playerRef.current.z - TELEPORTER_POS.z);
      const dSg = Math.hypot(playerRef.current.x - SG1_BUNKER_POS.x, playerRef.current.z - (SG1_BUNKER_POS.z + 4.8));
      const nextZone: 'teleporter' | 'sg1' | null = dTp < 4.8 ? 'teleporter' : dSg < 6.5 ? 'sg1' : null;
      if (nextZone !== lastZone) {
        lastZone = nextZone;
        setNearbyZone(nextZone);
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) scheduleSoftwareFrame(renderer, tick, timerRef);
      else rafId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerRef.current);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (canvas.parentElement === container) container.removeChild(canvas);
      cameraPresetRef.current = null;
    };
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            🟠 Surface extérieure de Titan
          </h1>
          <p className="mt-1 max-w-[70ch] text-xs sm:text-sm text-slate-300">
            Sous la brume orangée et les anneaux de Saturne : utilise le téléporteur vertical pour
            redescendre dans le Sanctuaire IA souterrain ou entre dans le complexe SG1 (Porte des Étoiles).
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={goUnderground}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-cyan-400/70 bg-cyan-950/80 px-3 py-1.5 text-xs font-bold text-cyan-100 hover:bg-cyan-900 cursor-pointer whitespace-nowrap"
          >
            <ArrowDownToLine className="h-4 w-4" />
            Sanctuaire IA (sous-sol)
          </button>
          <button
            type="button"
            onClick={goSg1}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-950/80 px-3 py-1.5 text-xs font-bold text-amber-100 hover:bg-amber-900 cursor-pointer whitespace-nowrap"
          >
            <DoorOpen className="h-4 w-4" />
            Salle SG1
          </button>
          <button
            type="button"
            onClick={goServerRoom}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-600 bg-[#0b1726] px-3 py-1.5 text-xs font-bold text-slate-100 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            Salle Serveurs
          </button>
        </div>
      </div>

      <div
        ref={viewportRef}
        className="relative h-[min(76dvh,780px)] min-h-[420px] sm:h-[min(84vh,780px)] overflow-hidden rounded-xl border border-amber-600/60 bg-[#3b1f0f] touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div ref={mountRef} className="h-full w-full touch-none" />

        {contextLost && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#1e1008] p-6 text-center">
            <p className="text-sm font-semibold text-white">Le rendu WebGL 3D a été interrompu.</p>
            <div className="flex gap-2">
              <button type="button" onClick={goUnderground} className="rounded-lg bg-cyan-600 px-3 py-2 text-xs font-bold text-white cursor-pointer">
                Sanctuaire IA
              </button>
              <button type="button" onClick={goSg1} className="rounded-lg bg-amber-600 px-3 py-2 text-xs font-bold text-white cursor-pointer">
                Salle SG1
              </button>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 z-10 max-w-[calc(100%-68px)] rounded-lg border border-amber-500/60 bg-[#1a0d05]/92 px-3 py-2 text-xs">
          <div className="font-semibold text-white">
            {hoverLabel || 'Surface de Titan · Dunes de méthane'}
          </div>
          <div className="text-amber-200/80">
            Téléporteur vertical ↓ Sanctuaire IA · Complexe devant toi → Salle SG1
          </div>
        </div>

        {nearbyZone && !contextLost && (
          <div className="absolute bottom-24 sm:bottom-20 left-1/2 z-20 -translate-x-1/2 px-3">
            {nearbyZone === 'teleporter' ? (
              <button
                type="button"
                onClick={goUnderground}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border-2 border-cyan-300 bg-cyan-600/95 px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-2xl hover:bg-cyan-500 cursor-pointer whitespace-nowrap"
              >
                <ArrowDownToLine className="h-4 w-4" />
                Redescendre au Sanctuaire IA souterrain
              </button>
            ) : (
              <button
                type="button"
                onClick={goSg1}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border-2 border-amber-300 bg-amber-600/95 px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-2xl hover:bg-amber-500 cursor-pointer whitespace-nowrap"
              >
                <DoorOpen className="h-4 w-4" />
                Ascenseur → Salle SG1 (-120 m)
              </button>
            )}
          </div>
        )}

        {!contextLost && (
          <TouchDPad
            onHold={holdKey}
            leftLabel="Tourner à gauche"
            rightLabel="Tourner à droite"
            upLabel="Avancer"
            downLabel="Reculer"
          />
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-2.5 sm:bottom-3 z-20 flex flex-col items-center px-3">
          <button
            type="button"
            onClick={() => setHudOpen((v) => !v)}
            className="pointer-events-auto mb-1.5 inline-flex min-h-[36px] sm:min-h-0 items-center gap-1.5 rounded-md border border-amber-600/70 bg-[#1a0d05]/95 px-3 py-1.5 text-[11px] font-medium text-amber-200 hover:text-white cursor-pointer whitespace-nowrap"
          >
            {hudOpen ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            {hudOpen ? 'Masquer le pupitre' : 'Destinations & vues'}
          </button>

          {hudOpen && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-amber-600/70 bg-[#1a0d05]/95 p-2 shadow-xl">
              <button
                type="button"
                onClick={() => cameraPresetRef.current?.('arrival')}
                className="inline-flex min-h-[38px] sm:min-h-0 items-center gap-1 rounded-md border border-slate-700 bg-slate-900/90 px-2.5 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" /> Vue Dunes
              </button>
              <button
                type="button"
                onClick={() => cameraPresetRef.current?.('saturn')}
                className="inline-flex min-h-[38px] sm:min-h-0 items-center gap-1 rounded-md border border-amber-500/60 bg-amber-950/80 px-2.5 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-900 cursor-pointer"
              >
                🪐 Saturne
              </button>
              <button
                type="button"
                onClick={goUnderground}
                className="inline-flex min-h-[38px] sm:min-h-0 items-center gap-1 rounded-md border border-cyan-400/70 bg-cyan-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-cyan-500 cursor-pointer"
              >
                ↓ Sanctuaire IA
              </button>
              <button
                type="button"
                onClick={goSg1}
                className="inline-flex min-h-[38px] sm:min-h-0 items-center gap-1 rounded-md border border-amber-300/80 bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-500 cursor-pointer"
              >
                🚪 Salle SG1
              </button>
            </div>
          )}
        </div>
      </div>

      <Sg1ElevatorOverlay direction={elevatorDir} onArrived={finishElevatorDown} />
    </div>
  );
}
