import * as THREE from 'three';

type LonLatPoly = [number, number][];

// Geographic [lon, lat] continent & major island outlines aligned with latLonToVec3
const LAND_POLYGONS: { pts: LonLatPoly; biome?: 'snow' | 'normal' }[] = [
  // North America
  {
    pts: [
      [-166, 65], [-161, 59], [-152, 60], [-141, 60], [-134, 57], [-126, 50],
      [-124, 42], [-121, 35], [-115, 31], [-110, 23], [-105, 20], [-96, 16],
      [-88, 14], [-83, 10], [-78, 8], [-82, 14], [-87, 21], [-90, 21],
      [-97, 26], [-94, 29], [-89, 30], [-83, 29], [-81, 25], [-80, 31],
      [-76, 35], [-74, 40.5], [-70, 42], [-67, 45], [-60, 46], [-64, 50],
      [-56, 52], [-61, 59], [-68, 62], [-76, 62], [-79, 54], [-86, 54],
      [-92, 58], [-94, 64], [-85, 69], [-96, 71], [-112, 72], [-126, 71],
      [-140, 70], [-156, 71], [-166, 68],
    ],
  },
  // Cuba & Hispaniola
  { pts: [[-85, 22], [-79, 23], [-74, 20], [-78, 20], [-83, 21.5]] },
  { pts: [[-74, 19.8], [-68.5, 19], [-69, 18.2], [-74, 18.4]] },
  // Baffin & Arctic Archipelago
  { pts: [[-84, 73], [-74, 73], [-64, 67], [-67, 62], [-78, 65], [-85, 70]] },
  { pts: [[-120, 74], [-98, 76], [-94, 72], [-115, 71]] },
  // Greenland
  {
    biome: 'snow',
    pts: [
      [-72, 77], [-54, 82], [-22, 82], [-16, 74], [-24, 69], [-38, 64],
      [-44, 60], [-52, 64], [-55, 71], [-66, 75],
    ],
  },
  // Iceland
  { pts: [[-24, 66], [-15, 66.4], [-14, 64.2], [-22, 63.8]] },
  // South America
  {
    pts: [
      [-78, 9], [-72, 12], [-62, 10.5], [-52, 5], [-49, 0], [-41, -3],
      [-35, -6], [-38, -14], [-41, -22], [-48, -26], [-53, -34], [-58, -38],
      [-65, -43], [-67, -50], [-68, -55], [-74, -53], [-75, -44], [-72, -35],
      [-70, -20], [-77, -12], [-81, -5], [-79, 2],
    ],
  },
  // Great Britain & Ireland
  { pts: [[-6, 58.6], [-2, 57.6], [1.6, 52.8], [1.2, 51.1], [-5.4, 50.1], [-4.5, 54.5]] },
  { pts: [[-10.2, 54], [-6.2, 55.1], [-6.1, 52.2], [-9.9, 51.6]] },
  // Mainland Europe + Scandinavia
  {
    pts: [
      [-9.3, 37], [-9.2, 43], [-2, 43.4], [-4.5, 48.2], [2, 51], [8, 54],
      [9, 57], [12, 56], [5, 60], [10, 65], [18, 69.5], [29, 71], [44, 68],
      [60, 69], [60, 50], [46, 44], [38, 45], [30, 46], [28, 41], [23, 38],
      [19, 40], [16, 38], [12, 42], [9, 44], [4, 43], [0, 39], [-5.5, 36],
    ],
  },
  // Italy Sicily & Sardinia
  { pts: [[12.5, 38.2], [15.6, 38.2], [15.1, 36.7], [12.4, 37.6]] },
  { pts: [[8.2, 41.2], [9.8, 41.0], [9.6, 39.0], [8.3, 39.1]] },
  // Africa
  {
    pts: [
      [-6, 35.8], [10, 37], [12, 33], [22, 32], [32.5, 31.2], [39, 21],
      [43, 12.5], [51, 11.8], [45, 2], [40, -10], [35, -24], [28, -33],
      [18.4, -34.4], [14, -22], [12, -6], [9, 4], [2, 6], [-8, 4.5],
      [-17, 14.5], [-16, 22], [-10, 30],
    ],
  },
  // Madagascar
  { pts: [[49.3, -12], [50.4, -15.5], [47.5, -25], [44, -25], [44.2, -17], [47.5, -13]] },
  // Asia + Arabian Peninsula + India + SE Asia + Siberia
  {
    pts: [
      [27, 41], [36, 41.5], [40, 44], [48, 46], [58, 52], [60, 69], [74, 73],
      [104, 77], [138, 72], [172, 66], [178, 65], [162, 58], [156, 51],
      [142, 54], [135, 44], [129, 35], [126, 38], [122, 40], [120, 35],
      [122, 30], [114, 22], [108, 20], [109, 12], [104, 1.5], [100, 6],
      [98, 16], [91, 22], [85, 19], [77.5, 8.2], [72.8, 19], [68, 23.5],
      [61, 25], [56, 26], [59.5, 22.5], [53, 16], [44, 12.6], [38, 22],
      [34.5, 29], [36, 36], [28, 36.5],
    ],
  },
  // Japan, Philippines, Borneo, Sumatra, Java, Sulawesi, New Guinea
  { pts: [[130, 31.5], [136, 34], [140.8, 36], [141.5, 41], [145, 44], [140, 44], [136, 37], [130, 33.5]] },
  { pts: [[120.5, 18.3], [122.4, 16.5], [126.4, 7], [122, 6.8], [120, 14]] },
  { pts: [[109, 2], [118, 6.5], [118.5, -2.5], [111, -3.5]] },
  { pts: [[95.3, 5.5], [99, 3], [105.8, -5.8], [102, -4], [96, 2]] },
  { pts: [[105.5, -6.3], [114.4, -7.8], [114.2, -8.6], [106, -7.2]] },
  { pts: [[131, -1.5], [141, -2.6], [150, -10], [142, -9], [135, -5]] },
  // Australia & Tasmania & New Zealand
  {
    pts: [
      [114, -22], [122, -17], [130, -12], [136, -12], [137, -15], [142, -11],
      [146, -18], [153, -26], [150, -37], [144, -38.5], [137, -35], [129, -32],
      [115, -34], [113, -26],
    ],
  },
  { pts: [[144.8, -40.8], [148.2, -41.2], [147.2, -43.5], [145.3, -42.6]] },
  { pts: [[172.7, -34.5], [178.4, -37.7], [174.5, -41.5], [166.5, -46.2], [171, -43.5], [174, -39]] },
  // Antarctica
  {
    biome: 'snow',
    pts: [
      [-180, -72], [-130, -74], [-90, -73], [-60, -64], [-54, -72], [-20, -73],
      [20, -70], [70, -68], [120, -67], [165, -71], [180, -72], [180, -90], [-180, -90],
    ],
  },
];

// Real-world major mountain chains [lon, lat, rxDeg, ryDeg, intensity]
const MOUNTAIN_BELTS: [number, number, number, number, number][] = [
  [-128, 56, 10, 11, 0.9],  // Coast/Rockies North
  [-111, 41, 9, 12, 0.95],  // US Rockies
  [-102, 22, 6, 8, 0.72],   // Sierra Madre
  [-74, 3, 4.5, 9, 0.88],   // Northern Andes
  [-69, -18, 4.5, 14, 1.0], // Central Andes
  [-71, -39, 3.5, 12, 0.9], // Southern Andes
  [10, 46.5, 7, 3, 0.88],   // European Alps
  [14, 64, 4, 7, 0.72],     // Scandinavian Mountains
  [44, 42, 6, 3, 0.85],     // Caucasus
  [52, 33, 8, 5, 0.78],     // Zagros / Iranian Plateau
  [-4, 32, 6, 2.8, 0.75],   // Atlas Mountains
  [38, 9, 5, 5, 0.75],      // Ethiopian Highlands
  [78, 34, 14, 7, 1.0],     // Himalayas & Karakoram
  [90, 33, 13, 7, 0.95],    // Tibetan Plateau & Kunlun
  [132, 63, 16, 7, 0.72],   // East Siberian Range
  [148, -32, 3.5, 8, 0.65], // Great Dividing Range
];

// Real-world arid/desert belts [lon, lat, rxDeg, ryDeg, strength]
const DESERT_ZONES: [number, number, number, number, number][] = [
  [12, 24, 24, 9, 1.0],     // Sahara
  [46, 23, 11, 8, 0.95],    // Arabian Desert
  [64, 40, 13, 6, 0.78],    // Kyzylkum / Karakum
  [94, 42, 16, 5, 0.85],    // Gobi & Taklamakan
  [-111, 33, 8, 6, 0.78],   // Mojave / Sonoran
  [16, -24, 5, 6, 0.82],    // Namib / Kalahari
  [132, -25, 13, 6, 0.92],  // Australian Outback
  [-69, -24, 3, 6, 0.85],   // Atacama
];

// Major urban night-light clusters [lon, lat, rxDeg, ryDeg, density]
const URBAN_BELTS: [number, number, number, number, number][] = [
  [-75, 40.5, 11, 5, 1.0],   // US Northeast / NY / Great Lakes
  [-88, 35, 10, 7, 0.75],    // Central / South US
  [-119, 35, 5, 6, 0.82],    // California
  [-99, 19.5, 4, 3, 0.78],   // Central Mexico
  [-46, -22, 6, 5, 0.85],    // Sao Paulo / Rio
  [-59, -34, 4, 3, 0.72],    // Buenos Aires
  [2.5, 49, 11, 6, 1.0],     // Western Europe (Paris / London / Benelux)
  [12, 43.5, 7, 5, 0.88],    // Italy & Central Europe
  [-4, 40, 5, 3.5, 0.75],    // Iberia
  [31, 30, 3, 4.5, 0.95],    // Nile Delta & Valley
  [37, 55.5, 8, 5, 0.82],    // Moscow / Western Russia
  [52, 26, 7, 5, 0.85],      // Persian Gulf / Levant
  [78, 24, 12, 9, 0.95],     // India / Ganges
  [116, 34, 12, 9, 1.0],     // Eastern China
  [136, 36, 6, 5, 1.0],      // Japan & Korea
  [107, -6.8, 6, 2.5, 0.78], // Java
  [149, -35, 5, 4, 0.72],    // SE Australia
];

function hash2D(ix: number, iy: number, seed: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function tileableNoise2D(u: number, v: number, px: number, py: number, seed: number): number {
  const x = u * px;
  const y = v * py;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const ix0 = ((x0 % px) + px) % px;
  const ix1 = (ix0 + 1) % px;
  const iy0 = THREE.MathUtils.clamp(y0, 0, py - 1);
  const iy1 = THREE.MathUtils.clamp(y0 + 1, 0, py - 1);

  const a = hash2D(ix0, iy0, seed);
  const b = hash2D(ix1, iy0, seed);
  const c = hash2D(ix0, iy1, seed);
  const d = hash2D(ix1, iy1, seed);

  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a, b, sx), THREE.MathUtils.lerp(c, d, sx), sy);
}

function fbmEarth(u: number, v: number, basePx: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let px = basePx;
  let py = Math.max(4, Math.round(basePx / 2));
  for (let o = 0; o < octaves; o++) {
    sum += amp * tileableNoise2D(u, v, px, py, seed + o * 19.3);
    norm += amp;
    amp *= 0.5;
    px *= 2;
    py *= 2;
  }
  return sum / norm;
}

function lonLatToPx(lon: number, lat: number, w: number, h: number): [number, number] {
  return [((lon + 180) / 360) * w, ((90 - lat) / 180) * h];
}

export interface EarthPBRTextures {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  nightLights: THREE.CanvasTexture;
  clouds: THREE.CanvasTexture;
}

/**
 * Generates paired 2048x1024 (1024x512 on software GL) PBR Earth maps:
 * - Albedo: bathymetric ocean currents, turquoise coral shelves, lush biomes, deserts & snow caps
 * - Tangent-space Sobel normal map: mountain cordilleras & continental slopes (flat oceans)
 * - Roughness map: specular liquid oceans (0.16) vs matte terrain (0.86) vs glaciers (0.36)
 * - Night lights map: coastal city clusters & polar aurora ovals
 * - Seamless swirling cyclone/trade-wind cloud layer
 */
export function createRealisticEarthPBRMaps(
  track: <T extends { dispose(): void }>(d: T) => T,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): EarthPBRTextures {
  const w = isSoftwareGl ? 1024 : 2048;
  const h = isSoftwareGl ? 512 : 1024;

  // 1. Rasterize land & snow masks
  const landCan = document.createElement('canvas');
  landCan.width = w;
  landCan.height = h;
  const lctx = landCan.getContext('2d')!;
  lctx.fillStyle = '#000000';
  lctx.fillRect(0, 0, w, h);

  LAND_POLYGONS.forEach((poly) => {
    lctx.fillStyle = poly.biome === 'snow' ? '#ffffff' : '#969696';
    lctx.beginPath();
    poly.pts.forEach(([lon, lat], idx) => {
      const [px, py] = lonLatToPx(lon, lat, w, h);
      if (idx === 0) lctx.moveTo(px, py);
      else lctx.lineTo(px, py);
    });
    lctx.closePath();
    lctx.fill();
  });

  // 2. Soft coastal shelf distance gradient via blurred mask
  const shelfCan = document.createElement('canvas');
  shelfCan.width = w;
  shelfCan.height = h;
  const sctx = shelfCan.getContext('2d')!;
  sctx.filter = `blur(${Math.round(w * 0.0085)}px)`;
  sctx.drawImage(landCan, 0, 0);

  // 3. Mountain & desert zone canvases
  const mntCan = document.createElement('canvas');
  mntCan.width = w;
  mntCan.height = h;
  const mctx = mntCan.getContext('2d')!;
  mctx.fillStyle = '#000000';
  mctx.fillRect(0, 0, w, h);
  MOUNTAIN_BELTS.forEach(([lon, lat, rx, ry, str]) => {
    const [cx, cy] = lonLatToPx(lon, lat, w, h);
    const prx = (rx / 360) * w;
    const pry = (ry / 180) * h;
    const g = mctx.createRadialGradient(cx, cy, 1, cx, cy, Math.max(prx, pry));
    g.addColorStop(0, `rgba(255,255,255,${str})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    mctx.save();
    mctx.translate(cx, cy);
    mctx.scale(1, pry / Math.max(1, prx));
    mctx.fillStyle = g;
    mctx.beginPath();
    mctx.arc(0, 0, Math.max(prx, pry), 0, Math.PI * 2);
    mctx.fill();
    mctx.restore();
  });

  const desCan = document.createElement('canvas');
  desCan.width = w;
  desCan.height = h;
  const dctx = desCan.getContext('2d')!;
  dctx.fillStyle = '#000000';
  dctx.fillRect(0, 0, w, h);
  DESERT_ZONES.forEach(([lon, lat, rx, ry, str]) => {
    const [cx, cy] = lonLatToPx(lon, lat, w, h);
    const prx = (rx / 360) * w;
    const pry = (ry / 180) * h;
    const g = dctx.createRadialGradient(cx, cy, 1, cx, cy, Math.max(prx, pry));
    g.addColorStop(0, `rgba(255,255,255,${str})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    dctx.save();
    dctx.translate(cx, cy);
    dctx.scale(1, pry / Math.max(1, prx));
    dctx.fillStyle = g;
    dctx.beginPath();
    dctx.arc(0, 0, Math.max(prx, pry), 0, Math.PI * 2);
    dctx.fill();
    dctx.restore();
  });

  // Urban night belt mask
  const urbCan = document.createElement('canvas');
  urbCan.width = w;
  urbCan.height = h;
  const uctx = urbCan.getContext('2d')!;
  uctx.fillStyle = '#000000';
  uctx.fillRect(0, 0, w, h);
  URBAN_BELTS.forEach(([lon, lat, rx, ry, str]) => {
    const [cx, cy] = lonLatToPx(lon, lat, w, h);
    const prx = (rx / 360) * w;
    const pry = (ry / 180) * h;
    const g = uctx.createRadialGradient(cx, cy, 1, cx, cy, Math.max(prx, pry));
    g.addColorStop(0, `rgba(255,255,255,${str})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    uctx.save();
    uctx.translate(cx, cy);
    uctx.scale(1, pry / Math.max(1, prx));
    uctx.fillStyle = g;
    uctx.beginPath();
    uctx.arc(0, 0, Math.max(prx, pry), 0, Math.PI * 2);
    uctx.fill();
    uctx.restore();
  });

  const landPx = lctx.getImageData(0, 0, w, h).data;
  const shelfPx = sctx.getImageData(0, 0, w, h).data;
  const mntPx = mctx.getImageData(0, 0, w, h).data;
  const desPx = dctx.getImageData(0, 0, w, h).data;
  const urbPx = uctx.getImageData(0, 0, w, h).data;

  const albedoCan = document.createElement('canvas');
  albedoCan.width = w;
  albedoCan.height = h;
  const actx = albedoCan.getContext('2d')!;
  const aImg = actx.createImageData(w, h);

  const roughCan = document.createElement('canvas');
  roughCan.width = w;
  roughCan.height = h;
  const rctx = roughCan.getContext('2d')!;
  const rImg = rctx.createImageData(w, h);

  const nightCan = document.createElement('canvas');
  nightCan.width = w;
  nightCan.height = h;
  const nctx = nightCan.getContext('2d')!;
  const ntImg = nctx.createImageData(w, h);

  const elevBuf = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    const latDeg = 90 - v * 180;
    const absLat = Math.abs(latDeg);
    const polarBand = THREE.MathUtils.smoothstep(absLat, 69, 82);

    for (let x = 0; x < w; x++) {
      const u = x / w;
      const idx = y * w + x;
      const off = idx * 4;

      const rawLand = landPx[off] / 255; // 0 = ocean, ~0.59 = normal land, 1 = snow cap
      const rawShelf = shelfPx[off] / 255;
      const mntMask = mntPx[off] / 255;
      const desMask = desPx[off] / 255;
      const urbMask = urbPx[off] / 255;

      // Fractal detail noise (domain-warped coastline perturbation + terrain micro-relief)
      const nCoarse = fbmEarth(u, v, 14, 3, 1.3);
      const nFine = fbmEarth(u, v, 44, 3, 7.7);
      const ridge = 1 - Math.abs(nFine * 2 - 1);

      // Perturb coastal threshold slightly for organic bays & islands without shifting city anchors
      const landSignal = rawShelf + (nFine - 0.5) * 0.24 + (nCoarse - 0.5) * 0.14;
      const isLand = rawLand > 0.2 || landSignal > 0.54;
      const isSnowBiome = rawLand > 0.85;

      let r = 0;
      let g = 0;
      let b = 0;
      let rough = 0.2;
      let elev = 0;

      if (!isLand) {
        // Bathymetric ocean + turquoise continental shelves + arctic pack ice
        const seaIce = THREE.MathUtils.smoothstep(absLat + (nCoarse - 0.5) * 14, 72, 83);
        if (seaIce > 0.52) {
          const iceShade = 216 + nFine * 36;
          r = iceShade - 10;
          g = iceShade;
          b = Math.min(255, iceShade + 12);
          rough = 0.4;
          elev = 0.03;
        } else {
          const shelf = THREE.MathUtils.clamp((rawShelf - 0.06) * 2.2, 0, 1);
          const bathy = nCoarse * 0.65 + nFine * 0.35;
          const deepR = 5 + bathy * 9;
          const deepG = 24 + bathy * 30 - absLat * 0.08;
          const deepB = 58 + bathy * 56 - absLat * 0.15;

          // Bright shallow coastal shelves / reefs
          r = THREE.MathUtils.lerp(deepR, 26 + nFine * 18, shelf * shelf);
          g = THREE.MathUtils.lerp(deepG, 118 + nFine * 42, shelf * 0.82);
          b = THREE.MathUtils.lerp(deepB, 162 + nFine * 36, shelf * 0.72);
          rough = THREE.MathUtils.lerp(0.15, 0.26, shelf);
          elev = 0;
        }
      } else {
        // Continental elevation combining coastal ramp, hills & mountain cordilleras
        const coastDist = THREE.MathUtils.clamp((rawShelf - 0.46) * 2.2, 0, 1);
        elev = 0.14 + coastDist * 0.22 + nCoarse * 0.22 + mntMask * (0.48 + ridge * 0.78);
        elevBuf[idx] = elev;

        if (isSnowBiome || polarBand > 0.75) {
          // Antarctica, Greenland & high arctic tundra
          const gl = 218 + nFine * 34;
          r = gl - 8;
          g = gl - 2;
          b = Math.min(255, gl + 8);
          rough = 0.38;
        } else {
          // Biome gradient: rainforest -> temperate forest -> desert -> rock -> alpine snow
          const moisture = THREE.MathUtils.clamp(
            0.72 - desMask * 0.88 + (nCoarse - 0.5) * 0.35 - THREE.MathUtils.smoothstep(absLat, 16, 30) * 0.22,
            0,
            1
          );
          const tropFactor = 1 - THREE.MathUtils.smoothstep(absLat, 8, 28);
          const borealFactor = THREE.MathUtils.smoothstep(absLat, 48, 66);

          // Forest green base
          let landR = THREE.MathUtils.lerp(42, 24, tropFactor) + nFine * 18;
          let landG = THREE.MathUtils.lerp(94, 82, tropFactor) + nFine * 22;
          let landB = THREE.MathUtils.lerp(44, 34, tropFactor) + nFine * 12;

          // Boreal spruce darker tone
          landR = THREE.MathUtils.lerp(landR, 34 + nFine * 12, borealFactor * 0.65);
          landG = THREE.MathUtils.lerp(landG, 62 + nFine * 14, borealFactor * 0.65);
          landB = THREE.MathUtils.lerp(landB, 42 + nFine * 10, borealFactor * 0.65);

          // Blend into arid steppes & sandstone deserts
          const arid = 1 - moisture;
          const desR = 178 + nFine * 44;
          const desG = 138 + nFine * 36;
          const desB = 84 + nFine * 24;
          landR = THREE.MathUtils.lerp(landR, desR, arid);
          landG = THREE.MathUtils.lerp(landG, desG, arid);
          landB = THREE.MathUtils.lerp(landB, desB, arid);

          // Rocky mountain slopes & alpine snowcaps
          const rockFactor = THREE.MathUtils.smoothstep(elev, 0.58, 0.88);
          landR = THREE.MathUtils.lerp(landR, 108 + nFine * 26, rockFactor);
          landG = THREE.MathUtils.lerp(landG, 102 + nFine * 24, rockFactor);
          landB = THREE.MathUtils.lerp(landB, 96 + nFine * 22, rockFactor);

          const snowLine = THREE.MathUtils.smoothstep(elev + borealFactor * 0.28, 0.92, 1.18);
          r = THREE.MathUtils.lerp(landR, 238, snowLine);
          g = THREE.MathUtils.lerp(landG, 244, snowLine);
          b = THREE.MathUtils.lerp(landB, 250, snowLine);
          rough = THREE.MathUtils.lerp(0.88, 0.36, snowLine);
        }
      }

      aImg.data[off] = THREE.MathUtils.clamp(Math.round(r), 0, 255);
      aImg.data[off + 1] = THREE.MathUtils.clamp(Math.round(g), 0, 255);
      aImg.data[off + 2] = THREE.MathUtils.clamp(Math.round(b), 0, 255);
      aImg.data[off + 3] = 255;

      const roughByte = Math.round(rough * 255);
      rImg.data[off] = roughByte;
      rImg.data[off + 1] = roughByte;
      rImg.data[off + 2] = roughByte;
      rImg.data[off + 3] = 255;

      // Night-side city lights & polar auroral ovals
      let nr = 0;
      let ng = 0;
      let nb = 0;
      if (isLand && !isSnowBiome && urbMask > 0.08) {
        const spark = hash2D(x, y, 31.7);
        const cluster = fbmEarth(u, v, 48, 2, 19.1);
        const lightPower = THREE.MathUtils.clamp((urbMask * cluster - 0.14) * 3.4, 0, 1);
        if (lightPower > 0.1 && spark > 0.58 - lightPower * 0.42) {
          const intense = 0.55 + spark * 0.45;
          nr = 255 * intense * lightPower;
          ng = 200 * intense * lightPower;
          nb = 105 * intense * lightPower;
        }
      }
      // Subtle emerald-cyan polar aurora ribbons near 67°-74° N/S
      const auroraBand = Math.exp(-Math.pow((absLat - 70.5) / 3.4, 2));
      if (auroraBand > 0.12) {
        const ribbon = Math.max(0, Math.sin(u * Math.PI * 10 + nCoarse * 6.0) * 0.5 + 0.4) * auroraBand * nFine;
        nr += 35 * ribbon;
        ng += 225 * ribbon;
        nb += 165 * ribbon;
      }

      ntImg.data[off] = THREE.MathUtils.clamp(Math.round(nr), 0, 255);
      ntImg.data[off + 1] = THREE.MathUtils.clamp(Math.round(ng), 0, 255);
      ntImg.data[off + 2] = THREE.MathUtils.clamp(Math.round(nb), 0, 255);
      ntImg.data[off + 3] = 255;
    }
  }

  actx.putImageData(aImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);
  nctx.putImageData(ntImg, 0, 0);

  // 4. Sobel tangent-space Normal Map from elevBuf (smooth ocean, sharp mountain relief)
  const normCan = document.createElement('canvas');
  normCan.width = w;
  normCan.height = h;
  const normCtx = normCan.getContext('2d')!;
  const normImg = normCtx.createImageData(w, h);
  const strength = isSoftwareGl ? 2.6 : 3.2;

  for (let y = 0; y < h; y++) {
    const ym = Math.max(0, y - 1);
    const yp = Math.min(h - 1, y + 1);
    for (let x = 0; x < w; x++) {
      const xm = (x - 1 + w) % w;
      const xp = (x + 1) % w;
      const dx = (elevBuf[y * w + xp] - elevBuf[y * w + xm]) * strength;
      const dy = (elevBuf[yp * w + x] - elevBuf[ym * w + x]) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const off = (y * w + x) * 4;
      normImg.data[off] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      normImg.data[off + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      normImg.data[off + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      normImg.data[off + 3] = 255;
    }
  }
  normCtx.putImageData(normImg, 0, 0);

  // 5. Realistic Swirling Seamless Cloud Deck
  const cloudCan = document.createElement('canvas');
  cloudCan.width = w;
  cloudCan.height = h;
  const cctx = cloudCan.getContext('2d')!;
  const cImg = cctx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    const latRad = (0.5 - v) * Math.PI;
    const absLat = Math.abs((0.5 - v) * 180);
    // Atmospheric cloud circulation belts (equatorial ITCZ + mid-latitude storm tracks)
    const itcz = Math.exp(-Math.pow((absLat - 4) / 11, 2)) * 0.2;
    const stormTrack = Math.exp(-Math.pow((absLat - 48) / 15, 2)) * 0.25;
    const subtropClear = Math.exp(-Math.pow((absLat - 25) / 9, 2)) * -0.14;
    const beltBias = itcz + stormTrack + subtropClear;

    for (let x = 0; x < w; x++) {
      const u = x / w;
      // Coriolis swirl warp
      const warpU = u + Math.sin(latRad * 3.0 + u * Math.PI * 4) * 0.035;
      const warpV = THREE.MathUtils.clamp(v + Math.cos(u * Math.PI * 6 + latRad * 2.0) * 0.025, 0, 1);
      const macro = fbmEarth(warpU, warpV, 10, 4, 41.2);
      const wisps = fbmEarth(warpU + 0.13, warpV, 32, 3, 63.8);
      const density = THREE.MathUtils.clamp((macro * 0.72 + wisps * 0.34 + beltBias - 0.44) * 2.45, 0, 1);
      const off = (y * w + x) * 4;
      const bright = Math.round(236 + density * 19);
      cImg.data[off] = bright;
      cImg.data[off + 1] = bright + 2;
      cImg.data[off + 2] = Math.min(255, bright + 6);
      cImg.data[off + 3] = Math.round(Math.pow(density, 1.15) * 218);
    }
  }
  cctx.putImageData(cImg, 0, 0);

  const albedo = track(new THREE.CanvasTexture(albedoCan));
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.anisotropy = maxAnisotropy;

  const normal = track(new THREE.CanvasTexture(normCan));
  normal.wrapS = THREE.RepeatWrapping;
  normal.anisotropy = maxAnisotropy;

  const roughness = track(new THREE.CanvasTexture(roughCan));
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.anisotropy = maxAnisotropy;

  const nightLights = track(new THREE.CanvasTexture(nightCan));
  nightLights.colorSpace = THREE.SRGBColorSpace;
  nightLights.wrapS = THREE.RepeatWrapping;
  nightLights.anisotropy = maxAnisotropy;

  const clouds = track(new THREE.CanvasTexture(cloudCan));
  clouds.colorSpace = THREE.SRGBColorSpace;
  clouds.wrapS = THREE.RepeatWrapping;
  clouds.anisotropy = maxAnisotropy;

  return { albedo, normal, roughness, nightLights, clouds };
}

/**
 * Adds a sunlit-aware night-side city lights + polar aurora shell and
 * Rayleigh Fresnel atmospheric limb & terminator scattering shaders to the Earth pivot.
 */
export function attachEarthAtmosphereAndNightShaders(options: {
  earthPivot: THREE.Group;
  radius: number;
  nightTex: THREE.Texture;
  sunDir: THREE.Vector3;
  track: <T extends { dispose(): void }>(d: T) => T;
}): void {
  const { earthPivot, radius, nightTex, sunDir, track } = options;

  // 1. Night-side City Lights & Auroras (masked dynamically by solar terminator dot product)
  const nightGeo = track(new THREE.SphereGeometry(radius + 0.008, 64, 48));
  const nightMat = track(
    new THREE.ShaderMaterial({
      uniforms: {
        uNightTex: { value: nightTex },
        uSunDir: { value: sunDir.clone().normalize() },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          vUv = uv;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uNightTex;
        uniform vec3 uSunDir;
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          float ndotl = dot(normalize(vWorldNormal), normalize(uSunDir));
          float nightMask = smoothstep(0.14, -0.24, ndotl);
          vec3 lights = texture2D(uNightTex, vUv).rgb * nightMask * 1.45;
          if (length(lights) < 0.01) discard;
          gl_FragColor = vec4(lights, 1.0);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  earthPivot.add(new THREE.Mesh(nightGeo, nightMat));

  // 2. Inner Rayleigh Atmospheric Limb Veil (FrontSide Fresnel + warm sunset terminator)
  const innerAtmoGeo = track(new THREE.SphereGeometry(radius + 0.09, 64, 48));
  const innerAtmoMat = track(
    new THREE.ShaderMaterial({
      uniforms: {
        uSunDir: { value: sunDir.clone().normalize() },
      },
      vertexShader: `
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(uSunDir);
          float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.2);
          float sunFacing = dot(N, L);
          float day = smoothstep(-0.28, 0.45, sunFacing);
          float terminator = exp(-pow(sunFacing * 4.5, 2.0));
          vec3 dayBlue = vec3(0.26, 0.68, 1.0);
          vec3 duskWarm = vec3(0.98, 0.48, 0.16);
          vec3 col = mix(dayBlue, duskWarm, terminator * 0.48);
          float alpha = fresnel * (0.06 + 0.56 * day);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  earthPivot.add(new THREE.Mesh(innerAtmoGeo, innerAtmoMat));

  // 3. Outer Atmospheric Scattering Corona (BackSide soft sky-blue rim)
  const outerAtmoGeo = track(new THREE.SphereGeometry(radius + 0.38, 64, 48));
  const outerAtmoMat = track(
    new THREE.ShaderMaterial({
      uniforms: {
        uSunDir: { value: sunDir.clone().normalize() },
      },
      vertexShader: `
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(uSunDir);
          float rim = pow(clamp(0.66 - dot(N, V), 0.0, 1.0), 3.4);
          float day = smoothstep(-0.35, 0.35, dot(N, L));
          vec3 col = vec3(0.22, 0.62, 1.0);
          gl_FragColor = vec4(col, rim * (0.1 + 0.65 * day));
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  earthPivot.add(new THREE.Mesh(outerAtmoGeo, outerAtmoMat));
}

/**
 * Full 4π spherical multi-spectral orbital starfield using crisp anti-aliased
 * circular star sprites so stars shine brightly above, behind, and below Earth.
 */
export function createOrbitalStarfield(
  scene: THREE.Scene,
  track: <T extends { dispose(): void }>(d: T) => T,
  isSoftwareGl: boolean
): void {
  const texCan = document.createElement('canvas');
  texCan.width = 64;
  texCan.height = 64;
  const ctx = texCan.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.36, 'rgba(255, 255, 255, 0.96)');
  grad.addColorStop(0.66, 'rgba(219, 234, 254, 0.48)');
  grad.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const starTex = track(new THREE.CanvasTexture(texCan));
  starTex.colorSpace = THREE.SRGBColorSpace;

  const palette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xe0f2fe),
    new THREE.Color(0xdbeafe),
    new THREE.Color(0xfef3c7),
    new THREE.Color(0xfed7aa),
  ];

  const createRng = (initialSeed: number) => {
    let a = initialSeed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const makeLayer = (count: number, size: number, rMin: number, rSpan: number, seed: number) => {
    const rng = createRng(seed);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const th = rng() * Math.PI * 2;
      const cosPhi = rng() * 2 - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      const r = rMin + rng() * rSpan;

      pos[i * 3] = r * sinPhi * Math.cos(th);
      pos[i * 3 + 1] = r * cosPhi;
      pos[i * 3 + 2] = r * sinPhi * Math.sin(th);

      const c = palette[Math.floor(rng() * palette.length)];
      const dim = 0.6 + rng() * 0.4;
      col[i * 3] = c.r * dim;
      col[i * 3 + 1] = c.g * dim;
      col[i * 3 + 2] = c.b * dim;
    }

    const geo = track(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = track(
      new THREE.PointsMaterial({
        size,
        map: starTex,
        vertexColors: true,
        transparent: true,
        opacity: 1.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
        fog: false,
      })
    );
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    scene.add(pts);
  };

  makeLayer(isSoftwareGl ? 1200 : 3600, 2.8, 95, 130, 104729);
  makeLayer(isSoftwareGl ? 180 : 540, 4.6, 110, 115, 224737);
  makeLayer(isSoftwareGl ? 48 : 135, 7.2, 120, 95, 350377);
}
