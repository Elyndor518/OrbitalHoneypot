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
  // Cuba, Hispaniola, Puerto Rico, Jamaica, Newfoundland, Vancouver
  { pts: [[-85, 22], [-79, 23], [-74, 20], [-78, 20], [-83, 21.5]] },
  { pts: [[-74, 19.8], [-68.5, 19], [-69, 18.2], [-74, 18.4]] },
  { pts: [[-78.4, 18.4], [-76.2, 18.2], [-76.3, 17.7], [-78.3, 17.9]] },
  { pts: [[-59.4, 51.6], [-52.7, 47.6], [-54.8, 46.7], [-59.4, 48.0]] },
  { pts: [[-128.4, 50.8], [-123.5, 48.5], [-125.0, 48.6], [-128.1, 50.0]] },
  // Baffin & Arctic Archipelago
  { pts: [[-84, 73], [-74, 73], [-64, 67], [-67, 62], [-78, 65], [-85, 70]] },
  { pts: [[-120, 74], [-98, 76], [-94, 72], [-115, 71]] },
  { pts: [[-89, 82], [-66, 82], [-74, 77], [-88, 76]] },
  // Greenland
  {
    biome: 'snow',
    pts: [
      [-72, 77], [-54, 82], [-22, 82], [-16, 74], [-24, 69], [-38, 64],
      [-44, 60], [-52, 64], [-55, 71], [-66, 75],
    ],
  },
  // Iceland & Svalbard
  { pts: [[-24, 66], [-15, 66.4], [-14, 64.2], [-22, 63.8]] },
  { biome: 'snow', pts: [[11, 79.8], [26, 80.2], [24, 77.2], [12, 77.1]] },
  // South America
  {
    pts: [
      [-78, 9], [-72, 12], [-62, 10.5], [-52, 5], [-49, 0], [-41, -3],
      [-35, -6], [-38, -14], [-41, -22], [-48, -26], [-53, -34], [-58, -38],
      [-65, -43], [-67, -50], [-68, -55], [-74, -53], [-75, -44], [-72, -35],
      [-70, -20], [-77, -12], [-81, -5], [-79, 2],
    ],
  },
  // Falklands
  { pts: [[-61.3, -51.2], [-57.8, -51.5], [-58.4, -52.3], [-60.9, -52.1]] },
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
  // Italy Sicily & Sardinia & Corsica & Crete
  { pts: [[12.5, 38.2], [15.6, 38.2], [15.1, 36.7], [12.4, 37.6]] },
  { pts: [[8.2, 41.2], [9.8, 41.0], [9.6, 39.0], [8.3, 39.1]] },
  { pts: [[8.6, 42.9], [9.6, 42.9], [9.4, 41.4], [8.6, 41.5]] },
  { pts: [[23.6, 35.6], [26.3, 35.4], [26.2, 34.9], [23.5, 35.2]] },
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
  // Sri Lanka, Taiwan, Japan, Philippines, Borneo, Sumatra, Java, Sulawesi, New Guinea
  { pts: [[79.7, 9.8], [81.9, 7.2], [80.4, 5.9], [79.6, 7.5]] },
  { pts: [[120.2, 25.2], [121.9, 25.1], [120.9, 21.9], [120.1, 22.9]] },
  { pts: [[130, 31.5], [136, 34], [140.8, 36], [141.5, 41], [145, 44], [140, 44], [136, 37], [130, 33.5]] },
  { pts: [[120.5, 18.3], [122.4, 16.5], [126.4, 7], [122, 6.8], [120, 14]] },
  { pts: [[109, 2], [118, 6.5], [118.5, -2.5], [111, -3.5]] },
  { pts: [[95.3, 5.5], [99, 3], [105.8, -5.8], [102, -4], [96, 2]] },
  { pts: [[105.5, -6.3], [114.4, -7.8], [114.2, -8.6], [106, -7.2]] },
  { pts: [[119, -5.2], [121.5, -2.2], [124.8, 1.2], [121, 0.4], [118.9, -2.4]] },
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

// Inland seas & major freshwater lakes carved out of landmasses for sharp realism from orbit
const INLAND_WATER_POLYGONS: LonLatPoly[] = [
  // Black Sea
  [[27.8, 42.1], [31.5, 46.2], [38.5, 46.0], [41.7, 41.6], [36.0, 41.4], [28.0, 41.2]],
  // Caspian Sea
  [[47.5, 46.8], [52.2, 46.5], [53.8, 41.2], [50.4, 37.0], [48.6, 39.2], [47.0, 43.0]],
  // Persian Gulf
  [[48.2, 30.2], [51.5, 29.0], [56.2, 26.8], [55.2, 25.0], [51.5, 24.4], [48.6, 28.0]],
  // Great Lakes (North America)
  [[-92.2, 46.8], [-88.2, 48.8], [-84.4, 46.6], [-87.5, 46.2]],
  [[-87.8, 45.6], [-86.2, 45.8], [-86.8, 41.6], [-87.9, 41.9]],
  [[-84.0, 46.2], [-80.0, 45.2], [-82.2, 43.0], [-84.1, 44.2]],
  [[-83.2, 42.3], [-78.8, 42.9], [-79.2, 42.1], [-83.4, 41.6]],
  [[-79.8, 43.5], [-76.2, 44.1], [-76.4, 43.4], [-79.6, 43.2]],
  // Lake Victoria & Tanganyika
  [[31.7, 0.2], [34.4, 0.0], [34.0, -2.8], [31.6, -2.4]],
  [[29.1, -3.4], [30.2, -3.5], [31.1, -8.5], [29.8, -8.6]],
  // Lake Baikal
  [[103.8, 51.6], [108.0, 53.5], [109.9, 55.8], [108.6, 55.4], [106.5, 52.8], [103.6, 51.9]],
];

// Major river courses [lon, lat][] for delicate orbital delta/basin readability
const MAJOR_RIVERS: { pts: LonLatPoly; width: number; color: string }[] = [
  { pts: [[-75, -5], [-66, -3], [-58, -2.5], [-50, 0]], width: 3.4, color: 'rgba(18, 92, 138, 0.85)' }, // Amazon
  { pts: [[32, 3], [32.6, 15.5], [32.9, 23], [31.2, 31.4]], width: 2.2, color: 'rgba(26, 114, 158, 0.82)' }, // Nile
  { pts: [[26, -6], [23, 0], [17, -1], [12.3, -6]], width: 2.4, color: 'rgba(18, 92, 138, 0.78)' }, // Congo
  { pts: [[-95, 45], [-91, 38], [-90.5, 33], [-89.4, 29.2]], width: 2.0, color: 'rgba(22, 102, 148, 0.75)' }, // Mississippi
  { pts: [[78, 30], [83, 25.5], [88.5, 22.8], [90.2, 22.0]], width: 2.0, color: 'rgba(24, 108, 152, 0.78)' }, // Ganges
  { pts: [[98, 30], [106, 29.5], [114, 30.6], [121.6, 31.3]], width: 2.2, color: 'rgba(26, 104, 142, 0.78)' }, // Yangtze
];

// Real-world major mountain chains [lon, lat, rxDeg, ryDeg, intensity]
const MOUNTAIN_BELTS: [number, number, number, number, number][] = [
  [-128, 56, 10, 11, 0.92],  // Coast/Rockies North
  [-111, 41, 9, 12, 0.98],   // US Rockies
  [-102, 22, 6, 8, 0.74],    // Sierra Madre
  [-74, 3, 4.5, 9, 0.9],     // Northern Andes
  [-69, -18, 4.5, 14, 1.0],  // Central Andes
  [-71, -39, 3.5, 12, 0.92], // Southern Andes
  [10, 46.5, 7, 3, 0.92],    // European Alps
  [14, 64, 4, 7, 0.74],      // Scandinavian Mountains
  [44, 42, 6, 3, 0.88],      // Caucasus
  [52, 33, 8, 5, 0.8],       // Zagros / Iranian Plateau
  [-4, 32, 6, 2.8, 0.78],    // Atlas Mountains
  [38, 9, 5, 5, 0.78],       // Ethiopian Highlands
  [78, 34, 14, 7, 1.0],      // Himalayas & Karakoram
  [90, 33, 13, 7, 0.98],     // Tibetan Plateau & Kunlun
  [132, 63, 16, 7, 0.75],    // East Siberian Range
  [148, -32, 3.5, 8, 0.66],  // Great Dividing Range
  [171, -43.5, 3, 4, 0.72],  // Southern Alps NZ
];

// Real-world arid/desert belts [lon, lat, rxDeg, ryDeg, strength]
const DESERT_ZONES: [number, number, number, number, number][] = [
  [12, 24, 24, 9, 1.0],     // Sahara
  [46, 23, 11, 8, 0.96],    // Arabian Desert
  [64, 40, 13, 6, 0.8],     // Kyzylkum / Karakum
  [94, 42, 16, 5, 0.86],    // Gobi & Taklamakan
  [-111, 33, 8, 6, 0.8],    // Mojave / Sonoran
  [16, -24, 5, 6, 0.84],    // Namib / Kalahari
  [132, -25, 13, 6, 0.94],  // Australian Outback
  [-69, -24, 3, 6, 0.88],   // Atacama
];

// Major urban night-light clusters [lon, lat, rxDeg, ryDeg, density]
const URBAN_BELTS: [number, number, number, number, number][] = [
  [-75, 40.5, 11, 5, 1.0],   // US Northeast / NY / Great Lakes
  [-88, 35, 10, 7, 0.78],    // Central / South US
  [-119, 35, 5, 6, 0.85],    // California
  [-99, 19.5, 4, 3, 0.82],   // Central Mexico
  [-46, -22, 6, 5, 0.88],    // Sao Paulo / Rio
  [-59, -34, 4, 3, 0.75],    // Buenos Aires
  [2.5, 49, 11, 6, 1.0],     // Western Europe (Paris / London / Benelux)
  [12, 43.5, 7, 5, 0.92],    // Italy & Central Europe
  [-4, 40, 5, 3.5, 0.78],    // Iberia
  [31, 30, 3, 4.5, 0.98],    // Nile Delta & Valley
  [37, 55.5, 8, 5, 0.84],    // Moscow / Western Russia
  [52, 26, 7, 5, 0.88],      // Persian Gulf / Levant
  [78, 24, 12, 9, 0.96],     // India / Ganges
  [116, 34, 12, 9, 1.0],     // Eastern China
  [136, 36, 6, 5, 1.0],      // Japan & Korea
  [107, -6.8, 6, 2.5, 0.82], // Java
  [149, -35, 5, 4, 0.75],    // SE Australia
];

// Bright metropolitan hub pairs [lonA, latA, lonB, latB] for subtle golden night highway webs
const CITY_HIGHWAY_LINKS: [[number, number], [number, number]][] = [
  [[-74, 40.7], [-87.6, 41.8]],
  [[-74, 40.7], [-71.1, 42.3]],
  [[-74, 40.7], [-80.2, 25.8]],
  [[-118.2, 34.0], [-122.4, 37.8]],
  [[-87.6, 41.8], [-95.4, 29.8]],
  [[2.35, 48.86], [-0.12, 51.5]],
  [[2.35, 48.86], [7.0, 51.2]],
  [[2.35, 48.86], [9.2, 45.5]],
  [[2.35, 48.86], [-3.7, 40.4]],
  [[7.0, 51.2], [13.4, 52.5]],
  [[13.4, 52.5], [16.4, 48.2]],
  [[12.5, 41.9], [9.2, 45.5]],
  [[31.2, 30.0], [32.6, 25.7]],
  [[37.6, 55.7], [30.3, 59.9]],
  [[72.8, 19.0], [77.2, 28.6]],
  [[77.2, 28.6], [88.4, 22.6]],
  [[116.4, 39.9], [121.5, 31.2]],
  [[121.5, 31.2], [113.3, 23.1]],
  [[139.7, 35.7], [135.5, 34.7]],
];

// Fast deterministic integer bit-mix hash (much faster than Math.sin per pixel)
function hash2D(ix: number, iy: number, seed: number): number {
  let h = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
  const iy0 = y0 < 0 ? 0 : y0 >= py ? py - 1 : y0;
  const iy1 = y0 + 1 < 0 ? 0 : y0 + 1 >= py ? py - 1 : y0 + 1;

  const a = hash2D(ix0, iy0, seed);
  const b = hash2D(ix1, iy0, seed);
  const c = hash2D(ix0, iy1, seed);
  const d = hash2D(ix1, iy1, seed);

  const ab = a + (b - a) * sx;
  const cd = c + (d - c) * sx;
  return ab + (cd - ab) * sy;
}

function fbmEarth(u: number, v: number, basePx: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let px = basePx;
  let py = Math.max(4, Math.round(basePx / 2));
  for (let o = 0; o < octaves; o++) {
    sum += amp * tileableNoise2D(u, v, px, py, seed + o * 19);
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
  cirrus: THREE.CanvasTexture;
}

/**
 * Generates paired high-resolution 2048x1024 (1024x512 on software GL) PBR Earth maps:
 * - Albedo: bathymetric ocean ridges, turquoise coral shelves, inland seas, river basins, biomes & alpine peaks
 * - Tangent-space Sobel normal map: crisp cordilleras, continental plateaus & flat oceans
 * - Roughness map: specular liquid oceans (0.14) vs matte terrain (0.88) vs glaciers (0.35)
 * - Night lights map: coastal city clusters, glowing highway corridors & polar aurora ovals
 * - Dual seamless cloud decks: main storm/cyclone deck + delicate high-altitude cirrus streaks
 */
export function createRealisticEarthPBRMaps(
  track: <T extends { dispose(): void }>(d: T) => T,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): EarthPBRTextures {
  const w = isSoftwareGl ? 1024 : 2048;
  const h = isSoftwareGl ? 512 : 1024;

  // 1. Rasterize land, inland seas & snow masks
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

  // Carve inland seas & Great Lakes cleanly back to ocean
  lctx.fillStyle = '#000000';
  INLAND_WATER_POLYGONS.forEach((poly) => {
    lctx.beginPath();
    poly.forEach(([lon, lat], idx) => {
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
  sctx.filter = `blur(${Math.round(w * 0.0075)}px)`;
  sctx.drawImage(landCan, 0, 0);

  // 3. Helper to rasterize blurred elliptical masks
  const paintZones = (zones: [number, number, number, number, number][]) => {
    const can = document.createElement('canvas');
    can.width = w;
    can.height = h;
    const ctx = can.getContext('2d')!;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
    zones.forEach(([lon, lat, rx, ry, str]) => {
      const [cx, cy] = lonLatToPx(lon, lat, w, h);
      const prx = (rx / 360) * w;
      const pry = (ry / 180) * h;
      const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, Math.max(prx, pry));
      g.addColorStop(0, `rgba(255,255,255,${str})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, pry / Math.max(1, prx));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(prx, pry), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    return ctx.getImageData(0, 0, w, h).data;
  };

  const landPx = lctx.getImageData(0, 0, w, h).data;
  const shelfPx = sctx.getImageData(0, 0, w, h).data;
  const mntPx = paintZones(MOUNTAIN_BELTS);
  const desPx = paintZones(DESERT_ZONES);
  const urbPx = paintZones(URBAN_BELTS);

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
    const tropFactor = 1 - THREE.MathUtils.smoothstep(absLat, 8, 28);
    const borealFactor = THREE.MathUtils.smoothstep(absLat, 48, 66);
    const subTropDry = THREE.MathUtils.smoothstep(absLat, 16, 30) * 0.22;
    const auroraBand = Math.exp(-Math.pow((absLat - 70.5) / 3.2, 2));

    for (let x = 0; x < w; x++) {
      const u = x / w;
      const idx = y * w + x;
      const off = idx * 4;

      const rawLand = landPx[off] / 255;
      const rawShelf = shelfPx[off] / 255;
      const mntMask = mntPx[off] / 255;
      const desMask = desPx[off] / 255;
      const urbMask = urbPx[off] / 255;

      // Multi-octave high-frequency noise for razor-sharp coastlines, bathymetry & alpine ridges
      const nCoarse = fbmEarth(u, v, 16, 3, 13);
      const nFine = fbmEarth(u, v, 56, 3, 77);
      const nMicro = fbmEarth(u, v, 128, 2, 131);
      const ridge = 1 - Math.abs(nFine * 2 - 1);
      const microRidge = 1 - Math.abs(nMicro * 2 - 1);

      const landSignal = rawShelf + (nFine - 0.5) * 0.22 + (nCoarse - 0.5) * 0.14;
      const isLand = rawLand > 0.2 || (rawShelf > 0.28 && landSignal > 0.56);
      const isSnowBiome = rawLand > 0.85;

      let r = 0;
      let g = 0;
      let b = 0;
      let rough = 0.14;
      let elev = 0;

      if (!isLand) {
        const seaIce = THREE.MathUtils.smoothstep(absLat + (nCoarse - 0.5) * 14, 72.5, 83.5);
        if (seaIce > 0.54) {
          const iceShade = 214 + nFine * 36 + (nMicro - 0.5) * 14;
          r = iceShade - 10;
          g = iceShade;
          b = Math.min(255, iceShade + 12);
          rough = 0.42;
          elev = 0.03;
        } else {
          // Detailed abyssal trenching + turquoise coral reefs + mid-ocean ridges
          const shelf = THREE.MathUtils.clamp((rawShelf - 0.05) * 2.35, 0, 1);
          const bathy = nCoarse * 0.52 + nFine * 0.34 + nMicro * 0.14;
          const deepR = 4 + bathy * 10;
          const deepG = 22 + bathy * 34 - absLat * 0.08;
          const deepB = 56 + bathy * 62 - absLat * 0.16;

          r = THREE.MathUtils.lerp(deepR, 28 + nFine * 22, shelf * shelf);
          g = THREE.MathUtils.lerp(deepG, 128 + nFine * 46, shelf * 0.86);
          b = THREE.MathUtils.lerp(deepB, 174 + nFine * 38, shelf * 0.78);
          rough = THREE.MathUtils.lerp(0.13, 0.24, shelf);
          elev = 0;
        }
      } else {
        const coastDist = THREE.MathUtils.clamp((rawShelf - 0.46) * 2.2, 0, 1);
        elev =
          0.14 +
          coastDist * 0.2 +
          nCoarse * 0.2 +
          nMicro * 0.06 +
          mntMask * (0.48 + ridge * 0.68 + microRidge * 0.28);
        elevBuf[idx] = elev;

        if (isSnowBiome || polarBand > 0.76) {
          const gl = 216 + nFine * 34 + (nMicro - 0.5) * 16;
          r = gl - 8;
          g = gl - 2;
          b = Math.min(255, gl + 8);
          rough = 0.36;
        } else {
          const moisture = THREE.MathUtils.clamp(
            0.72 - desMask * 0.9 + (nCoarse - 0.5) * 0.34 - subTropDry,
            0,
            1
          );

          // Lush tropical rainforests & temperate canopies with crisp micro-canopy breakup
          let landR = THREE.MathUtils.lerp(40, 22, tropFactor) + nFine * 18 + (nMicro - 0.5) * 12;
          let landG = THREE.MathUtils.lerp(96, 86, tropFactor) + nFine * 24 + (nMicro - 0.5) * 16;
          let landB = THREE.MathUtils.lerp(42, 32, tropFactor) + nFine * 12 + (nMicro - 0.5) * 8;

          landR = THREE.MathUtils.lerp(landR, 30 + nFine * 12, borealFactor * 0.68);
          landG = THREE.MathUtils.lerp(landG, 60 + nFine * 15, borealFactor * 0.68);
          landB = THREE.MathUtils.lerp(landB, 40 + nFine * 10, borealFactor * 0.68);

          // Sandstone deserts, dunes & reddish iron-oxide Outback variation
          const arid = 1 - moisture;
          const desTone = nCoarse * 0.6 + nMicro * 0.4;
          const desR = 176 + desTone * 46;
          const desG = 132 + desTone * 38;
          const desB = 78 + desTone * 24;
          landR = THREE.MathUtils.lerp(landR, desR, arid);
          landG = THREE.MathUtils.lerp(landG, desG, arid);
          landB = THREE.MathUtils.lerp(landB, desB, arid);

          // Exposed rocky mountain cordilleras & crisp alpine snowcaps
          const rockFactor = THREE.MathUtils.smoothstep(elev, 0.56, 0.86);
          landR = THREE.MathUtils.lerp(landR, 102 + nMicro * 30, rockFactor);
          landG = THREE.MathUtils.lerp(landG, 96 + nMicro * 26, rockFactor);
          landB = THREE.MathUtils.lerp(landB, 90 + nMicro * 22, rockFactor);

          const snowLine = THREE.MathUtils.smoothstep(elev + borealFactor * 0.26 + (microRidge - 0.5) * 0.08, 0.9, 1.15);
          r = THREE.MathUtils.lerp(landR, 240, snowLine);
          g = THREE.MathUtils.lerp(landG, 246, snowLine);
          b = THREE.MathUtils.lerp(landB, 252, snowLine);
          rough = THREE.MathUtils.lerp(0.88, 0.34, snowLine);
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
      if (isLand && !isSnowBiome && urbMask > 0.06) {
        const spark = hash2D(x, y, 317);
        const cluster = fbmEarth(u, v, 58, 2, 191);
        const lightPower = THREE.MathUtils.clamp((urbMask * cluster - 0.12) * 3.8, 0, 1);
        if (lightPower > 0.08 && spark > 0.54 - lightPower * 0.44) {
          const intense = 0.6 + spark * 0.4;
          nr = 255 * intense * lightPower;
          ng = 204 * intense * lightPower;
          nb = 112 * intense * lightPower;
        }
      }
      if (auroraBand > 0.1) {
        const ribbon = Math.max(0, Math.sin(u * Math.PI * 12 + nCoarse * 6.5) * 0.55 + 0.4) * auroraBand * nFine;
        nr += 32 * ribbon;
        ng += 232 * ribbon;
        nb += 176 * ribbon;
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

  // Paint delicate river basins on albedo for sharper close-up orbital photography
  actx.lineCap = 'round';
  actx.lineJoin = 'round';
  const scaleFactor = w / 2048;
  MAJOR_RIVERS.forEach((rv) => {
    actx.strokeStyle = rv.color;
    actx.lineWidth = Math.max(1, rv.width * scaleFactor);
    actx.beginPath();
    rv.pts.forEach(([lon, lat], idx) => {
      const [px, py] = lonLatToPx(lon, lat, w, h);
      if (idx === 0) actx.moveTo(px, py);
      else actx.lineTo(px, py);
    });
    actx.stroke();
  });

  // Paint glowing inter-city highway corridors onto night lights map
  nctx.save();
  nctx.globalCompositeOperation = 'lighter';
  nctx.lineCap = 'round';
  CITY_HIGHWAY_LINKS.forEach(([a, b]) => {
    const [ax, ay] = lonLatToPx(a[0], a[1], w, h);
    const [bx, by] = lonLatToPx(b[0], b[1], w, h);
    nctx.strokeStyle = 'rgba(255, 198, 108, 0.34)';
    nctx.lineWidth = Math.max(1, 1.4 * scaleFactor);
    nctx.beginPath();
    nctx.moveTo(ax, ay);
    nctx.quadraticCurveTo((ax + bx) * 0.5, (ay + by) * 0.5 - 4 * scaleFactor, bx, by);
    nctx.stroke();
    // Bright metro nodes
    [[ax, ay], [bx, by]].forEach(([mx, my]) => {
      const g = nctx.createRadialGradient(mx, my, 0.5, mx, my, 5.5 * scaleFactor);
      g.addColorStop(0, 'rgba(255, 240, 190, 0.92)');
      g.addColorStop(0.4, 'rgba(255, 185, 92, 0.52)');
      g.addColorStop(1, 'rgba(255, 150, 40, 0)');
      nctx.fillStyle = g;
      nctx.beginPath();
      nctx.arc(mx, my, 5.5 * scaleFactor, 0, Math.PI * 2);
      nctx.fill();
    });
  });
  nctx.restore();

  // 4. Sobel tangent-space Normal Map from elevBuf (smooth ocean, sharp mountain relief)
  const normCan = document.createElement('canvas');
  normCan.width = w;
  normCan.height = h;
  const normCtx = normCan.getContext('2d')!;
  const normImg = normCtx.createImageData(w, h);
  const strength = isSoftwareGl ? 3.0 : 4.2;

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

  // 5. Realistic Swirling Seamless Cloud Deck (lower cumulus + storm fronts)
  const cloudCan = document.createElement('canvas');
  cloudCan.width = w;
  cloudCan.height = h;
  const cctx = cloudCan.getContext('2d')!;
  const cImg = cctx.createImageData(w, h);

  // 6. Delicate High-Altitude Cirrus & Cyclone Anvil Layer (adds crisp orbital parallax)
  const cirrusCan = document.createElement('canvas');
  cirrusCan.width = w;
  cirrusCan.height = h;
  const cirCtx = cirrusCan.getContext('2d')!;
  const cirImg = cirCtx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    const latRad = (0.5 - v) * Math.PI;
    const absLat = Math.abs((0.5 - v) * 180);
    const itcz = Math.exp(-Math.pow((absLat - 4) / 10, 2)) * 0.22;
    const stormTrack = Math.exp(-Math.pow((absLat - 48) / 14, 2)) * 0.28;
    const subtropClear = Math.exp(-Math.pow((absLat - 25) / 9, 2)) * -0.15;
    const beltBias = itcz + stormTrack + subtropClear;

    for (let x = 0; x < w; x++) {
      const u = x / w;
      const warpU = u + Math.sin(latRad * 3.0 + u * Math.PI * 4) * 0.036;
      const warpV = THREE.MathUtils.clamp(v + Math.cos(u * Math.PI * 6 + latRad * 2.0) * 0.024, 0, 1);
      const macro = fbmEarth(warpU, warpV, 12, 4, 412);
      const wisps = fbmEarth(warpU + 0.13, warpV, 40, 3, 638);
      const density = THREE.MathUtils.clamp((macro * 0.68 + wisps * 0.36 + beltBias - 0.46) * 2.6, 0, 1);
      const off = (y * w + x) * 4;
      const bright = Math.round(238 + density * 17);
      cImg.data[off] = bright;
      cImg.data[off + 1] = bright + 2;
      cImg.data[off + 2] = Math.min(255, bright + 6);
      cImg.data[off + 3] = Math.round(Math.pow(density, 1.18) * 212);

      // High-altitude wispy cirrus streaks
      const cirWarpU = u * 1.0 + Math.sin(v * Math.PI * 5 + u * Math.PI * 2) * 0.06;
      const cMacro = fbmEarth(cirWarpU, v, 18, 3, 919);
      const cStreak = fbmEarth(cirWarpU + 0.27, v * 0.5 + 0.2, 64, 2, 1207);
      const cirD = THREE.MathUtils.clamp((cMacro * 0.55 + cStreak * 0.48 - 0.58) * 3.1, 0, 1);
      cirImg.data[off] = 240;
      cirImg.data[off + 1] = 246;
      cirImg.data[off + 2] = 255;
      cirImg.data[off + 3] = Math.round(cirD * 145);
    }
  }
  cctx.putImageData(cImg, 0, 0);
  cirCtx.putImageData(cirImg, 0, 0);

  // Subtle sculpted cyclone spirals in tropical belts for authentic satellite view
  const drawCyclone = (targetCtx: CanvasRenderingContext2D, lon: number, lat: number, radPx: number, dir: number) => {
    const [cx, cy] = lonLatToPx(lon, lat, w, h);
    targetCtx.save();
    targetCtx.translate(cx, cy);
    for (let arm = 0; arm < 3; arm++) {
      targetCtx.strokeStyle = 'rgba(248, 252, 255, 0.52)';
      targetCtx.lineWidth = Math.max(1.5, radPx * 0.16);
      targetCtx.lineCap = 'round';
      targetCtx.beginPath();
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const ang = (arm * Math.PI * 2) / 3 + dir * t * Math.PI * 2.15;
        const rr = radPx * (0.14 + t * 0.88);
        const px = Math.cos(ang) * rr;
        const py = Math.sin(ang) * rr * 0.86;
        if (i === 0) targetCtx.moveTo(px, py);
        else targetCtx.lineTo(px, py);
      }
      targetCtx.stroke();
    }
    const core = targetCtx.createRadialGradient(0, 0, radPx * 0.04, 0, 0, radPx * 0.65);
    core.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
    core.addColorStop(0.26, 'rgba(248, 252, 255, 0.68)');
    core.addColorStop(1, 'rgba(248, 252, 255, 0)');
    targetCtx.fillStyle = core;
    targetCtx.beginPath();
    targetCtx.arc(0, 0, radPx * 0.65, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
  };
  drawCyclone(cctx, -58, 24, 34 * scaleFactor, -1);
  drawCyclone(cctx, 138, 19, 30 * scaleFactor, -1);
  drawCyclone(cctx, -142, -36, 36 * scaleFactor, 1);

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

  const cirrus = track(new THREE.CanvasTexture(cirrusCan));
  cirrus.colorSpace = THREE.SRGBColorSpace;
  cirrus.wrapS = THREE.RepeatWrapping;
  cirrus.anisotropy = maxAnisotropy;

  return { albedo, normal, roughness, nightLights, clouds, cirrus };
}

/**
 * Adds a sunlit-aware night-side city lights + polar aurora shell and
 * Rayleigh/Mie Fresnel atmospheric limb & terminator scattering shaders to the Earth pivot.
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
  const nightGeo = track(new THREE.SphereGeometry(radius + 0.008, 96, 64));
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
          float nightMask = smoothstep(0.12, -0.22, ndotl);
          vec3 lights = texture2D(uNightTex, vUv).rgb * nightMask * 1.65;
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
  const innerAtmoGeo = track(new THREE.SphereGeometry(radius + 0.085, 96, 64));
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
          float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.0);
          float sunFacing = dot(N, L);
          float day = smoothstep(-0.28, 0.45, sunFacing);
          float terminator = exp(-pow(sunFacing * 4.4, 2.0));
          vec3 dayBlue = vec3(0.28, 0.72, 1.0);
          vec3 duskWarm = vec3(1.0, 0.48, 0.18);
          vec3 col = mix(dayBlue, duskWarm, terminator * 0.52);
          float alpha = fresnel * (0.08 + 0.62 * day);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  earthPivot.add(new THREE.Mesh(innerAtmoGeo, innerAtmoMat));

  // 3. Outer Atmospheric Scattering Corona (BackSide crisp sky-blue rim glow)
  const outerAtmoGeo = track(new THREE.SphereGeometry(radius + 0.36, 96, 64));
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
          float rim = pow(clamp(0.68 - dot(N, V), 0.0, 1.0), 3.3);
          float day = smoothstep(-0.35, 0.35, dot(N, L));
          vec3 col = vec3(0.24, 0.66, 1.0);
          gl_FragColor = vec4(col, rim * (0.12 + 0.72 * day));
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
 * Full 360° Deep-Space Milky Way & Subtle Nebula Backdrop Dome so distant
 * orbital views around Earth feel vast, luminous, and cinematic.
 */
export function createDeepSpaceBackdrop(
  scene: THREE.Scene,
  track: <T extends { dispose(): void }>(d: T) => T,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): THREE.Mesh {
  const w = isSoftwareGl ? 1024 : 2048;
  const h = isSoftwareGl ? 512 : 1024;
  const scale = w / 1024;
  const can = document.createElement('canvas');
  can.width = w;
  can.height = h;
  const ctx = can.getContext('2d')!;

  // Deep obsidian void so tiny pinpoint stars look infinitely distant and razor-sharp
  ctx.fillStyle = '#000105';
  ctx.fillRect(0, 0, w, h);

  const drawWrappedRadial = (
    cx: number,
    cy: number,
    rad: number,
    innerColor: string,
    outerColor = 'rgba(0, 1, 5, 0)'
  ) => {
    const paint = (ox: number) => {
      const g = ctx.createRadialGradient(ox, cy, rad * 0.02, ox, cy, rad);
      g.addColorStop(0, innerColor);
      g.addColorStop(1, outerColor);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    };
    paint(cx);
    if (cx - rad < 0) paint(cx + w);
    if (cx + rad > w) paint(cx - w);
  };

  // Very subtle, restrained cosmic washes (no foggy haze washing out pinpoint stars)
  const nebulae: { x: number; y: number; r: number; color: string }[] = [
    { x: 0.16, y: 0.44, r: 0.24, color: 'rgba(18, 36, 86, 0.13)' },
    { x: 0.56, y: 0.50, r: 0.28, color: 'rgba(14, 48, 76, 0.11)' },
    { x: 0.58, y: 0.52, r: 0.16, color: 'rgba(128, 92, 68, 0.09)' },
    { x: 0.78, y: 0.35, r: 0.20, color: 'rgba(54, 26, 88, 0.09)' },
    { x: 0.35, y: 0.62, r: 0.18, color: 'rgba(10, 32, 64, 0.09)' },
  ];
  nebulae.forEach((n) => {
    drawWrappedRadial(n.x * w, n.y * h, n.r * w, n.color);
  });

  // Helper returning galactic band center Y in [0..1]
  const bandCenterY = (u: number) =>
    0.49 + Math.sin(u * Math.PI * 2 + 0.5) * 0.16 + Math.cos(u * Math.PI * 4 - 0.3) * 0.026;

  // Delicate, fine-grained Milky Way band wrapping seamlessly 360°
  const count = isSoftwareGl ? 240 : 420;
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const cx = u * w;
    const coreWeight = 0.55 + 0.75 * Math.pow(Math.max(0, Math.cos((u - 0.57) * Math.PI * 2)), 2);
    const spread = (hash2D(i, 1, 77) + hash2D(i, 4, 77) - 1) * 0.072 * coreWeight;
    const cy = (bandCenterY(u) + spread) * h;
    const rad = (12 + hash2D(i, 2, 77) * 34) * scale * (0.8 + 0.25 * coreWeight);
    const pick = i % 6;
    const alphaBase = (0.014 + hash2D(i, 3, 77) * 0.022) * coreWeight;
    const col =
      pick === 0
        ? `rgba(226, 198, 168, ${(alphaBase * 1.1).toFixed(3)})`
        : pick === 1
          ? `rgba(170, 204, 248, ${alphaBase.toFixed(3)})`
          : pick === 2
            ? `rgba(182, 162, 224, ${(alphaBase * 0.75).toFixed(3)})`
            : `rgba(148, 180, 228, ${alphaBase.toFixed(3)})`;
    drawWrappedRadial(cx, cy, rad, col, 'rgba(0,0,0,0)');
  }

  // Dark cosmic Great Rift dust lanes bisecting the galactic core
  const riftCount = isSoftwareGl ? 130 : 210;
  for (let i = 0; i < riftCount; i++) {
    const u = i / riftCount;
    const cx = u * w;
    const wobble = (hash2D(i, 9, 41) - 0.5) * 0.026;
    const cy = (bandCenterY(u) + wobble) * h;
    const rad = (9 + hash2D(i, 11, 41) * 24) * scale;
    drawWrappedRadial(cx, cy, rad, 'rgba(0, 1, 5, 0.58)', 'rgba(0, 1, 5, 0)');
  }

  // Subtle distant spiral galaxy (compact, crisp core)
  const drawDistantGalaxy = (gx: number, gy: number, rx: number, ry: number, angle: number, tint: string) => {
    ctx.save();
    ctx.translate(gx * w, gy * h);
    ctx.rotate(angle);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.03, 0, 0, rx);
    g.addColorStop(0, 'rgba(255, 248, 232, 0.52)');
    g.addColorStop(0.18, tint);
    g.addColorStop(0.55, 'rgba(120, 142, 198, 0.08)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawDistantGalaxy(0.22, 0.28, 22 * scale, 6.2 * scale, -0.48, 'rgba(210, 200, 232, 0.22)');
  drawDistantGalaxy(0.76, 0.72, 15 * scale, 4.5 * scale, 0.62, 'rgba(186, 208, 242, 0.16)');

  // Ultra-sharp dense deep-field pinpoint stars baked directly into the dome
  const bakedStars = isSoftwareGl ? 3600 : 11000;
  for (let i = 0; i < bakedStars; i++) {
    const sx = hash2D(i, 13, 901) * w;
    const u = sx / w;
    const onBand = hash2D(i, 31, 901) < 0.50;
    const sy = onBand
      ? ((bandCenterY(u) + (hash2D(i, 17, 901) + hash2D(i, 19, 901) - 1) * 0.082) * h + h) % h
      : hash2D(i, 17, 901) * h;

    const mag = Math.pow(hash2D(i, 23, 901), 3.6);
    const a = 0.22 + mag * 0.78;
    const px = Math.max(0.45, (0.28 + mag * 0.58) * scale);
    const mod = i % 13;
    const rgb =
      mod === 0
        ? '255,232,188'
        : mod === 1 || mod === 5
          ? '188,224,255'
          : mod === 2
            ? '255,208,176'
            : mod === 7
              ? '222,212,255'
              : '250,252,255';
    ctx.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;
    ctx.fillRect(sx - px * 0.5, sy - px * 0.5, px, px);
  }

  const tex = track(new THREE.CanvasTexture(can));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;

  const mesh = new THREE.Mesh(
    track(new THREE.SphereGeometry(680, 48, 32)),
    track(
      new THREE.MeshBasicMaterial({
        map: tex,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      })
    )
  );
  scene.add(mesh);
  return mesh;
}

/**
 * Full 4π spherical multi-spectral starfield using a custom GLSL ShaderMaterial:
 * - Power-law apparent magnitudes (dense pinpoint stars + bright colored heroes)
 * - Realistic blackbody spectral tints (O/B blue-white, A white, F/G cream-gold, K/M warm amber, soft violet)
 * - Organic dual-frequency per-star scintillation (twinkling)
 * - Crisp hot core + 4-point & delicate diagonal diffraction spikes on brightest hero stars
 * - Periodic shooting stars / meteors streaking subtly across the deep-space vault
 */
export function createOrbitalStarfield(
  scene: THREE.Scene,
  track: <T extends { dispose(): void }>(d: T) => T,
  isSoftwareGl: boolean,
  pixelRatio = 1
): { update: (elapsed: number) => void; setIntensity: (v: number) => void; group: THREE.Group } {
  const group = new THREE.Group();
  scene.add(group);

  const palette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xe6f2ff),
    new THREE.Color(0xb8dcff),
    new THREE.Color(0x9acaff),
    new THREE.Color(0xfff6e0),
    new THREE.Color(0xffdfa8),
    new THREE.Color(0xfec292),
    new THREE.Color(0xdccaff),
    new THREE.Color(0xcff3ff),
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

  const count = isSoftwareGl ? 3600 : 11200;
  const heroCount = isSoftwareGl ? 24 : 42;
  const rng = createRng(104729);
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  const spikes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const th = rng() * Math.PI * 2;
    const isBand = rng() < 0.44;
    let cosPhi = rng() * 2 - 1;
    if (isBand) {
      // Cluster a rich belt of crisp stars along the inclined Milky Way galactic plane
      const planeOff = (rng() + rng() - 1) * 0.22;
      cosPhi = THREE.MathUtils.clamp(Math.sin(th + 0.5) * 0.44 + planeOff, -0.999, 0.999);
    }
    const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
    // Push all stars out onto a far uniform celestial vault just inside the r=680 dome
    const r = 520 + rng() * 130;

    pos[i * 3] = r * sinPhi * Math.cos(th);
    pos[i * 3 + 1] = r * cosPhi;
    pos[i * 3 + 2] = r * sinPhi * Math.sin(th);

    const roll = rng();
    const isHero = i >= count - heroCount;
    const isBright = !isHero && roll > 0.92;
    const baseColor = palette[Math.floor(rng() * palette.length)];
    const brightness = isHero
      ? 0.96 + rng() * 0.04
      : isBright
        ? 0.80 + rng() * 0.20
        : 0.28 + Math.pow(rng(), 1.9) * 0.62;

    col[i * 3] = baseColor.r * brightness;
    col[i * 3 + 1] = baseColor.g * brightness;
    col[i * 3 + 2] = baseColor.b * brightness;

    // Distant razor-sharp pinpoint star magnitudes (no bloated blobs!)
    sizes[i] = isHero
      ? 3.8 + rng() * 1.4
      : isBright
        ? 2.1 + rng() * 1.1
        : 0.95 + Math.pow(rng(), 2.8) * 1.15;
    phases[i] = rng() * Math.PI * 2;
    speeds[i] = isHero ? 1.2 + rng() * 1.2 : 0.6 + rng() * 2.0;
    spikes[i] = isHero ? 1.0 : 0.0;
  }

  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geo.setAttribute('aSpike', new THREE.BufferAttribute(spikes, 1));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(Math.max(pixelRatio, 1), 2.5) },
    uIntensity: { value: 1.0 },
  };

  const mat = track(
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        attribute float aSpeed;
        attribute float aSpike;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vTwinkle;
        varying float vSpike;
        void main() {
          vColor = aColor;
          vSpike = aSpike;
          float w1 = sin(uTime * aSpeed + aPhase);
          float w2 = sin(uTime * aSpeed * 1.73 + aPhase * 2.1);
          float wave = 0.5 + 0.5 * (0.72 * w1 + 0.28 * w2);
          vTwinkle = mix(0.76, 1.08, wave);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          // Constant crisp angular size across the far sky vault
          gl_PointSize = clamp(aSize * uPixelRatio, 1.0, 6.2);
        }
      `,
      fragmentShader: `
        uniform float uIntensity;
        varying vec3 vColor;
        varying float vTwinkle;
        varying float vSpike;
        void main() {
          vec2 p = gl_PointCoord - vec2(0.5);
          float d = length(p) * 2.0;
          if (d > 1.0) discard;

          // Ultra-crisp pinpoint core + minimal tight optical edge (zero blurry puff)
          float core = exp(-d * d * (vSpike > 0.5 ? 16.0 : 10.5));
          float halo = exp(-d * d * 5.2) * (vSpike > 0.5 ? 0.34 : 0.14);

          // Very delicate hairline glint only on the handful of brightest stars
          float spikeCross = 0.0;
          if (vSpike > 0.5) {
            float sx = exp(-abs(p.y) * 42.0) * exp(-abs(p.x) * 3.8);
            float sy = exp(-abs(p.x) * 42.0) * exp(-abs(p.y) * 3.8);
            spikeCross = (sx + sy) * 0.36;
          }

          float alpha = clamp((core + halo + spikeCross) * vTwinkle * uIntensity, 0.0, 1.0);
          vec3 finalCol = mix(vColor, vec3(1.0), clamp(core * 0.85, 0.0, 1.0));
          gl_FragColor = vec4(finalCol * alpha, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );

  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  group.add(pts);

  // Subtle distant shooting stars streaking cleanly across the far vault
  const meteors: {
    line: THREE.Line;
    mat: THREE.LineBasicMaterial;
    positions: Float32Array;
    start: THREE.Vector3;
    dir: THREE.Vector3;
    period: number;
    offset: number;
    duration: number;
    speed: number;
    tailLen: number;
  }[] = [];

  const meteorConfigs = [
    {
      start: new THREE.Vector3(-340, 195, -480),
      dir: new THREE.Vector3(0.86, -0.44, 0.24).normalize(),
      period: 10.5,
      offset: 2.0,
      duration: 1.25,
      speed: 255,
      tailLen: 34,
      color: 0xe0f2fe,
    },
    {
      start: new THREE.Vector3(310, 225, -460),
      dir: new THREE.Vector3(-0.78, -0.52, 0.34).normalize(),
      period: 14.0,
      offset: 7.2,
      duration: 1.1,
      speed: 270,
      tailLen: 28,
      color: 0xfef3c7,
    },
    {
      start: new THREE.Vector3(-120, 240, -510),
      dir: new THREE.Vector3(0.91, -0.35, -0.22).normalize(),
      period: 17.5,
      offset: 12.0,
      duration: 1.15,
      speed: 260,
      tailLen: 30,
      color: 0xc7d2fe,
    },
  ];

  meteorConfigs.forEach((cfg) => {
    const positions = new Float32Array(6);
    const mGeo = track(new THREE.BufferGeometry());
    mGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mMat = track(
      new THREE.LineBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    const line = new THREE.Line(mGeo, mMat);
    line.frustumCulled = false;
    group.add(line);
    meteors.push({ line, mat: mMat, positions, ...cfg });
  });

  const head = new THREE.Vector3();
  const tail = new THREE.Vector3();

  return {
    group,
    setIntensity: (v: number) => {
      uniforms.uIntensity.value = THREE.MathUtils.clamp(v, 0, 1);
    },
    update: (elapsed: number) => {
      uniforms.uTime.value = elapsed;
      const inten = uniforms.uIntensity.value;
      for (let i = 0; i < meteors.length; i++) {
        const m = meteors[i];
        const cycle = (elapsed + m.offset) % m.period;
        if (cycle < m.duration && inten > 0.25) {
          const u = cycle / m.duration;
          const fade = Math.sin(u * Math.PI);
          head.copy(m.start).addScaledVector(m.dir, cycle * m.speed);
          tail.copy(head).addScaledVector(m.dir, -m.tailLen * (0.4 + 0.6 * fade));
          m.positions[0] = tail.x;
          m.positions[1] = tail.y;
          m.positions[2] = tail.z;
          m.positions[3] = head.x;
          m.positions[4] = head.y;
          m.positions[5] = head.z;
          (m.line.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
          m.mat.opacity = fade * 0.85 * inten;
          m.line.visible = true;
        } else {
          m.line.visible = false;
          m.mat.opacity = 0;
        }
      }
    },
  };
}
