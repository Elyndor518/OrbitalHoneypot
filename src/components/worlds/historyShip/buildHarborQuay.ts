import * as THREE from 'three';
import {
  createConcreteTexture,
  createContainerTexture,
  createGangwaySignTexture,
  createHazardStripeTexture,
  createLighthouseStripeTexture,
  createWoodPlankTexture,
} from './shipTextures';
import {
  animatePersonNaturalLife,
  buildBraidedRopeCurveMesh,
  buildFrenchTrawler,
  buildHelicalBollardWrap,
  buildRealisticPerson,
  buildRealisticPottedTree,
  buildStackedDeckCoil,
  createBraidedRopeBumpTexture,
  createBraidedRopeTexture,
  createCoastalShrubFernTexture,
  createOakFoliageClusterTexture,
  createPineBoughTexture,
} from './realisticAssets';

export interface HarborQuayResult {
  harbor: THREE.Group;
  ropesGroup: THREE.Group;
  gangway: THREE.Group;
  kioskGroup: THREE.Group;
  earthPortalGroup: THREE.Group;
  santaGroup: THREE.Group;
  triggerSantaTalk: () => void;
  getHillGroundY: (x: number, z: number) => number;
  update: (elapsed: number, moored: boolean) => void;
}

function createHarborApronTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#7e868d';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 55; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 18 + Math.random() * 54;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(130, 124, 112, 0.16)' : 'rgba(30, 40, 52, 0.14)');
    g.addColorStop(1, 'rgba(30, 40, 52, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 7200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 96 + Math.floor(Math.random() * 68);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.2)`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = 'rgba(38, 42, 46, 0.24)';
  ctx.lineWidth = 1.6;
  for (let k = 0; k <= 512; k += 128) {
    ctx.beginPath();
    ctx.moveTo(k, 0);
    ctx.lineTo(k, 512);
    ctx.moveTo(0, k);
    ctx.lineTo(512, k);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 9);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStoneMasonryTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4a4e50';
  ctx.fillRect(0, 0, 512, 256);
  const rows = 6;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 32;
    for (let x = -32; x < 544; x += 64) {
      const shade = 92 + Math.floor(Math.random() * 48);
      const warm = Math.floor(Math.random() * 12);
      ctx.fillStyle = `rgb(${shade + warm},${shade + warm - 3},${shade - 6})`;
      ctx.beginPath();
      ctx.roundRect(x + off + 3, r * rh + 3, 58, rh - 6, 6);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#363d45';
  ctx.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 3600; i++) {
    const v = 45 + Math.floor(Math.random() * 35);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.28)`;
    ctx.fillRect(Math.random() * 256, Math.random() * 512, 2, 2);
  }
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(10, 0, 6, 512);
  ctx.fillRect(240, 0, 6, 512);
  ctx.fillStyle = '#eab308';
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(124, y, 8, 34);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTrailerRibTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 16) {
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.fillRect(x, 0, 4, 256);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(x + 4, 0, 3, 256);
  }
  // Subtle Basque logistics branding on trailer side
  ctx.fillStyle = '#991b1b';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TRANS-ADOUR · BAYONNE', 256, 120);
  ctx.fillStyle = '#334155';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('PIMENT D’ESPELETTE & SERVEURS FRIGO', 256, 152);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLicensePlateTexture(plate: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 30, 64);
  ctx.fillRect(226, 0, 30, 64);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('F', 15, 42);
  ctx.fillText('64', 241, 42);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 34px monospace';
  ctx.fillText(plate, 128, 44);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAwningStripeTexture(c1: string, c2: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = (x / 32) % 2 === 0 ? c1 : c2;
    ctx.fillRect(x, 0, 32, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTerracottaTileTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9a3f24';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      const shade = Math.random() * 24 - 12;
      ctx.fillStyle = `rgb(${168 + shade}, ${72 + shade * 0.5}, ${42 + shade * 0.4})`;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, 28, 28, 6);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPortSignTexture(
  title: string,
  subtitle: string,
  bg: string,
  border: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(4, 4, 504, 120, 16);
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(8, 8, 496, 112, 12);
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 46);
  ctx.fillStyle = border;
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(subtitle, 256, 90);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFunnyShopBoardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 460;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, 0, 384, 460);
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 370, 446);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPÉCIALITÉS DU PORT', 192, 52);
  ctx.fillStyle = '#fca5a5';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('BAYONNE · HUMOUR & OCTETS', 192, 82);
  const items = [
    '• Bocal de Brouillard Vide — 4,50€',
    '• Jambon Bayonne USB-C — 29,95€',
    '• Béret Wi-Fi 6G — 19,90€',
    '• Clé à molette quantique — 42€',
    '• Spray dégrippe-barrière — 14€',
    '• Air d’Adour (1969) — 7,00€',
    '• Tarte cartes perforées — 6,50€',
    '• Saucisson anti-bug — 9,99€',
  ];
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 20px system-ui, sans-serif';
  items.forEach((line, i) => {
    ctx.fillText(line, 28, 134 + i * 38);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#86efac';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('Approchez & appuyez [E] !', 192, 428);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** French tricolor flag (Bleu-Blanc-Rouge) flying above the Basque flag */
function createFrenchFlagTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#002395';
  ctx.fillRect(0, 0, 86, 160);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(86, 0, 84, 160);
  ctx.fillStyle = '#ed2939';
  ctx.fillRect(170, 0, 86, 160);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Bold orange roof brow stripe with crisp black PILOT lettering (matches reference boat photo!) */
function createPilotBrowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, 0, 512, 26);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 84px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PILOT', 256, 70);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Basque flag (Ikurriña) — iconic red field, green saltire X, white cross */
function createBasqueFlagTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d52b1e';
  ctx.fillRect(0, 0, 256, 160);
  // Green diagonal saltire
  ctx.strokeStyle = '#009b48';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(256, 160);
  ctx.moveTo(256, 0);
  ctx.lineTo(0, 160);
  ctx.stroke();
  // White upright cross
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(114, 0, 28, 160);
  ctx.fillRect(0, 66, 256, 28);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHarborChartTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#12314a';
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 160);
    ctx.stroke();
  }
  for (let y = 0; y < 160; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  // Adour river estuary & Bayonne coastline
  ctx.fillStyle = '#5c7c52';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(105, 0);
  ctx.quadraticCurveTo(95, 65, 130, 82);
  ctx.lineTo(65, 92);
  ctx.quadraticCurveTo(95, 130, 50, 160);
  ctx.lineTo(0, 160);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(178, 82, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(178, 82, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(192, 72, 4, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Discreet framed family portrait of Homer, Bart, Marge or Maggie for the Capitainerie back wall! */
function createSimpsonPortraitTexture(
  who: 'homer' | 'bart' | 'marge' | 'maggie'
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 200;
  const ctx = c.getContext('2d')!;
  // Soft cozy portrait backdrop
  const bgMap = { homer: '#dbeafe', bart: '#fef3c7', marge: '#e0f2fe', maggie: '#fce7f3' };
  ctx.fillStyle = bgMap[who];
  ctx.fillRect(0, 0, 160, 200);

  const YEL = '#fdd835';
  const DARK = '#1f2937';

  // Clothing shoulders
  if (who === 'homer') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(80, 198, 52, 44, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (who === 'bart') {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(80, 198, 44, 42, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (who === 'marge') {
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(80, 200, 42, 34, 0, Math.PI, 0);
    ctx.fill();
    // Red pearl necklace
    ctx.fillStyle = '#dc2626';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(54 + i * 10.5, 168 + Math.sin((i / 5) * Math.PI) * 5, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(80, 198, 38, 36, 0, Math.PI, 0);
    ctx.fill();
  }

  // Marge's iconic tall blue beehive hair (behind head!)
  if (who === 'marge') {
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.roundRect(48, 12, 64, 108, 30);
    ctx.fill();
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Yellow head
  const headY = who === 'marge' ? 116 : who === 'maggie' ? 124 : 104;
  ctx.fillStyle = YEL;
  ctx.beginPath();
  if (who === 'bart') {
    ctx.roundRect(46, 56, 68, 96, 20);
  } else if (who === 'homer') {
    ctx.ellipse(80, headY, 36, 48, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(80, headY, 30, 38, 0, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.strokeStyle = DARK;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Hair accents
  if (who === 'homer') {
    // Classic 2 thin hair arches on top!
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(70, 56, 11, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(84, 54, 10, Math.PI, 0);
    ctx.stroke();
    // Stubble muzzle
    ctx.fillStyle = '#d6b27c';
    ctx.beginPath();
    ctx.ellipse(80, 128, 28, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (who === 'bart') {
    // Spiky crown points
    ctx.fillStyle = YEL;
    ctx.beginPath();
    ctx.moveTo(46, 70);
    for (let s = 0; s < 5; s++) {
      ctx.lineTo(52 + s * 14, 42);
      ctx.lineTo(60 + s * 14, 62);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  } else if (who === 'maggie') {
    // Spiky baby hair + cute blue bow
    ctx.fillStyle = YEL;
    ctx.beginPath();
    ctx.moveTo(52, 102);
    ctx.lineTo(64, 78);
    ctx.lineTo(78, 92);
    ctx.lineTo(92, 78);
    ctx.lineTo(106, 102);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // Bow
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(70, 82, 11, 7, -0.3, 0, Math.PI * 2);
    ctx.ellipse(90, 82, 11, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Iconic big round touching eyes
  const eyeY = who === 'marge' ? 108 : who === 'maggie' ? 118 : 96;
  for (const ex of [68, 92]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex, eyeY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = DARK;
    ctx.beginPath();
    ctx.arc(ex + 2, eyeY, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Maggie's iconic red pacifier
  if (who === 'maggie') {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(80, 140, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(80, 147, 7, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Simple friendly smile
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(80, eyeY + 26, 12, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  // Discreet name label bottom
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fillRect(10, 174, 140, 20);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const label = { homer: 'Homer', bart: 'Bart', marge: 'Marge', maggie: 'Maggie' }[who];
  ctx.fillText(label, 80, 188);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Draw a crisp comic speech bubble sprite texture for the arguing driver & captain */
function drawSpeechBubble(
  canvas: HTMLCanvasElement,
  speaker: string,
  line: string,
  accent: string
) {
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(14, 10, 484, 112, 26);
  ctx.fill();
  ctx.stroke();
  // Little tail pointer
  ctx.beginPath();
  ctx.moveTo(234, 120);
  ctx.lineTo(256, 148);
  ctx.lineTo(278, 120);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(speaker, 256, 40);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 22px system-ui, sans-serif';
  // Wrap cleanly across 2 lines if needed
  const words = line.split(' ');
  let l1 = '';
  let l2 = '';
  words.forEach((w) => {
    if ((l1 + ' ' + w).trim().length <= 30) l1 = (l1 + ' ' + w).trim();
    else l2 = (l2 + ' ' + w).trim();
  });
  ctx.fillText(l1, 256, l2 ? 72 : 84);
  if (l2) ctx.fillText(l2, 256, 100);
}

/** Realistic tire + rounded sidewall + metallic wheel rim + lug hub */
function buildWheel(
  radius: number,
  width: number,
  tireMat: THREE.Material,
  rimMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(
    track(new THREE.CylinderGeometry(radius, radius, width, 24)),
    tireMat
  );
  tire.rotation.z = Math.PI / 2;
  for (const sx of [-width * 0.42, width * 0.42]) {
    const sh = new THREE.Mesh(
      track(new THREE.TorusGeometry(radius * 0.86, radius * 0.14, 8, 22)),
      tireMat
    );
    sh.rotation.y = Math.PI / 2;
    sh.position.x = sx;
    g.add(sh);
  }
  const rim = new THREE.Mesh(
    track(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.03, 18)),
    rimMat
  );
  rim.rotation.z = Math.PI / 2;
  const hub = new THREE.Mesh(
    track(new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, width + 0.07, 12)),
    tireMat
  );
  hub.rotation.z = Math.PI / 2;
  g.add(tire, rim, hub);
  return g;
}

function buildRoundedExtrude(
  w: number,
  h: number,
  depth: number,
  radius: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Mesh {
  const r = Math.min(radius, w / 2 - 0.01, h / 2 - 0.01);
  const hw = w / 2;
  const hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  const geo = track(
    new THREE.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: true,
      bevelThickness: Math.min(0.08, r * 0.5),
      bevelSize: Math.min(0.08, r * 0.5),
      bevelSegments: 2,
    })
  );
  geo.center();
  return new THREE.Mesh(geo, mat);
}

function createCurvedBuildingFloor(
  width: number,
  depth: number,
  bowOut: number,
  height: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Mesh {
  const hw = depth / 2;
  const s = new THREE.Shape();
  s.moveTo(-width / 2, -hw);
  s.lineTo(width / 2 - bowOut, -hw);
  s.quadraticCurveTo(width / 2 + bowOut * 0.65, 0, width / 2 - bowOut, hw);
  s.lineTo(-width / 2, hw);
  s.quadraticCurveTo(-width / 2 - 0.8, 0, -width / 2, -hw);
  const geo = track(
    new THREE.ExtrudeGeometry(s, {
      depth: height,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 2,
    })
  );
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, mat);
}

function createRollingHill(
  radius: number,
  height: number,
  seed: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Mesh {
  const geo = track(new THREE.SphereGeometry(radius, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2));
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const wave =
      1 + 0.08 * Math.sin(x * 0.09 + seed) + 0.07 * Math.cos(z * 0.08 + seed * 1.7);
    pos.setXYZ(
      i,
      x * wave,
      (y / radius) * height * (0.92 + 0.14 * Math.sin(x * 0.07 + z * 0.06 + seed)),
      z * wave
    );
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function buildOakBarrel(
  oakMat: THREE.Material,
  ironMat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
): THREE.Group {
  const g = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.35, 0.24),
    new THREE.Vector2(0.38, 0.46),
    new THREE.Vector2(0.35, 0.68),
    new THREE.Vector2(0.28, 0.92),
    new THREE.Vector2(0.0, 0.92),
  ];
  g.add(new THREE.Mesh(track(new THREE.LatheGeometry(profile, 18)), oakMat));
  for (const hy of [0.16, 0.34, 0.58, 0.76]) {
    const r = hy === 0.34 || hy === 0.58 ? 0.37 : 0.33;
    const hoop = new THREE.Mesh(track(new THREE.TorusGeometry(r, 0.018, 6, 18)), ironMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = hy;
    g.add(hoop);
  }
  return g;
}

/** Add diagonal structural truss cross-member between two 3D points */
function addStrut(
  parent: THREE.Group,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  radius: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(item: T) => T
) {
  const dist = p1.distanceTo(p2);
  const mesh = new THREE.Mesh(track(new THREE.CylinderGeometry(radius, radius, dist, 6)), mat);
  mesh.position.copy(p1).lerp(p2, 0.5);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    p2.clone().sub(p1).normalize()
  );
  parent.add(mesh);
}

export function buildHarborQuay(
  scene: THREE.Scene,
  isSoftware: boolean,
  track: <T extends { dispose: () => void }>(item: T) => T
): HarborQuayResult {
  const harbor = new THREE.Group();
  scene.add(harbor);

  const apronTex = track(createHarborApronTexture());
  const masonryTex = track(createStoneMasonryTexture());
  const concreteTex = track(createConcreteTexture());
  const roadTex = track(createRoadTexture());
  const hazardTex = track(createHazardStripeTexture());
  const woodTex = track(createWoodPlankTexture('#8c6a43', '#422c17', 2, 2));
  const weatheredWoodTex = track(createWoodPlankTexture('#6e5339', '#2b1c10', 3, 4));
  const darkWoodTex = track(createWoodPlankTexture('#5c3d22', '#26160a', 3, 3));
  const soffitWoodTex = track(createWoodPlankTexture('#9a6d45', '#4c3018', 2, 3));
  const tileRoofTex = track(createTerracottaTileTexture());

  const apronMat = track(
    new THREE.MeshStandardMaterial({ map: apronTex, roughness: 0.88, metalness: 0.06 })
  );
  const masonryMat = track(
    new THREE.MeshStandardMaterial({ map: masonryTex, roughness: 0.94, metalness: 0.04 })
  );
  const wallMat = track(
    new THREE.MeshStandardMaterial({ map: concreteTex, color: 0xe6eaed, roughness: 0.78 })
  );
  const quayEdgeMat = track(new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.72 }));
  const roadMat = track(new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.92 }));
  const steelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.36 })
  );
  const chromeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.14 })
  );
  const railSteelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 })
  );
  const darkIronMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e252e, metalness: 0.65, roughness: 0.48 })
  );
  const tireMat = track(
    new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.92, metalness: 0.05 })
  );
  const yellowSafetyMat = track(
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42, metalness: 0.2 })
  );
  const redPaintMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.36, metalness: 0.32 })
  );
  const basqueRedMat = track(
    new THREE.MeshStandardMaterial({ color: 0x9e1b1b, roughness: 0.68, metalness: 0.08 })
  );
  const truckCabRedMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.24, metalness: 0.46 })
  );
  const whitePaintMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.34, metalness: 0.2 })
  );
  const bluePaintMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.38, metalness: 0.28 })
  );
  const darkRockMat = track(new THREE.MeshStandardMaterial({ color: 0x565d63, roughness: 0.94 }));
  const plankMat = track(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.84 }));
  const timberPierMat = track(
    new THREE.MeshStandardMaterial({ map: weatheredWoodTex, roughness: 0.88 })
  );
  const crateWoodMat = track(new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.88 }));
  const soffitMat = track(new THREE.MeshStandardMaterial({ map: soffitWoodTex, roughness: 0.72 }));
  const tileRoofMat = track(new THREE.MeshStandardMaterial({ map: tileRoofTex, roughness: 0.78 }));

  const carGlassMat = track(
    new THREE.MeshStandardMaterial({ color: 0x102a40, roughness: 0.08, metalness: 0.78 })
  );
  const clearVerriereGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd8f3ff,
      transparent: true,
      opacity: 0.18,
      roughness: 0.05,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const braidedRopeTex = track(createBraidedRopeTexture());
  const braidedRopeBumpTex = track(createBraidedRopeBumpTexture());
  const ropeMat = track(
    new THREE.MeshStandardMaterial({
      map: braidedRopeTex,
      bumpMap: braidedRopeBumpTex,
      bumpScale: 0.085,
      color: 0xe6d5b5,
      roughness: 0.94,
      metalness: 0.02,
    })
  );
  const chafeGuardMat = track(
    new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.92, metalness: 0.05 })
  );
  const orangeMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }));
  const lampGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xfff0b3 }));
  const headlightMat = track(new THREE.MeshBasicMaterial({ color: 0xffffe6 }));
  const taillightMat = track(new THREE.MeshBasicMaterial({ color: 0xff2222 }));
  const beaconMat = track(new THREE.MeshBasicMaterial({ color: 0xff9900 }));

  // =========================================================================
  // 1. MAIN QUAY, DRESSED STONE SEAWALL, COPING & HISTORIC TIMBER PIER JETTY
  // =========================================================================
  const quay = new THREE.Mesh(track(new THREE.BoxGeometry(38, 4.4, 86)), apronMat);
  quay.position.set(-24.8, -0.2, -4);
  quay.receiveShadow = true;
  harbor.add(quay);

  const quayFace = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 4.6, 86)), masonryMat);
  quayFace.position.set(-5.78, -0.35, -4);
  harbor.add(quayFace);

  const coping = buildRoundedExtrude(0.75, 0.22, 86, 0.08, wallMat, track);
  coping.position.set(-5.95, 1.96, -4);
  harbor.add(coping);

  const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.05, 86)), quayEdgeMat);
  stripe.position.set(-6.2, 2.02, -4);
  harbor.add(stripe);

  const road = new THREE.Mesh(track(new THREE.PlaneGeometry(5.8, 82)), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(-14.2, 2.015, -4);
  road.receiveShadow = true;
  harbor.add(road);

  for (const rx of [-8.4, -13.4]) {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.08, 68)), railSteelMat);
    rail.position.set(rx, 2.02, -8);
    harbor.add(rail);
  }

  // Historic Wooden Timber Cargo Pier extending seaward near z = +34
  const timberJetty = new THREE.Group();
  const tjDeck = buildRoundedExtrude(20, 0.36, 9.2, 0.14, timberPierMat, track);
  tjDeck.position.set(4.2, 1.85, 34);
  timberJetty.add(tjDeck);
  for (let px = -3.5; px <= 13.0; px += 4.0) {
    for (const pz of [30.0, 38.0]) {
      const piling = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.26, 0.32, 5.8, 14)),
        crateWoodMat
      );
      piling.position.set(px, -0.1, pz);
      const wrap = buildHelicalBollardWrap(px, 1.3, pz, 0.295, 0.28, 3.2, 0.042, ropeMat, track);
      timberJetty.add(piling, wrap);
    }
    if (px < 11.5) {
      for (const pz of [30.0, 38.0]) {
        const swag = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(px, 1.5, pz),
          new THREE.Vector3(px + 2.0, 0.82, pz + (pz > 34 ? 0.34 : -0.34)),
          new THREE.Vector3(px + 4.0, 1.5, pz)
        );
        timberJetty.add(buildBraidedRopeCurveMesh(swag, 0.048, 8, 22, ropeMat, track));
      }
    }
  }
  [
    [0.5, 31.4],
    [1.4, 31.6],
    [1.0, 32.3],
    [8.2, 36.2],
    [9.1, 36.4],
  ].forEach(([bx, bz]) => {
    const bar = buildOakBarrel(crateWoodMat, darkIronMat, track);
    bar.position.set(bx, 2.03, bz);
    timberJetty.add(bar);
  });
  const pjCrate1 = buildRoundedExtrude(1.4, 1.2, 1.4, 0.08, plankMat, track);
  pjCrate1.position.set(5.4, 2.63, 35.8);
  const pjCrate2 = buildRoundedExtrude(1.1, 1.0, 1.1, 0.08, crateWoodMat, track);
  pjCrate2.position.set(6.8, 2.53, 35.6);
  timberJetty.add(pjCrate1, pjCrate2);

  const jibBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.85, 1.08, 1.4, 16)), darkIronMat);
  jibBase.position.set(11.6, 2.7, 34);
  const jibPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.28, 8.8, 12)), crateWoodMat);
  jibPost.position.set(11.6, 6.8, 34);
  const jibArm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.22, 10.6, 10)), crateWoodMat);
  jibArm.rotation.z = 0.65;
  jibArm.position.set(8.2, 8.2, 34);
  const jibStay = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.04, 0.04, 9.2, 6)),
    darkIronMat
  );
  jibStay.rotation.z = -1.18;
  jibStay.position.set(8.0, 11.4, 34);
  timberJetty.add(jibBase, jibPost, jibArm, jibStay);

  // ---- Earth Return Globe Kiosk mounted cleanly on the Barrels Pontoon (quai des barils) ----
  const earthPortalGroup = new THREE.Group();
  earthPortalGroup.position.set(4.2, 2.03, 31.95);
  const epBase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.46, 0.56, 0.16, 22)),
    track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.36, metalness: 0.65 }))
  );
  epBase.position.y = 0.08;
  const epCol = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.16, 0.24, 0.88, 18)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.72 }))
  );
  epCol.position.y = 0.54;
  const epBrassRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.45, 0.032, 12, 32)),
    track(new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 0.88 }))
  );
  epBrassRing.rotation.x = Math.PI * 0.18;
  epBrassRing.position.y = 1.4;
  const egCanvas = document.createElement('canvas');
  egCanvas.width = 512;
  egCanvas.height = 256;
  const egCtx = egCanvas.getContext('2d')!;
  const oceanG = egCtx.createLinearGradient(0, 0, 0, 256);
  oceanG.addColorStop(0, '#0c4a6e');
  oceanG.addColorStop(0.5, '#0284c7');
  oceanG.addColorStop(1, '#0c4a6e');
  egCtx.fillStyle = oceanG;
  egCtx.fillRect(0, 0, 512, 256);
  egCtx.fillStyle = '#22c55e';
  [
    [95, 76, 48, 30], [135, 148, 28, 44], [250, 68, 56, 26],
    [272, 134, 34, 48], [358, 86, 62, 34], [418, 168, 30, 20],
  ].forEach(([cx, cy, rx, ry]) => {
    egCtx.beginPath();
    egCtx.ellipse(cx, cy, rx, ry, 0.2, 0, Math.PI * 2);
    egCtx.fill();
  });
  egCtx.fillStyle = '#e0f2fe';
  egCtx.fillRect(0, 0, 512, 14);
  egCtx.fillRect(0, 242, 512, 14);
  const egTex = track(new THREE.CanvasTexture(egCanvas));
  egTex.colorSpace = THREE.SRGBColorSpace;
  const earthPortalGlobe = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.37, 32, 22)),
    track(
      new THREE.MeshStandardMaterial({
        map: egTex,
        emissiveMap: egTex,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.45,
        roughness: 0.34,
      })
    )
  );
  earthPortalGlobe.position.y = 1.4;
  const earthPortalHalo = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.54, 0.02, 10, 32)),
    track(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 }))
  );
  earthPortalHalo.rotation.x = Math.PI / 2;
  earthPortalHalo.position.y = 1.0;
  const epPlaqueCanvas = document.createElement('canvas');
  epPlaqueCanvas.width = 512;
  epPlaqueCanvas.height = 128;
  const epCtx = epPlaqueCanvas.getContext('2d')!;
  epCtx.fillStyle = '#071b2a';
  epCtx.fillRect(0, 0, 512, 128);
  epCtx.strokeStyle = '#38bdf8';
  epCtx.lineWidth = 6;
  epCtx.strokeRect(6, 6, 500, 116);
  epCtx.fillStyle = '#e0f2fe';
  epCtx.font = 'bold 34px system-ui, sans-serif';
  epCtx.textAlign = 'center';
  epCtx.textBaseline = 'middle';
  epCtx.fillText('RETOUR TERRE', 256, 48);
  epCtx.fillStyle = '#fbbf24';
  epCtx.font = 'bold 22px system-ui, sans-serif';
  epCtx.fillText('CLIQUER · [E]', 256, 92);
  const epPlaqueTex = track(new THREE.CanvasTexture(epPlaqueCanvas));
  epPlaqueTex.colorSpace = THREE.SRGBColorSpace;
  const epSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.18, 0.3)),
    track(new THREE.MeshBasicMaterial({ map: epPlaqueTex, side: THREE.DoubleSide }))
  );
  epSign.position.set(0, 2.08, 0);
  epSign.rotation.y = Math.PI;
  earthPortalGroup.add(epBase, epCol, epBrassRing, earthPortalGlobe, earthPortalHalo, epSign);
  timberJetty.add(earthPortalGroup);

  harbor.add(timberJetty);

  // Articulated, individualized Dock Workers & Sailors on Quay & Pier (varied ages, origins, builds & expressions)
  const idlePeople: THREE.Group[] = [];
  const worker1 = buildRealisticPerson(
    {
      seed: 101,
      age: 'middle',
      build: 'stocky',
      skinColor: 0xc99672,
      hairColor: 0x35251a,
      eyeColor: 0x4b3621,
      expression: 'focused',
      stubble: true,
      coatColor: 0x3f5b47,
      pantsColor: 0x2c363e,
      hatType: 'beanie',
      hatColor: 0x2b2926,
      armPose: 'rail',
      scale: 0.96,
    },
    track
  );
  worker1.position.set(-1.2, 2.03, 34.5);
  worker1.rotation.y = Math.PI * 0.45;
  const worker2 = buildRealisticPerson(
    {
      seed: 202,
      age: 'adult',
      build: 'female',
      skinColor: 0xb9825a,
      hairColor: 0x1c1410,
      hairStyle: 'bun',
      eyeColor: 0x3a2a1c,
      expression: 'stern',
      coatColor: 0x1e40af,
      pantsColor: 0x1e293b,
      hiVis: true,
      hatType: 'hardhat',
      hatColor: 0xfacc15,
      armPose: 'hips',
      scale: 0.95,
    },
    track
  );
  worker2.position.set(-7.6, 2.0, -5.6);
  worker2.rotation.y = Math.PI * 0.62;
  // Held clipboard & walkie-talkie for the site foreman (conductrice de travaux!)
  const fClipMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 }));
  const fPaperMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 }));
  const fClip = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.32, 0.025)), fClipMat);
  fClip.position.set(0.02, -0.24, 0.09);
  fClip.rotation.x = -0.7;
  const fPaper = new THREE.Mesh(track(new THREE.PlaneGeometry(0.2, 0.26)), fPaperMat);
  fPaper.position.set(0, 0.01, 0.015);
  fClip.add(fPaper);
  (worker2.userData.leftForearm as THREE.Group | undefined)?.add(fClip);
  const fRadio = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.14, 0.04)), darkIronMat);
  fRadio.position.set(0, -0.24, 0.06);
  const fAnt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.006, 0.008, 0.12, 6)), darkIronMat);
  fAnt.position.set(0.02, 0.12, 0);
  fRadio.add(fAnt);
  (worker2.userData.rightForearm as THREE.Group | undefined)?.add(fRadio);

  const worker3 = buildRealisticPerson(
    {
      seed: 303,
      age: 'young',
      build: 'slim',
      skinColor: 0x7c5035,
      hairColor: 0x161210,
      eyeColor: 0x241812,
      expression: 'focused',
      coatColor: 0xd97706,
      pantsColor: 0x1f2937,
      hiVis: true,
      hatType: 'hardhat',
      hatColor: 0xf8fafc,
      armPose: 'relaxed',
      scale: 1.03,
    },
    track
  );
  worker3.position.set(-9.6, 2.0, 10.4);
  worker3.rotation.y = -Math.PI * 0.28;
  const sailorQuay = buildRealisticPerson(
    {
      seed: 404,
      age: 'senior',
      build: 'average',
      skinColor: 0xd8a888,
      hairColor: 0x9ca3af,
      hairStyle: 'receding',
      eyeColor: 0x4b6a82,
      wrinkles: true,
      stubble: true,
      expression: 'smile',
      coatColor: 0x1e3a5f,
      pantsColor: 0x273545,
      mariniere: true,
      hatType: 'cap',
      hatColor: 0x0f172a,
      armPose: 'relaxed',
      scale: 0.98,
    },
    track
  );
  sailorQuay.position.set(-7.9, 2.0, -11.4);
  sailorQuay.rotation.y = Math.PI * 0.35;

  // SPLASHED & VERY ANGRY SAILOR standing right beside the crane drop zone (gets soaked when container splashes!)
  const splashedSailor = buildRealisticPerson(
    {
      seed: 505,
      age: 'adult',
      build: 'broad',
      skinColor: 0xe2b192,
      hairColor: 0x8b3a22,
      hairStyle: 'wavy',
      eyeColor: 0x4b6b45,
      expression: 'stern',
      coatColor: 0x1e3a5f,
      pantsColor: 0x273545,
      mariniere: true,
      hatType: 'beanie',
      hatColor: 0xdc2626,
      beard: true,
      armPose: 'hips',
      scale: 1.01,
    },
    track
  );
  splashedSailor.position.set(-7.15, 2.0, -23.0);
  splashedSailor.rotation.y = Math.PI * 0.48; // Facing directly out at the falling container!
  harbor.add(worker1, worker2, worker3, sailorQuay, splashedSailor);
  idlePeople.push(worker1, worker2, worker3, sailorQuay);

  // Directed water spray jet droplets arcing from container splashdown straight onto splashedSailor!
  const sprayJetMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xdff4ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    })
  );
  const sprayJetDrops: THREE.Mesh[] = [];
  for (let si = 0; si < 22; si++) {
    const drop = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.16 + (si % 4) * 0.06, 8, 6)),
      sprayJetMat
    );
    drop.visible = false;
    harbor.add(drop);
    sprayJetDrops.push(drop);
  }
  // Wet glistening puddle forming right beneath the soaked sailor's boots
  const wetPuddleMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    })
  );
  const wetPuddle = new THREE.Mesh(track(new THREE.CircleGeometry(1.15, 20)), wetPuddleMat);
  wetPuddle.rotation.x = -Math.PI / 2;
  wetPuddle.position.set(-7.15, 2.035, -23.0);
  wetPuddle.visible = false;
  harbor.add(wetPuddle);
  // Comic red steam puffs rising beside his ears while furious!
  const angerSteamMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xff4d4d,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    })
  );
  const angerPuffs: THREE.Mesh[] = [];
  for (let ai = 0; ai < 4; ai++) {
    const pf = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 8, 6)), angerSteamMat);
    pf.visible = false;
    harbor.add(pf);
    angerPuffs.push(pf);
  }
  // Comic angry speech bubble sprite above the drenched sailor!
  const splashBubbleCanvas = document.createElement('canvas');
  splashBubbleCanvas.width = 512;
  splashBubbleCanvas.height = 160;
  const splashBubbleTex = track(new THREE.CanvasTexture(splashBubbleCanvas));
  splashBubbleTex.colorSpace = THREE.SRGBColorSpace;
  const splashBubble = new THREE.Sprite(
    track(new THREE.SpriteMaterial({ map: splashBubbleTex, transparent: true }))
  );
  splashBubble.scale.set(3.4, 1.05, 1);
  splashBubble.position.set(-7.15, 4.6, -23.0);
  splashBubble.visible = false;
  harbor.add(splashBubble);
  const splashAngryLines = [
    'MAIS OH !! JE SUIS TREMPÉ !!',
    'QUI A ACCROCHÉ CE CONTENEUR ?!',
    '@#!§% !! MON PULL TOUT NEUF !!',
    'ATTENDS QUE JE MONTE LÀ-HAUT !',
  ];
  let lastSplashLine = -1;
  // Save dripping droplet meshes falling gently off his soaked shoulders
  const dripMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  const sailorDrips: THREE.Mesh[] = [];
  for (let di = 0; di < 6; di++) {
    const dr = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 6, 6)), dripMat);
    dr.visible = false;
    harbor.add(dr);
    sailorDrips.push(dr);
  }

  for (let z = -34; z <= 28; z += 7.2) {
    const f = buildRoundedExtrude(0.6, 2.1, 1.5, 0.16, tireMat, track);
    f.position.set(-5.45, -0.35, z);
    harbor.add(f);
    if (Math.abs(z + 9.4) > 2.2) {
      const pile = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.22, 0.24, 5.2, 12)),
        crateWoodMat
      );
      pile.position.set(-5.38, -0.5, z + 3.6);
      harbor.add(pile);
    }
  }

  for (const cz of [-28, -22, -16, 4, 12, 20, 28]) {
    const stop = buildRoundedExtrude(0.35, 0.22, 1.8, 0.08, yellowSafetyMat, track);
    stop.position.set(-6.75, 2.11, cz);
    harbor.add(stop);
  }

  // =========================================================================
  // 2. BOLLARDS, COILED ROPES, MOORING LINES & SHORE POWER
  // =========================================================================
  const bollardPositions = [-12.2, -5.0, 4.0, 11.0, 19.5, -24.5];
  bollardPositions.forEach((bz, idx) => {
    const base = buildRoundedExtrude(0.85, 0.14, 0.85, 0.1, darkIronMat, track);
    base.position.set(-6.9, 2.07, bz);
    // Anchor corner bolts on bollard plate
    for (const bxOff of [-0.32, 0.32]) {
      for (const bzOff of [-0.32, 0.32]) {
        const bolt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, 0.06, 6)), chromeMat);
        bolt.position.set(-6.9 + bxOff, 2.15, bz + bzOff);
        harbor.add(bolt);
      }
    }
    const stem = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.25, 0.34, 0.72, 16)),
      darkIronMat
    );
    stem.position.set(-6.9, 2.42, bz);
    const cap = new THREE.Mesh(track(new THREE.SphereGeometry(0.34, 16, 10)), darkIronMat);
    cap.scale.set(1.12, 0.45, 1.12);
    cap.position.set(-6.9, 2.8, bz);
    // Twin mooring horns on bollard cap
    const horn = new THREE.Mesh(track(new THREE.CylinderGeometry(0.068, 0.068, 0.76, 10)), darkIronMat);
    horn.rotation.x = Math.PI / 2;
    horn.position.set(-6.9, 2.58, bz);
    harbor.add(base, stem, cap, horn);

    if (idx % 2 === 0) {
      // Continuous flat-spiraling braided hawser coil lying naturally on the stone quay!
      const deckCoil = buildStackedDeckCoil(-7.88, 2.01, bz + 0.68, 0.18, 4.2, 0.048, ropeMat, track);
      harbor.add(deckCoil);
    }
  });

  // Realistic multi-turn helical bollard wraps, eye splices, chafe guards & twin braided hawsers
  const ropesGroup = new THREE.Group();
  [-12.2, -5.0, 4.0, 11.0].forEach((bz, idx) => {
    const p1 = new THREE.Vector3(-6.9, 2.44, bz);
    const p2 = new THREE.Vector3(-4.15, 2.24, bz * 0.92);
    const mid = p1.clone().lerp(p2, 0.5).add(new THREE.Vector3(0, -0.34 - (idx % 2) * 0.1, 0));
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    // Heavy main braided hawser + helical wrap around bollard stem
    ropesGroup.add(buildBraidedRopeCurveMesh(curve, 0.066, 10, 28, ropeMat, track));
    ropesGroup.add(buildHelicalBollardWrap(-6.9, 2.22, bz, 0.305, 0.34, 3.6, 0.052, ropeMat, track));
    // Secondary spring line for authentic maritime mooring layout
    if (idx === 1 || idx === 2) {
      const sp2 = new THREE.Vector3(-4.15, 2.28, (bz + (idx === 1 ? 4.4 : -4.4)) * 0.9);
      const spMid = p1.clone().lerp(sp2, 0.5).add(new THREE.Vector3(0, -0.46, 0));
      ropesGroup.add(
        buildBraidedRopeCurveMesh(
          new THREE.QuadraticBezierCurve3(p1, spMid, sp2),
          0.052,
          8,
          26,
          ropeMat,
          track
        )
      );
    }
    // Dark canvas chafe guard sleeve wrapping the hawser right where it crosses the quay edge
    const edgePt = curve.getPoint(0.28);
    const edgeDir = curve.getTangent(0.28).normalize();
    const chafe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.088, 0.088, 0.52, 10)), chafeGuardMat);
    chafe.position.copy(edgePt);
    chafe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), edgeDir);
    ropesGroup.add(chafe);
    // Eye-splice collar knot next to bollard
    const knot = new THREE.Mesh(track(new THREE.TorusGeometry(0.09, 0.036, 8, 12)), ropeMat);
    knot.position.copy(curve.getPoint(0.1));
    knot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), curve.getTangent(0.1).normalize());
    ropesGroup.add(knot);
  });

  // Hanging cylindrical black rubber dock fenders along quay wall on braided lanyards
  for (const fz of [-9.2, -1.6, 6.2, 13.5]) {
    const fAnchor = new THREE.Vector3(-6.05, 1.98, fz);
    const fTop = new THREE.Vector3(-5.88, 1.15, fz);
    const lanyard = new THREE.QuadraticBezierCurve3(
      fAnchor,
      new THREE.Vector3(-5.9, 1.55, fz + 0.06),
      fTop
    );
    harbor.add(buildBraidedRopeCurveMesh(lanyard, 0.032, 6, 12, ropeMat, track));
    const fender = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.28, 1.35, 14)), tireMat);
    fender.position.set(-5.88, 0.52, fz);
    const fCapT = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 12, 8)), tireMat);
    fCapT.scale.set(1, 0.5, 1);
    fCapT.position.set(-5.88, 1.19, fz);
    const fCapB = fCapT.clone();
    fCapB.position.set(-5.88, -0.15, fz);
    harbor.add(fender, fCapT, fCapB);
  }

  const cab = buildRoundedExtrude(0.85, 1.35, 1.1, 0.1, yellowSafetyMat, track);
  cab.position.set(-8.4, 2.67, -2.6);
  const cabRoof = buildRoundedExtrude(0.95, 0.12, 1.2, 0.06, steelMat, track);
  cabRoof.position.set(-8.4, 3.38, -2.6);
  harbor.add(cab, cabRoof);
  const cableCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-8.0, 2.35, -2.6),
    new THREE.Vector3(-6.0, 1.85, -2.2),
    new THREE.Vector3(-4.2, 2.25, -1.8)
  );
  ropesGroup.add(
    new THREE.Mesh(track(new THREE.TubeGeometry(cableCurve, 16, 0.055, 8, false)), yellowSafetyMat)
  );
  harbor.add(ropesGroup);

  for (const lz of [-15.2, -1.5, 14.5]) {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.055, 1.75, 10)), whitePaintMat);
    post.position.set(-8.45, 2.88, lz);
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.36, 0.095, 10, 20)), orangeMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(-8.36, 3.15, lz);
    harbor.add(post, ring);
  }

  // =========================================================================
  // 3. WIDE WOODEN BOARDING GANGWAY (aligned 100% with ship gate z = -9.4)
  // =========================================================================
  const gangway = new THREE.Group();
  const gwDeck = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.14, 2.65)), plankMat);
  gwDeck.position.set(-5.05, 1.97, -9.4);
  const gwR1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.042, 3.2, 8)), railSteelMat);
  gwR1.rotation.z = Math.PI / 2;
  gwR1.position.set(-5.05, 2.95, -10.68);
  const gwR2 = gwR1.clone();
  gwR2.position.z = -8.12;
  gangway.add(gwDeck, gwR1, gwR2);
  for (const gx of [-6.35, -5.05, -3.75]) {
    const p1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 0.98, 8)), railSteelMat);
    p1.position.set(gx, 2.48, -10.68);
    const p2 = p1.clone();
    p2.position.z = -8.12;
    gangway.add(p1, p2);
  }
  const gwArchTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.75, 10)), darkIronMat);
  gwArchTop.rotation.x = Math.PI / 2;
  gwArchTop.position.set(-6.4, 3.35, -9.4);
  gangway.add(gwArchTop);
  const gwSignQuay = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.35, 0.6)),
    track(
      new THREE.MeshBasicMaterial({
        map: track(createGangwaySignTexture('PASSERELLE', 'Port de Bayonne ↔ Navire')),
        side: THREE.DoubleSide,
      })
    )
  );
  gwSignQuay.rotation.y = -Math.PI / 2;
  gwSignQuay.position.set(-6.5, 3.45, -9.4);
  const gwSignShip = gwSignQuay.clone();
  gwSignShip.rotation.y = Math.PI / 2;
  gwSignShip.position.set(-3.7, 3.45, -9.4);
  gangway.add(gwSignQuay, gwSignShip);
  harbor.add(gangway);

  // =========================================================================
  // 4. HIGH-DETAIL LATTICE-TRUSS CONTAINER GANTRY CRANE (animated trolley!)
  // =========================================================================
  const craneGroup = new THREE.Group();
  craneGroup.position.set(0, 0, -24.5);
  for (const lx of [-13.4, -8.4]) {
    for (const lz of [-4.2, 4.2]) {
      const leg = buildRoundedExtrude(0.88, 20.5, 0.88, 0.12, redPaintMat, track);
      leg.position.set(lx, 12.25, lz);
      leg.castShadow = !isSoftware;
      const bogie = buildRoundedExtrude(1.25, 0.88, 2.4, 0.14, yellowSafetyMat, track);
      bogie.position.set(lx, 2.45, lz);
      // Bogie steel rail wheels
      for (const bz of [-0.72, 0.72]) {
        const bw = new THREE.Mesh(track(new THREE.CylinderGeometry(0.26, 0.26, 1.38, 12)), darkIronMat);
        bw.rotation.z = Math.PI / 2;
        bw.position.set(lx, 2.26, lz + bz);
        craneGroup.add(bw);
      }
      craneGroup.add(leg, bogie);
    }
    // Cross-braced X truss lattice between front & rear legs!
    for (let y = 4.0; y < 20.5; y += 4.2) {
      addStrut(craneGroup, new THREE.Vector3(lx, y, -4.2), new THREE.Vector3(lx, y + 4.2, 4.2), 0.11, redPaintMat, track);
      addStrut(craneGroup, new THREE.Vector3(lx, y + 4.2, -4.2), new THREE.Vector3(lx, y, 4.2), 0.11, redPaintMat, track);
      addStrut(craneGroup, new THREE.Vector3(lx, y, -4.2), new THREE.Vector3(lx, y, 4.2), 0.12, redPaintMat, track);
    }
  }
  // Horizontal side portal ties + X bracing
  for (const lz of [-4.2, 4.2]) {
    addStrut(craneGroup, new THREE.Vector3(-13.4, 10.5, lz), new THREE.Vector3(-8.4, 10.5, lz), 0.16, redPaintMat, track);
    addStrut(craneGroup, new THREE.Vector3(-13.4, 10.5, lz), new THREE.Vector3(-8.4, 22.4, lz), 0.1, redPaintMat, track);
    addStrut(craneGroup, new THREE.Vector3(-8.4, 10.5, lz), new THREE.Vector3(-13.4, 22.4, lz), 0.1, redPaintMat, track);
  }
  // Rear safety climbing ladder
  for (const lz of [-4.72, -4.4]) {
    addStrut(craneGroup, new THREE.Vector3(-13.4, 2.8, lz), new THREE.Vector3(-13.4, 22.8, lz), 0.03, yellowSafetyMat, track);
  }
  for (let ry = 3.4; ry < 22.4; ry += 0.65) {
    addStrut(craneGroup, new THREE.Vector3(-13.4, ry, -4.72), new THREE.Vector3(-13.4, ry, -4.4), 0.02, yellowSafetyMat, track);
  }

  // Portal deck, catwalk rails, winch machinery house & signage
  const portal = buildRoundedExtrude(7.0, 1.4, 9.6, 0.18, whitePaintMat, track);
  portal.position.set(-10.9, 22.8, 0);
  const winchHouse = buildRoundedExtrude(4.4, 2.8, 4.8, 0.2, whitePaintMat, track);
  winchHouse.position.set(-12.2, 24.9, 0);
  const craneSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(5.6, 1.15)),
    track(
      new THREE.MeshBasicMaterial({
        map: track(createPortSignTexture('BAYONNE · 45T', 'PORTIQUE CONTENEURS', '#0f172a', '#facc15')),
        transparent: true,
        side: THREE.DoubleSide,
      })
    )
  );
  craneSign.rotation.y = Math.PI / 2;
  craneSign.position.set(-7.35, 22.8, 0);
  craneGroup.add(portal, winchHouse, craneSign);

  // Twin horizontal boom girders + upper truss suspension cables
  const boom = buildRoundedExtrude(26, 1.15, 2.15, 0.14, redPaintMat, track);
  boom.position.set(-5.0, 23.2, 0);
  const boomRail = new THREE.Mesh(track(new THREE.BoxGeometry(25.6, 0.18, 0.18)), railSteelMat);
  boomRail.position.set(-5.0, 23.85, 1.0);
  const boomRail2 = boomRail.clone();
  boomRail2.position.z = -1.0;
  craneGroup.add(boom, boomRail, boomRail2);

  // Open steel A-frame apex + guy cables holding both ends of boom!
  const apexTop = new THREE.Vector3(-10.9, 30.8, 0);
  for (const lx of [-13.4, -8.4]) {
    for (const lz of [-2.4, 2.4]) {
      addStrut(craneGroup, new THREE.Vector3(lx, 23.2, lz), apexTop, 0.18, redPaintMat, track);
    }
  }
  addStrut(craneGroup, apexTop, new THREE.Vector3(7.2, 23.4, 0), 0.08, darkIronMat, track);
  addStrut(craneGroup, apexTop, new THREE.Vector3(-17.4, 23.4, 0), 0.08, darkIronMat, track);

  // Transparent panoramic glass crane operator cab with steel mullions, seat, console, joysticks & laughing driver!
  const cabGroup = new THREE.Group();
  cabGroup.position.set(-8.6, 20.6, 2.2);
  const cabGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd8eefc,
      transparent: true,
      opacity: 0.24,
      roughness: 0.08,
      metalness: 0.15,
      side: THREE.DoubleSide,
    })
  );
  const craneCabFloor = buildRoundedExtrude(2.35, 0.24, 2.75, 0.06, darkIronMat, track);
  craneCabFloor.position.set(0, -1.08, 0);
  const craneCabRoof = buildRoundedExtrude(2.5, 0.22, 2.9, 0.08, whitePaintMat, track);
  craneCabRoof.position.set(0, 1.24, 0);
  // Thin corner mullions so operator inside is vividly visible from quay & ship
  for (const mx of [-1.08, 1.08]) {
    for (const mz of [-1.28, 1.28]) {
      const mullion = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 2.28, 0.11)), darkIronMat);
      mullion.position.set(mx, 0.08, mz);
      cabGroup.add(mullion);
    }
  }
  const cabLowerPanel = buildRoundedExtrude(2.32, 0.62, 2.72, 0.05, yellowSafetyMat, track);
  cabLowerPanel.position.set(0, -0.68, 0);
  const cabGlassBox = new THREE.Mesh(track(new THREE.BoxGeometry(2.26, 1.56, 2.66)), cabGlassMat);
  cabGlassBox.position.set(0, 0.36, 0);
  // Interior control desk, twin joysticks & operator seat
  const opSeatBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.2, 0.45, 10)), darkIronMat);
  opSeatBase.position.set(-0.22, -0.78, 0);
  const opSeat = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.12, 0.56)), darkIronMat);
  opSeat.position.set(-0.22, -0.52, 0);
  const opBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.66, 0.52)), darkIronMat);
  opBack.position.set(-0.46, -0.18, 0);
  const opConsole = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.52, 1.35)), darkIronMat);
  opConsole.position.set(0.68, -0.52, 0);
  for (const jz of [-0.36, 0.36]) {
    const stick = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 8)), darkIronMat);
    stick.position.set(0.62, -0.14, jz);
    stick.rotation.z = -0.25;
    const knob = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 8, 8)), redPaintMat);
    knob.position.set(0.66, -0.02, jz);
    cabGroup.add(stick, knob);
  }
  // Seated crane operator laughing hysterically when the container splashes the sailor below!
  const craneOperator = buildRealisticPerson(
    {
      coatColor: 0x0f766e,
      pantsColor: 0x1e293b,
      skinColor: 0xe6b58f,
      hairColor: 0x3b2618,
      hatType: 'hardhat',
      hatColor: 0xfacc15,
      hiVis: true,
      beard: false,
      age: 'middle',
      build: 'broad',
      expression: 'smile',
      seed: 91,
      eyeColor: 0x3b6e8c,
      armPose: 'rail',
    },
    track
  );
  craneOperator.scale.setScalar(0.92);
  craneOperator.position.set(-0.18, -0.98, 0);
  craneOperator.rotation.y = Math.PI * 0.5; // Facing out over water (+X) toward dropped container & sailor!
  const opLl = craneOperator.userData.leftLeg as THREE.Group | undefined;
  const opRl = craneOperator.userData.rightLeg as THREE.Group | undefined;
  const opLk = craneOperator.userData.leftKnee as THREE.Group | undefined;
  const opRk = craneOperator.userData.rightKnee as THREE.Group | undefined;
  if (opLl && opRl && opLk && opRk) {
    opLl.rotation.x = -1.35;
    opRl.rotation.x = -1.35;
    opLk.rotation.x = 1.38;
    opRk.rotation.x = 1.38;
  }
  const craneDriverBubbleCanvas = document.createElement('canvas');
  craneDriverBubbleCanvas.width = 512;
  craneDriverBubbleCanvas.height = 160;
  const craneDriverBubbleTex = track(new THREE.CanvasTexture(craneDriverBubbleCanvas));
  craneDriverBubbleTex.colorSpace = THREE.SRGBColorSpace;
  const craneDriverBubble = new THREE.Sprite(
    track(new THREE.SpriteMaterial({ map: craneDriverBubbleTex, transparent: true }))
  );
  craneDriverBubble.scale.set(4.6, 1.42, 1);
  craneDriverBubble.position.set(0.3, 2.38, 0);
  craneDriverBubble.visible = false;
  const driverLaughLines = [
    'HAHAHA ! En plein dedans !',
    'Oups… bien rafraîchi !',
    'Et plouf le conteneur !',
    'Pardon chef, ça a glissé !',
  ];
  let lastDriverLine = -1;

  cabGroup.add(craneCabFloor, craneCabRoof, cabLowerPanel, cabGlassBox, opSeatBase, opSeat, opBack, opConsole, craneOperator, craneDriverBubble);
  const craneBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 10, 10)), beaconMat);
  craneBeacon.position.copy(apexTop).add(new THREE.Vector3(0, 0.36, 0));
  craneGroup.add(cabGroup, craneBeacon);

  // Animated TROLLEY CARRIAGE sliding cleanly along boom + 4 hoist cables!
  const hoistedPivot = new THREE.Group();
  hoistedPivot.position.set(-7.2, 22.6, 0);
  const trolleyCar = buildRoundedExtrude(3.2, 0.65, 2.6, 0.1, yellowSafetyMat, track);
  trolleyCar.position.set(0, 0.15, 0);
  hoistedPivot.add(trolleyCar);
  const cableMat = track(new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  const craneCables: THREE.Mesh[] = [];
  for (const cx of [-0.95, 0.95]) {
    for (const cz of [-1.8, 1.8]) {
      const dist = new THREE.Vector3(cx * 0.65, 0, cz * 0.45).distanceTo(new THREE.Vector3(cx, -11.2, cz));
      const cMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, dist, 6)), cableMat);
      cMesh.position.copy(new THREE.Vector3(cx * 0.65, 0, cz * 0.45)).lerp(new THREE.Vector3(cx, -11.2, cz), 0.5);
      cMesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(cx, -11.2, cz).sub(new THREE.Vector3(cx * 0.65, 0, cz * 0.45)).normalize()
      );
      hoistedPivot.add(cMesh);
      craneCables.push(cMesh);
    }
  }
  const spreader = buildRoundedExtrude(2.8, 0.35, 7.8, 0.08, yellowSafetyMat, track);
  spreader.position.set(0, -11.2, 0);
  hoistedPivot.add(spreader);
  craneGroup.add(hoistedPivot);

  // Separate falling container (detaches from bad hook & splashes into sea at z = -24.5!)
  const fallingContainer = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.6, 2.5, 7.6)),
    track(
      new THREE.MeshStandardMaterial({
        map: track(createContainerTexture('#0f766e')),
        roughness: 0.62,
        metalness: 0.35,
      })
    )
  );
  craneGroup.add(fallingContainer);

  // Dramatic animated water splash ring + rising foam spray plumes when container hits sea!
  const splashMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xeef7ff,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const splashRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.6, 0.55, 8, 28)), splashMat);
  splashRing.rotation.x = Math.PI / 2;
  splashRing.position.set(2.8, -1.85, 0);
  craneGroup.add(splashRing);

  const splashPlumes: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const plume = new THREE.Mesh(track(new THREE.SphereGeometry(0.95, 10, 8)), splashMat);
    plume.userData.ang = a;
    plume.position.set(2.8 + Math.cos(a) * 2.2, -1.6, Math.sin(a) * 3.4);
    craneGroup.add(plume);
    splashPlumes.push(plume);
  }
  // Subtle persistent white foam ring floating around the single half-submerged container
  const fallenFoamMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe6f3ff,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const fallenFoamRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(4.2, 0.38, 6, 28)),
    fallenFoamMat
  );
  fallenFoamRing.rotation.x = Math.PI / 2;
  fallenFoamRing.scale.set(0.62, 1.28, 1);
  fallenFoamRing.position.set(3.45, -1.9, 0);
  fallenFoamRing.visible = false;
  craneGroup.add(fallenFoamRing);
  harbor.add(craneGroup);

  // =========================================================================
  // 5. CONTAINER YARD, ULTRA-REALISTIC VEHICLES & CLOSED BARRIER + ARGUMENT!
  // =========================================================================
  const contColors = ['#b91c1c', '#1d4ed8', '#0f766e', '#ca8a04', '#475569'];
  const contMats = contColors.map((col) =>
    track(
      new THREE.MeshStandardMaterial({
        map: track(createContainerTexture(col)),
        roughness: 0.65,
        metalness: 0.35,
      })
    )
  );
  const contGeo = track(new THREE.BoxGeometry(2.6, 2.5, 7.6));
  [
    [-22.5, 3.25, -28, 0],
    [-22.5, 5.75, -28, 1],
    [-22.5, 3.25, -19.5, 2],
    [-26.0, 3.25, -28, 3],
    [-26.0, 5.75, -28, 4],
    [-26.0, 3.25, -19.5, 0],
    [-22.5, 3.25, 16, 1],
    [-22.5, 5.75, 16, 3],
    [-22.5, 3.25, 24.5, 4],
    [-26.0, 3.25, 16, 2],
  ].forEach(([cx, cy, cz, ci]) => {
    const m = new THREE.Mesh(contGeo, contMats[ci]);
    m.position.set(cx, cy, cz);
    m.castShadow = !isSoftware;
    m.receiveShadow = true;
    harbor.add(m);
  });

  // CLOSED RED-AND-WHITE BOOM BARRIER RIGHT IN FRONT OF THE SEMI-TRUCK!
  const barrierGroup = new THREE.Group();
  barrierGroup.position.set(-14.2, 2.0, 10.6);
  const bPed = buildRoundedExtrude(0.62, 1.18, 0.56, 0.1, yellowSafetyMat, track);
  bPed.position.set(-2.95, 0.59, 0);
  const bPedBase = buildRoundedExtrude(0.76, 0.16, 0.72, 0.05, darkIronMat, track);
  bPedBase.position.set(-2.95, 0.08, 0);
  const bLight = new THREE.Mesh(track(new THREE.SphereGeometry(0.12, 10, 8)), beaconMat);
  bLight.position.set(-2.95, 1.28, 0);
  // Horizontal CLOSED striped arm spanning across the whole dock lane!
  for (let s = 0; s < 8; s++) {
    const seg = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.72, 0.14, 0.08)),
      s % 2 === 0 ? redPaintMat : whitePaintMat
    );
    seg.position.set(-2.5 + s * 0.72, 1.05, 0);
    barrierGroup.add(seg);
  }
  const bCatch = buildRoundedExtrude(0.24, 1.12, 0.24, 0.04, yellowSafetyMat, track);
  bCatch.position.set(2.95, 0.56, 0);
  const bStopSign = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.32, 8)),
    track(
      new THREE.MeshBasicMaterial({
        map: track(createPortSignTexture('STOP', 'BADGE', '#b91c1c', '#ffffff')),
        side: THREE.DoubleSide,
      })
    )
  );
  bStopSign.rotation.y = Math.PI;
  bStopSign.position.set(0.0, 1.05, -0.07);
  barrierGroup.add(bPed, bPedBase, bLight, bCatch, bStopSign);
  harbor.add(barrierGroup);

  // ULTRA-REALISTIC CARGO SEMI-TRUCK (with hinged swinging driver door, ribbed trailer, wipers, fenders & 64-BYN plate!)
  const truck = new THREE.Group();
  truck.position.set(-14.2, 2.0, 1.8);
  const chassis = buildRoundedExtrude(1.9, 0.28, 11.4, 0.08, darkIronMat, track);
  chassis.position.set(0, 0.68, 0.8);
  const hood = buildRoundedExtrude(2.05, 1.08, 2.0, 0.28, truckCabRedMat, track);
  hood.position.set(0, 1.32, 6.2);
  const sleeper = buildRoundedExtrude(2.38, 2.25, 2.15, 0.26, truckCabRedMat, track);
  sleeper.position.set(0, 1.98, 4.3);
  const roofFairing = buildRoundedExtrude(2.26, 0.56, 1.55, 0.2, truckCabRedMat, track);
  roofFairing.rotation.x = 0.28;
  roofFairing.position.set(0, 3.16, 4.45);
  const tWindshield = buildRoundedExtrude(2.14, 0.78, 0.14, 0.06, carGlassMat, track);
  tWindshield.position.set(0, 2.38, 5.4);
  tWindshield.rotation.x = -0.2;
  // Windshield wiper blades
  for (const wx of [-0.55, 0.55]) {
    const wiper = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.04, 0.04)), darkIronMat);
    wiper.position.set(wx, 2.06, 5.5);
    wiper.rotation.z = 0.24;
    truck.add(wiper);
  }
  // Curved front wheel fenders & mudflaps
  for (const wx of [-1.18, 1.18]) {
    const fender = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.58, 0.12, 8, 16, Math.PI)),
      truckCabRedMat
    );
    fender.rotation.y = Math.PI / 2;
    fender.position.set(wx, 0.56, 6.25);
    const step = buildRoundedExtrude(0.28, 0.12, 0.75, 0.03, chromeMat, track);
    step.position.set(wx * 1.05, 0.52, 4.78);
    const flap = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.52, 0.05)), tireMat);
    flap.position.set(wx, 0.36, -4.8);
    truck.add(fender, step, flap);
  }

  // Hinged swinging driver cab door (+X side toward quay/barrier walkway!)
  const driverDoorPivot = new THREE.Group();
  driverDoorPivot.position.set(1.2, 1.85, 5.25);
  const dPanel = buildRoundedExtrude(0.1, 1.48, 0.96, 0.04, truckCabRedMat, track);
  dPanel.position.set(0, 0, -0.48);
  const dGlass = buildRoundedExtrude(0.11, 0.64, 0.8, 0.03, carGlassMat, track);
  dGlass.position.set(0, 0.48, -0.48);
  const dHandle = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.08, 0.18)), chromeMat);
  dHandle.position.set(0.08, 0.06, -0.82);
  driverDoorPivot.add(dPanel, dGlass, dHandle);
  truck.add(driverDoorPivot);

  for (const wx of [-1.2, 1.2]) {
    if (wx < 0) {
      const sWin = buildRoundedExtrude(0.08, 0.66, 0.92, 0.04, carGlassMat, track);
      sWin.position.set(wx, 2.36, 4.78);
      truck.add(sWin);
    }
    const mirArm = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.05, 0.05)), chromeMat);
    mirArm.position.set(wx * 1.12, 2.38, 5.28);
    const mir = buildRoundedExtrude(0.14, 0.5, 0.22, 0.05, chromeMat, track);
    mir.position.set(wx * 1.22, 2.28, 5.32);
    const exhaust = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.85, 12)), chromeMat);
    exhaust.position.set(wx * 0.96, 2.35, 3.18);
    const tank = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.28, 1.35, 16)), chromeMat);
    tank.rotation.x = Math.PI / 2;
    tank.position.set(wx * 0.85, 0.68, 4.2);
    truck.add(mirArm, mir, exhaust, tank);
  }
  const grille = buildRoundedExtrude(1.42, 0.84, 0.12, 0.06, chromeMat, track);
  grille.position.set(0, 1.32, 7.2);
  const bumper = buildRoundedExtrude(2.42, 0.34, 0.28, 0.1, chromeMat, track);
  bumper.position.set(0, 0.72, 7.22);
  const truckPlate = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.78, 0.18)),
    track(new THREE.MeshBasicMaterial({ map: track(createLicensePlateTexture('BYN-640')) }))
  );
  truckPlate.position.set(0, 0.72, 7.38);
  truck.add(chassis, hood, sleeper, roofFairing, tWindshield, grille, bumper, truckPlate);
  for (const hx of [-0.88, 0.88]) {
    const hl = buildRoundedExtrude(0.32, 0.18, 0.08, 0.04, headlightMat, track);
    hl.position.set(hx, 1.12, 7.24);
    truck.add(hl);
  }
  for (const mx of [-0.75, 0, 0.75]) {
    const mk = new THREE.Mesh(track(new THREE.SphereGeometry(0.06, 8, 8)), beaconMat);
    mk.position.set(mx, 3.1, 5.2);
    truck.add(mk);
  }

  // Ribbed Bayonne Refrigerated Trailer + rear locking bars + fifth wheel plate
  const trailerMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createTrailerRibTexture()),
      roughness: 0.42,
      metalness: 0.18,
    })
  );
  const trailer = new THREE.Mesh(track(new THREE.BoxGeometry(2.55, 2.65, 8.6)), trailerMat);
  trailer.position.set(0, 2.28, -1.3);
  const dotStripe = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.1, 8.5)), redPaintMat);
  dotStripe.position.set(0, 1.08, -1.3);
  const reeferUnit = buildRoundedExtrude(1.8, 1.2, 0.45, 0.14, whitePaintMat, track);
  reeferUnit.position.set(0, 2.8, 3.12);
  const reeferFan = new THREE.Mesh(track(new THREE.CylinderGeometry(0.34, 0.34, 0.48, 14)), darkIronMat);
  reeferFan.rotation.x = Math.PI / 2;
  reeferFan.position.set(0, 2.8, 3.14);
  truck.add(trailer, dotStripe, reeferUnit, reeferFan);
  for (const lx of [-0.45, 0.45]) {
    const bar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 2.45, 8)), chromeMat);
    bar.position.set(lx, 2.28, -5.64);
    truck.add(bar);
  }
  for (const tx of [-0.95, 0.95]) {
    const tl = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.14, 0.06)), taillightMat);
    tl.position.set(tx, 1.1, -5.65);
    const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.75, 0.14)), darkIronMat);
    leg.position.set(tx * 0.85, 0.45, 1.8);
    truck.add(tl, leg);
  }
  for (const wz of [-4.2, -2.95, 3.65, 6.25]) {
    for (const wx of [-1.22, 1.22]) {
      const w = buildWheel(0.5, 0.34, tireMat, chromeMat, track);
      w.position.set(wx, 0.5, wz);
      truck.add(w);
    }
  }
  harbor.add(truck);

  // ANIMATED ARGUMENT: TRUCK DRIVER (climbs down from cab!) vs HARBOR CAPTAIN across the closed barrier!
  const driver = buildRealisticPerson(
    {
      seed: 606,
      age: 'middle',
      build: 'stocky',
      skinColor: 0xcf9b78,
      hairColor: 0x3a2d24,
      eyeColor: 0x5c462c,
      expression: 'stern',
      stubble: true,
      coatColor: 0x7c2d12,
      pantsColor: 0x1e3a8a,
      hatType: 'cap',
      hatColor: 0xb91c1c,
      armPose: 'relaxed',
      scale: 0.99,
    },
    track
  );
  driver.position.set(-12.5, 2.0, 6.6);
  harbor.add(driver);

  const captain = buildRealisticPerson(
    {
      seed: 707,
      age: 'senior',
      build: 'broad',
      skinColor: 0xdab092,
      hairColor: 0x6b7280,
      eyeColor: 0x3b5978,
      wrinkles: true,
      expression: 'stern',
      coatColor: 0x0f172a,
      pantsColor: 0x1e293b,
      hatType: 'captain',
      hatColor: 0xf8fafc,
      epaulettes: true,
      goldCuffs: true,
      beard: true,
      armPose: 'hips',
      scale: 1.04,
    },
    track
  );
  captain.position.set(-12.5, 2.0, 11.8);
  captain.rotation.y = Math.PI;
  harbor.add(captain);

  // Funny Alternating Comic Speech Bubbles above Driver & Captain!
  const driverBubbleCanvas = document.createElement('canvas');
  driverBubbleCanvas.width = 512;
  driverBubbleCanvas.height = 160;
  const driverBubbleTex = track(new THREE.CanvasTexture(driverBubbleCanvas));
  driverBubbleTex.colorSpace = THREE.SRGBColorSpace;
  const driverBubble = new THREE.Sprite(
    track(new THREE.SpriteMaterial({ map: driverBubbleTex, transparent: true }))
  );
  driverBubble.scale.set(3.2, 1.0, 1);
  driverBubble.position.set(-12.5, 4.45, 9.2);
  harbor.add(driverBubble);

  const capBubbleCanvas = document.createElement('canvas');
  capBubbleCanvas.width = 512;
  capBubbleCanvas.height = 160;
  const capBubbleTex = track(new THREE.CanvasTexture(capBubbleCanvas));
  capBubbleTex.colorSpace = THREE.SRGBColorSpace;
  const capBubble = new THREE.Sprite(
    track(new THREE.SpriteMaterial({ map: capBubbleTex, transparent: true }))
  );
  capBubble.scale.set(3.2, 1.0, 1);
  capBubble.position.set(-12.5, 4.45, 11.8);
  harbor.add(capBubble);

  const dialogueLines = [
    { speaker: 'CHAUFFEUR', text: 'Ouvrez la barrière ! J’ai 12 tonnes de piment d’Espelette !', accent: '#b91c1c', isDriver: true },
    { speaker: 'CAPITAINE', text: 'Halte ! Où est le tampon bleu de l’Adour ?', accent: '#1d4ed8', isDriver: false },
    { speaker: 'CHAUFFEUR', text: 'Il est dans mon sandwich au jambon de Bayonne !', accent: '#b91c1c', isDriver: true },
    { speaker: 'CAPITAINE', text: 'Ici c’est Bayonne, pas la Formule 1 ! Attendez votre tour.', accent: '#1d4ed8', isDriver: false },
    { speaker: 'CHAUFFEUR', text: 'Mes serveurs frigo vont fondre sur le quai !', accent: '#b91c1c', isDriver: true },
    { speaker: 'CAPITAINE', text: 'Pas d’ouverture tant que mon café est encore chaud !', accent: '#1d4ed8', isDriver: false },
  ];
  let lastLineIdx = -1;

  // REALISTIC PORT FORKLIFT (chrome hydraulic pistons, louvers, exhaust & load straps!)
  const forklift = new THREE.Group();
  forklift.position.set(-10.8, 2.0, 15.2);
  forklift.rotation.y = Math.PI * 0.28;
  const flBase = buildRoundedExtrude(1.36, 0.72, 1.85, 0.18, yellowSafetyMat, track);
  flBase.position.set(0, 0.68, -0.1);
  const flCounter = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.68, 0.68, 0.88, 20)),
    yellowSafetyMat
  );
  flCounter.position.set(0, 0.78, -0.88);
  const flExhaust = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 8)), chromeMat);
  flExhaust.position.set(-0.46, 1.38, -1.08);
  const flSeat = buildRoundedExtrude(0.52, 0.18, 0.5, 0.06, tireMat, track);
  flSeat.position.set(0, 1.14, -0.22);
  const flBack = buildRoundedExtrude(0.52, 0.48, 0.12, 0.05, tireMat, track);
  flBack.position.set(0, 1.4, -0.45);
  const flCol = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 8)), darkIronMat);
  flCol.rotation.x = -0.35;
  flCol.position.set(0, 1.38, 0.42);
  const flWheel = new THREE.Mesh(track(new THREE.TorusGeometry(0.18, 0.03, 8, 16)), tireMat);
  flWheel.rotation.x = Math.PI * 0.35;
  flWheel.position.set(0, 1.66, 0.28);
  for (const px of [-0.56, 0.56]) {
    for (const pz of [-0.58, 0.58]) {
      const bar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.038, 1.32, 8)), darkIronMat);
      bar.position.set(px, 1.72, pz);
      forklift.add(bar);
    }
  }
  const flRoof = buildRoundedExtrude(1.22, 0.07, 1.28, 0.05, darkIronMat, track);
  flRoof.position.set(0, 2.38, 0);
  const flStrobe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.09, 0.16, 12)), beaconMat);
  flStrobe.position.set(0, 2.5, -0.32);
  for (const mx of [-0.36, 0.36]) {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 2.65, 0.18)), darkIronMat);
    rail.position.set(mx, 1.45, 0.96);
    const piston = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 2.25, 10)), chromeMat);
    piston.position.set(mx * 0.45, 1.32, 0.94);
    forklift.add(rail, piston);
  }
  const flCarriage = new THREE.Mesh(track(new THREE.BoxGeometry(1.08, 0.55, 0.1)), darkIronMat);
  flCarriage.position.set(0, 0.55, 1.08);
  for (const fx of [-0.28, 0.28]) {
    const blade = new THREE.Mesh(track(new THREE.BoxGeometry(0.13, 0.05, 1.22)), railSteelMat);
    blade.position.set(fx, 0.28, 1.66);
    const strap = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.86, 0.96)), yellowSafetyMat);
    strap.position.set(fx, 0.8, 1.68);
    forklift.add(blade, strap);
  }
  const pallet = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.12, 1.1)), plankMat);
  pallet.position.set(0, 0.36, 1.68);
  const pCrate = buildRoundedExtrude(0.95, 0.78, 0.92, 0.06, crateWoodMat, track);
  pCrate.position.set(0, 0.81, 1.68);
  forklift.add(flBase, flCounter, flExhaust, flSeat, flBack, flCol, flWheel, flRoof, flStrobe, flCarriage, pallet, pCrate);
  for (const wx of [-0.72, 0.72]) {
    const wF = buildWheel(0.34, 0.24, tireMat, yellowSafetyMat, track);
    wF.position.set(wx, 0.34, 0.58);
    const wR = buildWheel(0.26, 0.2, tireMat, yellowSafetyMat, track);
    wR.position.set(wx, 0.26, -0.78);
    forklift.add(wF, wR);
  }
  harbor.add(forklift);

  // ULTRA-REALISTIC HARBOR UTILITY PICKUP TRUCK (64-CAP-064, sloped hood, open bed, interior, ladder rack!)
  const pickup = new THREE.Group();
  pickup.position.set(-14.2, 2.0, -14.8);
  pickup.rotation.y = Math.PI;

  const pickupGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xbfe3f5,
      transparent: true,
      opacity: 0.36,
      roughness: 0.06,
      metalness: 0.12,
      clearcoat: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const aluminumMat = track(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.85 })
  );
  const bedLinerMat = track(
    new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.92, metalness: 0.1 })
  );
  const seatMat = track(
    new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.85 })
  );
  const stripeRedMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.42, metalness: 0.15 })
  );

  // Chassis frame rails & axles
  for (const fx of [-0.48, 0.48]) {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.16, 4.3)), darkIronMat);
    rail.position.set(fx, 0.46, -0.05);
    pickup.add(rail);
  }
  for (const az of [-1.46, 1.44]) {
    const axle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.065, 1.76, 10)), darkIronMat);
    axle.rotation.z = Math.PI / 2;
    axle.position.set(0, 0.38, az);
    pickup.add(axle);
  }
  const exhaustPipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 0.52, 8)), chromeMat);
  exhaustPipe.rotation.x = Math.PI / 2 - 0.12;
  exhaustPipe.position.set(0.66, 0.42, -2.26);
  pickup.add(exhaustPipe);

  // Front sculpted engine bay & sloped hood (no blocky front!)
  const pkChassisBody = buildRoundedExtrude(1.88, 0.56, 2.38, 0.12, whitePaintMat, track);
  pkChassisBody.position.set(0, 0.84, 0.88);
  pickup.add(pkChassisBody);
  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(-1.14, 0.0);
  hoodShape.lineTo(1.14, 0.0);
  hoodShape.lineTo(1.12, 0.14);
  hoodShape.quadraticCurveTo(0.45, 0.25, -0.95, 0.28);
  hoodShape.lineTo(-1.14, 0.24);
  hoodShape.closePath();
  const hoodGeo = track(
    new THREE.ExtrudeGeometry(hoodShape, {
      depth: 1.66,
      bevelEnabled: true,
      bevelSize: 0.06,
      bevelThickness: 0.06,
      bevelSegments: 3,
    })
  );
  hoodGeo.center();
  hoodGeo.rotateY(Math.PI / 2);
  const pkHood = new THREE.Mesh(hoodGeo, whitePaintMat);
  pkHood.position.set(0, 1.15, 1.46);
  pickup.add(pkHood);
  // Side safety stripe along cab & bed
  for (const sx of [-0.955, 0.955]) {
    const cabStripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.1, 1.98)), stripeRedMat);
    cabStripe.position.set(sx, 0.86, 0.34);
    const bedStripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.1, 1.88)), stripeRedMat);
    bedStripe.position.set(sx, 0.86, -1.4);
    const doorSeamF = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 0.72, 0.016)), darkIronMat);
    doorSeamF.position.set(sx, 0.92, 0.92);
    const doorSeamR = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 0.72, 0.016)), darkIronMat);
    doorSeamR.position.set(sx, 0.92, -0.34);
    const handle = buildRoundedExtrude(0.04, 0.05, 0.18, 0.015, darkIronMat, track);
    handle.position.set(sx * 1.015, 1.05, -0.14);
    pickup.add(cabStripe, bedStripe, doorSeamF, doorSeamR, handle);
  }
  const fuelCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 12)), darkIronMat);
  fuelCap.rotation.z = Math.PI / 2;
  fuelCap.position.set(-0.96, 1.04, -0.92);
  pickup.add(fuelCap);

  // Lower cab interior floor + visible dashboard, steering wheel & 2 contoured seats
  const cabFloor = new THREE.Mesh(track(new THREE.BoxGeometry(1.68, 0.12, 1.66)), bedLinerMat);
  cabFloor.position.set(0, 0.98, 0.16);
  const dash = buildRoundedExtrude(1.62, 0.28, 0.42, 0.06, darkIronMat, track);
  dash.position.set(0, 1.24, 0.74);
  const steerCol = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, 0.36, 8)), darkIronMat);
  steerCol.rotation.x = 0.65;
  steerCol.position.set(-0.42, 1.28, 0.56);
  const steerWheel = new THREE.Mesh(track(new THREE.TorusGeometry(0.15, 0.022, 8, 16)), tireMat);
  steerWheel.rotation.x = 0.65;
  steerWheel.position.set(-0.42, 1.38, 0.46);
  pickup.add(cabFloor, dash, steerCol, steerWheel);
  for (const sx of [-0.42, 0.42]) {
    const cushion = buildRoundedExtrude(0.5, 0.14, 0.48, 0.04, seatMat, track);
    cushion.position.set(sx, 1.08, 0.06);
    const backrest = buildRoundedExtrude(0.48, 0.54, 0.12, 0.04, seatMat, track);
    backrest.rotation.x = -0.14;
    backrest.position.set(sx, 1.36, -0.16);
    const headrest = buildRoundedExtrude(0.26, 0.18, 0.1, 0.04, seatMat, track);
    headrest.position.set(sx, 1.68, -0.2);
    pickup.add(cushion, backrest, headrest);
  }

  // Hollow cab greenhouse: roof, back wall, A/B pillars, raked transparent windshield & side windows
  const pkRoof = buildRoundedExtrude(1.66, 0.1, 1.48, 0.06, whitePaintMat, track);
  pkRoof.position.set(0, 1.94, 0.08);
  const pkBackWall = new THREE.Mesh(track(new THREE.BoxGeometry(1.72, 0.72, 0.08)), whitePaintMat);
  pkBackWall.position.set(0, 1.56, -0.44);
  const pkRearGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(1.32, 0.42)), pickupGlassMat);
  pkRearGlass.rotation.y = Math.PI;
  pkRearGlass.position.set(0, 1.62, -0.49);
  pickup.add(pkRoof, pkBackWall, pkRearGlass);
  // Raked front windshield & wipers
  const pkWindshield = new THREE.Mesh(track(new THREE.PlaneGeometry(1.56, 0.72)), pickupGlassMat);
  pkWindshield.position.set(0, 1.58, 0.88);
  pkWindshield.rotation.x = -0.44;
  pickup.add(pkWindshield);
  for (const wx of [-0.32, 0.28]) {
    const wiper = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.02, 0.02)), darkIronMat);
    wiper.position.set(wx, 1.32, 1.01);
    wiper.rotation.z = 0.12;
    pickup.add(wiper);
  }
  for (const px of [-0.82, 0.82]) {
    const aPillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.085, 0.76, 0.095)), whitePaintMat);
    aPillar.position.set(px, 1.58, 0.85);
    aPillar.rotation.x = -0.44;
    const bPillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.085, 0.72, 0.12)), whitePaintMat);
    bPillar.position.set(px, 1.57, -0.4);
    const sideGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(1.16, 0.56)), pickupGlassMat);
    sideGlass.rotation.y = px > 0 ? Math.PI / 2 : -Math.PI / 2;
    sideGlass.position.set(px > 0 ? px + 0.01 : px - 0.01, 1.58, 0.18);
    pickup.add(aPillar, bPillar, sideGlass);
  }

  // Roof utility rack + amber beacon bar + aluminum extension ladder
  for (const rx of [-0.66, 0.66]) {
    const rackRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.06, 1.36)), darkIronMat);
    rackRail.position.set(rx, 2.04, 0.06);
    pickup.add(rackRail);
    for (const rz of [-0.46, 0.54]) {
      const foot = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.09, 0.08)), darkIronMat);
      foot.position.set(rx, 2.0, rz);
      pickup.add(foot);
    }
  }
  for (const rz of [-0.44, 0.1, 0.54]) {
    const cross = new THREE.Mesh(track(new THREE.BoxGeometry(1.36, 0.045, 0.06)), darkIronMat);
    cross.position.set(0, 2.07, rz);
    pickup.add(cross);
  }
  const pkBar = buildRoundedExtrude(0.92, 0.12, 0.24, 0.05, beaconMat, track);
  pkBar.position.set(0, 2.13, 0.52);
  pickup.add(pkBar);
  // Aluminum extension ladder strapped to roof rack
  for (const lx of [0.16, 0.52]) {
    const ladRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.07, 2.55)), aluminumMat);
    ladRail.position.set(lx, 2.14, -0.35);
    pickup.add(ladRail);
  }
  for (let r = 0; r < 8; r++) {
    const rung = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.36, 6)), aluminumMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0.34, 2.14, -1.45 + r * 0.31);
    pickup.add(rung);
  }

  // Open 3-wall recessed cargo bed + closed tailgate + headache protection bar
  const bedFloor = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 0.12, 1.9)), bedLinerMat);
  bedFloor.position.set(0, 0.88, -1.4);
  const bedFrontWall = new THREE.Mesh(track(new THREE.BoxGeometry(1.88, 0.62, 0.1)), whitePaintMat);
  bedFrontWall.position.set(0, 1.0, -0.49);
  const tailgate = buildRoundedExtrude(1.84, 0.58, 0.12, 0.04, whitePaintMat, track);
  tailgate.position.set(0, 0.96, -2.35);
  pickup.add(bedFloor, bedFrontWall, tailgate);
  for (const bx of [-0.9, 0.9]) {
    const bedSide = buildRoundedExtrude(0.14, 0.62, 1.92, 0.04, whitePaintMat, track);
    bedSide.position.set(bx, 0.96, -1.4);
    const bedCap = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.04, 1.9)), bedLinerMat);
    bedCap.position.set(bx, 1.28, -1.4);
    pickup.add(bedSide, bedCap);
  }
  // Cargo inside the open bed: 2 reflective traffic cones, yellow toolbox & coiled tow rope
  for (const [cx, cz] of [
    [-0.45, -1.55],
    [0.42, -1.8],
  ]) {
    const cBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.04, 0.36)), tireMat);
    cBase.position.set(cx, 0.96, cz);
    const cBody = new THREE.Mesh(track(new THREE.ConeGeometry(0.14, 0.48, 12)), orangeMat);
    cBody.position.set(cx, 1.21, cz);
    const cBand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.082, 0.102, 0.11, 12)), whitePaintMat);
    cBand.position.set(cx, 1.22, cz);
    pickup.add(cBase, cBody, cBand);
  }
  const toolbox = buildRoundedExtrude(0.68, 0.34, 0.4, 0.04, yellowSafetyMat, track);
  toolbox.position.set(-0.34, 1.11, -0.86);
  const tbHandle = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.04, 0.05)), darkIronMat);
  tbHandle.position.set(-0.34, 1.3, -0.86);
  const ropeCoil = new THREE.Mesh(track(new THREE.TorusGeometry(0.22, 0.055, 8, 18)), ropeMat);
  ropeCoil.rotation.x = Math.PI / 2;
  ropeCoil.position.set(0.42, 0.99, -0.96);
  pickup.add(toolbox, tbHandle, ropeCoil);

  // Front grille with chrome slats, bumpers, fog lights & front/rear CAP-064 plates
  const frontBumper = buildRoundedExtrude(1.98, 0.24, 0.28, 0.08, darkIronMat, track);
  frontBumper.position.set(0, 0.56, 2.12);
  const rearBumper = buildRoundedExtrude(1.98, 0.2, 0.24, 0.06, chromeMat, track);
  rearBumper.position.set(0, 0.56, -2.42);
  const skidPlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.18, 0.24)), aluminumMat);
  skidPlate.rotation.x = 0.35;
  skidPlate.position.set(0, 0.44, 2.12);
  const grilleRecess = buildRoundedExtrude(1.06, 0.38, 0.06, 0.04, darkIronMat, track);
  grilleRecess.position.set(0, 0.92, 2.08);
  pickup.add(frontBumper, rearBumper, skidPlate, grilleRecess);
  for (let g = 0; g < 3; g++) {
    const slat = new THREE.Mesh(track(new THREE.BoxGeometry(0.96, 0.04, 0.05)), chromeMat);
    slat.position.set(0, 0.8 + g * 0.12, 2.12);
    pickup.add(slat);
  }
  const plateTex = track(createLicensePlateTexture('CAP-064'));
  const pkPlateF = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.62, 0.15)),
    track(new THREE.MeshBasicMaterial({ map: plateTex }))
  );
  pkPlateF.position.set(0, 0.56, 2.275);
  const pkPlateR = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.62, 0.15)),
    track(new THREE.MeshBasicMaterial({ map: plateTex }))
  );
  pkPlateR.rotation.y = Math.PI;
  pkPlateR.position.set(0, 0.56, -2.555);
  pickup.add(pkPlateF, pkPlateR);

  for (const fx of [-0.68, 0.68]) {
    const hl = buildRoundedExtrude(0.32, 0.18, 0.08, 0.04, headlightMat, track);
    hl.position.set(fx, 0.96, 2.08);
    const fog = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 10)), headlightMat);
    fog.rotation.x = Math.PI / 2;
    fog.position.set(fx * 1.08, 0.56, 2.26);
    const tl = buildRoundedExtrude(0.22, 0.34, 0.08, 0.04, taillightMat, track);
    tl.position.set(fx * 1.18, 0.96, -2.4);
    const stepBar = buildRoundedExtrude(0.18, 0.07, 1.85, 0.03, chromeMat, track);
    stepBar.position.set(fx * 1.48, 0.42, 0.24);
    const mirArm = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.04, 0.05)), darkIronMat);
    mirArm.position.set(fx * 1.38, 1.42, 0.68);
    const mir = buildRoundedExtrude(0.14, 0.18, 0.1, 0.03, darkIronMat, track);
    mir.position.set(fx * 1.56, 1.44, 0.68);
    pickup.add(hl, fog, tl, stepBar, mirArm, mir);
  }
  // Wheels with arch flares & mudflaps
  for (const wz of [-1.46, 1.44]) {
    for (const wx of [-0.98, 0.98]) {
      const w = buildWheel(0.39, 0.26, tireMat, chromeMat, track);
      w.position.set(wx, 0.39, wz);
      const flare = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.47, 0.055, 8, 16, Math.PI)),
        darkIronMat
      );
      flare.rotation.y = Math.PI / 2;
      flare.position.set(wx * 0.98, 0.46, wz);
      const flap = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.24, 0.03)), tireMat);
      flap.position.set(wx, 0.26, wz - 0.43);
      pickup.add(w, flare, flap);
    }
  }
  harbor.add(pickup);

  for (let i = 0; i < 4; i++) {
    const crate = buildRoundedExtrude(1.3, 1.1, 1.3, 0.06, crateWoodMat, track);
    crate.position.set(-10.2 + (i % 2) * 1.45, 2.55, 8.2 + Math.floor(i / 2) * 1.45);
    harbor.add(crate);
  }
  for (let d = 0; d < 5; d++) {
    const drum = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 16)),
      d % 2 === 0 ? bluePaintMat : redPaintMat
    );
    drum.position.set(-9.4 - (d % 3) * 0.72, 2.46, 12.2 + Math.floor(d / 3) * 0.72);
    harbor.add(drum);
  }

  // =========================================================================
  // 6. CURVED CAPITAINERIE — BAYONNE, TRANSPARENT VERRIÈRE & DISCREET SIMPSON PHOTOS!
  // =========================================================================
  const capGroup = new THREE.Group();
  capGroup.position.set(-24.5, 2.0, -4.5);

  const capLower = createCurvedBuildingFloor(11.6, 15.2, 2.2, 4.3, wallMat, track);
  capGroup.add(capLower);
  const upperSlab = createCurvedBuildingFloor(10.8, 13.0, 2.6, 0.42, wallMat, track);
  upperSlab.position.set(0.3, 4.28, -0.4);
  capGroup.add(upperSlab);

  const upperBack = buildRoundedExtrude(4.2, 3.6, 10.6, 0.2, wallMat, track);
  upperBack.position.set(-2.5, 6.45, -0.4);
  capGroup.add(upperBack);

  const capDeskMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.55 }));
  const chartMat = track(new THREE.MeshBasicMaterial({ map: track(createHarborChartTexture()) }));
  const capDesk = buildRoundedExtrude(1.2, 1.05, 6.4, 0.14, capDeskMat, track);
  capDesk.position.set(2.4, 5.18, -0.4);
  capGroup.add(capDesk);
  for (const mz of [-2.0, -0.4, 1.2]) {
    const mon = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.58, 0.92)), darkIronMat);
    mon.position.set(2.62, 6.02, mz);
    mon.rotation.y = -0.15;
    const scr = new THREE.Mesh(track(new THREE.PlaneGeometry(0.84, 0.5)), chartMat);
    scr.rotation.y = -Math.PI / 2 - 0.15;
    scr.position.set(2.55, 6.02, mz);
    capGroup.add(mon, scr);
    const chair = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.28, 0.28, 0.65, 10)),
      darkIronMat
    );
    chair.position.set(1.45, 5.05, mz);
    capGroup.add(chair);
  }
  const wallBoard = new THREE.Mesh(track(new THREE.PlaneGeometry(3.8, 1.85)), chartMat);
  wallBoard.rotation.y = Math.PI / 2;
  wallBoard.position.set(-0.22, 6.6, 0.8);
  capGroup.add(wallBoard);

  // DISCREET FAMILY PORTRAITS (Homer, Bart, Marge, Maggie) cleanly mounted ON the Capitainerie interior wall!
  // Positioned clearly proud of the beveled back wall surface (x = -0.32 -> mount at x = -0.22/-0.17)!
  const simpsonOrder: ('homer' | 'bart' | 'marge' | 'maggie')[] = ['homer', 'bart', 'marge', 'maggie'];
  const frameMat = track(new THREE.MeshStandardMaterial({ color: 0x3f2c1f, roughness: 0.72 }));
  simpsonOrder.forEach((who, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const py = row === 0 ? 7.12 : 5.75;
    const pPosZ = -3.4 + col * 1.18;
    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 1.2, 0.98)), frameMat);
    frame.position.set(-0.24, py, pPosZ);
    const pic = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.84, 1.06)),
      track(new THREE.MeshBasicMaterial({ map: track(createSimpsonPortraitTexture(who)) }))
    );
    pic.rotation.y = Math.PI / 2;
    pic.position.set(-0.19, py, pPosZ);
    capGroup.add(frame, pic);
  });

  for (const pz of [-2.8, 0, 2.0]) {
    const pendant = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.42, 0.16, 14)), lampGlowMat);
    pendant.position.set(2.1, 7.82, pz);
    capGroup.add(pendant);
  }
  const capOfficer = buildRealisticPerson(
    {
      seed: 808,
      age: 'adult',
      build: 'female',
      skinColor: 0xdbb294,
      hairColor: 0x4b2f20,
      hairStyle: 'bun',
      eyeColor: 0x446348,
      expression: 'focused',
      coatColor: 0x0f172a,
      pantsColor: 0x1e293b,
      hatType: 'captain',
      hatColor: 0xf8fafc,
      epaulettes: true,
      goldCuffs: true,
      armPose: 'rail',
      scale: 0.96,
    },
    track
  );
  capOfficer.position.set(1.6, 4.7, 0.5);
  capOfficer.rotation.y = Math.PI / 2;
  capGroup.add(capOfficer);

  const capRoof = createCurvedBuildingFloor(11.8, 13.8, 3.1, 0.48, steelMat, track);
  capRoof.position.set(0.5, 8.15, -0.4);
  const soffit = createCurvedBuildingFloor(11.2, 13.2, 2.9, 0.08, soffitMat, track);
  soffit.position.set(0.45, 8.08, -0.4);
  capGroup.add(capRoof, soffit);

  const verrierePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const z = -6.0 + t * 11.2;
    const norm = (z + 0.4) / 5.6;
    const x = 4.9 - norm * norm * 2.15;
    verrierePts.push(new THREE.Vector3(x, 6.42, z));
  }
  for (let i = 0; i < verrierePts.length - 1; i++) {
    const p1 = verrierePts[i];
    const p2 = verrierePts[i + 1];
    const len = p1.distanceTo(p2);
    const pane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(len, 3.4)),
      clearVerriereGlassMat
    );
    pane.position.copy(p1).lerp(p2, 0.5);
    pane.rotation.y = -Math.atan2(p2.z - p1.z, p2.x - p1.x);
    capGroup.add(pane);
    const mullion = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.055, 0.055, 3.46, 8)),
      darkIronMat
    );
    mullion.position.copy(p1);
    capGroup.add(mullion);
  }
  const lastMullion = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.055, 0.055, 3.46, 8)),
    darkIronMat
  );
  lastMullion.position.copy(verrierePts[verrierePts.length - 1]);
  capGroup.add(lastMullion);

  const towerBase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.1, 2.35, 2.2, 24)),
    whitePaintMat
  );
  towerBase.position.set(1.8, 9.5, -2.6);
  const towerGlass = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.18, 2.02, 1.85, 24, 1, true)),
    clearVerriereGlassMat
  );
  towerGlass.position.set(1.8, 11.45, -2.6);
  const towerConsole = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.1, 1.2, 0.88, 16)),
    darkIronMat
  );
  towerConsole.position.set(1.8, 10.95, -2.6);
  const towerCap = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.75, 2.35, 0.42, 24)),
    steelMat
  );
  towerCap.position.set(1.8, 12.55, -2.6);
  for (let m = 0; m < 8; m++) {
    const a = (m / 8) * Math.PI * 2;
    const post = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.04, 0.04, 1.9, 6)),
      darkIronMat
    );
    post.position.set(1.8 + Math.cos(a) * 2.08, 11.45, -2.6 + Math.sin(a) * 2.08);
    capGroup.add(post);
  }
  const tRadome = new THREE.Mesh(track(new THREE.SphereGeometry(0.95, 18, 14)), whitePaintMat);
  tRadome.position.set(1.8, 13.65, -2.6);
  const capSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(6.8, 1.6)),
    track(
      new THREE.MeshBasicMaterial({
        map: track(
          createPortSignTexture(
            'CAPITAINERIE',
            'PORT DE BAYONNE · PAYS BASQUE',
            '#3b0a0a',
            '#facc15'
          )
        ),
        transparent: true,
      })
    )
  );
  capSign.rotation.y = Math.PI / 2;
  capSign.position.set(5.9, 3.25, -0.4);
  capGroup.add(towerBase, towerGlass, towerConsole, towerCap, tRadome, capSign);
  harbor.add(capGroup);

  // Tall Bayonne harbor flagpole: FRENCH TRICOLOR FLAG flying ABOVE the BASQUE IKURRIÑA!
  const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.13, 13.8, 10)), whitePaintMat);
  pole.position.set(-10.2, 8.9, -14.8);
  const poleFinial = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 12, 10)), yellowSafetyMat);
  poleFinial.position.set(-10.2, 15.9, -14.8);
  const frenchFlagGeo = track(new THREE.PlaneGeometry(3.2, 1.9, 10, 4));
  frenchFlagGeo.translate(1.6, 0, 0);
  const frenchFlagMesh = new THREE.Mesh(
    frenchFlagGeo,
    track(
      new THREE.MeshBasicMaterial({
        map: track(createFrenchFlagTexture()),
        side: THREE.DoubleSide,
      })
    )
  );
  frenchFlagMesh.position.set(-10.2, 14.55, -14.8);
  const flagGeo = track(new THREE.PlaneGeometry(2.9, 1.72, 10, 4));
  flagGeo.translate(1.45, 0, 0);
  const flagMesh = new THREE.Mesh(
    flagGeo,
    track(
      new THREE.MeshBasicMaterial({
        map: track(createBasqueFlagTexture()),
        side: THREE.DoubleSide,
      })
    )
  );
  flagMesh.position.set(-10.2, 12.25, -14.8);
  harbor.add(pole, poleFinial, frenchFlagMesh, flagMesh);

  // CHARMING BASQUE HARBOR SHOP SHACK (BOUTIQUE DU PORT — BAYONNE) with REAL open window & classic French vendor!
  const kiosk = new THREE.Group();
  kiosk.position.set(-10.4, 2.0, -4.8);
  // Real hollow shell: back wall, side walls, front lower wainscot + upper lintel leaving open serving window!
  const kBack = buildRoundedExtrude(0.24, 2.9, 4.8, 0.06, whitePaintMat, track);
  kBack.position.set(-1.3, 1.45, 0);
  const kSideL = buildRoundedExtrude(2.8, 2.9, 0.24, 0.06, whitePaintMat, track);
  kSideL.position.set(0, 1.45, -2.28);
  const kSideR = buildRoundedExtrude(2.8, 2.9, 0.24, 0.06, whitePaintMat, track);
  kSideR.position.set(0, 1.45, 2.28);
  const kFrontLow = buildRoundedExtrude(0.24, 1.15, 4.8, 0.06, whitePaintMat, track);
  kFrontLow.position.set(1.3, 0.58, 0);
  const kFrontTop = buildRoundedExtrude(0.24, 0.56, 4.8, 0.06, whitePaintMat, track);
  kFrontTop.position.set(1.3, 2.62, 0);
  const kFloor = new THREE.Mesh(track(new THREE.BoxGeometry(2.7, 0.16, 4.6)), plankMat);
  kFloor.position.set(0, 0.08, 0);
  const kDarkInt = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.1, 2.5, 4.3)),
    track(new THREE.MeshStandardMaterial({ color: 0x3b2a1f, roughness: 0.92 }))
  );
  kDarkInt.position.set(-1.14, 1.35, 0);
  // Warm interior shelves with colorful souvenir tins/bottles
  const shelf = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.08, 3.8)), plankMat);
  shelf.position.set(-0.95, 1.75, 0);
  for (let i = 0; i < 6; i++) {
    const itemBox = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.08, 0.08, 0.26, 8)),
      i % 3 === 0 ? basqueRedMat : i % 3 === 1 ? yellowSafetyMat : bluePaintMat
    );
    itemBox.position.set(-0.92, 1.92, -1.4 + i * 0.56);
    kiosk.add(itemBox);
  }
  // Traditional Bayonne red timber framing beams (colombages!)
  for (const bz of [-2.35, -1.55, 1.55, 2.35]) {
    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 2.92, 0.16)), basqueRedMat);
    post.position.set(1.3, 1.45, bz);
    kiosk.add(post);
  }
  // Open front serving counter + quirky products
  const kCounter = buildRoundedExtrude(0.72, 0.14, 4.4, 0.04, plankMat, track);
  kCounter.position.set(1.52, 1.15, 0);
  const jarFog = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.12, 0.12, 0.34, 12)),
    track(new THREE.MeshPhysicalMaterial({ color: 0xe2f1fb, transparent: true, opacity: 0.52, roughness: 0.08 }))
  );
  jarFog.position.set(1.56, 1.38, -1.05);
  const beretBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.18, 0.42)), basqueRedMat);
  beretBox.position.set(1.56, 1.31, -0.48);
  const bottleAdour = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.08, 0.1, 0.42, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.25 }))
  );
  bottleAdour.position.set(1.56, 1.42, 0.55);
  const sprayCan = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.075, 0.075, 0.38, 10)),
    yellowSafetyMat
  );
  sprayCan.position.set(1.56, 1.4, 1.05);

  // CLASSIC TYPICALLY FRENCH VENDOR (marinière, tilted beret, glasses, apron, red scarf & silver mustache) + rag prop!
  const vendor = buildRealisticPerson(
    {
      seed: 909,
      age: 'senior',
      build: 'slim',
      skinColor: 0xd8aa88,
      hairColor: 0xadb5bd,
      hairStyle: 'receding',
      eyeColor: 0x5c462c,
      wrinkles: true,
      glasses: true,
      apronColor: 0xf4efe6,
      expression: 'smile',
      coatColor: 0x1e3a5f,
      pantsColor: 0x1e293b,
      mariniere: true,
      hatType: 'beret',
      hatColor: 0x111827,
      scarfColor: 0xdc2626,
      mustache: true,
      armPose: 'relaxed',
      scale: 0.95,
    },
    track
  );
  vendor.position.set(0.68, 0.28, -0.55);
  vendor.rotation.y = Math.PI / 2;
  const ragMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 0.05, 0.2)),
    track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.95 }))
  );
  ragMesh.position.set(0, -0.26, 0.08);
  (vendor.userData.rightForearm as THREE.Group | undefined)?.add(ragMesh);

  // 2ND PERSON INSIDE THE SHACK (young female apprentice with swinging ponytail restocking shelves & checking clipboard!)
  const vendorHelper = buildRealisticPerson(
    {
      seed: 1010,
      age: 'young',
      build: 'female',
      skinColor: 0xe1b79a,
      hairColor: 0x5b3420,
      hairStyle: 'ponytail',
      eyeColor: 0x6b4f2d,
      expression: 'smile',
      coatColor: 0x991b1b,
      pantsColor: 0x1e293b,
      hatType: 'cap',
      hatColor: 0x0f172a,
      scarfColor: 0xfde68a,
      armPose: 'relaxed',
      scale: 0.92,
    },
    track
  );
  vendorHelper.position.set(-0.22, 0.28, 0.95);
  vendorHelper.rotation.y = Math.PI * 0.65;
  const hClip = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 0.28, 0.024)),
    track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 }))
  );
  hClip.position.set(0, -0.24, 0.08);
  hClip.rotation.x = -0.6;
  const hNote = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.18, 0.22)),
    track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }))
  );
  hNote.position.z = 0.015;
  hClip.add(hNote);
  (vendorHelper.userData.leftForearm as THREE.Group | undefined)?.add(hClip);
  // Moveable crate inside shack stacked near back corner
  const helperCrate = buildRoundedExtrude(0.42, 0.32, 0.42, 0.03, crateWoodMat, track);
  helperCrate.position.set(-0.52, 0.44, 1.55);

  // Warm interior pendant light illuminating the vendor inside the open window!
  const kIntLight = new THREE.PointLight(0xffdfaa, 1.9, 6.5, 1.4);
  kIntLight.position.set(0.65, 2.35, 0);

  // Sloped terracotta tile gable roof + scalloped red-white awning
  const kRoofL = new THREE.Mesh(track(new THREE.BoxGeometry(2.15, 0.2, 5.4)), tileRoofMat);
  kRoofL.position.set(-0.72, 3.28, 0);
  kRoofL.rotation.z = 0.42;
  const kRoofR = new THREE.Mesh(track(new THREE.BoxGeometry(2.15, 0.2, 5.4)), tileRoofMat);
  kRoofR.position.set(0.72, 3.28, 0);
  kRoofR.rotation.z = -0.42;
  const kAwning = buildRoundedExtrude(
    1.55,
    0.16,
    4.6,
    0.06,
    track(
      new THREE.MeshStandardMaterial({
        map: track(createAwningStripeTexture('#9e1b1b', '#f8fafc')),
        roughness: 0.72,
      })
    ),
    track
  );
  kAwning.position.set(1.85, 2.55, 0);
  kAwning.rotation.z = -0.32;
  const kSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.8, 0.88)),
    track(
      new THREE.MeshBasicMaterial({
        map: track(
          createPortSignTexture('BOUTIQUE DU PORT', 'BAYONNE · CLIQUEZ ICI !', '#450a0a', '#fbbf24')
        ),
        transparent: true,
      })
    )
  );
  kSign.rotation.y = Math.PI / 2;
  kSign.position.set(1.52, 3.3, 0);

  // Side chalkboard menu with hilarious products!
  const menuBoard = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.7, 2.04)),
    track(new THREE.MeshBasicMaterial({ map: track(createFunnyShopBoardTexture()) }))
  );
  menuBoard.rotation.y = Math.PI / 2;
  menuBoard.position.set(1.48, 1.38, 2.75);
  const kLantern = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 10, 8)), lampGlowMat);
  kLantern.position.set(1.9, 2.38, 1.65);

  // Charming hanging wooden placard inside the cabane: "il est frais mon poisson il est frais" + tiny disclaimer
  const fishSignCanvas = document.createElement('canvas');
  fishSignCanvas.width = 768;
  fishSignCanvas.height = 384;
  const fCtx = fishSignCanvas.getContext('2d')!;
  fCtx.fillStyle = '#efe5cf';
  fCtx.fillRect(0, 0, 768, 384);
  // Subtle aged wood grain streaks
  for (let i = 0; i < 42; i++) {
    fCtx.fillStyle = i % 2 === 0 ? 'rgba(130, 96, 62, 0.06)' : 'rgba(92, 62, 34, 0.05)';
    fCtx.fillRect(0, i * 9.5, 768, 4);
  }
  // Vintage nautical blue/red double border
  fCtx.strokeStyle = '#1d4ed8';
  fCtx.lineWidth = 10;
  fCtx.strokeRect(16, 16, 736, 352);
  fCtx.strokeStyle = '#991b1b';
  fCtx.lineWidth = 4;
  fCtx.strokeRect(28, 28, 712, 328);
  // Little playful fish doodle at top
  fCtx.fillStyle = '#2563eb';
  fCtx.beginPath();
  fCtx.ellipse(384, 78, 38, 16, 0, 0, Math.PI * 2);
  fCtx.fill();
  fCtx.beginPath();
  fCtx.moveTo(346, 78);
  fCtx.lineTo(324, 62);
  fCtx.lineTo(324, 94);
  fCtx.closePath();
  fCtx.fill();
  fCtx.fillStyle = '#efe5cf';
  fCtx.beginPath();
  fCtx.arc(406, 73, 3.5, 0, Math.PI * 2);
  fCtx.fill();
  // Main bold text
  fCtx.fillStyle = '#1e293b';
  fCtx.font = 'bold 54px Georgia, serif';
  fCtx.textAlign = 'center';
  fCtx.textBaseline = 'middle';
  fCtx.fillText('il est frais mon poisson', 384, 166);
  fCtx.font = 'bold 58px Georgia, serif';
  fCtx.fillStyle = '#991b1b';
  fCtx.fillText('il est frais', 384, 236);
  // Tiny fine print disclaimer at bottom!
  fCtx.fillStyle = 'rgba(71, 85, 105, 0.72)';
  fCtx.font = 'italic 16px system-ui, sans-serif';
  fCtx.fillText('péché il y a 15 jours', 384, 330);
  const fishSignTex = track(new THREE.CanvasTexture(fishSignCanvas));
  fishSignTex.colorSpace = THREE.SRGBColorSpace;
  fishSignTex.anisotropy = 4;

  const fishSignGrp = new THREE.Group();
  fishSignGrp.position.set(1.06, 2.02, -0.92);
  fishSignGrp.rotation.y = Math.PI / 2 - 0.14;
  fishSignGrp.rotation.z = -0.025;
  const fBoard = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.92, 0.46, 0.036)),
    track(new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.78 }))
  );
  const fFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.86, 0.42)),
    track(new THREE.MeshBasicMaterial({ map: fishSignTex }))
  );
  fFace.position.z = 0.02;
  fishSignGrp.add(fBoard, fFace);
  // Two tiny hemp hanging cords tying the placard inside the window lintel
  for (const cx of [-0.32, 0.32]) {
    const cord = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6)), ropeMat);
    cord.position.set(cx, 0.3, 0);
    fishSignGrp.add(cord);
  }

  kiosk.add(
    kBack,
    kSideL,
    kSideR,
    kFrontLow,
    kFrontTop,
    kFloor,
    kDarkInt,
    shelf,
    kCounter,
    jarFog,
    beretBox,
    bottleAdour,
    sprayCan,
    vendor,
    vendorHelper,
    helperCrate,
    fishSignGrp,
    kIntLight,
    kRoofL,
    kRoofR,
    kAwning,
    kSign,
    menuBoard,
    kLantern
  );
  harbor.add(kiosk);

  // Curved wooden promenade benches
  for (const bz of [-13.6, -1.6, 3.8]) {
    const bGrp = new THREE.Group();
    bGrp.position.set(-9.1, 2.0, bz);
    for (let s = 0; s < 3; s++) {
      const slat = buildRoundedExtrude(0.18, 0.06, 2.1, 0.02, plankMat, track);
      slat.position.set(-0.2 + s * 0.2, 0.48, 0);
      bGrp.add(slat);
    }
    const backSlat = buildRoundedExtrude(0.07, 0.42, 2.1, 0.02, plankMat, track);
    backSlat.position.set(-0.34, 0.78, 0);
    backSlat.rotation.z = 0.14;
    bGrp.add(backSlat);
    for (const lz of [-0.88, 0.88]) {
      const leg = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.04, 6, 12, Math.PI)), darkIronMat);
      leg.position.set(-0.02, 0.24, lz);
      bGrp.add(leg);
    }
    harbor.add(bGrp);
  }

  // HIGH-DETAIL POTTED MEDITERRANEAN OLIVE TREES (moved cleanly away from shack roof & benches!)
  const treeCrowns: THREE.Object3D[] = [];
  [-17.4, 1.25, 6.2].forEach((pz, idx) => {
    const tree = buildRealisticPottedTree(idx * 17 + 3, track);
    tree.position.set(-10.1, 2.0, pz);
    tree.rotation.y = idx * 1.9;
    harbor.add(tree);
    if (tree.userData.crownGroup) treeCrowns.push(tree.userData.crownGroup as THREE.Object3D);
  });

  for (const lz of [-28, -11, 6, 23]) {
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.16, 11.5, 10)), darkIronMat);
    mast.position.set(-9.2, 7.75, lz);
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-9.2, 12.8, lz),
      new THREE.Vector3(-8.7, 13.5, lz),
      new THREE.Vector3(-8.0, 13.4, lz),
    ]);
    const arm = new THREE.Mesh(track(new THREE.TubeGeometry(armCurve, 8, 0.06, 8, false)), darkIronMat);
    const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 12, 8)), lampGlowMat);
    bulb.scale.set(1.4, 0.5, 1.0);
    bulb.position.set(-8.0, 13.28, lz);
    harbor.add(mast, arm, bulb);
  }

  // =========================================================================
  // 7. HARBOR FRENCH TRAWLERS, TUGBOAT & STONE BREAKWATER LIGHTHOUSE
  // =========================================================================
  const trawlerPastenague = buildFrenchTrawler(
    {
      hullColor: '#15803d',
      trimColor: '#16a34a',
      name: 'LA PASTENAGUE',
      portName: 'BAYONNE',
      regCode: 'BA.660600',
      netColor: '#0d9488',
      hasRayEmblem: true,
      withSailor: true,
      sailorOptions: {
        seed: 1111,
        age: 'middle',
        build: 'broad',
        skinColor: 0xc88e66,
        hairColor: 0x261a12,
        stubble: true,
        hatType: 'beanie',
        hatColor: 0xd97706,
        expression: 'focused',
        scale: 0.96,
      },
      scale: 0.96,
    },
    track
  );
  trawlerPastenague.position.set(74.0, -1.25, 30.0);
  // Bow (+Z) oriented seaward toward the harbor entrance/open ocean, well clear of departure & return lanes!
  trawlerPastenague.rotation.y = 0.22;
  harbor.add(trawlerPastenague);

  const trawlerAlbatros = buildFrenchTrawler(
    {
      hullColor: '#0284c7',
      trimColor: '#0369a1',
      name: "L'ALBATROS",
      portName: 'BAYONNE',
      regCode: 'BA.6308MN',
      netColor: '#0f766e',
      hasRayEmblem: false,
      withSailor: true,
      sailorOptions: {
        seed: 1212,
        age: 'young',
        build: 'slim',
        skinColor: 0x9c6b49,
        hairColor: 0x181310,
        hairStyle: 'wavy',
        hatType: 'hair',
        expression: 'smile',
        scarfColor: 0x1e3a5f,
        scale: 0.94,
      },
      scale: 0.88,
    },
    track
  );
  trawlerAlbatros.position.set(66.0, -1.35, -72.0);
  trawlerAlbatros.rotation.y = 0.1;
  harbor.add(trawlerAlbatros);

  // ULTRA-REALISTIC HARBOR PILOT BOAT / TUG (closely inspired by attached photo!)
  // Heavy black rubber-fendered hull, non-slip tan/olive side & aft decks, white sloped cabin,
  // bright safety-orange brow with black "PILOT" lettering, twin radomes, lattice mast & white wake!
  const tug = new THREE.Group();
  const tugBlackHullMat = track(
    new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.56, metalness: 0.35 })
  );
  const tugDeckOliveMat = track(
    new THREE.MeshStandardMaterial({ color: 0x9aa38a, roughness: 0.88, metalness: 0.08 })
  );
  const tugDeckGreyMat = track(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.82, metalness: 0.12 })
  );
  const tugOrangeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.28, metalness: 0.2 })
  );
  const tugCabinGlassMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0b1622, roughness: 0.08, metalness: 0.88 })
  );
  const pilotBrowMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createPilotBrowTexture()),
      roughness: 0.28,
      metalness: 0.16,
    })
  );

  // Sculpted broad black hull with pointed bow (+Z) and squared working stern (-Z)
  const tugShape = new THREE.Shape();
  tugShape.moveTo(-6.2, -2.55);
  tugShape.lineTo(2.4, -2.72);
  tugShape.quadraticCurveTo(5.6, -2.15, 6.85, 0);
  tugShape.quadraticCurveTo(5.6, 2.15, 2.4, 2.72);
  tugShape.lineTo(-6.2, 2.55);
  tugShape.closePath();
  const tugHullGeo = track(
    new THREE.ExtrudeGeometry(tugShape, {
      depth: 2.35,
      bevelEnabled: true,
      bevelThickness: 0.24,
      bevelSize: 0.2,
      bevelSegments: 2,
    })
  );
  tugHullGeo.rotateX(Math.PI / 2);
  tugHullGeo.rotateY(-Math.PI / 2);
  tugHullGeo.translate(0, 1.05, 0);
  const tugHull = new THREE.Mesh(tugHullGeo, tugBlackHullMat);
  tug.add(tugHull);

  // Wraparound heavy black rubber D-fender bumper rail along hull sheerline
  const fPts = [
    new THREE.Vector3(-2.78, 0.82, -6.1),
    new THREE.Vector3(-2.96, 0.86, 2.2),
    new THREE.Vector3(-1.85, 0.96, 5.4),
    new THREE.Vector3(0, 1.02, 7.0),
    new THREE.Vector3(1.85, 0.96, 5.4),
    new THREE.Vector3(2.96, 0.86, 2.2),
    new THREE.Vector3(2.78, 0.82, -6.1),
    new THREE.Vector3(-2.78, 0.82, -6.1),
  ];
  const fCurve = new THREE.CatmullRomCurve3(fPts, false);
  const tugBelting = new THREE.Mesh(
    track(new THREE.TubeGeometry(fCurve, 44, 0.24, 10, false)),
    tireMat
  );
  tug.add(tugBelting);

  // Non-slip olive-sand main side & aft working deck + grey raised foredeck
  const aftDeckGeo = track(
    new THREE.ExtrudeGeometry(tugShape, { depth: 0.14, bevelEnabled: false })
  );
  aftDeckGeo.rotateX(Math.PI / 2);
  aftDeckGeo.rotateY(-Math.PI / 2);
  aftDeckGeo.scale(0.92, 1, 0.92);
  aftDeckGeo.translate(0, 1.32, 0);
  const tugMainDeck = new THREE.Mesh(aftDeckGeo, tugDeckOliveMat);
  const tugForeDeck = buildRoundedExtrude(4.3, 0.28, 3.6, 0.14, tugDeckGreyMat, track);
  tugForeDeck.position.set(0, 1.34, 3.7);
  const tugSternApron = buildRoundedExtrude(4.8, 0.16, 1.65, 0.08, tugDeckGreyMat, track);
  tugSternApron.position.set(0, 1.31, -5.25);
  tug.add(tugMainDeck, tugForeDeck, tugSternApron);

  // White sloped pilot cabin superstructure (narrower lower body + slightly angled greenhouse)
  const cabLower = buildRoundedExtrude(3.25, 1.35, 5.2, 0.2, whitePaintMat, track);
  cabLower.position.set(0, 1.98, 0.15);
  const cabUpper = buildRoundedExtrude(3.1, 1.25, 4.6, 0.18, whitePaintMat, track);
  cabUpper.position.set(0, 3.12, -0.05);
  // Sloped white foredeck windshield trunk ahead of cabin
  const cabSlope = buildRoundedExtrude(3.05, 0.85, 1.45, 0.16, tugDeckGreyMat, track);
  cabSlope.rotation.x = 0.38;
  cabSlope.position.set(0, 1.85, 2.85);
  tug.add(cabLower, cabUpper, cabSlope);

  // Iconic bright safety-orange pilot roof cap + side brows reading "PILOT" in bold black!
  const pilotRoof = buildRoundedExtrude(3.18, 0.38, 4.65, 0.18, tugOrangeMat, track);
  pilotRoof.position.set(0, 3.88, -0.05);
  const pilotBrowF = buildRoundedExtrude(3.06, 0.42, 0.56, 0.1, tugOrangeMat, track);
  pilotBrowF.rotation.x = 0.36;
  pilotBrowF.position.set(0, 3.68, 2.15);
  tug.add(pilotRoof, pilotBrowF);
  for (const sx of [-1.62, 1.62]) {
    const pilotBanner = new THREE.Mesh(
      track(new THREE.PlaneGeometry(3.45, 0.46)),
      pilotBrowMat
    );
    pilotBanner.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    pilotBanner.position.set(sx, 3.72, 0.2);
    tug.add(pilotBanner);
  }

  // 4 dark-framed side cabin windows per side + raked front 3-pane windshield + rear entry door
  for (const sx of [-1.57, 1.57]) {
    for (let wi = 0; wi < 4; wi++) {
      const wz = -1.6 + wi * 1.02;
      const wFrame = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.06, 0.72, 0.82)),
        tugBlackHullMat
      );
      wFrame.position.set(sx, 3.04, wz);
      const wGlass = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.08, 0.6, 0.7)),
        tugCabinGlassMat
      );
      wGlass.position.set(sx, 3.04, wz);
      tug.add(wFrame, wGlass);
    }
    // Lower cabin grab rail + rescue ladder bar
    const grabRail = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.032, 0.032, 4.4, 8)),
      chromeMat
    );
    grabRail.rotation.x = Math.PI / 2;
    grabRail.position.set(sx * 1.08, 2.48, 0.05);
    tug.add(grabRail);
  }
  const fWindshield = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.72, 0.88, 0.14)),
    tugCabinGlassMat
  );
  fWindshield.position.set(0, 3.06, 2.24);
  fWindshield.rotation.x = -0.34;
  tug.add(fWindshield);
  for (const mx of [-0.9, 0.9]) {
    const fMullion = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.1, 0.94, 0.16)),
      whitePaintMat
    );
    fMullion.position.set(mx, 3.06, 2.26);
    fMullion.rotation.x = -0.34;
    tug.add(fMullion);
  }
  // Rear dark recessed cabin entry door
  const rearDoor = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.88, 1.88, 0.12)),
    tugBlackHullMat
  );
  rearDoor.position.set(0, 2.45, -2.36);
  const rearDoorWin = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.54, 0.62, 0.14)),
    tugCabinGlassMat
  );
  rearDoorWin.position.set(0, 2.95, -2.38);
  tug.add(rearDoor, rearDoorWin);

  // Twin white satcom domes, glowing orange strobe beacon, liferaft canister & white lattice radar mast!
  for (const dx of [-0.62, 0.62]) {
    const domeStem = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.12, 0.16, 0.24, 10)),
      whitePaintMat
    );
    domeStem.position.set(dx, 4.18, 0.52);
    const dome = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.32, 14, 10)),
      whitePaintMat
    );
    dome.scale.set(1, 0.72, 1);
    dome.position.set(dx, 4.38, 0.52);
    tug.add(domeStem, dome);
  }
  const tugStrobe = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.12, 0.14, 0.24, 10)),
    beaconMat
  );
  tugStrobe.position.set(-1.12, 4.22, 1.35);
  tug.add(tugStrobe);

  // Tall white lattice mast aft of cabin roof + crossbars + spinning radar bar + French pennant
  const mastBaseZ = -1.25;
  for (const lx of [-0.26, 0.26]) {
    const leg = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.045, 0.075, 4.1, 8)),
      whitePaintMat
    );
    leg.position.set(lx, 5.95, mastBaseZ);
    leg.rotation.z = lx > 0 ? 0.06 : -0.06;
    leg.rotation.x = -0.1;
    tug.add(leg);
  }
  for (const [cy, cw] of [
    [5.2, 1.4],
    [6.45, 1.85],
    [7.45, 1.2],
  ]) {
    const crossbar = new THREE.Mesh(
      track(new THREE.BoxGeometry(cw, 0.07, 0.08)),
      whitePaintMat
    );
    crossbar.position.set(0, cy, mastBaseZ - (cy - 4.0) * 0.1);
    tug.add(crossbar);
  }
  const tugRadarBar = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.45, 0.14, 0.2)),
    whitePaintMat
  );
  tugRadarBar.position.set(0, 6.66, mastBaseZ - 0.2);
  const tugVhf1 = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.015, 0.025, 2.2, 6)),
    whitePaintMat
  );
  tugVhf1.position.set(-0.72, 7.6, mastBaseZ - 0.2);
  const tugVhf2 = tugVhf1.clone();
  tugVhf2.position.x = 0.72;
  const tugPennant = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.95, 0.56)),
    track(new THREE.MeshBasicMaterial({ map: track(createFrenchFlagTexture()), side: THREE.DoubleSide }))
  );
  tugPennant.position.set(0.48, 5.95, mastBaseZ - 0.48);
  tugPennant.rotation.y = Math.PI * 0.06;
  tug.add(tugRadarBar, tugVhf1, tugVhf2, tugPennant);

  // Silver steel bow & aft safety railings + 2 bright orange lifebuoys on stern + black twin cleats!
  for (const sx of [-2.0, 2.0]) {
    const railA = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.035, 0.035, 3.3, 6)),
      railSteelMat
    );
    railA.rotation.x = Math.PI / 2;
    railA.position.set(sx, 2.15, -4.1);
    tug.add(railA);
    for (const rz of [-5.65, -4.1, -2.55]) {
      const rp = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.032, 0.032, 0.88, 6)),
        railSteelMat
      );
      rp.position.set(sx, 1.72, rz);
      tug.add(rp);
    }
    // Hanging black rubber tire fenders along both hull sides
    for (const fz of [-4.2, -2.1, 0, 2.1, 3.8]) {
      const fTire = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.14, 8, 14)), tireMat);
      fTire.rotation.y = Math.PI / 2;
      fTire.position.set(sx * 1.42, 0.12, fz);
      tug.add(fTire);
    }
    // Bright orange lifebuoy rings mounted on aft deck railings!
    const buoy = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.085, 10, 18)), orangeMat);
    buoy.rotation.y = Math.PI / 2;
    buoy.position.set(sx * 0.96, 1.82, -4.2);
    tug.add(buoy);
    // Double-cross black mooring cleats on stern apron
    const cleat = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.28, 0.24, 0.42)),
      tugBlackHullMat
    );
    cleat.position.set(sx * 0.68, 1.46, -5.45);
    tug.add(cleat);
  }
  // Curved stainless bow pulpit railing on grey foredeck
  const bowRailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.9, 2.1, 3.1),
    new THREE.Vector3(-1.75, 2.14, 4.9),
    new THREE.Vector3(0, 2.22, 6.25),
    new THREE.Vector3(1.75, 2.14, 4.9),
    new THREE.Vector3(1.9, 2.1, 3.1),
  ]);
  tug.add(
    new THREE.Mesh(track(new THREE.TubeGeometry(bowRailCurve, 22, 0.036, 6, false)), railSteelMat)
  );
  for (const pt of [
    [-1.9, 3.1],
    [-1.65, 4.85],
    [0, 6.18],
    [1.65, 4.85],
    [1.9, 3.1],
  ]) {
    const bp = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 6)),
      railSteelMat
    );
    bp.position.set(pt[0], 1.72, pt[1]);
    tug.add(bp);
  }

  // Animated churning white foam wake along the pilot boat hull & stern!
  const tugWakeMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xeef8ff,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const tugWakeStern = new THREE.Mesh(track(new THREE.PlaneGeometry(5.8, 11.5)), tugWakeMat);
  tugWakeStern.rotation.x = -Math.PI / 2;
  tugWakeStern.position.set(0, -0.78, -9.8);
  const tugWakeBowL = new THREE.Mesh(track(new THREE.PlaneGeometry(1.5, 8.6)), tugWakeMat);
  tugWakeBowL.rotation.x = -Math.PI / 2;
  tugWakeBowL.rotation.z = 0.28;
  tugWakeBowL.position.set(-3.3, -0.74, 1.8);
  const tugWakeBowR = tugWakeBowL.clone();
  tugWakeBowR.rotation.z = -0.28;
  tugWakeBowR.position.x = 3.3;
  tug.add(tugWakeStern, tugWakeBowL, tugWakeBowR);

  tug.position.set(70.0, -1.1, -6.0);
  tug.rotation.y = Math.PI * 0.25;
  harbor.add(tug);

  // (Earth return globe kiosk has been moved directly aboard the ship deck!)

  const jetty = buildRoundedExtrude(18, 5.2, 10, 1.2, darkRockMat, track);
  jetty.position.set(-12, -0.5, 62);
  const jettyCap = new THREE.Mesh(track(new THREE.CylinderGeometry(7.2, 9.2, 5.2, 22)), darkRockMat);
  jettyCap.position.set(-4, -0.5, 62);
  harbor.add(jetty, jettyCap);
  // ---- Shared High-Detail Procedural Coastal Stone / Limestone & Moss Textures ----
  const createCoastalStoneTextures = (wetBase: boolean): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } => {
    const colC = document.createElement('canvas');
    colC.width = 512;
    colC.height = 512;
    const ctx = colC.getContext('2d')!;

    const bmpC = document.createElement('canvas');
    bmpC.width = 512;
    bmpC.height = 512;
    const bCtx = bmpC.getContext('2d')!;

    // Base mineral gradient (mossy sunlit top -> warm limestone mid -> darker damp/soil base)
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    if (wetBase) {
      grad.addColorStop(0.0, '#787d76');
      grad.addColorStop(0.32, '#646b68');
      grad.addColorStop(0.68, '#414b4b');
      grad.addColorStop(1.0, '#273131');
    } else {
      grad.addColorStop(0.0, '#6a7a4f'); // subtle moss crest
      grad.addColorStop(0.22, '#9a9384'); // sunlit weathered limestone
      grad.addColorStop(0.58, '#817b6f'); // warm grey-taupe strata
      grad.addColorStop(0.84, '#5e584a'); // damp earthy base
      grad.addColorStop(1.0, '#444033'); // soil-embedded skirt
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, 512, 512);

    // Deterministic pseudo-random helper for crisp reproducible rock veins
    const rnd = (n: number) => {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return s - Math.floor(s);
    };

    // Sedimentary limestone bedding planes & horizontal crevices
    for (let i = 0; i < 34; i++) {
      const y = (i / 34) * 512;
      const thick = 3 + rnd(i * 3.1) * 14;
      const isCrevice = i % 4 === 0;
      ctx.fillStyle = isCrevice
        ? 'rgba(40, 38, 32, 0.36)'
        : i % 3 === 0
        ? 'rgba(182, 174, 156, 0.24)'
        : 'rgba(108, 102, 92, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) {
        ctx.lineTo(x, y + Math.sin(x * 0.022 + i * 1.37) * (4 + rnd(i) * 5));
      }
      ctx.lineTo(512, y + thick);
      for (let x = 512; x >= 0; x -= 32) {
        ctx.lineTo(x, y + thick + Math.sin(x * 0.022 + i * 1.37) * (4 + rnd(i) * 5));
      }
      ctx.closePath();
      ctx.fill();

      bCtx.fillStyle = isCrevice ? 'rgba(45,45,45,0.55)' : 'rgba(205,205,205,0.35)';
      bCtx.fillRect(0, y, 512, thick * 0.6);
    }

    // Fine fracture cracks cutting across strata
    ctx.strokeStyle = 'rgba(34, 32, 26, 0.42)';
    bCtx.strokeStyle = 'rgba(22, 22, 22, 0.72)';
    for (let c = 0; c < 18; c++) {
      let cx = rnd(c * 7.3) * 512;
      let cy = rnd(c * 11.9) * 512;
      ctx.lineWidth = 0.9 + rnd(c * 2.1) * 1.8;
      bCtx.lineWidth = ctx.lineWidth * 1.25;
      ctx.beginPath();
      bCtx.beginPath();
      ctx.moveTo(cx, cy);
      bCtx.moveTo(cx, cy);
      for (let s = 0; s < 6; s++) {
        cx += (rnd(c * 19 + s * 5.7) - 0.5) * 44;
        cy += 10 + rnd(c * 23 + s * 3.9) * 28;
        ctx.lineTo(cx, cy);
        bCtx.lineTo(cx, cy);
      }
      ctx.stroke();
      bCtx.stroke();
    }

    // Mineral speckles, pale coastal lichen & soft moss patches near upper edge
    for (let p = 0; p < 1800; p++) {
      const px = rnd(p * 1.31) * 512;
      const py = rnd(p * 2.73) * 512;
      const pr = 1 + rnd(p * 4.1) * 3.5;
      if (py < 155 && p % 5 === 0) {
        ctx.fillStyle = wetBase ? 'rgba(64, 98, 72, 0.34)' : 'rgba(84, 118, 56, 0.36)';
      } else if (p % 7 === 0) {
        ctx.fillStyle = 'rgba(218, 212, 194, 0.2)';
      } else {
        ctx.fillStyle = p % 2 === 0 ? 'rgba(54, 50, 44, 0.16)' : 'rgba(148, 142, 128, 0.16)';
      }
      ctx.beginPath();
      ctx.ellipse(px, py, pr * 1.3, pr * 0.85, rnd(p) * Math.PI, 0, Math.PI * 2);
      ctx.fill();

      bCtx.fillStyle = p % 2 === 0 ? 'rgba(210,210,210,0.2)' : 'rgba(60,60,60,0.22)';
      bCtx.beginPath();
      bCtx.arc(px, py, pr * 0.7, 0, Math.PI * 2);
      bCtx.fill();
    }

    const map = track(new THREE.CanvasTexture(colC));
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;

    const bumpMap = track(new THREE.CanvasTexture(bmpC));
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.ClampToEdgeWrapping;

    return { map, bumpMap };
  };

  const breakwaterStoneTex = createCoastalStoneTextures(true);
  const boulderMat = track(
    new THREE.MeshStandardMaterial({
      map: breakwaterStoneTex.map,
      bumpMap: breakwaterStoneTex.bumpMap,
      bumpScale: 0.18,
      roughness: 0.86,
      metalness: 0.05,
    })
  );
  const boulderMossMat = track(
    new THREE.MeshStandardMaterial({
      map: breakwaterStoneTex.map,
      bumpMap: breakwaterStoneTex.bumpMap,
      bumpScale: 0.22,
      color: 0xc8d8be,
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  // Natural interlocking tiers of sculpted breakwater riprap deeply grounded into seabed & jetty apron
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const isOuter = i % 2 === 0;
    const dist = isOuter ? 9.4 + (i % 3) * 0.65 : 7.6 + (i % 3) * 0.45;
    const rad = isOuter ? 1.55 + (i % 3) * 0.42 : 1.75 + (i % 2) * 0.48;
    const bGeo = track(new THREE.SphereGeometry(rad, 18, 14));
    const bp = bGeo.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < bp.count; v++) {
      const vx = bp.getX(v), vy = bp.getY(v), vz = bp.getZ(v);
      const ridge =
        1.0 +
        0.16 * Math.sin(vx * 1.9 + i * 1.3) * Math.cos(vz * 1.7 - i) +
        0.09 * Math.sin(vy * 3.1 + vx * 1.2);
      // Broaden & flatten lower half so every boulder rests solidly in the water/seabed
      const baseFlare = vy < 0 ? 1.22 : 0.96;
      const ySculpt = vy < 0 ? vy * 1.08 : vy * 0.68;
      bp.setXYZ(v, vx * ridge * baseFlare, ySculpt * ridge, vz * ridge * baseFlare);
    }
    bGeo.computeVertexNormals();
    const boulder = new THREE.Mesh(bGeo, i % 3 === 0 ? boulderMossMat : boulderMat);
    boulder.position.set(-4 + Math.cos(a) * dist, isOuter ? -1.45 : -0.82, 62 + Math.sin(a) * dist);
    boulder.rotation.set((i % 5 - 2) * 0.06, i * 0.85, (i % 4 - 1.5) * 0.05);
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    harbor.add(boulder);
  }
  const lhTex = track(createLighthouseStripeTexture());
  const lhTower = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.55, 2.45, 19, 24)),
    track(new THREE.MeshStandardMaterial({ map: lhTex, roughness: 0.65 }))
  );
  lhTower.position.set(-4, 11.4, 62);
  const lhGallery = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.15, 1.85, 0.55, 20)),
    darkIronMat
  );
  lhGallery.position.set(-4, 20.6, 62);
  const lhLantern = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.25, 1.25, 2.4, 20)),
    track(new THREE.MeshBasicMaterial({ color: 0xfff4c2 }))
  );
  lhLantern.position.set(-4, 21.8, 62);
  const lhCap = new THREE.Mesh(track(new THREE.ConeGeometry(1.75, 2.2, 20)), redPaintMat);
  lhCap.position.set(-4, 24.0, 62);
  harbor.add(lhTower, lhGallery, lhLantern, lhCap);

  const lighthouseBeamGroup = new THREE.Group();
  lighthouseBeamGroup.position.set(-4, 21.8, 62);
  const beamConeGeo = track(new THREE.ConeGeometry(4.5, 36, 18, 1, true));
  beamConeGeo.translate(0, -18, 0);
  beamConeGeo.rotateX(Math.PI / 2);
  const beamConeMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfff6c7,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const beam1 = new THREE.Mesh(beamConeGeo, beamConeMat);
  const beam2 = beam1.clone();
  beam2.rotation.y = Math.PI;
  lighthouseBeamGroup.add(beam1, beam2);
  harbor.add(lighthouseBeamGroup);

  // =========================================================================
  // 10. PHOTOREALISTIC EUROPEAN LANDSCAPE — STRATIFIED HILLS, DENSE BIODIVERSITY, WILDFLOWERS & GOLDEN GOD RAYS
  // =========================================================================
  const createHillStrataTexture = (warmShift: boolean): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0.0, warmShift ? '#3b5c34' : '#315332');
    bg.addColorStop(0.45, warmShift ? '#4c6d3e' : '#3f6239');
    bg.addColorStop(0.75, '#596b41');
    bg.addColorStop(1.0, '#6c6855');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);
    // Subtle layered limestone rock strata bands & mossy erosion streaks
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * 512;
      ctx.fillStyle =
        i % 5 === 0
          ? 'rgba(132, 124, 106, 0.28)'
          : i % 3 === 0
          ? 'rgba(92, 124, 68, 0.22)'
          : 'rgba(116, 134, 72, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 64) {
        ctx.lineTo(x, y + Math.sin(x * 0.02 + i * 1.1) * 9);
      }
      ctx.lineTo(512, y + 14);
      ctx.lineTo(0, y + 14);
      ctx.closePath();
      ctx.fill();
    }
    // Fine botanical meadow grain & golden-hour highlights
    for (let i = 0; i < 1600; i++) {
      const px = Math.random() * 512;
      const py = Math.random() * 512;
      ctx.fillStyle =
        i % 4 === 0
          ? 'rgba(176, 186, 114, 0.16)'
          : i % 2 === 0
          ? 'rgba(38, 66, 36, 0.2)'
          : 'rgba(122, 112, 88, 0.14)';
      ctx.fillRect(px, py, 2 + Math.random() * 4, 1 + Math.random() * 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const hillMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createHillStrataTexture(false)),
      roughness: 0.96,
      metalness: 0.02,
    })
  );
  const hillMat2 = track(
    new THREE.MeshStandardMaterial({
      map: track(createHillStrataTexture(true)),
      roughness: 0.96,
      metalness: 0.02,
    })
  );

  const hillConfigs: { x: number; z: number; r: number; h: number; seed: number; alt: boolean }[] = [
    { x: -72, z: -30, r: 48, h: 22, seed: 1.2, alt: false },
    { x: -78, z: 22, r: 52, h: 26, seed: 2.5, alt: true },
    { x: -64, z: -76, r: 50, h: 24, seed: 3.8, alt: false },
    { x: -88, z: -54, r: 62, h: 32, seed: 0.7, alt: true },
    { x: -82, z: 72, r: 54, h: 23, seed: 4.9, alt: false },
    { x: -96, z: -120, r: 64, h: 28, seed: 5.4, alt: true },
  ];

  // Exact surface height sampler matching createRollingHill() so every tree/shrub roots flush on the slope!
  const sampleHillPoint = (
    cfg: { x: number; z: number; r: number; h: number; seed: number },
    theta: number,
    radFrac: number
  ): THREE.Vector3 => {
    const phi = Math.acos(Math.min(0.99, Math.max(0.05, radFrac)));
    const sx = Math.cos(theta) * radFrac * cfg.r;
    const sz = Math.sin(theta) * radFrac * cfg.r;
    const sy = Math.sin(phi) * cfg.r;
    const wave =
      1 + 0.08 * Math.sin(sx * 0.09 + cfg.seed) + 0.07 * Math.cos(sz * 0.08 + cfg.seed * 1.7);
    const wy = (sy / cfg.r) * cfg.h * (0.92 + 0.14 * Math.sin(sx * 0.07 + sz * 0.06 + cfg.seed));
    return new THREE.Vector3(cfg.x + sx * wave, -2.2 + wy, cfg.z + sz * wave);
  };

  hillConfigs.forEach((cfg) => {
    const hill = createRollingHill(cfg.r, cfg.h, cfg.seed, cfg.alt ? hillMat2 : hillMat, track);
    hill.position.set(cfg.x, -2.2, cfg.z);
    harbor.add(hill);
  });

  // Exact world-Y elevation sampler across the walkable green coastal hills behind the capitainerie
  const getHillGroundY = (wx: number, wz: number): number => {
    let bestY = 2.0;
    for (let i = 0; i < hillConfigs.length; i++) {
      const cfg = hillConfigs[i];
      let sx = wx - cfg.x;
      let sz = wz - cfg.z;
      // 2 fast fixed-point iterations to invert the gentle terrain wave cleanly
      for (let it = 0; it < 2; it++) {
        const w = 1 + 0.08 * Math.sin(sx * 0.09 + cfg.seed) + 0.07 * Math.cos(sz * 0.08 + cfg.seed * 1.7);
        sx = (wx - cfg.x) / w;
        sz = (wz - cfg.z) / w;
      }
      const rFrac = Math.hypot(sx, sz) / cfg.r;
      if (rFrac < 1.0) {
        const syNorm = Math.sqrt(Math.max(0, 1 - rFrac * rFrac));
        const wy = syNorm * cfg.h * (0.92 + 0.14 * Math.sin(sx * 0.07 + sz * 0.06 + cfg.seed));
        const candidate = -2.2 + wy;
        if (candidate > bestY) bestY = candidate;
      }
    }
    return bestY;
  };

  // Slope normal helper so every stepping stone, rock outcrop & flower roots flush with zero floating edges
  const _tmpNormal = new THREE.Vector3();
  const _upVec = new THREE.Vector3(0, 1, 0);
  const _slopeQuat = new THREE.Quaternion();
  const getHillGroundNormal = (wx: number, wz: number, out: THREE.Vector3): THREE.Vector3 => {
    const e = 0.6;
    const hL = getHillGroundY(wx - e, wz);
    const hR = getHillGroundY(wx + e, wz);
    const hD = getHillGroundY(wx, wz - e);
    const hU = getHillGroundY(wx, wz + e);
    return out.set(hL - hR, 2 * e, hD - hU).normalize();
  };

  // Returns true only when the point AND a margin around it sit visibly on the green hill above the y=2.0 concrete quay
  const isStrictlyOnGreenHill = (wx: number, wz: number, margin = 0.8): boolean =>
    getHillGroundY(wx, wz) > 2.22 &&
    getHillGroundY(wx + margin, wz) > 2.04 &&
    getHillGroundY(wx - margin, wz) > 2.04 &&
    getHillGroundY(wx, wz + margin) > 2.04 &&
    getHillGroundY(wx, wz - margin) > 2.04;

  // Shared rock texture kept for hillside limestone outcrops
  const hillStoneTex = createCoastalStoneTextures(false);
  // Original flat paving stones, kept strictly HORIZONTAL and strictly on the GREEN HILL (zero stones on concrete!)
  const trailStoneMat = track(new THREE.MeshStandardMaterial({ color: 0xa69982, roughness: 0.9, metalness: 0.03 }));
  const trailStoneAltMat = track(new THREE.MeshStandardMaterial({ color: 0x8b8170, roughness: 0.94 }));
  const trailPostMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.92 }));
  const trailPts = [
    new THREE.Vector2(-30.8, 3.8),
    new THREE.Vector2(-32.2, 0.5),
    new THREE.Vector2(-34.6, -4.5),
    new THREE.Vector2(-36.2, -9.8),
    new THREE.Vector2(-39.5, -13.8),
    new THREE.Vector2(-45.5, -16.8),
    new THREE.Vector2(-53.5, -20.8),
    new THREE.Vector2(-62.5, -25.8),
    new THREE.Vector2(-71.5, -29.5),
  ];
  const trailCurve = new THREE.SplineCurve(trailPts);
  const trailCount = 72;
  for (let i = 0; i <= trailCount; i++) {
    const u = i / trailCount;
    const p2 = trailCurve.getPointAt(u);
    const t2 = trailCurve.getTangentAt(u);
    if (!isStrictlyOnGreenHill(p2.x, p2.y, 0.95)) continue;
    const gy = getHillGroundY(p2.x, p2.y);
    // Flat thin paving stone slab matching the original look, placed strictly horizontally like human-walkable steps
    const stepGeo = track(new THREE.CylinderGeometry(0.86, 1.0, 0.14, 16));
    const sp = stepGeo.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < sp.count; v++) {
      const vx = sp.getX(v), vz = sp.getZ(v);
      const wave = 1.0 + 0.075 * Math.sin(Math.atan2(vz, vx) * 4 + i);
      sp.setX(v, vx * wave);
      sp.setZ(v, vz * wave);
    }
    stepGeo.computeVertexNormals();
    const step = new THREE.Mesh(stepGeo, i % 2 === 0 ? trailStoneMat : trailStoneAltMat);
    // Strictly horizontal (rotation X=0, Z=0) sitting right at terrain height
    step.position.set(p2.x, gy + 0.01, p2.y);
    step.scale.set(1.0 + (i % 3) * 0.05, 1, 0.86 + (i % 2) * 0.12);
    step.rotation.set(0, Math.atan2(t2.x, t2.y), 0);
    step.receiveShadow = true;
    harbor.add(step);

    // Occasional rustic low timber trail-edge posts along alternate sides (only on the green hill!)
    if (i > 2 && i % 9 === 0) {
      const side = (i / 9) % 2 === 0 ? 1 : -1;
      const nx = -t2.y * side * 1.42;
      const nz = t2.x * side * 1.42;
      if (isStrictlyOnGreenHill(p2.x + nx, p2.y + nz, 0.25)) {
        const py = getHillGroundY(p2.x + nx, p2.y + nz);
        const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.085, 0.92, 10)), trailPostMat);
        post.position.set(p2.x + nx, py + 0.24, p2.y + nz);
        harbor.add(post);
      }
    }
  }
  // Wooden coastal trail signpost placed behind the capitainerie pointing up to the hills!
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 128;
  const sCtx = signCanvas.getContext('2d')!;
  sCtx.fillStyle = '#5c3c22';
  sCtx.fillRect(0, 0, 512, 128);
  sCtx.strokeStyle = '#d4b483';
  sCtx.lineWidth = 6;
  sCtx.strokeRect(8, 8, 496, 112);
  sCtx.fillStyle = '#fef3c7';
  sCtx.font = 'bold 34px system-ui, sans-serif';
  sCtx.textAlign = 'center';
  sCtx.textBaseline = 'middle';
  sCtx.fillText('← SENTIER DES COLLINES', 256, 48);
  sCtx.font = '22px system-ui, sans-serif';
  sCtx.fillStyle = '#fde68a';
  sCtx.fillText('Panorama sur le port de Bayonne', 256, 90);
  const trailSignTex = track(new THREE.CanvasTexture(signCanvas));
  trailSignTex.colorSpace = THREE.SRGBColorSpace;
  const signPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.09, 2.25, 10)), trailPostMat);
  signPost.position.set(-30.2, 3.12, 5.4);
  const signBoard = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.15, 0.54, 0.09)),
    track(new THREE.MeshStandardMaterial({ map: trailSignTex, roughness: 0.78 }))
  );
  signBoard.position.set(-30.2, 3.85, 5.4);
  signBoard.rotation.y = Math.PI * 0.42;
  harbor.add(signPost, signBoard);

  // Small rustic wooden viewpoint bench crowning the top of the main hill overlooking the bay!
  const topY = getHillGroundY(-71.5, -29.5);
  const benchGrp = new THREE.Group();
  benchGrp.position.set(-71.5, topY, -29.5);
  benchGrp.rotation.y = Math.PI * 0.5;
  const bSeat = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.09, 0.52)), trailPostMat);
  bSeat.position.y = 0.48;
  const bBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.44, 0.08)), trailPostMat);
  bBack.position.set(0, 0.82, -0.22);
  bBack.rotation.x = -0.14;
  for (const bx of [-0.78, 0.78]) {
    const bLeg = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.48, 0.46)), trailPostMat);
    bLeg.position.set(bx, 0.24, 0);
    benchGrp.add(bLeg);
  }
  benchGrp.add(bSeat, bBack);

  // === ULTRA-REALISTIC SEATED SANTA CLAUS (Vrai Père Noël) relaxing on the hilltop viewpoint bench! ===
  const santaGroup = new THREE.Group();
  santaGroup.position.set(0, 0.52, 0.02);

  // Subtle woven velvet fabric texture for rich deep crimson coat
  const velvetCanvas = document.createElement('canvas');
  velvetCanvas.width = 128;
  velvetCanvas.height = 128;
  const vCtx = velvetCanvas.getContext('2d')!;
  vCtx.fillStyle = '#9c1218';
  vCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 650; i++) {
    vCtx.fillStyle = i % 2 === 0 ? 'rgba(220, 60, 60, 0.14)' : 'rgba(70, 6, 10, 0.18)';
    vCtx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
  }
  const velvetTex = track(new THREE.CanvasTexture(velvetCanvas));
  velvetTex.colorSpace = THREE.SRGBColorSpace;

  const santaRedMat = track(new THREE.MeshStandardMaterial({ map: velvetTex, color: 0xc21d24, roughness: 0.78 }));
  const santaDeepRedMat = track(new THREE.MeshStandardMaterial({ map: velvetTex, color: 0x8f1116, roughness: 0.84 }));
  const santaFurMat = track(new THREE.MeshStandardMaterial({ color: 0xfbf8f1, roughness: 0.96 }));
  const santaBeardMat = track(new THREE.MeshStandardMaterial({ color: 0xf3f4f6, roughness: 0.92 }));
  const santaSkinMat = track(new THREE.MeshStandardMaterial({ color: 0xf1bfa0, roughness: 0.58 }));
  const santaBlushMat = track(new THREE.MeshStandardMaterial({ color: 0xe3827a, roughness: 0.65 }));
  const santaLeatherMat = track(new THREE.MeshStandardMaterial({ color: 0x161414, roughness: 0.34, metalness: 0.15 }));
  const santaSoleMat = track(new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.9 }));
  const santaGoldMat = track(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.22, metalness: 0.9 }));
  const santaMugMat = track(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.28, metalness: 0.1 }));

  // Contoured plush torso/belly (LatheGeometry with natural jolly paunch!)
  const santaTorsoProfile = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.345, 0.14),
    new THREE.Vector2(0.355, 0.26),
    new THREE.Vector2(0.33, 0.42),
    new THREE.Vector2(0.285, 0.58),
    new THREE.Vector2(0.21, 0.68),
    new THREE.Vector2(0.12, 0.72),
  ];
  const sTorsoPivot = new THREE.Group();
  sTorsoPivot.position.set(0, 0.02, -0.02);
  const sTorso = new THREE.Mesh(track(new THREE.LatheGeometry(santaTorsoProfile, 28)), santaRedMat);
  sTorso.scale.set(1.04, 1.0, 0.98);
  // Draped coat skirt resting across bench seat
  const sCoatSkirt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.31, 0.37, 0.22, 24)), santaDeepRedMat);
  sCoatSkirt.scale.set(1.08, 1.0, 0.96);
  sCoatSkirt.position.set(0, 0.05, 0.04);
  const sHemFur = new THREE.Mesh(track(new THREE.TorusGeometry(0.365, 0.048, 12, 28)), santaFurMat);
  sHemFur.rotation.x = Math.PI / 2;
  sHemFur.scale.set(1.08, 0.95, 1.0);
  sHemFur.position.set(0, -0.05, 0.04);
  // Broad glossy black leather belt & gleaming recessed brass buckle frame
  const sBelt = new THREE.Mesh(track(new THREE.TorusGeometry(0.335, 0.042, 10, 28)), santaLeatherMat);
  sBelt.rotation.x = Math.PI / 2;
  sBelt.scale.set(1.04, 0.98, 1.35);
  sBelt.position.set(0, 0.24, 0.0);
  const sBuckleFrame = new THREE.Mesh(track(new THREE.TorusGeometry(0.068, 0.015, 8, 4)), santaGoldMat);
  sBuckleFrame.rotation.z = Math.PI / 4;
  sBuckleFrame.scale.set(1.15, 0.95, 1.0);
  sBuckleFrame.position.set(0, 0.24, 0.345);
  const sBucklePin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 8)), santaGoldMat);
  sBucklePin.rotation.z = Math.PI / 2;
  sBucklePin.position.set(0.02, 0.24, 0.35);
  // Plush central vertical fur trim strip & fluffy collar ruff
  const sTrimFront = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.045, 0.56, 8, 14)), santaFurMat);
  sTrimFront.position.set(0, 0.4, 0.305);
  sTrimFront.scale.set(1.05, 1.0, 0.6);
  const sCollar = new THREE.Mesh(track(new THREE.TorusGeometry(0.21, 0.068, 12, 26)), santaFurMat);
  sCollar.rotation.x = Math.PI / 2 + 0.08;
  sCollar.position.set(0, 0.69, 0.02);
  // Soft rounded shoulders
  for (const side of [-1, 1]) {
    const sh = new THREE.Mesh(track(new THREE.SphereGeometry(0.145, 16, 14)), santaRedMat);
    sh.scale.set(1.08, 0.92, 0.92);
    sh.position.set(side * 0.265, 0.6, 0.01);
    sTorsoPivot.add(sh);
  }
  sTorsoPivot.add(sTorso, sCoatSkirt, sHemFur, sBelt, sBuckleFrame, sBucklePin, sTrimFront, sCollar);

  // Seated articulated thighs, calves & detailed fur-cuffed polished black leather boots resting firmly on ground
  for (const side of [-1, 1]) {
    const sx = side * 0.165;
    const thigh = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.115, 0.28, 10, 16)), santaRedMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(sx, 0.06, 0.18);
    const knee = new THREE.Mesh(track(new THREE.SphereGeometry(0.105, 14, 12)), santaRedMat);
    knee.position.set(sx, 0.05, 0.36);
    const calf = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.092, 0.24, 10, 16)), santaDeepRedMat);
    calf.position.set(sx, -0.11, 0.38);
    const bootCuff = new THREE.Mesh(track(new THREE.TorusGeometry(0.098, 0.036, 10, 20)), santaFurMat);
    bootCuff.rotation.x = Math.PI / 2;
    bootCuff.position.set(sx, -0.2, 0.38);
    const bootShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.082, 0.088, 0.22, 16)), santaLeatherMat);
    bootShaft.position.set(sx, -0.32, 0.38);
    const bootFoot = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.075, 0.18, 10, 16)), santaLeatherMat);
    bootFoot.rotation.x = Math.PI / 2;
    bootFoot.scale.set(1.08, 1.0, 0.72);
    bootFoot.position.set(sx, -0.41, 0.46);
    const sole = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.076, 0.19, 6, 12)), santaSoleMat);
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1.1, 1.0, 0.22);
    sole.position.set(sx, -0.455, 0.46);
    santaGroup.add(thigh, knee, calf, bootCuff, bootShaft, bootFoot, sole);
  }

  // Animated Head pivot: sculpted rosy face, twinkling eyes, golden spectacles, curling mustache, layered beard & drooping velvet hat!
  const sHeadPivot = new THREE.Group();
  sHeadPivot.position.set(0, 0.87, 0.02);
  const sHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.188, 24, 20)), santaSkinMat);
  sHead.scale.set(0.98, 1.06, 1.0);
  // Warm rosy cheeks & plump smiling nose
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(track(new THREE.SphereGeometry(0.052, 14, 10)), santaBlushMat);
    cheek.scale.set(1.15, 0.85, 0.65);
    cheek.position.set(side * 0.095, -0.015, 0.155);
    const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.018, 12, 10)), santaLeatherMat);
    eye.position.set(side * 0.062, 0.042, 0.172);
    const catchlight = new THREE.Mesh(track(new THREE.SphereGeometry(0.006, 6, 6)), santaFurMat);
    catchlight.position.set(side * 0.066, 0.048, 0.186);
    // Fluffy white expressive eyebrows
    const brow = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.014, 0.058, 6, 10)), santaBeardMat);
    brow.rotation.z = Math.PI / 2 + side * 0.16;
    brow.position.set(side * 0.064, 0.088, 0.168);
    // Wire-rimmed golden round spectacles
    const lensRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.036, 0.0045, 8, 20)), santaGoldMat);
    lensRing.position.set(side * 0.062, 0.042, 0.194);
    const templeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.096, 0.044, 0.19),
      new THREE.Vector3(side * 0.168, 0.048, 0.08),
      new THREE.Vector3(side * 0.172, 0.02, -0.02),
    ]);
    const ear = new THREE.Mesh(track(new THREE.SphereGeometry(0.032, 10, 8)), santaSkinMat);
    ear.scale.set(0.55, 1.0, 0.85);
    ear.position.set(side * 0.178, 0.015, 0.01);
    sHeadPivot.add(cheek, eye, catchlight, brow, lensRing, new THREE.Mesh(track(new THREE.TubeGeometry(templeCurve, 10, 0.0035, 6, false)), santaGoldMat), ear);
  }
  const bridgeBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.004, 0.004, 0.052, 8)), santaGoldMat);
  bridgeBar.rotation.z = Math.PI / 2;
  bridgeBar.position.set(0, 0.046, 0.196);
  const sNose = new THREE.Mesh(track(new THREE.SphereGeometry(0.038, 14, 12)), santaBlushMat);
  sNose.scale.set(1.1, 0.92, 1.05);
  sNose.position.set(0, 0.002, 0.196);

  // Thick sculpted curling handlebar mustache
  for (const side of [-1, 1]) {
    const mustCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.036, 0.198),
      new THREE.Vector3(side * 0.075, -0.048, 0.19),
      new THREE.Vector3(side * 0.138, -0.032, 0.145),
      new THREE.Vector3(side * 0.155, -0.008, 0.115),
    ]);
    sHeadPivot.add(new THREE.Mesh(track(new THREE.TubeGeometry(mustCurve, 14, 0.028, 10, false)), santaBeardMat));
  }
  // Full lush multi-lobed cascading curly white beard draping across his chest!
  const beardLobes: [number, number, number, number, number, number][] = [
    [0, -0.14, 0.145, 0.165, 0.18, 0.115],
    [-0.095, -0.11, 0.125, 0.115, 0.145, 0.1],
    [0.095, -0.11, 0.125, 0.115, 0.145, 0.1],
    [0, -0.255, 0.165, 0.135, 0.155, 0.095],
    [-0.078, -0.23, 0.135, 0.095, 0.12, 0.085],
    [0.078, -0.23, 0.135, 0.095, 0.12, 0.085],
    [0, -0.34, 0.175, 0.09, 0.115, 0.075],
    // Soft sideburns & back hair curl beneath hat
    [-0.165, -0.02, 0.03, 0.065, 0.11, 0.1],
    [0.165, -0.02, 0.03, 0.065, 0.11, 0.1],
    [0, -0.04, -0.12, 0.17, 0.1, 0.09],
  ];
  beardLobes.forEach(([bx, by, bz, sx, sy, sz]) => {
    const lobe = new THREE.Mesh(track(new THREE.SphereGeometry(1, 16, 14)), santaBeardMat);
    lobe.scale.set(sx, sy, sz);
    lobe.position.set(bx, by, bz);
    sHeadPivot.add(lobe);
  });

  // Plush fur-brimmed drooping velvet Santa hat (curved TubeGeometry + tapered cone + fluffy pompom)
  const hatBrim = new THREE.Mesh(track(new THREE.TorusGeometry(0.184, 0.056, 14, 28)), santaFurMat);
  hatBrim.rotation.x = Math.PI / 2 - 0.14;
  hatBrim.position.set(0, 0.135, -0.01);
  const hatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.14, -0.01),
    new THREE.Vector3(0.03, 0.28, -0.05),
    new THREE.Vector3(0.14, 0.36, -0.09),
    new THREE.Vector3(0.24, 0.24, -0.08),
    new THREE.Vector3(0.26, 0.14, -0.03),
  ]);
  const hatTubeGeo = track(new THREE.TubeGeometry(hatCurve, 22, 0.14, 16, false));
  const hPos = hatTubeGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < hPos.count; i++) {
    const vx = hPos.getX(i);
    const vy = hPos.getY(i);
    const vz = hPos.getZ(i);
    const t = THREE.MathUtils.clamp((vx + 0.05) / 0.33, 0, 1);
    const center = hatCurve.getPoint(Math.min(0.99, Math.max(0.01, t)));
    const taper = THREE.MathUtils.lerp(1.12, 0.22, Math.pow(t, 0.85));
    hPos.setXYZ(
      i,
      center.x + (vx - center.x) * taper,
      center.y + (vy - center.y) * taper,
      center.z + (vz - center.z) * taper
    );
  }
  hatTubeGeo.computeVertexNormals();
  const hatVelvet = new THREE.Mesh(hatTubeGeo, santaRedMat);
  const hatPom = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 16, 14)), santaFurMat);
  hatPom.position.set(0.265, 0.125, -0.02);
  sHeadPivot.add(bridgeBar, sNose, hatBrim, hatVelvet, hatPom);
  sTorsoPivot.add(sHeadPivot);

  // Articulated Left Arm resting warmly on left knee
  const sArmL = new THREE.Group();
  sArmL.position.set(-0.295, 0.59, 0.02);
  const sUpperL = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.088, 0.24, 10, 14)), santaRedMat);
  sUpperL.position.set(-0.04, -0.14, 0.05);
  sUpperL.rotation.set(-0.35, 0, 0.24);
  const sForeL = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.078, 0.22, 10, 14)), santaRedMat);
  sForeL.position.set(-0.08, -0.32, 0.18);
  sForeL.rotation.set(-0.95, 0, -0.05);
  const sCuffL = new THREE.Mesh(track(new THREE.TorusGeometry(0.082, 0.032, 10, 18)), santaFurMat);
  sCuffL.position.set(-0.08, -0.38, 0.28);
  sCuffL.rotation.x = 0.55;
  const sGloveL = new THREE.Mesh(track(new THREE.SphereGeometry(0.072, 14, 12)), santaLeatherMat);
  sGloveL.scale.set(1.0, 0.86, 1.18);
  sGloveL.position.set(-0.07, -0.4, 0.34);
  sArmL.add(sUpperL, sForeL, sCuffL, sGloveL);

  // Articulated Right Arm holding a steaming crimson ceramic mug!
  const sArmR = new THREE.Group();
  sArmR.position.set(0.295, 0.59, 0.02);
  const sUpperR = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.088, 0.24, 10, 14)), santaRedMat);
  sUpperR.position.set(0.05, -0.12, 0.07);
  sUpperR.rotation.set(-0.48, 0, -0.22);
  const sForeR = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.078, 0.22, 10, 14)), santaRedMat);
  sForeR.position.set(0.09, -0.22, 0.23);
  sForeR.rotation.set(-1.32, 0, 0.18);
  const sCuffR = new THREE.Mesh(track(new THREE.TorusGeometry(0.082, 0.032, 10, 18)), santaFurMat);
  sCuffR.position.set(0.06, -0.22, 0.33);
  sCuffR.rotation.x = 0.15;
  const sGloveR = new THREE.Mesh(track(new THREE.SphereGeometry(0.072, 14, 12)), santaLeatherMat);
  sGloveR.position.set(0.05, -0.22, 0.39);
  const mug = new THREE.Mesh(track(new THREE.CylinderGeometry(0.058, 0.052, 0.125, 16)), santaMugMat);
  mug.position.set(0.03, -0.18, 0.44);
  const mugHandle = new THREE.Mesh(track(new THREE.TorusGeometry(0.032, 0.008, 8, 14, Math.PI)), santaMugMat);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.085, -0.18, 0.44);
  const mugSteamMat = track(
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false })
  );
  const mugSteamPuffs: THREE.Mesh[] = [];
  for (let si = 0; si < 3; si++) {
    const puff = new THREE.Mesh(track(new THREE.SphereGeometry(0.025, 8, 6)), mugSteamMat);
    puff.position.set(0.03, -0.06 + si * 0.06, 0.44);
    mugSteamPuffs.push(puff);
    sArmR.add(puff);
  }
  sArmR.add(sUpperR, sForeR, sCuffR, sGloveR, mug, mugHandle);
  sTorsoPivot.add(sArmL, sArmR);

  // Santa interactive floating speech bubble (hidden until clicked!)
  const santaBubbleCanvas = document.createElement('canvas');
  santaBubbleCanvas.width = 768;
  santaBubbleCanvas.height = 240;
  const santaBubbleTex = track(new THREE.CanvasTexture(santaBubbleCanvas));
  santaBubbleTex.colorSpace = THREE.SRGBColorSpace;
  const santaBubbleMat = track(new THREE.SpriteMaterial({ map: santaBubbleTex, transparent: true, depthTest: true }));
  const santaBubble = new THREE.Sprite(santaBubbleMat);
  santaBubble.scale.set(3.2, 1.0, 1);
  santaBubble.position.set(0, 1.88, 0.12);
  santaBubble.visible = false;
  let santaTalkUntil = -10;
  const drawSantaBubble = () => {
    const ctx = santaBubbleCanvas.getContext('2d')!;
    ctx.clearRect(0, 0, 768, 240);
    ctx.fillStyle = 'rgba(127, 29, 29, 0.94)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(12, 12, 744, 186, 28);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(356, 198);
    ctx.lineTo(384, 232);
    ctx.lineTo(412, 198);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎅 PÈRE NOËL', 384, 54);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 25px system-ui, sans-serif';
    ctx.fillText("Qu'est-ce que tu fais ici à te promener ?", 384, 98);
    ctx.fillText('Tu devrais être en bas en train de travailler, non ?...', 384, 134);
    ctx.fillStyle = '#fef08a';
    ctx.fillText("Moi je me repose... la Chine c'est loin !!!", 384, 172);
    santaBubbleTex.needsUpdate = true;
  };
  drawSantaBubble();
  const triggerSantaTalk = () => {
    santaTalkUntil = lastHarborElapsed + 9.0;
    santaBubble.visible = true;
  };
  let lastHarborElapsed = 0;

  const santaHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.1, 1.75, 0.95)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  santaHit.position.set(0, 0.65, 0.14);
  santaGroup.add(sTorsoPivot, santaBubble, santaHit);
  benchGrp.add(santaGroup);

  harbor.add(benchGrp);

  // Shared botanical geometries & materials for lush, detailed, 60FPS instanced Basque flora
  const vegRnd = (s: number) => {
    const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  // Helper: gently domed alpha-cutout foliage card so canopies look soft & volumetric from every angle
  const createArchedFoliageCard = (w: number, h: number, arch: number, segs = 4): THREE.BufferGeometry => {
    const geo = new THREE.PlaneGeometry(w, h, segs, segs);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const nx = x / (w * 0.5);
      const ny = y / (h * 0.5);
      const droop = -(nx * nx + ny * ny) * arch;
      pos.setZ(i, droop);
    }
    geo.computeVertexNormals();
    return geo;
  };

  // Helper: crossed upright-arched grass/fern/shrub card (2 intersecting slightly curved planes)
  const createCrossedShrubGeo = (w: number, h: number): THREE.BufferGeometry => {
    const makeHalf = (rotY: number) => {
      const g = new THREE.PlaneGeometry(w, h, 3, 3);
      const pos = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const yNorm = (pos.getY(i) + h * 0.5) / h; // 0 bottom .. 1 top
        const splay = yNorm * yNorm * w * 0.14;
        pos.setZ(i, splay);
        pos.setY(i, pos.getY(i) + h * 0.45);
      }
      g.rotateY(rotY);
      return g;
    };
    const a = makeHalf(0);
    const b = makeHalf(Math.PI / 3);
    const c = makeHalf((2 * Math.PI) / 3);
    const parts = [a, b, c];
    let totalVerts = 0;
    let totalIdx = 0;
    parts.forEach((p) => {
      totalVerts += p.attributes.position.count;
      totalIdx += p.index ? p.index.count : 0;
    });
    const positions = new Float32Array(totalVerts * 3);
    const uvs = new Float32Array(totalVerts * 2);
    const indices = new Uint16Array(totalIdx);
    let vOff = 0;
    let iOff = 0;
    parts.forEach((p) => {
      const pPos = p.attributes.position.array as Float32Array;
      const pUv = p.attributes.uv.array as Float32Array;
      positions.set(pPos, vOff * 3);
      uvs.set(pUv, vOff * 2);
      if (p.index) {
        const idxArr = p.index.array;
        for (let k = 0; k < idxArr.length; k++) {
          indices[iOff + k] = idxArr[k] + vOff;
        }
        iOff += idxArr.length;
      }
      vOff += p.attributes.position.count;
      p.dispose();
    });
    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    merged.setIndex(new THREE.BufferAttribute(indices, 1));
    merged.computeVertexNormals();
    return merged;
  };

  // Sculpted flared maritime pine trunk (origin at base y=0)
  const pineTrunkGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.46, 0.0),
      new THREE.Vector2(0.32, 0.45),
      new THREE.Vector2(0.24, 1.5),
      new THREE.Vector2(0.21, 2.9),
      new THREE.Vector2(0.17, 4.1),
      new THREE.Vector2(0.11, 5.15),
    ],
    10
  );
  // Gently bend the upper pine trunk like wind-swept Atlantic Landes/Basque pines
  {
    const pPos = pineTrunkGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pPos.count; i++) {
      const y = pPos.getY(i);
      const t = y / 5.15;
      pPos.setX(i, pPos.getX(i) + Math.sin(t * 2.1) * 0.28 * t);
    }
    pineTrunkGeo.computeVertexNormals();
  }

  // Gnarled tapered oak trunk with buttress root flare (origin at base y=0)
  const oakTrunkGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.38, 0.42),
      new THREE.Vector2(0.28, 1.25),
      new THREE.Vector2(0.25, 2.15),
      new THREE.Vector2(0.18, 2.85),
    ],
    12
  );
  const limbGeo = new THREE.CylinderGeometry(0.055, 0.125, 1.95, 7);
  limbGeo.translate(0, 0.95, 0);

  // Sculpted stratified coastal limestone outcrop with deeply flared embedded base (NEVER floats on slopes!)
  const rockGeo = new THREE.SphereGeometry(1.35, 24, 18);
  {
    const rPos = rockGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < rPos.count; i++) {
      const x = rPos.getX(i);
      const y = rPos.getY(i);
      const z = rPos.getZ(i);
      // Horizontal limestone bedding planes + organic erosion ribs
      const strata = 0.085 * Math.sin(y * 5.2 + x * 0.9);
      const n =
        1 +
        0.18 * Math.sin(x * 1.9 + z * 1.35) +
        0.11 * Math.cos(y * 2.4 - x * 1.6) +
        0.08 * Math.sin(z * 2.8 + y * 2.1) +
        strata;
      // Wide anchored skirt plunging deep below y=0 so uphill/downhill hillsides stay fully fused!
      if (y < 0) {
        const flare = 1.0 + Math.abs(y / 1.35) * 0.36;
        rPos.setXYZ(i, x * n * flare, y * 1.48 - 0.15, z * n * flare);
      } else {
        // Subtle flat weathered table-top with softened shoulders
        const topFactor = Math.min(1, y / 1.35);
        rPos.setXYZ(i, x * n * (1 - topFactor * 0.08), y * n * 0.78, z * n * (1 - topFactor * 0.08));
      }
    }
    rockGeo.computeVertexNormals();
  }

  const pineBoughTex = track(createPineBoughTexture());
  const oakLeafTex = track(createOakFoliageClusterTexture());
  const shrubFernTex = track(createCoastalShrubFernTexture());

  const pineTrunkTransforms: THREE.Matrix4[] = [];
  const pineLimbTransforms: THREE.Matrix4[] = [];
  const pineBoughCardTransforms: THREE.Matrix4[] = [];
  const pineBoughCardColors: THREE.Color[] = [];
  const oakTrunkTransforms: THREE.Matrix4[] = [];
  const oakLimbTransforms: THREE.Matrix4[] = [];
  const oakCardTransforms: THREE.Matrix4[] = [];
  const oakCardColors: THREE.Color[] = [];
  const shrubTransforms: THREE.Matrix4[] = [];
  const shrubColors: THREE.Color[] = [];
  const rockTransforms: THREE.Matrix4[] = [];

  const dummy = new THREE.Object3D();
  const pineTintPalette = [0x9eb89a, 0x8da988, 0xb2c9a6, 0x7e9b7a, 0xa8be94];
  const oakPalette = [0x9ab982, 0xb0c988, 0x89aa76, 0xc0c982, 0x93ae7c];
  const shrubPalette = [0xffffff, 0xe8f2d8, 0xf8f0c8, 0xdcebd2, 0xf3e4d8];

  let sIdx = 1;
  hillConfigs.forEach((cfg, hIdx) => {
    // 1. Atlantic Maritime Pines (curved flared trunk + spreading limbs + layered alpha-cutout needle boughs)
    const pineCount = 26 + (hIdx % 2) * 8;
    for (let i = 0; i < pineCount; i++) {
      const th = vegRnd(sIdx++) * Math.PI * 2;
      const rf = 0.14 + vegRnd(sIdx++) * 0.72;
      const pos = sampleHillPoint(cfg, th, rf);
      if (pos.x > -34 && pos.z > -46 && pos.z < 36) continue; // Keep Capitainerie/quay clear!
      const sc = 0.8 + vegRnd(sIdx++) * 0.68;
      const leanX = (vegRnd(sIdx++) - 0.5) * 0.12;
      const leanZ = (vegRnd(sIdx++) - 0.5) * 0.12;
      const yaw = vegRnd(sIdx++) * Math.PI * 2;

      dummy.position.set(pos.x, pos.y - 0.18, pos.z);
      dummy.rotation.set(leanX, yaw, leanZ);
      dummy.scale.set(sc * 0.92, sc * 1.15, sc * 0.92);
      dummy.updateMatrix();
      pineTrunkTransforms.push(dummy.matrix.clone());

      // Top offset follows the gently wind-curved trunk
      const crownX = pos.x + Math.sin(2.1) * 0.28 * sc * Math.cos(yaw) + leanZ * 3.8 * sc;
      const crownZ = pos.z - Math.sin(2.1) * 0.28 * sc * Math.sin(yaw) + leanX * 3.8 * sc;
      const crownBaseY = pos.y + 4.35 * sc;

      // 3 visible angled woody limbs fanning into the umbrella canopy
      for (let li = 0; li < 3; li++) {
        const la = yaw + (li / 3) * Math.PI * 2 + (vegRnd(sIdx++) - 0.5) * 0.5;
        dummy.position.set(crownX, crownBaseY - 0.4 * sc, crownZ);
        dummy.rotation.set(Math.cos(la) * 0.88, la, Math.sin(la) * 0.88);
        dummy.scale.set(sc * 0.75, sc * (0.85 + vegRnd(sIdx++) * 0.35), sc * 0.75);
        dummy.updateMatrix();
        pineLimbTransforms.push(dummy.matrix.clone());
      }

      const baseCol = new THREE.Color(pineTintPalette[i % pineTintPalette.length]);
      // 3 umbrella horizontal arched bough tiers (irregular radii & natural tilt)
      const tierSpecs = [
        { y: 0.0, sx: 1.38, sz: 1.28, rx: -Math.PI / 2 + 0.18 },
        { y: 0.85, sx: 1.18, sz: 1.12, rx: -Math.PI / 2 + 0.12 },
        { y: 1.65, sx: 0.88, sz: 0.84, rx: -Math.PI / 2 + 0.05 },
      ];
      tierSpecs.forEach((tier, ti) => {
        const aYaw = yaw + ti * 1.15 + vegRnd(sIdx++) * 0.6;
        dummy.position.set(
          crownX + (vegRnd(sIdx++) - 0.5) * 0.55 * sc,
          crownBaseY + tier.y * sc,
          crownZ + (vegRnd(sIdx++) - 0.5) * 0.55 * sc
        );
        dummy.rotation.set(tier.rx + (vegRnd(sIdx++) - 0.5) * 0.25, aYaw, (vegRnd(sIdx++) - 0.5) * 0.22);
        dummy.scale.set(sc * tier.sx, sc * tier.sz, sc);
        dummy.updateMatrix();
        pineBoughCardTransforms.push(dummy.matrix.clone());
        pineBoughCardColors.push(baseCol.clone().offsetHSL(0, 0, (ti - 1) * 0.04));
      });
      // 2 steeply angled vertical-skirt bough cards so the canopy reads richly from sea level!
      for (let sk = 0; sk < 2; sk++) {
        const sa = yaw + sk * Math.PI * 0.52 + 0.35;
        dummy.position.set(crownX, crownBaseY + 0.72 * sc, crownZ);
        dummy.rotation.set((vegRnd(sIdx++) - 0.5) * 0.24, sa, (vegRnd(sIdx++) - 0.5) * 0.24);
        dummy.scale.set(sc * 1.24, sc * 0.62, sc);
        dummy.updateMatrix();
        pineBoughCardTransforms.push(dummy.matrix.clone());
        pineBoughCardColors.push(baseCol.clone().offsetHSL(0, 0, -0.05));
      }
    }

    // 2. Basque Oaks & Beeches (gnarled flared trunk + forked limbs + multi-angle lobed leaf sprays)
    const oakCount = 24 + (hIdx % 3) * 6;
    for (let i = 0; i < oakCount; i++) {
      const th = vegRnd(sIdx++) * Math.PI * 2;
      const rf = 0.16 + vegRnd(sIdx++) * 0.72;
      const pos = sampleHillPoint(cfg, th, rf);
      if (pos.x > -34 && pos.z > -46 && pos.z < 36) continue;
      const sc = 0.76 + vegRnd(sIdx++) * 0.75;
      const yaw = vegRnd(sIdx++) * Math.PI * 2;

      dummy.position.set(pos.x, pos.y - 0.15, pos.z);
      dummy.rotation.set((vegRnd(sIdx++) - 0.5) * 0.09, yaw, (vegRnd(sIdx++) - 0.5) * 0.09);
      dummy.scale.set(sc * 0.94, sc, sc * 0.94);
      dummy.updateMatrix();
      oakTrunkTransforms.push(dummy.matrix.clone());

      // 3 forked sturdy branches growing from upper trunk
      for (let br = 0; br < 3; br++) {
        const ba = yaw + (br / 3) * Math.PI * 2 + vegRnd(sIdx++) * 0.4;
        dummy.position.set(pos.x, pos.y + 1.9 * sc, pos.z);
        dummy.rotation.set(Math.cos(ba) * 0.68, ba, Math.sin(ba) * 0.68);
        dummy.scale.set(sc * 0.85, sc * (0.85 + vegRnd(sIdx++) * 0.35), sc * 0.85);
        dummy.updateMatrix();
        oakLimbTransforms.push(dummy.matrix.clone());
      }

      const col = new THREE.Color(oakPalette[i % oakPalette.length]);
      // 6 overlapping asymmetric alpha-cutout oak leaf cluster cards (horizontal caps + vertical cross-sprays)
      for (let c = 0; c < 6; c++) {
        const la = yaw + (c / 6) * Math.PI * 2 + vegRnd(sIdx++) * 0.4;
        const rOff = c < 2 ? 0.25 * sc : (0.7 + vegRnd(sIdx++) * 0.55) * sc;
        const yOff = c === 0 ? 4.05 * sc : (c === 1 ? 3.45 : 2.95 + (c % 3) * 0.38) * sc;
        dummy.position.set(pos.x + Math.cos(la) * rOff, pos.y + yOff, pos.z + Math.sin(la) * rOff);
        if (c < 2) {
          dummy.rotation.set(-Math.PI / 2 + (vegRnd(sIdx++) - 0.5) * 0.38, la, (vegRnd(sIdx++) - 0.5) * 0.38);
        } else {
          dummy.rotation.set((vegRnd(sIdx++) - 0.5) * 0.52, la, (vegRnd(sIdx++) - 0.5) * 0.45);
        }
        const csc = sc * (c < 2 ? 1.15 : 0.96 + vegRnd(sIdx++) * 0.28);
        dummy.scale.set(csc, csc * 0.92, csc);
        dummy.updateMatrix();
        oakCardTransforms.push(dummy.matrix.clone());
        oakCardColors.push(col.clone().offsetHSL((vegRnd(sIdx++) - 0.5) * 0.03, 0, (c < 2 ? 0.05 : -0.03) + (c % 2) * 0.02));
      }
    }

    // 3. Dense Coastal Shrubs, Arching Ferns, Grasses, Golden Gorse (ajonc) & Heather patches
    for (let i = 0; i < 82; i++) {
      const th = vegRnd(sIdx++) * Math.PI * 2;
      const rf = 0.18 + vegRnd(sIdx++) * 0.74;
      const pos = sampleHillPoint(cfg, th, rf);
      if (pos.x > -32 && pos.z > -44 && pos.z < 34) continue;
      const sc = 0.78 + vegRnd(sIdx++) * 1.05;
      dummy.position.set(pos.x, pos.y - 0.12, pos.z);
      dummy.rotation.set((vegRnd(sIdx++) - 0.5) * 0.14, vegRnd(sIdx++) * Math.PI * 2, (vegRnd(sIdx++) - 0.5) * 0.14);
      dummy.scale.set(sc * (0.95 + vegRnd(sIdx++) * 0.35), sc * (0.78 + vegRnd(sIdx++) * 0.38), sc * (0.95 + vegRnd(sIdx++) * 0.35));
      dummy.updateMatrix();
      shrubTransforms.push(dummy.matrix.clone());
      shrubColors.push(new THREE.Color(shrubPalette[i % shrubPalette.length]));
    }

    // 4. Stratified coastal limestone outcrops deeply anchored into the true hill elevation & slope normal
    for (let i = 0; i < 12; i++) {
      const th = vegRnd(sIdx++) * Math.PI * 2;
      const rf = 0.28 + vegRnd(sIdx++) * 0.56;
      const rawPos = sampleHillPoint(cfg, th, rf);
      if (rawPos.x > -34 && rawPos.z > -45 && rawPos.z < 35) continue;
      const gy = getHillGroundY(rawPos.x, rawPos.z);
      const norm = getHillGroundNormal(rawPos.x, rawPos.z, _tmpNormal);
      // Tilt outcrop slightly into the terrain normal (65% slope follow) so it emerges organically from the hillside
      _tmpNormal.set(norm.x * 0.65, 1.0, norm.z * 0.65).normalize();
      _slopeQuat.setFromUnitVectors(_upVec, _tmpNormal);
      const sc = 1.05 + vegRnd(sIdx++) * 1.75;
      dummy.position.set(rawPos.x, gy - 0.14 * sc, rawPos.z);
      dummy.quaternion.copy(_slopeQuat);
      dummy.rotateY(vegRnd(sIdx++) * Math.PI * 2);
      dummy.scale.set(sc * (1.2 + vegRnd(sIdx++) * 0.32), sc * (0.62 + vegRnd(sIdx++) * 0.26), sc * (0.98 + vegRnd(sIdx++) * 0.26));
      dummy.updateMatrix();
      rockTransforms.push(dummy.matrix.clone());

      // Nested satellite scree boulders hugging the main outcrop base so the rock cluster feels geologically rooted
      for (let sub = 0; sub < 2; sub++) {
        const sa = vegRnd(sIdx++) * Math.PI * 2;
        const sd = sc * (1.05 + vegRnd(sIdx++) * 0.72);
        const sx = rawPos.x + Math.cos(sa) * sd;
        const sz = rawPos.z + Math.sin(sa) * sd;
        const sgy = getHillGroundY(sx, sz);
        const subSc = sc * (0.34 + vegRnd(sIdx++) * 0.24);
        dummy.position.set(sx, sgy - 0.08 * subSc, sz);
        dummy.quaternion.copy(_slopeQuat);
        dummy.rotateY(vegRnd(sIdx++) * Math.PI * 2);
        dummy.scale.set(subSc * 1.25, subSc * 0.58, subSc * 1.02);
        dummy.updateMatrix();
        rockTransforms.push(dummy.matrix.clone());
      }
    }
  });

  // ---- Lush Curated Grove & Coastal Shrubs Directly Behind & Flanking the Capitainerie ----
  const isNearTrailCenter = (x: number, z: number, minClear: number): boolean => {
    for (let k = 0; k <= 36; k++) {
      const pt = trailCurve.getPointAt(k / 36);
      if (Math.hypot(x - pt.x, z - pt.y) < minClear) return true;
    }
    return false;
  };
  const backPineSpots: [number, number, number][] = [
    [-36.5, -18.5, 0.96],
    [-40.5, -22.5, 1.08],
    [-33.5, 11.2, 0.92],
    [-37.5, 13.8, 1.12],
    [-41.2, 8.6, 1.02],
    [-45.0, -3.5, 1.08],
  ];
  backPineSpots.forEach(([px, pz, sc], i) => {
    if (isNearTrailCenter(px, pz, 2.8) || !isStrictlyOnGreenHill(px, pz, 1.1)) return;
    const py = getHillGroundY(px, pz);
    const yaw = i * 1.37 + 0.4;
    dummy.position.set(px, py - 0.16, pz);
    dummy.rotation.set(0.03 * (i % 2 === 0 ? 1 : -1), yaw, 0.02);
    dummy.scale.set(sc * 0.92, sc * 1.12, sc * 0.92);
    dummy.updateMatrix();
    pineTrunkTransforms.push(dummy.matrix.clone());
    const cX = px + Math.sin(2.1) * 0.28 * sc * Math.cos(yaw);
    const cZ = pz - Math.sin(2.1) * 0.28 * sc * Math.sin(yaw);
    const cBaseY = py + 4.25 * sc;
    for (let li = 0; li < 3; li++) {
      const la = yaw + (li / 3) * Math.PI * 2;
      dummy.position.set(cX, cBaseY - 0.4 * sc, cZ);
      dummy.rotation.set(Math.cos(la) * 0.85, la, Math.sin(la) * 0.85);
      dummy.scale.set(sc * 0.72, sc * 0.9, sc * 0.72);
      dummy.updateMatrix();
      pineLimbTransforms.push(dummy.matrix.clone());
    }
    const baseCol = new THREE.Color(pineTintPalette[i % pineTintPalette.length]);
    [
      { y: 0.0, sx: 1.36, sz: 1.26, rx: -Math.PI / 2 + 0.18 },
      { y: 0.82, sx: 1.14, sz: 1.1, rx: -Math.PI / 2 + 0.12 },
      { y: 1.6, sx: 0.86, sz: 0.82, rx: -Math.PI / 2 + 0.05 },
    ].forEach((tier, ti) => {
      dummy.position.set(cX, cBaseY + tier.y * sc, cZ);
      dummy.rotation.set(tier.rx, yaw + ti * 1.15, 0.06);
      dummy.scale.set(sc * tier.sx, sc * tier.sz, sc);
      dummy.updateMatrix();
      pineBoughCardTransforms.push(dummy.matrix.clone());
      pineBoughCardColors.push(baseCol.clone().offsetHSL(0, 0, (ti - 1) * 0.04));
    });
    for (let sk = 0; sk < 2; sk++) {
      dummy.position.set(cX, cBaseY + 0.7 * sc, cZ);
      dummy.rotation.set(0.06, yaw + sk * Math.PI * 0.52 + 0.35, 0.05);
      dummy.scale.set(sc * 1.22, sc * 0.62, sc);
      dummy.updateMatrix();
      pineBoughCardTransforms.push(dummy.matrix.clone());
      pineBoughCardColors.push(baseCol.clone().offsetHSL(0, 0, -0.05));
    }
  });

  const backOakSpots: [number, number, number][] = [
    [-37.8, -15.2, 0.92],
    [-38.2, 2.2, 0.98],
    [-40.4, -6.5, 0.94],
    [-35.0, 17.8, 1.08],
    [-42.5, 16.5, 1.05],
    [-35.5, -22.8, 0.88],
  ];
  backOakSpots.forEach(([ox, oz, sc], i) => {
    if (isNearTrailCenter(ox, oz, 2.6) || !isStrictlyOnGreenHill(ox, oz, 1.1)) return;
    const oy = getHillGroundY(ox, oz);
    const yaw = i * 1.73;
    dummy.position.set(ox, oy - 0.14, oz);
    dummy.rotation.set(0.02, yaw, -0.02);
    dummy.scale.set(sc * 0.92, sc, sc * 0.92);
    dummy.updateMatrix();
    oakTrunkTransforms.push(dummy.matrix.clone());
    for (let br = 0; br < 3; br++) {
      const ba = yaw + (br / 3) * Math.PI * 2;
      dummy.position.set(ox, oy + 1.85 * sc, oz);
      dummy.rotation.set(Math.cos(ba) * 0.68, ba, Math.sin(ba) * 0.68);
      dummy.scale.set(sc * 0.82, sc * 0.92, sc * 0.82);
      dummy.updateMatrix();
      oakLimbTransforms.push(dummy.matrix.clone());
    }
    const col = new THREE.Color(oakPalette[i % oakPalette.length]);
    for (let c = 0; c < 6; c++) {
      const la = yaw + (c / 6) * Math.PI * 2;
      const rOff = c < 2 ? 0.25 * sc : 0.78 * sc;
      const yOff = c === 0 ? 4.0 * sc : (c === 1 ? 3.4 : 2.9 + (c % 3) * 0.36) * sc;
      dummy.position.set(ox + Math.cos(la) * rOff, oy + yOff, oz + Math.sin(la) * rOff);
      if (c < 2) {
        dummy.rotation.set(-Math.PI / 2 + 0.12, la, 0.08);
      } else {
        dummy.rotation.set(0.14, la, -0.1);
      }
      const csc = sc * (c < 2 ? 1.12 : 0.96);
      dummy.scale.set(csc, csc * 0.92, csc);
      dummy.updateMatrix();
      oakCardTransforms.push(dummy.matrix.clone());
      oakCardColors.push(col.clone().offsetHSL(0, 0, c < 2 ? 0.05 : -0.02));
    }
  });

  // Lush coastal shrubs & ferns strictly on the green hill slope behind the capitainerie (zero on concrete!)
  const backShrubSpots: [number, number, number][] = [
    [-38.8, -11.4, 0.78],
    [-39.6, -7.8, 0.74],
    [-38.5, -4.4, 0.72],
    [-36.8, -0.9, 0.76],
    [-33.8, 7.6, 0.85],
    [-34.6, 9.0, 0.92],
    [-35.4, 6.2, 0.82],
    [-36.4, 3.8, 0.78],
    [-38.4, -2.5, 0.84],
    [-39.8, -8.8, 0.8],
    [-37.8, -13.2, 0.82],
    [-38.2, -15.4, 0.88],
    [-36.4, -14.2, 0.76],
    [-40.5, 4.6, 0.94],
    [-42.2, -0.8, 0.9],
    [-41.5, -10.4, 0.82],
    [-34.8, 11.4, 0.96],
    [-38.2, 10.6, 0.9],
  ];
  backShrubSpots.forEach(([sx, sz, sc], i) => {
    if (isNearTrailCenter(sx, sz, 1.85) || !isStrictlyOnGreenHill(sx, sz, 0.95)) return;
    const sy = getHillGroundY(sx, sz);
    dummy.position.set(sx, sy - 0.1, sz);
    dummy.rotation.set(0, i * 1.15, 0);
    dummy.scale.set(sc * 0.95, sc * 0.82, sc * 0.95);
    dummy.updateMatrix();
    shrubTransforms.push(dummy.matrix.clone());
    shrubColors.push(new THREE.Color(shrubPalette[i % shrubPalette.length]));
  });

  const buildInstanced = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    mats: THREE.Matrix4[],
    colors?: THREE.Color[]
  ) => {
    if (mats.length === 0) return;
    const im = new THREE.InstancedMesh(track(geo), mat, mats.length);
    mats.forEach((m, i) => {
      im.setMatrixAt(i, m);
      if (colors) im.setColorAt(i, colors[i]);
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.receiveShadow = true;
    im.computeBoundingSphere();
    harbor.add(im);
  };

  const pineBarkMat = track(new THREE.MeshStandardMaterial({ color: 0x623e28, roughness: 0.96 }));
  const pineNeedleCardMat = track(
    new THREE.MeshStandardMaterial({
      map: pineBoughTex,
      alphaTest: 0.25,
      side: THREE.DoubleSide,
      roughness: 0.92,
      color: 0xffffff,
    })
  );
  const oakBarkMat = track(new THREE.MeshStandardMaterial({ color: 0x4f3b2b, roughness: 0.96 }));
  const oakLeafCardMat = track(
    new THREE.MeshStandardMaterial({
      map: oakLeafTex,
      alphaTest: 0.28,
      side: THREE.DoubleSide,
      roughness: 0.9,
      color: 0xffffff,
    })
  );
  const shrubFernCardMat = track(
    new THREE.MeshStandardMaterial({
      map: shrubFernTex,
      alphaTest: 0.22,
      side: THREE.DoubleSide,
      roughness: 0.93,
      color: 0xffffff,
    })
  );
  const outcropMat = track(
    new THREE.MeshStandardMaterial({
      map: hillStoneTex.map,
      bumpMap: hillStoneTex.bumpMap,
      bumpScale: 0.24,
      roughness: 0.94,
      metalness: 0.03,
    })
  );

  buildInstanced(pineTrunkGeo, pineBarkMat, pineTrunkTransforms);
  buildInstanced(limbGeo, pineBarkMat, pineLimbTransforms);
  buildInstanced(createArchedFoliageCard(4.6, 4.6, 0.58, 4), pineNeedleCardMat, pineBoughCardTransforms, pineBoughCardColors);
  buildInstanced(oakTrunkGeo, oakBarkMat, oakTrunkTransforms);
  buildInstanced(limbGeo, oakBarkMat, oakLimbTransforms);
  buildInstanced(createArchedFoliageCard(3.85, 3.85, 0.48, 4), oakLeafCardMat, oakCardTransforms, oakCardColors);
  buildInstanced(createCrossedShrubGeo(2.85, 2.05), shrubFernCardMat, shrubTransforms, shrubColors);
  buildInstanced(rockGeo, outcropMat, rockTransforms);

  // ---- EUROPEAN BIODIVERSITY: SLENDER MEDITERRANEAN CYPRESSES, SILVER BIRCHES, WILDFLOWERS & WIND-SWEPT GRASS ----
  const cypressTransforms: THREE.Matrix4[] = [];
  const cypressColors: THREE.Color[] = [];
  const birchTrunkTransforms: THREE.Matrix4[] = [];
  const birchLeafTransforms: THREE.Matrix4[] = [];
  const birchLeafColors: THREE.Color[] = [];
  const meadowFlowerATransforms: THREE.Matrix4[] = [];
  const meadowFlowerAColors: THREE.Color[] = [];
  const meadowFlowerBTransforms: THREE.Matrix4[] = [];
  const meadowFlowerBColors: THREE.Color[] = [];
  const grassTransforms: THREE.Matrix4[] = [];
  const grassColors: THREE.Color[] = [];
  const flowerTintA = [0xffffff, 0xfff3e0, 0xffece8, 0xfaf6eb];
  const flowerTintB = [0xffffff, 0xf0ecff, 0xfff7dc, 0xe8f3ff];
  const grassPalette = [0x6b8f42, 0x86a34d, 0x567b3b, 0xa4ae54];
  const cypPalette = [0x2f4e32, 0x3b5a36, 0x29442c, 0x45633a];
  const birchPalette = [0x9ec06c, 0xb8cf75, 0x89ad5e, 0xd4d474];

  // High-detail 512x512 alpha-cutout botanical wildflower spray generator (stems, basal leaves, crinkled petals, stamens!)
  const createWildflowerSprayTexture = (variant: 'poppyDaisy' | 'lavenderGorse'): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 512);

    const rnd = (n: number) => {
      const s = Math.sin(n * 91.7 + 419.3) * 43758.5453;
      return s - Math.floor(s);
    };

    const drawStem = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, col: string) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();
    };

    const drawLeaf = (x: number, y: number, ang: number, len: number, wid: number, col: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.48, -wid, len, 0);
      ctx.quadraticCurveTo(len * 0.48, wid, 0, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(len * 0.86, 0);
      ctx.stroke();
      ctx.restore();
    };

    // Dense natural grassy basal blades anchoring the flower cluster into the soil
    for (let g = 0; g < 20; g++) {
      const bx = 185 + rnd(g * 3.7) * 142;
      const sway = (rnd(g * 5.9) - 0.5) * 195;
      const h = 110 + rnd(g * 2.1) * 155;
      const gCol = g % 3 === 0 ? '#3b5c25' : g % 2 === 0 ? '#4e7430' : '#658a3c';
      drawStem(bx, 510, bx + sway * 0.42, 510 - h * 0.62, bx + sway, 510 - h, 4.5 + rnd(g) * 3.5, gCol);
    }

    if (variant === 'poppyDaisy') {
      // Curved stems + serrated leaves behind blossoms
      const stems = [
        { x0: 230, cx: 195, cy: 320, x1: 145, y1: 155, type: 'poppy', s: 1.02 },
        { x0: 262, cx: 280, cy: 310, x1: 315, y1: 122, type: 'poppy', s: 1.12 },
        { x0: 248, cx: 232, cy: 360, x1: 232, y1: 215, type: 'daisy', s: 1.0 },
        { x0: 285, cx: 345, cy: 350, x1: 392, y1: 238, type: 'daisy', s: 0.92 },
        { x0: 215, cx: 150, cy: 375, x1: 105, y1: 280, type: 'daisy', s: 0.85 },
        { x0: 270, cx: 300, cy: 370, x1: 332, y1: 288, type: 'poppy', s: 0.72 },
        { x0: 238, cx: 210, cy: 400, x1: 190, y1: 318, type: 'buttercup', s: 0.82 },
        { x0: 275, cx: 256, cy: 395, x1: 266, y1: 302, type: 'buttercup', s: 0.78 },
      ];
      stems.forEach((st, i) => {
        drawStem(st.x0, 508, st.cx, st.cy, st.x1, st.y1, 5.2, i % 2 === 0 ? '#41652a' : '#4f7634');
        // Botanical basal leaves sprouting along stem
        const mx = (st.x0 + st.cx + st.x1) / 3;
        const my = (508 + st.cy + st.y1) / 3 + 35;
        drawLeaf(mx, my, -0.8 - rnd(i) * 0.6, 56, 13, '#4c7530');
        drawLeaf(mx, my + 24, 0.35 + rnd(i + 3) * 0.5, 48, 12, '#3d6326');
      });
      // Delicate individual blossoms (crinkled crimson poppies, multi-petal ivory daisies, golden buttercups)
      stems.forEach((st, i) => {
        ctx.save();
        ctx.translate(st.x1, st.y1);
        ctx.scale(st.s, st.s);
        if (st.type === 'poppy') {
          // 4 translucent overlapping ruffled scarlet petals
          for (let p = 0; p < 4; p++) {
            const pa = (p / 4) * Math.PI * 2 + 0.35 + i * 0.2;
            ctx.save();
            ctx.rotate(pa);
            const pg = ctx.createRadialGradient(22, 0, 4, 24, 0, 38);
            pg.addColorStop(0, '#991b1b');
            pg.addColorStop(0.28, '#dc2626');
            pg.addColorStop(0.85, '#ef4444');
            pg.addColorStop(1, '#f87171');
            ctx.fillStyle = pg;
            ctx.beginPath();
            ctx.ellipse(26, 0, 28, 22, 0, 0, Math.PI * 2);
            ctx.fill();
            // Subtle silk petal veins
            ctx.strokeStyle = 'rgba(127, 29, 29, 0.32)';
            ctx.lineWidth = 1.2;
            for (let vn = -2; vn <= 2; vn++) {
              ctx.beginPath();
              ctx.moveTo(6, vn * 2);
              ctx.lineTo(44, vn * 6);
              ctx.stroke();
            }
            ctx.restore();
          }
          // Ink-black seed pod center & fine dark stamens
          ctx.fillStyle = '#1f2937';
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#3f6212';
          ctx.beginPath();
          ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (st.type === 'daisy') {
          // 14 crisp elongated ivory petals radiating around sunlit domed disc
          for (let p = 0; p < 14; p++) {
            const pa = (p / 14) * Math.PI * 2 + i * 0.15;
            ctx.save();
            ctx.rotate(pa);
            const dg = ctx.createLinearGradient(8, 0, 40, 0);
            dg.addColorStop(0, '#e5e7eb');
            dg.addColorStop(0.55, '#ffffff');
            dg.addColorStop(1, '#f8fafc');
            ctx.fillStyle = dg;
            ctx.beginPath();
            ctx.ellipse(24, 0, 17, 5.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          const cg = ctx.createRadialGradient(-2, -2, 2, 0, 0, 12);
          cg.addColorStop(0, '#fde047');
          cg.addColorStop(0.7, '#eab308');
          cg.addColorStop(1, '#a16207');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Sunlit 5-petal golden buttercup
          for (let p = 0; p < 5; p++) {
            const pa = (p / 5) * Math.PI * 2;
            ctx.save();
            ctx.rotate(pa);
            ctx.fillStyle = p % 2 === 0 ? '#facc15' : '#eab308';
            ctx.beginPath();
            ctx.ellipse(15, 0, 13, 10, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = '#a16207';
          ctx.beginPath();
          ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    } else {
      // Coastal Lavender spikes, Cornflowers (bleuets) & Golden Gorse (ajonc)
      const spikes = [
        { x0: 215, cx: 170, cy: 315, x1: 128, y1: 126, lean: -0.26 },
        { x0: 245, cx: 222, cy: 295, x1: 205, y1: 92, lean: -0.1 },
        { x0: 262, cx: 278, cy: 300, x1: 296, y1: 108, lean: 0.12 },
        { x0: 288, cx: 342, cy: 325, x1: 382, y1: 158, lean: 0.28 },
        { x0: 252, cx: 248, cy: 340, x1: 250, y1: 156, lean: 0.02 },
      ];
      spikes.forEach((sp, i) => {
        drawStem(sp.x0, 508, sp.cx, sp.cy, sp.x1, sp.y1, 4.6, '#506b50');
        drawLeaf(sp.x0 - 8, 415, -1.05 + i * 0.1, 64, 7.5, '#6b8568');
        drawLeaf(sp.x0 + 8, 398, -0.35 - i * 0.08, 56, 7, '#5c785c');
        // Stacked tiers of individual violet-purple lavender florets along upper third
        for (let k = 0; k < 11; k++) {
          const t = k / 10;
          const fx = THREE.MathUtils.lerp(sp.cx, sp.x1, 0.35 + t * 0.65);
          const fy = THREE.MathUtils.lerp(sp.cy, sp.y1, 0.35 + t * 0.65);
          const size = (1.0 - Math.abs(t - 0.32) * 0.65) * 14;
          for (let side = -1; side <= 1; side += 2) {
            ctx.fillStyle = k % 3 === 0 ? '#a855f7' : k % 2 === 0 ? '#7c3aed' : '#6d28d9';
            ctx.beginPath();
            ctx.ellipse(fx + side * (size * 0.72), fy, size * 0.78, size * 0.45, sp.lean + side * 0.45, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#c4b5fd';
          ctx.beginPath();
          ctx.arc(fx, fy - 2, size * 0.38, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      // Delicate sky-blue jagged Cornflowers (bleuets) tucked between lavender spikes
      [
        { x: 162, y: 245, s: 1.02 },
        { x: 332, y: 232, s: 0.96 },
        { x: 256, y: 295, s: 0.88 },
      ].forEach((cf, i) => {
        drawStem(252 + (i - 1) * 28, 506, cf.x + 12, (cf.y + 506) * 0.5, cf.x, cf.y, 4.4, '#476e32');
        ctx.save();
        ctx.translate(cf.x, cf.y);
        ctx.scale(cf.s, cf.s);
        for (let p = 0; p < 10; p++) {
          const pa = (p / 10) * Math.PI * 2 + i * 0.3;
          ctx.save();
          ctx.rotate(pa);
          ctx.fillStyle = p % 2 === 0 ? '#3b82f6' : '#60a5fa';
          ctx.beginPath();
          ctx.moveTo(6, -3);
          ctx.lineTo(31, -7);
          ctx.lineTo(25, 0);
          ctx.lineTo(31, 7);
          ctx.lineTo(6, 3);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#1e3a8a';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const flowerTexA = createWildflowerSprayTexture('poppyDaisy');
  const flowerTexB = createWildflowerSprayTexture('lavenderGorse');

  // Helper to ground a crossed wildflower spray card securely at exact hill elevation & slight slope alignment
  const placeFlowerSpray = (fx: number, fz: number, sc: number, isVariantB: boolean, idx: number) => {
    if (!isStrictlyOnGreenHill(fx, fz, 0.75)) return;
    const fy = getHillGroundY(fx, fz);
    const norm = getHillGroundNormal(fx, fz, _tmpNormal);
    _tmpNormal.set(norm.x * 0.42, 1.0, norm.z * 0.42).normalize();
    _slopeQuat.setFromUnitVectors(_upVec, _tmpNormal);
    // Sunk 0.08m into ground so stems emerge seamlessly from soil/grass with zero floating gap!
    dummy.position.set(fx, fy - 0.08, fz);
    dummy.quaternion.copy(_slopeQuat);
    dummy.rotateY(vegRnd(sIdx++) * Math.PI * 2);
    dummy.scale.set(sc * (0.9 + vegRnd(sIdx++) * 0.25), sc * (0.85 + vegRnd(sIdx++) * 0.35), sc * (0.9 + vegRnd(sIdx++) * 0.25));
    dummy.updateMatrix();
    if (isVariantB) {
      meadowFlowerBTransforms.push(dummy.matrix.clone());
      meadowFlowerBColors.push(new THREE.Color(flowerTintB[idx % flowerTintB.length]));
    } else {
      meadowFlowerATransforms.push(dummy.matrix.clone());
      meadowFlowerAColors.push(new THREE.Color(flowerTintA[idx % flowerTintA.length]));
    }
  };

  hillConfigs.forEach((cfg, hIdx) => {
    // Slender layered European cypresses framing the ridge & slopes
    for (let i = 0; i < 14 + (hIdx % 2) * 5; i++) {
      const th = vegRnd(sIdx++) * Math.PI * 2;
      const rf = 0.22 + vegRnd(sIdx++) * 0.62;
      const pos = sampleHillPoint(cfg, th, rf);
      if (pos.x > -34 && pos.z > -46 && pos.z < 36) continue;
      if (Math.hypot(pos.x - -71.5, pos.z - -29.5) < 6.0) continue;
      const gy = getHillGroundY(pos.x, pos.z);
      const sc = 0.85 + vegRnd(sIdx++) * 0.72;
      dummy.position.set(pos.x, gy + 2.85 * sc, pos.z);
      dummy.rotation.set((vegRnd(sIdx++) - 0.5) * 0.05, vegRnd(sIdx++) * Math.PI * 2, (vegRnd(sIdx++) - 0.5) * 0.05);
      dummy.scale.set(sc * 0.78, sc * 1.15, sc * 0.78);
      dummy.updateMatrix();
      cypressTransforms.push(dummy.matrix.clone());
      cypressColors.push(new THREE.Color(cypPalette[i % cypPalette.length]));
    }
    // Airy white-barked European Silver Birches
    for (let i = 0; i < 10 + (hIdx % 2) * 4; i++) {
      const th = vegRnd(sIdx++) * Math.PI * 2;
      const rf = 0.26 + vegRnd(sIdx++) * 0.58;
      const pos = sampleHillPoint(cfg, th, rf);
      if (pos.x > -34 && pos.z > -46 && pos.z < 36) continue;
      if (Math.hypot(pos.x - -71.5, pos.z - -29.5) < 5.0) continue;
      const gy = getHillGroundY(pos.x, pos.z);
      const sc = 0.82 + vegRnd(sIdx++) * 0.55;
      const yaw = vegRnd(sIdx++) * Math.PI * 2;
      dummy.position.set(pos.x, gy - 0.14, pos.z);
      dummy.rotation.set((vegRnd(sIdx++) - 0.5) * 0.1, yaw, (vegRnd(sIdx++) - 0.5) * 0.1);
      dummy.scale.set(sc * 0.42, sc * 1.05, sc * 0.42);
      dummy.updateMatrix();
      birchTrunkTransforms.push(dummy.matrix.clone());
      const col = new THREE.Color(birchPalette[i % birchPalette.length]);
      for (let c = 0; c < 4; c++) {
        const ba = yaw + (c / 4) * Math.PI * 2;
        dummy.position.set(pos.x + Math.cos(ba) * 0.45 * sc, gy + (2.8 + c * 0.45) * sc, pos.z + Math.sin(ba) * 0.45 * sc);
        dummy.rotation.set((vegRnd(sIdx++) - 0.5) * 0.4, ba, (vegRnd(sIdx++) - 0.5) * 0.4);
        dummy.scale.setScalar(sc * 0.86);
        dummy.updateMatrix();
        birchLeafTransforms.push(dummy.matrix.clone());
        birchLeafColors.push(col.clone().offsetHSL(0, 0, (c - 1.5) * 0.03));
      }
    }
    // Abundant realistic botanical European wildflower clusters rooted across every hillside!
    for (let i = 0; i < 64; i++) {
      const th = vegRnd(sIdx++) * Math.PI * 2;
      const rf = 0.1 + vegRnd(sIdx++) * 0.78;
      const pos = sampleHillPoint(cfg, th, rf);
      if (pos.x > -30.5 && pos.z > -44 && pos.z < 36) continue;
      placeFlowerSpray(pos.x, pos.z, 0.85 + vegRnd(sIdx++) * 0.65, i % 2 === 1, i);
    }
    // Wind-swept coastal meadow grass tufts
    for (let i = 0; i < 95; i++) {
      const th = vegRnd(sIdx++) * Math.PI * 2;
      const rf = 0.08 + vegRnd(sIdx++) * 0.82;
      const pos = sampleHillPoint(cfg, th, rf);
      if (pos.x > -30.5 && pos.z > -44 && pos.z < 36) continue;
      if (!isStrictlyOnGreenHill(pos.x, pos.z, 0.55)) continue;
      const gy = getHillGroundY(pos.x, pos.z);
      const sc = 0.75 + vegRnd(sIdx++) * 0.85;
      dummy.position.set(pos.x, gy - 0.04, pos.z);
      dummy.rotation.set((vegRnd(sIdx++) - 0.5) * 0.15, vegRnd(sIdx++) * Math.PI * 2, (vegRnd(sIdx++) - 0.5) * 0.18);
      dummy.scale.set(sc * 0.9, sc * (0.85 + vegRnd(sIdx++) * 0.5), sc * 0.9);
      dummy.updateMatrix();
      grassTransforms.push(dummy.matrix.clone());
      grassColors.push(new THREE.Color(grassPalette[i % grassPalette.length]));
    }
  });

  // Extra lush foreground poppy, daisy, lavender & cornflower beds hugging the REAL curved trail & capitainerie garden!
  for (let i = 0; i < 110; i++) {
    const t = i / 109;
    const pt = trailCurve.getPointAt(t);
    const tg = trailCurve.getTangentAt(t);
    const side = i % 2 === 0 ? 1 : -1;
    const spread = 1.32 + vegRnd(sIdx++) * 2.85;
    const fx = pt.x - tg.y * side * spread + (vegRnd(sIdx++) - 0.5) * 0.8;
    const fz = pt.y + tg.x * side * spread + (vegRnd(sIdx++) - 0.5) * 0.8;
    if (fx > -30.1 && fz > -11.9 && fz < 2.9) continue; // Keep outside capitainerie walls
    if (Math.hypot(fx - -30.2, fz - 5.4) < 1.0) continue; // Keep signpost readable
    placeFlowerSpray(fx, fz, 0.78 + vegRnd(sIdx++) * 0.48, i % 2 === 1, i);
  }

  // Dedicated cypresses, silver birches, wildflowers & grass strictly on the green hill slope behind the capitainerie!
  const backCypressSpots: [number, number, number][] = [
    [-33.8, 9.4, 0.78],
    [-35.4, 8.2, 0.9],
    [-36.5, -16.8, 0.82],
    [-38.2, -15.6, 0.95],
    [-38.8, 5.2, 0.88],
    [-40.2, -1.8, 0.84],
  ];
  backCypressSpots.forEach(([cx, cz, sc], i) => {
    if (!isStrictlyOnGreenHill(cx, cz, 0.95)) return;
    const cy = getHillGroundY(cx, cz);
    dummy.position.set(cx, cy + 2.85 * sc, cz);
    dummy.rotation.set(0.02, i * 1.1, -0.02);
    dummy.scale.set(sc * 0.76, sc * 1.12, sc * 0.76);
    dummy.updateMatrix();
    cypressTransforms.push(dummy.matrix.clone());
    cypressColors.push(new THREE.Color(cypPalette[i % cypPalette.length]));
  });

  const backBirchSpots: [number, number, number][] = [
    [-37.5, -13.6, 0.76],
    [-34.6, 6.9, 0.8],
    [-37.8, -0.5, 0.85],
    [-39.4, -12.6, 0.82],
    [-36.2, 11.2, 0.9],
  ];
  backBirchSpots.forEach(([bx, bz, sc], i) => {
    if (isNearTrailCenter(bx, bz, 2.2) || !isStrictlyOnGreenHill(bx, bz, 0.95)) return;
    const by = getHillGroundY(bx, bz);
    const yaw = i * 1.65;
    dummy.position.set(bx, by - 0.14, bz);
    dummy.rotation.set(0.04, yaw, -0.03);
    dummy.scale.set(sc * 0.42, sc * 1.04, sc * 0.42);
    dummy.updateMatrix();
    birchTrunkTransforms.push(dummy.matrix.clone());
    const col = new THREE.Color(birchPalette[i % birchPalette.length]);
    for (let c = 0; c < 4; c++) {
      const ba = yaw + (c / 4) * Math.PI * 2;
      dummy.position.set(bx + Math.cos(ba) * 0.42 * sc, by + (2.7 + c * 0.44) * sc, bz + Math.sin(ba) * 0.42 * sc);
      dummy.rotation.set(0.16 * (c % 2 === 0 ? 1 : -1), ba, 0.12);
      dummy.scale.setScalar(sc * 0.86);
      dummy.updateMatrix();
      birchLeafTransforms.push(dummy.matrix.clone());
      birchLeafColors.push(col.clone().offsetHSL(0, 0, (c - 1.5) * 0.03));
    }
  });

  // Dedicated cypresses, silver birches, wildflowers & grass strictly on the green hill behind the containers & capitainerie!
  const behindContainerCypresses: [number, number, number][] = [
    [-33.6, -22.5, 0.86],
    [-35.8, -26.8, 0.94],
    [-39.2, -21.0, 0.82],
    [-37.4, -30.5, 0.9],
    [-41.5, -27.2, 0.98],
    [-34.2, 15.8, 0.85],
    [-37.0, 19.6, 0.94],
    [-39.8, 23.4, 0.88],
    [-35.6, 26.8, 0.82],
    [-42.2, 17.5, 0.96],
  ];
  behindContainerCypresses.forEach(([cx, cz, sc], i) => {
    if (!isStrictlyOnGreenHill(cx, cz, 0.95)) return;
    const cy = getHillGroundY(cx, cz);
    dummy.position.set(cx, cy + 2.85 * sc, cz);
    dummy.rotation.set(0.02, i * 1.35, -0.02);
    dummy.scale.set(sc * 0.78, sc * 1.16, sc * 0.78);
    dummy.updateMatrix();
    cypressTransforms.push(dummy.matrix.clone());
    cypressColors.push(new THREE.Color(cypPalette[(i + 1) % cypPalette.length]));
  });

  const behindContainerBirches: [number, number, number][] = [
    [-34.8, -19.2, 0.82],
    [-38.6, -24.5, 0.88],
    [-40.8, -31.2, 0.92],
    [-35.5, 14.2, 0.8],
    [-39.4, 20.8, 0.9],
    [-42.6, 25.5, 0.86],
  ];
  behindContainerBirches.forEach(([bx, bz, sc], i) => {
    if (isNearTrailCenter(bx, bz, 2.2) || !isStrictlyOnGreenHill(bx, bz, 0.95)) return;
    const by = getHillGroundY(bx, bz);
    const yaw = i * 1.9 + 0.4;
    dummy.position.set(bx, by - 0.14, bz);
    dummy.rotation.set(0.04, yaw, -0.03);
    dummy.scale.set(sc * 0.42, sc * 1.06, sc * 0.42);
    dummy.updateMatrix();
    birchTrunkTransforms.push(dummy.matrix.clone());
    const col = new THREE.Color(birchPalette[(i + 2) % birchPalette.length]);
    for (let c = 0; c < 4; c++) {
      const ba = yaw + (c / 4) * Math.PI * 2;
      dummy.position.set(bx + Math.cos(ba) * 0.42 * sc, by + (2.7 + c * 0.44) * sc, bz + Math.sin(ba) * 0.42 * sc);
      dummy.rotation.set(0.16 * (c % 2 === 0 ? 1 : -1), ba, 0.12);
      dummy.scale.setScalar(sc * 0.86);
      dummy.updateMatrix();
      birchLeafTransforms.push(dummy.matrix.clone());
      birchLeafColors.push(col.clone().offsetHSL(0, 0, (c - 1.5) * 0.03));
    }
  });

  // Dense flowering meadow & lush grass tufts strictly on the green hill behind the capitainerie & containers (zero on concrete!)
  for (let i = 0; i < 128; i++) {
    const fx = -31.5 - vegRnd(sIdx++) * 16.5;
    const fz = -34.0 + vegRnd(sIdx++) * 64.0;
    if (isNearTrailCenter(fx, fz, 1.35)) continue;
    if (!isStrictlyOnGreenHill(fx, fz, 0.75)) continue;
    if (i % 2 === 0) {
      placeFlowerSpray(fx, fz, 0.72 + vegRnd(sIdx++) * 0.48, i % 4 === 2, i);
    } else {
      const gy = getHillGroundY(fx, fz);
      const sc = 0.72 + vegRnd(sIdx++) * 0.7;
      dummy.position.set(fx, gy - 0.04, fz);
      dummy.rotation.set((vegRnd(sIdx++) - 0.5) * 0.16, vegRnd(sIdx++) * Math.PI * 2, (vegRnd(sIdx++) - 0.5) * 0.16);
      dummy.scale.set(sc * 0.9, sc * (0.85 + vegRnd(sIdx++) * 0.45), sc * 0.9);
      dummy.updateMatrix();
      grassTransforms.push(dummy.matrix.clone());
      grassColors.push(new THREE.Color(grassPalette[i % grassPalette.length]));
    }
  }

  const cypressGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.05, -3.2),
      new THREE.Vector2(0.92, -2.5),
      new THREE.Vector2(1.06, -1.2),
      new THREE.Vector2(0.88, 0.6),
      new THREE.Vector2(0.58, 2.2),
      new THREE.Vector2(0.28, 3.4),
      new THREE.Vector2(0.04, 4.1),
    ],
    12
  );
  const cypressMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 }));
  const birchBarkMat = track(new THREE.MeshStandardMaterial({ color: 0xe5e2d9, roughness: 0.88 }));
  // Crossed arched botanical card geometry pivoted strictly at ground base (y=0) so stems ALWAYS root cleanly!
  const flowerSprayGeo = createCrossedShrubGeo(1.08, 0.92);
  const flowerCardMatA = track(
    new THREE.MeshStandardMaterial({
      map: flowerTexA,
      alphaTest: 0.28,
      side: THREE.DoubleSide,
      roughness: 0.84,
      color: 0xffffff,
    })
  );
  const flowerCardMatB = track(
    new THREE.MeshStandardMaterial({
      map: flowerTexB,
      alphaTest: 0.28,
      side: THREE.DoubleSide,
      roughness: 0.86,
      color: 0xffffff,
    })
  );
  const grassBladeGeo = new THREE.ConeGeometry(0.14, 0.62, 5);
  grassBladeGeo.translate(0, 0.26, 0);
  const grassMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));

  buildInstanced(cypressGeo, cypressMat, cypressTransforms, cypressColors);
  buildInstanced(pineTrunkGeo, birchBarkMat, birchTrunkTransforms);
  buildInstanced(createArchedFoliageCard(2.9, 2.9, 0.4, 3), oakLeafCardMat, birchLeafTransforms, birchLeafColors);
  buildInstanced(flowerSprayGeo, flowerCardMatA, meadowFlowerATransforms, meadowFlowerAColors);
  buildInstanced(flowerSprayGeo, flowerCardMatB, meadowFlowerBTransforms, meadowFlowerBColors);
  buildInstanced(grassBladeGeo, grassMat, grassTransforms, grassColors);

  // ---- ATMOSPHERIC DEPTH: LUSH ROUNDED BILLOWING CUMULUS CLOUDS & SLANTED VOLUMETRIC GOD RAYS ----
  const skyCloudGroup = new THREE.Group();
  // Smooth vertex-colored puff geometry: warm sunlit creamy crown fading softly into cool sky-blue-lavender underside!
  const createCumulusPuffGeo = (): THREE.BufferGeometry => {
    const geo = track(new THREE.SphereGeometry(1, 22, 16));
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pos.count * 3);
    const topCol = new THREE.Color(0xfffaf0);
    const midCol = new THREE.Color(0xeef3fa);
    const botCol = new THREE.Color(0xb9cce2);
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = THREE.MathUtils.clamp((y + 1) * 0.5, 0, 1);
      if (t > 0.52) {
        tmp.copy(midCol).lerp(topCol, (t - 0.52) / 0.48);
      } else {
        tmp.copy(botCol).lerp(midCol, t / 0.52);
      }
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    return geo;
  };
  const cumulusPuffGeo = createCumulusPuffGeo();
  const cloudMat = track(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 1.0,
      metalness: 0.0,
      emissive: 0xdbe6f2,
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.92,
      depthWrite: true,
    })
  );
  const skyClouds: { mesh: THREE.Group; baseX: number; baseY: number; speed: number; phase: number }[] = [];
  for (let ci = 0; ci < 9; ci++) {
    const cGrp = new THREE.Group();
    const cx = -132 + ci * 34;
    const cy = 54 + (ci % 3) * 7.5;
    const cz = -105 + (ci % 3) * 30;
    cGrp.position.set(cx, cy, cz);
    const cScale = 0.85 + (ci % 3) * 0.24;
    // Sculptural rounded multi-lobe cumulus formation: plump central crown domes + fluffy rounded flanking lobes
    const puffSpecs: [number, number, number, number, number, number][] = [
      [0.0, 2.8, 0.0, 7.8, 6.9, 6.6],
      [-5.6, 1.4, 0.6, 6.4, 5.4, 5.6],
      [5.9, 1.2, -0.5, 6.6, 5.2, 5.5],
      [-10.2, -0.4, 0.4, 4.9, 4.1, 4.6],
      [10.6, -0.6, -0.4, 5.1, 4.2, 4.5],
      [-2.8, 4.6, -0.8, 5.5, 4.9, 5.0],
      [3.1, 4.1, 0.7, 5.2, 4.6, 4.8],
      [0.4, 6.0, 0.1, 4.3, 3.8, 4.1],
      [-3.4, -0.8, 2.8, 4.8, 3.8, 4.2],
      [3.6, -0.7, -2.9, 4.9, 3.9, 4.3],
      [-7.4, 0.6, -2.0, 4.4, 3.6, 4.0],
      [7.2, 0.4, 2.2, 4.6, 3.8, 4.2],
    ];
    puffSpecs.forEach(([px, py, pz, sx, sy, sz], pi) => {
      const puff = new THREE.Mesh(cumulusPuffGeo, cloudMat);
      const jitter = 0.94 + Math.sin(ci * 3.1 + pi * 2.3) * 0.08;
      puff.position.set(px * cScale, py * cScale, pz * cScale);
      puff.scale.set(sx * cScale * jitter, sy * cScale * jitter, sz * cScale * jitter);
      cGrp.add(puff);
    });
    skyCloudGroup.add(cGrp);
    skyClouds.push({ mesh: cGrp, baseX: cx, baseY: cy, speed: 1.1 + (ci % 3) * 0.42, phase: ci * 1.3 });
  }
  harbor.add(skyCloudGroup);


  // ---- FLYING CONTAINER CARGO SHIP PULLED BY 6 ANIMATED REINDEER IN THE SKY! ----
  const flyingCargoGroup = new THREE.Group();
  flyingCargoGroup.position.set(-20, 42, -12);
  // Dark navy/oxide cargo hull
  const fcHullMat = track(new THREE.MeshStandardMaterial({ color: 0x16293d, roughness: 0.52, metalness: 0.35 }));
  const fcRedHullMat = track(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.58 }));
  const fcWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42 }));
  const fcWinGlow = track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const fcHull = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 1.55, 13.8)), fcHullMat);
  fcHull.position.set(0, 0.35, -2.0);
  const fcKeel = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 0.58, 13.4)), fcRedHullMat);
  fcKeel.position.set(0, -0.58, -2.0);
  const fcBow = new THREE.Mesh(track(new THREE.ConeGeometry(2.05, 4.4, 16)), fcHullMat);
  fcBow.rotation.x = Math.PI / 2;
  fcBow.scale.set(0.96, 1.0, 0.72);
  fcBow.position.set(0, 0.25, 6.9);
  // White aft bridge superstructure + glowing windows + funnel
  const fcBridge = new THREE.Mesh(track(new THREE.BoxGeometry(3.3, 2.8, 2.4)), fcWhiteMat);
  fcBridge.position.set(0, 2.45, -7.2);
  const fcBridgeWin = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 0.48, 0.08)), fcWinGlow);
  fcBridgeWin.position.set(0, 3.3, -5.98);
  const fcFunnel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.55, 1.6, 14)), fcRedHullMat);
  fcFunnel.position.set(0, 4.3, -7.5);
  flyingCargoGroup.add(fcHull, fcKeel, fcBow, fcBridge, fcBridgeWin, fcFunnel);

  // Colorful stacked shipping containers filling the entire flying cargo deck!
  const fcContColors = [0x0284c7, 0xdc2626, 0x16a34a, 0xea580c, 0xfacc15, 0x475569];
  const fcContGeo = track(new THREE.BoxGeometry(1.06, 0.92, 2.35));
  for (let row = 0; row < 4; row++) {
    for (let col = -1; col <= 1; col++) {
      const tiers = row === 3 ? 2 : 3;
      for (let t = 0; t < tiers; t++) {
        const cm = track(
          new THREE.MeshStandardMaterial({
            color: fcContColors[(row * 5 + col + t + 6) % fcContColors.length],
            roughness: 0.48,
            metalness: 0.22,
          })
        );
        const cont = new THREE.Mesh(fcContGeo, cm);
        cont.position.set(col * 1.14, 1.56 + t * 0.95, -4.2 + row * 2.52);
        flyingCargoGroup.add(cont);
      }
    }
  }
  // Glowing golden magic underside thrust halo & trailing shimmer wake
  const fcGlowMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide })
  );
  const fcTrail = new THREE.Mesh(track(new THREE.PlaneGeometry(3.2, 16)), fcGlowMat);
  fcTrail.rotation.x = Math.PI / 2;
  fcTrail.position.set(0, -0.4, -16.5);
  flyingCargoGroup.add(fcTrail);

  // Team of 6 animated galloping reindeer harnessed in 3 pairs pulling the flying cargo ship!
  const reinFurMat = track(new THREE.MeshStandardMaterial({ color: 0x7c4f2b, roughness: 0.84 }));
  const reinLightMat = track(new THREE.MeshStandardMaterial({ color: 0xd6bfa2, roughness: 0.88 }));
  const reinAntlerMat = track(new THREE.MeshStandardMaterial({ color: 0xc2b29f, roughness: 0.72 }));
  const reinHarnessMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.45, roughness: 0.3 }));
  const rudolphNoseMat = track(new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff1111, emissiveIntensity: 2.2, roughness: 0.2 }));

  const flyingReindeer: { grp: THREE.Group; legs: THREE.Group[]; phase: number; baseY: number }[] = [];
  for (let pair = 0; pair < 3; pair++) {
    const rz = 12.6 + pair * 3.8;
    for (const side of [-1, 1]) {
      const rx = side * 1.42;
      const rGrp = new THREE.Group();
      rGrp.position.set(rx, 0.85, rz);
      const rBody = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.42, 1.15, 8, 14)), reinFurMat);
      rBody.rotation.x = Math.PI / 2;
      const rChest = new THREE.Mesh(track(new THREE.SphereGeometry(0.4, 12, 10)), reinLightMat);
      rChest.position.set(0, -0.05, 0.56);
      const rTail = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 10, 8)), reinLightMat);
      rTail.position.set(0, 0.14, -0.78);
      const rNeck = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.19, 0.58, 6, 10)), reinFurMat);
      rNeck.position.set(0, 0.45, 0.68);
      rNeck.rotation.x = 0.48;
      const rHead = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.17, 0.36, 8, 12)), reinFurMat);
      rHead.rotation.x = Math.PI / 2 - 0.15;
      rHead.position.set(0, 0.82, 0.94);
      // Glowing red Rudolph nose on front-right lead reindeer!
      const isRudolph = pair === 2 && side === 1;
      const rNose = new THREE.Mesh(
        track(new THREE.SphereGeometry(isRudolph ? 0.1 : 0.065, 10, 8)),
        isRudolph ? rudolphNoseMat : santaLeatherMat
      );
      rNose.position.set(0, 0.8, 1.24);
      // Branching antlers!
      for (const aSide of [-1, 1]) {
        const antCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(aSide * 0.1, 0.96, 0.86),
          new THREE.Vector3(aSide * 0.32, 1.32, 0.72),
          new THREE.Vector3(aSide * 0.48, 1.56, 0.96),
        ]);
        const tineCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(aSide * 0.25, 1.22, 0.78),
          new THREE.Vector3(aSide * 0.22, 1.46, 0.98),
        ]);
        rGrp.add(
          new THREE.Mesh(track(new THREE.TubeGeometry(antCurve, 10, 0.032, 6, false)), reinAntlerMat),
          new THREE.Mesh(track(new THREE.TubeGeometry(tineCurve, 6, 0.022, 5, false)), reinAntlerMat)
        );
      }
      // Golden harness saddle ring & bell
      const collar = new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.04, 8, 16)), reinHarnessMat);
      collar.position.set(0, 0.18, 0.56);
      collar.rotation.x = 0.55;
      // 4 articulated galloping legs
      const rLegs: THREE.Group[] = [];
      for (const [lx, lz] of [
        [-0.24, 0.45],
        [0.24, 0.45],
        [-0.24, -0.46],
        [0.24, -0.46],
      ]) {
        const lg = new THREE.Group();
        lg.position.set(lx, -0.18, lz);
        const shaft = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.068, 0.72, 6, 8)), reinFurMat);
        shaft.position.y = -0.36;
        const hoof = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 8)), santaLeatherMat);
        hoof.position.y = -0.76;
        lg.add(shaft, hoof);
        rGrp.add(lg);
        rLegs.push(lg);
      }
      rGrp.add(rBody, rChest, rTail, rNeck, rHead, rNose, collar);
      flyingCargoGroup.add(rGrp);
      flyingReindeer.push({ grp: rGrp, legs: rLegs, phase: pair * 0.9 + (side > 0 ? 0.35 : 0), baseY: 0.85 });
    }
    // Glowing golden harness reins linking the ship bow to every reindeer pair!
    for (const side of [-1, 1]) {
      const startZ = pair === 0 ? 7.8 : 12.6 + (pair - 1) * 3.8 + 0.56;
      const startX = pair === 0 ? side * 0.85 : side * 1.42;
      const reinLine = new THREE.CatmullRomCurve3([
        new THREE.Vector3(startX, pair === 0 ? 0.72 : 1.05, startZ),
        new THREE.Vector3(side * 1.38, 0.65, (startZ + rz + 0.4) * 0.5),
        new THREE.Vector3(side * 1.42, 1.05, rz + 0.48),
      ]);
      flyingCargoGroup.add(
        new THREE.Mesh(track(new THREE.TubeGeometry(reinLine, 12, 0.032, 6, false)), reinHarnessMat)
      );
    }
  }
  harbor.add(flyingCargoGroup);

  // =========================================================================
  // 11. DISTANT BACKGROUND PORT (Rive Droite / Port de Boucau across the estuary!)
  // =========================================================================
  const bgPort = new THREE.Group();
  bgPort.position.set(158, 0, -18);
  const bgQuayMat = track(new THREE.MeshStandardMaterial({ color: 0x6f757b, roughness: 0.88 }));
  const bgConcreteMat = track(new THREE.MeshStandardMaterial({ color: 0x8e959c, roughness: 0.82 }));
  const bgWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xdce2e8, roughness: 0.72 }));
  const bgRoofRedMat = track(new THREE.MeshStandardMaterial({ color: 0x9b3e30, roughness: 0.82 }));
  const bgRoofSlateMat = track(new THREE.MeshStandardMaterial({ color: 0x3b4856, roughness: 0.78 }));
  const bgCraneBlueMat = track(new THREE.MeshStandardMaterial({ color: 0x25537c, roughness: 0.56, metalness: 0.45 }));
  const bgCraneOrangeMat = track(new THREE.MeshStandardMaterial({ color: 0xc25b28, roughness: 0.55, metalness: 0.4 }));
  const bgCargoHullMat = track(new THREE.MeshStandardMaterial({ color: 0x1e2c3a, roughness: 0.65 }));

  // Long textured concrete estuary seawall, coping edge, rubber fenders, bollards & riprap boulders
  const bgQuayWall = new THREE.Mesh(track(new THREE.BoxGeometry(36, 4.6, 228)), bgConcreteMat);
  bgQuayWall.position.set(12, 0.2, 0);
  bgPort.add(bgQuayWall);
  const bgCoping = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.45, 228)), bgConcreteMat);
  bgCoping.position.set(-5.8, 2.55, 0);
  bgPort.add(bgCoping);
  for (let bz = -104; bz <= 104; bz += 14) {
    // Rubber dock fenders & mooring bollards along the quay wall
    const fender = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 2.4, 1.35)), tireMat);
    fender.position.set(-6.35, 0.95, bz);
    const bollard = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.38, 0.9, 10)), darkIronMat);
    bollard.position.set(-5.0, 2.95, bz + 4.5);
    bgPort.add(fender, bollard);
  }
  // Floodlight towers rising behind container rows
  for (const lz of [-84, -36, 12, 62, 98]) {
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.42, 24, 8)), bgConcreteMat);
    pole.position.set(9.5, 14.5, lz);
    const headBar = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 1.0, 4.2)), darkIronMat);
    headBar.position.set(8.8, 26.5, lz);
    bgPort.add(pole, headBar);
  }
  // Textured riprap jetties + breakwater stone armor mounds
  for (const rz of [-112, 112]) {
    const jettyArm = new THREE.Mesh(track(new THREE.BoxGeometry(26, 3.8, 12)), bgConcreteMat);
    jettyArm.position.set(-14, -0.3, rz);
    bgPort.add(jettyArm);
    for (let rk = 0; rk < 8; rk++) {
      const rock = new THREE.Mesh(track(new THREE.DodecahedronGeometry(1.6 + (rk % 3) * 0.6, 0)), bgQuayMat);
      rock.scale.set(1.25, 0.72, 1.1);
      rock.position.set(-24 + rk * 3.1, -0.8, rz + (rz > 0 ? 6.5 : -6.5));
      bgPort.add(rock);
    }
    const beaconTower = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 1.35, 5.2, 12)), bgWhiteMat);
    beaconTower.position.set(-25, 4.0, rz);
    const beacon = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.82, 10, 10)),
      track(new THREE.MeshBasicMaterial({ color: rz > 0 ? 0x22c55e : 0xff3b30 }))
    );
    beacon.position.set(-25, 7.1, rz);
    bgPort.add(beaconTower, beacon);
  }

  // Rolling green hills rising gently behind the distant opposite-bank port
  const bgPineCardGeo = track(createArchedFoliageCard(9.2, 8.8, 0.9, 3));
  const bgPineTrunkGeo = track(new THREE.CylinderGeometry(0.28, 0.55, 6.4, 6));
  const bgPineTrunkMats: THREE.Matrix4[] = [];
  const bgPineCardMats: THREE.Matrix4[] = [];
  const bgPineCardCols: THREE.Color[] = [];
  [
    { x: 52, z: -78, r: 58, h: 24, seed: 7.2 },
    { x: 58, z: 0, r: 64, h: 29, seed: 8.5 },
    { x: 54, z: 82, r: 56, h: 22, seed: 9.1 },
  ].forEach((bc, idx) => {
    const bh = createRollingHill(bc.r, bc.h, bc.seed, idx % 2 === 0 ? hillMat : hillMat2, track);
    bh.position.set(bc.x, -2.0, bc.z);
    bgPort.add(bh);
    // Distant lush alpha-cutout maritime pine clumps crowning the opposite bank ridge
    for (let t = 0; t < 24; t++) {
      const th = vegRnd(600 + idx * 40 + t) * Math.PI * 2;
      const rf = 0.22 + vegRnd(700 + idx * 40 + t) * 0.6;
      const tp = sampleHillPoint(bc, th, rf);
      const sc = 0.78 + vegRnd(800 + idx * 40 + t) * 0.62;
      const yaw = vegRnd(900 + idx * 40 + t) * Math.PI * 2;
      dummy.position.set(tp.x, tp.y + 2.6 * sc, tp.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      bgPineTrunkMats.push(dummy.matrix.clone());

      const tint = new THREE.Color(pineTintPalette[(idx + t) % pineTintPalette.length]);
      // Crossed vertical + horizontal arched alpha-cutout canopy sprays
      dummy.position.set(tp.x, tp.y + 5.8 * sc, tp.z);
      dummy.rotation.set(-Math.PI / 2 + 0.16, yaw, 0.1);
      dummy.scale.set(sc * 1.15, sc * 1.15, sc);
      dummy.updateMatrix();
      bgPineCardMats.push(dummy.matrix.clone());
      bgPineCardCols.push(tint);

      dummy.position.set(tp.x, tp.y + 5.2 * sc, tp.z);
      dummy.rotation.set(0.08, yaw + 0.5, 0);
      dummy.scale.set(sc, sc * 0.72, sc);
      dummy.updateMatrix();
      bgPineCardMats.push(dummy.matrix.clone());
      bgPineCardCols.push(tint.clone().offsetHSL(0, 0, -0.04));
    }
  });
  if (bgPineTrunkMats.length > 0) {
    const bgTrunks = new THREE.InstancedMesh(bgPineTrunkGeo, pineBarkMat, bgPineTrunkMats.length);
    bgPineTrunkMats.forEach((m, i) => bgTrunks.setMatrixAt(i, m));
    bgTrunks.instanceMatrix.needsUpdate = true;
    bgPort.add(bgTrunks);
  }
  if (bgPineCardMats.length > 0) {
    const bgCards = new THREE.InstancedMesh(bgPineCardGeo, pineNeedleCardMat, bgPineCardMats.length);
    bgPineCardMats.forEach((m, i) => {
      bgCards.setMatrixAt(i, m);
      bgCards.setColorAt(i, bgPineCardCols[i]);
    });
    bgCards.instanceMatrix.needsUpdate = true;
    if (bgCards.instanceColor) bgCards.instanceColor.needsUpdate = true;
    bgPort.add(bgCards);
  }

  // 4 realistic X-braced lattice gantry cranes with A-frames, stay cables, operator cabs & suspended spreaders
  [-72, -32, 18, 56].forEach((cz, idx) => {
    const gc = new THREE.Group();
    gc.position.set(2, 2.5, cz);
    const cMat = idx % 2 === 0 ? bgCraneBlueMat : bgCraneOrangeMat;
    for (const lx of [-2.8, 2.8]) {
      for (const lz of [-3.6, 3.6]) {
        const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 23, 0.62)), cMat);
        leg.position.set(lx, 11.5, lz);
        const bogie = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.9, 2.2)), yellowSafetyMat);
        bogie.position.set(lx, 0.45, lz);
        gc.add(leg, bogie);
      }
      // X-truss diagonal bracing
      for (let by = 2.2; by < 20.5; by += 5.4) {
        addStrut(gc, new THREE.Vector3(lx, by, -3.6), new THREE.Vector3(lx, by + 5.4, 3.6), 0.14, cMat, track);
        addStrut(gc, new THREE.Vector3(lx, by + 5.4, -3.6), new THREE.Vector3(lx, by, 3.6), 0.14, cMat, track);
      }
    }
    const crossTop = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 1.5, 8.4)), cMat);
    crossTop.position.set(0, 22.8, 0);
    const winch = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 2.4, 4.4)), bgWhiteMat);
    winch.position.set(1.2, 24.8, 0);
    const boom = new THREE.Mesh(track(new THREE.BoxGeometry(31, 1.1, 1.8)), cMat);
    boom.position.set(-8.2, 22.0, 0);
    const apexPt = new THREE.Vector3(0, 31.2, 0);
    for (const lx of [-2.8, 2.8]) {
      for (const lz of [-2.2, 2.2]) {
        addStrut(gc, new THREE.Vector3(lx, 23.0, lz), apexPt, 0.18, cMat, track);
      }
    }
    addStrut(gc, apexPt, new THREE.Vector3(-21.5, 22.3, 0), 0.1, darkIronMat, track);
    addStrut(gc, apexPt, new THREE.Vector3(6.2, 22.3, 0), 0.1, darkIronMat, track);
    const cab = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 2.0, 2.2)), bgWhiteMat);
    cab.position.set(-4.2, 20.2, 2.1);
    const cabG = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 1.1, 1.6)), carGlassMat);
    cabG.position.set(-4.2, 20.1, 2.2);
    // Suspended trolley & spreader cables
    const trolleyX = -9.5 + (idx % 3) * 3.8;
    const spreader = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.45, 5.8)), yellowSafetyMat);
    spreader.position.set(trolleyX, 14.2, 0);
    for (const cx of [-0.6, 0.6]) {
      addStrut(gc, new THREE.Vector3(trolleyX + cx, 21.6, 0), new THREE.Vector3(trolleyX + cx, 14.4, 0), 0.05, darkIronMat, track);
    }
    gc.add(crossTop, winch, boom, cab, cabG, spreader);
    bgPort.add(gc);
  });

  // Corrugated stacked container yard blocks with real ribbed textures
  const bgContMats = contMats;
  for (let row = 0; row < 12; row++) {
    const cz = -92 + row * 16.5;
    if (Math.abs(cz - 18) < 12) continue;
    const hTiers = 1 + (row % 3);
    for (let t = 0; t < hTiers; t++) {
      for (const ox of [11.8, 15.2]) {
        const box = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 2.55, 11.2)), bgContMats[(row + t + (ox > 13 ? 2 : 0)) % bgContMats.length]);
        box.position.set(ox, 3.8 + t * 2.58, cz);
        bgPort.add(box);
      }
    }
  }

  // Industrial cylindrical white silos (grain/fuel terminal) with gantry walkway bridge & diagonal conveyor tube
  for (let s = 0; s < 5; s++) {
    const sz = -82 + s * 6.8;
    const silo = new THREE.Mesh(track(new THREE.CylinderGeometry(2.9, 2.9, 15.5, 20)), bgWhiteMat);
    silo.position.set(22.5, 10.2, sz);
    const cap = new THREE.Mesh(track(new THREE.ConeGeometry(3.0, 2.2, 20)), bgConcreteMat);
    cap.position.set(22.5, 19.0, sz);
    bgPort.add(silo, cap);
  }
  const siloBridge = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 1.8, 30)), bgConcreteMat);
  siloBridge.position.set(22.5, 19.4, -68.5);
  bgPort.add(siloBridge);
  addStrut(bgPort, new THREE.Vector3(22.5, 18.8, -53.5), new THREE.Vector3(22.0, 9.5, -36.0), 0.72, bgConcreteMat, track);

  // Corrugated port warehouses with pitched slate & terracotta roofs and dark loading bay doors
  [
    { z: 38, len: 34, w: 12, h: 7.5, red: false },
    { z: 76, len: 28, w: 11, h: 6.8, red: true },
    { z: -48, len: 24, w: 10, h: 6.2, red: false },
  ].forEach((wh) => {
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(wh.w, wh.h, wh.len)), bgWhiteMat);
    body.position.set(22, 2.5 + wh.h / 2, wh.z);
    const roof = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.1, wh.w * 0.72, 2.6, 4)),
      wh.red ? bgRoofRedMat : bgRoofSlateMat
    );
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.05, 1, wh.len / wh.w);
    roof.position.set(22, 2.5 + wh.h + 1.2, wh.z);
    for (let dz = -wh.len * 0.34; dz <= wh.len * 0.34; dz += 7.5) {
      const door = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 4.2, 4.0)), darkIronMat);
      door.position.set(22 - wh.w / 2 - 0.1, 4.6, wh.z + dz);
      bgPort.add(door);
    }
    bgPort.add(body, roof);
  });

  // Basque white-and-red coastal town houses climbing the low ridge behind the distant port
  for (let h = 0; h < 18; h++) {
    const hz = -95 + h * 11.2;
    const hx = 34 + (h % 3) * 7.5;
    const hw = 4.6 + (h % 3) * 1.1;
    const hh = 4.2 + (h % 2) * 1.8;
    const house = new THREE.Mesh(track(new THREE.BoxGeometry(hw, hh, 5.4)), bgWhiteMat);
    house.position.set(hx, 3.8 + hh / 2 + (h % 3) * 1.8, hz);
    const hRoof = new THREE.Mesh(track(new THREE.ConeGeometry(hw * 0.85, 2.4, 4)), bgRoofRedMat);
    hRoof.rotation.y = Math.PI / 4;
    hRoof.position.set(hx, 3.8 + hh + 1.1 + (h % 3) * 1.8, hz);
    bgPort.add(house, hRoof);
  }

  // Realistic sculpted moored cargo vessel (curved hull, red boot stripe, tiered bridge w/ windows, radar mast, lifeboats & corrugated containers!)
  const bgShip = new THREE.Group();
  bgShip.position.set(-14.5, -1.2, -52);
  const bgHullShape = new THREE.Shape();
  bgHullShape.moveTo(-36, -4.6);
  bgHullShape.lineTo(18, -5.6);
  bgHullShape.quadraticCurveTo(31, -5.2, 37, 0);
  bgHullShape.quadraticCurveTo(31, 5.2, 18, 5.6);
  bgHullShape.lineTo(-36, 4.6);
  bgHullShape.quadraticCurveTo(-39.5, 0, -36, -4.6);
  const bgHullGeo = track(
    new THREE.ExtrudeGeometry(bgHullShape, {
      depth: 6.6,
      curveSegments: 18,
      bevelEnabled: true,
      bevelThickness: 0.4,
      bevelSize: 0.35,
      bevelSegments: 3,
    })
  );
  bgHullGeo.rotateX(Math.PI / 2);
  bgHullGeo.rotateY(-Math.PI / 2);
  const bgHull = new THREE.Mesh(bgHullGeo, bgCargoHullMat);
  bgHull.position.y = 6.2;
  const bgBootStripe = new THREE.Mesh(
    track(new THREE.BoxGeometry(11.3, 1.5, 62)),
    track(new THREE.MeshStandardMaterial({ color: 0x8b1e1e, roughness: 0.72 }))
  );
  bgBootStripe.position.set(0, 0.35, -3);
  const bgCoaming = new THREE.Mesh(track(new THREE.BoxGeometry(10.0, 0.85, 48)), bgConcreteMat);
  bgCoaming.position.set(0, 6.65, 2.0);
  // Layered white superstructure deckhouse + bridge wings + dark panoramic bridge windows
  const bgDeckT1 = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 5.2, 10.6)), bgWhiteMat);
  bgDeckT1.position.set(0, 8.8, -24.5);
  const bgDeckT2 = new THREE.Mesh(track(new THREE.BoxGeometry(8.8, 3.6, 8.2)), bgWhiteMat);
  bgDeckT2.position.set(0, 13.0, -25.2);
  const bgBridgeWing = new THREE.Mesh(track(new THREE.BoxGeometry(12.2, 2.5, 5.2)), bgWhiteMat);
  bgBridgeWing.position.set(0, 16.0, -24.4);
  const bgBridgeGlass = new THREE.Mesh(track(new THREE.BoxGeometry(11.8, 1.15, 5.45)), carGlassMat);
  bgBridgeGlass.position.set(0, 16.15, -24.3);
  const bgRadarMast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.34, 6.2, 8)), bgWhiteMat);
  bgRadarMast.position.set(0, 20.2, -24.5);
  const bgRadarBar = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.25, 0.45)), bgWhiteMat);
  bgRadarBar.position.set(0, 22.8, -24.5);
  const bgFunnel = new THREE.Mesh(track(new THREE.CylinderGeometry(1.4, 1.75, 5.2, 12)), bgCraneOrangeMat);
  bgFunnel.position.set(0, 16.8, -28.4);
  const bgFunnelCap = new THREE.Mesh(track(new THREE.CylinderGeometry(1.45, 1.45, 1.1, 12)), darkIronMat);
  bgFunnelCap.position.set(0, 19.8, -28.4);
  // Twin bright orange free-fall / side lifeboats
  for (const lx of [-5.3, 5.3]) {
    const boat = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.65, 2.8, 6, 10)), bgCraneOrangeMat);
    boat.rotation.x = Math.PI / 2;
    boat.position.set(lx, 10.6, -24.5);
    bgShip.add(boat);
  }
  // Forward forecastle mast & hawsepipe anchors
  const fwdMast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.3, 7.5, 8)), bgWhiteMat);
  fwdMast.position.set(0, 9.8, 30.2);
  bgShip.add(bgHull, bgBootStripe, bgCoaming, bgDeckT1, bgDeckT2, bgBridgeWing, bgBridgeGlass, bgRadarMast, bgRadarBar, bgFunnel, bgFunnelCap, fwdMast);
  // Multi-tier stacked corrugated containers filling the vessel deck
  for (let row = 0; row < 5; row++) {
    const tiers = row === 2 ? 3 : 2;
    for (let t = 0; t < tiers; t++) {
      for (const ox of [-2.9, 0, 2.9]) {
        const cont = new THREE.Mesh(
          track(new THREE.BoxGeometry(2.6, 2.35, 7.4)),
          bgContMats[(row * 3 + t + (ox > 0 ? 1 : ox < 0 ? 2 : 0)) % bgContMats.length]
        );
        cont.position.set(ox, 8.2 + t * 2.4, -12.5 + row * 8.4);
        bgShip.add(cont);
      }
    }
  }
  bgPort.add(bgShip);

  // Subtle warm twinkling quay lights along the distant port horizon
  const bgLampMat = track(new THREE.MeshBasicMaterial({ color: 0xffdf9e }));
  for (let l = 0; l < 16; l++) {
    const lamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.45, 6, 6)), bgLampMat);
    lamp.position.set(-4.5, 8.4, -98 + l * 13);
    bgPort.add(lamp);
  }
  harbor.add(bgPort);

  const update = (elapsed: number, moored: boolean) => {
    ropesGroup.visible = moored;
    gangway.visible = moored;
    lighthouseBeamGroup.rotation.y = elapsed * 0.78;
    beaconMat.color.setHex(Math.sin(elapsed * 4.2) > 0 ? 0xffa500 : 0x552200);

    // ONE-SHOT CRANE MISHAP: only ONE container falls into the sea & remains floating permanently!
    let trolleyX = -7.2;
    let splashProgress = 0;
    if (elapsed < 4.4) {
      // Gliding out over the water with the badly hooked tilting container
      const t = elapsed / 4.4;
      trolleyX = THREE.MathUtils.lerp(-7.2, 2.8, t);
      fallingContainer.visible = true;
      fallingContainer.position.set(trolleyX, 10.0, 0);
      fallingContainer.rotation.set(0, 0, Math.sin(elapsed * 2.2) * 0.09 + t * 0.14);
      craneCables.forEach((c) => (c.visible = true));
      fallenFoamRing.visible = false;
    } else if (elapsed < 5.55) {
      // Two sling cables snap! The single container tilts wildly and plummets into the sea
      trolleyX = 2.8;
      const ft = (elapsed - 4.4) / 1.15;
      fallingContainer.visible = true;
      fallingContainer.position.set(2.8 + ft * 0.65, 10.0 - ft * ft * 12.15, 0);
      fallingContainer.rotation.set(ft * 0.28, 0, 0.14 + ft * 0.58);
      craneCables[2].visible = false;
      craneCables[3].visible = false;
      fallenFoamRing.visible = false;
    } else {
      // Container stays permanently half-submerged & gently bobbing in the harbor waves!
      const st = elapsed - 5.55;
      splashProgress = THREE.MathUtils.clamp(st / 1.45, 0, 1);
      fallingContainer.visible = true;
      fallingContainer.position.set(
        3.45,
        -2.12 + Math.sin(elapsed * 1.65) * 0.2,
        Math.sin(elapsed * 0.85) * 0.16
      );
      fallingContainer.rotation.set(
        0.18 + Math.sin(elapsed * 1.15) * 0.045,
        0.12,
        0.38 + Math.cos(elapsed * 1.35) * 0.055
      );
      fallenFoamRing.visible = true;
      fallenFoamRing.position.set(3.45, -1.88, Math.sin(elapsed * 0.85) * 0.16);
      const foamPulse = 1 + Math.sin(elapsed * 2.1) * 0.08;
      fallenFoamRing.scale.set(0.62 * foamPulse, 1.28 * foamPulse, 1);
      // Empty trolley retracts once back to the quay and stays parked with 2 snapped cables
      if (elapsed < 7.2) {
        trolleyX = 2.8;
      } else {
        const rt = THREE.MathUtils.clamp((elapsed - 7.2) / 4.2, 0, 1);
        trolleyX = THREE.MathUtils.lerp(2.8, -7.2, rt);
      }
      craneCables[2].visible = false;
      craneCables[3].visible = false;
    }
    hoistedPivot.position.x = trolleyX;
    hoistedPivot.rotation.z = Math.sin(elapsed * 0.95) * 0.028;
    hoistedPivot.rotation.x = Math.cos(elapsed * 0.72) * 0.018;

    // Animated expanding water splash ring & rising spray plumes on the single impact!
    const splashVis = splashProgress > 0 && splashProgress < 1;
    splashRing.visible = splashVis;
    splashMat.opacity = splashVis ? (1 - splashProgress) * 0.88 : 0;
    if (splashVis) {
      const rs = 0.7 + splashProgress * 3.8;
      splashRing.scale.set(rs, rs, 1);
      splashPlumes.forEach((pl, i) => {
        pl.visible = true;
        const a = pl.userData.ang as number;
        const arc = Math.sin(splashProgress * Math.PI);
        pl.position.set(
          3.45 + Math.cos(a) * (1.8 + splashProgress * 3.5),
          -1.8 + arc * (4.6 + (i % 2) * 1.4),
          Math.sin(a) * (2.6 + splashProgress * 4.2)
        );
        const ps = 0.55 + arc * 1.15;
        pl.scale.setScalar(ps);
      });
    } else {
      splashPlumes.forEach((pl) => (pl.visible = false));
    }

    // ---- DIRECTED SPLASH JET + FURIOUS SOAKED SAILOR REACTION NEXT TO DROPPED CONTAINER! ----
    {
      const sinceImpact = elapsed - 5.55;
      const jetT = sinceImpact > 0 && sinceImpact < 1.35 ? sinceImpact / 1.35 : -1;
      sprayJetMat.opacity = jetT >= 0 ? Math.sin(jetT * Math.PI) * 0.92 : 0;
      sprayJetDrops.forEach((drop, si) => {
        if (jetT < 0) {
          drop.visible = false;
          return;
        }
        drop.visible = true;
        const stagger = (si % 6) * 0.07;
        const p = THREE.MathUtils.clamp((jetT - stagger) / 0.72, 0, 1);
        const spreadX = Math.sin(si * 2.1) * 0.95;
        const spreadZ = Math.cos(si * 1.7) * 1.35;
        drop.position.set(
          THREE.MathUtils.lerp(3.45, -7.15, p) + spreadX * p,
          -1.6 + Math.sin(p * Math.PI) * (5.6 + (si % 3) * 0.9) + p * 3.1,
          THREE.MathUtils.lerp(-24.5, -23.0, p) + spreadZ * p
        );
        const sc = 0.65 + Math.sin(p * Math.PI) * 0.95;
        drop.scale.setScalar(sc);
      });

      const isSoaked = elapsed >= 5.95;
      const sTorso = splashedSailor.userData.torso as THREE.Group | undefined;
      const sHead = splashedSailor.userData.head as THREE.Group | undefined;
      const sRa = splashedSailor.userData.rightArm as THREE.Group | undefined;
      const sLa = splashedSailor.userData.leftArm as THREE.Group | undefined;
      const sRf = splashedSailor.userData.rightForearm as THREE.Group | undefined;
      const sLf = splashedSailor.userData.leftForearm as THREE.Group | undefined;
      const sLl = splashedSailor.userData.leftLeg as THREE.Group | undefined;
      const sRl = splashedSailor.userData.rightLeg as THREE.Group | undefined;

      if (!isSoaked) {
        wetPuddle.visible = false;
        splashBubble.visible = false;
        angerPuffs.forEach((pf) => (pf.visible = false));
        sailorDrips.forEach((dr) => (dr.visible = false));
        splashedSailor.position.set(-7.15, 2.0, -23.0);
        splashedSailor.rotation.y = Math.PI * 0.48;
        if (elapsed > 4.4 && sHead && sRa && sLa) {
          // Notices falling container & freezes looking up in disbelief!
          sHead.rotation.x = -0.35;
          sRa.rotation.z = 1.65;
          sLa.rotation.z = -1.65;
        } else if (sTorso && sHead) {
          sTorso.position.y = 0.96 + Math.sin(elapsed * 1.9) * 0.015;
          sHead.rotation.y = Math.sin(elapsed * 0.9) * 0.25;
        }
      } else {
        const rageTime = elapsed - 5.95;
        wetPuddle.visible = true;
        wetPuddleMat.opacity = Math.min(0.45, rageTime * 0.35);
        // Jumps up & down stomping feet furiously facing back & forth toward crane cab!
        const stomp = Math.abs(Math.sin(elapsed * 10.5));
        splashedSailor.position.set(-7.15, 2.0 + stomp * 0.14, -23.0);
        splashedSailor.rotation.y = Math.PI * 0.5 + Math.sin(elapsed * 3.8) * 0.48;
        if (sLl && sRl) {
          sLl.rotation.x = Math.sin(elapsed * 10.5) * 0.35;
          sRl.rotation.x = -Math.sin(elapsed * 10.5) * 0.35;
        }
        if (sTorso) {
          sTorso.position.y = 0.96 + Math.sin(elapsed * 14.0) * 0.025;
          sTorso.rotation.x = 0.14 + Math.sin(elapsed * 9.0) * 0.08;
        }
        if (sHead) {
          sHead.rotation.y = Math.sin(elapsed * 12.5) * 0.42;
          sHead.rotation.x = -0.18 + Math.cos(elapsed * 8.0) * 0.12;
        }
        // Shaking both clenched fists furiously overhead & pointing at crane operator!
        if (sRa && sLa && sRf && sLf) {
          sRa.rotation.x = -2.15 + Math.sin(elapsed * 14.5) * 0.38;
          sLa.rotation.x = -2.0 + Math.cos(elapsed * 13.8) * 0.38;
          sRa.rotation.z = 0.42;
          sLa.rotation.z = -0.42;
          sRf.rotation.x = -0.55;
          sLf.rotation.x = -0.55;
        }
        // Animated red comic anger steam puffs shooting up beside head
        angerSteamMat.opacity = 0.55 + Math.sin(elapsed * 12.0) * 0.25;
        angerPuffs.forEach((pf, ai) => {
          pf.visible = true;
          const pt = ((elapsed * 2.2 + ai * 0.25) % 1);
          const side = ai % 2 === 0 ? -0.34 : 0.34;
          pf.position.set(
            -7.15 + side * (1 + pt * 0.55),
            3.72 + pt * 0.58,
            -23.0 + Math.cos(ai * 2) * 0.18
          );
          pf.scale.setScalar(0.5 + (1 - pt) * 0.65);
        });
        // Water droplets dripping continuously off soaked clothes
        sailorDrips.forEach((dr, di) => {
          dr.visible = rageTime < 14.0;
          const dtP = (elapsed * 1.9 + di * 0.17) % 1;
          dr.position.set(
            -7.15 + Math.sin(di * 2.4) * 0.28,
            3.25 - dtP * 1.25,
            -23.0 + Math.cos(di * 1.9) * 0.24
          );
        });
        // Cycling hilarious furious comic speech bubble!
        const sLine = Math.floor(rageTime / 3.4) % splashAngryLines.length;
        if (sLine !== lastSplashLine) {
          lastSplashLine = sLine;
          drawSpeechBubble(splashBubbleCanvas, 'MARIN TREMPÉ', splashAngryLines[sLine], '#dc2626');
          splashBubbleTex.needsUpdate = true;
        }
        splashBubble.visible = true;
        splashBubble.position.set(-7.15, 4.68 + Math.sin(elapsed * 5.0) * 0.08, -23.0);
      }

      // ---- LAUGHING CRANE OPERATOR inside the panoramic glass cab watching the soaked sailor below! ----
      const opTorso = craneOperator.userData.torso as THREE.Group | undefined;
      const opHead = craneOperator.userData.head as THREE.Group | undefined;
      const opRa = craneOperator.userData.rightArm as THREE.Group | undefined;
      const opLa = craneOperator.userData.leftArm as THREE.Group | undefined;
      if (elapsed < 5.65) {
        craneDriverBubble.visible = false;
        animatePersonNaturalLife(craneOperator, elapsed, { swayAmp: 0.03, swaySpeed: 1.2 });
        if (opHead) opHead.rotation.x = 0.25;
      } else {
        const laughT = elapsed - 5.65;
        const dLine = Math.floor(laughT / 3.2) % driverLaughLines.length;
        if (dLine !== lastDriverLine) {
          lastDriverLine = dLine;
          drawSpeechBubble(craneDriverBubbleCanvas, 'GRUTIER', driverLaughLines[dLine], '#0f766e');
          craneDriverBubbleTex.needsUpdate = true;
        }
        craneDriverBubble.visible = laughT < 24.0;
        craneDriverBubble.position.set(0.3, 2.38 + Math.abs(Math.sin(elapsed * 8.5)) * 0.14, 0);
        // Throws head back, shakes shoulders in belly-laughs & slaps knee / points down!
        if (opTorso) {
          opTorso.rotation.x = -0.18 + Math.sin(elapsed * 13.5) * 0.12;
          opTorso.position.y = 0.96 + Math.abs(Math.sin(elapsed * 13.5)) * 0.035;
        }
        if (opHead) {
          opHead.rotation.x = -0.34 + Math.sin(elapsed * 15.0) * 0.16;
          opHead.rotation.y = Math.sin(elapsed * 4.2) * 0.22;
        }
        if (opRa) {
          opRa.rotation.x = -1.25 + Math.sin(elapsed * 12.0) * 0.22; // Points down at soaked sailor!
          opRa.rotation.z = 0.22;
        }
        if (opLa) {
          opLa.rotation.x = -0.95 + Math.abs(Math.sin(elapsed * 13.5)) * 0.32; // Slapping knee laughing!
        }
      }
    }

    // Gentle coastal wind sway on potted Mediterranean olive trees
    treeCrowns.forEach((crown, idx) => {
      crown.rotation.z = Math.sin(elapsed * 1.15 + idx * 1.4) * 0.03;
      crown.rotation.x = Math.cos(elapsed * 0.85 + idx * 1.1) * 0.02;
    });

    // ---- RICH MULTI-PHASE ANIMATIONS (NO repetitive arm waving!) ----
    // 1) Pontoon worker1 (beside the barrels!): walks along pontoon, crouches to inspect barrels, scans sea!
    {
      const pTorso = worker1.userData.torso as THREE.Group | undefined;
      const pHead = worker1.userData.head as THREE.Group | undefined;
      const pLa = worker1.userData.leftArm as THREE.Group | undefined;
      const pRa = worker1.userData.rightArm as THREE.Group | undefined;
      const pLf = worker1.userData.leftForearm as THREE.Group | undefined;
      const pRf = worker1.userData.rightForearm as THREE.Group | undefined;
      const pLl = worker1.userData.leftLeg as THREE.Group | undefined;
      const pRl = worker1.userData.rightLeg as THREE.Group | undefined;
      const cyc = elapsed % 16.0;
      if (cyc < 5.0) {
        // Strolling steadily toward barrels
        const u = cyc / 5.0;
        worker1.position.set(THREE.MathUtils.lerp(-1.4, 2.2, u), 2.03, 34.4 + Math.sin(u * Math.PI) * 0.8);
        worker1.rotation.y = Math.PI * 0.45;
        const step = Math.sin(elapsed * 5.0) * 0.36;
        if (pLl && pRl) {
          pLl.rotation.x = step;
          pRl.rotation.x = -step;
        }
        if (pLa && pRa) {
          pLa.rotation.x = -step * 0.55;
          pRa.rotation.x = step * 0.55;
        }
        if (pTorso) pTorso.rotation.x = 0.04;
      } else if (cyc < 9.5) {
        // Stops & bends down checking oak barrels
        worker1.position.set(2.2, 2.03, 34.4);
        worker1.rotation.y = Math.PI;
        if (pLl && pRl) {
          pLl.rotation.x = -0.22;
          pRl.rotation.x = -0.18;
        }
        if (pTorso) pTorso.rotation.x = 0.42 + Math.sin(elapsed * 2.1) * 0.06;
        if (pRa && pRf) {
          pRa.rotation.x = -0.75 + Math.sin(elapsed * 2.6) * 0.14;
          pRf.rotation.x = -0.5;
        }
        if (pLa && pLf) {
          pLa.rotation.x = -0.55;
          pLf.rotation.x = -0.45;
        }
        if (pHead) pHead.rotation.y = Math.sin(elapsed * 1.4) * 0.25;
      } else if (cyc < 14.5) {
        // Walks back toward quay side scanning the harbor
        const u = (cyc - 9.5) / 5.0;
        worker1.position.set(THREE.MathUtils.lerp(2.2, -1.4, u), 2.03, 34.4);
        worker1.rotation.y = -Math.PI * 0.45;
        const step = Math.sin(elapsed * 5.0) * 0.36;
        if (pLl && pRl) {
          pLl.rotation.x = step;
          pRl.rotation.x = -step;
        }
        if (pTorso) pTorso.rotation.x = 0.02;
        if (pHead) pHead.rotation.y = Math.sin(elapsed * 1.2) * 0.35;
      } else {
        // Rests hands on hips gazing out at the sea
        worker1.position.set(-1.4, 2.03, 34.4);
        worker1.rotation.y = Math.PI * 0.5;
        if (pLl && pRl) {
          pLl.rotation.x = 0;
          pRl.rotation.x = 0;
        }
        if (pTorso) pTorso.rotation.x = 0;
        if (pLa && pRa) {
          pLa.rotation.z = -0.45;
          pRa.rotation.z = 0.45;
        }
      }
    }

    // 2) Site Foreman / CONDUCTEUR DE TRAVAUX (worker2): paces, writes on clipboard, checks bollards, uses walkie-talkie, shades brow at crane!
    {
      const fTorso = worker2.userData.torso as THREE.Group | undefined;
      const fHead = worker2.userData.head as THREE.Group | undefined;
      const fLa = worker2.userData.leftArm as THREE.Group | undefined;
      const fRa = worker2.userData.rightArm as THREE.Group | undefined;
      const fLf = worker2.userData.leftForearm as THREE.Group | undefined;
      const fRf = worker2.userData.rightForearm as THREE.Group | undefined;
      const fLl = worker2.userData.leftLeg as THREE.Group | undefined;
      const fRl = worker2.userData.rightLeg as THREE.Group | undefined;
      const fCyc = elapsed % 18.0;
      if (fCyc < 4.2) {
        // Pacing briskly along the quay apron checking operations
        const u = fCyc / 4.2;
        worker2.position.set(-7.6 + Math.sin(u * Math.PI) * 0.4, 2.0, THREE.MathUtils.lerp(-5.6, -2.6, u));
        worker2.rotation.y = 0.1;
        const stp = Math.sin(elapsed * 5.8) * 0.4;
        if (fLl && fRl) {
          fLl.rotation.x = stp;
          fRl.rotation.x = -stp;
        }
        if (fLa && fLf) {
          fLa.rotation.x = -0.55;
          fLf.rotation.x = -0.75;
        }
        if (fRa && fRf) {
          fRa.rotation.x = stp * 0.45;
          fRf.rotation.x = -0.2;
        }
        if (fTorso) fTorso.rotation.x = 0.05;
        if (fHead) fHead.rotation.x = 0.05;
      } else if (fCyc < 8.6) {
        // Stops, studies clipboard & scribbles inspection notes with pen/right hand!
        worker2.position.set(-7.6, 2.0, -2.6);
        worker2.rotation.y = Math.PI * 0.35;
        if (fLl && fRl) {
          fLl.rotation.x = -0.05;
          fRl.rotation.x = 0.05;
        }
        if (fTorso) fTorso.rotation.x = 0.18;
        if (fHead) {
          fHead.rotation.x = 0.32;
          fHead.rotation.y = Math.sin(elapsed * 1.4) * 0.1;
        }
        if (fLa && fLf) {
          fLa.rotation.x = -0.82;
          fLf.rotation.x = -0.95;
        }
        if (fRa && fRf) {
          fRa.rotation.x = -0.92 + Math.sin(elapsed * 6.5) * 0.08;
          fRf.rotation.x = -0.88 + Math.cos(elapsed * 5.5) * 0.12;
        }
      } else if (fCyc < 12.6) {
        // Turns toward crane mishap, raises radio to mouth & shakes head!
        worker2.position.set(-7.6, 2.0, -2.6);
        worker2.rotation.y = Math.PI * 0.92;
        if (fTorso) fTorso.rotation.x = -0.04;
        if (fHead) {
          fHead.rotation.x = -0.08;
          fHead.rotation.y = Math.sin(elapsed * 4.5) * 0.24;
        }
        if (fRa && fRf) {
          fRa.rotation.x = -1.25;
          fRf.rotation.x = -1.18;
        }
        if (fLa && fLf) {
          fLa.rotation.x = -0.35;
          fLf.rotation.x = -0.45;
        }
      } else {
        // Walks back toward quay bollard & bends forward inspecting mooring hawser
        const u = (fCyc - 12.6) / 5.4;
        if (u < 0.65) {
          const wt = u / 0.65;
          worker2.position.set(-7.6, 2.0, THREE.MathUtils.lerp(-2.6, -5.6, wt));
          worker2.rotation.y = Math.PI;
          const stp = Math.sin(elapsed * 5.8) * 0.38;
          if (fLl && fRl) {
            fLl.rotation.x = stp;
            fRl.rotation.x = -stp;
          }
          if (fTorso) fTorso.rotation.x = 0.05;
        } else {
          worker2.position.set(-7.6, 2.0, -5.6);
          worker2.rotation.y = Math.PI * 0.62;
          if (fLl && fRl) {
            fLl.rotation.x = -0.15;
            fRl.rotation.x = -0.15;
          }
          if (fTorso) fTorso.rotation.x = 0.38;
          if (fHead) fHead.rotation.y = Math.sin(elapsed * 1.5) * 0.22;
        }
      }
    }

    // 3) Crane Spotter (worker3) & Strolling Sailor (sailorQuay)
    {
      const t = worker3.userData.torso as THREE.Group | undefined;
      const h = worker3.userData.head as THREE.Group | undefined;
      const la = worker3.userData.leftArm as THREE.Group | undefined;
      const ra = worker3.userData.rightArm as THREE.Group | undefined;
      const lf = worker3.userData.leftForearm as THREE.Group | undefined;
      const rf = worker3.userData.rightForearm as THREE.Group | undefined;
      if (t) {
        t.position.y = 0.96 + Math.sin(elapsed * 2.0) * 0.015;
        t.rotation.y = Math.sin(elapsed * 0.6) * 0.16;
      }
      if (h) h.rotation.y = Math.sin(elapsed * 0.9) * 0.28;
      if (elapsed > 5.55 && elapsed < 11.0 && ra && la && rf && lf) {
        // Reacts shocked to container splash!
        ra.rotation.x = -1.65;
        la.rotation.x = -1.45;
        rf.rotation.x = -0.35;
        lf.rotation.x = -0.5;
      } else if (ra && la && rf && lf) {
        // Shades eyes peering toward crane / casually holds clipboard/radio
        ra.rotation.x = -0.45 + Math.sin(elapsed * 1.6) * 0.12;
        rf.rotation.x = -0.82;
        la.rotation.x = -0.25;
        lf.rotation.x = -0.42;
      }
    }
    {
      const ll = sailorQuay.userData.leftLeg as THREE.Group | undefined;
      const rl = sailorQuay.userData.rightLeg as THREE.Group | undefined;
      const la = sailorQuay.userData.leftArm as THREE.Group | undefined;
      const ra = sailorQuay.userData.rightArm as THREE.Group | undefined;
      const lf = sailorQuay.userData.leftForearm as THREE.Group | undefined;
      const rf = sailorQuay.userData.rightForearm as THREE.Group | undefined;
      const pace = Math.sin(elapsed * 0.65);
      sailorQuay.position.z = -11.4 + pace * 1.8;
      sailorQuay.rotation.y = Math.cos(elapsed * 0.65) > 0 ? 0.15 : Math.PI - 0.15;
      const step = Math.sin(elapsed * 4.2) * 0.34;
      if (ll && rl && la && ra && lf && rf) {
        ll.rotation.x = step;
        rl.rotation.x = -step;
        la.rotation.x = -step * 0.6;
        ra.rotation.x = step * 0.6;
        lf.rotation.x = -0.22 - Math.max(0, step) * 0.45;
        rf.rotation.x = -0.22 - Math.max(0, -step) * 0.45;
      }
    }

    // 4) 2 PEOPLE INSIDE THE SHACK (vendor & vendorHelper): wiping counter, checking back shelf, stocking crates, reading clipboard & chatting!
    {
      const vTorso = vendor.userData.torso as THREE.Group | undefined;
      const vRa = vendor.userData.rightArm as THREE.Group | undefined;
      const vRf = vendor.userData.rightForearm as THREE.Group | undefined;
      const vLa = vendor.userData.leftArm as THREE.Group | undefined;
      const vLf = vendor.userData.leftForearm as THREE.Group | undefined;
      const vHead = vendor.userData.head as THREE.Group | undefined;
      const vLl = vendor.userData.leftLeg as THREE.Group | undefined;
      const vRl = vendor.userData.rightLeg as THREE.Group | undefined;
      const vCyc = elapsed % 16.0;
      if (vCyc < 4.5) {
        // Wiping the front serving counter side-to-side with rag!
        const wz = Math.sin(elapsed * 1.35) * 0.58;
        vendor.position.set(0.68, 0.28, -0.55 + wz);
        vendor.rotation.y = Math.PI / 2;
        if (vTorso) {
          vTorso.position.y = 0.96;
          vTorso.rotation.x = 0.28;
        }
        if (vRa && vRf) {
          vRa.rotation.x = -0.95;
          vRa.rotation.z = Math.sin(elapsed * 6.0) * 0.35;
          vRf.rotation.x = -0.45;
        }
        if (vLa && vLf) {
          vLa.rotation.x = -0.68;
          vLf.rotation.x = -0.55;
        }
        if (vHead) {
          vHead.rotation.x = 0.26;
          vHead.rotation.y = Math.sin(elapsed * 2.2) * 0.14;
        }
        if (vLl && vRl) {
          vLl.rotation.x = Math.sin(elapsed * 3.8) * 0.15;
          vRl.rotation.x = -Math.sin(elapsed * 3.8) * 0.15;
        }
      } else if (vCyc < 9.0) {
        // Turns around to back shelf arranging colorful souvenir tins
        vendor.position.set(0.15, 0.28, -0.65);
        vendor.rotation.y = -Math.PI / 2;
        if (vTorso) vTorso.rotation.x = 0.08;
        if (vRa && vRf) {
          vRa.rotation.x = -1.45 + Math.sin(elapsed * 3.0) * 0.18;
          vRf.rotation.x = -0.3;
        }
        if (vLa && vLf) {
          vLa.rotation.x = -0.45;
          vLf.rotation.x = -0.5;
        }
        if (vHead) {
          vHead.rotation.x = -0.18;
          vHead.rotation.y = Math.sin(elapsed * 1.6) * 0.2;
        }
      } else if (vCyc < 13.0) {
        // Turns toward helper chatting, nodding & shrugging naturally!
        vendor.position.set(0.42, 0.28, -0.25);
        vendor.rotation.y = 0.25;
        if (vTorso) {
          vTorso.rotation.x = 0.04;
          vTorso.rotation.z = Math.sin(elapsed * 1.8) * 0.05;
        }
        if (vRa && vRf) {
          vRa.rotation.x = -0.68 + Math.sin(elapsed * 4.2) * 0.16;
          vRf.rotation.x = -0.58;
        }
        if (vLa && vLf) {
          vLa.rotation.x = -0.52 + Math.cos(elapsed * 3.8) * 0.14;
          vLf.rotation.x = -0.62;
        }
        if (vHead) {
          vHead.rotation.x = Math.sin(elapsed * 3.6) * 0.12;
          vHead.rotation.y = Math.sin(elapsed * 2.1) * 0.22;
        }
      } else {
        // Leans slightly over the open window proudly watching passersby & fish sign
        vendor.position.set(0.72, 0.28, -0.45);
        vendor.rotation.y = Math.PI / 2;
        if (vTorso) vTorso.rotation.x = 0.16;
        if (vLa && vLf && vRa && vRf) {
          vLa.rotation.x = -0.62;
          vLf.rotation.x = -0.82;
          vRa.rotation.x = -0.62;
          vRf.rotation.x = -0.82;
        }
        if (vHead) {
          vHead.rotation.x = -0.04;
          vHead.rotation.y = Math.sin(elapsed * 1.2) * 0.34;
        }
      }
    }
    {
      const hTorso = vendorHelper.userData.torso as THREE.Group | undefined;
      const hRa = vendorHelper.userData.rightArm as THREE.Group | undefined;
      const hRf = vendorHelper.userData.rightForearm as THREE.Group | undefined;
      const hLa = vendorHelper.userData.leftArm as THREE.Group | undefined;
      const hLf = vendorHelper.userData.leftForearm as THREE.Group | undefined;
      const hHead = vendorHelper.userData.head as THREE.Group | undefined;
      const hLl = vendorHelper.userData.leftLeg as THREE.Group | undefined;
      const hRl = vendorHelper.userData.rightLeg as THREE.Group | undefined;
      const hCyc = (elapsed + 5.0) % 16.0;
      if (hCyc < 5.0) {
        // Inspecting inventory clipboard & checking shelf items
        vendorHelper.position.set(-0.22, 0.28, 0.95);
        vendorHelper.rotation.y = -Math.PI * 0.6;
        if (hTorso) hTorso.rotation.x = 0.12;
        if (hLa && hLf) {
          hLa.rotation.x = -0.85;
          hLf.rotation.x = -0.92;
        }
        if (hRa && hRf) {
          hRa.rotation.x = -1.1 + Math.sin(elapsed * 3.8) * 0.16;
          hRf.rotation.x = -0.5;
        }
        if (hHead) {
          hHead.rotation.x = 0.26 + Math.sin(elapsed * 1.6) * 0.08;
          hHead.rotation.y = Math.sin(elapsed * 1.3) * 0.25;
        }
      } else if (hCyc < 9.5) {
        // Bends down & moves wooden crate slightly back and forth inside shack!
        const liftPhase = Math.sin(((hCyc - 5.0) / 4.5) * Math.PI);
        vendorHelper.position.set(-0.26, 0.28, THREE.MathUtils.lerp(1.2, 0.45, liftPhase));
        vendorHelper.rotation.y = Math.PI;
        if (hTorso) hTorso.rotation.x = 0.44 * (1 - liftPhase * 0.45);
        if (hLl && hRl) {
          hLl.rotation.x = -0.25 * (1 - liftPhase * 0.4);
          hRl.rotation.x = -0.25 * (1 - liftPhase * 0.4);
        }
        if (hLa && hRa && hLf && hRf) {
          hLa.rotation.x = -0.88;
          hRa.rotation.x = -0.88;
          hLf.rotation.x = -0.4;
          hRf.rotation.x = -0.4;
        }
        helperCrate.position.set(-0.46, 0.44 + liftPhase * 0.32, 1.55 - liftPhase * 0.72);
      } else if (hCyc < 13.0) {
        // Turns toward vendor nodding & chatting cheerfully
        helperCrate.position.set(-0.52, 0.44, 1.55);
        vendorHelper.position.set(0.28, 0.28, 0.85);
        vendorHelper.rotation.y = Math.PI * 0.92;
        if (hTorso) hTorso.rotation.x = 0.04;
        if (hHead) {
          hHead.rotation.x = Math.sin(elapsed * 4.2) * 0.14;
          hHead.rotation.y = Math.sin(elapsed * 1.9) * 0.2;
        }
        if (hRa && hRf) {
          hRa.rotation.x = -0.72 + Math.sin(elapsed * 3.4) * 0.18;
          hRf.rotation.x = -0.62;
        }
      } else {
        // Peeks curiously out open shack window watching the harbor scene
        helperCrate.position.set(-0.52, 0.44, 1.55);
        vendorHelper.position.set(0.62, 0.28, 0.95);
        vendorHelper.rotation.y = Math.PI / 2;
        if (hTorso) hTorso.rotation.x = 0.18;
        if (hHead) {
          hHead.rotation.x = 0.0;
          hHead.rotation.y = Math.sin(elapsed * 1.1) * 0.32;
        }
        if (hLa && hLf && hRa && hRf) {
          hLa.rotation.x = -0.58;
          hLf.rotation.x = -0.72;
          hRa.rotation.x = -0.45;
          hRf.rotation.x = -0.65;
        }
      }
    }

    // ---- ANIMATED SCENE: Truck Driver steps down & argues with Harbor Captain across closed barrier! ----
    const walkDone = elapsed > 4.2;
    if (!walkDone) {
      // 0..1.4s door swings open; 0.8..4.2s driver climbs down & walks right up to closed barrier
      const doorOpen = THREE.MathUtils.clamp(elapsed / 1.1, 0, 1);
      driverDoorPivot.rotation.y = doorOpen * 1.05;
      const walkT = THREE.MathUtils.clamp((elapsed - 0.8) / 3.4, 0, 1);
      const stepY = walkT < 0.2 ? (1 - walkT / 0.2) * 0.65 : 0;
      driver.position.set(
        THREE.MathUtils.lerp(-12.75, -12.5, walkT),
        2.0 + stepY,
        THREE.MathUtils.lerp(6.45, 9.45, walkT)
      );
      driver.rotation.y = 0;
      const stride = Math.sin(elapsed * 8.5) * 0.42;
      (driver.userData.leftLeg as THREE.Group).rotation.x = stride;
      (driver.userData.rightLeg as THREE.Group).rotation.x = -stride;
      (driver.userData.leftArm as THREE.Group).rotation.x = -stride * 0.6;
      (driver.userData.rightArm as THREE.Group).rotation.x = stride * 0.6;
      driverBubble.visible = false;
      capBubble.visible = false;
    } else {
      // Door stays open; both stand face-to-face across the closed barrier arguing animatedly!
      driverDoorPivot.rotation.y = 1.05;
      driver.position.set(-12.5, 2.0, 9.45);
      driver.rotation.y = 0;
      (driver.userData.leftLeg as THREE.Group).rotation.x = -0.04;
      (driver.userData.rightLeg as THREE.Group).rotation.x = 0.04;

      const lineIdx = Math.floor((elapsed - 4.2) / 3.8) % dialogueLines.length;
      const activeLine = dialogueLines[lineIdx];
      if (lineIdx !== lastLineIdx) {
        lastLineIdx = lineIdx;
        if (activeLine.isDriver) {
          drawSpeechBubble(driverBubbleCanvas, activeLine.speaker, activeLine.text, activeLine.accent);
          driverBubbleTex.needsUpdate = true;
        } else {
          drawSpeechBubble(capBubbleCanvas, activeLine.speaker, activeLine.text, activeLine.accent);
          capBubbleTex.needsUpdate = true;
        }
      }
      driverBubble.visible = activeLine.isDriver;
      capBubble.visible = !activeLine.isDriver;
      driverBubble.position.set(-12.5, 4.48 + Math.sin(elapsed * 3.0) * 0.05, 9.45);
      capBubble.position.set(-12.5, 4.48 + Math.cos(elapsed * 2.8) * 0.05, 11.8);

      // Expressive speaker gestures & attentive listening reactions (head tilts, nods, posture shifts!)
      const dTalk = activeLine.isDriver ? 1.0 : 0.0;
      const cTalk = activeLine.isDriver ? 0.0 : 1.0;
      const dTorso = driver.userData.torso as THREE.Group;
      const dHead = driver.userData.head as THREE.Group;
      const cTorso = captain.userData.torso as THREE.Group;
      const cHead = captain.userData.head as THREE.Group;
      if (dTalk > 0.5) {
        (driver.userData.rightArm as THREE.Group).rotation.x = -0.95 + Math.sin(elapsed * 7.2) * 0.42;
        (driver.userData.rightForearm as THREE.Group).rotation.x = -0.55 - Math.abs(Math.cos(elapsed * 7.2)) * 0.35;
        (driver.userData.leftArm as THREE.Group).rotation.x = -0.55 + Math.cos(elapsed * 6.4) * 0.3;
        (driver.userData.leftForearm as THREE.Group).rotation.x = -0.45;
        dTorso.rotation.x = 0.08 + Math.sin(elapsed * 2.2) * 0.025;
        dHead.rotation.y = Math.sin(elapsed * 4.8) * 0.22;
        dHead.rotation.x = Math.cos(elapsed * 3.1) * 0.07;
      } else {
        // Listening skeptically: crossed/low arms, slight head tilt & exasperated shake
        (driver.userData.rightArm as THREE.Group).rotation.x = -0.42;
        (driver.userData.rightForearm as THREE.Group).rotation.x = -0.92;
        (driver.userData.leftArm as THREE.Group).rotation.x = -0.38;
        (driver.userData.leftForearm as THREE.Group).rotation.x = -0.84;
        dTorso.rotation.x = -0.02 + Math.sin(elapsed * 1.5) * 0.015;
        dHead.rotation.y = Math.sin(elapsed * 1.9) * 0.14;
        dHead.rotation.x = 0.06;
      }
      if (cTalk > 0.5) {
        (captain.userData.rightArm as THREE.Group).rotation.x = -0.92 + Math.cos(elapsed * 6.8) * 0.38;
        (captain.userData.rightForearm as THREE.Group).rotation.x = -0.5 - Math.abs(Math.sin(elapsed * 6.8)) * 0.32;
        (captain.userData.leftArm as THREE.Group).rotation.z = -0.18;
        (captain.userData.leftForearm as THREE.Group).rotation.x = -0.42;
        cTorso.rotation.x = 0.07 + Math.sin(elapsed * 2.0) * 0.02;
        cHead.rotation.y = Math.sin(elapsed * 5.0) * 0.24;
        cHead.rotation.x = -0.04;
      } else {
        // Authoritative listening stance: hands on hips, steady gaze, occasional slow nod
        (captain.userData.rightArm as THREE.Group).rotation.x = -0.14;
        (captain.userData.rightForearm as THREE.Group).rotation.x = -0.35;
        (captain.userData.leftArm as THREE.Group).rotation.z = -0.38;
        (captain.userData.leftForearm as THREE.Group).rotation.x = -0.42;
        cTorso.rotation.x = -0.02 + Math.sin(elapsed * 1.3) * 0.015;
        cHead.rotation.y = Math.sin(elapsed * 1.2) * 0.09;
        cHead.rotation.x = Math.sin(elapsed * 2.4) > 0.7 ? 0.1 : 0.0;
      }
    }

    // Capitainerie balcony officer: subtle patrol, estuary scanning & leaning on railing!
    {
      const oTorso = capOfficer.userData.torso as THREE.Group | undefined;
      const oHead = capOfficer.userData.head as THREE.Group | undefined;
      const oLl = capOfficer.userData.leftLeg as THREE.Group | undefined;
      const oRl = capOfficer.userData.rightLeg as THREE.Group | undefined;
      const oCyc = elapsed % 14.0;
      if (oCyc < 6.0) {
        const u = Math.sin((oCyc / 6.0) * Math.PI);
        capOfficer.position.set(1.6, 4.7, 0.5 + (u - 0.5) * 1.4);
        capOfficer.rotation.y = Math.PI / 2 + Math.sin(elapsed * 0.7) * 0.18;
        const st = Math.sin(elapsed * 3.8) * 0.22;
        if (oLl && oRl) {
          oLl.rotation.x = st;
          oRl.rotation.x = -st;
        }
        if (oTorso) oTorso.rotation.x = 0.03;
      } else {
        capOfficer.position.set(1.6, 4.7, 0.5);
        capOfficer.rotation.y = Math.PI / 2;
        if (oLl && oRl) {
          oLl.rotation.x = -0.04;
          oRl.rotation.x = 0.04;
        }
        if (oTorso) oTorso.rotation.x = 0.12 + Math.sin(elapsed * 1.4) * 0.02;
      }
      if (oHead) {
        oHead.rotation.y = Math.sin(elapsed * 0.85) * 0.34;
        oHead.rotation.x = Math.cos(elapsed * 0.65) * 0.07;
      }
    }

    // Live blinking, fatigue lids & secondary ponytail sway across ALL Bayonne harbor characters!
    animatePersonNaturalLife(worker1, elapsed);
    animatePersonNaturalLife(worker2, elapsed);
    animatePersonNaturalLife(worker3, elapsed);
    animatePersonNaturalLife(sailorQuay, elapsed, { tired: true });
    animatePersonNaturalLife(splashedSailor, elapsed);
    animatePersonNaturalLife(driver, elapsed);
    animatePersonNaturalLife(captain, elapsed);
    animatePersonNaturalLife(capOfficer, elapsed);
    animatePersonNaturalLife(vendor, elapsed);
    animatePersonNaturalLife(vendorHelper, elapsed, { swaySpeed: 3.1, swayAmp: 0.16 });

    tug.position.y = -1.1 + Math.sin(elapsed * 1.3) * 0.2;
    tug.rotation.z = Math.sin(elapsed * 1.0) * 0.032;
    tugRadarBar.rotation.y = elapsed * 2.2;
    tugWakeStern.scale.set(0.95 + Math.sin(elapsed * 4.5) * 0.08, 0.92 + Math.cos(elapsed * 3.8) * 0.08, 1);
    trawlerPastenague.position.y = -1.25 + Math.sin(elapsed * 1.15 + 0.8) * 0.24;
    trawlerPastenague.rotation.z = Math.sin(elapsed * 0.85 + 0.4) * 0.042;
    trawlerAlbatros.position.y = -1.35 + Math.sin(elapsed * 1.05 + 2.1) * 0.22;
    trawlerAlbatros.rotation.z = Math.cos(elapsed * 0.9 + 1.2) * 0.038;

    // Animate fishermen aboard both trawlers (breathing, looking out at harbor, counter-swaying with boat roll & blinking!)
    const tSailor1 = trawlerPastenague.userData.sailor as THREE.Group | undefined;
    if (tSailor1) {
      const sT = tSailor1.userData.torso as THREE.Group | undefined;
      const sH = tSailor1.userData.head as THREE.Group | undefined;
      if (sT) sT.rotation.z = -trawlerPastenague.rotation.z * 0.65;
      if (sH) sH.rotation.y = Math.sin(elapsed * 0.72) * 0.36;
      animatePersonNaturalLife(tSailor1, elapsed);
    }
    const tSailor2 = trawlerAlbatros.userData.sailor as THREE.Group | undefined;
    if (tSailor2) {
      const sT = tSailor2.userData.torso as THREE.Group | undefined;
      const sH = tSailor2.userData.head as THREE.Group | undefined;
      if (sT) sT.rotation.z = -trawlerAlbatros.rotation.z * 0.65;
      if (sH) sH.rotation.y = Math.cos(elapsed * 0.64 + 1.1) * 0.38;
      animatePersonNaturalLife(tSailor2, elapsed);
    }

    const ffp = frenchFlagGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < ffp.count; i++) {
      const fx = ffp.getX(i);
      ffp.setZ(i, Math.sin(fx * 2.3 - elapsed * 5.6 + 0.7) * (fx / 3.2) * 0.3);
    }
    ffp.needsUpdate = true;

    const fp = flagGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < fp.count; i++) {
      const fx = fp.getX(i);
      fp.setZ(i, Math.sin(fx * 2.2 - elapsed * 5.2) * (fx / 2.9) * 0.26);
    }
    fp.needsUpdate = true;

    // ---- Spin & pulse the Earth return globe kiosk on the barrels pontoon ----
    earthPortalGlobe.rotation.y = elapsed * 0.52;
    epBrassRing.rotation.z = elapsed * 0.28;
    const epScale = 1 + Math.sin(elapsed * 2.8) * 0.055;
    earthPortalHalo.scale.set(epScale, epScale, 1);

    // ---- Animate realistic seated Santa Claus + steaming mug + speech bubble ----
    lastHarborElapsed = elapsed;
    const talking = elapsed < santaTalkUntil;
    santaBubble.visible = talking;
    sTorsoPivot.scale.y = 1 + Math.sin(elapsed * (talking ? 4.2 : 1.6)) * 0.015;
    sHeadPivot.rotation.y = talking
      ? Math.sin(elapsed * 3.1) * 0.26
      : Math.sin(elapsed * 0.55) * 0.22;
    sHeadPivot.rotation.x = talking
      ? -0.05 + Math.cos(elapsed * 2.8) * 0.08
      : 0.04 + Math.sin(elapsed * 0.8) * 0.04;
    sArmR.rotation.x = talking
      ? -0.22 + Math.sin(elapsed * 3.6) * 0.14
      : Math.sin(elapsed * 0.48) * 0.06;
    mugSteamPuffs.forEach((pf, pi) => {
      const stP = (elapsed * 0.65 + pi * 0.33) % 1;
      pf.position.set(0.03 + Math.sin(elapsed * 2.0 + pi) * 0.018, -0.08 + stP * 0.24, 0.44);
      pf.scale.setScalar(0.55 + stP * 1.1);
    });

    // ---- Drifting rounded cumulus clouds ----
    skyClouds.forEach((cl) => {
      cl.mesh.position.x = ((cl.baseX + elapsed * cl.speed + 155) % 310) - 155;
      cl.mesh.position.y = cl.baseY + Math.sin(elapsed * 0.25 + cl.phase) * 0.9;
    });

    // ---- Flying reindeer-pulled cargo ship soaring in a wide graceful loop above Bayonne harbor! ----
    const fcAngle = elapsed * 0.11 + 0.6;
    const fcRx = 104;
    const fcRz = 86;
    const fcX = -22 + Math.cos(fcAngle) * fcRx;
    const fcZ = -18 + Math.sin(fcAngle) * fcRz;
    const fcNextX = -22 + Math.cos(fcAngle + 0.04) * fcRx;
    const fcNextZ = -18 + Math.sin(fcAngle + 0.04) * fcRz;
    flyingCargoGroup.position.set(fcX, 41 + Math.sin(elapsed * 0.65) * 3.2, fcZ);
    flyingCargoGroup.rotation.y = Math.atan2(fcNextX - fcX, fcNextZ - fcZ);
    flyingCargoGroup.rotation.z = 0.08;
    flyingCargoGroup.rotation.x = Math.cos(elapsed * 0.65) * 0.04;
    fcTrail.scale.set(0.9 + Math.sin(elapsed * 5.0) * 0.12, 1 + Math.cos(elapsed * 4.2) * 0.1, 1);
    flyingReindeer.forEach((rd) => {
      const gallop = elapsed * 6.8 + rd.phase;
      rd.grp.position.y = rd.baseY + Math.sin(gallop) * 0.28;
      rd.grp.rotation.x = Math.cos(gallop) * 0.12;
      rd.legs[0].rotation.x = Math.sin(gallop) * 0.65;
      rd.legs[1].rotation.x = Math.sin(gallop + 0.4) * 0.65;
      rd.legs[2].rotation.x = -Math.sin(gallop + 0.2) * 0.68;
      rd.legs[3].rotation.x = -Math.sin(gallop + 0.6) * 0.68;
    });
  };

  return {
    harbor,
    ropesGroup,
    gangway,
    kioskGroup: kiosk,
    earthPortalGroup,
    santaGroup,
    triggerSantaTalk,
    getHillGroundY,
    update,
  };
}
