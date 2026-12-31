import * as THREE from 'three';
import { MODULES_BY_ID, levelKey } from '../../../data/modules';
import { WORLDS, isWorldUnlocked } from '../../../data/worlds';
import {
  buildPlanetaryOutpost3D,
  buildRealisticRocket3D,
  createPlaqueTexture,
  createScrollingRingBannerTexture,
  createSpeechBubbleTexture,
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
// MARS SCENE (Workspace & Teams + Olympus Mons Animated Furious Skier)
// =========================================================================
export function buildMarsScene3D(ctx: PlanetSceneContext): PlanetSceneHandle {
  const { scene, isSoftwareGl, maxAnisotropy, playerDone, playerBadges, track } = ctx;

  scene.background = new THREE.Color(0x9e4b28);
  scene.fog = new THREE.FogExp2(0x9e4b28, 0.0022);

  const hemi = new THREE.HemisphereLight(0xfed7aa, 0x3a1409, 0.84);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.5);
  sun.position.set(44, 48, 28);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -45;
    sun.shadow.camera.right = 45;
    sun.shadow.camera.top = 45;
    sun.shadow.camera.bottom = -45;
  }
  scene.add(hemi, sun);

  // Full 360-degree butterscotch-to-dusk Martian sky dome + stars + distant Sun
  createPlanetarySkyDome360(scene, track, {
    zenith: '#180c17',
    midSky: '#6d2e1b',
    horizon: '#b85c32',
    groundBounce: '#522112',
    cloudColor: '253, 210, 170',
    cloudAlpha: 0.24,
    milkyWayAlpha: 0.14,
    sunAzimuthRad: 0.58,
    sunElevation: 0.34,
    sunGlowColor: 'rgba(255, 226, 175, 0.38)',
    maxAnisotropy,
  });
  createFull360Starfield(scene, track, 300, 0xfef3c7, 0xfdba74);

  const marsSun = new THREE.Mesh(
    track(new THREE.SphereGeometry(3.8, 18, 14)),
    track(new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false }))
  );
  marsSun.position.set(145, 96, 95);
  scene.add(marsSun);
  scene.add(
    createGlowSprite(track, 'rgba(255, 248, 220, 0.85)', 'rgba(251, 146, 60, 0.28)', 34, 145, 96, 95)
  );

  // Realistic cratered Phobos (NW sky) + Deimos (SE sky)
  const phobosTex = track(createCelestialSphereTexture('phobos', track, maxAnisotropy));
  const phobosGeo = track(createSculptedCragGeometry(4.6, 5.2, 3.1, 2));
  const phobosMat = track(new THREE.MeshStandardMaterial({ map: phobosTex, roughness: 0.92, fog: false }));
  const phobos = new THREE.Mesh(phobosGeo, phobosMat);
  phobos.position.set(-72, 62, -138);
  phobos.scale.set(1.28, 0.88, 1.0);
  scene.add(phobos);

  const deimosTex = track(createCelestialSphereTexture('deimos', track, maxAnisotropy));
  const deimos = new THREE.Mesh(
    track(createSculptedCragGeometry(2.4, 2.8, 6.2, 2)),
    track(new THREE.MeshStandardMaterial({ map: deimosTex, roughness: 0.9, fog: false }))
  );
  deimos.position.set(108, 68, 118);
  scene.add(deimos);

  // Sculpted 360-degree Martian terrain + towering Olympus Mons ridge at (0, -38) + outer canyon rim
  const heightAt = (x: number, z: number): number => {
    const olympusDist = Math.hypot(x, z + 38);
    const olympusPeak = olympusDist < 22 ? Math.pow(1 - olympusDist / 22, 1.6) * 14.5 : 0;
    const dist = Math.hypot(x, z);
    const flatCenter = THREE.MathUtils.smoothstep(dist, 12, 28);
    const dunes = (Math.sin(x * 0.09) * Math.cos(z * 0.1) * 0.85 + Math.sin(x * 0.21 + z * 0.13) * 0.3) * flatCenter;
    const outerRim = THREE.MathUtils.smoothstep(dist, 46, 175);
    const ang = Math.atan2(z, x);
    const canyonWall =
      outerRim * (10.5 + Math.sin(ang * 4.0 + 0.5) * 4.5 + Math.cos(ang * 7.0 - 0.9) * 3.2);
    return dunes + olympusPeak + canyonWall;
  };

  build360TerrainMesh({
    scene,
    track,
    theme: 'mars',
    heightAt,
    lowColor: 0x7c2d12,
    midColor: 0xc2592b,
    highColor: 0xe68b55,
    maxAnisotropy,
    isSoftwareGl,
    roughness: 0.92,
    metalness: 0.05,
    normalScale: 1.05,
    size: 440,
  });

  // 360-degree flat-topped Martian mesas & volcanic canyon walls around horizon
  build360HorizonMountainRing({
    scene,
    track,
    heightAt,
    baseColor: 0x9c4221,
    roughness: 0.92,
    metalness: 0.06,
    seed: 2.3,
    innerCount: 28,
    outerCount: 36,
    innerRadius: 76,
    outerRadius: 142,
    heightScale: 1.12,
    flatTopRatio: 0.45,
  });

  // Snow cap cone overlay on Olympus Mons peak for skiing contrast
  const snowCapGeo = track(new THREE.ConeGeometry(8.5, 6.2, 24, 1, true));
  const snowCapMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65, side: THREE.DoubleSide }));
  const snowCap = new THREE.Mesh(snowCapGeo, snowCapMat);
  snowCap.position.set(0, 11.4, -38);
  scene.add(snowCap);

  // Scattered sculpted Martian basalt boulders around 360°
  const rockGeo = track(createSculptedCragGeometry(1.0, 1.1, 4.4, 2));
  const rockMat = track(new THREE.MeshStandardMaterial({ color: 0x7c3419, roughness: 0.94 }));
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, 76);
  rocks.castShadow = true;
  rocks.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 76; i++) {
    const a = (i / 76) * Math.PI * 2 + (i % 5) * 0.11;
    const d = 14 + (i % 7) * 6.5;
    const rx = Math.cos(a) * d;
    const rz = Math.sin(a) * d;
    const s = 0.45 + (i % 4) * 0.3;
    dummy.position.set(rx, heightAt(rx, rz) - 0.1, rz);
    dummy.scale.set(s * 1.3, s * 0.68, s);
    dummy.rotation.set(i * 0.2, i * 0.9, 0);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.computeBoundingSphere();
  scene.add(rocks);

  // 8 Workspace & Microsoft Teams Outposts
  const interactiveTargets: THREE.Object3D[] = [];
  const outposts: OutpostEntry[] = [];
  const marsWorlds = WORLDS.filter((w) => w.planet === 'mars');

  marsWorlds.forEach((w, idx) => {
    const { x, z } = mapPctTo3D(w.x, w.y);
    const unlocked = isWorldUnlocked(w, playerDone);
    const mod = w.moduleId ? MODULES_BY_ID[w.moduleId] : undefined;
    const doneLv = mod ? mod.lv.filter((_, i) => Boolean(playerDone[levelKey(mod.id, i)])).length : 0;
    const sub = w.advTech
      ? playerBadges.includes(`adv${w.advTech}`)
        ? 'Expert validé'
        : 'Aléatoire'
      : `${doneLv}/${mod?.lv.length ?? 0} niveaux`;

    const isTeams = w.id.includes('teams');
    const built = buildPlanetaryOutpost3D({
      spec: {
        worldId: w.id,
        code: isTeams ? 'MICROSOFT TEAMS' : 'GOOGLE WORKSPACE',
        label: w.n,
        accent: isTeams ? '#a855f7' : '#f97316',
        x,
        z,
        kind: idx % 4 === 0 ? 'hub' : idx % 4 === 1 ? 'tower' : idx % 4 === 2 ? 'lab' : 'relay',
        plaqueTitle: w.n,
        plaqueSubtitle: sub,
      },
      groundY: heightAt(x, z),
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

  // Funny 3D Animated Furious Skier on Olympus Mons slope!
  const skierRoot = new THREE.Group();
  const skierRig = new THREE.Group();
  skierRoot.add(skierRig);

  const parkaMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 }));
  const suitMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 }));
  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.5 }));
  const skiMat = track(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.5, roughness: 0.2 }));
  const helmetMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 }));

  const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.9, 0.42)), parkaMat);
  torso.position.y = 1.05;
  skierRig.add(torso);

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 14, 12)), skinMat);
  head.position.y = 1.72;
  skierRig.add(head);

  const helmet = new THREE.Mesh(track(new THREE.SphereGeometry(0.31, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58)), helmetMat);
  helmet.position.y = 1.78;
  skierRig.add(helmet);

  const goggle = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.14, 0.14)), suitMat);
  goggle.position.set(0, 1.72, 0.24);
  skierRig.add(goggle);

  const armGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 0.68, 8));
  const leftArm = new THREE.Mesh(armGeo, parkaMat);
  leftArm.position.set(-0.46, 1.25, 0);
  const rightArm = new THREE.Mesh(armGeo, parkaMat);
  rightArm.position.set(0.46, 1.25, 0);
  skierRig.add(leftArm, rightArm);

  const skiGeo = track(new THREE.BoxGeometry(0.14, 0.05, 1.8));
  const leftSki = new THREE.Mesh(skiGeo, skiMat);
  leftSki.position.set(-0.2, 0.05, 0.15);
  const rightSki = new THREE.Mesh(skiGeo, skiMat);
  rightSki.position.set(0.2, 0.05, 0.15);
  skierRig.add(leftSki, rightSki);

  // Snow crash puff particles
  const puffGeo = track(new THREE.SphereGeometry(0.32, 8, 8));
  const puffMat = track(new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85 }));
  const puffs: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(puffGeo, puffMat);
    p.visible = false;
    skierRoot.add(p);
    puffs.push(p);
  }

  // Cycling 3D Rant Speech Bubble above skier
  const rants = [
    'GRRR !!!',
    '@#%&*!!!',
    'Encore raté !',
    'Club de ski = zéro !',
    'Saleté de montagne !',
  ];
  const rantTexList = rants.map((r) => track(createSpeechBubbleTexture(r, '#fff7ed', '#ea580c', '#9a3412')));
  const bubbleMat = track(new THREE.SpriteMaterial({ map: rantTexList[0], transparent: true }));
  const bubble = new THREE.Sprite(bubbleMat);
  bubble.scale.set(4.6, 1.3, 1);
  bubble.position.set(0, 3.1, 0);
  bubble.visible = false;
  skierRoot.add(bubble);

  // Make skier clickable for a funny quip
  const skierHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.4, 3.2, 2.4)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  skierHit.position.y = 1.4;
  skierHit.userData.targetKind = 'marsSkier';
  skierRoot.add(skierHit);
  interactiveTargets.push(skierHit);
  scene.add(skierRoot);

  // Return Rocket
  const rocketPos = { x: 0, z: 22 };
  const rocketTargets = addReturnRocket(ctx, rocketPos.x, rocketPos.z, heightAt(rocketPos.x, rocketPos.z), '#f97316', 'Retour à la Station');
  interactiveTargets.push(...rocketTargets);

  let cycle = 0;

  return {
    heightAt,
    bounds: { minX: -36, maxX: 36, minZ: -28, maxZ: 28 },
    startPose: { x: 0, z: 10, yaw: 0 },
    outposts,
    interactiveTargets,
    rocketDestination: 'station',
    rocketLabel: 'Station spatiale',
    rocketPos,
    specialActionLabel: '⛷️ Revoir la chute du skieur',
    triggerSpecial: () => {
      cycle = 0;
    },
    update: (dt, elapsed) => {
      cycle = (cycle + dt) % 10.5;
      // 0..3.6s: Skiing down Olympus Mons slope (-36 -> -21)
      // 3.6..5.2s: Wipeout cartwheel + snow burst
      // 5.2..8.8s: Furious rant shaking arms + speech bubble
      // 8.8..10.5s: Trudging back up slope
      let sx = -3;
      let sz = -34;
      if (cycle < 3.6) {
        const t = cycle / 3.6;
        sx = THREE.MathUtils.lerp(-3.5, 4.5, t) + Math.sin(t * 14) * 1.4;
        sz = THREE.MathUtils.lerp(-36, -21, t);
        skierRig.rotation.set(0.25, Math.cos(t * 14) * 0.35, 0);
        leftArm.rotation.z = 0.5;
        rightArm.rotation.z = -0.5;
        bubble.visible = false;
        puffs.forEach((p) => (p.visible = false));
      } else if (cycle < 5.2) {
        const t = (cycle - 3.6) / 1.6;
        sx = 4.5 + t * 1.5;
        sz = -21 + t * 2.2;
        skierRig.rotation.set(t * Math.PI * 3.5, t * 2.5, t * Math.PI * 2);
        bubble.visible = false;
        puffs.forEach((p, i) => {
          p.visible = true;
          const a = (i / puffs.length) * Math.PI * 2 + elapsed * 2;
          p.position.set(Math.cos(a) * t * 2.2, 0.5 + Math.sin(t * Math.PI) * 1.6, Math.sin(a) * t * 2.2);
          p.scale.setScalar(1.2 - t * 0.7);
        });
      } else if (cycle < 8.8) {
        sx = 6.0;
        sz = -18.8;
        skierRig.rotation.set(0, Math.sin(elapsed * 8) * 0.18, Math.sin(elapsed * 20) * 0.08);
        leftArm.rotation.z = 2.2 + Math.sin(elapsed * 22) * 0.7;
        rightArm.rotation.z = -2.2 - Math.cos(elapsed * 22) * 0.7;
        puffs.forEach((p) => (p.visible = false));
        bubble.visible = true;
        const rantIdx = Math.floor((cycle - 5.2) * 1.3) % rantTexList.length;
        if (bubbleMat.map !== rantTexList[rantIdx]) {
          bubbleMat.map = rantTexList[rantIdx];
          bubbleMat.needsUpdate = true;
        }
      } else {
        const t = (cycle - 8.8) / 1.7;
        sx = THREE.MathUtils.lerp(6.0, -3.5, t);
        sz = THREE.MathUtils.lerp(-18.8, -36, t);
        skierRig.rotation.set(0, Math.PI, Math.sin(elapsed * 10) * 0.1);
        leftArm.rotation.z = 0.2;
        rightArm.rotation.z = -0.2;
        bubble.visible = false;
      }

      skierRoot.position.set(sx, heightAt(sx, sz), sz);
      phobos.rotation.y = elapsed * 0.12;
    },
  };
}

// =========================================================================
// SATURN SCENE (PKI + Giant Horizon Saturn with 90° Tilting Scrolling Banner Ring)
// =========================================================================
export function buildSaturnScene3D(ctx: PlanetSceneContext): PlanetSceneHandle {
  const { scene, isSoftwareGl, maxAnisotropy, playerDone, playerBadges, track } = ctx;

  scene.background = new THREE.Color(0x9a6220);
  scene.fog = new THREE.FogExp2(0x9a6220, 0.0020);

  const hemi = new THREE.HemisphereLight(0xfde68a, 0x3b2007, 0.88);
  const sun = new THREE.DirectionalLight(0xfffbeb, 2.4);
  sun.position.set(40, 44, 28);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
  }
  scene.add(hemi, sun);

  // Full 360-degree golden-amber Saturnian sky dome + crisp stars
  createPlanetarySkyDome360(scene, track, {
    zenith: '#0f0c20',
    midSky: '#6a4018',
    horizon: '#c98532',
    groundBounce: '#52310e',
    cloudColor: '254, 232, 176',
    cloudAlpha: 0.3,
    milkyWayAlpha: 0.16,
    sunAzimuthRad: 0.9,
    sunElevation: 0.32,
    sunGlowColor: 'rgba(254, 240, 138, 0.3)',
    maxAnisotropy,
  });
  createFull360Starfield(scene, track, 360, 0xfef3c7, 0xfde68a);

  // Rolling golden Saturnian cloud/dune surface extending 360° into outer golden cloud banks
  const heightAt = (x: number, z: number): number => {
    const dist = Math.hypot(x, z);
    const flatCenter = THREE.MathUtils.smoothstep(dist, 10, 26);
    const waves = (Math.sin(x * 0.08) * Math.cos(z * 0.09) * 1.15 + Math.cos(x * 0.16) * 0.35) * flatCenter;
    const outer = THREE.MathUtils.smoothstep(dist, 44, 170);
    const ang = Math.atan2(z, x);
    const cloudBanks = outer * (9.5 + Math.sin(ang * 5.0) * 3.8 + Math.cos(ang * 8.0 + 1.1) * 2.5);
    return waves + cloudBanks;
  };

  build360TerrainMesh({
    scene,
    track,
    theme: 'saturn',
    heightAt,
    lowColor: 0x92541a,
    midColor: 0xd4923a,
    highColor: 0xf6cf7c,
    maxAnisotropy,
    isSoftwareGl,
    roughness: 0.84,
    metalness: 0.08,
    normalScale: 0.92,
    size: 440,
  });

  // 360-degree sculpted amber cloud-mesa & crystalline ridges around horizon
  build360HorizonMountainRing({
    scene,
    track,
    heightAt,
    baseColor: 0xb87328,
    emissiveColor: 0x451a03,
    emissiveIntensity: 0.12,
    roughness: 0.78,
    seed: 3.4,
    innerCount: 26,
    outerCount: 34,
    innerRadius: 76,
    outerRadius: 140,
    heightScale: 1.05,
    flatTopRatio: 0.3,
  });

  // Giant Hero Saturn Orb in Northern Sky with 90° Tilting Ring & Scrolling Banner!
  const saturnSystem = new THREE.Group();
  saturnSystem.position.set(0, 44, -138);
  saturnSystem.scale.setScalar(1.42);
  scene.add(saturnSystem);

  const saturnTex = track(createCelestialSphereTexture('saturn', track, maxAnisotropy));
  const planetGeo = track(new THREE.SphereGeometry(14, 40, 28));
  const planetMat = track(
    new THREE.MeshStandardMaterial({
      map: saturnTex,
      emissiveMap: saturnTex,
      emissive: 0x92400e,
      emissiveIntensity: 0.24,
      roughness: 0.65,
      fog: false,
    })
  );
  const saturnSphere = new THREE.Mesh(planetGeo, planetMat);
  saturnSystem.add(saturnSphere);
  scene.add(
    createGlowSprite(track, 'rgba(253, 230, 138, 0.34)', 'rgba(217, 119, 6, 0.12)', 72, 0, 44, -138)
  );

  // Ring Pivot (tilts 90° vertical intermittently!)
  const ringPivot = new THREE.Group();
  saturnSystem.add(ringPivot);

  // Realistic Multi-Ring Bands (A-ring, Cassini division gap, B-ring, C-ring)
  const outerRingGeo = track(new THREE.RingGeometry(21.4, 29.5, 72));
  outerRingGeo.rotateX(-Math.PI / 2);
  const outerRingMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
      fog: false,
    })
  );
  ringPivot.add(new THREE.Mesh(outerRingGeo, outerRingMat));

  const midRingGeo = track(new THREE.RingGeometry(16.8, 20.6, 72));
  midRingGeo.rotateX(-Math.PI / 2);
  const midRingMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfcd34d,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      fog: false,
    })
  );
  ringPivot.add(new THREE.Mesh(midRingGeo, midRingMat));

  const innerRingGeo = track(new THREE.RingGeometry(15.0, 16.5, 64));
  innerRingGeo.rotateX(-Math.PI / 2);
  const innerRingMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xd97706,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      fog: false,
    })
  );
  ringPivot.add(new THREE.Mesh(innerRingGeo, innerRingMat));

  // Scrolling curved marquee cylinder band around Saturn's ring!
  const bannerTex = track(createScrollingRingBannerTexture('les certificats ce n\'est pas cool  ✦  '));
  const bannerGeo = track(new THREE.CylinderGeometry(23.5, 23.5, 3.2, 64, 1, true));
  const bannerMat = track(
    new THREE.MeshBasicMaterial({
      map: bannerTex,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false,
    })
  );
  const bannerCyl = new THREE.Mesh(bannerGeo, bannerMat);
  ringPivot.add(bannerCyl);

  // Companion Moons Titan (SE sky) & Enceladus (SW sky) for 360° sky spectacle
  const titanTex = track(createCelestialSphereTexture('titan', track, maxAnisotropy));
  const titan = new THREE.Mesh(
    track(new THREE.SphereGeometry(5.6, 24, 18)),
    track(new THREE.MeshStandardMaterial({ map: titanTex, emissive: 0xb45309, emissiveIntensity: 0.22, roughness: 0.72, fog: false }))
  );
  titan.position.set(112, 46, 98);
  scene.add(titan);
  scene.add(createGlowSprite(track, 'rgba(251, 146, 60, 0.35)', 'rgba(217, 119, 6, 0.1)', 26, 112, 46, 98));

  const enceladusTex = track(createCelestialSphereTexture('enceladus', track, maxAnisotropy));
  const enceladus = new THREE.Mesh(
    track(new THREE.SphereGeometry(3.4, 20, 16)),
    track(new THREE.MeshStandardMaterial({ map: enceladusTex, emissive: 0x38bdf8, emissiveIntensity: 0.18, roughness: 0.45, fog: false }))
  );
  enceladus.position.set(-108, 52, 74);
  scene.add(enceladus);

  // Golden sculpted quartz crystals across 360°
  const crysGeo = track(createSculptedCragGeometry(0.65, 2.2, 5.1, 1));
  const crysMat = track(new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xb45309, emissiveIntensity: 0.32, metalness: 0.58, roughness: 0.25 }));
  const crystals = new THREE.InstancedMesh(crysGeo, crysMat, 48);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const d = 17 + (i % 6) * 6.5;
    const cx = Math.cos(a) * d;
    const cz = Math.sin(a) * d;
    dummy.position.set(cx, heightAt(cx, cz) - 0.1, cz);
    dummy.scale.setScalar(0.55 + (i % 4) * 0.35);
    dummy.rotation.y = i;
    dummy.updateMatrix();
    crystals.setMatrixAt(i, dummy.matrix);
  }
  crystals.computeBoundingSphere();
  scene.add(crystals);

  // 4 PKI Outposts
  const interactiveTargets: THREE.Object3D[] = [];
  const outposts: OutpostEntry[] = [];
  const saturnWorlds = WORLDS.filter((w) => w.planet === 'saturn');

  saturnWorlds.forEach((w, idx) => {
    const { x, z } = mapPctTo3D(w.x, w.y);
    const unlocked = isWorldUnlocked(w, playerDone);
    const mod = w.moduleId ? MODULES_BY_ID[w.moduleId] : undefined;
    const doneLv = mod ? mod.lv.filter((_, i) => Boolean(playerDone[levelKey(mod.id, i)])).length : 0;
    const sub = w.advTech
      ? playerBadges.includes(`adv${w.advTech}`)
        ? 'Expert validé'
        : 'Aléatoire'
      : `${doneLv}/${mod?.lv.length ?? 0} niveaux`;

    const built = buildPlanetaryOutpost3D({
      spec: {
        worldId: w.id,
        code: 'PKI & CERTIFICATS',
        label: w.n,
        accent: '#fbbf24',
        x,
        z,
        kind: idx === 0 ? 'hub' : idx === 1 ? 'tower' : idx === 2 ? 'lab' : 'dish',
        plaqueTitle: w.n,
        plaqueSubtitle: sub,
      },
      groundY: heightAt(x, z),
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

  const rocketPos = { x: 0, z: 20 };
  const rocketTargets = addReturnRocket(ctx, rocketPos.x, rocketPos.z, heightAt(rocketPos.x, rocketPos.z), '#fbbf24', 'Retour à la Station');
  interactiveTargets.push(...rocketTargets);

  let ringClock = 0;

  return {
    heightAt,
    bounds: { minX: -34, maxX: 34, minZ: -28, maxZ: 28 },
    startPose: { x: 0, z: 10, yaw: 0 },
    outposts,
    interactiveTargets,
    rocketDestination: 'station',
    rocketLabel: 'Station spatiale',
    rocketPos,
    specialActionLabel: '🪐 Basculer l’anneau de Saturne',
    triggerSpecial: () => {
      ringClock = 3.0;
    },
    update: (dt) => {
      ringClock = (ringClock + dt) % 14;
      // Tilts smoothly from flat-ish (0.28 rad) to 90° vertical (Math.PI / 2) and holds to read banner!
      let tilt = 0.28;
      if (ringClock > 3 && ringClock <= 5.5) {
        const u = (ringClock - 3) / 2.5;
        tilt = THREE.MathUtils.lerp(0.28, Math.PI * 0.48, u * u * (3 - 2 * u));
      } else if (ringClock > 5.5 && ringClock <= 11.5) {
        tilt = Math.PI * 0.48;
      } else if (ringClock > 11.5) {
        const u = (ringClock - 11.5) / 2.5;
        tilt = THREE.MathUtils.lerp(Math.PI * 0.48, 0.28, u * u * (3 - 2 * u));
      }
      ringPivot.rotation.x = tilt;
      ringPivot.rotation.z = -0.14;
      bannerTex.offset.x = (bannerTex.offset.x - dt * 0.14) % 1;
    },
  };
}
