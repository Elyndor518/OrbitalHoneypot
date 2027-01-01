import * as THREE from 'three';

function createHullTextureSet(maxAnisotropy: number): {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  windowEmissiveMap: THREE.CanvasTexture;
} {
  // 1. High-resolution 1024x1024 Kuat Drive Yards armor plating albedo + bump + roughness
  const size = 1024;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  aCtx.fillStyle = '#bcc5cf';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#909090';
  rCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random helper for consistent architectural hull paneling
  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Large armor bay blocks
  const rowH = 32;
  for (let y = 0; y < size; y += rowH) {
    let x = 0;
    while (x < size) {
      const w = 32 + Math.floor(nextRand() * 4) * 24;
      const tone = 166 + Math.floor((nextRand() - 0.5) * 34);
      const coolBias = Math.floor(nextRand() * 10);
      aCtx.fillStyle = `rgb(${tone}, ${tone + 4}, ${tone + 9 + coolBias})`;
      aCtx.fillRect(x + 1, y + 1, Math.min(w - 2, size - x - 1), rowH - 2);

      const bumpVal = 118 + Math.floor(nextRand() * 52);
      bCtx.fillStyle = `rgb(${bumpVal}, ${bumpVal}, ${bumpVal})`;
      bCtx.fillRect(x + 2, y + 2, Math.min(w - 4, size - x - 2), rowH - 4);

      const roughVal = 110 + Math.floor(nextRand() * 80);
      rCtx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
      rCtx.fillRect(x + 1, y + 1, Math.min(w - 2, size - x - 1), rowH - 2);

      // Sub-panel insets on some plates
      if (nextRand() > 0.52 && w >= 56) {
        const subShade = tone - 18;
        aCtx.fillStyle = `rgb(${subShade}, ${subShade + 4}, ${subShade + 10})`;
        aCtx.fillRect(x + 6, y + 6, w - 14, rowH - 12);
        bCtx.fillStyle = 'rgb(185, 185, 185)';
        bCtx.fillRect(x + 6, y + 6, w - 14, rowH - 12);
      }
      x += w;
    }
  }

  // Sharp recessed panel seam lines & weathering streaks
  aCtx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
  aCtx.lineWidth = 1.5;
  bCtx.strokeStyle = 'rgb(42, 42, 42)';
  bCtx.lineWidth = 2;

  for (let y = 0; y <= size; y += rowH) {
    aCtx.beginPath();
    aCtx.moveTo(0, y);
    aCtx.lineTo(size, y);
    aCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }

  // Subtle dark longitudinal conduit lanes
  for (let i = 0; i < 14; i++) {
    const laneY = Math.floor(nextRand() * 32) * rowH + 10;
    aCtx.fillStyle = 'rgba(51, 65, 85, 0.28)';
    aCtx.fillRect(0, laneY, size, 4);
    bCtx.fillStyle = 'rgb(60, 60, 60)';
    bCtx.fillRect(0, laneY, size, 4);
  }

  // 2. Dedicated Window/Trench Viewport Strip Emissive Texture (512x128)
  const wCanvas = document.createElement('canvas');
  wCanvas.width = 512;
  wCanvas.height = 128;
  const wCtx = wCanvas.getContext('2d')!;
  wCtx.fillStyle = '#090d16';
  wCtx.fillRect(0, 0, 512, 128);

  // Horizontal structural trench girders
  wCtx.fillStyle = '#182234';
  for (let x = 0; x < 512; x += 24) {
    wCtx.fillRect(x, 0, 5, 128);
  }
  wCtx.fillRect(0, 54, 512, 16);

  // Tiny dense rows of Star Destroyer portholes (warm & pale cyan)
  for (let row = 0; row < 6; row++) {
    const ry = 12 + row * 19;
    if (row === 2 || row === 3) continue; // middle structural beam
    for (let x = 4; x < 508; x += 6) {
      const r = nextRand();
      if (r > 0.34) continue; // clustered lights, not uniform dots
      wCtx.fillStyle = r < 0.14 ? '#fef3c7' : r < 0.26 ? '#bae6fd' : '#ffffff';
      wCtx.fillRect(x, ry, 2.5, 2);
    }
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.repeat.set(3.2, 3.2);
  albedoMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3.2, 3.2);
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3.2, 3.2);
  roughnessMap.anisotropy = maxAnisotropy;

  const windowEmissiveMap = new THREE.CanvasTexture(wCanvas);
  windowEmissiveMap.colorSpace = THREE.SRGBColorSpace;
  windowEmissiveMap.wrapS = windowEmissiveMap.wrapT = THREE.RepeatWrapping;
  windowEmissiveMap.repeat.set(5, 1);
  windowEmissiveMap.anisotropy = maxAnisotropy;

  return { albedoMap, bumpMap, roughnessMap, windowEmissiveMap };
}

const _edge1 = new THREE.Vector3();
const _edge2 = new THREE.Vector3();
const _triNorm = new THREE.Vector3();

function pushOrientedTri(
  positions: number[],
  uvs: number[],
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  outwardHint: THREE.Vector3,
  uvMode: 'top' | 'side' = 'top'
) {
  _edge1.subVectors(b, a);
  _edge2.subVectors(c, a);
  _triNorm.crossVectors(_edge1, _edge2);

  const flip = _triNorm.dot(outwardHint) < 0;
  const p1 = a;
  const p2 = flip ? c : b;
  const p3 = flip ? b : c;

  positions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z, p3.x, p3.y, p3.z);

  const projectUV = (p: THREE.Vector3): [number, number] =>
    uvMode === 'top'
      ? [p.x * 0.055 + 0.5, p.z * 0.036 + 0.5]
      : [p.z * 0.06 + 0.5, p.y * 0.35 + 0.5];

  const [u1, v1] = projectUV(p1);
  const [u2, v2] = projectUV(p2);
  const [u3, v3] = projectUV(p3);
  uvs.push(u1, v1, u2, v2, u3, v3);
}

function pushOrientedQuad(
  positions: number[],
  uvs: number[],
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  p3: THREE.Vector3,
  outwardHint: THREE.Vector3,
  uvMode: 'top' | 'side' = 'top'
) {
  pushOrientedTri(positions, uvs, p0, p1, p2, outwardHint, uvMode);
  pushOrientedTri(positions, uvs, p0, p2, p3, outwardHint, uvMode);
}

function buildFacetedGeometry(positions: number[], uvs: number[]): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds a true faceted Kuat Drive Yards wedge half-shell (upper or lower)
 * with sloped armored flanks, central spine ridge, notched stern transom, and gunwale lip.
 */
function createDaggerHullHalfGeometry(dir: 1 | -1): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];

  const bowZ = 17.6;
  const sternCornerZ = -12.2;
  const sternNotchZ = -11.0;
  const halfW = 9.35;
  const notchHalfW = 4.4;

  const gunwaleY = dir * 0.2;
  const bowEdgeY = dir * 0.14;
  const bowSpineY = dir * 0.24;
  const sternRidgeY = dir * 1.24;
  const sternNotchEdgeY = dir * 0.84;

  const bowTip = new THREE.Vector3(0, bowEdgeY, bowZ);
  const bowSpine = new THREE.Vector3(0, bowSpineY, 16.4);
  const portGunwale = new THREE.Vector3(-halfW, gunwaleY, sternCornerZ);
  const stbdGunwale = new THREE.Vector3(halfW, gunwaleY, sternCornerZ);
  const portNotch = new THREE.Vector3(-notchHalfW, sternNotchEdgeY, sternNotchZ);
  const stbdNotch = new THREE.Vector3(notchHalfW, sternNotchEdgeY, sternNotchZ);
  const sternRidge = new THREE.Vector3(0, sternRidgeY, sternNotchZ);

  // Port & starboard main sloped upper/lower armor plates
  const upDir = new THREE.Vector3(0, dir, 0);
  pushOrientedTri(pos, uv, bowTip, bowSpine, portGunwale, new THREE.Vector3(-0.35, dir, 0.08));
  pushOrientedTri(pos, uv, bowSpine, sternRidge, portGunwale, new THREE.Vector3(-0.35, dir, 0.08));
  pushOrientedTri(pos, uv, portGunwale, sternRidge, portNotch, new THREE.Vector3(-0.2, dir, -0.15));

  pushOrientedTri(pos, uv, bowTip, stbdGunwale, bowSpine, new THREE.Vector3(0.35, dir, 0.08));
  pushOrientedTri(pos, uv, bowSpine, stbdGunwale, sternRidge, new THREE.Vector3(0.35, dir, 0.08));
  pushOrientedTri(pos, uv, stbdGunwale, stbdNotch, sternRidge, new THREE.Vector3(0.2, dir, -0.15));

  // Gunwale vertical armor rim leading into the equatorial trench
  const portRimIn = new THREE.Vector3(-halfW, dir * 0.09, sternCornerZ);
  const stbdRimIn = new THREE.Vector3(halfW, dir * 0.09, sternCornerZ);
  const bowRimIn = new THREE.Vector3(0, dir * 0.07, bowZ);
  pushOrientedQuad(pos, uv, bowTip, portGunwale, portRimIn, bowRimIn, new THREE.Vector3(-1, 0, 0.3), 'side');
  pushOrientedQuad(pos, uv, bowTip, bowRimIn, stbdRimIn, stbdGunwale, new THREE.Vector3(1, 0, 0.3), 'side');

  // Stern transom wall closing the wedge back
  const portBase = new THREE.Vector3(-halfW, dir * 0.09, sternCornerZ);
  const stbdBase = new THREE.Vector3(halfW, dir * 0.09, sternCornerZ);
  const portNotchBase = new THREE.Vector3(-notchHalfW, dir * 0.09, sternNotchZ);
  const stbdNotchBase = new THREE.Vector3(notchHalfW, dir * 0.09, sternNotchZ);
  const sternBaseCenter = new THREE.Vector3(0, dir * 0.09, sternNotchZ);

  pushOrientedQuad(pos, uv, portGunwale, portNotch, portNotchBase, portBase, new THREE.Vector3(0, 0, -1), 'side');
  pushOrientedQuad(pos, uv, portNotch, sternRidge, sternBaseCenter, portNotchBase, new THREE.Vector3(0, 0, -1), 'side');
  pushOrientedQuad(pos, uv, sternRidge, stbdNotch, stbdNotchBase, sternBaseCenter, new THREE.Vector3(0, 0, -1), 'side');
  pushOrientedQuad(pos, uv, stbdNotch, stbdGunwale, stbdBase, stbdNotchBase, new THREE.Vector3(0, 0, -1), 'side');

  // Inner cap at equatorial trench plane so no gaps show at grazing angles
  pushOrientedTri(pos, uv, bowRimIn, portRimIn, sternBaseCenter, upDir.clone().negate());
  pushOrientedTri(pos, uv, bowRimIn, sternBaseCenter, stbdRimIn, upDir.clone().negate());

  return buildFacetedGeometry(pos, uv);
}

/**
 * Builds a sloped trapezoidal superstructure deck ("city" terrace) with angled armor walls.
 */
function createSlopedTerraceGeometry(
  frontZ: number,
  rearZ: number,
  frontHalfW: number,
  rearHalfW: number,
  height: number,
  bevelInset: number
): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];

  const flb = new THREE.Vector3(-frontHalfW, 0, frontZ);
  const frb = new THREE.Vector3(frontHalfW, 0, frontZ);
  const rlb = new THREE.Vector3(-rearHalfW, 0, rearZ);
  const rrb = new THREE.Vector3(rearHalfW, 0, rearZ);

  const flt = new THREE.Vector3(-Math.max(0.25, frontHalfW - bevelInset), height, frontZ - bevelInset * 0.9);
  const frt = new THREE.Vector3(Math.max(0.25, frontHalfW - bevelInset), height, frontZ - bevelInset * 0.9);
  const rlt = new THREE.Vector3(-Math.max(0.4, rearHalfW - bevelInset), height, rearZ + bevelInset * 0.45);
  const rrt = new THREE.Vector3(Math.max(0.4, rearHalfW - bevelInset), height, rearZ + bevelInset * 0.45);

  // Top deck
  pushOrientedQuad(pos, uv, flt, rlt, rrt, frt, new THREE.Vector3(0, 1, 0), 'top');
  // Front sloped glacis
  pushOrientedQuad(pos, uv, flb, flt, frt, frb, new THREE.Vector3(0, 0.35, 1), 'side');
  // Port & starboard sloped walls
  pushOrientedQuad(pos, uv, rlb, rlt, flt, flb, new THREE.Vector3(-1, 0.25, 0.2), 'side');
  pushOrientedQuad(pos, uv, frb, frt, rrt, rrb, new THREE.Vector3(1, 0.25, 0.2), 'side');
  // Rear wall
  pushOrientedQuad(pos, uv, rrb, rrt, rlt, rlb, new THREE.Vector3(0, 0.2, -1), 'side');

  return buildFacetedGeometry(pos, uv);
}

/**
 * Builds the iconic swept-back trapezoidal Command Tower Neck.
 */
function createCommandNeckGeometry(): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];

  const bFL = new THREE.Vector3(-0.78, 0, 1.35);
  const bFR = new THREE.Vector3(0.78, 0, 1.35);
  const bRL = new THREE.Vector3(-0.96, 0, -1.25);
  const bRR = new THREE.Vector3(0.96, 0, -1.25);

  // Swept aft & slightly tapered at top
  const tFL = new THREE.Vector3(-0.62, 2.55, 0.65);
  const tFR = new THREE.Vector3(0.62, 2.55, 0.65);
  const tRL = new THREE.Vector3(-0.78, 2.55, -1.45);
  const tRR = new THREE.Vector3(0.78, 2.55, -1.45);

  pushOrientedQuad(pos, uv, bFL, tFL, tFR, bFR, new THREE.Vector3(0, 0.25, 1), 'side');
  pushOrientedQuad(pos, uv, bRL, tRL, tFL, bFL, new THREE.Vector3(-1, 0.1, 0), 'side');
  pushOrientedQuad(pos, uv, bFR, tFR, tRR, bRR, new THREE.Vector3(1, 0.1, 0), 'side');
  pushOrientedQuad(pos, uv, bRR, tRR, tRL, bRL, new THREE.Vector3(0, -0.1, -1), 'side');
  pushOrientedQuad(pos, uv, tFL, tRL, tRR, tFR, new THREE.Vector3(0, 1, 0), 'top');

  return buildFacetedGeometry(pos, uv);
}

/**
 * Builds the wide chamfered trapezoidal Imperial Bridge Head.
 */
function createBridgeHeadGeometry(): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];

  // Trapezoidal cross-section: narrower at bottom, wider across the upper bridge wings
  const bFL = new THREE.Vector3(-2.85, 0, 0.82);
  const bFR = new THREE.Vector3(2.85, 0, 0.82);
  const bRL = new THREE.Vector3(-2.5, 0, -0.92);
  const bRR = new THREE.Vector3(2.5, 0, -0.92);

  const tFL = new THREE.Vector3(-3.35, 0.96, 0.66);
  const tFR = new THREE.Vector3(3.35, 0.96, 0.66);
  const tRL = new THREE.Vector3(-2.9, 0.96, -0.82);
  const tRR = new THREE.Vector3(2.9, 0.96, -0.82);

  pushOrientedQuad(pos, uv, tFL, tRL, tRR, tFR, new THREE.Vector3(0, 1, 0), 'top');
  pushOrientedQuad(pos, uv, bFL, bFR, bRR, bRL, new THREE.Vector3(0, -1, 0), 'top');
  pushOrientedQuad(pos, uv, bFL, tFL, tFR, bFR, new THREE.Vector3(0, 0, 1), 'side');
  pushOrientedQuad(pos, uv, bRL, tRL, tFL, bFL, new THREE.Vector3(-1, 0, 0), 'side');
  pushOrientedQuad(pos, uv, bFR, tFR, tRR, bRR, new THREE.Vector3(1, 0, 0), 'side');
  pushOrientedQuad(pos, uv, bRR, tRR, tRL, bRL, new THREE.Vector3(0, 0, -1), 'side');

  return buildFacetedGeometry(pos, uv);
}

export interface StarDestroyerHandle {
  group: THREE.Group;
  engineCores: THREE.Mesh[];
  enginePlumes: THREE.Mesh[];
  tieEscorts: THREE.Group[];
  hitProxy: THREE.Mesh;
}

export function createImperialStarDestroyer(
  maxAnisotropy: number,
  disposables: { dispose: () => void }[]
): StarDestroyerHandle {
  const group = new THREE.Group();

  const { albedoMap, bumpMap, roughnessMap, windowEmissiveMap } = createHullTextureSet(maxAnisotropy);

  const hullLightMat = new THREE.MeshStandardMaterial({
    map: albedoMap,
    bumpMap,
    bumpScale: 0.08,
    roughnessMap,
    color: 0xd0d7e0,
    emissive: 0x1e293b,
    emissiveIntensity: 0.12,
    roughness: 0.56,
    metalness: 0.42,
    fog: false,
  });

  const hullMidMat = new THREE.MeshStandardMaterial({
    map: albedoMap,
    bumpMap,
    bumpScale: 0.06,
    roughnessMap,
    color: 0x9aa6b5,
    emissive: 0x0f172a,
    emissiveIntensity: 0.14,
    roughness: 0.62,
    metalness: 0.48,
    fog: false,
  });

  const darkTrenchMat = new THREE.MeshStandardMaterial({
    color: 0x1a2332,
    emissive: 0x090f1a,
    emissiveIntensity: 0.2,
    roughness: 0.72,
    metalness: 0.74,
    fog: false,
  });

  const trenchWindowMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0xffffff,
    emissiveMap: windowEmissiveMap,
    emissiveIntensity: 1.05,
    roughness: 0.6,
    metalness: 0.5,
    fog: false,
  });

  const engineGlowMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    fog: false,
  });

  const plumeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });

  const bridgeLitMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7,
    fog: false,
  });

  const shieldCageMat = new THREE.LineBasicMaterial({
    color: 0x475569,
    transparent: true,
    opacity: 0.7,
    fog: false,
  });

  disposables.push(
    albedoMap,
    bumpMap,
    roughnessMap,
    windowEmissiveMap,
    hullLightMat,
    hullMidMat,
    darkTrenchMat,
    trenchWindowMat,
    engineGlowMat,
    plumeMat,
    bridgeLitMat,
    shieldCageMat
  );

  // 1. Primary Faceted Dagger Wedge Hull (Upper + Lower + Recessed Equatorial Trench)
  const upperHullGeo = createDaggerHullHalfGeometry(1);
  const upperHull = new THREE.Mesh(upperHullGeo, hullLightMat);
  group.add(upperHull);

  const lowerHullGeo = createDaggerHullHalfGeometry(-1);
  const lowerHull = new THREE.Mesh(lowerHullGeo, hullMidMat);
  group.add(lowerHull);
  disposables.push(upperHullGeo, lowerHullGeo);

  // Recessed lit equatorial trench core running along the perimeter between upper & lower wedges
  const trenchShape = new THREE.Shape();
  trenchShape.moveTo(0, -17.15);
  trenchShape.lineTo(-8.92, 11.9);
  trenchShape.lineTo(-4.2, 10.75);
  trenchShape.lineTo(4.2, 10.75);
  trenchShape.lineTo(8.92, 11.9);
  trenchShape.closePath();
  const trenchGeo = new THREE.ExtrudeGeometry(trenchShape, {
    depth: 0.22,
    bevelEnabled: false,
  });
  trenchGeo.rotateX(-Math.PI / 2);
  trenchGeo.computeVertexNormals();
  const trenchCore = new THREE.Mesh(trenchGeo, trenchWindowMat);
  trenchCore.position.y = -0.11;
  group.add(trenchCore);
  disposables.push(trenchGeo);

  // Central Dorsal Ridge Spine (runs from near bow into the superstructure)
  const spineGeo = createSlopedTerraceGeometry(15.6, -10.8, 0.26, 0.72, 0.34, 0.14);
  const spineMesh = new THREE.Mesh(spineGeo, hullMidMat);
  spineMesh.position.y = 0.24;
  group.add(spineMesh);
  disposables.push(spineGeo);

  // 2. Ventral Reactor Bulb, Armored Keel & Recessed Main Hangar Bay
  const ventralKeelGeo = createSlopedTerraceGeometry(8.5, -10.4, 2.2, 3.9, 0.55, 0.6);
  ventralKeelGeo.rotateZ(Math.PI);
  const ventralKeel = new THREE.Mesh(ventralKeelGeo, hullMidMat);
  ventralKeel.position.y = -0.68;
  group.add(ventralKeel);
  disposables.push(ventralKeelGeo);

  const reactorBulbGeo = new THREE.SphereGeometry(1.65, 20, 14);
  reactorBulbGeo.scale(1.18, 0.52, 1.32);
  const reactorBulb = new THREE.Mesh(reactorBulbGeo, hullLightMat);
  reactorBulb.position.set(0, -1.25, -4.6);
  group.add(reactorBulb);

  const reactorRingGeo = new THREE.TorusGeometry(1.38, 0.08, 8, 24);
  reactorRingGeo.rotateX(Math.PI / 2);
  const reactorRing = new THREE.Mesh(reactorRingGeo, darkTrenchMat);
  reactorRing.position.set(0, -1.42, -4.6);
  group.add(reactorRing);
  disposables.push(reactorBulbGeo, reactorRingGeo);

  // Recessed Main Hangar Bay under midships
  const hangarLipGeo = new THREE.BoxGeometry(2.8, 0.34, 3.6);
  const hangarLip = new THREE.Mesh(hangarLipGeo, darkTrenchMat);
  hangarLip.position.set(0, -0.96, 1.8);
  group.add(hangarLip);

  const hangarInnerGlowGeo = new THREE.PlaneGeometry(1.9, 2.55);
  hangarInnerGlowGeo.rotateX(Math.PI / 2);
  const hangarInnerGlow = new THREE.Mesh(hangarInnerGlowGeo, bridgeLitMat);
  hangarInnerGlow.position.set(0, -1.14, 1.8);
  group.add(hangarInnerGlow);

  // Tiny docked Imperial shuttle silhouette inside hangar glow
  const shuttleGeo = new THREE.ConeGeometry(0.16, 0.45, 4);
  shuttleGeo.rotateX(Math.PI / 2);
  const shuttle = new THREE.Mesh(shuttleGeo, darkTrenchMat);
  shuttle.position.set(0, -1.2, 2.0);
  group.add(shuttle);
  disposables.push(hangarLipGeo, hangarInnerGlowGeo, shuttleGeo);

  // 3. Three-Tier Stepped Trapezoidal Superstructure ("The City")
  const tier1Geo = createSlopedTerraceGeometry(6.8, -10.8, 3.65, 5.85, 0.78, 0.42);
  const tier1 = new THREE.Mesh(tier1Geo, hullLightMat);
  tier1.position.y = 0.72;
  group.add(tier1);

  // Illuminated window rim under tier 2
  const tier1RimGeo = createSlopedTerraceGeometry(3.2, -10.5, 2.75, 4.4, 0.16, 0.06);
  const tier1Rim = new THREE.Mesh(tier1RimGeo, trenchWindowMat);
  tier1Rim.position.y = 1.48;
  group.add(tier1Rim);

  const tier2Geo = createSlopedTerraceGeometry(3.0, -10.4, 2.55, 4.2, 0.74, 0.36);
  const tier2 = new THREE.Mesh(tier2Geo, hullMidMat);
  tier2.position.y = 1.62;
  group.add(tier2);

  const tier2RimGeo = createSlopedTerraceGeometry(-0.4, -10.0, 1.78, 2.78, 0.14, 0.05);
  const tier2Rim = new THREE.Mesh(tier2RimGeo, trenchWindowMat);
  tier2Rim.position.y = 2.34;
  group.add(tier2Rim);

  const tier3Geo = createSlopedTerraceGeometry(-0.6, -9.8, 1.65, 2.55, 0.68, 0.28);
  const tier3 = new THREE.Mesh(tier3Geo, hullLightMat);
  tier3.position.y = 2.46;
  group.add(tier3);

  disposables.push(tier1Geo, tier1RimGeo, tier2Geo, tier2RimGeo, tier3Geo);

  // 4. High-Density Surface Greeble Architecture via InstancedMesh (140+ armor blocks)
  const greebleGeo = new THREE.BoxGeometry(1, 1, 1);
  const greebleTransforms: { pos: THREE.Vector3; scale: THREE.Vector3; rotY: number }[] = [];

  let gSeed = 9173;
  const gRand = () => {
    gSeed = (gSeed * 48271) % 2147483647;
    return (gSeed - 1) / 2147483646;
  };

  // Helper returning exact Y on upper wedge surface at (x, z)
  const upperHullSurfaceY = (x: number, z: number) => {
    const t = THREE.MathUtils.clamp((17.6 - z) / 29.8, 0, 1);
    const maxHalfW = Math.max(0.4, t * 9.35);
    const lat = THREE.MathUtils.clamp(Math.abs(x) / maxHalfW, 0, 1);
    const spineH = THREE.MathUtils.lerp(0.22, 1.24, t);
    const edgeH = THREE.MathUtils.lerp(0.14, 0.2, t);
    return THREE.MathUtils.lerp(spineH, edgeH, lat);
  };

  // Hull flank greeble plates (port & starboard symmetric + asymmetric mechanical housings)
  for (let i = 0; i < 64; i++) {
    const z = THREE.MathUtils.lerp(-10.2, 12.8, gRand());
    const t = (17.6 - z) / 29.8;
    const maxW = t * 8.1;
    if (maxW < 1.3) continue;
    const xOffset = THREE.MathUtils.lerp(1.15, maxW - 0.55, gRand());
    const side = i % 2 === 0 ? 1 : -1;
    const x = side * xOffset;
    const y = upperHullSurfaceY(x, z);
    const sx = 0.3 + gRand() * 0.65;
    const sy = 0.08 + gRand() * 0.14;
    const sz = 0.45 + gRand() * 1.15;
    greebleTransforms.push({
      pos: new THREE.Vector3(x, y + sy * 0.32, z),
      scale: new THREE.Vector3(sx, sy, sz),
      rotY: side * -0.18,
    });
  }

  // Superstructure terrace "city" greeble details
  const terraceDefs = [
    { frontZ: 5.8, rearZ: -10.0, frontW: 2.9, rearW: 4.8, y: 1.5 },
    { frontZ: 2.1, rearZ: -9.6, frontW: 1.9, rearW: 3.4, y: 2.36 },
    { frontZ: -1.1, rearZ: -9.2, frontW: 1.1, rearW: 1.9, y: 3.14 },
  ];
  terraceDefs.forEach((td) => {
    for (let i = 0; i < 24; i++) {
      const u = gRand();
      const z = THREE.MathUtils.lerp(td.rearZ, td.frontZ, u);
      const halfSpan = THREE.MathUtils.lerp(td.rearW, td.frontW, u) * 0.85;
      const x = (gRand() * 2 - 1) * halfSpan;
      const sx = 0.22 + gRand() * 0.42;
      const sy = 0.12 + gRand() * 0.22;
      const sz = 0.28 + gRand() * 0.65;
      greebleTransforms.push({
        pos: new THREE.Vector3(x, td.y + sy * 0.45, z),
        scale: new THREE.Vector3(sx, sy, sz),
        rotY: 0,
      });
    }
  });

  // Side trench greeble ribs
  for (let i = 0; i < 24; i++) {
    const z = THREE.MathUtils.lerp(-10.5, 13.5, i / 23);
    const t = (17.6 - z) / 29.8;
    const xRim = t * 9.05;
    for (const side of [-1, 1] as const) {
      greebleTransforms.push({
        pos: new THREE.Vector3(side * xRim, 0, z),
        scale: new THREE.Vector3(0.26, 0.2, 0.48),
        rotY: side * -0.3,
      });
    }
  }

  const greebles = new THREE.InstancedMesh(greebleGeo, hullMidMat, greebleTransforms.length);
  const gDummy = new THREE.Object3D();
  greebleTransforms.forEach((gt, idx) => {
    gDummy.position.copy(gt.pos);
    gDummy.rotation.set(0, gt.rotY, 0);
    gDummy.scale.copy(gt.scale);
    gDummy.updateMatrix();
    greebles.setMatrixAt(idx, gDummy.matrix);
  });
  greebles.instanceMatrix.needsUpdate = true;
  greebles.computeBoundingSphere();
  group.add(greebles);
  disposables.push(greebleGeo);

  // 5. 8 Heavy Dual Turbolaser & Ion Cannon Turrets flanking the superstructure
  const turretBaseGeo = new THREE.BoxGeometry(0.46, 0.24, 0.56);
  const barrelGeo = new THREE.CylinderGeometry(0.032, 0.038, 0.48, 6);
  barrelGeo.rotateX(Math.PI / 2);
  disposables.push(turretBaseGeo, barrelGeo);

  for (let i = 0; i < 4; i++) {
    const zPos = 3.6 - i * 2.55;
    const xOff = 3.85 + i * 0.45;
    const yBase = upperHullSurfaceY(xOff, zPos) + 0.14;
    for (const side of [-1, 1] as const) {
      const turretGrp = new THREE.Group();
      turretGrp.position.set(side * xOff, yBase, zPos);

      const base = new THREE.Mesh(turretBaseGeo, hullLightMat);
      turretGrp.add(base);

      for (const bx of [-0.11, 0.11]) {
        const barrel = new THREE.Mesh(barrelGeo, darkTrenchMat);
        barrel.position.set(bx, 0.08, 0.34);
        barrel.rotation.x = -0.15;
        turretGrp.add(barrel);
      }
      group.add(turretGrp);
    }
  }

  // 6. Swept Command Tower Neck, Chamfered Bridge Head & Geodesic Shield Domes
  const towerRoot = new THREE.Group();
  towerRoot.position.set(0, 3.05, -7.85);
  group.add(towerRoot);

  const neckGeo = createCommandNeckGeometry();
  const neckMesh = new THREE.Mesh(neckGeo, hullMidMat);
  towerRoot.add(neckMesh);

  // Rear cooling radiator fins & vertical neck armor ribs
  const neckFinGeo = new THREE.BoxGeometry(0.16, 2.25, 0.65);
  for (const fx of [-0.45, 0, 0.45]) {
    const fin = new THREE.Mesh(neckFinGeo, darkTrenchMat);
    fin.position.set(fx, 1.25, -1.32);
    fin.rotation.x = 0.08;
    towerRoot.add(fin);
  }

  const bridgeHeadGeo = createBridgeHeadGeometry();
  const bridgeHead = new THREE.Mesh(bridgeHeadGeo, hullLightMat);
  bridgeHead.position.set(0, 2.45, -0.35);
  towerRoot.add(bridgeHead);

  // Recessed Bridge Viewport Bay + Warm Command Deck Window Glow
  const viewportBayGeo = new THREE.BoxGeometry(4.2, 0.24, 0.16);
  const viewportBay = new THREE.Mesh(viewportBayGeo, darkTrenchMat);
  viewportBay.position.set(0, 2.86, 0.42);
  towerRoot.add(viewportBay);

  const bridgeGlowGeo = new THREE.BoxGeometry(3.85, 0.1, 0.08);
  const bridgeGlow = new THREE.Mesh(bridgeGlowGeo, bridgeLitMat);
  bridgeGlow.position.set(0, 2.86, 0.48);
  towerRoot.add(bridgeGlow);

  // Twin KDY ISD-72z Geodesic Deflector Shield Domes + Wireframe Geodesic Cage
  const domeStanchionGeo = new THREE.CylinderGeometry(0.32, 0.46, 0.46, 8);
  const domeSphereGeo = new THREE.IcosahedronGeometry(0.64, 1);
  const domeCageGeo = new THREE.EdgesGeometry(domeSphereGeo, 8);
  for (const side of [-1, 1] as const) {
    const stanchion = new THREE.Mesh(domeStanchionGeo, darkTrenchMat);
    stanchion.position.set(side * 2.22, 3.6, -0.45);
    towerRoot.add(stanchion);

    const dome = new THREE.Mesh(domeSphereGeo, hullLightMat);
    dome.position.set(side * 2.22, 4.18, -0.45);
    towerRoot.add(dome);

    const cage = new THREE.LineSegments(domeCageGeo, shieldCageMat);
    cage.position.copy(dome.position);
    cage.scale.setScalar(1.015);
    towerRoot.add(cage);
  }

  // Central Targeting & Tractor-Beam Tower with T-bar Antenna Crosspiece
  const mastBaseGeo = new THREE.BoxGeometry(0.42, 1.15, 0.48);
  const mastBase = new THREE.Mesh(mastBaseGeo, hullMidMat);
  mastBase.position.set(0, 3.88, -0.42);
  towerRoot.add(mastBase);

  const mastCrossGeo = new THREE.BoxGeometry(1.45, 0.14, 0.18);
  const mastCross = new THREE.Mesh(mastCrossGeo, darkTrenchMat);
  mastCross.position.set(0, 4.46, -0.42);
  towerRoot.add(mastCross);

  const mastSpireGeo = new THREE.BoxGeometry(0.12, 0.45, 0.12);
  const mastSpire = new THREE.Mesh(mastSpireGeo, darkTrenchMat);
  mastSpire.position.set(0, 4.65, -0.42);
  towerRoot.add(mastSpire);

  disposables.push(
    neckGeo,
    neckFinGeo,
    bridgeHeadGeo,
    viewportBayGeo,
    bridgeGlowGeo,
    domeStanchionGeo,
    domeSphereGeo,
    domeCageGeo,
    mastBaseGeo,
    mastCrossGeo,
    mastSpireGeo
  );

  // 7. Stern Engine Block + 3 Main Destroyer-I & 4 Gemon-4 Auxiliary Ion Engines + Plumes
  const engineBayGeo = new THREE.BoxGeometry(11.4, 1.65, 1.35);
  const engineBay = new THREE.Mesh(engineBayGeo, darkTrenchMat);
  engineBay.position.set(0, 0, -11.4);
  group.add(engineBay);
  disposables.push(engineBayGeo);

  const engineCores: THREE.Mesh[] = [];
  const enginePlumes: THREE.Mesh[] = [];

  const mainBellGeo = new THREE.CylinderGeometry(0.84, 1.04, 1.3, 20);
  mainBellGeo.rotateX(Math.PI / 2);
  const mainCollarGeo = new THREE.TorusGeometry(0.88, 0.09, 8, 20);
  const mainCoreGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.2, 20);
  mainCoreGeo.rotateX(Math.PI / 2);
  const mainPlumeGeo = new THREE.ConeGeometry(0.76, 3.6, 18, 1, true);
  mainPlumeGeo.rotateX(-Math.PI / 2);
  mainPlumeGeo.translate(0, 0, -1.8);

  for (const xPos of [-2.45, 0, 2.45]) {
    const bell = new THREE.Mesh(mainBellGeo, darkTrenchMat);
    bell.position.set(xPos, 0, -12.15);
    group.add(bell);

    const collar = new THREE.Mesh(mainCollarGeo, hullMidMat);
    collar.position.set(xPos, 0, -12.76);
    group.add(collar);

    const core = new THREE.Mesh(mainCoreGeo, engineGlowMat);
    core.position.set(xPos, 0, -12.74);
    group.add(core);
    engineCores.push(core);

    const plume = new THREE.Mesh(mainPlumeGeo, plumeMat);
    plume.position.set(xPos, 0, -12.75);
    group.add(plume);
    enginePlumes.push(plume);
  }

  const auxBellGeo = new THREE.CylinderGeometry(0.45, 0.56, 1.0, 14);
  auxBellGeo.rotateX(Math.PI / 2);
  const auxCoreGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.16, 14);
  auxCoreGeo.rotateX(Math.PI / 2);
  const auxPlumeGeo = new THREE.ConeGeometry(0.38, 2.1, 14, 1, true);
  auxPlumeGeo.rotateX(-Math.PI / 2);
  auxPlumeGeo.translate(0, 0, -1.05);

  const auxCoords: [number, number][] = [
    [-4.45, 0.34],
    [-4.45, -0.34],
    [4.45, 0.34],
    [4.45, -0.34],
  ];
  auxCoords.forEach(([ax, ay]) => {
    const bell = new THREE.Mesh(auxBellGeo, darkTrenchMat);
    bell.position.set(ax, ay, -12.05);
    group.add(bell);

    const core = new THREE.Mesh(auxCoreGeo, engineGlowMat);
    core.position.set(ax, ay, -12.48);
    group.add(core);
    engineCores.push(core);

    const plume = new THREE.Mesh(auxPlumeGeo, plumeMat);
    plume.position.set(ax, ay, -12.48);
    group.add(plume);
    enginePlumes.push(plume);
  });

  disposables.push(
    mainBellGeo,
    mainCollarGeo,
    mainCoreGeo,
    mainPlumeGeo,
    auxBellGeo,
    auxCoreGeo,
    auxPlumeGeo
  );

  // Stern engine glow point light illuminating the rear transom & cowlings
  const thrusterLight = new THREE.PointLight(0x38bdf8, 16, 28);
  thrusterLight.position.set(0, 0.25, -14.2);
  group.add(thrusterLight);

  // 8. Two Detailed Hexagonal TIE/ln Fighter Escorts
  const tieEscorts: THREE.Group[] = [];
  const tiePodGeo = new THREE.SphereGeometry(0.22, 12, 10);
  const tieViewportGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.06, 8);
  tieViewportGeo.rotateX(Math.PI / 2);
  const tieStrutGeo = new THREE.BoxGeometry(0.74, 0.07, 0.11);
  // True hexagonal TIE solar wing panel
  const tieWingGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.045, 6);
  tieWingGeo.rotateZ(Math.PI / 2);
  const tieWingRimGeo = new THREE.EdgesGeometry(tieWingGeo, 15);
  disposables.push(tiePodGeo, tieViewportGeo, tieStrutGeo, tieWingGeo, tieWingRimGeo);

  const tieSpecs: [number, number, number][] = [
    [-11.2, 2.35, 5.2],
    [10.4, -1.55, 3.0],
  ];
  tieSpecs.forEach(([tx, ty, tz]) => {
    const tie = new THREE.Group();
    tie.position.set(tx, ty, tz);

    const pod = new THREE.Mesh(tiePodGeo, hullLightMat);
    const viewport = new THREE.Mesh(tieViewportGeo, darkTrenchMat);
    viewport.position.set(0, 0, 0.19);
    const strut = new THREE.Mesh(tieStrutGeo, hullMidMat);

    const wingL = new THREE.Mesh(tieWingGeo, darkTrenchMat);
    wingL.position.x = -0.38;
    const rimL = new THREE.LineSegments(tieWingRimGeo, shieldCageMat);
    rimL.position.x = -0.38;

    const wingR = new THREE.Mesh(tieWingGeo, darkTrenchMat);
    wingR.position.x = 0.38;
    const rimR = new THREE.LineSegments(tieWingRimGeo, shieldCageMat);
    rimR.position.x = 0.38;

    tie.add(pod, viewport, strut, wingL, rimL, wingR, rimR);
    group.add(tie);
    tieEscorts.push(tie);
  });

  // 9. Invisible raycast bounding proxy for hover/click Easter egg
  const hitGeo = new THREE.BoxGeometry(19.5, 8.8, 31);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitProxy = new THREE.Mesh(hitGeo, hitMat);
  hitProxy.position.set(0, 1.8, 1.8);
  hitProxy.userData.targetKind = 'stardestroyer';
  group.add(hitProxy);
  disposables.push(hitGeo, hitMat);

  return { group, engineCores, enginePlumes, tieEscorts, hitProxy };
}
