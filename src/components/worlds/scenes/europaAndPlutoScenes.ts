import * as THREE from 'three';
import { MODULES_BY_ID, isModuleCompleted, levelKey } from '../../../data/modules';
import { WORLDS, isWorldUnlocked } from '../../../data/worlds';
import {
  buildPlanetaryOutpost3D,
  buildRealisticRocket3D,
  createPlaqueTexture,
} from '../../../utils/threeHelpers';
import { mapPctTo3D, type OutpostEntry, type PlanetSceneContext, type PlanetSceneHandle } from './types';
import {
  build360HorizonMountainRing,
  build360TerrainMesh,
  createCelestialSphereTexture,
  createFull360Starfield,
  createGlowSprite,
  createPlanetarySkyDome360,
  createSculptedCragGeometry,
} from './planetRealism';

function addReturnRocket(
  ctx: PlanetSceneContext,
  rx: number,
  rz: number,
  groundY: number,
  accent: string,
  subtitle: string
): THREE.Object3D[] {
  const { scene, track } = ctx;
  const rocket = buildRealisticRocket3D({ variant: 'lunar', track });
  rocket.group.position.set(rx, groundY, rz);
  rocket.group.scale.setScalar(0.82);

  const padGeo = track(new THREE.CylinderGeometry(3.4, 3.9, 0.35, 12));
  const padMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.4 }));
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.position.set(rx, groundY + 0.16, rz);
  pad.receiveShadow = true;
  scene.add(pad);

  const plaqueTex = track(createPlaqueTexture('LANCEUR', 'Fusée de retour', subtitle, accent, true));
  const plaqueGeo = track(new THREE.PlaneGeometry(3.4, 1.7));
  const plaqueMat = track(
    new THREE.MeshStandardMaterial({
      map: plaqueTex,
      emissiveMap: plaqueTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.45,
      roughness: 0.35,
    })
  );
  const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
  plaque.position.set(0, 2.5, 2.8);
  plaque.userData.targetKind = 'rocket';
  rocket.group.add(plaque);

  rocket.hitMesh.userData.targetKind = 'rocket';
  scene.add(rocket.group);
  return [rocket.hitMesh, plaque];
}

// =========================================================================
// EUROPE SCENE (AD & Exchange + Animated Earthquake + M@IP Superhero Rescue)
// =========================================================================
export function buildEuropaScene3D(ctx: PlanetSceneContext): PlanetSceneHandle {
  const { scene, isSoftwareGl, maxAnisotropy, playerDone, playerBadges, track } = ctx;

  scene.background = new THREE.Color(0x1b376e);
  scene.fog = new THREE.FogExp2(0x1b376e, 0.0020);

  const hemi = new THREE.HemisphereLight(0xbae6fd, 0x172554, 0.86);
  const sun = new THREE.DirectionalLight(0xe0f2fe, 2.35);
  sun.position.set(42, 46, 28);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
  }
  scene.add(hemi, sun);

  // Full 360-degree arctic-space sky dome + crisp starfield + distant Jovian Sun
  createPlanetarySkyDome360(scene, track, {
    zenith: '#030818',
    midSky: '#0e2048',
    horizon: '#234582',
    groundBounce: '#0e1d40',
    cloudColor: '186, 230, 253',
    cloudAlpha: 0.2,
    milkyWayAlpha: 0.2,
    sunAzimuthRad: 0.72,
    sunElevation: 0.34,
    sunGlowColor: 'rgba(224, 242, 254, 0.3)',
    maxAnisotropy,
  });
  createFull360Starfield(scene, track, 380, 0xe0f2fe, 0x93c5fd);

  const euSun = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.6, 16, 12)),
    track(new THREE.MeshBasicMaterial({ color: 0xf8fafc, fog: false }))
  );
  euSun.position.set(138, 92, 104);
  scene.add(euSun);
  scene.add(createGlowSprite(track, 'rgba(224, 242, 254, 0.85)', 'rgba(56, 189, 248, 0.28)', 26, 138, 92, 104));

  // Textured Io (East sky) & Callisto (West sky) for 360° Jovian moon views
  const ioTex = track(createCelestialSphereTexture('io', track, maxAnisotropy));
  const ioOrb = new THREE.Mesh(
    track(new THREE.SphereGeometry(3.8, 22, 16)),
    track(new THREE.MeshStandardMaterial({ map: ioTex, emissive: 0xb45309, emissiveIntensity: 0.24, roughness: 0.7, fog: false }))
  );
  ioOrb.position.set(112, 54, -74);
  scene.add(ioOrb);

  const callistoTex = track(createCelestialSphereTexture('callisto', track, maxAnisotropy));
  const callistoOrb = new THREE.Mesh(
    track(new THREE.SphereGeometry(4.4, 22, 16)),
    track(new THREE.MeshStandardMaterial({ map: callistoTex, roughness: 0.85, fog: false }))
  );
  callistoOrb.position.set(-108, 48, 88);
  scene.add(callistoOrb);

  // Giant textured striped Jupiter with Great Red Spot in NW sky
  const jupiter = new THREE.Group();
  jupiter.position.set(-54, 54, -138);
  jupiter.scale.setScalar(1.42);
  const jupSphereTex = track(createCelestialSphereTexture('jupiter', track, maxAnisotropy));
  const jGeo = track(new THREE.SphereGeometry(16, 40, 28));
  const jMat = track(
    new THREE.MeshStandardMaterial({
      map: jupSphereTex,
      emissiveMap: jupSphereTex,
      emissive: 0x9a3412,
      emissiveIntensity: 0.22,
      roughness: 0.68,
      fog: false,
    })
  );
  jupiter.add(new THREE.Mesh(jGeo, jMat));
  scene.add(createGlowSprite(track, 'rgba(253, 215, 170, 0.36)', 'rgba(194, 65, 12, 0.12)', 68, -54, 54, -138));
  [
    [-4.2, 0xb45309],
    [0, 0xfef3c7],
    [4.4, 0x9a3412],
  ].forEach(([yOff, hex]) => {
    const bGeo = track(new THREE.CylinderGeometry(16.12 - Math.abs(yOff) * 0.35, 16.12 - Math.abs(yOff) * 0.35, 2.1, 36, 1, true));
    const bMat = track(new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.22, fog: false }));
    const band = new THREE.Mesh(bGeo, bMat);
    band.position.y = yOff;
    jupiter.add(band);
  });
  const spot = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.4, 14, 10)),
    track(new THREE.MeshBasicMaterial({ color: 0xdc2626 }))
  );
  spot.position.set(5, -4, 14.5);
  spot.scale.set(1.4, 0.85, 0.4);
  jupiter.add(spot);

  // Discreet Easter egg: 3 tiny Minions on Jupiter's southern band chasing the Great Red Spot
  const minionYellowMat = track(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  const minionBlueMat = track(new THREE.MeshBasicMaterial({ color: 0x1d4ed8 }));
  const minionDarkMat = track(new THREE.MeshBasicMaterial({ color: 0x111827 }));
  const minionSilverMat = track(new THREE.MeshBasicMaterial({ color: 0xd1d5db }));
  const minionEyeWhiteMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));

  interface JupiterMinion {
    group: THREE.Group;
    legL: THREE.Mesh;
    legR: THREE.Mesh;
    armL: THREE.Mesh;
    armR: THREE.Mesh;
    lag: number;
    yLat: number;
    speedPhase: number;
  }

  const jupiterMinions: JupiterMinion[] = [
    { lag: 0.26, yLat: -4.05, speedPhase: 0 },
    { lag: 0.37, yLat: -3.65, speedPhase: 2.1 },
    { lag: 0.48, yLat: -4.3, speedPhase: 4.2 },
  ].map((cfg) => {
    const mg = new THREE.Group();
    const body = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.18, 0.24, 4, 8)), minionYellowMat);
    body.position.y = 0.36;
    const overalls = new THREE.Mesh(track(new THREE.CylinderGeometry(0.19, 0.18, 0.22, 10)), minionBlueMat);
    overalls.position.y = 0.24;
    const strap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.19, 0.19, 0.055, 10)), minionDarkMat);
    strap.position.y = 0.45;
    const goggle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 10)), minionSilverMat);
    goggle.rotation.x = Math.PI / 2;
    goggle.position.set(0, 0.45, 0.16);
    const eyeW = new THREE.Mesh(track(new THREE.CircleGeometry(0.058, 10)), minionEyeWhiteMat);
    eyeW.position.set(0, 0.45, 0.192);
    const pupil = new THREE.Mesh(track(new THREE.CircleGeometry(0.025, 8)), minionDarkMat);
    pupil.position.set(0, 0.45, 0.196);

    const armGeo = track(new THREE.CapsuleGeometry(0.04, 0.14, 3, 6));
    const armL = new THREE.Mesh(armGeo, minionYellowMat);
    armL.position.set(-0.22, 0.32, 0.05);
    const armR = new THREE.Mesh(armGeo, minionYellowMat);
    armR.position.set(0.22, 0.32, 0.05);

    const legGeo = track(new THREE.CapsuleGeometry(0.048, 0.12, 3, 6));
    const legL = new THREE.Mesh(legGeo, minionDarkMat);
    legL.position.set(-0.08, 0.09, 0);
    const legR = new THREE.Mesh(legGeo, minionDarkMat);
    legR.position.set(0.08, 0.09, 0);

    mg.add(body, overalls, strap, goggle, eyeW, pupil, armL, armR, legL, legR);
    mg.scale.setScalar(0.88);
    jupiter.add(mg);
    return { group: mg, legL, legR, armL, armR, lag: cfg.lag, yLat: cfg.yLat, speedPhase: cfg.speedPhase };
  });

  const jUpVec = new THREE.Vector3();
  const jFwdVec = new THREE.Vector3();
  const jRightVec = new THREE.Vector3();
  const jBasisMat = new THREE.Matrix4();

  scene.add(jupiter);

  // Glacial 360-degree icy Europa surface rising into open pressure-ridge horizon
  const heightAt = (x: number, z: number): number => {
    const dist = Math.hypot(x, z);
    const flatCenter = THREE.MathUtils.smoothstep(dist, 11, 28);
    const inner = (Math.sin(x * 0.1) * Math.cos(z * 0.1) * 0.95 + Math.cos(x * 0.22 - z * 0.17) * 0.3) * flatCenter;
    const outer = THREE.MathUtils.smoothstep(dist, 52, 180);
    const ang = Math.atan2(z, x);
    const iceWall = outer * (7.2 + Math.sin(ang * 5.0 + 0.2) * 3.4 + Math.cos(ang * 9.0 - 0.7) * 2.1);
    return inner + iceWall;
  };

  build360TerrainMesh({
    scene,
    track,
    theme: 'europe',
    heightAt,
    lowColor: 0x6296c8,
    midColor: 0xc2e2fa,
    highColor: 0xf4f9ff,
    maxAnisotropy,
    isSoftwareGl,
    roughness: 0.36,
    metalness: 0.14,
    normalScale: 1.0,
    size: 440,
  });

  // Scattered glacial pressure-ridge mountains leaving wide icy horizon gaps
  build360HorizonMountainRing({
    scene,
    track,
    heightAt,
    baseColor: 0x7dd3fc,
    emissiveColor: 0x0369a1,
    emissiveIntensity: 0.18,
    roughness: 0.26,
    metalness: 0.12,
    seed: 5.8,
    innerCount: 10,
    outerCount: 12,
    innerRadius: 82,
    outerRadius: 146,
    heightScale: 0.92,
  });

  // Sculpted Translucent Cyan Icebergs around perimeter
  const bergGeo = track(createSculptedCragGeometry(2.3, 6.8, 3.6, 2));
  const bergMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.2,
      roughness: 0.22,
      metalness: 0.12,
    })
  );
  const bergCount = 20;
  const bergs = new THREE.InstancedMesh(bergGeo, bergMat, bergCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < bergCount; i++) {
    const a = (i / bergCount) * Math.PI * 2 + (i % 4) * 0.12;
    const d = 36 + (i % 5) * 6.5;
    const bx = Math.cos(a) * d;
    const bz = Math.sin(a) * d;
    const sc = 0.65 + (i % 4) * 0.4;
    dummy.position.set(bx, heightAt(bx, bz) - 0.3, bz);
    dummy.scale.set(sc, sc * 1.1, sc);
    dummy.rotation.set(0, i * 0.8, 0.08);
    dummy.updateMatrix();
    bergs.setMatrixAt(i, dummy.matrix);
  }
  bergs.computeBoundingSphere();
  scene.add(bergs);

  // Animated Abyssal Ice Fissure Cracks (widen during earthquake!)
  const crackGroup = new THREE.Group();
  const crackMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
    })
  );
  const crackGeo = track(new THREE.PlaneGeometry(1.4, 38));
  crackGeo.rotateX(-Math.PI / 2);
  const cracks: THREE.Mesh[] = [];
  [-12, 0, 12].forEach((cx, i) => {
    const cm = new THREE.Mesh(crackGeo, crackMat);
    cm.position.set(cx, 0.08, -4);
    cm.rotation.y = (i - 1) * 0.28;
    cm.scale.set(0.05, 1, 1);
    crackGroup.add(cm);
    cracks.push(cm);
  });
  scene.add(crackGroup);

  // 8 AD & Exchange Outposts
  const interactiveTargets: THREE.Object3D[] = [];
  const outposts: OutpostEntry[] = [];
  const baseYs: number[] = [];
  const euWorlds = WORLDS.filter((w) => w.planet === 'europe');

  euWorlds.forEach((w, idx) => {
    const { x, z } = mapPctTo3D(w.x, w.y);
    const unlocked = isWorldUnlocked(w, playerDone);
    const mod = w.moduleId ? MODULES_BY_ID[w.moduleId] : undefined;
    const doneLv = mod ? mod.lv.filter((_, i) => Boolean(playerDone[levelKey(mod.id, i)])).length : 0;
    const sub = w.advTech
      ? playerBadges.includes(`adv${w.advTech}`)
        ? 'Expert validé'
        : 'Aléatoire'
      : `${doneLv}/${mod?.lv.length ?? 0} niveaux`;

    const isEx = w.id.includes('exchange');
    const gy = heightAt(x, z);
    baseYs.push(gy);

    const built = buildPlanetaryOutpost3D({
      spec: {
        worldId: w.id,
        code: isEx ? 'EXCHANGE' : 'ACTIVE DIRECTORY',
        label: w.n,
        accent: isEx ? '#60a5fa' : '#22d3ee',
        x,
        z,
        kind: idx % 4 === 0 ? 'hub' : idx % 4 === 1 ? 'tower' : idx % 4 === 2 ? 'lab' : 'dish',
        plaqueTitle: w.n,
        plaqueSubtitle: sub,
      },
      groundY: gy,
      unlocked,
      track,
    });
    scene.add(built.group);
    interactiveTargets.push(built.hitMesh);
    outposts.push({
      worldId: w.id,
      label: w.n,
      x,
      z,
      requiresModuleId: w.requiresModuleId,
      group: built.group,
      beacon: built.beacon,
      dish: built.dish,
      visible: true,
    });
  });

  // 3D M@IP Superhero Rescue Rig (Muscular Superman suit + detailed Enquêteur Head & Fedora)
  const heroGroup = new THREE.Group();
  heroGroup.position.set(0, 6.2, -4);
  heroGroup.visible = false;

  const heroBlue = track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.38, metalness: 0.14 }));
  const heroRed = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, side: THREE.DoubleSide }));
  const heroGold = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xb45309, emissiveIntensity: 0.25, metalness: 0.65, roughness: 0.28 })
  );
  const heroSkin = track(new THREE.MeshStandardMaterial({ color: 0xeab78e, roughness: 0.62 }));
  const heroHatMat = track(new THREE.MeshStandardMaterial({ color: 0x4c3826, roughness: 0.8 }));
  const heroRibbonMat = track(new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 }));
  const heroHairMat = track(new THREE.MeshStandardMaterial({ color: 0x332216, roughness: 0.85 }));
  const eyeWhiteMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const eyePupilMat = track(new THREE.MeshBasicMaterial({ color: 0x1e293b }));

  // Sculpted Heroic Muscular Torso (broad V-tapered chest & waist)
  const chest = new THREE.Mesh(track(new THREE.CylinderGeometry(0.68, 0.48, 1.05, 14)), heroBlue);
  chest.scale.set(1.24, 1, 0.72);
  chest.position.y = 0.22;
  heroGroup.add(chest);

  // Red Trunks & Gold Utility Belt + Buckle
  const trunks = new THREE.Mesh(track(new THREE.CylinderGeometry(0.49, 0.44, 0.42, 14)), heroRed);
  trunks.scale.set(1.2, 1, 0.76);
  trunks.position.y = -0.46;
  const belt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.51, 0.51, 0.14, 14)), heroGold);
  belt.scale.set(1.22, 1, 0.78);
  belt.position.y = -0.24;
  const buckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.2, 0.08)), heroGold);
  buckle.position.set(0, -0.24, 0.39);
  heroGroup.add(trunks, belt, buckle);

  // Procedural Superman-style Diamond Crest with "IP" on chest
  const crestCanvas = document.createElement('canvas');
  crestCanvas.width = 256;
  crestCanvas.height = 256;
  const cctx = crestCanvas.getContext('2d')!;
  cctx.clearRect(0, 0, 256, 256);
  cctx.fillStyle = '#facc15';
  cctx.strokeStyle = '#dc2626';
  cctx.lineWidth = 18;
  cctx.beginPath();
  cctx.moveTo(128, 22);
  cctx.lineTo(234, 86);
  cctx.lineTo(176, 228);
  cctx.lineTo(80, 228);
  cctx.lineTo(22, 86);
  cctx.closePath();
  cctx.fill();
  cctx.stroke();
  cctx.fillStyle = '#dc2626';
  cctx.font = '900 108px Inter, Arial, sans-serif';
  cctx.textAlign = 'center';
  cctx.textBaseline = 'middle';
  cctx.fillText('IP', 128, 134);
  const crestTex = track(new THREE.CanvasTexture(crestCanvas));
  crestTex.colorSpace = THREE.SRGBColorSpace;
  const emblem = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.68, 0.68)),
    track(new THREE.MeshBasicMaterial({ map: crestTex, transparent: true }))
  );
  emblem.position.set(0, 0.32, 0.49);
  heroGroup.add(emblem);

  // Muscular Shoulders, Arms & Fists outstretched gripping cables
  const armSegGeo = track(new THREE.CapsuleGeometry(0.16, 0.56, 6, 10));
  const fistGeo = track(new THREE.SphereGeometry(0.16, 10, 10));
  [-1, 1].forEach((side) => {
    const shoulder = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 10, 10)), heroBlue);
    shoulder.position.set(side * 0.78, 0.62, 0);
    const arm = new THREE.Mesh(armSegGeo, heroBlue);
    arm.position.set(side * 1.08, 0.34, 0.16);
    arm.rotation.z = side * 0.68;
    arm.rotation.x = -0.35;
    const fist = new THREE.Mesh(fistGeo, heroSkin);
    fist.position.set(side * 1.38, 0.08, 0.34);
    heroGroup.add(shoulder, arm, fist);
  });

  // Muscular Thighs & Tall Crimson Superhero Boots
  const legUpperGeo = track(new THREE.CapsuleGeometry(0.19, 0.52, 6, 10));
  const bootGeo = track(new THREE.CylinderGeometry(0.19, 0.16, 0.72, 12));
  const footGeo = track(new THREE.BoxGeometry(0.26, 0.18, 0.42));
  [-1, 1].forEach((side, idx) => {
    const leg = new THREE.Mesh(legUpperGeo, heroBlue);
    leg.position.set(side * 0.28, -0.92, idx === 0 ? 0.08 : -0.08);
    leg.rotation.x = idx === 0 ? -0.18 : 0.24;
    const boot = new THREE.Mesh(bootGeo, heroRed);
    boot.position.set(side * 0.3, -1.52, idx === 0 ? 0.16 : -0.18);
    boot.rotation.x = idx === 0 ? -0.12 : 0.24;
    const foot = new THREE.Mesh(footGeo, heroRed);
    foot.position.set(side * 0.3, -1.88, idx === 0 ? 0.28 : -0.1);
    heroGroup.add(leg, boot, foot);
  });

  // Articulated Flowing Multi-Segment Red Superman Cape behind shoulders
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.56, -0.44);
  const capeSegGeo = track(new THREE.PlaneGeometry(1.65, 0.85, 6, 3));
  const capeSeg1 = new THREE.Mesh(capeSegGeo, heroRed);
  capeSeg1.position.set(0, -0.42, -0.14);
  capeSeg1.rotation.x = 0.24;
  const capeSeg2 = new THREE.Mesh(capeSegGeo, heroRed);
  capeSeg2.position.set(0, -0.78, -0.18);
  capeSeg2.rotation.x = 0.16;
  const capeSeg3 = new THREE.Mesh(capeSegGeo, heroRed);
  capeSeg3.position.set(0, -0.78, -0.14);
  capeSeg3.rotation.x = 0.14;
  capeSeg1.add(capeSeg2);
  capeSeg2.add(capeSeg3);
  capePivot.add(capeSeg1);
  heroGroup.add(capePivot);
  const cape = capeSeg1;

  // Detailed Enquêteur Head + Hair Temples + Nose + Eyes + Signature Brown Fedora!
  const headRig = new THREE.Group();
  headRig.position.set(0, 1.24, 0.02);
  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.21, 0.28, 10)), heroSkin);
  neck.position.y = -0.34;
  const skull = new THREE.Mesh(track(new THREE.SphereGeometry(0.42, 18, 16)), heroSkin);
  skull.scale.set(0.92, 1.06, 0.96);
  const hairBack = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.435, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    heroHairMat
  );
  hairBack.rotation.x = -0.42;
  hairBack.position.set(0, 0.05, -0.06);
  const nose = new THREE.Mesh(track(new THREE.ConeGeometry(0.065, 0.17, 6)), heroSkin);
  nose.rotation.x = Math.PI * 0.45;
  nose.position.set(0, -0.02, 0.42);
  headRig.add(neck, skull, hairBack, nose);

  [-0.14, 0.14].forEach((ex) => {
    const brow = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.032, 0.04)), heroHairMat);
    brow.position.set(ex, 0.12, 0.37);
    brow.rotation.z = ex < 0 ? 0.12 : -0.12;
    const eyeW = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 8, 8)), eyeWhiteMat);
    eyeW.position.set(ex, 0.05, 0.37);
    const eyeP = new THREE.Mesh(track(new THREE.SphereGeometry(0.03, 8, 8)), eyePupilMat);
    eyeP.position.set(ex, 0.05, 0.405);
    headRig.add(brow, eyeW, eyeP);
  });

  // Iconic Brown Detective Fedora sitting atop Enquêteur's head
  const fedoraBrim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.7, 0.72, 0.05, 22)), heroHatMat);
  fedoraBrim.scale.set(0.95, 1, 1.08);
  fedoraBrim.position.set(0, 0.29, 0.02);
  fedoraBrim.rotation.x = -0.08;
  const fedoraCrown = new THREE.Mesh(track(new THREE.CylinderGeometry(0.37, 0.45, 0.36, 18)), heroHatMat);
  fedoraCrown.position.set(0, 0.48, -0.01);
  fedoraCrown.rotation.x = -0.08;
  const fedoraRibbon = new THREE.Mesh(track(new THREE.CylinderGeometry(0.445, 0.455, 0.085, 18)), heroRibbonMat);
  fedoraRibbon.position.set(0, 0.35, 0);
  fedoraRibbon.rotation.x = -0.08;
  headRig.add(fedoraBrim, fedoraCrown, fedoraRibbon);
  heroGroup.add(headRig);
  scene.add(heroGroup);

  // 3D Avengers Ground Rescue Squad (no cables: M@IP stays airborne while Avengers sprint across the ice to brace every module)
  const avengersGroup = new THREE.Group();
  avengersGroup.visible = false;

  const ironRed = track(new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.72, roughness: 0.25 }));
  const ironGold = track(new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.78, roughness: 0.22 }));
  const arcCyan = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const capBlue = track(new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.45 }));
  const capWhite = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
  const capRed = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
  const thorDark = track(new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.55, roughness: 0.35 }));
  const thorSilver = track(new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.2 }));
  const thorHair = track(new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.65 }));
  const hulkGreen = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.52 }));
  const hulkPurple = track(new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.72 }));
  const spideyRed = track(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.42 }));
  const spideyBlue = track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.48 }));
  const pantherBlack = track(new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.5, roughness: 0.35 }));
  const pantherPurple = track(new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x6b21a8, emissiveIntensity: 0.35 }));
  const widowHair = track(new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.65 }));
  const hawkeyePurple = track(new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.52 }));

  interface GroundAvenger {
    group: THREE.Group;
    torsoGroup: THREE.Group;
    headGroup: THREE.Group;
    armL: THREE.Group;
    armR: THREE.Group;
    elbowL: THREE.Group;
    elbowR: THREE.Group;
    legL: THREE.Group;
    legR: THREE.Group;
    kneeL: THREE.Group;
    kneeR: THREE.Group;
    capeMesh?: THREE.Mesh;
    groundOffset: number;
    startX: number;
    startZ: number;
    targetX: number;
    targetZ: number;
    outpostX: number;
    outpostZ: number;
  }

  const buildArticulatedAvenger = (
    torsoMat: THREE.Material,
    limbMat: THREE.Material,
    legMat: THREE.Material,
    headMat: THREE.Material,
    scale = 1.15
  ) => {
    const g = new THREE.Group();
    g.scale.setScalar(scale);

    // Articulated upper body (hips -> sculpted waist/abs -> broad V-chest + neck/head)
    const pelvis = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.28, 0.24, 14)), legMat);
    pelvis.scale.set(1.16, 1, 0.78);
    pelvis.position.y = -0.22;
    g.add(pelvis);

    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = -0.1;
    const abs = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.3, 0.36, 14)), torsoMat);
    abs.scale.set(1.15, 1, 0.74);
    abs.position.y = 0.16;
    const chest = new THREE.Mesh(track(new THREE.CylinderGeometry(0.47, 0.36, 0.48, 16)), torsoMat);
    chest.scale.set(1.24, 1, 0.78);
    chest.position.y = 0.54;
    // Subtle pectoral armor ridges
    [-0.18, 0.18].forEach((px) => {
      const pec = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 12, 10)), torsoMat);
      pec.scale.set(1.1, 0.85, 0.65);
      pec.position.set(px, 0.58, 0.2);
      torsoGroup.add(pec);
    });
    torsoGroup.add(abs, chest);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.88, 0);
    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.135, 0.2, 10)), headMat);
    neck.position.y = 0.04;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.27, 16, 14)), headMat);
    head.scale.set(0.92, 1.08, 0.96);
    head.position.y = 0.24;
    headGroup.add(neck, head);
    torsoGroup.add(headGroup);
    g.add(torsoGroup);

    const makeArm = (side: -1 | 1) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.62, 0.66, 0);
      const deltoid = new THREE.Mesh(track(new THREE.SphereGeometry(0.155, 10, 10)), torsoMat);
      const upper = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.105, 0.26, 4, 10)), limbMat);
      upper.position.set(0, -0.19, 0);
      const elbow = new THREE.Group();
      elbow.position.set(0, -0.37, 0);
      const forearm = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.088, 0.26, 4, 10)), limbMat);
      forearm.position.set(0, -0.17, 0);
      const hand = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 8, 8)), limbMat);
      hand.position.set(0, -0.35, 0.02);
      elbow.add(forearm, hand);
      shoulder.add(deltoid, upper, elbow);
      torsoGroup.add(shoulder);
      return { shoulder, elbow };
    };

    const makeLeg = (side: -1 | 1) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.21, -0.26, 0);
      const thigh = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.135, 0.3, 4, 10)), legMat);
      thigh.position.set(0, -0.22, 0);
      const knee = new THREE.Group();
      knee.position.set(0, -0.42, 0);
      const calf = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.11, 0.32, 4, 10)), legMat);
      calf.position.set(0, -0.2, 0);
      const boot = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.12, 0.32)), legMat);
      boot.position.set(0, -0.4, 0.06);
      knee.add(calf, boot);
      hip.add(thigh, knee);
      g.add(hip);
      return { hip, knee };
    };

    const aL = makeArm(-1);
    const aR = makeArm(1);
    const lL = makeLeg(-1);
    const lR = makeLeg(1);

    // Local bottom of boot is -0.26 - 0.42 - 0.46 = -1.14
    return {
      group: g,
      torsoGroup,
      headGroup,
      armL: aL.shoulder,
      armR: aR.shoulder,
      elbowL: aL.elbow,
      elbowR: aR.elbow,
      legL: lL.hip,
      legR: lR.hip,
      kneeL: lL.knee,
      kneeR: lR.knee,
      groundOffset: 1.14 * scale,
    };
  };

  let thorCapeMesh: THREE.Mesh | undefined;
  const groundAvengers: GroundAvenger[] = outposts.map((op, i) => {
    const heroIdx = i % 8;
    let rig: ReturnType<typeof buildArticulatedAvenger>;

    if (heroIdx === 0) {
      // Iron Man (boots planted on ground, arc reactor)
      rig = buildArticulatedAvenger(ironRed, ironGold, ironRed, ironRed, 1.2);
      const ironFace = new THREE.Mesh(track(new THREE.PlaneGeometry(0.32, 0.34)), ironGold);
      ironFace.position.set(0, 0.96, 0.28);
      const arcCore = new THREE.Mesh(track(new THREE.CircleGeometry(0.14, 14)), arcCyan);
      arcCore.position.set(0, 0.32, 0.36);
      rig.group.add(ironFace, arcCore);
    } else if (heroIdx === 1) {
      // Captain America (Vibranium shield strapped on left arm)
      rig = buildArticulatedAvenger(capBlue, capBlue, capBlue, capBlue, 1.2);
      const capStar = new THREE.Mesh(track(new THREE.CircleGeometry(0.15, 5)), capWhite);
      capStar.position.set(0, 0.3, 0.36);
      const capJaw = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.24, 10, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.45)),
        heroSkin
      );
      capJaw.position.set(0, 0.94, 0.08);
      const shieldGroup = new THREE.Group();
      shieldGroup.position.set(-0.18, -0.32, 0.16);
      shieldGroup.rotation.y = -Math.PI / 2;
      const shOuter = new THREE.Mesh(track(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 22)), capRed);
      shOuter.rotation.x = Math.PI / 2;
      const shWhite = new THREE.Mesh(track(new THREE.CylinderGeometry(0.38, 0.38, 0.07, 22)), capWhite);
      shWhite.rotation.x = Math.PI / 2;
      const shInnerRed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 22)), capRed);
      shInnerRed.rotation.x = Math.PI / 2;
      const shCore = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 20)), capBlue);
      shCore.rotation.x = Math.PI / 2;
      shieldGroup.add(shOuter, shWhite, shInnerRed, shCore);
      rig.armL.add(shieldGroup);
      rig.group.add(capStar, capJaw);
    } else if (heroIdx === 2) {
      // Thor (cape + Mjolnir)
      rig = buildArticulatedAvenger(thorDark, heroSkin, thorDark, heroSkin, 1.22);
      const thorMane = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.45, 0.38)), thorHair);
      thorMane.position.set(0, 0.92, -0.14);
      const thorCape = new THREE.Mesh(track(new THREE.PlaneGeometry(1.05, 1.45)), heroRed);
      thorCape.position.set(0, -0.15, -0.4);
      thorCape.rotation.x = 0.25;
      thorCapeMesh = thorCape;
      const mjolnir = new THREE.Group();
      mjolnir.position.set(0, -0.58, 0.22);
      mjolnir.rotation.x = Math.PI / 2;
      const mHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.24, 0.26)), thorSilver);
      const mHandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 0.48, 8)), heroHatMat);
      mHandle.position.y = -0.32;
      mjolnir.add(mHead, mHandle);
      rig.armR.add(mjolnir);
      rig.group.add(thorMane, thorCape);
    } else if (heroIdx === 3) {
      // Hulk (giant green hero bracing the module)
      rig = buildArticulatedAvenger(hulkGreen, hulkGreen, hulkPurple, hulkGreen, 1.5);
      const hulkHair = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.32, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5)),
        heroHairMat
      );
      hulkHair.position.set(0, 1.0, -0.04);
      rig.group.add(hulkHair);
    } else if (heroIdx === 4) {
      // Spider-Man
      rig = buildArticulatedAvenger(spideyRed, spideyRed, spideyBlue, spideyRed, 1.15);
      [-0.12, 0.12].forEach((ex) => {
        const eye = new THREE.Mesh(track(new THREE.PlaneGeometry(0.11, 0.08)), capWhite);
        eye.position.set(ex, 0.98, 0.29);
        eye.rotation.z = ex < 0 ? -0.25 : 0.25;
        rig.group.add(eye);
      });
    } else if (heroIdx === 5) {
      // Black Panther
      rig = buildArticulatedAvenger(pantherBlack, pantherBlack, pantherBlack, pantherBlack, 1.2);
      const collar = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.04, 6, 16)), pantherPurple);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.65, 0.04);
      rig.group.add(collar);
    } else if (heroIdx === 6) {
      // Black Widow
      rig = buildArticulatedAvenger(pantherBlack, pantherBlack, pantherBlack, heroSkin, 1.12);
      const hair = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.42, 0.36)), widowHair);
      hair.position.set(0, 0.94, -0.14);
      const beltG = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 12)), ironGold);
      beltG.position.set(0, -0.2, 0);
      rig.group.add(hair, beltG);
    } else {
      // Hawkeye
      rig = buildArticulatedAvenger(hawkeyePurple, heroSkin, pantherBlack, heroSkin, 1.16);
      const shades = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.09, 0.08)), hawkeyePurple);
      shades.position.set(0, 0.98, 0.26);
      rig.group.add(shades);
    }

    // Place target right on the leaning side of each outpost (-X when rot.z > 0, +X when rot.z < 0)
    const leanSide = i % 2 === 0 ? -1 : 1;
    const targetX = op.x + leanSide * 2.15;
    const targetZ = op.z + 0.55;
    // Start further back/outward on the ice so they visibly sprint in across the surface
    const dirX = leanSide * 9.5;
    const dirZ = op.z >= 0 ? 7.5 : 10.5;
    const startX = THREE.MathUtils.clamp(targetX + dirX, -32, 32);
    const startZ = THREE.MathUtils.clamp(targetZ + dirZ, -25, 25);

    rig.group.position.set(startX, heightAt(startX, startZ) + rig.groundOffset, startZ);
    avengersGroup.add(rig.group);

    return {
      group: rig.group,
      torsoGroup: rig.torsoGroup,
      headGroup: rig.headGroup,
      armL: rig.armL,
      armR: rig.armR,
      elbowL: rig.elbowL,
      elbowR: rig.elbowR,
      legL: rig.legL,
      legR: rig.legR,
      kneeL: rig.kneeL,
      kneeR: rig.kneeR,
      capeMesh: heroIdx === 2 ? thorCapeMesh : undefined,
      groundOffset: rig.groundOffset,
      startX,
      startZ,
      targetX,
      targetZ,
      outpostX: op.x,
      outpostZ: op.z,
    };
  });

  scene.add(avengersGroup);

  const rocketPos = { x: 0, z: 22 };
  const rocketTargets = addReturnRocket(ctx, rocketPos.x, rocketPos.z, heightAt(rocketPos.x, rocketPos.z), '#38bdf8', 'Retour à la Station');
  interactiveTargets.push(...rocketTargets);

  // Earthquake timeline: -1 = inactive, >=0 active clock (0..9.2s)
  let quakeClock = -1;

  return {
    heightAt,
    bounds: { minX: -36, maxX: 36, minZ: -28, maxZ: 28 },
    startPose: { x: 0, z: 12, yaw: 0 },
    outposts,
    interactiveTargets,
    rocketDestination: 'station',
    rocketLabel: 'Station spatiale',
    rocketPos,
    specialActionLabel: '🦸 Rejouer : M@IP & les Avengers',
    triggerSpecial: () => {
      quakeClock = 0;
    },
    isMovementBlocked: () => quakeClock >= 0 && quakeClock < 8.6,
    update: (dt, elapsed) => {
      jupiter.rotation.y = elapsed * 0.025;

      // Animate Great Red Spot & discreet tiny Minions chasing it around Jupiter's southern band
      const spotAngle = 0.33 + elapsed * 0.14;
      const spotLatR = Math.sqrt(16 * 16 - 4 * 4) * 0.965;
      spot.position.set(Math.sin(spotAngle) * spotLatR, -4, Math.cos(spotAngle) * spotLatR);
      spot.rotation.y = spotAngle;

      jupiterMinions.forEach((m) => {
        const a = spotAngle - m.lag;
        const rSurf = Math.sqrt(16 * 16 - m.yLat * m.yLat) + 0.14;
        const px = Math.sin(a) * rSurf;
        const pz = Math.cos(a) * rSurf;
        const stride = Math.sin(elapsed * 22 + m.speedPhase);
        const hop = Math.abs(Math.cos(elapsed * 22 + m.speedPhase)) * 0.08;

        jUpVec.set(px, m.yLat, pz).normalize();
        m.group.position.set(px + jUpVec.x * hop, m.yLat + jUpVec.y * hop, pz + jUpVec.z * hop);

        jFwdVec.set(Math.cos(a), 0, -Math.sin(a)).normalize();
        jRightVec.crossVectors(jUpVec, jFwdVec).normalize();
        jFwdVec.crossVectors(jRightVec, jUpVec).normalize();
        jBasisMat.makeBasis(jRightVec, jUpVec, jFwdVec);
        m.group.quaternion.setFromRotationMatrix(jBasisMat);

        m.legL.rotation.x = stride * 0.85;
        m.legR.rotation.x = -stride * 0.85;
        m.armL.rotation.x = -0.7 - stride * 0.6;
        m.armR.rotation.x = -0.7 + stride * 0.6;
      });

      if (quakeClock >= 0) {
        quakeClock += dt;
        // 0..1.5s: Quake shakes ground & widens ice fissures
        // 1.5..3.0s: Outposts tilt & slide; M@IP rises in the sky while Avengers start sprinting across the ice
        // 3.0..4.5s: Avengers arrive running at the leaning edge of every module & raise arms to catch them
        // 4.5..8.2s: Avengers brace on the ground pushing modules upright while M@IP hovers overhead & cracks close
        // 8.2..9.2s: Finish & reset
        if (quakeClock < 1.5) {
          const u = quakeClock / 1.5;
          cracks.forEach((c) => (c.scale.x = THREE.MathUtils.lerp(0.08, 2.6, u)));
          outposts.forEach((op, i) => {
            op.group.position.x = op.x + Math.sin(elapsed * 42 + i) * 0.35;
            op.group.rotation.z = Math.sin(elapsed * 32 + i) * 0.06;
          });
          heroGroup.visible = false;
          avengersGroup.visible = false;
        } else if (quakeClock < 3.0) {
          const u = (quakeClock - 1.5) / 1.5;
          cracks.forEach((c) => (c.scale.x = 2.6));
          outposts.forEach((op, i) => {
            op.group.position.x = op.x;
            op.group.position.y = baseYs[i] - u * 0.9;
            op.group.rotation.z = u * (i % 2 === 0 ? 0.24 : -0.24);
          });

          // M@IP appears airborne overhead with realistic multi-segment rippling cape
          heroGroup.visible = true;
          heroGroup.position.y = THREE.MathUtils.lerp(9.5, 6.2, u);
          cape.rotation.x = 0.24 + Math.sin(elapsed * 9) * 0.12;
          capeSeg2.rotation.x = 0.18 + Math.sin(elapsed * 9 - 1.1) * 0.16;
          capeSeg3.rotation.x = 0.16 + Math.sin(elapsed * 9 - 2.2) * 0.22;

          // Avengers spawn on the ground and start sprinting in with natural elbow/knee articulation!
          avengersGroup.visible = true;
          const runT = Math.min(1, u * 0.55);
          groundAvengers.forEach((av, i) => {
            const phase = elapsed * 14.5 + i * 1.15;
            const stride = Math.sin(phase);
            const bounce = Math.abs(Math.cos(phase)) * 0.16;
            const cx = THREE.MathUtils.lerp(av.startX, av.targetX, runT);
            const cz = THREE.MathUtils.lerp(av.startZ, av.targetZ, runT);
            av.group.position.set(cx, heightAt(cx, cz) + av.groundOffset + bounce, cz);
            av.group.lookAt(av.targetX, av.group.position.y, av.targetZ);
            av.group.rotation.x += 0.2;
            av.torsoGroup.rotation.y = -stride * 0.18;
            av.legL.rotation.x = stride * 0.85;
            av.legR.rotation.x = -stride * 0.85;
            av.kneeL.rotation.x = Math.max(0.08, -stride * 0.95);
            av.kneeR.rotation.x = Math.max(0.08, stride * 0.95);
            av.armL.rotation.x = -stride * 0.72;
            av.armR.rotation.x = stride * 0.72;
            av.elbowL.rotation.x = -0.85 - Math.max(0, stride * 0.35);
            av.elbowR.rotation.x = -0.85 - Math.max(0, -stride * 0.35);
            if (av.capeMesh) av.capeMesh.rotation.x = 0.42 + Math.sin(elapsed * 12) * 0.16;
          });
        } else if (quakeClock < 4.5) {
          const u = (quakeClock - 3.0) / 1.5;
          heroGroup.visible = true;
          heroGroup.position.y = 6.2 + Math.sin(elapsed * 3.2) * 0.28;
          cape.rotation.x = 0.26 + Math.sin(elapsed * 9.5) * 0.12;
          capeSeg2.rotation.x = 0.2 + Math.sin(elapsed * 9.5 - 1.0) * 0.16;
          capeSeg3.rotation.x = 0.16 + Math.sin(elapsed * 9.5 - 2.0) * 0.22;

          avengersGroup.visible = true;
          const runT = 0.55 + THREE.MathUtils.smoothstep(u, 0, 1) * 0.45;
          groundAvengers.forEach((av, i) => {
            const phase = elapsed * 14.5 + i * 1.15;
            const stride = Math.sin(phase) * (1 - u * 0.75);
            const bounce = Math.abs(Math.cos(phase)) * 0.14 * (1 - u);
            const cx = THREE.MathUtils.lerp(av.startX, av.targetX, runT);
            const cz = THREE.MathUtils.lerp(av.startZ, av.targetZ, runT);
            av.group.position.set(cx, heightAt(cx, cz) + av.groundOffset + bounce, cz);
            if (u < 0.85) {
              av.group.lookAt(av.targetX, av.group.position.y, av.targetZ);
              av.group.rotation.x += 0.16 * (1 - u);
              av.torsoGroup.rotation.y = -stride * 0.14;
              av.legL.rotation.x = stride * 0.8;
              av.legR.rotation.x = -stride * 0.8;
              av.kneeL.rotation.x = Math.max(0.1, -stride * 0.85);
              av.kneeR.rotation.x = Math.max(0.1, stride * 0.85);
              av.armL.rotation.x = THREE.MathUtils.lerp(-stride * 0.7, -2.1, u);
              av.armR.rotation.x = THREE.MathUtils.lerp(stride * 0.7, -2.1, u);
              av.elbowL.rotation.x = THREE.MathUtils.lerp(-0.8, -0.35, u);
              av.elbowR.rotation.x = THREE.MathUtils.lerp(-0.8, -0.35, u);
            } else {
              av.group.lookAt(av.outpostX, av.group.position.y, av.outpostZ);
              av.torsoGroup.rotation.y = 0;
              av.legL.rotation.x = 0.28;
              av.legR.rotation.x = -0.32;
              av.kneeL.rotation.x = 0.24;
              av.kneeR.rotation.x = 0.28;
              av.armL.rotation.x = -2.15;
              av.armR.rotation.x = -2.15;
              av.elbowL.rotation.x = -0.3;
              av.elbowR.rotation.x = -0.3;
            }
            if (av.capeMesh) av.capeMesh.rotation.x = 0.3 + Math.sin(elapsed * 11) * 0.12;
          });
        } else if (quakeClock < 8.2) {
          const u = (quakeClock - 4.5) / 3.7;
          heroGroup.visible = true;
          avengersGroup.visible = true;

          // M@IP remains hovering in the air supervising naturally
          heroGroup.position.y = 6.2 + Math.sin(elapsed * 3.0) * 0.28;
          cape.rotation.x = 0.26 + Math.sin(elapsed * 8.5) * 0.1;
          capeSeg2.rotation.x = 0.2 + Math.sin(elapsed * 8.5 - 1.0) * 0.14;
          capeSeg3.rotation.x = 0.16 + Math.sin(elapsed * 8.5 - 2.0) * 0.2;

          // Avengers stay planted bracing the modules back upright with breathing/effort sway
          groundAvengers.forEach((av, i) => {
            const gy = heightAt(av.targetX, av.targetZ);
            av.group.position.set(av.targetX, gy + av.groundOffset, av.targetZ);
            av.group.lookAt(av.outpostX, av.group.position.y, av.outpostZ);
            av.group.rotation.x += 0.14 * (1 - u);
            const effort = Math.sin(elapsed * 6.5 + i) * 0.06;
            av.torsoGroup.rotation.y = Math.sin(elapsed * 2.2 + i) * 0.05;
            av.headGroup.rotation.x = -0.22 + effort;
            av.legL.rotation.x = 0.3;
            av.legR.rotation.x = -0.34;
            av.kneeL.rotation.x = 0.25 + effort * 0.4;
            av.kneeR.rotation.x = 0.28 - effort * 0.4;
            av.armL.rotation.x = -2.25 + effort;
            av.armR.rotation.x = -2.25 - effort;
            av.elbowL.rotation.x = -0.35 + effort;
            av.elbowR.rotation.x = -0.35 - effort;
            if (av.capeMesh) av.capeMesh.rotation.x = 0.25 + Math.sin(elapsed * 10) * 0.1;
          });

          cracks.forEach((c) => (c.scale.x = THREE.MathUtils.lerp(2.6, 0.06, u)));
          outposts.forEach((op, i) => {
            op.group.position.y = THREE.MathUtils.lerp(baseYs[i] - 0.9, baseYs[i], u);
            op.group.rotation.z = THREE.MathUtils.lerp(i % 2 === 0 ? 0.24 : -0.24, 0, u);
          });
        } else {
          quakeClock = -1;
          heroGroup.visible = false;
          avengersGroup.visible = false;
          cracks.forEach((c) => (c.scale.x = 0.05));
          outposts.forEach((op, i) => {
            op.group.position.set(op.x, baseYs[i], op.z);
            op.group.rotation.z = 0;
          });
        }
      }
    },
  };
}

// =========================================================================
// PLUTON SCENE (Windows & Linux + Dispersed Progressive Unlock Reveal)
// =========================================================================
export function buildPlutonScene3D(ctx: PlanetSceneContext): PlanetSceneHandle {
  const { scene, isSoftwareGl, maxAnisotropy, playerDone, playerBadges, track } = ctx;

  scene.background = new THREE.Color(0x16142c);
  scene.fog = new THREE.FogExp2(0x16142c, 0.0020);

  const hemi = new THREE.HemisphereLight(0xd8b4fe, 0x1c1917, 0.78);
  const sun = new THREE.DirectionalLight(0xfef3c7, 2.15);
  sun.position.set(34, 42, 26);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
  }
  scene.add(hemi, sun);

  // Tenuous nitrogen-blue twilight 360° sky dome + rich Kuiper Belt stars
  createPlanetarySkyDome360(scene, track, {
    zenith: '#020208',
    midSky: '#0b1026',
    horizon: '#202b4f',
    groundBounce: '#120e1c',
    cloudColor: '147, 197, 253',
    cloudAlpha: 0.14,
    milkyWayAlpha: 0.25,
    sunAzimuthRad: 2.4,
    sunElevation: 0.26,
    sunGlowColor: 'rgba(254, 243, 199, 0.24)',
    maxAnisotropy,
  });
  createFull360Starfield(scene, track, 480, 0xf8fafc, 0x93c5fd);

  // Distant tiny blazing Sun from the Kuiper Belt (SW sky)
  const distantSun = new THREE.Mesh(
    track(new THREE.SphereGeometry(1.45, 14, 12)),
    track(new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false }))
  );
  distantSun.position.set(-124, 66, 98);
  scene.add(distantSun);
  scene.add(createGlowSprite(track, 'rgba(255, 253, 235, 0.96)', 'rgba(186, 230, 253, 0.28)', 20, -124, 66, 98));

  // Textured Charon Companion Moon with Mordor Macula cap in NE Sky
  const charonTex = track(createCelestialSphereTexture('charon', track, maxAnisotropy));
  const charon = new THREE.Mesh(
    track(new THREE.SphereGeometry(11.5, 32, 24)),
    track(new THREE.MeshStandardMaterial({ map: charonTex, roughness: 0.86, fog: false }))
  );
  charon.position.set(58, 52, -138);
  scene.add(charon);

  // Small Kuiper sibling moons Nix & Hydra in W/SE sky
  const nixTex = track(createCelestialSphereTexture('enceladus', track, maxAnisotropy));
  const nix = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.6, 16, 12)),
    track(new THREE.MeshStandardMaterial({ map: nixTex, roughness: 0.72, fog: false }))
  );
  nix.position.set(-116, 48, -62);
  scene.add(nix);

  // Nitrogen ice terrain + Sputnik Planitia pale basin + 360° Tenzing Montes water-ice mountain ring
  const heightAt = (x: number, z: number): number => {
    const dist = Math.hypot(x, z);
    const flatCenter = THREE.MathUtils.smoothstep(dist, 10, 28);
    const inner = (Math.sin(x * 0.075) * Math.cos(z * 0.08) * 1.1 + Math.sin(x * 0.18 + z * 0.14) * 0.35) * flatCenter;
    const outer = THREE.MathUtils.smoothstep(dist, 46, 175);
    const ang = Math.atan2(z, x);
    const icePeaks = outer * (12.0 + Math.sin(ang * 5.0 - 0.3) * 4.8 + Math.cos(ang * 8.0 + 1.0) * 3.2);
    return inner + icePeaks;
  };

  build360TerrainMesh({
    scene,
    track,
    theme: 'pluton',
    heightAt,
    lowColor: 0x6b4b45,
    midColor: 0xb89c92,
    highColor: 0xf0e0d8,
    maxAnisotropy,
    isSoftwareGl,
    roughness: 0.78,
    metalness: 0.06,
    normalScale: 0.95,
    size: 440,
  });

  // 360-degree Cryogenic Water-Ice Mountains (Tenzing Montes) encircling Sputnik Planitia
  build360HorizonMountainRing({
    scene,
    track,
    heightAt,
    baseColor: 0xa68d84,
    emissiveColor: 0x1e293b,
    emissiveIntensity: 0.12,
    roughness: 0.72,
    seed: 6.4,
    innerCount: 28,
    outerCount: 36,
    innerRadius: 76,
    outerRadius: 142,
    heightScale: 1.18,
  });

  // Scattered sculpted cryogenic boulders around 360°
  const pRockGeo = track(createSculptedCragGeometry(0.95, 1.1, 7.1, 2));
  const pRockMat = track(new THREE.MeshStandardMaterial({ color: 0x8f7770, roughness: 0.82 }));
  const pRocks = new THREE.InstancedMesh(pRockGeo, pRockMat, 68);
  const pDummy = new THREE.Object3D();
  for (let i = 0; i < 68; i++) {
    const a = (i / 68) * Math.PI * 2 + (i % 5) * 0.12;
    const d = 16 + (i % 7) * 6.2;
    const rx = Math.cos(a) * d;
    const rz = Math.sin(a) * d;
    const sc = 0.42 + (i % 4) * 0.28;
    pDummy.position.set(rx, heightAt(rx, rz) - 0.1, rz);
    pDummy.scale.set(sc * 1.2, sc * 0.7, sc);
    pDummy.rotation.set(i * 0.2, i * 0.9, 0);
    pDummy.updateMatrix();
    pRocks.setMatrixAt(i, pDummy.matrix);
  }
  pRocks.computeBoundingSphere();
  scene.add(pRocks);

  // Pale Heart Glacier Basin (Sputnik Planitia)
  const heartGeo = track(new THREE.CircleGeometry(14, 32));
  heartGeo.rotateX(-Math.PI / 2);
  const heartMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe7d3c6,
      roughness: 0.55,
      transparent: true,
      opacity: 0.65,
    })
  );
  const heartL = new THREE.Mesh(heartGeo, heartMat);
  heartL.position.set(-5, 0.05, -6);
  const heartR = new THREE.Mesh(heartGeo, heartMat);
  heartR.position.set(5, 0.05, -6);
  scene.add(heartL, heartR);

  // 8 Windows & Linux Dispersed Outposts + Ground Conduits
  const interactiveTargets: THREE.Object3D[] = [];
  const outposts: OutpostEntry[] = [];
  const hitMeshByWorldId = new Map<string, THREE.Mesh>();
  const plutoWorlds = WORLDS.filter((w) => w.planet === 'pluton');
  const coordByWorldId = new Map<string, { x: number; y: number; z: number }>();

  plutoWorlds.forEach((w, idx) => {
    const { x, z } = mapPctTo3D(w.x, w.y);
    const gy = heightAt(x, z);
    coordByWorldId.set(w.id, { x, y: gy + 0.35, z });

    const unlocked = isWorldUnlocked(w, playerDone);
    const visible = true;
    const mod = w.moduleId ? MODULES_BY_ID[w.moduleId] : undefined;
    const doneLv = mod ? mod.lv.filter((_, i) => Boolean(playerDone[levelKey(mod.id, i)])).length : 0;
    const topicTag: Record<string, string> = {
      wb: 'NTFS, Profils, Bases',
      wa: 'Services, Apps, PowerShell',
      wl: 'Labo PowerShell & Services',
      lb: 'Noyau, Droits, Terminal',
      la: 'Kernel, Shell, Fichiers',
      ll: 'Labo Kernel & Fichiers',
      ctn: 'Docker, Namespaces & WSL2',
      'zone-aleatoire-windows': 'Quiz PowerShell & Services',
      'zone-aleatoire-linux': 'Quiz Kernel & Fichiers',
    };
    const tag = topicTag[w.moduleId ?? w.id] ?? '';
    const sub = w.advTech
      ? playerBadges.includes(`adv${w.advTech}`)
        ? `Expert · ${tag}`
        : `Aléatoire · ${tag}`
      : `${doneLv}/${mod?.lv.length ?? 0} niv · ${tag}`;

    const isContainer = w.id.includes('conteneurs');
    const isLinux = !isContainer && w.id.includes('linux');
    const built = buildPlanetaryOutpost3D({
      spec: {
        worldId: w.id,
        code: isContainer ? 'CONTAINERS' : isLinux ? 'LINUX OS' : 'WINDOWS OS',
        label: w.n,
        accent: isContainer ? '#2dd4bf' : isLinux ? '#fbbf24' : '#38bdf8',
        x,
        z,
        kind: idx % 4 === 0 ? 'hub' : idx % 4 === 1 ? 'tower' : idx % 4 === 2 ? 'relay' : 'lab',
        plaqueTitle: w.n,
        plaqueSubtitle: sub,
      },
      groundY: gy,
      unlocked,
      track,
    });

    built.group.visible = visible;
    built.hitMesh.visible = visible;
    scene.add(built.group);
    interactiveTargets.push(built.hitMesh);
    hitMeshByWorldId.set(w.id, built.hitMesh);

    outposts.push({
      worldId: w.id,
      label: w.n,
      x,
      z,
      requiresModuleId: w.requiresModuleId,
      group: built.group,
      beacon: built.beacon,
      dish: built.dish,
      visible,
    });
  });

  // Glowing ground conduits connecting Windows cluster (sky blue), Linux cluster (amber), and Containers (teal)
  const winConduitMat = track(new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 }));
  const linConduitMat = track(new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72 }));
  const ctnConduitMat = track(new THREE.LineBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.75 }));
  const conduitPairs: Array<[string, string, THREE.LineBasicMaterial]> = [
    ['windows-bases', 'windows-avance', winConduitMat],
    ['windows-avance', 'zone-aleatoire-windows', winConduitMat],
    ['windows-bases', 'labo-windows', winConduitMat],
    ['linux-bases', 'linux-avance', linConduitMat],
    ['linux-avance', 'zone-aleatoire-linux', linConduitMat],
    ['linux-bases', 'labo-linux', linConduitMat],
    ['windows-bases', 'conteneurs-os', ctnConduitMat],
    ['linux-bases', 'conteneurs-os', ctnConduitMat],
  ];
  conduitPairs.forEach(([fromId, toId, mat]) => {
    const a = coordByWorldId.get(fromId);
    const b = coordByWorldId.get(toId);
    if (!a || !b) return;
    const mx = (a.x + b.x) * 0.5;
    const mz = (a.z + b.z) * 0.5;
    const pts = [
      new THREE.Vector3(a.x, a.y, a.z),
      new THREE.Vector3(mx, heightAt(mx, mz) + 0.45, mz),
      new THREE.Vector3(b.x, b.y, b.z),
    ];
    const geo = track(new THREE.BufferGeometry().setFromPoints(pts));
    scene.add(new THREE.Line(geo, mat));
  });

  // Subtle distant SOS Morse beacon star in the Plutonian night sky (··· --- ···)
  const sosStarMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.2,
    })
  );
  const sosStar = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 10, 8)), sosStarMat);
  sosStar.position.set(-28, 36, -86);
  scene.add(sosStar);

  // Morse SOS timeline in units (dot=1, gap=1, dash=3, letterGap=3, wordGap=10)
  const sosPattern: Array<[number, number, boolean]> = [];
  let cursor = 0;
  const pushTone = (dur: number) => {
    sosPattern.push([cursor, cursor + dur, true]);
    cursor += dur;
    sosPattern.push([cursor, cursor + 1, false]);
    cursor += 1;
  };
  // S: · · ·
  pushTone(1);
  pushTone(1);
  pushTone(1);
  cursor += 2;
  // O: - - -
  pushTone(3);
  pushTone(3);
  pushTone(3);
  cursor += 2;
  // S: · · ·
  pushTone(1);
  pushTone(1);
  pushTone(1);
  const sosTotalUnits = cursor + 12;

  // Seated Extraterrestrials Playing Cards on Sputnik Planitia (x = 0, z = -4.5)
  const createCardTexture = (rank: string, suit: string, redSuit: boolean, faceDown = false): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 176;
    const g = c.getContext('2d')!;
    if (faceDown) {
      g.fillStyle = '#0f172a';
      g.fillRect(0, 0, 128, 176);
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 6;
      g.strokeRect(8, 8, 112, 160);
      g.strokeStyle = '#2dd4bf';
      g.lineWidth = 3;
      g.strokeRect(18, 18, 92, 140);
      g.fillStyle = '#38bdf8';
      g.font = 'bold 40px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('✦', 64, 88);
    } else {
      g.fillStyle = '#f8fafc';
      g.fillRect(0, 0, 128, 176);
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 5;
      g.strokeRect(4, 4, 120, 168);
      g.fillStyle = redSuit ? '#dc2626' : '#0f172a';
      g.font = 'bold 30px sans-serif';
      g.textAlign = 'left';
      g.fillText(rank, 14, 38);
      g.font = 'bold 26px sans-serif';
      g.fillText(suit, 14, 66);
      g.font = 'bold 62px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(suit, 64, 96);
    }
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  const cardFaceMaterials = [
    track(new THREE.MeshStandardMaterial({ map: createCardTexture('A', '♠', false), roughness: 0.45, side: THREE.DoubleSide })),
    track(new THREE.MeshStandardMaterial({ map: createCardTexture('K', '♥', true), roughness: 0.45, side: THREE.DoubleSide })),
    track(new THREE.MeshStandardMaterial({ map: createCardTexture('Q', '♦', true), roughness: 0.45, side: THREE.DoubleSide })),
    track(new THREE.MeshStandardMaterial({ map: createCardTexture('J', '♣', false), roughness: 0.45, side: THREE.DoubleSide })),
  ];
  const cardBackMat = track(
    new THREE.MeshStandardMaterial({ map: createCardTexture('', '', false, true), roughness: 0.48, side: THREE.DoubleSide })
  );

  const tableX = 0;
  const tableZ = -4.5;
  const tableY = heightAt(tableX, tableZ);
  const pokerGroup = new THREE.Group();
  pokerGroup.position.set(tableX, tableY, tableZ);

  const tableMetalMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.28 }));
  const tableFeltMat = track(new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.88, metalness: 0.04 }));
  const tableCyanGlowMat = track(new THREE.MeshBasicMaterial({ color: 0x2dd4bf }));

  // Card Table Pedestal + Octagonal Felt Tabletop
  const pedBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.72, 0.14, 12)), tableMetalMat);
  pedBase.position.y = 0.07;
  const pedCol = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.24, 0.68, 12)), tableMetalMat);
  pedCol.position.y = 0.42;
  const pedRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.035, 8, 20)), tableCyanGlowMat);
  pedRing.rotation.x = Math.PI * 0.5;
  pedRing.position.y = 0.55;
  const tableRim = new THREE.Mesh(track(new THREE.CylinderGeometry(1.42, 1.36, 0.09, 8)), tableMetalMat);
  tableRim.position.y = 0.78;
  const tableFelt = new THREE.Mesh(track(new THREE.CylinderGeometry(1.24, 1.24, 0.03, 8)), tableFeltMat);
  tableFelt.position.y = 0.825;
  pokerGroup.add(pedBase, pedCol, pedRing, tableRim, tableFelt);

  // Soft Teal Lantern Light illuminating the card table & alien players
  const tableLamp = new THREE.PointLight(0x5eead4, 6.2, 14, 1.45);
  tableLamp.position.set(0, 2.55, 0);
  pokerGroup.add(tableLamp);

  // Central Draw Deck + Played Cards + Poker Chips on the Felt
  const deckGeo = track(new THREE.BoxGeometry(0.18, 0.05, 0.25));
  const deckMesh = new THREE.Mesh(deckGeo, cardBackMat);
  deckMesh.position.set(-0.22, 0.865, -0.08);
  deckMesh.rotation.y = 0.32;
  pokerGroup.add(deckMesh);

  const cardPlaneGeo = track(new THREE.PlaneGeometry(0.17, 0.24));
  [
    { x: 0.14, z: 0.05, r: 0.55, m: cardFaceMaterials[0] },
    { x: 0.22, z: -0.14, r: -0.4, m: cardFaceMaterials[1] },
    { x: 0.02, z: 0.2, r: 1.12, m: cardFaceMaterials[2] },
    { x: -0.05, z: -0.26, r: -0.95, m: cardFaceMaterials[3] },
  ].forEach((c, idx) => {
    const card = new THREE.Mesh(cardPlaneGeo, c.m);
    card.rotation.x = -Math.PI * 0.5;
    card.rotation.z = c.r;
    card.position.set(c.x, 0.844 + idx * 0.004, c.z);
    pokerGroup.add(card);
  });

  // Poker Chip Stacks around the table
  const chipGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 12));
  const chipColors = [0xf59e0b, 0x38bdf8, 0xf43f5e, 0x34d399];
  const chipMats = chipColors.map((hex) =>
    track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.35, metalness: 0.35 }))
  );
  for (let s = 0; s < 4; s++) {
    const ang = (s / 4) * Math.PI * 2 + 0.28;
    const cx = Math.sin(ang) * 0.82;
    const cz = Math.cos(ang) * 0.82;
    for (let h = 0; h < 3 + (s % 2); h++) {
      const chip = new THREE.Mesh(chipGeo, chipMats[(s + h) % chipMats.length]);
      chip.position.set(cx, 0.85 + h * 0.022, cz);
      pokerGroup.add(chip);
    }
  }

  // Animated Played Card hopping from active alien into the center pot
  const flyingCard = new THREE.Mesh(cardPlaneGeo, cardFaceMaterials[0]);
  flyingCard.position.set(0, 0.9, 0);
  flyingCard.rotation.x = -Math.PI * 0.5;
  pokerGroup.add(flyingCard);

  // 4 Distinct Seated Extraterrestrials around the Table
  interface SeatedPlutoAlien {
    root: THREE.Group;
    torsoPivot: THREE.Group;
    headPivot: THREE.Group;
    cardArmPivot: THREE.Group;
    leftArmPivot: THREE.Group;
    seatAngle: number;
    phase: number;
  }

  const suitDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.35 }));
  const suitTrimMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.55 }));
  const stoolCushionMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72 }));
  const alienEyeBlackMat = track(new THREE.MeshStandardMaterial({ color: 0x030712, roughness: 0.08, metalness: 0.3 }));
  const alienEyeAmberMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  const helmetGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
  );

  const alienConfigs = [
    { angle: 0, skin: 0x4ade80, accent: 0x22d3ee, trait: 'antennae' as const },
    { angle: Math.PI * 0.5, skin: 0x22d3ee, accent: 0xfacc15, trait: 'triEye' as const },
    { angle: Math.PI, skin: 0xc084fc, accent: 0xf43f5e, trait: 'tentacles' as const },
    { angle: Math.PI * 1.5, skin: 0xfb923c, accent: 0x38bdf8, trait: 'helmet' as const },
  ];

  const seatedAliens: SeatedPlutoAlien[] = alienConfigs.map((cfg, idx) => {
    const seatRadius = 1.9;
    const ax = tableX + Math.sin(cfg.angle) * seatRadius;
    const az = tableZ + Math.cos(cfg.angle) * seatRadius;
    const ay = heightAt(ax, az);

    const root = new THREE.Group();
    root.position.set(ax, ay, az);
    // Point local +Z directly inward toward the card table
    root.lookAt(tableX, ay, tableZ);

    const skinMat = track(new THREE.MeshStandardMaterial({ color: cfg.skin, roughness: 0.52, metalness: 0.08 }));
    const accentGlowMat = track(new THREE.MeshBasicMaterial({ color: cfg.accent }));

    // Grounded Alien Stool
    const stoolBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 12)), tableMetalMat);
    stoolBase.position.y = 0.04;
    const stoolPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.38, 10)), tableMetalMat);
    stoolPost.position.y = 0.26;
    const stoolSeat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.28, 0.1, 14)), stoolCushionMat);
    stoolSeat.position.y = 0.48;
    const stoolRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.31, 0.02, 6, 18)), accentGlowMat);
    stoolRim.rotation.x = Math.PI * 0.5;
    stoolRim.position.y = 0.46;
    root.add(stoolBase, stoolPost, stoolSeat, stoolRim);

    // Seated Lower Body (Pelvis on cushion + horizontal thighs forward +Z + vertical calves + boots on ground)
    const pelvis = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.14, 0.28)), suitDarkMat);
    pelvis.position.set(0, 0.56, 0.02);
    root.add(pelvis);

    const thighGeo = track(new THREE.CapsuleGeometry(0.072, 0.28, 4, 8));
    const calfGeo = track(new THREE.CapsuleGeometry(0.064, 0.3, 4, 8));
    const bootGeo = track(new THREE.BoxGeometry(0.14, 0.1, 0.24));
    [-0.14, 0.14].forEach((lx) => {
      const thigh = new THREE.Mesh(thighGeo, suitDarkMat);
      thigh.rotation.x = Math.PI * 0.48;
      thigh.position.set(lx, 0.55, 0.24);
      const knee = new THREE.Mesh(track(new THREE.SphereGeometry(0.075, 8, 8)), suitTrimMat);
      knee.position.set(lx, 0.53, 0.43);
      const calf = new THREE.Mesh(calfGeo, suitDarkMat);
      calf.position.set(lx, 0.29, 0.45);
      const boot = new THREE.Mesh(bootGeo, suitTrimMat);
      boot.position.set(lx, 0.055, 0.52);
      root.add(thigh, knee, calf, boot);
    });

    // Articulated Torso leaning slightly toward the table
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 0.62, 0.02);
    torsoPivot.rotation.x = 0.12;
    const chest = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.18, 0.52, 12)), suitDarkMat);
    chest.scale.set(1.15, 1, 0.78);
    chest.position.y = 0.26;
    const chestBadge = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.075, 0)), accentGlowMat);
    chestBadge.position.set(0, 0.34, 0.19);
    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.14, 8)), skinMat);
    neck.position.y = 0.56;
    torsoPivot.add(chest, chestBadge, neck);

    // Expressive Alien Head
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.72, 0.04);
    const headBase = new THREE.Mesh(track(new THREE.SphereGeometry(0.21, 14, 12)), skinMat);
    headBase.scale.set(0.95, 1.15, 1.02);
    const craniumTop = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 14, 12)), skinMat);
    craniumTop.position.set(0, 0.12, -0.03);
    craniumTop.scale.set(1.12, 0.88, 1.08);
    const mouth = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.022, 0.04)), alienEyeBlackMat);
    mouth.position.set(0, -0.1, 0.19);
    headPivot.add(headBase, craniumTop, mouth);

    if (cfg.trait === 'triEye') {
      // Three bright amber eyes + dorsal fin crest
      [-0.095, 0, 0.095].forEach((ex, eIdx) => {
        const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.046, 10, 8)), alienEyeAmberMat);
        eye.position.set(ex, eIdx === 1 ? 0.08 : 0.02, 0.195);
        const pupil = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 8, 8)), alienEyeBlackMat);
        pupil.position.set(ex, eIdx === 1 ? 0.08 : 0.02, 0.225);
        headPivot.add(eye, pupil);
      });
      const crest = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.18, 0.28)), accentGlowMat);
      crest.position.set(0, 0.28, -0.02);
      headPivot.add(crest);
    } else {
      // Classic large glossy almond eyes
      [-0.085, 0.085].forEach((ex) => {
        const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 12, 10)), alienEyeBlackMat);
        eye.scale.set(0.85, 1.25, 0.65);
        eye.rotation.z = ex < 0 ? -0.25 : 0.25;
        eye.position.set(ex, 0.03, 0.185);
        headPivot.add(eye);
      });
      if (cfg.trait === 'antennae') {
        [-0.09, 0.09].forEach((axOff) => {
          const stalk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.018, 0.22, 6)), skinMat);
          stalk.position.set(axOff, 0.34, 0);
          stalk.rotation.z = axOff < 0 ? 0.26 : -0.26;
          const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.04, 8, 8)), accentGlowMat);
          bulb.position.set(axOff * 1.45, 0.45, 0);
          headPivot.add(stalk, bulb);
        });
      } else if (cfg.trait === 'tentacles') {
        [-0.2, 0.2].forEach((txOff) => {
          const earT = new THREE.Mesh(track(new THREE.ConeGeometry(0.055, 0.26, 7)), skinMat);
          earT.position.set(txOff, 0.06, -0.02);
          earT.rotation.z = txOff < 0 ? 1.15 : -1.15;
          headPivot.add(earT);
        });
        const monocle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 12)), accentGlowMat);
        monocle.rotation.x = Math.PI * 0.5;
        monocle.position.set(0.085, 0.03, 0.225);
        headPivot.add(monocle);
      } else {
        // Open space helmet bubble + coiled antennae
        const dome = new THREE.Mesh(
          track(new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.68)),
          helmetGlassMat
        );
        dome.position.set(0, 0.06, 0);
        headPivot.add(dome);
      }
    }
    torsoPivot.add(headPivot);

    // Left Arm resting toward table edge / chip stack
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.27, 0.44, 0.04);
    const lUpper = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.052, 0.24, 4, 8)), suitDarkMat);
    lUpper.rotation.x = -0.65;
    lUpper.position.set(-0.04, -0.1, 0.14);
    const lFore = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.048, 0.22, 4, 8)), skinMat);
    lFore.rotation.x = -1.25;
    lFore.position.set(0.02, -0.22, 0.34);
    leftArmPivot.add(lUpper, lFore);
    torsoPivot.add(leftArmPivot);

    // Right Arm holding 3 Fanned Playing Cards toward their eyes!
    const cardArmPivot = new THREE.Group();
    cardArmPivot.position.set(0.27, 0.44, 0.04);
    const rUpper = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.052, 0.24, 4, 8)), suitDarkMat);
    rUpper.rotation.x = -0.78;
    rUpper.position.set(0.04, -0.08, 0.14);
    const rFore = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.048, 0.24, 4, 8)), skinMat);
    rFore.rotation.x = -0.95;
    rFore.position.set(-0.04, 0.02, 0.32);
    cardArmPivot.add(rUpper, rFore);

    const handFan = new THREE.Group();
    handFan.position.set(-0.14, 0.11, 0.44);
    handFan.rotation.y = 0.28;
    handFan.rotation.x = -0.25;
    [-0.24, 0, 0.24].forEach((fanAngle, cIdx) => {
      const cardMesh = new THREE.Mesh(
        cardPlaneGeo,
        cIdx === 1 ? cardFaceMaterials[(idx + 1) % cardFaceMaterials.length] : cardBackMat
      );
      cardMesh.rotation.z = fanAngle;
      cardMesh.position.set(fanAngle * 0.14, Math.abs(fanAngle) * -0.02, cIdx * 0.006);
      handFan.add(cardMesh);
    });
    cardArmPivot.add(handFan);
    torsoPivot.add(cardArmPivot);

    root.add(torsoPivot);
    scene.add(root);

    return {
      root,
      torsoPivot,
      headPivot,
      cardArmPivot,
      leftArmPivot,
      seatAngle: cfg.angle,
      phase: idx * 1.57,
    };
  });

  // Interactive hitbox covering the card table & seated alien players
  const aliensHit = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.6, 2.6, 2.2, 14)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  aliensHit.position.set(0, 1.1, 0);
  aliensHit.userData = { targetKind: 'plutoAliens' };
  pokerGroup.add(aliensHit);
  scene.add(pokerGroup);
  interactiveTargets.push(aliensHit);

  const rocketPos = { x: 0, z: 22 };
  const rocketTargets = addReturnRocket(ctx, rocketPos.x, rocketPos.z, heightAt(rocketPos.x, rocketPos.z), '#fef3c7', 'Retour à la Station');
  interactiveTargets.push(...rocketTargets);

  return {
    heightAt,
    bounds: { minX: -36, maxX: 36, minZ: -28, maxZ: 28 },
    startPose: { x: 0, z: 14, yaw: 0 },
    outposts,
    interactiveTargets,
    rocketDestination: 'station',
    rocketLabel: 'Station spatiale',
    rocketPos,
    update: (_dt, elapsed) => {
      charon.rotation.y = elapsed * 0.04;
      const u = (elapsed / 0.22) % sosTotalUnits;
      let lit = false;
      for (let i = 0; i < sosPattern.length; i++) {
        if (u >= sosPattern[i][0] && u < sosPattern[i][1]) {
          lit = sosPattern[i][2];
          break;
        }
      }
      sosStarMat.opacity = lit ? 0.62 : 0.08;
      sosStar.scale.setScalar(lit ? 1.25 : 0.75);

      // Animate Seated Aliens Playing Cards (inspecting hands, glancing at rivals & taking turns tossing a card!)
      const turnDuration = 2.6;
      const turnIdx = Math.floor(elapsed / turnDuration) % seatedAliens.length;
      const turnFrac = (elapsed % turnDuration) / turnDuration;
      const throwArc = turnFrac < 0.45 ? Math.sin((turnFrac / 0.45) * Math.PI) : 0;

      seatedAliens.forEach((al, idx) => {
        const isTurn = idx === turnIdx;
        const peek = Math.sin(elapsed * 1.45 + al.phase);
        al.torsoPivot.rotation.x = 0.12 + (isTurn ? Math.sin(turnFrac * Math.PI) * 0.22 : Math.sin(elapsed * 1.9 + al.phase) * 0.04);
        al.headPivot.rotation.y = peek * 0.34;
        al.headPivot.rotation.x = isTurn ? 0.14 : Math.sin(elapsed * 2.2 + al.phase) * 0.06;
        al.cardArmPivot.rotation.x = isTurn ? -throwArc * 0.55 : Math.sin(elapsed * 2.4 + al.phase) * 0.08;
        al.leftArmPivot.rotation.x = Math.cos(elapsed * 2.1 + al.phase) * 0.06;
      });

      const activeAlien = seatedAliens[turnIdx];
      const startR = 1.18;
      const endR = 0.2;
      const rNow = THREE.MathUtils.lerp(startR, endR, Math.min(1, turnFrac * 1.8));
      flyingCard.position.set(
        Math.sin(activeAlien.seatAngle) * rNow,
        0.86 + Math.sin(Math.min(1, turnFrac * 1.8) * Math.PI) * 0.32,
        Math.cos(activeAlien.seatAngle) * rNow
      );
      flyingCard.rotation.z = activeAlien.seatAngle + turnFrac * 1.8;
      flyingCard.material = cardFaceMaterials[turnIdx % cardFaceMaterials.length];
    },
  };
}
