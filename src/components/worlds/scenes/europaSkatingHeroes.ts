import * as THREE from 'three';

type TrackFn = <T extends { dispose(): void }>(d: T) => T;

export const RINK_CENTER_X = 0;
export const RINK_CENTER_Z = -20.5;
export const RINK_RADIUS_X = 24.5;
export const RINK_RADIUS_Z = 9.2;
export const RINK_SURFACE_Y = 0.06;

export type EuropaHeroId =
  | 'maip'
  | 'ironman'
  | 'cap'
  | 'thor'
  | 'hulk'
  | 'spidey'
  | 'panther'
  | 'widow'
  | 'hawkeye';

export interface EuropaHeroMeta {
  id: EuropaHeroId;
  name: string;
  emoji: string;
  borderClass: string;
  textClass: string;
  lines: string[];
}

export const EUROPA_HERO_INFO: Record<EuropaHeroId, EuropaHeroMeta> = {
  maip: {
    id: 'maip',
    name: 'Mr IP',
    emoji: '🕵️',
    borderClass: 'border-amber-400/80',
    textClass: 'text-amber-300',
    lines: [
      '« Je survole la banquise pour vérifier qu’aucun paquet TCP ne glisse sur la glace ! »',
      '« Pourquoi je ne patine pas ? Parce que mes bottes sont configurées en DHCP… volant ! »',
      '« Depuis ici, j’aperçois trois boucles de routage et Hulk qui essaie de faire un double axel. »',
      '« Mon chapeau tient même à Mach 2 : c’est un borsalino certifié SSL/TLS ! »',
      '« La tête en bas ? C’est juste pour lire les logs de la banquise dans le bon sens ! »',
    ],
  },
  ironman: {
    id: 'ironman',
    name: 'Iron Man',
    emoji: '🦾',
    borderClass: 'border-red-500/80',
    textClass: 'text-red-300',
    lines: [
      '« J’ai demandé à JARVIS de calculer mon angle de virage. Il a dit : “Monsieur, arrêtez de frimer.” »',
      '« Mes répulseurs à 3 % font d’excellents patins chauffants. C’est bon, je dépose le brevet ! »',
      '« Sur Europe, il fait -160 °C : enfin un endroit où mon serveur ne surchauffe pas ! »',
      '« Tu veux mon mot de passe Active Directory ? Essaie… `IAmIronMan2026!` — ah zut, oublie ! »',
    ],
  },
  cap: {
    id: 'cap',
    name: 'Captain America',
    emoji: '🛡️',
    borderClass: 'border-blue-400/80',
    textClass: 'text-blue-300',
    lines: [
      '« J’ai connu les patinoires de Brooklyn en 1941… mais aucune n’avait Jupiter au plafond ! »',
      '« Un bon bouclier en vibranium, c’est comme une bonne GPO : ça protège tout le domaine ! »',
      '« Je peux faire ce tour de piste toute la journée. Littéralement. »',
      '« Langage, Tony ! Et pas de `sudo` sans autorisation du conseil ! »',
    ],
  },
  thor: {
    id: 'thor',
    name: 'Thor',
    emoji: '⚡',
    borderClass: 'border-sky-400/80',
    textClass: 'text-sky-300',
    lines: [
      '« PAR ODIN ! Ces lames en acier valent presque mon glorieux marteau Mjolnir ! »',
      '« J’ai essayé d’invoquer le Bifrost pour lisser la glace… ça a fait un gros trou ! »',
      '« Un administrateur digne de ce nom pourra soulever mon laptop… ah non, c’est juste un serveur lame ! »',
      '« Cette patinoire d’Europe est délicieuse ! J’en casse ma tasse ! ENCORE ! »',
    ],
  },
  hulk: {
    id: 'hulk',
    name: 'Hulk',
    emoji: '💚',
    borderClass: 'border-emerald-500/80',
    textClass: 'text-emerald-300',
    lines: [
      '« HULK… GLISSER… DOUCEMENT ! Hulk pas casser la glace aujourd’hui ! »',
      '« Hulk adorer patin à glace ! Mieux que réunion Outlook de trois heures ! »',
      '« Si Hulk tombe, c’est pas fissure… c’est juste mise à jour du relief ! »',
      '« Hulk essayer figure artistique… OUPS, les lames ont besoin d’un patch ! »',
    ],
  },
  spidey: {
    id: 'spidey',
    name: 'Spider-Man',
    emoji: '🕷️',
    borderClass: 'border-rose-500/80',
    textClass: 'text-rose-300',
    lines: [
      '« J’allais accrocher une toile… mais y’a aucun gratte-ciel sur Europe ! Du coup, pirouettes ! »',
      '« Mon sens d’araignée me dit que mon mot de passe expire dans… demain matin. »',
      '« Regarde ce triple lutz ! M. Stark va encore me confisquer mes patins… »',
      '« Un grand pouvoir implique… de ne jamais cliquer sur une pièce jointe douteuse ! »',
    ],
  },
  panther: {
    id: 'panther',
    name: 'Black Panther',
    emoji: '🐾',
    borderClass: 'border-purple-400/80',
    textClass: 'text-purple-300',
    lines: [
      '« Le vibranium absorbe les chocs, pas la glissade. Au Wakanda, on appelle ça l’élégance. »',
      '« J’ai demandé à Shuri des patins en vibranium. Elle a doublé le budget ! »',
      '« La meilleure sécurité réseau ? Un silence félin et des privilèges minimaux. »',
      '« Wakanda Forever… et vive le patinage synchronisé ! »',
    ],
  },
  widow: {
    id: 'widow',
    name: 'Black Widow',
    emoji: '🕶️',
    borderClass: 'border-cyan-400/80',
    textClass: 'text-cyan-300',
    lines: [
      '« J’ai appris le patinage artistique sous couverture. Ça aide à esquiver les audits IT. »',
      '« Entre une faille zero-day et une carre mal affûtée, le résultat est le même : on finit au tapis. »',
      '« Ne regarde pas mes pirouettes, surveille plutôt qui a accès au groupe Domain Admins ! »',
      '« C’est fou comme la glace garde les traces… exactement comme les logs Exchange. »',
    ],
  },
  hawkeye: {
    id: 'hawkeye',
    name: 'Hawkeye',
    emoji: '🏹',
    borderClass: 'border-violet-400/80',
    textClass: 'text-violet-300',
    lines: [
      '« Un arc, 12 flèches, 2 patins… et je rate jamais une cible, même en marche arrière ! »',
      '« Tu savais que j’ai aussi une flèche clé USB avec antivirus intégré ? Si, si, promis ! »',
      '« Honnêtement, patiner en surveillant Thor qui agite un marteau, c’est mon vrai sport extrême. »',
      '« Tout le monde a des super-pouvoirs, moi j’ai l’équilibre… enfin presque ! »',
    ],
  },
};

function createRadialShadowTex(track: TrackFn): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(6, 22, 48, 0.56)');
  g.addColorStop(0.55, 'rgba(12, 40, 78, 0.25)');
  g.addColorStop(1, 'rgba(12, 40, 78, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createIceSprayTex(track: TrackFn): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(248, 252, 255, 0.96)');
  g.addColorStop(0.45, 'rgba(186, 230, 253, 0.55)');
  g.addColorStop(1, 'rgba(125, 211, 252, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createEuropaIceRinkTexture(track: TrackFn, maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createRadialGradient(512, 256, 30, 512, 256, 520);
  grad.addColorStop(0, '#5a7288');
  grad.addColorStop(0.45, '#7f95a6');
  grad.addColorStop(0.76, '#b8c3cb');
  grad.addColorStop(0.92, '#dedcd6');
  grad.addColorStop(1, '#edeae4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle reddish-brown Europan hairline fractures visible beneath clear glacial ice
  for (let i = 0; i < 20; i++) {
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(138, 70, 42, 0.22)' : 'rgba(244, 240, 234, 0.24)';
    ctx.lineWidth = i % 3 === 0 ? 1.4 : 1.0 + (i % 2) * 0.6;
    ctx.beginPath();
    let x = ((i * 197) % 920) + 52;
    let y = ((i * 131) % 410) + 51;
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += Math.cos(i * 1.7 + s * 1.1) * (40 + (s % 2) * 35);
      y += Math.sin(i * 2.3 + s * 0.9) * (24 + (s % 3) * 18);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  for (let i = 0; i < 420; i++) {
    const bx = (i * 251 + 37) % 1024;
    const by = (i * 149 + 61) % 512;
    const br = 0.8 + (i % 5) * 0.65;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(244, 242, 238, 0.34)' : 'rgba(162, 180, 194, 0.16)';
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.lineCap = 'round';
  for (let i = 0; i < 64; i++) {
    const rx = 120 + (i % 9) * 44;
    const ry = 48 + (i % 7) * 26;
    const a0 = (i * 1.37) % (Math.PI * 2);
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(255, 255, 255, 0.48)' : 'rgba(235, 236, 234, 0.24)';
    ctx.lineWidth = i % 4 === 0 ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.ellipse(
      512 + Math.sin(i * 2.1) * 110,
      256 + Math.cos(i * 1.6) * 48,
      rx,
      ry,
      Math.sin(i) * 0.35,
      a0,
      a0 + 0.85 + (i % 5) * 0.25
    );
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(240, 236, 230, 0.82)';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.ellipse(512, 256, 488, 232, 0, 0, Math.PI * 2);
  ctx.stroke();

  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createEuropaIceRinkRoughness(track: TrackFn): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(256, 128, 20, 256, 128, 255);
  g.addColorStop(0, '#181818');
  g.addColorStop(0.68, '#2d2d2d');
  g.addColorStop(0.9, '#949494');
  g.addColorStop(1, '#d8d8d8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = 'rgba(220,220,220,0.35)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 42; i++) {
    const a0 = (i * 0.91) % (Math.PI * 2);
    ctx.beginPath();
    ctx.ellipse(
      256 + Math.sin(i * 1.9) * 58,
      128 + Math.cos(i * 1.4) * 26,
      55 + (i % 7) * 22,
      24 + (i % 5) * 14,
      0,
      a0,
      a0 + 0.95
    );
    ctx.stroke();
  }
  return track(new THREE.CanvasTexture(c));
}

function createSpiderWebTex(track: TrackFn): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#cf1b36';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.lineWidth = 3;
  for (let y = 0; y < 256; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 256; x += 28) {
      ctx.lineTo(x, y + (x % 56 === 0 ? 0 : 6));
    }
    ctx.stroke();
  }
  for (let x = 0; x < 256; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createSpiderEmblemTex(track: TrackFn): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = '#0b1120';
  ctx.strokeStyle = '#0b1120';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  // Body
  ctx.beginPath();
  ctx.ellipse(64, 54, 9, 11, 0, 0, Math.PI * 2);
  ctx.ellipse(64, 74, 11, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // 8 angular legs
  const legPairs = [
    [54, 48, 34, 24, 26, 12],
    [52, 54, 24, 40, 16, 26],
    [52, 66, 24, 78, 18, 98],
    [54, 74, 34, 96, 30, 116],
  ];
  legPairs.forEach(([x1, y1, x2, y2, x3, y3]) => {
    [-1, 1].forEach((s) => {
      const mx = (x: number) => (s < 0 ? x : 128 - x);
      ctx.beginPath();
      ctx.moveTo(mx(x1), y1);
      ctx.lineTo(mx(x2), y2);
      ctx.lineTo(mx(x3), y3);
      ctx.stroke();
    });
  });
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPantherWeaveTex(track: TrackFn): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.28)';
  ctx.lineWidth = 1.6;
  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x + 8, y);
      ctx.lineTo(x + 16, y + 8);
      ctx.lineTo(x + 8, y + 16);
      ctx.lineTo(x, y + 8);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(216, 180, 254, 0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(32, 200);
  ctx.lineTo(128, 62);
  ctx.lineTo(224, 200);
  ctx.stroke();
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createIpCrestTex(track: TrackFn): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);
  // Subtle outer bevel glow
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(128, 20);
  ctx.lineTo(234, 86);
  ctx.lineTo(176, 228);
  ctx.lineTo(80, 228);
  ctx.lineTo(22, 86);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 108px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('IP', 128, 134);
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCapChestTex(track: TrackFn): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle tactical scale/fabric weave
  for (let y = 0; y < 170; y += 12) {
    for (let x = 0; x < 256; x += 16) {
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.14)';
      ctx.beginPath();
      ctx.arc(x + ((y / 12) % 2) * 8, y, 7, 0, Math.PI);
      ctx.stroke();
    }
  }
  for (let s = 0; s < 7; s++) {
    ctx.fillStyle = s % 2 === 0 ? '#dc2626' : '#f8fafc';
    ctx.fillRect(s * 36.6, 170, 36.6, 86);
  }
  // Crisp white chest star with dark outline
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 46 : 19;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = 128 + Math.cos(a) * r;
    const py = 92 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWidowEmblemTex(track: TrackFn): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(32, 32, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(18, 12);
  ctx.lineTo(46, 12);
  ctx.lineTo(35, 32);
  ctx.lineTo(46, 52);
  ctx.lineTo(18, 52);
  ctx.lineTo(29, 32);
  ctx.closePath();
  ctx.fill();
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkateLacesTex(track: TrackFn, baseHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 4;
  for (let y = 12; y <= 50; y += 9) {
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(48, y + 4);
    ctx.stroke();
  }
  const tex = track(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface SkatingHeroRig {
  id: EuropaHeroId;
  group: THREE.Group;
  bodyTilt: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  elbowL: THREE.Group;
  elbowR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  kneeL: THREE.Group;
  kneeR: THREE.Group;
  capeSeg1?: THREE.Mesh;
  capeSeg2?: THREE.Mesh;
  capeSeg3?: THREE.Mesh;
  mjolnirArmSpin?: boolean;
  groundOffset: number;
  rx: number;
  rz: number;
  speed: number;
  dir: 1 | -1;
  phaseOffset: number;
  style: 'graceful' | 'speed' | 'twirl' | 'jolly' | 'cool';
  twirlPeriod: number;
  sprayTimer: number;
}

export interface EuropaSkatersController {
  group: THREE.Group;
  hitTargets: THREE.Object3D[];
  update: (dt: number, elapsed: number) => void;
}

export function buildEuropaSkatingHeroes(
  track: TrackFn,
  maxAnisotropy: number
): EuropaSkatersController {
  const root = new THREE.Group();
  const hitTargets: THREE.Object3D[] = [];

  const createHitbox = (
    parent: THREE.Object3D,
    heroId: EuropaHeroId,
    geo: THREE.BufferGeometry,
    offsetY = 1.25
  ) => {
    const info = EUROPA_HERO_INFO[heroId];
    const hitMat = track(
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const hit = new THREE.Mesh(geo, hitMat);
    hit.position.set(0, offsetY, 0);
    hit.userData = {
      targetKind: 'europaHero',
      heroId,
      heroName: info.name,
    };
    parent.add(hit);
    hitTargets.push(hit);
    return hit;
  };

  // Shared anatomical LatheGeometry sculpted muscular torso (waist -> abs -> ribcage -> broad pecs -> trapezius)
  const torsoPts = [
    new THREE.Vector2(0.01, -0.18),
    new THREE.Vector2(0.24, -0.14),
    new THREE.Vector2(0.28, 0.04),
    new THREE.Vector2(0.32, 0.22),
    new THREE.Vector2(0.39, 0.42),
    new THREE.Vector2(0.47, 0.61),
    new THREE.Vector2(0.44, 0.74),
    new THREE.Vector2(0.28, 0.83),
    new THREE.Vector2(0.14, 0.86),
    new THREE.Vector2(0.01, 0.86),
  ];
  const sculptedTorsoGeo = track(new THREE.LatheGeometry(torsoPts, 20));
  sculptedTorsoGeo.scale(1.2, 1, 0.7);

  // Sculpted muscular thigh & calf LatheGeometry
  const thighPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.145, 0.0),
    new THREE.Vector2(0.168, -0.14),
    new THREE.Vector2(0.15, -0.28),
    new THREE.Vector2(0.108, -0.44),
    new THREE.Vector2(0.01, -0.44),
  ];
  const sculptedThighGeo = track(new THREE.LatheGeometry(thighPts, 16));

  const calfPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.108, 0.0),
    new THREE.Vector2(0.132, -0.13),
    new THREE.Vector2(0.114, -0.26),
    new THREE.Vector2(0.076, -0.42),
    new THREE.Vector2(0.01, -0.42),
  ];
  const sculptedCalfGeo = track(new THREE.LatheGeometry(calfPts, 16));

  const skaterHitGeo = track(new THREE.CylinderGeometry(0.95, 0.95, 2.55, 8));
  const flyingHitGeo = track(new THREE.SphereGeometry(2.05, 10, 8));

  // Shared detailed ice skate geometry (chrome blade + toe-pick + aluminum holder + laces)
  const chromeBladeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      metalness: 0.97,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    })
  );
  const holderMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.48, roughness: 0.3 })
  );
  const bladeGeo = track(new THREE.BoxGeometry(0.024, 0.056, 0.48));
  const toePickGeo = track(new THREE.ConeGeometry(0.02, 0.05, 5));
  const holderPostGeo = track(new THREE.BoxGeometry(0.044, 0.068, 0.095));
  const bootUpperGeo = track(new THREE.CylinderGeometry(0.092, 0.08, 0.21, 14));
  const bootFootGeo = track(new THREE.BoxGeometry(0.155, 0.115, 0.34));
  const bootToeGeo = track(new THREE.SphereGeometry(0.08, 12, 10));
  const laceStripGeo = track(new THREE.PlaneGeometry(0.085, 0.19));
  const shadowGeo = track(new THREE.PlaneGeometry(1.65, 1.65));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowTex = createRadialShadowTex(track);
  const shadowMat = track(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.82 })
  );

  // Subtle weathered wear/scuff bump map for lived-in suits, leather & armor
  const wearCv = document.createElement('canvas');
  wearCv.width = 256;
  wearCv.height = 256;
  const wCtx = wearCv.getContext('2d')!;
  wCtx.fillStyle = '#808080';
  wCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const wx = (i * 73 + (i % 13) * 17) % 256;
    const wy = (i * 139 + (i % 11) * 19) % 256;
    const wl = 4 + (i % 14);
    const wa = (i % 17) * 0.37;
    wCtx.strokeStyle = i % 3 === 0 ? 'rgba(210,210,210,0.34)' : 'rgba(42,42,42,0.36)';
    wCtx.lineWidth = 0.8 + (i % 2) * 0.7;
    wCtx.beginPath();
    wCtx.moveTo(wx, wy);
    wCtx.lineTo(wx + Math.cos(wa) * wl, wy + Math.sin(wa) * wl);
    wCtx.stroke();
  }
  const wearBumpTex = track(new THREE.CanvasTexture(wearCv));
  wearBumpTex.wrapS = wearBumpTex.wrapT = THREE.RepeatWrapping;

  // Per-hero natural weathered skin texture with cold-wind flush, pores, stubble & faint scars
  const createWeatheredSkinMat = (
    baseHex: string,
    opts?: { stubble?: boolean; coldFlush?: number; scar?: boolean; weatheredLines?: boolean; freckles?: boolean }
  ) => {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const ctx = cv.getContext('2d')!;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    // Natural skin tone blotches & pore micro-variation
    for (let i = 0; i < 380; i++) {
      const sx = (i * 97 + (i % 13) * 29) % 256;
      const sy = (i * 173 + (i % 17) * 19) % 256;
      const sr = 2 + (i % 6);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130,68,46,0.06)' : 'rgba(255,228,205,0.05)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    if (opts?.coldFlush) {
      const fg = ctx.createRadialGradient(128, 128, 10, 128, 128, 96);
      fg.addColorStop(0, `rgba(188,68,58,${(opts.coldFlush * 0.22).toFixed(3)})`);
      fg.addColorStop(1, 'rgba(188,68,58,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, 256, 256);
    }
    if (opts?.stubble) {
      ctx.fillStyle = 'rgba(42,32,26,0.16)';
      for (let i = 0; i < 520; i++) {
        const bx = (i * 53 + (i % 11) * 13) % 256;
        const by = 148 + ((i * 71) % 108);
        ctx.fillRect(bx, by, 1.5, 2.2);
      }
    }
    if (opts?.freckles) {
      ctx.fillStyle = 'rgba(128,74,46,0.22)';
      for (let i = 0; i < 42; i++) {
        ctx.beginPath();
        ctx.arc(72 + ((i * 37) % 112), 104 + ((i * 29) % 48), 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (opts?.weatheredLines) {
      ctx.strokeStyle = 'rgba(92,54,36,0.2)';
      ctx.lineWidth = 1.2;
      for (let l = 0; l < 4; l++) {
        ctx.beginPath();
        ctx.moveTo(86, 72 + l * 8);
        ctx.quadraticCurveTo(128, 68 + l * 8, 170, 72 + l * 8);
        ctx.stroke();
      }
    }
    if (opts?.scar) {
      ctx.strokeStyle = 'rgba(214,166,154,0.62)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(148, 84);
      ctx.lineTo(164, 128);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(120,56,48,0.42)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(149, 85);
      ctx.lineTo(165, 129);
      ctx.stroke();
    }
    const tex = track(new THREE.CanvasTexture(cv));
    tex.colorSpace = THREE.SRGBColorSpace;
    return track(
      new THREE.MeshStandardMaterial({
        map: tex,
        bumpMap: wearBumpTex,
        bumpScale: 0.008,
        roughness: 0.62,
        metalness: 0.02,
      })
    );
  };

  // Rich PBR Materials (lived-in weathered finish)
  const skinMat = createWeatheredSkinMat('#dfb08c', { coldFlush: 0.72, weatheredLines: true });
  const maipSkinMat = createWeatheredSkinMat('#dcab86', { stubble: true, coldFlush: 0.55, weatheredLines: true, scar: true });
  const capSkinMat = createWeatheredSkinMat('#e3b490', { coldFlush: 0.85, weatheredLines: true });
  const thorSkinMat = createWeatheredSkinMat('#e4b08a', { coldFlush: 1.0, scar: true, weatheredLines: true });
  const widowSkinMat = createWeatheredSkinMat('#ebd0be', { coldFlush: 0.68, freckles: true });
  const hawkeyeSkinMat = createWeatheredSkinMat('#d8a682', { stubble: true, coldFlush: 0.78, weatheredLines: true });
  const leatherDark = track(
    new THREE.MeshStandardMaterial({ color: 0x261b14, bumpMap: wearBumpTex, bumpScale: 0.018, roughness: 0.72, metalness: 0.08 })
  );
  const leatherBrown = track(
    new THREE.MeshStandardMaterial({ color: 0x623b21, bumpMap: wearBumpTex, bumpScale: 0.022, roughness: 0.76, metalness: 0.06 })
  );
  const hairBrown = track(new THREE.MeshStandardMaterial({ color: 0x332014, bumpMap: wearBumpTex, bumpScale: 0.014, roughness: 0.82, metalness: 0.04 }));
  const hairBlonde = track(new THREE.MeshStandardMaterial({ color: 0xe6be54, bumpMap: wearBumpTex, bumpScale: 0.014, roughness: 0.66, metalness: 0.06 }));
  const hairAuburn = track(new THREE.MeshStandardMaterial({ color: 0xa43a1a, bumpMap: wearBumpTex, bumpScale: 0.014, roughness: 0.64, metalness: 0.06 }));
  const eyeWhiteMat = track(new THREE.MeshBasicMaterial({ color: 0xf4f1ec }));
  const eyeIrisBlue = track(new THREE.MeshBasicMaterial({ color: 0x2563eb }));
  const eyeIrisHazel = track(new THREE.MeshBasicMaterial({ color: 0x6d4c2f }));
  const eyeIrisGreen = track(new THREE.MeshBasicMaterial({ color: 0x1e6b52 }));
  const eyePupilMat = track(new THREE.MeshBasicMaterial({ color: 0x090b10 }));
  const eyeGlintMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const scarTintMat = track(new THREE.MeshStandardMaterial({ color: 0xb57c70, roughness: 0.68 }));
  const flushCheekMat = track(new THREE.MeshStandardMaterial({ color: 0xc97468, transparent: true, opacity: 0.34, roughness: 0.7 }));
  const underEyeMat = track(new THREE.MeshStandardMaterial({ color: 0x8f6254, transparent: true, opacity: 0.28, roughness: 0.75 }));
  const smileMat = track(new THREE.MeshBasicMaterial({ color: 0x7c2d12 }));
  const teethWhite = track(new THREE.MeshBasicMaterial({ color: 0xf0ece2 }));
  const arcCyan = track(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.3,
      roughness: 0.12,
    })
  );
  const runeGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x60a5fa,
      emissiveIntensity: 1.7,
      roughness: 0.18,
    })
  );
  const whiteTrim = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.08 }));

  const ironRed = track(
    new THREE.MeshPhysicalMaterial({ color: 0xb41919, metalness: 0.9, roughness: 0.16, clearcoat: 0.95, clearcoatRoughness: 0.1 })
  );
  const ironGold = track(
    new THREE.MeshPhysicalMaterial({ color: 0xf0bc11, metalness: 0.93, roughness: 0.18, clearcoat: 0.9, clearcoatRoughness: 0.12 })
  );
  const capChestTex = createCapChestTex(track);
  capChestTex.anisotropy = maxAnisotropy;
  const capSuitMat = track(new THREE.MeshStandardMaterial({ map: capChestTex, roughness: 0.54, metalness: 0.08 }));
  const capNavyMat = track(new THREE.MeshStandardMaterial({ color: 0x1d3b7d, roughness: 0.56, metalness: 0.08 }));
  const capRedMat = track(new THREE.MeshStandardMaterial({ color: 0xd02020, roughness: 0.34, metalness: 0.46 }));
  const capSilverMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.86 }));
  const thorArmorMat = track(new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.72, roughness: 0.32 }));
  const thorSteelMat = track(new THREE.MeshStandardMaterial({ color: 0xd8dee6, metalness: 0.92, roughness: 0.2 }));
  const capeRedMat = track(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.62, side: THREE.DoubleSide }));
  const hulkSkinMat = track(new THREE.MeshStandardMaterial({ color: 0x1d8e3e, roughness: 0.46, metalness: 0.05 }));
  const hulkShortsMat = track(new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.84 }));
  const spideyWebTex = createSpiderWebTex(track);
  spideyWebTex.anisotropy = maxAnisotropy;
  const spideyRedMat = track(new THREE.MeshStandardMaterial({ map: spideyWebTex, roughness: 0.4, metalness: 0.14 }));
  const spideyBlueMat = track(new THREE.MeshStandardMaterial({ color: 0x1842a8, roughness: 0.46, metalness: 0.08 }));
  const spideyEmblemTex = createSpiderEmblemTex(track);
  const pantherWeaveTex = createPantherWeaveTex(track);
  pantherWeaveTex.anisotropy = maxAnisotropy;
  const pantherMat = track(
    new THREE.MeshPhysicalMaterial({ map: pantherWeaveTex, metalness: 0.66, roughness: 0.24, clearcoat: 0.65 })
  );
  const pantherGlowMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd8b4fe, emissive: 0xa855f7, emissiveIntensity: 1.4, roughness: 0.18 })
  );
  const widowMat = track(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.38, metalness: 0.42 }));
  const widowEmblemTex = createWidowEmblemTex(track);
  const hawkeyePurple = track(new THREE.MeshStandardMaterial({ color: 0x5b21b6, roughness: 0.52, metalness: 0.14 }));
  const maipBlue = track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.36, metalness: 0.16 }));
  const maipGold = track(
    new THREE.MeshPhysicalMaterial({ color: 0xfacc15, metalness: 0.88, roughness: 0.2, clearcoat: 0.7 })
  );
  const ipCrestTex = createIpCrestTex(track);
  ipCrestTex.anisotropy = maxAnisotropy;
  const whiteLaceMat = track(new THREE.MeshBasicMaterial({ map: createSkateLacesTex(track, '#f1f5f9'), transparent: false }));
  const darkLaceMat = track(new THREE.MeshBasicMaterial({ map: createSkateLacesTex(track, '#1e293b'), transparent: false }));

  // Flowing multi-segment curved cape helper
  const makeCape = (parent: THREE.Object3D, width = 1.08, segH = 0.52) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.74, -0.28);
    const g1 = track(new THREE.PlaneGeometry(width, segH, 8, 3));
    const g2 = track(new THREE.PlaneGeometry(width * 1.12, segH * 1.05, 8, 3));
    const g3 = track(new THREE.PlaneGeometry(width * 1.24, segH * 1.08, 8, 3));
    // Gentle billowing arch across width
    [g1, g2, g3].forEach((g) => {
      const p = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const vx = p.getX(i);
        p.setZ(i, -Math.pow(Math.abs(vx), 1.6) * 0.14);
      }
      g.computeVertexNormals();
    });
    const s1 = new THREE.Mesh(g1, capeRedMat);
    s1.position.set(0, -segH * 0.44, -0.05);
    s1.rotation.x = 0.22;
    const s2 = new THREE.Mesh(g2, capeRedMat);
    s2.position.set(0, -segH * 0.84, -0.08);
    s2.rotation.x = 0.16;
    const s3 = new THREE.Mesh(g3, capeRedMat);
    s3.position.set(0, -segH * 0.86, -0.06);
    s3.rotation.x = 0.14;
    s1.add(s2);
    s2.add(s3);
    pivot.add(s1);
    parent.add(pivot);
    return { s1, s2, s3 };
  };

  interface FaceProfile {
    browMat?: THREE.Material;
    irisMat?: THREE.Material;
    browAsym?: number;
    jawWidth?: number;
    jawAsym?: number;
    cheekProm?: number;
    mouthAsym?: number;
    scarSide?: -1 | 1;
    tiredEyes?: boolean;
    coldFlush?: boolean;
    noseWidth?: number;
    stubblePatch?: boolean;
  }

  // Sculpted anatomically natural, asymmetric, weathered head helper
  const buildHead = (
    baseMat: THREE.Material,
    withFaceFeatures: boolean,
    eyeGlowMat?: THREE.Material,
    smileStyle: 'warm' | 'big' | 'none' = 'warm',
    fp?: FaceProfile
  ) => {
    const hg = new THREE.Group();
    hg.position.set(0, 0.88, 0);
    // Natural neck with subtle sternocleidomastoid taper
    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.104, 0.132, 0.2, 16)), baseMat);
    neck.position.set(0, 0.06, -0.008);
    // Cranium slightly longer & asymmetric (never a sterile sphere!)
    const cranium = new THREE.Mesh(track(new THREE.SphereGeometry(0.222, 22, 18)), baseMat);
    cranium.scale.set(0.91 + (fp?.jawAsym ?? 0) * 0.03, 1.04, 0.99);
    cranium.position.set((fp?.jawAsym ?? 0) * 0.008, 0.28, -0.004);
    const jW = fp?.jawWidth ?? 1.0;
    const jaw = new THREE.Mesh(track(new THREE.CylinderGeometry(0.156 * jW, 0.104 * jW, 0.195, 16)), baseMat);
    jaw.scale.set(0.98, 1, 0.95);
    jaw.position.set((fp?.jawAsym ?? 0) * 0.01, 0.176, 0.046);
    jaw.rotation.z = (fp?.jawAsym ?? 0) * 0.035;
    hg.add(neck, cranium, jaw);

    if (withFaceFeatures) {
      // Sculpted cheekbones & subtle chin mass for realistic human facial planes
      const cProm = fp?.cheekProm ?? 1.0;
      [-1, 1].forEach((s) => {
        const cheek = new THREE.Mesh(track(new THREE.SphereGeometry(0.056 * cProm, 10, 8)), baseMat);
        cheek.scale.set(1.15, 0.72, 0.85);
        cheek.position.set(s * 0.118, 0.228, 0.152 + (s === 1 ? (fp?.jawAsym ?? 0) * 0.006 : 0));
        hg.add(cheek);
        if (fp?.coldFlush) {
          const blush = new THREE.Mesh(track(new THREE.SphereGeometry(0.044, 8, 6)), flushCheekMat);
          blush.scale.set(1.1, 0.65, 0.45);
          blush.position.set(s * 0.115, 0.225, 0.188);
          hg.add(blush);
        }
      });
      const chinMass = new THREE.Mesh(track(new THREE.SphereGeometry(0.052, 10, 8)), baseMat);
      chinMass.scale.set(1.18, 0.72, 0.85);
      chinMass.position.set((fp?.jawAsym ?? 0) * 0.012, 0.118, 0.156);
      hg.add(chinMass);

      // Multi-part sculpted nose (bridge, rounded tip & subtle nostril wings)
      const nw = fp?.noseWidth ?? 1.0;
      const nBridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.036 * nw, 0.088, 0.052)), baseMat);
      nBridge.position.set(0, 0.258, 0.212);
      nBridge.rotation.x = -0.22;
      nBridge.rotation.z = (fp?.jawAsym ?? 0) * 0.08;
      const nTip = new THREE.Mesh(track(new THREE.SphereGeometry(0.029 * nw, 10, 8)), baseMat);
      nTip.scale.set(1.15, 0.88, 1.08);
      nTip.position.set((fp?.jawAsym ?? 0) * 0.005, 0.22, 0.238);
      hg.add(nBridge, nTip);
      [-1, 1].forEach((s) => {
        const wing = new THREE.Mesh(track(new THREE.SphereGeometry(0.017 * nw, 8, 6)), baseMat);
        wing.position.set(s * 0.024 * nw, 0.212, 0.222);
        hg.add(wing);
      });

      const browMat = fp?.browMat ?? hairBrown;
      const irisMat = fp?.irisMat ?? eyeIrisBlue;
      [-1, 1].forEach((s) => {
        // Sculpted outer ear with natural height asymmetry
        const ear = new THREE.Mesh(track(new THREE.SphereGeometry(0.04, 10, 8)), baseMat);
        ear.scale.set(0.42, 1.05, 0.72);
        ear.position.set(s * 0.204, 0.258 + s * 0.004, -0.012);
        // Subtle asymmetric weathered brow ridge & hair arc
        const bLift = s === 1 ? (fp?.browAsym ?? 0) * 0.014 : 0;
        const brow = new THREE.Mesh(track(new THREE.BoxGeometry(0.076, 0.018, 0.028)), browMat);
        brow.position.set(s * 0.072, 0.308 + bLift, 0.198);
        brow.rotation.z = s * 0.07 + (s === 1 ? (fp?.browAsym ?? 0) * 0.16 : -(fp?.browAsym ?? 0) * 0.05);
        // Recessed realistic multi-layer eye: sclera + iris + dark pupil + specular catchlight
        const ew = new THREE.Mesh(track(new THREE.SphereGeometry(0.028, 12, 10)), eyeWhiteMat);
        ew.scale.set(1.06, 0.88, 0.86);
        ew.position.set(s * 0.072, 0.272, 0.195);
        const iris = new THREE.Mesh(track(new THREE.SphereGeometry(0.016, 10, 8)), irisMat);
        iris.position.set(s * 0.072, 0.272, 0.214);
        const pupil = new THREE.Mesh(track(new THREE.SphereGeometry(0.009, 8, 6)), eyePupilMat);
        pupil.position.set(s * 0.072, 0.272, 0.223);
        const glint = new THREE.Mesh(track(new THREE.SphereGeometry(0.004, 6, 5)), eyeGlintMat);
        glint.position.set(s * 0.072 + 0.006, 0.278, 0.227);
        hg.add(ear, brow, ew, iris, pupil, glint);
        if (fp?.tiredEyes) {
          const bag = new THREE.Mesh(track(new THREE.SphereGeometry(0.028, 8, 6)), underEyeMat);
          bag.scale.set(1.25, 0.35, 0.55);
          bag.position.set(s * 0.072, 0.249, 0.205);
          hg.add(bag);
        }
      });

      // Subtle sculpted battle scar mark on cheek/brow when specified
      if (fp?.scarSide) {
        const scar = new THREE.Mesh(track(new THREE.BoxGeometry(0.011, 0.088, 0.01)), scarTintMat);
        scar.position.set(fp.scarSide * 0.092, 0.272, 0.204);
        scar.rotation.z = fp.scarSide * 0.28;
        hg.add(scar);
      }

      if (smileStyle === 'warm') {
        const smile = new THREE.Mesh(track(new THREE.TorusGeometry(0.044, 0.009, 6, 14, Math.PI)), smileMat);
        smile.rotation.x = Math.PI;
        smile.rotation.z = fp?.mouthAsym ?? 0.07;
        smile.position.set((fp?.mouthAsym ?? 0.07) * 0.04, 0.184, 0.2);
        hg.add(smile);
      } else if (smileStyle === 'big') {
        const grin = new THREE.Mesh(track(new THREE.BoxGeometry(0.112, 0.032, 0.024)), teethWhite);
        grin.rotation.z = fp?.mouthAsym ?? -0.05;
        grin.position.set(0, 0.174, 0.204);
        hg.add(grin);
      }
    } else if (eyeGlowMat) {
      [-1, 1].forEach((s) => {
        const slit = new THREE.Mesh(track(new THREE.BoxGeometry(0.072, 0.024, 0.022)), eyeGlowMat);
        slit.position.set(s * 0.072, 0.286, 0.212);
        slit.rotation.z = s * 0.14;
        hg.add(slit);
      });
    }
    return hg;
  };

  // Sculpted articulated superhero base rig (with natural anatomical asymmetry & worn gear!)
  const buildHeroBase = (
    torsoMat: THREE.Material,
    armMat: THREE.Material,
    legMat: THREE.Material,
    bootMat: THREE.Material,
    headMat: THREE.Material,
    scale: number,
    opts?: {
      withFaceFeatures?: boolean;
      eyeGlowMat?: THREE.Material;
      bulk?: number;
      withSkates?: boolean;
      figureToePick?: boolean;
      skateBladeMat?: THREE.Material;
      laceMat?: THREE.Material;
      gloveMat?: THREE.Material;
      kneePadMat?: THREE.Material;
      smileStyle?: 'warm' | 'big' | 'none';
      noShadow?: boolean;
      faceProfile?: FaceProfile;
      asymSeed?: number;
    }
  ) => {
    const bulk = opts?.bulk ?? 1;
    const asym = opts?.asymSeed ?? 0.6;
    const withSkates = opts?.withSkates !== false;
    const g = new THREE.Group();
    g.scale.setScalar(scale);

    if (!opts?.noShadow) {
      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.position.y = 0.02;
      g.add(shadow);
    }

    const bodyTilt = new THREE.Group();
    g.add(bodyTilt);

    const pelvis = new THREE.Mesh(track(new THREE.CylinderGeometry(0.285 * bulk, 0.25 * bulk, 0.23, 20)), legMat);
    pelvis.scale.set(1.16, 1, 0.78);
    pelvis.position.y = 1.02;
    bodyTilt.add(pelvis);

    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 1.1;
    // Slight natural shoulder tilt reflecting dominant-arm stance & lifestyle wear
    torsoGroup.rotation.z = (asym - 0.5) * 0.032;
    const torso = new THREE.Mesh(sculptedTorsoGeo, torsoMat);
    torso.scale.set(bulk, 1, bulk * 0.96);
    torso.castShadow = true;
    torsoGroup.add(torso);

    // Subtle sculpted pectoral & clavicle definition with organic left/right asymmetry
    const pecGeo = track(new THREE.SphereGeometry(0.175 * bulk, 14, 12));
    pecGeo.scale(1.1, 0.7, 0.44);
    [-1, 1].forEach((s) => {
      const pec = new THREE.Mesh(pecGeo, torsoMat);
      const pAsym = s === 1 ? 1 + (asym - 0.5) * 0.08 : 1 - (asym - 0.5) * 0.06;
      pec.scale.setScalar(pAsym);
      pec.position.set(s * 0.158 * bulk, 0.558 + s * (asym - 0.5) * 0.008, 0.23 * bulk);
      torsoGroup.add(pec);
    });

    const headGroup = buildHead(
      headMat,
      Boolean(opts?.withFaceFeatures),
      opts?.eyeGlowMat,
      opts?.smileStyle ?? 'warm',
      opts?.faceProfile
    );
    torsoGroup.add(headGroup);
    bodyTilt.add(torsoGroup);

    const gloveM = opts?.gloveMat ?? armMat;
    const makeArm = (side: -1 | 1) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.58 * bulk, 0.66, 0);
      const deltoid = new THREE.Mesh(track(new THREE.SphereGeometry(0.155 * bulk, 14, 12)), torsoMat);
      const upper = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.095 * bulk, 0.25, 6, 12)), armMat);
      upper.position.y = -0.19;
      const elbow = new THREE.Group();
      elbow.position.y = -0.35;
      const forearm = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.08 * bulk, 0.25, 6, 12)), armMat);
      forearm.position.y = -0.16;
      const cuff = new THREE.Mesh(track(new THREE.CylinderGeometry(0.088 * bulk, 0.082 * bulk, 0.075, 12)), gloveM);
      cuff.position.y = -0.24;
      const hand = new THREE.Mesh(track(new THREE.SphereGeometry(0.082 * bulk, 10, 8)), gloveM);
      hand.position.set(0, -0.325, 0.02);
      const thumb = new THREE.Mesh(track(new THREE.SphereGeometry(0.03 * bulk, 6, 6)), gloveM);
      thumb.position.set(-side * 0.06 * bulk, -0.3, 0.06);
      elbow.add(forearm, cuff, hand, thumb);
      shoulder.add(deltoid, upper, elbow);
      torsoGroup.add(shoulder);
      return { shoulder, elbow, hand };
    };

    const makeLeg = (side: -1 | 1) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.195 * bulk, 0.96, 0);
      const thigh = new THREE.Mesh(sculptedThighGeo, legMat);
      thigh.scale.set(bulk, 1, bulk);
      thigh.castShadow = true;
      const knee = new THREE.Group();
      knee.position.y = -0.43;
      const kneePad = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.112 * bulk, 10, 8)),
        opts?.kneePadMat ?? bootMat
      );
      kneePad.scale.set(0.95, 0.92, 0.65);
      kneePad.position.set(0, -0.02, 0.08 * bulk);
      const calf = new THREE.Mesh(sculptedCalfGeo, legMat);
      calf.scale.set(bulk, 1, bulk);
      calf.castShadow = true;

      if (withSkates) {
        const skate = new THREE.Group();
        skate.position.set(0, -0.41, 0);
        const cuff = new THREE.Mesh(bootUpperGeo, bootMat);
        cuff.position.set(0, 0.072, 0);
        const bootBody = new THREE.Mesh(bootFootGeo, bootMat);
        bootBody.position.set(0, -0.02, 0.065);
        const toeCap = new THREE.Mesh(bootToeGeo, bootMat);
        toeCap.scale.set(0.96, 0.7, 1.08);
        toeCap.position.set(0, -0.028, 0.215);
        const lace = new THREE.Mesh(laceStripGeo, opts?.laceMat ?? whiteLaceMat);
        lace.position.set(0, 0.055, 0.105);
        lace.rotation.x = -0.35;
        const holderF = new THREE.Mesh(holderPostGeo, holderMat);
        holderF.position.set(0, -0.076, 0.145);
        const holderB = new THREE.Mesh(holderPostGeo, holderMat);
        holderB.position.set(0, -0.076, -0.045);
        const blade = new THREE.Mesh(bladeGeo, opts?.skateBladeMat ?? chromeBladeMat);
        blade.position.set(0, -0.116, 0.065);
        skate.add(cuff, bootBody, toeCap, lace, holderF, holderB, blade);
        if (opts?.figureToePick) {
          const pick = new THREE.Mesh(toePickGeo, opts?.skateBladeMat ?? chromeBladeMat);
          pick.rotation.x = Math.PI * 0.52;
          pick.position.set(0, -0.105, 0.31);
          skate.add(pick);
        }
        knee.add(calf, kneePad, skate);
      } else {
        // Classic heroic flying boot (no skates!)
        const boot = new THREE.Group();
        boot.position.set(0, -0.36, 0);
        const shin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11 * bulk, 0.088 * bulk, 0.28, 12)), bootMat);
        shin.position.set(0, 0.05, 0);
        const bootTrim = new THREE.Mesh(track(new THREE.TorusGeometry(0.108 * bulk, 0.018, 8, 14)), maipGold);
        bootTrim.rotation.x = Math.PI / 2;
        bootTrim.position.set(0, 0.18, 0);
        const foot = new THREE.Mesh(bootFootGeo, bootMat);
        foot.position.set(0, -0.06, 0.06);
        const toe = new THREE.Mesh(bootToeGeo, bootMat);
        toe.scale.set(0.95, 0.72, 1.05);
        toe.position.set(0, -0.065, 0.21);
        boot.add(shin, bootTrim, foot, toe);
        knee.add(calf, kneePad, boot);
      }

      hip.add(thigh, knee);
      bodyTilt.add(hip);
      return { hip, knee };
    };

    const aL = makeArm(-1);
    const aR = makeArm(1);
    const lL = makeLeg(-1);
    const lR = makeLeg(1);

    return {
      group: g,
      bodyTilt,
      torsoGroup,
      headGroup,
      armL: aL.shoulder,
      armR: aR.shoulder,
      elbowL: aL.elbow,
      elbowR: aR.elbow,
      legL: lL.hip,
      legR: lR.hip,
      kneeL: lL.knee,
      kneeR: lR.knee,
      handL: aL.hand,
      handR: aR.hand,
      groundOffset: 0.025 * scale,
    };
  };

  // =========================================================================
  // 1) MR IP — BACK IN THE AIR, FLYING HEROICALLY ACROSS EUROPA'S SKY!
  // =========================================================================
  const maipRig = buildHeroBase(maipBlue, maipBlue, maipBlue, capeRedMat, maipSkinMat, 1.35, {
    withFaceFeatures: true,
    withSkates: false,
    gloveMat: capeRedMat,
    kneePadMat: maipBlue,
    smileStyle: 'warm',
    noShadow: true,
    asymSeed: 0.72,
    faceProfile: {
      browMat: hairBrown,
      irisMat: eyeIrisHazel,
      browAsym: 0.85,
      jawAsym: 0.35,
      mouthAsym: 0.12,
      tiredEyes: true,
      coldFlush: true,
      scarSide: 1,
    },
  });
  const maipTrunks = new THREE.Mesh(track(new THREE.CylinderGeometry(0.325, 0.285, 0.26, 18)), capeRedMat);
  maipTrunks.scale.set(1.18, 1, 0.82);
  maipTrunks.position.y = 1.02;
  const maipBelt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.335, 0.335, 0.085, 18)), maipGold);
  maipBelt.scale.set(1.18, 1, 0.84);
  maipBelt.position.y = 1.135;
  const maipBuckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.13, 0.065)), maipGold);
  maipBuckle.position.set(0, 1.135, 0.28);
  const maipCrest = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.46, 0.46)),
    track(new THREE.MeshBasicMaterial({ map: ipCrestTex, transparent: true }))
  );
  maipCrest.position.set(0, 0.47, 0.35);
  const maipCollar = new THREE.Mesh(track(new THREE.TorusGeometry(0.21, 0.024, 8, 18)), capeRedMat);
  maipCollar.rotation.x = Math.PI / 2;
  maipCollar.position.set(0, 0.81, 0.02);
  maipRig.torsoGroup.add(maipCrest, maipCollar);
  maipRig.bodyTilt.add(maipTrunks, maipBelt, maipBuckle);
  // Iconic brown detective fedora & dark hair
  const maipHair = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.23, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairBrown
  );
  maipHair.position.set(0, 0.3, -0.04);
  maipHair.rotation.x = -0.35;
  const maipBrim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.43, 0.45, 0.032, 22)), leatherBrown);
  maipBrim.scale.set(0.96, 1, 1.1);
  maipBrim.position.set(0, 0.43, 0.02);
  const maipCrown = new THREE.Mesh(track(new THREE.CylinderGeometry(0.21, 0.265, 0.22, 18)), leatherBrown);
  maipCrown.position.set(0, 0.54, 0);
  const maipRibbon = new THREE.Mesh(track(new THREE.CylinderGeometry(0.26, 0.268, 0.048, 18)), leatherDark);
  maipRibbon.position.set(0, 0.47, 0);
  maipRig.headGroup.add(maipHair, maipBrim, maipCrown, maipRibbon);
  const maipCape = makeCape(maipRig.torsoGroup, 1.24, 0.62);

  // Classic superhero horizontal flying pose (Superman-style fist forward!)
  maipRig.bodyTilt.rotation.x = Math.PI * 0.44;
  maipRig.headGroup.rotation.x = -0.82; // eyes looking proudly forward across the sky!
  maipRig.armR.rotation.set(-2.95, 0, 0.14);
  maipRig.elbowR.rotation.x = -0.1;
  maipRig.armL.rotation.set(0.28, 0, -0.26);
  maipRig.elbowL.rotation.x = -0.25;
  maipRig.legL.rotation.set(0.18, 0, -0.08);
  maipRig.legR.rotation.set(0.06, 0, 0.08);
  maipRig.kneeL.rotation.x = 0.08;
  maipRig.kneeR.rotation.x = 0.22;

  // Faint golden supersonic air-trail slipstream behind Mr IP's cape/boots
  const maipTrailCount = 24;
  const maipTrailPos = new Float32Array(maipTrailCount * 3);
  const maipTrailAge = new Float32Array(maipTrailCount);
  for (let i = 0; i < maipTrailCount; i++) {
    maipTrailPos[i * 3 + 1] = -30;
    maipTrailAge[i] = 99;
  }
  const maipTrailGeo = track(new THREE.BufferGeometry());
  maipTrailGeo.setAttribute('position', new THREE.BufferAttribute(maipTrailPos, 3));
  const sprayTex = createIceSprayTex(track);
  const maipTrailPoints = new THREE.Points(
    maipTrailGeo,
    track(
      new THREE.PointsMaterial({
        size: 0.72,
        map: sprayTex,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
        color: 0xfef08a,
      })
    )
  );
  maipTrailPoints.frustumCulled = false;
  root.add(maipTrailPoints);

  createHitbox(maipRig.group, 'maip', flyingHitGeo, 0.9);
  root.add(maipRig.group);

  // =========================================================================
  // 2) ALL 8 AVENGERS — UPGRADED REALISTIC SKATERS ON THE FROZEN LAKE!
  // =========================================================================
  const heroDefs: Array<{
    id: Exclude<EuropaHeroId, 'maip'>;
    rx: number;
    rz: number;
    speed: number;
    dir: 1 | -1;
    phaseOffset: number;
    style: SkatingHeroRig['style'];
    twirlPeriod: number;
  }> = [
    { id: 'ironman', rx: 22.8, rz: 7.8, speed: 0.31, dir: 1, phaseOffset: 0.5, style: 'speed', twirlPeriod: 20 },
    { id: 'cap', rx: 16.5, rz: 5.8, speed: 0.24, dir: -1, phaseOffset: 1.5, style: 'graceful', twirlPeriod: 18 },
    { id: 'thor', rx: 20.6, rz: 7.0, speed: 0.22, dir: 1, phaseOffset: 2.5, style: 'jolly', twirlPeriod: 22 },
    { id: 'hulk', rx: 13.0, rz: 4.8, speed: 0.19, dir: -1, phaseOffset: 3.5, style: 'jolly', twirlPeriod: 26 },
    { id: 'spidey', rx: 18.2, rz: 6.7, speed: 0.34, dir: 1, phaseOffset: 4.4, style: 'twirl', twirlPeriod: 9.0 },
    { id: 'panther', rx: 23.0, rz: 6.1, speed: 0.29, dir: -1, phaseOffset: 5.1, style: 'cool', twirlPeriod: 17 },
    { id: 'widow', rx: 10.2, rz: 4.2, speed: 0.32, dir: 1, phaseOffset: 5.9, style: 'twirl', twirlPeriod: 8.2 },
    { id: 'hawkeye', rx: 15.0, rz: 7.5, speed: 0.23, dir: -1, phaseOffset: 0.9, style: 'graceful', twirlPeriod: 21 },
  ];

  const skaters: SkatingHeroRig[] = heroDefs.map((def) => {
    let capeSeg1: THREE.Mesh | undefined;
    let capeSeg2: THREE.Mesh | undefined;
    let capeSeg3: THREE.Mesh | undefined;
    let mjolnirArmSpin = false;
    let rig: ReturnType<typeof buildHeroBase>;

    if (def.id === 'ironman') {
      rig = buildHeroBase(ironRed, ironGold, ironRed, ironRed, ironRed, 1.05, {
        eyeGlowMat: arcCyan,
        gloveMat: ironRed,
        kneePadMat: ironGold,
        laceMat: darkLaceMat,
      });
      // Angular sculpted Mark 85 gold faceplate + chin vent + glowing triangular-ring Arc Reactor
      const faceplate = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.165, 0.128, 0.27, 14, 1, false, -0.95, 1.9)),
        ironGold
      );
      faceplate.position.set(0, 0.24, 0.09);
      const browCrest = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.13, 0.08)), ironGold);
      browCrest.position.set(0, 0.39, 0.17);
      const arcHousing = new THREE.Mesh(track(new THREE.TorusGeometry(0.105, 0.022, 8, 18)), ironGold);
      arcHousing.position.set(0, 0.47, 0.325);
      const arcCore = new THREE.Mesh(track(new THREE.CylinderGeometry(0.092, 0.085, 0.055, 6)), arcCyan);
      arcCore.rotation.x = Math.PI / 2;
      arcCore.position.set(0, 0.47, 0.315);
      // Gold ab armor bands
      [0.24, 0.12, 0.0].forEach((by, idx) => {
        const band = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.3 - idx * 0.015, 0.28 - idx * 0.015, 0.052, 16)),
          ironGold
        );
        band.scale.set(1.16, 1, 0.72);
        band.position.y = by;
        rig.torsoGroup.add(band);
      });
      [-1, 1].forEach((s) => {
        const pauldron = new THREE.Mesh(track(new THREE.SphereGeometry(0.195, 12, 10)), ironGold);
        pauldron.position.set(s * 0.58, 0.69, 0);
        rig.torsoGroup.add(pauldron);
      });
      // Glowing cyan palm repulsor discs!
      [rig.elbowL, rig.elbowR].forEach((el) => {
        const rep = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.048, 0.025, 10)), arcCyan);
        rep.rotation.x = Math.PI / 2;
        rep.position.set(0, -0.34, 0.085);
        el.add(rep);
      });
      rig.headGroup.add(faceplate, browCrest);
      rig.torsoGroup.add(arcHousing, arcCore);
    } else if (def.id === 'cap') {
      rig = buildHeroBase(capSuitMat, capNavyMat, capNavyMat, leatherBrown, capSkinMat, 1.04, {
        withFaceFeatures: true,
        gloveMat: leatherBrown,
        kneePadMat: leatherBrown,
        laceMat: whiteLaceMat,
        smileStyle: 'warm',
        asymSeed: 0.28,
        faceProfile: {
          browMat: hairBrown,
          irisMat: eyeIrisBlue,
          jawWidth: 1.08,
          jawAsym: -0.25,
          browAsym: -0.45,
          mouthAsym: -0.06,
          coldFlush: true,
        },
      });
      const helmetCap = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.232, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58)),
        capNavyMat
      );
      helmetCap.position.y = 0.29;
      const chin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.158, 0.112, 0.145, 14)), capSkinMat);
      chin.position.set(0, 0.17, 0.056);
      // Forehead silver "A" crest + side helmet wings
      const aBadge = new THREE.Mesh(track(new THREE.ConeGeometry(0.045, 0.078, 3)), capSilverMat);
      aBadge.position.set(0, 0.385, 0.215);
      [-1, 1].forEach((s) => {
        const wing = new THREE.Mesh(track(new THREE.BoxGeometry(0.018, 0.07, 0.12)), whiteTrim);
        wing.position.set(s * 0.228, 0.36, -0.02);
        wing.rotation.x = 0.35;
        rig.headGroup.add(wing);
        // Tactical chest harness straps
        const strap = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.85, 0.032)), leatherBrown);
        strap.position.set(s * 0.21, 0.42, 0.28);
        strap.rotation.z = s * 0.2;
        rig.torsoGroup.add(strap);
      });
      const uBelt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.32, 0.085, 16)), leatherBrown);
      uBelt.scale.set(1.18, 1, 0.82);
      uBelt.position.y = 1.09;
      // Layered Vibranium Shield with recessed concentric rings & raised silver star
      const shield = new THREE.Group();
      shield.position.set(-0.15, -0.18, 0.09);
      shield.rotation.y = -Math.PI / 2;
      [
        [0.45, capRedMat, 0.042],
        [0.34, whiteTrim, 0.05],
        [0.23, capRedMat, 0.058],
        [0.125, capNavyMat, 0.068],
      ].forEach(([rad, mat, depth]) => {
        const ring = new THREE.Mesh(
          track(new THREE.CylinderGeometry(rad as number, rad as number, depth as number, 28)),
          mat as THREE.Material
        );
        ring.rotation.x = Math.PI / 2;
        shield.add(ring);
      });
      const star = new THREE.Mesh(track(new THREE.CylinderGeometry(0.088, 0.088, 0.022, 5)), capSilverMat);
      star.rotation.x = Math.PI / 2;
      star.position.z = 0.04;
      shield.add(star);
      rig.elbowL.add(shield);
      rig.headGroup.add(helmetCap, chin, aBadge);
      rig.bodyTilt.add(uBelt);
    } else if (def.id === 'thor') {
      rig = buildHeroBase(thorArmorMat, thorSkinMat, thorArmorMat, leatherDark, thorSkinMat, 1.09, {
        withFaceFeatures: true,
        bulk: 1.09,
        gloveMat: leatherDark,
        kneePadMat: thorSteelMat,
        smileStyle: 'big',
        asymSeed: 0.85,
        faceProfile: {
          browMat: hairBlonde,
          irisMat: eyeIrisBlue,
          jawWidth: 1.12,
          jawAsym: 0.3,
          browAsym: 0.9,
          noseWidth: 1.08,
          mouthAsym: 0.09,
          scarSide: 1,
          coldFlush: true,
        },
      });
      // Asgardian silver chest armor discs + criss-cross straps
      [-1, 1].forEach((s) => {
        [0.54, 0.35, 0.16].forEach((dy) => {
          const disc = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.072, 0.032, 14)), thorSteelMat);
          disc.rotation.x = Math.PI / 2;
          disc.position.set(s * 0.19, dy, 0.32);
          rig.torsoGroup.add(disc);
        });
        const clasp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.085, 0.038, 12)), thorSteelMat);
        clasp.rotation.x = Math.PI / 2;
        clasp.position.set(s * 0.29, 0.72, 0.2);
        rig.torsoGroup.add(clasp);
        const pauldron = new THREE.Mesh(track(new THREE.SphereGeometry(0.17, 12, 10)), thorSteelMat);
        pauldron.position.set(s * 0.62, 0.71, 0);
        rig.torsoGroup.add(pauldron);
      });
      const mane = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.26, 0.4, 14)), hairBlonde);
      mane.position.set(0, 0.2, -0.09);
      const topHair = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.23, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)),
        hairBlonde
      );
      topHair.position.set(0, 0.31, -0.01);
      const beard = new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.115, 0.14, 12)), hairBlonde);
      beard.position.set(0, 0.13, 0.082);
      rig.headGroup.add(mane, topHair, beard);
      // Upgraded Mjolnir with glowing rune strips
      const mjolnir = new THREE.Group();
      mjolnir.position.set(0, -0.34, 0.085);
      mjolnir.rotation.x = Math.PI / 2;
      const mHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.2, 0.21)), thorSteelMat);
      const mRune = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, 0.025, 0.025)), runeGlowMat);
      mRune.position.set(0, 0, 0.105);
      const mHandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.034, 0.4, 10)), leatherBrown);
      mHandle.position.y = -0.25;
      const mPommel = new THREE.Mesh(track(new THREE.SphereGeometry(0.044, 8, 8)), thorSteelMat);
      mPommel.position.y = -0.46;
      mjolnir.add(mHead, mRune, mHandle, mPommel);
      rig.elbowR.add(mjolnir);
      mjolnirArmSpin = true;
      const cp = makeCape(rig.torsoGroup, 1.16, 0.6);
      capeSeg1 = cp.s1;
      capeSeg2 = cp.s2;
      capeSeg3 = cp.s3;
    } else if (def.id === 'hulk') {
      rig = buildHeroBase(hulkSkinMat, hulkSkinMat, hulkShortsMat, hulkSkinMat, hulkSkinMat, 1.32, {
        withFaceFeatures: true,
        bulk: 1.32,
        gloveMat: hulkSkinMat,
        kneePadMat: hulkSkinMat,
        laceMat: darkLaceMat,
        smileStyle: 'big',
        asymSeed: 0.18,
        faceProfile: {
          browMat: hairBrown,
          irisMat: eyeIrisGreen,
          jawWidth: 1.24,
          jawAsym: -0.42,
          browAsym: -0.85,
          cheekProm: 1.16,
          noseWidth: 1.28,
          mouthAsym: -0.1,
          tiredEyes: true,
        },
      });
      // Massive trapezius mounds + shaggy dark hair locks
      [-1, 1].forEach((s) => {
        const trap = new THREE.Mesh(track(new THREE.SphereGeometry(0.26, 12, 10)), hulkSkinMat);
        trap.scale.set(1.2, 0.85, 0.9);
        trap.position.set(s * 0.28, 0.8, -0.02);
        rig.torsoGroup.add(trap);
      });
      const hHair = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)),
        hairBrown
      );
      hHair.position.set(0, 0.315, -0.02);
      // Tattered purple shorts hem flaps
      for (let f = 0; f < 6; f++) {
        const ang = (f / 6) * Math.PI * 2;
        const flap = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.22, 4)), hulkShortsMat);
        flap.rotation.x = Math.PI;
        flap.position.set(Math.cos(ang) * 0.36, 0.88, Math.sin(ang) * 0.28);
        rig.bodyTilt.add(flap);
      }
      rig.headGroup.add(hHair);
    } else if (def.id === 'spidey') {
      rig = buildHeroBase(spideyRedMat, spideyRedMat, spideyBlueMat, spideyRedMat, spideyRedMat, 0.97, {
        figureToePick: true,
        gloveMat: spideyRedMat,
        kneePadMat: spideyBlueMat,
        laceMat: whiteLaceMat,
      });
      // Sharp black chest spider emblem + blue side panels
      const emblem = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.32, 0.32)),
        track(new THREE.MeshBasicMaterial({ map: spideyEmblemTex, transparent: true }))
      );
      emblem.position.set(0, 0.48, 0.35);
      rig.torsoGroup.add(emblem);
      [-1, 1].forEach((s) => {
        const sidePanel = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.65, 0.28)), spideyBlueMat);
        sidePanel.position.set(s * 0.38, 0.3, 0);
        rig.torsoGroup.add(sidePanel);
        // Expressive tapered white lenses with black rim
        const rim = new THREE.Mesh(track(new THREE.BoxGeometry(0.118, 0.088, 0.022)), leatherDark);
        rim.position.set(s * 0.075, 0.285, 0.206);
        rim.rotation.z = s * 0.28;
        const lens = new THREE.Mesh(track(new THREE.BoxGeometry(0.092, 0.06, 0.026)), whiteTrim);
        lens.position.set(s * 0.075, 0.285, 0.21);
        lens.rotation.z = s * 0.28;
        rig.headGroup.add(rim, lens);
      });
    } else if (def.id === 'panther') {
      rig = buildHeroBase(pantherMat, pantherMat, pantherMat, pantherMat, pantherMat, 1.03, {
        eyeGlowMat: whiteTrim,
        gloveMat: pantherMat,
        kneePadMat: pantherGlowMat,
        laceMat: darkLaceMat,
      });
      const necklace = new THREE.Mesh(track(new THREE.TorusGeometry(0.23, 0.026, 8, 20)), thorSteelMat);
      necklace.rotation.x = Math.PI / 2;
      necklace.position.set(0, 0.72, 0.04);
      // Multiple silver vibranium tooth claws around collar!
      for (let t = -3; t <= 3; t++) {
        const tooth = new THREE.Mesh(track(new THREE.ConeGeometry(0.018, 0.075, 6)), capSilverMat);
        const ta = t * 0.28;
        tooth.rotation.x = Math.PI * 0.65;
        tooth.position.set(Math.sin(ta) * 0.24, 0.69, Math.cos(ta) * 0.25);
        rig.torsoGroup.add(tooth);
      }
      const glowVein = new THREE.Mesh(track(new THREE.TorusGeometry(0.29, 0.014, 6, 18)), pantherGlowMat);
      glowVein.rotation.x = Math.PI / 2;
      glowVein.position.set(0, 0.48, 0.02);
      [-1, 1].forEach((s) => {
        const ear = new THREE.Mesh(track(new THREE.ConeGeometry(0.045, 0.13, 6)), pantherMat);
        ear.position.set(s * 0.145, 0.49, -0.02);
        ear.rotation.z = -s * 0.22;
        rig.headGroup.add(ear);
        // Subtle purple forearm kinetic lines
        const band = new THREE.Mesh(track(new THREE.TorusGeometry(0.088, 0.012, 6, 12)), pantherGlowMat);
        band.rotation.x = Math.PI / 2;
        band.position.y = -0.18;
        (s < 0 ? rig.elbowL : rig.elbowR).add(band);
      });
      rig.torsoGroup.add(necklace, glowVein);
    } else if (def.id === 'widow') {
      rig = buildHeroBase(widowMat, widowMat, widowMat, whiteTrim, widowSkinMat, 0.95, {
        withFaceFeatures: true,
        bulk: 0.86,
        figureToePick: true,
        gloveMat: widowMat,
        kneePadMat: widowMat,
        laceMat: whiteLaceMat,
        smileStyle: 'warm',
        asymSeed: 0.42,
        faceProfile: {
          browMat: hairAuburn,
          irisMat: eyeIrisGreen,
          jawWidth: 0.9,
          jawAsym: 0.18,
          browAsym: 0.65,
          cheekProm: 1.14,
          noseWidth: 0.86,
          mouthAsym: 0.11,
          coldFlush: true,
        },
      });
      const hairBack = new THREE.Mesh(track(new THREE.CylinderGeometry(0.21, 0.26, 0.34, 14)), hairAuburn);
      hairBack.position.set(0, 0.22, -0.08);
      const hairTop = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.228, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)),
        hairAuburn
      );
      hairTop.position.set(0, 0.31, -0.01);
      const belt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.295, 0.295, 0.065, 16)), ironGold);
      belt.scale.set(1.12, 1, 0.78);
      belt.position.y = 1.09;
      const wBuckle = new THREE.Mesh(
        track(new THREE.CircleGeometry(0.075, 16)),
        track(new THREE.MeshBasicMaterial({ map: widowEmblemTex }))
      );
      wBuckle.position.set(0, 1.09, 0.24);
      [rig.elbowL, rig.elbowR].forEach((el) => {
        const bite = new THREE.Mesh(track(new THREE.CylinderGeometry(0.082, 0.082, 0.072, 12)), arcCyan);
        bite.position.y = -0.25;
        el.add(bite);
      });
      // Twin tactical batons holstered on back
      [-1, 1].forEach((s) => {
        const baton = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 8)), thorSteelMat);
        baton.position.set(s * 0.12, 0.48, -0.28);
        baton.rotation.z = s * 0.35;
        rig.torsoGroup.add(baton);
      });
      rig.headGroup.add(hairBack, hairTop);
      rig.bodyTilt.add(belt, wBuckle);
    } else {
      rig = buildHeroBase(hawkeyePurple, hawkeyeSkinMat, leatherDark, leatherDark, hawkeyeSkinMat, 1.01, {
        withFaceFeatures: true,
        gloveMat: leatherDark,
        kneePadMat: hawkeyePurple,
        laceMat: darkLaceMat,
        smileStyle: 'warm',
        asymSeed: 0.78,
        faceProfile: {
          browMat: hairBrown,
          irisMat: eyeIrisHazel,
          jawAsym: -0.22,
          browAsym: -0.7,
          noseWidth: 1.04,
          mouthAsym: -0.11,
          tiredEyes: true,
          coldFlush: true,
          scarSide: -1,
        },
      });
      const hHair = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.228, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52)),
        hairBrown
      );
      hHair.position.set(0, 0.31, -0.02);
      const shades = new THREE.Mesh(track(new THREE.BoxGeometry(0.29, 0.068, 0.065)), hawkeyePurple);
      shades.position.set(0, 0.28, 0.2);
      // Detailed quiver stuffed with feathered arrows!
      const quiver = new THREE.Group();
      quiver.position.set(-0.08, 0.44, -0.29);
      quiver.rotation.z = 0.45;
      const qTube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.078, 0.064, 0.56, 12)), leatherBrown);
      quiver.add(qTube);
      [-0.03, 0, 0.03].forEach((ax, idx) => {
        const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 6)), capSilverMat);
        shaft.position.set(ax, 0.36, (idx - 1) * 0.02);
        const fletch = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.032, 0.065, 0.008)),
          idx === 1 ? capeRedMat : hawkeyePurple
        );
        fletch.position.set(ax, 0.47, (idx - 1) * 0.02);
        quiver.add(shaft, fletch);
      });
      // Recurve bow with taut bowstring
      const bowGrp = new THREE.Group();
      bowGrp.position.set(-0.06, -0.28, 0.14);
      bowGrp.rotation.y = Math.PI / 2;
      bowGrp.rotation.z = -0.6;
      const bow = new THREE.Mesh(track(new THREE.TorusGeometry(0.39, 0.022, 6, 18, Math.PI * 1.15)), leatherDark);
      const bStr = new THREE.Mesh(track(new THREE.CylinderGeometry(0.005, 0.005, 0.72, 4)), whiteTrim);
      bStr.position.set(-0.08, 0, 0);
      bowGrp.add(bow, bStr);
      rig.headGroup.add(hHair, shades);
      rig.torsoGroup.add(quiver);
      rig.elbowL.add(bowGrp);
    }

    createHitbox(rig.group, def.id, skaterHitGeo, 1.25);
    root.add(rig.group);
    return {
      id: def.id,
      group: rig.group,
      bodyTilt: rig.bodyTilt,
      torsoGroup: rig.torsoGroup,
      headGroup: rig.headGroup,
      armL: rig.armL,
      armR: rig.armR,
      elbowL: rig.elbowL,
      elbowR: rig.elbowR,
      legL: rig.legL,
      legR: rig.legR,
      kneeL: rig.kneeL,
      kneeR: rig.kneeR,
      capeSeg1,
      capeSeg2,
      capeSeg3,
      mjolnirArmSpin,
      groundOffset: rig.groundOffset,
      rx: def.rx,
      rz: def.rz,
      speed: def.speed,
      dir: def.dir,
      phaseOffset: def.phaseOffset,
      style: def.style,
      twirlPeriod: def.twirlPeriod,
      sprayTimer: 0,
    };
  });

  // Live sparkling ice-spray particle pool kicked up by gliding skate blades!
  const SPRAY_COUNT = 72;
  const sprayPos = new Float32Array(SPRAY_COUNT * 3);
  const sprayVel = new Float32Array(SPRAY_COUNT * 3);
  const sprayAge = new Float32Array(SPRAY_COUNT);
  for (let i = 0; i < SPRAY_COUNT; i++) {
    sprayPos[i * 3 + 1] = -20;
    sprayAge[i] = 99;
  }
  const sprayGeo = track(new THREE.BufferGeometry());
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
  const sprayMat = track(
    new THREE.PointsMaterial({
      size: 0.44,
      map: sprayTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      color: 0xe0f2fe,
    })
  );
  const sprayPoints = new THREE.Points(sprayGeo, sprayMat);
  sprayPoints.frustumCulled = false;
  root.add(sprayPoints);

  let sprayCursor = 0;
  let maipTrailCursor = 0;
  let maipTrailTimer = 0;

  const emitSpray = (x: number, z: number, vx: number, vz: number) => {
    const idx = sprayCursor;
    sprayCursor = (sprayCursor + 1) % SPRAY_COUNT;
    sprayPos[idx * 3] = x + (Math.random() - 0.5) * 0.25;
    sprayPos[idx * 3 + 1] = RINK_SURFACE_Y + 0.08;
    sprayPos[idx * 3 + 2] = z + (Math.random() - 0.5) * 0.25;
    sprayVel[idx * 3] = -vx * 0.35 + (Math.random() - 0.5) * 0.9;
    sprayVel[idx * 3 + 1] = 0.72 + Math.random() * 0.62;
    sprayVel[idx * 3 + 2] = -vz * 0.35 + (Math.random() - 0.5) * 0.9;
    sprayAge[idx] = 0;
  };

  return {
    group: root,
    hitTargets,
    update: (dt: number, elapsed: number) => {
      // 1) Animate flying Mr IP soaring serenely overhead in a graceful figure-8 patrol loop,
      // occasionally doing a joyful barrel-roll to fly playfully upside down!
      const ft = elapsed * 0.24;
      const fx = Math.sin(ft) * 24;
      const fz = -20 + Math.sin(ft * 2) * 8.5;
      const fy = 11.4 + Math.sin(elapsed * 0.95) * 1.45;
      const fdt = 0.06;
      const fnx = Math.sin(ft + fdt) * 24;
      const fnz = -20 + Math.sin((ft + fdt) * 2) * 8.5;
      const fny = 11.4 + Math.sin((elapsed + 0.2) * 0.95) * 1.45;
      maipRig.group.position.set(fx, fy, fz);
      maipRig.group.lookAt(fnx, fny, fnz);

      // Periodic playful upside-down flight (~6.5s inverted every 15.5s cycle)
      const flipCycle = elapsed % 15.5;
      let invertMix = 0;
      let targetRoll = 0;
      if (flipCycle >= 4.0 && flipCycle < 5.2) {
        const u = THREE.MathUtils.smoothstep(flipCycle, 4.0, 5.2);
        targetRoll = u * Math.PI;
        invertMix = u;
      } else if (flipCycle >= 5.2 && flipCycle < 10.6) {
        // Joyfully gliding upside down with subtle playful rocking!
        targetRoll = Math.PI + Math.sin((flipCycle - 5.2) * 2.4) * 0.14;
        invertMix = 1;
      } else if (flipCycle >= 10.6 && flipCycle < 11.8) {
        const u = THREE.MathUtils.smoothstep(flipCycle, 10.6, 11.8);
        targetRoll = Math.PI + u * Math.PI;
        invertMix = 1 - u;
      }
      // Subtle heroic bank into turns + periodic upside-down roll!
      maipRig.bodyTilt.rotation.z = -Math.cos(ft * 2) * 0.24 + targetRoll;
      // Playful cheeky pose while upside down (left arm waves slightly, gentle head look)
      maipRig.armL.rotation.set(
        THREE.MathUtils.lerp(0.28, -1.6 + Math.sin(elapsed * 6.5) * 0.32, invertMix),
        0,
        THREE.MathUtils.lerp(-0.26, -0.78, invertMix)
      );
      maipRig.elbowL.rotation.x = THREE.MathUtils.lerp(-0.25, -0.55, invertMix);
      maipRig.headGroup.rotation.y = invertMix * Math.sin(elapsed * 2.1) * 0.24;
      maipCape.s1.rotation.x = 0.22 + Math.sin(elapsed * 7.2) * 0.1;
      maipCape.s2.rotation.x = 0.14 + Math.sin(elapsed * 7.2 - 0.9) * 0.14;
      maipCape.s3.rotation.x = 0.1 + Math.sin(elapsed * 7.2 - 1.8) * 0.18;

      maipTrailTimer += dt;
      if (maipTrailTimer > 0.08) {
        maipTrailTimer = 0;
        const idx = maipTrailCursor;
        maipTrailCursor = (maipTrailCursor + 1) % maipTrailCount;
        maipTrailPos[idx * 3] = fx + (Math.random() - 0.5) * 0.4;
        maipTrailPos[idx * 3 + 1] = fy + (Math.random() - 0.5) * 0.3;
        maipTrailPos[idx * 3 + 2] = fz + (Math.random() - 0.5) * 0.4;
        maipTrailAge[idx] = 0;
      }
      const mtAttr = maipTrailGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < maipTrailCount; i++) {
        if (maipTrailAge[i] > 1.8) continue;
        maipTrailAge[i] += dt;
        if (maipTrailAge[i] > 1.8) maipTrailPos[i * 3 + 1] = -30;
      }
      mtAttr.needsUpdate = true;

      // 2) Animate all 8 Avengers joyfully ice skating on the frozen lake!
      for (let i = 0; i < skaters.length; i++) {
        const sk = skaters[i];
        const a = elapsed * sk.speed * sk.dir + sk.phaseOffset;
        const weave = Math.sin(elapsed * 1.1 + i * 1.7) * 0.85;
        const rxe = sk.rx + weave;
        const rze = sk.rz + weave * 0.32;

        const nx = RINK_CENTER_X + Math.cos(a) * rxe;
        const nz = RINK_CENTER_Z + Math.sin(a) * rze;
        const da = 0.06 * sk.dir;
        const lx = RINK_CENTER_X + Math.cos(a + da) * rxe;
        const lz = RINK_CENTER_Z + Math.sin(a + da) * rze;
        const vx = (lx - nx) * 8;
        const vz = (lz - nz) * 8;

        const glidePhase = elapsed * (sk.style === 'speed' ? 3.2 : 2.15) + i * 1.3;
        const push = Math.sin(glidePhase);
        const hop = sk.style === 'twirl' ? Math.max(0, Math.sin(glidePhase * 2)) * 0.04 : 0;

        sk.group.position.set(nx, RINK_SURFACE_Y + sk.groundOffset + hop, nz);
        sk.group.lookAt(lx, sk.group.position.y, lz);

        const twirlSlot = (elapsed + i * 3.1) % sk.twirlPeriod;
        let spinAngle = 0;
        let isSpinning = false;
        if (sk.style === 'twirl' && twirlSlot < 1.55) {
          isSpinning = true;
          const u = twirlSlot / 1.55;
          spinAngle = THREE.MathUtils.smoothstep(u, 0, 1) * Math.PI * 2;
        }
        sk.group.rotation.y += spinAngle;

        sk.bodyTilt.rotation.z = sk.dir * -0.14 - push * 0.09;
        sk.bodyTilt.rotation.x = sk.style === 'speed' ? 0.24 : 0.1 + Math.abs(push) * 0.04;
        sk.torsoGroup.rotation.y = push * 0.14;
        sk.headGroup.rotation.y = -push * 0.1 + Math.sin(elapsed * 0.9 + i) * 0.16;
        sk.headGroup.rotation.x = Math.sin(elapsed * 1.4 + i) * 0.05;

        if (isSpinning) {
          sk.armL.rotation.set(-0.55, 0, -0.55);
          sk.armR.rotation.set(-0.55, 0, 0.55);
          sk.elbowL.rotation.x = -0.8;
          sk.elbowR.rotation.x = -0.8;
          sk.legL.rotation.set(0.08, 0, 0);
          sk.kneeL.rotation.x = 0.05;
          sk.legR.rotation.set(-0.28, 0, -0.22);
          sk.kneeR.rotation.x = 0.85;
        } else {
          const leftActive = Math.max(0, push);
          const rightActive = Math.max(0, -push);
          sk.legL.rotation.set(-0.22 + leftActive * 0.68, 0, -leftActive * 0.22);
          sk.kneeL.rotation.x = 0.2 + rightActive * 0.34;
          sk.legR.rotation.set(-0.22 + rightActive * 0.68, 0, rightActive * 0.22);
          sk.kneeR.rotation.x = 0.2 + leftActive * 0.34;

          if (sk.style === 'jolly') {
            sk.armL.rotation.set(-0.35 - push * 0.35, 0, -0.45 - Math.abs(push) * 0.15);
            sk.armR.rotation.set(
              sk.mjolnirArmSpin ? -0.9 + Math.sin(elapsed * 4.5) * 0.28 : -0.35 + push * 0.35,
              0,
              0.45 + Math.abs(push) * 0.15
            );
          } else {
            sk.armL.rotation.set(-push * 0.42, 0, -0.38 - leftActive * 0.16);
            sk.armR.rotation.set(push * 0.42, 0, 0.38 + rightActive * 0.16);
          }
          sk.elbowL.rotation.x = -0.34;
          sk.elbowR.rotation.x = -0.34;
        }

        if (sk.capeSeg1 && sk.capeSeg2 && sk.capeSeg3) {
          sk.capeSeg1.rotation.x = 0.34 + Math.sin(elapsed * 4.6 + i) * 0.09;
          sk.capeSeg2.rotation.x = 0.2 + Math.sin(elapsed * 4.6 + i - 0.8) * 0.12;
          sk.capeSeg3.rotation.x = 0.15 + Math.sin(elapsed * 4.6 + i - 1.6) * 0.15;
        }

        sk.sprayTimer += dt;
        if (sk.sprayTimer > 0.14) {
          sk.sprayTimer = 0;
          emitSpray(nx, nz, vx, vz);
        }
      }

      // Advance ice-spray particle arcs
      const posAttr = sprayGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < SPRAY_COUNT; i++) {
        if (sprayAge[i] > 0.9) continue;
        sprayAge[i] += dt;
        if (sprayAge[i] > 0.9) {
          sprayPos[i * 3 + 1] = -20;
        } else {
          sprayPos[i * 3] += sprayVel[i * 3] * dt;
          sprayPos[i * 3 + 1] += sprayVel[i * 3 + 1] * dt;
          sprayPos[i * 3 + 2] += sprayVel[i * 3 + 2] * dt;
          sprayVel[i * 3 + 1] -= 2.4 * dt;
        }
      }
      posAttr.needsUpdate = true;
    },
  };
}
