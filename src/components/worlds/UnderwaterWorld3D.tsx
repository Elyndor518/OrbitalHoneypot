import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Compass, Globe, Lock } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { levelKey, MODULES_BY_ID } from '../../data/modules';
import { getRequiredWorldName, isWorldUnlocked, WORLDS_BY_ID } from '../../data/worlds';
import {
  attachStudioEnvironment,
  createPlaqueTexture,
  createSandTexture,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { AgentBottomBar } from './AgentBottomBar';
import { buildRealisticSharks3D, buildUnderwaterEnvironment3D } from './scenes/underwaterProps';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';

const RETURN_EARTH_ID = '__return_earth__';
const SHARK_CUCM_ID = '__shark_cucm__';
const SHARK_CLOUD_ID = '__shark_cloud__';

type FishSpecies = 'clownfish' | 'bluetang' | 'butterfly' | 'chromis';

function createTropicalFishTexture(species: FishSpecies, maxAniso = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  if (species === 'clownfish') {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#ea580c');
    grad.addColorStop(0.55, '#f97316');
    grad.addColorStop(1, '#fdba74');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    // Vertical black-bordered white clownfish bands along U (vertical axis of LatheGeometry maps v to length)
    [
      [0.24, 0.34],
      [0.52, 0.64],
      [0.8, 0.88],
    ].forEach(([start, end]) => {
      const y0 = start * 128;
      const h = (end - start) * 128;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, y0 - 4, 256, h + 8);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, y0, 256, h);
    });
  } else if (species === 'bluetang') {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#1d4ed8');
    grad.addColorStop(0.65, '#0284c7');
    grad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(128, 64, 110, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 256, 22);
  } else if (species === 'butterfly') {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.5, '#facc15');
    grad.addColorStop(1, '#f8fafc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 36, 256, 16);
    ctx.fillRect(0, 74, 256, 14);
    ctx.fillRect(0, 102, 256, 10);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0, '#0f766e');
    grad.addColorStop(0.5, '#2dd4bf');
    grad.addColorStop(1, '#0f766e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
  }

  // Subtle iridescent scales shimmer
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let sy = 8; sy < 128; sy += 12) {
    for (let sx = (sy % 24 === 8 ? 6 : 14); sx < 256; sx += 16) {
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

const UNDERWATER_STATIONS = [
  {
    worldId: 'archipel-visio',
    code: 'Dôme Central · Bases',
    label: 'Visio : bases',
    accent: '#38bdf8',
    position: new THREE.Vector3(-14, 0, -12),
    lookYaw: 0.77,
  },
  {
    worldId: 'visio-avance',
    code: 'Fosse Hydrothermale · Avancé',
    label: 'Visio : avancé',
    accent: '#f97316',
    position: new THREE.Vector3(-5, 0, -18),
    lookYaw: 0.24,
  },
  {
    worldId: 'chantier-visio',
    code: 'Plateforme Ingénierie · Labo',
    label: 'Labo Visio',
    accent: '#fbbf24',
    position: new THREE.Vector3(5, 0, -18),
    lookYaw: -0.24,
  },
  {
    worldId: 'volcan-expressway',
    code: 'Observatoire Abyssal · Aléatoire',
    label: 'Zone aléatoire',
    accent: '#2dd4bf',
    position: new THREE.Vector3(14, 0, -12),
    lookYaw: -0.77,
  },
] as const;

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function seabedHeight(x: number, z: number): number {
  return Math.sin(x * 0.14) * Math.cos(z * 0.14) * 0.45 + Math.sin(x * 0.32 + z * 0.25) * 0.15;
}

export function UnderwaterWorld3D() {
  const { player, openWorld, navigatePlanet, quip, sayPing, openGlossary, setView } = useQuest();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [hoveredWorldId, setHoveredWorldId] = useState<string | null>(null);
  const [focusedWorldId, setFocusedWorldId] = useState<string>('archipel-visio');
  const [dockOpen, setDockOpen] = useState(false);

  const playerDoneRef = useRef(player.done);
  const playerBadgesRef = useRef(player.badges);
  playerDoneRef.current = player.done;
  playerBadgesRef.current = player.badges;

  const actionsRef = useRef({ openWorld, navigatePlanet, quip, sayPing });
  actionsRef.current = { openWorld, navigatePlanet, quip, sayPing };

  const cameraControlRef = useRef({
    yaw: 0,
    pitch: -0.04,
    targetYaw: null as number | null,
    posX: 0,
    posZ: 2.5,
    dragging: false,
    lastX: 0,
    lastY: 0,
    edgeX: 0,
    keys: new Set<string>(),
  });

  const holdKey = (code: string, active: boolean) => {
    cameraControlRef.current.targetYaw = null;
    cameraControlRef.current.edgeX = 0;
    if (active) cameraControlRef.current.keys.add(code);
    else cameraControlRef.current.keys.delete(code);
  };

  useEffect(() => {
    actionsRef.current.sayPing(
      'Archipel Visio sous-marin 🌊 : explore les profondeurs en 3D et clique sur un complexe pour lancer les missions de visioconférence.'
    );
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x031a2c);
    scene.fog = new THREE.FogExp2(0x04233b, 0.025);
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      62,
      (container.clientWidth || 800) / (container.clientHeight || 500),
      0.1,
      140
    );
    camera.rotation.order = 'YXZ';
    camera.position.set(0, 2.4, 2.5);

    // Underwater lighting rig
    const hemi = new THREE.HemisphereLight(0x38bdf8, 0x051b2c, 1.05);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0x99f6e4, 2.1);
    sunLight.position.set(10, 28, 6);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.left = -24;
      sunLight.shadow.camera.right = 24;
      sunLight.shadow.camera.top = 24;
      sunLight.shadow.camera.bottom = -24;
      sunLight.shadow.bias = -0.0005;
    }
    scene.add(sunLight);

    const disposables: { dispose: () => void }[] = [envTex];
    const interactiveTargets: THREE.Object3D[] = [];

    // 1. Sculpted Ocean Seabed
    const sandTex = createSandTexture(maxAniso);
    disposables.push(sandTex);
    const groundGeo = new THREE.PlaneGeometry(110, 110, 64, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      posAttr.setY(i, seabedHeight(x, z));
    }
    groundGeo.computeVertexNormals();
    const groundMat = new THREE.MeshStandardMaterial({
      map: sandTex,
      roughness: 0.92,
      metalness: 0.05,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    scene.add(ground);
    disposables.push(groundGeo, groundMat);

    // 2. Volumetric Sunbeam Shafts from ocean surface
    const beamGeo = new THREE.ConeGeometry(4.5, 28, 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.06,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    disposables.push(beamGeo, beamMat);
    const sunbeams: THREE.Mesh[] = [];
    [
      [-14, 13, -12, 0.14],
      [-5, 14, -18, -0.08],
      [5, 14, -18, 0.08],
      [14, 13, -12, -0.1],
    ].forEach(([bx, by, bz, tilt]) => {
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(bx, by, bz);
      beam.rotation.z = tilt;
      scene.add(beam);
      sunbeams.push(beam);
    });

    // 3. 360° Seabed Boulders, Swaying Kelp Forests & Sea-Fans everywhere
    const underwaterEnv = buildUnderwaterEnvironment3D({
      seabedHeight,
      clearZones: [
        ...UNDERWATER_STATIONS.map((st) => ({ x: st.position.x, z: st.position.z, r: 4.9 })),
        { x: 7.2, z: -6.2, r: 3.9 }, // Bathysphere return pod
        { x: 0, z: 2.5, r: 2.5 }, // Spawn clear bubble
      ],
      track: (d) => disposables.push(d),
    });
    scene.add(underwaterEnv.group);

    // 4. Composite Underwater Research Stations (4 distinct complexes)
    const beaconMeshes: THREE.Mesh[] = [];
    const domeMaterials: { mat: THREE.MeshStandardMaterial; unlocked: boolean }[] = [];
    const observatorySpinners: THREE.Object3D[] = [];

    UNDERWATER_STATIONS.forEach((st, idx) => {
      const world = WORLDS_BY_ID[st.worldId];
      const unlocked = world ? isWorldUnlocked(world, playerDoneRef.current) : true;
      const mod = world?.moduleId ? MODULES_BY_ID[world.moduleId] : undefined;
      const doneLv = mod
        ? mod.lv.filter((_, li) => Boolean(playerDoneRef.current[levelKey(mod.id, li)])).length
        : 0;
      const statusText = world?.advTech
        ? playerBadgesRef.current.includes(`adv${world.advTech}`)
          ? 'Zone Expert validée'
          : '8 questions aléatoires'
        : `${doneLv}/${mod?.lv.length ?? 0} niveaux validés`;

      const group = new THREE.Group();
      const sy = seabedHeight(st.position.x, st.position.z);
      group.position.set(st.position.x, sy, st.position.z);
      group.lookAt(0, sy, 2.5);

      // Anchor plinth & armored steel collar
      const plinthGeo = new THREE.CylinderGeometry(3.5, 4.1, 0.8, 12);
      const plinthMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.72,
        roughness: 0.35,
      });
      const plinth = new THREE.Mesh(plinthGeo, plinthMat);
      plinth.position.y = 0.4;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      group.add(plinth);
      disposables.push(plinthGeo, plinthMat);

      // 4 Stabilizer pylons
      const pylonGeo = new THREE.CylinderGeometry(0.18, 0.28, 1.4, 8);
      for (let p = 0; p < 4; p++) {
        const a = (p / 4) * Math.PI * 2 + Math.PI / 4;
        const pylon = new THREE.Mesh(pylonGeo, plinthMat);
        pylon.position.set(Math.cos(a) * 3.4, 0.45, Math.sin(a) * 3.4);
        group.add(pylon);
      }
      disposables.push(pylonGeo);

      if (st.worldId === 'archipel-visio') {
        // Pressurized geodesic glass observation dome + warm interior lab
        const innerLabGeo = new THREE.CylinderGeometry(2.1, 2.1, 1.4, 10);
        const innerLabMat = new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          emissive: 0x0284c7,
          emissiveIntensity: 0.65,
          roughness: 0.4,
        });
        const innerLab = new THREE.Mesh(innerLabGeo, innerLabMat);
        innerLab.position.y = 1.45;
        group.add(innerLab);

        const domeGeo = new THREE.SphereGeometry(2.9, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
        const domeMat = new THREE.MeshPhysicalMaterial({
          color: 0xbae6fd,
          transparent: true,
          opacity: isSoftwareGl ? 0.38 : 0.45,
          roughness: 0.12,
          metalness: 0.1,
          clearcoat: 1,
          depthWrite: false,
        });
        const dome = new THREE.Mesh(domeGeo, domeMat);
        dome.position.y = 0.8;
        group.add(dome);

        const labLight = new THREE.PointLight(0x38bdf8, 8, 16);
        labLight.position.set(0, 2.3, 0);
        group.add(labLight);
        disposables.push(innerLabGeo, innerLabMat, domeGeo, domeMat);
      } else if (st.worldId === 'visio-avance') {
        // Hydrothermal volcanic chimney + magma core (Avancé)
        const coneGeo = new THREE.ConeGeometry(3.1, 4.4, 10, 1, true);
        const coneMat = new THREE.MeshStandardMaterial({
          color: 0x292524,
          roughness: 0.92,
          metalness: 0.1,
        });
        const cone = new THREE.Mesh(coneGeo, coneMat);
        cone.position.y = 2.8;
        cone.castShadow = true;
        group.add(cone);

        const magmaGeo = new THREE.SphereGeometry(1.15, 16, 12);
        const magmaMat = new THREE.MeshStandardMaterial({
          color: unlocked ? 0xf97316 : 0x475569,
          emissive: unlocked ? 0xea580c : 0x1e293b,
          emissiveIntensity: unlocked ? 1.8 : 0.4,
          roughness: 0.4,
        });
        const magma = new THREE.Mesh(magmaGeo, magmaMat);
        magma.position.y = 4.65;
        group.add(magma);
        domeMaterials.push({ mat: magmaMat, unlocked });

        const magmaLight = new THREE.PointLight(unlocked ? 0xf97316 : 0x64748b, 9, 18);
        magmaLight.position.set(0, 5.2, 0);
        group.add(magmaLight);
        disposables.push(coneGeo, coneMat, magmaGeo, magmaMat);
      } else if (st.worldId === 'chantier-visio') {
        // Submarine Engineering Lab Platform + crane truss (Labo)
        const hullGeo = new THREE.BoxGeometry(4.2, 2.2, 3.2);
        const hullMat = new THREE.MeshStandardMaterial({
          color: unlocked ? 0xd97706 : 0x475569,
          metalness: 0.55,
          roughness: 0.35,
        });
        const hull = new THREE.Mesh(hullGeo, hullMat);
        hull.position.y = 1.9;
        hull.castShadow = true;
        group.add(hull);

        const mastGeo = new THREE.CylinderGeometry(0.14, 0.2, 3.4, 8);
        const mastMat = new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          metalness: 0.85,
          roughness: 0.25,
        });
        const mast = new THREE.Mesh(mastGeo, mastMat);
        mast.position.set(1.5, 3.9, 0);
        group.add(mast);

        const armGeo = new THREE.BoxGeometry(2.8, 0.24, 0.24);
        const arm = new THREE.Mesh(armGeo, hullMat);
        arm.position.set(0.3, 5.4, 0);
        arm.rotation.z = 0.25;
        group.add(arm);

        const workLight = new THREE.PointLight(unlocked ? 0xfbbf24 : 0x64748b, 7, 15);
        workLight.position.set(0, 3.4, 2.2);
        group.add(workLight);
        disposables.push(hullGeo, hullMat, mastGeo, mastMat, armGeo);
      } else {
        // Abyssal Randomizer Observatory + rotating teal beacon crystal (Questions aléatoires)
        const towerGeo = new THREE.CylinderGeometry(2.1, 2.7, 2.0, 8);
        const towerMat = new THREE.MeshStandardMaterial({
          color: unlocked ? 0x0f766e : 0x475569,
          metalness: 0.65,
          roughness: 0.3,
        });
        const tower = new THREE.Mesh(towerGeo, towerMat);
        tower.position.y = 1.8;
        tower.castShadow = true;
        group.add(tower);

        const ringGeo = new THREE.TorusGeometry(1.75, 0.1, 10, 28);
        const ringMat = new THREE.MeshStandardMaterial({
          color: unlocked ? 0x5eead4 : 0x64748b,
          emissive: unlocked ? 0x0d9488 : 0x1e293b,
          emissiveIntensity: unlocked ? 1.0 : 0.25,
          metalness: 0.6,
          roughness: 0.25,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.y = 4.1;
        ring.rotation.x = Math.PI * 0.35;
        group.add(ring);
        observatorySpinners.push(ring);

        const crystalGeo = new THREE.IcosahedronGeometry(1.05, 0);
        const crystalMat = new THREE.MeshStandardMaterial({
          color: unlocked ? 0x2dd4bf : 0x64748b,
          emissive: unlocked ? 0x14b8a6 : 0x1e293b,
          emissiveIntensity: unlocked ? 1.55 : 0.35,
          roughness: 0.18,
          metalness: 0.35,
        });
        const crystal = new THREE.Mesh(crystalGeo, crystalMat);
        crystal.position.y = 4.1;
        group.add(crystal);
        observatorySpinners.push(crystal);
        domeMaterials.push({ mat: crystalMat, unlocked });

        const obsLight = new THREE.PointLight(unlocked ? 0x2dd4bf : 0x64748b, 9, 18);
        obsLight.position.set(0, 4.6, 0);
        group.add(obsLight);
        disposables.push(towerGeo, towerMat, ringGeo, ringMat, crystalGeo, crystalMat);
      }

      // Beacon & Floating Submarine Plaque
      const beaconGeo = new THREE.SphereGeometry(0.24, 12, 12);
      const beaconMat = new THREE.MeshStandardMaterial({
        color: unlocked ? st.accent : '#64748b',
        emissive: unlocked ? st.accent : '#334155',
        emissiveIntensity: 1.4,
      });
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.set(0, 6.1 - idx * 0.2, 0);
      group.add(beacon);
      beaconMeshes.push(beacon);
      disposables.push(beaconGeo, beaconMat);

      const plaqueTex = createPlaqueTexture(st.code, st.label, statusText, st.accent, unlocked);
      const plaqueGeo = new THREE.PlaneGeometry(4.2, 2.1);
      const plaqueMat = new THREE.MeshStandardMaterial({
        map: plaqueTex,
        emissiveMap: plaqueTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: unlocked ? 0.55 : 0.25,
        roughness: 0.4,
      });
      const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaque.position.set(0, 3.8, 3.3);
      plaque.userData.worldId = st.worldId;
      group.add(plaque);
      disposables.push(plaqueTex, plaqueGeo, plaqueMat);

      // Invisible clickable hit volume covering the station
      const hitGeo = new THREE.BoxGeometry(6.8, 6.8, 6.8);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitBox = new THREE.Mesh(hitGeo, hitMat);
      hitBox.position.y = 3.2;
      hitBox.userData.worldId = st.worldId;
      group.add(hitBox);
      interactiveTargets.push(hitBox, plaque);
      disposables.push(hitGeo, hitMat);

      scene.add(group);
    });

    // 4b. Pressurized Bathysphere / Ascender Pod -> Return to Earth
    const podGroup = new THREE.Group();
    const podPos = { x: 7.2, z: -6.2 };
    const podBaseY = seabedHeight(podPos.x, podPos.z);
    podGroup.position.set(podPos.x, podBaseY, podPos.z);
    podGroup.lookAt(0, podBaseY, 2.5);

    const podDeckGeo = new THREE.CylinderGeometry(2.3, 2.7, 0.55, 12);
    const podDeckMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.36 });
    const podDeck = new THREE.Mesh(podDeckGeo, podDeckMat);
    podDeck.position.y = 0.28;
    podGroup.add(podDeck);

    const sphereHullGeo = new THREE.SphereGeometry(1.45, 22, 18);
    const sphereHullMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      metalness: 0.52,
      roughness: 0.28,
    });
    const sphereHull = new THREE.Mesh(sphereHullGeo, sphereHullMat);
    sphereHull.position.y = 2.05;
    podGroup.add(sphereHull);

    const podSkirtGeo = new THREE.CylinderGeometry(1.15, 1.35, 0.7, 12);
    const podSkirt = new THREE.Mesh(podSkirtGeo, podDeckMat);
    podSkirt.position.y = 0.85;
    podGroup.add(podSkirt);

    const viewportRingGeo = new THREE.TorusGeometry(0.54, 0.09, 10, 22);
    const viewportRingMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.25 });
    const viewportRing = new THREE.Mesh(viewportRingGeo, viewportRingMat);
    viewportRing.position.set(0, 2.08, 1.36);
    podGroup.add(viewportRing);

    const viewportGlassGeo = new THREE.SphereGeometry(0.48, 16, 12);
    const viewportGlassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
      roughness: 0.15,
    });
    const viewportGlass = new THREE.Mesh(viewportGlassGeo, viewportGlassMat);
    viewportGlass.scale.z = 0.35;
    viewportGlass.position.set(0, 2.08, 1.36);
    podGroup.add(viewportGlass);

    // Ascender tether rising toward ocean surface
    const cableGeo = new THREE.CylinderGeometry(0.06, 0.06, 20, 8);
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.3 });
    const cable = new THREE.Mesh(cableGeo, cableMat);
    cable.position.y = 13.4;
    podGroup.add(cable);

    const podPlaqueTex = createPlaqueTexture(
      'BATHYSCAPHE · SURFACE',
      'Retour sur Terre 🌍',
      'Cliquer pour remonter',
      '#34d399',
      true
    );
    const podPlaqueGeo = new THREE.PlaneGeometry(3.8, 1.9);
    const podPlaqueMat = new THREE.MeshStandardMaterial({
      map: podPlaqueTex,
      emissiveMap: podPlaqueTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.55,
      roughness: 0.35,
    });
    const podPlaque = new THREE.Mesh(podPlaqueGeo, podPlaqueMat);
    podPlaque.position.set(0, 4.15, 1.5);
    podPlaque.userData.worldId = RETURN_EARTH_ID;
    podGroup.add(podPlaque);

    const podHitGeo = new THREE.BoxGeometry(4.4, 5.2, 4.4);
    const podHitMat = new THREE.MeshBasicMaterial({ visible: false });
    const podHit = new THREE.Mesh(podHitGeo, podHitMat);
    podHit.position.y = 2.6;
    podHit.userData.worldId = RETURN_EARTH_ID;
    podGroup.add(podHit);
    interactiveTargets.push(podHit, podPlaque);
    scene.add(podGroup);

    disposables.push(
      podDeckGeo,
      podDeckMat,
      sphereHullGeo,
      sphereHullMat,
      podSkirtGeo,
      viewportRingGeo,
      viewportRingMat,
      viewportGlassGeo,
      viewportGlassMat,
      cableGeo,
      cableMat,
      podPlaqueTex,
      podPlaqueGeo,
      podPlaqueMat,
      podHitGeo,
      podHitMat
    );

    // 4c. Two Sleek Pelagic Sharks beside the Bathysphere: CUCM (ToIP) & Cloud (Jupiter)
    const {
      actors: sharks,
      group: sharksGroup,
      interactiveTargets: sharkTargets,
    } = buildRealisticSharks3D({
      maxAnisotropy: maxAniso,
      track: (d) => disposables.push(d),
      specs: [
        {
          id: SHARK_CUCM_ID,
          label: 'CUCM',
          accent: '#f87171',
          cx: 3.1,
          cz: -4.2,
          cy: 2.35,
          rx: 2.6,
          rz: 1.9,
          speed: 0.52,
          phase: 0.4,
        },
        {
          id: SHARK_CLOUD_ID,
          label: 'Cloud',
          accent: '#2dd4bf',
          cx: 11.4,
          cz: -3.5,
          cy: 2.6,
          rx: 2.8,
          rz: 2.0,
          speed: -0.48,
          phase: 2.3,
        },
      ],
    });
    scene.add(sharksGroup);
    interactiveTargets.push(...sharkTargets);

    // 5. Realistic Multi-Part Tropical Marine Fish Schools (sculpted Lathe fusiform body, dorsal/pectoral/forked tail fins, eyes, patterned scales)
    const fishGroup = new THREE.Group();
    const fishProfilePts = [
      new THREE.Vector2(0.0, -0.34),
      new THREE.Vector2(0.045, -0.26),
      new THREE.Vector2(0.095, -0.14),
      new THREE.Vector2(0.145, -0.02),
      new THREE.Vector2(0.155, 0.1),
      new THREE.Vector2(0.115, 0.22),
      new THREE.Vector2(0.055, 0.3),
      new THREE.Vector2(0.0, 0.33),
    ];
    const fishBodyGeo = new THREE.LatheGeometry(fishProfilePts, 18);
    fishBodyGeo.rotateZ(-Math.PI / 2); // Align body length along X (+X nose, -X tail)
    fishBodyGeo.scale(1.0, 1.18, 0.56);

    const dorsalShape = new THREE.Shape();
    dorsalShape.moveTo(0.12, 0.0);
    dorsalShape.quadraticCurveTo(0.02, 0.16, -0.14, 0.12);
    dorsalShape.lineTo(-0.18, 0.0);
    dorsalShape.closePath();
    const fishDorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, { depth: 0.014, bevelEnabled: false });
    fishDorsalGeo.translate(0, 0, -0.007);

    const caudalShape = new THREE.Shape();
    caudalShape.moveTo(0, 0.03);
    caudalShape.quadraticCurveTo(-0.12, 0.16, -0.22, 0.18);
    caudalShape.quadraticCurveTo(-0.14, 0.04, -0.1, 0.0);
    caudalShape.quadraticCurveTo(-0.14, -0.04, -0.22, -0.18);
    caudalShape.quadraticCurveTo(-0.12, -0.16, 0, -0.03);
    caudalShape.closePath();
    const fishTailGeo = new THREE.ExtrudeGeometry(caudalShape, { depth: 0.012, bevelEnabled: false });
    fishTailGeo.translate(0, 0, -0.006);

    const pecShape = new THREE.Shape();
    pecShape.moveTo(0, 0);
    pecShape.quadraticCurveTo(-0.08, 0.07, -0.14, 0.02);
    pecShape.quadraticCurveTo(-0.08, -0.05, 0, -0.02);
    pecShape.closePath();
    const fishPecGeo = new THREE.ExtrudeGeometry(pecShape, { depth: 0.008, bevelEnabled: false });

    const ventralShape = new THREE.Shape();
    ventralShape.moveTo(0.02, 0);
    ventralShape.lineTo(-0.11, -0.09);
    ventralShape.lineTo(-0.14, 0);
    ventralShape.closePath();
    const fishVentralGeo = new THREE.ExtrudeGeometry(ventralShape, { depth: 0.01, bevelEnabled: false });
    fishVentralGeo.translate(0, 0, -0.005);

    const fishEyeScleraGeo = new THREE.SphereGeometry(0.032, 10, 8);
    const fishPupilGeo = new THREE.SphereGeometry(0.019, 8, 8);
    const fishEyeScleraMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.15 });
    const fishPupilMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.08, metalness: 0.2 });

    const speciesConfigs: { species: FishSpecies; finHex: number; glowHex: number }[] = [
      { species: 'clownfish', finHex: 0xfb923c, glowHex: 0x7c2d12 },
      { species: 'bluetang', finHex: 0xfacc15, glowHex: 0x075985 },
      { species: 'butterfly', finHex: 0xfde047, glowHex: 0x713f12 },
      { species: 'chromis', finHex: 0x5eead4, glowHex: 0x115e59 },
    ];

    const speciesMaterials = speciesConfigs.map(({ species, finHex, glowHex }) => {
      const tex = createTropicalFishTexture(species, maxAniso);
      const bodyMat = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: glowHex,
        emissiveIntensity: 0.22,
        roughness: 0.28,
        metalness: 0.18,
      });
      const finMat = new THREE.MeshStandardMaterial({
        color: finHex,
        emissive: glowHex,
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.86,
        roughness: 0.35,
      });
      disposables.push(tex, bodyMat, finMat);
      return { bodyMat, finMat };
    });

    disposables.push(
      fishBodyGeo,
      fishDorsalGeo,
      fishTailGeo,
      fishPecGeo,
      fishVentralGeo,
      fishEyeScleraGeo,
      fishPupilGeo,
      fishEyeScleraMat,
      fishPupilMat
    );

    const fishes: {
      group: THREE.Group;
      tail: THREE.Mesh;
      pecLeft: THREE.Mesh;
      pecRight: THREE.Mesh;
      cx: number;
      cz: number;
      radius: number;
      speed: number;
      angle: number;
      y: number;
      tailSpeed: number;
    }[] = [];

    for (let i = 0; i < 24; i++) {
      const matPair = speciesMaterials[i % speciesMaterials.length];
      const fg = new THREE.Group();

      const body = new THREE.Mesh(fishBodyGeo, matPair.bodyMat);
      body.castShadow = true;
      fg.add(body);

      const dorsal = new THREE.Mesh(fishDorsalGeo, matPair.finMat);
      dorsal.position.set(0.02, 0.145, 0);
      fg.add(dorsal);

      const ventral = new THREE.Mesh(fishVentralGeo, matPair.finMat);
      ventral.position.set(-0.04, -0.135, 0);
      fg.add(ventral);

      const tail = new THREE.Mesh(fishTailGeo, matPair.finMat);
      tail.position.set(-0.31, 0, 0);
      fg.add(tail);

      const pecLeft = new THREE.Mesh(fishPecGeo, matPair.finMat);
      pecLeft.position.set(0.08, -0.04, 0.082);
      pecLeft.rotation.y = 0.45;
      const pecRight = new THREE.Mesh(fishPecGeo, matPair.finMat);
      pecRight.position.set(0.08, -0.04, -0.082);
      pecRight.rotation.y = -0.45;
      fg.add(pecLeft, pecRight);

      [-1, 1].forEach((side) => {
        const sclera = new THREE.Mesh(fishEyeScleraGeo, fishEyeScleraMat);
        sclera.position.set(0.21, 0.04, side * 0.068);
        const pupil = new THREE.Mesh(fishPupilGeo, fishPupilMat);
        pupil.position.set(0.216, 0.04, side * 0.086);
        fg.add(sclera, pupil);
      });

      const scaleFactor = 0.8 + (i % 4) * 0.16;
      fg.scale.setScalar(scaleFactor);

      const schoolIdx = i % 3;
      const cx = schoolIdx === 0 ? -4.5 : schoolIdx === 1 ? 3.5 : 0;
      const cz = schoolIdx === 0 ? -9.5 : schoolIdx === 1 ? -11 : -14;
      const angle = (i / 24) * Math.PI * 2;
      const radius = 3.8 + (i % 5) * 2.1;
      const y = 1.5 + (i % 6) * 0.65;
      fg.position.set(cx + Math.cos(angle) * radius, y, cz + Math.sin(angle) * radius);
      fishGroup.add(fg);
      fishes.push({
        group: fg,
        tail,
        pecLeft,
        pecRight,
        cx,
        cz,
        radius,
        speed: (i % 2 === 0 ? 1 : -1) * (0.26 + (i % 4) * 0.065),
        angle,
        y,
        tailSpeed: 9.5 + (i % 4) * 1.8,
      });
    }
    scene.add(fishGroup);

    // 6. Rising Underwater Bubbles (InstancedMesh distributed 360°)
    const dummy = new THREE.Object3D();
    const bubbleGeo = new THREE.SphereGeometry(0.09, 8, 8);
    const bubbleMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.52,
      roughness: 0.1,
    });
    const bubbleCount = 96;
    const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCount);
    const bubbleData = Array.from({ length: bubbleCount }, (_, i) => {
      const ang = (i / bubbleCount) * Math.PI * 2 + (i % 5) * 0.4;
      const dist = 3.5 + (i % 8) * 3.6;
      return {
        x: Math.cos(ang) * dist,
        y: (i / bubbleCount) * 14,
        z: -2 + Math.sin(ang) * dist,
        speed: 0.85 + (i % 5) * 0.25,
        scale: 0.55 + (i % 4) * 0.35,
      };
    });
    bubbles.frustumCulled = false;
    scene.add(bubbles);
    disposables.push(bubbleGeo, bubbleMat);

    // Input handlers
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
      cameraControlRef.current.keys.add(e.code);
      cameraControlRef.current.targetYaw = null;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      cameraControlRef.current.keys.delete(e.code);
    };
    const onWindowBlur = () => {
      cameraControlRef.current.keys.clear();
      cameraControlRef.current.dragging = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    let lastHoverCheck = 0;
    const pickTarget = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(interactiveTargets, false);
      return (hits[0]?.object.userData.worldId as string | undefined) ?? null;
    };

    let activeLookPointerId: number | null = null;
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      if (activeLookPointerId !== null) return;
      activeLookPointerId = e.pointerId;
      downPos = { x: e.clientX, y: e.clientY };
      const c = cameraControlRef.current;
      c.dragging = true;
      c.lastX = e.clientX;
      c.lastY = e.clientY;
      c.targetYaw = null;
      c.edgeX = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      const c = cameraControlRef.current;
      if (e.pointerType !== 'touch') {
        const rect = renderer.domElement.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        c.edgeX = Math.abs(nx) > 0.68 ? (nx > 0 ? 1 : -1) * ((Math.abs(nx) - 0.68) / 0.32) : 0;
      } else {
        c.edgeX = 0;
      }

      if (c.dragging && e.pointerId === activeLookPointerId) {
        const dx = e.clientX - c.lastX;
        const dy = e.clientY - c.lastY;
        c.lastX = e.clientX;
        c.lastY = e.clientY;
        const sens = e.pointerType === 'touch' ? 1.25 : 1;
        c.yaw -= dx * 0.004 * sens;
        c.pitch = Math.max(-0.45, Math.min(0.45, c.pitch - dy * 0.003 * sens));
      }

      if (e.pointerType !== 'touch') {
        const now = performance.now();
        if (now - lastHoverCheck > 60) {
          lastHoverCheck = now;
          const hitId = pickTarget(e.clientX, e.clientY);
          setHoveredWorldId(hitId);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activeLookPointerId) return;
      activeLookPointerId = null;
      const c = cameraControlRef.current;
      c.dragging = false;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      const tapThreshold = e.pointerType === 'touch' ? 16 : 12;
      if (dist < tapThreshold) {
        const hitId = pickTarget(e.clientX, e.clientY);
        if (hitId) {
          if (hitId === RETURN_EARTH_ID) {
            actionsRef.current.sayPing('Remontée à la surface en bathyscaphe : retour sur Terre 🌍 !');
            actionsRef.current.navigatePlanet('earth');
            return;
          }
          if (hitId === SHARK_CUCM_ID) {
            actionsRef.current.sayPing(
              '🦈 Alerte Requin CUCM ! Redirection immédiate vers la partie ToIP (New York 3D) !'
            );
            actionsRef.current.quip('Cap sur la ToIP (New York) !');
            actionsRef.current.navigatePlanet('newyork');
            return;
          }
          if (hitId === SHARK_CLOUD_ID) {
            actionsRef.current.sayPing(
              '🦈 Alerte Requin Cloud ! Redirection vers Jupiter, la planète en charge du Cloud !'
            );
            actionsRef.current.quip('Cap sur Jupiter (Cloud) !');
            actionsRef.current.navigatePlanet('jupiter');
            return;
          }
          const w = WORLDS_BY_ID[hitId];
          if (w && !isWorldUnlocked(w, playerDoneRef.current)) {
            const req = w.requiresModuleId ? getRequiredWorldName(w.requiresModuleId) : '';
            actionsRef.current.sayPing(`🔒 Termine d’abord « ${req} » pour débloquer ${w.n}.`);
            actionsRef.current.quip('Complexe verrouillé !');
            return;
          }
          actionsRef.current.openWorld(hitId);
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

    // Animation loop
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

      const c = cameraControlRef.current;
      // Smooth yaw focus or edge-look
      if (c.targetYaw !== null) {
        c.yaw = THREE.MathUtils.damp(c.yaw, c.targetYaw, 5, dt);
        if (Math.abs(c.yaw - c.targetYaw) < 0.01) c.targetYaw = null;
      } else if (!c.dragging && c.edgeX !== 0) {
        c.yaw -= c.edgeX * 0.9 * dt;
      }

      if (c.keys.has('ArrowLeft') || c.keys.has('KeyQ')) c.yaw += 1.4 * dt;
      if (c.keys.has('ArrowRight') || c.keys.has('KeyD')) c.yaw -= 1.4 * dt;

      // Swim movement (WASD / ArrowUp/Down)
      const moveSpeed = 6.5 * dt;
      _forward.set(-Math.sin(c.yaw), 0, -Math.cos(c.yaw));
      _right.crossVectors(_forward, _up).normalize();
      if (c.keys.has('ArrowUp') || c.keys.has('KeyW') || c.keys.has('KeyZ')) {
        c.posX += _forward.x * moveSpeed;
        c.posZ += _forward.z * moveSpeed;
      }
      if (c.keys.has('ArrowDown') || c.keys.has('KeyS')) {
        c.posX -= _forward.x * moveSpeed;
        c.posZ -= _forward.z * moveSpeed;
      }
      c.posX = THREE.MathUtils.clamp(c.posX, -14, 14);
      c.posZ = THREE.MathUtils.clamp(c.posZ, -10, 9);

      camera.position.set(c.posX, 2.4 + Math.sin(elapsed * 1.4) * 0.08, c.posZ);
      camera.rotation.set(c.pitch, c.yaw, 0);

      // Animate kelp shader, fish, sunbeams, bubbles, beacons
      underwaterEnv.update(elapsed);
      sunbeams.forEach((b, i) => {
        b.rotation.y = Math.sin(elapsed * 0.35 + i) * 0.12;
      });
      fishes.forEach((f) => {
        f.angle += f.speed * dt;
        const nx = f.cx + Math.cos(f.angle) * f.radius;
        const nz = f.cz + Math.sin(f.angle) * f.radius;
        const tx = -Math.sin(f.angle) * f.speed;
        const tz = Math.cos(f.angle) * f.speed;
        f.group.position.set(nx, f.y + Math.sin(elapsed * 2.2 + f.angle) * 0.16, nz);
        const bodySway = Math.sin(elapsed * f.tailSpeed + f.angle) * 0.07;
        f.group.rotation.y = Math.atan2(-tz, tx) + bodySway;
        f.group.rotation.z = Math.sin(elapsed * 2.2 + f.angle) * 0.06;
        f.tail.rotation.y = Math.sin(elapsed * f.tailSpeed + f.angle) * 0.45;
        f.pecLeft.rotation.y = 0.45 + Math.sin(elapsed * 6.5 + f.angle) * 0.25;
        f.pecRight.rotation.y = -0.45 - Math.sin(elapsed * 6.5 + f.angle) * 0.25;
      });
      for (let i = 0; i < bubbleCount; i++) {
        const b = bubbleData[i];
        b.y += b.speed * dt;
        if (b.y > 15) b.y = 0.2;
        dummy.position.set(b.x + Math.sin(elapsed * 2 + i) * 0.15, b.y, b.z);
        dummy.scale.setScalar(b.scale);
        dummy.updateMatrix();
        bubbles.setMatrixAt(i, dummy.matrix);
      }
      bubbles.instanceMatrix.needsUpdate = true;

      beaconMeshes.forEach((m, i) => {
        const s = 0.85 + Math.sin(elapsed * 3.5 + i) * 0.25;
        m.scale.setScalar(s);
      });

      observatorySpinners.forEach((obj, i) => {
        obj.rotation.y += dt * (i === 0 ? -0.65 : 0.85);
        if (i === 1) obj.rotation.z = Math.sin(elapsed * 1.1) * 0.2;
      });

      // Patrol & animate the two stocky Great White CUCM & Cloud sharks with synced flank-tag wave
      sharks.forEach((sh) => {
        sh.phase += sh.speed * dt;
        const sx = sh.cx + Math.cos(sh.phase) * sh.rx;
        const sz = sh.cz + Math.sin(sh.phase) * sh.rz;
        const tangentX = -Math.sin(sh.phase) * sh.rx * sh.speed;
        const tangentZ = Math.cos(sh.phase) * sh.rz * sh.speed;
        const swimPhase = elapsed * 4.6 + sh.phase;
        sh.swimUniform.value = swimPhase;

        sh.root.position.set(sx, sh.cy + Math.sin(elapsed * 1.5 + sh.phase) * 0.18, sz);
        sh.root.rotation.y = Math.atan2(tangentX, tangentZ) + Math.sin(swimPhase) * 0.04;
        sh.root.rotation.z = (sh.speed > 0 ? -0.10 : 0.10) + Math.sin(swimPhase) * 0.02;
        sh.root.rotation.x = Math.cos(elapsed * 1.5 + sh.phase) * 0.035;

        const tagZ = 0.06;
        const tagMask = Math.max(0, Math.min(1, (0.68 - tagZ) / 2.85));
        const tagWave = Math.sin(swimPhase - (0.68 - tagZ) * 1.85) * (0.28 * tagMask * tagMask);
        sh.flankTags.forEach((ft) => {
          ft.mesh.position.x = ft.baseX + tagWave;
        });
      });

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

  const handleOpenStation = (worldId: string) => {
    const world = WORLDS_BY_ID[worldId];
    if (!world) return;
    if (!isWorldUnlocked(world, player.done)) {
      const req = world.requiresModuleId ? getRequiredWorldName(world.requiresModuleId) : '';
      sayPing(`🔒 Termine d’abord « ${req} » pour accéder à ${world.n}.`);
      quip('Complexe verrouillé !');
      return;
    }
    openWorld(worldId);
  };

  const focusStation = (worldId: string, yaw: number) => {
    setFocusedWorldId(worldId);
    cameraControlRef.current.targetYaw = yaw;
  };

  const hoveredWorld = hoveredWorldId ? WORLDS_BY_ID[hoveredWorldId] : null;
  const hoveredUnlocked = hoveredWorld ? isWorldUnlocked(hoveredWorld, player.done) : true;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white">
            🌊 Archipel Visio · Monde sous-marin 3D
          </h1>
          <p className="mt-1 max-w-[78ch] text-sm text-slate-300">
            La visioconférence sert à réunir des personnes et des salles à distance pour se voir,
            parler et partager des écrans en direct sans se déplacer — explore les fonds marins en
            3D (glisser ou flèches/WASD) et clique sur un complexe.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openGlossary}
            className="rounded-lg border border-teal-800/70 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-200 hover:bg-[#123138] cursor-pointer"
          >
            📖 Glossaire
          </button>
          <button
            type="button"
            onClick={() => setView({ type: 'scores' })}
            className="rounded-lg border border-teal-800/70 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-amber-200 hover:bg-[#123138] cursor-pointer"
          >
            🏆 Scores
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet('earth')}
            className="rounded-lg border border-teal-800/70 bg-[#0b2228] px-4 py-2 text-sm font-medium text-teal-100 hover:bg-[#123138] cursor-pointer"
          >
            🌍 Retour sur Terre
          </button>
        </div>
      </div>

      {/* Unobstructed 3D Viewport */}
      <div
        ref={viewportRef}
        className="relative h-[min(74dvh,760px)] min-h-[380px] sm:h-[min(86vh,780px)] sm:min-h-[540px] w-full overflow-hidden rounded-xl border-2 border-teal-800/80 bg-[#031a2c] shadow-2xl touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div
          ref={mountRef}
          className={`h-full w-full touch-none ${hoveredWorldId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
        />

        {/* Minimal Crosshair */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-teal-200/60"
        />

        {/* Minimal Top-Left Hover Spec */}
        {hoveredWorldId === RETURN_EARTH_ID ? (
          <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[calc(100%-68px)] sm:max-w-md rounded-lg border border-emerald-500/40 bg-[#07161b]/92 px-3.5 py-2 text-xs text-slate-100">
            <div className="font-bold text-emerald-300">🌍 Bathyscaphe · Retour sur Terre</div>
            <div className="mt-0.5 text-slate-300">Cliquer pour remonter à la surface sur Terre</div>
          </div>
        ) : hoveredWorldId === SHARK_CUCM_ID ? (
          <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[calc(100%-68px)] sm:max-w-md rounded-lg border border-rose-500/50 bg-[#0b2228]/92 px-3.5 py-2 text-xs text-slate-100">
            <div className="font-bold text-rose-300">🦈 Requin CUCM · Téléphonie IP</div>
            <div className="mt-0.5 text-slate-300">Cliquer pour foncer vers la partie ToIP (New York 3D)</div>
          </div>
        ) : hoveredWorldId === SHARK_CLOUD_ID ? (
          <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[calc(100%-68px)] sm:max-w-md rounded-lg border border-teal-500/50 bg-[#0b2228]/92 px-3.5 py-2 text-xs text-slate-100">
            <div className="font-bold text-teal-300">🦈 Requin Cloud · Infrastructure</div>
            <div className="mt-0.5 text-slate-300">Cliquer pour rejoindre Jupiter (planète du Cloud)</div>
          </div>
        ) : (
          hoveredWorld && (
            <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[calc(100%-68px)] sm:max-w-md rounded-lg border border-teal-500/45 bg-[#07161b]/92 px-3.5 py-2 text-xs text-slate-100">
              <div className="font-bold text-teal-300">
                {hoveredWorld.ic} {hoveredWorld.n}
              </div>
              <div className="mt-0.5 text-slate-300">
                {hoveredUnlocked ? 'Cliquer pour plonger dans ce module' : '🔒 Verrouillé · termine le module requis'}
              </div>
            </div>
          )
        )}

        <TouchDPad
          onHold={holdKey}
          leftLabel="Pivoter à gauche"
          rightLabel="Pivoter à droite"
          upLabel="Nager en avant"
          downLabel="Nager en arrière"
        />

        {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
        <div className="absolute bottom-3 left-1/2 z-20 w-[min(780px,94%)] -translate-x-1/2 flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((o) => !o)}
            className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-teal-700/70 bg-[#07161b]/95 px-3 py-1.5 text-[11px] font-semibold text-teal-200 hover:text-white cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {dockOpen ? 'Masquer les commandes' : 'Afficher les complexes Visio'}
          </button>

          {dockOpen && (
            <div className="max-h-[45dvh] w-full overflow-y-auto rounded-xl border border-teal-700/70 bg-[#07161b]/95 p-3 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {UNDERWATER_STATIONS.map((st) => {
                    const world = WORLDS_BY_ID[st.worldId];
                    const unlocked = world ? isWorldUnlocked(world, player.done) : true;
                    const mod = world?.moduleId ? MODULES_BY_ID[world.moduleId] : undefined;
                    const doneLv = mod
                      ? mod.lv.filter((_, i) => Boolean(player.done[levelKey(mod.id, i)])).length
                      : 0;
                    const isFocused = focusedWorldId === st.worldId;

                    return (
                      <div key={st.worldId} className="flex items-center rounded-lg border border-teal-800/70 bg-[#0b2228]/90">
                        <button
                          type="button"
                          onClick={() => focusStation(st.worldId, st.lookYaw)}
                          title={`Orienter vers ${st.label}`}
                          className={`px-2.5 py-2 text-xs font-medium rounded-l-lg border-r border-teal-800/70 cursor-pointer ${
                            isFocused ? 'bg-teal-600/40 text-teal-200' : 'text-teal-200/80 hover:bg-teal-900/50'
                          }`}
                        >
                          <Compass className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenStation(st.worldId)}
                          className={`flex items-center gap-2 px-3 py-1.5 text-left text-xs font-semibold rounded-r-lg cursor-pointer ${
                            unlocked ? 'text-white hover:bg-teal-900/50' : 'text-teal-200/50 hover:bg-teal-900/35'
                          }`}
                        >
                          {!unlocked && <Lock className="h-3.5 w-3.5 text-teal-200/50" />}
                          <span>{st.label}</span>
                          <span className="font-mono text-[11px] text-teal-300 tabular-nums">
                            {mod ? `${doneLv}/${mod.lv.length}` : '🎲'}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => navigatePlanet('earth')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/60 bg-emerald-950/90 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900 cursor-pointer whitespace-nowrap"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Retour sur Terre
                  </button>
                  <button
                    type="button"
                    aria-label="Tourner à gauche"
                    onClick={() => {
                      cameraControlRef.current.targetYaw = null;
                      cameraControlRef.current.yaw += 0.35;
                    }}
                    className="rounded-lg border border-teal-700/70 bg-[#0b2228] p-2 text-teal-100 hover:bg-teal-900/60 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Tourner à droite"
                    onClick={() => {
                      cameraControlRef.current.targetYaw = null;
                      cameraControlRef.current.yaw -= 0.35;
                    }}
                    className="rounded-lg border border-teal-700/70 bg-[#0b2228] p-2 text-teal-100 hover:bg-teal-900/60 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <AgentBottomBar />
    </div>
  );
}
