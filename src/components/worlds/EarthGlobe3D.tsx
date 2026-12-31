import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChevronDown, ChevronUp, Compass, Rocket } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { MODULES_BY_ID, levelKey } from '../../data/modules';
import { EARTH_PORTALS, WORLDS_BY_ID } from '../../data/worlds';
import {
  attachStudioEnvironment,
  buildRealisticRocket3D,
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
  createOrbitalStarfield,
  createRealisticEarthPBRMaps,
} from './scenes/earthRealism';
import {
  createCelestialSphereTexture,
  createGlowSprite,
} from './scenes/planetRealism';

type EarthTarget = 'underwater' | 'newyork' | 'paris' | 'rocket';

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
    zoom: 13.8,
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
    scene.background = new THREE.Color(0x030712);
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || 800) / (container.clientHeight || 500),
      0.1,
      1200
    );
    camera.position.set(0, 0.4, 13.8);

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

    // 1. Deep-Space Full-Sphere Starfield & Luminous Beacon Stars (isotropic, no bands or lines)
    createOrbitalStarfield(scene, track, isSoftwareGl);
    let beaconSeed = 982451653;
    const nextRand = () => {
      beaconSeed = (beaconSeed + 0x6d2b79f5) | 0;
      let t = Math.imul(beaconSeed ^ (beaconSeed >>> 15), 1 | beaconSeed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let s = 0; s < 32; s++) {
      const th = nextRand() * Math.PI * 2;
      const cosPhi = nextRand() * 2 - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      const dist = 125 + nextRand() * 95;
      const warm = s % 3 === 0;
      scene.add(
        createGlowSprite(
          track,
          warm ? 'rgba(254, 243, 199, 0.98)' : 'rgba(224, 242, 254, 0.98)',
          warm ? 'rgba(251, 191, 36, 0.28)' : 'rgba(96, 165, 250, 0.28)',
          4.8 + nextRand() * 2.8,
          dist * sinPhi * Math.cos(th),
          dist * cosPhi,
          dist * sinPhi * Math.sin(th)
        )
      );
    }

    const visSunPos = sunDir.clone().multiplyScalar(260);
    const sunDisc = new THREE.Mesh(
      track(new THREE.SphereGeometry(5.8, 24, 18)),
      track(new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false }))
    );
    sunDisc.position.copy(visSunPos);
    scene.add(sunDisc);
    scene.add(
      createGlowSprite(
        track,
        'rgba(254, 249, 195, 0.92)',
        'rgba(251, 191, 36, 0.28)',
        54,
        visSunPos.x,
        visSunPos.y,
        visSunPos.z
      )
    );

    // 2. Main Rotating Realistic Earth Pivot
    const earthPivot = new THREE.Group();
    earthPivot.rotation.set(rotRef.current.rotX, rotRef.current.rotY, 0);
    scene.add(earthPivot);

    const R = 4.6;
    const earthMaps = createRealisticEarthPBRMaps(track, maxAniso, isSoftwareGl);
    const segU = isSoftwareGl ? 52 : 84;
    const segV = isSoftwareGl ? 36 : 60;
    const earthGeo = track(new THREE.SphereGeometry(R, segU, segV));
    const earthMat = track(
      new THREE.MeshStandardMaterial({
        map: earthMaps.albedo,
        normalMap: earthMaps.normal,
        normalScale: new THREE.Vector2(1.15, 1.15),
        roughnessMap: earthMaps.roughness,
        roughness: 1.0,
        metalness: 0.04,
      })
    );
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthPivot.add(earthMesh);

    // Multi-band Swirling Cloud Layer
    const cloudGeo = track(new THREE.SphereGeometry(R + 0.055, segU, segV));
    const cloudMat = track(
      new THREE.MeshStandardMaterial({
        map: earthMaps.clouds,
        transparent: true,
        opacity: 0.74,
        depthWrite: false,
        roughness: 0.92,
      })
    );
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    earthPivot.add(cloudMesh);

    // Night-side City Lights, Auroras & Rayleigh Fresnel Atmospheric Limb Shaders
    attachEarthAtmosphereAndNightShaders({
      earthPivot,
      radius: R,
      nightTex: earthMaps.nightLights,
      sunDir,
      track,
    });

    // Orbiting Cratered Moon & LEO Telemetry Satellites
    const moonTex = createCelestialSphereTexture('charon', track, maxAniso);
    const moonMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(1.08, 32, 24)),
      track(new THREE.MeshStandardMaterial({ map: moonTex, roughness: 0.94, metalness: 0.03 }))
    );
    moonMesh.position.set(-14, 3.2, -12);
    scene.add(moonMesh);

    const satBusGeo = track(new THREE.BoxGeometry(0.14, 0.12, 0.18));
    const satPanelGeo = track(new THREE.BoxGeometry(0.56, 0.015, 0.16));
    const satGoldMat = track(new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.25 }));
    const satSolarMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x0369a1,
        emissiveIntensity: 0.35,
        metalness: 0.65,
        roughness: 0.2,
      })
    );
    const satellites = [
      { radius: R + 0.82, speed: 0.36, inc: 0.52, phase: 0.4 },
      { radius: R + 1.05, speed: -0.28, inc: -0.78, phase: 2.6 },
      { radius: R + 1.24, speed: 0.22, inc: 1.05, phase: 4.5 },
    ].map((cfg) => {
      const sg = new THREE.Group();
      const bus = new THREE.Mesh(satBusGeo, satGoldMat);
      const wingL = new THREE.Mesh(satPanelGeo, satSolarMat);
      wingL.position.x = -0.38;
      const wingR = new THREE.Mesh(satPanelGeo, satSolarMat);
      wingR.position.x = 0.38;
      sg.add(bus, wingL, wingR);
      scene.add(sg);
      return { group: sg, ...cfg };
    });

    // Global Subsea Fiber-Optic & Satellite Arcs
    const arcPairs: [[number, number], [number, number], number][] = [
      [[14, -145], [40.7, -74], 0x22d3ee],
      [[40.7, -74], [48.8, 2.3], 0x38bdf8],
      [[48.8, 2.3], [5.2, -52.8], 0xfbbf24],
      [[40.7, -74], [35.6, 139.7], 0x67e8f9],
    ];
    arcPairs.forEach(([a, b, hex]) => {
      const p0 = latLonToVec3(a[0], a[1], R + 0.03);
      const p2 = latLonToVec3(b[0], b[1], R + 0.03);
      const mid = p0.clone().add(p2).multiplyScalar(0.5).normalize().multiplyScalar(R + 1.15);
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
      const pts = curve.getPoints(32);
      const geo = track(new THREE.BufferGeometry().setFromPoints(pts));
      const mat = track(
        new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.72 })
      );
      earthPivot.add(new THREE.Line(geo, mat));
    });

    // 3. Interactive 3D Surface Markers
    const interactiveHits: THREE.Object3D[] = [];
    const pulseOrbs: THREE.Mesh[] = [];

    const hitGeo = track(new THREE.SphereGeometry(1.15, 12, 10));
    const hitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
    const ringGeo = track(new THREE.TorusGeometry(0.45, 0.045, 8, 24));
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
        anchor.add(tower);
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

      // Vertical floating billboard plaque
      const pTex = track(createPlaqueTexture('PORTAL 3D', m.label, m.subtitle, m.accent, true));
      const pGeo = track(new THREE.PlaneGeometry(1.55, 0.78));
      const pMat = track(
        new THREE.MeshBasicMaterial({ map: pTex, transparent: true, side: THREE.DoubleSide })
      );
      const plaque = new THREE.Mesh(pGeo, pMat);
      plaque.position.set(0, 1.38, 0);
      plaque.userData.earthTarget = m.id;
      anchor.add(plaque);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.y = 0.75;
      hit.userData.earthTarget = m.id;
      anchor.add(hit);

      interactiveHits.push(hit, plaque);
      earthPivot.add(anchor);
    });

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
          r.zoom = THREE.MathUtils.clamp(pinchStartZoom * ratio, 7.2, 17.0);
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
        r.zoom = THREE.MathUtils.clamp(r.zoom - 4.5 * dt, 7.2, 17.0);
      }
      if (r.keys.has('Minus') || r.keys.has('NumpadSubtract')) {
        r.zoom = THREE.MathUtils.clamp(r.zoom + 4.5 * dt, 7.2, 17.0);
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
      cloudMesh.rotation.y = elapsed * 0.018;
      const moonAngle = elapsed * 0.055 + 2.35;
      moonMesh.position.set(Math.cos(moonAngle) * 19.2, Math.sin(moonAngle * 0.7) * 3.4, Math.sin(moonAngle) * 19.2);
      moonMesh.rotation.y = -moonAngle;
      satellites.forEach((sat) => {
        const a = elapsed * sat.speed + sat.phase;
        const sx = Math.cos(a) * sat.radius;
        const sz = Math.sin(a) * sat.radius;
        sat.group.position.set(sx, Math.sin(a) * sat.radius * Math.sin(sat.inc), sz * Math.cos(sat.inc));
        sat.group.lookAt(0, 0, 0);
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
        className="relative h-[min(74dvh,760px)] min-h-[380px] sm:h-[min(86vh,780px)] sm:min-h-[540px] w-full overflow-hidden rounded-xl border-2 border-teal-700/60 bg-[#030712] shadow-2xl touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div
          ref={mountRef}
          className={`h-full w-full ${
            hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
          }`}
        />

        {/* Minimal Top-Left Hover Spec */}
        {hoveredMarker && (
          <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[calc(100%-68px)] rounded-lg border border-teal-500/45 bg-[#07161b]/92 px-3.5 py-2 text-xs text-teal-50">
            <div className="font-bold text-teal-300">{hoveredMarker.label}</div>
            <div className="mt-0.5 text-teal-100/80">{hoveredMarker.subtitle} · Toucher pour partir</div>
          </div>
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
