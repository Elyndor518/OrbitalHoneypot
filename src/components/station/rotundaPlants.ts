import * as THREE from 'three';

type TrackFn = <T extends { dispose(): void }>(d: T) => T;

function createMonsteraLeafTexture(track: TrackFn, variant: 'monstera' | 'ficus' | 'palm'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  if (variant === 'monstera') {
    // Heart-shaped glossy tropical Monstera leaf with natural splits & fine veins
    const g = ctx.createLinearGradient(128, 20, 128, 240);
    g.addColorStop(0, '#1f6e3a');
    g.addColorStop(0.55, '#195c30');
    g.addColorStop(1, '#103e20');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(128, 240);
    ctx.bezierCurveTo(60, 238, 22, 178, 30, 112);
    ctx.bezierCurveTo(36, 58, 86, 22, 128, 12);
    ctx.bezierCurveTo(170, 22, 220, 58, 226, 112);
    ctx.bezierCurveTo(234, 178, 196, 238, 128, 240);
    ctx.closePath();
    ctx.fill();

    // Carve natural Monstera fenestration slits
    ctx.globalCompositeOperation = 'destination-out';
    [
      [42, 92, 92, 108, 10],
      [34, 138, 88, 146, 11],
      [46, 184, 96, 182, 10],
      [214, 92, 164, 108, 10],
      [222, 138, 168, 146, 11],
      [210, 184, 160, 182, 10],
    ].forEach(([x1, y1, x2, y2, w]) => {
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    ctx.globalCompositeOperation = 'source-over';

    // Luminous midrib & curved lateral veins
    ctx.strokeStyle = 'rgba(134, 239, 172, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 236);
    ctx.lineTo(128, 24);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    for (let v = 0; v < 6; v++) {
      const y0 = 60 + v * 28;
      ctx.beginPath();
      ctx.moveTo(128, y0);
      ctx.quadraticCurveTo(96, y0 - 10, 56, y0 - 20);
      ctx.moveTo(128, y0);
      ctx.quadraticCurveTo(160, y0 - 10, 200, y0 - 20);
      ctx.stroke();
    }
  } else if (variant === 'ficus') {
    // Glossy elliptical pointed Ficus/Strelitzia leaf blade
    const g = ctx.createLinearGradient(80, 18, 180, 240);
    g.addColorStop(0, '#368a44');
    g.addColorStop(0.5, '#226634');
    g.addColorStop(1, '#12401f');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(128, 248);
    ctx.bezierCurveTo(64, 210, 58, 118, 128, 10);
    ctx.bezierCurveTo(198, 118, 192, 210, 128, 248);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(187, 247, 208, 0.38)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(128, 246);
    ctx.lineTo(128, 18);
    ctx.stroke();
    ctx.lineWidth = 1.3;
    for (let v = 0; v < 8; v++) {
      const y0 = 48 + v * 22;
      const spread = Math.sin((v / 8) * Math.PI) * 48 + 12;
      ctx.beginPath();
      ctx.moveTo(128, y0);
      ctx.quadraticCurveTo(128 - spread * 0.55, y0 - 8, 128 - spread, y0 - 18);
      ctx.moveTo(128, y0);
      ctx.quadraticCurveTo(128 + spread * 0.55, y0 - 8, 128 + spread, y0 - 18);
      ctx.stroke();
    }
  } else {
    // Delicate arched pinnate fern / parlor palm frond
    ctx.strokeStyle = '#1f5e32';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 250);
    ctx.lineTo(128, 16);
    ctx.stroke();
    for (let p = 0; p < 12; p++) {
      const py = 232 - p * 17.5;
      const len = Math.sin(((p + 0.8) / 13.5) * Math.PI) * 96 + 18;
      [-1, 1].forEach((s) => {
        ctx.fillStyle = p % 2 === 0 ? '#277a3f' : '#2e8a48';
        ctx.beginPath();
        ctx.moveTo(128, py);
        ctx.quadraticCurveTo(128 + s * len * 0.55, py - 11, 128 + s * len, py - 16);
        ctx.quadraticCurveTo(128 + s * len * 0.5, py + 4, 128, py + 3);
        ctx.closePath();
        ctx.fill();
      });
    }
  }

  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOrganicSoilTexture(track: TrackFn): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#241812';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = (i * 73) % 256;
    const y = (i * 139) % 256;
    const r = 1 + (i % 4) * 1.1;
    ctx.fillStyle =
      i % 7 === 0
        ? 'rgba(120, 88, 62, 0.55)'
        : i % 3 === 0
          ? 'rgba(64, 42, 28, 0.65)'
          : 'rgba(18, 12, 8, 0.72)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCurvedLeafGeo(track: TrackFn, width: number, length: number, droop = 0.24): THREE.BufferGeometry {
  const geo = track(new THREE.PlaneGeometry(width, length, 4, 6));
  // Shift pivot to stem base (y=0 -> length)
  geo.translate(0, length * 0.5, 0);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp(y / length, 0, 1);
    // Arch gracefully downward & subtle V-cup along central midrib
    const archZ = Math.pow(t, 1.8) * length * droop;
    const cupZ = -Math.abs(x / (width * 0.5)) * 0.035;
    pos.setZ(i, archZ + cupZ);
  }
  geo.computeVertexNormals();
  return geo;
}

export interface RotundaPlantKit {
  buildPod: (variantIdx: number, seed: number) => THREE.Group;
}

export function createRotundaPlantKit(
  track: TrackFn,
  maxAnisotropy: number
): RotundaPlantKit {
  // Architectural tapered ceramic/titanium planter LatheGeometry profile
  const planterPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.34, 0.06),
    new THREE.Vector2(0.42, 0.36),
    new THREE.Vector2(0.46, 0.62),
    new THREE.Vector2(0.44, 0.7),
    new THREE.Vector2(0.4, 0.7),
    new THREE.Vector2(0.39, 0.63),
    new THREE.Vector2(0.01, 0.63),
  ];
  const planterGeo = track(new THREE.LatheGeometry(planterPts, 28));
  const plinthRingGeo = track(new THREE.CylinderGeometry(0.34, 0.36, 0.065, 24));
  const rimLedGeo = track(new THREE.TorusGeometry(0.435, 0.014, 8, 32));
  const soilGeo = track(new THREE.CircleGeometry(0.395, 24));
  soilGeo.rotateX(-Math.PI / 2);

  const ceramicMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbe4ee,
      roughness: 0.36,
      metalness: 0.14,
      clearcoat: 0.42,
      clearcoatRoughness: 0.28,
    })
  );
  const plinthMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.38 })
  );
  const ledMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.05,
      roughness: 0.2,
    })
  );
  const soilTex = createOrganicSoilTexture(track);
  soilTex.anisotropy = maxAnisotropy;
  const soilMat = track(new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.96, metalness: 0.02 }));
  const barkMat = track(new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.88, metalness: 0.03 }));
  const stemGreenMat = track(new THREE.MeshStandardMaterial({ color: 0x225a32, roughness: 0.68, metalness: 0.04 }));
  const pebbleMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72, metalness: 0.08 }));
  const pebbleDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.68, metalness: 0.1 }));

  const monsteraTex = createMonsteraLeafTexture(track, 'monstera');
  const ficusTex = createMonsteraLeafTexture(track, 'ficus');
  const palmTex = createMonsteraLeafTexture(track, 'palm');
  [monsteraTex, ficusTex, palmTex].forEach((t) => {
    t.anisotropy = maxAnisotropy;
  });

  const monsteraMat = track(
    new THREE.MeshPhysicalMaterial({
      map: monsteraTex,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.35,
      clearcoatRoughness: 0.32,
    })
  );
  const ficusMat = track(
    new THREE.MeshPhysicalMaterial({
      map: ficusTex,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.38,
      metalness: 0.03,
      clearcoat: 0.3,
      clearcoatRoughness: 0.35,
    })
  );
  const palmMat = track(
    new THREE.MeshStandardMaterial({
      map: palmTex,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
      roughness: 0.56,
      metalness: 0.02,
    })
  );

  const monsteraLeafGeo = createCurvedLeafGeo(track, 0.52, 0.58, 0.34);
  const ficusLeafGeo = createCurvedLeafGeo(track, 0.24, 0.36, 0.22);
  const palmLeafGeo = createCurvedLeafGeo(track, 0.44, 0.92, 0.46);
  const pebbleGeo = track(new THREE.DodecahedronGeometry(0.055, 1));
  const shadowGeo = track(new THREE.CircleGeometry(0.56, 24));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = track(
    new THREE.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.45, depthWrite: false })
  );

  const buildPod = (variantIdx: number, seed: number): THREE.Group => {
    const pod = new THREE.Group();

    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.position.y = 0.012;
    pod.add(shadow);

    const plinth = new THREE.Mesh(plinthRingGeo, plinthMat);
    plinth.position.y = 0.032;
    pod.add(plinth);

    const pot = new THREE.Mesh(planterGeo, ceramicMat);
    pot.castShadow = true;
    pot.receiveShadow = true;
    pod.add(pot);

    const led = new THREE.Mesh(rimLedGeo, ledMat);
    led.rotation.x = Math.PI / 2;
    led.position.y = 0.695;
    pod.add(led);

    const soil = new THREE.Mesh(soilGeo, soilMat);
    soil.position.y = 0.642;
    pod.add(soil);

    // Decorative river pebbles scattered naturally atop soil
    for (let p = 0; p < 7; p++) {
      const pa = p * 2.1 + seed;
      const pr = 0.14 + (p % 3) * 0.085;
      const peb = new THREE.Mesh(pebbleGeo, p % 2 === 0 ? pebbleMat : pebbleDarkMat);
      peb.scale.set(1.1 + (p % 2) * 0.35, 0.52, 0.88 + (p % 3) * 0.2);
      peb.position.set(Math.cos(pa) * pr, 0.655, Math.sin(pa) * pr);
      peb.rotation.y = pa * 0.7;
      pod.add(peb);
    }

    if (variantIdx % 3 === 0) {
      // Sculptural tropical Monstera deliciosa arrangement
      const stemCount = 8;
      for (let i = 0; i < stemCount; i++) {
        const ang = (i / stemCount) * Math.PI * 2 + seed * 0.4;
        const height = 0.68 + (i % 3) * 0.26;
        const reach = 0.24 + (i % 3) * 0.16;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(ang) * 0.06, 0.64, Math.sin(ang) * 0.06),
          new THREE.Vector3(Math.cos(ang) * (reach * 0.55), 0.64 + height * 0.68, Math.sin(ang) * (reach * 0.55)),
          new THREE.Vector3(Math.cos(ang) * reach, 0.64 + height, Math.sin(ang) * reach),
        ]);
        const stem = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 8, 0.015, 6, false)), stemGreenMat);
        stem.castShadow = true;
        pod.add(stem);

        const tip = curve.getPoint(1);
        const leaf = new THREE.Mesh(monsteraLeafGeo, monsteraMat);
        leaf.position.copy(tip);
        leaf.rotation.order = 'YXZ';
        leaf.rotation.y = -ang + Math.PI * 0.5;
        leaf.rotation.x = 0.55 + (i % 3) * 0.16;
        const sc = 0.78 + (i % 3) * 0.18;
        leaf.scale.setScalar(sc);
        leaf.castShadow = true;
        pod.add(leaf);
      }
    } else if (variantIdx % 3 === 1) {
      // Graceful branched indoor Ficus tree with organic curved trunks & layered canopy leaves
      const branches = [
        { tx: -0.14, ty: 1.92, tz: 0.08 },
        { tx: 0.18, ty: 1.68, tz: -0.12 },
        { tx: 0.02, ty: 1.46, tz: 0.18 },
      ];
      branches.forEach((b, bi) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.62, 0),
          new THREE.Vector3(b.tx * 0.35, 0.62 + (b.ty - 0.62) * 0.48, b.tz * 0.35),
          new THREE.Vector3(b.tx, b.ty, b.tz),
        ]);
        const trunk = new THREE.Mesh(
          track(new THREE.TubeGeometry(curve, 12, bi === 0 ? 0.042 : 0.028, 8, false)),
          barkMat
        );
        trunk.castShadow = true;
        pod.add(trunk);

        // Dense airy crown of curved individual glossy ficus leaves around each branch tip
        const tip = new THREE.Vector3(b.tx, b.ty, b.tz);
        for (let l = 0; l < 12; l++) {
          const la = (l / 12) * Math.PI * 2 + bi * 1.1;
          const elev = ((l % 3) - 1) * 0.32;
          const rOff = 0.08 + (l % 3) * 0.09;
          const leaf = new THREE.Mesh(ficusLeafGeo, ficusMat);
          leaf.position.set(
            tip.x + Math.cos(la) * rOff,
            tip.y + elev * 0.25 + (l % 2) * 0.08,
            tip.z + Math.sin(la) * rOff
          );
          leaf.rotation.order = 'YXZ';
          leaf.rotation.y = -la + Math.PI * 0.5;
          leaf.rotation.x = 0.72 + elev * 0.55;
          leaf.scale.setScalar(0.82 + (l % 3) * 0.2);
          leaf.castShadow = true;
          pod.add(leaf);
        }
      });
    } else {
      // Elegant arching Kentia / Parlor palm cluster with delicate feathery fronds
      const frondCount = 9;
      for (let i = 0; i < frondCount; i++) {
        const ang = (i / frondCount) * Math.PI * 2 + seed * 0.7;
        const inner = i % 3 === 0;
        const frond = new THREE.Mesh(palmLeafGeo, palmMat);
        frond.position.set(Math.cos(ang) * 0.05, 0.68, Math.sin(ang) * 0.05);
        frond.rotation.order = 'YXZ';
        frond.rotation.y = -ang + Math.PI * 0.5;
        frond.rotation.x = inner ? 0.26 : 0.68;
        frond.scale.setScalar(inner ? 1.08 : 0.88 + (i % 2) * 0.16);
        frond.castShadow = true;
        pod.add(frond);
      }
      // Subtle lower trailing accent blades around rim
      for (let f = 0; f < 5; f++) {
        const fa = (f / 5) * Math.PI * 2 + 0.35;
        const accent = new THREE.Mesh(ficusLeafGeo, ficusMat);
        accent.position.set(Math.cos(fa) * 0.18, 0.66, Math.sin(fa) * 0.18);
        accent.rotation.order = 'YXZ';
        accent.rotation.y = -fa + Math.PI * 0.5;
        accent.rotation.x = 1.28;
        accent.scale.setScalar(0.75);
        pod.add(accent);
      }
    }

    return pod;
  };

  return { buildPod };
}
