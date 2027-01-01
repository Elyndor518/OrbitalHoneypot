import * as THREE from 'three';
import { buildFrenchTrawler, buildRealisticSailShip } from './realisticAssets';

export interface HorizonLifeResult {
  update: (
    elapsed: number,
    shipPos: THREE.Vector3,
    eraIdx: number,
    trafficType: 'birds' | 'airship' | 'prop_plane' | 'jet' | 'satellites',
    atSea: boolean,
    showCoast?: boolean
  ) => void;
}

export function buildHorizonLife(
  scene: THREE.Scene,
  track: <T extends { dispose: () => void }>(item: T) => T
): HorizonLifeResult {
  const root = new THREE.Group();
  scene.add(root);

  // Seagulls with realistic arched dual-segment wings circling harbor & ship
  const seagullMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide })
  );
  const tipMat = track(
    new THREE.MeshBasicMaterial({ color: 0x334155, side: THREE.DoubleSide })
  );
  const seagulls: { g: THREE.Group; phase: number; r: number; h: number; spd: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.08, 0.34, 4, 6)), seagullMat);
    body.rotation.x = Math.PI / 2;
    const lw = new THREE.Group();
    const lIn = new THREE.Mesh(track(new THREE.PlaneGeometry(0.46, 0.2)), seagullMat);
    lIn.position.x = -0.23;
    const lOut = new THREE.Mesh(track(new THREE.PlaneGeometry(0.38, 0.14)), tipMat);
    lOut.position.set(-0.6, -0.05, 0.04);
    lOut.rotation.z = 0.28;
    lw.add(lIn, lOut);
    const rw = new THREE.Group();
    const rIn = new THREE.Mesh(track(new THREE.PlaneGeometry(0.46, 0.2)), seagullMat);
    rIn.position.x = 0.23;
    const rOut = new THREE.Mesh(track(new THREE.PlaneGeometry(0.38, 0.14)), tipMat);
    rOut.position.set(0.6, -0.05, 0.04);
    rOut.rotation.z = -0.28;
    rw.add(rIn, rOut);
    g.add(lw, rw, body);
    root.add(g);
    seagulls.push({
      g,
      phase: i * 0.9,
      r: 18 + (i % 4) * 11,
      h: 11 + (i % 3) * 4.5,
      spd: 0.24 + (i % 3) * 0.07,
    });
  }

  // =========================================================================
  // REALISTIC LEAPING DOLPHINS (inspired directly by attached photo!)
  // =========================================================================
  const createDolphinSkinTexture = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    // U = around circumference (0 = top dorsal center, 0.25 = right flank, 0.5 = bottom belly, 0.75 = left flank, 1 = top dorsal)
    // V = along body (0 = tail tip, 1 = beak tip)
    // Base glossy charcoal-slate dorsal tone
    const baseGrad = ctx.createLinearGradient(0, 0, 512, 0);
    baseGrad.addColorStop(0.0, '#2c333c');
    baseGrad.addColorStop(0.14, '#3d4550');
    baseGrad.addColorStop(0.24, '#5a636e');
    baseGrad.addColorStop(0.30, '#e8eef2');
    baseGrad.addColorStop(0.50, '#f4f7f9');
    baseGrad.addColorStop(0.70, '#e8eef2');
    baseGrad.addColorStop(0.76, '#5a636e');
    baseGrad.addColorStop(0.86, '#3d4550');
    baseGrad.addColorStop(1.0, '#2c333c');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Soft curved dorsal cape widening smoothly around mid-back & darkening over the melon & tail stock
    ctx.fillStyle = 'rgba(34, 40, 48, 0.72)';
    for (const side of [0, 1]) {
      ctx.beginPath();
      if (side === 0) {
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(105, 90, 138, 220, 128, 360);
        ctx.bezierCurveTo(118, 430, 88, 475, 58, 512);
        ctx.lineTo(0, 512);
      } else {
        ctx.moveTo(512, 0);
        ctx.bezierCurveTo(407, 90, 374, 220, 384, 360);
        ctx.bezierCurveTo(394, 430, 424, 475, 454, 512);
        ctx.lineTo(512, 512);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Iconic bright crisp lateral blaze swooping along mid-flank + subtle dark stripe separating belly
    ctx.strokeStyle = 'rgba(24, 30, 38, 0.65)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(116, 460);
    ctx.bezierCurveTo(156, 360, 166, 225, 132, 85);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(396, 460);
    ctx.bezierCurveTo(356, 360, 346, 225, 380, 85);
    ctx.stroke();

    // Soft bright white flank highlight (matching gleaming sunlit side in the photo!)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.beginPath();
    ctx.ellipse(180, 255, 26, 130, 0.08, 0, Math.PI * 2);
    ctx.ellipse(332, 255, 26, 130, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Subtle warm beige-grey cheek & beak tip accent near jaw (top of V -> y=0..65 on canvas flipped)
    ctx.fillStyle = 'rgba(138, 126, 114, 0.32)';
    ctx.beginPath();
    ctx.ellipse(162, 72, 28, 36, -0.35, 0, Math.PI * 2);
    ctx.ellipse(350, 72, 28, 36, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Dark beak upper ridge & subtle glossy smiling mouth crease along rostrum
    ctx.fillStyle = '#2d333b';
    ctx.beginPath();
    ctx.ellipse(0, 18, 86, 42, 0, 0, Math.PI * 2);
    ctx.ellipse(512, 18, 86, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(22, 26, 30, 0.85)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(75, 42);
    ctx.quadraticCurveTo(138, 52, 168, 72);
    ctx.moveTo(437, 42);
    ctx.quadraticCurveTo(374, 52, 344, 72);
    ctx.stroke();

    // Very subtle natural skin mottling / water sheen lines
    for (let i = 0; i < 160; i++) {
      const rx = Math.random() * 512;
      const ry = Math.random() * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(15,23,32,0.05)';
      ctx.beginPath();
      ctx.ellipse(rx, ry, 2 + Math.random() * 8, 1 + Math.random() * 14, Math.random() * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };

  // Sculpted parametric lofted dolphin body (head at +Z, tail at -Z, gently arched back!)
  const createDolphinBodyGeo = (): THREE.BufferGeometry => {
    const lengthSegs = 38;
    const radSegs = 26;
    // Profile table: [z, halfWidthX, halfHeightTop, halfHeightBot, spineY]
    const profile: [number, number, number, number, number][] = [
      [-1.58, 0.025, 0.025, 0.025, -0.18],
      [-1.42, 0.052, 0.068, 0.062, -0.14],
      [-1.18, 0.088, 0.125, 0.105, -0.07],
      [-0.86, 0.145, 0.195, 0.165, 0.02],
      [-0.50, 0.215, 0.270, 0.230, 0.10],
      [-0.12, 0.268, 0.320, 0.268, 0.16],
      [0.26, 0.285, 0.332, 0.278, 0.18],
      [0.62, 0.262, 0.305, 0.248, 0.15],
      [0.92, 0.212, 0.258, 0.192, 0.08], // Rounded melon forehead
      [1.14, 0.135, 0.148, 0.122, 0.00], // Cheek taper / crease to beak
      [1.24, 0.095, 0.082, 0.072, -0.04], // Rostrum base
      [1.46, 0.062, 0.050, 0.044, -0.06], // Slender beak shaft
      [1.60, 0.022, 0.020, 0.018, -0.07], // Rounded beak tip
    ];

    const sample = (t: number) => {
      const zMin = profile[0][0];
      const zMax = profile[profile.length - 1][0];
      const z = zMin + (zMax - zMin) * t;
      let i = 0;
      while (i < profile.length - 2 && profile[i + 1][0] < z) i++;
      const a = profile[i];
      const b = profile[i + 1];
      const f = (z - a[0]) / Math.max(0.0001, b[0] - a[0]);
      const sm = f * f * (3 - 2 * f);
      return {
        z,
        wx: THREE.MathUtils.lerp(a[1], b[1], sm),
        ht: THREE.MathUtils.lerp(a[2], b[2], sm),
        hb: THREE.MathUtils.lerp(a[3], b[3], sm),
        sy: THREE.MathUtils.lerp(a[4], b[4], sm),
      };
    };

    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let li = 0; li <= lengthSegs; li++) {
      const v = li / lengthSegs;
      const p = sample(v);
      for (let ri = 0; ri <= radSegs; ri++) {
        const u = ri / radSegs;
        const theta = u * Math.PI * 2; // 0 = top (+Y), PI/2 = right (+X), PI = bottom (-Y), 3PI/2 = left (-X)
        const sx = Math.sin(theta);
        const cy = Math.cos(theta);
        // Slightly keel-tapered dorsal ridge on the rear peduncle
        const pedFactor = THREE.MathUtils.clamp((0.35 - v) / 0.35, 0, 1);
        const x = sx * p.wx * (1 - pedFactor * 0.12 * Math.abs(cy));
        const y = p.sy + cy * (cy >= 0 ? p.ht : p.hb);
        positions.push(x, y, p.z);
        // v=1 (nose) maps to canvas top y=0 (Three.js v=1 -> top)
        uvs.push(u, v);
      }
    }
    const stride = radSegs + 1;
    for (let li = 0; li < lengthSegs; li++) {
      for (let ri = 0; ri < radSegs; ri++) {
        const a = li * stride + ri;
        const b = a + stride;
        const c = b + 1;
        const d = a + 1;
        indices.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  // Sculpted falcate curved dorsal fin
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0.28, 0.0);
  dorsalShape.bezierCurveTo(0.18, 0.18, 0.0, 0.36, -0.24, 0.42);
  dorsalShape.bezierCurveTo(-0.16, 0.28, -0.14, 0.16, -0.28, 0.0);
  dorsalShape.closePath();
  const dorsalGeo = track(
    new THREE.ExtrudeGeometry(dorsalShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 3,
    })
  );
  dorsalGeo.translate(0, 0, -0.018);
  dorsalGeo.rotateY(-Math.PI / 2);

  // Sculpted swept pectoral flipper (swept back & tapered cleanly)
  const flipperShape = new THREE.Shape();
  flipperShape.moveTo(0.16, 0.0);
  flipperShape.bezierCurveTo(0.08, -0.22, -0.06, -0.44, -0.28, -0.52);
  flipperShape.bezierCurveTo(-0.20, -0.32, -0.14, -0.16, -0.10, 0.0);
  flipperShape.closePath();
  const flipperGeo = track(
    new THREE.ExtrudeGeometry(flipperShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    })
  );
  flipperGeo.translate(0, 0, -0.012);
  flipperGeo.rotateY(-Math.PI / 2);

  // Sculpted crescent notched tail fluke
  const flukeShape = new THREE.Shape();
  flukeShape.moveTo(0.0, 0.16);
  flukeShape.bezierCurveTo(0.16, 0.12, 0.34, -0.02, 0.48, -0.18);
  flukeShape.bezierCurveTo(0.26, -0.10, 0.12, -0.06, 0.0, -0.01); // Central crisp notch!
  flukeShape.bezierCurveTo(-0.12, -0.06, -0.26, -0.10, -0.48, -0.18);
  flukeShape.bezierCurveTo(-0.34, -0.02, -0.16, 0.12, 0.0, 0.16);
  const flukeGeo = track(
    new THREE.ExtrudeGeometry(flukeShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    })
  );
  flukeGeo.translate(0, 0, -0.012);
  flukeGeo.rotateX(Math.PI / 2);

  const dolphinSkinTex = track(createDolphinSkinTexture());
  const dolphinBodyGeo = track(createDolphinBodyGeo());
  const dolphinMat = track(
    new THREE.MeshStandardMaterial({
      map: dolphinSkinTex,
      roughness: 0.14,
      metalness: 0.22,
    })
  );
  const dolphinFinMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2a313a,
      roughness: 0.16,
      metalness: 0.24,
    })
  );
  const dolphinEyeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0a0d12, roughness: 0.05, metalness: 0.65 })
  );
  const dolphinEyeGeo = track(new THREE.SphereGeometry(0.026, 10, 8));
  const splashRingMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xf1f8fe,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const splashDropMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe8f4fd,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    })
  );

  const dolphins: {
    g: THREE.Group;
    tailGrp: THREE.Group;
    splashRing: THREE.Mesh;
    drops: { m: THREE.Mesh; vx: number; vy: number; vz: number }[];
    phase: number;
    side: number;
    distOffset: number;
    jumpSpeed: number;
  }[] = [];

  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(dolphinBodyGeo, dolphinMat);
    const dorsal = new THREE.Mesh(dorsalGeo, dolphinFinMat);
    dorsal.position.set(0, 0.44, -0.02);

    const flipL = new THREE.Mesh(flipperGeo, dolphinFinMat);
    flipL.position.set(-0.22, 0.04, 0.46);
    flipL.rotation.set(0.28, 0.08, -0.46);

    const flipR = new THREE.Mesh(flipperGeo, dolphinFinMat);
    flipR.position.set(0.22, 0.04, 0.46);
    flipR.rotation.set(0.28, -0.08, 0.46);

    const tailGrp = new THREE.Group();
    tailGrp.position.set(0, -0.17, -1.52);
    const fluke = new THREE.Mesh(flukeGeo, dolphinFinMat);
    tailGrp.add(fluke);

    for (const sideX of [-1, 1]) {
      const eye = new THREE.Mesh(dolphinEyeGeo, dolphinEyeMat);
      eye.position.set(sideX * 0.148, 0.06, 1.04);
      g.add(eye);
    }

    // Trailing water spray droplets clinging underneath the arching belly & tail
    const drops: { m: THREE.Mesh; vx: number; vy: number; vz: number }[] = [];
    for (let di = 0; di < 14; di++) {
      const dm = new THREE.Mesh(track(new THREE.SphereGeometry(0.032 + (di % 3) * 0.015, 6, 6)), splashDropMat);
      dm.visible = false;
      root.add(dm);
      drops.push({
        m: dm,
        vx: (Math.sin(di * 3.1) - 0.1) * 0.9,
        vy: 0.4 + (di % 5) * 0.35,
        vz: -0.4 - (di % 4) * 0.4,
      });
    }

    const splashRing = new THREE.Mesh(
      track(new THREE.RingGeometry(0.42, 0.95, 24)),
      track(splashRingMat.clone())
    );
    splashRing.rotation.x = -Math.PI / 2;
    splashRing.visible = false;
    root.add(splashRing);

    g.add(body, dorsal, flipL, flipR, tailGrp);
    g.scale.setScalar(1.06 + (i % 2) * 0.12);
    root.add(g);
    dolphins.push({
      g,
      tailGrp,
      splashRing,
      drops,
      phase: i * 1.45,
      side: i % 2 === 0 ? 1 : -1,
      distOffset: (i < 2 ? 0 : 3.2),
      jumpSpeed: 0.68 + (i % 2) * 0.08,
    });
  }

  // Glowing navigation buoys floating in open sea
  const buoyRedMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48 }));
  const buoyGreenMat = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.48 }));
  const buoys: { g: THREE.Group; offset: THREE.Vector3; phase: number }[] = [];
  [
    { x: 26, z: 32, red: true },
    { x: -24, z: 48, red: false },
    { x: 52, z: 95, red: true },
  ].forEach((b, idx) => {
    const g = new THREE.Group();
    const base = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.92, 1.25, 1.6, 14)),
      b.red ? buoyRedMat : buoyGreenMat
    );
    const mast = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.09, 0.14, 2.4, 10)),
      b.red ? buoyRedMat : buoyGreenMat
    );
    mast.position.y = 1.9;
    const light = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.22, 10, 10)),
      track(new THREE.MeshBasicMaterial({ color: b.red ? 0xff4444 : 0x44ff77 }))
    );
    light.position.y = 3.2;
    g.add(base, mast, light);
    scene.add(g);
    buoys.push({ g, offset: new THREE.Vector3(b.x, -1.6, b.z), phase: idx * 1.4 });
  });

  // REALISTIC DISTANT SHIPS (replacing the old dark boxes!)
  // Modern/20th-century eras: French fishing trawlers inspired by LA PASTENAGUE
  // Historic era (1642–1829): curved tall sailing ships
  const trawlerConfigs = [
    {
      hullColor: '#15803d',
      trimColor: '#16a34a',
      name: 'LA PASTENAGUE',
      portName: 'OLÉRON',
      regCode: 'IO.660600',
      netColor: '#0d9488',
      hasRayEmblem: true,
    },
    {
      hullColor: '#b91c1c',
      trimColor: '#dc2626',
      name: 'SAINT-ELME',
      portName: 'LA ROCHELLE',
      regCode: 'LR.724108',
      netColor: '#0284c7',
      hasRayEmblem: false,
    },
  ];
  const distantShips: { root: THREE.Group; trawler: THREE.Group; sail: THREE.Group }[] = [];
  for (let i = 0; i < 2; i++) {
    const dg = new THREE.Group();
    const trawler = buildFrenchTrawler({ ...trawlerConfigs[i], scale: 1.05 }, track);
    const sail = buildRealisticSailShip(track);
    sail.scale.setScalar(1.0);
    dg.add(trawler, sail);
    root.add(dg);
    distantShips.push({ root: dg, trawler, sail });
  }

  // Sky traffic: Airship (1830-1939), Prop plane (1940-1969), Jet with contrail (1970-2019), Satellites (2020+)
  const airship = new THREE.Group();
  const blimp = new THREE.Mesh(
    track(new THREE.SphereGeometry(4.5, 18, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0xcbc2ae, roughness: 0.65 }))
  );
  blimp.scale.set(1, 0.72, 2.8);
  const finMat = track(new THREE.MeshStandardMaterial({ color: 0x8c2d2d, roughness: 0.6 }));
  for (const r of [0, Math.PI / 2]) {
    const fin = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 4.6, 2.8)), finMat);
    fin.position.z = -9.8;
    fin.rotation.z = r;
    airship.add(fin);
  }
  const gondola = new THREE.Mesh(
    track(new THREE.CapsuleGeometry(0.58, 2.6, 6, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.55 }))
  );
  gondola.rotation.x = Math.PI / 2;
  gondola.position.y = -3.8;
  airship.add(blimp, gondola);
  root.add(airship);

  const jetGroup = new THREE.Group();
  const jetMat = track(new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }));
  const fuselage = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.45, 5.2, 6, 10)), jetMat);
  fuselage.rotation.x = Math.PI / 2;
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 1.2);
  wingShape.lineTo(3.8, -0.6);
  wingShape.lineTo(3.6, -1.1);
  wingShape.lineTo(0, -0.2);
  wingShape.lineTo(-3.6, -1.1);
  wingShape.lineTo(-3.8, -0.6);
  wingShape.closePath();
  const wingsGeo = track(new THREE.ExtrudeGeometry(wingShape, { depth: 0.14, bevelEnabled: false }));
  wingsGeo.rotateX(Math.PI / 2);
  const wings = new THREE.Mesh(wingsGeo, jetMat);
  const contrail = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.55, 36)),
    track(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
      })
    )
  );
  contrail.rotation.x = Math.PI / 2;
  contrail.position.z = -21;
  jetGroup.add(fuselage, wings, contrail);
  root.add(jetGroup);

  const satellites: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const sg = new THREE.Group();
    const dot = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.55, 8, 8)),
      track(new THREE.MeshBasicMaterial({ color: 0x7dd3fc }))
    );
    sg.add(dot);
    root.add(sg);
    satellites.push(sg);
  }

  const update = (
    elapsed: number,
    shipPos: THREE.Vector3,
    eraIdx: number,
    trafficType: 'birds' | 'airship' | 'prop_plane' | 'jet' | 'satellites',
    atSea: boolean,
    showCoast = true
  ) => {
    seagulls.forEach((sg) => {
      const a = elapsed * sg.spd + sg.phase;
      sg.g.position.set(
        shipPos.x + Math.cos(a) * sg.r,
        sg.h + Math.sin(a * 1.4) * 1.4,
        shipPos.z + Math.sin(a) * sg.r
      );
      sg.g.rotation.y = -a;
      const flap = Math.sin(elapsed * 5.6 + sg.phase) * 0.42;
      sg.g.children[0].rotation.z = flap;
      sg.g.children[1].rotation.z = -flap;
    });

    dolphins.forEach((d, idx) => {
      d.g.visible = atSea;
      if (!atSea) {
        d.splashRing.visible = false;
        d.drops.forEach((dr) => {
          dr.m.visible = false;
        });
        return;
      }
      const cycle = 5.4;
      const t = (elapsed * d.jumpSpeed + d.phase) % cycle;
      const jumpDur = 2.35;
      const jumping = t < jumpDur;
      const u = jumping ? t / jumpDur : 0;
      const arc = jumping ? Math.sin(u * Math.PI) : -1;
      const baseX = shipPos.x + d.side * (8.2 + d.distOffset);
      const baseZ = shipPos.z + 2.5 + (t - jumpDur * 0.5) * 6.2;

      d.g.position.set(
        baseX + Math.sin(u * Math.PI) * d.side * 0.55,
        -2.0 + (jumping ? arc * 2.85 - 0.15 : -1.8),
        baseZ
      );
      // Graceful nose-up breach -> level peak -> nose-down dive with subtle playful bank
      d.g.rotation.x = jumping ? -Math.cos(u * Math.PI) * 0.78 : 0;
      d.g.rotation.z = jumping ? d.side * Math.sin(u * Math.PI) * 0.16 : 0;
      d.g.rotation.y = Math.sin(elapsed * 0.6 + idx) * 0.06;
      // Flexing tail fluke swimming thrust
      d.tailGrp.rotation.x = Math.sin(elapsed * (jumping ? 7.5 : 4.2) + d.phase) * 0.34;

      // Expanding white foam splash ring when dolphin exits & re-enters the water!
      const exitWindow = u > 0.0 && u < 0.34;
      const entryWindow = u > 0.76 && u <= 1.0;
      if (jumping && (exitWindow || entryWindow)) {
        const w = exitWindow ? u / 0.34 : (u - 0.76) / 0.24;
        d.splashRing.visible = true;
        d.splashRing.position.set(baseX, -1.86, baseZ + (exitWindow ? -0.9 : 0.9));
        const sc = 0.75 + w * 2.6;
        d.splashRing.scale.set(sc, sc, 1);
        const rm = d.splashRing.material as THREE.MeshBasicMaterial;
        rm.opacity = (1 - w) * 0.72;
      } else {
        d.splashRing.visible = false;
      }

      // Glistening water spray droplets trailing off the dolphin's arched belly & tail
      d.drops.forEach((dr, di) => {
        if (!jumping || u < 0.08 || u > 0.94) {
          dr.m.visible = false;
          return;
        }
        dr.m.visible = true;
        const spread = (di / d.drops.length) * 0.5 + 0.12;
        dr.m.position.set(
          d.g.position.x + dr.vx * spread * 1.4,
          Math.max(-1.88, d.g.position.y - 0.18 - di * 0.095 + Math.sin(u * Math.PI) * 0.25),
          d.g.position.z + dr.vz * spread * 1.8 - di * 0.08
        );
      });
    });

    buoys.forEach((b) => {
      b.g.visible = showCoast;
      if (!showCoast) return;
      b.g.position.set(
        b.offset.x,
        b.offset.y + Math.sin(elapsed * 1.4 + b.phase) * 0.25,
        b.offset.z
      );
      b.g.rotation.z = Math.sin(elapsed * 1.1 + b.phase) * 0.09;
    });

    const showSails = eraIdx >= 5;
    distantShips.forEach((ds, idx) => {
      const a = elapsed * (0.048 + idx * 0.016) + idx * 2.8 + 0.6;
      const dist = 62 + idx * 34;
      ds.root.position.set(
        shipPos.x + Math.cos(a) * dist,
        -1.35 + Math.sin(elapsed * 1.2 + idx * 2.1) * 0.24,
        shipPos.z + Math.sin(a) * dist
      );
      // Local bow points along +Z; circle tangent as `a` grows is (-sin(a), +cos(a)), matching yaw = -a!
      ds.root.rotation.y = -a;
      ds.root.rotation.z = Math.sin(elapsed * 0.95 + idx) * 0.045;
      ds.trawler.visible = !showSails;
      ds.sail.visible = showSails;
    });

    airship.visible = trafficType === 'airship';
    if (airship.visible) {
      const ax = ((elapsed * 4.5) % 260) - 130;
      airship.position.set(shipPos.x + ax, 44, shipPos.z - 88);
      airship.rotation.y = Math.PI / 2;
    }

    jetGroup.visible = trafficType === 'jet' || trafficType === 'prop_plane';
    if (jetGroup.visible) {
      const speed = trafficType === 'jet' ? 18 : 9;
      const jx = ((elapsed * speed) % 340) - 170;
      jetGroup.position.set(shipPos.x + jx, trafficType === 'jet' ? 78 : 48, shipPos.z - 125);
      jetGroup.rotation.y = Math.PI / 2;
      contrail.visible = trafficType === 'jet';
    }

    satellites.forEach((s, idx) => {
      s.visible = trafficType === 'satellites';
      if (!s.visible) return;
      const sa = elapsed * (0.14 + idx * 0.05) + idx * 1.5;
      s.position.set(
        shipPos.x + Math.cos(sa) * 185,
        105 + idx * 14,
        shipPos.z + Math.sin(sa) * 155
      );
    });
  };

  return { update };
}
