import * as THREE from 'three';

type TrackFn = <T extends { dispose(): void }>(d: T) => T;

export interface ChaosVolcanoController {
  group: THREE.Group;
  update: (dt: number, elapsed: number) => void;
}

function createMoltenLavaTexture(track: TrackFn, maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Base glowing incandescent magma field (blazing red-orange core)
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(0, 0, 512, 512);

  // Hot swirling amber/yellow convection ribbons
  for (let i = 0; i < 48; i++) {
    const x = (i * 97) % 512;
    const y = (i * 131) % 512;
    const rx = 38 + (i % 5) * 22;
    const ry = 22 + (i % 4) * 18;
    const g = ctx.createRadialGradient(x, y, 4, x, y, rx);
    g.addColorStop(0, i % 3 === 0 ? '#fef08a' : '#fb923c');
    g.addColorStop(0.55, '#dc2626');
    g.addColorStop(1, 'rgba(124, 24, 12, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (i * 0.7) % Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cooled dark fractured basalt "pahoehoe" crust plates floating atop the molten rivers
  ctx.fillStyle = 'rgba(22, 8, 8, 0.88)';
  for (let p = 0; p < 34; p++) {
    const cx = (p * 151 + 40) % 512;
    const cy = (p * 89 + 25) % 512;
    const rad = 18 + (p % 4) * 13;
    ctx.beginPath();
    for (let v = 0; v < 7; v++) {
      const a = (v / 7) * Math.PI * 2 + p * 0.4;
      const rr = rad * (0.72 + ((v * 17 + p * 11) % 10) * 0.045);
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (v === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // White-hot hair-thin fissures splitting through the flowing lava
  ctx.strokeStyle = 'rgba(254, 249, 195, 0.88)';
  ctx.lineCap = 'round';
  for (let f = 0; f < 22; f++) {
    ctx.lineWidth = 1.8 + (f % 3) * 1.4;
    let x = (f * 71) % 512;
    let y = (f * 113) % 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += Math.sin(f * 2.1 + s * 1.4) * 42;
      y += 28 + (s % 2) * 18;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const map = track(new THREE.CanvasTexture(c));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  // Separate cloned emissive texture so scrolling offsets stay synchronized
  const emissiveMap = track(new THREE.CanvasTexture(c));
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.anisotropy = maxAnisotropy;

  return { map, emissiveMap };
}

function createVolcanicRockTexture(track: TrackFn, maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1b0d0d';
  ctx.fillRect(0, 0, 512, 512);
  // Stratified jagged basalt bands & ash dust streaks
  for (let y = 0; y < 512; y += 6) {
    const shade = 20 + Math.floor((Math.sin(y * 0.08) + 1) * 14);
    ctx.fillStyle = `rgb(${shade + 12}, ${shade - 2}, ${shade - 4})`;
    ctx.fillRect(0, y, 512, 4);
  }
  for (let i = 0; i < 650; i++) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    const r = 1.5 + (i % 5) * 1.4;
    ctx.fillStyle =
      i % 9 === 0
        ? 'rgba(180, 68, 22, 0.28)'
        : i % 3 === 0
          ? 'rgba(58, 32, 30, 0.45)'
          : 'rgba(10, 5, 6, 0.55)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSmokePuffTexture(track: TrackFn): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(58, 30, 26, 0.78)');
  g.addColorStop(0.45, 'rgba(34, 18, 20, 0.52)');
  g.addColorStop(0.8, 'rgba(18, 8, 10, 0.2)');
  g.addColorStop(1, 'rgba(18, 8, 10, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildChaosVolcanoSystem(
  track: TrackFn,
  maxAnisotropy: number,
  heightAt: (x: number, z: number) => number
): ChaosVolcanoController {
  const group = new THREE.Group();
  const VX = -24;
  const VZ = -36;

  // Shared realistic scrolling molten magma materials (dark crust + incandescent glowing veins!)
  const lavaTex = createMoltenLavaTexture(track, maxAnisotropy);
  const lavaRiverMat = track(
    new THREE.MeshStandardMaterial({
      map: lavaTex.map,
      emissiveMap: lavaTex.emissiveMap,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.55,
      roughness: 0.48,
      metalness: 0.14,
    })
  );

  // Separate faster-scrolling lava lake texture set for caldera swirl
  const calderaTex = createMoltenLavaTexture(track, maxAnisotropy);
  const calderaMat = track(
    new THREE.MeshStandardMaterial({
      map: calderaTex.map,
      emissiveMap: calderaTex.emissiveMap,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.85,
      roughness: 0.35,
      metalness: 0.12,
    })
  );

  // Blazing fast-flowing incandescent lava material for summit spillovers pouring down the steep flanks
  const summitFlowTex = createMoltenLavaTexture(track, maxAnisotropy);
  summitFlowTex.map.repeat.set(3.4, 1.0);
  summitFlowTex.emissiveMap.repeat.set(3.4, 1.0);
  const summitLavaMat = track(
    new THREE.MeshStandardMaterial({
      map: summitFlowTex.map,
      emissiveMap: summitFlowTex.emissiveMap,
      emissive: new THREE.Color(0xffedd5),
      emissiveIntensity: 2.35,
      roughness: 0.25,
      metalness: 0.08,
    })
  );

  // 1) Sculpted Multi-Layered Jagged Stratovolcano (Mount Doom) with Concave Magma Crater!
  const volRockTex = createVolcanicRockTexture(track, maxAnisotropy);
  const volMat = track(
    new THREE.MeshStandardMaterial({
      map: volRockTex,
      roughness: 0.9,
      metalness: 0.2,
      vertexColors: true,
    })
  );

  const VOL_TOP_R = 5.6;
  const VOL_BOT_R = 25.5;
  const VOL_HEIGHT = 25.5;
  const VOL_BASE_Y = -0.5;

  // Angles around the crater where blazing magma rivers breach & pour down the flanks
  const summitCascadeSpecs = [
    { ang: 1.24, width: 1.65, offset: 0.58, drift: 0.04 },  // Main roaring front-center cascade
    { ang: 0.90, width: 1.18, offset: 0.50, drift: -0.05 }, // Dramatic steep face cascade
    { ang: 0.34, width: 1.40, offset: 0.54, drift: -0.02 }, // East flank cascade feeding Barad-dur moat
    { ang: 1.88, width: 1.28, offset: 0.52, drift: 0.06 },  // West-front roaring chute
    { ang: 2.32, width: 0.96, offset: 0.46, drift: 0.03 },  // Far-left glowing silhouette cascade
    { ang: 0.04, width: 0.90, offset: 0.44, drift: -0.04 }, // Far-right silhouette chute
  ];

  const getAngularDist = (a: number, b: number) => {
    let d = Math.abs(a - b) % (Math.PI * 2);
    if (d > Math.PI) d = Math.PI * 2 - d;
    return d;
  };

  const getVolcanoShapeFactor = (ang: number, hNorm: number) => {
    const flare = 1.0 + Math.pow(1 - hNorm, 1.9) * 0.28;
    const ridge =
      Math.sin(ang * 7.0 + 0.3) * 0.11 +
      Math.cos(ang * 13.0 - 0.6) * 0.065 +
      Math.sin(ang * 19.0 + hNorm * 3.5) * 0.032;
    const gullyMask = Math.pow(Math.max(0, Math.sin(ang * 3.0 + 0.45)), 3.5) * 0.14;
    return flare + ridge - gullyMask * (1 - hNorm * 0.35);
  };

  const getRimNotchDepth = (ang: number) => {
    let notch = 0;
    for (const sp of summitCascadeSpecs) {
      const d = getAngularDist(ang, sp.ang);
      if (d < 0.24) {
        const w = 1 - d / 0.24;
        notch = Math.max(notch, w * w * 1.35);
      }
    }
    return notch;
  };

  // Exact world-space point clinging cleanly to the outer flank of the sculpted stratovolcano
  const volcanoSurfacePoint = (ang: number, hNorm: number, outwardOffset: number) => {
    const clampedH = THREE.MathUtils.clamp(hNorm, 0, 1);
    const baseR = VOL_TOP_R + (VOL_BOT_R - VOL_TOP_R) * (1 - clampedH);
    const rSurface = baseR * getVolcanoShapeFactor(ang, clampedH) + outwardOffset;
    const worldY = VOL_BASE_Y + clampedH * VOL_HEIGHT;
    return new THREE.Vector3(VX + Math.cos(ang) * rSurface, worldY, VZ + Math.sin(ang) * rSurface);
  };

  const volGeo = track(new THREE.CylinderGeometry(VOL_TOP_R, VOL_BOT_R, VOL_HEIGHT, 64, 30, false));
  volGeo.translate(0, VOL_HEIGHT * 0.5, 0);
  const vPos = volGeo.getAttribute('position') as THREE.BufferAttribute;
  const vCol = new Float32Array(vPos.count * 3);
  const cDark = new THREE.Color(0x16090a);
  const cMid = new THREE.Color(0x3a1814);
  const cHot = new THREE.Color(0x9a2a12);
  const cRim = new THREE.Color(0xf97316);
  const tmpC = new THREE.Color();

  for (let i = 0; i < vPos.count; i++) {
    let x = vPos.getX(i);
    let y = vPos.getY(i);
    let z = vPos.getZ(i);
    const r = Math.hypot(x, z);
    const ang = Math.atan2(z, x);
    const hNorm = THREE.MathUtils.clamp(y / VOL_HEIGHT, 0, 1);

    const rNew = r * getVolcanoShapeFactor(ang, hNorm);
    if (r > 0.1) {
      x = Math.cos(ang) * rNew;
      z = Math.sin(ang) * rNew;
    }

    // Carve concave crater bowl + glowing breach notches where lava overflows the rim!
    let cascadeGlow = 0;
    for (const sp of summitCascadeSpecs) {
      const d = getAngularDist(ang, sp.ang + sp.drift * (1 - hNorm));
      if (d < 0.22) {
        cascadeGlow = Math.max(cascadeGlow, (1 - d / 0.22) * (0.45 + hNorm * 0.55));
      }
    }

    if (hNorm > 0.96 && r < VOL_TOP_R) {
      const craterDepth = (1 - r / VOL_TOP_R) * 3.6;
      y -= craterDepth;
    } else if (hNorm > 0.94) {
      // Jagged rocky crater rim teeth dipped smoothly at molten overflow breaches
      y += Math.sin(ang * 9.0) * 1.15 + Math.cos(ang * 15.0) * 0.6 - getRimNotchDepth(ang);
    }

    vPos.setXYZ(i, x, y, z);

    // Blend rock colors: dark cooled basalt -> reddish ash slopes -> glowing magma channels & rim lip!
    if (hNorm > 0.92 && r < VOL_TOP_R + 0.4) {
      tmpC.copy(cHot).lerp(cRim, THREE.MathUtils.clamp(1 - r / 6.2, 0, 1));
    } else if (cascadeGlow > 0.08) {
      tmpC.copy(cMid).lerp(cRim, THREE.MathUtils.clamp(cascadeGlow * 0.92, 0, 1));
    } else if (hNorm > 0.25) {
      tmpC.copy(cDark).lerp(cMid, hNorm * 0.85);
    } else {
      tmpC.copy(cDark).lerp(cMid, hNorm * 0.65);
    }
    vCol[i * 3] = tmpC.r;
    vCol[i * 3 + 1] = tmpC.g;
    vCol[i * 3 + 2] = tmpC.b;
  }
  volGeo.setAttribute('color', new THREE.BufferAttribute(vCol, 3));
  volGeo.computeVertexNormals();

  const volcanoMesh = new THREE.Mesh(volGeo, volMat);
  volcanoMesh.position.set(VX, VOL_BASE_Y, VZ);
  volcanoMesh.castShadow = true;
  volcanoMesh.receiveShadow = true;
  group.add(volcanoMesh);

  // Swirling incandescent magma lake brimming right inside the carved crater bowl!
  const craterLakeGeo = track(new THREE.CircleGeometry(5.15, 36));
  craterLakeGeo.rotateX(-Math.PI / 2);
  const craterLake = new THREE.Mesh(craterLakeGeo, calderaMat);
  craterLake.position.set(VX, 23.75, VZ);
  group.add(craterLake);

  // Intense warm pulsing crater point light illuminating inner cliffs & rising smoke plume!
  const craterLight = new THREE.PointLight(0xff6b1a, 95, 110, 1.3);
  craterLight.position.set(VX, 26.8, VZ);
  group.add(craterLight);

  // Second warm flank light bathing the steep volcano face in molten reflection from pouring lava!
  const flankLavaLight = new THREE.PointLight(0xff5500, 62, 65, 1.4);
  flankLavaLight.position.set(VX + 6.5, 14.2, VZ + 17.5);
  group.add(flankLavaLight);

  // 2) Flowing Terraced Lava Cascades pouring over crater rim & branching across the valley!
  const bankMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x160908,
      emissive: 0x450a0a,
      emissiveIntensity: 0.35,
      roughness: 0.86,
      metalness: 0.25,
    })
  );

  // 2a) Blazing summit lava cascades hugging the exact outer slope from crater lake straight down to the valley!
  const buildSlopePts = (ang: number, drift: number, outwardOffset: number, extraEnd?: THREE.Vector3[]) => {
    const startLake = new THREE.Vector3(VX + Math.cos(ang) * 3.8, 23.65, VZ + Math.sin(ang) * 3.8);
    const rimCrest = volcanoSurfacePoint(ang, 0.96, outwardOffset + 0.25);
    rimCrest.y = 24.15 - getRimNotchDepth(ang) * 0.45;
    const pts: THREE.Vector3[] = [startLake, rimCrest];
    [0.86, 0.72, 0.56, 0.40, 0.24, 0.11, 0.03].forEach((h, idx) => {
      const wobble = Math.sin(idx * 1.9 + ang * 3.0) * 0.032;
      const curAng = ang + drift * (1 - h) + wobble;
      const p = volcanoSurfacePoint(curAng, h, outwardOffset + (1 - h) * 0.12);
      if (h <= 0.05) {
        p.y = Math.max(p.y, heightAt(p.x, p.z) + 0.26);
      }
      pts.push(p);
    });
    if (extraEnd) pts.push(...extraEnd);
    return pts;
  };

  summitCascadeSpecs.forEach((sp, si) => {
    const slopeCurve = new THREE.CatmullRomCurve3(buildSlopePts(sp.ang, sp.drift, sp.offset));
    const chuteGeo = track(new THREE.TubeGeometry(slopeCurve, 56, sp.width * 0.62, 12, false));
    // Slightly flatten cross-section so lava spreads organically like a thick blazing sheet over rock
    const cp = chuteGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < cp.count; i++) {
      const px = cp.getX(i);
      const py = cp.getY(i);
      const pz = cp.getZ(i);
      const gY = heightAt(px, pz);
      if (py < gY + 0.12) {
        cp.setY(i, gY + 0.12);
      }
    }
    chuteGeo.computeVertexNormals();
    const chuteMesh = new THREE.Mesh(chuteGeo, summitLavaMat);
    group.add(chuteMesh);

    // Cooled dark rock crust framing each roaring summit chute
    const crustGeo = track(new THREE.TubeGeometry(slopeCurve, 44, sp.width * 0.84, 8, false));
    const crustMesh = new THREE.Mesh(crustGeo, bankMat);
    crustMesh.position.y = -0.32;
    group.add(crustMesh);

    // Glowing molten mid-slope fork splitting off primary front chutes for natural branching
    if (si === 0 || si === 3) {
      const forkDir = si === 0 ? -0.19 : 0.18;
      const forkStart = volcanoSurfacePoint(sp.ang + sp.drift * 0.44, 0.56, sp.offset + 0.08);
      const forkPts = [
        forkStart,
        volcanoSurfacePoint(sp.ang + forkDir * 0.45, 0.40, sp.offset + 0.12),
        volcanoSurfacePoint(sp.ang + forkDir * 0.85, 0.22, sp.offset + 0.16),
        volcanoSurfacePoint(sp.ang + forkDir, 0.04, sp.offset + 0.20),
      ];
      forkPts[forkPts.length - 1].y = heightAt(forkPts[forkPts.length - 1].x, forkPts[forkPts.length - 1].z) + 0.24;
      const forkCurve = new THREE.CatmullRomCurve3(forkPts);
      const forkGeo = track(new THREE.TubeGeometry(forkCurve, 32, sp.width * 0.36, 9, false));
      const forkMesh = new THREE.Mesh(forkGeo, summitLavaMat);
      group.add(forkMesh);
    }
  });

  // 2b) Valley floor lava rivers continuing seamlessly from the summit cascade aprons
  const riverPaths = [
    // Cascade #1 continuation: straight toward foreground left magma delta pool
    {
      radius: 1.55,
      pts: [
        volcanoSurfacePoint(1.28, 0.05, 0.6),
        new THREE.Vector3(-12, heightAt(-12, -16) + 0.25, -16),
        new THREE.Vector3(-10, heightAt(-10, -2) + 0.22, -2),
        new THREE.Vector3(-15, heightAt(-15, 14) + 0.2, 14),
        new THREE.Vector3(-19, heightAt(-19, 28) + 0.18, 28),
      ],
    },
    // Cascade #2 continuation: feeds the Barad-dur moat
    {
      radius: 1.35,
      pts: [
        volcanoSurfacePoint(0.32, 0.05, 0.55),
        new THREE.Vector3(-4, heightAt(-4, -27) + 0.24, -27),
      ],
    },
    // Cascade #3: East/Southeast branching river sweeping across mid-plain
    {
      radius: 1.15,
      pts: [
        new THREE.Vector3(-4, heightAt(-4, -19) + 0.22, -19),
        new THREE.Vector3(5, heightAt(5, -11) + 0.22, -11),
        new THREE.Vector3(10, heightAt(10, 4) + 0.22, 4),
        new THREE.Vector3(16, heightAt(16, 22) + 0.2, 22),
      ],
    },
    // Cascade #4 continuation: Western flank magma ribbon
    {
      radius: 1.05,
      pts: [
        volcanoSurfacePoint(1.94, 0.05, 0.55),
        new THREE.Vector3(-25, heightAt(-25, 2) + 0.22, 2),
        new THREE.Vector3(-28, heightAt(-28, 18) + 0.2, 18),
      ],
    },
    // Cascade #5: Far-right canyon fissure river
    {
      radius: 0.85,
      pts: [
        new THREE.Vector3(7, heightAt(7, -23) + 0.22, -23),
        new THREE.Vector3(17, heightAt(17, -12) + 0.22, -12),
        new THREE.Vector3(24, heightAt(24, 5) + 0.22, 5),
        new THREE.Vector3(28, heightAt(28, 22) + 0.2, 22),
      ],
    },
  ];

  riverPaths.forEach((rp) => {
    const curve = new THREE.CatmullRomCurve3(rp.pts);
    const tubeGeo = track(new THREE.TubeGeometry(curve, 44, rp.radius, 10, false));
    // Flatten gently near valley floor while preserving chute thickness where meeting volcano foot
    const tPos = tubeGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < tPos.count; i++) {
      const py = tPos.getY(i);
      if (py < 3.5) {
        const gY = heightAt(tPos.getX(i), tPos.getZ(i));
        tPos.setY(i, gY + (py - gY) * 0.28 + 0.08);
      }
    }
    tubeGeo.computeVertexNormals();
    const river = new THREE.Mesh(tubeGeo, lavaRiverMat);
    group.add(river);

    // Slightly wider cooled dark crust riverbank hugging the molten flow
    const bankGeo = track(new THREE.TubeGeometry(curve, 36, rp.radius * 1.28, 8, false));
    const bPos = bankGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < bPos.count; i++) {
      const py = bPos.getY(i);
      if (py < 3.5) {
        const gY = heightAt(bPos.getX(i), bPos.getZ(i));
        bPos.setY(i, gY + (py - gY) * 0.16);
      }
    }
    bankGeo.computeVertexNormals();
    const bank = new THREE.Mesh(bankGeo, bankMat);
    bank.position.y = -0.14;
    group.add(bank);
  });

  // Animated glowing molten droplets & splashes tumbling down the summit spillways!
  const DRIP_COUNT = 72;
  const dripGeo = track(new THREE.SphereGeometry(0.26, 6, 6));
  const dripMat = track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const dripsInst = new THREE.InstancedMesh(dripGeo, dripMat, DRIP_COUNT);
  dripsInst.frustumCulled = false;
  group.add(dripsInst);
  const dripSeeds = Array.from({ length: DRIP_COUNT }, (_, i) => {
    const sp = summitCascadeSpecs[i % summitCascadeSpecs.length];
    return {
      ang: sp.ang,
      drift: sp.drift,
      offset: sp.offset + 0.35 + (i % 3) * 0.14,
      jitter: ((i * 19) % 10 - 4.5) * 0.022,
      speed: 0.18 + (i % 5) * 0.04,
      phase: (i / DRIP_COUNT) * 1.0,
      scale: 0.55 + (i % 4) * 0.25,
    };
  });

  // Churning circular lava moat encircling Barad-dur
  const moatGeo = track(new THREE.RingGeometry(6.0, 9.9, 44));
  moatGeo.rotateX(-Math.PI / 2);
  const moat = new THREE.Mesh(moatGeo, calderaMat);
  moat.position.set(0, heightAt(0, -28) + 0.16, -28);
  group.add(moat);

  // Foreground bubbling magma delta pool for rich reflected glow
  const deltaPoolGeo = track(new THREE.CircleGeometry(4.2, 24));
  deltaPoolGeo.rotateX(-Math.PI / 2);
  const deltaPool = new THREE.Mesh(deltaPoolGeo, calderaMat);
  deltaPool.position.set(-14.5, heightAt(-14.5, 13.5) + 0.18, 13.5);
  deltaPool.scale.set(1.25, 1, 0.85);
  group.add(deltaPool);

  // 3) Hexagonal Basalt Volcanic Column Clusters framing foreground & volcano base
  const colGeo = track(new THREE.CylinderGeometry(0.46, 0.52, 1.0, 6));
  const colMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x160a0a,
      roughness: 0.72,
      metalness: 0.35,
    })
  );
  const colClusters = [
    { x: -12, z: 6, count: 7 },
    { x: 11, z: 9, count: 6 },
    { x: -8, z: -12, count: 8 },
    { x: 15, z: -18, count: 6 },
    { x: -24, z: -8, count: 9 },
  ];
  const totalCols = colClusters.reduce((s, c) => s + c.count, 0);
  const colsInst = new THREE.InstancedMesh(colGeo, colMat, totalCols);
  const dummy = new THREE.Object3D();
  let cIdx = 0;
  colClusters.forEach((cl, ci) => {
    for (let j = 0; j < cl.count; j++) {
      const a = (j / cl.count) * Math.PI * 2 + ci;
      const rr = j === 0 ? 0 : 0.78 + (j % 2) * 0.45;
      const cx = cl.x + Math.cos(a) * rr;
      const cz = cl.z + Math.sin(a) * rr;
      const h = 1.6 + ((j * 7 + ci * 3) % 5) * 0.85;
      dummy.position.set(cx, heightAt(cx, cz) + h * 0.42, cz);
      dummy.scale.set(0.85 + (j % 3) * 0.2, h, 0.85 + (j % 3) * 0.2);
      dummy.rotation.set(((j % 3) - 1) * 0.08, a, ((ci % 3) - 1) * 0.06);
      dummy.updateMatrix();
      colsInst.setMatrixAt(cIdx++, dummy.matrix);
    }
  });
  colsInst.instanceMatrix.needsUpdate = true;
  colsInst.computeBoundingSphere();
  group.add(colsInst);

  // 4) Rising Billowing Volcanic Ash & Smoke Plume illuminated orange from crater below!
  const smokeTex = createSmokePuffTexture(track);
  interface SmokePuff {
    sprite: THREE.Sprite;
    mat: THREE.SpriteMaterial;
    phase: number;
    speed: number;
    driftX: number;
    driftZ: number;
  }
  const smokePuffs: SmokePuff[] = [];
  for (let i = 0; i < 22; i++) {
    const smMat = track(
      new THREE.SpriteMaterial({
        map: smokeTex,
        color: i % 3 === 0 ? 0xf97316 : 0x5c2b1e,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      })
    );
    const sp = new THREE.Sprite(smMat);
    sp.position.set(VX, 24, VZ);
    group.add(sp);
    smokePuffs.push({
      sprite: sp,
      mat: smMat,
      phase: (i / 22) * 10,
      speed: 2.2 + (i % 4) * 0.45,
      driftX: 0.6 + ((i % 5) - 2) * 0.35,
      driftZ: ((i % 3) - 1) * 0.4,
    });
  }

  // 5) Parabolic Ballistic Lava Bombs blasting out of the crater + drifting embers
  const BOMB_COUNT = 54;
  const bombGeo = track(new THREE.SphereGeometry(0.28, 7, 7));
  const bombMat = track(new THREE.MeshBasicMaterial({ color: 0xfde047 }));
  const bombsInst = new THREE.InstancedMesh(bombGeo, bombMat, BOMB_COUNT);
  group.add(bombsInst);
  const bombSeeds = Array.from({ length: BOMB_COUNT }, (_, i) => {
    const ang = (i * 2.399963) % (Math.PI * 2);
    const speedH = 4.2 + (i % 5) * 1.45;
    return {
      vx: Math.cos(ang) * speedH,
      vz: Math.sin(ang) * speedH,
      vy: 14 + (i % 6) * 2.6,
      period: 3.1 + (i % 4) * 0.55,
      offset: (i / BOMB_COUNT) * 3.8,
      scale: 0.7 + (i % 4) * 0.38,
    };
  });

  // 6) Active foreground fumarole steam vents hissing softly near basalt ledges
  const fumarolePuffs: Array<{ sprite: THREE.Sprite; bx: number; bz: number; phase: number }> = [];
  [
    [-11.5, 5.2],
    [10.8, 8.6],
    [-7.8, -11.4],
  ].forEach(([fx, fz], fi) => {
    for (let j = 0; j < 4; j++) {
      const fMat = track(
        new THREE.SpriteMaterial({
          map: smokeTex,
          color: 0x9ca3af,
          transparent: true,
          opacity: 0.3,
          depthWrite: false,
        })
      );
      const sp = new THREE.Sprite(fMat);
      group.add(sp);
      fumarolePuffs.push({ sprite: sp, bx: fx, bz: fz, phase: fi * 1.7 + j * 0.85 });
    }
  });

  return {
    group,
    update: (_dt: number, elapsed: number) => {
      // Continuously scroll molten magma rivers DOWNHILL along TubeGeometry U axis & swirl caldera!
      lavaTex.map.offset.x = -elapsed * 0.15;
      lavaTex.map.offset.y = Math.sin(elapsed * 0.3) * 0.04;
      lavaTex.emissiveMap.offset.copy(lavaTex.map.offset);

      summitFlowTex.map.offset.x = -elapsed * 0.34;
      summitFlowTex.map.offset.y = Math.sin(elapsed * 0.55) * 0.03;
      summitFlowTex.emissiveMap.offset.copy(summitFlowTex.map.offset);

      calderaTex.map.offset.x = elapsed * 0.04;
      calderaTex.map.offset.y = Math.sin(elapsed * 0.28) * 0.08;
      calderaTex.emissiveMap.offset.copy(calderaTex.map.offset);

      // Flickering volcanic furnace under-glow & flank cascade radiance
      craterLight.intensity = 92 + Math.sin(elapsed * 5.2) * 18 + Math.cos(elapsed * 11.7) * 8;
      flankLavaLight.intensity = 58 + Math.sin(elapsed * 4.3 + 0.7) * 14;
      lavaRiverMat.emissiveIntensity = 1.48 + Math.sin(elapsed * 3.4) * 0.2;
      summitLavaMat.emissiveIntensity = 2.25 + Math.sin(elapsed * 5.0) * 0.28;
      calderaMat.emissiveIntensity = 1.78 + Math.cos(elapsed * 4.1) * 0.24;

      // Cascading incandescent lava droplets sliding down the summit slopes
      dripSeeds.forEach((ds, i) => {
        const t = (elapsed * ds.speed + ds.phase) % 1.0;
        const hNorm = THREE.MathUtils.clamp(0.96 - t * 0.93, 0.02, 0.96);
        const curAng = ds.ang + ds.drift * (1 - hNorm) + ds.jitter + Math.sin(elapsed * 2.4 + i) * 0.012;
        const p = volcanoSurfacePoint(curAng, hNorm, ds.offset + Math.sin(t * Math.PI * 5 + i) * 0.14);
        dummy.position.copy(p);
        dummy.scale.set(ds.scale, ds.scale * (1.2 + t * 0.6), ds.scale);
        dummy.updateMatrix();
        dripsInst.setMatrixAt(i, dummy.matrix);
      });
      dripsInst.instanceMatrix.needsUpdate = true;

      // Rise, billow & expand smoke puffs from fiery orange bottom to dark ash canopy
      smokePuffs.forEach((pf) => {
        const age = (elapsed * 0.35 + pf.phase) % 10;
        const t = age / 10; // 0..1
        const py = 23.5 + t * 32;
        const px = VX + Math.sin(t * 2.5 + pf.phase) * 2.2 + t * 14 * pf.driftX;
        const pz = VZ + Math.cos(t * 2.1 + pf.phase) * 1.8 + t * 8 * pf.driftZ;
        pf.sprite.position.set(px, py, pz);
        const s = 4.5 + t * 19;
        pf.sprite.scale.set(s, s * 0.85, 1);
        pf.mat.opacity = t < 0.15 ? (t / 0.15) * 0.65 : (1 - t) * 0.68;
      });

      // Parabolic ballistic lava bombs erupting gracefully out of Mount Doom!
      bombSeeds.forEach((bs, i) => {
        const t = (elapsed + bs.offset) % bs.period;
        const y = 23.0 + bs.vy * t - 4.9 * t * t;
        if (y < 2.0) {
          dummy.position.set(VX, -20, VZ);
          dummy.scale.setScalar(0.01);
        } else {
          dummy.position.set(VX + bs.vx * t, y, VZ + bs.vz * t);
          dummy.scale.setScalar(bs.scale * Math.max(0.25, 1.0 - t / (bs.period * 1.2)));
        }
        dummy.updateMatrix();
        bombsInst.setMatrixAt(i, dummy.matrix);
      });
      bombsInst.instanceMatrix.needsUpdate = true;

      // Gentle steam wisps drifting upward from foreground fumaroles
      fumarolePuffs.forEach((fp) => {
        const t = ((elapsed * 0.42 + fp.phase) % 3.4) / 3.4;
        const baseY = heightAt(fp.bx, fp.bz);
        fp.sprite.position.set(
          fp.bx + Math.sin(elapsed * 0.9 + fp.phase) * 0.45 + t * 1.2,
          baseY + 0.4 + t * 5.2,
          fp.bz + Math.cos(elapsed * 0.7 + fp.phase) * 0.4
        );
        const sc = 0.9 + t * 3.2;
        fp.sprite.scale.set(sc, sc, 1);
        (fp.sprite.material as THREE.SpriteMaterial).opacity = Math.sin(t * Math.PI) * 0.28;
      });
    },
  };
}
