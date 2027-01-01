import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Globe,
  Lock,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { levelKey, MODULES_BY_ID } from '../../data/modules';
import { getRequiredWorldName, isWorldUnlocked, WORLDS_BY_ID } from '../../data/worlds';
import {
  attachStudioEnvironment,
  createPlaqueTexture,
  createRoadTexture,
  createSkyscraperFacadeTexture,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { createRealisticVehicleLibrary, type VehicleKind } from '../../utils/realisticVehicles';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';

import {
  buildNycSubwayStation,
  getNycSubwayFloorY,
  NYC_SUBWAY_CENTER_Z,
  NYC_SUBWAY_STAIR_START_X,
  NYC_SUBWAY_TRAIN_HOME_X,
  SUBWAY_BOARD_ID,
  SUBWAY_DESCEND_ID,
} from './scenes/nycSubwayStation';

const RETURN_EARTH_ID = '__return_earth__';

const NY_BUILDING_MODULES = [
  {
    worldId: 'cite-telephonie',
    code: 'CUCM · Tour Midtown',
    label: 'Téléphonie : bases',
    buildingSide: -1,
    buildingZ: -12,
    plaqueFacing: Math.PI / 2,
    accent: '#38bdf8',
    focusPos: { x: -2.5, z: -10, yaw: Math.PI / 2 - 0.15 },
  },
  {
    worldId: 'telephonie-avance',
    code: 'CUBE & Routage · Spire Est',
    label: 'Téléphonie : avancé',
    buildingSide: 1,
    buildingZ: -12,
    plaqueFacing: -Math.PI / 2,
    accent: '#f97316',
    focusPos: { x: 2.5, z: -10, yaw: -Math.PI / 2 + 0.15 },
  },
  {
    worldId: 'labo-telephonie',
    code: 'Atelier VoIP · Avenue Ouest',
    label: 'Labo Téléphonie',
    buildingSide: -1,
    buildingZ: -26,
    plaqueFacing: Math.PI / 2,
    accent: '#fbbf24',
    focusPos: { x: -2.5, z: -24, yaw: Math.PI / 2 - 0.15 },
  },
  {
    worldId: 'sommets-sip',
    code: 'Observatoire SIP · Aléatoire',
    label: 'Zone aléatoire',
    buildingSide: 1,
    buildingZ: -26,
    plaqueFacing: -Math.PI / 2,
    accent: '#2dd4bf',
    focusPos: { x: 2.5, z: -24, yaw: -Math.PI / 2 + 0.15 },
  },
  {
    worldId: 'salle-incidents',
    code: 'Centre NOC · Avenue Ouest',
    label: 'Salle des incidents',
    buildingSide: -1,
    buildingZ: -38,
    plaqueFacing: Math.PI / 2,
    accent: '#f87171',
    focusPos: { x: -2.5, z: -36, yaw: Math.PI / 2 - 0.15 },
  },
] as const;

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _dragonPos = new THREE.Vector3();
const _dragonNext = new THREE.Vector3();
const _dragonDir = new THREE.Vector3();
const _dragonSide = new THREE.Vector3();
const _skyStreet = new THREE.Color(0x0b162c);
const _skySubway = new THREE.Color(0x161b22);
const _skyTunnel = new THREE.Color(0x020306);
const _fogStreet = new THREE.Color(0x0f1f3d);

export function NewYorkCity3D() {
  const { player, openWorld, navigatePlanet, quip, sayPing, openGlossary, setView } = useQuest();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [hoveredWorldId, setHoveredWorldId] = useState<string | null>(null);
  const [dockOpen, setDockOpen] = useState(false);
  const [subwayRiding, setSubwayRiding] = useState(false);
  const [subwayFadeBlack, setSubwayFadeBlack] = useState(false);
  const [inSubwayUi, setInSubwayUi] = useState(false);
  const [nearbySubwayAction, setNearbySubwayAction] = useState<'descend' | 'board' | 'exit_up' | null>(null);

  const playerDoneRef = useRef(player.done);
  const playerBadgesRef = useRef(player.badges);
  playerDoneRef.current = player.done;
  playerBadgesRef.current = player.badges;

  const actionsRef = useRef({ openWorld, navigatePlanet, quip, sayPing });
  actionsRef.current = { openWorld, navigatePlanet, quip, sayPing };

  const navRef = useRef({
    posX: 0,
    posZ: 4,
    yaw: 0,
    pitch: 0.04,
    targetPos: null as { x: number; z: number; yaw: number } | null,
    dragging: false,
    lastX: 0,
    lastY: 0,
    keys: new Set<string>(),
    stepPhase: 0,
    inSubway: false,
    subwayBoarded: false,
    subwayRiding: false,
    subwayRideT: 0,
    trainOffsetX: 0,
    subwayTunnelPinged: false,
    subwayFadeStarted: false,
    subwayExitTriggered: false,
  });

  const triggerSubwayRef = useRef<(kind: 'descend' | 'board' | 'exit_up') => void>(() => {});
  triggerSubwayRef.current = (kind) => {
    const c = navRef.current;
    if (kind === 'descend') {
      if (c.subwayRiding) return;
      c.targetPos = null;
      c.inSubway = true;
      c.posX = NYC_SUBWAY_STAIR_START_X + 0.85;
      c.posZ = NYC_SUBWAY_CENTER_Z;
      c.yaw = -Math.PI / 2;
      c.pitch = -0.24;
      setInSubwayUi(true);
      actionsRef.current.sayPing(
        '🚇 Tu descends dans la station Times Sq – 42 St ! Avance sur le quai et monte dans la rame Express (E) pour rentrer sur Terre.'
      );
      return;
    }
    if (kind === 'exit_up') {
      if (c.subwayRiding) return;
      c.targetPos = null;
      c.inSubway = false;
      c.posX = 4.9;
      c.posZ = NYC_SUBWAY_CENTER_Z;
      c.yaw = Math.PI * 0.45;
      c.pitch = 0.04;
      setInSubwayUi(false);
      actionsRef.current.sayPing('🗽 Tu remontes sur la 5e Avenue à Manhattan.');
      return;
    }
    if (kind === 'board') {
      if (c.subwayBoarded) return;
      c.targetPos = null;
      c.subwayBoarded = true;
      c.subwayRiding = true;
      c.inSubway = true;
      c.subwayRideT = 0;
      c.yaw = -Math.PI / 2;
      c.pitch = 0.02;
      setInSubwayUi(true);
      setSubwayRiding(true);
      actionsRef.current.sayPing(
        '🚇 Tu montes à bord de la rame NYC Express (E) ! Les portes se referment avant le départ dans le tunnel...'
      );
    }
  };

  useEffect(() => {
    actionsRef.current.sayPing(
      'New York 3D 🗽 : explore la 5th Avenue et les rues adjacentes (42nd St & 57th St), clique sur les façades, ou descends par le métro SUBWAY à droite.'
    );
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b162c);
    scene.fog = new THREE.FogExp2(0x0f1f3d, 0.0082);
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      64,
      (container.clientWidth || 800) / (container.clientHeight || 500),
      0.1,
      260
    );
    camera.rotation.order = 'YXZ';
    camera.position.set(0, 1.75, 4);

    // Twilight Manhattan Lighting
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.95);
    scene.add(hemi);

    const sunsetKey = new THREE.DirectionalLight(0xfde68a, 1.8);
    sunsetKey.position.set(22, 36, 18);
    if (!isSoftwareGl) {
      sunsetKey.castShadow = true;
      sunsetKey.shadow.mapSize.set(2048, 2048);
      sunsetKey.shadow.camera.left = -36;
      sunsetKey.shadow.camera.right = 36;
      sunsetKey.shadow.camera.top = 36;
      sunsetKey.shadow.camera.bottom = -36;
      sunsetKey.shadow.bias = -0.0005;
    }
    scene.add(sunsetKey);

    const disposables: { dispose: () => void }[] = [envTex];
    const interactiveTargets: THREE.Object3D[] = [];

    // 1. Asphalt Avenue, Granite Curbs, Flagstone Sidewalks, Crosswalks & Grates (strict Y separation)
    const roadTex = createRoadTexture(maxAniso);
    roadTex.repeat.set(1, 2.2);
    disposables.push(roadTex);
    const roadGeo = new THREE.PlaneGeometry(12, 160);
    roadGeo.rotateX(-Math.PI / 2);
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.78,
      metalness: 0.14,
    });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.position.z = -10; // spans z = -90..+70 (ends cleanly before N/S terminal skyscrapers)
    road.receiveShadow = true;
    scene.add(road);
    disposables.push(roadGeo, roadMat);

    // Procedural NYC concrete flagstone sidewalk texture with expansion joints & subtle weathering
    const swCanvas = document.createElement('canvas');
    swCanvas.width = 256;
    swCanvas.height = 256;
    const swCtx = swCanvas.getContext('2d')!;
    swCtx.fillStyle = '#5c6673';
    swCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
      const gx = (i * 53) % 256;
      const gy = (i * 97) % 256;
      swCtx.fillStyle = i % 3 === 0 ? 'rgba(30,41,59,0.22)' : i % 3 === 1 ? 'rgba(148,163,184,0.16)' : 'rgba(71,85,105,0.25)';
      swCtx.fillRect(gx, gy, 4 + (i % 5), 4 + (i % 4));
    }
    swCtx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    swCtx.lineWidth = 3;
    for (let g = 0; g <= 256; g += 64) {
      swCtx.beginPath();
      swCtx.moveTo(g, 0);
      swCtx.lineTo(g, 256);
      swCtx.moveTo(0, g);
      swCtx.lineTo(256, g);
      swCtx.stroke();
    }
    const sidewalkTex = new THREE.CanvasTexture(swCanvas);
    sidewalkTex.colorSpace = THREE.SRGBColorSpace;
    sidewalkTex.wrapS = sidewalkTex.wrapT = THREE.RepeatWrapping;
    sidewalkTex.repeat.set(3, 48);
    sidewalkTex.anisotropy = maxAniso;
    const sidewalkMat = new THREE.MeshStandardMaterial({
      map: sidewalkTex,
      roughness: 0.88,
      metalness: 0.05,
    });

    // Helper to add a clean notched sidewalk segment
    const addSidewalkSlab = (cx: number, w: number, zMin: number, zMax: number) => {
      const len = zMax - zMin;
      const g = new THREE.BoxGeometry(w, 0.22, len);
      const m = new THREE.Mesh(g, sidewalkMat);
      m.position.set(cx, 0.11, (zMin + zMax) * 0.5);
      m.receiveShadow = true;
      disposables.push(g);
      scene.add(m);
    };
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72, metalness: 0.08 });
    const addCurbSeg = (cx: number, zMin: number, zMax: number) => {
      const g = new THREE.BoxGeometry(0.26, 0.24, zMax - zMin);
      const m = new THREE.Mesh(g, curbMat);
      m.position.set(cx, 0.12, (zMin + zMax) * 0.5);
      m.receiveShadow = true;
      disposables.push(g);
      scene.add(m);
    };

    // West sidewalk & curb notched open at 42nd St (z = 11..21) and 57th St (z = -57..-47)
    addSidewalkSlab(-11, 10, -88, -57);
    addSidewalkSlab(-11, 10, -47, 11);
    addSidewalkSlab(-11, 10, 21, 68);
    addCurbSeg(-6.02, -88, -57);
    addCurbSeg(-6.02, -47, 11);
    addCurbSeg(-6.02, 21, 68);

    // East sidewalk & curb notched around subway stairwell (z = -6.25..-3.75), 42nd St (11..21) & 57th St (-57..-47)
    addSidewalkSlab(11, 10, -88, -57);
    addSidewalkSlab(11, 10, -47, -6.25);
    addSidewalkSlab(11, 10, -3.75, 11);
    addSidewalkSlab(11, 10, 21, 68);
    const rSwCurbGeo = new THREE.BoxGeometry(0.45, 0.22, 2.5);
    const rSwBackGeo = new THREE.BoxGeometry(0.95, 0.22, 2.5);
    const rSwCurb = new THREE.Mesh(rSwCurbGeo, sidewalkMat);
    rSwCurb.position.set(6.225, 0.11, -5.0);
    rSwCurb.receiveShadow = true;
    const rSwBack = new THREE.Mesh(rSwBackGeo, sidewalkMat);
    rSwBack.position.set(15.525, 0.11, -5.0);
    rSwBack.receiveShadow = true;
    disposables.push(rSwCurbGeo, rSwBackGeo);
    scene.add(rSwCurb, rSwBack);
    addCurbSeg(6.02, -88, -57);
    addCurbSeg(6.02, -47, 11);
    addCurbSeg(6.02, 21, 68);

    // Adjacent East-West Cross-Streets: 42nd Street (z = 16) & 57th Street (z = -52)
    const crossRoadTex = createRoadTexture(maxAniso);
    crossRoadTex.repeat.set(1, 3.2);
    crossRoadTex.rotation = Math.PI / 2;
    crossRoadTex.center.set(0.5, 0.5);
    const crossRoadMat = new THREE.MeshStandardMaterial({
      map: crossRoadTex,
      roughness: 0.78,
      metalness: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const crossRoadGeo = new THREE.PlaneGeometry(148, 10);
    crossRoadGeo.rotateX(-Math.PI / 2);
    // Start outside x=±16 so cross-street sidewalks abut 5th Ave sidewalks with zero Z-fighting
    const crossSwGeo = new THREE.BoxGeometry(58, 0.22, 3.2);
    const crossCurbGeo = new THREE.BoxGeometry(58, 0.24, 0.26);
    const crossStripeGeo = new THREE.PlaneGeometry(2.6, 0.55);
    crossStripeGeo.rotateX(-Math.PI / 2);
    const crossStripeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.8,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    disposables.push(crossRoadTex, crossRoadMat, crossRoadGeo, crossSwGeo, crossCurbGeo, crossStripeGeo, crossStripeMat);

    // Helper for iconic green Midtown NYC street sign plaques
    const buildStreetSign = (label: string, x: number, z: number, rotY: number) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 64;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#065f46';
      ctx.fillRect(0, 0, 256, 64);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 248, 56);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 30px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 128, 34);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity: 0.28,
        side: THREE.DoubleSide,
      });
      const poleG = new THREE.CylinderGeometry(0.055, 0.065, 3.4, 8);
      const signG = new THREE.BoxGeometry(1.5, 0.36, 0.05);
      const poleM = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.42 });
      const grp = new THREE.Group();
      grp.position.set(x, 0.22, z);
      const p = new THREE.Mesh(poleG, poleM);
      p.position.y = 1.7;
      const s = new THREE.Mesh(signG, mat);
      s.position.y = 3.25;
      s.rotation.y = rotY;
      grp.add(p, s);
      scene.add(grp);
      disposables.push(tex, mat, poleG, signG, poleM);
    };

    const crossStreetDefs = [
      { cz: 16, westLabel: 'W 42 ST', eastLabel: 'E 42 ST' },
      { cz: -52, westLabel: 'W 57 ST', eastLabel: 'E 57 ST' },
    ];
    crossStreetDefs.forEach(({ cz, westLabel, eastLabel }) => {
      const cRoad = new THREE.Mesh(crossRoadGeo, crossRoadMat);
      cRoad.position.set(0, 0.008, cz);
      cRoad.receiveShadow = true;
      scene.add(cRoad);

      // North & South sidewalks flanking West (x = -36, -56..-16) and East (x = +36, 16..56) arms
      [-36, 36].forEach((sx) => {
        [-6.6, 6.6].forEach((szOff) => {
          const sw = new THREE.Mesh(crossSwGeo, sidewalkMat);
          sw.position.set(sx, 0.11, cz + szOff);
          sw.receiveShadow = true;
          scene.add(sw);
          const cb = new THREE.Mesh(crossCurbGeo, curbMat);
          cb.position.set(sx, 0.12, cz + (szOff > 0 ? 5.02 : -5.02));
          cb.receiveShadow = true;
          scene.add(cb);
        });
      });

      // Zebra crosswalks framing all 4 sides of the intersection
      [-7.4, 7.4].forEach((cx) => {
        for (let zOff = -4.2; zOff <= 4.3; zOff += 1.15) {
          const st = new THREE.Mesh(crossStripeGeo, crossStripeMat);
          st.position.set(cx, 0.02, cz + zOff);
          scene.add(st);
        }
      });

      // Classic green street signs at the 4 corners
      buildStreetSign(westLabel, -6.5, cz - 5.4, Math.PI / 2);
      buildStreetSign(eastLabel, 6.5, cz - 5.4, Math.PI / 2);
      buildStreetSign(westLabel, -6.5, cz + 5.4, 0);
      buildStreetSign(eastLabel, 6.5, cz + 5.4, 0);
    });

    const curbGeo = new THREE.BoxGeometry(0.26, 0.24, 0.26); // kept for disposables reference

    // Crisp zebra crosswalks, stop bars & steel manholes along the avenue
    const stripeGeo = new THREE.PlaneGeometry(0.55, 2.8);
    stripeGeo.rotateX(-Math.PI / 2);
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.8,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const stopBarGeo = new THREE.PlaneGeometry(4.8, 0.38);
    stopBarGeo.rotateX(-Math.PI / 2);
    const manholeGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.02, 16);
    const manholeMat = new THREE.MeshStandardMaterial({
      color: 0x2a2f38,
      metalness: 0.75,
      roughness: 0.48,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    [2, -12, -26, -38].forEach((cz, idx) => {
      for (let s = -4.6; s <= 4.7; s += 1.15) {
        const stripe = new THREE.Mesh(stripeGeo, stripeMat);
        stripe.position.set(s, 0.015, cz + 5.6);
        scene.add(stripe);
      }
      const stopL = new THREE.Mesh(stopBarGeo, stripeMat);
      stopL.position.set(-2.9, 0.015, cz + 8.1);
      const stopR = new THREE.Mesh(stopBarGeo, stripeMat);
      stopR.position.set(2.9, 0.015, cz + 3.1);
      scene.add(stopL, stopR);
      const mh = new THREE.Mesh(manholeGeo, manholeMat);
      mh.position.set(idx % 2 === 0 ? -1.1 : 1.4, 0.01, cz + 1.2);
      scene.add(mh);
    });

    // Sidewalk subway ventilation grates
    const grateCanvas = document.createElement('canvas');
    grateCanvas.width = 128;
    grateCanvas.height = 64;
    const grCtx = grateCanvas.getContext('2d')!;
    grCtx.fillStyle = '#334155';
    grCtx.fillRect(0, 0, 128, 64);
    grCtx.fillStyle = '#090d14';
    for (let x = 6; x < 122; x += 10) {
      grCtx.fillRect(x, 6, 5, 52);
    }
    const grateTex = new THREE.CanvasTexture(grateCanvas);
    grateTex.colorSpace = THREE.SRGBColorSpace;
    const grateGeo = new THREE.PlaneGeometry(1.4, 3.2);
    grateGeo.rotateX(-Math.PI / 2);
    const grateMat = new THREE.MeshStandardMaterial({
      map: grateTex,
      metalness: 0.72,
      roughness: 0.52,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    [-18, 7.2, -32].forEach((gz, gi) => {
      const grate = new THREE.Mesh(grateGeo, grateMat);
      grate.position.set(gi % 2 === 0 ? -7.2 : 7.2, 0.228, gz);
      scene.add(grate);
    });

    // Subtle twilight starfield dome high above Manhattan
    const starCount = 420;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const ang = (i * 2.399963) % (Math.PI * 2);
      const elev = 0.28 + ((i * 0.618) % 0.68);
      const rad = 185 + (i % 5) * 10;
      starPos[i * 3] = Math.cos(ang) * Math.cos(elev) * rad;
      starPos[i * 3 + 1] = Math.sin(elev) * rad;
      starPos[i * 3 + 2] = -10 + Math.sin(ang) * Math.cos(elev) * rad;
    }
    const skyStarGeo = new THREE.BufferGeometry();
    skyStarGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const skyStarMat = new THREE.PointsMaterial({ color: 0xe2e8f0, size: 1.05, transparent: true, opacity: 0.62 });
    scene.add(new THREE.Points(skyStarGeo, skyStarMat));

    disposables.push(
      sidewalkTex, sidewalkMat, curbMat,
      stripeGeo, stripeMat, stopBarGeo, manholeGeo, manholeMat,
      grateTex, grateGeo, grateMat, skyStarGeo, skyStarMat
    );

    // 2. Manhattan Skyscrapers along both sides of Fifth Ave + open corridors at 42nd St (16) & 57th St (-52)
    const facadeColors = ['#1e293b', '#27303f', '#1c2433', '#2d3748', '#252f42'];
    const zPositions = [58, 44, 30, 2, -12, -26, -38, -66, -80];
    const waterTankWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    const waterTankLegGeo = new THREE.CylinderGeometry(0.14, 0.14, 1.3, 6);
    const waterTankBodyGeo = new THREE.CylinderGeometry(1.1, 1.1, 1.8, 12);
    const waterTankConeGeo = new THREE.ConeGeometry(1.2, 0.9, 12);
    const aviationRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const aviationBeacons: THREE.Mesh[] = [];

    // Shared architectural storefront, cornice, fire escape & blade-sign assets
    const buildStorefrontMat = (tint: string, label: string, accent: string) => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 192;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#18202c';
      ctx.fillRect(0, 0, 256, 192);
      // Lit warm display window panes
      const grad = ctx.createLinearGradient(0, 56, 0, 184);
      grad.addColorStop(0, tint);
      grad.addColorStop(1, '#3b2c1d');
      ctx.fillStyle = grad;
      ctx.fillRect(14, 58, 108, 122);
      ctx.fillRect(134, 58, 108, 122);
      // Subtle interior display silhouettes
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.fillRect(32, 130, 28, 50);
      ctx.fillRect(72, 118, 22, 62);
      ctx.fillRect(156, 124, 34, 56);
      ctx.fillRect(202, 138, 18, 42);
      // Mullion frames
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5;
      ctx.strokeRect(14, 58, 108, 122);
      ctx.strokeRect(134, 58, 108, 122);
      // Classy transom fascia sign
      ctx.fillStyle = '#0b1220';
      ctx.fillRect(10, 14, 236, 34);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 14, 236, 34);
      ctx.fillStyle = accent;
      ctx.font = 'bold 20px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 128, 31);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.42,
        roughness: 0.25,
        metalness: 0.2,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      disposables.push(tex, mat);
      return mat;
    };
    const storefrontMats = [
      buildStorefrontMat('#f6d39c', 'DELI · COFFEE', '#fbbf24'),
      buildStorefrontMat('#d8ecff', 'MIDTOWN BOOKS', '#7dd3fc'),
      buildStorefrontMat('#ffd9b3', 'BISTRO 5TH', '#f59e0b'),
      buildStorefrontMat('#dbeafe', 'OPTICAL · NYC', '#38bdf8'),
    ];
    const storefrontWinGeo = new THREE.PlaneGeometry(3.2, 2.75);
    const corniceGeo = new THREE.BoxGeometry(10.1, 0.36, 12.1);
    const corniceMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.35 });
    const fireEscapeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.78 });
    const fireBalconyGeo = new THREE.BoxGeometry(0.85, 0.1, 3.1);
    const fireRailGeo = new THREE.BoxGeometry(0.06, 0.72, 3.1);
    const fireLadderGeo = new THREE.BoxGeometry(0.08, 4.5, 0.42);
    const bladeSignGeo = new THREE.BoxGeometry(0.95, 2.6, 0.2);
    const bladeSignMats = [
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0xf43f5e, emissiveIntensity: 0.65, roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.65, roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0xfbbf24, emissiveIntensity: 0.65, roughness: 0.3 }),
    ];
    disposables.push(
      waterTankWoodMat, waterTankLegGeo, waterTankBodyGeo, waterTankConeGeo, aviationRedMat,
      storefrontWinGeo, corniceGeo, corniceMat, fireEscapeMat, fireBalconyGeo, fireRailGeo, fireLadderGeo,
      bladeSignGeo, ...bladeSignMats
    );

    zPositions.forEach((bz, rowIdx) => {
      [-1, 1].forEach((side) => {
        const bx = side * 13.5;
        const width = 9.5;
        const depth = 11.5;
        const height = 22 + ((rowIdx * 7 + (side > 0 ? 5 : 2)) % 22);

        const buildingGroup = new THREE.Group();
        buildingGroup.position.set(bx, 0, bz);

        const tex = createSkyscraperFacadeTexture(
          facadeColors[(rowIdx + (side > 0 ? 1 : 0)) % facadeColors.length],
          0.55,
          rowIdx * 3 + side,
          maxAniso
        );
        const towerGeo = new THREE.BoxGeometry(width, height, depth);
        const towerMat = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.42,
          metalness: 0.35,
        });
        const tower = new THREE.Mesh(towerGeo, towerMat);
        tower.position.y = height / 2;
        tower.castShadow = true;
        tower.receiveShadow = true;
        buildingGroup.add(tower);

        // Setback crown tier
        const crownGeo = new THREE.BoxGeometry(width * 0.68, 4.5, depth * 0.68);
        const crown = new THREE.Mesh(crownGeo, towerMat);
        crown.position.y = height + 2.25;
        buildingGroup.add(crown);

        // Spire + aviation red warning beacon
        const spireGeo = new THREE.CylinderGeometry(0.06, 0.18, 5, 6);
        const spireMat = new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          metalness: 0.85,
          roughness: 0.25,
        });
        const spire = new THREE.Mesh(spireGeo, spireMat);
        spire.position.y = height + 6.8;
        const spireTipGeo = new THREE.SphereGeometry(0.16, 8, 6);
        const spireTip = new THREE.Mesh(spireTipGeo, aviationRedMat);
        spireTip.position.y = height + 9.4;
        buildingGroup.add(spire, spireTip);
        aviationBeacons.push(spireTip);

        // Granite ground-floor lobby facade + illuminated glass storefront bays
        const lobbyGeo = new THREE.BoxGeometry(width + 0.15, 4.4, depth + 0.15);
        const lobbyMat = new THREE.MeshStandardMaterial({
          color: 0x1e2530,
          roughness: 0.52,
          metalness: 0.28,
        });
        const lobby = new THREE.Mesh(lobbyGeo, lobbyMat);
        lobby.position.y = 2.2;
        buildingGroup.add(lobby);

        // Illuminated storefront window strip along avenue-facing flank (keeps center clear for plaques)
        const sfMat = storefrontMats[(rowIdx + (side > 0 ? 1 : 0)) % storefrontMats.length];
        [-3.4, 3.4].forEach((wz) => {
          const sf = new THREE.Mesh(storefrontWinGeo, sfMat);
          sf.position.set(-side * (width / 2 + 0.09), 1.9, wz);
          sf.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          buildingGroup.add(sf);
        });

        // Subtle cornice trim separating lobby from tower shaft
        const cornice = new THREE.Mesh(corniceGeo, corniceMat);
        cornice.position.y = 4.5;
        buildingGroup.add(cornice);

        // Cast-iron NYC fire escapes on alternating non-module towers
        if (rowIdx % 2 === 0 && !NY_BUILDING_MODULES.some((m) => m.buildingSide === side && m.buildingZ === bz)) {
          for (let fl = 0; fl < 3; fl++) {
            const fy = 7.2 + fl * 4.2;
            const bal = new THREE.Mesh(fireBalconyGeo, fireEscapeMat);
            bal.position.set(-side * (width / 2 + 0.45), fy, 2.2);
            const rail = new THREE.Mesh(fireRailGeo, fireEscapeMat);
            rail.position.set(-side * (width / 2 + 0.85), fy + 0.38, 2.2);
            buildingGroup.add(bal, rail);
            if (fl < 2) {
              const ladder = new THREE.Mesh(fireLadderGeo, fireEscapeMat);
              ladder.position.set(-side * (width / 2 + 0.55), fy + 2.1, 2.2);
              ladder.rotation.x = fl % 2 === 0 ? 0.38 : -0.38;
              buildingGroup.add(ladder);
            }
          }
          // Vertical Midtown blade sign on avenue flank
          const bladeMat = bladeSignMats[(rowIdx + (side > 0 ? 2 : 0)) % bladeSignMats.length];
          const blade = new THREE.Mesh(bladeSignGeo, bladeMat);
          blade.position.set(-side * (width / 2 + 0.62), 6.2, -3.2);
          buildingGroup.add(blade);
        }

        // Warm glass entrance awning facing the street
        const awningGeo = new THREE.BoxGeometry(1.15, 0.22, 4.1);
        const awningMat = new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.3,
          metalness: 0.72,
          roughness: 0.28,
        });
        const awning = new THREE.Mesh(awningGeo, awningMat);
        awning.position.set(-side * (width / 2 + 0.62), 3.35, 0);
        buildingGroup.add(awning);

        disposables.push(tex, towerGeo, towerMat, crownGeo, spireGeo, spireMat, spireTipGeo, lobbyGeo, lobbyMat, awningGeo, awningMat);

        // Discreet Telephony Module Architectural Plaque if this building hosts one
        const moduleSpec = NY_BUILDING_MODULES.find(
          (m) => m.buildingSide === side && m.buildingZ === bz
        );
        if (moduleSpec) {
          const world = WORLDS_BY_ID[moduleSpec.worldId];
          const unlocked = world ? isWorldUnlocked(world, playerDoneRef.current) : true;
          const mod = world?.moduleId ? MODULES_BY_ID[world.moduleId] : undefined;
          const doneLv = mod
            ? mod.lv.filter((_, li) => Boolean(playerDoneRef.current[levelKey(mod.id, li)])).length
            : 0;
          const subtitle = world?.advTech
            ? playerBadgesRef.current.includes(`adv${world.advTech}`)
              ? 'Expert validé'
              : 'Mission aléatoire'
            : `${doneLv}/${mod?.lv.length ?? 0} niveaux`;

          const plaqueTex = createPlaqueTexture(
            moduleSpec.code,
            moduleSpec.label,
            subtitle,
            moduleSpec.accent,
            unlocked
          );
          const plaqueGeo = new THREE.PlaneGeometry(3.1, 1.55);
          const plaqueMat = new THREE.MeshStandardMaterial({
            map: plaqueTex,
            emissiveMap: plaqueTex,
            emissive: new THREE.Color(0xffffff),
            emissiveIntensity: unlocked ? 0.35 : 0.15,
            roughness: 0.35,
            metalness: 0.4,
            polygonOffset: true,
            polygonOffsetFactor: -1,
          });
          const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
          plaque.position.set(-side * (width / 2 + 0.12), 2.15, 0);
          plaque.rotation.y = moduleSpec.plaqueFacing;
          plaque.userData.worldId = moduleSpec.worldId;
          buildingGroup.add(plaque);

          // Brushed brass frame around plaque
          const frameGeo = new THREE.BoxGeometry(0.08, 1.68, 3.24);
          const frameMat = new THREE.MeshStandardMaterial({
            color: unlocked ? 0xb45309 : 0x475569,
            metalness: 0.85,
            roughness: 0.28,
          });
          const frame = new THREE.Mesh(frameGeo, frameMat);
          frame.position.set(-side * (width / 2 + 0.08), 2.15, 0);
          frame.userData.worldId = moduleSpec.worldId;
          buildingGroup.add(frame);

          // Subtle lobby sconce light illuminating the facade plaque
          const sconce = new THREE.PointLight(unlocked ? moduleSpec.accent : '#64748b', 3.5, 9);
          sconce.position.set(-side * (width / 2 + 1.1), 3.1, 0);
          buildingGroup.add(sconce);

          interactiveTargets.push(plaque, frame);
          disposables.push(plaqueTex, plaqueGeo, plaqueMat, frameGeo, frameMat);
        } else if (rowIdx % 2 === 1) {
          // Classic NYC rooftop wooden water tower on alternating non-module towers
          const wt = new THREE.Group();
          wt.position.set(-side * 1.4, height + 4.5, 1.2);
          [
            [-0.6, -0.6],
            [0.6, -0.6],
            [-0.6, 0.6],
            [0.6, 0.6],
          ].forEach(([lx, lz]) => {
            const leg = new THREE.Mesh(waterTankLegGeo, spireMat);
            leg.position.set(lx, 0.65, lz);
            wt.add(leg);
          });
          const tank = new THREE.Mesh(waterTankBodyGeo, waterTankWoodMat);
          tank.position.y = 2.0;
          const roof = new THREE.Mesh(waterTankConeGeo, waterTankWoodMat);
          roof.position.y = 3.35;
          wt.add(tank, roof);
          buildingGroup.add(wt);
        }

        scene.add(buildingGroup);
      });
    });

    // 2b. Full 360° Manhattan Skyline Tiers (East, West, North, South & Outer Horizon Ring)
    const bgTierConfigs: { x: number; z: number; w: number; d: number; h: number; seed: number }[] = [
      // Clean street-facing skyscrapers lining BOTH sides of 42nd St (z=16, sidewalks 7.8..24.2)
      // South side of 42nd St (z <= 7.6):
      { x: -25.5, z: 1.5, w: 11.5, d: 11.5, h: 36, seed: 101 },
      { x: -38.5, z: 1.2, w: 11.5, d: 12.0, h: 46, seed: 102 },
      { x: -50.5, z: 1.5, w: 9.5, d: 11.5, h: 52, seed: 103 },
      { x: 25.5, z: 1.5, w: 11.5, d: 11.5, h: 40, seed: 104 },
      { x: 38.5, z: 1.2, w: 11.5, d: 12.0, h: 48, seed: 105 },
      { x: 50.5, z: 1.5, w: 9.5, d: 11.5, h: 44, seed: 106 },
      // North side of 42nd St (z >= 24.4):
      { x: -25.5, z: 30.8, w: 11.5, d: 12.0, h: 42, seed: 107 },
      { x: -38.5, z: 31.2, w: 11.5, d: 12.5, h: 54, seed: 108 },
      { x: -50.5, z: 30.8, w: 9.5, d: 12.0, h: 48, seed: 109 },
      { x: 25.5, z: 30.8, w: 11.5, d: 12.0, h: 38, seed: 110 },
      { x: 38.5, z: 31.2, w: 11.5, d: 12.5, h: 50, seed: 111 },
      { x: 50.5, z: 30.8, w: 9.5, d: 12.0, h: 46, seed: 112 },

      // Clean street-facing skyscrapers lining BOTH sides of 57th St (z=-52, sidewalks -60.2..-43.8)
      // South side of 57th St (z >= -43.6):
      { x: -25.5, z: -37.2, w: 11.5, d: 12.0, h: 44, seed: 113 },
      { x: -38.5, z: -36.8, w: 11.5, d: 12.5, h: 56, seed: 114 },
      { x: -50.5, z: -37.2, w: 9.5, d: 12.0, h: 48, seed: 115 },
      { x: 25.5, z: -37.2, w: 11.5, d: 12.0, h: 42, seed: 116 },
      { x: 38.5, z: -36.8, w: 11.5, d: 12.5, h: 52, seed: 117 },
      { x: 50.5, z: -37.2, w: 9.5, d: 12.0, h: 50, seed: 118 },
      // North side of 57th St (z <= -60.4):
      { x: -25.5, z: -66.8, w: 11.5, d: 12.0, h: 46, seed: 119 },
      { x: -38.5, z: -67.2, w: 11.5, d: 12.5, h: 58, seed: 120 },
      { x: -50.5, z: -66.8, w: 9.5, d: 12.0, h: 52, seed: 121 },
      { x: 25.5, z: -66.8, w: 11.5, d: 12.0, h: 40, seed: 122 },
      { x: 38.5, z: -67.2, w: 11.5, d: 12.5, h: 54, seed: 123 },
      { x: 50.5, z: -66.8, w: 9.5, d: 12.0, h: 48, seed: 124 },

      // Second & Third Manhattan background tiers filling mid-blocks strictly away from all roads/sidewalks
      ...([58, -14, -22, -84] as const).flatMap((tz, i) => [
        { x: -27, z: tz, w: 13, d: 12, h: 40 + ((i * 9) % 24), seed: i * 4 + 1 },
        { x: 27, z: tz, w: 13, d: 12, h: 42 + ((i * 7 + 5) % 24), seed: i * 4 + 2 },
        { x: -43, z: tz, w: 14, d: 13, h: 54 + ((i * 11) % 20), seed: i * 4 + 3 },
        { x: 43, z: tz, w: 14, d: 13, h: 56 + ((i * 13 + 3) % 20), seed: i * 4 + 4 },
      ]),
      // Flanking skyscrapers cleanly lining the outer ends of 42nd St (z=16) and 57th St (z=-52) — NEVER blocking the streets!
      { x: -63, z: 1.5, w: 12, d: 11.5, h: 66, seed: 30 },
      { x: -63, z: 30.8, w: 12, d: 12.0, h: 58, seed: 34 },
      { x: 63, z: 1.5, w: 12, d: 11.5, h: 62, seed: 31 },
      { x: 63, z: 30.8, w: 12, d: 12.0, h: 54, seed: 35 },
      { x: -63, z: -37.2, w: 12, d: 12.0, h: 68, seed: 32 },
      { x: -63, z: -66.8, w: 12, d: 12.0, h: 60, seed: 36 },
      { x: 63, z: -37.2, w: 12, d: 12.0, h: 64, seed: 33 },
      { x: 63, z: -66.8, w: 12, d: 12.0, h: 56, seed: 37 },
      // Iconic Northern Terminal Skyline cleanly beyond 5th Ave end (z = -90)
      { x: -16, z: -96, w: 13, d: 12, h: 64, seed: 40 },
      { x: -3.5, z: -98, w: 12, d: 12, h: 78, seed: 41 },
      { x: 9.5, z: -96, w: 13, d: 12, h: 72, seed: 42 },
      { x: 24, z: -98, w: 14, d: 13, h: 60, seed: 43 },
      { x: -30, z: -98, w: 14, d: 13, h: 58, seed: 44 },
      // Iconic Southern Terminal Skyline cleanly beyond 5th Ave end (z = +70)
      { x: -16, z: 76, w: 13, d: 12, h: 62, seed: 50 },
      { x: -3.5, z: 78, w: 12, d: 12, h: 76, seed: 51 },
      { x: 9.5, z: 76, w: 13, d: 12, h: 70, seed: 52 },
      { x: 24, z: 78, w: 14, d: 13, h: 58, seed: 53 },
      { x: -30, z: 78, w: 14, d: 13, h: 56, seed: 54 },
    ];

    // 360° Perimeter Ring of monumental skyline towers encircling Manhattan (skipping cross-street corridors!)
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2;
      const ringR = 104 + (i % 3) * 11;
      const rx = Math.cos(ang) * ringR;
      const rz = -10 + Math.sin(ang) * ringR;
      const rd = 15 + ((i + 1) % 4) * 2.5;
      if (Math.abs(rz - 16) < rd / 2 + 8 || Math.abs(rz + 52) < rd / 2 + 8) continue;
      bgTierConfigs.push({
        x: rx,
        z: rz,
        w: 15 + (i % 4) * 2.5,
        d: rd,
        h: 48 + ((i * 13) % 38),
        seed: 60 + i,
      });
    }

    // Pool 8 skyscraper facade materials so hundreds of surrounding towers render ultra-fast
    const bgTowerMaterials = Array.from({ length: 8 }, (_, idx) => {
      const bgTex = createSkyscraperFacadeTexture(
        facadeColors[idx % facadeColors.length],
        0.58,
        10 + idx * 7,
        maxAniso
      );
      const bgMat = new THREE.MeshStandardMaterial({ map: bgTex, roughness: 0.45, metalness: 0.35 });
      disposables.push(bgTex, bgMat);
      return bgMat;
    });
    const bgSpireMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
    disposables.push(bgSpireMat);

    bgTierConfigs.forEach((b, idx) => {
      const mat = bgTowerMaterials[(idx + b.seed) % bgTowerMaterials.length];
      const bgGeo = new THREE.BoxGeometry(b.w, b.h, b.d);
      const mesh = new THREE.Mesh(bgGeo, mat);
      mesh.position.set(b.x, b.h / 2, b.z);
      scene.add(mesh);

      const topTierGeo = new THREE.BoxGeometry(b.w * 0.62, 6, b.d * 0.62);
      const topTier = new THREE.Mesh(topTierGeo, mat);
      topTier.position.set(b.x, b.h + 3, b.z);
      scene.add(topTier);

      const tallSpireGeo = new THREE.CylinderGeometry(0.08, 0.28, 9, 6);
      const tallSpire = new THREE.Mesh(tallSpireGeo, bgSpireMat);
      tallSpire.position.set(b.x, b.h + 10.5, b.z);
      scene.add(tallSpire);

      disposables.push(bgGeo, topTierGeo, tallSpireGeo);
    });

    // 2c. Playable NYC Subway Station (street kiosk + tiled stairs + underground platform + Express Train to Earth)
    const subwayAssets = buildNycSubwayStation(disposables, maxAniso);
    scene.add(subwayAssets.kioskGroup, subwayAssets.stationGroup);
    interactiveTargets.push(...subwayAssets.interactiveMeshes);

    // 3. Cobra-Head Manhattan Streetlamps, Traffic Signals, Subway Kiosk, Street Trees & Urban Props
    const poleGeo = new THREE.CylinderGeometry(0.065, 0.125, 5.2, 10);
    const poleBaseGeo = new THREE.CylinderGeometry(0.18, 0.24, 0.52, 10);
    const lampArmGeo = new THREE.CylinderGeometry(0.042, 0.055, 1.55, 8);
    const luminaireGeo = new THREE.BoxGeometry(0.56, 0.12, 0.28);
    const lampLensGeo = new THREE.PlaneGeometry(0.46, 0.22);
    lampLensGeo.rotateX(Math.PI / 2);
    const poleMat = new THREE.MeshStandardMaterial({
      color: 0x16202a,
      metalness: 0.82,
      roughness: 0.34,
    });
    const globeMat = new THREE.MeshStandardMaterial({
      color: 0xfff7ed,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const poolCanvas = document.createElement('canvas');
    poolCanvas.width = 128;
    poolCanvas.height = 128;
    const pCtx = poolCanvas.getContext('2d')!;
    const pGrad = pCtx.createRadialGradient(64, 64, 4, 64, 64, 64);
    pGrad.addColorStop(0, 'rgba(254, 215, 130, 0.34)');
    pGrad.addColorStop(1, 'rgba(254, 215, 130, 0)');
    pCtx.fillStyle = pGrad;
    pCtx.fillRect(0, 0, 128, 128);
    const poolTex = new THREE.CanvasTexture(poolCanvas);
    poolTex.colorSpace = THREE.SRGBColorSpace;
    const poolGeo = new THREE.PlaneGeometry(6.8, 6.8);
    poolGeo.rotateX(-Math.PI / 2);
    const poolMat = new THREE.MeshBasicMaterial({
      map: poolTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    disposables.push(poleGeo, poleBaseGeo, lampArmGeo, luminaireGeo, lampLensGeo, poleMat, globeMat, poolTex, poolGeo, poolMat);

    [36, 25.4, 6.6, -6, -20, -34, -42.4].forEach((lz, i) => {
      [-1, 1].forEach((side) => {
        // Keep the East subway staircase entrance at z = -5.0 unobstructed
        const lampZ = side === 1 && lz === -6 ? -8.4 : lz;
        const lamp = new THREE.Group();
        lamp.position.set(side * 6.42, 0.22, lampZ);
        const base = new THREE.Mesh(poleBaseGeo, poleMat);
        base.position.y = 0.26;
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.y = 2.6;
        const arm = new THREE.Mesh(lampArmGeo, poleMat);
        arm.rotation.z = side * Math.PI * 0.44;
        arm.position.set(-side * 0.72, 5.25, 0);
        const head = new THREE.Mesh(luminaireGeo, poleMat);
        head.position.set(-side * 1.42, 5.38, 0);
        const lens = new THREE.Mesh(lampLensGeo, globeMat);
        lens.position.set(-side * 1.42, 5.31, 0);
        const pool = new THREE.Mesh(poolGeo, poolMat);
        pool.position.set(-side * 1.4, 0.015, 0);
        lamp.add(base, pole, arm, head, lens, pool);
        if (i % 2 === 1 && i < 6) {
          const light = new THREE.PointLight(0xfbbf24, 5.5, 16);
          light.position.set(-side * 1.4, 4.9, 0);
          lamp.add(light);
        }
        scene.add(lamp);
      });
    });

    // Cross-Street Cobra-Head Lamps lining 42nd St (z=16) and 57th St (z=-52)
    [16, -52].forEach((cz) => {
      [-42, -30, -18, 18, 30, 42].forEach((lx) => {
        [-1, 1].forEach((side) => {
          const cl = new THREE.Group();
          cl.position.set(lx, 0.22, cz + side * 5.6);
          const base = new THREE.Mesh(poleBaseGeo, poleMat);
          base.position.y = 0.26;
          const pole = new THREE.Mesh(poleGeo, poleMat);
          pole.position.y = 2.6;
          const arm = new THREE.Mesh(lampArmGeo, poleMat);
          arm.rotation.x = -side * Math.PI * 0.44;
          arm.position.set(0, 5.25, -side * 0.72);
          const lens = new THREE.Mesh(lampLensGeo, globeMat);
          lens.position.set(0, 5.31, -side * 1.42);
          cl.add(base, pole, arm, lens);
          scene.add(cl);
        });
      });
    });

    // NYC Traffic Signal Gantries at major intersections (z = -12, -38)
    const sigBoxGeo = new THREE.BoxGeometry(0.32, 0.92, 0.3);
    const sigLensGeo = new THREE.CircleGeometry(0.095, 10);
    const sigRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const sigAmbMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const sigGrnMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const sigYellowMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.55 });
    const sigArmGeo = new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8);
    sigArmGeo.rotateZ(Math.PI / 2);
    const walkBoxGeo = new THREE.BoxGeometry(0.34, 0.34, 0.24);
    const walkMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    disposables.push(sigBoxGeo, sigLensGeo, sigRedMat, sigAmbMat, sigGrnMat, sigYellowMat, sigArmGeo, walkBoxGeo, walkMat);

    const signalLightMats: { r: THREE.MeshBasicMaterial; g: THREE.MeshBasicMaterial }[] = [];
    [-12, -38].forEach((tz, idx) => {
      const rMat = sigRedMat.clone();
      const gMat = sigGrnMat.clone();
      disposables.push(rMat, gMat);
      signalLightMats.push({ r: rMat, g: gMat });
      [-1, 1].forEach((side) => {
        const g = new THREE.Group();
        g.position.set(side * 6.32, 0.22, tz + 3.8);
        const p = new THREE.Mesh(poleGeo, poleMat);
        p.scale.y = 1.05;
        p.position.y = 2.7;
        const arm = new THREE.Mesh(sigArmGeo, poleMat);
        arm.position.set(-side * 2.1, 5.25, 0);
        const box = new THREE.Mesh(sigBoxGeo, sigYellowMat);
        box.position.set(-side * 3.1, 4.88, 0);
        const rL = new THREE.Mesh(sigLensGeo, idx % 2 === 0 ? rMat : gMat);
        rL.position.set(-side * 3.1, 5.14, 0.16);
        const aL = new THREE.Mesh(sigLensGeo, sigAmbMat);
        aL.position.set(-side * 3.1, 4.88, 0.16);
        const gL = new THREE.Mesh(sigLensGeo, idx % 2 === 0 ? gMat : rMat);
        gL.position.set(-side * 3.1, 4.62, 0.16);
        const wBox = new THREE.Mesh(walkBoxGeo, poleMat);
        wBox.position.set(-side * 0.22, 2.7, 0);
        const wFace = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), walkMat);
        wFace.position.set(-side * 0.22, 2.7, 0.13);
        disposables.push(wFace.geometry);
        g.add(p, arm, box, rL, aL, gL, wBox, wFace);
        scene.add(g);
      });
    });

    // (Dummy West kiosk removed so the playable East subway station at z = -5.0 is unmistakable)

    // Classic Red Fire Hydrants, Steel Trash Bins, Wooden Benches, Glass Bus Shelter & Street Trees
    const hydrantMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.35 });
    const binMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.72 });
    const benchWoodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.78 });
    const busGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.34, roughness: 0.1, metalness: 0.2, depthWrite: false });
    const adCanvas = document.createElement('canvas');
    adCanvas.width = 128;
    adCanvas.height = 192;
    const adCtx = adCanvas.getContext('2d')!;
    const adG = adCtx.createLinearGradient(0, 0, 128, 192);
    adG.addColorStop(0, '#0ea5e9');
    adG.addColorStop(1, '#1e1b4b');
    adCtx.fillStyle = adG;
    adCtx.fillRect(0, 0, 128, 192);
    adCtx.fillStyle = '#f8fafc';
    adCtx.font = 'bold 20px Inter, Arial, sans-serif';
    adCtx.textAlign = 'center';
    adCtx.fillText('MANHATTAN', 64, 70);
    adCtx.fillStyle = '#fbbf24';
    adCtx.font = 'bold 16px Inter, Arial, sans-serif';
    adCtx.fillText('BROADWAY', 64, 102);
    adCtx.fillStyle = '#cbd5e1';
    adCtx.font = '14px Inter, Arial, sans-serif';
    adCtx.fillText('TONIGHT 8PM', 64, 134);
    const adTex = new THREE.CanvasTexture(adCanvas);
    adTex.colorSpace = THREE.SRGBColorSpace;
    const adMat = new THREE.MeshStandardMaterial({ map: adTex, emissiveMap: adTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.55 });
    const hydBodyGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.62, 10);
    const hydCapGeo = new THREE.SphereGeometry(0.125, 10, 8);
    const binGeo = new THREE.CylinderGeometry(0.24, 0.2, 0.68, 10);
    const benchSeatGeo = new THREE.BoxGeometry(1.6, 0.08, 0.48);
    const benchBackGeo = new THREE.BoxGeometry(1.6, 0.42, 0.08);
    const benchLegGeo = new THREE.BoxGeometry(0.08, 0.42, 0.46);
    disposables.push(
      hydrantMat, binMat, benchWoodMat, busGlassMat, adTex, adMat,
      hydBodyGeo, hydCapGeo, binGeo, benchSeatGeo, benchBackGeo, benchLegGeo
    );

    [26, 0, -18, -36].forEach((fz, idx) => {
      const side = idx % 2 === 0 ? -1 : 1;
      const hyd = new THREE.Group();
      hyd.position.set(side * 6.38, 0.22, fz);
      const hb = new THREE.Mesh(hydBodyGeo, hydrantMat);
      hb.position.y = 0.31;
      const hc = new THREE.Mesh(hydCapGeo, hydrantMat);
      hc.position.y = 0.62;
      hyd.add(hb, hc);
      scene.add(hyd);

      const bin = new THREE.Mesh(binGeo, binMat);
      bin.position.set(-side * 6.52, 0.56, fz + 2.2);
      scene.add(bin);

      // Wooden street bench tucked back near lobby edge
      const bench = new THREE.Group();
      bench.position.set(side * 8.65, 0.22, fz + 4.0);
      bench.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      const seat = new THREE.Mesh(benchSeatGeo, benchWoodMat);
      seat.position.y = 0.42;
      const back = new THREE.Mesh(benchBackGeo, benchWoodMat);
      back.position.set(0, 0.68, -0.22);
      back.rotation.x = -0.15;
      const l1 = new THREE.Mesh(benchLegGeo, binMat);
      l1.position.set(-0.62, 0.21, 0);
      const l2 = new THREE.Mesh(benchLegGeo, binMat);
      l2.position.set(0.62, 0.21, 0);
      bench.add(seat, back, l1, l2);
      scene.add(bench);
    });

    // Illuminated Glass Bus Shelter on East Sidewalk
    const shelter = new THREE.Group();
    shelter.position.set(6.75, 0.22, 1.5);
    const sRoof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 3.6), poleMat);
    sRoof.position.y = 2.42;
    const sBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.35, 3.4), busGlassMat);
    sBack.position.set(0.68, 1.2, 0);
    const sAd = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.75, 1.15), adMat);
    sAd.position.set(0.02, 1.25, -1.72);
    [-1.65, 1.65].forEach((sz) => {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), poleMat);
      sp.position.set(0.68, 1.2, sz);
      shelter.add(sp);
      disposables.push(sp.geometry);
    });
    const sBench = new THREE.Mesh(benchSeatGeo, poleMat);
    sBench.rotation.y = Math.PI / 2;
    sBench.position.set(0.38, 0.48, 0.1);
    shelter.add(sRoof, sBack, sAd, sBench);
    scene.add(shelter);
    disposables.push(sRoof.geometry, sBack.geometry, sAd.geometry);

    // Street Trees in iron sidewalk grates with textured bark & layered organic leaf cards
    const nyBarkCanvas = document.createElement('canvas');
    nyBarkCanvas.width = 128;
    nyBarkCanvas.height = 256;
    const nbCtx = nyBarkCanvas.getContext('2d')!;
    nbCtx.fillStyle = '#4e3b2d';
    nbCtx.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 260; i++) {
      nbCtx.fillStyle = i % 2 === 0 ? 'rgba(30,20,12,0.45)' : 'rgba(110,92,72,0.28)';
      nbCtx.fillRect((i * 29) % 128, (i * 59) % 256, 2 + (i % 3), 16 + (i % 24));
    }
    const nyBarkTex = new THREE.CanvasTexture(nyBarkCanvas);
    nyBarkTex.colorSpace = THREE.SRGBColorSpace;
    const nyLeafCanvas = document.createElement('canvas');
    nyLeafCanvas.width = 128;
    nyLeafCanvas.height = 128;
    const nlCtx = nyLeafCanvas.getContext('2d')!;
    nlCtx.clearRect(0, 0, 128, 128);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const d = 10 + ((i * 19) % 34);
      nlCtx.save();
      nlCtx.translate(64 + Math.cos(a) * d, 64 + Math.sin(a) * d);
      nlCtx.rotate(a);
      nlCtx.fillStyle = i % 3 === 0 ? '#5c8f3b' : i % 3 === 1 ? '#3b6d28' : '#739f42';
      nlCtx.beginPath();
      nlCtx.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2);
      nlCtx.fill();
      nlCtx.restore();
    }
    const nyLeafTex = new THREE.CanvasTexture(nyLeafCanvas);
    nyLeafTex.colorSpace = THREE.SRGBColorSpace;
    const nyTrunkMat = new THREE.MeshStandardMaterial({ map: nyBarkTex, roughness: 0.94 });
    const nyLeafMat = new THREE.MeshStandardMaterial({ map: nyLeafTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.8 });
    const nyTrunkGeo = new THREE.CylinderGeometry(0.11, 0.19, 3.6, 8);
    const nyGrateGeo = new THREE.BoxGeometry(1.45, 0.04, 1.45);
    const nyCardGeo = new THREE.PlaneGeometry(2.8, 2.8);
    disposables.push(nyBarkTex, nyLeafTex, nyTrunkMat, nyLeafMat, nyTrunkGeo, nyGrateGeo, nyCardGeo);

    [26, 34, -2, -16, -30, -38].forEach((tz, ti) => {
      const side = ti % 2 === 0 ? 1 : -1;
      const tg = new THREE.Group();
      tg.position.set(side * 6.95, 0.22, tz);
      const gr = new THREE.Mesh(nyGrateGeo, binMat);
      gr.position.y = 0.02;
      const tr = new THREE.Mesh(nyTrunkGeo, nyTrunkMat);
      tr.position.y = 1.8;
      tg.add(gr, tr);
      for (let c = 0; c < 4; c++) {
        const card = new THREE.Mesh(nyCardGeo, nyLeafMat);
        const ca = (c * Math.PI) / 2 + ti * 0.4;
        card.position.set(Math.sin(ca) * 0.45, 3.9 + (c === 0 ? 0.55 : -0.15), Math.cos(ca) * 0.45);
        card.rotation.set(c === 0 ? -Math.PI * 0.46 : -0.35, ca, 0.1);
        tg.add(card);
      }
      scene.add(tg);
    });

    // Classic Manhattan rising street steam plumes near manhole cones
    const steamMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.18, depthWrite: false });
    const steamGeo = new THREE.SphereGeometry(0.65, 10, 8);
    const steamPuffs: { mesh: THREE.Mesh; baseX: number; baseZ: number; offset: number }[] = [];
    [
      [-1.1, 3.2],
      [1.4, -24.8],
    ].forEach(([sx, sz]) => {
      for (let p = 0; p < 6; p++) {
        const m = new THREE.Mesh(steamGeo, steamMat);
        scene.add(m);
        steamPuffs.push({ mesh: m, baseX: sx, baseZ: sz, offset: p * 0.55 });
      }
    });
    disposables.push(steamMat, steamGeo);

    // 3b. Hyper-Detailed Articulated New York Pedestrians + Contact Shadows + Standing/Chatting Pairs
    interface NycPedestrian {
      group: THREE.Group;
      torso: THREE.Group;
      headGroup: THREE.Group;
      shoulderL: THREE.Group;
      elbowL: THREE.Group;
      shoulderR: THREE.Group;
      elbowR: THREE.Group;
      hipL: THREE.Group;
      kneeL: THREE.Group;
      footL: THREE.Group;
      hipR: THREE.Group;
      kneeR: THREE.Group;
      footR: THREE.Group;
      dir: 1 | -1;
      speed: number;
      phase: number;
      holdsCup: boolean;
      holdsPhone: boolean;
      stationary: boolean;
      side: -1 | 1;
      segment: 'west' | 'east_north' | 'east_south';
      laneX: number;
      altLaneX: number;
    }

    // Procedural subtle fabric weave texture for coats & trousers
    const fabricCanvas = document.createElement('canvas');
    fabricCanvas.width = 128;
    fabricCanvas.height = 128;
    const fCtx = fabricCanvas.getContext('2d')!;
    fCtx.fillStyle = '#e5e7eb';
    fCtx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 4) {
      fCtx.fillStyle = y % 8 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)';
      fCtx.fillRect(0, y, 128, 2);
    }
    for (let x = 0; x < 128; x += 4) {
      fCtx.fillStyle = x % 8 === 0 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)';
      fCtx.fillRect(x, 0, 2, 128);
    }
    const fabricTex = new THREE.CanvasTexture(fabricCanvas);
    fabricTex.colorSpace = THREE.SRGBColorSpace;
    fabricTex.wrapS = fabricTex.wrapT = THREE.RepeatWrapping;
    fabricTex.repeat.set(2, 3);

    // Diverse pool of realistic 256px procedural face textures (ages, expressions, skin tones, stubble/beards, freckles)
    const skinPalette = [0xf2c9a6, 0xe4b089, 0xc7895c, 0x99603a, 0x6f4226];
    const hairPalette = [0x141210, 0x2b1e14, 0x4a2f1a, 0x7c5024, 0x6b7280, 0x1f1916];
    const irisPalette = [0x3b6e8c, 0x4b6e4a, 0x5c3e26, 0x2e231c, 0x6c5331];
    const makeNycFaceTex = (variant: number) => {
      const fcC = document.createElement('canvas');
      fcC.width = 256;
      fcC.height = 256;
      const fc = fcC.getContext('2d')!;
      const baseSkin = skinPalette[variant % skinPalette.length];
      fc.fillStyle = `#${baseSkin.toString(16).padStart(6, '0')}`;
      fc.fillRect(0, 0, 256, 256);
      const isOlder = variant % 3 === 2;
      const hasBeard = variant % 5 === 0;
      const hasStubble = variant % 5 === 2;
      // Subtle organic mottling & sun warmth
      for (let m = 0; m < 26; m++) {
        const mx = 40 + ((variant * 37 + m * 53) % 176);
        const my = 48 + ((variant * 29 + m * 41) % 160);
        const rad = 10 + (m % 16);
        const g = fc.createRadialGradient(mx, my, 1, mx, my, rad);
        g.addColorStop(0, m % 2 === 0 ? 'rgba(204,104,84,0.08)' : 'rgba(64,42,30,0.06)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        fc.fillStyle = g;
        fc.beginPath();
        fc.arc(mx, my, rad, 0, Math.PI * 2);
        fc.fill();
      }
      // Natural cheek blush aligned with real frontal UV zone (x~98/158, y~144)
      [98, 158].forEach((cx) => {
        const cg = fc.createRadialGradient(cx, 144, 2, cx, 144, 22);
        cg.addColorStop(0, variant % 2 === 1 ? 'rgba(206,98,88,0.28)' : 'rgba(192,98,82,0.18)');
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        fc.fillStyle = cg;
        fc.beginPath();
        fc.arc(cx, 144, 22, 0, Math.PI * 2);
        fc.fill();
      });
      // Facial hair texture
      if (hasBeard || hasStubble) {
        fc.fillStyle = hasBeard ? 'rgba(38,28,22,0.44)' : 'rgba(42,32,26,0.22)';
        const cnt = hasBeard ? 380 : 180;
        for (let b = 0; b < cnt; b++) {
          const bx = 92 + ((b * 47 + variant * 19) % 72);
          const by = 154 + ((b * 31 + variant * 13) % 52);
          if (Math.hypot((bx - 128) / 18, (by - 160) / 8) < 1) continue;
          fc.fillRect(bx, by, 1.4, hasBeard ? 3.2 : 1.5);
        }
      }
      // Age lines
      if (isOlder) {
        fc.strokeStyle = 'rgba(68,42,30,0.28)';
        fc.lineWidth = 1.4;
        [86, 94].forEach((ly) => {
          fc.beginPath();
          fc.moveTo(104, ly);
          fc.quadraticCurveTo(128, ly - 3, 152, ly);
          fc.stroke();
        });
      }
      // Properly centered eyebrows (ex=115/141, y=124 -> right below hat brims!)
      const hHex = `#${hairPalette[variant % hairPalette.length].toString(16).padStart(6, '0')}`;
      fc.strokeStyle = isOlder ? '#9ca3af' : hHex;
      fc.lineWidth = variant % 2 === 1 ? 2.0 : 2.8;
      fc.lineCap = 'round';
      fc.beginPath(); fc.moveTo(104, 114); fc.quadraticCurveTo(114, 110, 123, 114); fc.stroke();
      fc.beginPath(); fc.moveTo(133, 114); fc.quadraticCurveTo(142, 110, 152, 114); fc.stroke();
      // Crisp almond eye base painted at accurate equirectangular coordinates (x=115/141, y=124)
      const iHex = `#${irisPalette[variant % irisPalette.length].toString(16).padStart(6, '0')}`;
      [115, 141].forEach((ex) => {
        fc.fillStyle = '#faf7f2';
        fc.beginPath(); fc.ellipse(ex, 124, 8.2, 5.2, 0, 0, Math.PI * 2); fc.fill();
        fc.fillStyle = iHex;
        fc.beginPath(); fc.arc(ex, 124, 4.1, 0, Math.PI * 2); fc.fill();
        fc.fillStyle = '#090c12';
        fc.beginPath(); fc.arc(ex, 124, 2.0, 0, Math.PI * 2); fc.fill();
        fc.fillStyle = '#ffffff';
        fc.beginPath(); fc.arc(ex - 1.3, 122.4, 1.0, 0, Math.PI * 2); fc.fill();
        fc.strokeStyle = 'rgba(20,14,10,0.9)';
        fc.lineWidth = 2.0;
        fc.beginPath(); fc.ellipse(ex, 124, 8.4, 5.2, 0, Math.PI * 1.08, Math.PI * 1.92); fc.stroke();
      });
      // Nose shading & expression-varied natural lips
      fc.fillStyle = 'rgba(84,52,36,0.28)';
      fc.beginPath(); fc.ellipse(122, 142, 3.6, 2.2, 0, 0, Math.PI * 2); fc.fill();
      fc.beginPath(); fc.ellipse(134, 142, 3.6, 2.2, 0, 0, Math.PI * 2); fc.fill();
      const smile = variant % 3 === 0 ? 4.5 : variant % 3 === 1 ? 1.5 : -2.0;
      fc.fillStyle = variant % 2 === 1 ? 'rgba(178,82,82,0.74)' : 'rgba(150,82,74,0.62)';
      fc.beginPath();
      fc.moveTo(114, 159);
      fc.quadraticCurveTo(128, 159 + smile, 142, 159);
      fc.quadraticCurveTo(128, 166 + smile * 0.6, 114, 159);
      fc.fill();
      const tex = new THREE.CanvasTexture(fcC);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };
    const faceTexPool = Array.from({ length: 10 }, (_, vi) => makeNycFaceTex(vi));
    const faceTex = faceTexPool[0];

    // Ground contact shadow disc beneath every pedestrian
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 64;
    shadowCanvas.height = 64;
    const shCtx = shadowCanvas.getContext('2d')!;
    const shGrad = shCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
    shGrad.addColorStop(0, 'rgba(0,0,0,0.44)');
    shGrad.addColorStop(1, 'rgba(0,0,0,0)');
    shCtx.fillStyle = shGrad;
    shCtx.fillRect(0, 0, 64, 64);
    const contactShadowTex = new THREE.CanvasTexture(shadowCanvas);
    const contactShadowGeo = new THREE.PlaneGeometry(0.68, 0.68);
    contactShadowGeo.rotateX(-Math.PI / 2);
    const contactShadowMat = new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false });

    // Shared anatomically sculpted LatheGeometry body parts (zero boxy torso / rigid stick limbs!)
    const gPelvis = new THREE.LatheGeometry([
      new THREE.Vector2(0.0, -0.09),
      new THREE.Vector2(0.145, -0.06),
      new THREE.Vector2(0.168, 0.0),
      new THREE.Vector2(0.156, 0.07),
    ], 18);
    gPelvis.scale(1.04, 1, 0.72);
    const gBelt = new THREE.TorusGeometry(0.156, 0.02, 8, 22);
    gBelt.rotateX(Math.PI / 2);
    gBelt.scale(1.04, 1, 0.72);
    const gTorso = new THREE.LatheGeometry([
      new THREE.Vector2(0.148, -0.22),
      new THREE.Vector2(0.156, -0.1),
      new THREE.Vector2(0.168, 0.02),
      new THREE.Vector2(0.194, 0.14),
      new THREE.Vector2(0.192, 0.21),
      new THREE.Vector2(0.118, 0.25),
    ], 20);
    const gChest = new THREE.SphereGeometry(0.185, 16, 12);
    const gLapel = new THREE.BoxGeometry(0.052, 0.23, 0.022);
    const gCollar = new THREE.TorusGeometry(0.105, 0.024, 6, 14);
    const gScarf = new THREE.TorusGeometry(0.118, 0.036, 8, 16);
    const gCoatSkirt = new THREE.LatheGeometry([
      new THREE.Vector2(0.22, -0.18),
      new THREE.Vector2(0.196, -0.02),
      new THREE.Vector2(0.168, 0.18),
    ], 18);
    const gNeck = new THREE.LatheGeometry([
      new THREE.Vector2(0.066, -0.06),
      new THREE.Vector2(0.052, 0.0),
      new THREE.Vector2(0.05, 0.055),
    ], 14);
    const gHead = new THREE.SphereGeometry(0.118, 24, 18);
    const gHeadPos = gHead.attributes.position as THREE.BufferAttribute;
    for (let hi = 0; hi < gHeadPos.count; hi++) {
      let hx = gHeadPos.getX(hi);
      const hy = gHeadPos.getY(hi);
      let hz = gHeadPos.getZ(hi);
      const lowT = THREE.MathUtils.clamp(-hy / 0.118, 0, 1);
      hz *= (1 - lowT * lowT * 0.22) * 0.92;
      if (hx > 0) {
        hx += Math.exp(-Math.pow((hy + 0.088) / 0.03, 2)) * Math.exp(-Math.pow(hz / 0.042, 2)) * 0.012;
      }
      gHeadPos.setXYZ(hi, hx, hy, hz);
    }
    gHead.computeVertexNormals();
    const gNose = new THREE.CapsuleGeometry(0.013, 0.028, 6, 10);
    const gEar = new THREE.SphereGeometry(0.022, 8, 8);
    const gEyeSclera = new THREE.SphereGeometry(0.0165, 12, 10);
    const gEyeIris = new THREE.SphereGeometry(0.0092, 10, 8);
    const gEyePupil = new THREE.SphereGeometry(0.0048, 8, 6);
    const gEyeGlint = new THREE.SphereGeometry(0.0022, 6, 6);
    const gGlassesRim = new THREE.TorusGeometry(0.023, 0.0038, 6, 14);
    const gHairCap = new THREE.SphereGeometry(0.123, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54);
    const gHairLong = new THREE.CylinderGeometry(0.11, 0.13, 0.25, 12);
    const gHairBun = new THREE.SphereGeometry(0.056, 10, 8);
    const gBeanie = new THREE.SphereGeometry(0.127, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const gHatBrim = new THREE.CylinderGeometry(0.195, 0.195, 0.016, 16);
    const gHatCrown = new THREE.CylinderGeometry(0.112, 0.126, 0.1, 14);
    const gCapVisor = new THREE.BoxGeometry(0.13, 0.014, 0.09);
    const gUpperArm = new THREE.LatheGeometry([
      new THREE.Vector2(0.042, -0.14),
      new THREE.Vector2(0.048, -0.05),
      new THREE.Vector2(0.054, 0.06),
      new THREE.Vector2(0.048, 0.14),
    ], 14);
    const gForearm = new THREE.LatheGeometry([
      new THREE.Vector2(0.031, -0.13),
      new THREE.Vector2(0.036, -0.04),
      new THREE.Vector2(0.044, 0.07),
      new THREE.Vector2(0.042, 0.13),
    ], 14);
    const gHand = new THREE.CapsuleGeometry(0.026, 0.032, 6, 10);
    const gThigh = new THREE.LatheGeometry([
      new THREE.Vector2(0.055, -0.195),
      new THREE.Vector2(0.066, -0.05),
      new THREE.Vector2(0.078, 0.12),
      new THREE.Vector2(0.07, 0.195),
    ], 14);
    const gShin = new THREE.LatheGeometry([
      new THREE.Vector2(0.041, -0.19),
      new THREE.Vector2(0.046, -0.08),
      new THREE.Vector2(0.059, 0.06),
      new THREE.Vector2(0.054, 0.19),
    ], 14);
    const gShoeUpper = new THREE.CapsuleGeometry(0.044, 0.115, 6, 12);
    gShoeUpper.rotateX(Math.PI / 2);
    gShoeUpper.scale(1.04, 0.72, 1.0);
    const gShoeToe = new THREE.SphereGeometry(0.044, 10, 8);
    const gShoeSole = new THREE.BoxGeometry(0.095, 0.018, 0.22);
    const gBriefcase = new THREE.BoxGeometry(0.32, 0.24, 0.075);
    const gTote = new THREE.BoxGeometry(0.24, 0.28, 0.11);
    const gBackpack = new THREE.BoxGeometry(0.26, 0.34, 0.14);
    const gSuitcase = new THREE.BoxGeometry(0.2, 0.44, 0.32);
    const gSuitHandle = new THREE.CylinderGeometry(0.01, 0.01, 0.32, 6);
    const gCup = new THREE.CylinderGeometry(0.036, 0.028, 0.105, 10);
    const gCupLid = new THREE.CylinderGeometry(0.039, 0.039, 0.014, 10);
    const gPhone = new THREE.BoxGeometry(0.055, 0.008, 0.1);
    const nycScleraMat = new THREE.MeshStandardMaterial({ color: 0xf9f6f0, roughness: 0.14, metalness: 0.02 });
    const nycPupilMat = new THREE.MeshBasicMaterial({ color: 0x090d14 });
    const nycGlintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const nycIrisMats = irisPalette.map((col) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.2 }));
    disposables.push(
      fabricTex, ...faceTexPool, contactShadowTex, contactShadowGeo, contactShadowMat,
      gPelvis, gBelt, gTorso, gChest, gLapel, gCollar, gScarf, gCoatSkirt, gNeck, gHead, gNose, gEar,
      gEyeSclera, gEyeIris, gEyePupil, gEyeGlint, gGlassesRim,
      nycScleraMat, nycPupilMat, nycGlintMat, ...nycIrisMats,
      gHairCap, gHairLong, gHairBun, gBeanie, gHatBrim, gHatCrown, gCapVisor, gUpperArm, gForearm, gHand,
      gThigh, gShin, gShoeUpper, gShoeToe, gShoeSole, gBriefcase, gTote, gBackpack, gSuitcase, gSuitHandle, gCup, gCupLid, gPhone
    );

    const coatPalette = [
      0x1f2937, 0x7c2d12, 0x1e3a5f, 0x374151, 0x3f4d3a,
      0x9a7b56, 0x581c36, 0x2a3441, 0x4b5563, 0x164e63,
      0x292524, 0x312e81,
    ];
    const pantsPalette = [0x111827, 0x1f2937, 0x2c3545, 0x3b332b, 0x1e293b, 0x283548];
    const scarfPalette = [0x991b1b, 0x0f766e, 0xb45309, 0x334155, 0x6b21a8, 0x1d4ed8];
    const shoeMatDark = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.28, metalness: 0.22 });
    const shoeMatBrown = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.32, metalness: 0.16 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0xe5e5e5, roughness: 0.85 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.38, metalness: 0.35 });
    const metalFrameMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.22, metalness: 0.92 });
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62 });
    const cupLidMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 });
    const phoneGlowMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
    disposables.push(shoeMatDark, shoeMatBrown, soleMat, beltMat, metalFrameMat, cupMat, cupLidMat, phoneGlowMat);

    const nycPedestrians: NycPedestrian[] = [];
    const totalPeds = 42;
    for (let i = 0; i < totalPeds; i++) {
      const stationary = i >= 36;
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
      let px: number;
      let pz: number;
      let dir: 1 | -1 = i % 4 < 2 ? 1 : -1;
      let yawOverride: number | null = null;
      let segment: 'west' | 'east_north' | 'east_south' = side < 0 ? 'west' : 'east_north';
      let laneX = side * 7.35;
      let altLaneX = side * 8.15;
      if (stationary) {
        // 3 natural chatting pairs well clear of storefronts & subway railings (kiosk sits at x=6.45..15.05, z=-6.28..-3.72)
        const pairIdx = Math.floor((i - 36) / 2);
        const member = (i - 36) % 2;
        const anchors: [number, number][] = [
          [-8.2, 8.2],
          [8.15, -9.8],
          [-8.1, -15.5],
        ];
        const [ax, az] = anchors[pairIdx];
        px = ax + (member === 0 ? -0.35 : 0.35);
        pz = az + (member === 0 ? -0.25 : 0.25);
        yawOverride = member === 0 ? 0.95 : -2.18;
      } else if (side < 0) {
        // West sidewalk: uninterrupted full-length boulevard
        const isOuter = (i >> 1) % 2 === 0;
        laneX = isOuter ? -7.25 : -8.25;
        altLaneX = isOuter ? -8.25 : -7.25;
        px = laneX;
        pz = -56 + ((i * 11.7) % 108);
      } else {
        // East sidewalk: split cleanly North (z < -7.35) & South (z > -2.65) of the subway entrance kiosk
        const northGroup = (i >> 1) % 2 === 0;
        segment = northGroup ? 'east_north' : 'east_south';
        const isInner = (i >> 2) % 2 === 0;
        laneX = isInner ? 7.25 : 8.35;
        altLaneX = isInner ? 8.35 : 7.25;
        // Start walking smoothly toward the open end or mid-block
        if (segment === 'east_north') {
          dir = isInner ? 1 : -1;
          px = laneX;
          pz = -54 + ((i * 7.3) % 44); // strictly within [-54, -10]
        } else {
          dir = isInner ? -1 : 1;
          px = laneX;
          pz = -1.2 + ((i * 7.9) % 49); // strictly within [-1.2, +48]
        }
      }

      const feminine = i % 2 === 1;
      const hasLongCoat = i % 3 !== 0;

      const pGrp = new THREE.Group();
      const s = 0.93 + (i % 5) * 0.032;
      pGrp.scale.set(s, s, s);
      pGrp.position.set(px, 0.22, pz);
      pGrp.rotation.y = yawOverride !== null ? yawOverride : dir > 0 ? 0 : Math.PI;

      // Grounded soft contact shadow
      const cShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
      cShadow.position.y = 0.012;
      pGrp.add(cShadow);

      const coatMat = new THREE.MeshStandardMaterial({
        color: coatPalette[i % coatPalette.length],
        map: fabricTex,
        roughness: 0.86,
        metalness: 0.03,
      });
      const pantsMat = new THREE.MeshStandardMaterial({
        color: pantsPalette[i % pantsPalette.length],
        map: fabricTex,
        roughness: 0.88,
        metalness: 0.02,
      });
      const skinMat = new THREE.MeshStandardMaterial({ color: skinPalette[i % skinPalette.length], roughness: 0.65, metalness: 0.02 });
      const faceMat = new THREE.MeshStandardMaterial({
        map: faceTexPool[i % faceTexPool.length],
        roughness: 0.62,
        metalness: 0.02,
      });
      const hairMat = new THREE.MeshStandardMaterial({ color: hairPalette[i % hairPalette.length], roughness: 0.54, metalness: 0.08 });
      const scarfMat = new THREE.MeshStandardMaterial({ color: scarfPalette[i % scarfPalette.length], roughness: 0.92 });
      const shoeMat = i % 3 === 0 ? shoeMatBrown : shoeMatDark;
      disposables.push(coatMat, pantsMat, skinMat, faceMat, hairMat, scarfMat);

      // Torso & tailored outerwear with lapels & belt
      const torso = new THREE.Group();
      torso.position.y = 0.92;
      const pelvis = new THREE.Mesh(gPelvis, pantsMat);
      pelvis.position.y = -0.05;
      const belt = new THREE.Mesh(gBelt, beltMat);
      belt.position.y = 0.015;
      const chest = new THREE.Mesh(gTorso, coatMat);
      chest.position.y = 0.21;
      chest.scale.set(feminine ? 0.89 : 1.05, 1, 0.72);
      const shoulderPad = new THREE.Mesh(gChest, coatMat);
      shoulderPad.position.y = 0.37;
      shoulderPad.scale.set(feminine ? 0.92 : 1.09, 0.42, 0.68);
      const collar = new THREE.Mesh(gCollar, coatMat);
      collar.rotation.x = Math.PI * 0.5;
      collar.position.y = 0.44;
      const lapelL = new THREE.Mesh(gLapel, coatMat);
      lapelL.position.set(-0.06, 0.3, 0.132);
      lapelL.rotation.z = 0.2;
      const lapelR = new THREE.Mesh(gLapel, coatMat);
      lapelR.position.set(0.06, 0.3, 0.132);
      lapelR.rotation.z = -0.2;
      torso.add(pelvis, belt, chest, shoulderPad, collar, lapelL, lapelR);

      if (hasLongCoat) {
        const skirt = new THREE.Mesh(gCoatSkirt, coatMat);
        skirt.position.y = -0.11;
        skirt.scale.set(1.02, 1, 0.76);
        torso.add(skirt);
      }
      if (i % 3 === 1) {
        const scarf = new THREE.Mesh(gScarf, scarfMat);
        scarf.rotation.x = Math.PI * 0.5;
        scarf.position.y = 0.46;
        torso.add(scarf);
      }
      if (i % 8 === 3) {
        const backpack = new THREE.Mesh(gBackpack, binMat);
        backpack.position.set(0, 0.21, -0.19);
        torso.add(backpack);
      }

      // Detailed sculpted head with diverse faces, vivid 3D eyes, glasses & headwear
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 0.5, 0);
      const neck = new THREE.Mesh(gNeck, skinMat);
      neck.position.y = 0.02;
      const head = new THREE.Mesh(gHead, faceMat);
      head.rotation.y = -Math.PI / 2;
      head.scale.set(0.98, 1.08, 0.92);
      head.position.y = 0.145;
      const nose = new THREE.Mesh(gNose, skinMat);
      nose.rotation.x = -0.34;
      nose.position.set(0, 0.14, 0.112);
      const earL = new THREE.Mesh(gEar, skinMat);
      earL.position.set(-0.104, 0.145, -0.005);
      const earR = new THREE.Mesh(gEar, skinMat);
      earR.position.set(0.104, 0.145, -0.005);
      // Vivid 3D eyeball/iris/pupil/catchlight assemblies so every New Yorker's eyes shine clearly!
      const irisMat = nycIrisMats[i % nycIrisMats.length];
      [-1, 1].forEach((es) => {
        const eGrp = new THREE.Group();
        eGrp.position.set(es * 0.032, 0.155, 0.098);
        eGrp.rotation.y = es * 0.22;
        const sc = new THREE.Mesh(gEyeSclera, nycScleraMat);
        sc.scale.set(1.06, 0.78, 0.6);
        const ir = new THREE.Mesh(gEyeIris, irisMat);
        ir.scale.set(1, 1, 0.42);
        ir.position.z = 0.0075;
        const pu = new THREE.Mesh(gEyePupil, nycPupilMat);
        pu.scale.set(1, 1, 0.42);
        pu.position.z = 0.0102;
        const gl = new THREE.Mesh(gEyeGlint, nycGlintMat);
        gl.position.set(-0.0028, 0.0028, 0.012);
        eGrp.add(sc, ir, pu, gl);
        headGroup.add(eGrp);
      });
      const hair = new THREE.Mesh(gHairCap, hairMat);
      hair.position.set(0, 0.172, -0.016);
      hair.rotation.x = -0.22;
      headGroup.add(neck, head, nose, earL, earR, hair);

      if (i % 5 === 2) {
        const glL = new THREE.Mesh(gGlassesRim, metalFrameMat);
        glL.position.set(-0.04, 0.16, 0.114);
        const glR = new THREE.Mesh(gGlassesRim, metalFrameMat);
        glR.position.set(0.04, 0.16, 0.114);
        headGroup.add(glL, glR);
      }
      if (feminine && i % 4 === 1) {
        const longHair = new THREE.Mesh(gHairLong, hairMat);
        longHair.position.set(0, 0.06, -0.055);
        longHair.scale.set(1.04, 1, 0.65);
        headGroup.add(longHair);
      } else if (feminine && i % 4 === 3) {
        const bun = new THREE.Mesh(gHairBun, hairMat);
        bun.position.set(0, 0.22, -0.11);
        headGroup.add(bun);
      }
      if (i % 9 === 0) {
        const brim = new THREE.Mesh(gHatBrim, coatMat);
        brim.position.set(0, 0.225, 0);
        const crown = new THREE.Mesh(gHatCrown, coatMat);
        crown.position.set(0, 0.275, 0);
        headGroup.add(brim, crown);
      } else if (i % 9 === 2) {
        const beanie = new THREE.Mesh(gBeanie, scarfMat);
        beanie.position.set(0, 0.19, -0.006);
        headGroup.add(beanie);
      } else if (i % 9 === 5) {
        const cap = new THREE.Mesh(gBeanie, coatMat);
        cap.position.set(0, 0.192, -0.004);
        const visor = new THREE.Mesh(gCapVisor, coatMat);
        visor.position.set(0, 0.192, 0.13);
        visor.rotation.x = 0.08;
        headGroup.add(cap, visor);
      }
      torso.add(headGroup);

      // Articulated two-segment arms
      const buildArm = (armSide: -1 | 1) => {
        const shoulder = new THREE.Group();
        shoulder.position.set(armSide * (feminine ? 0.205 : 0.238), 0.36, 0);
        const upper = new THREE.Mesh(gUpperArm, coatMat);
        upper.position.y = -0.13;
        const elbow = new THREE.Group();
        elbow.position.y = -0.26;
        const forearm = new THREE.Mesh(gForearm, coatMat);
        forearm.position.y = -0.12;
        const hand = new THREE.Mesh(gHand, skinMat);
        hand.position.y = -0.26;
        elbow.add(forearm, hand);
        shoulder.add(upper, elbow);
        torso.add(shoulder);
        return { shoulder, elbow };
      };
      const armL = buildArm(-1);
      const armR = buildArm(1);

      // Realistic urban props
      const propKind = i % 5;
      let holdsCup = false;
      let holdsPhone = false;
      if (propKind === 0) {
        const briefcase = new THREE.Mesh(gBriefcase, shoeMatBrown);
        briefcase.position.set(0.05, -0.36, 0.02);
        armR.elbow.add(briefcase);
      } else if (propKind === 1) {
        const tote = new THREE.Mesh(gTote, scarfMat);
        tote.position.set(-0.07, -0.34, 0.02);
        armL.elbow.add(tote);
      } else if (propKind === 2) {
        holdsCup = true;
        const cup = new THREE.Mesh(gCup, cupMat);
        cup.position.set(0, -0.26, 0.06);
        const lid = new THREE.Mesh(gCupLid, cupLidMat);
        lid.position.set(0, -0.2, 0.06);
        armR.elbow.add(cup, lid);
      } else if (propKind === 3 && !stationary) {
        holdsPhone = true;
        const phone = new THREE.Mesh(gPhone, phoneGlowMat);
        phone.position.set(0, -0.26, 0.068);
        armR.elbow.add(phone);
      } else if (!stationary) {
        // Rolling carry-on suitcase trailing behind traveler
        const suit = new THREE.Mesh(gSuitcase, binMat);
        suit.position.set(0.32, 0.24, -0.34);
        const handle = new THREE.Mesh(gSuitHandle, metalFrameMat);
        handle.position.set(0.32, 0.56, -0.24);
        pGrp.add(suit, handle);
      }

      // Articulated two-segment legs with ankle/foot pivot & rounded toe shoes
      const buildLeg = (legSide: -1 | 1) => {
        const hip = new THREE.Group();
        hip.position.set(legSide * 0.095, 0.84, 0);
        const thigh = new THREE.Mesh(gThigh, pantsMat);
        thigh.position.y = -0.19;
        const knee = new THREE.Group();
        knee.position.y = -0.38;
        const shin = new THREE.Mesh(gShin, pantsMat);
        shin.position.y = -0.19;
        const foot = new THREE.Group();
        foot.position.y = -0.385;
        const shoe = new THREE.Mesh(gShoeUpper, shoeMat);
        shoe.position.set(0, -0.025, 0.035);
        const toe = new THREE.Mesh(gShoeToe, shoeMat);
        toe.scale.set(1, 0.65, 1.05);
        toe.position.set(0, -0.032, 0.125);
        const sole = new THREE.Mesh(gShoeSole, soleMat);
        sole.position.set(0, -0.064, 0.055);
        foot.add(shoe, toe, sole);
        knee.add(shin, foot);
        hip.add(thigh, knee);
        pGrp.add(hip);
        return { hip, knee, foot };
      };
      const legL = buildLeg(-1);
      const legR = buildLeg(1);

      pGrp.add(torso);
      scene.add(pGrp);
      nycPedestrians.push({
        group: pGrp,
        torso,
        headGroup,
        shoulderL: armL.shoulder,
        elbowL: armL.elbow,
        shoulderR: armR.shoulder,
        elbowR: armR.elbow,
        hipL: legL.hip,
        kneeL: legL.knee,
        footL: legL.foot,
        hipR: legR.hip,
        kneeR: legR.knee,
        footR: legR.foot,
        dir,
        speed: stationary ? 0 : 1.25 + (i % 6) * 0.14,
        phase: i * 1.13,
        holdsCup,
        holdsPhone,
        stationary,
        side,
        segment,
        laneX,
        altLaneX,
      });
    }

    // 4. Automotive-Grade Realistic NYC Vehicles (Yellow Taxis, Fastback Sedans, Hatchback & Luxury SUV)
    const trackVeh = <T extends { dispose(): void }>(d: T): T => {
      disposables.push(d);
      return d;
    };
    const nyVehicles = createRealisticVehicleLibrary(trackVeh, maxAniso, { city: 'ny' });

    const cabs: { group: THREE.Group; wheels: THREE.Group[]; dir: number; speed: number }[] = [];
    const carConfigs: {
      x: number;
      z: number;
      dir: number;
      speed: number;
      kind: VehicleKind;
      color: number;
      caliper?: number;
      plate: string;
    }[] = [
      { x: -2.4, z: -6, dir: 1, speed: 6.4, kind: 'ny_taxi', color: 0xf5a60a, caliper: 0x334155, plate: '4Y12·NYC' },
      { x: 2.4, z: -38, dir: -1, speed: 7.4, kind: 'ny_taxi', color: 0xf59e0b, caliper: 0x334155, plate: '9B77·NYC' },
      { x: -2.4, z: -48, dir: 1, speed: 5.9, kind: 'sedan', color: 0x94a3b8, caliper: 0xdc2626, plate: 'KLR·482' },
      { x: 2.4, z: -14, dir: -1, speed: 6.8, kind: 'suv', color: 0x1e3a8a, caliper: 0xf59e0b, plate: 'MHT·901' },
      { x: -2.4, z: -26, dir: 1, speed: 7.1, kind: 'ny_taxi', color: 0xeab308, caliper: 0x334155, plate: '7C54·NYC' },
      { x: 2.4, z: 10, dir: -1, speed: 6.2, kind: 'hatchback', color: 0x7f1d1d, caliper: 0xdc2626, plate: 'JFK·214' },
      { x: -2.4, z: 24, dir: 1, speed: 6.9, kind: 'sedan', color: 0x1f2937, caliper: 0x0ea5e9, plate: 'E5T·668' },
    ];

    carConfigs.forEach((cfg) => {
      const built = nyVehicles.build(cfg.kind, cfg.color, {
        caliperColor: cfg.caliper,
        plateText: cfg.plate,
        taxiChecker: cfg.kind === 'ny_taxi',
        roofSign: cfg.kind === 'ny_taxi',
      });
      built.group.position.set(cfg.x, 0, cfg.z);
      if (cfg.dir < 0) built.group.rotation.y = Math.PI;
      scene.add(built.group);
      cabs.push({ group: built.group, wheels: built.wheels, dir: cfg.dir, speed: cfg.speed });
    });

    // 5. Discreet High-Altitude Kaido-Inspired Azure Eastern Dragon gliding above Manhattan
    const dragonScaleMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      emissive: 0x082f49,
      emissiveIntensity: 0.28,
      metalness: 0.42,
      roughness: 0.3,
      clearcoat: 0.65,
      clearcoatRoughness: 0.22,
    });
    const dragonSpineMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      metalness: 0.35,
      roughness: 0.42,
    });
    const dragonBellyMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      roughness: 0.58,
      metalness: 0.06,
    });
    const dragonManeMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0x9a3412,
      emissiveIntensity: 0.32,
      roughness: 0.65,
    });
    const dragonHornMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.32,
      metalness: 0.14,
    });
    const dragonEyeMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.9,
      roughness: 0.15,
    });
    const dragonCloudMat = new THREE.MeshBasicMaterial({
      color: 0xe9d5ff,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });

    const dSegBodyGeo = new THREE.SphereGeometry(0.56, 12, 10);
    dSegBodyGeo.scale(0.95, 0.92, 1.55);
    const dBellyGeo = new THREE.SphereGeometry(0.46, 10, 8);
    dBellyGeo.scale(0.84, 0.55, 1.45);
    const dRidgeGeo = new THREE.ConeGeometry(0.12, 0.45, 5);
    const dManeGeo = new THREE.ConeGeometry(0.16, 0.72, 6);
    const dSnoutGeo = new THREE.BoxGeometry(0.68, 0.42, 1.15);
    const dJawGeo = new THREE.BoxGeometry(0.54, 0.2, 0.96);
    const dEyeGeo = new THREE.SphereGeometry(0.085, 8, 8);
    const dFangGeo = new THREE.ConeGeometry(0.045, 0.18, 5);
    const dLimbUpperGeo = new THREE.CylinderGeometry(0.16, 0.12, 0.75, 8);
    const dLimbForeGeo = new THREE.CylinderGeometry(0.12, 0.09, 0.65, 8);
    const dClawGeo = new THREE.ConeGeometry(0.045, 0.26, 5);
    const dCloudPuffGeo = new THREE.SphereGeometry(0.75, 10, 8);
    dCloudPuffGeo.scale(1.5, 0.48, 1.15);

    const hornCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.26, 0.3, -0.15),
      new THREE.Vector3(-0.55, 0.78, -0.75),
      new THREE.Vector3(-0.72, 1.15, -1.55),
    ]);
    const hornCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.26, 0.3, -0.15),
      new THREE.Vector3(0.55, 0.78, -0.75),
      new THREE.Vector3(0.72, 1.15, -1.55),
    ]);
    const dHornGeoL = new THREE.TubeGeometry(hornCurveL, 12, 0.085, 7, false);
    const dHornGeoR = new THREE.TubeGeometry(hornCurveR, 12, 0.085, 7, false);

    const whiskerCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.02, 0.62),
      new THREE.Vector3(-0.95, 0.24, 0.15),
      new THREE.Vector3(-1.45, -0.1, -0.85),
      new THREE.Vector3(-1.75, 0.16, -1.95),
    ]);
    const whiskerCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.34, 0.02, 0.62),
      new THREE.Vector3(0.95, 0.24, 0.15),
      new THREE.Vector3(1.45, -0.1, -0.85),
      new THREE.Vector3(1.75, 0.16, -1.95),
    ]);
    const dWhiskerGeoL = new THREE.TubeGeometry(whiskerCurveL, 14, 0.032, 6, false);
    const dWhiskerGeoR = new THREE.TubeGeometry(whiskerCurveR, 14, 0.032, 6, false);

    disposables.push(
      dragonScaleMat,
      dragonSpineMat,
      dragonBellyMat,
      dragonManeMat,
      dragonHornMat,
      dragonEyeMat,
      dragonCloudMat,
      dSegBodyGeo,
      dBellyGeo,
      dRidgeGeo,
      dManeGeo,
      dSnoutGeo,
      dJawGeo,
      dEyeGeo,
      dFangGeo,
      dLimbUpperGeo,
      dLimbForeGeo,
      dClawGeo,
      dCloudPuffGeo,
      dHornGeoL,
      dHornGeoR,
      dWhiskerGeoL,
      dWhiskerGeoR
    );

    const dragonRoot = new THREE.Group();
    scene.add(dragonRoot);

    // Sculpted Kaido-style Azure Dragon Head
    const dragonHead = new THREE.Group();
    const dCranium = new THREE.Mesh(dSegBodyGeo, dragonScaleMat);
    dCranium.scale.set(1.22, 0.98, 0.85);
    dragonHead.add(dCranium);

    const dSnout = new THREE.Mesh(dSnoutGeo, dragonScaleMat);
    dSnout.position.set(0, 0.06, 0.56);
    dragonHead.add(dSnout);

    const dJaw = new THREE.Mesh(dJawGeo, dragonBellyMat);
    dJaw.position.set(0, -0.24, 0.48);
    dJaw.rotation.x = 0.18;
    dragonHead.add(dJaw);

    [-0.22, 0.22].forEach((fx) => {
      const upperFang = new THREE.Mesh(dFangGeo, dragonHornMat);
      upperFang.rotation.x = Math.PI;
      upperFang.position.set(fx, -0.14, 0.95);
      dragonHead.add(upperFang);

      const lowerFang = new THREE.Mesh(dFangGeo, dragonHornMat);
      lowerFang.position.set(fx * 0.85, -0.12, 0.84);
      dragonHead.add(lowerFang);
    });

    [-0.36, 0.36].forEach((ex) => {
      const eye = new THREE.Mesh(dEyeGeo, dragonEyeMat);
      eye.position.set(ex, 0.22, 0.36);
      dragonHead.add(eye);
    });

    dragonHead.add(
      new THREE.Mesh(dHornGeoL, dragonHornMat),
      new THREE.Mesh(dHornGeoR, dragonHornMat),
      new THREE.Mesh(dWhiskerGeoL, dragonEyeMat),
      new THREE.Mesh(dWhiskerGeoR, dragonEyeMat)
    );

    for (let m = 0; m < 7; m++) {
      const ma = ((m - 3) / 3) * 0.72;
      const tuft = new THREE.Mesh(dManeGeo, dragonManeMat);
      tuft.position.set(Math.sin(ma) * 0.52, 0.42 + Math.cos(ma) * 0.16, -0.45);
      tuft.rotation.set(-0.95, 0, -ma * 0.85);
      tuft.scale.setScalar(1.25);
      dragonHead.add(tuft);
    }
    dragonRoot.add(dragonHead);

    // 24 articulated serpentine segments + 4 clawed limbs + Homuragumo flame-cloud puffs
    const DRAGON_SEGMENTS = 24;
    const dragonSegments: THREE.Group[] = [];
    const dragonLimbs: THREE.Group[] = [];
    const dragonClouds: THREE.Group[] = [];

    for (let i = 0; i < DRAGON_SEGMENTS; i++) {
      const seg = new THREE.Group();
      const t = i / (DRAGON_SEGMENTS - 1);
      const girth =
        i < 3
          ? 0.88 + i * 0.08
          : Math.max(0.2, 1.12 * Math.pow(1 - (t - 0.1) * 0.86, 0.85));

      const body = new THREE.Mesh(dSegBodyGeo, dragonScaleMat);
      body.scale.setScalar(girth);
      seg.add(body);

      const belly = new THREE.Mesh(dBellyGeo, dragonBellyMat);
      belly.position.y = -0.26 * girth;
      belly.scale.setScalar(girth);
      seg.add(belly);

      const ridge = new THREE.Mesh(dRidgeGeo, dragonSpineMat);
      ridge.position.y = 0.58 * girth;
      ridge.rotation.x = -0.35;
      ridge.scale.setScalar(girth * 1.1);
      seg.add(ridge);

      if (i % 2 === 0 || i > DRAGON_SEGMENTS - 4) {
        const mane = new THREE.Mesh(dManeGeo, dragonManeMat);
        mane.position.set(0, 0.52 * girth, -0.18 * girth);
        mane.rotation.x = -0.95;
        mane.scale.setScalar(i > DRAGON_SEGMENTS - 3 ? 1.35 : girth * 0.92);
        seg.add(mane);
      }

      // Forelimbs on segment 3, hindlimbs on segment 14
      if (i === 3 || i === 14) {
        [-1, 1].forEach((side) => {
          const limb = new THREE.Group();
          limb.position.set(side * 0.52 * girth, -0.18 * girth, 0);

          const uArm = new THREE.Mesh(dLimbUpperGeo, dragonScaleMat);
          uArm.position.set(side * 0.22, -0.26, -0.1);
          uArm.rotation.set(0.35, 0, side * 0.65);
          limb.add(uArm);

          const fArm = new THREE.Mesh(dLimbForeGeo, dragonScaleMat);
          fArm.position.set(side * 0.38, -0.62, 0.14);
          fArm.rotation.set(-0.55, 0, side * 0.22);
          limb.add(fArm);

          const cuff = new THREE.Mesh(dManeGeo, dragonManeMat);
          cuff.position.set(side * 0.34, -0.44, -0.06);
          cuff.rotation.x = -1.2;
          cuff.scale.setScalar(0.75);
          limb.add(cuff);

          for (let c = -1; c <= 1; c++) {
            const claw = new THREE.Mesh(dClawGeo, dragonHornMat);
            claw.position.set(side * 0.42 + c * 0.08, -0.88, 0.3);
            claw.rotation.x = Math.PI * 0.72;
            limb.add(claw);
          }

          seg.add(limb);
          dragonLimbs.push(limb);
        });
      }

      // Translucent pale-violet Homuragumo flame-cloud tufts under select coils
      if (i === 3 || i === 8 || i === 13 || i === 18) {
        const cloudCluster = new THREE.Group();
        cloudCluster.position.set(0, -0.95, 0);
        for (let p = 0; p < 3; p++) {
          const puff = new THREE.Mesh(dCloudPuffGeo, dragonCloudMat);
          puff.position.set((p - 1) * 0.65, (p % 2) * 0.18, (p - 1) * -0.42);
          puff.scale.setScalar(0.85 + p * 0.2);
          cloudCluster.add(puff);
        }
        seg.add(cloudCluster);
        dragonClouds.push(cloudCluster);
      }

      dragonRoot.add(seg);
      dragonSegments.push(seg);
    }

    const evalDragonPath = (u: number, out: THREE.Vector3) => {
      out.set(
        Math.sin(u) * 44,
        52 + Math.sin(u * 2.0 + 0.6) * 4.4 + Math.cos(u * 3.0) * 1.3,
        -56 + Math.sin(u * 2.0) * 18
      );
    };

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
      if (e.code === 'KeyE') {
        const c = navRef.current;
        if (!c.subwayRiding) {
          if (!c.inSubway && Math.hypot(c.posX - NYC_SUBWAY_STAIR_START_X, c.posZ - NYC_SUBWAY_CENTER_Z) < 4.5) {
            triggerSubwayRef.current('descend');
            return;
          }
          if (c.inSubway && c.posX >= 18.0 && c.posX <= 28.0 && c.posZ >= -5.2) {
            triggerSubwayRef.current('board');
            return;
          }
          if (c.inSubway && c.posX <= 16.2 && Math.abs(c.posZ - NYC_SUBWAY_CENTER_Z) < 1.8) {
            triggerSubwayRef.current('exit_up');
            return;
          }
        }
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

    const pickTarget = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(interactiveTargets, false);
      return (hits[0]?.object.userData.worldId as string | undefined) ?? null;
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
        c.pitch = Math.max(-0.5, Math.min(0.6, c.pitch - dy * 0.0035 * sens));
      }
      if (e.pointerType !== 'touch') {
        const now = performance.now();
        if (now - lastHover > 60) {
          lastHover = now;
          setHoveredWorldId(pickTarget(e.clientX, e.clientY));
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activeLookPointerId) return;
      activeLookPointerId = null;
      navRef.current.dragging = false;
      const tapThreshold = e.pointerType === 'touch' ? 16 : 12;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < tapThreshold) {
        const hitId = pickTarget(e.clientX, e.clientY);
        if (hitId) {
          if (hitId === SUBWAY_DESCEND_ID) {
            triggerSubwayRef.current('descend');
            return;
          }
          if (hitId === SUBWAY_BOARD_ID) {
            triggerSubwayRef.current('board');
            return;
          }
          if (hitId === RETURN_EARTH_ID) {
            actionsRef.current.sayPing('Départ de New York : retour sur la carte de la Terre 🌍 !');
            actionsRef.current.quip('Retour sur Terre !');
            actionsRef.current.navigatePlanet('earth');
            return;
          }
          const w = WORLDS_BY_ID[hitId];
          if (w && !isWorldUnlocked(w, playerDoneRef.current)) {
            const req = w.requiresModuleId ? getRequiredWorldName(w.requiresModuleId) : '';
            actionsRef.current.sayPing(`🔒 Termine d’abord « ${req} » pour entrer dans ce bâtiment.`);
            actionsRef.current.quip('Accès bâtiment verrouillé !');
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

    let frameId = 0;
    const timerRef = { current: 0 };
    let prev = performance.now();
    let disposed = false;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      const c = navRef.current;
      let moving = false;

      let prevNearAction: 'descend' | 'board' | 'exit_up' | null = null;
      const bgColor = scene.background as THREE.Color;
      const fogObj = scene.fog as THREE.FogExp2;

      if (!c.subwayRiding) {
        if (c.targetPos) {
          c.posX = THREE.MathUtils.damp(c.posX, c.targetPos.x, 4.2, dt);
          c.posZ = THREE.MathUtils.damp(c.posZ, c.targetPos.z, 4.2, dt);
          c.yaw = THREE.MathUtils.damp(c.yaw, c.targetPos.yaw, 4.8, dt);
          c.pitch = THREE.MathUtils.damp(c.pitch, 0.04, 4.8, dt);
          moving = true;
          if (
            Math.hypot(c.posX - c.targetPos.x, c.posZ - c.targetPos.z) < 0.08 &&
            Math.abs(c.yaw - c.targetPos.yaw) < 0.02
          ) {
            c.targetPos = null;
          }
        }

        if (c.keys.has('ArrowLeft') || c.keys.has('KeyQ')) c.yaw += 1.65 * dt;
        if (c.keys.has('ArrowRight') || c.keys.has('KeyD')) c.yaw -= 1.65 * dt;

        const walkSpeed = (c.inSubway && c.posX < 15.2 ? 5.2 : 7.0) * dt;
        _forward.set(-Math.sin(c.yaw), 0, -Math.cos(c.yaw));
        _right.crossVectors(_forward, _up).normalize();

        let dx = 0;
        let dz = 0;
        if (c.keys.has('ArrowUp') || c.keys.has('KeyW') || c.keys.has('KeyZ')) {
          dx += _forward.x * walkSpeed;
          dz += _forward.z * walkSpeed;
          moving = true;
        }
        if (c.keys.has('ArrowDown') || c.keys.has('KeyS')) {
          dx -= _forward.x * walkSpeed;
          dz -= _forward.z * walkSpeed;
          moving = true;
        }

        const nx = c.posX + dx;
        const nz = c.posZ + dz;

        if (c.inSubway) {
          // Walkable bounds inside descending stairwell -> platform -> open subway doorway
          const inStairs = nx >= 6.0 && nx <= 14.9 && Math.abs(nz - NYC_SUBWAY_CENTER_Z) <= 0.92;
          const onPlatform = nx >= 14.9 && nx <= 30.8 && nz >= -8.15 && nz <= -3.55;
          const inDoorway = nx >= 21.65 && nx <= 24.35 && nz > -3.55 && nz <= -1.2;
          if (inStairs || onPlatform || inDoorway) {
            c.posX = nx;
            c.posZ = nz;
          } else if (nx < 6.0 && Math.abs(nz - NYC_SUBWAY_CENTER_Z) <= 1.2) {
            // Walk smoothly back up onto Fifth Avenue
            c.posX = nx;
            c.posZ = nz;
            c.inSubway = false;
            setInSubwayUi(false);
          }
        } else {
          // Allow walking straight down East sidewalk gap into the NYC Subway stairs!
          const enteringStairs = nx > 6.6 && Math.abs(nz - NYC_SUBWAY_CENTER_Z) <= 1.05;
          if (enteringStairs) {
            c.posX = nx;
            c.posZ = nz;
            c.inSubway = true;
            setInSubwayUi(true);
            actionsRef.current.sayPing(
              '🚇 Tu descends dans la station Times Sq – 42 St ! Avance sur le quai et monte dans la rame Express (E) pour rentrer sur Terre.'
            );
          } else {
            // Walkable Manhattan street grid (5th Ave + adjacent East-West 42nd St & 57th St)
            const in5th = nx >= -7.2 && nx <= 6.8 && nz >= -60.0 && nz <= 40.0;
            const in42nd = nz >= 9.0 && nz <= 23.0 && nx >= -52.0 && nx <= 52.0;
            const in57th = nz >= -59.0 && nz <= -45.0 && nx >= -52.0 && nx <= 52.0;
            if (in5th || in42nd || in57th) {
              c.posX = nx;
              c.posZ = nz;
            } else {
              // Slide smoothly along walls/curbs when pressing diagonally
              const tryX5 = nx >= -7.2 && nx <= 6.8 && c.posZ >= -60.0 && c.posZ <= 40.0;
              const tryX42 = c.posZ >= 9.0 && c.posZ <= 23.0 && nx >= -52.0 && nx <= 52.0;
              const tryX57 = c.posZ >= -59.0 && c.posZ <= -45.0 && nx >= -52.0 && nx <= 52.0;
              if (tryX5 || tryX42 || tryX57) c.posX = nx;

              const tryZ5 = c.posX >= -7.2 && c.posX <= 6.8 && nz >= -60.0 && nz <= 40.0;
              const tryZ42 = nz >= 9.0 && nz <= 23.0 && c.posX >= -52.0 && c.posX <= 52.0;
              const tryZ57 = nz >= -59.0 && nz <= -45.0 && c.posX >= -52.0 && c.posX <= 52.0;
              if (tryZ5 || tryZ42 || tryZ57) c.posZ = nz;
            }
          }
        }

        // Auto-board when walking straight through the open sliding double doors into the carriage
        if (
          c.inSubway &&
          !c.subwayBoarded &&
          c.posX >= 21.5 &&
          c.posX <= 24.5 &&
          c.posZ >= -2.75
        ) {
          triggerSubwayRef.current('board');
        }

        // Contextual prompt calculation
        if (!c.inSubway && Math.hypot(c.posX - NYC_SUBWAY_STAIR_START_X, c.posZ - NYC_SUBWAY_CENTER_Z) < 4.5) {
          prevNearAction = 'descend';
        } else if (c.inSubway && c.posX >= 18.0 && c.posX <= 28.0 && c.posZ >= -5.2) {
          prevNearAction = 'board';
        } else if (c.inSubway && c.posX <= 16.2 && Math.abs(c.posZ - NYC_SUBWAY_CENTER_Z) < 1.8) {
          prevNearAction = 'exit_up';
        }
        setNearbySubwayAction((cur) => (cur === prevNearAction ? cur : prevNearAction));
      } else {
        // Animated NYC Subway Train Departure Sequence:
        // 0..1.15s: sliding doors close; 1.15s+: accelerate East into unlit dark tunnel;
        // deep in tunnel (x >= 68): fade to black, then return to Earth (x >= 82)!
        c.subwayRideT += dt;
        subwayAssets.doorIndicatorMat.color.setHex(c.subwayRideT < 0.8 ? 0xf59e0b : 0xef4444);
        subwayAssets.trainDoorLeft.position.x = THREE.MathUtils.damp(
          subwayAssets.trainDoorLeft.position.x,
          -0.61,
          5.6,
          dt
        );
        subwayAssets.trainDoorRight.position.x = THREE.MathUtils.damp(
          subwayAssets.trainDoorRight.position.x,
          0.61,
          5.6,
          dt
        );
        c.posZ = THREE.MathUtils.damp(c.posZ, -1.45, 5.2, dt);

        if (c.subwayRideT >= 1.15) {
          const accelT = c.subwayRideT - 1.15;
          const trainSpeed = Math.min(24.0, accelT * 7.2);
          const tx = trainSpeed * dt;
          c.trainOffsetX += tx;
          subwayAssets.trainGroup.position.x = NYC_SUBWAY_TRAIN_HOME_X + c.trainOffsetX;
          c.posX += tx;

          if (!c.subwayTunnelPinged && subwayAssets.trainGroup.position.x > 33.0) {
            c.subwayTunnelPinged = true;
            actionsRef.current.sayPing(
              '🌑 La rame quitte Times Sq – 42 St et s’enfonce dans le tunnel obscur · Retour vers la Terre...'
            );
          }
          if (!c.subwayFadeStarted && subwayAssets.trainGroup.position.x >= 68.0) {
            c.subwayFadeStarted = true;
            setSubwayFadeBlack(true);
          }
          if (!c.subwayExitTriggered && subwayAssets.trainGroup.position.x >= 82.0) {
            c.subwayExitTriggered = true;
            actionsRef.current.navigatePlanet('earth');
          }
        } else {
          c.posX = THREE.MathUtils.damp(c.posX, NYC_SUBWAY_TRAIN_HOME_X, 4.0, dt);
        }
        setNearbySubwayAction(null);
      }

      if (moving && !c.subwayRiding) c.stepPhase += dt * 9;

      const floorY = c.inSubway ? getNycSubwayFloorY(c.posX) : 0;
      const eyeY = floorY + (c.inSubway && c.subwayRiding ? 1.62 : 1.72) + Math.sin(c.stepPhase) * (moving && !c.subwayRiding ? 0.032 : 0);
      const rideShake = c.subwayRiding && c.subwayRideT > 1.25 ? Math.sin(now * 0.038) * 0.012 : 0;
      camera.position.set(c.posX, eyeY + rideShake, c.posZ);
      camera.rotation.set(c.pitch, c.yaw, 0);

      // Smooth lighting & fog transition: Manhattan street <-> Subway Hall <-> Dark Tunnel
      const inDarkTunnel = c.inSubway && subwayAssets.trainGroup.position.x > 31.5;
      const inSubwayHall = c.inSubway && c.posX > 13.8;
      if (inDarkTunnel) {
        bgColor.lerp(_skyTunnel, Math.min(1, dt * 6));
        fogObj.color.copy(bgColor);
        fogObj.density = THREE.MathUtils.damp(fogObj.density, 0.022, 4, dt);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.05, 5, dt);
        sunsetKey.intensity = THREE.MathUtils.damp(sunsetKey.intensity, 0, 6, dt);
      } else if (inSubwayHall) {
        bgColor.lerp(_skySubway, Math.min(1, dt * 6));
        fogObj.color.copy(bgColor);
        fogObj.density = THREE.MathUtils.damp(fogObj.density, 0.0085, 5, dt);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.72, 5, dt);
        sunsetKey.intensity = THREE.MathUtils.damp(sunsetKey.intensity, 0, 6, dt);
      } else {
        bgColor.lerp(_skyStreet, Math.min(1, dt * 5));
        fogObj.color.lerp(_fogStreet, Math.min(1, dt * 5));
        fogObj.density = THREE.MathUtils.damp(fogObj.density, 0.0082, 4, dt);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.95, 4, dt);
        sunsetKey.intensity = THREE.MathUtils.damp(sunsetKey.intensity, 1.8, 4, dt);
      }

      // Move NYC realistic vehicles & spin wheels
      cabs.forEach((cab) => {
        cab.group.position.z += cab.dir * cab.speed * dt;
        const spin = (cab.speed * dt) / 0.34;
        cab.wheels.forEach((w) => {
          w.rotation.x += spin;
        });
        if (cab.dir > 0 && cab.group.position.z > 54) cab.group.position.z = -78;
        if (cab.dir < 0 && cab.group.position.z < -78) cab.group.position.z = 54;
      });

      // Animate realistic Manhattan pedestrians (heel-toe ankle pitch, shoulder roll, standing chatters, steam vents, beacons & traffic lights)
      const pedTime = now * 0.001;
      for (let i = 0; i < nycPedestrians.length; i++) {
        const ped = nycPedestrians[i];
        if (ped.stationary) {
          // Subtle lively conversation posture & head nods
          ped.torso.position.y = 0.92 + Math.sin(pedTime * 1.8 + ped.phase) * 0.006;
          ped.headGroup.rotation.x = Math.sin(pedTime * 2.1 + ped.phase) * 0.08;
          ped.headGroup.rotation.y = Math.sin(pedTime * 0.9 + ped.phase) * 0.12;
          ped.shoulderR.rotation.x = ped.holdsCup ? -0.42 : -0.25 + Math.sin(pedTime * 2.4 + ped.phase) * 0.18;
          ped.elbowR.rotation.x = ped.holdsCup ? -0.95 : -0.68 + Math.sin(pedTime * 2.4 + ped.phase) * 0.14;
          ped.shoulderL.rotation.x = -0.1 + Math.cos(pedTime * 1.6 + ped.phase) * 0.08;
          ped.elbowL.rotation.x = -0.28;
          continue;
        }
        const prevX = ped.group.position.x;
        const prevZ = ped.group.position.z;
        let nextZ = prevZ + ped.dir * ped.speed * dt;
        let nextX = prevX;

        if (ped.segment === 'west') {
          if (ped.dir > 0 && nextZ > 52) nextZ = -58;
          if (ped.dir < 0 && nextZ < -58) nextZ = 52;
          nextX = THREE.MathUtils.damp(prevX, ped.laneX, 4.0, dt);
        } else if (ped.segment === 'east_north') {
          // Stay cleanly north of the subway kiosk railings (z <= -7.35), smoothly turning around onto the opposite lane
          const turnStart = -9.6;
          const turnLimit = -7.35;
          if (ped.dir > 0 && nextZ >= turnLimit) {
            ped.dir = -1;
            const tmp = ped.laneX;
            ped.laneX = ped.altLaneX;
            ped.altLaneX = tmp;
            nextZ = turnLimit;
          } else if (ped.dir < 0 && nextZ < -58) {
            nextZ = -58;
            ped.dir = 1;
            const tmp = ped.laneX;
            ped.laneX = ped.altLaneX;
            ped.altLaneX = tmp;
          }
          const nearTurn = nextZ > turnStart ? (nextZ - turnStart) / (turnLimit - turnStart) : 0;
          const targetX = ped.dir > 0 && nearTurn > 0 ? THREE.MathUtils.lerp(ped.laneX, ped.altLaneX, nearTurn * 0.48) : ped.laneX;
          nextX = THREE.MathUtils.damp(prevX, targetX, 5.0, dt);
        } else {
          // Stay cleanly south of the subway kiosk railings (z >= -2.65), smoothly turning around onto the opposite lane
          const turnStart = -0.4;
          const turnLimit = -2.65;
          if (ped.dir < 0 && nextZ <= turnLimit) {
            ped.dir = 1;
            const tmp = ped.laneX;
            ped.laneX = ped.altLaneX;
            ped.altLaneX = tmp;
            nextZ = turnLimit;
          } else if (ped.dir > 0 && nextZ > 52) {
            nextZ = 52;
            ped.dir = -1;
            const tmp = ped.laneX;
            ped.laneX = ped.altLaneX;
            ped.altLaneX = tmp;
          }
          const nearTurn = nextZ < turnStart ? (turnStart - nextZ) / (turnStart - turnLimit) : 0;
          const targetX = ped.dir < 0 && nearTurn > 0 ? THREE.MathUtils.lerp(ped.laneX, ped.altLaneX, nearTurn * 0.48) : ped.laneX;
          nextX = THREE.MathUtils.damp(prevX, targetX, 5.0, dt);
        }

        // Hard safety exclusion around the NYC subway entrance stairwell & iron railings (x: 6.3..15.3, z: -6.8..-3.2)
        if (nextX > 6.3 && nextX < 15.3 && nextZ > -6.8 && nextZ < -3.2) {
          nextZ = ped.segment === 'east_north' ? -7.35 : -2.65;
        }

        ped.group.position.x = nextX;
        ped.group.position.z = nextZ;

        // Smoothly orient pedestrian along their actual walking vector so lane turns look natural
        const mvX = nextX - prevX;
        const mvZ = nextZ - prevZ;
        if (Math.hypot(mvX, mvZ) > 0.0005) {
          const desiredYaw = Math.atan2(mvX, mvZ);
          let diff = desiredYaw - ped.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          ped.group.rotation.y += diff * Math.min(1, dt * 8.5);
        }

        const gait = pedTime * ped.speed * 4.5 + ped.phase;
        const stride = Math.sin(gait);
        const swingCos = Math.cos(gait);
        ped.torso.position.y = 0.92 + Math.abs(swingCos) * 0.019;
        ped.torso.rotation.y = stride * 0.068;
        ped.torso.rotation.z = swingCos * 0.018;
        ped.headGroup.rotation.y = -stride * 0.032 + Math.sin(pedTime * 0.65 + ped.phase) * 0.06;
        ped.headGroup.rotation.x = ped.holdsPhone ? 0.34 : 0;
        ped.hipL.rotation.x = stride * 0.44;
        ped.kneeL.rotation.x = Math.max(0.04, -swingCos * 0.62);
        ped.footL.rotation.x = -stride * 0.24 + Math.max(0, swingCos) * 0.16;
        ped.hipR.rotation.x = -stride * 0.44;
        ped.kneeR.rotation.x = Math.max(0.04, swingCos * 0.62);
        ped.footR.rotation.x = stride * 0.24 + Math.max(0, -swingCos) * 0.16;
        ped.shoulderL.rotation.x = -stride * 0.36;
        ped.elbowL.rotation.x = -0.22 - Math.max(0, -stride) * 0.26;
        if (ped.holdsCup) {
          ped.shoulderR.rotation.x = -0.35 + stride * 0.06;
          ped.elbowR.rotation.x = -0.94;
        } else if (ped.holdsPhone) {
          ped.shoulderR.rotation.x = -0.48 + stride * 0.05;
          ped.elbowR.rotation.x = -1.06;
        } else {
          ped.shoulderR.rotation.x = stride * 0.36;
          ped.elbowR.rotation.x = -0.22 - Math.max(0, stride) * 0.26;
        }
      }

      // Softly drifting Manhattan manhole steam wisps
      for (let i = 0; i < steamPuffs.length; i++) {
        const sp = steamPuffs[i];
        const cycle = (pedTime * 0.38 + sp.offset) % 1;
        sp.mesh.position.set(
          sp.baseX + Math.sin(pedTime * 0.9 + sp.offset * 5) * (0.18 + cycle * 0.65),
          0.18 + cycle * 2.8,
          sp.baseZ + cycle * 0.55
        );
        sp.mesh.scale.setScalar(0.45 + cycle * 1.35);
      }
      // Subtle blinking aviation warning beacons atop skyscrapers
      const beaconOn = Math.sin(pedTime * 2.6) > 0;
      for (let i = 0; i < aviationBeacons.length; i++) {
        aviationBeacons[i].visible = beaconOn;
      }
      // Cycle traffic signal red/green phase smoothly every ~11s
      const sigPhase = Math.floor(pedTime / 11) % 2;
      signalLightMats.forEach((sl, idx) => {
        const greenOn = (idx + sigPhase) % 2 === 0;
        sl.r.color.setHex(greenOn ? 0x3b0c0c : 0xef4444);
        sl.g.color.setHex(greenOn ? 0x22c55e : 0x0b3b1e);
      });

      // Animate discreet high-altitude Kaido-style Azure Dragon weaving across Manhattan sky
      const dragonElapsed = now * 0.001;
      const headU = dragonElapsed * 0.13 + 0.22;
      const segStep = 0.021;

      evalDragonPath(headU, _dragonPos);
      evalDragonPath(headU + 0.02, _dragonNext);
      _dragonDir.subVectors(_dragonNext, _dragonPos).normalize();
      _dragonSide.crossVectors(_dragonDir, _up).normalize();

      const headWave = Math.sin(dragonElapsed * 2.4) * 0.42;
      dragonHead.position.copy(_dragonPos).addScaledVector(_dragonSide, headWave);
      _dragonNext.addScaledVector(_dragonSide, Math.sin(dragonElapsed * 2.4 + 0.2) * 0.42);
      dragonHead.lookAt(_dragonNext);

      for (let i = 0; i < dragonSegments.length; i++) {
        const segU = headU - (i + 1) * segStep;
        const aheadU = headU - i * segStep;
        evalDragonPath(segU, _dragonPos);
        evalDragonPath(aheadU, _dragonNext);
        _dragonDir.subVectors(_dragonNext, _dragonPos).normalize();
        _dragonSide.crossVectors(_dragonDir, _up).normalize();

        const phase = dragonElapsed * 2.4 - (i + 1) * 0.42;
        const lateral = Math.sin(phase) * (0.45 + i * 0.025);
        const vertical = Math.cos(phase * 0.85) * (0.22 + i * 0.012);
        const seg = dragonSegments[i];
        seg.position.copy(_dragonPos).addScaledVector(_dragonSide, lateral);
        seg.position.y += vertical;

        const aheadPhase = dragonElapsed * 2.4 - i * 0.42;
        _dragonNext.addScaledVector(_dragonSide, Math.sin(aheadPhase) * (0.45 + Math.max(0, i - 1) * 0.025));
        _dragonNext.y += Math.cos(aheadPhase * 0.85) * (0.22 + Math.max(0, i - 1) * 0.012);
        seg.lookAt(_dragonNext);
      }

      dragonLimbs.forEach((limb, idx) => {
        limb.rotation.x = Math.sin(dragonElapsed * 2.1 + idx * 1.4) * 0.18;
      });
      dragonClouds.forEach((cloud, idx) => {
        const s = 0.92 + Math.sin(dragonElapsed * 1.8 + idx * 1.3) * 0.12;
        cloud.scale.set(s, s, s);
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

  const handleOpenBuilding = (worldId: string) => {
    const world = WORLDS_BY_ID[worldId];
    if (!world) return;
    if (!isWorldUnlocked(world, player.done)) {
      const req = world.requiresModuleId ? getRequiredWorldName(world.requiresModuleId) : '';
      sayPing(`🔒 Termine d’abord « ${req} » pour accéder à ce bâtiment.`);
      quip('Bâtiment verrouillé !');
      return;
    }
    openWorld(worldId);
  };

  const walkToBuilding = (worldId: string) => {
    const spec = NY_BUILDING_MODULES.find((m) => m.worldId === worldId);
    if (spec) {
      navRef.current.targetPos = { ...spec.focusPos };
    }
  };

  const holdKey = (code: string, active: boolean) => {
    navRef.current.targetPos = null;
    if (active) navRef.current.keys.add(code);
    else navRef.current.keys.delete(code);
  };

  const hoveredWorld = hoveredWorldId ? WORLDS_BY_ID[hoveredWorldId] : null;
  const hoveredUnlocked = hoveredWorld ? isWorldUnlocked(hoveredWorld, player.done) : true;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white">
            🗽 New York 3D · Cité Téléphonie
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Vue à la première personne dans Manhattan : avance avec WASD/Flèches et clique sur les
            enseignes discrètes intégrées aux façades des immeubles.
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
            onClick={() => navigatePlanet('earth')}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            🌍 Retour sur Terre
          </button>
        </div>
      </div>

      {/* Unobstructed 3D Viewport */}
      <div
        ref={viewportRef}
        className="relative game-viewport w-full overflow-hidden rounded-xl border-2 border-teal-700/60 bg-[#0b162c] shadow-2xl touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div
          ref={mountRef}
          className={`h-full w-full ${hoveredWorldId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
        />

        {/* Smooth Dark-Tunnel Fade Curtain right before returning to Earth */}
        <div
          className={`pointer-events-none absolute inset-0 z-30 bg-black transition-opacity duration-500 ${
            subwayFadeBlack ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Minimal Crosshair */}
        {!subwayRiding && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-teal-200/50"
          />
        )}

        {/* Active Station Status Badge */}
        {inSubwayUi && !subwayFadeBlack && (
          <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-lg border border-emerald-500/45 bg-[#07161b]/92 px-3 py-1.5 text-xs font-semibold text-emerald-200">
            {subwayRiding
              ? '🚇 Ligne (E) Express · Départ vers la Terre...'
              : '🚇 Times Sq – 42 St · Quai Express (E)'}
          </div>
        )}

        {/* Minimal Top-Left Building / Subway Inspection Hint */}
        {!inSubwayUi &&
          (hoveredWorldId === SUBWAY_DESCEND_ID || hoveredWorldId === RETURN_EARTH_ID ? (
            <div className="pointer-events-none absolute left-4 top-4 rounded-lg border border-emerald-500/45 bg-[#07161b]/92 px-3.5 py-2 text-xs text-teal-50">
              <div className="font-bold text-emerald-300">🚇 SUBWAY · Return to Earth</div>
              <div className="mt-0.5 text-teal-100/80">Cliquer pour descendre prendre la rame Express (E)</div>
            </div>
          ) : (
            hoveredWorld && (
              <div className="pointer-events-none absolute left-4 top-4 rounded-lg border border-teal-500/45 bg-[#07161b]/92 px-3.5 py-2 text-xs text-teal-50">
                <div className="font-bold text-amber-300">
                  {hoveredWorld.ic} {hoveredWorld.n}
                </div>
                <div className="mt-0.5 text-teal-100/80">
                  {hoveredUnlocked
                    ? 'Cliquer sur la plaque pour entrer dans ce module'
                    : '🔒 Verrouillé · termine le module requis'}
                </div>
              </div>
            )
          ))}

        {/* Mobile-friendly Contextual Subway Action Button (positioned clear of TouchDPad) */}
        {!subwayRiding && nearbySubwayAction && (
          <button
            type="button"
            onClick={() => triggerSubwayRef.current(nearbySubwayAction)}
            className="absolute right-3 bottom-16 z-20 min-h-[44px] rounded-xl border border-emerald-400/75 bg-emerald-950/95 px-4 py-2 text-xs sm:text-sm font-bold text-emerald-100 shadow-lg hover:bg-emerald-900 cursor-pointer"
          >
            {nearbySubwayAction === 'descend'
              ? '🚇 [E] Descendre au métro'
              : nearbySubwayAction === 'board'
                ? '🚇 [E] Monter dans la rame · Terre'
                : '🗽 [E] Remonter 5e Avenue'}
          </button>
        )}

        {/* Collapsible Bottom Control Dock */}
        {!subwayRiding && (
          <div className="absolute bottom-3 left-1/2 z-20 w-[min(820px,94%)] -translate-x-1/2 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setDockOpen((o) => !o)}
              className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-teal-700/70 bg-[#07161b]/95 px-3 py-1.5 text-[11px] font-semibold text-teal-100 hover:text-white cursor-pointer"
            >
              {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
              {dockOpen ? 'Masquer les commandes' : 'Bâtiments Téléphonie'}
            </button>

            {dockOpen && (
              <div className="max-h-[46dvh] w-full overflow-y-auto rounded-xl border border-teal-700/70 bg-[#07161b]/95 p-3 shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {NY_BUILDING_MODULES.map((m) => {
                      const world = WORLDS_BY_ID[m.worldId];
                      const unlocked = world ? isWorldUnlocked(world, player.done) : true;
                      const mod = world?.moduleId ? MODULES_BY_ID[world.moduleId] : undefined;
                      const doneLv = mod
                        ? mod.lv.filter((_, i) => Boolean(player.done[levelKey(mod.id, i)])).length
                        : 0;
                      return (
                        <div key={m.worldId} className="flex items-center rounded-lg border border-teal-800/75 bg-[#0b2228]">
                          <button
                            type="button"
                            onClick={() => {
                              if (navRef.current.inSubway) {
                                triggerSubwayRef.current('exit_up');
                              }
                              walkToBuilding(m.worldId);
                            }}
                            title={`Marcher vers ${m.label}`}
                            className="border-r border-teal-800/75 px-2.5 py-2 text-xs text-teal-200/80 hover:bg-teal-900/50 hover:text-white rounded-l-lg cursor-pointer"
                          >
                            <Building2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenBuilding(m.worldId)}
                            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-r-lg cursor-pointer ${
                              unlocked ? 'text-white hover:bg-teal-900/50' : 'text-teal-200/50 hover:bg-teal-900/35'
                            }`}
                          >
                            {!unlocked && <Lock className="h-3.5 w-3.5 text-teal-200/50" />}
                            <span>{m.label}</span>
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
                      onClick={() => {
                        setDockOpen(false);
                        triggerSubwayRef.current('descend');
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-blue-500/60 bg-blue-950/90 px-3 py-2 text-xs font-semibold text-blue-100 hover:bg-blue-900 cursor-pointer whitespace-nowrap"
                    >
                      🚇 Métro · Terre
                    </button>
                    <button
                      type="button"
                      onClick={() => navigatePlanet('earth')}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-500/60 bg-emerald-950/90 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900 cursor-pointer whitespace-nowrap"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      Sortie · Terre
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {!subwayRiding && <TouchDPad onHold={holdKey} />}
      </div>
    </div>
  );
}
