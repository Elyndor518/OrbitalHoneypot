import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChevronDown, ChevronUp, Compass, Rocket } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { MODULES_BY_ID, levelKey } from '../../data/modules';
import { EARTH_PORTALS, WORLDS_BY_ID } from '../../data/worlds';
import {
  attachStudioEnvironment,
  buildRealisticRocket3D,
  buildSpaceStation3D,
  createPlanetSurfaceTexture,
  createPlaqueTexture,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';
import { AgentBottomBar } from './AgentBottomBar';
import {
  attachEarthAtmosphereAndNightShaders,
  createDeepSpaceBackdrop,
  createOrbitalStarfield,
  createRealisticEarthPBRMaps,
} from './scenes/earthRealism';
import {
  createCelestialSphereTexture,
  createGlowSprite,
} from './scenes/planetRealism';

type EarthTarget = 'underwater' | 'newyork' | 'paris' | 'history_ship' | 'rocket' | 'duck';

interface MarkerAnchor {
  id: EarthTarget;
  label: string;
  subtitle: string;
  latDeg: number;
  lonDeg: number;
  accent: string;
}

const EARTH_MARKERS: MarkerAnchor[] = [
  {
    id: 'underwater',
    label: '🏝️ Archipel Visio',
    subtitle: 'Monde sous-marin 3D',
    latDeg: 14,
    lonDeg: -145,
    accent: '#22d3ee',
  },
  {
    id: 'newyork',
    label: '🗽 Cité Téléphonie',
    subtitle: 'New York 3D',
    latDeg: 40.7,
    lonDeg: -74,
    accent: '#fbbf24',
  },
  {
    id: 'paris',
    label: '🥐 Paris · Crypte',
    subtitle: 'Arc de Triomphe & Protocoles 3D',
    latDeg: 48.86,
    lonDeg: 2.35,
    accent: '#f59e0b',
  },
  {
    id: 'history_ship',
    label: '🚢 Port de l’Histoire',
    subtitle: 'Navire 3D · Histoire de l’info',
    latDeg: 43.3,
    lonDeg: 5.37,
    accent: '#0ea5e9',
  },
  {
    id: 'rocket',
    label: '🚀 Pas de tir orbital',
    subtitle: 'Fusée vers la Station 3D',
    latDeg: 5.2,
    lonDeg: -52.8,
    accent: '#38bdf8',
  },
];

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _normal = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);

function latLonToVec3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  // Aligns cleanly with SphereGeometry standard UV mapping
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export function EarthGlobe3D() {
  const { player, navigatePlanet, startRocketLaunch, sayPing } = useQuest();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [hoveredId, setHoveredId] = useState<EarthTarget | null>(null);
  const [dockOpen, setDockOpen] = useState(false);

  const actionsRef = useRef({ navigatePlanet, startRocketLaunch, sayPing });
  actionsRef.current = { navigatePlanet, startRocketLaunch, sayPing };

  // Orbit yaw/pitch of the Earth globe
  const rotRef = useRef({
    rotY: -0.65,
    rotX: 0.24,
    targetRotY: null as number | null,
    targetRotX: null as number | null,
    autoSpin: true,
    dragging: false,
    lastX: 0,
    lastY: 0,
    zoom: 17.5,
    keys: new Set<string>(),
  });

  useEffect(() => {
    sayPing(
      'Globe terrestre 3D 🌍 : fais tourner la Terre et clique sur Archipel Visio, New York, Paris (Arc de Triomphe & Crypte des Protocoles) ou le Pas de tir orbital !'
    );
  }, [sayPing]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000105);
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 800) / (container.clientHeight || 500),
      0.1,
      1400
    );
    camera.position.set(0, 0.45, 17.5);

    const sunPos = new THREE.Vector3(18, 7.2, 13.5);
    const sunDir = sunPos.clone().normalize();

    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x050b18, 0.28);
    const sunLight = new THREE.DirectionalLight(0xfff7e6, 3.15);
    sunLight.position.copy(sunPos);
    const earthshineLight = new THREE.DirectionalLight(0x1d4ed8, 0.26);
    earthshineLight.position.set(-14, -4, -12);
    scene.add(hemi, sunLight, earthshineLight);

    const disposables: { dispose(): void }[] = [envTex];
    const track = <T extends { dispose(): void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    // 1. Deep-Space Milky Way & Nebula Backdrop + Custom GLSL Twinkling Multi-Spectral Starfield
    createDeepSpaceBackdrop(scene, track, maxAniso, isSoftwareGl);
    const starfield = createOrbitalStarfield(scene, track, isSoftwareGl, renderer.getPixelRatio());
    let beaconSeed = 982451653;
    const nextRand = () => {
      beaconSeed = (beaconSeed + 0x6d2b79f5) | 0;
      let t = Math.imul(beaconSeed ^ (beaconSeed >>> 15), 1 | beaconSeed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    // Ultra-subtle distant parallax dust motes (kept tiny & faint so stars stay crisp and far)
    const moteCount = isSoftwareGl ? 90 : 220;
    const motePos = new Float32Array(moteCount * 3);
    const moteCol = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const th = nextRand() * Math.PI * 2;
      const cosPhi = nextRand() * 2 - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      const dist = 28 + nextRand() * 68;
      motePos[i * 3] = dist * sinPhi * Math.cos(th);
      motePos[i * 3 + 1] = dist * cosPhi * 0.68;
      motePos[i * 3 + 2] = dist * sinPhi * Math.sin(th);
      const warm = nextRand() > 0.72;
      moteCol[i * 3] = warm ? 1.0 : 0.78;
      moteCol[i * 3 + 1] = warm ? 0.92 : 0.9;
      moteCol[i * 3 + 2] = warm ? 0.8 : 1.0;
    }
    const moteCan = document.createElement('canvas');
    moteCan.width = 64;
    moteCan.height = 64;
    const mctx = moteCan.getContext('2d')!;
    const mGrad = mctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    mGrad.addColorStop(0, 'rgba(255,255,255,1)');
    mGrad.addColorStop(0.28, 'rgba(220,240,255,0.45)');
    mGrad.addColorStop(1, 'rgba(0,0,0,0)');
    mctx.fillStyle = mGrad;
    mctx.fillRect(0, 0, 64, 64);
    const moteTex = track(new THREE.CanvasTexture(moteCan));
    moteTex.colorSpace = THREE.SRGBColorSpace;

    const moteGeo = track(new THREE.BufferGeometry());
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    moteGeo.setAttribute('color', new THREE.BufferAttribute(moteCol, 3));
    const motePts = new THREE.Points(
      moteGeo,
      track(
        new THREE.PointsMaterial({
          map: moteTex,
          vertexColors: true,
          size: 0.13,
          transparent: true,
          opacity: 0.24,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    scene.add(motePts);

    // Distant Sun with layered warm corona glow & delicate anamorphic lens-flare streak
    const visSunPos = sunDir.clone().multiplyScalar(320);
    const sunDisc = new THREE.Mesh(
      track(new THREE.SphereGeometry(6.8, 32, 24)),
      track(new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false }))
    );
    sunDisc.position.copy(visSunPos);
    scene.add(sunDisc);
    const flareCan = document.createElement('canvas');
    flareCan.width = 256;
    flareCan.height = 64;
    const fctx = flareCan.getContext('2d')!;
    const fGrad = fctx.createLinearGradient(0, 32, 256, 32);
    fGrad.addColorStop(0, 'rgba(125,211,252,0)');
    fGrad.addColorStop(0.35, 'rgba(186,230,253,0.22)');
    fGrad.addColorStop(0.5, 'rgba(255,251,235,0.68)');
    fGrad.addColorStop(0.65, 'rgba(186,230,253,0.22)');
    fGrad.addColorStop(1, 'rgba(125,211,252,0)');
    fctx.fillStyle = fGrad;
    fctx.fillRect(0, 26, 256, 12);
    const flareTex = track(new THREE.CanvasTexture(flareCan));
    flareTex.colorSpace = THREE.SRGBColorSpace;
    const sunFlare = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: flareTex,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      )
    );
    sunFlare.position.copy(visSunPos);
    sunFlare.scale.set(175, 22, 1);

    scene.add(
      createGlowSprite(
        track,
        'rgba(255, 251, 235, 0.96)',
        'rgba(251, 191, 36, 0.34)',
        72,
        visSunPos.x,
        visSunPos.y,
        visSunPos.z
      ),
      createGlowSprite(
        track,
        'rgba(254, 243, 199, 0.35)',
        'rgba(249, 115, 22, 0.12)',
        158,
        visSunPos.x,
        visSunPos.y,
        visSunPos.z
      ),
      sunFlare
    );

    // Distant neighbor worlds for vast orbital depth (ringed gas giant + pale rose Mars speck)
    const distantSaturn = new THREE.Group();
    distantSaturn.position.set(-78, 19, -118);
    const saturnBody = new THREE.Mesh(
      track(new THREE.SphereGeometry(2.15, 28, 20)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0xe7cfa1,
          roughness: 0.82,
          metalness: 0.04,
          emissive: 0x4b3820,
          emissiveIntensity: 0.25,
        })
      )
    );
    const saturnRing = new THREE.Mesh(
      track(new THREE.RingGeometry(2.9, 4.9, 48)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0xd9bf94,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.45,
        })
      )
    );
    saturnRing.rotation.x = Math.PI * 0.42;
    saturnRing.rotation.y = 0.28;
    distantSaturn.add(saturnBody, saturnRing);
    scene.add(distantSaturn);

    const distantMarsTex = track(createPlanetSurfaceTexture('mars', maxAniso));
    const distantMars = new THREE.Mesh(
      track(new THREE.SphereGeometry(1.15, 28, 22)),
      track(
        new THREE.MeshStandardMaterial({
          map: distantMarsTex,
          roughness: 0.92,
          emissive: 0x3f1b10,
          emissiveIntensity: 0.14,
        })
      )
    );
    distantMars.position.set(66, -14, -108);
    scene.add(distantMars);

    // 2. Main Rotating High-Detail Earth Pivot (smaller radius for majestic distant view)
    const earthPivot = new THREE.Group();
    earthPivot.rotation.set(rotRef.current.rotX, rotRef.current.rotY, 0);
    scene.add(earthPivot);

    const R = 3.45;
    const earthMaps = createRealisticEarthPBRMaps(track, maxAniso, isSoftwareGl);
    const segU = isSoftwareGl ? 64 : 128;
    const segV = isSoftwareGl ? 48 : 96;
    const earthGeo = track(new THREE.SphereGeometry(R, segU, segV));
    const earthMat = track(
      new THREE.MeshStandardMaterial({
        map: earthMaps.albedo,
        normalMap: earthMaps.normal,
        normalScale: new THREE.Vector2(1.45, 1.45),
        roughnessMap: earthMaps.roughness,
        roughness: 1.0,
        metalness: 0.05,
        envMapIntensity: 0.72,
      })
    );
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthPivot.add(earthMesh);

    // Soft translucent cloud-shadow veil slightly offset from sun for grounded 3D depth
    const cloudShadowGeo = track(new THREE.SphereGeometry(R + 0.014, segU, segV));
    const cloudShadowMat = track(
      new THREE.MeshBasicMaterial({
        map: earthMaps.clouds,
        color: 0x030812,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
      })
    );
    const cloudShadowMesh = new THREE.Mesh(cloudShadowGeo, cloudShadowMat);
    cloudShadowMesh.position.set(-sunDir.x * 0.018, -sunDir.y * 0.018, -sunDir.z * 0.018);
    earthPivot.add(cloudShadowMesh);

    // Primary swirling cumulus / hurricane cloud deck
    const cloudGeo = track(new THREE.SphereGeometry(R + 0.042, segU, segV));
    const cloudMat = track(
      new THREE.MeshStandardMaterial({
        map: earthMaps.clouds,
        transparent: true,
        opacity: 0.76,
        depthWrite: false,
        roughness: 0.9,
      })
    );
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    earthPivot.add(cloudMesh);

    // Secondary high-altitude wispy cirrus shell rotating faster for orbital parallax
    const cirrusGeo = track(new THREE.SphereGeometry(R + 0.072, segU, segV));
    const cirrusMat = track(
      new THREE.MeshStandardMaterial({
        map: earthMaps.cirrus,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        roughness: 0.95,
      })
    );
    const cirrusMesh = new THREE.Mesh(cirrusGeo, cirrusMat);
    earthPivot.add(cirrusMesh);

    // Night-side City Lights, Highway Webs, Auroras & Rayleigh Fresnel Limb Shaders
    attachEarthAtmosphereAndNightShaders({
      earthPivot,
      radius: R,
      nightTex: earthMaps.nightLights,
      sunDir,
      track,
    });

    // Delicate Orbital Telemetry Rings (LEO polar, MEO navigation, GEO equatorial)
    const makeOrbitTrack = (radius: number, tiltX: number, tiltZ: number, hex: number, opacity: number) => {
      const pts: THREE.Vector3[] = [];
      const steps = 128;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
      }
      const line = new THREE.Line(
        track(new THREE.BufferGeometry().setFromPoints(pts)),
        track(new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity }))
      );
      line.rotation.set(tiltX, 0, tiltZ);
      scene.add(line);
      return line;
    };
    makeOrbitTrack(R + 1.15, 0.24, 0.14, 0x38bdf8, 0.22); // LEO
    makeOrbitTrack(R + 2.35, -0.52, 0.28, 0x22d3ee, 0.15); // MEO
    makeOrbitTrack(R + 3.55, 0.1, -0.06, 0xfbbf24, 0.14); // GEO
    makeOrbitTrack(R + 1.72, 1.38, 0.15, 0x94a3b8, 0.12); // Polar SSO
    makeOrbitTrack(19.5, 0.14, -0.08, 0x64748b, 0.12); // Moon orbital ring

    // Orbiting Cratered Moon (wider majestic orbit)
    const moonTex = createCelestialSphereTexture('charon', track, maxAniso);
    const moonMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.92, 48, 36)),
      track(new THREE.MeshStandardMaterial({ map: moonTex, roughness: 0.94, metalness: 0.03 }))
    );
    scene.add(moonMesh);

    // Miniature Orbital Space Station gliding in LEO
    const miniStation = buildSpaceStation3D(track);
    miniStation.group.scale.setScalar(0.085);
    scene.add(miniStation.group);

    // Expanded 7-Satellite LEO/MEO/GEO Telemetry Constellation
    const satBusGeo = track(new THREE.BoxGeometry(0.11, 0.09, 0.14));
    const satPanelGeo = track(new THREE.BoxGeometry(0.46, 0.012, 0.13));
    const satBeaconGeo = track(new THREE.SphereGeometry(0.035, 8, 8));
    const satGoldMat = track(new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.24 }));
    const satSolarMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x0369a1,
        emissiveIntensity: 0.42,
        metalness: 0.65,
        roughness: 0.18,
      })
    );
    const satCyanMat = track(new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    const satAmberMat = track(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    const satellites = [
      { radius: R + 1.15, speed: 0.34, tiltX: 0.24, tiltZ: 0.14, phase: 0.4, scale: 0.82 },
      { radius: R + 1.15, speed: 0.34, tiltX: 0.24, tiltZ: 0.14, phase: 3.5, scale: 0.72 },
      { radius: R + 1.72, speed: -0.27, tiltX: 1.38, tiltZ: 0.15, phase: 1.1, scale: 0.78 },
      { radius: R + 2.35, speed: 0.22, tiltX: -0.52, tiltZ: 0.28, phase: 2.2, scale: 0.85 },
      { radius: R + 2.35, speed: 0.22, tiltX: -0.52, tiltZ: 0.28, phase: 5.1, scale: 0.76 },
      { radius: R + 3.55, speed: 0.14, tiltX: 0.1, tiltZ: -0.06, phase: 0.9, scale: 0.95 },
      { radius: R + 3.55, speed: 0.14, tiltX: 0.1, tiltZ: -0.06, phase: 4.1, scale: 0.9 },
    ].map((cfg, idx) => {
      const sg = new THREE.Group();
      const bus = new THREE.Mesh(satBusGeo, satGoldMat);
      const wingL = new THREE.Mesh(satPanelGeo, satSolarMat);
      wingL.position.x = -0.32;
      const wingR = new THREE.Mesh(satPanelGeo, satSolarMat);
      wingR.position.x = 0.32;
      const beacon = new THREE.Mesh(satBeaconGeo, idx % 2 === 0 ? satCyanMat : satAmberMat);
      beacon.position.y = 0.08;
      sg.add(bus, wingL, wingR, beacon);
      sg.scale.setScalar(cfg.scale);
      scene.add(sg);
      return { group: sg, beacon, ...cfg };
    });

    // Global Subsea Fiber-Optic & Satellite Relay Arcs with Animated Data-Packet Beads
    const arcPairs: [[number, number], [number, number], number][] = [
      [[14, -145], [40.7, -74], 0x22d3ee],
      [[40.7, -74], [48.86, 2.35], 0x38bdf8],
      [[48.86, 2.35], [5.2, -52.8], 0xfbbf24],
      [[40.7, -74], [35.6, 139.7], 0x67e8f9],
      [[48.86, 2.35], [30.0, 31.2], 0xf59e0b],
      [[30.0, 31.2], [35.6, 139.7], 0x38bdf8],
      [[35.6, 139.7], [-33.9, 151.2], 0x22d3ee],
      [[5.2, -52.8], [-22.9, -43.2], 0xfbbf24],
      [[-22.9, -43.2], [-33.9, 18.4], 0x38bdf8],
    ];
    const packetGeo = track(new THREE.SphereGeometry(0.055, 10, 8));
    const arcPackets: { curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh; speed: number; offset: number }[] = [];
    arcPairs.forEach(([a, b, hex], idx) => {
      const p0 = latLonToVec3(a[0], a[1], R + 0.025);
      const p2 = latLonToVec3(b[0], b[1], R + 0.025);
      const arcLift = R + 0.72 + (idx % 3) * 0.24;
      const mid = p0.clone().add(p2).multiplyScalar(0.5).normalize().multiplyScalar(arcLift);
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
      const pts = curve.getPoints(48);
      const geo = track(new THREE.BufferGeometry().setFromPoints(pts));
      const mat = track(
        new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.62 })
      );
      earthPivot.add(new THREE.Line(geo, mat));

      const bead = new THREE.Mesh(packetGeo, track(new THREE.MeshBasicMaterial({ color: hex })));
      earthPivot.add(bead);
      arcPackets.push({ curve, mesh: bead, speed: 0.22 + (idx % 4) * 0.06, offset: idx * 0.17 });
    });

    // 3. Interactive 3D Surface Markers (scaled harmoniously to R = 3.45)
    const interactiveHits: THREE.Object3D[] = [];
    const pulseOrbs: THREE.Mesh[] = [];

    const hitGeo = track(new THREE.SphereGeometry(1.05, 12, 10));
    const hitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
    const ringGeo = track(new THREE.TorusGeometry(0.36, 0.036, 8, 28));
    ringGeo.rotateX(Math.PI / 2);

    EARTH_MARKERS.forEach((m) => {
      const pos = latLonToVec3(m.latDeg, m.lonDeg, R);
      _normal.copy(pos).normalize();

      const anchor = new THREE.Group();
      anchor.position.copy(pos);
      anchor.quaternion.setFromUnitVectors(_upVec, _normal);

      const accentMat = track(
        new THREE.MeshStandardMaterial({
          color: m.accent,
          emissive: m.accent,
          emissiveIntensity: 0.65,
          roughness: 0.25,
        })
      );
      const ring = new THREE.Mesh(ringGeo, accentMat);
      ring.position.y = 0.05;
      anchor.add(ring);

      if (m.id === 'rocket') {
        // Composite 3D mini orbital rocket + umbilical tower
        const rocket = buildRealisticRocket3D({ variant: 'orbital', track });
        rocket.group.scale.setScalar(0.18);
        rocket.group.position.set(0, 0.04, 0);
        anchor.add(rocket.group);

        const towerGeo = track(new THREE.BoxGeometry(0.12, 1.15, 0.12));
        const towerMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6 }));
        const tower = new THREE.Mesh(towerGeo, towerMat);
        tower.position.set(-0.28, 0.58, 0);
        const towerBeacon = new THREE.Mesh(
          track(new THREE.SphereGeometry(0.055, 8, 8)),
          track(new THREE.MeshBasicMaterial({ color: 0xef4444 }))
        );
        towerBeacon.position.set(-0.28, 1.2, 0);
        anchor.add(tower, towerBeacon);
      } else if (m.id === 'newyork') {
        // Mini Manhattan skyline cluster on surface
        const bldgMat = track(
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.3 })
        );
        [
          [0, 0, 0.18, 0.72, 0.18],
          [-0.2, 0.08, 0.14, 0.48, 0.14],
          [0.2, -0.05, 0.15, 0.54, 0.15],
        ].forEach(([bx, bz, w, h, d]) => {
          const bGeo = track(new THREE.BoxGeometry(w, h, d));
          const bMesh = new THREE.Mesh(bGeo, bldgMat);
          bMesh.position.set(bx, h / 2 + 0.04, bz);
          anchor.add(bMesh);
        });
      } else if (m.id === 'paris') {
        // Mini Paris landmark: Eiffel Tower + miniature Arc de Triomphe
        const ironMat = track(
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x78350f, emissiveIntensity: 0.45, metalness: 0.65, roughness: 0.3 })
        );
        const stoneMat = track(
          new THREE.MeshStandardMaterial({ color: 0xe7dec8, roughness: 0.75 })
        );
        const eiffelMini = new THREE.Mesh(track(new THREE.ConeGeometry(0.16, 0.92, 4)), ironMat);
        eiffelMini.rotation.y = Math.PI / 4;
        eiffelMini.position.set(-0.16, 0.5, 0);
        anchor.add(eiffelMini);

        const arcMini = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.34, 0.18)), stoneMat);
        arcMini.position.set(0.18, 0.21, 0.05);
        anchor.add(arcMini);
      } else if (m.id === 'history_ship') {
        // Miniature coastal harbor quay + white research vessel
        const hullMini = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.24, 0.14, 0.62)),
          track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.2 }))
        );
        hullMini.position.set(0.05, 0.12, 0);
        const bridgeMini = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.18, 0.2, 0.22)),
          track(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.45 }))
        );
        bridgeMini.position.set(0.05, 0.28, -0.04);
        const pierMini = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.18, 0.1, 0.72)),
          track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 }))
        );
        pierMini.position.set(-0.22, 0.06, 0);
        anchor.add(hullMini, bridgeMini, pierMini);
      } else {
        // Archipel Visio: turquoise atoll & glowing subsea hydrophone beacon
        const islandGeo = track(new THREE.CylinderGeometry(0.3, 0.42, 0.12, 12));
        const islandMat = track(new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.75 }));
        const island = new THREE.Mesh(islandGeo, islandMat);
        island.position.y = 0.06;
        anchor.add(island);

        const buoyGeo = track(new THREE.OctahedronGeometry(0.22, 0));
        const buoy = new THREE.Mesh(buoyGeo, accentMat);
        buoy.position.y = 0.52;
        anchor.add(buoy);
        pulseOrbs.push(buoy);
      }

      // Vertical floating billboard plaque (slightly more compact for Port de l’Histoire)
      const isShipMarker = m.id === 'history_ship';
      const pTex = track(createPlaqueTexture('PORTAL 3D', m.label, m.subtitle, m.accent, true));
      const pGeo = track(
        new THREE.PlaneGeometry(isShipMarker ? 1.04 : 1.42, isShipMarker ? 0.53 : 0.72)
      );
      const pMat = track(
        new THREE.MeshBasicMaterial({ map: pTex, transparent: true, side: THREE.DoubleSide })
      );
      const plaque = new THREE.Mesh(pGeo, pMat);
      plaque.position.set(0, isShipMarker ? 1.04 : 1.24, 0);
      plaque.userData.earthTarget = m.id;
      anchor.add(plaque);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.y = 0.68;
      hit.userData.earthTarget = m.id;
      anchor.add(hit);

      interactiveHits.push(hit, plaque);
      earthPivot.add(anchor);
    });

    // Discreet orbital easter egg: a tiny retro chrome flying saucer silently cruising high orbit
    const duckGroup = new THREE.Group();
    const ufoChromeMat = track(
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.16, metalness: 0.92 })
    );
    const ufoRimMat = track(
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.34, metalness: 0.8 })
    );
    const ufoDomeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.38,
        transparent: true,
        opacity: 0.65,
        roughness: 0.08,
        metalness: 0.15,
      })
    );
    const ufoGlowCyan = track(new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    const ufoGlowAmber = track(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));

    // Sleek sculpted double-convex saucer hull
    const saucerTop = new THREE.Mesh(track(new THREE.SphereGeometry(0.68, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)), ufoChromeMat);
    saucerTop.scale.set(1.0, 0.28, 1.0);
    const saucerBot = new THREE.Mesh(track(new THREE.SphereGeometry(0.68, 28, 16, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5)), ufoRimMat);
    saucerBot.scale.set(1.0, 0.24, 1.0);
    const saucerLip = new THREE.Mesh(track(new THREE.TorusGeometry(0.67, 0.045, 10, 32)), ufoRimMat);
    saucerLip.rotation.x = Math.PI / 2;
    const saucerDome = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.28, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5)),
      ufoDomeMat
    );
    saucerDome.position.y = 0.14;
    const saucerCore = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.24, 0.08, 16)), ufoGlowCyan);
    saucerCore.position.y = -0.15;
    const lightGeo = track(new THREE.SphereGeometry(0.052, 8, 6));
    for (let li = 0; li < 8; li++) {
      const a = (li / 8) * Math.PI * 2;
      const bulb = new THREE.Mesh(lightGeo, li % 2 === 0 ? ufoGlowCyan : ufoGlowAmber);
      bulb.position.set(Math.cos(a) * 0.64, -0.02, Math.sin(a) * 0.64);
      duckGroup.add(bulb);
    }
    const saucerAntenna = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 6)), ufoChromeMat);
    saucerAntenna.position.y = 0.45;
    const saucerTip = new THREE.Mesh(track(new THREE.SphereGeometry(0.036, 8, 6)), ufoGlowAmber);
    saucerTip.position.y = 0.56;
    const duckHit = new THREE.Mesh(track(new THREE.SphereGeometry(0.9, 8, 8)), hitMat);
    duckHit.position.set(0, 0.08, 0);
    duckHit.userData.earthTarget = 'duck';

    duckGroup.add(saucerTop, saucerBot, saucerLip, saucerDome, saucerCore, saucerAntenna, saucerTip, duckHit);
    duckGroup.scale.setScalar(0.32);
    scene.add(duckGroup);
    interactiveHits.push(duckHit);

    // Event handlers
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const pickMarker = (cx: number, cy: number): EarthTarget | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((cx - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((cy - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(interactiveHits, false);
      const id = hits[0]?.object.userData.earthTarget as EarthTarget | undefined;
      return id ?? null;
    };

    let downPos = { x: 0, y: 0 };
    let lastHover = 0;
    const activePointers = new Map<number, { x: number; y: number }>();
    let pinchStartDist: number | null = null;
    let pinchStartZoom = rotRef.current.zoom;
    let hadMultiTouch = false;

    const getPinchDistance = () => {
      const pts = Array.from(activePointers.values());
      if (pts.length < 2) return null;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    };

    const onPointerDown = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size >= 2) {
        hadMultiTouch = true;
        rotRef.current.dragging = false;
        pinchStartDist = getPinchDistance();
        pinchStartZoom = rotRef.current.zoom;
        return;
      }
      hadMultiTouch = false;
      downPos = { x: e.clientX, y: e.clientY };
      rotRef.current.dragging = true;
      rotRef.current.autoSpin = false;
      rotRef.current.targetRotX = null;
      rotRef.current.targetRotY = null;
      rotRef.current.lastX = e.clientX;
      rotRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      const r = rotRef.current;
      if (activePointers.size === 2 && pinchStartDist !== null) {
        const curDist = getPinchDistance();
        if (curDist && curDist > 10) {
          const ratio = pinchStartDist / curDist;
          r.zoom = THREE.MathUtils.clamp(pinchStartZoom * ratio, 6.8, 26.0);
        }
        return;
      }
      if (r.dragging) {
        const dx = e.clientX - r.lastX;
        const dy = e.clientY - r.lastY;
        r.lastX = e.clientX;
        r.lastY = e.clientY;
        r.rotY += dx * 0.007;
        r.rotX = THREE.MathUtils.clamp(r.rotX + dy * 0.005, -0.95, 0.95);
      }
      if (e.pointerType !== 'touch') {
        const now = performance.now();
        if (now - lastHover > 60) {
          lastHover = now;
          setHoveredId(pickMarker(e.clientX, e.clientY));
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) {
        pinchStartDist = null;
      }
      const wasDragging = rotRef.current.dragging;
      rotRef.current.dragging = false;
      const tapThreshold = e.pointerType === 'touch' ? 16 : 12;
      if (!hadMultiTouch && wasDragging && Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < tapThreshold) {
        const target = pickMarker(e.clientX, e.clientY);
        if (!target) return;
        if (target === 'duck') {
          actionsRef.current.sayPing(
            'Coin-coin orbital détecté ! 🦆🚀 Personne ne te croira, mais tu viens de trouver le Canard Astronaute clandestin.'
          );
          return;
        }
        if (target === 'rocket') {
          actionsRef.current.sayPing('Direction le pas de tir de la fusée ! 🚀');
          actionsRef.current.startRocketLaunch();
        } else {
          const portal = EARTH_PORTALS.find((p) => p.targetPlanet === target);
          if (portal) actionsRef.current.sayPing(portal.say);
          actionsRef.current.navigatePlanet(target);
        }
      }
    };

    const onPointerCancelOrBlur = () => {
      activePointers.clear();
      pinchStartDist = null;
      hadMultiTouch = false;
      rotRef.current.dragging = false;
      rotRef.current.keys.clear();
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
      rotRef.current.keys.add(e.code);
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyZ', 'KeyS', 'KeyA', 'KeyQ', 'KeyD'].includes(
          e.code
        )
      ) {
        rotRef.current.autoSpin = false;
        rotRef.current.targetRotX = null;
        rotRef.current.targetRotY = null;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      rotRef.current.keys.delete(e.code);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancelOrBlur);
    window.addEventListener('blur', onPointerCancelOrBlur);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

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

      const r = rotRef.current;
      if (r.keys.has('ArrowLeft') || r.keys.has('KeyA') || r.keys.has('KeyQ')) r.rotY += 1.45 * dt;
      if (r.keys.has('ArrowRight') || r.keys.has('KeyD')) r.rotY -= 1.45 * dt;
      if (r.keys.has('ArrowUp') || r.keys.has('KeyW') || r.keys.has('KeyZ')) {
        r.rotX = THREE.MathUtils.clamp(r.rotX + 1.15 * dt, -0.95, 0.95);
      }
      if (r.keys.has('ArrowDown') || r.keys.has('KeyS')) {
        r.rotX = THREE.MathUtils.clamp(r.rotX - 1.15 * dt, -0.95, 0.95);
      }
      if (r.keys.has('Equal') || r.keys.has('NumpadAdd')) {
        r.zoom = THREE.MathUtils.clamp(r.zoom - 5.5 * dt, 6.8, 26.0);
      }
      if (r.keys.has('Minus') || r.keys.has('NumpadSubtract')) {
        r.zoom = THREE.MathUtils.clamp(r.zoom + 5.5 * dt, 6.8, 26.0);
      }
      camera.position.z = r.zoom;

      if (r.targetRotY !== null && r.targetRotX !== null) {
        r.rotY = THREE.MathUtils.damp(r.rotY, r.targetRotY, 4.5, dt);
        r.rotX = THREE.MathUtils.damp(r.rotX, r.targetRotX, 4.5, dt);
        if (Math.abs(r.rotY - r.targetRotY) < 0.01 && Math.abs(r.rotX - r.targetRotX) < 0.01) {
          r.targetRotY = null;
          r.targetRotX = null;
        }
      } else if (r.autoSpin && !r.dragging) {
        r.rotY += dt * 0.075;
      }

      earthPivot.rotation.set(r.rotX, r.rotY, 0);
      cloudMesh.rotation.y = elapsed * 0.017;
      cloudShadowMesh.rotation.y = elapsed * 0.017;
      cirrusMesh.rotation.y = elapsed * 0.029 + 0.6;

      // Twinkling background starfield & subtle parallax drift
      starfield.update(elapsed);
      motePts.rotation.y = elapsed * 0.008;
      distantSaturn.rotation.y = elapsed * 0.02;
      distantMars.rotation.y = elapsed * 0.03;

      // Tiny discreet duck astronaut tumbling lazily on an outer inclined orbit
      const dAngle = elapsed * 0.055 + 2.45;
      const dRad = R + 4.85;
      duckGroup.position.set(
        Math.cos(dAngle) * dRad,
        Math.sin(dAngle * 1.1) * 2.55 + 0.8,
        Math.sin(dAngle) * dRad
      );
      duckGroup.rotation.set(
        Math.sin(elapsed * 0.42) * 0.35,
        -dAngle + Math.sin(elapsed * 0.3) * 0.5,
        Math.cos(elapsed * 0.36) * 0.28
      );

      // Orbiting Moon along tilted elliptical track (Rx * Rz matching makeOrbitTrack)
      const moonAngle = elapsed * 0.048 + 2.25;
      const mRad = 19.5;
      const mlx = Math.cos(moonAngle) * mRad;
      const mlz = Math.sin(moonAngle) * mRad;
      const mx1 = mlx * Math.cos(-0.08);
      const my1 = mlx * Math.sin(-0.08);
      moonMesh.position.set(
        mx1,
        my1 * Math.cos(0.14) - mlz * Math.sin(0.14),
        my1 * Math.sin(0.14) + mlz * Math.cos(0.14)
      );
      moonMesh.rotation.y = -moonAngle;

      // Miniature orbital space station gliding cleanly along LEO ring (tiltX=0.24, tiltZ=0.14)
      const stAngle = elapsed * 0.24 + 1.25;
      const stR = R + 1.15;
      const slx = Math.cos(stAngle) * stR;
      const slz = Math.sin(stAngle) * stR;
      const sx1 = slx * Math.cos(0.14);
      const sy1 = slx * Math.sin(0.14);
      miniStation.group.position.set(
        sx1,
        sy1 * Math.cos(0.24) - slz * Math.sin(0.24),
        sy1 * Math.sin(0.24) + slz * Math.cos(0.24)
      );
      miniStation.group.lookAt(0, 0, 0);
      miniStation.solarArrays.rotation.z = elapsed * 0.12;

      // 7-satellite telemetry constellation locked exactly to their tilted orbital rings (Rx * Rz)
      satellites.forEach((sat, idx) => {
        const a = elapsed * sat.speed + sat.phase;
        const lx = Math.cos(a) * sat.radius;
        const lz = Math.sin(a) * sat.radius;
        const cosZ = Math.cos(sat.tiltZ);
        const sinZ = Math.sin(sat.tiltZ);
        const x1 = lx * cosZ;
        const y1 = lx * sinZ;
        const cosX = Math.cos(sat.tiltX);
        const sinX = Math.sin(sat.tiltX);
        sat.group.position.set(x1, y1 * cosX - lz * sinX, y1 * sinX + lz * cosX);
        sat.group.lookAt(0, 0, 0);
        sat.beacon.visible = Math.sin(elapsed * 4.2 + idx * 1.3) > 0.15;
      });

      // Animated data-packet beads pulsing smoothly along subsea & relay arcs
      arcPackets.forEach((pkt) => {
        const t = (elapsed * pkt.speed + pkt.offset) % 1;
        pkt.curve.getPoint(t, pkt.mesh.position);
      });

      pulseOrbs.forEach((orb, idx) => {
        orb.rotation.y = elapsed * 1.4 + idx;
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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancelOrBlur);
      window.removeEventListener('blur', onPointerCancelOrBlur);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const focusMarker = (marker: MarkerAnchor) => {
    const pos = latLonToVec3(marker.latDeg, marker.lonDeg, 1);
    const targetRotY = -Math.atan2(pos.x, pos.z);
    const targetRotX = THREE.MathUtils.clamp(Math.asin(pos.y), -0.85, 0.85);
    rotRef.current.autoSpin = false;
    rotRef.current.targetRotY = targetRotY;
    rotRef.current.targetRotX = targetRotX;
  };

  const launchDestination = (id: EarthTarget) => {
    if (id === 'duck') {
      sayPing(
        'Signal mystérieux intercepté ! 🛸 Une soucoupe volante chromée observe silencieusement la Terre depuis l’orbite haute.'
      );
      return;
    }
    if (id === 'rocket') {
      sayPing('Direction le pas de tir de la fusée ! 🚀');
      startRocketLaunch();
      return;
    }
    const portal = EARTH_PORTALS.find((p) => p.targetPlanet === id);
    if (portal) sayPing(portal.say);
    navigatePlanet(id);
  };

  const holdKey = (code: string, active: boolean) => {
    if (active) {
      rotRef.current.keys.add(code);
      rotRef.current.autoSpin = false;
      rotRef.current.targetRotX = null;
      rotRef.current.targetRotY = null;
    } else {
      rotRef.current.keys.delete(code);
    }
  };

  const hoveredMarker = hoveredId ? EARTH_MARKERS.find((m) => m.id === hoveredId) : null;

  return (
    <div className="space-y-6">
      {/* Header + Quick Planet Jump */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white">
            🌍 Planète Terre 3D · Centre des missions
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-300">
            Fais tourner le globe 3D puis clique sur <strong>Archipel Visio</strong> (monde sous-marin 3D),{' '}
            <strong>Cité Téléphonie</strong> (New York 3D), <strong>Paris · Crypte des Protocoles</strong> (Arc de Triomphe 3D) ou le{' '}
            <strong>Pas de tir orbital</strong> vers la Station spatiale.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigatePlanet('history_ship')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/60 bg-sky-900/60 px-3.5 py-2 text-xs font-bold text-sky-100 hover:bg-sky-800/80 transition-colors cursor-pointer"
          >
            🚢 Navire · Histoire
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet('solar')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/50 bg-[#0b2228] px-3.5 py-2 text-xs font-bold text-teal-100 hover:bg-teal-900/60 transition-colors cursor-pointer"
          >
            🌌 Système solaire &amp; Trous de ver
          </button>
          <button
            type="button"
            onClick={() => launchDestination('rocket')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-500 transition-colors cursor-pointer"
          >
            <Rocket className="h-3.5 w-3.5" />
            Station spatiale
          </button>
        </div>
      </div>

      {/* Unobstructed 3D Earth Viewport */}
      <div
        ref={viewportRef}
        className="relative game-viewport w-full overflow-hidden rounded-xl border-2 border-teal-700/60 bg-[#030712] shadow-2xl touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div
          ref={mountRef}
          className={`h-full w-full ${
            hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
          }`}
        />

        {/* Minimal Top-Left Hover Spec */}
        {hoveredId === 'duck' ? (
          <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[calc(100%-68px)] rounded-lg border border-amber-400/55 bg-[#1b1407]/92 px-3.5 py-2 text-xs text-amber-100">
            <div className="font-bold text-amber-300">🛸 Objet volant non identifié</div>
            <div className="mt-0.5 text-amber-100/80">Cliquer pour inspecter…</div>
          </div>
        ) : (
          hoveredMarker && (
            <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[calc(100%-68px)] rounded-lg border border-teal-500/45 bg-[#07161b]/92 px-3.5 py-2 text-xs text-teal-50">
              <div className="font-bold text-teal-300">{hoveredMarker.label}</div>
              <div className="mt-0.5 text-teal-100/80">{hoveredMarker.subtitle} · Toucher pour partir</div>
            </div>
          )
        )}

        {/* Collapsible Bottom Control Dock */}
        <div className="absolute bottom-3 left-1/2 z-20 flex w-[min(880px,94%)] -translate-x-1/2 flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((o) => !o)}
            className={`inline-flex items-center gap-1.5 border border-teal-700/70 bg-[#07161b]/95 text-[11px] font-semibold text-teal-100 hover:text-white cursor-pointer ${
              dockOpen ? 'mb-1.5 rounded-t-lg border-b-0 px-3 py-1.5' : 'rounded-lg px-3.5 py-1.5 shadow-lg'
            }`}
          >
            {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {dockOpen ? 'Masquer les destinations terrestres' : 'Destinations terrestres'}
          </button>

          {dockOpen && (
            <div className="max-h-[45dvh] w-full flex flex-wrap items-center justify-between gap-2 overflow-y-auto rounded-xl border border-teal-700/70 bg-[#07161b]/95 p-3 shadow-2xl">
              {EARTH_MARKERS.map((m) => {
                const portal = EARTH_PORTALS.find((p) => p.targetPlanet === m.id);
                let totalLv = 0;
                let doneLv = 0;
                if (portal) {
                  portal.worldIds.forEach((wid) => {
                    const w = WORLDS_BY_ID[wid];
                    if (w?.moduleId && MODULES_BY_ID[w.moduleId]) {
                      const mod = MODULES_BY_ID[w.moduleId];
                      totalLv += mod.lv.length;
                      doneLv += mod.lv.filter((_, i) => Boolean(player.done[levelKey(mod.id, i)])).length;
                    } else if (w?.advTech) {
                      totalLv += 1;
                      if (player.badges.includes(`adv${w.advTech}`)) doneLv += 1;
                    }
                  });
                }

                return (
                  <div
                    key={m.id}
                    className="flex items-center rounded-lg border border-teal-800/75 bg-[#0b2228]"
                  >
                    <button
                      type="button"
                      onClick={() => focusMarker(m)}
                      title={`Centrer le globe sur ${m.label}`}
                      className="border-r border-teal-800/75 px-2.5 py-2 text-xs text-teal-200/80 hover:bg-teal-900/50 hover:text-white rounded-l-lg cursor-pointer"
                    >
                      <Compass className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => launchDestination(m.id)}
                      className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-900/50 rounded-r-lg cursor-pointer"
                    >
                      <span>{m.label}</span>
                      {portal ? (
                        <span className="font-mono text-[11px] text-teal-300 tabular-nums">
                          {totalLv > 0 ? `${doneLv}/${totalLv}` : '10 tomes'}
                        </span>
                      ) : (
                        <Rocket className="h-3.5 w-3.5 text-amber-300" />
                      )}
                    </button>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  rotRef.current.autoSpin = !rotRef.current.autoSpin;
                }}
                className="rounded-lg border border-teal-700/70 bg-[#0b2228] px-3 py-1.5 text-xs font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
              >
                🔄 Rotation auto
              </button>
            </div>
          )}
        </div>

        <TouchDPad
          onHold={holdKey}
          leftLabel="Pivoter à gauche"
          rightLabel="Pivoter à droite"
          upLabel="Incliner vers le haut"
          downLabel="Incliner vers le bas"
          onZoomInHold={(active) => holdKey('Equal', active)}
          onZoomOutHold={(active) => holdKey('Minus', active)}
        />
      </div>

      <AgentBottomBar />
    </div>
  );
}
