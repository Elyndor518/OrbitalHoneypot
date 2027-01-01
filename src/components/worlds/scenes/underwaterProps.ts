import * as THREE from 'three';

export interface RealisticSharkActor {
  root: THREE.Group;
  swimUniform: { value: number };
  flankTags: { mesh: THREE.Mesh; baseX: number }[];
  cx: number;
  cz: number;
  cy: number;
  rx: number;
  rz: number;
  speed: number;
  phase: number;
}

function createSharkSkinBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle dermal denticle micro-grain
  for (let i = 0; i < 3600; i++) {
    const x = (i * 73) % 256;
    const y = (i * 139) % 256;
    const v = i % 3 === 0 ? 140 : i % 3 === 1 ? 118 : 128;
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSharkSkinTexture(maxAnisotropy: number): THREE.CanvasTexture {
  // u = 0..1 around circumference (0 = top dorsal, 0.25 = +X right flank, 0.5 = bottom belly, 0.75 = -X left flank)
  // v = 0..1 from tail (-1.72) to snout (+1.70); Canvas Y=0 maps to v=1 when flipY=true
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Rich pelagic steel-cerulean blue dorsal gradient matching reference shark image
  const dorsalGrad = ctx.createLinearGradient(0, 0, w, 0);
  dorsalGrad.addColorStop(0, '#366988');
  dorsalGrad.addColorStop(0.22, '#437c9d');
  dorsalGrad.addColorStop(0.5, '#2b5672');
  dorsalGrad.addColorStop(0.78, '#437c9d');
  dorsalGrad.addColorStop(1, '#366988');
  ctx.fillStyle = dorsalGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle tonal shading bands along upper back
  for (let i = 0; i < 120; i++) {
    const px = (i * 137) % 1024;
    const py = (i * 79) % 512;
    const rx = 20 + (i % 26);
    const ry = 10 + (i % 14);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(24, 52, 72, 0.16)' : 'rgba(92, 148, 178, 0.14)';
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp Great White jagged ventral countershading centered around u = 0.5
  ctx.save();
  ctx.beginPath();
  const bellySteps = 96;
  // Left boundary (u around 0.24..0.34, widest under jaw/chest, jagged serrated transition)
  for (let i = 0; i <= bellySteps; i++) {
    const py = (i / bellySteps) * h;
    const v = 1 - i / bellySteps; // 1 = snout, 0 = tail
    const jawRise = v > 0.68 && v < 0.94 ? -0.055 * Math.sin(((v - 0.68) / 0.26) * Math.PI) : 0;
    const jagged =
      Math.sin(v * 38) * 0.014 +
      Math.cos(v * 83) * 0.010 +
      Math.sin(v * 145) * 0.005;
    const uLeft = (0.295 + jawRise + jagged) * w;
    if (i === 0) ctx.moveTo(uLeft, py);
    else ctx.lineTo(uLeft, py);
  }
  // Right boundary back up from tail to snout
  for (let i = bellySteps; i >= 0; i--) {
    const py = (i / bellySteps) * h;
    const v = 1 - i / bellySteps;
    const jawRise = v > 0.68 && v < 0.94 ? 0.055 * Math.sin(((v - 0.68) / 0.26) * Math.PI) : 0;
    const jagged =
      Math.sin(v * 38 + 0.7) * 0.014 +
      Math.cos(v * 83 + 1.2) * 0.010 +
      Math.sin(v * 145 + 0.4) * 0.005;
    const uRight = (0.705 + jawRise - jagged) * w;
    ctx.lineTo(uRight, py);
  }
  ctx.closePath();

  const bellyGrad = ctx.createLinearGradient(0.24 * w, 0, 0.76 * w, 0);
  bellyGrad.addColorStop(0, '#9fc0d4');
  bellyGrad.addColorStop(0.10, '#e2eef5');
  bellyGrad.addColorStop(0.5, '#f6fafd');
  bellyGrad.addColorStop(0.90, '#e2eef5');
  bellyGrad.addColorStop(1, '#9fc0d4');
  ctx.fillStyle = bellyGrad;
  ctx.fill();
  ctx.restore();

  // Subtle dark slate underside shadow inside mouth recess (v ~ 0.76..0.90 -> canvasY ~ 0.10..0.24 * h)
  ctx.fillStyle = 'rgba(12, 24, 38, 0.52)';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.175, w * 0.115, h * 0.036, 0, 0, Math.PI * 2);
  ctx.fill();

  // 5 Sharp Painted Curved Gill Slits on each flank (just ahead of pectorals)
  const paintGillBank = (sideSign: 1 | -1) => {
    const centerU = sideSign === 1 ? 0.258 : 0.742;
    for (let g = 0; g < 5; g++) {
      // v around 0.58..0.69 -> canvasY around 0.31..0.42 * h
      const gy = (0.315 + g * 0.022) * h;
      const gx = centerU * w;
      const slitLen = (0.056 - Math.abs(g - 2) * 0.004) * h;

      // Subtle white-slate lip edge behind slit
      ctx.strokeStyle = 'rgba(241, 248, 252, 0.55)';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(gx - slitLen * 0.62, gy + 2.5);
      ctx.quadraticCurveTo(gx, gy - 3.5, gx + slitLen * 0.62, gy + 2.5);
      ctx.stroke();

      // Deep gill cleft shadow
      ctx.strokeStyle = 'rgba(13, 27, 40, 0.92)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(gx - slitLen * 0.62, gy);
      ctx.quadraticCurveTo(gx, gy - 6, gx + slitLen * 0.62, gy);
      ctx.stroke();
    }
  };
  paintGillBank(1);
  paintGillBank(-1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSharkFinTexture(maxAnisotropy: number): THREE.CanvasTexture {
  // u = 0..1 from root (0) to tip (1)
  // v = 0..1 across fin thickness (used to give dorsal steel-blue upper side, crisp white lower side & dark tip)
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Upper side (v > 0.5 -> top half in Canvas Y = 0..64): pelagic blue darkening toward tip
  const topGrad = ctx.createLinearGradient(0, 0, w, 0);
  topGrad.addColorStop(0, '#3e7494');
  topGrad.addColorStop(0.7, '#2d5874');
  topGrad.addColorStop(1, '#1a3548');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, h * 0.54);

  // Lower side (v < 0.5 -> bottom half in Canvas Y = 64..128): crisp white with dark tip like Great White pectoral
  const botGrad = ctx.createLinearGradient(0, 0, w, 0);
  botGrad.addColorStop(0, '#eef5fa');
  botGrad.addColorStop(0.72, '#dce9f2');
  botGrad.addColorStop(0.88, '#264961');
  botGrad.addColorStop(1, '#162d3e');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, h * 0.54, w, h * 0.46);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSharkDiscreetTagTexture(
  label: string,
  accentHex: string,
  maxAniso = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 72;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 72);

  ctx.fillStyle = 'rgba(6, 21, 26, 0.54)';
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 56, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.78;
  ctx.fillRect(20, 22, 4, 28);
  ctx.globalAlpha = 1;

  ctx.fillStyle = 'rgba(232, 244, 246, 0.92)';
  ctx.font = '700 32px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 134, 37);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

interface SharkStation {
  z: number;
  rx: number;
  ryTop: number;
  ryBot: number;
  yOffset: number;
}

function buildSculptedSharkBody(): THREE.BufferGeometry {
  // Compact, muscular Great White shark silhouette (~3.42m body, thick chest ~3.4:1 length:width)
  // Matches the stocky, broad-shouldered shark in the reference illustration (not elongated!)
  const rawStations: SharkStation[] = [
    { z: -1.72, rx: 0.02, ryTop: 0.04, ryBot: 0.04, yOffset: 0.04 }, // Caudal peduncle pinch
    { z: -1.52, rx: 0.11, ryTop: 0.10, ryBot: 0.095, yOffset: 0.035 }, // Lateral caudal keel
    { z: -1.25, rx: 0.165, ryTop: 0.17, ryBot: 0.15, yOffset: 0.025 },
    { z: -0.94, rx: 0.24, ryTop: 0.255, ryBot: 0.22, yOffset: 0.015 },
    { z: -0.60, rx: 0.33, ryTop: 0.36, ryBot: 0.30, yOffset: 0.005 },
    { z: -0.24, rx: 0.425, ryTop: 0.465, ryBot: 0.375, yOffset: 0.0 },
    { z: 0.12, rx: 0.49, ryTop: 0.54, ryBot: 0.425, yOffset: 0.0 }, // Broad dorsal peak
    { z: 0.44, rx: 0.50, ryTop: 0.52, ryBot: 0.42, yOffset: 0.01 }, // Thick muscular pectoral chest
    { z: 0.74, rx: 0.47, ryTop: 0.455, ryBot: 0.385, yOffset: 0.025 }, // Gill zone
    { z: 0.98, rx: 0.41, ryTop: 0.37, ryBot: 0.315, yOffset: 0.05 }, // Jaw corner
    { z: 1.20, rx: 0.34, ryTop: 0.295, ryBot: 0.235, yOffset: 0.08 }, // Mid-jaw / eye plane
    { z: 1.40, rx: 0.255, ryTop: 0.215, ryBot: 0.16, yOffset: 0.105 }, // Front jaw / upper lip
    { z: 1.56, rx: 0.155, ryTop: 0.13, ryBot: 0.095, yOffset: 0.10 }, // Snout taper
    { z: 1.66, rx: 0.068, ryTop: 0.06, ryBot: 0.048, yOffset: 0.09 },
    { z: 1.70, rx: 0.012, ryTop: 0.012, ryBot: 0.012, yOffset: 0.084 }, // Stout conical snout tip
  ];

  const curveZ = new THREE.SplineCurve(rawStations.map((s) => new THREE.Vector2(s.z, s.yOffset)));
  const curveRx = new THREE.SplineCurve(rawStations.map((s, idx) => new THREE.Vector2(idx / (rawStations.length - 1), s.rx)));
  const curveTop = new THREE.SplineCurve(rawStations.map((s, idx) => new THREE.Vector2(idx / (rawStations.length - 1), s.ryTop)));
  const curveBot = new THREE.SplineCurve(rawStations.map((s, idx) => new THREE.Vector2(idx / (rawStations.length - 1), s.ryBot)));

  const ringCount = 40;
  const radialSegs = 36;
  const vertsPerRing = radialSegs + 1;
  const positions = new Float32Array(ringCount * vertsPerRing * 3);
  const uvs = new Float32Array(ringCount * vertsPerRing * 2);
  const indices: number[] = [];

  for (let s = 0; s < ringCount; s++) {
    const vCoord = s / (ringCount - 1); // 0 = tail, 1 = snout
    const zy = curveZ.getPoint(vCoord);
    const z = zy.x;
    const yOffset = zy.y;
    const rx = Math.max(0.008, curveRx.getPoint(vCoord).y);
    const ryTop = Math.max(0.008, curveTop.getPoint(vCoord).y);
    const ryBot = Math.max(0.008, curveBot.getPoint(vCoord).y);

    // Wide open smiling sub-terminal mouth pocket carved on ventral snout [0.98 .. 1.44]
    const mouthEnvelope =
      z > 0.98 && z < 1.44 ? Math.sin(((z - 0.98) / (1.44 - 0.98)) * Math.PI) : 0;

    for (let r = 0; r <= radialSegs; r++) {
      const uCoord = r / radialSegs;
      const theta = uCoord * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      let x = sinT * rx;
      const ry = cosT >= 0 ? ryTop : ryBot;
      const bellyFlatten = cosT < 0 ? 1 - 0.08 * Math.abs(cosT) : 1;
      let y = yOffset + cosT * ry * bellyFlatten;

      if (mouthEnvelope > 0 && cosT < -0.18) {
        const ventralFactor = Math.min(1, (-cosT - 0.18) / 0.72);
        y += mouthEnvelope * ventralFactor * 0.085;
        x *= 1 - mouthEnvelope * ventralFactor * 0.06;
      }

      // Subtle brow ridge accent over eyes (z ~ 1.24)
      const eyeBrow =
        z > 1.12 && z < 1.38 && cosT > 0.15 && Math.abs(sinT) > 0.55
          ? Math.sin(((z - 1.12) / 0.26) * Math.PI) * 0.018
          : 0;
      x += Math.sign(sinT) * eyeBrow;

      const idx = s * vertsPerRing + r;
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;

      uvs[idx * 2] = uCoord;
      uvs[idx * 2 + 1] = vCoord;
    }
  }

  for (let s = 0; s < ringCount - 1; s++) {
    for (let r = 0; r < radialSegs; r++) {
      const a = s * vertsPerRing + r;
      const b = a + 1;
      const c = (s + 1) * vertsPerRing + r;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Lofts a genuine NACA-00xx hydrofoil cross-section along a swept span curve,
 * mapping UVs so upper faces use blue skin and lower pectoral faces show white + dark tip.
 */
function buildHydrofoilFin(options: {
  spanSteps?: number;
  chordSegs?: number;
  thicknessRatio?: number;
  flipWinding?: boolean;
  twoToneCountershade?: boolean;
  sample: (t: number) => {
    x: number;
    y: number;
    leadZ: number;
    trailZ: number;
    normalDir: THREE.Vector3;
  };
}): THREE.BufferGeometry {
  const {
    spanSteps = 14,
    chordSegs = 18,
    thicknessRatio = 0.13,
    flipWinding = false,
    twoToneCountershade = false,
    sample,
  } = options;
  const vertsPerRing = chordSegs + 1;
  const positions = new Float32Array((spanSteps + 1) * vertsPerRing * 3);
  const uvs = new Float32Array((spanSteps + 1) * vertsPerRing * 2);
  const indices: number[] = [];

  for (let i = 0; i <= spanSteps; i++) {
    const t = i / spanSteps;
    const st = sample(t);
    const chord = Math.max(0.015, st.leadZ - st.trailZ);
    const tipPinch = 1 - Math.pow(t, 2.1) * 0.78;
    const nDir = st.normalDir;

    for (let j = 0; j <= chordSegs; j++) {
      const phi = (j / chordSegs) * Math.PI * 2;
      const xi = 0.5 * (1 + Math.cos(phi));
      const halfThick =
        5 *
        thicknessRatio *
        chord *
        tipPinch *
        (0.2969 * Math.sqrt(Math.max(0, xi)) -
          0.126 * xi -
          0.3516 * xi * xi +
          0.2843 * xi * xi * xi -
          0.1036 * xi * xi * xi * xi);

      const z = st.trailZ + xi * chord;
      const smoothSide = Math.sin(phi) >= 0 ? 1 : -1;
      const thicknessOffset = smoothSide * halfThick;

      const idx = i * vertsPerRing + j;
      positions[idx * 3] = st.x + nDir.x * thicknessOffset;
      positions[idx * 3 + 1] = st.y + nDir.y * thicknessOffset;
      positions[idx * 3 + 2] = z + nDir.z * thicknessOffset;

      uvs[idx * 2] = t; // 0 = root, 1 = dark tip
      if (twoToneCountershade) {
        // v > 0.5 = dorsal blue side, v < 0.5 = white ventral side
        uvs[idx * 2 + 1] = smoothSide >= 0 ? 0.8 : 0.2;
      } else {
        uvs[idx * 2 + 1] = 0.8;
      }
    }
  }

  for (let i = 0; i < spanSteps; i++) {
    for (let j = 0; j < chordSegs; j++) {
      const a = i * vertsPerRing + j;
      const b = a + 1;
      const c = (i + 1) * vertsPerRing + j;
      const d = c + 1;
      if (flipWinding) {
        indices.push(a, d, b);
        indices.push(a, c, d);
      } else {
        indices.push(a, b, d);
        indices.push(a, d, c);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function attachSharkSwimShader(
  mat: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial,
  swimUniform: { value: number }
) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSwimTime = swimUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uSwimTime;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float tailMask = clamp((0.68 - position.z) / 2.85, 0.0, 1.0);
        float swimWave = sin(uSwimTime - (0.68 - position.z) * 1.85) * (0.28 * tailMask * tailMask);
        transformed.x += swimWave;`
      );
  };
}

export interface SharkSpec {
  id: string;
  label: string;
  accent: string;
  cx: number;
  cz: number;
  cy: number;
  rx: number;
  rz: number;
  speed: number;
  phase: number;
}

export function buildRealisticSharks3D(options: {
  specs: SharkSpec[];
  maxAnisotropy: number;
  track: (d: { dispose(): void }) => void;
}): {
  actors: RealisticSharkActor[];
  group: THREE.Group;
  interactiveTargets: THREE.Object3D[];
} {
  const { specs, maxAnisotropy, track } = options;
  const group = new THREE.Group();
  const interactiveTargets: THREE.Object3D[] = [];

  const skinTex = createSharkSkinTexture(maxAnisotropy);
  const finTex = createSharkFinTexture(maxAnisotropy);
  const bumpTex = createSharkSkinBumpTexture(maxAnisotropy);
  track(skinTex);
  track(finTex);
  track(bumpTex);

  const bodyGeo = buildSculptedSharkBody();
  track(bodyGeo);

  // 1. Tall Curved Primary Dorsal Fin (rooted at spine z=+0.05)
  const dorsalNormal = new THREE.Vector3(1, 0, 0);
  const dorsalGeo = buildHydrofoilFin({
    spanSteps: 14,
    chordSegs: 16,
    thicknessRatio: 0.14,
    sample: (t) => {
      const y = 0.42 + t * 0.68;
      const leadZ = 0.42 - Math.pow(t, 1.15) * 0.56;
      const trailZ = -0.22 - Math.sin(t * Math.PI * 0.85) * 0.05 + Math.pow(t, 1.55) * 0.06;
      return { x: 0, y, leadZ, trailZ, normalDir: dorsalNormal };
    },
  });
  track(dorsalGeo);

  // 2. Broad Swept Hydrofoil Pectoral Fins (two-tone: blue top, white belly + dark slate tip like reference image)
  const buildPectoral = (side: 1 | -1) =>
    buildHydrofoilFin({
      spanSteps: 14,
      chordSegs: 16,
      thicknessRatio: 0.12,
      flipWinding: side === 1,
      twoToneCountershade: true,
      sample: (t) => {
        const x = side * (0.40 + t * 0.86);
        const y = -0.18 - Math.pow(t, 0.92) * 0.36;
        const leadZ = 0.58 - Math.pow(t, 1.05) * 0.72;
        const trailZ = 0.06 - Math.pow(t, 1.2) * 0.34;
        return {
          x,
          y,
          leadZ,
          trailZ,
          normalDir: new THREE.Vector3(0, 1, 0),
        };
      },
    });
  const pecLeftGeo = buildPectoral(1);
  const pecRightGeo = buildPectoral(-1);
  track(pecLeftGeo);
  track(pecRightGeo);

  // 3. Pelvic Fins (Left & Right, countershaded underside)
  const buildPelvic = (side: 1 | -1) =>
    buildHydrofoilFin({
      spanSteps: 8,
      chordSegs: 12,
      thicknessRatio: 0.11,
      flipWinding: side === 1,
      twoToneCountershade: true,
      sample: (t) => ({
        x: side * (0.21 + t * 0.26),
        y: -0.21 - t * 0.11,
        leadZ: -0.50 - t * 0.22,
        trailZ: -0.74 - t * 0.10,
        normalDir: new THREE.Vector3(0, 1, 0),
      }),
    });
  const pelvicLeftGeo = buildPelvic(1);
  const pelvicRightGeo = buildPelvic(-1);
  track(pelvicLeftGeo);
  track(pelvicRightGeo);

  // 4. Second Dorsal & Anal Fins
  const dorsal2Geo = buildHydrofoilFin({
    spanSteps: 8,
    chordSegs: 12,
    thicknessRatio: 0.12,
    sample: (t) => ({
      x: 0,
      y: 0.14 + t * 0.19,
      leadZ: -1.04 - t * 0.16,
      trailZ: -1.24 - t * 0.04,
      normalDir: dorsalNormal,
    }),
  });
  const analGeo = buildHydrofoilFin({
    spanSteps: 8,
    chordSegs: 12,
    thicknessRatio: 0.12,
    flipWinding: true,
    twoToneCountershade: true,
    sample: (t) => ({
      x: 0,
      y: -0.13 - t * 0.16,
      leadZ: -1.08 - t * 0.16,
      trailZ: -1.26 - t * 0.04,
      normalDir: dorsalNormal,
    }),
  });
  track(dorsal2Geo);
  track(analGeo);

  // 5. Broad Crescent Heterocercal Caudal Tail Fin (matching the wide sweep in the photo)
  const caudalUpperGeo = buildHydrofoilFin({
    spanSteps: 14,
    chordSegs: 14,
    thicknessRatio: 0.11,
    sample: (t) => ({
      x: 0,
      y: 0.03 + t * 0.78,
      leadZ: -1.58 - Math.pow(t, 1.08) * 0.64,
      trailZ: -1.80 - Math.pow(t, 1.25) * 0.54 + (t > 0.8 ? (t - 0.8) * 0.20 : 0),
      normalDir: dorsalNormal,
    }),
  });
  const caudalLowerGeo = buildHydrofoilFin({
    spanSteps: 12,
    chordSegs: 14,
    thicknessRatio: 0.11,
    flipWinding: true,
    sample: (t) => ({
      x: 0,
      y: 0.01 - t * 0.56,
      leadZ: -1.58 - Math.pow(t, 1.08) * 0.48,
      trailZ: -1.78 - Math.pow(t, 1.3) * 0.40,
      normalDir: dorsalNormal,
    }),
  });
  track(caudalUpperGeo);
  track(caudalLowerGeo);

  // Lower jaw lip & Sharp Triangular White Teeth (no red inner tongue mesh)

  const lowerLipGeo = new THREE.TorusGeometry(0.22, 0.036, 10, 22, Math.PI * 0.95);
  lowerLipGeo.rotateX(Math.PI / 2);
  lowerLipGeo.rotateZ(Math.PI);
  const lowerLipMat = new THREE.MeshStandardMaterial({
    color: 0xeaf2f7,
    roughness: 0.38,
  });

  const toothShape = new THREE.Shape();
  toothShape.moveTo(-0.022, 0);
  toothShape.lineTo(0.022, 0);
  toothShape.lineTo(0, 0.062);
  toothShape.closePath();
  const toothGeo = new THREE.ExtrudeGeometry(toothShape, { depth: 0.008, bevelEnabled: false });
  toothGeo.translate(0, 0, -0.004);
  const toothMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.18,
    metalness: 0.04,
  });

  // Glossy Black Round Shark Eyes with subtle highlight
  const eyeSocketGeo = new THREE.SphereGeometry(0.046, 12, 10);
  const eyeBallGeo = new THREE.SphereGeometry(0.038, 14, 10);
  const eyeGlintGeo = new THREE.SphereGeometry(0.011, 8, 6);
  const eyeSocketMat = new THREE.MeshStandardMaterial({ color: 0x193345, roughness: 0.65 });
  const eyeBallMat = new THREE.MeshPhysicalMaterial({
    color: 0x05080d,
    roughness: 0.04,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });
  const eyeGlintMat = new THREE.MeshBasicMaterial({ color: 0xeef6ff });
  const nostrilGeo = new THREE.SphereGeometry(0.015, 8, 6);

  // Discreet compact flank tag (0.42 x 0.13) flush on shoulder
  const flankTagGeo = new THREE.PlaneGeometry(0.42, 0.13);
  const hitGeo = new THREE.BoxGeometry(2.5, 2.2, 4.2);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  track(lowerLipGeo);
  track(lowerLipMat);
  track(toothGeo);
  track(toothMat);
  track(eyeSocketGeo);
  track(eyeBallGeo);
  track(eyeGlintGeo);
  track(eyeSocketMat);
  track(eyeBallMat);
  track(eyeGlintMat);
  track(nostrilGeo);
  track(flankTagGeo);
  track(hitGeo);
  track(hitMat);

  const actors: RealisticSharkActor[] = [];

  specs.forEach((sp, sIdx) => {
    const root = new THREE.Group();
    const swimUniform = { value: sp.phase };

    const skinMat = new THREE.MeshPhysicalMaterial({
      map: skinTex,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.32,
      clearcoatRoughness: 0.3,
      bumpMap: bumpTex,
      bumpScale: 0.004,
    });
    skinMat.customProgramCacheKey = () => `shark-skin-${sIdx}`;
    attachSharkSwimShader(skinMat, swimUniform);

    const finMat = new THREE.MeshPhysicalMaterial({
      map: finTex,
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.25,
      clearcoatRoughness: 0.32,
      bumpMap: bumpTex,
      bumpScale: 0.004,
    });
    finMat.customProgramCacheKey = () => `shark-fin-${sIdx}`;
    attachSharkSwimShader(finMat, swimUniform);

    track(skinMat);
    track(finMat);

    // Body + all hydrofoil fins at origin (0,0,0) so vertex Z aligns seamlessly across swim shader
    const bodyMesh = new THREE.Mesh(bodyGeo, skinMat);
    bodyMesh.castShadow = true;
    root.add(bodyMesh);

    [
      dorsalGeo,
      pecLeftGeo,
      pecRightGeo,
      pelvicLeftGeo,
      pelvicRightGeo,
      dorsal2Geo,
      analGeo,
      caudalUpperGeo,
      caudalLowerGeo,
    ].forEach((fGeo) => {
      const fMesh = new THREE.Mesh(fGeo, finMat);
      fMesh.castShadow = true;
      root.add(fMesh);
    });

    const lowerLip = new THREE.Mesh(lowerLipGeo, lowerLipMat);
    lowerLip.position.set(0, -0.115, 1.18);
    lowerLip.rotation.x = -0.18;
    root.add(lowerLip);

    // Upper teeth arc (11 sharp triangular white teeth pointing downward)
    for (let t = 0; t < 11; t++) {
      const ang = -0.96 + (t / 10) * 1.92;
      const tooth = new THREE.Mesh(toothGeo, toothMat);
      const scaleH = 1.0 - Math.abs(t - 5) * 0.05;
      tooth.scale.set(0.95, scaleH, 1);
      tooth.position.set(Math.sin(ang) * 0.235, -0.015 - Math.cos(ang) * 0.012, 1.19 + Math.cos(ang) * 0.22);
      tooth.rotation.y = ang;
      tooth.rotation.x = Math.PI + 0.16;
      root.add(tooth);
    }

    // Lower teeth arc (9 sharp white teeth pointing upward from lower jaw)
    for (let t = 0; t < 9; t++) {
      const ang = -0.86 + (t / 8) * 1.72;
      const tooth = new THREE.Mesh(toothGeo, toothMat);
      tooth.scale.set(0.8, 0.78, 0.85);
      tooth.position.set(Math.sin(ang) * 0.205, -0.112 + Math.cos(ang) * 0.012, 1.17 + Math.cos(ang) * 0.19);
      tooth.rotation.y = ang;
      tooth.rotation.x = -0.18;
      root.add(tooth);
    }

    // Glossy obsidian eyes with catchlight glint tucked into brow socket + nostrils
    [-1, 1].forEach((side) => {
      const socket = new THREE.Mesh(eyeSocketGeo, eyeSocketMat);
      socket.position.set(side * 0.268, 0.145, 1.26);
      const eye = new THREE.Mesh(eyeBallGeo, eyeBallMat);
      eye.position.set(side * 0.282, 0.145, 1.268);
      const glint = new THREE.Mesh(eyeGlintGeo, eyeGlintMat);
      glint.position.set(side * 0.304, 0.162, 1.284);
      const nostril = new THREE.Mesh(nostrilGeo, eyeSocketMat);
      nostril.position.set(side * 0.095, 0.068, 1.54);
      root.add(socket, eye, glint, nostril);
    });

    // Discreet, compact research-tag signage tucked flat on the upper shoulder flank
    const flankTex = createSharkDiscreetTagTexture(sp.label, sp.accent, maxAnisotropy);
    const flankMat = new THREE.MeshStandardMaterial({
      map: flankTex,
      emissiveMap: flankTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.14,
      transparent: true,
      opacity: 0.78,
      roughness: 0.5,
      depthWrite: false,
    });
    track(flankTex);
    track(flankMat);

    const flankTags: { mesh: THREE.Mesh; baseX: number }[] = [];
    [-1, 1].forEach((side) => {
      const flank = new THREE.Mesh(flankTagGeo, flankMat);
      const baseX = side * 0.468;
      flank.position.set(baseX, 0.14, 0.06);
      flank.rotation.y = side * (Math.PI / 2);
      flank.rotation.z = side * 0.18;
      flank.userData.worldId = sp.id;
      root.add(flank);
      interactiveTargets.push(flank);
      flankTags.push({ mesh: flank, baseX });
    });

    const sharkHit = new THREE.Mesh(hitGeo, hitMat);
    sharkHit.position.set(0, 0.1, 0.0);
    sharkHit.userData.worldId = sp.id;
    root.add(sharkHit);
    interactiveTargets.push(sharkHit);

    root.scale.setScalar(0.92);
    root.position.set(sp.cx, sp.cy, sp.cz);
    group.add(root);

    actors.push({
      root,
      swimUniform,
      flankTags,
      cx: sp.cx,
      cz: sp.cz,
      cy: sp.cy,
      rx: sp.rx,
      rz: sp.rz,
      speed: sp.speed,
      phase: sp.phase,
    });
  });

  return { actors, group, interactiveTargets };
}

function createSculptedRockGeometry(seedOffset: number, detail = 1): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n1 = Math.sin(x * 3.1 + seedOffset) * Math.cos(z * 2.7 - seedOffset) * 0.22;
    const n2 = Math.sin((x + y) * 5.4 + seedOffset * 1.7) * 0.11;
    const scale = 1 + n1 + n2;
    // Slightly flatten bottom so rocks embed naturally on the seabed
    const yy = y < 0 ? y * 0.55 : y * (0.85 + n1 * 0.6);
    pos.setXYZ(i, x * scale, yy, z * scale);
  }
  geo.computeVertexNormals();
  return geo;
}

function createKelpFrondGeometry(): THREE.BufferGeometry {
  const segsY = 12;
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  const height = 4.0;

  for (let i = 0; i <= segsY; i++) {
    const t = i / segsY;
    const y = t * height;
    // Tapered organic ribbon width: narrow base stem, broad middle blade, tapered tip
    const width = (0.07 + Math.sin(t * Math.PI) * 0.22) * (1 - t * 0.35);
    const ruffleL = Math.sin(t * Math.PI * 5.0) * 0.06 * Math.sin(t * Math.PI);
    const ruffleR = Math.cos(t * Math.PI * 5.0) * 0.06 * Math.sin(t * Math.PI);
    const curveZ = Math.sin(t * Math.PI * 1.8) * 0.16;

    positions.push(-width, y, curveZ + ruffleL);
    positions.push(width, y, curveZ + ruffleR);
    normals.push(0, 0, 1, 0, 0, 1);
  }

  for (let i = 0; i < segsY; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, d, a, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createSeaFanGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.04, 0);
  shape.lineTo(-0.18, 0.35);
  shape.quadraticCurveTo(-0.42, 0.72, -0.25, 1.05);
  shape.quadraticCurveTo(-0.06, 0.92, -0.02, 1.15);
  shape.quadraticCurveTo(0.14, 0.95, 0.28, 1.02);
  shape.quadraticCurveTo(0.42, 0.68, 0.16, 0.34);
  shape.lineTo(0.04, 0);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -0.015);
  return geo;
}

export function buildUnderwaterEnvironment3D(options: {
  seabedHeight: (x: number, z: number) => number;
  clearZones: { x: number; z: number; r: number }[];
  track: (d: { dispose(): void }) => void;
}): {
  group: THREE.Group;
  update: (elapsed: number) => void;
} {
  const { seabedHeight, clearZones, track } = options;
  const group = new THREE.Group();

  const isClear = (x: number, z: number, pad = 0) =>
    clearZones.some((cz) => Math.hypot(x - cz.x, z - cz.z) < cz.r + pad);

  const hash = (i: number, salt: number) => {
    const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453123;
    return v - Math.floor(v);
  };

  // 1. 240 Multi-Scale Rocks scattered 360° across the entire seabed
  const rockGeoA = createSculptedRockGeometry(1.3, 1);
  const rockGeoB = createSculptedRockGeometry(4.7, 1);
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0.06,
  });
  track(rockGeoA);
  track(rockGeoB);
  track(rockMat);

  const rockCountA = 128;
  const rockCountB = 112;
  const rocksA = new THREE.InstancedMesh(rockGeoA, rockMat, rockCountA);
  const rocksB = new THREE.InstancedMesh(rockGeoB, rockMat, rockCountB);
  rocksA.receiveShadow = true;
  rocksA.castShadow = true;
  rocksB.receiveShadow = true;
  rocksB.castShadow = true;

  const dummy = new THREE.Object3D();
  const colorHelper = new THREE.Color();

  const placeRock = (mesh: THREE.InstancedMesh, count: number, salt: number) => {
    let placed = 0;
    let attempt = 0;
    while (placed < count && attempt < count * 4) {
      attempt++;
      const angle = hash(attempt, salt + 1) * Math.PI * 2;
      const dist = 3.2 + Math.sqrt(hash(attempt, salt + 2)) * 43.0;
      const rx = Math.cos(angle) * dist;
      const rz = -2.0 + Math.sin(angle) * dist;
      if (isClear(rx, rz, 0.35)) continue;

      const s = 0.42 + hash(attempt, salt + 3) * 1.45;
      const sy = s * (0.55 + hash(attempt, salt + 4) * 0.72);
      dummy.position.set(rx, seabedHeight(rx, rz) + sy * 0.25, rz);
      dummy.scale.set(s * (0.9 + hash(attempt, salt + 5) * 0.5), sy, s * (0.85 + hash(attempt, salt + 6) * 0.45));
      dummy.rotation.set(
        (hash(attempt, salt + 7) - 0.5) * 0.4,
        hash(attempt, salt + 8) * Math.PI * 2,
        (hash(attempt, salt + 9) - 0.5) * 0.4
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(placed, dummy.matrix);
      colorHelper.setHSL(
        0.53 + hash(attempt, salt + 10) * 0.06,
        0.24 + hash(attempt, salt + 11) * 0.16,
        0.13 + hash(attempt, salt + 12) * 0.12
      );
      mesh.setColorAt(placed, colorHelper);
      placed++;
    }
    mesh.count = placed;
    mesh.computeBoundingSphere();
    group.add(mesh);
  };

  placeRock(rocksA, rockCountA, 11);
  placeRock(rocksB, rockCountB, 37);

  // 2. 280+ Lush Swaying Kelp & Seaweed Fronds everywhere in 360° (single draw call via shader sway)
  const kelpGeo = createKelpFrondGeometry();
  const swayUniform = { value: 0 };
  const kelpMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x032824,
    emissiveIntensity: 0.42,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  kelpMat.onBeforeCompile = (shader) => {
    shader.uniforms.uKelpTime = swayUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uKelpTime;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float hNorm = clamp(position.y / 4.0, 0.0, 1.0);
        float phaseOffset = 0.0;
        #ifdef USE_INSTANCING
          phaseOffset = instanceMatrix[3][0] * 0.42 + instanceMatrix[3][2] * 0.37;
        #endif
        float sway = sin(uKelpTime * 1.45 + phaseOffset + hNorm * 1.8) * (hNorm * hNorm) * 0.42;
        float swayZ = cos(uKelpTime * 1.15 + phaseOffset * 0.8) * (hNorm * hNorm) * 0.18;
        transformed.x += sway;
        transformed.z += swayZ;`
      );
  };
  track(kelpGeo);
  track(kelpMat);

  const clusterCount = 72;
  const bladesPerCluster = 4;
  const totalBlades = clusterCount * bladesPerCluster;
  const kelpMesh = new THREE.InstancedMesh(kelpGeo, kelpMat, totalBlades);
  kelpMesh.frustumCulled = false;

  let bladeIdx = 0;
  let cAttempt = 0;
  let clustersPlaced = 0;
  while (clustersPlaced < clusterCount && cAttempt < clusterCount * 5) {
    cAttempt++;
    const angle = hash(cAttempt, 71) * Math.PI * 2;
    const dist = 3.0 + Math.sqrt(hash(cAttempt, 72)) * 39.0;
    const cx = Math.cos(angle) * dist;
    const cz = -2.0 + Math.sin(angle) * dist;
    if (isClear(cx, cz, 0.25)) continue;

    clustersPlaced++;
    for (let b = 0; b < bladesPerCluster; b++) {
      const ox = cx + (hash(bladeIdx, 81) - 0.5) * 0.9;
      const oz = cz + (hash(bladeIdx, 82) - 0.5) * 0.9;
      const hScale = 0.55 + hash(bladeIdx, 83) * 0.95;
      const wScale = 0.75 + hash(bladeIdx, 84) * 0.55;
      dummy.position.set(ox, seabedHeight(ox, oz) - 0.08, oz);
      dummy.rotation.set(0, hash(bladeIdx, 85) * Math.PI * 2, (hash(bladeIdx, 86) - 0.5) * 0.12);
      dummy.scale.set(wScale, hScale, wScale);
      dummy.updateMatrix();
      kelpMesh.setMatrixAt(bladeIdx, dummy.matrix);

      // Rich natural seaweed hues: deep kelp olive, emerald teal, warm sea-moss
      colorHelper.setHSL(
        0.41 + hash(bladeIdx, 87) * 0.09,
        0.55 + hash(bladeIdx, 88) * 0.25,
        0.22 + hash(bladeIdx, 89) * 0.14
      );
      kelpMesh.setColorAt(bladeIdx, colorHelper);
      bladeIdx++;
    }
  }
  kelpMesh.count = bladeIdx;
  kelpMesh.computeBoundingSphere();
  group.add(kelpMesh);

  // 3. 96 Sea-Fan & Coral Reef Tufts scattered near rock outcrops everywhere
  const fanGeo = createSeaFanGeometry();
  const fanMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x082f35,
    emissiveIntensity: 0.45,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  track(fanGeo);
  track(fanMat);

  const fanCount = 96;
  const fanMesh = new THREE.InstancedMesh(fanGeo, fanMat, fanCount);
  let fanPlaced = 0;
  let fAttempt = 0;
  while (fanPlaced < fanCount && fAttempt < fanCount * 5) {
    fAttempt++;
    const angle = hash(fAttempt, 101) * Math.PI * 2;
    const dist = 3.4 + Math.sqrt(hash(fAttempt, 102)) * 37.0;
    const fx = Math.cos(angle) * dist;
    const fz = -2.0 + Math.sin(angle) * dist;
    if (isClear(fx, fz, 0.2)) continue;

    const s = 0.65 + hash(fAttempt, 103) * 0.95;
    dummy.position.set(fx, seabedHeight(fx, fz) - 0.04, fz);
    dummy.rotation.set(
      (hash(fAttempt, 104) - 0.5) * 0.22,
      hash(fAttempt, 105) * Math.PI * 2,
      (hash(fAttempt, 106) - 0.5) * 0.22
    );
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    fanMesh.setMatrixAt(fanPlaced, dummy.matrix);

    const palettePick = fAttempt % 3;
    if (palettePick === 0) {
      colorHelper.setHSL(0.48, 0.65, 0.36); // Sea-teal gorgonian
    } else if (palettePick === 1) {
      colorHelper.setHSL(0.05, 0.72, 0.44); // Coral orange
    } else {
      colorHelper.setHSL(0.88, 0.55, 0.42); // Reef magenta-coral
    }
    fanMesh.setColorAt(fanPlaced, colorHelper);
    fanPlaced++;
  }
  fanMesh.count = fanPlaced;
  fanMesh.computeBoundingSphere();
  group.add(fanMesh);

  return {
    group,
    update: (elapsed: number) => {
      swayUniform.value = elapsed;
    },
  };
}
