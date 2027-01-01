import * as THREE from 'three';
import { MODULES_BY_ID, levelKey } from '../../../data/modules';
import { WORLDS, isWorldUnlocked } from '../../../data/worlds';
import {
  buildPlanetaryOutpost3D,
  buildRealisticRocket3D,
  createPlanetSurfaceTexture,
  createPlaqueTexture,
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
} from './planetRealism';

interface MinionBurnActor {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  skinMat: THREE.MeshStandardMaterial;
  overallsMat: THREE.MeshStandardMaterial;
  armL: THREE.Group;
  armR: THREE.Group;
  footL: THREE.Group;
  footR: THREE.Group;
  smokePuffs: THREE.Mesh[];
  flameBurst: THREE.Mesh;
  bubble: THREE.Sprite;
  baseX: number;
  baseZ: number;
  targetX: number;
  targetZ: number;
  phaseOffset: number;
  speed: number;
}

function buildJupiterMinion3D(options: {
  x: number;
  z: number;
  targetX: number;
  targetZ: number;
  twoEyes: boolean;
  bubblePhrase: string;
  phaseOffset: number;
  speed: number;
  track: PlanetSceneContext['track'];
}): MinionBurnActor {
  const { x, z, targetX, targetZ, twoEyes, bubblePhrase, phaseOffset, speed, track } = options;

  const root = new THREE.Group();
  root.position.set(x, 0, z);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.45,
      metalness: 0.05,
    })
  );
  const overallsMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e40af,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.72,
      metalness: 0.06,
    })
  );
  const darkMat = track(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.48, metalness: 0.18 }));
  const metalMat = track(new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.18, metalness: 0.88 }));
  const brassMat = track(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.26, metalness: 0.85 }));
  const eyeWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.14 }));
  const irisMat = track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.16 }));
  const pupilDarkMat = track(new THREE.MeshBasicMaterial({ color: 0x090d16 }));
  const glintMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const mouthMat = track(new THREE.MeshBasicMaterial({ color: 0x451a03 }));
  const goggleGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.22,
      roughness: 0.06,
      metalness: 0.35,
      depthWrite: false,
    })
  );

  // Smooth capsule body with higher tessellation
  const torso = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.42, 0.62, 14, 24)), skinMat);
  torso.position.y = 0.88;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Tailored blue denim overalls bottom + front bib + pocket + brass button rivets
  const pants = new THREE.Mesh(track(new THREE.CylinderGeometry(0.435, 0.41, 0.42, 22)), overallsMat);
  pants.position.y = 0.58;
  bodyGroup.add(pants);

  const pantsCap = new THREE.Mesh(track(new THREE.SphereGeometry(0.41, 18, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), overallsMat);
  pantsCap.position.y = 0.42;
  bodyGroup.add(pantsCap);

  const bib = new THREE.Mesh(track(new THREE.BoxGeometry(0.44, 0.3, 0.14)), overallsMat);
  bib.position.set(0, 0.84, 0.37);
  const pocket = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.16, 0.04)), overallsMat);
  pocket.position.set(0, 0.8, 0.44);
  const pocketEmblem = new THREE.Mesh(track(new THREE.CircleGeometry(0.052, 12)), darkMat);
  pocketEmblem.position.set(0, 0.8, 0.462);
  bodyGroup.add(bib, pocket, pocketEmblem);

  const strapGeo = track(new THREE.BoxGeometry(0.08, 0.28, 0.55));
  const rivetGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 10));
  [-0.18, 0.18].forEach((sx) => {
    const strap = new THREE.Mesh(strapGeo, overallsMat);
    strap.position.set(sx, 0.96, 0.14);
    strap.rotation.x = 0.22;
    const rivet = new THREE.Mesh(rivetGeo, brassMat);
    rivet.rotation.x = Math.PI / 2;
    rivet.position.set(sx, 0.93, 0.438);
    bodyGroup.add(strap, rivet);
  });

  // Rubber goggle strap
  const goggleBand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.436, 0.436, 0.115, 22)), darkMat);
  goggleBand.position.y = 1.18;
  bodyGroup.add(goggleBand);

  // Detailed Chrome Goggles, Curved Glass Lenses, Irises & Specular Catchlights
  const eyeOffsets = twoEyes ? [-0.15, 0.15] : [0];
  const goggleRadius = twoEyes ? 0.148 : 0.205;
  const goggleRimGeo = track(new THREE.TorusGeometry(goggleRadius, 0.038, 12, 24));
  const goggleCollarGeo = track(new THREE.CylinderGeometry(goggleRadius + 0.01, goggleRadius + 0.01, 0.09, 20, 1, true));
  goggleCollarGeo.rotateX(Math.PI / 2);
  const eyeGeo = track(new THREE.SphereGeometry(goggleRadius * 0.82, 16, 12));
  const irisGeo = track(new THREE.SphereGeometry(goggleRadius * 0.42, 12, 10));
  const pupilGeo = track(new THREE.SphereGeometry(goggleRadius * 0.22, 10, 8));
  const glintGeo = track(new THREE.SphereGeometry(goggleRadius * 0.09, 6, 6));
  const lensGeo = track(new THREE.CircleGeometry(goggleRadius * 0.86, 18));

  eyeOffsets.forEach((ex) => {
    const collar = new THREE.Mesh(goggleCollarGeo, metalMat);
    collar.position.set(ex, 1.18, 0.39);
    const rim = new THREE.Mesh(goggleRimGeo, metalMat);
    rim.position.set(ex, 1.18, 0.43);
    const eyeBall = new THREE.Mesh(eyeGeo, eyeWhiteMat);
    eyeBall.scale.z = 0.56;
    eyeBall.position.set(ex, 1.18, 0.395);
    const iris = new THREE.Mesh(irisGeo, irisMat);
    iris.scale.z = 0.55;
    iris.position.set(ex, 1.18, 0.465);
    const pupil = new THREE.Mesh(pupilGeo, pupilDarkMat);
    pupil.position.set(ex, 1.18, 0.488);
    const glint = new THREE.Mesh(glintGeo, glintMat);
    glint.position.set(ex + 0.025, 1.21, 0.502);
    const glass = new THREE.Mesh(lensGeo, goggleGlassMat);
    glass.position.set(ex, 1.18, 0.495);
    bodyGroup.add(collar, rim, eyeBall, iris, pupil, glint, glass);
  });

  // Expressive surprised mouth beneath goggles
  const mouth = new THREE.Mesh(track(new THREE.TorusGeometry(0.068, 0.018, 8, 14, Math.PI)), mouthMat);
  mouth.position.set(0, 0.99, 0.41);
  mouth.rotation.x = 0.15;
  bodyGroup.add(mouth);

  // Cute curved sprout hairs on head
  const hairGeo = track(new THREE.CylinderGeometry(0.012, 0.016, 0.2, 6));
  [-0.085, 0, 0.085].forEach((hx, hi) => {
    const hair = new THREE.Mesh(hairGeo, darkMat);
    hair.position.set(hx, 1.66, 0);
    hair.rotation.z = (hi - 1) * 0.36;
    bodyGroup.add(hair);
  });

  // Articulated arms with cuffs, rounded black gloves & thumbs
  const upperArmGeo = track(new THREE.CapsuleGeometry(0.056, 0.28, 6, 10));
  const gloveGeo = track(new THREE.SphereGeometry(0.088, 12, 10));
  const cuffGeo = track(new THREE.CylinderGeometry(0.072, 0.068, 0.06, 10));
  const thumbGeo = track(new THREE.SphereGeometry(0.036, 8, 8));

  const makeArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.45, 0.96, 0);
    const arm = new THREE.Mesh(upperArmGeo, skinMat);
    arm.position.y = -0.18;
    const cuff = new THREE.Mesh(cuffGeo, darkMat);
    cuff.position.y = -0.34;
    const glove = new THREE.Mesh(gloveGeo, darkMat);
    glove.position.y = -0.42;
    const thumb = new THREE.Mesh(thumbGeo, darkMat);
    thumb.position.set(-side * 0.072, -0.4, 0.05);
    armPivot.add(arm, cuff, glove, thumb);
    bodyGroup.add(armPivot);
    return armPivot;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  // Rounded leather boots with thick soles
  const bootGeo = track(new THREE.CapsuleGeometry(0.085, 0.13, 6, 10));
  bootGeo.rotateX(Math.PI / 2);
  const soleGeo = track(new THREE.BoxGeometry(0.17, 0.04, 0.28));
  const footL = new THREE.Group();
  footL.position.set(-0.17, 0.1, 0.06);
  const footR = new THREE.Group();
  footR.position.set(0.17, 0.1, 0.06);
  [footL, footR].forEach((fg) => {
    const b = new THREE.Mesh(bootGeo, darkMat);
    const s = new THREE.Mesh(soleGeo, darkMat);
    s.position.set(0, -0.065, 0);
    fg.add(b, s);
    bodyGroup.add(fg);
  });

  // Scorch flame flash + rising smoke puffs
  const flameBurst = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.7, 12, 10)),
    track(
      new THREE.MeshBasicMaterial({
        color: 0xff6b00,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    )
  );
  flameBurst.position.set(0, 0.9, 0.25);
  root.add(flameBurst);

  const smokeGeo = track(new THREE.SphereGeometry(0.18, 10, 8));
  const smokePuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(
      smokeGeo,
      track(
        new THREE.MeshBasicMaterial({
          color: 0x292524,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      )
    );
    puff.position.set((i - 1) * 0.22, 1.85 + i * 0.28, 0);
    root.add(puff);
    smokePuffs.push(puff);
  }

  // Comic burn speech bubble
  const bubbleTex = track(createSpeechBubbleTexture(bubblePhrase, '#fff7ed', '#ea580c', '#9a3412'));
  const bubbleMat = track(
    new THREE.SpriteMaterial({
      map: bubbleTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const bubble = new THREE.Sprite(bubbleMat);
  bubble.scale.set(2.45, 0.68, 1);
  bubble.position.set(0, 2.35, 0);
  root.add(bubble);

  return {
    root,
    bodyGroup,
    skinMat,
    overallsMat,
    armL,
    armR,
    footL,
    footR,
    smokePuffs,
    flameBurst,
    bubble,
    baseX: x,
    baseZ: z,
    targetX,
    targetZ,
    phaseOffset,
    speed,
  };
}

export function buildJupiterScene3D(ctx: PlanetSceneContext): PlanetSceneHandle {
  const { scene, isSoftwareGl, maxAnisotropy, playerDone, playerBadges, track } = ctx;

  scene.background = new THREE.Color(0x873f1e);
  scene.fog = new THREE.FogExp2(0x873f1e, 0.0021);

  const hemi = new THREE.HemisphereLight(0xfde68a, 0x3b1507, 0.88);
  const sun = new THREE.DirectionalLight(0xfff7ed, 2.45);
  sun.position.set(42, 48, 28);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -45;
    sun.shadow.camera.right = 45;
    sun.shadow.camera.top = 45;
    sun.shadow.camera.bottom = -45;
  }
  scene.add(hemi, sun);

  // Full 360-degree Jovian storm sky dome + stars
  createPlanetarySkyDome360(scene, track, {
    zenith: '#140909',
    midSky: '#5c2411',
    horizon: '#b85a28',
    groundBounce: '#471e0e',
    cloudColor: '254, 215, 170',
    cloudAlpha: 0.34,
    milkyWayAlpha: 0.14,
    sunAzimuthRad: 0.65,
    sunElevation: 0.3,
    sunGlowColor: 'rgba(253, 224, 71, 0.28)',
    maxAnisotropy,
  });
  createFull360Starfield(scene, track, 300, 0xfef3c7, 0xfdba74);

  // Swirling 360-degree Jovian cloud-deck terrain rising into storm ridges around perimeter
  const heightAt = (x: number, z: number): number => {
    const dist = Math.hypot(x, z);
    const flatCenter = THREE.MathUtils.smoothstep(dist, 11, 27);
    const stormFlat = THREE.MathUtils.smoothstep(Math.hypot(x, z + 26), 11, 18);
    const inner = (Math.sin(x * 0.085) * Math.cos(z * 0.095) * 1.15 + Math.sin(z * 0.16) * 0.4) * flatCenter * stormFlat;
    const outer = THREE.MathUtils.smoothstep(dist, 46, 175);
    const ang = Math.atan2(z, x);
    const stormWall = outer * (10.5 + Math.sin(ang * 5.0 + 0.3) * 4.0 + Math.cos(ang * 9.0) * 2.6);
    return inner + stormWall;
  };

  build360TerrainMesh({
    scene,
    track,
    theme: 'jupiter',
    heightAt,
    lowColor: 0x7c2d12,
    midColor: 0xc2612b,
    highColor: 0xf7cfa0,
    maxAnisotropy,
    isSoftwareGl,
    roughness: 0.78,
    metalness: 0.08,
    normalScale: 0.95,
    size: 440,
  });

  // 360-degree towering Jovian storm anvil cloud ridges with layered belt/zone strata
  build360HorizonMountainRing({
    scene,
    track,
    heightAt,
    baseColor: 0xc8743c,
    emissiveColor: 0x431407,
    emissiveIntensity: 0.16,
    roughness: 0.88,
    seed: 4.9,
    innerCount: 28,
    outerCount: 34,
    innerRadius: 76,
    outerRadius: 142,
    heightScale: 1.08,
    flatTopRatio: 0.4,
    strataPalette: { base: 0x5c2310, mid: 0xb85a2b, crest: 0xf4d4ab, bands: 13.0 },
  });

  // Towering Great Red Spot storm vortex on the northern horizon
  const stormGroup = new THREE.Group();
  stormGroup.position.set(0, 32, -135);
  stormGroup.scale.setScalar(1.55);
  const vortexCanvas = document.createElement('canvas');
  vortexCanvas.width = 512;
  vortexCanvas.height = 512;
  const vctx = vortexCanvas.getContext('2d')!;
  const vg = vctx.createRadialGradient(256, 256, 16, 256, 256, 248);
  vg.addColorStop(0, '#fef08a');
  vg.addColorStop(0.24, '#f97316');
  vg.addColorStop(0.54, '#c2410c');
  vg.addColorStop(0.8, '#7c2d12');
  vg.addColorStop(1, 'rgba(71, 30, 14, 0)');
  vctx.fillStyle = vg;
  vctx.fillRect(0, 0, 512, 512);
  vctx.strokeStyle = 'rgba(254, 215, 170, 0.55)';
  vctx.lineWidth = 7;
  for (let i = 0; i < 6; i++) {
    vctx.beginPath();
    vctx.arc(256, 256, 44 + i * 32, i * 0.7, i * 0.7 + Math.PI * 1.45);
    vctx.stroke();
  }
  const vortexTex = track(new THREE.CanvasTexture(vortexCanvas));
  vortexTex.colorSpace = THREE.SRGBColorSpace;

  const vortexDisc = new THREE.Mesh(
    track(new THREE.CircleGeometry(22, 42)),
    track(
      new THREE.MeshBasicMaterial({
        map: vortexTex,
        transparent: true,
        opacity: 0.92,
        fog: false,
      })
    )
  );
  vortexDisc.scale.set(1.45, 0.88, 1);
  stormGroup.add(vortexDisc);
  scene.add(stormGroup);

  // All 4 textured Galilean moons distributed across 360° sky (Io, Ganymede, Callisto, Europa)
  const ioTex = track(createCelestialSphereTexture('io', track, maxAnisotropy));
  const io = new THREE.Mesh(
    track(new THREE.SphereGeometry(4.2, 24, 18)),
    track(new THREE.MeshStandardMaterial({ map: ioTex, emissive: 0xb45309, emissiveIntensity: 0.28, roughness: 0.68, fog: false }))
  );
  io.position.set(-76, 52, -96);
  scene.add(io);
  scene.add(createGlowSprite(track, 'rgba(250, 204, 21, 0.34)', 'rgba(234, 88, 12, 0.1)', 22, -76, 52, -96));

  const ganymedeTex = track(createCelestialSphereTexture('ganymede', track, maxAnisotropy));
  const ganymede = new THREE.Mesh(
    track(new THREE.SphereGeometry(5.5, 24, 18)),
    track(new THREE.MeshStandardMaterial({ map: ganymedeTex, roughness: 0.78, fog: false }))
  );
  ganymede.position.set(84, 58, -88);
  scene.add(ganymede);

  const callistoTex = track(createCelestialSphereTexture('callisto', track, maxAnisotropy));
  const callisto = new THREE.Mesh(
    track(new THREE.SphereGeometry(4.6, 22, 16)),
    track(new THREE.MeshStandardMaterial({ map: callistoTex, roughness: 0.86, fog: false }))
  );
  callisto.position.set(-96, 48, 86);
  scene.add(callisto);

  const europaMoonTex = track(createPlanetSurfaceTexture('europe', maxAnisotropy));
  const europaOrb = new THREE.Mesh(
    track(new THREE.SphereGeometry(3.8, 22, 16)),
    track(new THREE.MeshStandardMaterial({ map: europaMoonTex, emissive: 0xd8d2c8, emissiveIntensity: 0.14, roughness: 0.42, fog: false }))
  );
  europaOrb.position.set(92, 46, 94);
  scene.add(europaOrb);

  // Approachable Ground-Level Great Red Spot Thermal Vortex (at z = -31, rim reaching z = -23.5)
  const redSpotGroup = new THREE.Group();
  redSpotGroup.position.set(0, heightAt(0, -31) + 0.14, -31);

  const groundVortexDisc = new THREE.Mesh(
    track(new THREE.CircleGeometry(10.5, 42)),
    track(
      new THREE.MeshBasicMaterial({
        map: vortexTex,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
      })
    )
  );
  groundVortexDisc.rotation.x = -Math.PI / 2;
  groundVortexDisc.scale.set(1.25, 0.76, 1);
  redSpotGroup.add(groundVortexDisc);

  // Fiery outer thermal warning ring
  const heatRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(8.1, 0.36, 12, 44)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 1.5,
        roughness: 0.3,
      })
    )
  );
  heatRing.rotation.x = -Math.PI / 2;
  heatRing.scale.set(1.22, 0.75, 1);
  heatRing.position.y = 0.08;
  redSpotGroup.add(heatRing);

  // Translucent swirling thermal funnel rising into the atmosphere
  const funnelMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfb923c,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const funnel = new THREE.Mesh(track(new THREE.CylinderGeometry(8.5, 3.6, 12, 24, 1, true)), funnelMat);
  funnel.position.y = 6.0;
  redSpotGroup.add(funnel);

  const redSpotLight = new THREE.PointLight(0xff5a1f, 6.5, 28);
  redSpotLight.position.set(0, 3.2, 2);
  redSpotGroup.add(redSpotLight);

  // Red Spot plaque on edge
  const spotPlaqueTex = track(
    createPlaqueTexture('GRANDE TACHE ROUGE', 'Tempête brûlante', 'Attention : ne pas toucher !', '#fb923c', true)
  );
  const spotPlaque = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.8, 1.85)),
    track(
      new THREE.MeshBasicMaterial({
        map: spotPlaqueTex,
      })
    )
  );
  spotPlaque.position.set(-10.2, 1.35, 6.2);
  spotPlaque.rotation.y = 0.32;
  redSpotGroup.add(spotPlaque);
  scene.add(redSpotGroup);

  // 5 Curious Minions trying to touch the Great Red Spot and getting comically burned!
  const minionConfigs = [
    { x: -6.4, z: -18.5, tx: -5.2, tz: -24.2, twoEyes: true, phrase: 'Aïe ! 🔥 Ça brûle !', phaseOffset: 0.08, speed: 0.165 },
    { x: -2.4, z: -17.8, tx: -1.9, tz: -23.6, twoEyes: false, phrase: 'OUCH !! 💥 Trop chaud !', phaseOffset: 0.32, speed: 0.18 },
    { x: 1.5, z: -18.0, tx: 1.1, tz: -23.5, twoEyes: true, phrase: 'Bello… AÏE ! 🔥', phaseOffset: 0.56, speed: 0.17 },
    { x: 5.2, z: -18.8, tx: 4.3, tz: -24.0, twoEyes: false, phrase: 'Aïe ! Ma main !! 🔥', phaseOffset: 0.78, speed: 0.16 },
    { x: -0.2, z: -16.8, tx: -0.2, tz: -23.4, twoEyes: true, phrase: 'Encore… AÏE ! 💥🔥', phaseOffset: 0.92, speed: 0.175 },
  ];
  const minions: MinionBurnActor[] = minionConfigs.map((cfg) => {
    const actor = buildJupiterMinion3D({
      x: cfg.x,
      z: cfg.z,
      targetX: cfg.tx,
      targetZ: cfg.tz,
      twoEyes: cfg.twoEyes,
      bubblePhrase: cfg.phrase,
      phaseOffset: cfg.phaseOffset,
      speed: cfg.speed,
      track,
    });
    actor.root.position.y = heightAt(cfg.x, cfg.z);
    scene.add(actor.root);
    return actor;
  });

  // Drifting volumetric cloud-server platforms + glowing data conduits
  const cloudPuffMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xd97706,
      emissiveIntensity: 0.14,
      transparent: true,
      opacity: 0.82,
      roughness: 0.65,
    })
  );
  const cloudPuffGeo = track(new THREE.SphereGeometry(1.5, 14, 10));
  const floatingClouds: { group: THREE.Group; baseY: number; phase: number }[] = [];
  [
    [-22, 9.5, -18],
    [22, 11.0, -20],
    [-14, 13.5, -34],
    [16, 12.0, -32],
    [0, 15.0, -26],
  ].forEach(([cx, cy, cz], i) => {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    const main = new THREE.Mesh(cloudPuffGeo, cloudPuffMat);
    main.scale.set(2.4, 0.85, 1.5);
    const sideL = new THREE.Mesh(cloudPuffGeo, cloudPuffMat);
    sideL.position.set(-2.1, -0.15, 0.3);
    sideL.scale.set(1.4, 0.7, 1.1);
    const sideR = new THREE.Mesh(cloudPuffGeo, cloudPuffMat);
    sideR.position.set(2.1, -0.1, -0.2);
    sideR.scale.set(1.5, 0.72, 1.15);
    cg.add(main, sideL, sideR);
    scene.add(cg);
    floatingClouds.push({ group: cg, baseY: cy, phase: i * 1.3 });
  });

  // 4 Cloud Outposts (bases, avancé, labo, zone aléatoire)
  const interactiveTargets: THREE.Object3D[] = [];
  const outposts: OutpostEntry[] = [];
  const jupWorlds = WORLDS.filter((w) => w.planet === 'jupiter');

  jupWorlds.forEach((w, idx) => {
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
        code: 'CLOUD COMPUTING',
        label: w.n,
        accent: '#fb923c',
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

  // Return Rocket
  const rocketPos = { x: 0, z: 21 };
  const rocket = buildRealisticRocket3D({ variant: 'lunar', track });
  const rGroundY = heightAt(rocketPos.x, rocketPos.z);
  rocket.group.position.set(rocketPos.x, rGroundY, rocketPos.z);
  rocket.group.scale.setScalar(0.82);

  const pad = new THREE.Mesh(
    track(new THREE.CylinderGeometry(3.4, 3.9, 0.35, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.4 }))
  );
  pad.position.set(rocketPos.x, rGroundY + 0.16, rocketPos.z);
  pad.receiveShadow = true;
  scene.add(pad);

  const plaqueTex = track(createPlaqueTexture('LANCEUR', 'Fusée de retour', 'Retour à la Station', '#fb923c', true));
  const plaque = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.4, 1.7)),
    track(
      new THREE.MeshStandardMaterial({
        map: plaqueTex,
        emissiveMap: plaqueTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.45,
        roughness: 0.35,
      })
    )
  );
  plaque.position.set(0, 2.5, 2.8);
  plaque.userData.targetKind = 'rocket';
  rocket.group.add(plaque);
  rocket.hitMesh.userData.targetKind = 'rocket';
  scene.add(rocket.group);
  interactiveTargets.push(rocket.hitMesh, plaque);

  let stormSpin = 0;
  let scorchBoost = 0;

  return {
    heightAt,
    bounds: { minX: -34, maxX: 34, minZ: -25, maxZ: 28 },
    startPose: { x: 0, z: 10, yaw: 0 },
    outposts,
    interactiveTargets,
    rocketDestination: 'station',
    rocketLabel: 'Station spatiale',
    rocketPos,
    specialActionLabel: '🌀 Attiser la Grande Tache Rouge',
    triggerSpecial: () => {
      stormSpin += 2.2;
      scorchBoost = 1.6;
    },
    update: (dt, elapsed) => {
      if (scorchBoost > 0) scorchBoost = Math.max(0, scorchBoost - dt * 0.9);
      const spin = elapsed * 0.24 + stormSpin;
      vortexDisc.rotation.z = -spin;
      groundVortexDisc.rotation.z = -spin * 1.35;
      funnel.rotation.y = spin * 0.8;
      redSpotLight.intensity = 6.2 + Math.sin(elapsed * 5.2) * 1.1 + scorchBoost * 4.5;

      floatingClouds.forEach((c) => {
        c.group.position.y = c.baseY + Math.sin(elapsed * 0.7 + c.phase) * 0.45;
      });

      // Animate Minions sneaking up to touch the Red Spot, getting zapped/burned, and leaping back!
      minions.forEach((m, idx) => {
        const cycle = (elapsed * m.speed + m.phaseOffset) % 1;
        let curX = m.baseX;
        let curZ = m.baseZ;
        let jumpY = 0;
        let pitchX = 0;
        let rollZ = 0;
        let yawY = Math.PI; // Facing North (-Z) toward the Red Spot
        let burnLevel = 0; // 0 = normal yellow, 1 = charred soot
        let burstAlpha = 0;
        let bubbleAlpha = 0;

        if (cycle < 0.36) {
          // Creep forward curiously
          const k = cycle / 0.36;
          const ease = k * k * (3 - 2 * k);
          curX = THREE.MathUtils.lerp(m.baseX, m.targetX, ease);
          curZ = THREE.MathUtils.lerp(m.baseZ, m.targetZ, ease);
          jumpY = Math.abs(Math.sin(elapsed * 10 + idx)) * 0.1;
          pitchX = -0.14 * ease;
          m.armL.rotation.x = Math.sin(elapsed * 9 + idx) * 0.45;
          m.armR.rotation.x = -0.75 * ease;
          m.footL.position.z = 0.06 + Math.sin(elapsed * 10 + idx) * 0.09;
          m.footR.position.z = 0.06 - Math.sin(elapsed * 10 + idx) * 0.09;
        } else if (cycle < 0.49) {
          // Tiptoe & stretch arm out to poke the Great Red Spot!
          const k = (cycle - 0.36) / 0.13;
          curX = m.targetX;
          curZ = m.targetZ;
          pitchX = -0.22 - Math.sin(k * Math.PI) * 0.08;
          m.armR.rotation.x = -1.65 - Math.sin(k * Math.PI * 2) * 0.12;
          m.armR.rotation.z = -0.25;
          m.armL.rotation.x = 0.35;
          m.footL.position.z = 0.06;
          m.footR.position.z = 0.06;
        } else if (cycle < 0.68) {
          // ZAP & BURNED! Leap backward waving arms in comic panic!
          const k = (cycle - 0.49) / 0.19;
          curX = THREE.MathUtils.lerp(m.targetX, m.baseX, k);
          curZ = THREE.MathUtils.lerp(m.targetZ, m.baseZ, k);
          jumpY = Math.sin(k * Math.PI) * 1.95;
          pitchX = 0.32 * Math.sin(k * Math.PI);
          rollZ = Math.sin(elapsed * 26 + idx) * 0.22;
          m.armL.rotation.x = -2.4 + Math.sin(elapsed * 28) * 0.6;
          m.armR.rotation.x = -2.4 - Math.sin(elapsed * 28) * 0.6;
          m.armR.rotation.z = 0.4;
          burnLevel = Math.min(1, k * 3.5);
          burstAlpha = k < 0.45 ? (1 - k / 0.45) * 0.85 : 0;
          bubbleAlpha = 1;
        } else if (cycle < 0.88) {
          // Charred soot shake-off & cooling down
          const k = (cycle - 0.68) / 0.2;
          curX = m.baseX;
          curZ = m.baseZ;
          rollZ = Math.sin(elapsed * 32 + idx) * 0.18 * (1 - k);
          burnLevel = 1 - k;
          bubbleAlpha = k < 0.5 ? 1 - k * 2 : 0;
          m.armL.rotation.x = Math.sin(elapsed * 18) * 0.4 * (1 - k);
          m.armR.rotation.x = -Math.sin(elapsed * 18) * 0.4 * (1 - k);
          m.armR.rotation.z = 0;
        } else {
          // Look back stubbornly at the Red Spot before trying again
          const k = (cycle - 0.88) / 0.12;
          curX = m.baseX;
          curZ = m.baseZ;
          yawY = Math.PI + Math.sin(k * Math.PI * 2) * 0.22;
          m.armL.rotation.x = 0;
          m.armR.rotation.x = 0;
          m.armR.rotation.z = 0;
        }

        // Apply position & grounded height
        const gy = heightAt(curX, curZ);
        m.root.position.set(curX, gy + jumpY, curZ);
        m.bodyGroup.rotation.set(pitchX, yawY, rollZ);

        // Apply charred soot tint on skin & overalls
        const char = Math.min(1, burnLevel + scorchBoost * 0.5);
        m.skinMat.color.setRGB(
          THREE.MathUtils.lerp(0.98, 0.15, char),
          THREE.MathUtils.lerp(0.8, 0.12, char),
          THREE.MathUtils.lerp(0.08, 0.1, char)
        );
        m.skinMat.emissive.setHex(0xea580c);
        m.skinMat.emissiveIntensity = burstAlpha * 1.4;

        m.overallsMat.color.setRGB(
          THREE.MathUtils.lerp(0.11, 0.08, char),
          THREE.MathUtils.lerp(0.31, 0.08, char),
          THREE.MathUtils.lerp(0.85, 0.1, char)
        );

        const burstMat = m.flameBurst.material as THREE.MeshBasicMaterial;
        burstMat.opacity = burstAlpha;
        m.flameBurst.scale.setScalar(0.8 + burstAlpha * 0.75);

        m.smokePuffs.forEach((puff, pi) => {
          const pMat = puff.material as THREE.MeshBasicMaterial;
          const smokeVis = char > 0.15 ? Math.min(0.62, char * 0.65) : 0;
          pMat.opacity = smokeVis;
          const drift = ((elapsed * 1.4 + pi * 0.33) % 1);
          puff.position.y = 1.65 + drift * 1.1;
          puff.scale.setScalar(0.75 + drift * 0.85);
        });

        const bMat = m.bubble.material as THREE.SpriteMaterial;
        bMat.opacity = bubbleAlpha;
        m.bubble.position.y = 2.28 + Math.sin(elapsed * 8 + idx) * 0.08;
      });
    },
  };
}
