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
    sun.shadow.mapSize.set(2048, 2048);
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

  // Rugged, heavily undulating 360-degree Martian terrain + towering sculpted Olympus Mons at (0, -38)
  const heightAt = (x: number, z: number): number => {
    const dxOm = x;
    const dzOm = z + 38;
    const olympusDist = Math.hypot(dxOm, dzOm);
    const omAngle = Math.atan2(dzOm, dxOm);
    // Keep the southern ski corridor (around angle = +PI/2, x near 0, z > -38) smooth for the skier
    const skiCorridor = Math.exp(-Math.pow(dxOm / 4.2, 2)) * (dzOm > 0 ? 1 : 0);
    const gullyNoise =
      (Math.sin(omAngle * 9.0 + olympusDist * 0.22) * 0.9 +
        Math.cos(omAngle * 14.0 - olympusDist * 0.14) * 0.55) *
      (1 - skiCorridor);
    const olympusMask = olympusDist < 28 ? Math.pow(1 - olympusDist / 28, 1.32) : 0;
    const olympusPeak = olympusMask * (28.0 + gullyNoise * 2.1);

    const dist = Math.hypot(x, z);
    const flatCenter = THREE.MathUtils.smoothstep(dist, 10, 24) * (1 - skiCorridor * 0.75);
    // Dramatic accidented Martian relief: ridges, eroded valleys, stepped escarpments & canyon waves
    const macroRidges =
      Math.sin(x * 0.065 + z * 0.035) * Math.cos(z * 0.072 - x * 0.025) * 3.4 +
      Math.abs(Math.sin(x * 0.095 - z * 0.085)) * 2.6;
    const mesoCrags =
      Math.sin(x * 0.19 + z * 0.14) * 1.15 +
      Math.cos(x * 0.27 - z * 0.23) * 0.75 +
      Math.sin((x + z) * 0.36) * 0.38;
    const terrainRough = (macroRidges + mesoCrags) * flatCenter;

    // Sweeping outer Martian crater-basin ridges replacing the removed artificial horizon rock ring
    const outerRim = THREE.MathUtils.smoothstep(dist, 42, 165);
    const ang = Math.atan2(z, x);
    const canyonWall =
      outerRim *
      (14.5 +
        Math.sin(ang * 5.0 + 0.4) * 6.8 +
        Math.cos(ang * 8.0 - 0.8) * 4.4 +
        Math.sin(ang * 13.0 + dist * 0.04) * 2.6);
    return terrainRough + olympusPeak + canyonWall;
  };

  build360TerrainMesh({
    scene,
    track,
    theme: 'mars',
    heightAt,
    lowColor: 0x562f21,
    midColor: 0xc25d33,
    highColor: 0xe8925d,
    maxAnisotropy,
    isSoftwareGl,
    roughness: 0.94,
    metalness: 0.04,
    normalScale: 2.15,
    size: 440,
  });

  // Towering Olympus Mons Shield Volcano at (0, -38) — clean organic peak rising above a localized sunset sea of clouds
  const omGroup = new THREE.Group();
  omGroup.position.set(0, 0, -38);
  const basaltDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x4b2a1f, roughness: 0.95, metalness: 0.04 }));

  // Soft billowing annular sunset sea-of-clouds texture (strictly hugging the mountain flanks, fading out smoothly)
  const makeSeaCloudTex = (seed: number, warmColor: string, coolColor: string, innerFade: number) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, 512, 512);
    const cx = 256;
    const cy = 256;
    const rng = (n: number) => {
      const s = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };

    // Base continuous cloud band
    const baseGrad = g.createRadialGradient(cx, cy, 48, cx, cy, 248);
    baseGrad.addColorStop(0.0, 'rgba(245,214,196,0.0)');
    baseGrad.addColorStop(Math.max(0.08, innerFade - 0.06), 'rgba(245,214,196,0.0)');
    baseGrad.addColorStop(innerFade + 0.14, warmColor);
    baseGrad.addColorStop(0.62, coolColor);
    baseGrad.addColorStop(0.84, 'rgba(182,172,184,0.34)');
    baseGrad.addColorStop(1.0, 'rgba(182,172,184,0.0)');
    g.fillStyle = baseGrad;
    g.beginPath();
    g.arc(cx, cy, 250, 0, Math.PI * 2);
    g.fill();

    // Layered billowing puffs tinted warm peach-ivory on the sun side and cool slate-blue on the shadow side
    for (let i = 0; i < 165; i++) {
      const ang = rng(i * 3.1) * Math.PI * 2;
      const dist = 76 + rng(i * 5.7) * 140;
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist;
      const rad = 22 + rng(i * 8.3) * 44;
      const sunDot = Math.cos(ang + 0.85);
      const pg = g.createRadialGradient(px, py, 2, px, py, rad);
      if (sunDot > 0.15) {
        pg.addColorStop(0, `rgba(255, 224, 200, ${0.26 + rng(i * 11.2) * 0.18})`);
        pg.addColorStop(0.58, 'rgba(232, 186, 166, 0.14)');
      } else {
        pg.addColorStop(0, `rgba(156, 162, 186, ${0.22 + rng(i * 11.2) * 0.18})`);
        pg.addColorStop(0.58, 'rgba(184, 170, 178, 0.12)');
      }
      pg.addColorStop(1, 'rgba(220, 195, 188, 0)');
      g.fillStyle = pg;
      g.beginPath();
      g.arc(px, py, rad, 0, Math.PI * 2);
      g.fill();
    }

    // Punch a clean soft inner opening so the cloud sea hugs the mountain slopes without cutting through the peak
    g.globalCompositeOperation = 'destination-out';
    const holeGrad = g.createRadialGradient(cx, cy, 42, cx, cy, 256 * innerFade + 42);
    holeGrad.addColorStop(0.0, 'rgba(0,0,0,1)');
    holeGrad.addColorStop(0.68, 'rgba(0,0,0,0.94)');
    holeGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
    g.fillStyle = holeGrad;
    g.beginPath();
    g.arc(cx, cy, 256 * innerFade + 44, 0, Math.PI * 2);
    g.fill();

    // Soft outer fade so the cloud sea stays strictly localized around the mountain
    const outerFade = g.createRadialGradient(cx, cy, 175, cx, cy, 256);
    outerFade.addColorStop(0.0, 'rgba(0,0,0,0)');
    outerFade.addColorStop(0.55, 'rgba(0,0,0,0.22)');
    outerFade.addColorStop(1.0, 'rgba(0,0,0,1)');
    g.fillStyle = outerFade;
    g.fillRect(0, 0, 512, 512);
    g.globalCompositeOperation = 'source-over';

    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const seaLowerTex = makeSeaCloudTex(1.7, 'rgba(228,184,166,0.72)', 'rgba(154,158,182,0.58)', 0.24);
  const seaMainTex = makeSeaCloudTex(4.3, 'rgba(255,222,198,0.88)', 'rgba(176,174,194,0.74)', 0.29);
  const seaUpperTex = makeSeaCloudTex(7.9, 'rgba(255,232,212,0.68)', 'rgba(196,192,208,0.52)', 0.34);

  const seaLower = new THREE.Mesh(
    track(new THREE.PlaneGeometry(68, 68)),
    track(new THREE.MeshBasicMaterial({ map: seaLowerTex, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide }))
  );
  seaLower.rotation.x = -Math.PI / 2;
  seaLower.position.y = 9.4;

  const seaMain = new THREE.Mesh(
    track(new THREE.PlaneGeometry(60, 60)),
    track(new THREE.MeshBasicMaterial({ map: seaMainTex, transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide }))
  );
  seaMain.rotation.x = -Math.PI / 2;
  seaMain.position.y = 10.45;

  const seaUpper = new THREE.Mesh(
    track(new THREE.PlaneGeometry(50, 50)),
    track(new THREE.MeshBasicMaterial({ map: seaUpperTex, transparent: true, opacity: 0.56, depthWrite: false, side: THREE.DoubleSide }))
  );
  seaUpper.rotation.x = -Math.PI / 2;
  seaUpper.position.y = 11.25;

  omGroup.add(seaLower, seaMain, seaUpper);

  // Soft volumetric cloud-puff sprites hugging the mountain shoreline for thickness from low viewing angles
  const puffCloudCanvas = document.createElement('canvas');
  puffCloudCanvas.width = 256;
  puffCloudCanvas.height = 160;
  const pCtx = puffCloudCanvas.getContext('2d')!;
  const puffGrad = pCtx.createRadialGradient(128, 86, 12, 128, 86, 118);
  puffGrad.addColorStop(0.0, 'rgba(255, 232, 214, 0.78)');
  puffGrad.addColorStop(0.45, 'rgba(226, 192, 182, 0.42)');
  puffGrad.addColorStop(0.78, 'rgba(164, 166, 188, 0.16)');
  puffGrad.addColorStop(1.0, 'rgba(164, 166, 188, 0.0)');
  pCtx.fillStyle = puffGrad;
  pCtx.beginPath();
  pCtx.ellipse(128, 86, 120, 68, 0, 0, Math.PI * 2);
  pCtx.fill();
  const puffCloudTex = track(new THREE.CanvasTexture(puffCloudCanvas));
  puffCloudTex.colorSpace = THREE.SRGBColorSpace;

  const cloudSprites: { sprite: THREE.Sprite; baseAngle: number; radius: number; baseY: number; phase: number }[] = [];
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2 + (i % 3) * 0.05;
    const r = 11.8 + ((i * 7) % 10) * 0.68;
    const by = 9.2 + ((i * 5) % 9) * 0.29;
    const sunLit = Math.cos(a + 0.85) > 0.05;
    const mat = track(
      new THREE.SpriteMaterial({
        map: puffCloudTex,
        color: sunLit ? 0xffe4d1 : 0xc0c5da,
        transparent: true,
        opacity: sunLit ? 0.56 : 0.44,
        depthWrite: false,
      })
    );
    const sp = new THREE.Sprite(mat);
    const w = 13 + (i % 4) * 3.8;
    sp.scale.set(w, w * 0.46, 1);
    sp.position.set(Math.cos(a) * r, by, Math.sin(a) * r);
    omGroup.add(sp);
    cloudSprites.push({ sprite: sp, baseAngle: a, radius: r, baseY: by, phase: i * 0.71 });
  }

  scene.add(omGroup);

  // Shared soft radial contact shadow texture for grounded characters, buildings & rover
  const contactCanvas = document.createElement('canvas');
  contactCanvas.width = 128;
  contactCanvas.height = 128;
  const shCtx = contactCanvas.getContext('2d')!;
  const shGrad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(20, 8, 4, 0.56)');
  shGrad.addColorStop(0.55, 'rgba(20, 8, 4, 0.24)');
  shGrad.addColorStop(1, 'rgba(20, 8, 4, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactTex = track(new THREE.CanvasTexture(contactCanvas));
  const contactMat = track(
    new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: 0.72 })
  );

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

  // =========================================================================
  // DISTANT MINIATURE SKI RESORT BUILDINGS AT THE FOOT OF OLYMPUS MONS
  // Scaled down (~0.45x) and tucked deeper toward the slope apron for grander scale!
  // =========================================================================
  const woodWallMat = track(new THREE.MeshStandardMaterial({ color: 0x7c4a28, roughness: 0.84 }));
  const timberDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2212, roughness: 0.9 }));
  const roofSnowMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 }));
  const warmWinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.68, roughness: 0.25 })
  );
  const boothAccentMat = track(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.48 }));
  const metalLiftMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.35 }));
  const slalomRedMat = track(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 }));
  const slalomBlueMat = track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 }));
  const clerkSkinMat = track(new THREE.MeshStandardMaterial({ color: 0xeab892, roughness: 0.56 }));
  const clerkJacketMat = track(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.65 }));
  const clerkHairMat = track(new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.78 }));

  const makeSkiSignTex = (title: string, sub: string, bg: string, border: string) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const x = c.getContext('2d')!;
    x.fillStyle = bg;
    x.fillRect(0, 0, 256, 96);
    x.strokeStyle = border;
    x.lineWidth = 6;
    x.strokeRect(4, 4, 248, 88);
    x.fillStyle = '#fff7ed';
    x.font = 'bold 26px system-ui, sans-serif';
    x.textAlign = 'center';
    x.fillText(title, 128, 42);
    x.fillStyle = '#fdba74';
    x.font = 'bold 17px system-ui, sans-serif';
    x.fillText(sub, 128, 72);
    const t = track(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAnisotropy;
    return t;
  };

  // 1) Compact Distant Ticket Booth ("GUICHET SKI · FORFAITS") on East foot of slope
  const tbScale = 0.44;
  const tbX = 3.8;
  const tbZ = -20.6;
  const ticketBooth = new THREE.Group();
  ticketBooth.position.set(tbX, heightAt(tbX, tbZ) - 0.08, tbZ);
  ticketBooth.rotation.y = -0.35;
  ticketBooth.scale.setScalar(tbScale);
  const tbShadow = new THREE.Mesh(track(new THREE.PlaneGeometry(4.2, 3.8)), contactMat);
  tbShadow.rotation.x = -Math.PI / 2;
  tbShadow.position.y = 0.08;
  const tbBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 2.35, 2.2)), woodWallMat);
  tbBody.position.y = 1.18;
  tbBody.castShadow = true;
  tbBody.receiveShadow = true;
  const tbBase = new THREE.Mesh(track(new THREE.BoxGeometry(2.85, 0.32, 2.45)), timberDarkMat);
  tbBase.position.y = 0.16;
  const tbRoof = new THREE.Mesh(track(new THREE.ConeGeometry(2.35, 1.15, 4)), roofSnowMat);
  tbRoof.rotation.y = Math.PI / 4;
  tbRoof.position.y = 2.88;
  const tbWindow = new THREE.Mesh(track(new THREE.BoxGeometry(1.55, 0.95, 0.08)), warmWinMat);
  tbWindow.position.set(0, 1.48, 1.12);
  // Detailed articulated clerk behind glass (torso, collar, sculpted head, brows, hair, visor cap, hands on counter)
  const clerkGrp = new THREE.Group();
  clerkGrp.position.set(0, 0.95, 0.96);
  const clerkTorso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.28, 0.46, 12)), clerkJacketMat);
  clerkTorso.position.y = 0.24;
  const clerkNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.09, 0.12, 10)), clerkSkinMat);
  clerkNeck.position.y = 0.5;
  const clerkHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 14, 12)), clerkSkinMat);
  clerkHead.scale.set(0.92, 1.06, 0.96);
  clerkHead.position.y = 0.66;
  const clerkHair = new THREE.Mesh(track(new THREE.SphereGeometry(0.165, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)), clerkHairMat);
  clerkHair.position.set(0, 0.68, -0.02);
  const clerkCapCrown = new THREE.Mesh(track(new THREE.CylinderGeometry(0.165, 0.175, 0.1, 14)), boothAccentMat);
  clerkCapCrown.position.y = 0.78;
  const clerkCapBrim = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.025, 0.16)), boothAccentMat);
  clerkCapBrim.position.set(0, 0.75, 0.14);
  const clerkHandGeo = track(new THREE.SphereGeometry(0.055, 8, 8));
  [-0.22, 0.22].forEach((hx) => {
    const ch = new THREE.Mesh(clerkHandGeo, clerkSkinMat);
    ch.position.set(hx, 0.1, 0.22);
    clerkGrp.add(ch);
  });
  clerkGrp.add(clerkTorso, clerkNeck, clerkHead, clerkHair, clerkCapCrown, clerkCapBrim);
  const tbCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.14, 0.55)), timberDarkMat);
  tbCounter.position.set(0, 1.0, 1.32);
  const tbSignTex = makeSkiSignTex('GUICHET SKI', 'OLYMPUS · FORFAITS', '#1e293b', '#f97316');
  const tbSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.3, 0.72)),
    track(new THREE.MeshStandardMaterial({ map: tbSignTex, emissiveMap: tbSignTex, emissive: 0xffffff, emissiveIntensity: 0.42 }))
  );
  tbSign.position.set(0, 2.38, 1.16);
  const tbGlow = new THREE.PointLight(0xfbbf24, 2.2, 6);
  tbGlow.position.set(0, 1.6, 1.8);
  ticketBooth.add(tbShadow, tbBase, tbBody, tbRoof, tbWindow, clerkGrp, tbCounter, tbSign, tbGlow);
  scene.add(ticketBooth);

  // 2) Compact Distant Alpine Ski Chalet / Refuge ("REFUGE MARS") on West foot of slope
  const chScale = 0.46;
  const chX = -3.9;
  const chZ = -19.8;
  const chalet = new THREE.Group();
  chalet.position.set(chX, heightAt(chX, chZ) - 0.1, chZ);
  chalet.rotation.y = 0.38;
  chalet.scale.setScalar(chScale);
  const chShadow = new THREE.Mesh(track(new THREE.PlaneGeometry(6.2, 5.2)), contactMat);
  chShadow.rotation.x = -Math.PI / 2;
  chShadow.position.y = 0.08;
  const chDeck = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.35, 3.8)), timberDarkMat);
  chDeck.position.y = 0.18;
  const chBody = new THREE.Mesh(track(new THREE.BoxGeometry(3.9, 2.6, 3.1)), woodWallMat);
  chBody.position.y = 1.62;
  chBody.castShadow = true;
  const chRoofL = new THREE.Mesh(track(new THREE.BoxGeometry(2.65, 0.24, 3.85)), roofSnowMat);
  chRoofL.position.set(-1.1, 3.25, 0);
  chRoofL.rotation.z = 0.48;
  const chRoofR = new THREE.Mesh(track(new THREE.BoxGeometry(2.65, 0.24, 3.85)), roofSnowMat);
  chRoofR.position.set(1.1, 3.25, 0);
  chRoofR.rotation.z = -0.48;
  const chChimney = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 1.5, 0.45)), basaltDarkMat);
  chChimney.position.set(-1.05, 3.65, -0.6);
  const chDoor = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 1.55, 0.1)), boothAccentMat);
  chDoor.position.set(0, 1.12, 1.58);
  [-1.18, 1.18].forEach((wx) => {
    const win = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.82, 0.08)), warmWinMat);
    win.position.set(wx, 1.65, 1.58);
    chalet.add(win);
  });
  const chSignTex = makeSkiSignTex('REFUGE MARS', 'LOCATION · CHAUD', '#3f2414', '#fbbf24');
  const chSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.6, 0.72)),
    track(new THREE.MeshStandardMaterial({ map: chSignTex, emissiveMap: chSignTex, emissive: 0xffffff, emissiveIntensity: 0.36 }))
  );
  chSign.position.set(0, 2.58, 1.62);
  const rackRail = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.08, 0.08)), timberDarkMat);
  rackRail.position.set(2.35, 0.95, 0.5);
  chalet.add(rackRail);
  [slalomRedMat, slalomBlueMat, boothAccentMat].forEach((sm, si) => {
    const ski = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 1.55, 0.04)), sm);
    ski.position.set(1.95 + si * 0.36, 0.82, 0.55);
    ski.rotation.x = -0.18;
    chalet.add(ski);
  });
  chalet.add(chShadow, chDeck, chBody, chRoofL, chRoofR, chChimney, chDoor, chSign);
  scene.add(chalet);

  // 3) Compact Distant Ski-Lift Starter Pylon & Slalom Poles climbing Olympus Mons
  const pylonBase = new THREE.Group();
  pylonBase.position.set(-2.1, heightAt(-2.1, -22.8), -22.8);
  pylonBase.scale.setScalar(0.54);
  const pMast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.24, 5.2, 10)), metalLiftMat);
  pMast.position.y = 2.6;
  const pCross = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.22, 0.28)), metalLiftMat);
  pCross.position.y = 5.05;
  const pWheelGeo = track(new THREE.TorusGeometry(0.45, 0.07, 6, 16));
  [-1.15, 1.15].forEach((wx) => {
    const wh = new THREE.Mesh(pWheelGeo, boothAccentMat);
    wh.rotation.y = Math.PI / 2;
    wh.position.set(wx, 4.95, 0);
    pylonBase.add(wh);
  });
  pylonBase.add(pMast, pCross);
  scene.add(pylonBase);

  const poleGeo = track(new THREE.CylinderGeometry(0.028, 0.032, 1.35, 6));
  for (let pi = 0; pi < 5; pi++) {
    const pz = -33.5 + pi * 2.8;
    const leftX = -2.2 + Math.sin(pi) * 0.55;
    const rightX = 2.4 + Math.sin(pi) * 0.55;
    const pL = new THREE.Mesh(poleGeo, pi % 2 === 0 ? slalomRedMat : slalomBlueMat);
    pL.position.set(leftX, heightAt(leftX, pz) + 0.65, pz);
    const pR = new THREE.Mesh(poleGeo, pi % 2 === 0 ? slalomBlueMat : slalomRedMat);
    pR.position.set(rightX, heightAt(rightX, pz) + 0.65, pz);
    scene.add(pL, pR);
  }

  // =========================================================================
  // HIGH-DETAIL PERSEVERANCE ROVER & INGENUITY HELICOPTER (SE Corner) + MRO ORBITER
  // =========================================================================
  const roverGroup = new THREE.Group();
  const rovX = 20.5;
  const rovZ = 16.5;
  roverGroup.position.set(rovX, heightAt(rovX, rovZ), rovZ);
  roverGroup.rotation.y = -0.68;

  // Procedural top-deck thermal/JPL panel texture for Perseverance
  const deckCanvas = document.createElement('canvas');
  deckCanvas.width = 256;
  deckCanvas.height = 256;
  const dctx = deckCanvas.getContext('2d')!;
  dctx.fillStyle = '#e5e9ee';
  dctx.fillRect(0, 0, 256, 256);
  dctx.strokeStyle = '#94a3b8';
  dctx.lineWidth = 4;
  for (let g = 32; g < 256; g += 64) {
    dctx.beginPath();
    dctx.moveTo(g, 0);
    dctx.lineTo(g, 256);
    dctx.moveTo(0, g);
    dctx.lineTo(256, g);
    dctx.stroke();
  }
  dctx.fillStyle = '#1e293b';
  dctx.fillRect(28, 36, 74, 52);
  dctx.fillRect(142, 42, 86, 42);
  dctx.fillStyle = '#d49b2a';
  dctx.fillRect(36, 170, 68, 44);
  dctx.fillStyle = '#0f172a';
  dctx.font = 'bold 20px monospace';
  dctx.fillText('MARS 2020', 22, 138);
  dctx.fillStyle = '#b91c1c';
  dctx.fillRect(156, 118, 68, 22);
  dctx.fillStyle = '#f8fafc';
  dctx.font = 'bold 14px sans-serif';
  dctx.fillText('JPL/NASA', 160, 134);
  const deckTex = track(new THREE.CanvasTexture(deckCanvas));
  deckTex.colorSpace = THREE.SRGBColorSpace;
  deckTex.anisotropy = maxAnisotropy;

  // Procedural solar photovoltaic cell texture for Ingenuity & MRO
  const solarCanvas = document.createElement('canvas');
  solarCanvas.width = 128;
  solarCanvas.height = 128;
  const sctx = solarCanvas.getContext('2d')!;
  sctx.fillStyle = '#0c2d6b';
  sctx.fillRect(0, 0, 128, 128);
  sctx.strokeStyle = '#38bdf8';
  sctx.lineWidth = 2;
  for (let i = 0; i <= 128; i += 16) {
    sctx.beginPath();
    sctx.moveTo(i, 0);
    sctx.lineTo(i, 128);
    sctx.moveTo(0, i);
    sctx.lineTo(128, i);
    sctx.stroke();
  }
  const solarTex = track(new THREE.CanvasTexture(solarCanvas));
  solarTex.colorSpace = THREE.SRGBColorSpace;
  solarTex.anisotropy = maxAnisotropy;

  const rWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xeef2f6, roughness: 0.36, metalness: 0.22 }));
  const rDeckMat = track(new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.38, metalness: 0.26 }));
  const rGoldMat = track(new THREE.MeshStandardMaterial({ color: 0xd49b2a, roughness: 0.24, metalness: 0.9 }));
  const rCopperMat = track(new THREE.MeshStandardMaterial({ color: 0xb86d3b, roughness: 0.32, metalness: 0.82 }));
  const rDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.72 }));
  const rTiMat = track(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.34, metalness: 0.86 }));
  const rWheelMat = track(new THREE.MeshStandardMaterial({ color: 0x161c24, roughness: 0.62, metalness: 0.68 }));
  const rLensMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const rGreenLensMat = track(new THREE.MeshBasicMaterial({ color: 0x34d399 }));
  const rSolarMat = track(
    new THREE.MeshStandardMaterial({ map: solarTex, emissive: 0x075985, emissiveIntensity: 0.16, roughness: 0.18, metalness: 0.74 })
  );

  // Ground contact shadow beneath Perseverance
  const rovShadow = new THREE.Mesh(track(new THREE.PlaneGeometry(4.2, 4.8)), contactMat);
  rovShadow.rotation.x = -Math.PI / 2;
  rovShadow.position.y = 0.04;
  roverGroup.add(rovShadow);

  // Sculpted Warm Electronics Box (WEB) chassis + beveled top deck + gold foil side avionics bays
  const chassis = new THREE.Mesh(track(new THREE.BoxGeometry(2.08, 0.7, 2.7)), rWhiteMat);
  chassis.position.y = 1.04;
  chassis.castShadow = true;
  const bellyPan = new THREE.Mesh(track(new THREE.BoxGeometry(1.88, 0.22, 2.48)), rGoldMat);
  bellyPan.position.y = 0.64;
  const topDeck = new THREE.Mesh(track(new THREE.BoxGeometry(2.26, 0.09, 2.88)), rDeckMat);
  topDeck.position.y = 1.44;
  // Side thermal louver ribs
  const louverGeo = track(new THREE.BoxGeometry(0.06, 0.08, 0.42));
  [-1, 1].forEach((side) => {
    for (let li = 0; li < 4; li++) {
      const lv = new THREE.Mesh(louverGeo, li % 2 === 0 ? rDarkMat : rGoldMat);
      lv.position.set(side * 1.06, 1.08 + (li % 2) * 0.12, -0.75 + li * 0.5);
      roverGroup.add(lv);
    }
  });
  roverGroup.add(chassis, bellyPan, topDeck);

  // Rear angled MMRTG nuclear generator with 8 radial cooling fins & twin support trusses
  const rtgGrp = new THREE.Group();
  rtgGrp.position.set(0, 1.48, -1.78);
  rtgGrp.rotation.x = Math.PI * 0.34;
  const rtgCore = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.32, 1.24, 12)), rDarkMat);
  const rtgCapT = new THREE.Mesh(track(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 12)), rGoldMat);
  rtgCapT.position.y = 0.65;
  const rtgCapB = new THREE.Mesh(track(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 12)), rCopperMat);
  rtgCapB.position.y = -0.62;
  const finGeo = track(new THREE.BoxGeometry(0.035, 1.08, 0.22));
  for (let fi = 0; fi < 8; fi++) {
    const fin = new THREE.Mesh(finGeo, rWhiteMat);
    const fa = (fi / 8) * Math.PI * 2;
    fin.position.set(Math.cos(fa) * 0.34, 0, Math.sin(fa) * 0.34);
    fin.rotation.y = -fa + Math.PI / 2;
    rtgGrp.add(fin);
  }
  rtgGrp.add(rtgCore, rtgCapT, rtgCapB);
  roverGroup.add(rtgGrp);
  [-0.55, 0.55].forEach((tx) => {
    const truss = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 0.85, 6)), rTiMat);
    truss.position.set(tx * 0.72, 1.28, -1.48);
    truss.rotation.x = 0.62;
    truss.rotation.z = tx > 0 ? 0.35 : -0.35;
    roverGroup.add(truss);
  });

  // 6 Realistic Hollow Spoked Aluminum-Titanium Wheels with Raised Grouser Treads & Rocker-Bogie Suspension
  const rimGeo = track(new THREE.TorusGeometry(0.28, 0.09, 10, 20));
  rimGeo.rotateY(Math.PI / 2);
  const wheelBandGeo = track(new THREE.CylinderGeometry(0.355, 0.355, 0.3, 18, 1, true));
  wheelBandGeo.rotateZ(Math.PI / 2);
  const hubGeo = track(new THREE.CylinderGeometry(0.09, 0.09, 0.36, 12));
  hubGeo.rotateZ(Math.PI / 2);
  const spokeGeo = track(new THREE.BoxGeometry(0.04, 0.28, 0.05));
  const treadGeo = track(new THREE.BoxGeometry(0.31, 0.025, 0.04));

  const buildDetailedWheel = () => {
    const wg = new THREE.Group();
    const band = new THREE.Mesh(wheelBandGeo, rWheelMat);
    band.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, rDarkMat);
    const hub = new THREE.Mesh(hubGeo, rTiMat);
    wg.add(band, rim, hub);
    for (let si = 0; si < 6; si++) {
      const sp = new THREE.Mesh(spokeGeo, rTiMat);
      const a = (si / 6) * Math.PI * 2;
      sp.position.set(0, Math.cos(a) * 0.14, Math.sin(a) * 0.14);
      sp.rotation.x = a;
      wg.add(sp);
    }
    for (let ti = 0; ti < 12; ti++) {
      const tr = new THREE.Mesh(treadGeo, rTiMat);
      const a = (ti / 12) * Math.PI * 2;
      tr.position.set(0, Math.cos(a) * 0.365, Math.sin(a) * 0.365);
      tr.rotation.x = a;
      wg.add(tr);
    }
    return wg;
  };

  [-1.32, 1.32].forEach((wx) => {
    [-1.22, 0.06, 1.22].forEach((wz) => {
      const wh = buildDetailedWheel();
      wh.position.set(wx, 0.36, wz);
      roverGroup.add(wh);
    });
    // Authentic horizontal rocker-bogie side beams + vertical drop forks
    const sideBeamF = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 1.48, 8)), rWhiteMat);
    sideBeamF.position.set(wx * 0.88, 0.86, 0.6);
    sideBeamF.rotation.x = Math.PI * 0.44;
    const sideBeamR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 1.35, 8)), rWhiteMat);
    sideBeamR.position.set(wx * 0.88, 0.66, -0.58);
    sideBeamR.rotation.x = -Math.PI * 0.48;
    const pivotHub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.095, 0.095, 0.24, 10)), rDarkMat);
    pivotHub.rotation.z = Math.PI / 2;
    pivotHub.position.set(wx * 0.82, 0.96, 0.05);
    const frontFork = new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.038, 0.62, 8)), rTiMat);
    frontFork.position.set(wx * 0.95, 0.62, 1.22);
    const midFork = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, 0.38, 8)), rTiMat);
    midFork.position.set(wx * 0.95, 0.52, 0.06);
    const rearFork = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, 0.42, 8)), rTiMat);
    rearFork.position.set(wx * 0.95, 0.52, -1.22);
    roverGroup.add(sideBeamF, sideBeamR, pivotHub, frontFork, midFork, rearFork);
  });
  // Cross-body differential pivot bar on top deck
  const diffBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.038, 1.95, 8)), rTiMat);
  diffBar.rotation.z = Math.PI / 2;
  diffBar.position.set(0, 1.56, -0.18);
  roverGroup.add(diffBar);

  // Towering Remote Sensing Mast (SuperCam cyclops + Mastcam-Z stereo eyes + MEDA weather booms)
  const mastBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 0.24, 10)), rDarkMat);
  mastBase.position.set(0.45, 1.58, 0.86);
  const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.1, 1.48, 12)), rWhiteMat);
  mast.position.set(0.45, 2.3, 0.86);
  // MEDA wind sensor lateral booms
  const medaL = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.055, 0.07)), rGoldMat);
  medaL.position.set(0.18, 2.1, 0.9);
  const medaR = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.045, 0.06)), rTiMat);
  medaR.position.set(0.66, 2.26, 0.92);
  // SuperCam / Mastcam-Z sculpted turret head
  const mastHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.36, 0.44)), rWhiteMat);
  mastHead.position.set(0.45, 3.04, 0.92);
  const mastCrown = new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.06, 0.48)), rDarkMat);
  mastCrown.position.set(0.45, 3.24, 0.92);
  const superCamBaffle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.115, 0.13, 0.16, 14)), rDarkMat);
  superCamBaffle.rotation.x = Math.PI / 2;
  superCamBaffle.position.set(0.45, 3.05, 1.18);
  const superCamEye = new THREE.Mesh(track(new THREE.CircleGeometry(0.088, 16)), rLensMat);
  superCamEye.position.set(0.45, 3.05, 1.265);
  // Stereo Mastcam-Z telephoto eyes under main brow
  [-0.2, 0.2].forEach((mx) => {
    const mzRim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.058, 0.058, 0.12, 10)), rDarkMat);
    mzRim.rotation.x = Math.PI / 2;
    mzRim.position.set(0.45 + mx, 2.86, 1.14);
    const mzLens = new THREE.Mesh(track(new THREE.CircleGeometry(0.042, 12)), mx > 0 ? rGreenLensMat : rLensMat);
    mzLens.position.set(0.45 + mx, 2.86, 1.205);
    roverGroup.add(mzRim, mzLens);
  });
  roverGroup.add(mastBase, mast, medaL, medaR, mastHead, mastCrown, superCamBaffle, superCamEye);

  // Parabolic X-Band High-Gain Dish with feed horn + vertical UHF whip antenna
  const dishGrp = new THREE.Group();
  dishGrp.position.set(-0.62, 1.84, -0.78);
  dishGrp.rotation.x = 0.68;
  const rDish = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.48, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45)),
    rWhiteMat
  );
  const dishHorn = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.048, 0.34, 8)), rGoldMat);
  dishHorn.position.y = 0.25;
  dishGrp.add(rDish, dishHorn);
  const uhfMast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.036, 0.96, 8)), rTiMat);
  uhfMast.position.set(0.72, 1.92, -0.96);
  roverGroup.add(dishGrp, uhfMast);

  // Multi-Jointed 5-Segment Robotic Coring Arm reaching toward stratified basalt rock!
  const armPivot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 10)), rDarkMat);
  armPivot.position.set(-0.38, 1.2, 1.38);
  const armUpper = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.11, 0.88)), rWhiteMat);
  armUpper.position.set(-0.38, 1.26, 1.78);
  armUpper.rotation.x = 0.22;
  const armElbow = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 10, 8)), rGoldMat);
  armElbow.position.set(-0.38, 1.15, 2.18);
  const armFore = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.09, 0.72)), rTiMat);
  armFore.position.set(-0.38, 0.86, 2.38);
  armFore.rotation.x = 0.78;
  const turret = new THREE.Group();
  turret.position.set(-0.38, 0.62, 2.66);
  const tHub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.22, 0.24, 10)), rGoldMat);
  const tDrill = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.012, 0.34, 8)), rTiMat);
  tDrill.position.set(0, -0.22, 0);
  const tOptic = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.14, 0.16)), rDarkMat);
  tOptic.position.set(0.16, 0.02, 0.14);
  const tBlue = new THREE.Mesh(track(new THREE.CircleGeometry(0.045, 10)), rLensMat);
  tBlue.position.set(0.16, 0.02, 0.225);
  turret.add(tHub, tDrill, tOptic, tBlue);
  const sampleRock = new THREE.Mesh(track(createSculptedCragGeometry(0.52, 0.44, 7.1, 2)), basaltDarkMat);
  sampleRock.position.set(-0.38, 0.04, 2.75);
  roverGroup.add(armPivot, armUpper, armElbow, armFore, turret, sampleRock);

  // Authentic Ingenuity Coaxial Scout Helicopter hovering beside Perseverance!
  const heliShadow = new THREE.Mesh(track(new THREE.PlaneGeometry(1.5, 1.5)), contactMat);
  heliShadow.rotation.x = -Math.PI / 2;
  heliShadow.position.set(-3.2, 0.05, 0.9);
  roverGroup.add(heliShadow);

  const heliGroup = new THREE.Group();
  heliGroup.position.set(-3.2, 0.95, 0.9);
  // Gold thermal-insulated rectangular fuselage + underside dual optical cameras
  const heliBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.26, 0.32)), rGoldMat);
  const heliTrim = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.04, 0.34)), rDarkMat);
  heliTrim.position.y = 0.12;
  const navCam = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 8)), rDarkMat);
  navCam.position.set(0.07, -0.14, 0.06);
  const colorCam = new THREE.Mesh(track(new THREE.SphereGeometry(0.03, 8, 8)), rLensMat);
  colorCam.position.set(-0.07, -0.14, 0.08);
  // 4 thin angled carbon-fiber landing legs + flat foot pads
  const legGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 6));
  const footGeo = track(new THREE.CylinderGeometry(0.042, 0.048, 0.022, 8));
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, rDarkMat);
    leg.position.set(lx * 0.24, -0.26, lz * 0.24);
    leg.rotation.z = lx * 0.48;
    leg.rotation.x = -lz * 0.48;
    const pad = new THREE.Mesh(footGeo, rTiMat);
    pad.position.set(lx * 0.36, -0.51, lz * 0.36);
    heliGroup.add(leg, pad);
  });
  // Central carbon rotor mast + swashplate hubs
  const heliMast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.026, 0.032, 0.48, 8)), rDarkMat);
  heliMast.position.y = 0.36;
  const hubBot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.058, 0.058, 0.045, 10)), rTiMat);
  hubBot.position.y = 0.44;
  const hubTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.058, 0.058, 0.045, 10)), rTiMat);
  hubTop.position.y = 0.56;
  // Tapered wide-chord carbon-fiber coaxial rotor blades
  const buildRotorPair = (y: number) => {
    const rg = new THREE.Group();
    rg.position.y = y;
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.08, -0.028);
    bladeShape.lineTo(-0.74, -0.068);
    bladeShape.quadraticCurveTo(-0.82, 0, -0.74, 0.068);
    bladeShape.lineTo(-0.08, 0.028);
    bladeShape.lineTo(0.08, 0.028);
    bladeShape.lineTo(0.74, 0.068);
    bladeShape.quadraticCurveTo(0.82, 0, 0.74, -0.068);
    bladeShape.lineTo(0.08, -0.028);
    bladeShape.closePath();
    const bGeo = track(new THREE.ExtrudeGeometry(bladeShape, { depth: 0.016, bevelEnabled: false }));
    bGeo.rotateX(Math.PI / 2);
    const blade = new THREE.Mesh(bGeo, rDarkMat);
    blade.position.y = 0.008;
    const tipL = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.022, 0.12)), boothAccentMat);
    tipL.position.set(-0.7, 0, 0);
    const tipR = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.022, 0.12)), boothAccentMat);
    tipR.position.set(0.7, 0, 0);
    rg.add(blade, tipL, tipR);
    return rg;
  };
  const rotorBot = buildRotorPair(0.45);
  const rotorTop = buildRotorPair(0.57);
  // Blue photovoltaic solar panel perched cleanly atop mast
  const solarCap = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.028, 0.3)), rSolarMat);
  solarCap.position.y = 0.66;
  const solarFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.64, 0.018, 0.32)), rTiMat);
  solarFrame.position.y = 0.65;
  heliGroup.add(heliBody, heliTrim, navCam, colorCam, heliMast, hubBot, hubTop, rotorBot, rotorTop, solarFrame, solarCap);
  roverGroup.add(heliGroup);

  const roverHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.2, 3.8, 5.4)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  roverHit.position.set(-0.4, 1.7, 0.2);
  roverHit.userData.targetKind = 'marsRover';
  roverGroup.add(roverHit);
  interactiveTargets.push(roverHit);
  scene.add(roverGroup);

  // Mars Reconnaissance Orbiter (MRO) gliding gracefully high in the Martian sky!
  const orbiterGroup = new THREE.Group();
  const orbBus = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 0.95, 1.8, 8)), rGoldMat);
  orbBus.rotation.z = Math.PI / 2;
  const orbDish = new THREE.Mesh(
    track(new THREE.SphereGeometry(1.35, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42)),
    rWhiteMat
  );
  orbDish.position.set(0, 1.2, 0);
  orbDish.rotation.x = Math.PI;
  const orbSolarMat = track(
    new THREE.MeshStandardMaterial({ map: solarTex, emissive: 0x0ea5e9, emissiveIntensity: 0.26, roughness: 0.2, metalness: 0.72, side: THREE.DoubleSide })
  );
  const orbWingGeo = track(new THREE.BoxGeometry(0.08, 1.5, 4.6));
  const orbWingL = new THREE.Mesh(orbWingGeo, orbSolarMat);
  orbWingL.position.set(0, 0, -3.2);
  const orbWingR = new THREE.Mesh(orbWingGeo, orbSolarMat);
  orbWingR.position.set(0, 0, 3.2);
  const orbBlink = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.24, 8, 6)),
    track(new THREE.MeshBasicMaterial({ color: 0x38bdf8, fog: false }))
  );
  orbBlink.position.set(1.05, 0.2, 0);
  orbiterGroup.add(orbBus, orbDish, orbWingL, orbWingR, orbBlink);
  orbiterGroup.scale.setScalar(1.35);
  scene.add(orbiterGroup);

  // =========================================================================
  // SCULPTED ARTICULATED REALISTIC SKIER (Full joints, race parka, bib, poles, bindings, twin-tip skis!)
  // =========================================================================
  const skierRoot = new THREE.Group();
  const skierRig = new THREE.Group();
  skierRoot.add(skierRig);

  // Soft grounding shadow beneath skier
  const skierShadow = new THREE.Mesh(track(new THREE.PlaneGeometry(1.8, 1.8)), contactMat);
  skierShadow.rotation.x = -Math.PI / 2;
  skierShadow.position.y = 0.04;
  skierRoot.add(skierShadow);

  const bibCanvas = document.createElement('canvas');
  bibCanvas.width = 128;
  bibCanvas.height = 128;
  const bbCtx = bibCanvas.getContext('2d')!;
  bbCtx.fillStyle = '#f8fafc';
  bbCtx.fillRect(0, 0, 128, 128);
  bbCtx.fillStyle = '#ea580c';
  bbCtx.fillRect(0, 0, 128, 28);
  bbCtx.fillStyle = '#ffffff';
  bbCtx.font = 'bold 16px sans-serif';
  bbCtx.textAlign = 'center';
  bbCtx.fillText('OLYMPUS', 64, 20);
  bbCtx.fillStyle = '#0f172a';
  bbCtx.font = 'bold 64px sans-serif';
  bbCtx.fillText('42', 64, 96);
  const bibTex = track(new THREE.CanvasTexture(bibCanvas));
  bibTex.colorSpace = THREE.SRGBColorSpace;

  const parkaMat = track(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.48, metalness: 0.08 }));
  const parkaStripeMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.12 }));
  const pantMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.62, metalness: 0.06 }));
  const bootMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.35 }));
  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xeab892, roughness: 0.54 }));
  const hairDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.78 }));
  const skiMat = track(new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.55, roughness: 0.22 }));
  const helmetMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.18 }));
  const goggleLensMat = track(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.28, metalness: 0.92, roughness: 0.08 })
  );
  const gloveMat = track(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55 }));
  const poleShaftMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.24 }));

  // Sculpted Lathe athletic torso (tapered waist -> broad chest -> shoulder yoke)
  const torsoPts = [
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.22, 0.14),
    new THREE.Vector2(0.25, 0.38),
    new THREE.Vector2(0.31, 0.62),
    new THREE.Vector2(0.24, 0.74),
    new THREE.Vector2(0.09, 0.78),
  ];
  const sculptedTorsoGeo = track(new THREE.LatheGeometry(torsoPts, 18));
  sculptedTorsoGeo.scale(1.12, 1, 0.74);

  const pelvis = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.21, 0.2, 14)), pantMat);
  pelvis.scale.set(1.15, 1, 0.78);
  pelvis.position.y = 0.92;
  skierRig.add(pelvis);

  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.98;
  const torsoMesh = new THREE.Mesh(sculptedTorsoGeo, parkaMat);
  torsoMesh.castShadow = true;
  const chestStripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.08, 0.38)), parkaStripeMat);
  chestStripe.position.y = 0.44;
  const bibFront = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.28, 0.3)),
    track(new THREE.MeshStandardMaterial({ map: bibTex, roughness: 0.65 }))
  );
  bibFront.position.set(0, 0.35, 0.21);
  const backpack = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.44, 0.14)), bootMat);
  backpack.position.set(0, 0.4, -0.22);
  torsoGroup.add(torsoMesh, chestStripe, bibFront, backpack);
  skierRig.add(torsoGroup);

  // Realistic Head + Racing Helmet + Mirrored Goggles + Neck Gaiter
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.78, 0.02);
  const gaiter = new THREE.Mesh(track(new THREE.CylinderGeometry(0.115, 0.13, 0.15, 14)), pantMat);
  gaiter.position.y = 0.04;
  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.185, 16, 14)), skinMat);
  head.scale.set(0.92, 1.05, 0.98);
  head.position.y = 0.22;
  const nose = new THREE.Mesh(track(new THREE.ConeGeometry(0.028, 0.072, 6)), skinMat);
  nose.rotation.x = Math.PI * 0.45;
  nose.position.set(0, 0.2, 0.185);
  const helmet = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.218, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    helmetMat
  );
  helmet.scale.set(0.96, 1.02, 1.05);
  helmet.position.set(0, 0.25, -0.01);
  const helmetBack = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.16, 0.14, 14)), hairDarkMat);
  helmetBack.position.set(0, 0.17, -0.07);
  // Curved ski goggle frame + mirrored reflective lens
  const goggleFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.29, 0.105, 0.12)), pantMat);
  goggleFrame.position.set(0, 0.255, 0.145);
  const goggleLens = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.082, 0.04)), goggleLensMat);
  goggleLens.position.set(0, 0.255, 0.2);
  headGroup.add(gaiter, head, nose, helmet, helmetBack, goggleFrame, goggleLens);
  torsoGroup.add(headGroup);

  // Articulated Arms + Elbows + Gloves + Carbon Ski Poles with Baskets
  const buildSkierArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.36, 0.62, 0);
    const deltoid = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 12, 10)), parkaMat);
    const upper = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.068, 0.22, 6, 10)), parkaMat);
    upper.position.y = -0.15;
    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    const forearm = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.058, 0.2, 6, 10)), parkaMat);
    forearm.position.y = -0.14;
    const glove = new THREE.Mesh(track(new THREE.SphereGeometry(0.065, 10, 8)), gloveMat);
    glove.position.set(0, -0.27, 0.02);
    // Carbon ski pole gripped in hand
    const poleGrp = new THREE.Group();
    poleGrp.position.set(0, -0.27, 0.02);
    poleGrp.rotation.x = 0.65;
    const grip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 8)), gloveMat);
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.012, 1.12, 6)), poleShaftMat);
    shaft.position.y = -0.56;
    const basket = new THREE.Mesh(track(new THREE.TorusGeometry(0.055, 0.01, 6, 10)), boothAccentMat);
    basket.rotation.x = Math.PI / 2;
    basket.position.y = -1.04;
    poleGrp.add(grip, shaft, basket);
    elbow.add(forearm, glove, poleGrp);
    shoulder.add(deltoid, upper, elbow);
    torsoGroup.add(shoulder);
    return { shoulder, elbow };
  };
  const armL = buildSkierArm(-1);
  const armR = buildSkierArm(1);

  // Articulated Legs + Knees + Ski Boots + Bindings + Upturned Twin-Tip Carving Skis
  const buildCarvingSki = () => {
    const sg = new THREE.Group();
    const deck = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.032, 1.56)), skiMat);
    deck.position.set(0, 0.018, 0.14);
    const tip = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.028, 0.28)), skiMat);
    tip.position.set(0, 0.075, 0.99);
    tip.rotation.x = -0.46;
    const tail = new THREE.Mesh(track(new THREE.BoxGeometry(0.105, 0.026, 0.18)), parkaStripeMat);
    tail.position.set(0, 0.048, -0.69);
    tail.rotation.x = 0.34;
    const binding = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.06, 0.36)), pantMat);
    binding.position.set(0, 0.05, 0.04);
    sg.add(deck, tip, tail, binding);
    return sg;
  };
  const buildSkierLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.14, 0.88, 0);
    const thigh = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.088, 0.28, 6, 12)), pantMat);
    thigh.position.y = -0.18;
    const knee = new THREE.Group();
    knee.position.y = -0.36;
    const shin = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.076, 0.26, 6, 12)), pantMat);
    shin.position.y = -0.18;
    const bootUpper = new THREE.Mesh(track(new THREE.BoxGeometry(0.115, 0.2, 0.14)), bootMat);
    bootUpper.position.set(0, -0.34, 0.01);
    const bootFoot = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.1, 0.3)), bootMat);
    bootFoot.position.set(0, -0.42, 0.07);
    const ski = buildCarvingSki();
    ski.position.set(0, -0.48, 0);
    knee.add(shin, bootUpper, bootFoot, ski);
    hip.add(thigh, knee);
    skierRig.add(hip);
    return { hip, knee };
  };
  const legL = buildSkierLeg(-1);
  const legR = buildSkierLeg(1);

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

  // Cycling 3D Rant Speech Bubbles (slope rants + ticket-booth complaints)
  const rants = [
    'GRRR !!!',
    '@#%&*!!!',
    'Encore raté !',
    'Club de ski = zéro !',
    'Saleté de montagne !',
  ];
  const boothComplaints = [
    'Remboursez-moi !!!',
    '3 chutes d’affilée !',
    'Vos pistes sont nulles !',
    'Je veux un autre forfait !',
    'C’est une patinoire !',
  ];
  const rantTexList = rants.map((r) => track(createSpeechBubbleTexture(r, '#fff7ed', '#ea580c', '#9a3412')));
  const boothTexList = boothComplaints.map((r) => track(createSpeechBubbleTexture(r, '#fef2f2', '#dc2626', '#7f1d1d')));
  const bubbleMat = track(new THREE.SpriteMaterial({ map: rantTexList[0], transparent: true }));
  const bubble = new THREE.Sprite(bubbleMat);
  bubble.scale.set(4.6, 1.3, 1);
  bubble.position.set(0, 3.05, 0);
  bubble.visible = false;
  skierRoot.add(bubble);

  // Make skier clickable for a funny quip
  const skierHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.2, 3.0, 2.2)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  skierHit.position.y = 1.35;
  skierHit.userData.targetKind = 'marsSkier';
  skierRoot.add(skierHit);
  interactiveTargets.push(skierHit);
  scene.add(skierRoot);

  // Compute exact front stop point right in front of the scaled-down ticket booth window
  const boothFrontX = tbX + Math.sin(-0.35) * (1.85 * tbScale + 0.55);
  const boothFrontZ = tbZ + Math.cos(-0.35) * (1.85 * tbScale + 0.55);

  // Return Rocket
  const rocketPos = { x: 0, z: 22 };
  const rocketTargets = addReturnRocket(ctx, rocketPos.x, rocketPos.z, heightAt(rocketPos.x, rocketPos.z), '#f97316', 'Retour à la Station');
  interactiveTargets.push(...rocketTargets);

  let cycle = 0;
  let fallCount = 0;
  let mode: 'run' | 'complain' = 'run';
  let complainTimer = 0;

  return {
    heightAt,
    bounds: { minX: -36, maxX: 36, minZ: -28, maxZ: 28 },
    startPose: { x: 0, z: 10, yaw: 0 },
    outposts,
    interactiveTargets,
    rocketDestination: 'station',
    rocketLabel: 'Station spatiale',
    rocketPos,
    specialActionLabel: '⛷️ Voir le skieur râler au guichet',
    triggerSpecial: () => {
      fallCount = 3;
      mode = 'complain';
      complainTimer = 0;
    },
    update: (dt, elapsed) => {
      // Animate Mars Reconnaissance Orbiter sweeping across the sky overhead
      const orbAng = elapsed * 0.14 + 0.55;
      const orbX = Math.cos(orbAng) * 58;
      const orbZ = -34 + Math.sin(orbAng) * 38;
      const orbY = 44 + Math.sin(orbAng * 2) * 3.5;
      orbiterGroup.position.set(orbX, orbY, orbZ);
      orbiterGroup.lookAt(
        Math.cos(orbAng + 0.08) * 58,
        44 + Math.sin((orbAng + 0.08) * 2) * 3.5,
        -34 + Math.sin(orbAng + 0.08) * 38
      );
      orbBlink.visible = Math.floor(elapsed * 2.5) % 2 === 0;

      // Animate Ingenuity scout helicopter gently hovering & spinning coaxial blades beside Perseverance
      rotorTop.rotation.y = elapsed * 26;
      rotorBot.rotation.y = -elapsed * 26;
      const hoverY = 0.95 + Math.sin(elapsed * 2.4) * 0.22;
      heliGroup.position.y = hoverY;
      heliGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.06;
      heliGroup.rotation.x = Math.cos(elapsed * 1.1) * 0.05;
      heliShadow.scale.setScalar(1.0 + (hoverY - 0.95) * 0.35);

      // Skier state machine with realistic athletic knee flexion, pole plants, flails & angry gestures!
      let sx = -0.6;
      let sz = -34;

      if (mode === 'run') {
        cycle += dt;
        if (cycle < 3.6) {
          // Carving rapidly downhill in athletic racing tuck
          const t = cycle / 3.6;
          const carve = Math.cos(t * 14);
          sx = THREE.MathUtils.lerp(-1.2, 1.4, t) + Math.sin(t * 14) * 1.15;
          sz = THREE.MathUtils.lerp(-35.5, -21.5, t);
          skierRig.rotation.set(0.26, carve * 0.42, carve * -0.18);
          torsoGroup.rotation.x = 0.34;
          armL.shoulder.rotation.set(-0.55, 0, 0.36);
          armR.shoulder.rotation.set(-0.55, 0, -0.36);
          armL.elbow.rotation.x = -0.95;
          armR.elbow.rotation.x = -0.95;
          legL.hip.rotation.x = -0.45;
          legR.hip.rotation.x = -0.45;
          legL.knee.rotation.x = 0.58;
          legR.knee.rotation.x = 0.58;
          bubble.visible = false;
          puffs.forEach((p) => (p.visible = false));
        } else if (cycle < 5.2) {
          // Dramatic cartwheel wipeout with flailing articulated limbs & snow burst
          const t = (cycle - 3.6) / 1.6;
          sx = 1.4 + t * 0.8;
          sz = -21.5 + t * 1.6;
          skierRig.rotation.set(t * Math.PI * 3.5, t * 2.5, t * Math.PI * 2);
          armL.shoulder.rotation.set(Math.sin(elapsed * 22) * 0.9, 0, 1.4);
          armR.shoulder.rotation.set(Math.cos(elapsed * 22) * 0.9, 0, -1.4);
          legL.hip.rotation.x = Math.sin(elapsed * 20) * 0.6;
          legR.hip.rotation.x = -Math.sin(elapsed * 20) * 0.6;
          bubble.visible = false;
          puffs.forEach((p, i) => {
            p.visible = true;
            const a = (i / puffs.length) * Math.PI * 2 + elapsed * 2;
            p.position.set(Math.cos(a) * t * 2.2, 0.5 + Math.sin(t * Math.PI) * 1.6, Math.sin(a) * t * 2.2);
            p.scale.setScalar(1.2 - t * 0.7);
          });
        } else if (cycle < 8.4) {
          // Furious ranting on the slope waving poles overhead
          sx = 2.2;
          sz = -19.9;
          skierRig.rotation.set(0, Math.sin(elapsed * 8) * 0.18, Math.sin(elapsed * 18) * 0.06);
          torsoGroup.rotation.x = 0.08;
          armL.shoulder.rotation.set(-0.3, 0, 2.35 + Math.sin(elapsed * 22) * 0.45);
          armR.shoulder.rotation.set(-0.3, 0, -2.35 - Math.cos(elapsed * 22) * 0.45);
          armL.elbow.rotation.x = -0.35;
          armR.elbow.rotation.x = -0.35;
          legL.hip.rotation.x = 0;
          legR.hip.rotation.x = 0;
          legL.knee.rotation.x = 0.08;
          legR.knee.rotation.x = 0.08;
          puffs.forEach((p) => (p.visible = false));
          bubble.visible = true;
          const rantIdx = Math.floor((cycle - 5.2) * 1.3) % rantTexList.length;
          if (bubbleMat.map !== rantTexList[rantIdx]) {
            bubbleMat.map = rantTexList[rantIdx];
            bubbleMat.needsUpdate = true;
          }
        } else if (cycle < 10.2) {
          if (fallCount + 1 >= 3) {
            fallCount = 3;
            mode = 'complain';
            complainTimer = 0;
            cycle = 0;
          } else {
            const t = (cycle - 8.4) / 1.8;
            const stride = Math.sin(elapsed * 14);
            sx = THREE.MathUtils.lerp(2.2, -1.2, t);
            sz = THREE.MathUtils.lerp(-19.9, -35.5, t);
            skierRig.rotation.set(0, Math.PI, stride * 0.06);
            torsoGroup.rotation.x = 0.14;
            legL.hip.rotation.x = stride * 0.42;
            legR.hip.rotation.x = -stride * 0.42;
            legL.knee.rotation.x = Math.max(0, -stride * 0.35) + 0.12;
            legR.knee.rotation.x = Math.max(0, stride * 0.35) + 0.12;
            armL.shoulder.rotation.set(-stride * 0.38, 0, 0.2);
            armR.shoulder.rotation.set(stride * 0.38, 0, -0.2);
            bubble.visible = false;
          }
        } else {
          cycle = 0;
          fallCount += 1;
        }
      } else {
        // Complain at the distant scaled-down ticket booth ("GUICHET SKI") after 3 falls!
        complainTimer += dt;
        puffs.forEach((p) => (p.visible = false));
        if (complainTimer < 1.8) {
          const t = complainTimer / 1.8;
          const stride = Math.sin(elapsed * 18);
          sx = THREE.MathUtils.lerp(2.2, boothFrontX, t);
          sz = THREE.MathUtils.lerp(-19.9, boothFrontZ, t);
          skierRig.rotation.set(0.08, Math.atan2(boothFrontX - 2.2, boothFrontZ + 19.9), stride * 0.06);
          torsoGroup.rotation.x = 0.22;
          legL.hip.rotation.x = stride * 0.5;
          legR.hip.rotation.x = -stride * 0.5;
          legL.knee.rotation.x = 0.16;
          legR.knee.rotation.x = 0.16;
          armL.shoulder.rotation.set(-stride * 0.5, 0, 0.45);
          armR.shoulder.rotation.set(stride * 0.5, 0, -0.45);
          bubble.visible = false;
        } else if (complainTimer < 7.8) {
          sx = boothFrontX;
          sz = boothFrontZ;
          const faceYaw = Math.atan2(tbX - boothFrontX, tbZ - boothFrontZ);
          skierRig.rotation.set(0, faceYaw, Math.sin(elapsed * 20) * 0.05);
          torsoGroup.rotation.x = 0.18 + Math.sin(elapsed * 14) * 0.06;
          armL.shoulder.rotation.set(-0.6, 0, 2.3 + Math.sin(elapsed * 24) * 0.45);
          armR.shoulder.rotation.set(-1.35 + Math.sin(elapsed * 18) * 0.35, 0, -0.25);
          armL.elbow.rotation.x = -0.35;
          armR.elbow.rotation.x = -0.42;
          legL.hip.rotation.x = 0;
          legR.hip.rotation.x = 0;
          legL.knee.rotation.x = 0.08;
          legR.knee.rotation.x = 0.08;
          bubble.visible = true;
          const bIdx = Math.floor((complainTimer - 1.8) * 0.85) % boothTexList.length;
          if (bubbleMat.map !== boothTexList[bIdx]) {
            bubbleMat.map = boothTexList[bIdx];
            bubbleMat.needsUpdate = true;
          }
        } else if (complainTimer < 10.6) {
          const t = (complainTimer - 7.8) / 2.8;
          const stride = Math.sin(elapsed * 12);
          sx = THREE.MathUtils.lerp(boothFrontX, -1.2, t);
          sz = THREE.MathUtils.lerp(boothFrontZ, -35.5, t);
          skierRig.rotation.set(0, Math.PI, stride * 0.05);
          torsoGroup.rotation.x = 0.12;
          legL.hip.rotation.x = stride * 0.38;
          legR.hip.rotation.x = -stride * 0.38;
          armL.shoulder.rotation.set(-stride * 0.32, 0, 0.2);
          armR.shoulder.rotation.set(stride * 0.32, 0, -0.2);
          bubble.visible = false;
        } else {
          mode = 'run';
          cycle = 0;
          fallCount = 0;
        }
      }

      skierRoot.position.set(sx, heightAt(sx, sz), sz);
      phobos.rotation.y = elapsed * 0.12;

      // Gentle swirling & breathing motion for the localized sea of clouds around Olympus Mons
      seaLower.rotation.z = elapsed * 0.012;
      seaMain.rotation.z = -elapsed * 0.016;
      seaUpper.rotation.z = elapsed * 0.022;
      seaLower.position.y = 9.4 + Math.sin(elapsed * 0.42) * 0.14;
      seaMain.position.y = 10.45 + Math.sin(elapsed * 0.36 + 1.1) * 0.16;
      seaUpper.position.y = 11.25 + Math.cos(elapsed * 0.48 + 0.4) * 0.12;
      for (let i = 0; i < cloudSprites.length; i++) {
        const cs = cloudSprites[i];
        const a = cs.baseAngle + elapsed * 0.018 * (i % 2 === 0 ? 1 : -0.7);
        cs.sprite.position.set(
          Math.cos(a) * cs.radius,
          cs.baseY + Math.sin(elapsed * 0.55 + cs.phase) * 0.18,
          Math.sin(a) * cs.radius
        );
      }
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
    sun.shadow.mapSize.set(2048, 2048);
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

  // 360-degree sculpted amber cloud-mesa & crystalline ridges with realistic banded Saturnian strata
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
    flatTopRatio: 0.34,
    strataPalette: { base: 0x724319, mid: 0xc98b3e, crest: 0xf4dca4, bands: 11.5 },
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
