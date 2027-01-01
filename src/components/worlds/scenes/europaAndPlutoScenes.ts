import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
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
import {
  RINK_CENTER_X,
  RINK_CENTER_Z,
  RINK_RADIUS_X,
  RINK_RADIUS_Z,
  RINK_SURFACE_Y,
  buildEuropaSkatingHeroes,
  createEuropaIceRinkRoughness,
  createEuropaIceRinkTexture,
} from './europaSkatingHeroes';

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

  // RAW airless NASA/ESA lander aesthetic: pure pitch-black vacuum, ZERO atmospheric haze!
  scene.background = new THREE.Color(0x000000);
  scene.fog = null;

  // Stark high-contrast grazing sunlight + subtle pale warm bounce from looming Jupiter + minimal cool sky shadow fill
  const hemi = new THREE.HemisphereLight(0x52749a, 0x16110d, 0.24);
  const sun = new THREE.DirectionalLight(0xfffdf6, 3.45);
  sun.position.set(78, 22, 52); // Low raking sun for stark, long razor-sharp shadows
  const jupBounce = new THREE.DirectionalLight(0xe6be9e, 0.58);
  jupBounce.position.set(-42, 22, -128); // Soft pale warm ochre bounce from looming horizon Jupiter
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -48;
    sun.shadow.camera.right = 48;
    sun.shadow.camera.top = 48;
    sun.shadow.camera.bottom = -48;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 200;
    sun.shadow.bias = -0.00035;
    sun.shadow.normalBias = 0.018;
  }
  scene.add(hemi, sun, jupBounce);

  // Pitch-black airless sky dome (zero haze, zero cloud, crisp faint Milky Way)
  createPlanetarySkyDome360(scene, track, {
    zenith: '#000000',
    midSky: '#000000',
    horizon: '#030406',
    groundBounce: '#020203',
    cloudColor: '0, 0, 0',
    cloudAlpha: 0.0,
    milkyWayAlpha: 0.16,
    sunAzimuthRad: 0.98,
    sunElevation: 0.18,
    sunGlowColor: 'rgba(255, 250, 240, 0.12)',
    maxAnisotropy,
  });
  createFull360Starfield(scene, track, 2200, 0xffffff, 0xcbd5e1);

  // Soft radial star glow sprite texture for realistic twinkling hero stars
  const starSpriteCanvas = document.createElement('canvas');
  starSpriteCanvas.width = 64;
  starSpriteCanvas.height = 64;
  const sCtx = starSpriteCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  sGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  sGrad.addColorStop(0.22, 'rgba(224, 242, 254, 0.9)');
  sGrad.addColorStop(0.55, 'rgba(147, 197, 253, 0.28)');
  sGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 64, 64);
  const starSpriteTex = track(new THREE.CanvasTexture(starSpriteCanvas));
  starSpriteTex.colorSpace = THREE.SRGBColorSpace;

  // Restraint pinpoint hero stars (authentic low-exposure Hasselblad airless sky — no glowing cartoon nebulae!)
  const HERO_STAR_COUNT = 240;
  const hStarPos = new Float32Array(HERO_STAR_COUNT * 3);
  const hStarBaseCol = new Float32Array(HERO_STAR_COUNT * 3);
  const hStarCol = new Float32Array(HERO_STAR_COUNT * 3);
  const hStarPhase = new Float32Array(HERO_STAR_COUNT);
  const starPalette = [
    new THREE.Color(0xe2e8f0),
    new THREE.Color(0xffffff),
    new THREE.Color(0xfef9c3),
    new THREE.Color(0xfff7ed),
    new THREE.Color(0xe0f2fe),
  ];
  for (let i = 0; i < HERO_STAR_COUNT; i++) {
    const u = ((i * 0.61803398875) % 1) * 2 - 1;
    const phi = Math.acos(Math.max(0.06, Math.abs(u) * 0.94 + 0.06));
    const theta = (i * 2.399963) % (Math.PI * 2);
    const rad = 330 + (i % 7) * 14;
    hStarPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
    hStarPos[i * 3 + 1] = rad * Math.cos(phi);
    hStarPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
    const col = starPalette[i % starPalette.length];
    hStarBaseCol[i * 3] = col.r;
    hStarBaseCol[i * 3 + 1] = col.g;
    hStarBaseCol[i * 3 + 2] = col.b;
    hStarCol[i * 3] = col.r;
    hStarCol[i * 3 + 1] = col.g;
    hStarCol[i * 3 + 2] = col.b;
    hStarPhase[i] = i * 1.73;
  }
  const heroStarGeo = track(new THREE.BufferGeometry());
  heroStarGeo.setAttribute('position', new THREE.BufferAttribute(hStarPos, 3));
  heroStarGeo.setAttribute('color', new THREE.BufferAttribute(hStarCol, 3));
  const heroStars = new THREE.Points(
    heroStarGeo,
    track(
      new THREE.PointsMaterial({
        size: 1.55,
        map: starSpriteTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    )
  );
  scene.add(heroStars);

  // Distant tiny stark white sun disk (5.2 AU — ~1/5 Earth size, blistering crisp point light)
  const euSun = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.95, 14, 12)),
    track(new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }))
  );
  euSun.position.set(158, 50, 118);
  scene.add(euSun);
  scene.add(createGlowSprite(track, 'rgba(255, 253, 245, 0.72)', 'rgba(255, 244, 224, 0)', 11, 158, 50, 118));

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

  // High-detail procedural Jovian cloud-belt texture: subtle ochre, cream, rust, swirling eddies & softly blended GRS
  const jupCanvas = document.createElement('canvas');
  jupCanvas.width = 1024;
  jupCanvas.height = 512;
  const jc = jupCanvas.getContext('2d')!;
  const beltStops: Array<[number, string]> = [
    [0.0, '#6e6864'],
    [0.08, '#8a7e72'],
    [0.14, '#c7b8a3'],
    [0.2, '#a37b5e'],
    [0.27, '#e2d6c1'],
    [0.34, '#9a5f42'],
    [0.42, '#dfd3be'],
    [0.49, '#cdb89d'],
    [0.56, '#925438'],
    [0.64, '#e5dac7'],
    [0.72, '#b48a6b'],
    [0.79, '#d6cab6'],
    [0.86, '#927967'],
    [0.93, '#726b67'],
    [1.0, '#5a5654'],
  ];
  const jGrad = jc.createLinearGradient(0, 0, 0, 512);
  beltStops.forEach(([p, col]) => jGrad.addColorStop(p, col));
  jc.fillStyle = jGrad;
  jc.fillRect(0, 0, 1024, 512);
  // Subtle turbulent horizontal shear filaments & wavy festoons
  for (let y = 8; y < 504; y += 3) {
    const waveAmp = 1.6 + ((y * 17) % 4) * 0.7;
    const freq = 0.015 + ((y * 13) % 7) * 0.004;
    const ph = (y * 0.73) % (Math.PI * 2);
    jc.strokeStyle =
      y % 9 === 0
        ? 'rgba(244, 236, 222, 0.22)'
        : y % 6 === 0
          ? 'rgba(130, 74, 48, 0.24)'
          : 'rgba(182, 152, 120, 0.14)';
    jc.lineWidth = 1.2 + (y % 4) * 0.55;
    jc.beginPath();
    for (let x = 0; x <= 1024; x += 12) {
      const yy = y + Math.sin(x * freq + ph) * waveAmp + Math.cos(x * freq * 2.3 - ph * 1.4) * (waveAmp * 0.45);
      if (x === 0) jc.moveTo(x, yy);
      else jc.lineTo(x, yy);
    }
    jc.stroke();
  }
  // Faint swirling anticyclonic white/amber ovals along temperate belts
  for (let s = 0; s < 14; s++) {
    const sx = ((s * 89 + 40) % 980) + 22;
    const sy = 96 + ((s * 67) % 320);
    const rx = 10 + (s % 4) * 5;
    const ry = rx * 0.52;
    const og = jc.createRadialGradient(sx, sy, 1, sx, sy, rx);
    og.addColorStop(0, s % 3 === 0 ? 'rgba(248, 243, 235, 0.65)' : 'rgba(218, 178, 140, 0.5)');
    og.addColorStop(0.55, s % 3 === 0 ? 'rgba(188, 156, 128, 0.28)' : 'rgba(156, 98, 66, 0.26)');
    og.addColorStop(1, 'rgba(0,0,0,0)');
    jc.save();
    jc.translate(sx, sy);
    jc.scale(1, ry / rx);
    jc.fillStyle = og;
    jc.beginPath();
    jc.arc(0, 0, rx, 0, Math.PI * 2);
    jc.fill();
    jc.restore();
  }
  // Authentic softly blended Great Red Spot woven naturally into the southern tropical belt
  const grsX = 342;
  const grsY = 326;
  jc.save();
  jc.translate(grsX, grsY);
  jc.scale(1.65, 0.88);
  const grsG = jc.createRadialGradient(0, 0, 4, 0, 0, 38);
  grsG.addColorStop(0, 'rgba(168, 86, 56, 0.86)');
  grsG.addColorStop(0.45, 'rgba(148, 68, 42, 0.78)');
  grsG.addColorStop(0.75, 'rgba(196, 144, 108, 0.42)');
  grsG.addColorStop(1, 'rgba(220, 200, 176, 0)');
  jc.fillStyle = grsG;
  jc.beginPath();
  jc.arc(0, 0, 38, 0, Math.PI * 2);
  jc.fill();
  jc.strokeStyle = 'rgba(242, 224, 198, 0.28)';
  jc.lineWidth = 2.5;
  jc.beginPath();
  jc.arc(0, 0, 22, 0.2, Math.PI * 1.45);
  jc.stroke();
  jc.restore();

  const jupSphereTex = track(new THREE.CanvasTexture(jupCanvas));
  jupSphereTex.colorSpace = THREE.SRGBColorSpace;
  jupSphereTex.anisotropy = maxAnisotropy;
  jupSphereTex.wrapS = THREE.RepeatWrapping;

  // HUGE looming banded Jupiter resting dramatically near the fractured horizon!
  const jupiter = new THREE.Group();
  jupiter.position.set(-42, 16, -128);
  jupiter.scale.setScalar(2.55);
  jupiter.rotation.z = 0.085;
  const jGeo = track(new THREE.SphereGeometry(18, 56, 40));
  const jMat = track(
    new THREE.MeshStandardMaterial({
      map: jupSphereTex,
      emissiveMap: jupSphereTex,
      emissive: 0x3b2a1e,
      emissiveIntensity: 0.055,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.05,
      fog: false,
    })
  );
  jupiter.add(new THREE.Mesh(jGeo, jMat));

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

  // Glacial 360-degree icy Europa surface with smooth flat natural skating-rink basin in mid-background
  const heightAt = (x: number, z: number): number => {
    const dist = Math.hypot(x, z);
    const flatCenter = THREE.MathUtils.smoothstep(dist, 12, 30);
    // Flatten basin seamlessly beneath the natural oval skating rink so ice blades stay flush everywhere
    const rinkNorm = Math.hypot((x - RINK_CENTER_X) / (RINK_RADIUS_X + 3.5), (z - RINK_CENTER_Z) / (RINK_RADIUS_Z + 3.5));
    const rinkFlatten = THREE.MathUtils.smoothstep(rinkNorm, 0.85, 1.35);
    const inner = (Math.sin(x * 0.1) * Math.cos(z * 0.1) * 0.85 + Math.cos(x * 0.22 - z * 0.17) * 0.28) * flatCenter * rinkFlatten;
    const outer = THREE.MathUtils.smoothstep(dist, 50, 178);
    const ang = Math.atan2(z, x);
    const iceWall = outer * (8.4 + Math.sin(ang * 5.0 + 0.2) * 3.8 + Math.cos(ang * 9.0 - 0.7) * 2.4);
    return inner + iceWall;
  };

  build360TerrainMesh({
    scene,
    track,
    theme: 'europe',
    heightAt,
    lowColor: 0x6f4331,
    midColor: 0xc2d0dc,
    highColor: 0xedf4fa,
    maxAnisotropy,
    isSoftwareGl,
    roughness: 0.9,
    metalness: 0.0,
    normalScale: 2.35,
    size: 460,
  });

  // High-detail sweeping intersecting terracotta "lineae" fracture overlay echoing NASA Galileo view
  const linCan = document.createElement('canvas');
  linCan.width = 1024;
  linCan.height = 1024;
  const lctx = linCan.getContext('2d')!;
  const hashEuL = (a: number, b: number) => {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };

  // Mottled reddish-ochre salt chaos patches across the frost plains
  for (let i = 0; i < 42; i++) {
    const cx = hashEuL(i, 1) * 1024;
    const cy = hashEuL(i, 2) * 1024;
    const rad = 28 + hashEuL(i, 3) * 95;
    const g = lctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    g.addColorStop(0, `rgba(154, 82, 48, ${(0.12 + hashEuL(i, 4) * 0.16).toFixed(3)})`);
    g.addColorStop(1, 'rgba(154, 82, 48, 0)');
    lctx.fillStyle = g;
    lctx.beginPath();
    lctx.arc(cx, cy, rad, 0, Math.PI * 2);
    lctx.fill();
  }

  // Sweeping curved intersecting double-ridge fissures & fine hairline fractures
  const paintCrack = (
    x0: number,
    y0: number,
    ang: number,
    len: number,
    bend: number,
    w: number,
    alpha: number,
    isDouble: boolean,
    seed: number
  ) => {
    const segs = 28;
    const pts: [number, number][] = [];
    let x = x0;
    let y = y0;
    let a = ang;
    const step = len / segs;
    for (let s = 0; s <= segs; s++) {
      pts.push([x, y]);
      a += bend / segs + (hashEuL(seed, s + 5) - 0.5) * 0.06;
      x += Math.cos(a) * step;
      y += Math.sin(a) * step;
    }
    const draw = (col: string, lw: number) => {
      lctx.strokeStyle = col;
      lctx.lineWidth = lw;
      lctx.lineCap = 'round';
      lctx.lineJoin = 'round';
      lctx.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? lctx.moveTo(px, py) : lctx.lineTo(px, py)));
      lctx.stroke();
    };
    if (isDouble) {
      draw(`rgba(118, 56, 32, ${(alpha * 0.92).toFixed(3)})`, w * 1.6);
      draw(`rgba(196, 138, 102, ${(alpha * 0.58).toFixed(3)})`, w * 0.52);
    } else {
      draw(`rgba(138, 66, 38, ${alpha.toFixed(3)})`, w);
    }
  };
  for (let i = 0; i < 24; i++) {
    paintCrack(
      hashEuL(i, 10) * 1024,
      hashEuL(i, 11) * 1024,
      hashEuL(i, 12) * Math.PI * 2,
      360 + hashEuL(i, 13) * 580,
      (hashEuL(i, 14) - 0.5) * 0.85,
      2.4 + hashEuL(i, 15) * 3.8,
      0.52 + hashEuL(i, 16) * 0.28,
      true,
      i * 9 + 2
    );
  }
  for (let i = 0; i < 68; i++) {
    paintCrack(
      hashEuL(i, 20) * 1024,
      hashEuL(i, 21) * 1024,
      hashEuL(i, 22) * Math.PI * 2,
      140 + hashEuL(i, 23) * 380,
      (hashEuL(i, 24) - 0.5) * 1.25,
      0.9 + hashEuL(i, 25) * 1.4,
      0.34 + hashEuL(i, 26) * 0.32,
      false,
      i * 13 + 7
    );
  }
  // Scattered lenticulae speckles
  for (let i = 0; i < 160; i++) {
    const fx = hashEuL(i, 30) * 1024;
    const fy = hashEuL(i, 31) * 1024;
    const fr = 1.4 + hashEuL(i, 32) * 3.8;
    lctx.fillStyle = `rgba(122, 54, 30, ${(0.24 + hashEuL(i, 33) * 0.32).toFixed(3)})`;
    lctx.beginPath();
    lctx.arc(fx, fy, fr, 0, Math.PI * 2);
    lctx.fill();
  }
  const linTex = track(new THREE.CanvasTexture(linCan));
  linTex.colorSpace = THREE.SRGBColorSpace;
  linTex.anisotropy = maxAnisotropy;
  const linGeo = track(new THREE.PlaneGeometry(165, 165));
  linGeo.rotateX(-Math.PI / 2);
  const linMesh = new THREE.Mesh(
    linGeo,
    track(
      new THREE.MeshStandardMaterial({
        map: linTex,
        transparent: true,
        opacity: 0.88,
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.12,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    )
  );
  linMesh.position.y = 0.04;
  linMesh.receiveShadow = true;
  scene.add(linMesh);

  // Natural Mirror-Polished Frozen Glacial Ice Skating Rink (where ALL heroes skate!)
  const rinkTex = createEuropaIceRinkTexture(track, maxAnisotropy);
  const rinkRoughTex = createEuropaIceRinkRoughness(track);
  const rinkGeo = track(new THREE.CircleGeometry(1, 64));
  rinkGeo.rotateX(-Math.PI / 2);
  rinkGeo.scale(RINK_RADIUS_X, 1, RINK_RADIUS_Z);
  const rinkMat = track(
    new THREE.MeshPhysicalMaterial({
      map: rinkTex,
      roughnessMap: rinkRoughTex,
      roughness: 0.44,
      metalness: 0.04,
      clearcoat: 0.18,
      clearcoatRoughness: 0.34,
      envMapIntensity: 0.42,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  const rinkMesh = new THREE.Mesh(rinkGeo, rinkMat);
  rinkMesh.position.set(RINK_CENTER_X, RINK_SURFACE_Y, RINK_CENTER_Z);
  rinkMesh.receiveShadow = true;
  scene.add(rinkMesh);

  // Soft sculpted frosted snow-bank berm ringing the frozen skating rink
  const rimGeo = track(new THREE.TorusGeometry(1, 0.022, 12, 72));
  rimGeo.rotateX(Math.PI / 2);
  rimGeo.scale(RINK_RADIUS_X + 0.35, 11.5, RINK_RADIUS_Z + 0.35);
  const snowRimMat = track(new THREE.MeshStandardMaterial({ color: 0xeae7e1, roughness: 0.78, metalness: 0.03 }));
  const rinkRim = new THREE.Mesh(rimGeo, snowRimMat);
  rinkRim.position.set(RINK_CENTER_X, RINK_SURFACE_Y + 0.01, RINK_CENTER_Z);
  scene.add(rinkRim);

  // Warm glowing perimeter rink lanterns (creating cozy contrast against Europa's deep blue ice)
  const bollardPoleGeo = track(new THREE.CylinderGeometry(0.055, 0.07, 1.35, 8));
  const bollardCapGeo = track(new THREE.CylinderGeometry(0.14, 0.11, 0.08, 10));
  const bollardBulbGeo = track(new THREE.SphereGeometry(0.12, 10, 8));
  const bollardPoleMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.34 }));
  const bollardBulbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffe4b5,
      emissive: 0xd97706,
      emissiveIntensity: 0.95,
      roughness: 0.4,
    })
  );
  const lanternCount = 14;
  for (let i = 0; i < lanternCount; i++) {
    const a = (i / lanternCount) * Math.PI * 2;
    const lx = RINK_CENTER_X + Math.cos(a) * (RINK_RADIUS_X + 1.05);
    const lz = RINK_CENTER_Z + Math.sin(a) * (RINK_RADIUS_Z + 1.05);
    const ly = heightAt(lx, lz);
    const post = new THREE.Group();
    const pole = new THREE.Mesh(bollardPoleGeo, bollardPoleMat);
    pole.position.y = 0.67;
    const bulb = new THREE.Mesh(bollardBulbGeo, bollardBulbMat);
    bulb.position.y = 1.4;
    const cap = new THREE.Mesh(bollardCapGeo, bollardPoleMat);
    cap.position.y = 1.52;
    post.add(pole, bulb, cap);
    post.position.set(lx, ly, lz);
    scene.add(post);
  }
  const rinkWarmGlow = new THREE.PointLight(0xf6cf9e, 1.35, 22, 1.6);
  rinkWarmGlow.position.set(RINK_CENTER_X, 2.6, RINK_CENTER_Z + 6.0);
  scene.add(rinkWarmGlow);

  // Procedural weathered vesicular rock, ochre/tholin dust & pale mineral/salt vein PBR maps
  // (inspired by real eroded porous basaltic/ice-rock outcrops and distant rounded ridges)
  const euRockCanvas = document.createElement('canvas');
  euRockCanvas.width = 512;
  euRockCanvas.height = 512;
  const erc = euRockCanvas.getContext('2d')!;
  const euBumpCanvas = document.createElement('canvas');
  euBumpCanvas.width = 512;
  euBumpCanvas.height = 512;
  const ebc = euBumpCanvas.getContext('2d')!;

  // Base weathered warm grey-slate stone
  erc.fillStyle = '#7e766f';
  erc.fillRect(0, 0, 512, 512);
  ebc.fillStyle = '#888888';
  ebc.fillRect(0, 0, 512, 512);

  // Seamless tile helper so wraps never show seams
  const paintTile = (
    ctx2d: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    drawFn: (ox: number, oy: number) => void
  ) => {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const ox = x + dx * 512;
        const oy = y + dy * 512;
        if (ox + r >= 0 && ox - r <= 512 && oy + r >= 0 && oy - r <= 512) {
          drawFn(ox, oy);
        }
      }
    }
  };

  // Broad mottled dark-slate, warm rust/ochre sediment & subtle frosted mineral patches
  for (let i = 0; i < 160; i++) {
    const x = hashEuL(i, 40) * 512;
    const y = hashEuL(i, 41) * 512;
    const r = 18 + hashEuL(i, 42) * 56;
    const mode = i % 5;
    paintTile(erc, x, y, r, (ox, oy) => {
      const g = erc.createRadialGradient(ox, oy, 2, ox, oy, r);
      if (mode === 0 || mode === 1) {
        // Warm rust / terracotta / ochre dust pockets
        g.addColorStop(0, 'rgba(164, 98, 62, 0.44)');
        g.addColorStop(0.6, 'rgba(136, 86, 56, 0.2)');
      } else if (mode === 2) {
        // Dark weathered charcoal-slate patches
        g.addColorStop(0, 'rgba(66, 66, 68, 0.54)');
        g.addColorStop(0.6, 'rgba(78, 76, 74, 0.22)');
      } else if (mode === 3) {
        // Subtle pale frosty salt sheen
        g.addColorStop(0, 'rgba(204, 212, 220, 0.34)');
        g.addColorStop(0.6, 'rgba(176, 182, 188, 0.14)');
      } else {
        // Muted sandy taupe regolith
        g.addColorStop(0, 'rgba(154, 120, 92, 0.38)');
        g.addColorStop(0.6, 'rgba(132, 102, 78, 0.16)');
      }
      g.addColorStop(1, 'rgba(0,0,0,0)');
      erc.fillStyle = g;
      erc.beginPath();
      erc.arc(ox, oy, r, 0, Math.PI * 2);
      erc.fill();
    });
    paintTile(ebc, x, y, r, (ox, oy) => {
      const bg = ebc.createRadialGradient(ox, oy, 2, ox, oy, r);
      const hi = mode === 2 ? 'rgba(195,195,195,0.2)' : 'rgba(95,95,95,0.16)';
      bg.addColorStop(0, hi);
      bg.addColorStop(1, 'rgba(136,136,136,0)');
      ebc.fillStyle = bg;
      ebc.beginPath();
      ebc.arc(ox, oy, r, 0, Math.PI * 2);
      ebc.fill();
    });
  }

  // Soft horizontal sedimentary bedding streaks
  for (let i = 0; i < 42; i++) {
    const sy = hashEuL(i, 46) * 512;
    const sh = 3 + hashEuL(i, 47) * 10;
    const isRust = i % 3 === 0;
    const isDark = i % 3 === 1;
    erc.fillStyle = isRust
      ? 'rgba(156, 94, 58, 0.14)'
      : isDark
        ? 'rgba(64, 62, 60, 0.18)'
        : 'rgba(202, 206, 210, 0.11)';
    erc.fillRect(0, sy, 512, sh);
    ebc.fillStyle = isDark ? 'rgba(170,170,170,0.14)' : 'rgba(98,98,98,0.12)';
    ebc.fillRect(0, sy, 512, sh);
  }

  // Fine granular stone & ochre dust grit
  for (let p = 0; p < 3400; p++) {
    const px = hashEuL(p, 50) * 512;
    const py = hashEuL(p, 51) * 512;
    const pr = 0.7 + hashEuL(p, 52) * 2.1;
    const m = p % 6;
    erc.fillStyle =
      m === 0
        ? 'rgba(174, 108, 68, 0.36)'
        : m === 1
          ? 'rgba(58, 56, 56, 0.42)'
          : m === 2
            ? 'rgba(218, 212, 204, 0.32)'
            : m === 3
              ? 'rgba(122, 76, 48, 0.34)'
              : 'rgba(146, 138, 130, 0.28)';
    erc.fillRect(px, py, pr, pr);
    ebc.fillStyle = m % 2 === 0 ? 'rgba(215,215,215,0.28)' : 'rgba(52,52,52,0.32)';
    ebc.fillRect(px, py, pr, pr);
  }

  // Characteristic vesicular pits / dark pores (matching the eroded porous rocks in the reference photo)
  for (let v = 0; v < 210; v++) {
    const vx = hashEuL(v, 90) * 512;
    const vy = hashEuL(v, 91) * 512;
    const vr = v % 9 === 0 ? 5.5 + hashEuL(v, 92) * 7.5 : 1.8 + hashEuL(v, 92) * 4.2;
    const aspect = 0.7 + hashEuL(v, 93) * 0.55;
    const rot = hashEuL(v, 94) * Math.PI;
    paintTile(erc, vx, vy, vr + 3, (ox, oy) => {
      erc.save();
      erc.translate(ox, oy);
      erc.rotate(rot);
      erc.scale(1, aspect);
      const rg = erc.createRadialGradient(0, 0, vr * 0.12, 0, 0, vr);
      rg.addColorStop(0, 'rgba(24, 22, 21, 0.85)');
      rg.addColorStop(0.58, 'rgba(42, 36, 33, 0.62)');
      rg.addColorStop(0.84, 'rgba(116, 86, 66, 0.26)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      erc.fillStyle = rg;
      erc.beginPath();
      erc.arc(0, 0, vr, 0, Math.PI * 2);
      erc.fill();
      erc.restore();
    });
    paintTile(ebc, vx, vy, vr + 3, (ox, oy) => {
      ebc.save();
      ebc.translate(ox, oy);
      ebc.rotate(rot);
      ebc.scale(1, aspect);
      const brg = ebc.createRadialGradient(0, 0, vr * 0.15, 0, 0, vr * 1.15);
      brg.addColorStop(0, 'rgba(12, 12, 12, 0.92)');
      brg.addColorStop(0.62, 'rgba(30, 30, 30, 0.7)');
      brg.addColorStop(0.85, 'rgba(182, 182, 182, 0.35)');
      brg.addColorStop(1, 'rgba(136,136,136,0)');
      ebc.fillStyle = brg;
      ebc.beginPath();
      ebc.arc(0, 0, vr * 1.15, 0, Math.PI * 2);
      ebc.fill();
      ebc.restore();
    });
  }

  // Hairline fractures + pale mineral/salt/quartz veins threading across cracks
  for (let c = 0; c < 44; c++) {
    const isVein = c % 4 === 0;
    const lw = isVein ? 1.4 + (c % 2) * 1.1 : 0.9 + (c % 3) * 0.6;
    let cx = hashEuL(c, 60) * 512;
    let cy = hashEuL(c, 61) * 512;
    const pts: [number, number][] = [[cx, cy]];
    let ang = hashEuL(c, 64) * Math.PI * 2;
    for (let s = 0; s < 6; s++) {
      ang += (hashEuL(c * 7 + s, 62) - 0.5) * 0.85;
      const step = 18 + hashEuL(c * 7 + s, 63) * 32;
      cx += Math.cos(ang) * step;
      cy += Math.sin(ang) * step;
      pts.push([cx, cy]);
    }
    const drawLine = (ctx2d: CanvasRenderingContext2D, stroke: string, width: number) => {
      ctx2d.strokeStyle = stroke;
      ctx2d.lineWidth = width;
      ctx2d.lineCap = 'round';
      ctx2d.lineJoin = 'round';
      ctx2d.beginPath();
      pts.forEach(([px, py], idx) => (idx === 0 ? ctx2d.moveTo(px, py) : ctx2d.lineTo(px, py)));
      ctx2d.stroke();
    };
    if (isVein) {
      drawLine(erc, 'rgba(62, 46, 36, 0.55)', lw + 1.4);
      drawLine(erc, 'rgba(226, 218, 206, 0.72)', lw);
      drawLine(ebc, 'rgba(205, 205, 205, 0.55)', lw);
    } else {
      drawLine(erc, 'rgba(44, 30, 22, 0.65)', lw);
      drawLine(ebc, 'rgba(20, 20, 20, 0.8)', lw + 0.5);
    }
  }

  const euIceTex = track(new THREE.CanvasTexture(euRockCanvas));
  euIceTex.colorSpace = THREE.SRGBColorSpace;
  euIceTex.wrapS = THREE.RepeatWrapping;
  euIceTex.wrapT = THREE.RepeatWrapping;
  euIceTex.repeat.set(1.6, 1.6);
  euIceTex.anisotropy = maxAnisotropy;

  const euBumpTex = track(new THREE.CanvasTexture(euBumpCanvas));
  euBumpTex.wrapS = THREE.RepeatWrapping;
  euBumpTex.wrapT = THREE.RepeatWrapping;
  euBumpTex.repeat.set(1.6, 1.6);

  // Smooth indexed weathered rock & rounded ridge geometry builder (NO angular flat-shaded facets!)
  const createWeatheredRockGeo = (
    radius: number,
    detail: number,
    seed: number,
    opts: {
      flattenY?: number;
      elongateX?: number;
      elongateZ?: number;
      noiseAmp?: number;
      strataAmp?: number;
      strataFreq?: number;
      baseApron?: number;
      taperTop?: number;
      dustColor?: number;
      midColor?: number;
      topColor?: number;
      aoStrength?: number;
      uvScale?: number;
    } = {}
  ) => {
    const {
      flattenY = 0.68,
      elongateX = 1.0,
      elongateZ = 1.0,
      noiseAmp = 0.22,
      strataAmp = 0.045,
      strataFreq = 6.2,
      baseApron = 0.24,
      taperTop = 0.22,
      dustColor = 0x8f5b3e,
      midColor = 0x9b928b,
      topColor = 0xcad4de,
      aoStrength = 0.28,
      uvScale = 1.0,
    } = opts;

    const rawIco = new THREE.IcosahedronGeometry(1, detail);
    rawIco.deleteAttribute('normal');
    rawIco.deleteAttribute('uv');
    const g = mergeVertices(rawIco, 1e-4);
    rawIco.dispose();
    const pos = g.getAttribute('position') as THREE.BufferAttribute;
    let minY = Infinity;
    let maxY = -Infinity;

    for (let i = 0; i < pos.count; i++) {
      let vx = pos.getX(i);
      let vy = pos.getY(i);
      let vz = pos.getZ(i);

      // Gentle multi-octave rolling erosion displacement (smooth curves, zero jagged spikes)
      const n1 =
        Math.sin(vx * 2.1 + seed) * Math.cos(vz * 2.0 - seed * 0.6) * 0.55 +
        Math.sin(vy * 2.4 + vx * 1.5 + seed * 1.3) * 0.45;
      const n2 =
        Math.cos(vx * 4.2 - vz * 3.8 + seed * 0.8) * 0.5 +
        Math.sin(vy * 4.5 + vz * 3.6 - seed) * 0.5;
      const n3 = Math.sin(vx * 7.6 + vy * 6.8 + vz * 7.1 + seed * 2.1) * 0.35;
      const disp = 1 + n1 * noiseAmp + n2 * (noiseAmp * 0.38) + n3 * (noiseAmp * 0.14);

      // Soft horizontal sedimentary bedding ledges
      const strata =
        Math.sin(vy * strataFreq + n1 * 0.9 + seed) * strataAmp +
        Math.cos(vy * strataFreq * 2.05 - n2 * 0.6) * (strataAmp * 0.35);

      vx *= disp + strata;
      vz *= disp - strata * 0.85;
      vy *= 1 + n1 * (noiseAmp * 0.45) + n2 * (noiseAmp * 0.16);

      // Softly round and settle lower flanks into a broad stable talus apron
      if (vy < -0.05) {
        const apron = 1 + (-vy - 0.05) * baseApron;
        vx *= apron;
        vz *= apron;
        vy = -0.05 + (vy + 0.05) * 0.56;
      } else {
        // Gentle rounded shoulder taper (never a sharp pyramid peak!)
        const shoulder = 1 - Math.pow(Math.min(1, vy), 1.65) * taperTop;
        vx *= shoulder;
        vz *= shoulder;
      }

      const fx = vx * radius * elongateX;
      const fy = vy * radius * flattenY;
      const fz = vz * radius * elongateZ;
      pos.setXYZ(i, fx, fy, fz);
      if (fy < minY) minY = fy;
      if (fy > maxY) maxY = fy;
    }

    // Triplanar-friendly continuous UV remap scaled cleanly to avoid texture stretching
    const uvs = new Float32Array(pos.count * 2);
    const uvFactor = uvScale / Math.max(0.5, radius);
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      uvs[i * 2] = (px * 0.48 + pz * 0.48) * uvFactor;
      uvs[i * 2 + 1] = (py * 0.85 + Math.hypot(px, pz) * 0.25) * uvFactor;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

    g.computeVertexNormals();

    // Organic geological vertex coloring: ochre dust in base/crevices, slate-stone body, muted frost/dust cap
    const nrm = g.getAttribute('normal') as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const cDust = new THREE.Color(dustColor);
    const cMid = new THREE.Color(midColor);
    const cTop = new THREE.Color(topColor);
    const tmp = new THREE.Color();
    const spanY = Math.max(0.01, maxY - minY);
    for (let i = 0; i < pos.count; i++) {
      const hFrac = (pos.getY(i) - minY) / spanY;
      const up = Math.max(0, nrm.getY(i));
      const patch = Math.sin(pos.getX(i) * 1.45 + seed) * Math.cos(pos.getZ(i) * 1.35 - seed * 0.7) * 0.5 + 0.5;
      const strataTint = Math.sin(hFrac * strataFreq * 2.1 + patch * 1.4) * 0.5 + 0.5;
      const mixMid = THREE.MathUtils.clamp(hFrac * 0.8 + strataTint * 0.22 - 0.08, 0, 1);
      tmp.copy(cDust).lerp(cMid, mixMid);
      // Warm dust settles into flat hollows; cool muted frost lightly dusts exposed rounded crests
      if (up > 0.48) {
        const crestAmt = THREE.MathUtils.smoothstep(up, 0.48, 0.96);
        if (patch > 0.56 && hFrac > 0.45) {
          tmp.lerp(cTop, crestAmt * 0.42);
        } else {
          tmp.lerp(cDust, crestAmt * 0.28);
        }
      }
      const ao = 1 - aoStrength * (1 - hFrac) * 0.75 - aoStrength * (1 - up) * 0.32;
      colors[i * 3] = Math.min(1, tmp.r * ao);
      colors[i * 3 + 1] = Math.min(1, tmp.g * ao);
      colors[i * 3 + 2] = Math.min(1, tmp.b * ao);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return track(g);
  };

  // Matte zero-gloss weathered vesicular rock materials (inspired directly by the reference photo)
  const rawHorizonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: euIceTex,
      bumpMap: euBumpTex,
      bumpScale: 0.28,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.07,
    })
  );
  const rawBoulderMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: euIceTex,
      bumpMap: euBumpTex,
      bumpScale: 0.24,
      roughness: 0.91,
      metalness: 0.0,
      envMapIntensity: 0.09,
    })
  );
  const rawScreeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: euIceTex,
      bumpMap: euBumpTex,
      bumpScale: 0.16,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.08,
    })
  );
  const frostCreviceMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdfe6ee,
      bumpMap: euBumpTex,
      bumpScale: 0.05,
      roughness: 0.97,
      metalness: 0.0,
      envMapIntensity: 0.06,
    })
  );

  // Smooth, broad, weathered two-tier horizon ridges (low rounded rolling hills — NO jagged peaks!)
  const horizonMassifGeoA = createWeatheredRockGeo(18, 3, 4.2, {
    flattenY: 0.44,
    elongateX: 1.55,
    elongateZ: 1.08,
    noiseAmp: 0.2,
    strataAmp: 0.04,
    strataFreq: 5.5,
    baseApron: 0.32,
    taperTop: 0.24,
    dustColor: 0x835940,
    midColor: 0x9b8e84,
    topColor: 0xd0d7de,
    aoStrength: 0.26,
    uvScale: 1.5,
  });
  const horizonMassifGeoB = createWeatheredRockGeo(24, 3, 9.7, {
    flattenY: 0.38,
    elongateX: 1.9,
    elongateZ: 1.15,
    noiseAmp: 0.18,
    strataAmp: 0.032,
    strataFreq: 4.8,
    baseApron: 0.38,
    taperTop: 0.2,
    dustColor: 0x76533e,
    midColor: 0x8f857d,
    topColor: 0xc2cbd4,
    aoStrength: 0.22,
    uvScale: 1.4,
  });

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  // Inner weathered horizon ridge band (soft rounded flanks rising gently behind the outcrops)
  const hInnerCount = 26;
  const hInner = new THREE.InstancedMesh(horizonMassifGeoA, rawHorizonMat, hInnerCount);
  hInner.receiveShadow = true;
  for (let i = 0; i < hInnerCount; i++) {
    const a = (i / hInnerCount) * Math.PI * 2 + (hashEuL(i, 201) - 0.5) * 0.09;
    // Gently dip ridge height right in front of Jupiter (-42, -128 => azimuth ~ -1.88 rad) so Jupiter looms cleanly
    const angDiffJup = Math.abs(Math.atan2(Math.sin(a + 1.88), Math.cos(a + 1.88)));
    const jupDip = angDiffJup < 0.52 ? 0.55 + (angDiffJup / 0.52) * 0.45 : 1.0;
    const rad = 76 + (i % 4) * 10;
    const hx = Math.cos(a) * rad;
    const hz = Math.sin(a) * rad;
    const sx = 0.95 + hashEuL(i, 202) * 0.65;
    const sy = (0.58 + hashEuL(i, 203) * 0.68) * jupDip;
    const sz = 0.85 + hashEuL(i, 204) * 0.5;
    dummy.position.set(hx, heightAt(hx, hz) - 2.6 * sy, hz);
    dummy.rotation.set(0, a + Math.PI * 0.5 + (hashEuL(i, 205) - 0.5) * 0.45, 0);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    hInner.setMatrixAt(i, dummy.matrix);
    tint.setHex(i % 3 === 0 ? 0xd9c6b8 : i % 2 === 0 ? 0xd2d6dc : 0xe4d5c6);
    hInner.setColorAt(i, tint);
  }
  hInner.computeBoundingSphere();
  if (hInner.instanceColor) hInner.instanceColor.needsUpdate = true;
  scene.add(hInner);

  // Outer distant rolling mountain line (smooth low silhouette matching the distant horizon of the photo)
  const hOuterCount = 24;
  const hOuter = new THREE.InstancedMesh(horizonMassifGeoB, rawHorizonMat, hOuterCount);
  for (let i = 0; i < hOuterCount; i++) {
    const a = (i / hOuterCount) * Math.PI * 2 + 0.13 + (hashEuL(i, 211) - 0.5) * 0.08;
    const angDiffJup = Math.abs(Math.atan2(Math.sin(a + 1.88), Math.cos(a + 1.88)));
    const jupDip = angDiffJup < 0.6 ? 0.5 + (angDiffJup / 0.6) * 0.5 : 1.0;
    const rad = 136 + (i % 5) * 10;
    const hx = Math.cos(a) * rad;
    const hz = Math.sin(a) * rad;
    const sx = 1.15 + hashEuL(i, 212) * 0.85;
    const sy = (0.56 + hashEuL(i, 213) * 0.72) * jupDip;
    const sz = 0.95 + hashEuL(i, 214) * 0.45;
    dummy.position.set(hx, heightAt(hx, hz) - 3.2 * sy, hz);
    dummy.rotation.set(0, a + Math.PI * 0.5 + (hashEuL(i, 215) - 0.5) * 0.35, 0);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    hOuter.setMatrixAt(i, dummy.matrix);
    tint.setHex(i % 2 === 0 ? 0xc8c0b8 : 0xbec5cc);
    hOuter.setColorAt(i, tint);
  }
  hOuter.computeBoundingSphere();
  if (hOuter.instanceColor) hOuter.instanceColor.needsUpdate = true;
  scene.add(hOuter);

  // Outer perimeter weathered layered rock outcrops (smooth rounded clusters replacing angular faceted bergs!)
  const outcropGeoA = createWeatheredRockGeo(3.6, 3, 3.1, {
    flattenY: 0.62,
    elongateX: 1.38,
    elongateZ: 0.94,
    noiseAmp: 0.24,
    strataAmp: 0.055,
    strataFreq: 6.4,
    baseApron: 0.3,
    taperTop: 0.24,
    dustColor: 0x8f5b3d,
    midColor: 0x8c8782,
    topColor: 0xc8d0d8,
    aoStrength: 0.32,
    uvScale: 1.7,
  });
  const outcropGeoB = createWeatheredRockGeo(2.8, 3, 14.3, {
    flattenY: 0.74,
    elongateX: 1.12,
    elongateZ: 1.24,
    noiseAmp: 0.26,
    strataAmp: 0.048,
    strataFreq: 7.1,
    baseApron: 0.28,
    taperTop: 0.18,
    dustColor: 0x865337,
    midColor: 0x7c7a78,
    topColor: 0xd0d6dd,
    aoStrength: 0.3,
    uvScale: 1.5,
  });
  const outcropCountA = 26;
  const outcropCountB = 34;
  const outcropsA = new THREE.InstancedMesh(outcropGeoA, rawBoulderMat, outcropCountA);
  const outcropsB = new THREE.InstancedMesh(outcropGeoB, rawBoulderMat, outcropCountB);
  outcropsA.castShadow = !isSoftwareGl;
  outcropsA.receiveShadow = true;
  outcropsB.castShadow = !isSoftwareGl;
  outcropsB.receiveShadow = true;
  for (let i = 0; i < outcropCountA; i++) {
    const a = (i / outcropCountA) * Math.PI * 2 + (hashEuL(i, 221) - 0.5) * 0.16;
    const d = 40 + (i % 5) * 6.4;
    const bx = Math.cos(a) * d;
    const bz = Math.sin(a) * d;
    const sc = 0.8 + hashEuL(i, 222) * 0.95;
    dummy.position.set(bx, heightAt(bx, bz) - 0.65 * sc, bz);
    dummy.scale.set(sc * (0.95 + hashEuL(i, 223) * 0.4), sc * (0.65 + hashEuL(i, 224) * 0.55), sc * 0.92);
    dummy.rotation.set((hashEuL(i, 225) - 0.5) * 0.14, a + hashEuL(i, 226) * 1.4, (hashEuL(i, 227) - 0.5) * 0.12);
    dummy.updateMatrix();
    outcropsA.setMatrixAt(i, dummy.matrix);
    tint.setHex(i % 3 === 0 ? 0xd8bfa9 : i % 2 === 0 ? 0xdde1e6 : 0xe8d9ca);
    outcropsA.setColorAt(i, tint);
  }
  for (let i = 0; i < outcropCountB; i++) {
    const parentIdx = i % outcropCountA;
    const pa = (parentIdx / outcropCountA) * Math.PI * 2 + (hashEuL(parentIdx, 221) - 0.5) * 0.16;
    const pd = 40 + (parentIdx % 5) * 6.4;
    const offA = hashEuL(i, 231) * Math.PI * 2;
    const offR = 2.6 + hashEuL(i, 232) * 5.2;
    const bx = Math.cos(pa) * pd + Math.cos(offA) * offR;
    const bz = Math.sin(pa) * pd + Math.sin(offA) * offR;
    const sc = 0.52 + hashEuL(i, 233) * 0.82;
    dummy.position.set(bx, heightAt(bx, bz) - 0.48 * sc, bz);
    dummy.scale.set(sc * (0.9 + hashEuL(i, 234) * 0.45), sc * (0.58 + hashEuL(i, 235) * 0.5), sc * (0.85 + hashEuL(i, 236) * 0.4));
    dummy.rotation.set((hashEuL(i, 237) - 0.5) * 0.18, hashEuL(i, 238) * Math.PI * 2, (hashEuL(i, 239) - 0.5) * 0.16);
    dummy.updateMatrix();
    outcropsB.setMatrixAt(i, dummy.matrix);
    tint.setHex(i % 3 === 0 ? 0xd4b69d : i % 2 === 0 ? 0xd5dade : 0xe2d4c7);
    outcropsB.setColorAt(i, tint);
  }
  outcropsA.computeBoundingSphere();
  outcropsB.computeBoundingSphere();
  if (outcropsA.instanceColor) outcropsA.instanceColor.needsUpdate = true;
  if (outcropsB.instanceColor) outcropsB.instanceColor.needsUpdate = true;
  scene.add(outcropsA, outcropsB);

  // Foreground & midground clearance helper (keeps spawn sightline, rink & rocket clean!)
  const isClearForChaosIce = (px: number, pz: number, minPad = 2.4) => {
    const rinkN = Math.hypot((px - RINK_CENTER_X) / (RINK_RADIUS_X + minPad), (pz - RINK_CENTER_Z) / (RINK_RADIUS_Z + minPad));
    if (rinkN < 1.0) return false;
    if (Math.hypot(px, pz - 12) < 5.2) return false; // spawn view
    if (Math.hypot(px, pz - 22) < 6.4) return false; // return rocket pad
    if (Math.abs(px) < 3.6 && pz > -2 && pz < 15) return false; // clean hero foreground sightline
    if (Math.hypot(px + 10.5, pz - 14.5) < 3.2 || Math.hypot(px - 11.2, pz - 13.8) < 3.2) return false;
    return true;
  };

  // 1) 92 smoothly eroded vesicular boulders stained with ochre/rust sediment & subtle frost
  const boulderGeo = createWeatheredRockGeo(1.0, 2, 7.4, {
    flattenY: 0.64,
    elongateX: 1.18,
    elongateZ: 0.96,
    noiseAmp: 0.25,
    strataAmp: 0.042,
    strataFreq: 6.8,
    baseApron: 0.25,
    taperTop: 0.16,
    dustColor: 0x8e593c,
    midColor: 0x86817d,
    topColor: 0xc8d2dc,
    aoStrength: 0.3,
    uvScale: 1.25,
  });
  const boulderMesh = new THREE.InstancedMesh(boulderGeo, rawBoulderMat, 92);
  boulderMesh.castShadow = !isSoftwareGl;
  boulderMesh.receiveShadow = true;
  let bi = 0;
  for (let attempt = 0; attempt < 420 && bi < 92; attempt++) {
    const ang = hashEuL(attempt, 101) * Math.PI * 2;
    const rad = 6.2 + Math.pow(hashEuL(attempt, 102), 0.72) * 32.0;
    const px = Math.cos(ang) * rad;
    const pz = Math.sin(ang) * rad + 2;
    if (!isClearForChaosIce(px, pz, 2.2)) continue;
    const sc = 0.28 + hashEuL(attempt, 103) * 1.15;
    const py = heightAt(px, pz);
    dummy.position.set(px, py + sc * 0.14 - 0.14, pz);
    dummy.scale.set(sc * (0.88 + hashEuL(attempt, 104) * 0.55), sc * (0.55 + hashEuL(attempt, 105) * 0.42), sc * (0.82 + hashEuL(attempt, 106) * 0.5));
    dummy.rotation.set((hashEuL(attempt, 107) - 0.5) * 0.28, hashEuL(attempt, 108) * Math.PI * 2, (hashEuL(attempt, 109) - 0.5) * 0.28);
    dummy.updateMatrix();
    boulderMesh.setMatrixAt(bi, dummy.matrix);
    tint.setHex(bi % 3 === 0 ? 0xd8bfa8 : bi % 2 === 0 ? 0xdbe0e5 : 0xe9dcd0);
    boulderMesh.setColorAt(bi, tint);
    bi++;
  }
  boulderMesh.count = bi;
  boulderMesh.computeBoundingSphere();
  if (boulderMesh.instanceColor) boulderMesh.instanceColor.needsUpdate = true;
  scene.add(boulderMesh);

  // 2) 44 low rounded stratified rock-shelf mounds (replacing harsh tilted BoxGeometry slabs!)
  const ridgeSlabGeo = createWeatheredRockGeo(1.65, 2, 11.9, {
    flattenY: 0.36,
    elongateX: 1.55,
    elongateZ: 0.85,
    noiseAmp: 0.22,
    strataAmp: 0.055,
    strataFreq: 8.2,
    baseApron: 0.34,
    taperTop: 0.18,
    dustColor: 0x945e3f,
    midColor: 0x908780,
    topColor: 0xcbd3dc,
    aoStrength: 0.28,
    uvScale: 1.45,
  });
  const ridgeMeshes = new THREE.InstancedMesh(ridgeSlabGeo, rawBoulderMat, 44);
  ridgeMeshes.castShadow = !isSoftwareGl;
  ridgeMeshes.receiveShadow = true;
  let ri = 0;
  for (let attempt = 0; attempt < 260 && ri < 44; attempt++) {
    const ang = hashEuL(attempt, 121) * Math.PI * 2;
    const rad = 12.5 + hashEuL(attempt, 122) * 29.0;
    const px = Math.cos(ang) * rad;
    const pz = Math.sin(ang) * rad;
    if (!isClearForChaosIce(px, pz, 3.2)) continue;
    const sc = 0.72 + hashEuL(attempt, 123) * 1.12;
    dummy.position.set(px, heightAt(px, pz) - 0.12 * sc, pz);
    dummy.scale.set(sc * (0.95 + hashEuL(attempt, 124) * 0.55), sc * (0.72 + hashEuL(attempt, 125) * 0.55), sc * 0.82);
    dummy.rotation.set((hashEuL(attempt, 126) - 0.5) * 0.22, hashEuL(attempt, 127) * Math.PI * 2, (hashEuL(attempt, 128) - 0.5) * 0.18);
    dummy.updateMatrix();
    ridgeMeshes.setMatrixAt(ri, dummy.matrix);
    tint.setHex(ri % 3 === 0 ? 0xd2b399 : 0xe0e4e8);
    ridgeMeshes.setColorAt(ri, tint);
    ri++;
  }
  ridgeMeshes.count = ri;
  ridgeMeshes.computeBoundingSphere();
  if (ridgeMeshes.instanceColor) ridgeMeshes.instanceColor.needsUpdate = true;
  scene.add(ridgeMeshes);

  // 3) 140 rounded weathered scree cobbles & pebbles nestled organically across the ground (NO spiky cones!)
  const screeGeo = createWeatheredRockGeo(0.36, 2, 19.3, {
    flattenY: 0.56,
    elongateX: 1.24,
    elongateZ: 0.94,
    noiseAmp: 0.22,
    strataAmp: 0.025,
    strataFreq: 6.0,
    baseApron: 0.2,
    taperTop: 0.14,
    dustColor: 0x8f5b3f,
    midColor: 0x8a837e,
    topColor: 0xcfd6dc,
    aoStrength: 0.22,
    uvScale: 1.0,
  });
  const shardMesh = new THREE.InstancedMesh(screeGeo, rawScreeMat, 140);
  shardMesh.castShadow = !isSoftwareGl;
  shardMesh.receiveShadow = true;
  let si = 0;
  for (let attempt = 0; attempt < 560 && si < 140; attempt++) {
    const ang = hashEuL(attempt, 141) * Math.PI * 2;
    const rad = 5.2 + Math.pow(hashEuL(attempt, 142), 0.72) * 34.0;
    const px = Math.cos(ang) * rad;
    const pz = Math.sin(ang) * rad + 2.2;
    if (!isClearForChaosIce(px, pz, 1.8)) continue;
    const sc = 0.35 + hashEuL(attempt, 143) * 1.05;
    dummy.position.set(px, heightAt(px, pz) + 0.04 * sc, pz);
    dummy.scale.set(sc * (0.85 + hashEuL(attempt, 144) * 0.45), sc * (0.58 + hashEuL(attempt, 145) * 0.45), sc * (0.82 + hashEuL(attempt, 146) * 0.45));
    dummy.rotation.set((hashEuL(attempt, 147) - 0.5) * 0.35, hashEuL(attempt, 148) * Math.PI * 2, (hashEuL(attempt, 149) - 0.5) * 0.35);
    dummy.updateMatrix();
    shardMesh.setMatrixAt(si, dummy.matrix);
    tint.setHex(si % 4 === 0 ? 0xd2ae92 : si % 2 === 0 ? 0xdce1e6 : 0xe9e2da);
    shardMesh.setColorAt(si, tint);
    si++;
  }
  shardMesh.count = si;
  shardMesh.computeBoundingSphere();
  if (shardMesh.instanceColor) shardMesh.instanceColor.needsUpdate = true;
  scene.add(shardMesh);

  // 4) 56 smooth fine crystalline frost drift pillows nestled softly in crevices
  const frostWedgeGeo = track(new THREE.SphereGeometry(0.55, 14, 10));
  frostWedgeGeo.scale(1.68, 0.2, 0.96);
  const frostDrifts = new THREE.InstancedMesh(frostWedgeGeo, frostCreviceMat, 56);
  frostDrifts.receiveShadow = true;
  let fi = 0;
  for (let attempt = 0; attempt < 260 && fi < 56; attempt++) {
    const ang = hashEuL(attempt, 161) * Math.PI * 2;
    const rad = 7.0 + hashEuL(attempt, 162) * 30.0;
    const px = Math.cos(ang) * rad;
    const pz = Math.sin(ang) * rad + 2;
    if (!isClearForChaosIce(px, pz, 2.0)) continue;
    const sc = 0.65 + hashEuL(attempt, 163) * 1.1;
    dummy.position.set(px, heightAt(px, pz) + 0.01, pz);
    dummy.scale.set(sc, sc * 0.72, sc);
    dummy.rotation.set(0, hashEuL(attempt, 164) * Math.PI * 2, 0);
    dummy.updateMatrix();
    frostDrifts.setMatrixAt(fi, dummy.matrix);
    fi++;
  }
  frostDrifts.count = fi;
  frostDrifts.computeBoundingSphere();
  scene.add(frostDrifts);

  // Grounded scientific Europa props: ice-core research tripod, solar sensor mast & expedition crates near spawn
  const propMetalMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.32 }));
  const propOrangeMat = track(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.48, metalness: 0.12 }));
  const propSolarMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.16, clearcoat: 0.9 })
  );
  const addResearchCluster = (x: number, z: number, rotY: number) => {
    const g = new THREE.Group();
    const legGeo = track(new THREE.CylinderGeometry(0.035, 0.04, 1.8, 6));
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(legGeo, propMetalMat);
      leg.position.set(Math.cos(a) * 0.45, 0.8, Math.sin(a) * 0.45);
      leg.rotation.set(Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28);
      g.add(leg);
    }
    const core = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.18, 0.75, 10)), propOrangeMat);
    core.position.y = 1.6;
    const panel = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.04, 0.65)), propSolarMat);
    panel.position.set(0, 2.05, 0);
    panel.rotation.x = 0.42;
    const crate = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.48, 0.62)), propOrangeMat);
    crate.position.set(1.25, 0.24, 0.4);
    crate.rotation.y = 0.3;
    const crateLid = new THREE.Mesh(track(new THREE.BoxGeometry(0.98, 0.07, 0.65)), propMetalMat);
    crateLid.position.set(1.25, 0.5, 0.4);
    crateLid.rotation.y = 0.3;
    g.add(core, panel, crate, crateLid);
    g.position.set(x, heightAt(x, z), z);
    g.rotation.y = rotY;
    scene.add(g);
  };
  addResearchCluster(-10.5, 14.5, 0.45);
  addResearchCluster(11.2, 13.8, -0.62);

  // Airless vacuum surface: NO floating falling snow!

  // 8 AD & Exchange Outposts
  const interactiveTargets: THREE.Object3D[] = [];
  const outposts: OutpostEntry[] = [];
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

  // Flying Mr IP overhead + 8 upgraded Avengers happily ice skating together on the frozen Europa rink!
  const skatingHeroes = buildEuropaSkatingHeroes(track, maxAnisotropy);
  scene.add(skatingHeroes.group);
  interactiveTargets.push(...skatingHeroes.hitTargets);

  const rocketPos = { x: 0, z: 22 };
  const rocketTargets = addReturnRocket(ctx, rocketPos.x, rocketPos.z, heightAt(rocketPos.x, rocketPos.z), '#38bdf8', 'Retour à la Station');
  interactiveTargets.push(...rocketTargets);

  return {
    heightAt,
    bounds: { minX: -36, maxX: 36, minZ: -28, maxZ: 28 },
    startPose: { x: 0, z: 12, yaw: 0 },
    outposts,
    interactiveTargets,
    rocketDestination: 'station',
    rocketLabel: 'Station spatiale',
    rocketPos,
    update: (dt, elapsed) => {
      jupiter.rotation.y = elapsed * 0.018;

      // Discreet tiny Minions chasing the blended Great Red Spot latitude band on Jupiter
      const spotAngle = 0.33 + elapsed * 0.12;
      jupiterMinions.forEach((m) => {
        const a = spotAngle - m.lag;
        const rSurf = Math.sqrt(18 * 18 - m.yLat * m.yLat) + 0.16;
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

      // Subtle pinpoint star radiance flicker (authentic airless camera micro-shimmer)
      const hcAttr = heroStarGeo.getAttribute('color') as THREE.BufferAttribute;
      for (let i = 0; i < HERO_STAR_COUNT; i++) {
        const tw = 0.92 + Math.sin(elapsed * (0.9 + (i % 5) * 0.25) + hStarPhase[i]) * 0.08;
        hStarCol[i * 3] = hStarBaseCol[i * 3] * tw;
        hStarCol[i * 3 + 1] = hStarBaseCol[i * 3 + 1] * tw;
        hStarCol[i * 3 + 2] = hStarBaseCol[i * 3 + 2] * tw;
      }
      hcAttr.needsUpdate = true;

      // Update flying Mr IP + all 8 joyful ice-skating superheroes + blade spray particles!
      skatingHeroes.update(dt, elapsed);
    },
  };
}

// =========================================================================
// PLUTON SCENE (Windows & Linux + Dispersed Progressive Unlock Reveal)
// =========================================================================
export function buildPlutonScene3D(ctx: PlanetSceneContext): PlanetSceneHandle {
  const { scene, isSoftwareGl, maxAnisotropy, playerDone, playerBadges, track } = ctx;

  scene.background = new THREE.Color(0x030202);
  scene.fog = new THREE.FogExp2(0x160f0b, 0.00165);

  // Warm pale ivory-peach low solar key light + subtle warm taupe/espresso fill matching the New Horizons photo
  const hemi = new THREE.HemisphereLight(0xdcbca0, 0x261812, 0.86);
  const sun = new THREE.DirectionalLight(0xffe7cc, 2.72);
  sun.position.set(56, 26, -92);
  const rimWarm = new THREE.DirectionalLight(0xd6a982, 0.42);
  rimWarm.position.set(-60, 28, 42);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -45;
    sun.shadow.camera.right = 45;
    sun.shadow.camera.top = 45;
    sun.shadow.camera.bottom = -45;
    sun.shadow.bias = -0.0005;
  }
  scene.add(hemi, sun, rimWarm);

  // Pure pitch-black Kuiper sky with luminous Milky Way band & ultra-thin warm golden-peach atmospheric limb haze
  createPlanetarySkyDome360(scene, track, {
    zenith: '#000000',
    midSky: '#040406',
    horizon: '#342318',
    groundBounce: '#160f0b',
    cloudColor: '228, 190, 152',
    cloudAlpha: 0.025,
    milkyWayAlpha: 0.58,
    sunAzimuthRad: 1.05,
    sunElevation: 0.18,
    sunGlowColor: 'rgba(244, 212, 178, 0.24)',
    maxAnisotropy,
  });
  createFull360Starfield(scene, track, 3800, 0xfffaf2, 0xbcd8ff);

  // Crisp multi-spectral pinpoint hero stars with subtle optical diffraction spikes across Pluto's airless sky
  const plutoStarCv = document.createElement('canvas');
  plutoStarCv.width = 64;
  plutoStarCv.height = 64;
  const psCtx = plutoStarCv.getContext('2d')!;
  const psGrad = psCtx.createRadialGradient(32, 32, 0, 32, 32, 30);
  psGrad.addColorStop(0, 'rgba(255,255,255,1)');
  psGrad.addColorStop(0.18, 'rgba(235,244,255,0.92)');
  psGrad.addColorStop(0.5, 'rgba(180,210,255,0.22)');
  psGrad.addColorStop(1, 'rgba(180,210,255,0)');
  psCtx.fillStyle = psGrad;
  psCtx.fillRect(0, 0, 64, 64);
  psCtx.strokeStyle = 'rgba(240,248,255,0.52)';
  psCtx.lineWidth = 1.4;
  psCtx.beginPath();
  psCtx.moveTo(32, 4);
  psCtx.lineTo(32, 60);
  psCtx.moveTo(4, 32);
  psCtx.lineTo(60, 32);
  psCtx.stroke();
  const plutoStarTex = track(new THREE.CanvasTexture(plutoStarCv));
  plutoStarTex.colorSpace = THREE.SRGBColorSpace;
  const PLUTO_HERO_STARS = 300;
  const phPos = new Float32Array(PLUTO_HERO_STARS * 3);
  const phCol = new Float32Array(PLUTO_HERO_STARS * 3);
  const phPalette = [
    new THREE.Color(0xc4dcff), // O/B blue-white
    new THREE.Color(0xffffff), // A white
    new THREE.Color(0xfff4d6), // G cream-gold
    new THREE.Color(0xffd2a1), // K amber
    new THREE.Color(0xffb8a8), // M soft rose
  ];
  for (let i = 0; i < PLUTO_HERO_STARS; i++) {
    const u = ((Math.sin(i * 19.73 + 1.2) * 43758.5453) % 1 + 1) % 1;
    const v = ((Math.sin(i * 73.19 + 4.5) * 24634.6345) % 1 + 1) % 1;
    const theta = u * Math.PI * 2;
    const phi = Math.acos(0.05 + v * 0.95);
    const rad = 212 + (i % 9) * 2.5;
    phPos[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
    phPos[i * 3 + 1] = Math.cos(phi) * rad;
    phPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad;
    const sc = phPalette[i % phPalette.length];
    const mag = 0.58 + ((i * 7) % 11) * 0.042;
    phCol[i * 3] = sc.r * mag;
    phCol[i * 3 + 1] = sc.g * mag;
    phCol[i * 3 + 2] = sc.b * mag;
  }
  const phGeo = track(new THREE.BufferGeometry());
  phGeo.setAttribute('position', new THREE.BufferAttribute(phPos, 3));
  phGeo.setAttribute('color', new THREE.BufferAttribute(phCol, 3));
  scene.add(
    new THREE.Points(
      phGeo,
      track(
        new THREE.PointsMaterial({
          map: plutoStarTex,
          size: 3.1,
          vertexColors: true,
          transparent: true,
          opacity: 0.94,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      )
    )
  );

  // Distant tiny blazing Sun framed by a subtle warm golden-peach tholin haze halo
  const sunX = 96;
  const sunY = 44;
  const sunZ = -172;
  const distantSun = new THREE.Mesh(
    track(new THREE.SphereGeometry(1.35, 14, 12)),
    track(new THREE.MeshBasicMaterial({ color: 0xfff7ea, fog: false }))
  );
  distantSun.position.set(sunX, sunY, sunZ);
  scene.add(distantSun);

  const haloCv = document.createElement('canvas');
  haloCv.width = 512;
  haloCv.height = 512;
  const hctx = haloCv.getContext('2d')!;
  hctx.clearRect(0, 0, 512, 512);
  // Central pinpoint star-glare burst
  const coreG = hctx.createRadialGradient(256, 256, 2, 256, 256, 58);
  coreG.addColorStop(0, 'rgba(255, 250, 240, 1)');
  coreG.addColorStop(0.22, 'rgba(246, 216, 184, 0.65)');
  coreG.addColorStop(0.55, 'rgba(196, 150, 112, 0.16)');
  coreG.addColorStop(1, 'rgba(196, 150, 112, 0)');
  hctx.fillStyle = coreG;
  hctx.beginPath();
  hctx.arc(256, 256, 58, 0, Math.PI * 2);
  hctx.fill();
  // Delicate warm peach atmospheric scatter ring
  hctx.strokeStyle = 'rgba(232, 196, 158, 0.22)';
  hctx.lineWidth = 10;
  hctx.beginPath();
  hctx.arc(256, 256, 150, 0, Math.PI * 2);
  hctx.stroke();
  const haloTex = track(new THREE.CanvasTexture(haloCv));
  haloTex.colorSpace = THREE.SRGBColorSpace;
  const sunHalo = new THREE.Sprite(
    track(
      new THREE.SpriteMaterial({
        map: haloTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    )
  );
  sunHalo.position.set(sunX, sunY, sunZ);
  sunHalo.scale.set(92, 92, 1);
  scene.add(sunHalo);

  // Textured Charon Companion Moon with Mordor Macula cap in NE Sky
  const charonTex = track(createCelestialSphereTexture('charon', track, maxAnisotropy));
  const charon = new THREE.Mesh(
    track(new THREE.SphereGeometry(11.5, 32, 24)),
    track(new THREE.MeshStandardMaterial({ map: charonTex, roughness: 0.86, fog: false }))
  );
  charon.position.set(58, 52, -138);
  scene.add(charon);

  // Small Kuiper sibling moon Nix in W sky
  const nixTex = track(createCelestialSphereTexture('enceladus', track, maxAnisotropy));
  const nix = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.6, 16, 12)),
    track(new THREE.MeshStandardMaterial({ map: nixTex, roughness: 0.72, fog: false }))
  );
  nix.position.set(-116, 48, -62);
  scene.add(nix);

  // Wide open Sputnik Planitia plain (NO boulders encircling arrival!) sloping gently up to dark Cthulhu & ochre highlands
  const heightAt = (x: number, z: number): number => {
    const dist = Math.hypot(x, z);
    const flatArrival = THREE.MathUtils.smoothstep(dist, 22, 54);
    const subtleRipples = (Math.sin(x * 0.065) * Math.cos(z * 0.085) * 0.42 + Math.sin(x * 0.14 - z * 0.11) * 0.16) * flatArrival;
    // Gentle distant highlands only far on the western/back horizon (x < -42 or z < -68)
    const westRidge = THREE.MathUtils.smoothstep(-x, 48, 128) * THREE.MathUtils.smoothstep(-z + 30, 0, 75);
    const farBack = THREE.MathUtils.smoothstep(-z, 86, 170);
    const ridgeNoise =
      0.5 + 0.5 * (Math.sin(z * 0.045 + x * 0.025) * 0.6 + Math.cos(x * 0.07 - z * 0.03) * 0.4);
    return subtleRipples + westRidge * (9.5 + ridgeNoise * 14) + farBack * (3.2 + ridgeNoise * 5.2);
  };

  build360TerrainMesh({
    scene,
    track,
    theme: 'pluton',
    heightAt,
    lowColor: 0x3b261b,
    midColor: 0xb68f70,
    highColor: 0xf0dcc4,
    maxAnisotropy,
    isSoftwareGl,
    roughness: 0.66,
    metalness: 0.05,
    normalScale: 2.15,
    size: 460,
  });

  // Dedicated procedural PBR rock maps for Pluto (espresso Cthulhu basalt, dusty ochre strata & pale ivory frost crevices)
  const createPlutoRockMaps = () => {
    const sz = 512;
    const al = document.createElement('canvas');
    al.width = sz; al.height = sz;
    const actx = al.getContext('2d')!;
    const bm = document.createElement('canvas');
    bm.width = sz; bm.height = sz;
    const bctx = bm.getContext('2d')!;
    const rg = document.createElement('canvas');
    rg.width = sz; rg.height = sz;
    const rctx = rg.getContext('2d')!;

    actx.fillStyle = '#6f513d';
    actx.fillRect(0, 0, sz, sz);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, sz, sz);
    rctx.fillStyle = '#cfcfcf';
    rctx.fillRect(0, 0, sz, sz);

    const hR = (a: number, b: number) => {
      const s = Math.sin(a * 127.1 + b * 311.7 + 3.7) * 43758.5453123;
      return s - Math.floor(s);
    };

    // Stratified sedimentary/cryo-tectonic rock banding
    for (let y = 0; y < sz; y += 6) {
      const n = Math.sin(y * 0.045) * 0.5 + 0.5;
      const shade = hR(y, 1);
      actx.fillStyle =
        shade < 0.34
          ? `rgba(48, 30, 20, ${(0.28 + n * 0.25).toFixed(2)})`
          : shade < 0.72
            ? `rgba(154, 118, 88, ${(0.22 + n * 0.2).toFixed(2)})`
            : `rgba(232, 208, 184, ${(0.18 + n * 0.2).toFixed(2)})`;
      actx.fillRect(0, y, sz, 4 + Math.floor(shade * 7));

      const bv = Math.round(92 + shade * 78);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(0, y, sz, 4 + Math.floor(shade * 6));
    }

    // Angular rock facets, dark fracture cracks & pale ivory nitrogen frost seams
    for (let i = 0; i < 95; i++) {
      const x = hR(i, 2) * sz;
      const y = hR(i, 3) * sz;
      const w = 18 + hR(i, 4) * 58;
      const h = 10 + hR(i, 5) * 30;
      const rot = (hR(i, 6) - 0.5) * 1.4;
      actx.save();
      actx.translate(x, y);
      actx.rotate(rot);
      actx.fillStyle =
        i % 4 === 0
          ? 'rgba(242, 224, 202, 0.28)'
          : i % 3 === 0
            ? 'rgba(42, 26, 18, 0.42)'
            : 'rgba(138, 102, 74, 0.32)';
      actx.fillRect(-w * 0.5, -h * 0.5, w, h);
      actx.restore();

      bctx.save();
      bctx.translate(x, y);
      bctx.rotate(rot);
      bctx.fillStyle = i % 3 === 0 ? '#505050' : '#a8a8a8';
      bctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      bctx.restore();

      if (i % 4 === 0) {
        rctx.save();
        rctx.translate(x, y);
        rctx.rotate(rot);
        rctx.fillStyle = '#8e8e8e'; // frost veins catch slight sheen
        rctx.fillRect(-w * 0.45, -h * 0.45, w * 0.9, h * 0.9);
        rctx.restore();
      }
    }

    // Crisp hairline fractures
    for (let i = 0; i < 55; i++) {
      let cx = hR(i, 10) * sz;
      let cy = hR(i, 11) * sz;
      actx.strokeStyle = i % 5 === 0 ? 'rgba(246, 232, 214, 0.36)' : 'rgba(28, 16, 10, 0.55)';
      actx.lineWidth = 1.0 + hR(i, 12) * 1.8;
      bctx.strokeStyle = i % 5 === 0 ? '#cccccc' : '#242424';
      bctx.lineWidth = 1.6 + hR(i, 12) * 2.0;
      actx.beginPath();
      bctx.beginPath();
      actx.moveTo(cx, cy);
      bctx.moveTo(cx, cy);
      for (let s = 0; s < 5; s++) {
        cx += (hR(i * 7 + s, 13) - 0.5) * 44;
        cy += (hR(i * 7 + s, 14) - 0.35) * 28;
        actx.lineTo(cx, cy);
        bctx.lineTo(cx, cy);
      }
      actx.stroke();
      bctx.stroke();
    }

    // Fine mineral grit & micro-pitting
    for (let i = 0; i < 4200; i++) {
      const gx = (i * 193) % sz;
      const gy = (i * 277) % sz;
      actx.fillStyle = i % 4 === 0 ? 'rgba(244, 226, 206, 0.16)' : 'rgba(26, 16, 10, 0.28)';
      actx.fillRect(gx, gy, 2, 2);
      bctx.fillStyle = i % 2 === 0 ? '#9c9c9c' : '#646464';
      bctx.fillRect(gx, gy, 2, 2);
    }

    const mk = (cv: HTMLCanvasElement, srgb: boolean) => {
      const t = track(new THREE.CanvasTexture(cv));
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(2, 2);
      t.anisotropy = maxAnisotropy;
      return t;
    };
    return { map: mk(al, true), bumpMap: mk(bm, false), roughnessMap: mk(rg, false) };
  };
  const plutoRockMaps = createPlutoRockMaps();

  // Build realistic angular stratified Pluto rock geometry (fractured cleavage planes + ledges + frost-ready normals)
  const buildRealisticPlutoRockGeo = (radius: number, height: number, seed: number, detail = 3): THREE.BufferGeometry => {
    const geo = new THREE.IcosahedronGeometry(1, detail);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pos.count * 3);
    const cDark = new THREE.Color(0x3a2419);
    const cMid = new THREE.Color(0x9a7558);
    const cOchre = new THREE.Color(0xc8a382);
    const cFrost = new THREE.Color(0xf0dcc4);
    const tmp = new THREE.Color();

    // Random cleavage plane normals to carve authentic broken rock facets
    const planes: Array<[number, number, number, number]> = [];
    for (let k = 0; k < 5; k++) {
      const a = seed * 2.1 + k * 1.37;
      const e = 0.25 + ((k * 37 + Math.round(seed * 13)) % 10) * 0.065;
      const nx = Math.cos(a) * Math.cos(e);
      const ny = Math.sin(e);
      const nz = Math.sin(a) * Math.cos(e);
      planes.push([nx, ny, nz, 0.72 + ((k * 19) % 7) * 0.04]);
    }

    for (let i = 0; i < pos.count; i++) {
      let vx = pos.getX(i);
      let vy = pos.getY(i);
      let vz = pos.getZ(i);

      // Multi-octave angular displacement + crisp horizontal sedimentary strata
      const f1 = Math.sin(vx * 3.1 + seed) * Math.cos(vz * 2.7 - seed * 0.6);
      const f2 = Math.abs(Math.sin(vy * 5.8 + vx * 2.2 + seed * 1.4)) - 0.5;
      const f3 = Math.cos(vx * 9.3 - vy * 7.1 + vz * 8.4 + seed) * 0.5;
      const ledge = Math.floor((vy + 1.0) * 5.0) / 5.0 - vy;
      const disp = 1.0 + f1 * 0.19 + f2 * 0.16 + f3 * 0.075 + ledge * 0.11;
      vx *= disp * 1.18;
      vy *= disp * 0.86;
      vz *= disp * 0.96;

      // Carve sharp cleavage planes for genuine fractured geological silhouette
      for (let p = 0; p < planes.length; p++) {
        const [nx, ny, nz, dLim] = planes[p];
        const dot = vx * nx + vy * ny + vz * nz;
        if (dot > dLim) {
          const pull = (dot - dLim) * 0.74;
          vx -= nx * pull;
          vy -= ny * pull;
          vz -= nz * pull;
        }
      }

      // Flatten slightly underneath so boulders sit naturally grounded into nitrogen ice / regolith
      if (vy < -0.32) {
        vy = -0.32 + (vy + 0.32) * 0.25;
      }

      pos.setXYZ(i, vx * radius, (vy + 0.32) * height * 0.78, vz * radius);

      // Height & crevice shading + pale ivory frost dusted across upper ridges
      const hFrac = THREE.MathUtils.clamp((vy + 0.34) / 1.12, 0, 1);
      const frostNoise = Math.max(0, f1 * 0.5 + 0.35 + hFrac * 0.55 - 0.62);
      if (hFrac < 0.32) tmp.lerpColors(cDark, cMid, hFrac / 0.32);
      else if (hFrac < 0.72) tmp.lerpColors(cMid, cOchre, (hFrac - 0.32) / 0.4);
      else tmp.lerpColors(cOchre, cFrost, Math.min(1, (hFrac - 0.72) / 0.28 + frostNoise * 0.35));
      // Subtle ambient occlusion in concave grooves
      const ao = THREE.MathUtils.clamp(0.76 + (f1 + f2) * 0.24, 0.52, 1.08);
      cols[i * 3] = Math.min(1, tmp.r * ao);
      cols[i * 3 + 1] = Math.min(1, tmp.g * ao);
      cols[i * 3 + 2] = Math.min(1, tmp.b * ao);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    geo.computeVertexNormals();
    return geo;
  };

  const plutoRockMat = track(
    new THREE.MeshStandardMaterial({
      map: plutoRockMaps.map,
      bumpMap: plutoRockMaps.bumpMap,
      bumpScale: 0.34,
      roughnessMap: plutoRockMaps.roughnessMap,
      roughness: 0.86,
      metalness: 0.04,
      vertexColors: true,
    })
  );

  // Distant sculpted espresso-chocolate Cthulhu Macula crags & dusty ochre-tan ridges frosted with pale ivory-peach snow
  const peakCrestPalette = [0xf2dfd0, 0xe8cdb4, 0xd1ad8e, 0xc09b7c];
  const makePlutoPeak = (px: number, pz: number, rad: number, h: number, seed: number, colIdx: number) => {
    const geo = track(createSculptedCragGeometry(rad, h, seed, 3, 0.0, 1.48));
    // Vertex tint: deep espresso-cocoa tholin bases -> dusty ochre-tan stratified flanks -> warm ivory-peach frosted crests
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pos.count * 3);
    const cBase = new THREE.Color(0x3a2419);
    const cMid = new THREE.Color(0x9e7a5e);
    const cTop = new THREE.Color(peakCrestPalette[colIdx % peakCrestPalette.length]);
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const py = pos.getY(i);
      const pxL = pos.getX(i);
      const pzL = pos.getZ(i);
      const strataMod = Math.sin(py * 0.45 + seed * 2.0) * 0.07 + Math.cos(pxL * 0.14 - pzL * 0.11) * 0.05;
      const t = THREE.MathUtils.clamp(py / (h * 0.78) + strataMod, 0, 1);
      if (t < 0.48) tmp.lerpColors(cBase, cMid, t / 0.48);
      else tmp.lerpColors(cMid, cTop, (t - 0.48) / 0.52);
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const m = new THREE.Mesh(geo, plutoRockMat);
    m.position.set(px, heightAt(px, pz) - 1.8, pz);
    m.rotation.y = seed * 1.1;
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = true;
    scene.add(m);

    // Secondary rocky buttress & scree flank grounded against each massif base
    const buttressGeo = track(buildRealisticPlutoRockGeo(rad * 0.42, h * 0.34, seed + 11.4, 2));
    const bAng = seed * 1.7 + 0.6;
    const bx = px + Math.cos(bAng) * rad * 0.72;
    const bz = pz + Math.sin(bAng) * rad * 0.72;
    const buttress = new THREE.Mesh(buttressGeo, plutoRockMat);
    buttress.position.set(bx, heightAt(bx, bz) - 0.8, bz);
    buttress.rotation.y = seed * 2.3;
    buttress.receiveShadow = true;
    scene.add(buttress);
  };
  // Dramatic dark chocolate-and-ochre Cthulhu Macula massif bordering the western flank
  makePlutoPeak(-78, -98, 28, 38, 1.4, 0);
  makePlutoPeak(-106, -84, 24, 29, 2.7, 1);
  makePlutoPeak(-54, -112, 19, 17, 3.9, 2);
  makePlutoPeak(-118, -52, 22, 22, 5.1, 1);
  // Distant sunlit ochre-ivory peaks framing the far right horizon beneath the Sun
  makePlutoPeak(48, -138, 21, 20, 6.3, 0);
  makePlutoPeak(26, -142, 14, 11, 7.2, 2);
  makePlutoPeak(104, -134, 19, 14, 8.5, 3);

  // Realistic scattered fractured water-ice & tholin boulder outcrops + scree stones around Sputnik Planitia margins
  const boulderGeoA = track(buildRealisticPlutoRockGeo(1.35, 1.05, 4.2, 3));
  const boulderGeoB = track(buildRealisticPlutoRockGeo(1.15, 0.85, 9.7, 2));
  const isClearPlutoSpot = (rx: number, rz: number): boolean => {
    // Keep arrival zone, alien poker table (0, -4.5), return rocket (0, 22), and outpost pads completely open!
    if (Math.hypot(rx, rz + 4.5) < 7.8) return false;
    if (Math.hypot(rx, rz - 14) < 7.2) return false;
    if (Math.hypot(rx, rz - 22) < 8.5) return false;
    if (Math.abs(rx) < 6.5 && rz > -10 && rz < 26) return false;
    return true;
  };
  const BOULDER_COUNT = 54;
  const bouldersA = new THREE.InstancedMesh(boulderGeoA, plutoRockMat, BOULDER_COUNT);
  const bouldersB = new THREE.InstancedMesh(boulderGeoB, plutoRockMat, BOULDER_COUNT);
  bouldersA.castShadow = !isSoftwareGl;
  bouldersA.receiveShadow = true;
  bouldersB.castShadow = !isSoftwareGl;
  bouldersB.receiveShadow = true;
  const rDummy = new THREE.Object3D();
  const clusterAnchors: Array<[number, number]> = [];
  for (let i = 0; i < BOULDER_COUNT; i++) {
    const ang = (i * 2.39996) % (Math.PI * 2);
    const dist = 16 + ((i * 11.7) % 66);
    const rx = Math.cos(ang) * dist;
    const rz = Math.sin(ang) * dist - 8;
    if (!isClearPlutoSpot(rx, rz)) {
      rDummy.position.set(0, -20, 0);
      rDummy.scale.setScalar(0.001);
      rDummy.updateMatrix();
      bouldersA.setMatrixAt(i, rDummy.matrix);
      bouldersB.setMatrixAt(i, rDummy.matrix);
      continue;
    }
    const gy = heightAt(rx, rz);
    const sA = 0.55 + ((i * 17) % 11) * 0.14 + (dist > 40 ? 0.65 : 0);
    rDummy.position.set(rx, gy - 0.12 * sA, rz);
    rDummy.rotation.set(((i % 5) - 2) * 0.08, ang * 1.9 + i, ((i % 4) - 1.5) * 0.06);
    rDummy.scale.set(sA * (0.95 + (i % 3) * 0.22), sA * (0.68 + (i % 4) * 0.16), sA * (0.9 + (i % 2) * 0.24));
    rDummy.updateMatrix();
    bouldersA.setMatrixAt(i, rDummy.matrix);
    clusterAnchors.push([rx, rz]);

    // Companion smaller fractured rock right beside the main outcrop for natural geological grouping
    const ox = rx + Math.cos(ang + 1.2) * (sA * 1.45 + 0.6);
    const oz = rz + Math.sin(ang + 1.2) * (sA * 1.45 + 0.6);
    const sB = sA * (0.42 + (i % 3) * 0.14);
    rDummy.position.set(ox, heightAt(ox, oz) - 0.08 * sB, oz);
    rDummy.rotation.set((i % 3) * 0.14, ang * 3.1, ((i % 5) - 2) * 0.1);
    rDummy.scale.set(sB * 1.15, sB * 0.72, sB * 0.92);
    rDummy.updateMatrix();
    bouldersB.setMatrixAt(i, rDummy.matrix);
  }
  bouldersA.instanceMatrix.needsUpdate = true;
  bouldersB.instanceMatrix.needsUpdate = true;
  bouldersA.computeBoundingSphere();
  bouldersB.computeBoundingSphere();
  scene.add(bouldersA, bouldersB);

  // Fine scree pebbles & angular frost-dusted shards orbiting each outcrop base
  const screeGeo = track(buildRealisticPlutoRockGeo(0.28, 0.18, 17.3, 1));
  const SCREE_COUNT = 160;
  const screeMesh = new THREE.InstancedMesh(screeGeo, plutoRockMat, SCREE_COUNT);
  screeMesh.receiveShadow = true;
  for (let i = 0; i < SCREE_COUNT; i++) {
    const anchor = clusterAnchors[i % Math.max(1, clusterAnchors.length)] ?? [24, -18];
    const sa = i * 2.39996 + 0.7;
    const sr = 1.2 + ((i * 1.73) % 4.6);
    const sx = anchor[0] + Math.cos(sa) * sr;
    const sz = anchor[1] + Math.sin(sa) * sr;
    if (!isClearPlutoSpot(sx, sz)) {
      rDummy.position.set(0, -20, 0);
      rDummy.scale.setScalar(0.001);
    } else {
      const ss = 0.45 + (i % 6) * 0.22;
      rDummy.position.set(sx, heightAt(sx, sz) - 0.02, sz);
      rDummy.rotation.set(i * 0.4, sa, i * 0.25);
      rDummy.scale.set(ss * 1.25, ss * 0.65, ss * 0.95);
    }
    rDummy.updateMatrix();
    screeMesh.setMatrixAt(i, rDummy.matrix);
  }
  screeMesh.instanceMatrix.needsUpdate = true;
  screeMesh.computeBoundingSphere();
  scene.add(screeMesh);

  // Vast luminous pale creamy ivory-peach Sputnik Planitia heart plain with subtle polygonal nitrogen convection cells
  const spCv = document.createElement('canvas');
  spCv.width = 512;
  spCv.height = 512;
  const sctx = spCv.getContext('2d')!;
  const spGrad = sctx.createRadialGradient(262, 248, 26, 256, 256, 256);
  spGrad.addColorStop(0, 'rgba(246, 228, 208, 0.96)');
  spGrad.addColorStop(0.42, 'rgba(232, 205, 178, 0.88)');
  spGrad.addColorStop(0.72, 'rgba(182, 144, 114, 0.52)');
  spGrad.addColorStop(0.9, 'rgba(72, 46, 34, 0.22)');
  spGrad.addColorStop(1, 'rgba(54, 34, 24, 0)');
  sctx.fillStyle = spGrad;
  sctx.fillRect(0, 0, 512, 512);
  // Subtle nitrogen-ice convection polygons characteristic of Tombaugh Regio / Sputnik Planitia
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const cx = 66 + col * 48 + (row % 2 === 0 ? 0 : 24) + Math.sin(row * 3.1 + col * 2.7) * 6;
      const cy = 66 + row * 48 + Math.cos(row * 2.3 + col * 4.1) * 6;
      const d = Math.hypot(cx - 256, cy - 256);
      if (d > 210) continue;
      const rad = 22 + ((row * 7 + col * 5) % 9);
      sctx.strokeStyle = `rgba(176, 138, 108, ${(0.24 * (1 - d / 225)).toFixed(3)})`;
      sctx.lineWidth = 2.0;
      sctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const ang = (s / 6) * Math.PI * 2 + 0.35;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (s === 0) sctx.moveTo(px, py);
        else sctx.lineTo(px, py);
      }
      sctx.closePath();
      sctx.stroke();
    }
  }
  const spTex = track(new THREE.CanvasTexture(spCv));
  spTex.colorSpace = THREE.SRGBColorSpace;
  spTex.anisotropy = maxAnisotropy;
  const plainGeo = track(new THREE.PlaneGeometry(162, 152));
  plainGeo.rotateX(-Math.PI / 2);
  const plainMat = track(
    new THREE.MeshPhysicalMaterial({
      map: spTex,
      roughness: 0.32,
      metalness: 0.06,
      clearcoat: 0.45,
      clearcoatRoughness: 0.24,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  const nitrogenPlain = new THREE.Mesh(plainGeo, plainMat);
  nitrogenPlain.position.set(14, 0.06, -16);
  nitrogenPlain.receiveShadow = true;
  scene.add(nitrogenPlain);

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

    const thighGeo = track(new THREE.CapsuleGeometry(0.072, 0.28, 6, 12));
    const calfGeo = track(new THREE.CapsuleGeometry(0.064, 0.3, 6, 12));
    const bootGeo = track(new THREE.CapsuleGeometry(0.062, 0.14, 6, 10));
    bootGeo.rotateX(Math.PI / 2);
    [-0.14, 0.14].forEach((lx) => {
      const thigh = new THREE.Mesh(thighGeo, suitDarkMat);
      thigh.rotation.x = Math.PI * 0.48;
      thigh.position.set(lx, 0.55, 0.24);
      const knee = new THREE.Mesh(track(new THREE.SphereGeometry(0.076, 10, 8)), suitTrimMat);
      knee.position.set(lx, 0.53, 0.43);
      const calf = new THREE.Mesh(calfGeo, suitDarkMat);
      calf.position.set(lx, 0.29, 0.45);
      const boot = new THREE.Mesh(bootGeo, suitTrimMat);
      boot.position.set(lx, 0.065, 0.52);
      root.add(thigh, knee, calf, boot);
    });

    // Articulated Torso leaning slightly toward the table + armored neck collar
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 0.62, 0.02);
    torsoPivot.rotation.x = 0.12;
    const chest = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.18, 0.52, 16)), suitDarkMat);
    chest.scale.set(1.15, 1, 0.78);
    chest.position.y = 0.26;
    const collar = new THREE.Mesh(track(new THREE.TorusGeometry(0.14, 0.028, 8, 18)), suitTrimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.52;
    const chestBadge = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.075, 0)), accentGlowMat);
    chestBadge.position.set(0, 0.34, 0.19);
    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.095, 0.15, 12)), skinMat);
    neck.position.y = 0.56;
    torsoPivot.add(chest, collar, chestBadge, neck);

    // Expressive Sculpted Alien Head with Glossy Eyes, Catchlights & Brows
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.72, 0.04);
    const headBase = new THREE.Mesh(track(new THREE.SphereGeometry(0.21, 18, 14)), skinMat);
    headBase.scale.set(0.92, 1.16, 1.02);
    const craniumTop = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 18, 14)), skinMat);
    craniumTop.position.set(0, 0.12, -0.03);
    craniumTop.scale.set(1.12, 0.88, 1.08);
    const mouth = new THREE.Mesh(track(new THREE.TorusGeometry(0.048, 0.011, 6, 12, Math.PI)), alienEyeBlackMat);
    mouth.rotation.x = Math.PI;
    mouth.position.set(0, -0.095, 0.19);
    const glintMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
    headPivot.add(headBase, craniumTop, mouth);

    if (cfg.trait === 'triEye') {
      // Three bright amber eyes with catchlights + dorsal fin crest
      [-0.095, 0, 0.095].forEach((ex, eIdx) => {
        const ey = eIdx === 1 ? 0.08 : 0.02;
        const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.046, 12, 10)), alienEyeAmberMat);
        eye.position.set(ex, ey, 0.195);
        const pupil = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 8, 8)), alienEyeBlackMat);
        pupil.position.set(ex, ey, 0.225);
        const gl = new THREE.Mesh(track(new THREE.SphereGeometry(0.009, 6, 6)), glintMat);
        gl.position.set(ex + 0.012, ey + 0.014, 0.236);
        headPivot.add(eye, pupil, gl);
      });
      const crest = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.18, 0.28)), accentGlowMat);
      crest.position.set(0, 0.28, -0.02);
      headPivot.add(crest);
    } else {
      // Classic large glossy almond eyes with bright specular catchlights
      [-0.085, 0.085].forEach((ex) => {
        const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 16, 12)), alienEyeBlackMat);
        eye.scale.set(0.85, 1.25, 0.65);
        eye.rotation.z = ex < 0 ? -0.25 : 0.25;
        eye.position.set(ex, 0.03, 0.185);
        const gl = new THREE.Mesh(track(new THREE.SphereGeometry(0.014, 6, 6)), glintMat);
        gl.position.set(ex + 0.018, 0.056, 0.222);
        headPivot.add(eye, gl);
      });
      if (cfg.trait === 'antennae') {
        [-0.09, 0.09].forEach((axOff) => {
          const stalk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.018, 0.22, 8)), skinMat);
          stalk.position.set(axOff, 0.34, 0);
          stalk.rotation.z = axOff < 0 ? 0.26 : -0.26;
          const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 10, 8)), accentGlowMat);
          bulb.position.set(axOff * 1.45, 0.45, 0);
          headPivot.add(stalk, bulb);
        });
      } else if (cfg.trait === 'tentacles') {
        [-0.2, 0.2].forEach((txOff) => {
          const earT = new THREE.Mesh(track(new THREE.ConeGeometry(0.055, 0.26, 8)), skinMat);
          earT.position.set(txOff, 0.06, -0.02);
          earT.rotation.z = txOff < 0 ? 1.15 : -1.15;
          headPivot.add(earT);
        });
        const monocle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 14)), accentGlowMat);
        monocle.rotation.x = Math.PI * 0.5;
        monocle.position.set(0.085, 0.03, 0.225);
        headPivot.add(monocle);
      } else {
        const dome = new THREE.Mesh(
          track(new THREE.SphereGeometry(0.32, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.68)),
          helmetGlassMat
        );
        dome.position.set(0, 0.06, 0);
        headPivot.add(dome);
      }
    }
    torsoPivot.add(headPivot);

    // Helper for sculpted 3-finger alien hand
    const makeAlienHand = (px: number, py: number, pz: number) => {
      const hg = new THREE.Group();
      hg.position.set(px, py, pz);
      const palm = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 10, 8)), skinMat);
      hg.add(palm);
      [-0.025, 0, 0.025].forEach((fx) => {
        const fg = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.011, 0.045, 4, 6)), skinMat);
        fg.position.set(fx, 0.01, 0.048);
        fg.rotation.x = Math.PI * 0.42;
        hg.add(fg);
      });
      return hg;
    };

    // Left Arm resting toward table edge / chip stack
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.27, 0.44, 0.04);
    const lUpper = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.052, 0.24, 6, 10)), suitDarkMat);
    lUpper.rotation.x = -0.65;
    lUpper.position.set(-0.04, -0.1, 0.14);
    const lFore = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.048, 0.22, 6, 10)), skinMat);
    lFore.rotation.x = -1.25;
    lFore.position.set(0.02, -0.22, 0.34);
    leftArmPivot.add(lUpper, lFore, makeAlienHand(0.03, -0.26, 0.46));
    torsoPivot.add(leftArmPivot);

    // Right Arm holding 3 Fanned Playing Cards toward their eyes!
    const cardArmPivot = new THREE.Group();
    cardArmPivot.position.set(0.27, 0.44, 0.04);
    const rUpper = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.052, 0.24, 6, 10)), suitDarkMat);
    rUpper.rotation.x = -0.78;
    rUpper.position.set(0.04, -0.08, 0.14);
    const rFore = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.048, 0.24, 6, 10)), skinMat);
    rFore.rotation.x = -0.95;
    rFore.position.set(-0.04, 0.02, 0.32);
    cardArmPivot.add(rUpper, rFore, makeAlienHand(-0.1, 0.07, 0.42));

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
