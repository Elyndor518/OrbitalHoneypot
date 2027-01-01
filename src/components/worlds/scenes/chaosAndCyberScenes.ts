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
import {
  build360HorizonMountainRing,
  build360TerrainMesh,
  createCelestialSphereTexture,
  createFull360Starfield,
  createGlowSprite,
  createPlanetarySkyDome360,
  createSculptedCragGeometry,
} from './planetRealism';
import { buildChaosVolcanoSystem } from './chaosVolcano';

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
// FORBIDDEN PLANET (Monde du Chaos / Sauron + Mount Doom + Clickable Purple Moon)
// =========================================================================
export function buildForbiddenScene3D(ctx: PlanetSceneContext): PlanetSceneHandle {
  const { scene, isSoftwareGl, maxAnisotropy, track } = ctx;

  scene.background = new THREE.Color(0x28070a);
  scene.fog = new THREE.FogExp2(0x28070a, 0.0024);

  const hemi = new THREE.HemisphereLight(0xf97316, 0x090204, 0.56);
  const lavaGlow = new THREE.DirectionalLight(0xf97316, 2.35);
  lavaGlow.position.set(-28, 36, -30);
  if (!isSoftwareGl) {
    lavaGlow.castShadow = true;
    lavaGlow.shadow.mapSize.set(2048, 2048);
  }
  const lightningLight = new THREE.PointLight(0xffedd5, 0, 120);
  lightningLight.position.set(-18, 34, -30);
  scene.add(hemi, lavaGlow, lightningLight);

  // Full 360-degree apocalyptic volcanic ash sky dome + stars
  createPlanetarySkyDome360(scene, track, {
    zenith: '#070204',
    midSky: '#260508',
    horizon: '#61170c',
    groundBounce: '#180406',
    cloudColor: '249, 115, 22',
    cloudAlpha: 0.24,
    milkyWayAlpha: 0.08,
    sunAzimuthRad: 3.6,
    sunElevation: 0.22,
    sunGlowColor: 'rgba(234, 88, 12, 0.34)',
    maxAnisotropy,
  });
  createFull360Starfield(scene, track, 280, 0xfca5a5, 0xfdba74);

  // Rugged jagged Mordor heightmap with deep basalt plain & 360° Ephel Dúath rim
  // (The towering sculpted stratovolcano Mount Doom rises organically at [-24, -36] via buildChaosVolcanoSystem)
  const heightAt = (x: number, z: number): number => {
    const mDist = Math.hypot(x + 24, z + 36);
    const mountMask = THREE.MathUtils.smoothstep(mDist, 14, 28);
    const dist = Math.hypot(x, z);
    const flatStart = THREE.MathUtils.smoothstep(Math.hypot(x, z - 12), 7, 20);
    const crags =
      (Math.sin(x * 0.16) * Math.cos(z * 0.14) * 1.45 +
        Math.sin(x * 0.34 - z * 0.27) * 0.65 +
        Math.cos(x * 0.08 + z * 0.09) * 0.85) *
      flatStart *
      mountMask;
    const outerRim = THREE.MathUtils.smoothstep(dist, 46, 175);
    const ang = Math.atan2(z, x);
    const mordorWall = outerRim * (13.0 + Math.sin(ang * 6.0 + 0.4) * 5.2 + Math.cos(ang * 9.0) * 3.2);
    return crags + mordorWall;
  };

  build360TerrainMesh({
    scene,
    track,
    theme: 'forb',
    heightAt,
    lowColor: 0x160709,
    midColor: 0x3b1212,
    highColor: 0x7c2318,
    maxAnisotropy,
    isSoftwareGl,
    roughness: 0.9,
    metalness: 0.22,
    normalScale: 1.15,
    size: 440,
  });

  // 360-degree Ephel Dúath jagged volcanic mountain ring
  build360HorizonMountainRing({
    scene,
    track,
    heightAt,
    baseColor: 0x1c080a,
    emissiveColor: 0x7c2d12,
    emissiveIntensity: 0.22,
    roughness: 0.86,
    metalness: 0.25,
    seed: 7.3,
    innerCount: 30,
    outerCount: 36,
    innerRadius: 76,
    outerRadius: 142,
    heightScale: 1.25,
  });

  // Pulsing incandescent magma material for fortress rune slits
  const magmaCoreMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      emissive: 0xf97316,
      emissiveIntensity: 1.9,
      roughness: 0.35,
    })
  );

  // Hyper-detailed sculpted stratovolcano Mount Doom + scrolling molten lava rivers/caldera + basalt columns + smoke plume!
  const volcanoSystem = buildChaosVolcanoSystem(track, maxAnisotropy, heightAt);
  scene.add(volcanoSystem.group);

  // Jagged Razor-Sharp Obsidian Spires thrusting from the wasteland around 360°
  const obsidianMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0a0408,
      roughness: 0.42,
      metalness: 0.78,
    })
  );
  const spireGeo = track(createSculptedCragGeometry(1.15, 7.2, 8.1, 1));
  const spires = new THREE.InstancedMesh(spireGeo, obsidianMat, 48);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rad = 18 + (i % 6) * 6.5;
    const sx = Math.cos(a) * rad + Math.sin(i * 2.1) * 3;
    const sz = Math.sin(a) * rad - 6;
    if (Math.hypot(sx, sz - 18) < 9 || Math.hypot(sx, sz - 10) < 6.5) {
      dummy.position.set(sx + 25, -20, sz);
      dummy.scale.setScalar(0.01);
    } else {
      const hScale = 0.75 + (i % 4) * 0.55;
      dummy.position.set(sx, heightAt(sx, sz) - 0.3, sz);
      dummy.scale.set(0.75 + (i % 3) * 0.35, hScale, 0.75 + (i % 3) * 0.35);
      dummy.rotation.set(((i % 3) - 1) * 0.2, i * 0.7, ((i % 5) - 2) * 0.12);
    }
    dummy.updateMatrix();
    spires.setMatrixAt(i, dummy.matrix);
  }
  spires.computeBoundingSphere();
  scene.add(spires);

  // Dark Swirling Volcanic Ash Storm Canopy + Flashing Lightning Bolts
  const ashCloudGeo = track(new THREE.DodecahedronGeometry(6.5, 1));
  const ashCloudMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x16070b,
      emissive: 0x3b0712,
      emissiveIntensity: 0.25,
      roughness: 0.95,
    })
  );
  const cloudCluster: THREE.Mesh[] = [];
  for (let i = 0; i < 11; i++) {
    const cm = new THREE.Mesh(ashCloudGeo, ashCloudMat);
    const a = (i / 11) * Math.PI * 2;
    cm.position.set(-16 + Math.cos(a) * 18, 29 + (i % 3) * 2.4, -32 + Math.sin(a) * 12);
    cm.scale.set(1.6 + (i % 3) * 0.5, 0.55, 1.3);
    scene.add(cm);
    cloudCluster.push(cm);
  }

  // Jagged Crimson-White Lightning Bolt Mesh that flashes during storm bursts
  const boltMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0,
    })
  );
  const boltGroup = new THREE.Group();
  const boltSegGeo = track(new THREE.BoxGeometry(0.28, 7.5, 0.28));
  [
    [0, 25, 0.24],
    [1.4, 18.5, -0.32],
    [0.2, 12, 0.28],
  ].forEach(([bx, by, rz]) => {
    const seg = new THREE.Mesh(boltSegGeo, boltMat);
    seg.position.set(bx, by, 0);
    seg.rotation.z = rz;
    boltGroup.add(seg);
  });
  boltGroup.position.set(-22, 0, -32);
  scene.add(boltGroup);

  // Floating Volcanic Chaos Monoliths & Orbiting Lava Shards
  const shardGeo = track(new THREE.OctahedronGeometry(0.85, 0));
  const shardMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1c080d,
      emissive: 0x9a3412,
      emissiveIntensity: 0.55,
      roughness: 0.5,
    })
  );
  const floatShards: { mesh: THREE.Mesh; angle: number; radius: number; baseY: number; speed: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(shardGeo, shardMat);
    const sc = 0.55 + (i % 4) * 0.35;
    m.scale.set(sc, sc * 1.6, sc);
    scene.add(m);
    floatShards.push({
      mesh: m,
      angle: (i / 14) * Math.PI * 2,
      radius: 12 + (i % 3) * 4.5,
      baseY: 11 + (i % 5) * 3.2,
      speed: 0.28 + (i % 3) * 0.14,
    });
  }

  // 110 Volcanic Embers & Ash Sparks drifting through the whole valley
  const emberGeo = track(new THREE.SphereGeometry(0.22, 6, 6));
  const emberMat = track(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
  const embers = new THREE.InstancedMesh(emberGeo, emberMat, 110);
  scene.add(embers);
  const emberSeeds = Array.from({ length: 110 }, (_, i) => {
    const isVolcanoBomb = i < 65;
    return {
      isVolcanoBomb,
      ax: isVolcanoBomb ? -24 + Math.sin(i * 3.1) * 6 : ((i * 19) % 64) - 32,
      az: isVolcanoBomb ? -36 + Math.cos(i * 2.7) * 6 : ((i * 23) % 52) - 26,
      phase: (i / 110) * 8,
      speed: isVolcanoBomb ? 4.2 + (i % 5) * 1.4 : 1.6 + (i % 4) * 0.7,
    };
  });

  // Fortified Barad-dur Dark Obsidian Citadel + Buttresses + Giant Fiery Eye of Sauron facing user!
  const tower = new THREE.Group();
  const towerBaseY = heightAt(0, -28);
  tower.position.set(0, towerBaseY, -28);

  const fortressTier1 = new THREE.Mesh(track(new THREE.CylinderGeometry(4.2, 6.4, 11, 8)), obsidianMat);
  fortressTier1.position.y = 5.5;
  tower.add(fortressTier1);

  const fortressTier2 = new THREE.Mesh(track(new THREE.CylinderGeometry(2.5, 4.0, 9.5, 8)), obsidianMat);
  fortressTier2.position.y = 14.5;
  tower.add(fortressTier2);

  // 6 Spiked Buttress Wings gripping the tower base
  const buttressGeo = track(new THREE.BoxGeometry(1.1, 9.5, 2.8));
  for (let b = 0; b < 6; b++) {
    const ba = (b / 6) * Math.PI * 2;
    const wing = new THREE.Mesh(buttressGeo, obsidianMat);
    wing.position.set(Math.cos(ba) * 4.7, 4.8, Math.sin(ba) * 4.7);
    wing.rotation.y = -ba + Math.PI / 2;
    wing.rotation.x = 0.16;
    tower.add(wing);
  }

  // Glowing lava rune slits along fortress core
  const slitGeo = track(new THREE.BoxGeometry(0.35, 5.4, 0.35));
  for (let s = 0; s < 4; s++) {
    const sa = (s / 4) * Math.PI * 2 + Math.PI / 4;
    const slit = new THREE.Mesh(slitGeo, magmaCoreMat);
    slit.position.set(Math.cos(sa) * 3.1, 13.5, Math.sin(sa) * 3.1);
    tower.add(slit);
  }

  // Twin Jagged Iron Horns cradling the massive Eye of Sauron directly facing +Z (the player!)
  [-4.2, 4.2].forEach((hx) => {
    const horn = new THREE.Mesh(track(new THREE.ConeGeometry(1.2, 9.2, 6)), obsidianMat);
    horn.position.set(hx, 22.8, 0);
    horn.rotation.z = hx > 0 ? -0.24 : 0.24;
    tower.add(horn);
  });

  // Menacing Evil Eye of Sauron cradled between Barad-dur's obsidian horns — locks gaze onto the player!
  const eyeCanvas = document.createElement('canvas');
  eyeCanvas.width = 1024;
  eyeCanvas.height = 512;
  const ectx = eyeCanvas.getContext('2d')!;
  // Scorched crimson blood-veined sclera fading into molten orange-gold iris
  ectx.fillStyle = '#180305';
  ectx.fillRect(0, 0, 1024, 512);
  const scleraGrad = ectx.createRadialGradient(512, 256, 30, 512, 256, 360);
  scleraGrad.addColorStop(0, '#fef9c3');
  scleraGrad.addColorStop(0.18, '#facc15');
  scleraGrad.addColorStop(0.36, '#f97316');
  scleraGrad.addColorStop(0.58, '#b91c1c');
  scleraGrad.addColorStop(0.82, '#450a0a');
  scleraGrad.addColorStop(1, '#120204');
  ectx.fillStyle = scleraGrad;
  ectx.fillRect(0, 0, 1024, 512);

  // Dark blood vessels radiating outward through the crimson sclera
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    ectx.strokeStyle = i % 2 === 0 ? 'rgba(18, 2, 4, 0.72)' : 'rgba(254, 240, 138, 0.65)';
    ectx.lineWidth = i % 2 === 0 ? 3.5 : 2.5;
    ectx.beginPath();
    ectx.moveTo(512 + Math.cos(a) * 34, 256 + Math.sin(a) * 34);
    const midR = 135 + (i % 4) * 18;
    ectx.quadraticCurveTo(
      512 + Math.cos(a + 0.08) * midR,
      256 + Math.sin(a + 0.08) * midR * 0.72,
      512 + Math.cos(a - 0.04) * 330,
      256 + Math.sin(a - 0.04) * 230
    );
    ectx.stroke();
  }

  // Razor-sharp pointed vertical cat-slit pupil painted right on iris center (512, 256)
  ectx.save();
  ectx.shadowColor = '#f97316';
  ectx.shadowBlur = 18;
  ectx.fillStyle = '#040102';
  ectx.beginPath();
  ectx.moveTo(512, 92);
  ectx.bezierCurveTo(552, 190, 552, 322, 512, 420);
  ectx.bezierCurveTo(472, 322, 472, 190, 512, 92);
  ectx.closePath();
  ectx.fill();
  ectx.restore();

  const eyeTex = track(new THREE.CanvasTexture(eyeCanvas));
  eyeTex.colorSpace = THREE.SRGBColorSpace;
  eyeTex.anisotropy = maxAnisotropy;

  const eyeGroup = new THREE.Group();
  eyeGroup.position.set(0, 22.8, 0.4);

  // Dark obsidian almond eye socket backing sphere
  const socketSphere = new THREE.Mesh(
    track(new THREE.SphereGeometry(3.85, 24, 18)),
    obsidianMat
  );
  socketSphere.scale.set(1.32, 0.88, 0.62);
  eyeGroup.add(socketSphere);

  // Sculpted Upper & Lower Angry Obsidian Eyelids (hooded brows!) framing the glowing eyeball
  const lidShape = new THREE.Shape();
  lidShape.moveTo(-4.8, 0);
  lidShape.quadraticCurveTo(0, 2.75, 4.8, 0);
  lidShape.quadraticCurveTo(0, 1.35, -4.8, 0);
  const lidGeo = track(
    new THREE.ExtrudeGeometry(lidShape, {
      depth: 1.5,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.1,
      bevelSegments: 2,
    })
  );
  lidGeo.translate(0, 0, -0.2);

  const upperLid = new THREE.Mesh(lidGeo, obsidianMat);
  upperLid.position.set(0, 0.18, 1.25);
  upperLid.rotation.x = 0.22; // scowling forward brow!
  const lowerLid = new THREE.Mesh(lidGeo, obsidianMat);
  lowerLid.position.set(0, -0.18, 1.25);
  lowerLid.rotation.z = Math.PI;
  lowerLid.rotation.x = -0.14;
  eyeGroup.add(upperLid, lowerLid);

  // Curved fiery eyeball & front iris disc facing +Z so eyeGroup.lookAt(player) stares right at camera!
  const eyeOuter = new THREE.Mesh(
    track(new THREE.CircleGeometry(3.55, 36)),
    track(new THREE.MeshBasicMaterial({ map: eyeTex }))
  );
  eyeOuter.scale.set(1.26, 0.62, 1);
  eyeOuter.position.set(0, 0, 2.15);
  eyeGroup.add(eyeOuter);

  // Glossy curved volcanic cornea bulge over iris
  const cornea = new THREE.Mesh(
    track(new THREE.SphereGeometry(3.35, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.42)),
    track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffedd5,
        emissive: 0xea580c,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: isSoftwareGl ? 0.18 : 0.24,
        roughness: 0.08,
        clearcoat: 1,
        depthWrite: false,
      })
    )
  );
  cornea.rotation.x = Math.PI / 2;
  cornea.scale.set(1.26, 1, 0.62);
  cornea.position.set(0, 0, 0.9);
  eyeGroup.add(cornea);

  // 3D razor-sharp vertical diamond slit pupil sitting crisp in front of the iris
  const pupilShape = new THREE.Shape();
  pupilShape.moveTo(0, 1.95);
  pupilShape.quadraticCurveTo(0.46, 0, 0, -1.95);
  pupilShape.quadraticCurveTo(-0.46, 0, 0, 1.95);
  const pupilGeo = track(
    new THREE.ExtrudeGeometry(pupilShape, {
      depth: 0.25,
      bevelEnabled: false,
    })
  );
  const pupil = new THREE.Mesh(
    pupilGeo,
    track(new THREE.MeshBasicMaterial({ color: 0x030102 }))
  );
  pupil.position.set(0, 0, 2.24);
  eyeGroup.add(pupil);

  // Blazing outer fire corona around the eye socket
  const eyeCorona = new THREE.Mesh(
    track(new THREE.TorusGeometry(4.05, 0.34, 12, 36)),
    track(new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 }))
  );
  eyeCorona.scale.set(1.3, 0.7, 0.7);
  eyeCorona.position.set(0, 0, 1.75);
  eyeGroup.add(eyeCorona);

  // Glowing demonic gaze searchlight cone projecting forward (+Z) toward the player
  const beamGeo = track(new THREE.ConeGeometry(8.5, 48, 24, 1, true));
  beamGeo.translate(0, -24, 0);
  beamGeo.rotateX(Math.PI / 2);
  const beamMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.19,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.set(0, 0, 2.2);
  eyeGroup.add(beam);

  const eyePointLight = new THREE.PointLight(0xf97316, 36, 72);
  eyePointLight.position.set(0, 0, 4.5);
  eyeGroup.add(eyePointLight);
  tower.add(eyeGroup);
  scene.add(tower);

  // Clickable 3D Purple Moon in Upper Right Sky -> 'cybermoon' (beacon of hope/Cybersecurity)
  const interactiveTargets: THREE.Object3D[] = [];
  const moonGroup = new THREE.Group();
  moonGroup.position.set(22, 20.5, -24);

  const pMoonGeo = track(new THREE.SphereGeometry(4.4, 28, 22));
  const pMoonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.82,
      roughness: 0.45,
    })
  );
  const pMoon = new THREE.Mesh(pMoonGeo, pMoonMat);
  pMoon.userData.targetKind = 'cybermoon';
  moonGroup.add(pMoon);

  const haloRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(6.1, 0.24, 10, 42)),
    track(new THREE.MeshBasicMaterial({ color: 0xe9d5ff, transparent: true, opacity: 0.78 }))
  );
  haloRing.rotation.x = Math.PI * 0.36;
  moonGroup.add(haloRing);

  const moonPlaqueTex = track(
    createPlaqueTexture('LUNE VIOLETTE', 'Cybersécurité 🟣', 'Cliquer pour explorer', '#c084fc', true)
  );
  const moonPlaque = new THREE.Mesh(
    track(new THREE.PlaneGeometry(7.4, 3.7)),
    track(new THREE.MeshBasicMaterial({ map: moonPlaqueTex, transparent: true, side: THREE.DoubleSide }))
  );
  moonPlaque.position.set(0, -6.5, 0);
  moonPlaque.userData.targetKind = 'cybermoon';
  moonGroup.add(moonPlaque);

  const moonHit = new THREE.Mesh(
    track(new THREE.SphereGeometry(6.6, 10, 10)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  moonHit.userData.targetKind = 'cybermoon';
  moonGroup.add(moonHit);
  interactiveTargets.push(moonHit, moonPlaque, pMoon);
  scene.add(moonGroup);

  // Return Rocket to Station
  const rocketPos = { x: 0, z: 20 };
  const rocketTargets = addReturnRocket(
    ctx,
    rocketPos.x,
    rocketPos.z,
    heightAt(rocketPos.x, rocketPos.z),
    '#ef4444',
    'Retour à la Station'
  );
  interactiveTargets.push(...rocketTargets);

  return {
    heightAt,
    bounds: { minX: -32, maxX: 32, minZ: -17, maxZ: 26 },
    startPose: { x: 0, z: 10, yaw: 0.08 },
    outposts: [],
    interactiveTargets,
    rocketDestination: 'station',
    rocketLabel: 'Station spatiale',
    rocketPos,
    update: (dt, elapsed, cameraPos) => {
      // Animate realistic volcano crater, flowing magma rivers, smoke plume, bombs & fumaroles!
      volcanoSystem.update(dt, elapsed);

      // Eye of Sauron actively tracks & stares directly into the user's eyes!
      if (cameraPos) {
        eyeGroup.lookAt(cameraPos.x, cameraPos.y + 0.5, cameraPos.z);
      } else {
        eyeGroup.lookAt(0, 4, 12);
      }
      // Subtle menacing pupil dilation & fiery iris pulse
      pupil.scale.set(0.92 + Math.sin(elapsed * 3.8) * 0.14, 1, 1);
      eyeOuter.scale.set(
        1.26 + Math.sin(elapsed * 4.5) * 0.04,
        0.62 + Math.cos(elapsed * 5.2) * 0.03,
        1
      );
      eyeCorona.rotation.z = elapsed * 0.65;
      eyePointLight.intensity = 34 + Math.sin(elapsed * 7) * 6;

      // Volcanic storm lightning bursts every ~4.5 seconds
      const stormCycle = elapsed % 4.6;
      const isFlash = (stormCycle > 0.12 && stormCycle < 0.24) || (stormCycle > 0.3 && stormCycle < 0.4);
      lightningLight.intensity = isFlash ? 52 : 0;
      boltMat.opacity = isFlash ? 0.95 : 0;
      if (stormCycle < 0.05) {
        boltGroup.position.x = -24 + Math.sin(elapsed * 3) * 14;
      }

      // Swirling ash clouds
      cloudCluster.forEach((cm, idx) => {
        cm.rotation.y = elapsed * (0.08 + idx * 0.01);
        cm.position.y = 29 + Math.sin(elapsed * 0.9 + idx) * 0.8;
      });

      // Orbiting dark chaos monolith shards around Barad-dur
      floatShards.forEach((fs, idx) => {
        const a = fs.angle + elapsed * fs.speed;
        fs.mesh.position.set(
          Math.cos(a) * fs.radius,
          fs.baseY + Math.sin(elapsed * 1.6 + idx) * 1.2,
          -28 + Math.sin(a) * fs.radius
        );
        fs.mesh.rotation.y = elapsed * 1.2 + idx;
        fs.mesh.rotation.x = elapsed * 0.7;
      });

      // Purple moon gentle orbit pulse
      moonGroup.position.y = 20.5 + Math.sin(elapsed * 1.2) * 0.7;
      pMoon.rotation.y = elapsed * 0.18;
      haloRing.rotation.z = elapsed * 0.35;

      // Lava embers erupting from Mount Doom + floating ash sparks everywhere
      emberSeeds.forEach((s, i) => {
        if (s.isVolcanoBomb) {
          const yOff = (elapsed * s.speed + s.phase) % 21;
          dummy.position.set(
            s.ax + Math.sin(elapsed * 2.4 + i) * 2.2,
            19.5 + yOff,
            s.az + Math.cos(elapsed * 1.9 + i) * 2.2
          );
          dummy.scale.setScalar(Math.max(0.15, 1.35 - yOff / 18));
        } else {
          const yOff = (elapsed * s.speed + s.phase) % 14;
          dummy.position.set(
            s.ax + Math.sin(elapsed * 1.4 + i) * 1.8,
            1 + yOff,
            s.az + Math.cos(elapsed * 1.2 + i) * 1.8
          );
          dummy.scale.setScalar(0.55);
        }
        dummy.updateMatrix();
        embers.setMatrixAt(i, dummy.matrix);
      });
      embers.instanceMatrix.needsUpdate = true;
    },
  };
}

// =========================================================================
// CYBERMOON SCENE (Cybersécurité + Animated Terrified Runner Chased by Monster!)
// =========================================================================
export function buildCyberMoonScene3D(ctx: PlanetSceneContext): PlanetSceneHandle {
  const { scene, isSoftwareGl, maxAnisotropy, playerDone, playerBadges, track } = ctx;

  scene.background = new THREE.Color(0x210d42);
  scene.fog = new THREE.FogExp2(0x210d42, 0.0020);

  const hemi = new THREE.HemisphereLight(0xd8b4fe, 0x160829, 0.85);
  const moonLight = new THREE.DirectionalLight(0xf3e8ff, 2.35);
  moonLight.position.set(38, 46, 26);
  if (!isSoftwareGl) {
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(2048, 2048);
  }
  scene.add(hemi, moonLight);

  // Full 360-degree amethyst nebula sky dome + crisp starfield
  createPlanetarySkyDome360(scene, track, {
    zenith: '#05020e',
    midSky: '#1b0a38',
    horizon: '#421873',
    groundBounce: '#150729',
    cloudColor: '192, 132, 252',
    cloudAlpha: 0.24,
    milkyWayAlpha: 0.22,
    sunAzimuthRad: 1.4,
    sunElevation: 0.3,
    sunGlowColor: 'rgba(216, 180, 254, 0.28)',
    maxAnisotropy,
  });
  createFull360Starfield(scene, track, 420, 0xe9d5ff, 0x38bdf8);

  // Crimson Forbidden Planet with glowing magma fissures hanging in the NW violet sky
  const forbOrbTex = track(createCelestialSphereTexture('forbOrb', track, maxAnisotropy));
  const forbOrb = new THREE.Mesh(
    track(new THREE.SphereGeometry(16, 36, 26)),
    track(
      new THREE.MeshStandardMaterial({
        map: forbOrbTex,
        emissiveMap: forbOrbTex,
        emissive: 0xdc2626,
        emissiveIntensity: 0.52,
        roughness: 0.72,
        fog: false,
      })
    )
  );
  forbOrb.position.set(-58, 52, -138);
  scene.add(forbOrb);
  scene.add(createGlowSprite(track, 'rgba(249, 115, 22, 0.42)', 'rgba(185, 28, 28, 0.14)', 58, -58, 52, -138));

  // Distant sibling moon in SE sky for 360° sky balance
  const sibTex = track(createCelestialSphereTexture('enceladus', track, maxAnisotropy));
  const sibMoon = new THREE.Mesh(
    track(new THREE.SphereGeometry(4.2, 22, 16)),
    track(new THREE.MeshStandardMaterial({ map: sibTex, emissive: 0x7e22ce, emissiveIntensity: 0.2, roughness: 0.7, fog: false }))
  );
  sibMoon.position.set(106, 52, 92);
  scene.add(sibMoon);

  // Cratered amethyst terrain rising sharply into jagged 180° northern escarpments (southern 180° remains open plain)
  const heightAt = (x: number, z: number): number => {
    const dist = Math.hypot(x, z);
    const flatCenter = THREE.MathUtils.smoothstep(dist, 10, 26);
    const inner = (Math.sin(x * 0.09) * Math.cos(z * 0.09) * 0.9 + Math.cos(x * 0.18 + z * 0.14) * 0.35) * flatCenter;
    const outer = THREE.MathUtils.smoothstep(dist, 48, 170);
    const arc180 = THREE.MathUtils.smoothstep(-z, -14, 22);
    const ang = Math.atan2(z, x);
    const ridgeNoise = Math.abs(Math.sin(ang * 7.0 + 0.6)) * 12.0 + Math.abs(Math.cos(ang * 13.0)) * 6.5;
    const rim = outer * arc180 * (22.0 + ridgeNoise);
    return inner + rim;
  };

  build360TerrainMesh({
    scene,
    track,
    theme: 'cybermoon',
    heightAt,
    lowColor: 0x260c45,
    midColor: 0x4c1d7a,
    highColor: 0x8b46c8,
    maxAnisotropy,
    isSoftwareGl,
    roughness: 0.84,
    metalness: 0.1,
    normalScale: 1.0,
    size: 440,
  });

  // Towering, sheer jagged amethyst mountain escarpments across 180° only (North/West/East semicircle)
  build360HorizonMountainRing({
    scene,
    track,
    heightAt,
    baseColor: 0x581c87,
    emissiveColor: 0x7e22ce,
    emissiveIntensity: 0.24,
    roughness: 0.42,
    metalness: 0.2,
    seed: 9.2,
    innerCount: 24,
    outerCount: 30,
    innerRadius: 72,
    outerRadius: 128,
    heightScale: 3.1,
    startAngle: Math.PI,
    arcSpan: Math.PI,
    steepness: 1.9,
  });

  // Sculpted glowing purple crystal spires around perimeter
  const crystalGeo = track(createSculptedCragGeometry(0.9, 4.4, 3.8, 1));
  const crystalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.48,
      roughness: 0.25,
    })
  );
  const crystals = new THREE.InstancedMesh(crystalGeo, crystalMat, 52);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 52; i++) {
    const a = (i / 52) * Math.PI * 2;
    const d = 31 + (i % 5) * 6;
    const cx = Math.cos(a) * d;
    const cz = Math.sin(a) * d;
    const s = 0.65 + (i % 4) * 0.4;
    dummy.position.set(cx, heightAt(cx, cz) - 0.1, cz);
    dummy.scale.setScalar(s);
    dummy.rotation.set(0.1, i * 0.7, -0.08);
    dummy.updateMatrix();
    crystals.setMatrixAt(i, dummy.matrix);
  }
  crystals.computeBoundingSphere();
  scene.add(crystals);

  // 5 Cybersecurity Outposts
  const interactiveTargets: THREE.Object3D[] = [];
  const outposts: OutpostEntry[] = [];
  const cyberWorlds = WORLDS.filter((w) => w.planet === 'cybermoon');

  cyberWorlds.forEach((w, idx) => {
    const { x, z } = mapPctTo3D(w.x, w.y);
    const unlocked = isWorldUnlocked(w, playerDone);
    const mod = w.moduleId ? MODULES_BY_ID[w.moduleId] : undefined;
    const doneLv = mod ? mod.lv.filter((_, i) => Boolean(playerDone[levelKey(mod.id, i)])).length : 0;
    const sub = w.advTech
      ? playerBadges.includes(`adv${w.advTech}`)
        ? 'Maître validé'
        : 'Aléatoire'
      : `${doneLv}/${mod?.lv.length ?? 0} niveaux`;

    const built = buildPlanetaryOutpost3D({
      spec: {
        worldId: w.id,
        code: 'CYBERSÉCURITÉ',
        label: w.n,
        accent: '#c084fc',
        x,
        z,
        kind: idx === 0 ? 'hub' : idx === 1 ? 'bunker' : idx === 2 ? 'fortress' : idx === 3 ? 'lab' : 'relay',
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

  // Articulated High-Detail Earth Enquêteur (flared trench coat, sculpted joints, realistic face, fedora, magnifying glass)
  const runnerGroup = new THREE.Group();
  const trenchMat = track(new THREE.MeshStandardMaterial({ color: 0xb8935d, roughness: 0.68 }));
  const coatLightMat = track(new THREE.MeshStandardMaterial({ color: 0xd8ba8a, roughness: 0.64 }));
  const lapelMat = track(new THREE.MeshStandardMaterial({ color: 0xc7a470, roughness: 0.64 }));
  const coatDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x5e4522, roughness: 0.72 }));
  const buttonMat = track(new THREE.MeshStandardMaterial({ color: 0x3e2a14, roughness: 0.48 }));
  const shirtMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.52 }));
  const tieMat = track(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.52 }));
  const pantsMat = track(new THREE.MeshStandardMaterial({ color: 0x2f3644, roughness: 0.72 }));
  const bootMat = track(new THREE.MeshStandardMaterial({ color: 0x2c1d12, roughness: 0.46, metalness: 0.12 }));
  const soleMat = track(new THREE.MeshStandardMaterial({ color: 0x18120e, roughness: 0.88 }));
  const hatMat = track(new THREE.MeshStandardMaterial({ color: 0x4c3826, roughness: 0.74 }));
  const hatBandMat = track(new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.7 }));
  const hairMat = track(new THREE.MeshStandardMaterial({ color: 0x332216, roughness: 0.78 }));
  const brassMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.22, metalness: 0.86 }));
  const buckleMat = track(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.24, metalness: 0.88 }));
  const rSkinMat = track(new THREE.MeshStandardMaterial({ color: 0xeab78e, roughness: 0.54 }));
  const rEarMat = track(new THREE.MeshStandardMaterial({ color: 0xdfa57b, roughness: 0.58 }));
  const rNoseMat = track(new THREE.MeshStandardMaterial({ color: 0xd3986e, roughness: 0.58 }));
  const rEyeWhite = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 }));
  const rEyeIris = track(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.2 }));
  const rEyeBlack = track(new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  const rMouthMat = track(new THREE.MeshBasicMaterial({ color: 0x7f1d1d }));
  const lensMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.48,
      roughness: 0.08,
      metalness: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );

  // Articulated legs with thighs, knees, shins, contoured leather boots & soles (hip pivot at y = 0.86)
  const buildRunnerLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.145, 0.86, 0);
    const thigh = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.082, 0.28, 6, 12)), pantsMat);
    thigh.position.y = -0.18;
    const knee = new THREE.Group();
    knee.position.y = -0.37;
    const shin = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.068, 0.28, 6, 12)), pantsMat);
    shin.position.y = -0.18;
    const bootCollar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.078, 0.072, 0.14, 12)), bootMat);
    bootCollar.position.set(0, -0.35, 0);
    const bootFoot = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.064, 0.13, 6, 10)), bootMat);
    bootFoot.rotation.x = Math.PI / 2;
    bootFoot.position.set(0, -0.43, 0.07);
    const sole = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.032, 0.26)), soleMat);
    sole.position.set(0, -0.48, 0.065);
    knee.add(shin, bootCollar, bootFoot, sole);
    hip.add(thigh, knee);
    runnerGroup.add(hip);
    return { hip, knee };
  };
  const rLegL = buildRunnerLeg(-1);
  const rLegR = buildRunnerLeg(1);

  // Sculpted Lathe Flared Trench Coat Torso + Yoke + Lapels + Tie + Belt
  const rTorsoGrp = new THREE.Group();
  rTorsoGrp.position.y = 0.86;
  const coatPts = [
    new THREE.Vector2(0.36, -0.18),
    new THREE.Vector2(0.28, 0.05),
    new THREE.Vector2(0.21, 0.22),
    new THREE.Vector2(0.26, 0.44),
    new THREE.Vector2(0.31, 0.6),
    new THREE.Vector2(0.2, 0.72),
    new THREE.Vector2(0.09, 0.75),
  ];
  const coatGeo = track(new THREE.LatheGeometry(coatPts, 20));
  coatGeo.scale(1.12, 1, 0.76);
  const coatBody = new THREE.Mesh(coatGeo, trenchMat);
  coatBody.castShadow = true;
  const coatYoke = new THREE.Mesh(track(new THREE.CylinderGeometry(0.29, 0.31, 0.2, 16)), coatLightMat);
  coatYoke.scale.set(1.12, 1, 0.78);
  coatYoke.position.y = 0.56;
  rTorsoGrp.add(coatBody, coatYoke);

  const shirt = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.24, 0.06)), shirtMat);
  shirt.position.set(0, 0.55, 0.22);
  const tie = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.22, 0.07)), tieMat);
  tie.position.set(0, 0.51, 0.23);
  rTorsoGrp.add(shirt, tie);
  const lapelGeo = track(new THREE.BoxGeometry(0.095, 0.24, 0.06));
  [-0.105, 0.105].forEach((lx) => {
    const lapel = new THREE.Mesh(lapelGeo, lapelMat);
    lapel.position.set(lx, 0.54, 0.23);
    lapel.rotation.z = lx < 0 ? -0.3 : 0.3;
    rTorsoGrp.add(lapel);
  });
  const btnGeo = track(new THREE.CylinderGeometry(0.02, 0.02, 0.028, 8));
  [
    [-0.06, 0.34],
    [0.06, 0.34],
    [-0.06, 0.1],
    [0.06, 0.1],
  ].forEach(([bx, by]) => {
    const btn = new THREE.Mesh(btnGeo, buttonMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(bx, by, 0.21);
    rTorsoGrp.add(btn);
  });
  const belt = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.036, 8, 20)), coatDarkMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.06, 0.82, 1);
  belt.position.y = 0.22;
  const buckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.09, 0.05)), buckleMat);
  buckle.position.set(0, 0.22, 0.215);
  rTorsoGrp.add(belt, buckle);

  // Sculpted Human Head with jaw, cheekbones, ears, irises + catchlights, scared brows & fedora
  const rHeadGrp = new THREE.Group();
  rHeadGrp.position.y = 0.74;
  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.088, 0.105, 0.16, 12)), rSkinMat);
  neck.position.y = 0.06;
  const cranium = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 20, 16)), rSkinMat);
  cranium.scale.set(0.92, 1.04, 0.98);
  cranium.position.y = 0.28;
  const jaw = new THREE.Mesh(track(new THREE.CylinderGeometry(0.142, 0.095, 0.16, 14)), rSkinMat);
  jaw.scale.set(0.96, 1, 0.92);
  jaw.position.set(0, 0.18, 0.04);
  rHeadGrp.add(neck, cranium, jaw);
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 8, 8)), rEarMat);
    ear.scale.set(0.45, 1.15, 0.7);
    ear.position.set(side * 0.188, 0.26, -0.01);
    const temple = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.14, 0.11)), hairMat);
    temple.position.set(side * 0.165, 0.32, -0.02);
    const brow = new THREE.Mesh(track(new THREE.BoxGeometry(0.082, 0.02, 0.028)), hairMat);
    brow.position.set(side * 0.072, 0.355, 0.175);
    brow.rotation.z = side * -0.32;
    const ew = new THREE.Mesh(track(new THREE.SphereGeometry(0.044, 10, 8)), rEyeWhite);
    ew.position.set(side * 0.072, 0.295, 0.17);
    const iris = new THREE.Mesh(track(new THREE.SphereGeometry(0.024, 8, 8)), rEyeIris);
    iris.position.set(side * 0.072, 0.295, 0.2);
    const ep = new THREE.Mesh(track(new THREE.SphereGeometry(0.013, 6, 6)), rEyeBlack);
    ep.position.set(side * 0.072, 0.295, 0.214);
    rHeadGrp.add(ear, temple, brow, ew, iris, ep);
  });
  const backHair = new THREE.Mesh(track(new THREE.SphereGeometry(0.205, 14, 10, 0, Math.PI, 0, Math.PI * 0.65)), hairMat);
  backHair.rotation.y = Math.PI;
  backHair.position.set(0, 0.29, -0.03);
  const nose = new THREE.Mesh(track(new THREE.ConeGeometry(0.032, 0.09, 7)), rNoseMat);
  nose.rotation.x = Math.PI * 0.45;
  nose.position.set(0, 0.245, 0.205);
  const mouth = new THREE.Mesh(track(new THREE.SphereGeometry(0.056, 10, 8)), rMouthMat);
  mouth.scale.set(0.88, 1.3, 0.5);
  mouth.position.set(0, 0.155, 0.185);
  const hatBrim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.38, 0.03, 20)), hatMat);
  hatBrim.scale.set(0.95, 1, 1.12);
  hatBrim.position.set(0, 0.44, 0);
  hatBrim.rotation.x = -0.08;
  const hatCrown = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.23, 0.22, 16)), hatMat);
  hatCrown.position.set(0, 0.56, 0);
  hatCrown.rotation.x = -0.08;
  const hatRibbon = new THREE.Mesh(track(new THREE.CylinderGeometry(0.228, 0.238, 0.052, 16)), hatBandMat);
  hatRibbon.position.set(0, 0.475, 0);
  hatRibbon.rotation.x = -0.08;
  rHeadGrp.add(backHair, nose, mouth, hatBrim, hatCrown, hatRibbon);
  rTorsoGrp.add(rHeadGrp);

  // Articulated Arms + Elbows + Cuffs + Hands + Magnifying Glass
  const buildRunnerArm = (side: -1 | 1, withLens: boolean) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.37, 0.62, 0);
    const deltoid = new THREE.Mesh(track(new THREE.SphereGeometry(0.088, 10, 10)), trenchMat);
    const upper = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.064, 0.22, 6, 10)), trenchMat);
    upper.position.y = -0.15;
    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    const forearm = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.054, 0.2, 6, 10)), trenchMat);
    forearm.position.y = -0.14;
    const cuff = new THREE.Mesh(track(new THREE.CylinderGeometry(0.064, 0.062, 0.065, 10)), coatDarkMat);
    cuff.position.y = -0.24;
    const hand = new THREE.Mesh(track(new THREE.SphereGeometry(0.056, 8, 8)), rSkinMat);
    hand.position.y = -0.3;
    elbow.add(forearm, cuff, hand);
    if (withLens) {
      const magHandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 8)), bootMat);
      magHandle.position.set(0.02, -0.38, 0.08);
      magHandle.rotation.x = -0.65;
      const magRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.125, 0.024, 8, 18)), brassMat);
      magRim.position.set(0.02, -0.5, 0.2);
      const magLens = new THREE.Mesh(track(new THREE.CircleGeometry(0.115, 14)), lensMat);
      magLens.position.set(0.02, -0.5, 0.2);
      elbow.add(magHandle, magRim, magLens);
    }
    shoulder.add(deltoid, upper, elbow);
    rTorsoGrp.add(shoulder);
    return { shoulder, elbow };
  };
  const rArmL = buildRunnerArm(-1, false);
  const rArmR = buildRunnerArm(1, true);
  runnerGroup.add(rTorsoGrp);

  const helpTex = track(createSpeechBubbleTexture('AU SECOURS ! 😱', '#fef2f2', '#ef4444', '#b91c1c'));
  const helpBubble = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: helpTex, transparent: true })));
  helpBubble.scale.set(4.6, 1.32, 1);
  helpBubble.position.set(0, 3.05, 0);
  runnerGroup.add(helpBubble);

  const runnerHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.4, 3.1, 2.4)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  runnerHit.position.y = 1.5;
  runnerHit.userData.targetKind = 'cyberChase';
  runnerGroup.add(runnerHit);
  interactiveTargets.push(runnerHit);
  scene.add(runnerGroup);

  // Articulated High-Detail Abyssal Chaos Beast (hunched sculpted musculature, horned skull, fangs, triple claws, digitigrade legs!)
  const monsterGroup = new THREE.Group();
  const mBodyMat = track(new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.62, metalness: 0.28 }));
  const mArmorMat = track(new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.42, metalness: 0.55 }));
  const mSpineGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
  const mEyeMat = track(new THREE.MeshBasicMaterial({ color: 0xff2a55 }));
  const mFangMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }));

  const mTorsoGrp = new THREE.Group();
  mTorsoGrp.position.y = 1.35;
  mTorsoGrp.rotation.x = 0.24;
  // Sculpted broad hunched beast chest + narrow waist
  const mChest = new THREE.Mesh(track(new THREE.SphereGeometry(0.95, 16, 12)), mBodyMat);
  mChest.scale.set(1.18, 0.96, 0.88);
  mChest.position.y = 0.42;
  mChest.castShadow = true;
  const mAbdomen = new THREE.Mesh(track(new THREE.CylinderGeometry(0.62, 0.48, 0.72, 12)), mBodyMat);
  mAbdomen.position.set(0, -0.18, -0.12);
  mTorsoGrp.add(mChest, mAbdomen);
  // Glowing serrated dorsal spine plates curving down the hunched back
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.58 - i * 0.05, 6)), i % 2 === 0 ? mArmorMat : mSpineGlowMat);
    sp.position.set(0, 1.05 - i * 0.2, -0.45 - i * 0.08);
    sp.rotation.x = -0.82 - i * 0.08;
    mTorsoGrp.add(sp);
  }
  // Horned demonic head with snarling lower jaw, fangs & glowing slit eyes
  const mHead = new THREE.Group();
  mHead.position.set(0, 0.92, 0.68);
  const mSkull = new THREE.Mesh(track(new THREE.SphereGeometry(0.46, 14, 12)), mBodyMat);
  mSkull.scale.set(0.98, 0.95, 1.15);
  const mJaw = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.18, 0.54)), mArmorMat);
  mJaw.position.set(0, -0.26, 0.18);
  mJaw.rotation.x = 0.25;
  [-0.2, 0.2].forEach((fx) => {
    const fang = new THREE.Mesh(track(new THREE.ConeGeometry(0.055, 0.22, 6)), mFangMat);
    fang.position.set(fx, -0.12, 0.42);
    mHead.add(fang);
    const eye = new THREE.Mesh(track(new THREE.BoxGeometry(0.19, 0.075, 0.08)), mEyeMat);
    eye.position.set(fx * 0.95, 0.08, 0.44);
    eye.rotation.z = fx < 0 ? -0.28 : 0.28;
    const hornBase = new THREE.Mesh(track(new THREE.ConeGeometry(0.13, 0.68, 7)), mArmorMat);
    hornBase.position.set(fx * 1.65, 0.48, -0.05);
    hornBase.rotation.set(-0.35, 0, fx < 0 ? 0.55 : -0.55);
    mHead.add(eye, hornBase);
  });
  mHead.add(mSkull, mJaw);
  mTorsoGrp.add(mHead);

  // Articulated muscular beast arms with triple razor claws
  const buildMonsterArm = (side: -1 | 1) => {
    const sh = new THREE.Group();
    sh.position.set(side * 1.05, 0.56, 0.15);
    const pauldron = new THREE.Mesh(track(new THREE.SphereGeometry(0.36, 10, 8)), mArmorMat);
    const upper = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.2, 0.55, 6, 10)), mBodyMat);
    upper.position.y = -0.35;
    const el = new THREE.Group();
    el.position.y = -0.68;
    const fore = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.16, 0.52, 6, 10)), mBodyMat);
    fore.position.y = -0.32;
    [-0.12, 0, 0.12].forEach((cx) => {
      const claw = new THREE.Mesh(track(new THREE.ConeGeometry(0.055, 0.36, 6)), mFangMat);
      claw.rotation.x = Math.PI * 0.82;
      claw.position.set(cx, -0.68, 0.16);
      el.add(claw);
    });
    el.add(fore);
    sh.add(pauldron, upper, el);
    mTorsoGrp.add(sh);
    return { sh, el };
  };
  const mArmL = buildMonsterArm(-1);
  const mArmR = buildMonsterArm(1);
  monsterGroup.add(mTorsoGrp);

  // Articulated digitigrade beast legs
  const buildMonsterLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.45, 0.98, -0.08);
    const thigh = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.22, 0.44, 6, 10)), mBodyMat);
    thigh.position.y = -0.26;
    const shin = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.16, 0.46, 6, 10)), mArmorMat);
    shin.position.set(0, -0.68, -0.08);
    const paw = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.16, 0.46)), mArmorMat);
    paw.position.set(0, -0.92, 0.08);
    hip.add(thigh, shin, paw);
    monsterGroup.add(hip);
    return hip;
  };
  const mLegL = buildMonsterLeg(-1);
  const mLegR = buildMonsterLeg(1);

  const monsterHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.0, 3.2, 3.0)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  monsterHit.position.y = 1.5;
  monsterHit.userData.targetKind = 'cyberChase';
  monsterGroup.add(monsterHit);
  interactiveTargets.push(monsterHit);
  scene.add(monsterGroup);

  // Return Rocket goes back to Forbidden Planet ('forb')!
  const rocketPos = { x: 0, z: 20 };
  const rocketTargets = addReturnRocket(
    ctx,
    rocketPos.x,
    rocketPos.z,
    heightAt(rocketPos.x, rocketPos.z),
    '#c084fc',
    'Retour : Planète interdite'
  );
  interactiveTargets.push(...rocketTargets);

  return {
    heightAt,
    bounds: { minX: -36, maxX: 36, minZ: -28, maxZ: 28 },
    startPose: { x: 0, z: 12, yaw: 0 },
    outposts,
    interactiveTargets,
    rocketDestination: 'forb',
    rocketLabel: 'Planète interdite',
    rocketPos,
    update: (_dt, elapsed) => {
      forbOrb.rotation.y = elapsed * 0.03;

      // Runner & monster race around a wide scenic loop near central craters
      const pathT = elapsed * 0.75;
      const rx = Math.sin(pathT) * 14;
      const rz = Math.cos(pathT * 0.85) * 9 - 2;
      const nx = Math.sin(pathT + 0.06) * 14;
      const nz = Math.cos((pathT + 0.06) * 0.85) * 9 - 2;

      const stride = Math.sin(elapsed * 18);
      runnerGroup.position.set(rx, heightAt(rx, rz) + Math.abs(Math.sin(elapsed * 18)) * 0.22, rz);
      runnerGroup.rotation.y = Math.atan2(nx - rx, nz - rz);
      rTorsoGrp.rotation.x = 0.26;
      rHeadGrp.rotation.y = Math.sin(elapsed * 5) * 0.25;
      rLegL.hip.rotation.x = stride * 0.82;
      rLegR.hip.rotation.x = -stride * 0.82;
      rLegL.knee.rotation.x = Math.max(0, -stride * 0.65) + 0.14;
      rLegR.knee.rotation.x = Math.max(0, stride * 0.65) + 0.14;
      rArmL.shoulder.rotation.set(-stride * 0.75 - 0.35, 0, 0.38);
      rArmR.shoulder.rotation.set(stride * 0.75 - 0.55, 0, -0.38);
      rArmL.elbow.rotation.x = -0.85;
      rArmR.elbow.rotation.x = -0.95;

      const mt = pathT - 0.34;
      const mx = Math.sin(mt) * 14;
      const mz = Math.cos(mt * 0.85) * 9 - 2;
      const mStride = Math.sin(elapsed * 13);
      monsterGroup.position.set(mx, heightAt(mx, mz) + Math.abs(Math.sin(elapsed * 13)) * 0.28, mz);
      monsterGroup.rotation.y = Math.atan2(rx - mx, rz - mz);
      mLegL.rotation.x = mStride * 0.7;
      mLegR.rotation.x = -mStride * 0.7;
      mArmL.sh.rotation.set(-0.9 + mStride * 0.45, 0, 0.25);
      mArmR.sh.rotation.set(-0.9 - mStride * 0.45, 0, -0.25);
      mArmL.el.rotation.x = -0.65;
      mArmR.el.rotation.x = -0.65;
    },
  };
}
