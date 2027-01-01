import * as THREE from 'three';
import { MODULES_BY_ID, levelKey } from '../../../data/modules';
import { WORLDS, isWorldUnlocked } from '../../../data/worlds';
import {
  buildPlanetaryOutpost3D,
  buildRealisticRocket3D,
  createPlaqueTexture,
  createSpeechBubbleTexture,
} from '../../../utils/threeHelpers';
import { mapPctTo3D, type OutpostEntry, type PlanetSceneContext, type PlanetSceneHandle } from './types';

// =========================================================================
// VENUS SCENE (Databases: SQL, Oracle, PostgreSQL, NoSQL)
// Faithfully modeled after the Magellan radar mosaic of Sif Mons & Gula Mons:
//   - Crisp jet-black cosmic sky above dramatic golden volcanic mountain ridges
//   - Radiant yellow-cream radar-bright lava aprons fanning over dark russet-amber
//     fractured basalt plains veined with fine golden cracks
//   - Discreet funny 465°C "beach vacation" mini-probe tucked beside a rock ledge!
// =========================================================================

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function vNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * vNoise(x * freq, y * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return val;
}

function createVenusMagellanTexture(track: PlanetSceneContext['track'], maxAnisotropy: number) {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  // Normal canvas for crisp Magellan-style faceted volcanic ridges
  const nc = document.createElement('canvas');
  nc.width = size;
  nc.height = size;
  const nctx = nc.getContext('2d')!;
  const nimg = nctx.createImageData(size, size);
  const nd = nimg.data;
  const hBuf = new Float32Array(size * size);

  for (let py = 0; py < size; py++) {
    const v = py / size;
    const wz = (v - 0.5) * 420;
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const wx = (u - 0.5) * 420;

      const nLarge = fbm(u * 6.5, v * 6.5, 4);
      const nMed = fbm(u * 18.0 + 3.2, v * 18.0 + 1.7, 3);
      const nFine = fbm(u * 48.0, v * 48.0, 2);

      // Sif Mons central bright lava apron radiating downward toward foreground (+Z)
      const dxS = wx - 0;
      const dzS = wz + 56;
      const rS = Math.hypot(dxS, dzS);
      const angS = Math.atan2(dzS, dxS);
      const lobeMod =
        Math.sin(angS * 5.0 + nLarge * 2.2) * 14 +
        Math.cos(angS * 9.0 - nMed * 1.4) * 9 +
        (dzS > 0 ? 18 : -6);
      const flowReach = 54 + lobeMod;
      const lavaMaskS =
        rS < flowReach
          ? THREE.MathUtils.smoothstep(1 - rS / Math.max(12, flowReach), 0.0, 0.28)
          : 0;

      // Secondary radiant summit & radar-bright flows on Gula Mons (far right-back)
      const dxG = wx - 56;
      const dzG = wz + 132;
      const rG = Math.hypot(dxG, dzG);
      const lavaMaskG =
        rG < 48 + nLarge * 18
          ? THREE.MathUtils.smoothstep(1 - rG / (48 + nLarge * 18), 0.0, 0.35)
          : 0;

      // Delicate bright fracture veins across the darker russet-amber plains (just like Magellan image!)
      const rCrackA = 1 - Math.abs(fbm(u * 22.0 + 0.5, v * 16.0 - 0.2, 3) * 2 - 1);
      const rCrackB = 1 - Math.abs(fbm(u * 11.0 - 1.3, v * 26.0 + 0.8, 3) * 2 - 1);
      const fractureVein = Math.max(Math.pow(rCrackA, 11), Math.pow(rCrackB, 14) * 0.72);

      const flowBrightness = Math.min(1, Math.max(lavaMaskS * (0.72 + nMed * 0.38), lavaMaskG * (0.68 + nFine * 0.32)));
      const plainTone = 0.22 + nLarge * 0.36 + nMed * 0.2 + nFine * 0.08 + fractureVein * 0.55;
      const t = THREE.MathUtils.clamp(plainTone * (1 - flowBrightness * 0.55) + flowBrightness * 0.92, 0, 1);

      // Authentic Magellan palette: dark bronze-brown -> warm ochre-amber -> bright radiant pale cream-gold
      let r = 0;
      let g = 0;
      let b = 0;
      if (t < 0.48) {
        const k = t / 0.48;
        r = THREE.MathUtils.lerp(116, 184, k);
        g = THREE.MathUtils.lerp(66, 116, k);
        b = THREE.MathUtils.lerp(14, 24, k);
      } else {
        const k = (t - 0.48) / 0.52;
        r = THREE.MathUtils.lerp(184, 246, k);
        g = THREE.MathUtils.lerp(116, 224, k);
        b = THREE.MathUtils.lerp(24, 138, k);
      }

      const idx = (py * size + px) * 4;
      d[idx] = Math.min(255, Math.max(0, r));
      d[idx + 1] = Math.min(255, Math.max(0, g));
      d[idx + 2] = Math.min(255, Math.max(0, b));
      d[idx + 3] = 255;

      hBuf[py * size + px] = t * 0.7 + nMed * 0.3;
    }
  }
  ctx.putImageData(img, 0, 0);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const hL = hBuf[py * size + Math.max(0, px - 1)];
      const hR = hBuf[py * size + Math.min(size - 1, px + 1)];
      const hU = hBuf[Math.max(0, py - 1) * size + px];
      const hD = hBuf[Math.min(size - 1, py + 1) * size + px];
      const nx = (hL - hR) * 3.6;
      const ny = (hU - hD) * 3.6;
      const nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      const idx = (py * size + px) * 4;
      nd[idx] = Math.round((nx / len * 0.5 + 0.5) * 255);
      nd[idx + 1] = Math.round((ny / len * 0.5 + 0.5) * 255);
      nd[idx + 2] = Math.round((nz / len * 0.5 + 0.5) * 255);
      nd[idx + 3] = 255;
    }
  }
  nctx.putImageData(nimg, 0, 0);

  const map = track(new THREE.CanvasTexture(c));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  const normalMap = track(new THREE.CanvasTexture(nc));
  normalMap.anisotropy = maxAnisotropy;
  return { map, normalMap };
}

export function buildVenusScene3D(ctx: PlanetSceneContext): PlanetSceneHandle {
  const { scene, isSoftwareGl, maxAnisotropy, playerDone, playerBadges, track } = ctx;

  // Authentic Magellan radar vista: jet-black sky directly above crisp golden volcanic ridges!
  scene.background = new THREE.Color(0x020201);
  scene.fog = new THREE.FogExp2(0x1a0f04, 0.0014);

  // Subtle crisp distant starfield scattered high in the pitch-black sky
  const starCount = 650;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = hash2(i * 1.7, 3.1) * Math.PI * 2;
    const phi = 0.08 + hash2(i * 2.9, 8.7) * (Math.PI * 0.42);
    const r = 340 + hash2(i * 5.3, 1.4) * 60;
    starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    starPos[i * 3 + 1] = Math.cos(phi) * r;
    starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
  }
  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    track(new THREE.PointsMaterial({ color: 0xfff7dc, size: 1.15, sizeAttenuation: false, transparent: true, opacity: 0.72, fog: false }))
  );
  scene.add(stars);

  // Warm golden radar-style low grazing sunlight + soft bronze bounce
  const hemi = new THREE.HemisphereLight(0xffe79e, 0x5c3408, 0.92);
  const sun = new THREE.DirectionalLight(0xfff0c0, 2.35);
  sun.position.set(42, 34, -36);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
  }
  const rim = new THREE.DirectionalLight(0xf59e0b, 0.45);
  rim.position.set(-48, 20, 44);
  scene.add(hemi, sun, rim);

  // Magellan Volcanic Terrain Heightfield:
  //   - Flat foreground exploration plateau around (0, 6) for outposts & return rocket
  //   - Prominent Sif Mons shield volcano rising at (0, -56) with bright radiating aprons
  //   - Twin distant Gula Mons peak at (56, -132) + western/northern jagged horizon ridges
  const heightAt = (x: number, z: number): number => {
    const dist = Math.hypot(x, z - 4);
    const flatCenter = THREE.MathUtils.smoothstep(dist, 24, 42);

    // Subtle undulating fractured lava plains
    const n1 = Math.sin(x * 0.068 + z * 0.042) * Math.cos(z * 0.075 - x * 0.031);
    const n2 = Math.abs(Math.sin(x * 0.14 - z * 0.11));
    const plains = (n1 * 1.15 + n2 * 0.85) * flatCenter;

    // Sif Mons (foreground-center bright broad shield volcano)
    const dSif = Math.hypot(x * 0.86, z + 56);
    const angSif = Math.atan2(z + 56, x);
    const sifCrag = Math.sin(angSif * 7 + dSif * 0.15) * 0.65 + Math.cos(angSif * 11) * 0.4;
    const sifMask = dSif < 42 ? Math.pow(1 - dSif / 42, 1.48) : 0;
    const sifPeak = sifMask * (18.5 + sifCrag * 1.6);
    // Shallow volcanic summit crater depression
    const sifCaldera = dSif < 6.5 ? -Math.pow(1 - dSif / 6.5, 2) * 2.1 : 0;

    // Gula Mons (tall distant peak on the back-right horizon matching the reference image!)
    const dGula = Math.hypot((x - 56) * 0.9, z + 132);
    const gulaMask = dGula < 58 ? Math.pow(1 - dGula / 58, 1.38) : 0;
    const gulaPeak = gulaMask * (34.0 + Math.sin(Math.atan2(z + 132, x - 56) * 6) * 2.4);

    // Far left and rear volcanic ridge silhouettes framing the jet-black sky
    const outerRim = THREE.MathUtils.smoothstep(dist, 72, 175);
    const ang = Math.atan2(z, x);
    const horizonRidges =
      outerRim *
      (16.0 +
        Math.sin(ang * 5.0 + 0.8) * 7.5 +
        Math.cos(ang * 9.0 - 0.5) * 4.8 +
        Math.sin(ang * 15.0) * 2.2);

    return plains + sifPeak + sifCaldera + gulaPeak + horizonRidges;
  };

  // Build high-resolution 420×420 Magellan terrain mesh with custom texture & normal map
  const { map: venusMap, normalMap: venusNormal } = createVenusMagellanTexture(track, maxAnisotropy);
  const tGeo = track(new THREE.PlaneGeometry(420, 420, 160, 160));
  tGeo.rotateX(-Math.PI / 2);
  const posAttr = tGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    posAttr.setY(i, heightAt(posAttr.getX(i), posAttr.getZ(i)));
  }
  tGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(
    tGeo,
    track(
      new THREE.MeshStandardMaterial({
        map: venusMap,
        normalMap: venusNormal,
        normalScale: new THREE.Vector2(1.85, 1.85),
        roughness: 0.92,
        metalness: 0.06,
      })
    )
  );
  terrain.receiveShadow = true;
  scene.add(terrain);

  // Central iconic Golden Relational Database Vault Monument (3 stacked brass/amber SQL platters + orbiting schema rings)
  const vaultGroup = new THREE.Group();
  const vaultBaseY = heightAt(0, -4);
  vaultGroup.position.set(0, vaultBaseY, -4);

  const brassMat = track(new THREE.MeshStandardMaterial({ color: 0xe6a124, roughness: 0.25, metalness: 0.86 }));
  const obsidianMat = track(new THREE.MeshStandardMaterial({ color: 0x1d1206, roughness: 0.36, metalness: 0.72 }));
  const dataGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 }));
  const scanRingMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  const plinth = new THREE.Mesh(track(new THREE.CylinderGeometry(4.2, 5.0, 0.72, 8)), obsidianMat);
  plinth.position.y = 0.36;
  plinth.receiveShadow = true;
  vaultGroup.add(plinth);

  const dbCore = new THREE.Group();
  dbCore.position.y = 3.2;
  for (let tier = 0; tier < 3; tier++) {
    const ty = (tier - 1) * 1.18;
    const cyl = new THREE.Mesh(track(new THREE.CylinderGeometry(1.72, 1.72, 0.78, 28)), brassMat);
    cyl.position.y = ty;
    cyl.castShadow = true;
    const band = new THREE.Mesh(track(new THREE.TorusGeometry(1.75, 0.085, 8, 32)), dataGlowMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = ty;
    dbCore.add(cyl, band);
  }
  vaultGroup.add(dbCore);

  const ringA = new THREE.Mesh(track(new THREE.TorusGeometry(3.35, 0.06, 8, 48)), scanRingMat);
  ringA.position.y = 3.2;
  ringA.rotation.set(Math.PI * 0.42, 0.2, 0);
  const ringB = new THREE.Mesh(track(new THREE.TorusGeometry(4.15, 0.05, 8, 56)), dataGlowMat);
  ringB.position.y = 3.2;
  ringB.rotation.set(Math.PI * 0.56, -0.35, 0.15);
  vaultGroup.add(ringA, ringB);

  const pulseMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const pulseWave = new THREE.Mesh(track(new THREE.RingGeometry(1.2, 1.65, 48)), pulseMat);
  pulseWave.rotation.x = -Math.PI / 2;
  pulseWave.position.y = 0.82;
  vaultGroup.add(pulseWave);

  const vaultLight = new THREE.PointLight(0xfbbf24, 15, 36, 1.4);
  vaultLight.position.set(0, 4.4, 0);
  vaultGroup.add(vaultLight);
  scene.add(vaultGroup);

  // =========================================================================
  // DISCREET FUNNY EASTER EGG: Tiny "465°C Beach Vacation" Mini-Bot tucked off to the right!
  // (Beach umbrella, striped deckchair, sunglasses brass robot sipping a cold drink + SPF 9999 sign!)
  // =========================================================================
  const easterGroup = new THREE.Group();
  const ex = 21.5;
  const ez = -14.5;
  easterGroup.position.set(ex, heightAt(ex, ez), ez);
  easterGroup.rotation.y = -0.78;

  // Tiny warm basalt boulder hiding it slightly from the central spawn
  const hideRock = new THREE.Mesh(
    track(new THREE.DodecahedronGeometry(1.45, 0)),
    track(new THREE.MeshStandardMaterial({ color: 0x734210, roughness: 0.94 }))
  );
  hideRock.scale.set(1.2, 0.9, 1.0);
  hideRock.position.set(-1.75, 0.72, 1.05);
  easterGroup.add(hideRock);

  // Striped beach umbrella
  const pole = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 6)),
    track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7 }))
  );
  pole.position.set(-0.45, 0.72, -0.15);
  pole.rotation.z = -0.18;
  const canopy = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.88, 0.34, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 }))
  );
  canopy.position.set(-0.58, 1.4, -0.15);
  canopy.rotation.z = -0.18;
  const canopyStripe = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.89, 0.35, 4)),
    track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 }))
  );
  canopyStripe.position.copy(canopy.position);
  canopyStripe.rotation.set(0, Math.PI / 4, -0.18);
  easterGroup.add(pole, canopy, canopyStripe);

  // Folding beach chair
  const woodMat = track(new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85 }));
  const fabricMat = track(new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.78 }));
  const chairSeat = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.06, 0.65)), fabricMat);
  chairSeat.position.set(0, 0.25, 0.15);
  const chairBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.62, 0.06)), fabricMat);
  chairBack.position.set(0, 0.5, -0.2);
  chairBack.rotation.x = -0.45;
  const legL = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.36, 0.05)), woodMat);
  legL.position.set(-0.24, 0.14, 0.32);
  const legR = legL.clone();
  legR.position.x = 0.24;
  easterGroup.add(chairSeat, chairBack, legL, legR);

  // Tiny lounging brass probe-robot wearing cool black sunglasses & holding a glowing tropical drink!
  const miniBotMat = track(new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.78, roughness: 0.28 }));
  const botBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 0.38, 10)), miniBotMat);
  botBody.position.set(0, 0.44, 0.08);
  botBody.rotation.x = -0.35;
  const botHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.22, 0.24)), miniBotMat);
  botHead.position.set(0, 0.7, -0.02);
  const shades = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.27, 0.075, 0.06)),
    track(new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.1, metalness: 0.9 }))
  );
  shades.position.set(0, 0.71, 0.12);
  const drinkCup = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.065, 0.048, 0.14, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
  );
  drinkCup.position.set(0.32, 0.48, 0.26);
  const straw = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 5)),
    track(new THREE.MeshBasicMaterial({ color: 0xf43f5e }))
  );
  straw.position.set(0.33, 0.59, 0.26);
  straw.rotation.z = -0.25;
  easterGroup.add(botBody, botHead, shades, drinkCup, straw);

  // Tiny crooked wooden sign: "465°C · SPF 9999"
  const signTex = track(createSpeechBubbleTexture('465°C · SPF 9999 😎', '#fef3c7', '#b45309', '#451a03'));
  const signSprite = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: signTex, transparent: true })));
  signSprite.scale.set(2.35, 0.72, 1);
  signSprite.position.set(0.1, 1.88, 0);
  signSprite.visible = false;
  easterGroup.add(signSprite);

  const miniSignPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.03, 0.75, 6)), woodMat);
  miniSignPost.position.set(0.75, 0.36, 0.38);
  const miniBoardTex = track(createSpeechBubbleTexture('465°C · SPF 9999', '#fde68a', '#92400e', '#451a03'));
  const miniBoard = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.85, 0.28)),
    track(new THREE.MeshBasicMaterial({ map: miniBoardTex, side: THREE.DoubleSide }))
  );
  miniBoard.position.set(0.75, 0.72, 0.4);
  miniBoard.rotation.z = 0.08;
  easterGroup.add(miniSignPost, miniBoard);
  scene.add(easterGroup);

  // 4 Venus Database Outposts (bases, avancé, labo, zone aléatoire)
  const interactiveTargets: THREE.Object3D[] = [];
  const outposts: OutpostEntry[] = [];
  const venusWorlds = WORLDS.filter((w) => w.planet === 'venus');

  const conduitMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );

  venusWorlds.forEach((w, idx) => {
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
        code: 'BASES DE DONNÉES',
        label: w.n,
        accent: '#f59e0b',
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

    const dx = x - 0;
    const dz = z - -4;
    const len = Math.hypot(dx, dz);
    const conduit = new THREE.Mesh(track(new THREE.PlaneGeometry(0.32, Math.max(1, len - 5))), conduitMat);
    conduit.rotation.x = -Math.PI / 2;
    conduit.rotation.z = -Math.atan2(dx, dz);
    const mx = dx * 0.5;
    const mz = -4 + dz * 0.5;
    conduit.position.set(mx, heightAt(mx, mz) + 0.08, mz);
    scene.add(conduit);
  });

  // Return Rocket back to Space Station
  const rocketPos = { x: 0, z: 21 };
  const rocket = buildRealisticRocket3D({ variant: 'lunar', track });
  const rGroundY = heightAt(rocketPos.x, rocketPos.z);
  rocket.group.position.set(rocketPos.x, rGroundY, rocketPos.z);
  rocket.group.scale.setScalar(0.82);

  const pad = new THREE.Mesh(
    track(new THREE.CylinderGeometry(3.4, 3.9, 0.35, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0x3b2a1a, metalness: 0.65, roughness: 0.42 }))
  );
  pad.position.set(rocketPos.x, rGroundY + 0.16, rocketPos.z);
  pad.receiveShadow = true;
  scene.add(pad);

  const plaqueTex = track(createPlaqueTexture('LANCEUR', 'Fusée de retour', 'Retour à la Station', '#f59e0b', true));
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

  let sqlPulse = 0;

  return {
    heightAt,
    bounds: { minX: -34, maxX: 34, minZ: -25, maxZ: 28 },
    startPose: { x: 0, z: 12, yaw: 0 },
    outposts,
    interactiveTargets,
    rocketDestination: 'station',
    rocketLabel: 'Station spatiale',
    rocketPos,
    specialActionLabel: '⚡ Lancer un scan SQL global',
    triggerSpecial: () => {
      sqlPulse = 1.0;
    },
    update: (dt, elapsed, camPos) => {
      const boost = sqlPulse > 0 ? 1 + sqlPulse * 3.5 : 1;
      dbCore.position.y = 3.2 + Math.sin(elapsed * 1.4) * 0.22;
      dbCore.rotation.y += dt * 0.36 * boost;
      ringA.rotation.z += dt * 0.55 * boost;
      ringB.rotation.z -= dt * 0.42 * boost;

      if (sqlPulse > 0) {
        sqlPulse = Math.max(0, sqlPulse - dt * 0.72);
        const progress = 1 - sqlPulse;
        pulseWave.scale.setScalar(1 + progress * 21);
        pulseMat.opacity = sqlPulse * 0.85;
        conduitMat.opacity = 0.48 + sqlPulse * 0.48;
      } else {
        pulseMat.opacity = 0;
        conduitMat.opacity = 0.38 + Math.sin(elapsed * 2.2) * 0.14;
      }

      // Reveal the cheeky speech bubble discreetly when the player wanders close to the lounging mini-bot!
      if (camPos) {
        const dEaster = Math.hypot(camPos.x - ex, camPos.z - ez);
        signSprite.visible = dEaster < 11.5;
        signSprite.position.y = 1.88 + Math.sin(elapsed * 2.6) * 0.05;
      }
      botHead.rotation.y = Math.sin(elapsed * 1.1) * 0.18;
    },
  };
}
