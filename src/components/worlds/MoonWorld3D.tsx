import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Lock,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { levelKey, MODULES_BY_ID } from '../../data/modules';
import { getRequiredWorldName, isWorldUnlocked, WORLDS_BY_ID } from '../../data/worlds';
import {
  attachStudioEnvironment,
  createCloudLayerTexture,
  createDetailedEarthTexture,
  createPlaqueTexture,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';
import { AlienSvg } from '../maps/planetScenes';
import { createImperialStarDestroyer } from './scenes/imperialStarDestroyer';
import {
  build360HorizonMountainRing,
  build360TerrainMesh,
  createFull360Starfield,
  createGlowSprite,
  createPlanetarySkyDome360,
  createSculptedCragGeometry,
} from './scenes/planetRealism';

type LunarSector = 'hub' | 'reseau' | 'lan' | 'wifi' | 'wan';

interface LunarOutpostSpec {
  worldId: string;
  sector: LunarSector;
  code: string;
  label: string;
  accent: string;
  x: number;
  z: number;
  kind: 'hub' | 'dish' | 'lab' | 'bunker' | 'tower' | 'relay';
}

const LUNAR_OUTPOSTS: LunarOutpostSpec[] = [
  // Central generalist hub directly ahead
  {
    worldId: 'station-lan-wan',
    sector: 'hub',
    code: 'Hub Central · Généraliste',
    label: 'Station LAN/WAN',
    accent: '#38bdf8',
    x: 0,
    z: -14,
    kind: 'hub',
  },
  // Northwest Crater Rim: Réseau généraliste
  {
    worldId: 'base-equipements',
    sector: 'reseau',
    code: 'Secteur NO · Matériel',
    label: 'Base des équipements',
    accent: '#60a5fa',
    x: -14,
    z: -21,
    kind: 'dish',
  },
  {
    worldId: 'cratere-reseau',
    sector: 'reseau',
    code: 'Cratère NO · Avancé',
    label: 'Cratère Réseau avancé',
    accent: '#818cf8',
    x: -24,
    z: -10,
    kind: 'tower',
  },
  {
    worldId: 'labo-lunaire',
    sector: 'reseau',
    code: 'Cratère Ouest · Labo',
    label: 'Labo lunaire',
    accent: '#34d399',
    x: -22,
    z: 4,
    kind: 'lab',
  },
  {
    worldId: 'zone-aleatoire-reseau',
    sector: 'reseau',
    code: 'Balise SO · Aléatoire',
    label: 'Zone aléatoire Réseau',
    accent: '#fbbf24',
    x: -14,
    z: 15,
    kind: 'relay',
  },
  // East Trench: LAN
  {
    worldId: 'lan-bases',
    sector: 'lan',
    code: 'Tranchée Est · LAN',
    label: 'LAN : bases',
    accent: '#22d3ee',
    x: 16,
    z: -20,
    kind: 'bunker',
  },
  {
    worldId: 'lan-avance',
    sector: 'lan',
    code: 'Tranchée Est · Avancé',
    label: 'LAN : avancé',
    accent: '#06b6d4',
    x: 25,
    z: -7,
    kind: 'tower',
  },
  {
    worldId: 'zone-aleatoire-lan',
    sector: 'lan',
    code: 'Relais SE · Aléatoire',
    label: 'Zone aléatoire LAN',
    accent: '#fbbf24',
    x: 22,
    z: 7,
    kind: 'relay',
  },
  // South Ridge: Wi-Fi
  {
    worldId: 'wifi-bases',
    sector: 'wifi',
    code: 'Crête Sud · Wi-Fi',
    label: 'Wi-Fi : bases',
    accent: '#a78bfa',
    x: 12,
    z: 19,
    kind: 'dish',
  },
  {
    worldId: 'wifi-avance',
    sector: 'wifi',
    code: 'Crête Sud · Avancé',
    label: 'Wi-Fi : avancé',
    accent: '#c084fc',
    x: 0,
    z: 25,
    kind: 'tower',
  },
  {
    worldId: 'zone-aleatoire-wifi',
    sector: 'wifi',
    code: 'Antenne Sud · Aléatoire',
    label: 'Zone aléatoire Wi-Fi',
    accent: '#fbbf24',
    x: -11,
    z: 24,
    kind: 'relay',
  },
  // Far North Horizon: WAN
  {
    worldId: 'wan-bases',
    sector: 'wan',
    code: 'Horizon Nord · WAN',
    label: 'WAN : bases',
    accent: '#fb923c',
    x: 0,
    z: -32,
    kind: 'bunker',
  },
  {
    worldId: 'wan-avance',
    sector: 'wan',
    code: 'Horizon NE · Avancé',
    label: 'WAN : avancé',
    accent: '#f97316',
    x: 14,
    z: -34,
    kind: 'dish',
  },
  {
    worldId: 'zone-aleatoire-wan',
    sector: 'wan',
    code: 'Horizon NO · Aléatoire',
    label: 'Zone aléatoire WAN',
    accent: '#fbbf24',
    x: -14,
    z: -34,
    kind: 'relay',
  },
];

const SECTORS: { id: LunarSector; label: string }[] = [
  { id: 'hub', label: 'Hub Central' },
  { id: 'reseau', label: 'Réseau (4)' },
  { id: 'lan', label: 'LAN (3)' },
  { id: 'wifi', label: 'Wi-Fi (3)' },
  { id: 'wan', label: 'WAN (3)' },
];

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function craterTerm(x: number, z: number, cx: number, cz: number, r: number, depth: number): number {
  const d = Math.hypot(x - cx, z - cz);
  if (d > r * 1.45) return 0;
  const n = d / r;
  if (n < 1) {
    return -depth * (1 - n * n);
  }
  const rim = Math.exp(-Math.pow((n - 1.1) / 0.16, 2));
  return depth * 0.42 * rim;
}

function lunarHeight(x: number, z: number): number {
  // Keep central landing area & hub mostly flat for easy landing & walking
  const centerDist = Math.hypot(x, z + 5);
  const centerFlatten = THREE.MathUtils.smoothstep(centerDist, 7, 17);
  const gentleRoll =
    (Math.sin(x * 0.08) * Math.cos(z * 0.08) * 0.9 + Math.sin(x * 0.19 + z * 0.14) * 0.25) *
    centerFlatten;

  const craters =
    craterTerm(x, z, -24, -10, 6.5, 1.35) +
    craterTerm(x, z, 24, 18, 7.5, 1.55) +
    craterTerm(x, z, 18, -28, 7.0, 1.2) +
    craterTerm(x, z, -18, 22, 6.0, 1.1);

  // Full 360-degree outer lunar Apennine crater basin rim & distant highlands
  const rimBlend = THREE.MathUtils.smoothstep(centerDist, 52, 180);
  const ang = Math.atan2(z, x);
  const rimWall =
    rimBlend *
    (7.8 +
      Math.sin(ang * 5.0 + 0.4) * 3.6 +
      Math.cos(ang * 9.0 - 0.8) * 2.2 +
      Math.sin(x * 0.045 - z * 0.038) * 2.4);

  return gentleRoll + craters + rimWall;
}

export function MoonWorld3D() {
  const { player, openWorld, navigatePlanet, quip, sayPing, openGlossary, setView } = useQuest();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [hoveredTarget, setHoveredTarget] = useState<{
    kind: 'world' | 'rocket' | 'alien' | 'stardestroyer';
    worldId?: string;
  } | null>(null);
  const [activeSector, setActiveSector] = useState<LunarSector>('hub');
  const [dockOpen, setDockOpen] = useState(false);
  const [alienModal, setAlienModal] = useState<'closed' | 'calm' | 'mean'>('closed');

  const playerDoneRef = useRef(player.done);
  const playerBadgesRef = useRef(player.badges);
  playerDoneRef.current = player.done;
  playerBadgesRef.current = player.badges;

  const actionsRef = useRef({ openWorld, navigatePlanet, quip, sayPing });
  actionsRef.current = { openWorld, navigatePlanet, quip, sayPing };

  const navRef = useRef({
    posX: 0,
    posZ: 3,
    yaw: 0,
    pitch: 0.03,
    targetPos: null as { x: number; z: number; yaw: number } | null,
    dragging: false,
    lastX: 0,
    lastY: 0,
    keys: new Set<string>(),
    stepPhase: 0,
  });

  useEffect(() => {
    actionsRef.current.sayPing(
      'Lune 3D 🌙 : la Station LAN/WAN est droit devant toi. Explore les 4 secteurs du cratère en vue 1ʳᵉ personne (WASD/Flèches ou glisser).'
    );
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02040a);
    scene.fog = new THREE.FogExp2(0x050812, 0.0021);
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      64,
      (container.clientWidth || 800) / (container.clientHeight || 500),
      0.1,
      1050
    );
    camera.rotation.order = 'YXZ';
    camera.position.set(0, lunarHeight(0, 3) + 1.85, 3);

    // Crisp lunar sunlight + cool Earthshine ambient fill
    const earthshine = new THREE.HemisphereLight(0x93c5fd, 0x1e2230, 0.62);
    scene.add(earthshine);

    const sunKey = new THREE.DirectionalLight(0xfffbeb, 2.55);
    sunKey.position.set(42, 48, 28);
    if (!isSoftwareGl) {
      sunKey.castShadow = true;
      sunKey.shadow.mapSize.set(1024, 1024);
      sunKey.shadow.camera.left = -45;
      sunKey.shadow.camera.right = 45;
      sunKey.shadow.camera.top = 45;
      sunKey.shadow.camera.bottom = -45;
      sunKey.shadow.bias = -0.0005;
    }
    scene.add(sunKey);

    const disposables: { dispose: () => void }[] = [envTex];
    const track = <T extends { dispose(): void }>(d: T): T => {
      disposables.push(d);
      return d;
    };
    const interactiveTargets: THREE.Object3D[] = [];

    // 1. Full 360-Degree Deep Space Sky Dome + Crisp Starfield + Lunar Sun
    createPlanetarySkyDome360(scene, track, {
      zenith: '#010308',
      midSky: '#040814',
      horizon: '#091020',
      groundBounce: '#03050a',
      cloudAlpha: 0,
      milkyWayAlpha: 0.22,
      sunAzimuthRad: 0.62,
      sunElevation: 0.36,
      sunGlowColor: 'rgba(254, 243, 199, 0.16)',
      maxAnisotropy: maxAniso,
    });
    createFull360Starfield(scene, track, 480, 0xf8fafc, 0xbae6fd);

    // Distant blazing solar disc on eastern-southern sky for 360° realism
    const lunarSun = new THREE.Mesh(
      track(new THREE.SphereGeometry(5.5, 22, 16)),
      track(new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false }))
    );
    lunarSun.position.set(165, 118, 125);
    scene.add(lunarSun);
    scene.add(
      createGlowSprite(track, 'rgba(255, 253, 232, 0.92)', 'rgba(253, 224, 71, 0.34)', 42, 165, 118, 125)
    );

    // 2. Realistic Multi-Layer Earthrise (Continents + Rotating Clouds + Atmospheric Rim Glow)
    const earthTex = track(createDetailedEarthTexture(maxAniso));
    const earthCloudTex = track(createCloudLayerTexture(maxAniso));
    const earthGroup = new THREE.Group();
    earthGroup.position.set(-64, 58, -148);

    const earthMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(16, 40, 28)),
      track(
        new THREE.MeshStandardMaterial({
          map: earthTex,
          emissiveMap: earthTex,
          emissive: new THREE.Color(0x3b82f6),
          emissiveIntensity: 0.28,
          roughness: 0.72,
          fog: false,
        })
      )
    );
    const earthClouds = new THREE.Mesh(
      track(new THREE.SphereGeometry(16.32, 36, 26)),
      track(
        new THREE.MeshStandardMaterial({
          map: earthCloudTex,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
          roughness: 0.88,
          fog: false,
        })
      )
    );
    earthGroup.add(earthMesh, earthClouds);
    scene.add(earthGroup);
    scene.add(
      createGlowSprite(track, 'rgba(96, 165, 250, 0.42)', 'rgba(37, 99, 235, 0.14)', 56, -64, 58, -148)
    );

    // 2b. Star Wars Imperial Star Destroyer patrolling farther out in deep lunar orbit
    const starDestroyer = createImperialStarDestroyer(maxAniso, disposables);
    starDestroyer.group.position.set(68, 56, -168);
    starDestroyer.group.scale.setScalar(1.72);
    starDestroyer.group.rotation.set(0.22, -Math.PI * 0.74, -0.14);
    scene.add(starDestroyer.group);
    interactiveTargets.push(starDestroyer.hitProxy);

    // 3. Full 360-Degree Normal-Mapped Lunar Regolith Terrain (440m × 440m)
    const ground = build360TerrainMesh({
      scene,
      track,
      theme: 'moon',
      heightAt: lunarHeight,
      lowColor: 0x626773,
      midColor: 0x9fa6b5,
      highColor: 0xd4dae6,
      maxAnisotropy: maxAniso,
      isSoftwareGl,
      roughness: 0.94,
      metalness: 0.05,
      normalScale: 1.05,
      size: 440,
    });
    void ground;

    // 3b. Spaced Apennine Lunar Mountain Ring & Crater Rims
    build360HorizonMountainRing({
      scene,
      track,
      heightAt: lunarHeight,
      baseColor: 0x737988,
      roughness: 0.94,
      metalness: 0.05,
      seed: 1.7,
      innerCount: 12,
      outerCount: 14,
      innerRadius: 80,
      outerRadius: 144,
      heightScale: 0.95,
    });

    // 4. Sculpted Lunar Basalt Boulders across all 360° (InstancedMesh)
    const rockGeo = track(createSculptedCragGeometry(1.0, 1.15, 2.4, 2));
    const rockMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x5c6270,
        roughness: 0.92,
        metalness: 0.08,
      })
    );
    const dummy = new THREE.Object3D();
    const rockCount = 92;
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
    rocks.castShadow = true;
    rocks.receiveShadow = true;
    for (let i = 0; i < rockCount; i++) {
      const a = (i / rockCount) * Math.PI * 2 + (i % 5) * 0.13;
      const dist = 12 + (i % 8) * 6.2;
      const rx = Math.cos(a) * dist + Math.sin(i * 4.1) * 2.4;
      const rz = Math.sin(a) * dist - 5;
      const s = 0.42 + (i % 5) * 0.32;
      dummy.position.set(rx, lunarHeight(rx, rz) - 0.1, rz);
      dummy.scale.set(s * 1.25, s * 0.72, s);
      dummy.rotation.set(i * 0.25, i * 1.1, 0);
      dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix);
    }
    rocks.computeBoundingSphere();
    scene.add(rocks);

    // 5. Realistic Multi-Stage Lunar Rocket Lander on Lit Landing Pad
    const rocketGroup = new THREE.Group();
    const rkx = 9.5;
    const rkz = -6.5;
    const rky = lunarHeight(rkx, rkz);
    rocketGroup.position.set(rkx, rky, rkz);

    const padGeo = new THREE.CylinderGeometry(3.8, 4.3, 0.35, 8);
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.65,
      roughness: 0.45,
    });
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.y = 0.17;
    pad.receiveShadow = true;
    rocketGroup.add(pad);

    const hullWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.32,
      metalness: 0.35,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.4,
      metalness: 0.8,
    });
    const goldFoilMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.28,
      metalness: 0.85,
    });
    const blueBandMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.35,
      metalness: 0.4,
    });

    const stageGeo = new THREE.CylinderGeometry(0.95, 1.05, 4.4, 20);
    const stage = new THREE.Mesh(stageGeo, hullWhiteMat);
    stage.position.y = 3.6;
    stage.castShadow = true;
    rocketGroup.add(stage);

    const interGeo = new THREE.CylinderGeometry(0.97, 0.97, 0.48, 20);
    const inter = new THREE.Mesh(interGeo, darkMetalMat);
    inter.position.y = 4.65;
    rocketGroup.add(inter);

    const bandGeo = new THREE.CylinderGeometry(0.96, 0.96, 0.25, 20);
    const band = new THREE.Mesh(bandGeo, blueBandMat);
    band.position.y = 5.5;
    rocketGroup.add(band);

    const noseGeo = new THREE.ConeGeometry(0.95, 2.2, 20);
    const nose = new THREE.Mesh(noseGeo, hullWhiteMat);
    nose.position.y = 6.9;
    nose.castShadow = true;
    rocketGroup.add(nose);

    const bellGeo = new THREE.CylinderGeometry(0.32, 0.65, 0.85, 16);
    const bell = new THREE.Mesh(bellGeo, darkMetalMat);
    bell.position.y = 1.05;
    rocketGroup.add(bell);

    // 4 landing struts with gold foil footpads
    const strutGeo = new THREE.CylinderGeometry(0.08, 0.1, 2.2, 8);
    const footGeo = new THREE.CylinderGeometry(0.36, 0.42, 0.12, 10);
    for (let s = 0; s < 4; s++) {
      const a = (s / 4) * Math.PI * 2 + Math.PI / 4;
      const strut = new THREE.Mesh(strutGeo, darkMetalMat);
      strut.position.set(Math.cos(a) * 1.45, 1.15, Math.sin(a) * 1.45);
      strut.lookAt(Math.cos(a) * 0.8, 2.1, Math.sin(a) * 0.8);
      strut.rotateX(Math.PI / 2);
      rocketGroup.add(strut);

      const foot = new THREE.Mesh(footGeo, goldFoilMat);
      foot.position.set(Math.cos(a) * 2.05, 0.4, Math.sin(a) * 2.05);
      rocketGroup.add(foot);
    }

    const rocketPlaqueTex = createPlaqueTexture(
      'LANCEUR LUNAIRE',
      'Fusée de retour',
      'Cliquer pour retourner à la Station',
      '#38bdf8',
      true
    );
    const rocketPlaqueGeo = new THREE.PlaneGeometry(3.2, 1.6);
    const rocketPlaqueMat = new THREE.MeshStandardMaterial({
      map: rocketPlaqueTex,
      emissiveMap: rocketPlaqueTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const rocketPlaque = new THREE.Mesh(rocketPlaqueGeo, rocketPlaqueMat);
    rocketPlaque.position.set(0, 2.2, 3.6);
    rocketPlaque.lookAt(-rkx + 0, rky + 2.2, 3);
    rocketPlaque.userData.targetKind = 'rocket';
    rocketGroup.add(rocketPlaque);

    const rocketHitGeo = new THREE.BoxGeometry(5.2, 7.6, 5.2);
    const invisibleMat = new THREE.MeshBasicMaterial({ visible: false });
    const rocketHit = new THREE.Mesh(rocketHitGeo, invisibleMat);
    rocketHit.position.y = 3.8;
    rocketHit.userData.targetKind = 'rocket';
    rocketGroup.add(rocketHit);
    interactiveTargets.push(rocketHit, rocketPlaque);

    const padBeacon = new THREE.PointLight(0x38bdf8, 6, 14);
    padBeacon.position.set(0, 2.5, 2.2);
    rocketGroup.add(padBeacon);

    scene.add(rocketGroup);
    disposables.push(
      padGeo,
      padMat,
      hullWhiteMat,
      darkMetalMat,
      goldFoilMat,
      blueBandMat,
      stageGeo,
      interGeo,
      bandGeo,
      noseGeo,
      bellGeo,
      strutGeo,
      footGeo,
      rocketPlaqueTex,
      rocketPlaqueGeo,
      rocketPlaqueMat,
      rocketHitGeo,
      invisibleMat
    );

    // 6. Discreet Lunar Alien Stone Relief tucked in shadowed SE Crater
    const alienGroup = new THREE.Group();
    const ax = 27;
    const az = 18;
    const ay = lunarHeight(ax, az);
    alienGroup.position.set(ax, ay + 0.55, az);
    alienGroup.lookAt(0, ay + 1.4, 0);

    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x4b534c,
      roughness: 0.94,
      metalness: 0.05,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x111815,
      emissive: 0x2f523a,
      emissiveIntensity: 0.3,
      roughness: 0.6,
    });
    const alienHeadGeo = new THREE.SphereGeometry(0.68, 14, 12);
    alienHeadGeo.scale(0.85, 1.15, 0.72);
    const alienHead = new THREE.Mesh(alienHeadGeo, stoneMat);
    alienHead.userData.targetKind = 'alien';

    const alienEyeGeo = new THREE.SphereGeometry(0.12, 8, 8);
    alienEyeGeo.scale(1.4, 0.75, 0.6);
    const leftEye = new THREE.Mesh(alienEyeGeo, eyeMat);
    leftEye.position.set(-0.22, 0.08, 0.44);
    leftEye.rotation.z = -0.25;
    leftEye.userData.targetKind = 'alien';
    const rightEye = new THREE.Mesh(alienEyeGeo, eyeMat);
    rightEye.position.set(0.22, 0.08, 0.44);
    rightEye.rotation.z = 0.25;
    rightEye.userData.targetKind = 'alien';

    const alienHitGeo = new THREE.BoxGeometry(2.2, 2.2, 2.2);
    const alienHit = new THREE.Mesh(alienHitGeo, invisibleMat);
    alienHit.userData.targetKind = 'alien';

    alienGroup.add(alienHead, leftEye, rightEye, alienHit);
    interactiveTargets.push(alienHead, alienHit);
    scene.add(alienGroup);
    disposables.push(stoneMat, eyeMat, alienHeadGeo, alienEyeGeo, alienHitGeo);

    // 7. 14 Redistributed Composite Lunar Outposts
    const beaconMeshes: THREE.Mesh[] = [];
    const dishGroups: THREE.Group[] = [];

    const basePlinthGeo = new THREE.CylinderGeometry(2.7, 3.2, 0.55, 10);
    const silverMetalMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.75,
      roughness: 0.3,
    });
    const solarMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      metalness: 0.5,
      roughness: 0.25,
    });
    const panelGeo = new THREE.BoxGeometry(2.8, 0.08, 1.1);
    const domeGeo = new THREE.SphereGeometry(2.0, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const towerGeo = new THREE.CylinderGeometry(0.16, 0.34, 4.4, 8);
    const bunkerGeo = new THREE.BoxGeometry(3.4, 1.8, 2.6);
    const labCylGeo = new THREE.CylinderGeometry(1.3, 1.3, 3.8, 14);
    labCylGeo.rotateZ(Math.PI / 2);
    const dishConeGeo = new THREE.ConeGeometry(1.25, 0.75, 16, 1, true);
    const outHitGeo = new THREE.BoxGeometry(5.6, 5.8, 5.6);

    disposables.push(
      basePlinthGeo,
      silverMetalMat,
      solarMat,
      panelGeo,
      domeGeo,
      towerGeo,
      bunkerGeo,
      labCylGeo,
      dishConeGeo,
      outHitGeo
    );

    LUNAR_OUTPOSTS.forEach((spec, idx) => {
      const world = WORLDS_BY_ID[spec.worldId];
      const unlocked = world ? isWorldUnlocked(world, playerDoneRef.current) : true;
      const mod = world?.moduleId ? MODULES_BY_ID[world.moduleId] : undefined;
      const doneLv = mod
        ? mod.lv.filter((_, li) => Boolean(playerDoneRef.current[levelKey(mod.id, li)])).length
        : 0;
      const statusText = world?.advTech
        ? playerBadgesRef.current.includes(`adv${world.advTech}`)
          ? 'Expert validé'
          : '8 questions aléatoires'
        : `${doneLv}/${mod?.lv.length ?? 0} niveaux validés`;

      const group = new THREE.Group();
      const oy = lunarHeight(spec.x, spec.z);
      group.position.set(spec.x, oy, spec.z);
      group.lookAt(0, oy, 0);

      const plinth = new THREE.Mesh(basePlinthGeo, padMat);
      plinth.position.y = 0.28;
      plinth.receiveShadow = true;
      plinth.castShadow = true;
      group.add(plinth);

      const accentMat = new THREE.MeshStandardMaterial({
        color: unlocked ? spec.accent : '#475569',
        emissive: unlocked ? spec.accent : '#1e293b',
        emissiveIntensity: unlocked ? 0.55 : 0.15,
        roughness: 0.35,
        metalness: 0.45,
      });
      disposables.push(accentMat);

      if (spec.kind === 'hub') {
        const dome = new THREE.Mesh(domeGeo, silverMetalMat);
        dome.position.y = 0.55;
        dome.castShadow = true;
        group.add(dome);

        const wingL = new THREE.Mesh(panelGeo, solarMat);
        wingL.position.set(-3.4, 1.7, 0);
        wingL.rotation.x = 0.35;
        const wingR = new THREE.Mesh(panelGeo, solarMat);
        wingR.position.set(3.4, 1.7, 0);
        wingR.rotation.x = 0.35;
        group.add(wingL, wingR);

        const spire = new THREE.Mesh(towerGeo, silverMetalMat);
        spire.position.y = 3.2;
        group.add(spire);
      } else if (spec.kind === 'lab') {
        const cyl = new THREE.Mesh(labCylGeo, hullWhiteMat);
        cyl.position.y = 1.6;
        cyl.castShadow = true;
        group.add(cyl);

        const wing = new THREE.Mesh(panelGeo, solarMat);
        wing.position.set(0, 3.1, 0);
        group.add(wing);
      } else if (spec.kind === 'bunker') {
        const bunker = new THREE.Mesh(bunkerGeo, silverMetalMat);
        bunker.position.y = 1.4;
        bunker.castShadow = true;
        group.add(bunker);

        const stripeGeo = new THREE.BoxGeometry(3.46, 0.28, 2.66);
        const stripe = new THREE.Mesh(stripeGeo, accentMat);
        stripe.position.y = 1.9;
        group.add(stripe);
        disposables.push(stripeGeo);
      } else if (spec.kind === 'dish') {
        const mast = new THREE.Mesh(towerGeo, silverMetalMat);
        mast.position.y = 2.4;
        group.add(mast);

        const dishRig = new THREE.Group();
        dishRig.position.y = 4.4;
        const dish = new THREE.Mesh(dishConeGeo, hullWhiteMat);
        dish.rotation.x = Math.PI * 0.68;
        dishRig.add(dish);
        group.add(dishRig);
        dishGroups.push(dishRig);
      } else {
        const tower = new THREE.Mesh(towerGeo, silverMetalMat);
        tower.position.y = 2.5;
        tower.castShadow = true;
        group.add(tower);

        const ringGeo = new THREE.TorusGeometry(0.95, 0.1, 8, 20);
        ringGeo.rotateX(Math.PI / 2);
        const ring = new THREE.Mesh(ringGeo, accentMat);
        ring.position.y = 3.2;
        group.add(ring);
        disposables.push(ringGeo);
      }

      const beaconGeo = new THREE.SphereGeometry(0.24, 10, 10);
      const beacon = new THREE.Mesh(beaconGeo, accentMat);
      beacon.position.y = spec.kind === 'hub' ? 5.6 : 4.9;
      group.add(beacon);
      beaconMeshes.push(beacon);
      disposables.push(beaconGeo);

      const plaqueTex = createPlaqueTexture(
        spec.code,
        spec.label,
        statusText,
        spec.accent,
        unlocked
      );
      const plaqueGeo = new THREE.PlaneGeometry(3.6, 1.8);
      const plaqueMat = new THREE.MeshStandardMaterial({
        map: plaqueTex,
        emissiveMap: plaqueTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: unlocked ? 0.5 : 0.2,
        roughness: 0.4,
      });
      const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaque.position.set(0, 2.75, 2.75);
      plaque.userData.targetKind = 'world';
      plaque.userData.worldId = spec.worldId;
      group.add(plaque);
      disposables.push(plaqueTex, plaqueGeo, plaqueMat);

      const hit = new THREE.Mesh(outHitGeo, invisibleMat);
      hit.position.y = 2.6;
      hit.userData.targetKind = 'world';
      hit.userData.worldId = spec.worldId;
      group.add(hit);
      interactiveTargets.push(hit, plaque);

      if (idx === 0) {
        const hubLight = new THREE.PointLight(0x38bdf8, 8, 18);
        hubLight.position.set(0, 3.8, 2.8);
        group.add(hubLight);
      }

      scene.add(group);
    });

    // Event Listeners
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
      navRef.current.targetPos = null;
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

    const pickTarget = (
      clientX: number,
      clientY: number
    ): { kind: 'world' | 'rocket' | 'alien' | 'stardestroyer'; worldId?: string } | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(interactiveTargets, false);
      const hitObj = hits[0]?.object;
      if (!hitObj) return null;
      const targetKind = hitObj.userData.targetKind as
        | 'world'
        | 'rocket'
        | 'alien'
        | 'stardestroyer'
        | undefined;
      if (!targetKind) return null;
      return {
        kind: targetKind,
        worldId: hitObj.userData.worldId as string | undefined,
      };
    };

    let activeLookPointerId: number | null = null;

    const onPointerDown = (e: PointerEvent) => {
      if (activeLookPointerId !== null) return;
      activeLookPointerId = e.pointerId;
      downPos = { x: e.clientX, y: e.clientY };
      navRef.current.dragging = true;
      navRef.current.lastX = e.clientX;
      navRef.current.lastY = e.clientY;
      navRef.current.targetPos = null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const c = navRef.current;
      if (c.dragging && e.pointerId === activeLookPointerId) {
        const dx = e.clientX - c.lastX;
        const dy = e.clientY - c.lastY;
        c.lastX = e.clientX;
        c.lastY = e.clientY;
        const sens = e.pointerType === 'touch' ? 1.25 : 1;
        c.yaw -= dx * 0.0045 * sens;
        c.pitch = Math.max(-0.55, Math.min(0.65, c.pitch - dy * 0.0035 * sens));
      }
      if (e.pointerType !== 'touch') {
        const now = performance.now();
        if (now - lastHover > 60) {
          lastHover = now;
          setHoveredTarget(pickTarget(e.clientX, e.clientY));
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activeLookPointerId) return;
      activeLookPointerId = null;
      navRef.current.dragging = false;
      const tapThreshold = e.pointerType === 'touch' ? 16 : 12;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < tapThreshold) {
        const picked = pickTarget(e.clientX, e.clientY);
        if (!picked) return;
        if (picked.kind === 'rocket') {
          actionsRef.current.navigatePlanet('station');
          return;
        }
        if (picked.kind === 'alien') {
          setAlienModal('calm');
          window.setTimeout(() => {
            setAlienModal((prev) => (prev === 'calm' ? 'mean' : prev));
          }, 1400);
          return;
        }
        if (picked.kind === 'stardestroyer') {
          actionsRef.current.quip('⚠️ Croiseur Impérial en orbite haute : aucun paquet Sith toléré sur le LAN !');
          actionsRef.current.sayPing(
            '🚀 Observation orbitale : un Star Destroyer Impérial patrouille au-dessus des cratères lunaires… Garde le pare-feu activé !'
          );
          return;
        }
        if (picked.kind === 'world' && picked.worldId) {
          const w = WORLDS_BY_ID[picked.worldId];
          if (w && !isWorldUnlocked(w, playerDoneRef.current)) {
            const req = w.requiresModuleId ? getRequiredWorldName(w.requiresModuleId) : '';
            actionsRef.current.sayPing(`🔒 Termine d’abord « ${req} » pour débloquer ${w.n}.`);
            actionsRef.current.quip('Avant-poste verrouillé !');
            return;
          }
          actionsRef.current.openWorld(picked.worldId);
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

      if (c.targetPos) {
        c.posX = THREE.MathUtils.damp(c.posX, c.targetPos.x, 4.0, dt);
        c.posZ = THREE.MathUtils.damp(c.posZ, c.targetPos.z, 4.0, dt);
        c.yaw = THREE.MathUtils.damp(c.yaw, c.targetPos.yaw, 4.8, dt);
        c.pitch = THREE.MathUtils.damp(c.pitch, 0.03, 4.8, dt);
        moving = true;
        if (
          Math.hypot(c.posX - c.targetPos.x, c.posZ - c.targetPos.z) < 0.1 &&
          Math.abs(c.yaw - c.targetPos.yaw) < 0.02
        ) {
          c.targetPos = null;
        }
      }

      if (c.keys.has('ArrowLeft') || c.keys.has('KeyQ')) c.yaw += 1.65 * dt;
      if (c.keys.has('ArrowRight') || c.keys.has('KeyD')) c.yaw -= 1.65 * dt;

      const walkSpeed = 7.8 * dt;
      _forward.set(-Math.sin(c.yaw), 0, -Math.cos(c.yaw));
      _right.crossVectors(_forward, _up).normalize();

      if (c.keys.has('ArrowUp') || c.keys.has('KeyW') || c.keys.has('KeyZ')) {
        c.posX += _forward.x * walkSpeed;
        c.posZ += _forward.z * walkSpeed;
        moving = true;
      }
      if (c.keys.has('ArrowDown') || c.keys.has('KeyS')) {
        c.posX -= _forward.x * walkSpeed;
        c.posZ -= _forward.z * walkSpeed;
        moving = true;
      }

      c.posX = THREE.MathUtils.clamp(c.posX, -34, 34);
      c.posZ = THREE.MathUtils.clamp(c.posZ, -40, 32);
      if (moving) c.stepPhase += dt * 7;

      const groundY = lunarHeight(c.posX, c.posZ);
      camera.position.set(
        c.posX,
        groundY + 1.85 + Math.abs(Math.sin(c.stepPhase)) * (moving ? 0.07 : 0),
        c.posZ
      );
      camera.rotation.set(c.pitch, c.yaw, 0);

      beaconMeshes.forEach((m, i) => {
        m.scale.setScalar(0.85 + Math.sin(elapsed * 3.2 + i) * 0.22);
      });
      dishGroups.forEach((d, i) => {
        d.rotation.y = Math.sin(elapsed * 0.45 + i) * 0.35;
      });
      earthMesh.rotation.y = elapsed * 0.02;
      earthClouds.rotation.y = elapsed * 0.032;

      // Wide distant orbital patrol, pulsing cyan ion plumes & TIE escort flight for the Star Destroyer
      starDestroyer.group.position.x = 68 + Math.sin(elapsed * 0.028) * 38;
      starDestroyer.group.position.y = 56 + Math.cos(elapsed * 0.04) * 2.8;
      starDestroyer.group.position.z = -168 + Math.cos(elapsed * 0.028) * 22;
      starDestroyer.group.rotation.y = -Math.PI * 0.74 + Math.sin(elapsed * 0.028) * 0.24;
      const enginePulse = 0.94 + Math.sin(elapsed * 6.5) * 0.07;
      starDestroyer.engineCores.forEach((core) => {
        core.scale.set(enginePulse, enginePulse, 1);
      });
      starDestroyer.enginePlumes.forEach((plume, idx) => {
        const stretch = 0.9 + Math.sin(elapsed * 11 + idx * 1.3) * 0.14;
        plume.scale.set(enginePulse, enginePulse, stretch);
      });
      starDestroyer.tieEscorts.forEach((tie, idx) => {
        const dir = idx === 0 ? 1 : -1;
        tie.position.y = (idx === 0 ? 2.35 : -1.55) + Math.sin(elapsed * 1.6 + idx * 2.1) * 0.35;
        tie.rotation.z = dir * 0.12 + Math.sin(elapsed * 1.2 + idx) * 0.08;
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

  const sectorOutposts = useMemo(
    () => LUNAR_OUTPOSTS.filter((o) => o.sector === activeSector),
    [activeSector]
  );

  const focusOutpost = (spec: LunarOutpostSpec) => {
    setActiveSector(spec.sector);
    const len = Math.hypot(spec.x, spec.z) || 1;
    // Stand 7m toward origin from outpost & face it
    const standDist = Math.max(0, len - 7.5);
    const tx = (spec.x / len) * standDist;
    const tz = (spec.z / len) * standDist;
    const yaw = Math.atan2(-(spec.x - tx), -(spec.z - tz));
    navRef.current.targetPos = { x: tx, z: tz, yaw };
  };

  const selectSector = (sector: LunarSector) => {
    setActiveSector(sector);
    const first = LUNAR_OUTPOSTS.find((o) => o.sector === sector);
    if (first) focusOutpost(first);
  };

  const handleOpenOutpost = (worldId: string) => {
    const world = WORLDS_BY_ID[worldId];
    if (!world) return;
    if (!isWorldUnlocked(world, player.done)) {
      const req = world.requiresModuleId ? getRequiredWorldName(world.requiresModuleId) : '';
      sayPing(`🔒 Termine d’abord « ${req} » pour débloquer ${world.n}.`);
      quip('Avant-poste verrouillé !');
      return;
    }
    openWorld(worldId);
  };

  const holdKey = (code: string, active: boolean) => {
    navRef.current.targetPos = null;
    if (active) navRef.current.keys.add(code);
    else navRef.current.keys.delete(code);
  };

  const hoveredWorld =
    hoveredTarget?.kind === 'world' && hoveredTarget.worldId
      ? WORLDS_BY_ID[hoveredTarget.worldId]
      : null;
  const hoveredUnlocked = hoveredWorld ? isWorldUnlocked(hoveredWorld, player.done) : true;

  return (
    <div className="space-y-4">
      {/* Clear Top Header Bar with Accessible Glossaire, Scores, Rocket & Earth */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white">
            🌙 Lune 3D · Territoire des réseaux
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Vue à la première personne : la Station LAN/WAN se trouve devant toi, et les autres
            modules sont répartis autour des cratères lunaires (WASD/Flèches ou glisser).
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
            onClick={() => navigatePlanet('station')}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            🚀 Station spatiale
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet('earth')}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            🌍 Terre
          </button>
        </div>
      </div>

      {/* Unobstructed 3D Viewport */}
      <div
        ref={viewportRef}
        className="relative h-[min(74dvh,760px)] min-h-[380px] sm:h-[min(86vh,780px)] sm:min-h-[540px] w-full overflow-hidden rounded-xl border-2 border-teal-700/60 bg-[#02040a] shadow-2xl touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div
          ref={mountRef}
          className={`h-full w-full ${
            hoveredTarget ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
          }`}
        />

        {/* Minimal Crosshair */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-teal-200/50"
        />

        {/* Minimal Top-Left Hover Spec */}
        {hoveredTarget && (
          <div className="pointer-events-none absolute left-4 top-4 rounded-lg border border-teal-500/45 bg-[#07161b]/92 px-3.5 py-2 text-xs text-teal-50">
            {hoveredTarget.kind === 'rocket' ? (
              <>
                <div className="font-bold text-teal-300">🚀 Lanceur lunaire</div>
                <div className="mt-0.5 text-teal-100/80">Cliquer pour retourner à la Station spatiale</div>
              </>
            ) : hoveredTarget.kind === 'alien' ? (
              <>
                <div className="font-bold text-teal-200">🗿 Relief étrange dans le cratère</div>
                <div className="mt-0.5 text-teal-200/70">Examiner de plus près</div>
              </>
            ) : hoveredTarget.kind === 'stardestroyer' ? (
              <>
                <div className="font-bold text-amber-300">🛸 Croiseur Impérial (Star Destroyer)</div>
                <div className="mt-0.5 text-teal-100/80">En patrouille en orbite lointaine · Cliquer pour scanner</div>
              </>
            ) : hoveredWorld ? (
              <>
                <div className="font-bold text-teal-300">
                  {hoveredWorld.ic} {hoveredWorld.n}
                </div>
                <div className="mt-0.5 text-teal-100/80">
                  {hoveredUnlocked
                    ? 'Cliquer pour ouvrir cet avant-poste'
                    : `🔒 Verrouillé · termine ${
                        hoveredWorld.requiresModuleId
                          ? getRequiredWorldName(hoveredWorld.requiresModuleId)
                          : 'le module précédent'
                      }`}
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* Collapsible Bottom Sector & Module Control Dock */}
        <div className="absolute bottom-3 left-1/2 z-20 w-[min(920px,95%)] -translate-x-1/2 flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((o) => !o)}
            className={`inline-flex items-center gap-1.5 border border-teal-700/70 bg-[#07161b]/95 text-[11px] font-semibold text-teal-100 hover:text-white cursor-pointer ${
              dockOpen ? 'mb-1.5 rounded-t-lg border-b-0 px-3 py-1.5' : 'rounded-lg px-3.5 py-1.5 shadow-lg'
            }`}
          >
            {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {dockOpen ? 'Masquer la carte des secteurs' : 'Secteurs lunaires'}
          </button>

          {dockOpen && (
            <div className="max-h-[46dvh] w-full space-y-2.5 overflow-y-auto rounded-xl border border-teal-700/70 bg-[#07161b]/95 p-3 shadow-2xl">
              {/* Sector Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {SECTORS.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => selectSector(sec.id)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        activeSector === sec.id
                          ? 'bg-teal-600 text-white'
                          : 'border border-teal-800/75 bg-[#0b2228] text-teal-100 hover:bg-teal-900/50 hover:text-white'
                      }`}
                    >
                      {sec.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Modules in Active Sector */}
              <div className="flex flex-wrap items-center gap-2">
                {sectorOutposts.map((spec) => {
                  const world = WORLDS_BY_ID[spec.worldId];
                  const unlocked = world ? isWorldUnlocked(world, player.done) : true;
                  const mod = world?.moduleId ? MODULES_BY_ID[world.moduleId] : undefined;
                  const doneLv = mod
                    ? mod.lv.filter((_, i) => Boolean(player.done[levelKey(mod.id, i)])).length
                    : 0;

                  return (
                    <div
                      key={spec.worldId}
                      className="flex items-center rounded-lg border border-teal-800/75 bg-[#0b2228]"
                    >
                      <button
                        type="button"
                        onClick={() => focusOutpost(spec)}
                        title={`Aller devant ${spec.label}`}
                        className="border-r border-teal-800/75 px-2.5 py-2 text-xs text-teal-200/80 hover:bg-teal-900/50 hover:text-white rounded-l-lg cursor-pointer"
                      >
                        <Compass className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenOutpost(spec.worldId)}
                        className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-r-lg cursor-pointer ${
                          unlocked ? 'text-white hover:bg-teal-900/50' : 'text-teal-200/50 hover:bg-teal-900/35'
                        }`}
                      >
                        {!unlocked && <Lock className="h-3.5 w-3.5 text-teal-200/50" />}
                        <span>{spec.label}</span>
                        <span className="font-mono text-[11px] text-teal-300 tabular-nums">
                          {mod ? `${doneLv}/${mod.lv.length}` : '🎲'}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <TouchDPad onHold={holdKey} />
      </div>

      {/* Discreet Alien Encounter Modal */}
      {alienModal !== 'closed' && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setAlienModal('closed')}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/80 p-4 cursor-pointer"
        >
          <div className="h-64 w-56 transition-transform duration-700 scale-105">
            <AlienSvg mean={alienModal === 'mean'} />
          </div>
          {alienModal === 'mean' && (
            <div className="rounded-xl border border-slate-600 bg-[#131d31] px-5 py-2.5 text-lg font-bold text-slate-100">
              Un jour nous viendrons…
            </div>
          )}
        </div>
      )}
    </div>
  );
}
