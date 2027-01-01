import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createThreeRenderer(
  container: HTMLElement,
  isSoftwareGl: boolean
): THREE.WebGLRenderer {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      precision: 'highp',
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: false,
    });
  } catch {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      failIfMajorPerformanceCaveat: false,
    });
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const isTouchMobile =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(pointer: coarse)').matches ||
      Math.min(window.screen?.width || 1024, window.screen?.height || 1024) < 768);
  const targetPixelRatio = isSoftwareGl
    ? 1
    : isTouchMobile
      ? Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2.5)
      : Math.min(Math.max(window.devicePixelRatio || 1, 2.0), 4.0);
  renderer.setPixelRatio(targetPixelRatio);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(container.clientWidth || 800, container.clientHeight || 500);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.style.userSelect = 'none';
  renderer.domElement.style.setProperty('-webkit-user-select', 'none');
  container.appendChild(renderer.domElement);
  return renderer;
}

export function attachStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();
  return envTex;
}

export function scheduleSoftwareFrame(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  timerRef: { current: number }
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext | null;
  if (gl && typeof gl.fenceSync === 'function') {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        timerRef.current = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        timerRef.current = window.setTimeout(cb, 80);
      }
    };
    timerRef.current = window.setTimeout(poll, 5);
  } else {
    timerRef.current = window.setTimeout(cb, 80);
  }
}

export function createSandTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f3c4c';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 6) {
    const wave = Math.sin(y * 0.08) * 14;
    ctx.strokeStyle = y % 12 === 0 ? 'rgba(103, 232, 249, 0.14)' : 'rgba(6, 30, 44, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 16) {
      const py = y + Math.sin(x * 0.04 + y * 0.02) * 5 + wave * 0.15;
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.stroke();
  }

  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(186, 230, 253, 0.10)' : 'rgba(8, 24, 38, 0.18)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSkyscraperFacadeTexture(
  baseHex: string,
  warmRatio: number,
  seed: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 512);

  // Subtle vertical architectural mullions
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 3, 512);
  }

  const cols = 8;
  const rows = 24;
  const padX = 6;
  const padY = 5;
  const w = 256 / cols - padX * 2;
  const h = 512 / rows - padY * 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hash = Math.abs(Math.sin((r * 31 + c * 17 + seed * 7) * 12.9898) * 43758.5453) % 1;
      const x = c * (256 / cols) + padX;
      const y = r * (512 / rows) + padY;

      if (hash < 0.28) {
        ctx.fillStyle = '#09111f';
      } else if (hash < 0.28 + warmRatio * 0.45) {
        ctx.fillStyle = hash < 0.42 ? '#fde68a' : '#fbbf24';
      } else if (hash < 0.85) {
        ctx.fillStyle = '#7dd3fc';
      } else {
        ctx.fillStyle = '#e0f2fe';
      }
      ctx.fillRect(x, y, w, h);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e2430';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3200; i++) {
    const x = (i * 97) % 512;
    const y = (i * 53) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Double yellow NYC centerline
  ctx.fillStyle = '#eab308';
  ctx.fillRect(248, 0, 5, 512);
  ctx.fillRect(259, 0, 5, 512);

  // Dashed white lane lines
  ctx.fillStyle = 'rgba(241,245,249,0.55)';
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(126, y, 4, 34);
    ctx.fillRect(382, y, 4, 34);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 14);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPlaqueTexture(
  code: string,
  title: string,
  subtitle: string,
  accentColor: string,
  unlocked: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Brushed dark bronze/slate architectural plaque
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#101828');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = unlocked ? accentColor : '#64748b';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.fillStyle = unlocked ? accentColor : '#94a3b8';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(code.toUpperCase(), 34, 62);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(title, 34, 128);

  ctx.fillStyle = unlocked ? '#cbd5e1' : '#94a3b8';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(unlocked ? subtitle : `Verrouillé · ${subtitle}`, 34, 188);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLunarRegolithTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#5c606b';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle basaltic maria patches
  for (let i = 0; i < 40; i++) {
    const x = (i * 131) % 512;
    const y = (i * 89) % 512;
    const r = 24 + (i % 5) * 14;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(42,46,56,0.34)' : 'rgba(138,144,158,0.22)');
    g.addColorStop(1, 'rgba(92,96,107,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Micrometeorite pockmarks & crater rings
  for (let i = 0; i < 45; i++) {
    const cx = (i * 97 + 23) % 512;
    const cy = (i * 157 + 41) % 512;
    const rad = 4 + (i % 7) * 3;
    ctx.fillStyle = 'rgba(30,33,42,0.35)';
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(195,200,214,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, rad + 1, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Fine regolith dust grit
  for (let i = 0; i < 3600; i++) {
    const x = (i * 73) % 512;
    const y = (i * 139) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(226,232,240,0.12)' : 'rgba(24,26,34,0.18)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const ocean = ctx.createLinearGradient(0, 0, 0, 256);
  ocean.addColorStop(0, '#0b3b75');
  ocean.addColorStop(0.5, '#1d6ec2');
  ocean.addColorStop(1, '#082c58');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 512, 256);

  // Polar ice caps
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 512, 18);
  ctx.fillRect(0, 238, 512, 18);

  // Landmasses
  ctx.fillStyle = '#3c7a47';
  [
    [110, 95, 55, 38],
    [145, 160, 32, 42],
    [265, 82, 42, 26],
    [275, 132, 36, 46],
    [355, 92, 68, 36],
    [415, 175, 34, 22],
  ].forEach(([cx, cy, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Cloud swirls
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  for (let i = 0; i < 24; i++) {
    const x = (i * 83) % 512;
    const y = 30 + ((i * 47) % 190);
    ctx.beginPath();
    ctx.ellipse(x, y, 28 + (i % 3) * 14, 7, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export type PlanetSurfaceTheme =
  | 'venus'
  | 'mars'
  | 'europe'
  | 'saturn'
  | 'jupiter'
  | 'pluton'
  | 'forb'
  | 'cybermoon';

export function createPlanetSurfaceTexture(
  theme: PlanetSurfaceTheme,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = theme === 'jupiter' ? 1024 : 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const palettes: Record<
    PlanetSurfaceTheme,
    { base: string; patchA: string; patchB: string; crack: string; gritLight: string; gritDark: string }
  > = {
    venus: {
      base: '#9c2c06',
      patchA: 'rgba(255, 198, 72, 0.42)',
      patchB: 'rgba(38, 10, 4, 0.5)',
      crack: 'rgba(255, 226, 118, 0.34)',
      gritLight: 'rgba(255, 214, 108, 0.18)',
      gritDark: 'rgba(42, 10, 4, 0.28)',
    },
    mars: {
      base: '#c45c31',
      patchA: 'rgba(222, 118, 68, 0.36)',
      patchB: 'rgba(72, 37, 27, 0.42)',
      crack: 'rgba(56, 26, 17, 0.48)',
      gritLight: 'rgba(244, 174, 128, 0.16)',
      gritDark: 'rgba(48, 22, 15, 0.28)',
    },
    europe: {
      base: '#d8d6d0',
      patchA: 'rgba(156, 86, 52, 0.34)',
      patchB: 'rgba(120, 140, 156, 0.32)',
      crack: 'rgba(136, 62, 34, 0.56)',
      gritLight: 'rgba(248, 246, 242, 0.26)',
      gritDark: 'rgba(124, 58, 34, 0.22)',
    },
    saturn: {
      base: '#d8ceb8',
      patchA: 'rgba(240, 232, 214, 0.32)',
      patchB: 'rgba(158, 150, 138, 0.26)',
      crack: 'rgba(232, 224, 206, 0.14)',
      gritLight: 'rgba(244, 238, 224, 0.1)',
      gritDark: 'rgba(136, 128, 116, 0.12)',
    },
    jupiter: {
      base: '#c9b29a',
      patchA: 'rgba(235, 224, 210, 0.36)',
      patchB: 'rgba(138, 114, 92, 0.32)',
      crack: 'rgba(212, 92, 38, 0.24)',
      gritLight: 'rgba(244, 238, 228, 0.1)',
      gritDark: 'rgba(62, 76, 88, 0.16)',
    },
    pluton: {
      base: '#b89476',
      patchA: 'rgba(240, 220, 196, 0.42)',
      patchB: 'rgba(84, 56, 40, 0.42)',
      crack: 'rgba(66, 44, 30, 0.22)',
      gritLight: 'rgba(246, 228, 206, 0.16)',
      gritDark: 'rgba(54, 34, 24, 0.24)',
    },
    forb: {
      base: '#190b0e',
      patchA: 'rgba(62, 18, 18, 0.45)',
      patchB: 'rgba(10, 4, 7, 0.5)',
      crack: 'rgba(249, 115, 22, 0.34)',
      gritLight: 'rgba(239, 68, 68, 0.11)',
      gritDark: 'rgba(5, 2, 4, 0.3)',
    },
    cybermoon: {
      base: '#39185c',
      patchA: 'rgba(109, 40, 217, 0.28)',
      patchB: 'rgba(28, 10, 52, 0.42)',
      crack: 'rgba(192, 132, 252, 0.22)',
      gritLight: 'rgba(233, 213, 255, 0.12)',
      gritDark: 'rgba(15, 5, 32, 0.24)',
    },
  };

  const p = palettes[theme];
  ctx.fillStyle = p.base;
  ctx.fillRect(0, 0, 512, 512);

  // Organic terrain blotches
  for (let i = 0; i < 42; i++) {
    const x = (i * 137 + 19) % 512;
    const y = (i * 89 + 41) % 512;
    const r = 26 + (i % 5) * 16;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? p.patchA : p.patchB);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Linear streaks (ice lineae, wind dunes, magma veins)
  if (theme === 'europe') {
    const hEu = (a: number, b: number) => {
      const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
      return s - Math.floor(s);
    };
    // Subtle rusty polar/equatorial cap mottling matching the attached NASA photo
    const capGrad = ctx.createLinearGradient(0, 0, 0, 512);
    capGrad.addColorStop(0, 'rgba(164, 88, 52, 0.45)');
    capGrad.addColorStop(0.26, 'rgba(164, 88, 52, 0.08)');
    capGrad.addColorStop(0.65, 'rgba(122, 146, 164, 0.16)');
    capGrad.addColorStop(1, 'rgba(98, 122, 142, 0.32)');
    ctx.fillStyle = capGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Sweeping intersecting terracotta double ridges & fine hairline fractures
    const drawCurve = (x0: number, y0: number, ang: number, len: number, bend: number, w: number, a: number, dbl: boolean, sd: number) => {
      const pts: [number, number][] = [];
      let cx = x0;
      let cy = y0;
      let ca = ang;
      const step = len / 22;
      for (let s = 0; s <= 22; s++) {
        pts.push([cx, cy]);
        ca += bend / 22 + (hEu(sd, s) - 0.5) * 0.09;
        cx += Math.cos(ca) * step;
        cy += Math.sin(ca) * step;
      }
      const stroke = (col: string, lw: number) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.beginPath();
        pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.stroke();
      };
      if (dbl) {
        stroke(`rgba(120, 54, 30, ${a.toFixed(3)})`, w * 1.45);
        stroke(`rgba(210, 152, 118, ${(a * 0.55).toFixed(3)})`, w * 0.45);
      } else {
        stroke(`rgba(138, 66, 36, ${a.toFixed(3)})`, w);
      }
    };
    for (let i = 0; i < 20; i++) {
      drawCurve(
        hEu(i, 1) * 512,
        hEu(i, 2) * 512,
        hEu(i, 3) * Math.PI * 2,
        240 + hEu(i, 4) * 320,
        (hEu(i, 5) - 0.5) * 1.1,
        1.8 + hEu(i, 6) * 2.2,
        0.58 + hEu(i, 7) * 0.25,
        true,
        i * 7 + 1
      );
    }
    for (let i = 0; i < 58; i++) {
      drawCurve(
        hEu(i, 11) * 512,
        hEu(i, 12) * 512,
        hEu(i, 13) * Math.PI * 2,
        100 + hEu(i, 14) * 210,
        (hEu(i, 15) - 0.5) * 1.4,
        0.6 + hEu(i, 16) * 0.9,
        0.34 + hEu(i, 17) * 0.3,
        false,
        i * 11 + 4
      );
    }
    // Scattered reddish-brown lenticulae freckles
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = `rgba(128, 56, 30, ${(0.22 + hEu(i, 24) * 0.35).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(hEu(i, 21) * 512, hEu(i, 22) * 512, 0.9 + hEu(i, 23) * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'mars') {
    const hMa = (a: number, b: number) => {
      const s = Math.sin(a * 127.1 + b * 311.7 + 19.3) * 43758.5453123;
      return s - Math.floor(s);
    };
    // Photo-matched sweeping dark basaltic maria patches (charcoal-umber vs copper highlands)
    const mariaSpots: [number, number, number, number, number][] = [
      [355, 145, 125, 78, 0.42],
      [425, 290, 105, 95, 0.38],
      [255, 345, 118, 56, 0.34],
      [148, 395, 110, 52, 0.28],
      [268, 128, 72, 42, 0.32],
      [310, 260, 58, 36, 0.35],
      [472, 190, 62, 110, 0.40],
      [72, 210, 68, 48, 0.22],
    ];
    mariaSpots.forEach(([cx, cy, rx, ry, al]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx);
      g.addColorStop(0, `rgba(58, 31, 23, ${al})`);
      g.addColorStop(0.62, `rgba(88, 46, 33, ${al * 0.65})`);
      g.addColorStop(1, 'rgba(88, 46, 33, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Bright dusty burnt-orange/ochre basins
    for (let i = 0; i < 18; i++) {
      const bx = hMa(i, 1) * 512;
      const by = hMa(i, 2) * 512;
      const br = 24 + hMa(i, 3) * 58;
      const g = ctx.createRadialGradient(bx, by, 2, bx, by, br);
      g.addColorStop(0, `rgba(226, 122, 68, ${(0.18 + hMa(i, 4) * 0.18).toFixed(3)})`);
      g.addColorStop(1, 'rgba(226, 122, 68, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Iconic equatorial Valles Marineris canyon scar + chaos terrain tributaries
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const vmPts: [number, number][] = [];
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      vmPts.push([
        72 + t * 230,
        246 + t * 62 + Math.sin(t * 14) * 4.5 + (hMa(s, 9) - 0.5) * 4,
      ]);
    }
    const strokeVM = (col: string, w: number) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      vmPts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();
    };
    strokeVM('rgba(56, 28, 19, 0.72)', 11);
    strokeVM('rgba(96, 48, 32, 0.65)', 5.5);
    strokeVM('rgba(196, 108, 68, 0.36)', 1.8);
    // Branching chaos tributaries around west end
    for (let b = 0; b < 14; b++) {
      const idx = b % 12;
      const [bx, by] = vmPts[idx];
      const ang = (b % 2 === 0 ? -1 : 1) * (0.45 + hMa(b, 14) * 0.75);
      const len = 10 + hMa(b, 15) * 26;
      ctx.strokeStyle = `rgba(62, 30, 20, ${(0.35 + hMa(b, 16) * 0.3).toFixed(3)})`;
      ctx.lineWidth = 1.2 + hMa(b, 17) * 2.2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.restore();

    // Subtle Olympus Mons volcanic shield & caldera on upper-left quadrant
    const omX = 112;
    const omY = 174;
    const omG = ctx.createRadialGradient(omX, omY, 2, omX, omY, 34);
    omG.addColorStop(0, 'rgba(66, 36, 26, 0.52)');
    omG.addColorStop(0.28, 'rgba(176, 86, 46, 0.45)');
    omG.addColorStop(0.68, 'rgba(218, 118, 68, 0.28)');
    omG.addColorStop(1, 'rgba(218, 118, 68, 0)');
    ctx.fillStyle = omG;
    ctx.beginPath();
    ctx.arc(omX, omY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(72, 36, 24, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(omX, omY, 5.2, 0, Math.PI * 2);
    ctx.stroke();

    // Crisp sharp-rimmed impact craters across southern highlands & dark maria
    for (let i = 0; i < 95; i++) {
      const cx = hMa(i, 21) * 512;
      const cy = 24 + hMa(i, 22) * 468;
      const cr = 1.4 + Math.pow(hMa(i, 23), 2.3) * 11;
      ctx.fillStyle = `rgba(58, 28, 19, ${(0.22 + hMa(i, 24) * 0.34).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(224, 134, 84, ${(0.2 + hMa(i, 25) * 0.28).toFixed(3)})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(cx - 0.6, cy - 0.6, cr, Math.PI * 0.9, Math.PI * 1.9);
      ctx.stroke();
    }

    // Very faint dusty polar haze at top & bottom rims
    const np = ctx.createLinearGradient(0, 0, 0, 28);
    np.addColorStop(0, 'rgba(244, 228, 214, 0.42)');
    np.addColorStop(1, 'rgba(244, 228, 214, 0)');
    ctx.fillStyle = np;
    ctx.fillRect(0, 0, 512, 28);
    const sp = ctx.createLinearGradient(0, 486, 0, 512);
    sp.addColorStop(0, 'rgba(244, 228, 214, 0)');
    sp.addColorStop(1, 'rgba(244, 228, 214, 0.34)');
    ctx.fillStyle = sp;
    ctx.fillRect(0, 486, 512, 26);
  } else if (theme === 'pluton') {
    const hPl = (a: number, b: number) => {
      const s = Math.sin(a * 127.1 + b * 311.7 + 7.9) * 43758.5453123;
      return s - Math.floor(s);
    };
    // Warm dusty tan/ochre mottled highlands matching New Horizons Pluto photo
    const latGrad = ctx.createLinearGradient(0, 0, 0, 512);
    latGrad.addColorStop(0, 'rgba(222, 196, 170, 0.65)');
    latGrad.addColorStop(0.28, 'rgba(196, 160, 130, 0.28)');
    latGrad.addColorStop(0.68, 'rgba(92, 62, 44, 0.48)');
    latGrad.addColorStop(1, 'rgba(58, 36, 26, 0.62)');
    ctx.fillStyle = latGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Deep espresso-chocolate Cthulhu Macula dark equatorial band along lower-left and lower-right
    const darkBands: [number, number, number, number, number][] = [
      [115, 362, 148, 68, 0.82],
      [42, 344, 108, 72, 0.72],
      [392, 374, 118, 56, 0.78],
      [474, 346, 86, 62, 0.7],
      [258, 438, 172, 54, 0.48],
      [182, 268, 78, 38, 0.34],
      [348, 250, 74, 42, 0.3],
    ];
    darkBands.forEach(([cx, cy, rx, ry, al]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, rx * 0.14, 0, 0, rx);
      g.addColorStop(0, `rgba(52, 33, 23, ${al})`);
      g.addColorStop(0.58, `rgba(82, 54, 38, ${al * 0.68})`);
      g.addColorStop(1, 'rgba(82, 54, 38, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Warm creamy-peach northern plateau glow
    const northGlow = ctx.createRadialGradient(232, 130, 18, 232, 138, 145);
    northGlow.addColorStop(0, 'rgba(240, 214, 186, 0.72)');
    northGlow.addColorStop(0.55, 'rgba(218, 182, 148, 0.38)');
    northGlow.addColorStop(1, 'rgba(218, 182, 148, 0)');
    ctx.fillStyle = northGlow;
    ctx.beginPath();
    ctx.arc(232, 138, 145, 0, Math.PI * 2);
    ctx.fill();

    // Subtle impact craters & rugged terrain mottling across highlands
    for (let i = 0; i < 88; i++) {
      const cx = hPl(i, 1) * 512;
      const cy = 24 + hPl(i, 2) * 462;
      const cr = 1.6 + Math.pow(hPl(i, 3), 2.1) * 10;
      ctx.fillStyle = `rgba(74, 48, 34, ${(0.22 + hPl(i, 4) * 0.32).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(232, 206, 180, ${(0.2 + hPl(i, 5) * 0.24).toFixed(3)})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(cx - 0.5, cy - 0.5, cr, Math.PI * 0.9, Math.PI * 1.9);
      ctx.stroke();
    }

    // Iconic pale creamy ivory-peach heart: Tombaugh Regio / Sputnik Planitia!
    ctx.save();
    ctx.beginPath();
    // Main smooth rounded left lobe (Sputnik Planitia) + right wing lobe (Tombaugh Regio)
    ctx.moveTo(252, 412);
    ctx.bezierCurveTo(188, 398, 166, 336, 178, 286);
    ctx.bezierCurveTo(190, 242, 232, 236, 256, 268);
    ctx.bezierCurveTo(286, 246, 342, 262, 348, 314);
    ctx.bezierCurveTo(352, 354, 316, 392, 284, 404);
    ctx.bezierCurveTo(270, 410, 262, 414, 252, 412);
    ctx.closePath();
    const heartGrad = ctx.createRadialGradient(244, 326, 12, 258, 330, 126);
    heartGrad.addColorStop(0, 'rgba(248, 232, 212, 0.98)');
    heartGrad.addColorStop(0.58, 'rgba(236, 212, 186, 0.94)');
    heartGrad.addColorStop(0.86, 'rgba(216, 188, 160, 0.72)');
    heartGrad.addColorStop(1, 'rgba(186, 152, 124, 0)');
    ctx.fillStyle = heartGrad;
    ctx.fill();
    // Soft powdery feathered rim around the heart basin
    ctx.strokeStyle = 'rgba(238, 218, 194, 0.55)';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
  } else if (theme === 'venus') {
    const hVe = (a: number, b: number) => {
      const s = Math.sin(a * 127.1 + b * 311.7 + 4.3) * 43758.5453123;
      return s - Math.floor(s);
    };
    // Magellan radar-mosaic fiery volcanic surface matching Venus_7d3e3966.jpg!
    const bgG = ctx.createLinearGradient(0, 0, 0, 512);
    bgG.addColorStop(0.0, '#d85808');
    bgG.addColorStop(0.32, '#f07812');
    bgG.addColorStop(0.52, '#c84205');
    bgG.addColorStop(0.76, '#b83804');
    bgG.addColorStop(1.0, '#d8620c');
    ctx.fillStyle = bgG;
    ctx.fillRect(0, 0, 512, 512);

    // Dark charcoal-espresso basaltic lowland plains (dramatic contrast!)
    const darkPlains: [number, number, number, number, number][] = [
      [112, 312, 68, 42, 0.86],
      [196, 368, 62, 38, 0.82],
      [388, 342, 86, 48, 0.88],
      [82, 232, 52, 34, 0.72],
      [448, 206, 58, 36, 0.78],
      [288, 128, 64, 30, 0.68],
      [298, 412, 72, 32, 0.74],
      [48, 386, 54, 32, 0.8],
      [164, 152, 46, 26, 0.62],
      [338, 286, 48, 28, 0.66],
    ];
    darkPlains.forEach(([cx, cy, rx, ry, al]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      g.addColorStop(0, `rgba(28, 6, 1, ${al})`);
      g.addColorStop(0.55, `rgba(74, 18, 3, ${al * 0.78})`);
      g.addColorStop(1, 'rgba(74, 18, 3, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Blazing incandescent Aphrodite Terra equatorial ridge & golden-yellow volcanic highlands
    const hotSpots: [number, number, number, number, number][] = [
      [268, 256, 138, 52, 0.96],
      [178, 248, 88, 42, 0.78],
      [368, 244, 92, 44, 0.84],
      [392, 132, 78, 56, 0.72],
      [234, 426, 68, 38, 0.68],
      [142, 118, 64, 34, 0.56],
      [288, 262, 62, 26, 0.92],
    ];
    hotSpots.forEach(([cx, cy, rx, ry, al]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      g.addColorStop(0, `rgba(255, 246, 178, ${al})`);
      g.addColorStop(0.36, `rgba(255, 206, 64, ${al * 0.88})`);
      g.addColorStop(0.7, `rgba(244, 128, 16, ${al * 0.62})`);
      g.addColorStop(1, 'rgba(244, 128, 16, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Radiating luminous volcanic rift fractures & tessera veins
    for (let i = 0; i < 38; i++) {
      let vx = hVe(i, 1) * 512;
      let vy = 32 + hVe(i, 2) * 448;
      let ang = hVe(i, 3) * Math.PI * 2;
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(255, 244, 172, 0.68)' : 'rgba(255, 192, 58, 0.52)';
      ctx.lineWidth = 1.0 + hVe(i, 4) * 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      for (let s = 0; s < 8; s++) {
        ang += (hVe(i * 7 + s, 5) - 0.5) * 0.9;
        vx += Math.cos(ang) * 14;
        vy += Math.sin(ang) * 11;
        ctx.lineTo(vx, vy);
      }
      ctx.stroke();
    }

    // Volcanic coronae rings & impact mottling
    for (let i = 0; i < 24; i++) {
      const cx = hVe(i, 11) * 512;
      const cy = 36 + hVe(i, 12) * 440;
      const cr = 8 + hVe(i, 13) * 26;
      ctx.strokeStyle = `rgba(255, 212, 86, ${(0.24 + hVe(i, 14) * 0.28).toFixed(3)})`;
      ctx.lineWidth = 1.2 + hVe(i, 15) * 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(52, 12, 2, ${(0.18 + hVe(i, 16) * 0.25).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, cr * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'saturn') {
    // Authentic soft pale cream-ivory, champagne-beige & cool slate-grey zonal bands matching Saturne_dc75a957.jpg!
    const bands: Array<[number, string]> = [
      [0.0, '#787268'],
      [0.08, '#968f82'],
      [0.16, '#c4b8a0'],
      [0.24, '#e0d6c0'],
      [0.32, '#c8beaa'],
      [0.39, '#e6dcc8'],
      [0.46, '#ede2cc'],
      [0.54, '#ddd1ba'],
      [0.62, '#c4baa8'],
      [0.7, '#d8ceb8'],
      [0.78, '#b4ada0'],
      [0.86, '#9e978b'],
      [0.94, '#847e74'],
      [1.0, '#6e6960'],
    ];
    const sGrad = ctx.createLinearGradient(0, 0, 0, 512);
    bands.forEach(([stop, col]) => sGrad.addColorStop(stop, col));
    ctx.fillStyle = sGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle delicate fine horizontal zonal filaments & soft cream highlight drift
    for (let y = 0; y < 512; y += 3) {
      const wave = Math.sin(y * 0.085) * 0.5 + 0.5;
      const fine = Math.sin(y * 0.34) * 0.5 + 0.5;
      ctx.fillStyle =
        fine > 0.52
          ? `rgba(246, 238, 222, ${(0.04 + wave * 0.09).toFixed(3)})`
          : `rgba(120, 114, 102, ${(0.03 + (1 - wave) * 0.08).toFixed(3)})`;
      ctx.fillRect(0, y, 512, 2);
    }
  } else if (theme === 'jupiter') {
    const W = 1024;
    const H = 512;
    const hJu = (a: number, b: number) => {
      const s = Math.sin(a * 127.1 + b * 311.7 + 13.7) * 43758.5453123;
      return s - Math.floor(s);
    };

    // Juno-style equirectangular cloud palette matching planete-jupiter_0_aec39161.jpg:
    // Warm cream-peach north, silky ivory tropical zone, tawny-ochre & taupe turbulent belts, cool slate-blue south pole
    const jupBands: Array<[number, string]> = [
      [0.0, '#c6b3a1'],
      [0.06, '#e2cdb7'],
      [0.12, '#d8aa82'],
      [0.18, '#e8d7c3'],
      [0.24, '#e6e0d6'],
      [0.31, '#eae5dc'],
      [0.38, '#d9cfc0'],
      [0.42, '#c09c76'],
      [0.47, '#b48f69'],
      [0.52, '#c9ab88'],
      [0.58, '#a48d72'],
      [0.64, '#92806d'],
      [0.7, '#b5a28e'],
      [0.76, '#9c8b79'],
      [0.82, '#7b7876'],
      [0.89, '#53626e'],
      [0.95, '#314250'],
      [1.0, '#1f2d38'],
    ];
    const jGrad = ctx.createLinearGradient(0, 0, 0, H);
    jupBands.forEach(([stop, col]) => jGrad.addColorStop(stop, col));
    ctx.fillStyle = jGrad;
    ctx.fillRect(0, 0, W, H);

    // Seamless wavy zonal cloud streaks & fine silky filaments across the full 360° width
    const drawJupWave = (
      baseY: number,
      amp: number,
      freq: number,
      phase: number,
      lw: number,
      col: string
    ) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = 0; x <= W; x += 8) {
        const t = (x / W) * Math.PI * 2;
        const wy =
          baseY +
          Math.sin(t * freq + phase) * amp +
          Math.sin(t * (freq * 2 + 1) - phase * 1.3) * (amp * 0.42) +
          Math.cos(t * (freq * 4) + phase * 0.7) * (amp * 0.16);
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    };

    // North peach & cream delicate filaments
    drawJupWave(36, 4.5, 3, 0.4, 8, 'rgba(218, 166, 120, 0.5)');
    drawJupWave(54, 5.5, 4, 1.9, 10, 'rgba(240, 224, 204, 0.55)');
    drawJupWave(76, 4.2, 5, 0.8, 7, 'rgba(196, 148, 110, 0.48)');
    drawJupWave(98, 3.8, 6, 2.4, 9, 'rgba(242, 232, 218, 0.62)');

    // Broad luminous pearlescent-ivory zone wispy striations
    for (let i = 0; i < 16; i++) {
      const y = 114 + i * 5.8;
      drawJupWave(
        y,
        2.4 + hJu(i, 1) * 3.2,
        2 + (i % 4),
        hJu(i, 2) * Math.PI * 2,
        3.5 + hJu(i, 3) * 4.5,
        i % 3 === 0 ? 'rgba(250, 245, 238, 0.42)' : 'rgba(194, 178, 160, 0.24)'
      );
    }

    // Mid-latitude ochre, caramel, taupe & cool slate-blue turbulent shearing bands
    const beltColors = [
      'rgba(182, 134, 88, 0.46)',
      'rgba(136, 112, 86, 0.44)',
      'rgba(226, 214, 198, 0.48)',
      'rgba(108, 120, 126, 0.36)',
      'rgba(198, 158, 116, 0.42)',
      'rgba(122, 104, 88, 0.42)',
    ];
    for (let i = 0; i < 28; i++) {
      const y = 208 + i * 7.2;
      drawJupWave(
        y,
        4.5 + hJu(i, 11) * 7.5,
        3 + (i % 5),
        hJu(i, 12) * Math.PI * 2,
        4 + hJu(i, 13) * 6.5,
        beltColors[i % beltColors.length]
      );
    }

    // Curly swirling festoons & Kelvin-Helmholtz eddies separating the ochre & ivory belts
    for (let i = 0; i < 135; i++) {
      const ex = hJu(i, 21) * W;
      const ey = 216 + hJu(i, 22) * 184;
      const rx = 10 + hJu(i, 23) * 26;
      const ry = 4 + hJu(i, 24) * 11;
      const a0 = hJu(i, 25) * Math.PI * 2;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.scale(1, ry / rx);
      ctx.strokeStyle =
        i % 4 === 0
          ? `rgba(242, 236, 226, ${(0.28 + hJu(i, 26) * 0.28).toFixed(3)})`
          : i % 4 === 1
            ? `rgba(116, 98, 82, ${(0.28 + hJu(i, 26) * 0.24).toFixed(3)})`
            : i % 4 === 2
              ? `rgba(194, 146, 100, ${(0.24 + hJu(i, 26) * 0.22).toFixed(3)})`
              : `rgba(88, 108, 122, ${(0.22 + hJu(i, 26) * 0.22).toFixed(3)})`;
      ctx.lineWidth = 2.0 + hJu(i, 27) * 3.0;
      ctx.beginPath();
      ctx.arc(0, 0, rx, a0, a0 + Math.PI * (0.9 + hJu(i, 28) * 0.85));
      ctx.stroke();
      ctx.restore();
    }

    // Subtle cool blue-grey mottling & dark slate cyclones across the South Polar Region (bottom)
    for (let i = 0; i < 56; i++) {
      const px = hJu(i, 31) * W;
      const py = 408 + hJu(i, 32) * 96;
      const pr = 6 + hJu(i, 33) * 16;
      const g = ctx.createRadialGradient(px, py, 1, px, py, pr);
      if (i % 3 === 0) {
        g.addColorStop(0, 'rgba(30, 48, 64, 0.56)');
        g.addColorStop(0.65, 'rgba(54, 74, 90, 0.26)');
      } else {
        g.addColorStop(0, 'rgba(132, 148, 160, 0.34)');
        g.addColorStop(0.65, 'rgba(84, 102, 114, 0.16)');
      }
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Helper for crisp seamless wrapped ovals & storms
    const drawStormOval = (
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      outerCol: string,
      midCol: string,
      innerCol: string,
      ringCol: string,
      rot = 0
    ) => {
      [cx - W, cx, cx + W].forEach((ox) => {
        if (ox + rx * 2 < 0 || ox - rx * 2 > W) return;
        ctx.save();
        ctx.translate(ox, cy);
        ctx.rotate(rot);
        ctx.scale(1, ry / rx);
        const sg = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx * 1.18);
        sg.addColorStop(0, innerCol);
        sg.addColorStop(0.46, midCol);
        sg.addColorStop(0.78, outerCol);
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(0, 0, rx * 1.18, 0, Math.PI * 2);
        ctx.fill();

        // Delicate spiral ring detail inside the anticyclone
        ctx.strokeStyle = ringCol;
        ctx.lineWidth = Math.max(1.2, rx * 0.065);
        ctx.beginPath();
        ctx.arc(0, 0, rx * 0.56, 0.2, Math.PI * 1.65);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, rx * 0.3, Math.PI * 0.8, Math.PI * 2.25);
        ctx.stroke();
        ctx.restore();
      });
    };

    // Great Red Spot — bold burnt-orange / terracotta-vermilion oval sweeping across upper-right quadrant!
    const grsX = 636;
    const grsY = 178;
    // Pale cream turbulent collar & wake sweeping around the GRS
    [grsX - W, grsX, grsX + W].forEach((ox) => {
      if (ox + 160 < 0 || ox - 160 > W) return;
      ctx.save();
      ctx.translate(ox, grsY);
      ctx.rotate(-0.12);
      ctx.scale(1, 0.62);
      const collar = ctx.createRadialGradient(0, 0, 48, 0, 0, 102);
      collar.addColorStop(0, 'rgba(244, 236, 224, 0.72)');
      collar.addColorStop(0.6, 'rgba(232, 206, 180, 0.42)');
      collar.addColorStop(1, 'rgba(232, 206, 180, 0)');
      ctx.fillStyle = collar;
      ctx.beginPath();
      ctx.arc(0, 0, 102, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    drawStormOval(
      grsX,
      grsY,
      68,
      44,
      'rgba(222, 106, 48, 0.94)',
      'rgba(212, 86, 32, 0.96)',
      'rgba(182, 66, 22, 0.95)',
      'rgba(244, 154, 98, 0.56)',
      -0.12
    );

    // Subtle cool-blue limb/shearing pocket tucked just below-right of the GRS
    const bluG = ctx.createRadialGradient(grsX + 68, grsY + 34, 4, grsX + 68, grsY + 34, 46);
    bluG.addColorStop(0, 'rgba(92, 134, 156, 0.42)');
    bluG.addColorStop(1, 'rgba(92, 134, 156, 0)');
    ctx.fillStyle = bluG;
    ctx.beginPath();
    ctx.arc(grsX + 68, grsY + 34, 46, 0, Math.PI * 2);
    ctx.fill();

    // Large luminous white oval anticyclone (prominent in lower-mid right of Juno photo)
    drawStormOval(
      534,
      292,
      28,
      26,
      'rgba(176, 168, 158, 0.72)',
      'rgba(222, 222, 218, 0.92)',
      'rgba(244, 244, 240, 0.96)',
      'rgba(164, 158, 148, 0.48)'
    );
    // Small pale oval further right
    drawStormOval(
      628,
      322,
      16,
      16,
      'rgba(148, 142, 134, 0.58)',
      'rgba(206, 206, 202, 0.8)',
      'rgba(232, 232, 226, 0.88)',
      'rgba(142, 136, 128, 0.35)'
    );
    // Crisp ivory oval ringed in tawny-brown along the upper-left ochre belt
    drawStormOval(
      408,
      218,
      22,
      14,
      'rgba(146, 108, 76, 0.76)',
      'rgba(226, 210, 194, 0.92)',
      'rgba(246, 236, 226, 0.95)',
      'rgba(168, 126, 88, 0.42)'
    );
    // Soft brownish-olive oval near top-center belt
    drawStormOval(
      526,
      218,
      28,
      14,
      'rgba(138, 120, 92, 0.6)',
      'rgba(118, 108, 86, 0.72)',
      'rgba(102, 96, 78, 0.68)',
      'rgba(182, 162, 134, 0.3)'
    );
    // Small bright orange-red "eye" storm in the mid-left ochre belt
    drawStormOval(
      422,
      252,
      9,
      9,
      'rgba(228, 198, 166, 0.72)',
      'rgba(218, 104, 42, 0.94)',
      'rgba(192, 48, 18, 0.98)',
      'rgba(244, 178, 122, 0.45)'
    );
    // Lower creamy-tan oval + extra pearls on far side for seamless rotation
    drawStormOval(
      432,
      362,
      16,
      12,
      'rgba(148, 128, 114, 0.62)',
      'rgba(216, 202, 188, 0.85)',
      'rgba(232, 218, 204, 0.9)',
      'rgba(136, 114, 96, 0.36)'
    );
    drawStormOval(
      148,
      288,
      22,
      18,
      'rgba(162, 152, 140, 0.64)',
      'rgba(224, 222, 216, 0.86)',
      'rgba(240, 238, 232, 0.9)',
      'rgba(154, 142, 128, 0.4)'
    );
    drawStormOval(
      878,
      218,
      20,
      13,
      'rgba(152, 112, 78, 0.66)',
      'rgba(224, 208, 190, 0.88)',
      'rgba(242, 232, 220, 0.92)',
      'rgba(168, 128, 90, 0.38)'
    );
  } else {
    ctx.strokeStyle = p.crack;
    ctx.lineWidth = theme === 'forb' ? 3 : 2;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      const sy = (i * 31) % 512;
      ctx.moveTo(0, sy);
      for (let x = 64; x <= 512; x += 64) {
        ctx.lineTo(x, sy + Math.sin(x * 0.03 + i) * 18);
      }
      ctx.stroke();
    }
  }

  // Grit & pebbles (keep gas giants Saturn & Jupiter silky smooth like real Cassini/Juno cloud tops!)
  if (theme !== 'saturn' && theme !== 'jupiter') {
    for (let i = 0; i < 3200; i++) {
      const x = (i * 73) % 512;
      const y = (i * 139) % 512;
      ctx.fillStyle = i % 3 === 0 ? p.gritLight : p.gritDark;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const rep =
    theme === 'mars' ||
    theme === 'pluton' ||
    theme === 'venus' ||
    theme === 'saturn' ||
    theme === 'jupiter'
      ? 1
      : theme === 'europe'
        ? 2
        : 14;
  tex.repeat.set(rep, rep);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createDetailedEarthTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const ocean = ctx.createLinearGradient(0, 0, 0, 1024);
  ocean.addColorStop(0, '#072247');
  ocean.addColorStop(0.28, '#0c3f7a');
  ocean.addColorStop(0.5, '#1261a8');
  ocean.addColorStop(0.72, '#0c3f7a');
  ocean.addColorStop(1, '#061f42');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 2048, 1024);

  // Oceanic bathymetry currents & abyssal plains
  for (let i = 0; i < 42; i++) {
    const cx = (i * 197 + 43) % 2048;
    const cy = 140 + ((i * 109) % 740);
    const rx = 95 + (i % 4) * 45;
    const ry = 28 + (i % 3) * 16;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(6, 26, 56, 0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const drawPoly = (pts: [number, number][], fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x * 2, y * 2) : ctx.lineTo(x * 2, y * 2)));
    ctx.closePath();
    ctx.fill();
  };

  // Shallow turquoise coastal shelves
  const shelves: [number, number][][] = [
    [[118, 70], [212, 54], [308, 74], [295, 134], [270, 182], [238, 214], [198, 188], [162, 148], [118, 114]],
    [[265, 228], [340, 224], [390, 272], [356, 350], [312, 428], [288, 394], [270, 294]],
    [[460, 182], [548, 152], [628, 196], [612, 298], [562, 372], [522, 292], [468, 240]],
    [[570, 136], [648, 58], [824, 46], [958, 72], [902, 138], [834, 202], [770, 252], [690, 208], [608, 196]],
    [[802, 318], [896, 292], [930, 350], [868, 374], [808, 358]],
  ];
  shelves.forEach((pts) => drawPoly(pts, 'rgba(34, 211, 238, 0.22)'));

  // Continents mapped accurately to equirectangular UV
  drawPoly([[120, 72], [210, 58], [305, 76], [292, 130], [268, 178], [238, 212], [202, 186], [166, 146], [122, 114]], '#34693a');
  drawPoly([[332, 34], [412, 28], [428, 70], [362, 86]], '#e2e8f0');
  drawPoly([[268, 232], [336, 228], [384, 272], [352, 348], [312, 424], [292, 392], [274, 296]], '#2b6134');
  drawPoly([[472, 148], [502, 92], [568, 66], [588, 128], [534, 152], [484, 154]], '#3d6e40');
  drawPoly([[462, 186], [546, 156], [622, 198], [608, 296], [562, 368], [526, 290], [472, 238]], '#3f6e3a');
  drawPoly([[572, 140], [648, 62], [820, 50], [952, 76], [898, 134], [830, 198], [768, 248], [692, 206], [612, 194]], '#38693c');
  drawPoly([[806, 322], [892, 296], [924, 346], [866, 368], [812, 354]], '#4d703e');

  // Carve inland Mediterranean & Red Sea hints
  drawPoly([[488, 151], [542, 146], [586, 154], [582, 166], [526, 166], [486, 158]], '#0f4c8d');
  drawPoly([[596, 178], [618, 212], [625, 209], [603, 174]], '#0f4c8d');

  // Deserts (Sahara, Arabia, Gobi, Outback)
  const deserts: [number, number, number, number, number][] = [
    [1072, 376, 118, 46, 0.08],
    [1270, 384, 62, 34, -0.1],
    [1540, 260, 88, 26, -0.05],
    [1736, 668, 62, 30, 0],
  ];
  deserts.forEach(([x, y, rx, ry, rot]) => {
    const g = ctx.createRadialGradient(x, y, 6, x, y, rx);
    g.addColorStop(0, 'rgba(218, 176, 102, 0.88)');
    g.addColorStop(1, 'rgba(218, 176, 102, 0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // High mountain snow streaks (Andes, Rockies, Alps, Himalayas)
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.52)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  [
    [320, 170, 420, 330],
    [590, 520, 620, 820],
    [1020, 232, 1085, 242],
    [1440, 290, 1590, 300],
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  // Crisp polar caps
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 2048, 38);
  ctx.fillRect(0, 976, 2048, 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCloudLayerTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  for (let i = 0; i < 48; i++) {
    const x = (i * 89 + 20) % 512;
    const y = 26 + ((i * 53) % 204);
    const rx = 22 + (i % 4) * 14;
    const ry = 7 + (i % 3) * 4;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, 'rgba(255,255,255,0.62)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSpeechBubbleTexture(
  text: string,
  bg = '#ffffff',
  border = '#0f172a',
  textColor = '#0f172a'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 140;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 140);

  // Rounded speech box + pointer tail (compatible across all Chrome/Firefox/Edge versions)
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 6;
  const rx = 14;
  const ry = 10;
  const rw = 484;
  const rh = 96;
  const rad = 22;
  ctx.beginPath();
  ctx.moveTo(rx + rad, ry);
  ctx.lineTo(rx + rw - rad, ry);
  ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rad);
  ctx.lineTo(rx + rw, ry + rh - rad);
  ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rad, ry + rh);
  ctx.lineTo(rx + rad, ry + rh);
  ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rad);
  ctx.lineTo(rx, ry + rad);
  ctx.quadraticCurveTo(rx, ry, rx + rad, ry);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(236, 104);
  ctx.lineTo(256, 134);
  ctx.lineTo(276, 104);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.slice(0, 34), 256, 58);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createScrollingRingBannerTexture(phrase: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 2048, 128);

  ctx.fillStyle = 'rgba(253, 230, 138, 0.18)';
  ctx.fillRect(0, 16, 2048, 96);

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  const repeated = phrase.repeat(5);
  ctx.fillText(repeated, 24, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

export function buildRealisticRocket3D(options: {
  variant?: 'orbital' | 'lunar';
  track?: (d: { dispose(): void }) => void;
}): {
  group: THREE.Group;
  stage1: THREE.Group;
  stage2: THREE.Group;
  flames1: THREE.Mesh[];
  flames2: THREE.Mesh;
  vaporCone: THREE.Mesh;
  hitMesh: THREE.Mesh;
  noseTip: THREE.Mesh;
} {
  const track = options.track ?? (() => {});
  const group = new THREE.Group();
  const stage1 = new THREE.Group();
  const stage2 = new THREE.Group();

  // High-resolution procedural aerospace fuselage panel texture (rivets, roll-pattern, LOX frost, soot)
  const hullCanvas = document.createElement('canvas');
  hullCanvas.width = 512;
  hullCanvas.height = 1024;
  const hctx = hullCanvas.getContext('2d')!;
  hctx.fillStyle = '#f1f5f9';
  hctx.fillRect(0, 0, 512, 1024);

  // Subtle vertical aluminum-lithium panel stringers & rivets
  hctx.strokeStyle = 'rgba(100, 116, 139, 0.24)';
  hctx.lineWidth = 1.6;
  for (let x = 0; x < 512; x += 32) {
    hctx.beginPath();
    hctx.moveTo(x, 0);
    hctx.lineTo(x, 1024);
    hctx.stroke();
  }
  // Circumferential friction-stir weld rings + rivet rows
  for (let y = 0; y < 1024; y += 64) {
    hctx.fillStyle = y % 128 === 0 ? 'rgba(51, 65, 85, 0.28)' : 'rgba(148, 163, 184, 0.16)';
    hctx.fillRect(0, y, 512, 4);
    hctx.fillStyle = 'rgba(71, 85, 105, 0.34)';
    for (let x = 8; x < 512; x += 16) {
      hctx.fillRect(x, y + 7, 2, 2);
      hctx.fillRect(x, y - 5, 2, 2);
    }
  }
  // Cryogenic white frost band over LOX tank region
  const frostGrad = hctx.createLinearGradient(0, 320, 0, 620);
  frostGrad.addColorStop(0, 'rgba(224, 242, 254, 0)');
  frostGrad.addColorStop(0.45, 'rgba(224, 242, 254, 0.65)');
  frostGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
  hctx.fillStyle = frostGrad;
  hctx.fillRect(0, 320, 512, 300);

  // Subtle thermal scorch & kerolox soot streaking near booster aft skirt
  const sootGrad = hctx.createLinearGradient(0, 660, 0, 1024);
  sootGrad.addColorStop(0, 'rgba(30, 41, 59, 0)');
  sootGrad.addColorStop(0.7, 'rgba(30, 41, 59, 0.18)');
  sootGrad.addColorStop(1, 'rgba(15, 23, 42, 0.42)');
  hctx.fillStyle = sootGrad;
  hctx.fillRect(0, 660, 512, 364);
  for (let i = 0; i < 18; i++) {
    const sx = (i * 53 + 11) % 512;
    const sg = hctx.createLinearGradient(sx, 740, sx, 1024);
    sg.addColorStop(0, 'rgba(15, 23, 42, 0)');
    sg.addColorStop(1, 'rgba(15, 23, 42, 0.28)');
    hctx.fillStyle = sg;
    hctx.fillRect(sx, 740, 6 + (i % 7), 284);
  }

  // Classic aerospace optical tracking checkerboard roll-pattern collar
  const cbY = 82;
  for (let cx = 0; cx < 512; cx += 64) {
    hctx.fillStyle = (cx / 64) % 2 === 0 ? '#0f172a' : '#f8fafc';
    hctx.fillRect(cx, cbY, 64, 26);
    hctx.fillStyle = (cx / 64) % 2 === 0 ? '#f8fafc' : '#0f172a';
    hctx.fillRect(cx, cbY + 26, 64, 26);
  }

  // Crisp mission stripe, emblem bar & serial markings
  hctx.fillStyle = options.variant === 'lunar' ? '#d97706' : '#0284c7';
  hctx.fillRect(0, 196, 512, 22);
  hctx.fillStyle = '#dc2626';
  hctx.fillRect(0, 224, 512, 6);
  // Subtle flag badge
  hctx.fillStyle = '#1d4ed8';
  hctx.fillRect(220, 258, 24, 34);
  hctx.fillStyle = '#f8fafc';
  hctx.fillRect(244, 258, 24, 34);
  hctx.fillStyle = '#dc2626';
  hctx.fillRect(268, 258, 24, 34);
  hctx.fillStyle = '#0f172a';
  hctx.font = 'bold 34px monospace';
  hctx.textAlign = 'center';
  hctx.fillText(options.variant === 'lunar' ? 'TQ-9 · LUNAR' : 'TQ-9 · HEAVY', 256, 360);
  // Technical stencil warning ticks
  hctx.fillStyle = '#b45309';
  for (let x = 28; x < 512; x += 128) {
    hctx.fillRect(x, 608, 16, 10);
    hctx.fillRect(x + 20, 610, 6, 6);
  }
  const hullTex = new THREE.CanvasTexture(hullCanvas);
  hullTex.colorSpace = THREE.SRGBColorSpace;
  track(hullTex);

  const whiteHullMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    map: hullTex,
    roughness: 0.3,
    metalness: 0.32,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.72,
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.28,
    metalness: 0.88,
  });
  const pipeFrostMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.55,
    metalness: 0.18,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: options.variant === 'lunar' ? 0xf59e0b : 0x0284c7,
    roughness: 0.3,
    metalness: 0.38,
  });
  const nozzleMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.24,
    metalness: 0.92,
  });
  const gridFinMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.34,
    metalness: 0.88,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.52,
    roughness: 0.08,
    metalness: 0.85,
  });
  const innerCoreFlameMat = new THREE.MeshBasicMaterial({
    color: 0xfffbeb,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  [whiteHullMat, carbonMat, titaniumMat, pipeFrostMat, accentMat, nozzleMat, gridFinMat, glassMat, innerCoreFlameMat].forEach(track);

  // Stage 1 Booster Body (y = 0 to 4.2) with engine octaweb skirt & thrust puck
  const s1Geo = new THREE.CylinderGeometry(0.58, 0.61, 3.85, 36);
  const skirtGeo = new THREE.CylinderGeometry(0.61, 0.69, 0.56, 28);
  const skirtFlangeGeo = new THREE.TorusGeometry(0.66, 0.045, 8, 28);
  const racewayGeo = new THREE.BoxGeometry(0.11, 3.7, 0.14);
  const downcomerGeo = new THREE.CylinderGeometry(0.05, 0.05, 3.45, 10);
  const clampBandGeo = new THREE.TorusGeometry(0.605, 0.025, 6, 32);
  [s1Geo, skirtGeo, skirtFlangeGeo, racewayGeo, downcomerGeo, clampBandGeo].forEach(track);

  const s1Mesh = new THREE.Mesh(s1Geo, whiteHullMat);
  s1Mesh.position.y = 2.18;
  s1Mesh.castShadow = true;
  stage1.add(s1Mesh);

  const skirtMesh = new THREE.Mesh(skirtGeo, carbonMat);
  skirtMesh.position.y = 0.42;
  stage1.add(skirtMesh);

  const skirtFlange = new THREE.Mesh(skirtFlangeGeo, titaniumMat);
  skirtFlange.rotation.x = Math.PI / 2;
  skirtFlange.position.y = 0.16;
  stage1.add(skirtFlange);

  // Structural clamping rings securing raceways & external feedlines
  [1.1, 2.25, 3.35].forEach((cy) => {
    const band = new THREE.Mesh(clampBandGeo, titaniumMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = cy;
    stage1.add(band);
  });

  // Dual avionics raceway conduits running vertically along fuselage
  [-0.59, 0.59].forEach((rx) => {
    const rw = new THREE.Mesh(racewayGeo, carbonMat);
    rw.position.set(rx, 2.25, 0);
    stage1.add(rw);
  });

  // External frosted LOX downcomer feedlines (+Z & -Z)
  [-0.62, 0.62].forEach((rz) => {
    const pipe = new THREE.Mesh(downcomerGeo, pipeFrostMat);
    pipe.position.set(0, 2.15, rz);
    stage1.add(pipe);
  });

  // Interstage carbon collar + beveled flange + ullage louvers + 4 RCS thruster pods
  const interGeo = new THREE.CylinderGeometry(0.59, 0.59, 0.62, 32);
  const interRimGeo = new THREE.TorusGeometry(0.595, 0.032, 8, 32);
  const rcsPodGeo = new THREE.BoxGeometry(0.11, 0.18, 0.09);
  const louverGeo = new THREE.BoxGeometry(0.24, 0.05, 0.04);
  [interGeo, interRimGeo, rcsPodGeo, louverGeo].forEach(track);
  const interMesh = new THREE.Mesh(interGeo, carbonMat);
  interMesh.position.y = 4.12;
  stage1.add(interMesh);
  [3.82, 4.42].forEach((ry) => {
    const rim = new THREE.Mesh(interRimGeo, titaniumMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = ry;
    stage1.add(rim);
  });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const pod = new THREE.Mesh(rcsPodGeo, titaniumMat);
    pod.position.set(Math.cos(a) * 0.62, 4.16, Math.sin(a) * 0.62);
    pod.rotation.y = -a + Math.PI / 2;
    stage1.add(pod);
    const lv = new THREE.Mesh(louverGeo, gridFinMat);
    lv.position.set(Math.cos(a + Math.PI / 4) * 0.59, 4.1, Math.sin(a + Math.PI / 4) * 0.59);
    lv.rotation.y = -(a + Math.PI / 4) + Math.PI / 2;
    stage1.add(lv);
  }

  // 4 Framed Titanium Hypersonic Lattice Grid Fins (outer frame + waffle crossbars + actuator)
  const finOuterTopGeo = new THREE.BoxGeometry(0.36, 0.04, 0.075);
  const finOuterSideGeo = new THREE.BoxGeometry(0.04, 0.28, 0.075);
  const finBarVGeo = new THREE.BoxGeometry(0.018, 0.24, 0.068);
  const finBarHGeo = new THREE.BoxGeometry(0.32, 0.018, 0.068);
  const finActuatorGeo = new THREE.CylinderGeometry(0.055, 0.068, 0.14, 10);
  [finOuterTopGeo, finOuterSideGeo, finBarVGeo, finBarHGeo, finActuatorGeo].forEach(track);

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const finGrp = new THREE.Group();
    finGrp.position.set(Math.cos(a) * 0.68, 3.84, Math.sin(a) * 0.68);
    finGrp.rotation.y = -a;
    const act = new THREE.Mesh(finActuatorGeo, carbonMat);
    act.rotation.z = Math.PI / 2;
    act.position.x = -0.06;
    const grid = new THREE.Group();
    grid.position.x = 0.16;
    grid.rotation.x = 0.12;
    const fTop = new THREE.Mesh(finOuterTopGeo, gridFinMat); fTop.position.y = 0.12;
    const fBot = new THREE.Mesh(finOuterTopGeo, gridFinMat); fBot.position.y = -0.12;
    const fL = new THREE.Mesh(finOuterSideGeo, gridFinMat); fL.position.x = -0.16;
    const fR = new THREE.Mesh(finOuterSideGeo, gridFinMat); fR.position.x = 0.16;
    grid.add(fTop, fBot, fL, fR);
    [-0.08, 0, 0.08].forEach((vx) => {
      const vb = new THREE.Mesh(finBarVGeo, titaniumMat);
      vb.position.x = vx;
      grid.add(vb);
    });
    [-0.04, 0.04].forEach((hy) => {
      const hb = new THREE.Mesh(finBarHGeo, titaniumMat);
      hb.position.y = hy;
      grid.add(hb);
    });
    finGrp.add(act, grid);
    stage1.add(finGrp);
  }

  // 4 Sculpted Aerodynamic Folded Landing Legs around aft skirt with hinge collars
  const legGeo = new THREE.BoxGeometry(0.14, 1.54, 0.56);
  const legHingeGeo = new THREE.BoxGeometry(0.22, 0.14, 0.34);
  track(legGeo);
  track(legHingeGeo);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const leg = new THREE.Mesh(legGeo, carbonMat);
    leg.position.set(Math.cos(a) * 0.66, 0.85, Math.sin(a) * 0.66);
    leg.rotation.y = -a;
    leg.castShadow = true;
    const hinge = new THREE.Mesh(legHingeGeo, titaniumMat);
    hinge.position.set(Math.cos(a) * 0.65, 1.62, Math.sin(a) * 0.65);
    hinge.rotation.y = -a;
    stage1.add(leg, hinge);
  }

  // Engine Bells + Turbopump Gas-Generator Stubs + Gimbal Actuators + Layered Thruster Plumes
  const bellGeo = new THREE.CylinderGeometry(0.12, 0.22, 0.46, 20);
  const bellRimGeo = new THREE.TorusGeometry(0.215, 0.018, 6, 20);
  const pumpStubGeo = new THREE.CylinderGeometry(0.032, 0.042, 0.26, 8);
  const actuatorGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.32, 6);
  const flameGeo = new THREE.ConeGeometry(0.26, 2.25, 18);
  const flameCoreGeo = new THREE.ConeGeometry(0.13, 1.35, 12);
  [bellGeo, bellRimGeo, pumpStubGeo, actuatorGeo, flameGeo, flameCoreGeo].forEach(track);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xffa726,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  track(flameMat);

  const flames1: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const bx = Math.cos(a) * 0.26;
    const bz = Math.sin(a) * 0.26;
    const bell = new THREE.Mesh(bellGeo, nozzleMat);
    bell.position.set(bx, 0.14, bz);
    const bellRim = new THREE.Mesh(bellRimGeo, titaniumMat);
    bellRim.rotation.x = Math.PI / 2;
    bellRim.position.set(bx, -0.08, bz);
    const stub = new THREE.Mesh(pumpStubGeo, carbonMat);
    stub.position.set(bx * 1.48, 0.08, bz * 1.48);
    const act = new THREE.Mesh(actuatorGeo, titaniumMat);
    act.position.set(bx * 1.18, 0.26, bz * 1.18);
    act.rotation.z = Math.cos(a) * -0.35;
    act.rotation.x = Math.sin(a) * 0.35;
    stage1.add(bell, bellRim, stub, act);

    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.rotation.x = Math.PI;
    flame.position.set(bx, -1.08, bz);
    const flameCore = new THREE.Mesh(flameCoreGeo, innerCoreFlameMat);
    flameCore.position.y = -0.35;
    flame.add(flameCore);
    stage1.add(flame);
    flames1.push(flame);
  }

  // Twin Strap-On Cryogenic Side Boosters with diagonal sway braces, feedlines & retro-motors
  if (options.variant !== 'lunar') {
    const bBodyGeo = new THREE.CylinderGeometry(0.26, 0.28, 3.05, 22);
    const bConeGeo = new THREE.ConeGeometry(0.26, 0.72, 22);
    const bConeTipGeo = new THREE.SphereGeometry(0.055, 10, 8);
    const bBandGeo = new THREE.TorusGeometry(0.268, 0.022, 6, 22);
    const bStrutGeo = new THREE.BoxGeometry(0.36, 0.09, 0.13);
    const bDiagGeo = new THREE.BoxGeometry(0.42, 0.05, 0.07);
    const bBellGeo = new THREE.CylinderGeometry(0.1, 0.19, 0.36, 16);
    const bPipeGeo = new THREE.CylinderGeometry(0.028, 0.028, 2.7, 8);
    const bRetroGeo = new THREE.BoxGeometry(0.09, 0.28, 0.09);
    const bFlameGeo = new THREE.ConeGeometry(0.2, 1.95, 14);
    [bBodyGeo, bConeGeo, bConeTipGeo, bBandGeo, bStrutGeo, bDiagGeo, bBellGeo, bPipeGeo, bRetroGeo, bFlameGeo].forEach(track);

    [-0.92, 0.92].forEach((bx) => {
      const sign = bx > 0 ? -1 : 1;
      const bGroup = new THREE.Group();
      bGroup.position.set(bx, 0, 0);
      const bBody = new THREE.Mesh(bBodyGeo, whiteHullMat);
      bBody.position.y = 1.68;
      bBody.castShadow = true;
      const bCone = new THREE.Mesh(bConeGeo, accentMat);
      bCone.position.y = 3.56;
      const bConeTip = new THREE.Mesh(bConeTipGeo, pipeFrostMat);
      bConeTip.position.y = 3.92;
      const bBell = new THREE.Mesh(bBellGeo, nozzleMat);
      bBell.position.y = 0.08;
      [0.85, 2.55].forEach((by) => {
        const bb = new THREE.Mesh(bBandGeo, carbonMat);
        bb.rotation.x = Math.PI / 2;
        bb.position.y = by;
        bGroup.add(bb);
      });
      const bPipe = new THREE.Mesh(bPipeGeo, pipeFrostMat);
      bPipe.position.set(0, 1.72, 0.27);
      const bRetroTop = new THREE.Mesh(bRetroGeo, carbonMat);
      bRetroTop.position.set(-sign * 0.24, 3.05, 0);
      const bRetroBot = new THREE.Mesh(bRetroGeo, carbonMat);
      bRetroBot.position.set(-sign * 0.26, 0.42, 0);
      const strutTop = new THREE.Mesh(bStrutGeo, carbonMat);
      strutTop.position.set(sign * 0.26, 2.75, 0);
      const strutBot = new THREE.Mesh(bStrutGeo, carbonMat);
      strutBot.position.set(sign * 0.26, 0.65, 0);
      const diagBrace = new THREE.Mesh(bDiagGeo, titaniumMat);
      diagBrace.position.set(sign * 0.25, 2.48, 0);
      diagBrace.rotation.z = sign * 0.58;
      const bFlame = new THREE.Mesh(bFlameGeo, flameMat);
      bFlame.rotation.x = Math.PI;
      bFlame.position.set(0, -0.95, 0);
      bGroup.add(bBody, bCone, bConeTip, bBell, bPipe, bRetroTop, bRetroBot, strutTop, strutBot, diagBrace, bFlame);
      stage1.add(bGroup);
      flames1.push(bFlame);
    });
  }

  // Stage 2 Core + Smooth Curved Ogive Payload Fairing with clamshell seam & acoustic vents
  const s2Geo = new THREE.CylinderGeometry(0.55, 0.57, 1.48, 32);
  const stripeGeo = new THREE.CylinderGeometry(0.565, 0.565, 0.22, 32);
  const ogivePoints: THREE.Vector2[] = [
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.61, 0.16),
    new THREE.Vector2(0.62, 0.58),
    new THREE.Vector2(0.58, 0.96),
    new THREE.Vector2(0.49, 1.28),
    new THREE.Vector2(0.32, 1.54),
    new THREE.Vector2(0.11, 1.72),
    new THREE.Vector2(0.0, 1.76),
  ];
  const fairingGeo = new THREE.LatheGeometry(ogivePoints, 36);
  const fairingSeamGeo = new THREE.BoxGeometry(0.025, 1.18, 1.26);
  const fairVentGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.04, 10);
  const tipGeo = new THREE.SphereGeometry(0.095, 14, 12);
  const winBezelGeo = new THREE.TorusGeometry(0.155, 0.028, 8, 18);
  const winGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.09, 16);
  const qdPanelGeo = new THREE.BoxGeometry(0.16, 0.28, 0.06);
  const vacBellGeo = new THREE.CylinderGeometry(0.16, 0.34, 0.52, 22);
  const vacBellRimGeo = new THREE.TorusGeometry(0.34, 0.02, 8, 22);
  const vacFlameGeo = new THREE.ConeGeometry(0.34, 2.35, 18);
  const vaporGeo = new THREE.ConeGeometry(1.62, 1.45, 28, 1, true);
  [s2Geo, stripeGeo, fairingGeo, fairingSeamGeo, fairVentGeo, tipGeo, winBezelGeo, winGeo, qdPanelGeo, vacBellGeo, vacBellRimGeo, vacFlameGeo, vaporGeo].forEach(track);

  const s2Body = new THREE.Mesh(s2Geo, whiteHullMat);
  s2Body.position.y = 0.78;
  s2Body.castShadow = true;
  stage2.add(s2Body);

  const stripe = new THREE.Mesh(stripeGeo, accentMat);
  stripe.position.y = 1.22;
  stage2.add(stripe);

  const fairing = new THREE.Mesh(fairingGeo, whiteHullMat);
  fairing.position.y = 1.48;
  fairing.castShadow = true;
  stage2.add(fairing);

  const seamLine = new THREE.Mesh(fairingSeamGeo, carbonMat);
  seamLine.position.y = 2.02;
  stage2.add(seamLine);

  [-0.59, 0.59].forEach((vx) => {
    const fVent = new THREE.Mesh(fairVentGeo, titaniumMat);
    fVent.rotation.z = Math.PI / 2;
    fVent.position.set(vx, 1.98, 0.12);
    stage2.add(fVent);
  });

  const qdPanel = new THREE.Mesh(qdPanelGeo, carbonMat);
  qdPanel.position.set(-0.56, 0.65, 0.08);
  stage2.add(qdPanel);

  const tip = new THREE.Mesh(tipGeo, accentMat);
  tip.position.y = 3.22;
  stage2.add(tip);

  const winBezel = new THREE.Mesh(winBezelGeo, titaniumMat);
  winBezel.position.set(0, 0.88, 0.575);
  stage2.add(winBezel);

  const porthole = new THREE.Mesh(winGeo, glassMat);
  porthole.rotation.x = Math.PI / 2;
  porthole.position.set(0, 0.88, 0.54);
  stage2.add(porthole);

  const vacBell = new THREE.Mesh(vacBellGeo, nozzleMat);
  vacBell.position.y = -0.14;
  const vacRim = new THREE.Mesh(vacBellRimGeo, titaniumMat);
  vacRim.rotation.x = Math.PI / 2;
  vacRim.position.y = -0.4;
  stage2.add(vacBell, vacRim);

  const vacFlameMat = new THREE.MeshBasicMaterial({
    color: 0xa78bfa,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  track(vacFlameMat);
  const flames2 = new THREE.Mesh(vacFlameGeo, vacFlameMat);
  flames2.rotation.x = Math.PI;
  flames2.position.y = -1.35;
  stage2.add(flames2);

  // Max-Q Prandtl-Glauert vapor cone around fairing
  const vaporMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  track(vaporMat);
  const vaporCone = new THREE.Mesh(vaporGeo, vaporMat);
  vaporCone.position.y = 2.05;
  stage2.add(vaporCone);

  stage2.position.y = 4.35;
  group.add(stage1);
  group.add(stage2);

  // Invisible hit proxy box for easy raycasting on planetary maps
  const hitGeo = new THREE.BoxGeometry(2.8, 8.5, 2.8);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  track(hitGeo);
  track(hitMat);
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.position.y = 4.2;
  group.add(hitMesh);

  return { group, stage1, stage2, flames1, flames2, vaporCone, hitMesh, noseTip: tip };
}

export function buildSpaceStation3D(
  track: (d: { dispose(): void }) => void
): { group: THREE.Group; solarArrays: THREE.Group } {
  const group = new THREE.Group();

  // High-detail photovoltaic solar-cell array CanvasTexture (wafer cells, copper busbars, silver rails)
  const sc = document.createElement('canvas');
  sc.width = 512;
  sc.height = 1024;
  const sctx = sc.getContext('2d')!;
  sctx.fillStyle = '#071c44';
  sctx.fillRect(0, 0, 512, 1024);
  for (let y = 0; y < 1024; y += 32) {
    for (let x = 0; x < 512; x += 32) {
      const shade = ((x * 7 + y * 13) % 5) * 4;
      sctx.fillStyle = `rgb(${8 + shade}, ${34 + shade}, ${86 + shade * 2})`;
      sctx.fillRect(x + 2, y + 2, 28, 28);
      // Fine silicon finger lines
      sctx.fillStyle = 'rgba(148, 197, 255, 0.16)';
      sctx.fillRect(x + 2, y + 10, 28, 1);
      sctx.fillRect(x + 2, y + 20, 28, 1);
    }
  }
  // Copper central spreader mast & silver busbar interconnects
  sctx.fillStyle = '#9a6b35';
  sctx.fillRect(246, 0, 20, 1024);
  sctx.fillStyle = '#d97706';
  sctx.fillRect(253, 0, 6, 1024);
  sctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
  sctx.lineWidth = 4;
  for (let y = 128; y < 1024; y += 128) {
    sctx.beginPath();
    sctx.moveTo(0, y);
    sctx.lineTo(512, y);
    sctx.stroke();
  }
  sctx.strokeStyle = '#cbd5e1';
  sctx.lineWidth = 8;
  sctx.strokeRect(4, 4, 504, 1016);
  const solarTex = new THREE.CanvasTexture(sc);
  solarTex.colorSpace = THREE.SRGBColorSpace;
  track(solarTex);

  // Procedural Whipple-shield micrometeoroid hull plating texture
  const stHullCan = document.createElement('canvas');
  stHullCan.width = 512;
  stHullCan.height = 512;
  const stCtx = stHullCan.getContext('2d')!;
  stCtx.fillStyle = '#e8edf3';
  stCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      const tint = ((x * 3 + y * 5) % 4) * 5;
      stCtx.fillStyle = `rgb(${224 + tint}, ${229 + tint}, ${236 + tint})`;
      stCtx.fillRect(x + 2, y + 2, 60, 60);
      stCtx.strokeStyle = 'rgba(71, 85, 105, 0.32)';
      stCtx.lineWidth = 2;
      stCtx.strokeRect(x + 1, y + 1, 62, 62);
      stCtx.fillStyle = 'rgba(71, 85, 105, 0.4)';
      stCtx.fillRect(x + 6, y + 6, 3, 3);
      stCtx.fillRect(x + 55, y + 6, 3, 3);
      stCtx.fillRect(x + 6, y + 55, 3, 3);
      stCtx.fillRect(x + 55, y + 55, 3, 3);
    }
  }
  const stHullTex = new THREE.CanvasTexture(stHullCan);
  stHullTex.colorSpace = THREE.SRGBColorSpace;
  stHullTex.wrapS = stHullTex.wrapT = THREE.RepeatWrapping;
  stHullTex.repeat.set(2, 2);
  track(stHullTex);

  // White accordion thermal radiator texture
  const radCan = document.createElement('canvas');
  radCan.width = 256;
  radCan.height = 512;
  const rctx = radCan.getContext('2d')!;
  rctx.fillStyle = '#f8fafc';
  rctx.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 32) {
    rctx.fillStyle = y % 64 === 0 ? '#e2e8f0' : '#f1f5f9';
    rctx.fillRect(0, y, 256, 16);
    rctx.strokeStyle = '#94a3b8';
    rctx.lineWidth = 2;
    rctx.beginPath();
    rctx.moveTo(0, y);
    rctx.lineTo(256, y);
    rctx.stroke();
  }
  rctx.strokeStyle = '#64748b';
  rctx.lineWidth = 6;
  rctx.strokeRect(3, 3, 250, 506);
  const radTex = new THREE.CanvasTexture(radCan);
  radTex.colorSpace = THREE.SRGBColorSpace;
  track(radTex);

  const hullWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    map: stHullTex,
    roughness: 0.28,
    metalness: 0.58,
  });
  const hullDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.36,
    metalness: 0.85,
  });
  const kaptonGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd49b2a,
    roughness: 0.34,
    metalness: 0.88,
  });
  const radiatorMat = new THREE.MeshStandardMaterial({
    map: radTex,
    roughness: 0.36,
    metalness: 0.25,
    side: THREE.DoubleSide,
  });
  const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const ionBlueMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.86,
  });
  const amberGlowMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const redBeaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const greenBeaconMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const whiteBeaconMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const solarMat = new THREE.MeshStandardMaterial({
    map: solarTex,
    emissive: 0x0b3a6e,
    emissiveIntensity: 0.28,
    roughness: 0.16,
    metalness: 0.72,
  });
  const dockMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.52,
    roughness: 0.28,
    metalness: 0.68,
  });
  const glassDomeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.65,
    roughness: 0.08,
    metalness: 0.4,
  });
  [
    hullWhiteMat, hullDarkMat, kaptonGoldMat, radiatorMat, cyanGlowMat, ionBlueMat, amberGlowMat,
    redBeaconMat, greenBeaconMat, whiteBeaconMat, solarMat, dockMat, glassDomeMat,
  ].forEach(track);

  // 1) Central sculpted aerodynamic titanium-ceramic spine leading straight to +Z docking port
  const coreMainGeo = new THREE.CylinderGeometry(0.72, 0.92, 6.2, 28);
  const coreMidGeo = new THREE.CylinderGeometry(1.12, 1.02, 2.2, 28);
  const coreNodeGeo = new THREE.SphereGeometry(1.15, 28, 20);
  const dockCollarGeo = new THREE.TorusGeometry(0.58, 0.1, 12, 28);
  const bandCollarGeo = new THREE.TorusGeometry(0.95, 0.055, 8, 28);
  [coreMainGeo, coreMidGeo, coreNodeGeo, dockCollarGeo, bandCollarGeo].forEach(track);

  const coreMain = new THREE.Mesh(coreMainGeo, hullWhiteMat);
  coreMain.rotation.x = Math.PI / 2;
  coreMain.position.z = 0.2;
  const coreMid = new THREE.Mesh(coreMidGeo, hullDarkMat);
  coreMid.rotation.x = Math.PI / 2;
  coreMid.position.z = -0.3;
  const nodeSphere = new THREE.Mesh(coreNodeGeo, hullWhiteMat);
  nodeSphere.position.set(0, 0, 1.1);
  group.add(coreMain, coreMid, nodeSphere);

  // Kapton thermal foil bands & ring of glowing portholes around forward node
  [2.15, -1.65].forEach((bz) => {
    const band = new THREE.Mesh(bandCollarGeo, kaptonGoldMat);
    band.position.z = bz;
    band.scale.setScalar(bz > 0 ? 0.88 : 1.06);
    group.add(band);
  });
  const portholeGeo = new THREE.CircleGeometry(0.11, 12);
  track(portholeGeo);
  for (let p = 0; p < 6; p++) {
    const pa = (p / 6) * Math.PI * 2;
    const ph = new THREE.Mesh(portholeGeo, p % 2 === 0 ? cyanGlowMat : amberGlowMat);
    ph.position.set(Math.cos(pa) * 1.14, Math.sin(pa) * 1.14, 1.35);
    ph.lookAt(Math.cos(pa) * 3, Math.sin(pa) * 3, 1.9);
    group.add(ph);
  }

  // Exact docking ring preserved at (0, 0, +3.65) for seamless orbital capture!
  const dockRing = new THREE.Mesh(dockCollarGeo, dockMat);
  dockRing.position.set(0, 0, 3.65);
  group.add(dockRing);

  // Glowing cyan docking collar guide rim & sleek forward collar fairing
  const collarFairing = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.85, 0.75, 24), hullDarkMat);
  collarFairing.rotation.x = Math.PI / 2;
  collarFairing.position.z = 3.25;
  track(collarFairing.geometry);
  group.add(collarFairing);

  // Illuminated panoramic cupola observation dome perched atop the central hub with metallic window mullions
  const cupolaBase = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.9, 0.35, 20), hullDarkMat);
  cupolaBase.position.set(0, 0.95, 1.1);
  const cupolaGlass = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), glassDomeMat);
  cupolaGlass.position.set(0, 1.12, 1.1);
  const cupolaTrim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.045, 8, 28), cyanGlowMat);
  cupolaTrim.rotation.x = Math.PI / 2;
  cupolaTrim.position.set(0, 1.12, 1.1);
  const cupolaCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.08, 12), hullDarkMat);
  cupolaCap.position.set(0, 1.78, 1.1);
  const ribGeo = new THREE.BoxGeometry(0.05, 0.68, 0.05);
  [cupolaBase.geometry, cupolaGlass.geometry, cupolaTrim.geometry, cupolaCap.geometry, ribGeo].forEach(track);
  group.add(cupolaBase, cupolaGlass, cupolaTrim, cupolaCap);
  for (let r = 0; r < 6; r++) {
    const ra = (r / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, hullDarkMat);
    rib.position.set(Math.cos(ra) * 0.54, 1.38, 1.1 + Math.sin(ra) * 0.54);
    rib.rotation.set(Math.sin(ra) * 0.62, 0, -Math.cos(ra) * 0.62);
    group.add(rib);
  }

  // Lower nadir berthing / logistics module & external cargo pallet rack
  const nadirMod = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.54, 1.35, 18), hullWhiteMat);
  nadirMod.position.set(0, -1.55, 1.1);
  const nadirCap = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.22, 18), kaptonGoldMat);
  nadirCap.position.set(0, -2.28, 1.1);
  const cargoPallet = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.26, 0.92), hullDarkMat);
  cargoPallet.position.set(0.85, -1.25, -0.35);
  const cargoBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.42), kaptonGoldMat);
  cargoBox.position.set(0.85, -0.95, -0.35);
  [nadirMod.geometry, nadirCap.geometry, cargoPallet.geometry, cargoBox.geometry].forEach(track);
  group.add(nadirMod, nadirCap, cargoPallet, cargoBox);

  // Articulated Canadarm-style Robotic Arm mounted off starboard forward hub
  const armBase = new THREE.Group();
  armBase.position.set(1.08, 0.38, 1.55);
  const armBoom1 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 1.75, 10), hullWhiteMat);
  armBoom1.position.set(0.65, 0.55, 0.2);
  armBoom1.rotation.z = -0.82;
  const armElbow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), kaptonGoldMat);
  armElbow.position.set(1.3, 1.12, 0.2);
  const armBoom2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.55, 10), hullWhiteMat);
  armBoom2.position.set(1.55, 1.1, 0.9);
  armBoom2.rotation.x = Math.PI / 2 - 0.15;
  armBoom2.rotation.z = -0.25;
  const armHand = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.22, 10), hullDarkMat);
  armHand.position.set(1.75, 1.0, 1.65);
  armHand.rotation.x = Math.PI / 2;
  [armBoom1.geometry, armElbow.geometry, armBoom2.geometry, armHand.geometry].forEach(track);
  armBase.add(armBoom1, armElbow, armBoom2, armHand);
  group.add(armBase);

  // 2) Monumental Concentric Futuristic Artificial-Gravity Habitat Ring
  const habRingGeo = new THREE.TorusGeometry(3.85, 0.48, 18, 56);
  const habInnerRimGeo = new THREE.TorusGeometry(3.38, 0.075, 8, 56);
  const habOuterArmGeo = new THREE.TorusGeometry(4.36, 0.09, 8, 56);
  const habSpokeGeo = new THREE.BoxGeometry(0.42, 0.34, 7.2);
  const podGeo = new THREE.BoxGeometry(1.45, 0.68, 0.88);
  [habRingGeo, habInnerRimGeo, habOuterArmGeo, habSpokeGeo, podGeo].forEach(track);

  const habRing = new THREE.Mesh(habRingGeo, hullWhiteMat);
  habRing.position.z = -0.35;
  const habInnerRim = new THREE.Mesh(habInnerRimGeo, cyanGlowMat);
  habInnerRim.position.z = -0.35;
  const habOuterArmor = new THREE.Mesh(habOuterArmGeo, hullDarkMat);
  habOuterArmor.position.z = -0.35;
  group.add(habRing, habInnerRim, habOuterArmor);

  // 4 Structural sleek radial spokes connecting central hub to the giant ring
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const spoke = new THREE.Mesh(habSpokeGeo, hullDarkMat);
    spoke.rotation.x = Math.PI / 2;
    spoke.rotation.y = a;
    spoke.position.z = -0.35;
    group.add(spoke);
  }

  // 8 Armored observation / lab pods + luminous amber & cyan habitat viewport windows around ring
  const winStripGeo = new THREE.BoxGeometry(0.92, 0.14, 0.96);
  track(winStripGeo);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pod = new THREE.Mesh(podGeo, i % 2 === 0 ? hullDarkMat : hullWhiteMat);
    pod.position.set(Math.cos(a) * 3.85, Math.sin(a) * 3.85, -0.35);
    pod.rotation.z = a;
    const winStrip = new THREE.Mesh(
      winStripGeo,
      i % 2 === 0 ? cyanGlowMat : amberGlowMat
    );
    pod.add(winStrip);
    group.add(pod);
  }

  // 3) Secondary Sleek Aft Plasma Fusion Reactor Core & Glowing Ion Thruster Halo
  const aftHull = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.68, 2.6, 20), hullDarkMat);
  aftHull.rotation.x = Math.PI / 2;
  aftHull.position.z = -3.8;
  const reactorRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.12, 10, 36), cyanGlowMat);
  reactorRing1.position.z = -3.2;
  const reactorRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.1, 10, 36), ionBlueMat);
  reactorRing2.position.z = -4.9;
  const ionGlowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.58, 20), ionBlueMat);
  ionGlowDisc.position.z = -5.12;
  ionGlowDisc.rotation.y = Math.PI;
  [aftHull.geometry, reactorRing1.geometry, reactorRing2.geometry, ionGlowDisc.geometry].forEach(track);
  group.add(aftHull, reactorRing1, reactorRing2, ionGlowDisc);

  // Spherical external coolant / propellant tanks clustered beside hub spine
  const tankGeo = new THREE.SphereGeometry(0.36, 14, 12);
  track(tankGeo);
  [[-1.15, 0.55, -2.1], [1.15, 0.55, -2.1], [-1.15, -0.55, -2.1], [1.15, -0.55, -2.1]].forEach(([tx, ty, tz], ti) => {
    const tk = new THREE.Mesh(tankGeo, ti % 2 === 0 ? hullWhiteMat : kaptonGoldMat);
    tk.position.set(tx, ty, tz);
    group.add(tk);
  });

  // 4) Swept Lateral Power Truss + SARJ Rotary Joints + Thermal Radiators + Comms Array
  const trussGeo = new THREE.BoxGeometry(17.4, 0.34, 0.42);
  const trussRailGeo = new THREE.BoxGeometry(17.6, 0.08, 0.08);
  const sarjGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.42, 16);
  const radPanelGeo = new THREE.BoxGeometry(0.05, 2.75, 1.35);
  const wingGeo = new THREE.BoxGeometry(1.85, 0.06, 5.8);
  const wingEdgeGeo = new THREE.BoxGeometry(1.9, 0.08, 0.12);
  const spreaderGeo = new THREE.CylinderGeometry(0.055, 0.055, 5.9, 8);
  [trussGeo, trussRailGeo, sarjGeo, radPanelGeo, wingGeo, wingEdgeGeo, spreaderGeo].forEach(track);

  const truss = new THREE.Mesh(trussGeo, hullDarkMat);
  truss.position.set(0, 0, -0.35);
  const trussGlow = new THREE.Mesh(trussRailGeo, cyanGlowMat);
  trussGlow.position.set(0, 0.22, -0.35);
  group.add(truss, trussGlow);

  // Diagonal lattice struts flanking central truss bays
  const diagTrussGeo = new THREE.BoxGeometry(0.07, 0.56, 0.07);
  track(diagTrussGeo);
  for (let tx = -7.8; tx <= 7.8; tx += 1.3) {
    if (Math.abs(tx) < 1.2) continue;
    const d1 = new THREE.Mesh(diagTrussGeo, hullWhiteMat);
    d1.position.set(tx, 0, -0.05);
    d1.rotation.z = 0.68;
    const d2 = new THREE.Mesh(diagTrussGeo, hullWhiteMat);
    d2.position.set(tx, 0, -0.65);
    d2.rotation.z = -0.68;
    group.add(d1, d2);
  }

  // Golden SARJ rotary joints & 4 perpendicular white accordion thermal radiator panels
  [-4.15, 4.15].forEach((sx) => {
    const sarj = new THREE.Mesh(sarjGeo, kaptonGoldMat);
    sarj.rotation.z = Math.PI / 2;
    sarj.position.set(sx, 0, -0.35);
    group.add(sarj);
  });
  [-2.65, 2.65].forEach((rx) => {
    [-1.75, 1.75].forEach((ry) => {
      const rad = new THREE.Mesh(radPanelGeo, radiatorMat);
      rad.position.set(rx, ry, -1.05);
      rad.rotation.y = 0.22;
      group.add(rad);
    });
  });

  // High-gain parabolic comms dish + UHF whip antennas mounted off the upper truss
  const dishPed = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.35, 8), hullDarkMat);
  dishPed.position.set(-2.3, 1.4, -2.1);
  const dishBowl = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), hullWhiteMat);
  dishBowl.position.set(-2.3, 2.05, -2.1);
  dishBowl.rotation.x = 0.65;
  const dishTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), cyanGlowMat);
  dishTip.position.set(-2.3, 2.38, -1.68);
  const whipGeo = new THREE.CylinderGeometry(0.015, 0.025, 1.85, 6);
  const whip1 = new THREE.Mesh(whipGeo, hullWhiteMat);
  whip1.position.set(2.3, 1.15, 0.6);
  const whip2 = new THREE.Mesh(whipGeo, hullWhiteMat);
  whip2.position.set(-2.3, 1.15, 0.6);
  whip2.rotation.z = 0.18;
  [dishPed.geometry, dishBowl.geometry, dishTip.geometry, whipGeo].forEach(track);
  group.add(dishPed, dishBowl, dishTip, whip1, whip2);

  // Red / Green / Zenith navigation strobe tips
  const beaconGeo = new THREE.SphereGeometry(0.14, 10, 8);
  track(beaconGeo);
  const portBeacon = new THREE.Mesh(beaconGeo, redBeaconMat);
  portBeacon.position.set(-8.8, 0, -0.35);
  const stbdBeacon = new THREE.Mesh(beaconGeo, greenBeaconMat);
  stbdBeacon.position.set(8.8, 0, -0.35);
  const topBeacon = new THREE.Mesh(beaconGeo, whiteBeaconMat);
  topBeacon.position.set(0, 1.92, 1.1);
  topBeacon.scale.setScalar(0.68);
  group.add(portBeacon, stbdBeacon, topBeacon);

  // 5) Twin Futuristic Grid-Textured Solar Arrays with spreader masts & end caps
  const solarArrays = new THREE.Group();
  [-7.4, -5.2, 5.2, 7.4].forEach((xPos) => {
    [-3.35, 3.35].forEach((zOff) => {
      const wing = new THREE.Mesh(wingGeo, solarMat);
      wing.position.set(xPos, 0, zOff - 0.35);
      const edge = new THREE.Mesh(wingEdgeGeo, cyanGlowMat);
      edge.position.set(xPos, 0, zOff + (zOff > 0 ? 2.55 : -3.25));
      const mast = new THREE.Mesh(spreaderGeo, kaptonGoldMat);
      mast.rotation.x = Math.PI / 2;
      mast.position.set(xPos, 0.04, zOff - 0.35);
      solarArrays.add(wing, edge, mast);
    });
  });
  group.add(solarArrays);

  return { group, solarArrays };
}

export interface PlanetaryOutpostSpec {
  worldId: string;
  code: string;
  label: string;
  accent: string;
  x: number;
  z: number;
  kind: 'hub' | 'dish' | 'lab' | 'bunker' | 'tower' | 'relay' | 'fortress';
  plaqueTitle: string;
  plaqueSubtitle: string;
}

export function buildPlanetaryOutpost3D(options: {
  spec: PlanetaryOutpostSpec;
  groundY: number;
  unlocked: boolean;
  track: (d: { dispose(): void }) => void;
}): {
  group: THREE.Group;
  beacon: THREE.Mesh;
  dish?: THREE.Group;
  hitMesh: THREE.Mesh;
} {
  const { spec, groundY, unlocked, track } = options;
  const group = new THREE.Group();
  group.position.set(spec.x, groundY, spec.z);
  group.rotation.y = Math.atan2(-spec.x, -spec.z);

  const baseMat = new THREE.MeshStandardMaterial({
    color: unlocked ? 0x334155 : 0x1e293b,
    roughness: 0.72,
    metalness: 0.35,
  });
  const bodyMat = new THREE.MeshStandardMaterial({
    color: unlocked ? 0xe2e8f0 : 0x64748b,
    roughness: 0.36,
    metalness: 0.55,
  });
  const accentHex = unlocked ? spec.accent : '#64748b';
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: unlocked ? 0.55 : 0.12,
    roughness: 0.25,
    metalness: 0.4,
  });
  [baseMat, bodyMat, accentMat].forEach(track);

  // Grounded plinth
  const padGeo = new THREE.CylinderGeometry(2.6, 3.0, 0.45, 16);
  track(padGeo);
  const pad = new THREE.Mesh(padGeo, baseMat);
  pad.position.y = 0.22;
  pad.receiveShadow = true;
  pad.castShadow = true;
  group.add(pad);

  let dish: THREE.Group | undefined;

  if (spec.kind === 'dish') {
    const pedGeo = new THREE.CylinderGeometry(0.75, 1.0, 1.8, 12);
    const bowlGeo = new THREE.SphereGeometry(1.5, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.46);
    const feedGeo = new THREE.CylinderGeometry(0.08, 0.12, 1.4, 8);
    [pedGeo, bowlGeo, feedGeo].forEach(track);

    const ped = new THREE.Mesh(pedGeo, bodyMat);
    ped.position.y = 1.3;
    ped.castShadow = true;
    group.add(ped);

    dish = new THREE.Group();
    dish.position.set(0, 2.35, 0);
    const bowl = new THREE.Mesh(bowlGeo, bodyMat);
    bowl.rotation.x = Math.PI * 0.3;
    dish.add(bowl);
    const feed = new THREE.Mesh(feedGeo, accentMat);
    feed.position.set(0, 0.7, 0.55);
    feed.rotation.x = Math.PI * 0.3;
    dish.add(feed);
    group.add(dish);
  } else if (spec.kind === 'tower' || spec.kind === 'fortress') {
    const coreGeo = new THREE.CylinderGeometry(0.95, 1.45, 4.4, 8);
    const crownGeo = new THREE.CylinderGeometry(1.3, 1.05, 0.65, 8);
    const spireGeo = new THREE.ConeGeometry(0.28, 1.5, 8);
    [coreGeo, crownGeo, spireGeo].forEach(track);

    const core = new THREE.Mesh(coreGeo, spec.kind === 'fortress' ? baseMat : bodyMat);
    core.position.y = 2.6;
    core.castShadow = true;
    group.add(core);

    const crown = new THREE.Mesh(crownGeo, accentMat);
    crown.position.y = 4.95;
    group.add(crown);

    const spire = new THREE.Mesh(spireGeo, accentMat);
    spire.position.y = 5.95;
    group.add(spire);
  } else if (spec.kind === 'lab') {
    const domeGeo = new THREE.SphereGeometry(1.9, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    const ringGeo = new THREE.TorusGeometry(1.92, 0.14, 10, 24);
    const airlockGeo = new THREE.BoxGeometry(1.3, 1.4, 1.2);
    [domeGeo, ringGeo, airlockGeo].forEach(track);

    const dome = new THREE.Mesh(domeGeo, bodyMat);
    dome.position.y = 0.45;
    dome.castShadow = true;
    group.add(dome);

    const ring = new THREE.Mesh(ringGeo, accentMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.5;
    group.add(ring);

    const lock = new THREE.Mesh(airlockGeo, baseMat);
    lock.position.set(0, 1.15, 1.85);
    group.add(lock);
  } else if (spec.kind === 'relay') {
    const mastGeo = new THREE.CylinderGeometry(0.22, 0.38, 3.8, 10);
    const loopGeo = new THREE.TorusGeometry(0.95, 0.12, 10, 24);
    [mastGeo, loopGeo].forEach(track);

    const mast = new THREE.Mesh(mastGeo, bodyMat);
    mast.position.y = 2.3;
    mast.castShadow = true;
    group.add(mast);

    const loop = new THREE.Mesh(loopGeo, accentMat);
    loop.position.y = 3.8;
    group.add(loop);
  } else {
    // hub or bunker
    const shellGeo = new THREE.BoxGeometry(3.2, 2.0, 2.6);
    const roofGeo = new THREE.CylinderGeometry(1.4, 1.9, 0.7, 6);
    [shellGeo, roofGeo].forEach(track);

    const shell = new THREE.Mesh(shellGeo, bodyMat);
    shell.position.y = 1.45;
    shell.castShadow = true;
    group.add(shell);

    const roof = new THREE.Mesh(roofGeo, accentMat);
    roof.position.y = 2.8;
    group.add(roof);
  }

  // Pulsing status beacon orb above structure
  const beaconGeo = new THREE.SphereGeometry(0.28, 14, 12);
  const beaconMat = new THREE.MeshBasicMaterial({
    color: unlocked ? spec.accent : 0x64748b,
  });
  track(beaconGeo);
  track(beaconMat);
  const beacon = new THREE.Mesh(beaconGeo, beaconMat);
  beacon.position.y = spec.kind === 'tower' || spec.kind === 'fortress' ? 6.9 : 4.7;
  group.add(beacon);

  // Readable 3D architectural plaque facing center
  const plaqueTex = createPlaqueTexture(
    spec.code,
    spec.plaqueTitle,
    spec.plaqueSubtitle,
    spec.accent,
    unlocked
  );
  track(plaqueTex);
  const plaqueGeo = new THREE.PlaneGeometry(3.6, 1.8);
  const plaqueMat = new THREE.MeshBasicMaterial({ map: plaqueTex });
  track(plaqueGeo);
  track(plaqueMat);
  const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
  plaque.position.set(0, 2.3, 2.45);
  group.add(plaque);

  // Raycast hit proxy
  const hitGeo = new THREE.BoxGeometry(5.2, 6.8, 5.2);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  track(hitGeo);
  track(hitMat);
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.position.y = 3.2;
  hitMesh.userData = { targetKind: 'world', worldId: spec.worldId };
  group.add(hitMesh);

  return { group, beacon, dish, hitMesh };
}


