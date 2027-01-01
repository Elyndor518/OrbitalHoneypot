import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useQuest } from '../../context/QuestContext';
import { startLaunchAudio } from '../../utils/sound';
import {
  attachStudioEnvironment,
  buildRealisticRocket3D,
  buildSpaceStation3D,
  createDetailedEarthTexture,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import {
  createDeepSpaceBackdrop,
  createOrbitalStarfield,
} from '../worlds/scenes/earthRealism';

type Phase = 'pad' | 'ign' | 'lift' | 'maxq' | 'sep' | 'orb' | 'dock';

const _skyColor = new THREE.Color();
const _cSky = new THREE.Color(0x6eb5e8);
const _cStrato = new THREE.Color(0x16418a);
const _cSpace = new THREE.Color(0x000105);
const _camTarget = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _lookDesired = new THREE.Vector3();
const _cHotSmoke = new THREE.Color(0xff9b45);
const _cWarmSmoke = new THREE.Color(0xfcd39d);
const _cCoolSmoke = new THREE.Color(0xf1f5f9);
const _cCryo = new THREE.Color(0xe0f2fe);

// Orbital frame anchors after atmospheric exit (t = 15.0s)
const T_ORBIT_START = 15.0;
const T_DOCK_START = 17.4;
const T_SOFT_CAPTURE = 20.6;
const T_HARD_DOCK = 21.3;
const T_END = 23.2;

export function RocketLaunch() {
  const { rocketLaunchActive, cancelRocketLaunch, sayPing, muted } = useQuest();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const cancelRef = useRef(cancelRocketLaunch);
  cancelRef.current = cancelRocketLaunch;

  const [phase, setPhase] = useState<Phase>('pad');
  const [banner, setBanner] = useState('T-6 · SÉQUENCE FINALE');
  const [phaseLabel, setPhaseLabel] = useState('PRÉPARATION PAS DE TIR');
  const [alt, setAlt] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [mach, setMach] = useState('0.00');
  const [gForce, setGForce] = useState('1.0');
  const [fuel1, setFuel1] = useState(100);
  const [fuel2, setFuel2] = useState(100);
  const [tLabel, setTLabel] = useState('T-6.0 s');
  const [dockRange, setDockRange] = useState<string | null>(null);
  const [relVel, setRelVel] = useState<string | null>(null);
  const [docked, setDocked] = useState(false);

  useEffect(() => {
    if (!rocketLaunchActive) return;

    setPhase('pad');
    setBanner('T-6 · VÉRIFICATION ERGOLS');
    setPhaseLabel('PRÉPARATION PAS DE TIR');
    setAlt(0);
    setSpeed(0);
    setMach('0.00');
    setGForce('1.0');
    setFuel1(100);
    setFuel2(100);
    setTLabel('T-6.0 s');
    setDockRange(null);
    setRelVel(null);
    setDocked(false);

    sayPing('Décollage orbital en cours 🚀 : ascension, mise en orbite et arrimage à la station !');

    const audio = startLaunchAudio(muted);
    const container = mountRef.current;
    if (!container) {
      return () => audio.stop();
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = _cSky.clone();
    scene.fog = new THREE.FogExp2(0x8bc5ef, 0.0045);
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      52,
      (container.clientWidth || 1000) / (container.clientHeight || 600),
      0.1,
      2000
    );
    camera.position.set(11.5, 4.2, 16.5);
    _camTarget.copy(camera.position);
    _lookTarget.set(0, 4.2, 0);
    camera.lookAt(_lookTarget);

    const disposables: { dispose(): void }[] = [envTex];
    const track = <T extends { dispose(): void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    // Lighting Rig
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x3f4e3a, 0.9);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
    sun.position.set(45, 70, 38);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -24;
    sun.shadow.camera.right = 24;
    sun.shadow.camera.top = 32;
    sun.shadow.camera.bottom = -16;
    scene.add(sun);

    const enginePointLight = new THREE.PointLight(0xff8a2b, 0, 75, 1.4);
    scene.add(enginePointLight);
    const padBounceLight = new THREE.PointLight(0xff7722, 0, 46, 1.5);
    padBounceLight.position.set(0, 2.5, 0);
    scene.add(padBounceLight);

    // Reusable soft radial glow CanvasTexture for plumes, flare, embers & fire-lit smoke
    const softGlowCan = document.createElement('canvas');
    softGlowCan.width = 128;
    softGlowCan.height = 128;
    const sgCtx = softGlowCan.getContext('2d')!;
    const sgGrad = sgCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
    sgGrad.addColorStop(0, 'rgba(255,255,255,1)');
    sgGrad.addColorStop(0.28, 'rgba(255,244,224,0.82)');
    sgGrad.addColorStop(0.62, 'rgba(255,200,140,0.28)');
    sgGrad.addColorStop(1, 'rgba(255,140,60,0)');
    sgCtx.fillStyle = sgGrad;
    sgCtx.fillRect(0, 0, 128, 128);
    const softGlowTex = track(new THREE.CanvasTexture(softGlowCan));
    softGlowTex.colorSpace = THREE.SRGBColorSpace;

    // Soft puffy billowing smoke CanvasTexture
    const puffCan = document.createElement('canvas');
    puffCan.width = 128;
    puffCan.height = 128;
    const pCtx = puffCan.getContext('2d')!;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const dist = i === 0 ? 0 : 18 + (i % 3) * 7;
      const px = 64 + Math.cos(a) * dist;
      const py = 64 + Math.sin(a) * dist;
      const pr = i === 0 ? 40 : 28 + (i % 2) * 8;
      const pg = pCtx.createRadialGradient(px, py, 2, px, py, pr);
      pg.addColorStop(0, 'rgba(255,255,255,0.88)');
      pg.addColorStop(0.55, 'rgba(241,245,249,0.52)');
      pg.addColorStop(1, 'rgba(226,232,240,0)');
      pCtx.fillStyle = pg;
      pCtx.beginPath();
      pCtx.arc(px, py, pr, 0, Math.PI * 2);
      pCtx.fill();
    }
    const smokePuffTex = track(new THREE.CanvasTexture(puffCan));
    smokePuffTex.colorSpace = THREE.SRGBColorSpace;

    // Coastal Launchpad & Natural Surrounding Terrain (Cape-style coastal spaceport)
    const padGroup = new THREE.Group();
    const grassCanvas = document.createElement('canvas');
    grassCanvas.width = 512;
    grassCanvas.height = 512;
    const gctx = grassCanvas.getContext('2d')!;
    gctx.fillStyle = '#264522';
    gctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4200; i++) {
      gctx.fillStyle =
        i % 4 === 0
          ? 'rgba(72, 128, 52, 0.42)'
          : i % 4 === 1
            ? 'rgba(32, 74, 28, 0.46)'
            : i % 4 === 2
              ? 'rgba(104, 150, 56, 0.25)'
              : 'rgba(66, 52, 34, 0.22)';
      gctx.fillRect((i * 73) % 512, (i * 151) % 512, 3 + (i % 3), 3 + (i % 2));
    }
    const grassTex = track(new THREE.CanvasTexture(grassCanvas));
    grassTex.colorSpace = THREE.SRGBColorSpace;
    grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(22, 22);
    grassTex.anisotropy = maxAniso;

    const terrainGeo = new THREE.CircleGeometry(145, 56);
    const terrainMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.94,
      metalness: 0.03,
    });
    const seaGeo = new THREE.RingGeometry(118, 520, 56);
    const seaMat = new THREE.MeshStandardMaterial({
      color: 0x0b4a78,
      roughness: 0.18,
      metalness: 0.58,
    });
    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.86,
      metalness: 0.08,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.44,
      metalness: 0.8,
    });
    const tankWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.32,
      metalness: 0.35,
    });
    const warnMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      roughness: 0.42,
    });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.92 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.82 });
    [terrainGeo, terrainMat, seaGeo, seaMat, concreteMat, steelMat, tankWhiteMat, warnMat, trunkMat, leafMat].forEach(track);

    const ground = new THREE.Mesh(terrainGeo, terrainMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    padGroup.add(ground);

    // Subtle sandy beach collar separating grassy peninsula from Atlantic ocean
    const beachGeo = track(new THREE.RingGeometry(114, 126, 48));
    const beachMat = track(new THREE.MeshStandardMaterial({ color: 0xd6c39c, roughness: 0.95 }));
    const beachRing = new THREE.Mesh(beachGeo, beachMat);
    beachRing.rotation.x = -Math.PI / 2;
    beachRing.position.y = -0.05;
    padGroup.add(beachRing);

    const ocean = new THREE.Mesh(seaGeo, seaMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.18;
    padGroup.add(ocean);

    // Procedural weathered concrete crawlerway texture with joint slabs & yellow safety shoulder lines
    const roadCanvas = document.createElement('canvas');
    roadCanvas.width = 256;
    roadCanvas.height = 512;
    const rctx = roadCanvas.getContext('2d')!;
    rctx.fillStyle = '#5c6673';
    rctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 1600; i++) {
      rctx.fillStyle = i % 2 === 0 ? 'rgba(30,41,59,0.22)' : 'rgba(148,163,184,0.18)';
      rctx.fillRect((i * 41) % 256, (i * 83) % 512, 3 + (i % 5), 6 + (i % 8));
    }
    rctx.fillStyle = '#eab308';
    rctx.fillRect(10, 0, 8, 512);
    rctx.fillRect(238, 0, 8, 512);
    rctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    for (let y = 16; y < 512; y += 64) {
      rctx.fillRect(124, y, 8, 30);
    }
    rctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
    rctx.lineWidth = 2;
    for (let y = 0; y < 512; y += 64) {
      rctx.beginPath(); rctx.moveTo(0, y); rctx.lineTo(256, y); rctx.stroke();
    }
    const crawlerTex = track(new THREE.CanvasTexture(roadCanvas));
    crawlerTex.colorSpace = THREE.SRGBColorSpace;
    crawlerTex.wrapS = crawlerTex.wrapT = THREE.RepeatWrapping;
    crawlerTex.repeat.set(1, 7);
    crawlerTex.anisotropy = maxAniso;
    const crawlerMat = track(new THREE.MeshStandardMaterial({ map: crawlerTex, roughness: 0.86, metalness: 0.08 }));

    // Paved crawlerway / access road stretching toward the launchpad with safety edge bollards
    const roadMesh = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.1, 95)), crawlerMat);
    roadMesh.position.set(0, 0.05, 52);
    roadMesh.receiveShadow = true;
    padGroup.add(roadMesh);

    const bollardGeo = track(new THREE.CylinderGeometry(0.09, 0.11, 0.72, 8));
    const bollardMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.2 }));
    for (let bz = 14; bz <= 58; bz += 8) {
      [-3.7, 3.7].forEach((bx) => {
        const b = new THREE.Mesh(bollardGeo, bollardMat);
        b.position.set(bx, 0.36, bz);
        padGroup.add(b);
      });
    }

    // Procedural weathered & scorched blast deck concrete texture with yellow hazard border & ELV-4 designation
    const deckCanvas = document.createElement('canvas');
    deckCanvas.width = 512;
    deckCanvas.height = 512;
    const dctx = deckCanvas.getContext('2d')!;
    dctx.fillStyle = '#64707d';
    dctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3200; i++) {
      dctx.fillStyle = i % 3 === 0 ? 'rgba(30, 41, 59, 0.28)' : 'rgba(180, 190, 200, 0.14)';
      dctx.fillRect((i * 59) % 512, (i * 107) % 512, 4 + (i % 6), 4 + (i % 6));
    }
    // Scorched circular blast apron around rocket center
    const scGrad = dctx.createRadialGradient(256, 256, 24, 256, 256, 175);
    scGrad.addColorStop(0, 'rgba(12, 16, 22, 0.85)');
    scGrad.addColorStop(0.55, 'rgba(28, 32, 38, 0.42)');
    scGrad.addColorStop(1, 'rgba(28, 32, 38, 0)');
    dctx.fillStyle = scGrad;
    dctx.fillRect(0, 0, 512, 512);
    // Painted yellow-and-black hazard perimeter stripes
    dctx.strokeStyle = '#eab308';
    dctx.lineWidth = 14;
    dctx.strokeRect(18, 18, 476, 476);
    dctx.fillStyle = '#18181b';
    for (let s = 18; s < 488; s += 32) {
      dctx.fillRect(s, 11, 14, 14);
      dctx.fillRect(s, 487, 14, 14);
    }
    dctx.fillStyle = 'rgba(248, 250, 252, 0.82)';
    dctx.font = 'bold 34px Inter, Arial, sans-serif';
    dctx.textAlign = 'center';
    dctx.fillText('PAD ELV-4', 256, 456);
    const deckTex = track(new THREE.CanvasTexture(deckCanvas));
    deckTex.colorSpace = THREE.SRGBColorSpace;
    deckTex.anisotropy = maxAniso;
    const deckTopMat = track(new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.84, metalness: 0.12 }));

    const deckGeo = new THREE.BoxGeometry(16.4, 1.25, 16.4);
    const trenchGeo = new THREE.BoxGeometry(4.6, 1.38, 22);
    const trenchMat = new THREE.MeshStandardMaterial({ color: 0x0b111b, roughness: 0.94 });
    const pipeSilverMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.78 }));
    const frostMat = track(new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.65, metalness: 0.1 }));
    const railYellowMat = track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.48, metalness: 0.35 }));
    const redBandMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.46, metalness: 0.22 }));
    const whiteBandMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.44, metalness: 0.2 }));
    [deckGeo, trenchGeo, trenchMat].forEach(track);

    const deck = new THREE.Mesh(deckGeo, [concreteMat, concreteMat, deckTopMat, concreteMat, concreteMat, concreteMat]);
    deck.position.y = 0.62;
    deck.receiveShadow = true;
    padGroup.add(deck);

    // Concrete access ramp sloping from crawlerway onto launch deck
    const rampGeo = track(new THREE.BoxGeometry(6.8, 1.2, 5.2));
    const ramp = new THREE.Mesh(rampGeo, concreteMat);
    ramp.position.set(0, 0.26, 9.6);
    ramp.rotation.x = 0.22;
    padGroup.add(ramp);

    // Reinforced blast trench & curved steel flame deflector wedge directly below rocket engines
    const trench = new THREE.Mesh(trenchGeo, trenchMat);
    trench.position.y = 0.67;
    padGroup.add(trench);
    const deflectorGeo = track(new THREE.CylinderGeometry(0.15, 2.2, 3.6, 4));
    const deflector = new THREE.Mesh(deflectorGeo, steelMat);
    deflector.rotation.y = Math.PI / 4;
    deflector.position.set(0, 0.9, 0);
    padGroup.add(deflector);
    // Angled steel deflector cooling ribs & side blast-plate liners
    const ribPlateGeo = track(new THREE.BoxGeometry(0.14, 1.9, 2.6));
    [-1.4, 1.4].forEach((rx) => {
      const rp = new THREE.Mesh(ribPlateGeo, pipeSilverMat);
      rp.position.set(rx, 0.96, 0);
      rp.rotation.z = rx > 0 ? -0.42 : 0.42;
      padGroup.add(rp);
    });
    // 4 Corner Mobile Launch Platform hold-down stanchions with hazard bands
    const stanchionGeo = track(new THREE.BoxGeometry(0.85, 1.35, 0.85));
    const stStripeGeo = track(new THREE.BoxGeometry(0.9, 0.24, 0.9));
    [[-7.4, -7.4], [7.4, -7.4], [-7.4, 7.4], [7.4, 7.4]].forEach(([sx, sz]) => {
      const st = new THREE.Mesh(stanchionGeo, concreteMat);
      st.position.set(sx, 1.92, sz);
      const stBand = new THREE.Mesh(stStripeGeo, warnMat);
      stBand.position.set(sx, 2.42, sz);
      padGroup.add(st, stBand);
    });
    // Low concrete blast retaining cheeks flanking trench exits
    const cheekGeo = track(new THREE.BoxGeometry(0.55, 1.65, 21.5));
    [-2.55, 2.55].forEach((cx) => {
      const ch = new THREE.Mesh(cheekGeo, concreteMat);
      ch.position.set(cx, 0.85, 0);
      padGroup.add(ch);
    });

    // Blast deck perimeter yellow safety handrails
    const deckRailHGeo = track(new THREE.BoxGeometry(15.6, 0.08, 0.08));
    const deckRailPGeo = track(new THREE.BoxGeometry(0.08, 0.95, 0.08));
    [-7.85, 7.85].forEach((rz) => {
      const rH = new THREE.Mesh(deckRailHGeo, railYellowMat);
      rH.position.set(0, 1.72, rz);
      if (rz < 0) padGroup.add(rH);
      for (let rx = -7.6; rx <= 7.6; rx += 3.8) {
        if (rz > 0 && Math.abs(rx) < 3.6) continue;
        const p = new THREE.Mesh(deckRailPGeo, railYellowMat);
        p.position.set(rx, 1.48, rz);
        padGroup.add(p);
      }
    });

    // 4 Mechanical Hold-Down Clamps gripping rocket skirt (retract smoothly at liftoff!)
    const holdDownClamps: THREE.Group[] = [];
    const clampArmGeo = track(new THREE.BoxGeometry(0.32, 0.95, 0.56));
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const cg = new THREE.Group();
      cg.position.set(Math.cos(a) * 1.42, 1.25, Math.sin(a) * 1.42);
      cg.rotation.y = -a + Math.PI / 2;
      const arm = new THREE.Mesh(clampArmGeo, railYellowMat);
      arm.position.set(0, 0.42, -0.22);
      cg.add(arm);
      padGroup.add(cg);
      holdDownClamps.push(cg);
    }

    // Incandescent flame-trench glowing core (flares vividly during ignition & early liftoff)
    const trenchGlowMat = track(
      new THREE.MeshBasicMaterial({
        map: softGlowTex,
        color: 0xff7b29,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const trenchGlow = new THREE.Mesh(track(new THREE.PlaneGeometry(5.2, 20.5)), trenchGlowMat);
    trenchGlow.rotation.x = -Math.PI / 2;
    trenchGlow.position.set(0, 1.39, 0);
    padGroup.add(trenchGlow);

    // 4 Rainbird Water-Deluge Suppression Cannons encircling the blast ring + acoustic water sprays
    const rainbirdGeo = track(new THREE.CylinderGeometry(0.18, 0.24, 1.8, 10));
    const rainNozzleGeo = track(new THREE.CylinderGeometry(0.12, 0.16, 0.65, 8));
    const delugeSprayGeo = track(new THREE.ConeGeometry(1.15, 5.2, 14, 1, true));
    const delugeSprayMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const delugeSprays: THREE.Mesh[] = [];
    [
      [-4.2, 4.4],
      [4.2, 4.4],
      [-4.2, -4.4],
      [4.2, -4.4],
    ].forEach(([wx, wz]) => {
      const st = new THREE.Mesh(rainbirdGeo, whiteBandMat);
      st.position.set(wx, 2.0, wz);
      const nz = new THREE.Mesh(rainNozzleGeo, steelMat);
      nz.position.set(wx * 0.88, 2.85, wz * 0.88);
      nz.lookAt(0, 1.8, 0);
      nz.rotateX(Math.PI / 2);
      const spray = new THREE.Mesh(delugeSprayGeo, delugeSprayMat);
      spray.position.set(wx * 0.45, 2.35, wz * 0.45);
      spray.lookAt(0, 1.5, 0);
      spray.rotateX(-Math.PI / 2);
      delugeSprays.push(spray);
      padGroup.add(st, nz, spray);
    });

    // Cryogenic LOX & LH2 Spherical Storage Tanks with weld rings, bund walls, pressure domes & feed pipelines
    const bundWallGeo = track(new THREE.TorusGeometry(4.3, 0.28, 6, 20));
    const weldBandGeo = track(new THREE.TorusGeometry(2.74, 0.06, 6, 24));
    [
      { tx: -15.5, tz: -10.5, tr: 2.8, bandMat: frostMat },
      { tx: 16.2, tz: -9.2, tr: 2.6, bandMat: railYellowMat },
    ].forEach(({ tx, tz, tr, bandMat }) => {
      const tank = new THREE.Mesh(track(new THREE.SphereGeometry(tr, 24, 18)), tankWhiteMat);
      tank.position.set(tx, tr + 1.15, tz);
      tank.castShadow = true;
      const band = new THREE.Mesh(weldBandGeo, bandMat);
      band.rotation.x = Math.PI / 2;
      band.scale.setScalar(tr / 2.72);
      band.position.set(tx, tr + 1.15, tz);
      const dome = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.65, 0.72, 12)), steelMat);
      dome.position.set(tx, tr * 2 + 1.25, tz);
      const bund = new THREE.Mesh(bundWallGeo, concreteMat);
      bund.rotation.x = Math.PI / 2;
      bund.position.set(tx, 0.25, tz);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.17, tr + 1.2, 8)), steelMat);
        leg.position.set(tx + Math.cos(a) * (tr * 0.76), (tr + 1.2) * 0.5, tz + Math.sin(a) * (tr * 0.76));
        padGroup.add(leg);
      }
      padGroup.add(tank, band, dome, bund);
    });

    // Horizontal cryogenic feed pipelines linking LOX & LH2 spheres straight to launch pad
    const pipeRunL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 13.5, 10)), pipeSilverMat);
    pipeRunL.rotation.z = Math.PI / 2;
    pipeRunL.position.set(-9.5, 1.45, -7.2);
    pipeRunL.rotation.y = 0.42;
    const pipeRunR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.22, 13.5, 10)), pipeSilverMat);
    pipeRunR.rotation.z = Math.PI / 2;
    pipeRunR.position.set(10.0, 1.45, -6.5);
    pipeRunR.rotation.y = -0.4;
    const pipeRackGeo = track(new THREE.BoxGeometry(0.35, 1.45, 0.85));
    [-11.5, -7.5, 7.8, 11.8].forEach((px, pi) => {
      const rack = new THREE.Mesh(pipeRackGeo, concreteMat);
      rack.position.set(px, 0.72, pi < 2 ? -6.8 : -6.2);
      padGroup.add(rack);
    });
    padGroup.add(pipeRunL, pipeRunR);

    // Vapor-vent safety flare stack near LOX tank + animated orange flame halo
    const flarePole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.14, 10.5, 8)), steelMat);
    flarePole.position.set(-19.5, 5.25, -4.5);
    const flareTip = new THREE.Mesh(track(new THREE.SphereGeometry(0.26, 10, 8)), track(new THREE.MeshBasicMaterial({ color: 0xfef08a })));
    flareTip.position.set(-19.5, 10.65, -4.5);
    const flareHalo = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: softGlowTex,
          color: 0xff7b29,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    flareHalo.position.set(-19.5, 10.75, -4.5);
    flareHalo.scale.set(2.4, 2.8, 1);
    padGroup.add(flarePole, flareTip, flareHalo);

    // Water-deluge acoustic suppression tower with cross-bracing, top catwalk & thick downcomer pipe
    const wtLegGeo = track(new THREE.CylinderGeometry(0.2, 0.26, 9.8, 8));
    [-1.4, 1.4].forEach((lx) =>
      [-1.4, 1.4].forEach((lz) => {
        const l = new THREE.Mesh(wtLegGeo, steelMat);
        l.position.set(14.5 + lx, 4.9, 4.2 + lz);
        padGroup.add(l);
      })
    );
    const wtTank = new THREE.Mesh(track(new THREE.CylinderGeometry(2.55, 2.35, 3.6, 22)), whiteBandMat);
    wtTank.position.set(14.5, 11.2, 4.2);
    const wtStripe = new THREE.Mesh(track(new THREE.CylinderGeometry(2.58, 2.52, 0.55, 22)), redBandMat);
    wtStripe.position.set(14.5, 11.8, 4.2);
    const wtCatwalk = new THREE.Mesh(track(new THREE.TorusGeometry(2.72, 0.08, 6, 24)), railYellowMat);
    wtCatwalk.rotation.x = Math.PI / 2;
    wtCatwalk.position.set(14.5, 10.1, 4.2);
    const wtDownPipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.45, 9.4, 12)), pipeSilverMat);
    wtDownPipe.position.set(14.5, 4.7, 4.2);
    const wtFeed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.36, 9.2, 10)), pipeSilverMat);
    wtFeed.rotation.z = Math.PI / 2;
    wtFeed.position.set(10.2, 0.88, 4.2);
    padGroup.add(wtTank, wtStripe, wtCatwalk, wtDownPipe, wtFeed);

    // 4 Tall Lightning Protection Masts + High-Mast Floodlights with volumetric beams & blinking strobes
    const mastGeo = track(new THREE.CylinderGeometry(0.11, 0.28, 24, 10));
    const mastTipGeo = track(new THREE.SphereGeometry(0.2, 8, 6));
    const mastStrobeMat = track(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    const floodRackGeo = track(new THREE.BoxGeometry(2.1, 0.9, 0.28));
    const floodGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
    const floodPoolMat = track(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.16, depthWrite: false }));
    const floodBeamGeo = track(new THREE.ConeGeometry(4.6, 20.5, 16, 1, true));
    floodBeamGeo.translate(0, -10.25, 0);
    const floodBeamMat = track(
      new THREE.ShaderMaterial({
        uniforms: { uOpacity: { value: 0.085 } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float fade = pow(vUv.y, 1.55);
            gl_FragColor = vec4(0.84, 0.94, 1.0, fade * uOpacity);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const padGlowPool = new THREE.Mesh(track(new THREE.CircleGeometry(11.5, 24)), floodPoolMat);
    padGlowPool.rotation.x = -Math.PI / 2;
    padGlowPool.position.y = 1.27;
    padGroup.add(padGlowPool);

    [
      [-16.5, -16.5],
      [16.5, -16.5],
      [-16.5, 16.5],
      [16.5, 16.5],
    ].forEach(([mx, mz]) => {
      const mast = new THREE.Mesh(mastGeo, steelMat);
      mast.position.set(mx, 12, mz);
      const tip = new THREE.Mesh(mastTipGeo, mastStrobeMat);
      tip.position.set(mx, 24.2, mz);
      const fRack = new THREE.Mesh(floodRackGeo, steelMat);
      fRack.position.set(mx * 0.94, 13.5, mz * 0.94);
      fRack.lookAt(0, 6.2, 0);
      const fGlow = new THREE.Mesh(track(new THREE.PlaneGeometry(1.85, 0.65)), floodGlowMat);
      fGlow.position.set(0, 0, 0.16);
      const fBeam = new THREE.Mesh(floodBeamGeo, floodBeamMat);
      fBeam.rotation.x = -Math.PI / 2;
      fBeam.position.set(0, 0, 0.18);
      fRack.add(fGlow, fBeam);
      padGroup.add(mast, tip, fRack);
    });

    // Blast-Shielded Launch Control Blockhouse + Blast Door + Lattice Radar Pedestal & Feed Horn
    const bunkerGeo = track(new THREE.BoxGeometry(8.5, 3.4, 5.2));
    const bunker = new THREE.Mesh(bunkerGeo, concreteMat);
    bunker.position.set(-18.5, 1.7, 10.5);
    bunker.rotation.y = 0.55;
    const bunkerSlit = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.45, 0.2)), trenchMat);
    bunkerSlit.position.set(0, 0.75, 2.58);
    const blastDoor = new THREE.Mesh(track(new THREE.BoxGeometry(1.45, 2.1, 0.22)), warnMat);
    blastDoor.position.set(2.85, -0.65, 2.58);
    const roofRail = new THREE.Mesh(track(new THREE.BoxGeometry(8.4, 0.08, 0.08)), railYellowMat);
    roofRail.position.set(0, 2.15, 2.48);
    const roofRailBack = new THREE.Mesh(track(new THREE.BoxGeometry(8.4, 0.08, 0.08)), railYellowMat);
    roofRailBack.position.set(0, 2.15, -2.48);
    const bunkerBeacon = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.18, 8, 6)),
      track(new THREE.MeshBasicMaterial({ color: 0xf59e0b }))
    );
    bunkerBeacon.position.set(-3.7, 2.0, 2.2);
    bunker.add(bunkerSlit, blastDoor, roofRail, roofRailBack, bunkerBeacon);

    const radarLegGeo = track(new THREE.CylinderGeometry(0.09, 0.14, 2.5, 8));
    for (let rl = 0; rl < 4; rl++) {
      const ra = (rl * Math.PI) / 2 + Math.PI / 4;
      const rLeg = new THREE.Mesh(radarLegGeo, steelMat);
      rLeg.position.set(-18.5 + Math.cos(ra) * 0.62, 4.55, 10.5 + Math.sin(ra) * 0.62);
      padGroup.add(rLeg);
    }
    const radarPed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.58, 0.65, 10)), whiteBandMat);
    radarPed.position.set(-18.5, 5.72, 10.5);
    const radarDish = new THREE.Mesh(track(new THREE.SphereGeometry(1.75, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.44)), whiteBandMat);
    radarDish.position.set(-18.5, 6.25, 10.5);
    radarDish.rotation.set(0.55, 0.8, 0);
    const radarFeedHorn = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.12, 1.3, 8)), pipeSilverMat);
    radarFeedHorn.position.set(-17.95, 6.95, 11.05);
    radarFeedHorn.rotation.set(0.75, 0, -0.5);
    const radarTip = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 6)), redBandMat);
    radarTip.position.set(-17.68, 7.38, 11.35);
    padGroup.add(bunker, radarPed, radarDish, radarFeedHorn, radarTip);

    // High-Pressure Helium / Nitrogen Gas Tube-Trailers on Concrete Pad near LOX Farm
    const gasPad = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.18, 8.6)), concreteMat);
    gasPad.position.set(-15.5, 0.09, -0.5);
    padGroup.add(gasPad);
    const tubeGeo = track(new THREE.CylinderGeometry(0.32, 0.32, 5.6, 12));
    tubeGeo.rotateZ(Math.PI / 2);
    const tubeRackGeo = track(new THREE.BoxGeometry(0.28, 1.25, 1.55));
    for (let tr = 0; tr < 3; tr++) {
      const tz = -2.8 + tr * 2.3;
      const gTube = new THREE.Mesh(tubeGeo, tr === 1 ? whiteBandMat : pipeSilverMat);
      gTube.position.set(-15.5, 1.05, tz);
      const r1 = new THREE.Mesh(tubeRackGeo, steelMat);
      r1.position.set(-17.6, 0.62, tz);
      const r2 = new THREE.Mesh(tubeRackGeo, steelMat);
      r2.position.set(-13.4, 0.62, tz);
      padGroup.add(gTube, r1, r2);
    }

    // Elevated Cable Conduit Bridge linking Launchpad to Control Blockhouse
    const cableBridge = new THREE.Mesh(track(new THREE.BoxGeometry(11.8, 0.34, 0.68)), steelMat);
    cableBridge.position.set(-12.2, 1.15, 6.2);
    cableBridge.rotation.y = -0.52;
    const cableLid = new THREE.Mesh(track(new THREE.BoxGeometry(11.8, 0.1, 0.72)), railYellowMat);
    cableLid.position.set(-12.2, 1.36, 6.2);
    cableLid.rotation.y = -0.52;
    padGroup.add(cableBridge, cableLid);

    // Optical Tracking Camera Mast near East Crawlerway
    const camMast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.16, 4.6, 8)), whiteBandMat);
    camMast.position.set(11.5, 2.3, 13.5);
    const camHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.52, 0.65)), steelMat);
    camHead.position.set(11.5, 4.7, 13.5);
    camHead.lookAt(0, 6.2, 0);
    padGroup.add(camMast, camHead);

    // Animated Red-and-White Striped Coastal Windsock on Steel Pole
    const wsPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.08, 6.2, 8)), pipeSilverMat);
    wsPole.position.set(11.2, 3.1, -13.2);
    const windsockPivot = new THREE.Group();
    windsockPivot.position.set(11.2, 6.1, -13.2);
    for (let s = 0; s < 5; s++) {
      const seg = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.24 - s * 0.025, 0.215 - s * 0.025, 0.42, 10, 1, true)),
        s % 2 === 0 ? redBandMat : whiteBandMat
      );
      seg.rotation.z = Math.PI / 2;
      seg.position.set(0.26 + s * 0.4, -s * 0.04, 0);
      windsockPivot.add(seg);
    }
    padGroup.add(wsPole, windsockPivot);

    // Support Ground Vehicles parked neatly beside crawlerway (yellow tech truck & white range van)
    const buildSupportTruck = (x: number, z: number, colorMat: THREE.Material) => {
      const vg = new THREE.Group();
      vg.position.set(x, 0.1, z);
      vg.rotation.y = -0.18;
      const body = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 1.15, 4.2)), colorMat);
      body.position.y = 0.92;
      const cab = new THREE.Mesh(track(new THREE.BoxGeometry(1.82, 0.9, 1.65)), colorMat);
      cab.position.set(0, 1.48, 0.95);
      const glass = new THREE.Mesh(track(new THREE.BoxGeometry(1.74, 0.48, 0.12)), trenchMat);
      glass.position.set(0, 1.62, 1.76);
      const wheelGeo = track(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12));
      wheelGeo.rotateZ(Math.PI / 2);
      [[-0.95, 1.2], [0.95, 1.2], [-0.95, -1.2], [0.95, -1.2]].forEach(([wx, wz]) => {
        const w = new THREE.Mesh(wheelGeo, trenchMat);
        w.position.set(wx, 0.36, wz);
        vg.add(w);
      });
      vg.add(body, cab, glass);
      padGroup.add(vg);
    };
    buildSupportTruck(-6.4, 19.5, railYellowMat);
    buildSupportTruck(6.2, 23.0, whiteBandMat);

    // ===== REALISTIC AMAZONIAN RAINFOREST (Kourou-style tropical jungle surrounding pad) =====
    // 1) Organic tropical rainforest bark CanvasTexture with vertical fissures & moss sheen
    const barkCanvas = document.createElement('canvas');
    barkCanvas.width = 256;
    barkCanvas.height = 512;
    const bctx = barkCanvas.getContext('2d')!;
    bctx.fillStyle = '#473424';
    bctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 650; i++) {
      const bx = (i * 37) % 256;
      const by = (i * 73) % 512;
      bctx.fillStyle =
        i % 5 === 0
          ? 'rgba(54, 78, 38, 0.28)'
          : i % 2 === 0
            ? 'rgba(34, 22, 14, 0.48)'
            : 'rgba(110, 86, 62, 0.26)';
      bctx.fillRect(bx, by, 2 + (i % 4), 18 + (i % 42));
    }
    const barkTex = track(new THREE.CanvasTexture(barkCanvas));
    barkTex.colorSpace = THREE.SRGBColorSpace;
    barkTex.wrapS = barkTex.wrapT = THREE.RepeatWrapping;
    barkTex.anisotropy = maxAniso;

    // 2) Detailed translucent tropical leaf-cluster sprite CanvasTexture (alpha cutout)
    const leafCanvas = document.createElement('canvas');
    leafCanvas.width = 256;
    leafCanvas.height = 256;
    const lctx = leafCanvas.getContext('2d')!;
    lctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2 + (i % 3) * 0.14;
      const dist = 16 + ((i * 29) % 72);
      const lx = 128 + Math.cos(a) * dist;
      const ly = 128 + Math.sin(a) * dist;
      const rLen = 28 + (i % 4) * 9;
      const rWid = 12 + (i % 3) * 4;
      lctx.save();
      lctx.translate(lx, ly);
      lctx.rotate(a + ((i % 2) * 0.35 - 0.17));
      lctx.fillStyle =
        i % 4 === 0
          ? '#65a33b'
          : i % 4 === 1
            ? '#3c7a2c'
            : i % 4 === 2
              ? '#245821'
              : '#4d8d31';
      lctx.beginPath();
      lctx.ellipse(0, 0, rLen, rWid, 0, 0, Math.PI * 2);
      lctx.fill();
      lctx.strokeStyle = 'rgba(130, 195, 78, 0.45)';
      lctx.lineWidth = 1.4;
      lctx.beginPath();
      lctx.moveTo(-rLen * 0.85, 0);
      lctx.lineTo(rLen * 0.85, 0);
      lctx.stroke();
      lctx.restore();
    }
    const leafClusterTex = track(new THREE.CanvasTexture(leafCanvas));
    leafClusterTex.colorSpace = THREE.SRGBColorSpace;
    leafClusterTex.anisotropy = maxAniso;

    // 3) Pinnate arched tropical palm frond CanvasTexture (feathered leaflets!)
    const frondCanvas = document.createElement('canvas');
    frondCanvas.width = 128;
    frondCanvas.height = 256;
    const fctx = frondCanvas.getContext('2d')!;
    fctx.clearRect(0, 0, 128, 256);
    fctx.strokeStyle = '#609e36';
    fctx.lineWidth = 5;
    fctx.beginPath();
    fctx.moveTo(64, 250);
    fctx.quadraticCurveTo(64, 120, 64, 8);
    fctx.stroke();
    for (let y = 16; y < 236; y += 9) {
      const t = y / 240;
      const span = 12 + Math.sin(t * Math.PI) * 52;
      fctx.strokeStyle = y % 18 === 0 ? '#4d8d2d' : '#2e6a23';
      fctx.lineWidth = 5;
      fctx.beginPath();
      fctx.moveTo(64, y);
      fctx.quadraticCurveTo(64 - span * 0.6, y - 4, 64 - span, y + 12);
      fctx.moveTo(64, y);
      fctx.quadraticCurveTo(64 + span * 0.6, y - 4, 64 + span, y + 12);
      fctx.stroke();
    }
    const palmFrondTex = track(new THREE.CanvasTexture(frondCanvas));
    palmFrondTex.colorSpace = THREE.SRGBColorSpace;
    palmFrondTex.anisotropy = maxAniso;

    const canopyBarkMat = track(
      new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.94, metalness: 0.02 })
    );
    const leafClusterMat = track(
      new THREE.MeshStandardMaterial({
        map: leafClusterTex,
        alphaTest: 0.36,
        side: THREE.DoubleSide,
        roughness: 0.78,
        metalness: 0.02,
      })
    );
    const palmFrondMat = track(
      new THREE.MeshStandardMaterial({
        map: palmFrondTex,
        alphaTest: 0.32,
        side: THREE.DoubleSide,
        roughness: 0.72,
      })
    );
    const vineMat = track(
      new THREE.MeshStandardMaterial({ color: 0x3b6a2c, roughness: 0.9 })
    );

    // Tapered emergent trunk + flared buttress roots + forking limbs + organic layered leaf cards
    const canopyCount = 195;
    const canopyTrunkGeo = track(new THREE.CylinderGeometry(0.24, 0.52, 8.2, 10));
    const buttressGeo = track(new THREE.BoxGeometry(0.24, 2.2, 1.35));
    const branchGeo = track(new THREE.CylinderGeometry(0.08, 0.19, 3.8, 7));
    const clusterGeo = track(new THREE.PlaneGeometry(5.6, 5.6));
    const lianaGeo = track(new THREE.CylinderGeometry(0.032, 0.024, 4.6, 5));

    const trunksInst = new THREE.InstancedMesh(canopyTrunkGeo, canopyBarkMat, canopyCount);
    const buttressInst = new THREE.InstancedMesh(buttressGeo, canopyBarkMat, canopyCount * 3);
    const branchInst = new THREE.InstancedMesh(branchGeo, canopyBarkMat, canopyCount * 3);
    const leafCardInst = new THREE.InstancedMesh(clusterGeo, leafClusterMat, canopyCount * 5);
    const lianaInst = new THREE.InstancedMesh(lianaGeo, vineMat, canopyCount);
    const treeDummy = new THREE.Object3D();
    const jungleGreens = [
      new THREE.Color(0xd2f5c4),
      new THREE.Color(0xb2e3a4),
      new THREE.Color(0x90cc87),
      new THREE.Color(0xebf7cf),
      new THREE.Color(0x74b572),
    ];

    let tIdx = 0;
    let bIdx = 0;
    let brIdx = 0;
    let lcIdx = 0;
    let lIdx = 0;
    for (let i = 0; i < canopyCount; i++) {
      const a = (i * 2.399963) % (Math.PI * 2);
      const u = ((i * 0.6180339887) % 1 + 1) % 1;
      const r = 27 + Math.pow(u, 0.72) * 86;
      const tx = Math.cos(a) * r;
      const tz = Math.sin(a) * r;
      if (Math.abs(tx) < 8.2 && tz > 0) continue; // Keep crawlerway clear
      const s = 0.8 + (i % 7) * 0.16;
      const lean = Math.sin(i * 1.9) * 0.07;

      // Trunk
      treeDummy.position.set(tx, 3.9 * s, tz);
      treeDummy.rotation.set(lean, a, -lean * 0.8);
      treeDummy.scale.set(s * 0.92, s * (0.9 + (i % 4) * 0.15), s * 0.92);
      treeDummy.updateMatrix();
      trunksInst.setMatrixAt(tIdx++, treeDummy.matrix);

      // 3 Flared Amazonian buttress roots anchoring trunk naturally into mossy soil
      for (let k = 0; k < 3; k++) {
        const ra = a + (k * Math.PI * 2) / 3;
        treeDummy.position.set(tx + Math.sin(ra) * 0.58 * s, 0.9 * s, tz + Math.cos(ra) * 0.58 * s);
        treeDummy.rotation.set(0.32, ra, 0);
        treeDummy.scale.set(s * 0.9, s * 0.95, s * 0.9);
        treeDummy.updateMatrix();
        buttressInst.setMatrixAt(bIdx++, treeDummy.matrix);
      }

      // 3 Forking structural limbs fanning outward below canopy
      const topY = (7.4 + (i % 4) * 0.95) * s;
      for (let k = 0; k < 3; k++) {
        const la = a + (k * Math.PI * 2) / 3 + 0.5;
        treeDummy.position.set(tx + Math.sin(la) * 1.35 * s, topY - 0.85 * s, tz + Math.cos(la) * 1.35 * s);
        treeDummy.rotation.set(0.75 * Math.cos(la), 0, -0.75 * Math.sin(la));
        treeDummy.scale.setScalar(s * 0.85);
        treeDummy.updateMatrix();
        branchInst.setMatrixAt(brIdx++, treeDummy.matrix);
      }

      // 5 Overlapping angled textured leaf-cluster foliage cards forming a lush airy tropical crown!
      const tint = jungleGreens[i % jungleGreens.length];
      for (let c = 0; c < 5; c++) {
        const ca = a + (c * Math.PI * 2) / 5;
        const spread = c === 0 ? 0 : 1.75 * s;
        const cardY = topY + (c === 0 ? 0.65 * s : (c % 2 === 0 ? 0.1 * s : -0.85 * s));
        treeDummy.position.set(tx + Math.sin(ca) * spread, cardY, tz + Math.cos(ca) * spread);
        treeDummy.rotation.set(-Math.PI * 0.44 + (c % 3 - 1) * 0.28, ca, (c % 2 === 0 ? 0.16 : -0.16));
        const cs = s * (c === 0 ? 1.15 : 0.92 + (c % 2) * 0.18);
        treeDummy.scale.set(cs, cs, cs);
        treeDummy.updateMatrix();
        leafCardInst.setMatrixAt(lcIdx, treeDummy.matrix);
        leafCardInst.setColorAt(lcIdx, tint);
        lcIdx++;
      }

      // Draped hanging liana vine
      treeDummy.position.set(tx + Math.cos(a + 0.7) * 2.1 * s, topY - 2.6 * s, tz + Math.sin(a + 0.7) * 2.1 * s);
      treeDummy.rotation.set(0.05, a, -0.04);
      treeDummy.scale.setScalar(s * 0.85);
      treeDummy.updateMatrix();
      lianaInst.setMatrixAt(lIdx++, treeDummy.matrix);
    }
    trunksInst.count = tIdx;
    buttressInst.count = bIdx;
    branchInst.count = brIdx;
    leafCardInst.count = lcIdx;
    lianaInst.count = lIdx;
    [trunksInst, buttressInst, branchInst, leafCardInst, lianaInst].forEach((m) => m.computeBoundingSphere());
    if (leafCardInst.instanceColor) leafCardInst.instanceColor.needsUpdate = true;
    padGroup.add(trunksInst, buttressInst, branchInst, leafCardInst, lianaInst);

    // 95 Realistic Tropical Palm Trees with curving trunks & feathered arched pinnate fronds
    const palmCount = 95;
    const palmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.42, 2.8, 0.15),
      new THREE.Vector3(0.95, 5.4, 0.2),
      new THREE.Vector3(1.12, 7.2, 0.0),
    ]);
    const palmTrunkGeo = track(new THREE.TubeGeometry(palmCurve, 12, 0.17, 7, false));
    const palmBladeGeo = track(new THREE.PlaneGeometry(1.7, 3.6, 2, 6));
    {
      // Arch palm frond smoothly downward along its length
      const pAttr = palmBladeGeo.attributes.position as THREE.BufferAttribute;
      for (let vi = 0; vi < pAttr.count; vi++) {
        const vy = pAttr.getY(vi);
        const normT = (vy + 1.8) / 3.6;
        pAttr.setZ(vi, -normT * normT * 1.15);
      }
      palmBladeGeo.translate(0, 1.8, 0);
      palmBladeGeo.rotateX(Math.PI * 0.42);
      palmBladeGeo.computeVertexNormals();
    }
    const palmTrunkInst = new THREE.InstancedMesh(palmTrunkGeo, canopyBarkMat, palmCount);
    const palmFrondInst = new THREE.InstancedMesh(palmBladeGeo, palmFrondMat, palmCount * 7);
    let ptIdx = 0;
    let fIdx = 0;
    for (let i = 0; i < palmCount; i++) {
      const a = (i * 1.97 + 0.4) % (Math.PI * 2);
      const r = 24 + ((i * 6.3) % 72);
      const px = Math.cos(a) * r;
      const pz = Math.sin(a) * r;
      if (Math.abs(px) < 7.4 && pz > 0) continue;
      const s = 0.72 + (i % 5) * 0.15;
      const rotY = (i * 1.7) % (Math.PI * 2);
      treeDummy.position.set(px, 0, pz);
      treeDummy.rotation.set(0, rotY, 0);
      treeDummy.scale.setScalar(s);
      treeDummy.updateMatrix();
      palmTrunkInst.setMatrixAt(ptIdx++, treeDummy.matrix);

      const tipX = px + Math.cos(-rotY) * 1.12 * s;
      const tipZ = pz + Math.sin(-rotY) * 1.12 * s;
      const tipY = 7.12 * s;
      for (let k = 0; k < 7; k++) {
        const fa = (k / 7) * Math.PI * 2 + i * 0.3;
        treeDummy.position.set(tipX, tipY, tipZ);
        treeDummy.rotation.set(0.18 + (k % 2) * 0.14, fa, 0);
        treeDummy.scale.setScalar(s);
        treeDummy.updateMatrix();
        palmFrondInst.setMatrixAt(fIdx++, treeDummy.matrix);
      }
    }
    palmTrunkInst.count = ptIdx;
    palmFrondInst.count = fIdx;
    palmTrunkInst.computeBoundingSphere();
    palmFrondInst.computeBoundingSphere();
    padGroup.add(palmTrunkInst, palmFrondInst);

    // 140 Dense Leafy Understory Tropical Ferns ringing the launchpad clearing
    const fernCount = 140;
    const fernCardGeo = track(new THREE.PlaneGeometry(3.2, 3.2));
    const fernInst = new THREE.InstancedMesh(fernCardGeo, leafClusterMat, fernCount);
    let fnIdx = 0;
    for (let i = 0; i < fernCount; i++) {
      const a = (i * 2.399963 + 0.2) % (Math.PI * 2);
      const r = 21.5 + ((i * 3.7) % 44);
      const fx = Math.cos(a) * r;
      const fz = Math.sin(a) * r;
      if (Math.abs(fx) < 6.8 && fz > 0) continue;
      const s = 0.72 + (i % 5) * 0.22;
      treeDummy.position.set(fx, 0.95 * s, fz);
      treeDummy.rotation.set(-0.35, a, 0);
      treeDummy.scale.setScalar(s);
      treeDummy.updateMatrix();
      fernInst.setMatrixAt(fnIdx, treeDummy.matrix);
      fernInst.setColorAt(fnIdx, jungleGreens[(i + 1) % jungleGreens.length]);
      fnIdx++;
    }
    fernInst.count = fnIdx;
    fernInst.computeBoundingSphere();
    if (fernInst.instanceColor) fernInst.instanceColor.needsUpdate = true;
    padGroup.add(fernInst);

    // Misty distant forested Amazonian hills ringing the far horizon
    const hillMat = track(new THREE.MeshStandardMaterial({ color: 0x1d4d2c, roughness: 0.96, metalness: 0.0 }));
    for (let h = 0; h < 16; h++) {
      const a = (h / 16) * Math.PI * 2;
      const hr = 112 + (h % 3) * 18;
      const hill = new THREE.Mesh(track(new THREE.SphereGeometry(22 + (h % 4) * 6, 18, 12)), hillMat);
      hill.scale.set(1.45, 0.46 + (h % 3) * 0.14, 1.15);
      hill.position.set(Math.cos(a) * hr, -2.5, Math.sin(a) * hr);
      padGroup.add(hill);
    }

    // Authentic Steel X-Braced Umbilical Launch Tower (LUT) with Elevator Core & Cryogenic Swing Arms
    const tower = new THREE.Group();
    tower.position.set(-4.2, 0.62, -1.2);
    const colGeo = new THREE.BoxGeometry(0.32, 12.6, 0.32);
    const braceGeo = new THREE.BoxGeometry(2.15, 0.16, 2.15);
    const diagGeo = new THREE.BoxGeometry(0.1, 2.85, 0.1);
    const armGeo = new THREE.BoxGeometry(3.05, 0.28, 0.44);
    const hoseGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.85, 8);
    hoseGeo.rotateZ(Math.PI / 2);
    const beaconGeo = new THREE.SphereGeometry(0.24, 12, 10);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    [colGeo, braceGeo, diagGeo, armGeo, hoseGeo, beaconGeo, beaconMat].forEach(track);

    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(colGeo, steelMat);
      col.position.set(cx * 0.98, 6.3, cz * 0.98);
      col.castShadow = true;
      tower.add(col);
    });
    // Internal elevator core shaft with glowing floor indicators
    const coreShaft = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 11.8, 0.95)), trenchMat);
    coreShaft.position.y = 5.9;
    tower.add(coreShaft);
    const elevWinMat = track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    const catwalkGeo = track(new THREE.BoxGeometry(2.75, 0.09, 2.75));
    const cwRailLongGeo = track(new THREE.BoxGeometry(2.8, 0.06, 0.06));
    const cwRailSideGeo = track(new THREE.BoxGeometry(0.06, 0.06, 2.8));
    const stairGeo = track(new THREE.BoxGeometry(0.42, 0.06, 2.65));
    [catwalkGeo, cwRailLongGeo, cwRailSideGeo, stairGeo].forEach(track);
    for (let h = 2; h <= 12; h += 2) {
      const brace = new THREE.Mesh(braceGeo, h >= 10 ? redBandMat : steelMat);
      brace.position.y = h;
      tower.add(brace);
      // Multi-level grated steel catwalk deck + yellow perimeter handrails
      const cw = new THREE.Mesh(catwalkGeo, steelMat);
      cw.position.y = h + 0.09;
      tower.add(cw);
      [-1.36, 1.36].forEach((oz) => {
        const rl = new THREE.Mesh(cwRailLongGeo, railYellowMat);
        rl.position.set(0, h + 0.56, oz);
        const rs = new THREE.Mesh(cwRailSideGeo, railYellowMat);
        rs.position.set(oz, h + 0.56, 0);
        tower.add(rl, rs);
      });
      // Zigzag exterior staircase flight linking consecutive tower bays
      if (h < 12) {
        const stair = new THREE.Mesh(stairGeo, railYellowMat);
        stair.position.set(-1.38, h + 1.0, 0);
        stair.rotation.x = h % 4 === 0 ? 0.82 : -0.82;
        tower.add(stair);
      }
      const eWin = new THREE.Mesh(track(new THREE.PlaneGeometry(0.32, 0.42)), elevWinMat);
      eWin.position.set(0.49, h + 0.65, 0);
      eWin.rotation.y = Math.PI / 2;
      tower.add(eWin);
      // Diagonal X-bracing struts across front & back faces of every bay
      [-0.98, 0.98].forEach((fz) => {
        const d1 = new THREE.Mesh(diagGeo, h >= 10 ? whiteBandMat : steelMat);
        d1.position.set(0, h - 1, fz);
        d1.rotation.z = 0.72;
        const d2 = new THREE.Mesh(diagGeo, h >= 10 ? whiteBandMat : steelMat);
        d2.position.set(0, h - 1, fz);
        d2.rotation.z = -0.72;
        tower.add(d1, d2);
      });
    }

    // Twin lightning spire & aviation warning strobe beacon
    const spire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.14, 2.2, 8)), pipeSilverMat);
    spire.position.y = 13.5;
    const towerBeacon = new THREE.Mesh(beaconGeo, beaconMat);
    towerBeacon.position.y = 14.7;
    tower.add(spire, towerBeacon);

    const frostCollarGeo = track(new THREE.TorusGeometry(0.11, 0.03, 6, 12));
    const armUpper = new THREE.Group();
    armUpper.position.set(0.98, 7.8, 0.9);
    const armMeshU = new THREE.Mesh(armGeo, warnMat);
    armMeshU.position.x = 1.5;
    const hoseU = new THREE.Mesh(hoseGeo, frostMat);
    hoseU.position.set(1.42, -0.22, 0.18);
    // White-room crew access cabin perched at upper swing arm tip
    const whiteRoom = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 0.92, 0.84)), whiteBandMat);
    whiteRoom.position.set(2.92, 0.24, 0.0);
    const wrWindow = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.34, 0.44)), trenchMat);
    wrWindow.position.set(3.35, 0.32, 0.0);
    armUpper.add(armMeshU, hoseU, whiteRoom, wrWindow);
    [0.6, 1.4, 2.2].forEach((fx) => {
      const fc = new THREE.Mesh(frostCollarGeo, frostMat);
      fc.rotation.y = Math.PI / 2;
      fc.position.set(fx, -0.22, 0.18);
      armUpper.add(fc);
    });
    tower.add(armUpper);

    const armLower = new THREE.Group();
    armLower.position.set(0.98, 4.5, 0.9);
    const armMeshL = new THREE.Mesh(armGeo, steelMat);
    armMeshL.position.x = 1.5;
    const hoseL = new THREE.Mesh(hoseGeo, pipeSilverMat);
    hoseL.position.set(1.42, -0.22, 0.18);
    const qdBoxL = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.48, 0.56)), warnMat);
    qdBoxL.position.set(2.9, 0.0, 0.0);
    armLower.add(armMeshL, hoseL, qdBoxL);
    [0.7, 1.55, 2.35].forEach((fx) => {
      const fc = new THREE.Mesh(frostCollarGeo, pipeSilverMat);
      fc.rotation.y = Math.PI / 2;
      fc.position.set(fx, -0.22, 0.18);
      armLower.add(fc);
    });
    tower.add(armLower);

    padGroup.add(tower);
    scene.add(padGroup);

    // Realistic Multi-stage Rocket
    const rocket = buildRealisticRocket3D({ variant: 'orbital', track });
    rocket.group.position.set(0, 1.25, 0);
    scene.add(rocket.group);

    // Enhanced Engine Realism: Mach shock diamonds, white-hot core halo, Stage 2 vacuum glow & Max-Q double collar
    const shockDiamondGeo = track(new THREE.OctahedronGeometry(0.28, 1));
    const shockDiamondMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xfff8e1,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const shockDiamonds: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const sd = new THREE.Mesh(shockDiamondGeo, shockDiamondMat);
      sd.position.set(0, -0.58 - i * 0.68, 0);
      const sc = 1.0 - i * 0.14;
      sd.scale.set(sc * 1.15, sc * 1.75, sc * 1.15);
      rocket.stage1.add(sd);
      shockDiamonds.push(sd);
    }

    const s1CoreGlowMat = track(
      new THREE.SpriteMaterial({
        map: softGlowTex,
        color: 0xffd280,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const s1CoreGlow = new THREE.Sprite(s1CoreGlowMat);
    s1CoreGlow.position.set(0, -0.55, 0);
    s1CoreGlow.scale.set(4.8, 4.8, 1);
    rocket.stage1.add(s1CoreGlow);

    const s2VacHaloMat = track(
      new THREE.SpriteMaterial({
        map: softGlowTex,
        color: 0x8be9fd,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const s2VacHalo = new THREE.Sprite(s2VacHaloMat);
    s2VacHalo.position.set(0, -0.65, 0);
    s2VacHalo.scale.set(3.2, 3.6, 1);
    rocket.stage2.add(s2VacHalo);

    const maxqCollarMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const maxqCollar = new THREE.Mesh(track(new THREE.ConeGeometry(2.15, 0.72, 28, 1, true)), maxqCollarMat);
    maxqCollar.position.y = 1.25;
    rocket.stage2.add(maxqCollar);

    // Expanding Stage-Separation Shock Ring (triggers at t = 12.6s)
    const sepRingMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const sepRing = new THREE.Mesh(track(new THREE.RingGeometry(0.62, 1.05, 32)), sepRingMat);
    sepRing.rotation.x = Math.PI / 2;
    sepRing.visible = false;
    scene.add(sepRing);

    // APAS Spacecraft Docking Collar, Capture Petals & Telescopic Probe mounted at Stage 2 nose (local y = 3.01)
    const dockCollarGroup = new THREE.Group();
    dockCollarGroup.position.set(0, 3.16, 0);
    dockCollarGroup.visible = false;

    const titaniumMat = track(
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.85 })
    );
    const darkMetalMat = track(
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.8 })
    );
    const probeTipMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.35,
        roughness: 0.3,
        metalness: 0.75,
      })
    );
    const collarRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.32, 0.045, 10, 24)),
      titaniumMat
    );
    collarRing.rotation.x = Math.PI / 2;
    dockCollarGroup.add(collarRing);

    const collarSleeve = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.34, 0.38, 0.2, 20)),
      darkMetalMat
    );
    collarSleeve.position.y = -0.08;
    dockCollarGroup.add(collarSleeve);

    // 4 angled APAS alignment petals around the collar
    const petalGeo = track(new THREE.BoxGeometry(0.11, 0.16, 0.035));
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const petal = new THREE.Mesh(petalGeo, titaniumMat);
      petal.position.set(Math.cos(a) * 0.32, 0.05, Math.sin(a) * 0.32);
      petal.rotation.y = -a + Math.PI / 2;
      petal.rotation.x = -0.45;
      dockCollarGroup.add(petal);
    }

    // Telescopic central capture probe
    const probeAssembly = new THREE.Group();
    const probeShaft = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.042, 0.058, 0.65, 12)),
      titaniumMat
    );
    probeShaft.position.y = 0.28;
    const probeHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.075, 12, 10)), probeTipMat);
    probeHead.position.y = 0.62;
    probeAssembly.add(probeShaft, probeHead);
    dockCollarGroup.add(probeAssembly);
    rocket.stage2.add(dockCollarGroup);

    // Cold-gas RCS thruster plumes on Stage 2 (attitude & retro-braking puffs)
    const rcsMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const rcsGeo = track(new THREE.ConeGeometry(0.09, 0.72, 10));
    const rcsAttitudePlumes: THREE.Mesh[] = [];
    const rcsBrakePlumes: THREE.Mesh[] = [];

    // 4 forward lateral RCS thrusters around upper Stage 2
    [
      { x: 0, z: 0.56, rx: Math.PI / 2, rz: 0 },
      { x: 0, z: -0.56, rx: -Math.PI / 2, rz: 0 },
      { x: 0.56, z: 0, rx: 0, rz: -Math.PI / 2 },
      { x: -0.56, z: 0, rx: 0, rz: Math.PI / 2 },
    ].forEach((cfg) => {
      const p = new THREE.Mesh(rcsGeo, rcsMat);
      p.position.set(cfg.x, 1.48, cfg.z);
      p.rotation.set(cfg.rx, 0, cfg.rz);
      rcsAttitudePlumes.push(p);
      rocket.stage2.add(p);
    });

    // 2 forward-canting retro-braking RCS thrusters along Stage 2 fairing shoulder
    [-0.52, 0.52].forEach((rxPos) => {
      const p = new THREE.Mesh(rcsGeo, rcsMat);
      p.position.set(rxPos, 1.72, 0);
      p.rotation.z = rxPos > 0 ? -0.38 : 0.38;
      rcsBrakePlumes.push(p);
      rocket.stage2.add(p);
    });

    // Soft Volumetric Exhaust Smoke, Fire-Lit Trench Billows & Cryo Vent Puffs
    const smokeGroup = new THREE.Group();
    const smokePuffs: {
      sprite: THREE.Sprite;
      mat: THREE.SpriteMaterial;
      vx: number;
      vy: number;
      vz: number;
      life: number;
      maxLife: number;
      kind: 'cryo' | 'trench' | 'trail';
    }[] = [];
    const totalSmoke = isSoftwareGl ? 48 : 76;
    for (let i = 0; i < totalSmoke; i++) {
      const mat = track(
        new THREE.SpriteMaterial({
          map: smokePuffTex,
          color: 0xf8fafc,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      const sp = new THREE.Sprite(mat);
      sp.visible = false;
      smokeGroup.add(sp);
      smokePuffs.push({ sprite: sp, mat, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 2.2, kind: 'trench' });
    }
    scene.add(smokeGroup);

    // Incandescent Flying Embers & Sparks bursting out the concrete flame trench on ignition/liftoff
    const emberCount = isSoftwareGl ? 45 : 95;
    const emberPos = new Float32Array(emberCount * 3);
    const emberVel = Array.from({ length: emberCount }, () => ({ x: 0, y: 0, z: 0, life: 99, maxLife: 1 }));
    const emberGeo = track(new THREE.BufferGeometry());
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    const emberMat = track(
      new THREE.PointsMaterial({
        map: softGlowTex,
        color: 0xffb347,
        size: 0.72,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const emberPts = new THREE.Points(emberGeo, emberMat);
    emberPts.frustumCulled = false;
    emberPts.visible = false;
    scene.add(emberPts);

    // Cloud Deck Layer around altitude y = 55..75
    const cloudGroup = new THREE.Group();
    const cloudGeo = new THREE.SphereGeometry(1, 14, 10);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 1,
      transparent: true,
      opacity: 0.72,
    });
    track(cloudGeo);
    track(cloudMat);
    for (let i = 0; i < 36; i++) {
      const angle = (i / 36) * Math.PI * 2;
      const rad = 10 + (i % 5) * 14;
      const puff = new THREE.Mesh(cloudGeo, cloudMat);
      puff.position.set(
        Math.cos(angle) * rad,
        62 + (i % 4) * 5,
        Math.sin(angle) * rad
      );
      puff.scale.set(9 + (i % 3) * 4, 2.6, 7 + (i % 4) * 3);
      cloudGroup.add(puff);
    }
    scene.add(cloudGroup);

    // Upgraded Deep-Space Milky Way Backdrop + Twinkling Multi-Spectral Starfield (tracks camera in orbit)
    const spaceSkyGroup = new THREE.Group();
    scene.add(spaceSkyGroup);
    const spaceDomeSceneProxy = new THREE.Scene();
    const spaceDome = createDeepSpaceBackdrop(spaceDomeSceneProxy, track, maxAniso, isSoftwareGl);
    const spaceDomeMat = spaceDome.material as THREE.MeshBasicMaterial;
    spaceDomeMat.transparent = true;
    spaceDomeMat.opacity = 0;
    spaceSkyGroup.add(spaceDome);

    const starfieldProxy = new THREE.Scene();
    const launchStarfield = createOrbitalStarfield(
      starfieldProxy,
      track,
      isSoftwareGl,
      renderer.getPixelRatio()
    );
    launchStarfield.setIntensity(0);
    spaceSkyGroup.add(launchStarfield.group);

    // Giant Curved Sunlit Earth below orbit + soft cloud deck + cerulean Fresnel atmospheric limb halo
    const earthOrbGroup = new THREE.Group();
    earthOrbGroup.visible = false;
    const earthTex = createDetailedEarthTexture(maxAniso);
    const earthGeo = track(new THREE.SphereGeometry(210, 56, 40));
    const earthMat = track(
      new THREE.MeshStandardMaterial({
        map: earthTex,
        roughness: 0.72,
        metalness: 0.08,
      })
    );
    track(earthTex);
    const earthOrb = new THREE.Mesh(earthGeo, earthMat);
    earthOrbGroup.add(earthOrb);

    // Subtle wispy translucent cloud shell spinning slightly faster than Earth surface
    const orbCloudCan = document.createElement('canvas');
    orbCloudCan.width = 512;
    orbCloudCan.height = 256;
    const ocCtx = orbCloudCan.getContext('2d')!;
    for (let i = 0; i < 160; i++) {
      const cx = (i * 97) % 512;
      const cy = 20 + ((i * 53) % 216);
      const rx = 20 + (i % 5) * 14;
      const ry = 6 + (i % 4) * 5;
      const og = ocCtx.createRadialGradient(cx, cy, 2, cx, cy, rx);
      og.addColorStop(0, 'rgba(255,255,255,0.42)');
      og.addColorStop(1, 'rgba(255,255,255,0)');
      ocCtx.save();
      ocCtx.translate(cx, cy);
      ocCtx.scale(1, ry / rx);
      ocCtx.fillStyle = og;
      ocCtx.beginPath();
      ocCtx.arc(0, 0, rx, 0, Math.PI * 2);
      ocCtx.fill();
      ocCtx.restore();
    }
    const orbCloudTex = track(new THREE.CanvasTexture(orbCloudCan));
    orbCloudTex.colorSpace = THREE.SRGBColorSpace;
    orbCloudTex.wrapS = THREE.RepeatWrapping;
    const earthOrbClouds = new THREE.Mesh(
      track(new THREE.SphereGeometry(212.2, 48, 36)),
      track(
        new THREE.MeshStandardMaterial({
          map: orbCloudTex,
          transparent: true,
          opacity: 0.58,
          depthWrite: false,
          roughness: 0.95,
        })
      )
    );
    earthOrbGroup.add(earthOrbClouds);

    // Luminous blue Fresnel atmospheric limb glow wrapping Earth's horizon
    const orbAtmoMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(224, 48, 36)),
      track(
        new THREE.ShaderMaterial({
          uniforms: { uSunDir: { value: new THREE.Vector3(0.48, 0.72, 0.42).normalize() } },
          vertexShader: `
            varying vec3 vNormal;
            varying vec3 vWorldPos;
            void main() {
              vNormal = normalize(mat3(modelMatrix) * normal);
              vec4 wp = modelMatrix * vec4(position, 1.0);
              vWorldPos = wp.xyz;
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `,
          fragmentShader: `
            uniform vec3 uSunDir;
            varying vec3 vNormal;
            varying vec3 vWorldPos;
            void main() {
              vec3 viewDir = normalize(cameraPosition - vWorldPos);
              float rim = pow(clamp(0.74 - dot(vNormal, -viewDir), 0.0, 1.0), 3.1);
              float day = smoothstep(-0.3, 0.45, dot(vNormal, uSunDir));
              vec3 col = mix(vec3(0.18, 0.56, 1.0), vec3(0.62, 0.88, 1.0), rim);
              gl_FragColor = vec4(col, rim * (0.28 + 0.78 * day));
            }
          `,
          side: THREE.BackSide,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    earthOrbGroup.add(orbAtmoMesh);
    earthOrbGroup.position.set(18, -68, -40);
    scene.add(earthOrbGroup);

    // 3D Space Station + Pressurized Mating Adapter (PMA) & COAS Optical Target at +Z (z = +3.65)
    const station = buildSpaceStation3D(track);
    station.group.visible = false;
    scene.add(station.group);

    const pmaSleeve = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.48, 0.56, 0.55, 20)),
      darkMetalMat
    );
    pmaSleeve.rotation.x = Math.PI / 2;
    pmaSleeve.position.set(0, 0, 3.45);
    station.group.add(pmaSleeve);

    // COAS Crosshair Target Plate just above docking ring
    const coasBack = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.48, 0.48, 0.05)),
      darkMetalMat
    );
    coasBack.position.set(0, 0.85, 3.48);
    const coasH = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.36, 0.04, 0.06)),
      track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
    );
    coasH.position.set(0, 0.85, 3.49);
    const coasV = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.04, 0.36, 0.06)),
      track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
    );
    coasV.position.set(0, 0.85, 3.49);
    station.group.add(coasBack, coasH, coasV);

    // Docking Corridor Light Ring + 4 Flanking Strobe LEDs (amber -> green when latched)
    const strobeMat = track(new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    const strobeGeo = track(new THREE.SphereGeometry(0.07, 10, 8));
    [
      [-0.68, 0.36],
      [0.68, 0.36],
      [-0.68, -0.36],
      [0.68, -0.36],
    ].forEach(([sx, sy]) => {
      const led = new THREE.Mesh(strobeGeo, strobeMat);
      led.position.set(sx, sy, 3.68);
      station.group.add(led);
    });

    const dockGuideMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const dockGuideCone = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.55, 1.35, 11.0, 20, 1, true)),
      dockGuideMat
    );
    dockGuideCone.rotation.x = Math.PI / 2;
    dockGuideCone.position.set(0, 0, 9.2);
    station.group.add(dockGuideCone);

    // Compute exact orbital anchor at t = T_ORBIT_START (15.0s) so orbit coast is seamless
    const flightAtOrbitStart = T_ORBIT_START - 6.6;
    const orbitY = 1.25 + Math.pow(flightAtOrbitStart, 1.85) * 3.1 + 6.5;
    const orbitBaseZ = -Math.pow(Math.max(0, flightAtOrbitStart - 1.5), 1.65) * 1.35;
    // Station sits directly ahead downrange on the -Z docking axis
    const stationOrbPos = new THREE.Vector3(0, orbitY, orbitBaseZ - 32.0);
    // Exact center Z where Stage 2 collar (y_local = 4.35 + 3.16 = 7.51) touches station dockRing (z_local = +3.65)
    const hardDockRocketZ = stationOrbPos.z + 3.65 + 7.51;

    // Stage 1 detachment physics state
    let stage1Separated = false;
    const s1WorldPos = new THREE.Vector3();
    const s1Vel = new THREE.Vector3();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    const timerRef = { current: 0 };
    let disposed = false;
    const startTime = performance.now();
    let prevTime = startTime;
    let lastHudUpdate = 0;
    let lastBannerKey = '';
    let smokeSpawnIdx = 0;
    let smokeSpawnTimer = 0;
    let sepRingTimer = 0;
    let emberSpawnCursor = 0;

    // Sequence (23.2s total):
    // 0.0 -> 5.0s : Countdown T-6 to T-0 (cryo vent, swing arms retract at 2.2s)
    // 5.0 -> 6.6s : Main Engine Ignition
    // 6.6 -> 10.2s: Liftoff & atmospheric ascent
    // 10.2 -> 12.6s: Max-Q supersonic vapor cone
    // 12.6 -> 15.0s: MECO + Stage 1 separation + Stage 2 vacuum burn
    // 15.0 -> 17.4s: Orbital insertion, SECO, pitch alignment (-PI/2), docking probe deployment
    // 17.4 -> 23.2s: Precision orbital rendezvous, retro-RCS braking, soft capture (20.6s) & hard lock (21.3s)
    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      const t = (now - startTime) / 1000;
      prevTime = now;

      let curPhase: Phase = 'pad';
      if (t < 5.0) curPhase = 'pad';
      else if (t < 6.6) curPhase = 'ign';
      else if (t < 10.2) curPhase = 'lift';
      else if (t < 12.6) curPhase = 'maxq';
      else if (t < T_ORBIT_START) curPhase = 'sep';
      else if (t < T_DOCK_START) curPhase = 'orb';
      else curPhase = 'dock';

      // Umbilical Swing Arm Retraction + Hold-Down Clamp Release
      const armRetract = THREE.MathUtils.clamp((t - 2.2) / 1.8, 0, 1);
      armUpper.rotation.y = -armRetract * 1.15;
      armLower.rotation.y = -armRetract * 1.05;
      const clampOpen = THREE.MathUtils.clamp((t - 5.2) / 0.55, 0, 1);
      for (let ci = 0; ci < holdDownClamps.length; ci++) {
        holdDownClamps[ci].rotation.x = clampOpen * 0.85;
      }
      towerBeacon.visible = Math.floor(t * 3) % 2 === 0;
      bunkerBeacon.visible = Math.floor(t * 1.8) % 2 === 0;
      mastStrobeMat.color.setHex(Math.floor(t * 2.4) % 2 === 0 ? 0xff2b2b : 0x5c1111);
      windsockPivot.rotation.y = 0.25 + Math.sin(t * 2.6) * 0.16;
      windsockPivot.rotation.z = Math.sin(t * 5.2) * 0.06;
      radarDish.rotation.y = 0.8 + Math.sin(t * 0.35) * 0.22;
      // LOX flare stack flicker
      flareHalo.scale.set(
        2.35 + Math.sin(t * 17) * 0.28,
        2.75 + Math.cos(t * 21) * 0.34,
        1
      );
      // Water deluge spray burst shortly before ignition until rocket clears the pad
      const delugeOn = t >= 4.0 && t < 9.2;
      const delugeFade = delugeOn
        ? Math.min(THREE.MathUtils.smoothstep(t, 4.0, 4.9), 1 - THREE.MathUtils.smoothstep(t, 7.6, 9.2))
        : 0;
      delugeSprayMat.opacity = delugeFade * (0.28 + 0.08 * Math.sin(t * 28));
      delugeSprays.forEach((sp, idx) => {
        sp.visible = delugeFade > 0.01;
        const jitter = 0.92 + Math.sin(t * 22 + idx * 1.5) * 0.1;
        sp.scale.set(jitter, 1, jitter);
      });

      // Rocket Climb Trajectory -> Orbital Alignment -> Station Docking
      let rocketY = 1.25;
      let rocketZ = 0;
      let pitchTilt = 0;

      if (t < T_ORBIT_START) {
        const flightT = Math.max(0, t - 6.6);
        rocketY = 1.25 + Math.pow(flightT, 1.85) * 3.1;
        rocketZ = -Math.pow(Math.max(0, flightT - 1.5), 1.65) * 1.35;
        pitchTilt = THREE.MathUtils.clamp((flightT - 1.4) * 0.085, 0, 0.85);
      } else if (t < T_DOCK_START) {
        // Smooth transition from ascent frame into aligned orbital docking corridor
        const u = THREE.MathUtils.smoothstep(t, T_ORBIT_START, T_DOCK_START);
        const y0 = 1.25 + Math.pow(flightAtOrbitStart, 1.85) * 3.1;
        const z0 = orbitBaseZ;
        const dockStandOffZ = hardDockRocketZ + 12.5;
        rocketY = THREE.MathUtils.lerp(y0, orbitY, u);
        rocketZ = THREE.MathUtils.lerp(z0, dockStandOffZ, u);
        pitchTilt = THREE.MathUtils.lerp(0.595, Math.PI / 2, u);
      } else {
        // Final Rendezvous & Docking Approach along -Z axis
        const approachU = THREE.MathUtils.clamp((t - T_DOCK_START) / (T_HARD_DOCK - T_DOCK_START), 0, 1);
        const easedU = 1 - Math.pow(1 - approachU, 2.35);
        const dockStandOffZ = hardDockRocketZ + 12.5;
        // Tactile soft-capture micro-spring oscillation right at t = 20.6s
        const contactBounce =
          t >= T_SOFT_CAPTURE && t < T_SOFT_CAPTURE + 0.85
            ? Math.sin((t - T_SOFT_CAPTURE) * 26) * Math.exp(-(t - T_SOFT_CAPTURE) * 5.2) * 0.045
            : 0;
        rocketY = orbitY + contactBounce * 0.35;
        rocketZ = THREE.MathUtils.lerp(dockStandOffZ, hardDockRocketZ, easedU) + contactBounce;
        pitchTilt = Math.PI / 2;
      }

      rocket.group.position.set(0, rocketY, rocketZ);
      rocket.group.rotation.x = -pitchTilt;
      // Fade floodlight cones gently once rocket rises out of the pad frame
      floodBeamMat.uniforms.uOpacity.value = 0.085 * (1 - THREE.MathUtils.smoothstep(rocketY, 12, 34));

      // Docking Probe Deployment & Soft-Capture Compression
      if (t >= T_ORBIT_START + 0.4) {
        rocket.noseTip.visible = false;
        dockCollarGroup.visible = true;
        const extendU = THREE.MathUtils.smoothstep(t, T_ORBIT_START + 0.4, T_DOCK_START - 0.1);
        dockCollarGroup.scale.setScalar(THREE.MathUtils.lerp(0.15, 1, extendU));
        // Probe telescopes out then compresses gently on hard latch (20.6..21.3s)
        const compressU = THREE.MathUtils.smoothstep(t, T_SOFT_CAPTURE, T_HARD_DOCK);
        probeAssembly.position.y = THREE.MathUtils.lerp(-0.45, 0.05, extendU) - compressU * 0.32;
      } else {
        rocket.noseTip.visible = true;
        dockCollarGroup.visible = false;
      }

      // Cold-gas RCS Attitude & Braking Plumes
      const attBurst =
        curPhase === 'orb' && Math.sin(t * 22) > 0.25 ? 0.55 : 0;
      const brakeBurst =
        curPhase === 'dock' && t < T_SOFT_CAPTURE && Math.sin(t * 18) > -0.15
          ? 0.62 * (1 - THREE.MathUtils.smoothstep(t, T_SOFT_CAPTURE - 0.5, T_SOFT_CAPTURE))
          : 0;
      rcsMat.opacity = Math.max(attBurst, brakeBurst);
      rcsAttitudePlumes.forEach((p, idx) => {
        p.visible = attBurst > 0 && (idx + Math.floor(t * 6)) % 2 === 0;
      });
      rcsBrakePlumes.forEach((p) => {
        p.visible = brakeBurst > 0.05;
        p.scale.set(1, 0.7 + brakeBurst, 1);
      });

      // Engine Plumes & Lights
      const s1Firing = curPhase === 'ign' || curPhase === 'lift' || curPhase === 'maxq';
      const s2Firing = curPhase === 'sep' || (curPhase === 'orb' && t < 16.0);

      rocket.flames1.forEach((f, idx) => {
        const mat = f.material as THREE.MeshBasicMaterial;
        mat.opacity = s1Firing ? 0.82 + Math.sin(t * 45 + idx) * 0.16 : 0;
        const flicker = 0.85 + Math.sin(t * 38 + idx * 2) * 0.22;
        f.scale.set(1, s1Firing ? (curPhase === 'ign' ? 0.75 : 1.3) * flicker : 0.1, 1);
      });

      const f2Mat = rocket.flames2.material as THREE.MeshBasicMaterial;
      f2Mat.opacity = s2Firing ? 0.78 + Math.sin(t * 32) * 0.15 : 0;
      rocket.flames2.scale.set(1.1, s2Firing ? 1.2 + Math.sin(t * 25) * 0.15 : 0.1, 1.1);

      // Mach shock diamonds & white-hot core sprite on Stage 1 engines
      shockDiamondMat.opacity = s1Firing ? 0.72 + Math.sin(t * 52) * 0.2 : 0;
      shockDiamonds.forEach((sd, idx) => {
        sd.visible = s1Firing;
        const pulse = 0.86 + Math.sin(t * 48 + idx * 1.4) * 0.18;
        const sc = 1.0 - idx * 0.14;
        sd.position.y = -0.58 - idx * (curPhase === 'ign' ? 0.45 : 0.72);
        sd.scale.set(sc * 1.12 * pulse, sc * 1.75 * pulse, sc * 1.12 * pulse);
      });
      s1CoreGlowMat.opacity = s1Firing ? 0.82 + Math.sin(t * 42) * 0.16 : 0;
      s1CoreGlow.scale.setScalar(s1Firing ? (curPhase === 'ign' ? 4.4 : 5.6) + Math.sin(t * 36) * 0.65 : 0.1);

      // Stage 2 vacuum plume soft cyan-violet halo
      s2VacHaloMat.opacity = s2Firing ? 0.62 + Math.sin(t * 29) * 0.14 : 0;
      s2VacHalo.scale.set(3.1, 3.6 + Math.sin(t * 24) * 0.4, 1);

      const vMat = rocket.vaporCone.material as THREE.MeshBasicMaterial;
      const vaporEnv =
        curPhase === 'maxq'
          ? Math.sin(THREE.MathUtils.clamp((t - 10.2) / 2.4, 0, 1) * Math.PI)
          : 0;
      vMat.opacity = vaporEnv * 0.48;
      maxqCollarMat.opacity = vaporEnv * 0.34;
      maxqCollar.scale.setScalar(0.95 + Math.sin(t * 28) * 0.06);

      // Glowing flame trench floor + fiery light bathing the launchpad
      const trenchHeat = s1Firing ? (1 - THREE.MathUtils.smoothstep(rocketY, 2, 18)) : 0;
      trenchGlowMat.opacity = trenchHeat * (0.85 + Math.sin(t * 38) * 0.14);
      padBounceLight.intensity = trenchHeat * (28 + Math.sin(t * 34) * 6);

      enginePointLight.position.set(0, rocketY - 1.2, rocketZ);
      enginePointLight.intensity = s1Firing ? 26 + Math.sin(t * 40) * 6 : s2Firing ? 12 : 0;

      // Audio Thrust Level
      audio.setThrust(
        curPhase === 'ign'
          ? 0.65
          : curPhase === 'lift'
          ? 1.0
          : curPhase === 'maxq'
          ? 0.92
          : s2Firing
          ? 0.42
          : 0
      );

      // Physical Stage 1 Separation at t >= 12.6 + Expanding Separation Shock Ring
      if (t >= 12.6 && !stage1Separated) {
        stage1Separated = true;
        rocket.stage1.updateMatrixWorld(true);
        rocket.stage1.getWorldPosition(s1WorldPos);
        scene.attach(rocket.stage1);
        s1Vel.set(-0.6, 5.5, -2.5);
        sepRing.position.set(0, rocketY + 4.15, rocketZ);
        sepRing.rotation.x = Math.PI / 2 - pitchTilt;
        sepRing.visible = true;
        sepRingTimer = 0.001;
      }
      if (stage1Separated) {
        s1Vel.y -= 9.5 * dt;
        rocket.stage1.position.addScaledVector(s1Vel, dt);
        rocket.stage1.rotation.x += 0.55 * dt;
        rocket.stage1.rotation.z += 0.25 * dt;
      }
      if (sepRingTimer > 0) {
        sepRingTimer += dt;
        if (sepRingTimer > 1.35) {
          sepRing.visible = false;
          sepRingTimer = 0;
        } else {
          const su = sepRingTimer / 1.35;
          sepRing.scale.setScalar(1 + su * 8.5);
          sepRingMat.opacity = (1 - su) * 0.72;
        }
      }

      // Soft Fire-Lit Exhaust Smoke & Dual-Vent Cryo Boil-Off Spawning
      smokeSpawnTimer += dt;
      const spawnRate = curPhase === 'pad' ? 0.1 : curPhase === 'ign' || curPhase === 'lift' ? 0.028 : 99;
      if (smokeSpawnTimer >= spawnRate) {
        smokeSpawnTimer = 0;
        const puff = smokePuffs[smokeSpawnIdx % smokePuffs.length];
        smokeSpawnIdx++;
        puff.life = 0.001;
        if (curPhase === 'pad') {
          puff.kind = 'cryo';
          puff.maxLife = 1.5;
          const upperVent = smokeSpawnIdx % 2 === 0;
          puff.sprite.position.set(
            upperVent ? -0.68 : -0.82,
            upperVent ? 8.15 : 5.45,
            (Math.random() - 0.5) * 0.25
          );
          puff.vx = -0.95 + (Math.random() - 0.5) * 0.45;
          puff.vy = (upperVent ? 0.35 : -0.18) + Math.random() * 0.35;
          puff.vz = (Math.random() - 0.5) * 0.55;
          puff.sprite.scale.setScalar(0.85);
          puff.mat.color.copy(_cCryo);
        } else if (rocketY < 11) {
          // Billowing fiery-lit steam blasting out both open ends of the concrete flame trench
          puff.kind = 'trench';
          const endSign = smokeSpawnIdx % 2 === 0 ? 1 : -1;
          puff.maxLife = 2.4;
          puff.sprite.position.set(
            (Math.random() - 0.5) * 2.2,
            1.4 + Math.random() * 0.7,
            endSign * (2.4 + Math.random() * 2.6)
          );
          puff.vx = (Math.random() - 0.5) * 6.4;
          puff.vy = 1.8 + Math.random() * 2.6;
          puff.vz = endSign * (13.0 + Math.random() * 6.5);
          puff.sprite.scale.setScalar(2.6);
          puff.mat.color.copy(_cHotSmoke);
        } else {
          puff.kind = 'trail';
          puff.maxLife = 2.1;
          puff.sprite.position.set(
            (Math.random() - 0.5) * 1.4,
            Math.max(1.2, rocketY - 1.5),
            rocketZ + (Math.random() - 0.5) * 1.4
          );
          puff.vx = (Math.random() - 0.5) * 7.2;
          puff.vy = -4.6;
          puff.vz = (Math.random() - 0.5) * 7.2;
          puff.sprite.scale.setScalar(2.2);
          puff.mat.color.copy(_cWarmSmoke);
        }
        puff.sprite.visible = true;
      }

      smokePuffs.forEach((p) => {
        if (!p.sprite.visible) return;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.sprite.visible = false;
          return;
        }
        const u = p.life / p.maxLife;
        p.sprite.position.x += p.vx * dt;
        p.sprite.position.y += p.vy * dt;
        p.sprite.position.z += p.vz * dt;
        if (p.kind === 'cryo') {
          p.sprite.scale.setScalar(0.85 + p.life * 1.65);
          p.mat.opacity = Math.sin(u * Math.PI) * 0.42;
        } else if (p.kind === 'trench') {
          p.sprite.scale.setScalar(2.4 + p.life * 4.8);
          p.mat.color.lerpColors(_cHotSmoke, _cCoolSmoke, Math.min(1, u * 1.7));
          p.mat.opacity = (1 - u * u) * 0.72;
        } else {
          p.sprite.scale.setScalar(2.2 + p.life * 3.8);
          p.mat.color.lerpColors(_cWarmSmoke, _cCoolSmoke, Math.min(1, u * 1.9));
          p.mat.opacity = (1 - u) * 0.62;
        }
      });

      // Flying Flame-Trench Embers & Sparks during ignition & early liftoff
      const sparksActive = s1Firing && rocketY < 16;
      if (sparksActive) {
        emberPts.visible = true;
        for (let s = 0; s < 5; s++) {
          const ei = emberSpawnCursor % emberCount;
          emberSpawnCursor++;
          const ev = emberVel[ei];
          const side = ei % 2 === 0 ? 1 : -1;
          emberPos[ei * 3] = (Math.random() - 0.5) * 1.8;
          emberPos[ei * 3 + 1] = 1.45 + Math.random() * 0.5;
          emberPos[ei * 3 + 2] = side * (1.8 + Math.random() * 2.2);
          ev.x = (Math.random() - 0.5) * 9.5;
          ev.y = 4.2 + Math.random() * 7.5;
          ev.z = side * (15 + Math.random() * 14);
          ev.life = 0;
          ev.maxLife = 0.55 + Math.random() * 0.65;
        }
      }
      let anyEmber = false;
      for (let i = 0; i < emberCount; i++) {
        const ev = emberVel[i];
        if (ev.life < ev.maxLife) {
          anyEmber = true;
          ev.life += dt;
          ev.y -= 11.5 * dt;
          emberPos[i * 3] += ev.x * dt;
          emberPos[i * 3 + 1] += ev.y * dt;
          emberPos[i * 3 + 2] += ev.z * dt;
        } else {
          emberPos[i * 3 + 1] = -999;
        }
      }
      if (anyEmber) {
        (emberGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      } else {
        emberPts.visible = false;
      }

      // Atmosphere -> Stratosphere -> Deep Space Fade
      const atmoProgress = THREE.MathUtils.clamp((rocketY - 15) / 110, 0, 1);
      if (atmoProgress < 0.45) {
        _skyColor.lerpColors(_cSky, _cStrato, atmoProgress / 0.45);
      } else {
        _skyColor.lerpColors(_cStrato, _cSpace, (atmoProgress - 0.45) / 0.55);
      }
      (scene.background as THREE.Color).copy(_skyColor);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_skyColor);
        scene.fog.density = 0.0045 * (1 - atmoProgress);
      }
      const spaceFade = THREE.MathUtils.smoothstep(atmoProgress, 0.25, 0.88);
      spaceDomeMat.opacity = spaceFade;
      launchStarfield.setIntensity(spaceFade);
      launchStarfield.update(t);

      // Reveal curved Earth (with clouds & blue atmospheric limb glow) & Space Station in orbit
      if (t > 11.2) {
        earthOrbGroup.visible = true;
        earthOrbGroup.position.set(20, rocketY - 224, rocketZ - 42);
        earthOrb.rotation.y = t * 0.015;
        earthOrbClouds.rotation.y = t * 0.022 + 0.5;
      }
      if (t > 13.4) {
        station.group.visible = true;
        const alignU = THREE.MathUtils.smoothstep(t, 13.4, T_ORBIT_START + 1.4);
        station.group.position.set(
          THREE.MathUtils.lerp(4.5, stationOrbPos.x, alignU),
          THREE.MathUtils.lerp(orbitY + 5.5, stationOrbPos.y, alignU),
          stationOrbPos.z
        );
        // Align docking port (+Z) smoothly square onto incoming spacecraft corridor
        station.group.rotation.set(
          THREE.MathUtils.lerp(0.14, 0, alignU),
          THREE.MathUtils.lerp(-0.36, 0, alignU),
          THREE.MathUtils.lerp(0.06, 0, alignU)
        );
        station.solarArrays.rotation.x = Math.sin(t * 0.25) * 0.16;

        // Docking beacons & optical alignment corridor cone
        const isLocked = t >= T_SOFT_CAPTURE;
        if (isLocked) {
          strobeMat.color.setHex(0x22c55e);
          dockGuideMat.opacity = 0;
        } else {
          const pulse = Math.sin(t * 9) > 0;
          strobeMat.color.setHex(pulse ? 0x38bdf8 : 0xf59e0b);
          dockGuideMat.opacity = curPhase === 'dock' ? 0.09 + 0.05 * Math.sin(t * 6) : 0.03;
        }
      }

      // Dynamic Camera Director + Engine Vibration + Docking Port Close-Up
      const shake =
        curPhase === 'ign'
          ? 0.09
          : curPhase === 'lift'
          ? 0.12
          : curPhase === 'maxq'
          ? 0.16
          : 0;
      const jx = (Math.random() - 0.5) * shake;
      const jy = (Math.random() - 0.5) * shake;

      if (curPhase === 'pad' || curPhase === 'ign') {
        _camDesired.set(11.5 + jx, 4.4 + jy, 16.0);
        _lookDesired.set(-0.5, 4.8, 0);
      } else if (curPhase === 'lift') {
        _camDesired.set(14.5 + jx, rocketY + 2.5 + jy, rocketZ + 17.5);
        _lookDesired.set(0, rocketY + 2.8, rocketZ);
      } else if (curPhase === 'maxq') {
        _camDesired.set(7.2 + jx, rocketY + 4.8 + jy, rocketZ + 10.5);
        _lookDesired.set(0, rocketY + 4.5, rocketZ - 1);
      } else if (curPhase === 'sep') {
        _camDesired.set(-8.5, rocketY + 1.8, rocketZ + 11.5);
        _lookDesired.set(0, rocketY + 3.2, rocketZ);
      } else if (curPhase === 'orb') {
        _camDesired.set(4.8, rocketY + 3.4, rocketZ + 9.4);
        _lookDesired.set(0, orbitY + 0.4, stationOrbPos.z + 4.0);
      } else {
        // Precision side-three-quarter close-up framing probe meeting station dockRing
        const postLockPan = Math.max(0, t - T_HARD_DOCK) * 0.45;
        const portZ = stationOrbPos.z + 3.65;
        _camDesired.set(
          4.4 * Math.cos(postLockPan) + 0.6,
          orbitY + 1.9,
          portZ + 4.2 + Math.sin(postLockPan) * 1.4
        );
        _lookDesired.set(0, orbitY + 0.15, portZ + 0.6);
      }

      _camTarget.lerp(_camDesired, 1 - Math.exp(-4.2 * dt));
      _lookTarget.lerp(_lookDesired, 1 - Math.exp(-5.0 * dt));
      camera.position.copy(_camTarget);
      camera.lookAt(_lookTarget);
      spaceSkyGroup.position.copy(camera.position);

      renderer.render(scene, camera);

      // Update React HUD every ~90ms
      if (now - lastHudUpdate > 90) {
        lastHudUpdate = now;
        const countdownLeft = 5.0 - t;
        const k = THREE.MathUtils.clamp((t - 6.6) / 9.8, 0, 1);
        const curAlt = Math.round(408 * Math.pow(k, 1.55));
        const curSpd = Math.round(27600 * Math.pow(k, 1.2));
        const curMach = ((curSpd / 1225) * 1.0).toFixed(2);
        const curG =
          curPhase === 'orb' || curPhase === 'dock'
            ? 0.0
            : curPhase === 'sep'
            ? 1.1
            : curPhase === 'maxq'
            ? 3.4 + (Math.random() - 0.5) * 0.25
            : curPhase === 'lift'
            ? 1.2 + 2.1 * THREE.MathUtils.clamp((t - 6.6) / 3.5, 0, 1)
            : 1.0;

        setPhase(curPhase);
        setAlt(curAlt);
        setSpeed(curSpd);
        setMach(curMach);
        setGForce(curG.toFixed(1));
        setFuel1(Math.max(0, Math.round(100 - 100 * THREE.MathUtils.clamp((t - 5.0) / 7.6, 0, 1))));
        setFuel2(
          t < 12.6 ? 100 : Math.max(24, Math.round(100 - 76 * THREE.MathUtils.clamp((t - 12.6) / 3.4, 0, 1)))
        );
        setTLabel(countdownLeft > 0 ? `T-${countdownLeft.toFixed(1)} s` : `T+${(t - 5.0).toFixed(1)} s`);

        if (t >= T_ORBIT_START) {
          const distMeters = Math.max(0, (rocketZ - hardDockRocketZ) * 1.2);
          const approachLeft = THREE.MathUtils.clamp(
            1 - (t - T_DOCK_START) / (T_HARD_DOCK - T_DOCK_START),
            0,
            1
          );
          const curRelVel =
            t < T_DOCK_START ? 2.4 : t >= T_HARD_DOCK ? 0.0 : 2.35 * Math.pow(approachLeft, 1.35);
          setDockRange(t >= T_HARD_DOCK ? '0.00 m' : `${distMeters.toFixed(2)} m`);
          setRelVel(`${curRelVel.toFixed(2)} m/s`);
          setDocked(t >= T_HARD_DOCK);
        } else {
          setDockRange(null);
          setRelVel(null);
          setDocked(false);
        }

        const bannerKey =
          t < 1.8
            ? 'p1'
            : t < 3.8
            ? 'p2'
            : t < 5.0
            ? 'p3'
            : t < 6.6
            ? 'ign'
            : t < 8.8
            ? 'lift'
            : t < 10.2
            ? 'lift2'
            : t < 12.6
            ? 'maxq'
            : t < T_ORBIT_START
            ? 'sep'
            : t < T_DOCK_START
            ? 'orb'
            : t < T_SOFT_CAPTURE
            ? 'dock'
            : t < T_HARD_DOCK
            ? 'capture'
            : 'locked';

        if (bannerKey !== lastBannerKey) {
          lastBannerKey = bannerKey;
          const map: Record<string, [string, string]> = {
            p1: ['T-5 · GO POUR LANCEMENT', 'PRÉPARATION PAS DE TIR'],
            p2: ['T-3 · RETRAIT BRAS OMBILICAUX', 'LIBÉRATION TOUR'],
            p3: ['T-1 · COMPTE À REBOURS FINAL', 'ALLUMAGE IMMINENT'],
            ign: ['ALLUMAGE MOTEURS PRINCIPAUX 🔥', 'POUSSÉE MAXIMALE'],
            lift: ['DÉCOLLAGE ! 🚀', 'ASCENSION ATMOSPHÉRIQUE'],
            lift2: ['', 'ASCENSION SUPERSONIQUE'],
            maxq: ['MAX-Q · PASSAGE DU MUR DU SON', 'PRESSION DYNAMIQUE MAX'],
            sep: ['MECO · SÉPARATION DU BOOSTER ⚡', 'ÉTAGE 2 DANS LE VIDE'],
            orb: ['ALIGNEMENT RCS & SORTIE SONDE D’AMARRAGE', 'MISE EN ORBITE (400 KM)'],
            dock: ['APPROCHE FINALE STATION SPATIALE 🛰️', 'FREINAGE RÉTRO-RCS'],
            capture: ['CONTACT SONDE · CAPTURE DOUCE 🎯', 'AMORTISSEMENT'],
            locked: ['ARRIMAGE VERROUILLÉ ✅', 'ÉCOUTILLE PRESSURISÉE'],
          };
          const [b, pLabel] = map[bannerKey] ?? ['', 'VOL ORBITAL'];
          setBanner(b);
          setPhaseLabel(pLabel);
        }
      }

      if (t >= T_END) {
        audio.stop();
        cancelRef.current();
        return;
      }

      if (isSoftwareGl) {
        scheduleSoftwareFrame(renderer, tick, timerRef);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      audio.stop();
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerRef.current);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [rocketLaunchActive, sayPing, muted]);

  if (!rocketLaunchActive) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Décollage orbital 3D et arrimage à la station spatiale"
      className="fixed inset-0 z-50 overflow-hidden bg-[#02040d] font-sans"
    >
      {/* Fullscreen 3D Viewport */}
      <div ref={mountRef} className="h-full w-full" />

      {/* Top Skip Action & Mission Timer */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4">
        <div className="rounded-lg border border-teal-700/70 bg-[#07161b]/92 px-4 py-2 text-xs font-mono text-teal-300 shadow-lg tabular-nums">
          <div className="text-[11px] font-semibold text-teal-200/70">VOL ORBITAL · CAP 51,6°</div>
          <div className="mt-0.5 text-base font-bold text-amber-300">{tLabel}</div>
        </div>

        <button
          type="button"
          onClick={cancelRocketLaunch}
          className="pointer-events-auto rounded-lg border border-teal-700/70 bg-[#0b2228]/95 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-900/60 cursor-pointer shadow-lg"
        >
          ⏭ Passer
        </button>
      </div>

      {/* Center Callout Banner */}
      {banner && (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-center px-4">
          <div
            className={`rounded-xl border px-6 py-2.5 text-center font-display text-lg md:text-2xl font-extrabold tracking-wide text-white shadow-2xl ${
              docked
                ? 'border-emerald-400/70 bg-emerald-950/90 text-emerald-200'
                : 'border-amber-400/50 bg-[#07161b]/90'
            }`}
          >
            {banner}
          </div>
        </div>
      )}

      {/* Compact Aerospace Telemetry Dock */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 w-[min(940px,95%)] -translate-x-1/2 rounded-xl border border-teal-700/70 bg-[#07161b]/92 p-3.5 shadow-2xl">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 font-mono text-xs text-teal-100 tabular-nums">
          <div className="rounded-lg border border-teal-800/75 bg-[#061519] px-3 py-2">
            <div className="text-[10px] font-semibold text-teal-200/70">
              {dockRange !== null ? 'DISTANCE AMARRAGE' : 'ALTITUDE'}
            </div>
            <div className={`mt-0.5 text-lg font-extrabold ${docked ? 'text-emerald-400' : 'text-teal-300'}`}>
              {dockRange !== null ? dockRange : `${alt} km`}
            </div>
          </div>

          <div className="rounded-lg border border-teal-800/75 bg-[#061519] px-3 py-2">
            <div className="text-[10px] font-semibold text-teal-200/70">
              {relVel !== null ? 'VITESSE RELATIVE' : 'VITESSE · MACH'}
            </div>
            <div className="mt-0.5 text-lg font-extrabold text-emerald-300">
              {relVel !== null ? (
                <span>{relVel}</span>
              ) : (
                <>
                  {speed} <span className="text-xs font-normal text-teal-200/70">km/h · M {mach}</span>
                </>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-teal-800/75 bg-[#061519] px-3 py-2">
            <div className="text-[10px] font-semibold text-teal-200/70">CHARGE · PHASE</div>
            <div className="mt-0.5 text-sm font-bold text-amber-300">
              {gForce} G · <span className={docked ? 'text-emerald-300' : 'text-white'}>{phaseLabel}</span>
            </div>
          </div>

          <div className="rounded-lg border border-teal-800/75 bg-[#061519] px-3 py-2 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-semibold text-teal-200/70">
              <span>ÉTAGE 1 ({fuel1}%)</span>
              <span>ÉTAGE 2 ({fuel2}%)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="h-2 overflow-hidden rounded bg-teal-950">
                <div
                  className={`h-full transition-[width] duration-100 ${
                    phase === 'sep' || phase === 'orb' || phase === 'dock' ? 'bg-teal-800' : 'bg-amber-400'
                  }`}
                  style={{ width: `${fuel1}%` }}
                />
              </div>
              <div className="h-2 overflow-hidden rounded bg-teal-950">
                <div
                  className="h-full bg-teal-400 transition-[width] duration-100"
                  style={{ width: `${fuel2}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
