import * as THREE from 'three';

type TrackFn = <T extends { dispose: () => void }>(item: T) => T;

export type PersonAge = 'young' | 'adult' | 'middle' | 'senior';
export type PersonBuild = 'slim' | 'average' | 'stocky' | 'broad' | 'female';
export type PersonHairStyle = 'short' | 'ponytail' | 'bun' | 'wavy' | 'receding' | 'bald';
export type PersonExpression = 'neutral' | 'smile' | 'stern' | 'tired' | 'worried' | 'focused';

export interface PersonOptions {
  coatColor: number;
  pantsColor?: number;
  hatType?: 'cap' | 'beanie' | 'hardhat' | 'hair' | 'captain' | 'beret';
  hatColor?: number;
  hairColor?: number;
  skinColor?: number;
  hiVis?: boolean;
  mariniere?: boolean;
  epaulettes?: boolean;
  beard?: boolean;
  stubble?: boolean;
  mustache?: boolean;
  scarfColor?: number;
  baguette?: boolean;
  tunic?: boolean;
  sleeveless?: boolean;
  headbandColor?: number;
  armBandColor?: number;
  goldCuffs?: boolean;
  pompom?: boolean;
  armPose?: 'relaxed' | 'rail' | 'wave' | 'hips';
  scale?: number;
  seed?: number;
  age?: PersonAge;
  build?: PersonBuild;
  eyeColor?: number;
  hairStyle?: PersonHairStyle;
  expression?: PersonExpression;
  apronColor?: number;
  glasses?: boolean;
  wrinkles?: boolean;
  skinSweat?: boolean;
}

export interface TrawlerOptions {
  hullColor: string;
  trimColor: string;
  name: string;
  portName: string;
  regCode: string;
  netColor?: string;
  hasRayEmblem?: boolean;
  withSailor?: boolean;
  sailorOptions?: Partial<PersonOptions>;
  scale?: number;
}

function makeSeededRng(seed: number): () => number {
  let s = (seed | 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shiftHexColor(hex: number, dr: number, dg: number, db: number): string {
  const r = Math.min(255, Math.max(0, ((hex >> 16) & 255) + dr));
  const g = Math.min(255, Math.max(0, ((hex >> 8) & 255) + dg));
  const b = Math.min(255, Math.max(0, (hex & 255) + db));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

/** Deterministic helper animating natural blinking, subtle eyelid tension & hair ponytail sway */
export function animatePersonNaturalLife(
  person: THREE.Object3D,
  elapsed: number,
  options?: { swaySpeed?: number; swayAmp?: number; tired?: boolean }
): void {
  const seed = (person.userData.seed as number | undefined) ?? 1;
  const lids = person.userData.blinkLids as THREE.Mesh[] | undefined;
  if (lids && lids.length > 0) {
    const period = 3.1 + (seed % 7) * 0.42;
    const phase = (elapsed + (seed % 13) * 0.71) % period;
    // Quick organic blink closing slightly faster than opening; tired characters blink slightly heavier
    const blinkAmt =
      phase < 0.08
        ? phase / 0.08
        : phase < 0.19
        ? Math.max(0, 1 - (phase - 0.08) / 0.11)
        : 0;
    const baseOpen = options?.tired ? 0.24 : 0.04;
    const closeScale = baseOpen + blinkAmt * (1 - baseOpen);
    for (let i = 0; i < lids.length; i++) {
      lids[i].scale.y = Math.max(0.05, closeScale);
      lids[i].visible = closeScale > 0.08;
    }
  }
  const ponytail = person.userData.ponytail as THREE.Group | undefined;
  if (ponytail) {
    const sp = options?.swaySpeed ?? 2.4;
    const amp = options?.swayAmp ?? 0.11;
    ponytail.rotation.z = Math.sin(elapsed * sp + seed * 0.5) * amp;
    ponytail.rotation.x = 0.26 + Math.cos(elapsed * sp * 0.75 + seed) * (amp * 0.55);
  }
}

/** Expressive, asymmetric, seed-driven facial skin texture with grain, age lines, unique irises & emotions */
function createFaceTexture(opts: {
  skinHex: number;
  hairHex: number;
  beard?: boolean;
  stubble?: boolean;
  seed: number;
  age: PersonAge;
  build: PersonBuild;
  eyeColor: number;
  expression: PersonExpression;
  wrinkles?: boolean;
}): THREE.CanvasTexture {
  const { skinHex, hairHex, beard, stubble, seed, age, build, eyeColor, expression, wrinkles } = opts;
  const rng = makeSeededRng(seed * 9173 + 17);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const rBase = (skinHex >> 16) & 255;
  const gBase = (skinHex >> 8) & 255;
  const bBase = skinHex & 255;
  ctx.fillStyle = `#${skinHex.toString(16).padStart(6, '0')}`;
  ctx.fillRect(0, 0, 512, 512);

  const isOlder = age === 'middle' || age === 'senior' || !!wrinkles;
  const isSenior = age === 'senior';
  const isFemale = build === 'female';
  const browAsymL = (rng() - 0.5) * 8;
  const browAsymR = (rng() - 0.5) * 8;
  const gazeX = (rng() - 0.5) * 4.5;
  const mouthAsym = (rng() - 0.5) * 7;

  // Natural subsurface mottling, sun-weathering & micro-pores
  for (let i = 0; i < 95; i++) {
    const px = 56 + rng() * 400;
    const py = 92 + rng() * 340;
    const rad = 14 + rng() * 46;
    const g = ctx.createRadialGradient(px, py, 2, px, py, rad);
    const tone = i % 3;
    g.addColorStop(
      0,
      tone === 0
        ? 'rgba(205, 112, 88, 0.085)'
        : tone === 1
        ? 'rgba(84, 56, 42, 0.07)'
        : 'rgba(244, 214, 186, 0.06)'
    );
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine skin pore texture & subtle freckles / sun spots across nose & cheekbones
  for (let i = 0; i < 360; i++) {
    const px = 110 + rng() * 292;
    const py = 135 + rng() * 215;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(68, 42, 30, 0.065)' : 'rgba(255, 232, 212, 0.05)';
    ctx.fillRect(px, py, 1.8, 1.8);
  }
  const freckleCount = rng() > 0.45 ? 18 + Math.floor(rng() * 24) : 4;
  ctx.fillStyle = 'rgba(116, 70, 48, 0.24)';
  for (let i = 0; i < freckleCount; i++) {
    const fx = 178 + rng() * 156;
    const fy = 266 + rng() * 34;
    const fr = 1.1 + rng() * 1.9;
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Forehead / cheekbone warmth highlights & subtle jaw ambient occlusion
  const foreHl = ctx.createRadialGradient(256, 146, 10, 256, 146, 98);
  foreHl.addColorStop(0, 'rgba(255, 232, 210, 0.16)');
  foreHl.addColorStop(1, 'rgba(255, 232, 210, 0)');
  ctx.fillStyle = foreHl;
  ctx.fillRect(130, 56, 252, 180);

  const jaw = ctx.createLinearGradient(0, 286, 0, 512);
  jaw.addColorStop(0, 'rgba(48, 30, 22, 0)');
  jaw.addColorStop(1, beard ? 'rgba(32, 24, 20, 0.72)' : stubble ? 'rgba(42, 30, 24, 0.34)' : 'rgba(54, 34, 24, 0.22)');
  ctx.fillStyle = jaw;
  ctx.fillRect(0, 286, 512, 226);

  // Subtle cheek blush & weather-worn nose redness (stronger for sailors & outdoor workers)
  const cheekAlpha = isFemale ? 0.28 : age === 'senior' ? 0.22 : 0.19;
  for (const cx of [196, 316]) {
    const g = ctx.createRadialGradient(cx, 286, 5, cx, 286, 44);
    g.addColorStop(0, `rgba(198, 98, 84, ${cheekAlpha})`);
    g.addColorStop(1, 'rgba(198, 98, 84, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, 286, 44, 0, Math.PI * 2);
    ctx.fill();
  }
  const noseFlush = ctx.createRadialGradient(256, 288, 3, 256, 288, 22);
  noseFlush.addColorStop(0, 'rgba(190, 96, 82, 0.18)');
  noseFlush.addColorStop(1, 'rgba(190, 96, 82, 0)');
  ctx.fillStyle = noseFlush;
  ctx.beginPath();
  ctx.arc(256, 288, 22, 0, Math.PI * 2);
  ctx.fill();

  // Textured beard or realistic 3-day stubble with optional grey salt-and-pepper strands
  if (beard || stubble) {
    const density = beard ? 1300 : 520;
    const hr = (hairHex >> 16) & 255;
    const hg = (hairHex >> 8) & 255;
    const hb = hairHex & 255;
    for (let i = 0; i < density; i++) {
      const ang = (rng() - 0.5) * Math.PI * 1.15;
      const sx = 256 + Math.sin(ang) * (40 + rng() * 88);
      const sy = 300 + rng() * 142;
      // Leave clean ellipse around lips
      if (Math.hypot((sx - 256) / 38, (sy - 319) / 17) < 1) continue;
      const isGrey = isSenior ? rng() > 0.32 : isOlder && rng() > 0.72;
      ctx.fillStyle = isGrey
        ? `rgba(218, 222, 228, ${beard ? 0.48 : 0.24})`
        : `rgba(${Math.max(10, hr - 12)}, ${Math.max(8, hg - 12)}, ${Math.max(8, hb - 12)}, ${beard ? 0.52 : 0.25})`;
      const len = beard ? 3 + rng() * 7 : 2;
      ctx.fillRect(sx, sy, 1.8, len);
    }
  }

  // Age lines: forehead creases, crow's feet, glabella frown & nasolabial folds
  if (isOlder) {
    ctx.strokeStyle = `rgba(${Math.max(0, rBase - 82)}, ${Math.max(0, gBase - 68)}, ${Math.max(0, bBase - 58)}, ${isSenior ? 0.36 : 0.22})`;
    ctx.lineCap = 'round';
    ctx.lineWidth = isSenior ? 2.6 : 1.9;
    const lineCount = isSenior ? 4 : 2;
    for (let li = 0; li < lineCount; li++) {
      const ly = 122 + li * 16;
      ctx.beginPath();
      ctx.moveTo(192 + (li % 2) * 8, ly + (rng() - 0.5) * 3);
      ctx.quadraticCurveTo(256, ly - 5 + (rng() - 0.5) * 3, 320 - (li % 2) * 6, ly + (rng() - 0.5) * 3);
      ctx.stroke();
    }
    // Crow's feet around outer eye corners (aligned to visible UV eye band y=248)
    for (const [ex, dir] of [
      [208, -1],
      [304, 1],
    ]) {
      for (const dy of [-7, 0, 7]) {
        ctx.beginPath();
        ctx.moveTo(ex, 248 + dy * 0.4);
        ctx.lineTo(ex + dir * (isSenior ? 18 : 11), 248 + dy * 1.35);
        ctx.stroke();
      }
    }
    // Nasolabial folds curving past nostrils
    for (const [nx, dir] of [
      [234, -1],
      [278, 1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(nx, 290);
      ctx.quadraticCurveTo(nx + dir * 18, 308, nx + dir * 24, 336);
      ctx.stroke();
    }
  }

  // Subtle eye-socket ambient shadow aligned properly below hat brims (ex=231/281, y=248)
  const socketAlpha = expression === 'tired' || expression === 'worried' ? 0.36 : isSenior ? 0.3 : 0.2;
  for (const ex of [231, 281]) {
    const sg = ctx.createRadialGradient(ex, 248, 4, ex, 248, 28);
    sg.addColorStop(0, `rgba(${Math.max(0, rBase - 84)}, ${Math.max(0, gBase - 72)}, ${Math.max(0, bBase - 62)}, ${socketAlpha})`);
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(ex, 248, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  // Asymmetric feathered eyebrows sitting cleanly BELOW headwear brims & framing visible eyes
  const bTiltL =
    expression === 'stern' ? 6 : expression === 'worried' ? -7 : expression === 'focused' ? 4 : -1.5;
  const bTiltR =
    expression === 'stern' ? 5 : expression === 'worried' ? -6 : expression === 'focused' ? 3.5 : -1;
  ctx.strokeStyle = isSenior
    ? shiftHexColor(hairHex, 82, 82, 82)
    : shiftHexColor(hairHex, -10, -10, -10);
  ctx.lineWidth = isFemale ? 2.6 : 3.4;
  ctx.lineCap = 'round';
  const browPairs: Array<[number, number, number, number]> = [
    [211, 1, bTiltL, browAsymL],
    [301, -1, bTiltR, browAsymR],
  ];
  for (const [bxStart, dir, tilt, asym] of browPairs) {
    const hairs = isFemale ? 12 : 14;
    for (let h = 0; h < hairs; h++) {
      const t = h / (hairs - 1);
      const hx = bxStart + dir * h * 2.8;
      const arch = Math.sin(t * Math.PI) * (isFemale ? 9 : 6.5);
      const hy = 228 + asym * 0.35 - arch + t * tilt;
      ctx.beginPath();
      ctx.moveTo(hx, hy + (isFemale ? 3.0 : 4.2));
      ctx.lineTo(hx + dir * 3.0, hy - (isFemale ? 3.0 : 4.0));
      ctx.stroke();
    }
  }
  if (expression === 'stern' || expression === 'focused') {
    ctx.strokeStyle = `rgba(${Math.max(0, rBase - 90)}, ${Math.max(0, gBase - 76)}, ${Math.max(0, bBase - 66)}, 0.45)`;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(251, 218);
    ctx.lineTo(253, 236);
    ctx.moveTo(261, 218);
    ctx.lineTo(259, 236);
    ctx.stroke();
  }

  // Painted almond eye base (crisp 3D eyeball/iris/pupil/catchlight added on top in geometry for universal visibility!)
  const irisBase = `#${eyeColor.toString(16).padStart(6, '0')}`;
  const irisDark = shiftHexColor(eyeColor, -42, -42, -42);
  const irisLight = shiftHexColor(eyeColor, 48, 44, 34);
  const eyeRy = expression === 'tired' || expression === 'stern' ? 8.4 : expression === 'worried' ? 11.2 : 10.0;
  for (const [ex, side] of [
    [231, -1],
    [281, 1],
  ]) {
    // Upper eyelid crease
    ctx.strokeStyle = 'rgba(72, 42, 30, 0.62)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(ex, 246, 17, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    // Sclera
    const sclGrad = ctx.createRadialGradient(ex, 248, 2, ex, 248, 16);
    sclGrad.addColorStop(0, '#faf7f2');
    sclGrad.addColorStop(1, '#dfd5ca');
    ctx.fillStyle = sclGrad;
    ctx.beginPath();
    ctx.ellipse(ex, 248, 15.5, eyeRy, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tear duct
    ctx.fillStyle = 'rgba(188, 108, 98, 0.6)';
    ctx.beginPath();
    ctx.arc(ex - side * 12.5, 249, 2.8, 0, Math.PI * 2);
    ctx.fill();
    // Iris & pupil
    const ix = ex + gazeX * 0.5;
    const irisGrad = ctx.createRadialGradient(ix, 248, 1.5, ix, 248, 8.2);
    irisGrad.addColorStop(0, irisLight);
    irisGrad.addColorStop(0.55, irisBase);
    irisGrad.addColorStop(0.84, irisDark);
    irisGrad.addColorStop(1, '#0f141c');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(ix, 248, 8.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090c12';
    ctx.beginPath();
    ctx.arc(ix, 248, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.arc(ix - 2.4, 245, 2.0, 0, Math.PI * 2);
    ctx.fill();
    // Upper lash line
    ctx.strokeStyle = 'rgba(22, 16, 12, 0.94)';
    ctx.lineWidth = isFemale ? 4.4 : 3.6;
    ctx.beginPath();
    ctx.ellipse(ex, 248, 16, eyeRy, 0, Math.PI * 1.06, Math.PI * 1.94);
    ctx.stroke();
    // Subtle lower lash shadow
    ctx.strokeStyle = 'rgba(84, 54, 42, 0.34)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(ex, 250, 17, Math.PI * 0.22, Math.PI * 0.78);
    ctx.stroke();
  }

  // Nose bridge highlight, shadow wings, nostrils & philtrum
  ctx.fillStyle = 'rgba(255, 232, 210, 0.19)';
  ctx.beginPath();
  ctx.ellipse(256, 257, 6.5, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(78, 48, 34, 0.3)';
  for (const nx of [240, 272]) {
    ctx.beginPath();
    ctx.ellipse(nx, 286, 8, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(72, 42, 32, 0.2)';
  ctx.fillRect(252, 292, 8, 12);

  // Expression-driven, slightly asymmetric natural lips
  const lipColor = isFemale ? 'rgba(176, 86, 84, 0.72)' : 'rgba(154, 84, 76, 0.62)';
  const mouthCurve =
    expression === 'smile'
      ? 14
      : expression === 'stern'
      ? -7
      : expression === 'worried'
      ? -9
      : expression === 'tired'
      ? -5
      : expression === 'focused'
      ? -2
      : 3;
  const lipDropR = mouthAsym * 0.7;
  ctx.fillStyle = lipColor;
  ctx.beginPath();
  ctx.moveTo(222, 316);
  ctx.quadraticCurveTo(244, 307, 256, 311);
  ctx.quadraticCurveTo(268, 307, 290, 316 + lipDropR);
  ctx.quadraticCurveTo(256, 336 + mouthCurve * 0.45, 222, 316);
  ctx.fill();
  ctx.strokeStyle = 'rgba(104, 42, 38, 0.8)';
  ctx.lineWidth = expression === 'worried' ? 4.2 : 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(220, 316);
  ctx.quadraticCurveTo(256, 316 + mouthCurve, 292, 316 + lipDropR);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Striped sailor sweater / marinière texture with knitted cotton grain */
function createMariniereTexture(seed = 1): THREE.CanvasTexture {
  const rng = makeSeededRng(seed * 313 + 7);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#eceff2';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#1b3556';
  for (let y = 0; y < 256; y += 32) {
    ctx.fillRect(0, y, 256, 14);
  }
  for (let i = 0; i < 128; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(12,24,42,0.06)';
    ctx.fillRect(0, i * 2, 256, 1);
    ctx.fillRect(i * 2, 0, 1, 256);
  }
  for (let i = 0; i < 20; i++) {
    const fy = rng() * 256;
    const fg = ctx.createLinearGradient(0, fy - 12, 0, fy + 12);
    fg.addColorStop(0, 'rgba(0,0,0,0)');
    fg.addColorStop(0.5, 'rgba(0,0,0,0.06)');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, fy - 12, 256, 24);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Realistic woven twill fabric texture with subtle tension creases, weathering & seam variation */
function createFabricTexture(hex: number, seed = 1): THREE.CanvasTexture {
  const rng = makeSeededRng(seed * 733 + 11);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = `#${hex.toString(16).padStart(6, '0')}`;
  ctx.fillRect(0, 0, 256, 256);
  // Diagonal twill weave
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let i = -256; i < 512; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  for (let i = 0; i < 128; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, i * 2, 256, 1);
  }
  // Soft fabric drape folds & salt/work patina mottling
  for (let i = 0; i < 18; i++) {
    const px = rng() * 256;
    const py = rng() * 256;
    const r = 24 + rng() * 52;
    const g = ctx.createRadialGradient(px, py, 2, px, py, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.055)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Subtle lower seam / hem darkening
  const hem = ctx.createLinearGradient(0, 210, 0, 256);
  hem.addColorStop(0, 'rgba(0,0,0,0)');
  hem.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = hem;
  ctx.fillRect(0, 210, 256, 46);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-detail articulated human figure with exposed limb/head pivots in `root.userData`:
 *   { leftArm, rightArm, leftForearm, rightForearm, leftLeg, rightLeg, head, torso }
 */
export function buildRealisticPerson(opts: PersonOptions, track: TrackFn): THREE.Group {
  const root = new THREE.Group();
  const s = opts.scale ?? 1.0;
  root.scale.setScalar(s);

  const seed = opts.seed ?? ((opts.coatColor ^ ((opts.skinColor ?? 0) * 3) ^ ((opts.hairColor ?? 0) * 7)) & 0xffff) + 1;
  const rng = makeSeededRng(seed * 419 + 29);
  const age: PersonAge = opts.age ?? 'adult';
  const build: PersonBuild = opts.build ?? 'average';
  const hairStyle: PersonHairStyle = opts.hairStyle ?? 'short';
  const expression: PersonExpression = opts.expression ?? 'neutral';
  const eyeColors = [0x3b2a1e, 0x4b5f42, 0x5c462c, 0x3b5978, 0x5a6572, 0x2e2118];
  const eyeColor = opts.eyeColor ?? eyeColors[seed % eyeColors.length];

  const isFemale = build === 'female';
  const shoulderScale =
    build === 'broad' ? 1.13 : build === 'stocky' ? 1.07 : build === 'slim' ? 0.92 : isFemale ? 0.89 : 1.0;
  const waistScale =
    build === 'stocky' ? 1.14 : build === 'broad' ? 1.04 : build === 'slim' ? 0.9 : isFemale ? 0.84 : 1.0;
  const hipScale =
    isFemale ? 1.11 : build === 'stocky' ? 1.1 : build === 'slim' ? 0.93 : 1.0;
  const bellyBoost = build === 'stocky' ? 0.2 : age === 'senior' ? 0.14 : age === 'middle' ? 0.06 : 0;

  const skinHex = opts.skinColor ?? 0xdcb08e;
  const hairHex = opts.hairColor ?? 0x3b2a20;
  const pantsHex = opts.pantsColor ?? 0x263240;
  const hatHex = opts.hatColor ?? 0x1e3a5f;

  const skinRough = opts.skinSweat ? 0.42 : 0.64;
  const skinMat = track(new THREE.MeshStandardMaterial({ color: skinHex, roughness: skinRough, metalness: opts.skinSweat ? 0.04 : 0.0 }));
  const faceMat = track(
    new THREE.MeshStandardMaterial({
      map: track(
        createFaceTexture({
          skinHex,
          hairHex,
          beard: opts.beard,
          stubble: opts.stubble,
          seed,
          age,
          build,
          eyeColor,
          expression,
          wrinkles: opts.wrinkles,
        })
      ),
      roughness: opts.skinSweat ? 0.44 : 0.62,
    })
  );
  const hairMat = track(new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.84 }));
  const pantsMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createFabricTexture(pantsHex, seed + 5)),
      roughness: 0.91,
    })
  );
  const bootMat = track(new THREE.MeshStandardMaterial({ color: 0x201a16, roughness: 0.56 }));
  const soleMat = track(new THREE.MeshStandardMaterial({ color: 0x0f1114, roughness: 0.94 }));
  const beltMat = track(new THREE.MeshStandardMaterial({ color: 0x2a211a, roughness: 0.52 }));
  const buckleMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.84, roughness: 0.25 })
  );
  const coatMat = track(
    new THREE.MeshStandardMaterial(
      opts.mariniere
        ? { map: track(createMariniereTexture(seed)), roughness: 0.88 }
        : { map: track(createFabricTexture(opts.coatColor, seed)), roughness: 0.88 }
    )
  );
  const hiVisMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9f99d,
      emissive: 0x4d7c0f,
      emissiveIntensity: 0.14,
      roughness: 0.48,
    })
  );
  const hatMat = track(new THREE.MeshStandardMaterial({ color: hatHex, roughness: 0.78 }));

  // Smooth organic articulated legs (LatheGeometry thigh & calf profiles — zero boxy cylinders!)
  const thighProfile = [
    new THREE.Vector2(0.068, -0.43),
    new THREE.Vector2(0.072, -0.35),
    new THREE.Vector2(0.082, -0.22),
    new THREE.Vector2(0.095, -0.09),
    new THREE.Vector2(0.098, 0.0),
    new THREE.Vector2(0.075, 0.04),
  ];
  const calfProfile = [
    new THREE.Vector2(0.051, -0.35),
    new THREE.Vector2(0.054, -0.27),
    new THREE.Vector2(0.067, -0.15),
    new THREE.Vector2(0.074, -0.07),
    new THREE.Vector2(0.069, 0.0),
  ];
  const thighGeo = track(new THREE.LatheGeometry(thighProfile, 20));
  const calfGeo = track(new THREE.LatheGeometry(calfProfile, 20));

  const kneePivots: THREE.Group[] = [];
  const legPivots: THREE.Group[] = [];
  const legs = [
    { x: -0.102, z: 0.022, pitch: -0.025 },
    { x: 0.102, z: -0.026, pitch: 0.025 },
  ];
  legs.forEach((leg) => {
    const legGrp = new THREE.Group();
    legGrp.position.set(leg.x, 0.85, leg.z);
    legGrp.rotation.x = leg.pitch;

    const legMat = opts.tunic ? skinMat : pantsMat;
    const thigh = new THREE.Mesh(thighGeo, legMat);
    thigh.scale.set(0.98, 1, 1.06);
    const kneeGrp = new THREE.Group();
    kneeGrp.position.set(0, -0.42, 0.008);
    const knee = new THREE.Mesh(track(new THREE.SphereGeometry(0.069, 16, 12)), legMat);
    knee.scale.set(0.96, 1.05, 1.04);
    const calf = new THREE.Mesh(calfGeo, legMat);
    calf.scale.set(0.96, 1, 1.05);
    const cuff = new THREE.Mesh(track(new THREE.TorusGeometry(0.056, 0.014, 10, 18)), legMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.31;

    // Smoothly contoured leather boot/sandal with rounded toe, instep & heel
    const shoeMat = opts.tunic ? beltMat : bootMat;
    const bootShaft = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.054, 0.057, 0.11, 16)),
      opts.tunic ? skinMat : shoeMat
    );
    bootShaft.position.y = -0.35;
    const bootFoot = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.052, 0.135, 10, 16)),
      opts.tunic ? skinMat : shoeMat
    );
    bootFoot.rotation.x = Math.PI / 2;
    bootFoot.scale.set(1.06, 1.0, 0.78);
    bootFoot.position.set(0, -0.388, 0.052);
    const instep = new THREE.Mesh(track(new THREE.SphereGeometry(0.054, 14, 10)), shoeMat);
    instep.scale.set(0.98, 0.72, 1.28);
    instep.position.set(0, -0.365, 0.034);
    const sole = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.052, 0.145, 6, 14)), soleMat);
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1.08, 1.0, 0.22);
    sole.position.set(0, -0.42, 0.052);
    const heel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.046, 0.028, 14)), soleMat);
    heel.position.set(0, -0.416, -0.026);

    kneeGrp.add(knee, calf, cuff, bootShaft, bootFoot, instep, sole, heel);
    legGrp.add(thigh, kneeGrp);
    root.add(legGrp);
    legPivots.push(legGrp);
    kneePivots.push(kneeGrp);
  });

  // Smooth rounded LatheGeometry pelvis / hips & curved leather belt
  const pelvisProfile = [
    new THREE.Vector2(0.0, -0.1),
    new THREE.Vector2(0.155, -0.085),
    new THREE.Vector2(0.19, -0.015),
    new THREE.Vector2(0.196, 0.055),
    new THREE.Vector2(0.184, 0.115),
    new THREE.Vector2(0.172, 0.145),
  ];
  const pelvis = new THREE.Mesh(track(new THREE.LatheGeometry(pelvisProfile, 26)), pantsMat);
  pelvis.scale.set(1.06 * hipScale, 1, 0.74 * hipScale);
  pelvis.position.set(0, 0.875, 0);
  const belt = new THREE.Mesh(track(new THREE.TorusGeometry(0.185, 0.024, 10, 26)), beltMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.07 * waistScale, 0.74 * waistScale, 1.0);
  belt.position.set(0, 0.96, 0);
  const buckle = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.028, 0.008, 8, 16)),
    buckleMat
  );
  buckle.scale.set(1.3, 0.95, 1.0);
  buckle.position.set(0, 0.96, 0.148 * waistScale);
  root.add(pelvis, belt, buckle);

  // Upper body pivot with morphology-aware sculpted LatheGeometry torso contour
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.96, 0);
  torsoPivot.rotation.x = age === 'senior' ? 0.065 : (rng() - 0.5) * 0.025;
  torsoPivot.rotation.z = (rng() - 0.5) * 0.025;
  root.add(torsoPivot);

  const torsoProfile = [
    new THREE.Vector2(0.168 * waistScale, -0.02),
    new THREE.Vector2(0.182 * waistScale, 0.05),
    new THREE.Vector2(0.186 * waistScale, 0.14),
    new THREE.Vector2(0.204 * (waistScale * 0.45 + shoulderScale * 0.55), 0.28),
    new THREE.Vector2(0.228 * shoulderScale, 0.42),
    new THREE.Vector2(0.224 * shoulderScale, 0.505),
    new THREE.Vector2(0.19 * shoulderScale, 0.562),
    new THREE.Vector2(0.118 * (isFemale ? 0.92 : 1), 0.592),
    new THREE.Vector2(0.072, 0.608),
  ];
  const torsoGeo = track(new THREE.LatheGeometry(torsoProfile, 28));
  const tPos = torsoGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    const y = tPos.getY(i);
    let z = tPos.getZ(i);
    const chestBump = Math.exp(-Math.pow((y - 0.39) / 0.15, 2));
    const bellyBump = Math.exp(-Math.pow((y - 0.16) / 0.12, 2));
    if (z > 0) z *= 1 + chestBump * (isFemale ? 0.24 : 0.14) + bellyBump * bellyBoost;
    else z *= 1 + Math.exp(-Math.pow((y - 0.44) / 0.18, 2)) * 0.08;
    tPos.setXYZ(i, x * 1.1, y, z * 0.72);
  }
  torsoGeo.computeVertexNormals();
  torsoPivot.add(new THREE.Mesh(torsoGeo, coatMat));

  // Optional draped canvas shopkeeper / craftsman apron
  if (opts.apronColor !== undefined) {
    const apronMat = track(
      new THREE.MeshStandardMaterial({
        map: track(createFabricTexture(opts.apronColor, seed + 19)),
        roughness: 0.92,
        side: THREE.DoubleSide,
      })
    );
    const apronFront = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.195 * waistScale, 0.215 * hipScale, 0.64, 18, 1, true, -Math.PI * 0.38, Math.PI * 0.76)),
      apronMat
    );
    apronFront.scale.set(1.12, 1.0, 0.8);
    apronFront.position.set(0, -0.18, 0.024);
    const apronBib = new THREE.Mesh(track(new THREE.BoxGeometry(0.22 * shoulderScale, 0.26, 0.025)), apronMat);
    apronBib.position.set(0, 0.29, 0.168 * Math.max(waistScale, 0.95));
    apronBib.rotation.x = -0.12;
    torsoPivot.add(apronFront, apronBib);
    const tie = new THREE.Mesh(track(new THREE.TorusGeometry(0.195 * waistScale, 0.013, 8, 22)), apronMat);
    tie.rotation.x = Math.PI / 2;
    tie.scale.set(1.1, 0.76, 1);
    tie.position.set(0, 0.06, 0);
    torsoPivot.add(tie);
  }

  // Smooth rounded shoulder pads blending seamlessly into arms
  for (const side of [-1, 1]) {
    const delt = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 16, 12)), coatMat);
    delt.scale.set(1.06 * shoulderScale, 0.92, 0.88);
    delt.position.set(side * 0.215 * shoulderScale, 0.495, 0);
    torsoPivot.add(delt);
  }
  const collar = new THREE.Mesh(track(new THREE.TorusGeometry(0.086, 0.024, 10, 22)), coatMat);
  collar.rotation.x = Math.PI / 2 + 0.08;
  collar.position.set(0, 0.585, 0.008);
  torsoPivot.add(collar);

  // Curved draped lapels, rounded pocket & subtle brass buttons hugging the sculpted chest
  const innerShirtMat = track(
    new THREE.MeshStandardMaterial({ color: opts.mariniere ? 0x1e3a5f : 0xe2e8f0, roughness: 0.78 })
  );
  const vNeck = new THREE.Mesh(track(new THREE.SphereGeometry(0.072, 14, 10)), innerShirtMat);
  vNeck.scale.set(0.95, 1.35, 0.42);
  vNeck.position.set(0, 0.515, 0.132);
  torsoPivot.add(vNeck);

  if (!opts.mariniere) {
    for (const lx of [-1, 1]) {
      const lapelCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(lx * 0.055, 0.58, 0.088),
        new THREE.Vector3(lx * 0.078, 0.48, 0.158),
        new THREE.Vector3(lx * 0.018, 0.34, 0.168),
      ]);
      torsoPivot.add(
        new THREE.Mesh(track(new THREE.TubeGeometry(lapelCurve, 10, 0.019, 8, false)), coatMat)
      );
    }
    const pkt = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.036, 0.025, 6, 10)), coatMat);
    pkt.scale.set(1.2, 1.0, 0.36);
    pkt.position.set(0.112, 0.38, 0.158);
    torsoPivot.add(pkt);
  }

  for (const by of [0.12, 0.22, 0.31, 0.39]) {
    const btnZ = by > 0.28 ? 0.178 : by > 0.18 ? 0.158 : 0.145;
    const btn = new THREE.Mesh(track(new THREE.SphereGeometry(0.013, 10, 8)), buckleMat);
    btn.scale.set(1, 1, 0.6);
    btn.position.set(0, by, btnZ);
    torsoPivot.add(btn);
  }

  if (opts.epaulettes) {
    for (const sx of [-1, 1]) {
      const ep = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.028, 0.075, 6, 10)), buckleMat);
      ep.rotation.z = Math.PI / 2 - sx * 0.22;
      ep.scale.set(0.65, 1.0, 1.15);
      ep.position.set(sx * 0.175, 0.562, 0);
      torsoPivot.add(ep);
    }
  }

  if (opts.hiVis) {
    for (const sy of [0.18, 0.29]) {
      const rad = sy > 0.25 ? 0.206 : 0.194;
      const band = new THREE.Mesh(track(new THREE.TorusGeometry(rad, 0.018, 8, 28)), hiVisMat);
      band.rotation.x = Math.PI / 2;
      band.scale.set(1.11, 0.74, 1.0);
      band.position.set(0, sy, 0);
      torsoPivot.add(band);
    }
    for (const sx of [-0.11, 0.11]) {
      const strapCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.2, 0.145),
        new THREE.Vector3(sx * 1.05, 0.44, 0.155),
        new THREE.Vector3(sx * 1.08, 0.585, 0.02),
        new THREE.Vector3(sx * 1.04, 0.45, -0.145),
        new THREE.Vector3(sx, 0.2, -0.138),
      ]);
      torsoPivot.add(
        new THREE.Mesh(track(new THREE.TubeGeometry(strapCurve, 18, 0.018, 8, false)), hiVisMat)
      );
    }
  }

  // Organic LatheGeometry articulated arms & smoothly sculpted hands (zero rigid box palms!)
  const upperArmProfile = [
    new THREE.Vector2(0.049, -0.285),
    new THREE.Vector2(0.056, -0.2),
    new THREE.Vector2(0.062, -0.1),
    new THREE.Vector2(0.064, -0.02),
    new THREE.Vector2(0.052, 0.03),
  ];
  const forearmProfile = [
    new THREE.Vector2(0.037, -0.25),
    new THREE.Vector2(0.042, -0.17),
    new THREE.Vector2(0.052, -0.06),
    new THREE.Vector2(0.048, 0.0),
  ];
  const upperArmGeo = track(new THREE.LatheGeometry(upperArmProfile, 18));
  const forearmGeo = track(new THREE.LatheGeometry(forearmProfile, 18));

  const armPose = opts.armPose ?? 'relaxed';
  const armPivots: THREE.Group[] = [];
  const forearmPivots: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const shGrp = new THREE.Group();
    shGrp.position.set(side * 0.238 * shoulderScale, 0.495, 0);
    if (armPose === 'rail') {
      shGrp.rotation.x = -0.62;
      shGrp.rotation.z = side * -0.14;
    } else if (armPose === 'wave' && side === 1) {
      shGrp.rotation.z = 2.35;
      shGrp.rotation.x = -0.25;
    } else if (armPose === 'hips') {
      shGrp.rotation.z = side * 0.42;
      shGrp.rotation.x = -0.12;
    } else {
      shGrp.rotation.z = side * 0.11;
      shGrp.rotation.x = side === 1 ? -0.09 : 0.06;
    }
    const upperMat = opts.sleeveless ? skinMat : coatMat;
    const upper = new THREE.Mesh(upperArmGeo, upperMat);
    const elbow = new THREE.Mesh(track(new THREE.SphereGeometry(0.05, 14, 12)), upperMat);
    elbow.position.y = -0.285;
    if (opts.sleeveless) {
      // Short draped chiton shoulder cap transitioning smoothly to bare tanned biceps
      const capSleeve = new THREE.Mesh(track(new THREE.TorusGeometry(0.062, 0.018, 8, 16)), coatMat);
      capSleeve.rotation.x = Math.PI / 2;
      capSleeve.position.y = -0.025;
      shGrp.add(capSleeve);
    }
    if (opts.armBandColor !== undefined) {
      const bMat = track(new THREE.MeshStandardMaterial({ color: opts.armBandColor, roughness: 0.42, metalness: 0.6 }));
      const bBand = new THREE.Mesh(track(new THREE.TorusGeometry(0.063, 0.008, 8, 16)), bMat);
      bBand.rotation.x = Math.PI / 2;
      bBand.position.y = -0.14;
      shGrp.add(bBand);
    }
    const foreGrp = new THREE.Group();
    foreGrp.position.y = -0.285;
    if (armPose === 'hips') {
      foreGrp.rotation.z = side * -0.82;
      foreGrp.rotation.x = -0.25;
    } else if (armPose === 'rail') {
      foreGrp.rotation.x = -0.45;
    } else {
      foreGrp.rotation.x = -0.18;
    }
    const forearm = new THREE.Mesh(forearmGeo, opts.mariniere || opts.tunic ? skinMat : coatMat);
    const wristCuff = new THREE.Mesh(track(new THREE.TorusGeometry(0.04, 0.009, 8, 16)), opts.tunic ? skinMat : coatMat);
    wristCuff.rotation.x = Math.PI / 2;
    wristCuff.position.y = -0.235;
    if (opts.armBandColor !== undefined) {
      const wMat = track(new THREE.MeshStandardMaterial({ color: opts.armBandColor, roughness: 0.45, metalness: 0.55 }));
      const wBand = new THREE.Mesh(track(new THREE.TorusGeometry(0.041, 0.008, 8, 16)), wMat);
      wBand.rotation.x = Math.PI / 2;
      wBand.position.y = -0.21;
      foreGrp.add(wBand);
    }
    if (opts.goldCuffs) {
      for (const cy of [-0.19, -0.215]) {
        const stripe = new THREE.Mesh(track(new THREE.TorusGeometry(0.043, 0.006, 8, 16)), buckleMat);
        stripe.rotation.x = Math.PI / 2;
        stripe.position.y = cy;
        foreGrp.add(stripe);
      }
    }
    const palm = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.03, 0.03, 8, 12)), skinMat);
    palm.scale.set(1.12, 1.0, 0.56);
    palm.position.y = -0.28;
    const fingerGroup = new THREE.Group();
    fingerGroup.position.y = -0.312;
    for (let f = 0; f < 4; f++) {
      const fx = -0.022 + f * 0.015;
      const flen = f === 1 || f === 2 ? 0.043 : 0.035;
      const finger = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.007, flen, 6, 8)), skinMat);
      finger.position.set(fx, -flen * 0.5, 0.007);
      finger.rotation.x = 0.24;
      fingerGroup.add(finger);
    }
    const thumb = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.011, 0.034, 6, 8)), skinMat);
    thumb.position.set(side * -0.034, -0.278, 0.022);
    thumb.rotation.z = side * 0.54;
    thumb.rotation.x = -0.2;
    foreGrp.add(forearm, wristCuff, palm, fingerGroup, thumb);
    shGrp.add(upper, elbow, foreGrp);
    torsoPivot.add(shGrp);
    armPivots.push(shGrp);
    forearmPivots.push(foreGrp);
  });

  // Smooth curved neck tapering gently into trapezius
  const neckProfile = [
    new THREE.Vector2(0.072, -0.02),
    new THREE.Vector2(0.058, 0.04),
    new THREE.Vector2(0.055, 0.095),
    new THREE.Vector2(0.06, 0.125),
  ];
  const neck = new THREE.Mesh(track(new THREE.LatheGeometry(neckProfile, 20)), skinMat);
  neck.position.set(0, 0.575, 0.005);

  // Vertex-sculpted high-resolution human head (tapered chin/jaw, soft cheekbones, brow & occiput!)
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 0.745, 0.01);
  headGrp.rotation.y = 0.02;

  const headGeo = track(new THREE.SphereGeometry(0.115, 32, 24));
  const hPos = headGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < hPos.count; i++) {
    let x = hPos.getX(i);
    let y = hPos.getY(i);
    let z = hPos.getZ(i);
    // Notice SphereGeometry has u=0.5 along +X; we sculpt in local coords where +X is forward face, then rotateY(-PI/2)
    const lowerT = THREE.MathUtils.clamp(-y / 0.115, 0, 1);
    // Taper jaw smoothly down toward natural human chin
    const jawTaper = 1 - lowerT * lowerT * 0.24;
    z *= jawTaper * 0.92;
    if (x > 0) {
      // Gentle brow ridge & cheek fullness
      const cheek = Math.exp(-Math.pow((y + 0.015) / 0.036, 2)) * Math.exp(-Math.pow(Math.abs(z) - 0.05, 2) / 0.0022);
      const brow = Math.exp(-Math.pow((y - 0.036) / 0.016, 2)) * 0.006;
      x += cheek * 0.009 + brow;
      // Forward chin protrusion at bottom center
      const chin = Math.exp(-Math.pow((y + 0.088) / 0.028, 2)) * Math.exp(-Math.pow(z / 0.04, 2));
      x += chin * 0.014;
    } else {
      // Smooth rounded occiput
      x *= 1.04;
    }
    y *= 1.1;
    hPos.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();
  const cranium = new THREE.Mesh(headGeo, faceMat);
  cranium.rotation.y = -Math.PI / 2;
  headGrp.add(cranium);

  // Softly sculpted organic nose (curved bridge + rounded tip + gentle nostril wings — zero cone!)
  const noseBridge = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.012, 0.034, 8, 12)), skinMat);
  noseBridge.rotation.x = -0.36;
  noseBridge.position.set(0, -0.002, 0.112);
  const noseTip = new THREE.Mesh(track(new THREE.SphereGeometry(0.015, 12, 10)), skinMat);
  noseTip.scale.set(1.15, 0.88, 0.95);
  noseTip.position.set(0, -0.02, 0.123);
  headGrp.add(noseBridge, noseTip);
  for (const nx of [-0.012, 0.012]) {
    const nostrilWing = new THREE.Mesh(track(new THREE.SphereGeometry(0.009, 10, 8)), skinMat);
    nostrilWing.scale.set(1.0, 0.78, 1.1);
    nostrilWing.position.set(nx, -0.024, 0.114);
    headGrp.add(nostrilWing);
  }

  // Organic curved C-helix ears with soft earlobes
  const conchaMat = track(
    new THREE.MeshStandardMaterial({ color: Math.max(0, skinHex - 0x221b16), roughness: 0.8 })
  );
  for (const side of [-1, 1]) {
    const earOuter = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.018, 0.006, 8, 16, Math.PI * 1.45)),
      skinMat
    );
    earOuter.rotation.y = Math.PI / 2;
    earOuter.rotation.z = side > 0 ? -0.45 : -0.45;
    earOuter.scale.set(0.85, 1.25, 0.7);
    earOuter.position.set(side * 0.098, -0.002, -0.005);
    const earlobe = new THREE.Mesh(track(new THREE.SphereGeometry(0.011, 10, 8)), skinMat);
    earlobe.position.set(side * 0.097, -0.024, -0.003);
    const earInner = new THREE.Mesh(track(new THREE.SphereGeometry(0.011, 8, 8)), conchaMat);
    earInner.scale.set(0.55, 1.1, 0.8);
    earInner.position.set(side * 0.1, -0.004, -0.004);
    headGrp.add(earOuter, earlobe, earInner);
  }

  // Natural subtle asymmetry in head pose so nobody stands like a mannequin
  headGrp.rotation.y = (rng() - 0.5) * 0.09;
  headGrp.rotation.z = (rng() - 0.5) * 0.05;

  // Crisp 3D eyeball assemblies (warm white sclera, colored iris, pupil, specular glint) so eyes are ALWAYS vividly visible!
  const scleraMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf9f6f0, roughness: 0.14, metalness: 0.02 })
  );
  const irisMat = track(
    new THREE.MeshStandardMaterial({ color: eyeColor, roughness: 0.22, metalness: 0.05 })
  );
  const pupilMat = track(new THREE.MeshBasicMaterial({ color: 0x090d14 }));
  const glintMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const lashMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1a1310, roughness: 0.85 })
  );
  const blinkLids: THREE.Mesh[] = [];
  const lidMat = track(new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.68 }));
  const eyeGazeOffset = (rng() - 0.5) * 0.004;
  for (const side of [-1, 1]) {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(side * 0.032, 0.011, 0.097);
    eyeGrp.rotation.y = side * 0.24;

    const sclera = new THREE.Mesh(track(new THREE.SphereGeometry(0.0185, 16, 12)), scleraMat);
    sclera.scale.set(1.06, 0.78, 0.62);
    const iris = new THREE.Mesh(track(new THREE.SphereGeometry(0.0102, 14, 10)), irisMat);
    iris.scale.set(1.0, 1.0, 0.42);
    iris.position.set(eyeGazeOffset, 0, 0.0085);
    const pupil = new THREE.Mesh(track(new THREE.SphereGeometry(0.0052, 10, 8)), pupilMat);
    pupil.scale.set(1.0, 1.0, 0.42);
    pupil.position.set(eyeGazeOffset, 0, 0.0116);
    const glint = new THREE.Mesh(track(new THREE.SphereGeometry(0.0024, 8, 6)), glintMat);
    glint.position.set(eyeGazeOffset - 0.0032, 0.0032, 0.0138);
    // Crisp sculpted upper lash arch giving realistic hooded eye definition
    const lash = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.0175, 0.0028, 6, 14, Math.PI * 0.82)),
      lashMat
    );
    lash.rotation.z = Math.PI * 0.09;
    lash.scale.set(1.04, 0.76, 0.85);
    lash.position.set(0, 0.001, 0.008);
    // Tiny sculpted brow ridge arch directly above visible eye
    const browArc = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.0044, 0.022, 4, 8)),
      track(new THREE.MeshStandardMaterial({ color: age === 'senior' ? 0xc8ccd4 : hairHex, roughness: 0.88 }))
    );
    browArc.rotation.z = Math.PI / 2 - side * (opts.expression === 'stern' ? -0.22 : opts.expression === 'worried' ? 0.22 : 0.06);
    browArc.scale.set(1.0, 1.0, 0.72);
    browArc.position.set(0, 0.024, 0.0075);

    eyeGrp.add(sclera, iris, pupil, glint, lash, browArc);
    headGrp.add(eyeGrp);

    // Curved skin-toned blinking eyelid seated snugly right in front of the 3D eyeball
    const lid = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.021, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      lidMat
    );
    lid.position.set(side * 0.032, 0.012, 0.104);
    lid.scale.set(1.06, 0.06, 0.58);
    lid.rotation.y = side * 0.24;
    lid.rotation.x = 0.22;
    lid.visible = false;
    headGrp.add(lid);
    blinkLids.push(lid);
  }

  // Optional delicate wire-rimmed glasses sitting naturally across nose bridge & ears
  if (opts.glasses) {
    const frameMat = track(
      new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.85, roughness: 0.28 })
    );
    const lensMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xdbeafe,
        transparent: true,
        opacity: 0.22,
        roughness: 0.08,
        metalness: 0.2,
      })
    );
    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.024, 0.0028, 8, 18)), frameMat);
      rim.position.set(side * 0.038, 0.013, 0.123);
      rim.rotation.y = side * 0.14;
      const lens = new THREE.Mesh(track(new THREE.CircleGeometry(0.023, 16)), lensMat);
      lens.position.set(side * 0.038, 0.013, 0.123);
      lens.rotation.y = side * 0.14;
      const temple = new THREE.Mesh(track(new THREE.CylinderGeometry(0.002, 0.002, 0.12, 6)), frameMat);
      temple.rotation.x = Math.PI / 2;
      temple.position.set(side * 0.066, 0.014, 0.062);
      temple.rotation.z = side * 0.26;
      headGrp.add(rim, lens, temple);
    }
    const bridge = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0022, 0.0022, 0.028, 6)), frameMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.017, 0.128);
    headGrp.add(bridge);
  }

  // Distinct hairstyles: short, wavy, receding, bald horseshoe, bun, and animated swinging ponytail!
  const hatType = opts.hatType ?? 'hair';
  let ponytailPivot: THREE.Group | undefined;
  if (hairStyle === 'bald') {
    const backRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.098, 0.022, 10, 22, Math.PI * 1.15)),
      hairMat
    );
    backRing.rotation.x = Math.PI / 2 + 0.18;
    backRing.rotation.z = Math.PI * 0.92;
    backRing.position.set(0, -0.006, -0.018);
    headGrp.add(backRing);
  } else {
    const capArc = hairStyle === 'receding' ? Math.PI * 0.44 : Math.PI * 0.56;
    const hairCap = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.117, 26, 18, 0, Math.PI * 2, 0, capArc)),
      hairMat
    );
    hairCap.scale.set(0.94, hairStyle === 'receding' ? 0.98 : 1.1, hairStyle === 'receding' ? 0.96 : 1.04);
    hairCap.position.set(0, hairStyle === 'receding' ? 0.032 : 0.02, hairStyle === 'receding' ? -0.024 : 0);
    const backHair = new THREE.Mesh(track(new THREE.SphereGeometry(0.102, 20, 14)), hairMat);
    backHair.scale.set(0.92, 0.96, 0.74);
    backHair.position.set(0, -0.008, -0.048);
    headGrp.add(hairCap, backHair);

    if (hairStyle === 'wavy') {
      for (const [wx, wy, wz, ws] of [
        [-0.065, 0.088, 0.048, 0.038],
        [0.055, 0.092, 0.052, 0.036],
        [0, 0.104, 0.062, 0.042],
        [-0.092, 0.02, -0.025, 0.035],
        [0.092, 0.018, -0.025, 0.035],
      ]) {
        const curl = new THREE.Mesh(track(new THREE.SphereGeometry(ws, 12, 10)), hairMat);
        curl.position.set(wx, wy, wz);
        headGrp.add(curl);
      }
    } else if (hairStyle === 'bun') {
      const bun = new THREE.Mesh(track(new THREE.SphereGeometry(0.056, 14, 12)), hairMat);
      bun.position.set(0, -0.005, -0.125);
      headGrp.add(bun);
    } else if (hairStyle === 'ponytail') {
      ponytailPivot = new THREE.Group();
      ponytailPivot.position.set(0, 0.028, -0.11);
      ponytailPivot.rotation.x = 0.26;
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, -0.08, -0.055),
        new THREE.Vector3(0, -0.19, -0.062),
        new THREE.Vector3(0, -0.27, -0.04),
      ]);
      const tail = new THREE.Mesh(track(new THREE.TubeGeometry(tailCurve, 12, 0.029, 10, false)), hairMat);
      const tie = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.028, 0.008, 8, 14)),
        track(new THREE.MeshStandardMaterial({ color: opts.scarfColor ?? 0xdc2626, roughness: 0.72 }))
      );
      tie.rotation.x = Math.PI / 2 - 0.3;
      tie.position.set(0, -0.01, -0.008);
      ponytailPivot.add(tail, tie);
      headGrp.add(ponytailPivot);
    }
  }
  if (hairStyle !== 'bald' && !isFemale) {
    for (const sx of [-1, 1]) {
      const sideburn = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.011, 0.042, 6, 8)), hairMat);
      sideburn.scale.set(0.65, 1.0, 1.2);
      sideburn.position.set(sx * 0.092, 0.004, 0.032);
      headGrp.add(sideburn);
    }
  }

  if (hatType === 'cap' || hatType === 'captain') {
    const dome = new THREE.Mesh(
      track(
        new THREE.CylinderGeometry(
          hatType === 'captain' ? 0.145 : 0.116,
          0.118,
          hatType === 'captain' ? 0.082 : 0.072,
          24
        )
      ),
      hatMat
    );
    dome.position.y = 0.086;
    const bandMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38 }));
    if (hatType === 'captain') {
      const band = new THREE.Mesh(track(new THREE.CylinderGeometry(0.121, 0.12, 0.035, 24)), bandMat);
      band.position.y = 0.052;
      const chinStrap = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.121, 0.006, 8, 22, Math.PI * 0.92)),
        buckleMat
      );
      chinStrap.rotation.x = Math.PI / 2 + 0.12;
      chinStrap.rotation.z = -Math.PI * 0.96;
      chinStrap.position.set(0, 0.045, 0.005);
      const badge = new THREE.Mesh(track(new THREE.SphereGeometry(0.019, 10, 8)), buckleMat);
      badge.position.set(0, 0.076, 0.122);
      headGrp.add(band, chinStrap, badge);
    }
    if (opts.pompom) {
      const pom = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.024, 12, 10)),
        track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.9 }))
      );
      pom.position.set(0, 0.128, 0.01);
      headGrp.add(pom);
    }
    const brim = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.108, 0.128, 0.015, 22, 1, false, -Math.PI * 0.45, Math.PI * 0.9)),
      hatType === 'captain' ? bandMat : hatMat
    );
    brim.position.set(0, 0.036, 0.092);
    brim.rotation.x = 0.15;
    headGrp.add(dome, brim);
  } else if (hatType === 'hardhat') {
    const shell = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.132, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      hatMat
    );
    shell.scale.set(0.96, 1.03, 1.08);
    shell.position.y = 0.022;
    const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.125, 0.016, 10, 24)), hatMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.02;
    const ridge = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.016, 0.18, 6, 10)), hatMat);
    ridge.rotation.x = Math.PI / 2;
    ridge.position.y = 0.145;
    headGrp.add(shell, rim, ridge);
  } else if (hatType === 'beanie') {
    const knit = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.122, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.6)),
      hatMat
    );
    knit.scale.set(0.95, 1.15, 1.05);
    knit.position.y = 0.035;
    const cuff = new THREE.Mesh(track(new THREE.TorusGeometry(0.112, 0.022, 10, 24)), hatMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = 0.04;
    headGrp.add(knit, cuff);
  } else if (hatType === 'beret') {
    const beretGrp = new THREE.Group();
    beretGrp.position.set(0.022, 0.098, -0.01);
    beretGrp.rotation.z = -0.22;
    const disc = new THREE.Mesh(track(new THREE.SphereGeometry(0.155, 26, 16)), hatMat);
    disc.scale.set(1.12, 0.34, 1.1);
    const stem = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.008, 0.032, 6, 8)), hatMat);
    stem.position.y = 0.056;
    beretGrp.add(disc, stem);
    headGrp.add(beretGrp);
  }

  // Optional cloth/leather sweatband/headband for galley rowers & hortator drummer
  if (opts.headbandColor !== undefined) {
    const hbMat = track(new THREE.MeshStandardMaterial({ color: opts.headbandColor, roughness: 0.72 }));
    const hb = new THREE.Mesh(track(new THREE.TorusGeometry(0.114, 0.013, 8, 28)), hbMat);
    hb.rotation.x = Math.PI / 2 + 0.08;
    hb.position.set(0, 0.042, 0.006);
    const knot = new THREE.Mesh(track(new THREE.SphereGeometry(0.018, 8, 8)), hbMat);
    knot.position.set(0, 0.032, -0.116);
    headGrp.add(hb, knot);
  }

  // Classic French handlebar mustache (smoothly tapered curves!)
  if (opts.mustache) {
    const stacheMat = track(new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.85 }));
    for (const mx of [-1, 1]) {
      const mCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.036, 0.112),
        new THREE.Vector3(mx * 0.034, -0.04, 0.109),
        new THREE.Vector3(mx * 0.062, -0.028, 0.095),
      ]);
      headGrp.add(new THREE.Mesh(track(new THREE.TubeGeometry(mCurve, 10, 0.011, 8, false)), stacheMat));
    }
  }

  // Smoothly draped foulard neck scarf using curved tubes
  if (opts.scarfColor !== undefined) {
    const scarfMat = track(new THREE.MeshStandardMaterial({ color: opts.scarfColor, roughness: 0.78 }));
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.094, 0.03, 12, 24)), scarfMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.568, 0.01);
    const t1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.032, 0.55, 0.095),
      new THREE.Vector3(0.058, 0.46, 0.155),
      new THREE.Vector3(0.072, 0.34, 0.165),
    ]);
    const t2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.024, 0.55, 0.095),
      new THREE.Vector3(-0.038, 0.47, 0.152),
      new THREE.Vector3(-0.046, 0.39, 0.158),
    ]);
    torsoPivot.add(
      ring,
      new THREE.Mesh(track(new THREE.TubeGeometry(t1, 10, 0.024, 8, false)), scarfMat),
      new THREE.Mesh(track(new THREE.TubeGeometry(t2, 10, 0.02, 8, false)), scarfMat)
    );
  }

  // Golden crusty French baguette tucked neatly under left arm!
  if (opts.baguette) {
    const breadMat = track(new THREE.MeshStandardMaterial({ color: 0xd49a47, roughness: 0.85 }));
    const scoreMat = track(new THREE.MeshStandardMaterial({ color: 0xf4dca3, roughness: 0.9 }));
    const loaf = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.048, 0.52, 6, 10)), breadMat);
    loaf.rotation.x = Math.PI / 2 - 0.15;
    loaf.position.set(-0.24, 0.34, 0.16);
    torsoPivot.add(loaf);
    for (const sz of [-0.14, 0.0, 0.14]) {
      const score = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.015, 0.04)), scoreMat);
      score.position.set(-0.24, 0.39 + sz * 0.14, 0.16 + sz);
      score.rotation.y = 0.45;
      torsoPivot.add(score);
    }
  }

  torsoPivot.add(neck, headGrp);

  // Store animation pivots for live walking, waving, rowing, blinking, ponytail sway & human kinematics!
  root.userData.leftLeg = legPivots[0];
  root.userData.rightLeg = legPivots[1];
  root.userData.leftKnee = kneePivots[0];
  root.userData.rightKnee = kneePivots[1];
  root.userData.leftArm = armPivots[0];
  root.userData.rightArm = armPivots[1];
  root.userData.leftForearm = forearmPivots[0];
  root.userData.rightForearm = forearmPivots[1];
  root.userData.torso = torsoPivot;
  root.userData.head = headGrp;
  root.userData.blinkLids = blinkLids;
  root.userData.seed = seed;
  if (ponytailPivot) root.userData.ponytail = ponytailPivot;
  return root;
}

/** Organic gnarly bark texture */
function createBarkTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5c4939';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 95; i++) {
    const x = Math.random() * 256;
    const w = 2 + Math.random() * 9;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(38, 28, 20, 0.5)' : i % 3 === 1 ? 'rgba(138, 120, 98, 0.34)' : 'rgba(84, 72, 56, 0.42)';
    ctx.fillRect(x, 0, w, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Mottled aged terracotta ceramic pot texture */
function createTerracottaTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#b76240';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 42; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 14 + Math.random() * 38;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(218, 148, 110, 0.22)' : 'rgba(85, 42, 24, 0.22)');
    g.addColorStop(1, 'rgba(183, 98, 64, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Subtle lime mineral band near bottom
  const lime = ctx.createLinearGradient(0, 195, 0, 256);
  lime.addColorStop(0, 'rgba(235, 225, 210, 0)');
  lime.addColorStop(1, 'rgba(235, 225, 210, 0.22)');
  ctx.fillStyle = lime;
  ctx.fillRect(0, 195, 256, 61);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** High-resolution 512x512 alpha-cutout Mediterranean olive/laurel leaf sprig texture */
function createLeafSprigTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);
  // Woody branching stems radiating delicately
  ctx.strokeStyle = 'rgba(72, 56, 38, 0.85)';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(256, 460);
  ctx.quadraticCurveTo(246, 260, 256, 86);
  ctx.stroke();
  ctx.lineWidth = 3.5;
  for (const [tx, ty, cx, cy] of [
    [136, 178, 198, 256],
    [376, 168, 314, 248],
    [152, 310, 212, 336],
    [364, 304, 302, 336],
  ]) {
    ctx.beginPath();
    ctx.moveTo(254, cy);
    ctx.quadraticCurveTo(cx, cy - 28, tx, ty);
    ctx.stroke();
  }

  const leafColors = ['#2d5630', '#3f6f3b', '#568049', '#6f9058', '#839d72', '#487442', '#356035'];
  for (let i = 0; i < 128; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.sqrt(Math.random()) * 195;
    const cx = 256 + Math.cos(angle) * dist;
    const cy = 256 + Math.sin(angle) * dist;
    const rAng = angle + (Math.random() - 0.5) * 0.85;
    const rx = 28 + Math.random() * 24;
    const ry = 8.5 + Math.random() * 6.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rAng);
    const lGrad = ctx.createLinearGradient(-rx, 0, rx, 0);
    lGrad.addColorStop(0, leafColors[i % leafColors.length]);
    lGrad.addColorStop(1, leafColors[(i + 3) % leafColors.length]);
    ctx.fillStyle = lGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(205, 224, 185, 0.32)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.88, 0);
    ctx.lineTo(rx * 0.88, 0);
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** High-detail 512x512 alpha-cutout maritime pine needle bough texture (for Basque coastal hills!) */
export function createPineBoughTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);
  // Central reddish woody twigs fanning outward
  ctx.strokeStyle = 'rgba(84, 54, 34, 0.88)';
  ctx.lineCap = 'round';
  const fanAngles = [-1.1, -0.58, 0, 0.58, 1.1];
  fanAngles.forEach((fa, fi) => {
    const ex = 256 + Math.sin(fa) * 185;
    const ey = 256 + Math.cos(fa) * -175 + 75;
    ctx.lineWidth = 6 - (fi % 2);
    ctx.beginPath();
    ctx.moveTo(256, 360);
    ctx.quadraticCurveTo(256 + Math.sin(fa) * 85, 275, ex, ey);
    ctx.stroke();
  });
  // Hundreds of fine radiating dark-to-olive pine needles clustered along each tuft
  const needleCols = ['#173820', '#1f4929', '#2b5d33', '#3a6f3d', '#4c7e47', '#234f2c'];
  for (let tuft = 0; tuft < 22; tuft++) {
    const a = (tuft / 22) * Math.PI * 2;
    const dr = tuft < 6 ? Math.random() * 55 : 68 + Math.random() * 115;
    const tx = 256 + Math.cos(a) * dr;
    const ty = 256 + Math.sin(a) * dr * 0.86;
    for (let n = 0; n < 34; n++) {
      const na = (n / 34) * Math.PI * 2 + Math.random() * 0.25;
      const len = 34 + Math.random() * 44;
      ctx.strokeStyle = needleCols[(tuft + n) % needleCols.length];
      ctx.lineWidth = 2.6 + Math.random() * 1.4;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + Math.cos(na) * len, ty + Math.sin(na) * len);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** High-detail 512x512 alpha-cutout Basque oak/beech leaf cluster texture (soft organic canopy silhouettes!) */
export function createOakFoliageClusterTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(66, 48, 32, 0.72)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(256, 460);
  ctx.quadraticCurveTo(252, 260, 262, 110);
  ctx.stroke();

  const shades = ['#254a26', '#336130', '#45763a', '#5a8742', '#6e944b', '#3a6633'];
  for (let i = 0; i < 115; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random()) * 195;
    const cx = 256 + Math.cos(ang) * rad;
    const cy = 256 + Math.sin(ang) * rad;
    const lAng = ang + (Math.random() - 0.5) * 1.2;
    const s = 18 + Math.random() * 24;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(lAng);
    ctx.fillStyle = shades[i % shades.length];
    // Lobed oak-leaf silhouette
    ctx.beginPath();
    ctx.moveTo(-s * 1.1, 0);
    ctx.quadraticCurveTo(-s * 0.5, -s * 0.65, 0, -s * 0.42);
    ctx.quadraticCurveTo(s * 0.5, -s * 0.72, s * 1.1, 0);
    ctx.quadraticCurveTo(s * 0.5, s * 0.72, 0, s * 0.42);
    ctx.quadraticCurveTo(-s * 0.5, s * 0.65, -s * 1.1, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(182, 212, 145, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.9, 0);
    ctx.lineTo(s * 0.9, 0);
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** High-detail 512x512 alpha-cutout coastal fern, grass & flowering gorse/heather bush card */
export function createCoastalShrubFernTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);
  // Arching lush grass blades & fern fronds emerging from bottom center
  const greens = ['#264c27', '#356232', '#49783b', '#5e8843', '#2e582d'];
  for (let i = 0; i < 48; i++) {
    const spread = ((i / 47) - 0.5) * 1.9;
    const h = 165 + Math.random() * 245;
    const ctrlX = 256 + spread * 120;
    const tipX = 256 + spread * 210;
    const tipY = 485 - h;
    ctx.strokeStyle = greens[i % greens.length];
    ctx.lineWidth = 6 + Math.random() * 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256 + spread * 55, 495);
    ctx.quadraticCurveTo(ctrlX, 495 - h * 0.55, tipX, tipY);
    ctx.stroke();
    // Side fern leaflets on taller fronds
    if (i % 2 === 0) {
      for (let l = 1; l <= 5; l++) {
        const t = l / 6;
        const lx = (1 - t) * (1 - t) * (256 + spread * 55) + 2 * (1 - t) * t * ctrlX + t * t * tipX;
        const ly = (1 - t) * (1 - t) * 495 + 2 * (1 - t) * t * (495 - h * 0.55) + t * t * tipY;
        const ls = 18 * (1 - t * 0.45);
        ctx.fillStyle = greens[(i + l) % greens.length];
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(lx + side * ls * 0.7, ly, ls, 4.5, side * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  // Delicate Basque golden gorse (ajonc) & subtle violet heather blooms
  for (let f = 0; f < 46; f++) {
    const fx = 90 + Math.random() * 332;
    const fy = 120 + Math.random() * 240;
    ctx.fillStyle = f % 3 === 0 ? '#9c6aad' : '#e6b42c';
    ctx.beginPath();
    ctx.arc(fx, fy, 4.5 + Math.random() * 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** High-detail decorative terracotta urn with gnarled branching Mediterranean olive tree (wind-sway ready!) */
export function buildRealisticPottedTree(seed: number, track: TrackFn): THREE.Group {
  const g = new THREE.Group();
  const rnd = (n: number) => {
    const x = Math.sin(seed * 91.7 + n * 17.3) * 43758.5453;
    return x - Math.floor(x);
  };

  // Sculpted LatheGeometry terracotta urn with flared foot, belly rings & rolled collar
  const potProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.46, 0.08),
    new THREE.Vector2(0.44, 0.14),
    new THREE.Vector2(0.56, 0.36),
    new THREE.Vector2(0.64, 0.56),
    new THREE.Vector2(0.66, 0.68),
    new THREE.Vector2(0.72, 0.72),
    new THREE.Vector2(0.72, 0.82),
    new THREE.Vector2(0.62, 0.82),
    new THREE.Vector2(0.56, 0.71),
  ];
  const potMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createTerracottaTexture()),
      roughness: 0.76,
      metalness: 0.04,
    })
  );
  g.add(new THREE.Mesh(track(new THREE.LatheGeometry(potProfile, 26)), potMat));

  // Decorative molded urn belt ring
  const urnBand = new THREE.Mesh(track(new THREE.TorusGeometry(0.645, 0.025, 8, 26)), potMat);
  urnBand.rotation.x = Math.PI / 2;
  urnBand.position.y = 0.56;
  g.add(urnBand);

  // Dark mulch mound + river pebbles + tiny lavender/rosemary tuft at base
  const soilMat = track(new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.96 }));
  const soil = new THREE.Mesh(track(new THREE.SphereGeometry(0.58, 18, 10)), soilMat);
  soil.scale.set(1, 0.24, 1);
  soil.position.y = 0.7;
  g.add(soil);
  const pebbleMat = track(new THREE.MeshStandardMaterial({ color: 0x9b948b, roughness: 0.86 }));
  for (let p = 0; p < 12; p++) {
    const pa = (p / 12) * Math.PI * 2 + rnd(p) * 0.5;
    const pr = 0.2 + rnd(p + 20) * 0.28;
    const peb = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.052, 0)), pebbleMat);
    peb.scale.set(1.25, 0.55, 0.95);
    peb.position.set(Math.cos(pa) * pr, 0.79, Math.sin(pa) * pr);
    g.add(peb);
  }

  // Tapered gnarled twisted trunk built from 3 smoothly overlapping curved segments
  const barkMat = track(
    new THREE.MeshStandardMaterial({ map: track(createBarkTexture()), roughness: 0.95 })
  );
  const trunkPts = [
    new THREE.Vector3(0, 0.7, 0),
    new THREE.Vector3((rnd(1) - 0.5) * 0.18, 1.18, (rnd(2) - 0.5) * 0.18),
    new THREE.Vector3((rnd(3) - 0.5) * 0.24, 1.72, (rnd(4) - 0.5) * 0.24),
    new THREE.Vector3((rnd(5) - 0.5) * 0.14, 2.28, (rnd(6) - 0.5) * 0.14),
  ];
  const trunkCurve = new THREE.CatmullRomCurve3(trunkPts);
  g.add(new THREE.Mesh(track(new THREE.TubeGeometry(trunkCurve, 14, 0.095, 10, false)), barkMat));
  // Lower thick gnarled collar segment
  const lowCurve = new THREE.CatmullRomCurve3([
    trunkPts[0],
    trunkPts[0].clone().lerp(trunkPts[1], 0.65),
  ]);
  g.add(new THREE.Mesh(track(new THREE.TubeGeometry(lowCurve, 8, 0.13, 10, false)), barkMat));
  // Subtle braided secondary stem wrapping trunk for realistic Mediterranean olive character
  const twistCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 0.72, -0.05),
    new THREE.Vector3(-0.07, 1.25, 0.08),
    new THREE.Vector3(0.06, 1.85, 0.03),
  ]);
  g.add(new THREE.Mesh(track(new THREE.TubeGeometry(twistCurve, 10, 0.052, 8, false)), barkMat));

  // Root flares anchoring naturally into soil
  for (let r = 0; r < 4; r++) {
    const ra = (r / 4) * Math.PI * 2 + rnd(r + 5);
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.96, 0),
      new THREE.Vector3(Math.cos(ra) * 0.2, 0.8, Math.sin(ra) * 0.2),
      new THREE.Vector3(Math.cos(ra) * 0.36, 0.7, Math.sin(ra) * 0.36),
    ]);
    g.add(new THREE.Mesh(track(new THREE.TubeGeometry(rCurve, 6, 0.042, 6, false)), barkMat));
  }

  // Crown group pivot (allows gentle realistic coastal wind sway in update()!)
  const crownGroup = new THREE.Group();
  crownGroup.position.set(trunkPts[3].x, 2.1, trunkPts[3].z);
  g.add(crownGroup);
  g.userData.crownGroup = crownGroup;

  const leafTex = track(createLeafSprigTexture());
  const leafCardMat = track(
    new THREE.MeshStandardMaterial({
      map: leafTex,
      alphaTest: 0.28,
      side: THREE.DoubleSide,
      roughness: 0.84,
      metalness: 0.02,
    })
  );
  const foliageTints = [0x3c6b3a, 0x4b7b43, 0x628c52, 0x345e32];
  const oliveMat = track(new THREE.MeshStandardMaterial({ color: 0x3e4d24, roughness: 0.52 }));
  const crownCenters: THREE.Vector3[] = [];

  const numBranches = 6;
  for (let b = 0; b < numBranches; b++) {
    const ang = (b / numBranches) * Math.PI * 2 + rnd(b + 10) * 0.55;
    const reach = 0.72 + rnd(b + 40) * 0.52;
    const height = 0.65 + rnd(b + 50) * 0.75;
    const startPt = new THREE.Vector3(0, rnd(b + 28) * 0.25, 0);
    const midPt = new THREE.Vector3(
      Math.cos(ang) * reach * 0.5,
      height * 0.55,
      Math.sin(ang) * reach * 0.5
    );
    const tipPt = new THREE.Vector3(Math.cos(ang) * reach, height, Math.sin(ang) * reach);
    const bCurve = new THREE.CatmullRomCurve3([startPt, midPt, tipPt]);
    crownGroup.add(
      new THREE.Mesh(track(new THREE.TubeGeometry(bCurve, 8, 0.036, 7, false)), barkMat)
    );
    crownCenters.push(tipPt);

    for (const dir of [-1, 1]) {
      const subAng = ang + dir * (0.58 + rnd(b + 60) * 0.25);
      const subTip = new THREE.Vector3(
        midPt.x + Math.cos(subAng) * 0.48,
        midPt.y + 0.38 + rnd(b + 65 + dir) * 0.28,
        midPt.z + Math.sin(subAng) * 0.48
      );
      crownGroup.add(
        new THREE.Mesh(
          track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([midPt, subTip]), 5, 0.02, 5, false)),
          barkMat
        )
      );
      crownCenters.push(subTip);
    }
  }
  crownCenters.push(new THREE.Vector3(0, 1.38, 0));

  const cardGeo = track(new THREE.PlaneGeometry(0.96, 0.96));
  // Soft flowering rosemary/lavender sprigs tucked around terracotta urn base pebbles
  const lavMat = track(new THREE.MeshStandardMaterial({ color: 0x7c5ca8, roughness: 0.9 }));
  const herbMat = track(new THREE.MeshStandardMaterial({ color: 0x456b42, roughness: 0.92 }));
  for (let h = 0; h < 6; h++) {
    const ha = (h / 6) * Math.PI * 2 + rnd(h + 90);
    const hx = Math.cos(ha) * 0.38;
    const hz = Math.sin(ha) * 0.38;
    const sprig = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.016, 0.14, 4, 6)), herbMat);
    sprig.position.set(hx, 0.84, hz);
    sprig.rotation.set(Math.sin(ha) * 0.38, 0, -Math.cos(ha) * 0.38);
    g.add(sprig);
    if (h % 2 === 0) {
      const bloom = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.018, 0.06, 4, 6)), lavMat);
      bloom.position.set(hx * 1.12, 0.92, hz * 1.12);
      g.add(bloom);
    }
  }

  // Lush airy alpha-cutout olive leaf sprays (ZERO faceted icosahedron blobs!)
  crownCenters.forEach((center, idx) => {
    for (let k = 0; k < 7; k++) {
      const card = new THREE.Mesh(cardGeo, leafCardMat);
      card.position.set(
        center.x + (rnd(idx * 7 + k) - 0.5) * 0.56,
        center.y + (rnd(idx * 11 + k) - 0.42) * 0.4,
        center.z + (rnd(idx * 13 + k) - 0.5) * 0.56
      );
      card.rotation.set(
        (rnd(idx + k * 3) - 0.5) * 1.55,
        (k / 7) * Math.PI * 2 + rnd(idx + k) * 0.5,
        (rnd(idx + k * 5) - 0.5) * 0.95
      );
      card.scale.setScalar(0.68 + rnd(idx * 5 + k) * 0.52);
      crownGroup.add(card);
    }
    // Tiny subtle olive clusters tucked naturally under twigs
    if (idx % 3 === 0) {
      const olive = new THREE.Mesh(track(new THREE.SphereGeometry(0.034, 8, 8)), oliveMat);
      olive.scale.set(0.84, 1.24, 0.84);
      olive.position.set(center.x + 0.08, center.y - 0.14, center.z - 0.06);
      crownGroup.add(olive);
    }
  });

  return g;
}

/** Painted boat name / registration plate canvas texture */
function createBoatTextTexture(
  text: string,
  subtext: string | null,
  bg: string,
  fg: string,
  pill = false
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  if (pill) {
    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(16, 18, 480, 92, 42);
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.stroke();
  } else {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
  }
  ctx.fillStyle = fg;
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, subtext ? 46 : 66);
  if (subtext) {
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText(subtext, 256, 94);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Braided turquoise-green fishing net drum canvas texture */
function createTrawlNetTexture(hex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.lineWidth = 3;
  for (let i = -256; i < 512; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i + 256, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(200, 255, 235, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 8; y < 256; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Subtle painted ray/fish emblem on the emerald bow (homage to LA PASTENAGUE!) */
function createBowRayEmblemTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 128);
  ctx.fillStyle = 'rgba(235, 240, 230, 0.85)';
  ctx.beginPath();
  ctx.ellipse(145, 64, 52, 26, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(235, 240, 230, 0.85)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(95, 64);
  ctx.quadraticCurveTo(55, 70, 32, 48);
  ctx.stroke();
  ctx.fillStyle = 'rgba(30, 48, 36, 0.65)';
  ctx.beginPath();
  ctx.arc(178, 56, 4, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildTrawlerHullTier(
  length: number,
  width: number,
  height: number,
  material: THREE.Material,
  yBottom: number,
  track: TrackFn
): THREE.Mesh {
  const hl = length / 2;
  const hw = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hl, -hw * 0.86);
  shape.lineTo(hl * 0.2, -hw);
  shape.quadraticCurveTo(hl * 0.88, -hw * 0.72, hl, 0);
  shape.quadraticCurveTo(hl * 0.88, hw * 0.72, hl * 0.2, hw);
  shape.lineTo(-hl, hw * 0.86);
  shape.quadraticCurveTo(-hl - 0.35, 0, -hl, -hw * 0.86);

  const geo = track(
    new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.1,
      bevelSegments: 2,
    })
  );
  geo.rotateX(Math.PI / 2);
  geo.rotateY(-Math.PI / 2);
  geo.translate(0, yBottom + height, 0);
  return new THREE.Mesh(geo, material);
}

/** Authentic French coastal fishing trawler modeled after LA PASTENAGUE (IO.660600) */
export function buildFrenchTrawler(opts: TrawlerOptions, track: TrackFn): THREE.Group {
  const g = new THREE.Group();
  const s = opts.scale ?? 1.0;
  g.scale.setScalar(s);

  const hullMat = track(
    new THREE.MeshStandardMaterial({ color: opts.hullColor, roughness: 0.42, metalness: 0.18 })
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({ color: opts.trimColor, roughness: 0.45, metalness: 0.18 })
  );
  const whiteMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.38, metalness: 0.12 })
  );
  const redWaterlineMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5, metalness: 0.12 })
  );
  const blackRubberMat = track(
    new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.9, metalness: 0.06 })
  );
  const steelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.72 })
  );
  const chromeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.88 })
  );
  const rustMat = track(
    new THREE.MeshStandardMaterial({ color: 0x6f3e20, roughness: 0.86, metalness: 0.35 })
  );
  const deckMat = track(new THREE.MeshStandardMaterial({ color: 0x5c6870, roughness: 0.82 }));
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1d4055,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.1,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const netMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createTrawlNetTexture(opts.netColor ?? '#0d9488')),
      roughness: 0.88,
    })
  );
  const yellowBuoyMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48 }));
  const orangeMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.48 }));

  const lowerWhite = buildTrawlerHullTier(14.2, 4.9, 0.72, whiteMat, -0.55, track);
  const redBand = buildTrawlerHullTier(14.6, 5.15, 0.36, redWaterlineMat, 0.14, track);
  const mainHull = buildTrawlerHullTier(15.2, 5.45, 1.48, hullMat, 0.46, track);
  const rubRail = buildTrawlerHullTier(15.45, 5.65, 0.18, blackRubberMat, 1.72, track);
  const deck = buildTrawlerHullTier(14.8, 5.1, 0.12, deckMat, 1.88, track);

  const foreHull = buildTrawlerHullTier(9.4, 5.55, 1.15, whiteMat, 1.82, track);
  foreHull.position.z = 2.65;
  const foreCap = buildTrawlerHullTier(9.58, 5.72, 0.18, trimMat, 2.95, track);
  foreCap.position.z = 2.65;
  g.add(lowerWhite, redBand, mainHull, rubRail, deck, foreHull, foreCap);

  const regTex = track(createBoatTextTexture(opts.regCode, null, '#111827', '#f8fafc', true));
  const regMat = track(
    new THREE.MeshBasicMaterial({ map: regTex, transparent: true, side: THREE.DoubleSide })
  );
  const nameTex = track(
    createBoatTextTexture(opts.name, opts.portName, 'rgba(255,255,255,0)', '#155e43')
  );
  const nameMat = track(
    new THREE.MeshBasicMaterial({ map: nameTex, transparent: true, side: THREE.DoubleSide })
  );
  const rayMat = track(
    new THREE.MeshBasicMaterial({
      map: track(createBowRayEmblemTexture()),
      transparent: true,
      side: THREE.DoubleSide,
    })
  );
  [-1, 1].forEach((side) => {
    const regPlate = new THREE.Mesh(track(new THREE.PlaneGeometry(2.35, 0.62)), regMat);
    regPlate.position.set(side * 2.75, 1.25, 3.25);
    regPlate.rotation.y = side * (Math.PI / 2 - 0.19);
    g.add(regPlate);

    const sideName = new THREE.Mesh(track(new THREE.PlaneGeometry(2.4, 0.65)), nameMat);
    sideName.position.set(side * 2.86, 2.48, 0.65);
    sideName.rotation.y = side * Math.PI / 2;
    g.add(sideName);

    const porthole = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.14, 0.04, 6, 12)),
      blackRubberMat
    );
    porthole.rotation.y = Math.PI / 2;
    porthole.position.set(side * 2.84, 2.46, 3.2);
    g.add(porthole);

    if (opts.hasRayEmblem) {
      const emblem = new THREE.Mesh(track(new THREE.PlaneGeometry(1.45, 0.72)), rayMat);
      emblem.position.set(side * 2.42, 1.22, 5.2);
      emblem.rotation.y = side * (Math.PI / 2 - 0.36);
      g.add(emblem);
    }
  });

  const railPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const ang = -Math.PI * 0.45 + t * Math.PI * 0.9;
    railPts.push(new THREE.Vector3(Math.sin(ang) * 2.65, 3.92, 4.9 + Math.cos(ang) * 2.55));
  }
  const railCurve = new THREE.CatmullRomCurve3(railPts);
  g.add(new THREE.Mesh(track(new THREE.TubeGeometry(railCurve, 22, 0.04, 6, false)), chromeMat));
  const midRailPts = railPts.map((p) => new THREE.Vector3(p.x, 3.52, p.z));
  g.add(
    new THREE.Mesh(
      track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(midRailPts), 22, 0.028, 6, false)),
      chromeMat
    )
  );
  for (let i = 0; i <= 14; i += 2) {
    const p = railPts[i];
    const st = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 0.88, 6)), chromeMat);
    st.position.set(p.x, 3.5, p.z);
    g.add(st);
  }

  for (let f = 0; f < 5; f++) {
    const fl = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 10, 8)), yellowBuoyMat);
    fl.position.set(
      (f % 2 === 0 ? 1 : -1) * (1.1 + f * 0.14),
      3.22 + (f % 2) * 0.22,
      5.15 - f * 0.18
    );
    g.add(fl);
  }

  const whLower = new THREE.Mesh(track(new THREE.BoxGeometry(3.45, 0.98, 3.55)), whiteMat);
  whLower.position.set(0, 3.45, 0.65);
  const whConsole = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.6, 0.85, 0.8)),
    track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }))
  );
  whConsole.position.set(0, 3.65, 1.85);
  const whScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.6, 0.35)),
    track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
  );
  whScreen.position.set(-0.35, 4.18, 1.55);
  const whGlass = new THREE.Mesh(track(new THREE.BoxGeometry(3.38, 1.02, 3.38)), glassMat);
  whGlass.position.set(0, 4.42, 0.62);
  for (const mx of [-1.68, -0.56, 0.56, 1.68]) {
    const mF = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.06, 0.08)), whiteMat);
    mF.position.set(mx, 4.42, 2.3);
    g.add(mF);
  }
  for (const mz of [-1.05, 0.62]) {
    for (const mx of [-1.68, 1.68]) {
      const mS = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.06, 0.08)), whiteMat);
      mS.position.set(mx, 4.42, mz);
      g.add(mS);
    }
  }
  const whRoof = new THREE.Mesh(track(new THREE.BoxGeometry(3.72, 0.24, 4.05)), whiteMat);
  whRoof.position.set(0, 5.02, 0.72);
  const visor = new THREE.Mesh(track(new THREE.BoxGeometry(3.78, 0.42, 0.34)), trimMat);
  visor.position.set(0, 4.92, 2.66);
  const visorTextTex = track(createBoatTextTexture(opts.name, null, opts.trimColor, '#ffffff'));
  const visorSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.15, 0.36)),
    track(new THREE.MeshBasicMaterial({ map: visorTextTex }))
  );
  visorSign.position.set(0, 4.92, 2.84);
  g.add(whLower, whConsole, whScreen, whGlass, whRoof, visor, visorSign);

  for (const rx of [-1.25, 1.25]) {
    const raft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.32, 1.08, 12)), whiteMat);
    raft.rotation.z = Math.PI / 2;
    raft.position.set(rx, 5.45, 0.3);
    g.add(raft);
  }
  const radome = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.48, 0.24, 16)), whiteMat);
  radome.position.set(0, 5.38, 1.55);
  const mastPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.14, 4.2, 10)), steelMat);
  mastPole.position.set(0, 7.1, 0.45);
  const mastCross = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.09, 0.1)), steelMat);
  mastCross.position.set(0, 7.65, 0.45);
  const navRed = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.11, 8, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0xff2a2a }))
  );
  navRed.position.set(-1.35, 7.72, 0.45);
  const navGreen = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.11, 8, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0x22c55e }))
  );
  navGreen.position.set(1.35, 7.72, 0.45);
  g.add(radome, mastPole, mastCross, navRed, navGreen);

  for (const wx of [-1.55, 1.55]) {
    const whip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.025, 3.8, 5)), whiteMat);
    whip.position.set(wx, 6.95, 1.4);
    g.add(whip);
  }

  const exCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.95, 4.85, -1.35),
    new THREE.Vector3(0.95, 5.85, -1.35),
    new THREE.Vector3(0.95, 6.18, -1.85),
  ]);
  g.add(new THREE.Mesh(track(new THREE.TubeGeometry(exCurve, 10, 0.16, 10, false)), rustMat));

  for (const gx of [-2.25, 2.25]) {
    const leg1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.14, 4.2, 8)), steelMat);
    leg1.position.set(gx, 3.9, -4.1);
    leg1.rotation.x = 0.22;
    const leg2 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.13, 3.9, 8)), steelMat);
    leg2.position.set(gx, 3.8, -5.5);
    leg2.rotation.x = -0.24;
    g.add(leg1, leg2);

    const board = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.75, 1.35)), rustMat);
    board.position.set(gx * 1.18, 2.25, -5.75);
    board.rotation.z = gx > 0 ? -0.15 : 0.15;
    g.add(board);
  }
  const gantryBar = new THREE.Mesh(track(new THREE.BoxGeometry(4.9, 0.28, 0.34)), steelMat);
  gantryBar.position.set(0, 5.8, -4.8);
  g.add(gantryBar);

  for (const dz of [-2.55, -4.25]) {
    const drum = new THREE.Mesh(track(new THREE.CylinderGeometry(1.12, 1.12, 3.2, 18)), netMat);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(0, 3.35, dz);
    for (const fx of [-1.62, 1.62]) {
      const flange = new THREE.Mesh(
        track(new THREE.CylinderGeometry(1.38, 1.38, 0.14, 18)),
        steelMat
      );
      flange.rotation.z = Math.PI / 2;
      flange.position.set(fx, 3.35, dz);
      g.add(flange);
    }
    g.add(drum);
  }

  const lifebuoy = new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.08, 8, 14)), orangeMat);
  lifebuoy.rotation.y = Math.PI / 2;
  lifebuoy.position.set(1.82, 3.5, 0.65);
  g.add(lifebuoy);

  if (opts.withSailor !== false) {
    const sailor = buildRealisticPerson(
      {
        coatColor: 0x1e3a5f,
        pantsColor: 0x1e293b,
        mariniere: true,
        hatType: 'hair',
        hairColor: 0x3b271c,
        armPose: 'rail',
        scale: 0.94,
        ...(opts.sailorOptions ?? {}),
      },
      track
    );
    sailor.position.set(1.22, 3.25, 2.25);
    sailor.rotation.y = -0.35;
    g.add(sailor);
    g.userData.sailor = sailor;
  }

  return g;
}

/** Realistic curved tall sailing ship (for historic era 1642–1829 horizon traffic) */
export function buildRealisticSailShip(track: TrackFn): THREE.Group {
  const g = new THREE.Group();
  const hullMat = track(new THREE.MeshStandardMaterial({ color: 0x162233, roughness: 0.62 }));
  const stripeMat = track(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55 }));
  const goldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35, metalness: 0.65 })
  );
  const sparMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.8 }));
  const sailMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf4ead3, roughness: 0.88, side: THREE.DoubleSide })
  );

  g.add(buildTrawlerHullTier(18.5, 5.2, 0.9, stripeMat, -0.4, track));
  g.add(buildTrawlerHullTier(20.0, 5.6, 2.1, hullMat, 0.45, track));
  g.add(buildTrawlerHullTier(20.2, 5.75, 0.22, goldMat, 2.3, track));

  const bowsprit = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.2, 8.5, 8)), sparMat);
  bowsprit.rotation.x = Math.PI / 2 - 0.38;
  bowsprit.position.set(0, 3.9, 12.2);
  g.add(bowsprit);

  [
    { z: 4.5, h: 15.5, tiers: 3 },
    { z: -0.6, h: 18.2, tiers: 4 },
    { z: -5.6, h: 13.8, tiers: 3 },
  ].forEach((m) => {
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.24, m.h, 8)), sparMat);
    mast.position.set(0, 2.5 + m.h / 2, m.z);
    g.add(mast);
    for (let t = 0; t < m.tiers; t++) {
      const sy = 5.6 + t * 3.5;
      const w = 7.4 - t * 1.15;
      const sGeo = track(new THREE.PlaneGeometry(w, 2.75, 8, 4));
      const pos = sGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i) / (w / 2);
        const py = pos.getY(i) / 1.38;
        pos.setZ(i, (1 - px * px * 0.45) * (1 - py * py * 0.65) * 0.95);
      }
      sGeo.computeVertexNormals();
      const sail = new THREE.Mesh(sGeo, sailMat);
      sail.position.set(0, sy, m.z + 0.35);
      g.add(sail);
    }
  });
  return g;
}

/** High-detail diagonal 3-strand twisted braided hemp mooring rope albedo texture */
export function createBraidedRopeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c4ab7d';
  ctx.fillRect(0, 0, 256, 256);
  // Diagonal twisted 3-strand shadow valleys & golden sunlit hemp crests
  for (let i = -256; i < 512; i += 32) {
    const g = ctx.createLinearGradient(i, 0, i + 32, 32);
    g.addColorStop(0.0, '#6a5234');
    g.addColorStop(0.22, '#baa072');
    g.addColorStop(0.5, '#e2cea2');
    g.addColorStop(0.8, '#a78c5d');
    g.addColorStop(1.0, '#5a4329');
    ctx.strokeStyle = g;
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  // Fine individual hemp fibers running parallel to the twist
  ctx.strokeStyle = 'rgba(72, 52, 28, 0.28)';
  ctx.lineWidth = 1.5;
  for (let i = -256; i < 512; i += 7) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Matching bump map for braided hemp rope so light rakes sharply over each twisted strand */
export function createBraidedRopeBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = -256; i < 512; i += 32) {
    const g = ctx.createLinearGradient(i, 0, i + 32, 32);
    g.addColorStop(0.0, '#101010');
    g.addColorStop(0.5, '#ffffff');
    g.addColorStop(1.0, '#101010');
    ctx.strokeStyle = g;
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Build a braided twisted mooring line with UV repeat matched to true curve length */
export function buildBraidedRopeCurveMesh(
  curve: THREE.Curve<THREE.Vector3>,
  radius: number,
  radialSegs: number,
  tubularSegs: number,
  mat: THREE.Material,
  track: TrackFn
): THREE.Mesh {
  const geo = track(new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, false));
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const length = curve.getLength();
  const uRepeat = Math.max(1, length / (radius * 7.5));
  for (let i = 0; i < uv.count; i++) {
    uv.setX(i, uv.getX(i) * uRepeat);
  }
  uv.needsUpdate = true;
  return new THREE.Mesh(geo, mat);
}

/** Build a continuous 3D helical rope wrap tightly hugging a bollard or timber piling */
export function buildHelicalBollardWrap(
  x: number,
  yBase: number,
  z: number,
  wrapRadius: number,
  height: number,
  turns: number,
  ropeRadius: number,
  mat: THREE.Material,
  track: TrackFn
): THREE.Mesh {
  const pts: THREE.Vector3[] = [];
  const totalSegs = Math.max(16, Math.round(turns * 14));
  for (let i = 0; i <= totalSegs; i++) {
    const t = i / totalSegs;
    const ang = t * turns * Math.PI * 2;
    pts.push(
      new THREE.Vector3(
        x + Math.cos(ang) * wrapRadius,
        yBase + t * height,
        z + Math.sin(ang) * wrapRadius
      )
    );
  }
  return buildBraidedRopeCurveMesh(
    new THREE.CatmullRomCurve3(pts),
    ropeRadius,
    8,
    totalSegs * 2,
    mat,
    track
  );
}

/** Build a continuous flat-spiraling stacked coil of mooring hawser resting on the quay */
export function buildStackedDeckCoil(
  x: number,
  y: number,
  z: number,
  innerRadius: number,
  turns: number,
  ropeRadius: number,
  mat: THREE.Material,
  track: TrackFn
): THREE.Mesh {
  const pts: THREE.Vector3[] = [];
  const totalSegs = Math.max(24, Math.round(turns * 16));
  for (let i = 0; i <= totalSegs; i++) {
    const t = i / totalSegs;
    const ang = t * turns * Math.PI * 2;
    const r = innerRadius + t * turns * ropeRadius * 1.92;
    const lift = Math.sin(ang * 2.0 + t * 4.0) * 0.008;
    pts.push(new THREE.Vector3(x + Math.cos(ang) * r, y + ropeRadius + lift, z + Math.sin(ang) * r));
  }
  return buildBraidedRopeCurveMesh(
    new THREE.CatmullRomCurve3(pts),
    ropeRadius,
    8,
    totalSegs * 2,
    mat,
    track
  );
}
