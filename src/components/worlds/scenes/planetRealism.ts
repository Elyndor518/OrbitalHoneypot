import * as THREE from 'three';

export type RealisticPlanetTheme =
  | 'moon'
  | 'venus'
  | 'mars'
  | 'saturn'
  | 'jupiter'
  | 'europe'
  | 'pluton'
  | 'forb'
  | 'cybermoon';

/**
 * Deterministic 2D value-noise helper with smooth cubic interpolation for
 * seamless planetary textures and geological heightmaps.
 */
function hash2D(ix: number, iy: number, seed: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function tileableNoise2D(u: number, v: number, period: number, seed: number): number {
  const x = u * period;
  const y = v * period;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const ix0 = ((x0 % period) + period) % period;
  const ix1 = (ix0 + 1) % period;
  const iy0 = ((y0 % period) + period) % period;
  const iy1 = (iy0 + 1) % period;

  const a = hash2D(ix0, iy0, seed);
  const b = hash2D(ix1, iy0, seed);
  const c = hash2D(ix0, iy1, seed);
  const d = hash2D(ix1, iy1, seed);

  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a, b, sx), THREE.MathUtils.lerp(c, d, sx), sy);
}

function fbmTileable(u: number, v: number, basePeriod: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let p = basePeriod;
  for (let o = 0; o < octaves; o++) {
    sum += amp * tileableNoise2D(u, v, p, seed + o * 17);
    norm += amp;
    amp *= 0.5;
    p *= 2;
  }
  return sum / norm;
}

/**
 * Builds a seamless 360° procedural sky dome (SphereGeometry radius 460) with
 * authentic atmospheric scattering, seamless wrapped cloud/nebula bands,
 * Milky Way arc, and horizon haze band that blends cleanly into scene fog.
 */
export function createPlanetarySkyDome360(
  scene: THREE.Scene,
  track: <T extends { dispose(): void }>(d: T) => T,
  options: {
    zenith: string;
    midSky: string;
    horizon: string;
    groundBounce: string;
    cloudColor?: string;
    cloudAlpha?: number;
    milkyWayAlpha?: number;
    sunAzimuthRad?: number;
    sunElevation?: number; // 0 = horizon (v=0.5), 1 = zenith (v=0)
    sunGlowColor?: string;
    maxAnisotropy?: number;
  }
): THREE.Mesh {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, options.zenith);
  grad.addColorStop(0.32, options.midSky);
  grad.addColorStop(0.5, options.horizon);
  grad.addColorStop(0.58, options.horizon);
  grad.addColorStop(1.0, options.groundBounce);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle galactic Milky Way ribbon arcing seamlessly across 360°
  const milkyAlpha = options.milkyWayAlpha ?? 0.16;
  if (milkyAlpha > 0.01) {
    for (let i = 0; i < 160; i++) {
      const u = i / 160;
      const x = u * w;
      const y = h * (0.24 + Math.sin(u * Math.PI * 2 + 0.6) * 0.14);
      const rad = 26 + (i % 5) * 9;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
      g.addColorStop(0, `rgba(219, 234, 254, ${milkyAlpha})`);
      g.addColorStop(1, 'rgba(219, 234, 254, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
      if (x < rad) {
        ctx.beginPath();
        ctx.arc(x + w, y, rad, 0, Math.PI * 2);
        ctx.fill();
      } else if (x > w - rad) {
        ctx.beginPath();
        ctx.arc(x - w, y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Seamless wrapped atmospheric clouds / dust wisps / nebula bands across all 360°
  const cloudAlpha = options.cloudAlpha ?? 0.22;
  if (cloudAlpha > 0.01) {
    const cloudRgb = options.cloudColor ?? '255, 232, 200';
    for (let i = 0; i < 68; i++) {
      const x = ((i * 157 + 31) % w);
      const y = h * 0.14 + ((i * 37) % (h * 0.36));
      const rx = 55 + (i % 5) * 28;
      const ry = 6 + (i % 4) * 5;
      const drawStreak = (cx: number) => {
        const g = ctx.createRadialGradient(cx, y, 2, cx, y, rx);
        g.addColorStop(0, `rgba(${cloudRgb}, ${cloudAlpha * (0.5 + (i % 3) * 0.2)})`);
        g.addColorStop(1, `rgba(${cloudRgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, y, rx, ry, 0.03 * ((i % 3) - 1), 0, Math.PI * 2);
        ctx.fill();
      };
      drawStreak(x);
      if (x - rx < 0) drawStreak(x + w);
      if (x + rx > w) drawStreak(x - w);
    }
  }

  // Directional atmospheric sun-scatter bloom on sky dome
  if (options.sunGlowColor) {
    const az = options.sunAzimuthRad ?? 0.65;
    const uSun = (((az / (Math.PI * 2)) % 1) + 1) % 1;
    const xSun = uSun * w;
    const ySun = h * (0.5 - (options.sunElevation ?? 0.24) * 0.45);
    const drawSunScatter = (sx: number) => {
      const g = ctx.createRadialGradient(sx, ySun, 6, sx, ySun, 190);
      g.addColorStop(0, options.sunGlowColor!);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, ySun, 190, 0, Math.PI * 2);
      ctx.fill();
    };
    drawSunScatter(xSun);
    if (xSun < 190) drawSunScatter(xSun + w);
    if (xSun > w - 190) drawSunScatter(xSun - w);
  }

  // Horizon scattering band at equator (v = 0.5) for smooth fog transition
  const hBand = ctx.createLinearGradient(0, h * 0.44, 0, h * 0.58);
  hBand.addColorStop(0, 'rgba(0,0,0,0)');
  hBand.addColorStop(0.5, options.horizon);
  hBand.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = hBand;
  ctx.fillRect(0, h * 0.44, w, h * 0.14);
  ctx.globalAlpha = 1;

  const tex = track(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  if (options.maxAnisotropy) tex.anisotropy = options.maxAnisotropy;

  const geo = track(new THREE.SphereGeometry(460, 48, 28));
  const mat = track(new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false }));
  const dome = new THREE.Mesh(geo, mat);
  scene.add(dome);
  return dome;
}

/**
 * Full 360° azimuth starfield extending down to the horizon, positioned at r = 425
 * inside the 460m sky dome so stars sit behind all 360° mountain ranges.
 */
export function createFull360Starfield(
  scene: THREE.Scene,
  track: <T extends { dispose(): void }>(d: T) => T,
  count = 420,
  primaryHex = 0xf8fafc,
  secondaryHex = 0xbae6fd
): THREE.InstancedMesh {
  const geo = track(new THREE.SphereGeometry(0.42, 6, 6));
  const mat = track(new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
  const inst = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  const c1 = new THREE.Color(primaryHex);
  const c2 = new THREE.Color(secondaryHex);
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const th = (i * 2.3999632) % (Math.PI * 2);
    // Cover zenith all the way down to horizon (cos(phi) in [0.02, 0.995])
    const cosPhi = 0.02 + (((i * 0.6180339) % 1) * 0.975);
    const phi = Math.acos(cosPhi);
    const r = 415 + (i % 5) * 5;
    dummy.position.set(
      r * Math.sin(phi) * Math.cos(th),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(th)
    );
    const sc = i % 9 === 0 ? 1.55 : 0.55 + (i % 4) * 0.32;
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);

    tmp.lerpColors(c1, c2, (i % 7) / 6);
    inst.setColorAt(i, tmp);
  }
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.computeBoundingSphere();
  inst.frustumCulled = false;
  scene.add(inst);
  return inst;
}

/**
 * Generates paired tileable PBR Albedo (SRGBColorSpace) + Sobel-derived Normal Map
 * (NoColorSpace / linear) for crisp close-up surface detail under planetary lighting.
 */
export function createPlanetPBRMaps(
  theme: RealisticPlanetTheme,
  maxAnisotropy: number,
  repeatCount = 22
): { albedo: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const size = 512;
  const aCan = document.createElement('canvas');
  aCan.width = size;
  aCan.height = size;
  const actx = aCan.getContext('2d')!;
  const aImg = actx.createImageData(size, size);

  const nCan = document.createElement('canvas');
  nCan.width = size;
  nCan.height = size;
  const nctx = nCan.getContext('2d')!;
  const nImg = nctx.createImageData(size, size);

  const hBuf = new Float32Array(size * size);

  const palettes: Record<
    RealisticPlanetTheme,
    { low: [number, number, number]; mid: [number, number, number]; high: [number, number, number]; vein: [number, number, number]; normalStrength: number }
  > = {
    moon: { low: [58, 62, 72], mid: [112, 118, 130], high: [176, 182, 194], vein: [215, 222, 232], normalStrength: 2.8 },
    venus: { low: [76, 40, 18], mid: [176, 108, 38], high: [238, 192, 102], vein: [250, 178, 56], normalStrength: 2.5 },
    mars: { low: [72, 39, 28], mid: [184, 86, 46], high: [222, 122, 74], vein: [94, 48, 32], normalStrength: 3.1 },
    saturn: { low: [148, 92, 26], mid: [208, 148, 62], high: [248, 212, 134], vein: [255, 238, 188], normalStrength: 1.75 },
    jupiter: { low: [108, 42, 18], mid: [176, 92, 46], high: [244, 210, 162], vein: [251, 168, 64], normalStrength: 1.85 },
    europe: { low: [132, 148, 160], mid: [212, 211, 206], high: [242, 240, 236], vein: [148, 72, 42], normalStrength: 3.1 },
    pluton: { low: [58, 38, 28], mid: [176, 138, 108], high: [242, 224, 198], vein: [44, 28, 20], normalStrength: 2.9 },
    forb: { low: [14, 6, 8], mid: [44, 16, 18], high: [86, 30, 26], vein: [249, 115, 22], normalStrength: 3.1 },
    cybermoon: { low: [24, 10, 46], mid: [64, 28, 108], high: [124, 68, 188], vein: [196, 136, 252], normalStrength: 2.65 },
  };

  const pal = palettes[theme];
  const seedBase =
    theme === 'moon' ? 11 :
    theme === 'venus' ? 17 :
    theme === 'mars' ? 23 :
    theme === 'saturn' ? 37 :
    theme === 'jupiter' ? 49 :
    theme === 'europe' ? 61 :
    theme === 'pluton' ? 73 :
    theme === 'forb' ? 89 : 101;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const n1 = fbmTileable(u, v, 4, 4, seedBase);
      const n2 = fbmTileable(u, v, 12, 3, seedBase + 50);
      const micro = (((x * 73 + y * 139) % 29) / 29 - 0.5) * 0.14;

      let elev = n1 * 0.72 + n2 * 0.28 + micro;
      let veinWeight = 0;

      if (theme === 'venus' || theme === 'mars') {
        const band = Math.sin(v * Math.PI * 10 + n1 * 4.2) * 0.5 + 0.5;
        elev = elev * 0.62 + band * 0.38;
      } else if (theme === 'saturn') {
        // Real Cassini-style subtle laminar zonal ammonia jet-stream shear bands + Kelvin-Helmholtz waves
        const wave = Math.sin(u * Math.PI * 4 + v * Math.PI * 6 + n1 * 2.8) * 0.04;
        const bandA = Math.sin((v + wave) * Math.PI * 14 + n1 * 1.4) * 0.5 + 0.5;
        const bandB = Math.cos((v - wave * 0.7) * Math.PI * 28 + n2 * 1.2) * 0.5 + 0.5;
        elev = elev * 0.28 + bandA * 0.54 + bandB * 0.18;
        veinWeight = Math.max(0, bandA - 0.72) * 1.35;
      } else if (theme === 'jupiter') {
        // Turbulent Jovian alternating equatorial belts, bright ammonia zones & convective eddies
        const eddy = Math.sin(u * Math.PI * 6 + n1 * 5.2) * 0.075 + Math.cos(u * Math.PI * 10 - n2 * 3.1) * 0.035;
        const belt = Math.sin((v + eddy) * Math.PI * 16 + n1 * 1.8) * 0.5 + 0.5;
        const festoon = Math.pow(Math.max(0, Math.sin(u * Math.PI * 12 + (v + eddy) * Math.PI * 8)), 6);
        elev = elev * 0.34 + belt * 0.52 + (1 - belt) * n2 * 0.14;
        veinWeight = Math.max(0, Math.sin((v + eddy) * Math.PI * 20 + n2 * 4.5) - 0.58) * 1.7 + festoon * 0.45;
      } else if (theme === 'europe') {
        // Fine crystalline frost base + sharper intersecting double-ridge tectonic lineae networks
        const rA = 1 - Math.abs(fbmTileable(u, v, 5, 3, seedBase + 99) * 2 - 1);
        const rB = 1 - Math.abs(fbmTileable(u + 0.31, v + 0.19, 8, 3, seedBase + 167) * 2 - 1);
        const rC = 1 - Math.abs(fbmTileable(u + 0.14, v + 0.62, 11, 2, seedBase + 223) * 2 - 1);
        const crack = Math.max(Math.pow(rA, 8.2), Math.pow(rB, 9.8) * 0.88, Math.pow(rC, 12.0) * 0.65);
        veinWeight = crack * 0.9;
        elev = elev * 0.7 + crack * 0.52;
      } else if (theme === 'forb' || theme === 'cybermoon') {
        // Sharp tectonic cracks / magma veins / quartz fissures
        const ridge = 1 - Math.abs(fbmTileable(u, v, 5, 3, seedBase + 99) * 2 - 1);
        const crack = Math.pow(ridge, 5.5);
        veinWeight = crack;
        elev = elev * 0.75 + (theme === 'forb' ? -crack * 0.45 : crack * 0.35);
      } else if (theme === 'moon') {
        // Subtle cratered micro-pockmarks
        const cell = fbmTileable(u, v, 8, 2, seedBase + 131);
        if (cell < 0.28) {
          elev -= (0.28 - cell) * 0.85;
        }
      } else if (theme === 'pluton') {
        // New Horizons Sputnik Planitia: polygonal nitrogen-ice convection cells + dark tholin dust troughs
        const cWarpU = u + (n1 - 0.5) * 0.08;
        const cWarpV = v + (n2 - 0.5) * 0.08;
        const cellA = Math.abs(Math.sin(cWarpU * Math.PI * 10 + Math.sin(cWarpV * Math.PI * 5) * 0.8));
        const cellB = Math.abs(Math.sin(cWarpV * Math.PI * 10 - Math.sin(cWarpU * Math.PI * 5) * 0.8));
        const polyTrough = Math.pow(Math.max(0, 1 - Math.min(cellA, cellB) * 2.2), 2.4);
        const terrace = Math.sin(v * Math.PI * 14 + n1 * 5.2) * 0.5 + 0.5;
        const step = Math.floor(terrace * 4) / 4;
        elev = elev * 0.34 + step * 0.34 + 0.22 * (1 - polyTrough) + (n2 - 0.5) * 0.14;
        veinWeight = Math.max(0, 0.34 - n1) * 1.45 + polyTrough * 0.58;
      }

      hBuf[y * size + x] = elev;

      const t = THREE.MathUtils.clamp(elev, 0, 1);
      let r: number;
      let g: number;
      let b: number;
      if (t < 0.5) {
        const k = t * 2;
        r = THREE.MathUtils.lerp(pal.low[0], pal.mid[0], k);
        g = THREE.MathUtils.lerp(pal.low[1], pal.mid[1], k);
        b = THREE.MathUtils.lerp(pal.low[2], pal.mid[2], k);
      } else {
        const k = (t - 0.5) * 2;
        r = THREE.MathUtils.lerp(pal.mid[0], pal.high[0], k);
        g = THREE.MathUtils.lerp(pal.mid[1], pal.high[1], k);
        b = THREE.MathUtils.lerp(pal.mid[2], pal.high[2], k);
      }

      const vw = THREE.MathUtils.clamp(veinWeight, 0, 0.85);
      if (vw > 0.01) {
        r = THREE.MathUtils.lerp(r, pal.vein[0], vw);
        g = THREE.MathUtils.lerp(g, pal.vein[1], vw);
        b = THREE.MathUtils.lerp(b, pal.vein[2], vw);
      }

      const off = (y * size + x) * 4;
      aImg.data[off] = Math.min(255, Math.max(0, Math.round(r)));
      aImg.data[off + 1] = Math.min(255, Math.max(0, Math.round(g)));
      aImg.data[off + 2] = Math.min(255, Math.max(0, Math.round(b)));
      aImg.data[off + 3] = 255;
    }
  }
  actx.putImageData(aImg, 0, 0);

  // Authentic NASA-photo Europa overlay: mottled rust-ochre chaos patches, intersecting
  // curved terracotta double-ridge lineae, branching hairline fractures & lenticulae freckles
  if (theme === 'europe') {
    const hashEu = (a: number, b: number) => {
      const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
      return s - Math.floor(s);
    };

    // 1. Soft rusty-ochre mottled hydrated-salt patches (seamless wrap)
    for (let i = 0; i < 38; i++) {
      const px = hashEu(i, 1) * size;
      const py = hashEu(i, 2) * size;
      const rad = 18 + hashEu(i, 3) * 58;
      const warm = i % 3 !== 0;
      const col = warm
        ? `rgba(156, 86, 52, ${(0.08 + hashEu(i, 4) * 0.14).toFixed(3)})`
        : `rgba(116, 134, 148, ${(0.1 + hashEu(i, 4) * 0.14).toFixed(3)})`;
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          const cx = px + ox;
          const cy = py + oy;
          if (cx < -rad || cx > size + rad || cy < -rad || cy > size + rad) continue;
          const g = actx.createRadialGradient(cx, cy, 1, cx, cy, rad);
          g.addColorStop(0, col);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          actx.fillStyle = g;
          actx.beginPath();
          actx.arc(cx, cy, rad, 0, Math.PI * 2);
          actx.fill();
        }
      }
    }

    // 2. Sweeping curved intersecting double-ridge tectonic lineae (tileable via wrapped strokes)
    const drawLinea = (
      x0: number,
      y0: number,
      ang: number,
      len: number,
      bend: number,
      w: number,
      alpha: number,
      doubleRidge: boolean,
      seed: number
    ) => {
      const segs = 22;
      const pts: [number, number][] = [];
      let cx = x0;
      let cy = y0;
      let ca = ang;
      const step = len / segs;
      for (let s = 0; s <= segs; s++) {
        pts.push([cx, cy]);
        ca += bend / segs + (hashEu(seed, s + 10) - 0.5) * 0.08;
        cx += Math.cos(ca) * step;
        cy += Math.sin(ca) * step;
      }

      const strokeWrapped = (color: string, lineW: number, ox = 0, oy = 0) => {
        actx.strokeStyle = color;
        actx.lineWidth = lineW;
        actx.lineCap = 'round';
        actx.lineJoin = 'round';
        actx.beginPath();
        pts.forEach(([px, py], idx) => {
          if (idx === 0) actx.moveTo(px + ox, py + oy);
          else actx.lineTo(px + ox, py + oy);
        });
        actx.stroke();
      };

      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          if (doubleRidge) {
            strokeWrapped(`rgba(122, 58, 34, ${(alpha * 0.85).toFixed(3)})`, w * 1.45, ox, oy);
            strokeWrapped(`rgba(206, 152, 118, ${(alpha * 0.55).toFixed(3)})`, w * 0.52, ox, oy);
          } else {
            strokeWrapped(`rgba(148, 74, 44, ${alpha.toFixed(3)})`, w, ox, oy);
          }
        }
      }

      // Gently impress linear relief into height buffer for crisp normal shading
      for (let s = 0; s < pts.length; s++) {
        const ix = ((Math.round(pts[s][0]) % size) + size) % size;
        const iy = ((Math.round(pts[s][1]) % size) + size) % size;
        const r = Math.max(1, Math.round(w * 0.9));
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const tx = (ix + dx + size) % size;
            const ty = (iy + dy + size) % size;
            const d2 = (dx * dx + dy * dy) / (r * r);
            if (d2 <= 1) {
              hBuf[ty * size + tx] += (doubleRidge ? 0.14 : 0.08) * (1 - d2);
            }
          }
        }
      }
    };

    // Bold primary terracotta double ridges
    for (let i = 0; i < 16; i++) {
      drawLinea(
        hashEu(i, 11) * size,
        hashEu(i, 12) * size,
        hashEu(i, 13) * Math.PI * 2,
        size * (0.48 + hashEu(i, 14) * 0.65),
        (hashEu(i, 15) - 0.5) * 0.95,
        2.0 + hashEu(i, 16) * 2.8,
        0.55 + hashEu(i, 17) * 0.3,
        true,
        i * 7 + 1
      );
    }
    // Fine branching hairline rust fractures
    for (let i = 0; i < 54; i++) {
      drawLinea(
        hashEu(i, 21) * size,
        hashEu(i, 22) * size,
        hashEu(i, 23) * Math.PI * 2,
        size * (0.16 + hashEu(i, 24) * 0.42),
        (hashEu(i, 25) - 0.5) * 1.4,
        0.65 + hashEu(i, 26) * 1.05,
        0.3 + hashEu(i, 27) * 0.36,
        false,
        i * 11 + 3
      );
    }

    // 3. Scattered lenticulae / reddish-brown freckle spots
    for (let i = 0; i < 110; i++) {
      const fx = hashEu(i, 31) * size;
      const fy = hashEu(i, 32) * size;
      const fr = 1.0 + hashEu(i, 33) * 3.1;
      actx.fillStyle = `rgba(128, 56, 32, ${(0.22 + hashEu(i, 34) * 0.32).toFixed(3)})`;
      actx.beginPath();
      actx.arc(fx, fy, fr, 0, Math.PI * 2);
      actx.fill();
    }
  } else if (theme === 'mars') {
    const hashMa = (a: number, b: number) => {
      const s = Math.sin(a * 127.1 + b * 311.7 + 41.9) * 43758.5453123;
      return s - Math.floor(s);
    };

    // 1. Sweeping dark basaltic maria patches vs bright copper dust plains (wrapped seamlessly)
    for (let i = 0; i < 26; i++) {
      const px = hashMa(i, 1) * size;
      const py = hashMa(i, 2) * size;
      const rad = 28 + hashMa(i, 3) * 76;
      const isDark = i % 3 !== 0;
      const col = isDark
        ? `rgba(68, 36, 26, ${(0.18 + hashMa(i, 4) * 0.22).toFixed(3)})`
        : `rgba(224, 124, 70, ${(0.16 + hashMa(i, 4) * 0.16).toFixed(3)})`;
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          const cx = px + ox;
          const cy = py + oy;
          if (cx < -rad || cx > size + rad || cy < -rad || cy > size + rad) continue;
          const g = actx.createRadialGradient(cx, cy, 4, cx, cy, rad);
          g.addColorStop(0, col);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          actx.fillStyle = g;
          actx.beginPath();
          actx.arc(cx, cy, rad, 0, Math.PI * 2);
          actx.fill();
        }
      }
    }

    // 2. Tectonic canyon scarps / branching Valles Marineris micro-fissures
    for (let i = 0; i < 14; i++) {
      const x0 = hashMa(i, 11) * size;
      const y0 = hashMa(i, 12) * size;
      const ang = (hashMa(i, 13) - 0.5) * 0.9;
      const len = 55 + hashMa(i, 14) * 145;
      const pts: [number, number][] = [];
      let cx = x0;
      let cy = y0;
      let ca = ang;
      for (let s = 0; s <= 12; s++) {
        pts.push([cx, cy]);
        ca += (hashMa(i * 19 + s, 15) - 0.5) * 0.22;
        cx += Math.cos(ca) * (len / 12);
        cy += Math.sin(ca) * (len / 12);
      }
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          actx.strokeStyle = 'rgba(58, 28, 19, 0.42)';
          actx.lineWidth = 2.6 + hashMa(i, 16) * 2.2;
          actx.lineCap = 'round';
          actx.beginPath();
          pts.forEach(([px, py], idx) => (idx === 0 ? actx.moveTo(px + ox, py + oy) : actx.lineTo(px + ox, py + oy)));
          actx.stroke();
        }
      }
      for (const [px, py] of pts) {
        const ix = ((Math.round(px) % size) + size) % size;
        const iy = ((Math.round(py) % size) + size) % size;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const tx = (ix + dx + size) % size;
            const ty = (iy + dy + size) % size;
            hBuf[ty * size + tx] -= 0.16;
          }
        }
      }
    }

    // 3. Sharp-rimmed circular Martian impact craters impressed directly into hBuf for crisp normal lighting
    for (let i = 0; i < 64; i++) {
      const fx = hashMa(i, 21) * size;
      const fy = hashMa(i, 22) * size;
      const fr = 2.5 + Math.pow(hashMa(i, 23), 2.1) * 14;
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          const cx = fx + ox;
          const cy = fy + oy;
          if (cx < -fr - 2 || cx > size + fr + 2 || cy < -fr - 2 || cy > size + fr + 2) continue;
          actx.fillStyle = `rgba(64, 32, 22, ${(0.22 + hashMa(i, 24) * 0.25).toFixed(3)})`;
          actx.beginPath();
          actx.arc(cx, cy, fr * 0.88, 0, Math.PI * 2);
          actx.fill();
          actx.strokeStyle = `rgba(226, 134, 82, ${(0.28 + hashMa(i, 25) * 0.24).toFixed(3)})`;
          actx.lineWidth = Math.max(0.8, fr * 0.12);
          actx.beginPath();
          actx.arc(cx, cy, fr, 0, Math.PI * 2);
          actx.stroke();
        }
      }
      const rInt = Math.ceil(fr + 2);
      const icx = Math.round(fx);
      const icy = Math.round(fy);
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          const d = Math.hypot(dx, dy) / fr;
          if (d > 1.25) continue;
          const tx = ((icx + dx) % size + size) % size;
          const ty = ((icy + dy) % size + size) % size;
          if (d < 0.78) {
            hBuf[ty * size + tx] -= 0.22 * (1 - d / 0.78);
          } else {
            const rim = Math.sin(((d - 0.78) / 0.47) * Math.PI);
            hBuf[ty * size + tx] += 0.18 * rim;
          }
        }
      }
    }
  } else if (theme === 'pluton') {
    const hashPl = (a: number, b: number) => {
      const s = Math.sin(a * 127.1 + b * 311.7 + 73.1) * 43758.5453123;
      return s - Math.floor(s);
    };

    // 1. Broad wavy peach-ivory & lavender-cream frozen nitrogen sheets over dark tholin dust
    for (let i = 0; i < 32; i++) {
      const px = hashPl(i, 1) * size;
      const py = hashPl(i, 2) * size;
      const rx = 28 + hashPl(i, 3) * 76;
      const ry = 10 + hashPl(i, 4) * 26;
      const isIce = i % 3 !== 0;
      const col = isIce
        ? `rgba(242, 224, 212, ${(0.18 + hashPl(i, 5) * 0.16).toFixed(3)})`
        : `rgba(98, 62, 50, ${(0.22 + hashPl(i, 5) * 0.22).toFixed(3)})`;
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          const cx = px + ox;
          const cy = py + oy;
          if (cx < -rx || cx > size + rx || cy < -ry || cy > size + ry) continue;
          const g = actx.createRadialGradient(cx, cy, 2, cx, cy, rx);
          g.addColorStop(0, col);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          actx.save();
          actx.translate(cx, cy);
          actx.scale(1, ry / rx);
          actx.fillStyle = g;
          actx.beginPath();
          actx.arc(0, 0, rx, 0, Math.PI * 2);
          actx.fill();
          actx.restore();
        }
      }
    }

    // 2. Crisp terraced horizontal flow-ledge rims echoing the painting's glistening ice steps
    for (let i = 0; i < 42; i++) {
      const yBase = hashPl(i, 12) * size;
      const xStart = hashPl(i, 13) * size;
      const span = 70 + hashPl(i, 14) * 180;
      const lw = 1.6 + hashPl(i, 15) * 2.8;
      for (const ox of [-size, 0, size]) {
        actx.strokeStyle = i % 2 === 0 ? 'rgba(248, 236, 228, 0.42)' : 'rgba(116, 78, 66, 0.42)';
        actx.lineWidth = lw;
        actx.lineCap = 'round';
        actx.beginPath();
        for (let s = 0; s <= 12; s++) {
          const t = s / 12;
          const px = xStart + ox + t * span;
          const py = yBase + Math.sin(t * Math.PI * 2 + i) * 7.5;
          if (s === 0) actx.moveTo(px, py);
          else actx.lineTo(px, py);
        }
        actx.stroke();
      }
      const iyBase = Math.round(yBase);
      for (let s = 0; s <= 18; s++) {
        const t = s / 18;
        const ix = ((Math.round(xStart + t * span) % size) + size) % size;
        const iy = ((Math.round(iyBase + Math.sin(t * Math.PI * 2 + i) * 7.5) % size) + size) % size;
        for (let dy = -1; dy <= 1; dy++) {
          const ty = (iy + dy + size) % size;
          hBuf[ty * size + ix] += dy === 0 ? 0.14 : -0.06;
        }
      }
    }
  }

  // Sobel tangent-space normal map
  const str = pal.normalStrength;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (hBuf[y * size + xp] - hBuf[y * size + xm]) * str;
      const dy = (hBuf[yp * size + x] - hBuf[ym * size + x]) * str;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const off = (y * size + x) * 4;
      nImg.data[off] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      nImg.data[off + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      nImg.data[off + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      nImg.data[off + 3] = 255;
    }
  }
  nctx.putImageData(nImg, 0, 0);

  const albedo = new THREE.CanvasTexture(aCan);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = albedo.wrapT = THREE.RepeatWrapping;
  albedo.repeat.set(repeatCount, repeatCount);
  albedo.anisotropy = maxAnisotropy;

  const normal = new THREE.CanvasTexture(nCan);
  // Linear tangent-space normal map (NoColorSpace by default)
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(repeatCount, repeatCount);
  normal.anisotropy = maxAnisotropy;

  return { albedo, normal };
}

/**
 * Generates a realistic sculpted crag, boulder, mesa, or mountain peak geometry
 * with stratified geological ledges and jagged ridgelines instead of flat primitives.
 */
export function createSculptedCragGeometry(
  radius: number,
  height: number,
  seed: number,
  detail = 2,
  flatTopRatio = 0.0,
  steepness = 1.0
): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);

    const ang = Math.atan2(vz, vx);
    // Stepped sedimentary bedding ledges + wind/glacial vertical erosion flutes
    const strataRaw = vy * 7.8 + Math.sin(vx * 1.8 + vz * 1.5 + seed) * 0.45;
    const strata = Math.sin(strataRaw) * 0.085 + Math.cos(strataRaw * 2.2) * 0.036;
    const flute = -Math.pow(Math.abs(Math.sin(ang * 7.0 + seed * 1.1)), 2.8) * 0.065;
    const rawRidge = Math.abs(Math.sin(ang * 3.0 + seed * 1.4)) * 0.24 + Math.cos(ang * 5.0 - vy * 2.1 + seed) * 0.14;
    const ridge = (steepness > 1.0 ? rawRidge * (1 + (steepness - 1) * 0.65) : rawRidge) + flute;

    if (vy < -0.15) {
      // Broad stable talus apron base anchored into terrain
      const spread = 1.28 - vy * 0.25;
      vx *= spread;
      vz *= spread;
      vy = -0.35 + (vy + 0.35) * 0.32;
    } else if (flatTopRatio > 0 && vy > flatTopRatio) {
      // Eroded mesa / plateau bevel with stratified rim
      vy = flatTopRatio + (vy - flatTopRatio) * 0.16;
      vx *= 0.88 + ridge * 0.35 + strata * 0.35;
      vz *= 0.88 + ridge * 0.35 - strata * 0.28;
    } else {
      const taperStrength = Math.min(0.82, 0.32 * steepness);
      const taper = Math.max(0.14, 1.0 - Math.max(0, vy) * taperStrength);
      vx *= (1 + ridge + strata) * taper;
      vz *= (1 + ridge - strata) * taper;
      vy *= 1 + Math.max(0, ridge) * (0.45 * steepness);
      if (steepness > 1.0 && vy > 0) {
        vy = Math.pow(vy, 0.78) * (1 + (steepness - 1) * 0.22);
      }
    }

    pos.setXYZ(i, vx * radius, (vy + 0.35) * height * 0.65, vz * radius);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a 440m × 440m 360° planetary terrain mesh with vertex-color relief shading
 * (highland crests vs basin troughs) seamlessly extending the playable heightAt
 * function into distant 360° mountain/crater rings.
 */
export function build360TerrainMesh(options: {
  scene: THREE.Scene;
  track: <T extends { dispose(): void }>(d: T) => T;
  theme: RealisticPlanetTheme;
  heightAt: (x: number, z: number) => number;
  lowColor: number;
  midColor: number;
  highColor: number;
  maxAnisotropy: number;
  isSoftwareGl: boolean;
  roughness?: number;
  metalness?: number;
  normalScale?: number;
  size?: number;
}): THREE.Mesh {
  const {
    scene,
    track,
    theme,
    heightAt,
    lowColor,
    midColor,
    highColor,
    maxAnisotropy,
    isSoftwareGl,
    roughness = 0.9,
    metalness = 0.06,
    normalScale = 0.95,
    size = 440,
  } = options;

  const maps = createPlanetPBRMaps(theme, maxAnisotropy, Math.round(size / 14));
  track(maps.albedo);
  track(maps.normal);

  const segs = isSoftwareGl ? 96 : 124;
  const geo = track(new THREE.PlaneGeometry(size, size, segs, segs));
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const cLow = new THREE.Color(lowColor);
  const cMid = new THREE.Color(midColor);
  const cHigh = new THREE.Color(highColor);
  const tmp = new THREE.Color();

  let minH = Infinity;
  let maxH = -Infinity;
  const heights = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const gy = heightAt(pos.getX(i), pos.getZ(i));
    heights[i] = gy;
    pos.setY(i, gy);
    if (gy < minH) minH = gy;
    if (gy > maxH) maxH = gy;
  }
  const span = Math.max(2.0, maxH - minH);

  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp((heights[i] - minH) / span, 0, 1);
    if (t < 0.45) {
      tmp.lerpColors(cLow, cMid, t / 0.45);
    } else {
      tmp.lerpColors(cMid, cHigh, (t - 0.45) / 0.55);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = track(
    new THREE.MeshStandardMaterial({
      map: maps.albedo,
      normalMap: maps.normal,
      normalScale: new THREE.Vector2(normalScale, normalScale),
      vertexColors: true,
      roughness,
      metalness,
    })
  );

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

/**
 * Adds a 360° two-tier geological mountain/ridge ring around the entire horizon
 * (r = 72..180) so turning in any direction reveals layered mountain ranges,
 * mesas, ice walls, or volcanic peaks.
 */
export function build360HorizonMountainRing(options: {
  scene: THREE.Scene;
  track: <T extends { dispose(): void }>(d: T) => T;
  heightAt: (x: number, z: number) => number;
  baseColor: number;
  emissiveColor?: number;
  emissiveIntensity?: number;
  roughness?: number;
  metalness?: number;
  normalMap?: THREE.Texture;
  seed: number;
  innerCount?: number;
  outerCount?: number;
  innerRadius?: number;
  outerRadius?: number;
  heightScale?: number;
  flatTopRatio?: number;
  startAngle?: number;
  arcSpan?: number;
  steepness?: number;
  strataPalette?: { base: number; mid: number; crest: number; bands?: number };
}): THREE.InstancedMesh[] {
  const {
    scene,
    track,
    heightAt,
    baseColor,
    emissiveColor = 0x000000,
    emissiveIntensity = 0,
    roughness = 0.88,
    metalness = 0.08,
    normalMap,
    seed,
    innerCount = 28,
    outerCount = 34,
    innerRadius = 74,
    outerRadius = 136,
    heightScale = 1.0,
    flatTopRatio = 0.0,
    startAngle = 0,
    arcSpan = Math.PI * 2,
    steepness = 1.0,
    strataPalette,
  } = options;

  const ridgeGeoA = track(createSculptedCragGeometry(12, 18 * heightScale, seed, 2, flatTopRatio, steepness));
  const ridgeGeoB = track(createSculptedCragGeometry(16, 26 * heightScale, seed + 4.7, 2, flatTopRatio, steepness));
  if (strataPalette) {
    const cBase = new THREE.Color(strataPalette.base);
    const cMid = new THREE.Color(strataPalette.mid);
    const cCrest = new THREE.Color(strataPalette.crest);
    const cTmp = new THREE.Color();
    const bandFreq = strataPalette.bands ?? 9.5;
    const applyStrata = (geo: THREE.BufferGeometry, hRef: number, geoSeed: number) => {
      const pAttr = geo.attributes.position as THREE.BufferAttribute;
      const nAttr = geo.attributes.normal as THREE.BufferAttribute;
      const cols = new Float32Array(pAttr.count * 3);
      for (let i = 0; i < pAttr.count; i++) {
        const px = pAttr.getX(i);
        const py = pAttr.getY(i);
        const pz = pAttr.getZ(i);
        const ny = THREE.MathUtils.clamp(nAttr.getY(i), 0, 1);
        const t = THREE.MathUtils.clamp(py / Math.max(1, hRef * 0.82), 0, 1);
        const strataWave = Math.sin(t * bandFreq * Math.PI + Math.sin(px * 0.14 + pz * 0.12 + geoSeed) * 1.1) * 0.5 + 0.5;
        const tBand = THREE.MathUtils.clamp(t * 0.72 + strataWave * 0.34 - 0.08, 0, 1);
        if (tBand < 0.52) cTmp.lerpColors(cBase, cMid, tBand / 0.52);
        else cTmp.lerpColors(cMid, cCrest, (tBand - 0.52) / 0.48);
        // Subtle crevice AO darkening on steep shaded cliffs & base talus
        const ao = 0.72 + t * 0.22 + ny * 0.16;
        cols[i * 3] = Math.min(1, cTmp.r * ao);
        cols[i * 3 + 1] = Math.min(1, cTmp.g * ao);
        cols[i * 3 + 2] = Math.min(1, cTmp.b * ao);
      }
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    };
    applyStrata(ridgeGeoA, 18 * heightScale, seed);
    applyStrata(ridgeGeoB, 26 * heightScale, seed + 4.7);
  }
  const mat = track(
    new THREE.MeshStandardMaterial({
      color: strataPalette ? 0xffffff : baseColor,
      emissive: emissiveColor,
      emissiveIntensity,
      roughness,
      metalness,
      vertexColors: Boolean(strataPalette),
      normalMap,
      normalScale: normalMap ? new THREE.Vector2(0.88, 0.88) : undefined,
    })
  );

  const instA = new THREE.InstancedMesh(ridgeGeoA, mat, innerCount);
  const instB = new THREE.InstancedMesh(ridgeGeoB, mat, outerCount);
  const dummy = new THREE.Object3D();
  const isFullCircle = arcSpan >= Math.PI * 2 - 0.01;

  for (let i = 0; i < innerCount; i++) {
    const t = isFullCircle ? i / innerCount : (i + 0.5) / innerCount;
    const a = startAngle + t * arcSpan + Math.sin(i * 1.9 + seed) * (isFullCircle ? 0.07 : 0.04);
    const rad = innerRadius + (i % 4) * 9;
    const x = Math.cos(a) * rad;
    const z = Math.sin(a) * rad;
    const sy = 0.65 + (i % 5) * 0.24;
    const sx = 0.85 + (i % 3) * 0.35;
    dummy.position.set(x, heightAt(x, z) - 1.4, z);
    dummy.rotation.set(0, a + i * 0.7, 0);
    dummy.scale.set(sx, sy, 0.85 + ((i + 1) % 3) * 0.28);
    dummy.updateMatrix();
    instA.setMatrixAt(i, dummy.matrix);
  }
  instA.computeBoundingSphere();

  for (let i = 0; i < outerCount; i++) {
    const t = isFullCircle ? i / outerCount : (i + 0.5) / outerCount;
    const a = startAngle + t * arcSpan + (isFullCircle ? 0.09 : Math.cos(i * 2.1) * 0.035);
    const rad = outerRadius + (i % 5) * 11;
    const x = Math.cos(a) * rad;
    const z = Math.sin(a) * rad;
    const sy = 0.85 + (i % 5) * 0.3;
    const sx = 1.05 + (i % 4) * 0.35;
    dummy.position.set(x, heightAt(x, z) - 2.2, z);
    dummy.rotation.set(0, a * 1.3 + i * 0.5, 0);
    dummy.scale.set(sx, sy, 0.95 + (i % 3) * 0.32);
    dummy.updateMatrix();
    instB.setMatrixAt(i, dummy.matrix);
  }
  instB.computeBoundingSphere();

  scene.add(instA, instB);
  return [instA, instB];
}

/**
 * Generates an equirectangular textured sphere map + optional atmospheric halo
 * for distant moons and gas giants across the 360° sky.
 */
export function createCelestialSphereTexture(
  kind: 'jupiter' | 'saturn' | 'phobos' | 'deimos' | 'io' | 'ganymede' | 'callisto' | 'charon' | 'titan' | 'enceladus' | 'forbOrb',
  track: <T extends { dispose(): void }>(d: T) => T,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  if (kind === 'jupiter' || kind === 'saturn') {
    const baseBands =
      kind === 'jupiter'
        ? ['#7c2d12', '#c2410c', '#fef3c7', '#b45309', '#f59e0b', '#7c2d12', '#fde68a', '#9a3412', '#d97706']
        : ['#92400e', '#d97706', '#fde68a', '#f59e0b', '#fef3c7', '#b45309', '#fcd34d', '#92400e'];
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    baseBands.forEach((col, i) => grad.addColorStop(i / (baseBands.length - 1), col));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Wavy atmospheric shear festoons (wrapped horizontally)
    for (let i = 0; i < 36; i++) {
      const y = 18 + ((i * 19) % (h - 36));
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 248, 225, 0.24)' : 'rgba(67, 20, 7, 0.22)';
      ctx.lineWidth = 2 + (i % 4);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 16) {
        const u = (x / w) * Math.PI * 2;
        const yy = y + Math.sin(u * (2 + (i % 3)) + i) * 4.5;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }

    if (kind === 'jupiter') {
      // Swirling white ovals & Great Red Spot swirl on texture
      const g = ctx.createRadialGradient(340, 168, 4, 340, 168, 26);
      g.addColorStop(0, '#fed7aa');
      g.addColorStop(0.4, '#ea580c');
      g.addColorStop(0.85, '#9a3412');
      g.addColorStop(1, 'rgba(154, 52, 18, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(340, 168, 28, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const colors: Record<string, { bg: string; dark: string; light: string; polar?: string }> = {
      phobos: { bg: '#785a4a', dark: '#3e2723', light: '#a1887f' },
      deimos: { bg: '#8d7567', dark: '#4e342e', light: '#bcaaa4' },
      io: { bg: '#facc15', dark: '#dc2626', light: '#fef9c3' },
      ganymede: { bg: '#94a3b8', dark: '#475569', light: '#e2e8f0' },
      callisto: { bg: '#3f3f46', dark: '#18181b', light: '#cbd5e1' },
      charon: { bg: '#9ca3af', dark: '#4b5563', light: '#e5e7eb', polar: '#7c2d12' },
      titan: { bg: '#d97706', dark: '#92400e', light: '#fde68a' },
      enceladus: { bg: '#e2e8f0', dark: '#93c5fd', light: '#ffffff' },
      forbOrb: { bg: '#2c0a0a', dark: '#090204', light: '#f97316' },
    };
    const cfg = colors[kind] ?? colors.charon;
    ctx.fillStyle = cfg.bg;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 64; i++) {
      const x = (i * 107 + 23) % w;
      const y = 18 + ((i * 59) % (h - 36));
      const r = 6 + (i % 6) * 5;
      const drawPatch = (cx: number) => {
        ctx.fillStyle = i % 2 === 0 ? cfg.dark : cfg.light;
        ctx.globalAlpha = kind === 'titan' ? 0.22 : 0.34;
        ctx.beginPath();
        ctx.arc(cx, y, r, 0, Math.PI * 2);
        ctx.fill();
        if (kind !== 'titan') {
          ctx.strokeStyle = cfg.light;
          ctx.lineWidth = 1.2;
          ctx.globalAlpha = 0.24;
          ctx.beginPath();
          ctx.arc(cx, y, r + 1.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      };
      drawPatch(x);
      if (x < r + 4) drawPatch(x + w);
      if (x > w - r - 4) drawPatch(x - w);
    }
    ctx.globalAlpha = 1;

    if (cfg.polar) {
      // Charon's iconic Mordor Macula reddish north polar cap
      const pGrad = ctx.createLinearGradient(0, 0, 0, 56);
      pGrad.addColorStop(0, cfg.polar);
      pGrad.addColorStop(1, 'rgba(124, 45, 18, 0)');
      ctx.fillStyle = pGrad;
      ctx.fillRect(0, 0, w, 56);
    }

    if (kind === 'forbOrb') {
      // Glowing magma fissures across Forbidden Planet orb
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.72)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 16; i++) {
        ctx.beginPath();
        const sy = 24 + ((i * 15) % (h - 48));
        ctx.moveTo(0, sy);
        for (let x = 32; x <= w; x += 32) {
          ctx.lineTo(x, sy + Math.sin((x / w) * Math.PI * 4 + i) * 14);
        }
        ctx.stroke();
      }
    }
  }

  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Radial soft glow sprite for realistic atmospheric halos & solar coronas.
 */
export function createGlowSprite(
  track: <T extends { dispose(): void }>(d: T) => T,
  innerRgba: string,
  midRgba: string,
  scale: number,
  x: number,
  y: number,
  z: number
): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 128);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.42, midRgba);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = track(
    new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  const sprite = new THREE.Sprite(mat);
  sprite.position.set(x, y, z);
  sprite.scale.set(scale, scale, 1);
  return sprite;
}
