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

type Phase = 'pad' | 'ign' | 'lift' | 'maxq' | 'sep' | 'orb' | 'dock';

const _skyColor = new THREE.Color();
const _cSky = new THREE.Color(0x6eb5e8);
const _cStrato = new THREE.Color(0x16418a);
const _cSpace = new THREE.Color(0x02040d);
const _camTarget = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _lookDesired = new THREE.Vector3();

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
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -24;
    sun.shadow.camera.right = 24;
    sun.shadow.camera.top = 32;
    sun.shadow.camera.bottom = -16;
    scene.add(sun);

    const enginePointLight = new THREE.PointLight(0xff9436, 0, 55, 1.5);
    scene.add(enginePointLight);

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

    // 4 Rainbird Water-Deluge Suppression Cannons encircling the blast ring
    const rainbirdGeo = track(new THREE.CylinderGeometry(0.18, 0.24, 1.8, 10));
    const rainNozzleGeo = track(new THREE.CylinderGeometry(0.12, 0.16, 0.65, 8));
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
      padGroup.add(st, nz);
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

    // Vapor-vent safety flare stack near LOX tank
    const flarePole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.14, 10.5, 8)), steelMat);
    flarePole.position.set(-19.5, 5.25, -4.5);
    const flareTip = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 10, 8)), track(new THREE.MeshBasicMaterial({ color: 0xf97316 })));
    flareTip.position.set(-19.5, 10.65, -4.5);
    padGroup.add(flarePole, flareTip);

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

    // 4 Tall Lightning Protection Masts + High-Mast Stadium Floodlight Towers angled at the rocket
    const mastGeo = track(new THREE.CylinderGeometry(0.11, 0.28, 24, 10));
    const mastTipGeo = track(new THREE.SphereGeometry(0.18, 8, 6));
    const floodRackGeo = track(new THREE.BoxGeometry(2.1, 0.9, 0.28));
    const floodGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
    const floodPoolMat = track(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.12, depthWrite: false }));
    const padGlowPool = new THREE.Mesh(track(new THREE.CircleGeometry(11, 24)), floodPoolMat);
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
      const tip = new THREE.Mesh(mastTipGeo, redBandMat);
      tip.position.set(mx, 24.2, mz);
      const fRack = new THREE.Mesh(floodRackGeo, steelMat);
      fRack.position.set(mx * 0.94, 13.5, mz * 0.94);
      fRack.lookAt(0, 6.5, 0);
      const fGlow = new THREE.Mesh(track(new THREE.PlaneGeometry(1.85, 0.65)), floodGlowMat);
      fGlow.position.set(0, 0, 0.16);
      fRack.add(fGlow);
      padGroup.add(mast, tip, fRack);
    });

    // Blast-Shielded Launch Control Blockhouse + Telemetry Radar Dish tucked at clearing edge
    const bunkerGeo = track(new THREE.BoxGeometry(8.5, 3.4, 5.2));
    const bunker = new THREE.Mesh(bunkerGeo, concreteMat);
    bunker.position.set(-18.5, 1.7, 10.5);
    bunker.rotation.y = 0.55;
    const bunkerSlit = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.45, 0.2)), trenchMat);
    bunkerSlit.position.set(0, 0.75, 2.58);
    bunker.add(bunkerSlit);
    const radarPed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.65, 2.4, 10)), whiteBandMat);
    radarPed.position.set(-18.5, 4.6, 10.5);
    const radarDish = new THREE.Mesh(track(new THREE.SphereGeometry(1.65, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42)), whiteBandMat);
    radarDish.position.set(-18.5, 5.95, 10.5);
    radarDish.rotation.set(0.55, 0.8, 0);
    padGroup.add(bunker, radarPed, radarDish);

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
    for (let h = 2; h <= 12; h += 2) {
      const brace = new THREE.Mesh(braceGeo, h >= 10 ? redBandMat : steelMat);
      brace.position.y = h;
      tower.add(brace);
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

    const armUpper = new THREE.Group();
    armUpper.position.set(0.98, 7.8, 0.9);
    const armMeshU = new THREE.Mesh(armGeo, warnMat);
    armMeshU.position.x = 1.5;
    const hoseU = new THREE.Mesh(hoseGeo, frostMat);
    hoseU.position.set(1.42, -0.22, 0.18);
    armUpper.add(armMeshU, hoseU);
    tower.add(armUpper);

    const armLower = new THREE.Group();
    armLower.position.set(0.98, 4.5, 0.9);
    const armMeshL = new THREE.Mesh(armGeo, steelMat);
    armMeshL.position.x = 1.5;
    const hoseL = new THREE.Mesh(hoseGeo, pipeSilverMat);
    hoseL.position.set(1.42, -0.22, 0.18);
    armLower.add(armMeshL, hoseL);
    tower.add(armLower);

    padGroup.add(tower);
    scene.add(padGroup);

    // Realistic Multi-stage Rocket
    const rocket = buildRealisticRocket3D({ variant: 'orbital', track });
    rocket.group.position.set(0, 1.25, 0);
    scene.add(rocket.group);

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

    // Exhaust Smoke & Cryo Vent Puffs
    const smokeGroup = new THREE.Group();
    const smokeGeo = new THREE.SphereGeometry(1, 12, 10);
    const smokeMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.95,
      metalness: 0.0,
      transparent: true,
      opacity: 0.78,
    });
    track(smokeGeo);
    track(smokeMat);

    const smokePuffs: {
      mesh: THREE.Mesh;
      vx: number;
      vy: number;
      vz: number;
      life: number;
      maxLife: number;
    }[] = [];
    for (let i = 0; i < 42; i++) {
      const m = new THREE.Mesh(smokeGeo, smokeMat);
      m.visible = false;
      smokeGroup.add(m);
      smokePuffs.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 2.2 });
    }
    scene.add(smokeGroup);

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

    // Starfield in deep space
    const starPositions = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) {
      const r = 380 + (i % 7) * 20;
      const theta = ((i * 137.5) * Math.PI) / 180;
      const phi = Math.acos(1 - 2 * ((i + 0.5) / 900));
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 40;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.4,
      transparent: true,
      opacity: 0,
    });
    track(starGeo);
    track(starMat);
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Giant Curved Sunlit Earth below orbit
    const earthTex = createDetailedEarthTexture(maxAniso);
    const earthGeo = new THREE.SphereGeometry(210, 48, 36);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.72,
      metalness: 0.08,
    });
    track(earthTex);
    track(earthGeo);
    track(earthMat);
    const earthOrb = new THREE.Mesh(earthGeo, earthMat);
    earthOrb.position.set(18, -68, -40);
    earthOrb.visible = false;
    scene.add(earthOrb);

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

      const vMat = rocket.vaporCone.material as THREE.MeshBasicMaterial;
      const vaporOpacity =
        curPhase === 'maxq'
          ? Math.sin(THREE.MathUtils.clamp((t - 10.2) / 2.4, 0, 1) * Math.PI) * 0.42
          : 0;
      vMat.opacity = vaporOpacity;

      enginePointLight.position.set(0, rocketY - 1.2, rocketZ);
      enginePointLight.intensity = s1Firing ? 18 + Math.sin(t * 40) * 4 : s2Firing ? 9 : 0;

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

      // Physical Stage 1 Separation at t >= 12.6
      if (t >= 12.6 && !stage1Separated) {
        stage1Separated = true;
        rocket.stage1.updateMatrixWorld(true);
        rocket.stage1.getWorldPosition(s1WorldPos);
        scene.attach(rocket.stage1);
        s1Vel.set(-0.6, 5.5, -2.5);
      }
      if (stage1Separated) {
        s1Vel.y -= 9.5 * dt;
        rocket.stage1.position.addScaledVector(s1Vel, dt);
        rocket.stage1.rotation.x += 0.55 * dt;
        rocket.stage1.rotation.z += 0.25 * dt;
      }

      // Exhaust & Cryo Smoke Spawning
      smokeSpawnTimer += dt;
      const spawnRate = curPhase === 'pad' ? 0.14 : curPhase === 'ign' || curPhase === 'lift' ? 0.04 : 99;
      if (smokeSpawnTimer >= spawnRate) {
        smokeSpawnTimer = 0;
        const puff = smokePuffs[smokeSpawnIdx % smokePuffs.length];
        smokeSpawnIdx++;
        puff.life = 0.001;
        if (curPhase === 'pad') {
          puff.maxLife = 1.4;
          puff.mesh.position.set(-0.7, 5.8, 0.2);
          puff.vx = -0.8 + (Math.random() - 0.5) * 0.5;
          puff.vy = 0.4 + Math.random() * 0.4;
          puff.vz = (Math.random() - 0.5) * 0.6;
          puff.mesh.scale.setScalar(0.35);
        } else if (rocketY < 10) {
          // Billowing directional steam blasting out both open ends of the concrete flame trench
          const endSign = smokeSpawnIdx % 2 === 0 ? 1 : -1;
          puff.maxLife = 2.3;
          puff.mesh.position.set(
            (Math.random() - 0.5) * 1.8,
            1.4 + Math.random() * 0.6,
            endSign * (2.6 + Math.random() * 2.2)
          );
          puff.vx = (Math.random() - 0.5) * 5.2;
          puff.vy = 1.6 + Math.random() * 2.2;
          puff.vz = endSign * (11.5 + Math.random() * 5.5);
          puff.mesh.scale.setScalar(1.35);
        } else {
          puff.maxLife = 2.0;
          puff.mesh.position.set(
            (Math.random() - 0.5) * 1.4,
            Math.max(1.2, rocketY - 1.5),
            rocketZ + (Math.random() - 0.5) * 1.4
          );
          puff.vx = (Math.random() - 0.5) * 6.5;
          puff.vy = -4.0;
          puff.vz = (Math.random() - 0.5) * 6.5;
          puff.mesh.scale.setScalar(1.1);
        }
        puff.mesh.visible = true;
      }

      smokePuffs.forEach((p) => {
        if (!p.mesh.visible) return;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.mesh.visible = false;
          return;
        }
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const grow = curPhase === 'pad' ? 1.0 + p.life * 0.8 : 1.1 + p.life * 2.4;
        p.mesh.scale.setScalar(grow);
      });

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
      starMat.opacity = THREE.MathUtils.smoothstep(atmoProgress, 0.3, 0.85);

      // Reveal curved Earth & Space Station in upper atmosphere / orbit
      if (t > 11.2) {
        earthOrb.visible = true;
        earthOrb.position.set(20, rocketY - 224, rocketZ - 42);
        earthOrb.rotation.y = t * 0.015;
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
