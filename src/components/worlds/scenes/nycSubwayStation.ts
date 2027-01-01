import * as THREE from 'three';

export const SUBWAY_DESCEND_ID = '__subway_descend__';
export const SUBWAY_BOARD_ID = '__subway_board__';

// Key shared geometry coordinates (matching Fifth Avenue East sidewalk gap z = -6.25 .. -3.75)
export const NYC_SUBWAY_CENTER_Z = -5.0;
export const NYC_SUBWAY_STAIR_START_X = 6.55;
export const NYC_SUBWAY_STAIR_END_X = 14.9;
export const NYC_SUBWAY_FLOOR_Y = -5.2;
export const NYC_SUBWAY_TRAIN_HOME_X = 23.0;
export const NYC_SUBWAY_DOOR_CENTER_X = 23.0;

export function getNycSubwayFloorY(x: number): number {
  if (x <= NYC_SUBWAY_STAIR_START_X) return 0.22;
  if (x >= NYC_SUBWAY_STAIR_END_X) return NYC_SUBWAY_FLOOR_Y;
  const t = (x - NYC_SUBWAY_STAIR_START_X) / (NYC_SUBWAY_STAIR_END_X - NYC_SUBWAY_STAIR_START_X);
  return THREE.MathUtils.lerp(0.22, NYC_SUBWAY_FLOOR_Y, t);
}

export interface NycSubwayAssets {
  kioskGroup: THREE.Group;
  stationGroup: THREE.Group;
  trainGroup: THREE.Group;
  trainDoorLeft: THREE.Group;
  trainDoorRight: THREE.Group;
  doorIndicatorMat: THREE.MeshBasicMaterial;
  signalLightMat: THREE.MeshBasicMaterial;
  descendHit: THREE.Mesh;
  boardHit: THREE.Mesh;
  interactiveMeshes: THREE.Object3D[];
}

function createSubwayTileTexture(maxAniso: number, withMosaic = true): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Classic NYC off-white/cream glazed ceramic brick tiles
  ctx.fillStyle = '#ece9df';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle ceramic mottling
  for (let i = 0; i < 1200; i++) {
    const gx = (i * 73) % 512;
    const gy = (i * 131) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(148,140,124,0.12)';
    ctx.fillRect(gx, gy, 10, 6);
  }

  // Grout lines
  ctx.strokeStyle = '#b9b4a8';
  ctx.lineWidth = 2;
  const rowH = 32;
  const tileW = 64;
  for (let r = 0; r < 8; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const off = (r % 2) * (tileW / 2);
    for (let x = -tileW; x <= 512; x += tileW) {
      ctx.beginPath();
      ctx.moveTo(x + off, y);
      ctx.lineTo(x + off, y + rowH);
      ctx.stroke();
    }
  }

  if (withMosaic) {
    // Iconic NYC hunter-green & gold ceramic mosaic frieze band
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 26, 512, 34);
    ctx.fillStyle = '#052e16';
    ctx.fillRect(0, 22, 512, 5);
    ctx.fillRect(0, 59, 512, 5);
    for (let x = 8; x < 512; x += 24) {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x, 36, 12, 14);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(x + 3, 39, 6, 8);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = maxAniso;
  return tex;
}

function createSubwayEntranceSignTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#090d14';
  ctx.fillRect(0, 0, 512, 128);
  // Classic white top hairline rule (Vignelli NYC Subway style)
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(16, 16, 480, 4);

  // Express Blue (E) Bullet
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(62, 72, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('E', 62, 74);

  // Earth Emerald (T) Bullet
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(134, 72, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#022c22';
  ctx.font = 'bold 40px Inter, Arial, sans-serif';
  ctx.fillText('T', 134, 74);

  // Clean Helvetica-style title
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 40px Inter, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SUBWAY', 184, 60);
  ctx.fillStyle = '#34d399';
  ctx.font = '600 24px Inter, Arial, sans-serif';
  ctx.fillText('RETURN TO EARTH · 24H', 184, 96);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createStationPlaqueTexture(
  title: string,
  subtitle: string,
  maxAniso: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#090d14';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(22, 26, 468, 4);

  // Blue E bullet
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(64, 88, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('E', 64, 90);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px Inter, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, 112, 72);

  ctx.fillStyle = '#34d399';
  ctx.font = '600 22px Inter, Arial, sans-serif';
  ctx.fillText(subtitle, 112, 112);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createSubwayMapTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 36);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 16px Inter, Arial, sans-serif';
  ctx.fillText('MTA SUBWAY · EARTH LINE', 14, 23);

  // Stylized Manhattan island + rivers
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(0, 36, 256, 220);
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.moveTo(85, 36);
  ctx.lineTo(175, 36);
  ctx.lineTo(148, 240);
  ctx.lineTo(68, 240);
  ctx.closePath();
  ctx.fill();

  // Route lines
  const lines = [
    { color: '#2563eb', x1: 112, x2: 240, w: 6 },
    { color: '#10b981', x1: 132, x2: 140, w: 5 },
    { color: '#f59e0b', x1: 150, x2: 120, w: 4 },
  ];
  lines.forEach((l, i) => {
    ctx.strokeStyle = l.color;
    ctx.lineWidth = l.w;
    ctx.beginPath();
    if (i === 0) {
      ctx.moveTo(100, 195);
      ctx.lineTo(122, 130);
      ctx.lineTo(240, 130);
    } else {
      ctx.moveTo(l.x1, 44);
      ctx.lineTo(l.x2, 232);
    }
    ctx.stroke();
  });

  // Current station & Earth destination dots
  ctx.fillStyle = '#090d14';
  ctx.beginPath();
  ctx.arc(122, 130, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(226, 130, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#090d14';
  ctx.font = 'bold 11px Inter, Arial, sans-serif';
  ctx.fillText('5TH AVE', 74, 122);
  ctx.fillText('EARTH', 198, 114);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createBrushedSteelTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 512, 256);

  // Horizontal stainless steel corrugation ribs (iconic R160/R62 NYC car look)
  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(255,255,255,0.42)' : 'rgba(51,65,85,0.28)';
    ctx.fillRect(0, y, 512, 3);
  }
  // Fine brushed grain
  for (let i = 0; i < 900; i++) {
    const gx = (i * 47) % 512;
    const gy = (i * 97) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)';
    ctx.fillRect(gx, gy, 38, 1);
  }

  // Express blue accent stripe near lower waist
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 174, 512, 18);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(0, 192, 512, 5);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = maxAniso;
  return tex;
}

function createDestinationLedTexture(text: string, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#05080f';
  ctx.fillRect(0, 0, 512, 96);

  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(54, 48, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('E', 54, 50);

  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 38px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(text, 102, 50);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createExitUpSignTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#090d14';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('← EXIT · 5TH AVE', 128, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createCabinFloorTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  // Authentic anti-slip NYC subway composite slate vinyl floor with subtle quartz flecks
  ctx.fillStyle = '#2d3540';
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 4200; i++) {
    const px = (i * 59 + 13) % 512;
    const py = (i * 101 + 29) % 256;
    const r = i % 5 === 0 ? 2.4 : 1.5;
    ctx.fillStyle =
      i % 4 === 0
        ? 'rgba(203,213,225,0.42)'
        : i % 4 === 1
          ? 'rgba(15,23,42,0.48)'
          : i % 4 === 2
            ? 'rgba(56,189,248,0.16)'
            : 'rgba(148,163,184,0.3)';
    ctx.fillRect(px, py, r, r);
  }
  // Subtle panel seam lines
  ctx.strokeStyle = 'rgba(15,23,42,0.45)';
  ctx.lineWidth = 2;
  for (let x = 128; x < 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = maxAniso;
  return tex;
}

function createInteriorStripMapTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(10, 10, 492, 76);

  // Express blue line route bar
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(42, 44, 428, 8);

  const stops = [
    { x: 64, label: '5TH AVE', active: false, earth: false },
    { x: 184, label: 'TIMES SQ', active: true, earth: false },
    { x: 312, label: 'TUNNEL', active: false, earth: false },
    { x: 446, label: 'TERRE', active: false, earth: true },
  ];
  stops.forEach((s) => {
    ctx.fillStyle = s.earth ? '#10b981' : s.active ? '#f59e0b' : '#ffffff';
    ctx.beginPath();
    ctx.arc(s.x, 48, s.earth ? 11 : 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = s.earth ? '#065f46' : '#0f172a';
    ctx.font = s.earth ? 'bold 16px Inter, Arial, sans-serif' : 'bold 14px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.label, s.x, 76);
  });

  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.arc(28, 28, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('E', 28, 29);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 13px Inter, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('EXPRESS SERVICE · RETOUR SUR TERRE', 48, 28);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createReturnEarthScreenTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d')!;

  // Dark sleek passenger LCD background with subtle blue-slate gradient
  const bg = ctx.createLinearGradient(0, 0, 512, 192);
  bg.addColorStop(0, '#07111f');
  bg.addColorStop(1, '#0b1e34');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 192);

  // Subtle top accent header bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 46);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(0, 46, 512, 4);

  // MTA Express blue (E) bullet + service status
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(34, 23, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('E', 34, 24);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 17px Inter, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PROCHAINE DESTINATION', 60, 24);

  // Green pulsing-style live indicator pill dot on top right
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(482, 23, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 15px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('LIVE', 468, 24);

  // Main crystal-clear message: "Retour sur Terre"
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 54px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Retour sur Terre', 256, 108);

  // Subtle emerald progress line & Earth destination cue
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(46, 154, 420, 8);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(46, 154, 340, 8);
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.arc(466, 158, 9, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createSubwayAdCardTexture(title: string, sub: string, accent: string, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 96);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 18, 96);
  ctx.fillRect(0, 0, 256, 10);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 21px Inter, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, 30, 46);
  ctx.fillStyle = '#475569';
  ctx.font = '600 14px Inter, Arial, sans-serif';
  ctx.fillText(sub, 30, 72);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createSeatTexture(base: string, speckle: string, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 420; i++) {
    const x = (i * 37) % 128;
    const y = (i * 71) % 128;
    ctx.fillStyle = i % 2 === 0 ? speckle : 'rgba(15,23,42,0.12)';
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

export function buildNycSubwayStation(
  disposables: { dispose(): void }[],
  maxAniso: number
): NycSubwayAssets {
  const track = <T extends { dispose(): void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  const interactiveMeshes: THREE.Object3D[] = [];
  const cz = NYC_SUBWAY_CENTER_Z; // -5.0

  // Shared materials
  const hunterGreenMat = track(
    new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.42, metalness: 0.62 })
  );
  const ironDarkMat = track(
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.48, metalness: 0.78 })
  );
  const greenOrbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdcfce7,
      emissive: 0x22c55e,
      emissiveIntensity: 1.9,
      roughness: 0.15,
    })
  );
  const subwayTileTex = track(createSubwayTileTexture(maxAniso, true));
  const subwayPlainTileTex = track(createSubwayTileTexture(maxAniso, false));
  const tileMat = track(
    new THREE.MeshStandardMaterial({
      map: subwayTileTex,
      roughness: 0.28,
      metalness: 0.06,
      side: THREE.DoubleSide,
    })
  );
  const plainTileMat = track(
    new THREE.MeshStandardMaterial({
      map: subwayPlainTileTex,
      roughness: 0.34,
      metalness: 0.05,
      side: THREE.DoubleSide,
    })
  );
  const concreteFloorMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b424d, roughness: 0.78, metalness: 0.08 })
  );
  const darkTunnelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x090c12,
      roughness: 0.94,
      metalness: 0.06,
      side: THREE.DoubleSide,
    })
  );
  const ballastMat = track(
    new THREE.MeshStandardMaterial({ color: 0x14171f, roughness: 0.96, metalness: 0.04 })
  );
  const yellowTactileMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6, metalness: 0.08 })
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.78 })
  );
  const steelMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.88 })
  );
  const oakMat = track(new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.74 }));
  const fluorescentMat = track(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  const entranceSignTex = track(createSubwayEntranceSignTexture(maxAniso));
  const entranceSignMat = track(
    new THREE.MeshStandardMaterial({
      map: entranceSignTex,
      emissiveMap: entranceSignTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.72,
      roughness: 0.28,
    })
  );

  // =========================================================================
  // 1. STREET-LEVEL NYC SUBWAY ENTRANCE KIOSK (East sidewalk gap z = -6.1 .. -3.9, x = 6.55 .. 14.9)
  // =========================================================================
  const kioskGroup = new THREE.Group();

  // Side cast-iron railings & stone curb copings around stairwell opening
  const copingGeo = track(new THREE.BoxGeometry(8.55, 0.16, 0.2));
  const lowerBarGeo = track(new THREE.BoxGeometry(8.45, 0.06, 0.07));
  const picketGeo = track(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 6));
  const sideFenceLen = 8.45;
  [-1.18, 1.18].forEach((dz) => {
    const coping = new THREE.Mesh(copingGeo, concreteFloorMat);
    coping.position.set(10.75, 0.3, cz + dz);
    const bot = new THREE.Mesh(lowerBarGeo, hunterGreenMat);
    bot.position.set(10.75, 0.44, cz + dz);
    const top = new THREE.Mesh(lowerBarGeo, hunterGreenMat);
    top.position.set(10.75, 1.38, cz + dz);
    kioskGroup.add(coping, bot, top);
    for (let px = 6.7; px <= 14.7; px += 0.38) {
      const picket = new THREE.Mesh(picketGeo, hunterGreenMat);
      picket.position.set(px, 0.91, cz + dz);
      kioskGroup.add(picket);
    }
  });
  // East end railing behind descending stairs (x = 14.9)
  const backCoping = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.16, 2.55)), concreteFloorMat);
  backCoping.position.set(14.95, 0.3, cz);
  const backWallBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.02, 2.45)), hunterGreenMat);
  backWallBar.position.set(14.95, 0.88, cz);
  kioskGroup.add(backCoping, backWallBar);

  // Iconic twin NYC entrance posts topped with glowing green glass globes
  const postGeo = track(new THREE.CylinderGeometry(0.075, 0.095, 3.05, 10));
  const globeCollarGeo = track(new THREE.CylinderGeometry(0.11, 0.09, 0.12, 10));
  const globeGeo = track(new THREE.SphereGeometry(0.22, 16, 12));
  [-1.18, 1.18].forEach((dz) => {
    const post = new THREE.Mesh(postGeo, hunterGreenMat);
    post.position.set(NYC_SUBWAY_STAIR_START_X, 1.74, cz + dz);
    const collar = new THREE.Mesh(globeCollarGeo, ironDarkMat);
    collar.position.set(NYC_SUBWAY_STAIR_START_X, 3.24, cz + dz);
    const globe = new THREE.Mesh(globeGeo, greenOrbMat);
    globe.position.set(NYC_SUBWAY_STAIR_START_X, 3.48, cz + dz);
    kioskGroup.add(post, collar, globe);
  });

  // Overhead double-sided illuminated "SUBWAY · RETURN TO EARTH" marquee sign (facing BOTH Fifth Ave & spawn!)
  const signHousing = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.72, 2.75)), ironDarkMat);
  signHousing.position.set(NYC_SUBWAY_STAIR_START_X, 2.86, cz);
  kioskGroup.add(signHousing);
  const signFaceGeo = track(new THREE.PlaneGeometry(2.6, 0.64));
  const signWest = new THREE.Mesh(signFaceGeo, entranceSignMat);
  signWest.position.set(NYC_SUBWAY_STAIR_START_X - 0.1, 2.86, cz);
  signWest.rotation.y = -Math.PI / 2;
  const signEast = new THREE.Mesh(signFaceGeo, entranceSignMat);
  signEast.position.set(NYC_SUBWAY_STAIR_START_X + 0.1, 2.86, cz);
  signEast.rotation.y = Math.PI / 2;
  kioskGroup.add(signWest, signEast);

  // Avenue-facing angled blade marquee pointing straight toward spawn camera (+Z)
  const spawnBladeHousing = new THREE.Mesh(track(new THREE.BoxGeometry(1.55, 0.48, 0.12)), ironDarkMat);
  spawnBladeHousing.position.set(NYC_SUBWAY_STAIR_START_X - 0.45, 2.45, cz + 1.18);
  const spawnBladeGeo = track(new THREE.PlaneGeometry(1.48, 0.42));
  const spawnBladeFront = new THREE.Mesh(spawnBladeGeo, entranceSignMat);
  spawnBladeFront.position.set(NYC_SUBWAY_STAIR_START_X - 0.45, 2.45, cz + 1.25);
  const spawnBladeBack = new THREE.Mesh(spawnBladeGeo, entranceSignMat);
  spawnBladeBack.position.set(NYC_SUBWAY_STAIR_START_X - 0.45, 2.45, cz + 1.11);
  spawnBladeBack.rotation.y = Math.PI;
  kioskGroup.add(spawnBladeHousing, spawnBladeFront, spawnBladeBack);

  // Subtle green entrance beacon light casting glow onto Fifth Ave sidewalk
  const kioskLight = new THREE.PointLight(0x4ade80, 6.5, 11, 1.5);
  kioskLight.position.set(NYC_SUBWAY_STAIR_START_X - 0.3, 3.1, cz);
  kioskGroup.add(kioskLight);

  // Sloped glass-and-green-steel rain canopy starting above halfway down the stairwell
  const canopyLen = sideFenceLen * 0.42;
  const canopy = new THREE.Mesh(
    track(new THREE.BoxGeometry(canopyLen, 0.12, 2.52)),
    hunterGreenMat
  );
  canopy.position.set(13.15, 2.35, cz);
  [-1.15, 1.15].forEach((dz) => {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.055, 2.1, 8)), hunterGreenMat);
    col.position.set(11.6, 1.28, cz + dz);
    kioskGroup.add(col);
  });
  kioskGroup.add(canopy);

  // Large click target covering entrance sign & staircase mouth
  const descendHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.6, 3.8, 3.0)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  descendHit.position.set(NYC_SUBWAY_STAIR_START_X + 0.7, 1.9, cz);
  descendHit.userData.worldId = SUBWAY_DESCEND_ID;
  kioskGroup.add(descendHit);
  signWest.userData.worldId = SUBWAY_DESCEND_ID;
  spawnBladeFront.userData.worldId = SUBWAY_DESCEND_ID;
  interactiveMeshes.push(descendHit, signWest, spawnBladeFront);

  // =========================================================================
  // 2. DESCENDING TILED STAIRCASE + UNDERGROUND NYC SUBWAY STATION (y = -5.2)
  // =========================================================================
  const stationGroup = new THREE.Group();

  // Top landing meeting the sidewalk curb flush at x = 6.55
  const topLanding = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.24, 2.32)), concreteFloorMat);
  topLanding.position.set(NYC_SUBWAY_STAIR_START_X - 0.15, 0.1, cz);
  stationGroup.add(topLanding);

  // 20 concrete steps with yellow/brass safety nosings
  const stepCount = 20;
  const stepW = (NYC_SUBWAY_STAIR_END_X - NYC_SUBWAY_STAIR_START_X) / stepCount;
  const riserGeo = track(new THREE.BoxGeometry(stepW + 0.04, 0.36, 2.24));
  const treadGeo = track(new THREE.BoxGeometry(stepW + 0.06, 0.06, 2.26));
  const noseGeo = track(new THREE.BoxGeometry(0.055, 0.042, 2.24));
  for (let s = 0; s < stepCount; s++) {
    const t = s / (stepCount - 1);
    const sx = THREE.MathUtils.lerp(NYC_SUBWAY_STAIR_START_X + 0.22, NYC_SUBWAY_STAIR_END_X - 0.18, t);
    const sy = THREE.MathUtils.lerp(0.06, NYC_SUBWAY_FLOOR_Y - 0.02, t);
    const riser = new THREE.Mesh(riserGeo, concreteFloorMat);
    riser.position.set(sx, sy - 0.12, cz);
    const tread = new THREE.Mesh(treadGeo, concreteFloorMat);
    tread.position.set(sx - 0.01, sy + 0.07, cz);
    const nose = new THREE.Mesh(noseGeo, brassMat);
    nose.position.set(sx + stepW * 0.42, sy + 0.088, cz);
    stationGroup.add(riser, tread, nose);
  }

  // Descending stairwell ceramic tile side walls
  const stairWallShape = new THREE.Shape();
  stairWallShape.moveTo(NYC_SUBWAY_STAIR_START_X - 0.2, -2.5);
  stairWallShape.lineTo(NYC_SUBWAY_STAIR_END_X + 0.1, NYC_SUBWAY_FLOOR_Y - 0.4);
  stairWallShape.lineTo(NYC_SUBWAY_STAIR_END_X + 0.1, -0.35);
  stairWallShape.lineTo(10.5, 0.2);
  stairWallShape.lineTo(NYC_SUBWAY_STAIR_START_X - 0.2, 0.2);
  stairWallShape.closePath();
  const stairWallGeo = track(
    new THREE.ExtrudeGeometry(stairWallShape, { depth: 0.28, bevelEnabled: false })
  );
  [cz - 1.32, cz + 1.04].forEach((wz) => {
    const sw = new THREE.Mesh(stairWallGeo, tileMat);
    sw.position.set(0, 0, wz);
    stationGroup.add(sw);
  });

  // Stainless steel sloped handrails inside stairwell
  const stairLen = Math.hypot(NYC_SUBWAY_STAIR_END_X - NYC_SUBWAY_STAIR_START_X, 5.42);
  const stairAngle = Math.atan2(5.42, NYC_SUBWAY_STAIR_END_X - NYC_SUBWAY_STAIR_START_X);
  const handrailGeo = track(new THREE.BoxGeometry(stairLen, 0.055, 0.055));
  [-1.02, 1.02].forEach((dz) => {
    const rail = new THREE.Mesh(handrailGeo, steelMat);
    rail.position.set((NYC_SUBWAY_STAIR_START_X + NYC_SUBWAY_STAIR_END_X) / 2, -1.55, cz + dz);
    rail.rotation.z = -stairAngle;
    stationGroup.add(rail);
  });

  // Warm-white fluorescent stairwell ceiling lights (clearly visible looking down from Fifth Ave!)
  [8.8, 12.2].forEach((lx, idx) => {
    const ly = idx === 0 ? -0.35 : -2.1;
    const lamp = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.1, 0.24)), fluorescentMat);
    lamp.position.set(lx, ly, cz);
    const lgt = new THREE.PointLight(0xeef6ff, 6.2, 10, 1.45);
    lgt.position.set(lx, ly - 0.35, cz);
    stationGroup.add(lamp, lgt);
  });

  // Sloped concrete ceiling over lower stairwell half so zero street light leaks into station
  const slopeLen = Math.hypot(4.6, 1.9);
  const slopeCeil = new THREE.Mesh(
    track(new THREE.BoxGeometry(slopeLen, 0.28, 2.9)),
    plainTileMat
  );
  slopeCeil.position.set(12.85, -0.78, cz);
  slopeCeil.rotation.z = -Math.atan2(1.9, 4.6);
  stationGroup.add(slopeCeil);

  // Underground Main Platform (x = 14.9 .. 31.6, z = -8.8 .. -3.25, floor y = -5.2)
  const platW = 16.9;
  const platMidX = 23.25;
  const platFloor = new THREE.Mesh(track(new THREE.BoxGeometry(platW, 0.42, 5.65)), concreteFloorMat);
  platFloor.position.set(platMidX, NYC_SUBWAY_FLOOR_Y - 0.21, -6.05);
  platFloor.receiveShadow = true;
  // Bright NYC yellow tactile warning strip right along the track drop-off
  const tactileStrip = new THREE.Mesh(
    track(new THREE.BoxGeometry(platW - 0.2, 0.04, 0.38)),
    yellowTactileMat
  );
  tactileStrip.position.set(platMidX, NYC_SUBWAY_FLOOR_Y + 0.015, -3.44);
  stationGroup.add(platFloor, tactileStrip);

  // Vertical platform apron wall dropping down to track bed
  const platApron = new THREE.Mesh(track(new THREE.BoxGeometry(platW, 1.1, 0.22)), ironDarkMat);
  platApron.position.set(platMidX, NYC_SUBWAY_FLOOR_Y - 0.56, -3.32);
  stationGroup.add(platApron);

  // Fully Sealed Station Walls & Opaque Ceiling (prevents ANY street geometry leakage!)
  const stNorthWall = new THREE.Mesh(track(new THREE.BoxGeometry(platW + 0.4, 5.2, 0.4)), tileMat);
  stNorthWall.position.set(platMidX, -3.6, -8.9);
  const stSouthWall = new THREE.Mesh(track(new THREE.BoxGeometry(platW + 0.4, 5.2, 0.4)), tileMat);
  stSouthWall.position.set(platMidX, -3.6, 1.65);

  const stEastPlatWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 5.7)), tileMat);
  stEastPlatWall.position.set(31.6, -3.6, -6.05);
  const stEastPortalLintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 1.9, 5.2)), tileMat);
  stEastPortalLintel.position.set(31.6, -1.55, -0.8);

  const stWestNorthWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 2.9)), tileMat);
  stWestNorthWall.position.set(14.85, -3.6, -7.55);
  const stWestStairLintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 2.0, 2.75)), tileMat);
  stWestStairLintel.position.set(14.85, -1.45, cz);
  const stWestPortalLintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 1.9, 5.2)), tileMat);
  stWestPortalLintel.position.set(14.85, -1.55, -0.8);
  const stWestTrackPillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 3.8, 0.65)), tileMat);
  stWestTrackPillar.position.set(14.85, -4.3, -3.6);

  const stCeiling = new THREE.Mesh(track(new THREE.BoxGeometry(platW + 0.8, 0.36, 11.2)), plainTileMat);
  stCeiling.position.set(platMidX, -0.92, -3.6);
  const stRoofCap = new THREE.Mesh(track(new THREE.BoxGeometry(platW + 1.2, 0.28, 11.6)), darkTunnelMat);
  stRoofCap.position.set(platMidX, -0.62, -3.6);
  stationGroup.add(
    stNorthWall,
    stSouthWall,
    stEastPlatWall,
    stEastPortalLintel,
    stWestNorthWall,
    stWestStairLintel,
    stWestPortalLintel,
    stWestTrackPillar,
    stCeiling,
    stRoofCap
  );

  // Classic NYC dark green steel I-beam columns along platform (keeping doorway sightline x = 21..25 wide open!)
  const colGeo = track(new THREE.BoxGeometry(0.28, 4.12, 0.28));
  const colCapGeo = track(new THREE.BoxGeometry(0.42, 0.16, 0.42));
  [17.4, 20.4, 25.8, 29.0].forEach((cx) => {
    const col = new THREE.Mesh(colGeo, hunterGreenMat);
    col.position.set(cx, -3.14, -4.2);
    const cap = new THREE.Mesh(colCapGeo, ironDarkMat);
    cap.position.set(cx, -1.16, -4.2);
    const base = new THREE.Mesh(colCapGeo, ironDarkMat);
    base.position.set(cx, -5.12, -4.2);
    stationGroup.add(col, cap, base);
  });

  // Overhead horizontal dark steel ceiling girders
  [17.4, 20.4, 25.8, 29.0].forEach((cx) => {
    const girder = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.28, 10.6)), ironDarkMat);
    girder.position.set(cx, -1.18, -3.6);
    stationGroup.add(girder);
  });

  // Station Name Plaques ("42 ST · TIMES SQ · EARTH EXPRESS") + Subway Map + Exit Sign
  const plaqueTex = track(
    createStationPlaqueTexture('TIMES SQ – 42 ST', 'EXPRESS · DIRECTION EARTH', maxAniso)
  );
  const plaqueMat = track(
    new THREE.MeshBasicMaterial({ map: plaqueTex })
  );
  const mapTex = track(createSubwayMapTexture(maxAniso));
  const mapMat = track(new THREE.MeshBasicMaterial({ map: mapTex }));
  const exitUpTex = track(createExitUpSignTexture(maxAniso));
  const exitUpMat = track(new THREE.MeshBasicMaterial({ map: exitUpTex }));

  [19.2, 26.8].forEach((px) => {
    const northSign = new THREE.Mesh(track(new THREE.PlaneGeometry(3.4, 1.06)), plaqueMat);
    northSign.position.set(px, -3.12, -8.66);
    const southSign = new THREE.Mesh(track(new THREE.PlaneGeometry(3.4, 1.06)), plaqueMat);
    southSign.position.set(px, -3.12, 1.42);
    southSign.rotation.y = Math.PI;
    stationGroup.add(northSign, southSign);

    // Fluorescent ceiling fixtures & bright neutral station illumination
    const housing = new THREE.Mesh(track(new THREE.BoxGeometry(3.0, 0.12, 0.44)), ironDarkMat);
    housing.position.set(px, -1.16, -6.2);
    const diffuser = new THREE.Mesh(track(new THREE.BoxGeometry(2.85, 0.08, 0.32)), fluorescentMat);
    diffuser.position.set(px, -1.22, -6.2);
    const stLight = new THREE.PointLight(0xf1f5f9, 10.5, 16, 1.5);
    stLight.position.set(px, -1.7, -5.8);
    stationGroup.add(housing, diffuser, stLight);
  });

  // Extra fill lamp near bottom of stairs & doorway for crisp visibility
  const centerLamp = new THREE.PointLight(0xf8fafc, 8.5, 12, 1.5);
  centerLamp.position.set(23.0, -1.7, -4.4);
  const stairBottomLamp = new THREE.PointLight(0xeef6ff, 7.0, 10, 1.5);
  stairBottomLamp.position.set(15.6, -2.0, cz);
  stationGroup.add(centerLamp, stairBottomLamp);

  // Backlit MTA Subway Map lightbox
  const mapFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.65, 1.65, 0.08)), ironDarkMat);
  mapFrame.position.set(23.0, -3.22, -8.65);
  const mapPanel = new THREE.Mesh(track(new THREE.PlaneGeometry(1.5, 1.5)), mapMat);
  mapPanel.position.set(23.0, -3.22, -8.6);
  stationGroup.add(mapFrame, mapPanel);

  // "← EXIT · 5TH AVE" overhead hanging sign pointing back up the stairs
  const exitSignBox = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 0.46, 0.1)), ironDarkMat);
  exitSignBox.position.set(15.6, -1.85, cz);
  exitSignBox.rotation.y = Math.PI / 2;
  const exitSignFace = new THREE.Mesh(track(new THREE.PlaneGeometry(1.9, 0.42)), exitUpMat);
  exitSignFace.position.set(15.66, -1.85, cz);
  exitSignFace.rotation.y = Math.PI / 2;
  stationGroup.add(exitSignBox, exitSignFace);

  // Classic NYC slatted oak bench with iron frame
  const benchGroup = new THREE.Group();
  benchGroup.position.set(22.9, NYC_SUBWAY_FLOOR_Y, -8.12);
  const seat = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.1, 0.54)), oakMat);
  seat.position.y = 0.48;
  const back = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.5, 0.08)), oakMat);
  back.position.set(0, 0.78, -0.24);
  [-1.08, 0, 1.08].forEach((bx) => {
    const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.48, 0.5)), ironDarkMat);
    leg.position.set(bx, 0.24, 0);
    benchGroup.add(leg);
  });
  benchGroup.add(seat, back);
  stationGroup.add(benchGroup);

  // Continuous Track Bed, Sleepers, Steel Running Rails & Third Rail (x = -6 .. 156)
  const trackBedLen = 162.0;
  const trackBedMidX = 75.0;
  const trackPitFloor = new THREE.Mesh(
    track(new THREE.BoxGeometry(trackBedLen, 0.34, 5.2)),
    ballastMat
  );
  trackPitFloor.position.set(trackBedMidX, -6.28, -0.8);
  stationGroup.add(trackPitFloor);

  [-2.25, -0.55].forEach((rz) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(trackBedLen, 0.14, 0.09)), steelMat);
    rail.position.set(trackBedMidX, -6.02, rz);
    stationGroup.add(rail);
  });
  // Energized yellow-capped third rail (classic NYC subway detail!)
  const thirdRailCap = new THREE.Mesh(
    track(new THREE.BoxGeometry(trackBedLen, 0.09, 0.14)),
    yellowTactileMat
  );
  thirdRailCap.position.set(trackBedMidX, -5.88, 0.18);
  stationGroup.add(thirdRailCap);

  const sleeperGeo = track(new THREE.BoxGeometry(0.24, 0.1, 2.35));
  const sleeperCount = 158;
  const sleepers = new THREE.InstancedMesh(sleeperGeo, oakMat, sleeperCount);
  const sleeperM = new THREE.Matrix4();
  for (let i = 0; i < sleeperCount; i++) {
    sleeperM.makeTranslation(-5.0 + i * 1.0, -6.08, -1.4);
    sleepers.setMatrixAt(i, sleeperM);
  }
  sleepers.instanceMatrix.needsUpdate = true;
  sleepers.computeBoundingSphere();
  stationGroup.add(sleepers);

  // =========================================================================
  // 3. LONG DARK UNLIT EAST DEPARTURE TUNNEL (x = 31.6 .. 156.0)
  // =========================================================================
  const eastTunLen = 124.4;
  const eastTunMidX = 31.6 + eastTunLen / 2;
  const eastTunN = new THREE.Mesh(track(new THREE.BoxGeometry(eastTunLen, 5.2, 0.4)), darkTunnelMat);
  eastTunN.position.set(eastTunMidX, -3.7, -3.35);
  const eastTunS = new THREE.Mesh(track(new THREE.BoxGeometry(eastTunLen, 5.2, 0.4)), darkTunnelMat);
  eastTunS.position.set(eastTunMidX, -3.7, 1.75);
  const eastTunC = new THREE.Mesh(track(new THREE.BoxGeometry(eastTunLen, 0.45, 5.5)), darkTunnelMat);
  eastTunC.position.set(eastTunMidX, -1.15, -0.8);
  const eastTunEnd = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 5.6, 5.6)), darkTunnelMat);
  eastTunEnd.position.set(156.0, -3.7, -0.8);
  stationGroup.add(eastTunN, eastTunS, eastTunC, eastTunEnd);

  // Dark concrete structural tunnel ribs (dramatically revealed by headlights as train departs!)
  const ribMat = track(new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.92 }));
  const ribGeo = track(new THREE.BoxGeometry(0.4, 4.9, 0.28));
  const ribTopGeo = track(new THREE.BoxGeometry(0.4, 0.36, 4.9));
  for (let rx = 35.5; rx <= 148; rx += 7.5) {
    const rN = new THREE.Mesh(ribGeo, ribMat);
    rN.position.set(rx, -3.8, -3.02);
    const rS = new THREE.Mesh(ribGeo, ribMat);
    rS.position.set(rx, -3.8, 1.42);
    const rT = new THREE.Mesh(ribTopGeo, ribMat);
    rT.position.set(rx, -1.52, -0.8);
    stationGroup.add(rN, rS, rT);
  }

  // Wayside departure signal just outside East portal
  const sigPost = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.78, 0.14)), ironDarkMat);
  sigPost.position.set(38.0, -3.55, -3.0);
  const signalLightMat = track(new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  const sigBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.1, 10, 8)), signalLightMat);
  sigBulb.position.set(37.9, -3.35, -3.0);
  stationGroup.add(sigPost, sigBulb);

  // West Tunnel Stub (encloses trailing car cleanly)
  const westTunLen = 21.0;
  const westTunMidX = 4.35;
  const westTunN = new THREE.Mesh(track(new THREE.BoxGeometry(westTunLen, 5.2, 0.4)), darkTunnelMat);
  westTunN.position.set(westTunMidX, -3.7, -3.35);
  const westTunS = new THREE.Mesh(track(new THREE.BoxGeometry(westTunLen, 5.2, 0.4)), darkTunnelMat);
  westTunS.position.set(westTunMidX, -3.7, 1.75);
  const westTunC = new THREE.Mesh(track(new THREE.BoxGeometry(westTunLen, 0.45, 5.5)), darkTunnelMat);
  westTunC.position.set(westTunMidX, -1.15, -0.8);
  const westTunCap = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 5.5, 5.5)), darkTunnelMat);
  westTunCap.position.set(-6.0, -3.7, -0.8);
  stationGroup.add(westTunN, westTunS, westTunC, westTunCap);

  // =========================================================================
  // 4. STAINLESS-STEEL NYC SUBWAY TRAIN (Line (E) · EARTH EXPRESS)
  // Centered at (x = 23.0, y = -6.02, z = -1.4). Platform doorway opens North (-Z)!
  // =========================================================================
  const trainGroup = new THREE.Group();
  trainGroup.position.set(NYC_SUBWAY_TRAIN_HOME_X, -6.02, -1.4);

  const brushedTex = track(createBrushedSteelTexture(maxAniso));
  const stainlessMat = track(
    new THREE.MeshStandardMaterial({
      map: brushedTex,
      roughness: 0.28,
      metalness: 0.82,
    })
  );
  const stainlessTrimMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.2, metalness: 0.9 })
  );
  const cabMaskMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x090e17,
      roughness: 0.16,
      metalness: 0.42,
      clearcoat: 0.92,
    })
  );
  const blueStripeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3, metalness: 0.45 })
  );
  const cabinFloorTex = track(createCabinFloorTexture(maxAniso));
  const cabinFloorMat = track(
    new THREE.MeshStandardMaterial({ map: cabinFloorTex, roughness: 0.72, metalness: 0.08 })
  );
  const interiorPanelMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe5e9f0, roughness: 0.36, metalness: 0.1 })
  );
  const interiorCeilingMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42, metalness: 0.06 })
  );
  const rubberTrimMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88, metalness: 0.06 })
  );
  const seatBlueTex = track(createSeatTexture('#2b6cb0', 'rgba(224,242,254,0.22)', maxAniso));
  const seatPriorityTex = track(createSeatTexture('#d97706', 'rgba(254,243,199,0.26)', maxAniso));
  const seatBlueMat = track(
    new THREE.MeshPhysicalMaterial({ map: seatBlueTex, roughness: 0.34, metalness: 0.06, clearcoat: 0.35 })
  );
  const seatPriorityMat = track(
    new THREE.MeshPhysicalMaterial({ map: seatPriorityTex, roughness: 0.34, metalness: 0.06, clearcoat: 0.35 })
  );
  const trainGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xcfe8ff,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const ledTex = track(createDestinationLedTexture('EARTH EXPRESS', maxAniso));
  const ledMat = track(new THREE.MeshBasicMaterial({ map: ledTex }));
  const stripMapTex = track(createInteriorStripMapTexture(maxAniso));
  const stripMapMat = track(new THREE.MeshBasicMaterial({ map: stripMapTex }));
  const returnScreenTex = track(createReturnEarthScreenTexture(maxAniso));
  const returnScreenMat = track(
    new THREE.MeshBasicMaterial({ map: returnScreenTex })
  );
  const adCardTexA = track(createSubwayAdCardTexture('STAND CLEAR', 'OF THE CLOSING DOORS', '#f59e0b', maxAniso));
  const adCardTexB = track(createSubwayAdCardTexture('TIMES SQ – 42 ST', 'EXPRESS SERVICE · 24H', '#2563eb', maxAniso));
  const adCardMatA = track(new THREE.MeshBasicMaterial({ map: adCardTexA }));
  const adCardMatB = track(new THREE.MeshBasicMaterial({ map: adCardTexB }));
  const doorIndicatorMat = track(new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  const headlightMat = track(new THREE.MeshBasicMaterial({ color: 0xfefce8 }));
  const taillightMat = track(new THREE.MeshBasicMaterial({ color: 0xef4444 }));

  // Car body dimensions (single main walk-in car x = -7.8 .. +7.8, width z = -1.42 .. +1.42)
  // Plus a trailing coupled car extending West (-23.8 .. -8.2) for authentic length!
  const carLen = 15.6;
  const carHalfZ = 1.42;

  // Undercarriage & speckled anti-slip floor deck (flush with station platform y = -5.2 -> local y = 0.82)
  const chassis = new THREE.Mesh(track(new THREE.BoxGeometry(carLen, 0.56, 2.74)), ironDarkMat);
  chassis.position.set(0, 0.52, 0);
  const cabinFloor = new THREE.Mesh(track(new THREE.BoxGeometry(carLen - 0.2, 0.1, 2.76)), cabinFloorMat);
  cabinFloor.position.set(0, 0.81, 0);
  // Bright yellow safety doorway threshold strip flush on the floor
  const thresholdStrip = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.55, 0.02, 0.26)),
    yellowTactileMat
  );
  thresholdStrip.position.set(0, 0.865, -carHalfZ + 0.18);
  trainGroup.add(chassis, cabinFloor, thresholdStrip);

  // Wheel bogies & steel wheels resting cleanly on tracks (local y = 0.08)
  const wheelGeo = track(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 14));
  wheelGeo.rotateX(Math.PI / 2);
  [-5.2, 5.2].forEach((bx) => {
    [-0.95, 0.95].forEach((wz) => {
      [-0.7, 0.7].forEach((wx) => {
        const w = new THREE.Mesh(wheelGeo, ironDarkMat);
        w.position.set(bx + wx, 0.32, wz);
        trainGroup.add(w);
      });
    });
  });

  // Curved brushed stainless roof + AC pods + dual realistic recessed LED ceiling coves
  const roof = new THREE.Mesh(track(new THREE.BoxGeometry(carLen, 0.28, 2.84)), stainlessTrimMat);
  roof.position.set(0, 3.68, 0);
  const innerCeiling = new THREE.Mesh(
    track(new THREE.BoxGeometry(carLen - 0.3, 0.08, 2.66)),
    interiorCeilingMat
  );
  innerCeiling.position.set(0, 3.51, 0);
  [-3.8, 3.8].forEach((ax) => {
    const hvac = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.24, 1.9)), ironDarkMat);
    hvac.position.set(ax, 3.92, 0);
    trainGroup.add(hvac);
  });
  // Dual parallel linear LED light channels + subtle brushed ceiling seam ribs
  [-0.56, 0.56].forEach((lz) => {
    const ledFrame = new THREE.Mesh(
      track(new THREE.BoxGeometry(carLen - 1.4, 0.05, 0.26)),
      stainlessTrimMat
    );
    ledFrame.position.set(0, 3.47, lz);
    const ledTube = new THREE.Mesh(
      track(new THREE.BoxGeometry(carLen - 1.5, 0.04, 0.18)),
      fluorescentMat
    );
    ledTube.position.set(0, 3.455, lz);
    trainGroup.add(ledFrame, ledTube);
  });
  for (let rx = -6.0; rx <= 6.0; rx += 2.0) {
    const rib = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.06, 0.05, 2.64)),
      stainlessTrimMat
    );
    rib.position.set(rx, 3.46, 0);
    trainGroup.add(rib);
  }
  const cabinLightFront = new THREE.PointLight(0xf8fafc, 7.2, 13, 1.35);
  cabinLightFront.position.set(3.4, 2.95, 0);
  const cabinLightRear = new THREE.PointLight(0xf8fafc, 7.2, 13, 1.35);
  cabinLightRear.position.set(-3.4, 2.95, 0);
  trainGroup.add(roof, innerCeiling, cabinLightFront, cabinLightRear);

  // Sloped bright off-white cove panels transitioning ceiling to side walls
  [-1, 1].forEach((side) => {
    const cove = new THREE.Mesh(
      track(new THREE.BoxGeometry(carLen - 0.35, 0.42, 0.16)),
      interiorPanelMat
    );
    cove.position.set(0, 3.3, side * (carHalfZ - 0.16));
    cove.rotation.x = side * 0.58;
    trainGroup.add(cove);
  });

  // South wall (opposite platform, +Z): exterior corrugated steel + bright inner molded liner + rubber gasket windows
  const sLower = new THREE.Mesh(track(new THREE.BoxGeometry(carLen, 1.15, 0.1)), stainlessMat);
  sLower.position.set(0, 1.4, carHalfZ);
  const sLowerIn = new THREE.Mesh(track(new THREE.BoxGeometry(carLen - 0.3, 1.1, 0.06)), interiorPanelMat);
  sLowerIn.position.set(0, 1.4, carHalfZ - 0.065);
  const sDado = new THREE.Mesh(track(new THREE.BoxGeometry(carLen - 0.3, 0.12, 0.075)), stainlessTrimMat);
  sDado.position.set(0, 0.92, carHalfZ - 0.07);
  const sUpper = new THREE.Mesh(track(new THREE.BoxGeometry(carLen, 0.48, 0.1)), stainlessMat);
  sUpper.position.set(0, 3.36, carHalfZ);
  const sUpperIn = new THREE.Mesh(track(new THREE.BoxGeometry(carLen - 0.3, 0.44, 0.06)), interiorPanelMat);
  sUpperIn.position.set(0, 3.32, carHalfZ - 0.065);
  const sGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(carLen - 1.6, 1.2)), trainGlassMat);
  sGlass.position.set(0, 2.55, carHalfZ - 0.02);
  trainGroup.add(sLower, sLowerIn, sDado, sUpper, sUpperIn, sGlass);
  // Window mullions + black rubber frame strips on South side
  for (let mx = -6.0; mx <= 6.0; mx += 2.4) {
    const mullion = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.24, 0.14)), rubberTrimMat);
    mullion.position.set(mx, 2.55, carHalfZ - 0.04);
    trainGroup.add(mullion);
  }
  const sWindowSill = new THREE.Mesh(track(new THREE.BoxGeometry(carLen - 0.4, 0.06, 0.14)), stainlessTrimMat);
  sWindowSill.position.set(0, 1.96, carHalfZ - 0.05);
  trainGroup.add(sWindowSill);

  // Platform-facing North wall (-Z): SPLIT around WIDE OPEN CENTER DOORWAY (x = -1.3 .. +1.3)!
  [-4.55, 4.55].forEach((sx) => {
    const nLower = new THREE.Mesh(track(new THREE.BoxGeometry(6.5, 1.15, 0.1)), stainlessMat);
    nLower.position.set(sx, 1.4, -carHalfZ);
    const nLowerIn = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 1.1, 0.06)), interiorPanelMat);
    nLowerIn.position.set(sx, 1.4, -carHalfZ + 0.065);
    const nDado = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 0.12, 0.075)), stainlessTrimMat);
    nDado.position.set(sx, 0.92, -carHalfZ + 0.07);
    const nUpper = new THREE.Mesh(track(new THREE.BoxGeometry(6.5, 0.48, 0.1)), stainlessMat);
    nUpper.position.set(sx, 3.36, -carHalfZ);
    const nUpperIn = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 0.44, 0.06)), interiorPanelMat);
    nUpperIn.position.set(sx, 3.32, -carHalfZ + 0.065);
    const nGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(5.6, 1.2)), trainGlassMat);
    nGlass.position.set(sx, 2.55, -carHalfZ + 0.02);
    [-2.8, 0, 2.8].forEach((mx) => {
      const mullion = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.24, 0.14)), rubberTrimMat);
      mullion.position.set(sx + mx, 2.55, -carHalfZ + 0.04);
      trainGroup.add(mullion);
    });
    const nWindowSill = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 0.06, 0.14)), stainlessTrimMat);
    nWindowSill.position.set(sx, 1.96, -carHalfZ + 0.05);
    trainGroup.add(nLower, nLowerIn, nDado, nUpper, nUpperIn, nGlass, nWindowSill);
  });

  // Door jamb vertical rubber seals & brushed steel lintel + green boarding indicator
  [-1.32, 1.32].forEach((jx) => {
    const jamb = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 2.45, 0.18)), stainlessTrimMat);
    jamb.position.set(jx, 2.04, -carHalfZ + 0.02);
    trainGroup.add(jamb);
  });
  const doorHeader = new THREE.Mesh(track(new THREE.BoxGeometry(2.68, 0.46, 0.16)), stainlessTrimMat);
  doorHeader.position.set(0, 3.38, -carHalfZ);
  const doorLamp = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.1, 0.18)), doorIndicatorMat);
  doorLamp.position.set(0, 3.38, -carHalfZ - 0.04);
  trainGroup.add(doorHeader, doorLamp);

  // Animated Sliding Double Doors with rubber safety edges
  const buildSlidingDoor = (xInit: number): THREE.Group => {
    const dg = new THREE.Group();
    dg.position.set(xInit, 2.02, -carHalfZ + 0.02);
    const leaf = new THREE.Mesh(track(new THREE.BoxGeometry(1.22, 2.38, 0.08)), stainlessTrimMat);
    const innerSkin = new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 2.32, 0.03)), interiorPanelMat);
    innerSkin.position.z = 0.045;
    const rubberEdge = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 2.38, 0.1)), rubberTrimMat);
    rubberEdge.position.x = xInit < 0 ? 0.59 : -0.59;
    const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(1.24, 0.22, 0.1)), blueStripeMat);
    stripe.position.y = -0.32;
    const win = new THREE.Mesh(track(new THREE.PlaneGeometry(0.72, 0.96)), trainGlassMat);
    win.position.set(0, 0.34, 0.01);
    const winBezel = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 1.04, 0.095)), rubberTrimMat);
    winBezel.position.set(0, 0.34, 0);
    dg.add(leaf, innerSkin, rubberEdge, stripe, winBezel, win);
    return dg;
  };
  const trainDoorLeft = buildSlidingDoor(-1.82);
  const trainDoorRight = buildSlidingDoor(1.82);
  trainGroup.add(trainDoorLeft, trainDoorRight);

  // Sculpted R160/R211 Molded Longitudinal Bucket Seats with stainless frames & modesty windscreens
  const seatPanGeo = track(new THREE.BoxGeometry(0.58, 0.09, 0.48));
  const seatLipGeo = track(new THREE.CylinderGeometry(0.048, 0.048, 0.58, 10));
  seatLipGeo.rotateZ(Math.PI / 2);
  const seatBackGeo = track(new THREE.BoxGeometry(0.56, 0.54, 0.08));
  const dividerGeo = track(new THREE.BoxGeometry(0.04, 0.14, 0.42));
  const legGeo = track(new THREE.CylinderGeometry(0.024, 0.024, 0.36, 8));

  const buildBucketSeatBank = (centerX: number, wallSign: 1 | -1, priorityStart: boolean) => {
    const bankZ = wallSign * (carHalfZ - 0.38);
    // Brushed stainless seat support frame bar + legs
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(4.36, 0.08, 0.18)), stainlessTrimMat);
    rail.position.set(centerX, 1.13, bankZ + wallSign * 0.04);
    trainGroup.add(rail);
    [-1.8, 0, 1.8].forEach((lx) => {
      const leg = new THREE.Mesh(legGeo, stainlessTrimMat);
      leg.position.set(centerX + lx, 0.98, bankZ);
      trainGroup.add(leg);
    });
    // 7 individual molded fiberglass bucket shells per bank
    for (let i = 0; i < 7; i++) {
      const sx = centerX + (i - 3) * 0.62;
      const isPriority = priorityStart && i === (centerX > 0 ? 0 : 6);
      const mat = isPriority ? seatPriorityMat : seatBlueMat;
      const pan = new THREE.Mesh(seatPanGeo, mat);
      pan.position.set(sx, 1.24, bankZ);
      const lip = new THREE.Mesh(seatLipGeo, mat);
      lip.position.set(sx, 1.235, bankZ - wallSign * 0.24);
      const back = new THREE.Mesh(seatBackGeo, mat);
      back.position.set(sx, 1.54, wallSign * (carHalfZ - 0.15));
      back.rotation.x = -wallSign * 0.12;
      trainGroup.add(pan, lip, back);
      if (i < 6) {
        const div = new THREE.Mesh(dividerGeo, stainlessTrimMat);
        div.position.set(sx + 0.31, 1.3, bankZ);
        trainGroup.add(div);
      }
    }
    // End modesty windscreen panel (brushed stainless lower + smoked glass upper) near doorway
    const screenX = centerX < 0 ? centerX + 2.34 : centerX - 2.34;
    const screenLow = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.72, 0.56)), stainlessTrimMat);
    screenLow.position.set(screenX, 1.28, bankZ);
    const screenGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 0.92, 0.52)), trainGlassMat);
    screenGlass.position.set(screenX, 2.08, bankZ);
    const screenFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.06, 0.56)), stainlessTrimMat);
    screenFrame.position.set(screenX, 2.54, bankZ);
    trainGroup.add(screenLow, screenGlass, screenFrame);
  };

  buildBucketSeatBank(-4.5, 1, true);
  buildBucketSeatBank(4.5, 1, true);
  buildBucketSeatBank(-4.5, -1, true);
  buildBucketSeatBank(4.5, -1, true);

  // Authentic Stainless Steel Stanchions, Curved Doorway Poles, Overhead Rails & Hanging Grab Straps
  const poleGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 2.66, 8));
  const poleRingGeo = track(new THREE.TorusGeometry(0.14, 0.022, 8, 18));
  const strapTetherGeo = track(new THREE.BoxGeometry(0.028, 0.22, 0.015));
  const strapLoopGeo = track(new THREE.TorusGeometry(0.065, 0.014, 6, 14));

  // Center doorway & mid-car vertical stainless poles with iconic NYC split-loop rings
  [-5.2, -1.65, 1.65, 5.2].forEach((px) => {
    const zOffset = Math.abs(px) > 3 ? 0 : -0.35;
    const pole = new THREE.Mesh(poleGeo, stainlessTrimMat);
    pole.position.set(px, 2.18, zOffset);
    trainGroup.add(pole);
    if (Math.abs(px) > 3) {
      const loop = new THREE.Mesh(poleRingGeo, stainlessTrimMat);
      loop.position.set(px, 2.1, zOffset);
      loop.rotation.y = Math.PI / 2;
      trainGroup.add(loop);
    }
  });
  // Dual overhead longitudinal grab rails + hanging passenger loop straps
  [-0.74, 0.74].forEach((rz) => {
    const rail = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.022, 0.022, carLen - 2.2, 8)),
      stainlessTrimMat
    );
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, 2.94, rz);
    trainGroup.add(rail);

    for (let sx = -5.4; sx <= 5.4; sx += 1.35) {
      if (Math.abs(sx) < 0.8) continue;
      const tether = new THREE.Mesh(strapTetherGeo, rubberTrimMat);
      tether.position.set(sx, 2.81, rz);
      const loop = new THREE.Mesh(strapLoopGeo, rubberTrimMat);
      loop.position.set(sx, 2.66, rz);
      loop.rotation.y = Math.PI / 2;
      trainGroup.add(tether, loop);
    }
  });

  // Interior Backlit Route Strip Maps & MTA Car Ad Cards along upper walls
  const stripMapFrame = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.52, 0.06)), rubberTrimMat);
  stripMapFrame.position.set(-4.5, 3.12, carHalfZ - 0.16);
  const stripMapFace = new THREE.Mesh(track(new THREE.PlaneGeometry(4.24, 0.44)), stripMapMat);
  stripMapFace.position.set(-4.5, 3.12, carHalfZ - 0.195);
  stripMapFace.rotation.y = Math.PI;
  const stripMapFrame2 = stripMapFrame.clone();
  stripMapFrame2.position.set(4.5, 3.12, carHalfZ - 0.16);
  const stripMapFace2 = stripMapFace.clone();
  stripMapFace2.position.set(4.5, 3.12, carHalfZ - 0.195);
  trainGroup.add(stripMapFrame, stripMapFace, stripMapFrame2, stripMapFace2);

  [-4.5, 4.5].forEach((ax, i) => {
    const adMat = i === 0 ? adCardMatA : adCardMatB;
    const adFrame = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.54, 0.05)), stainlessTrimMat);
    adFrame.position.set(ax, 3.14, -carHalfZ + 0.18);
    const adFace = new THREE.Mesh(track(new THREE.PlaneGeometry(2.08, 0.46)), adMat);
    adFace.position.set(ax, 3.14, -carHalfZ + 0.21);
    trainGroup.add(adFrame, adFace);
  });

  // =========================================================================
  // COMPACT ILLUMINATED PASSENGER LCD SCREENS: "Retour sur Terre"
  // 1) Suspended overhead directly along player's forward sightline (+X)
  // 2) Wall-mounted above the opposite window directly facing platform doorway
  // =========================================================================
  const buildReturnEarthMonitor = (
    width: number,
    height: number
  ): THREE.Group => {
    const mg = new THREE.Group();
    const bezel = new THREE.Mesh(
      track(new THREE.BoxGeometry(width + 0.12, height + 0.1, 0.075)),
      rubberTrimMat
    );
    const trim = new THREE.Mesh(
      track(new THREE.BoxGeometry(width + 0.15, height + 0.13, 0.045)),
      stainlessTrimMat
    );
    trim.position.z = -0.01;
    const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(width, height)), returnScreenMat);
    screen.position.z = 0.042;
    mg.add(trim, bezel, screen);
    return mg;
  };

  // Overhead compact monitor hanging directly ahead in the car (faces West toward rider!)
  const overheadScreen = buildReturnEarthMonitor(1.26, 0.47);
  overheadScreen.position.set(4.5, 2.98, 0);
  overheadScreen.rotation.order = 'YXZ';
  overheadScreen.rotation.y = -Math.PI / 2;
  overheadScreen.rotation.x = 0.14;
  // Twin stainless suspension rods anchoring monitor cleanly to the ceiling
  [-0.44, 0.44].forEach((rz) => {
    const rod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 8)), stainlessTrimMat);
    rod.position.set(4.5, 3.32, rz);
    trainGroup.add(rod);
  });
  // Soft emerald-white screen glow inside the car
  const screenGlow = new THREE.PointLight(0x6ee7b7, 1.4, 3.6, 1.8);
  screenGlow.position.set(4.15, 2.9, 0);
  trainGroup.add(overheadScreen, screenGlow);

  // Opposite wall compact monitor facing straight out the open platform doors
  const doorScreen = buildReturnEarthMonitor(1.32, 0.49);
  doorScreen.position.set(0, 3.02, carHalfZ - 0.14);
  doorScreen.rotation.order = 'YXZ';
  doorScreen.rotation.y = Math.PI;
  doorScreen.rotation.x = 0.12;
  trainGroup.add(doorScreen);

  // Rear bulkhead compact monitor in case player looks backward
  const rearScreen = buildReturnEarthMonitor(1.18, 0.44);
  rearScreen.position.set(-carLen / 2 + 0.18, 2.86, 0);
  rearScreen.rotation.y = Math.PI / 2;
  trainGroup.add(rearScreen);

  // Front Operator Cab Bulkhead & Console (+X facing East into dark departure tunnel)
  // Wide tinted center cab window keeps the thrilling forward tunnel view crystal clear!
  const cabWallLower = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 1.05, 2.68)), interiorPanelMat);
  cabWallLower.position.set(carLen / 2 - 1.15, 1.38, 0);
  [-1.08, 1.08].forEach((czCab) => {
    const cabPillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 2.65, 0.56)), interiorPanelMat);
    cabPillar.position.set(carLen / 2 - 1.15, 2.22, czCab);
    trainGroup.add(cabPillar);
  });
  const cabHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.55, 2.68)), interiorPanelMat);
  cabHeader.position.set(carLen / 2 - 1.15, 3.24, 0);
  const cabWindow = new THREE.Mesh(track(new THREE.PlaneGeometry(1.62, 1.08)), trainGlassMat);
  cabWindow.position.set(carLen / 2 - 1.15, 2.42, 0);
  cabWindow.rotation.y = Math.PI / 2;
  // Subtle illuminated driver dashboard console inside cab
  const consoleBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.45, 2.1)), rubberTrimMat);
  consoleBox.position.set(carLen / 2 - 0.52, 1.24, 0);
  const dashGreen = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.06, 0.12, 0.34)),
    track(new THREE.MeshBasicMaterial({ color: 0x22c55e }))
  );
  dashGreen.position.set(carLen / 2 - 0.88, 1.48, 0.52);
  const dashAmber = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.06, 0.1, 0.24)),
    track(new THREE.MeshBasicMaterial({ color: 0xf59e0b }))
  );
  dashAmber.position.set(carLen / 2 - 0.88, 1.48, -0.45);
  trainGroup.add(cabWallLower, cabHeader, cabWindow, consoleBox, dashGreen, dashAmber);

  // Exterior Front Operator Cab Mask (+X facing East into dark departure tunnel)
  const frontMask = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 2.86, 2.82)), cabMaskMat);
  frontMask.position.set(carLen / 2, 2.26, 0);
  const windshield = new THREE.Mesh(track(new THREE.PlaneGeometry(2.38, 1.24)), trainGlassMat);
  windshield.position.set(carLen / 2 + 0.17, 2.58, 0);
  windshield.rotation.y = Math.PI / 2;
  const destLed = new THREE.Mesh(track(new THREE.PlaneGeometry(1.9, 0.36)), ledMat);
  destLed.position.set(carLen / 2 + 0.18, 3.4, 0);
  destLed.rotation.y = Math.PI / 2;
  trainGroup.add(frontMask, windshield, destLed);

  // Twin Bright LED Headlights + real SpotLight cutting through the dark tunnel!
  [-0.86, 0.86].forEach((hz) => {
    const lamp = new THREE.Mesh(track(new THREE.CircleGeometry(0.14, 12)), headlightMat);
    lamp.position.set(carLen / 2 + 0.18, 1.45, hz);
    lamp.rotation.y = Math.PI / 2;
    const redMark = new THREE.Mesh(track(new THREE.CircleGeometry(0.08, 10)), taillightMat);
    redMark.position.set(carLen / 2 + 0.18, 1.15, hz);
    redMark.rotation.y = Math.PI / 2;
    trainGroup.add(lamp, redMark);
  });

  const headSpot = new THREE.SpotLight(0xfffbeb, 32, 65, Math.PI * 0.28, 0.48, 1.2);
  headSpot.position.set(carLen / 2 + 0.3, 1.65, 0);
  const headTarget = new THREE.Object3D();
  headTarget.position.set(carLen / 2 + 28, 1.15, 0);
  trainGroup.add(headSpot, headTarget);
  headSpot.target = headTarget;

  // Rear vestibule bulkhead + inter-car window + trailing coupled R160 stainless car
  const rearWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 2.86, 2.82)), stainlessMat);
  rearWall.position.set(-carLen / 2, 2.26, 0);
  const rearInner = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 2.66, 2.66)), interiorPanelMat);
  rearInner.position.set(-carLen / 2 + 0.13, 2.18, 0);
  const bellows = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 2.6, 1.9)), ironDarkMat);
  bellows.position.set(-carLen / 2 - 0.3, 2.22, 0);
  const trailerCar = new THREE.Mesh(track(new THREE.BoxGeometry(14.0, 2.95, 2.84)), stainlessMat);
  trailerCar.position.set(-carLen / 2 - 7.55, 2.28, 0);
  const trailerRoof = new THREE.Mesh(track(new THREE.BoxGeometry(14.0, 0.24, 2.86)), stainlessTrimMat);
  trailerRoof.position.set(-carLen / 2 - 7.55, 3.82, 0);
  trainGroup.add(rearWall, rearInner, bellows, trailerCar, trailerRoof);

  // Side destination LED plaque facing the platform
  const sideLed = new THREE.Mesh(track(new THREE.PlaneGeometry(1.75, 0.32)), ledMat);
  sideLed.position.set(3.2, 3.36, -carHalfZ - 0.08);
  sideLed.rotation.y = Math.PI;
  trainGroup.add(sideLed);

  stationGroup.add(trainGroup);

  // Generous invisible click hitbox inside & across open train doorway
  const boardHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.2, 3.1, 2.2)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  boardHit.position.set(0, 2.0, -1.35);
  boardHit.userData.worldId = SUBWAY_BOARD_ID;
  trainGroup.add(boardHit);
  interactiveMeshes.push(boardHit);

  return {
    kioskGroup,
    stationGroup,
    trainGroup,
    trainDoorLeft,
    trainDoorRight,
    doorIndicatorMat,
    signalLightMat,
    descendHit,
    boardHit,
    interactiveMeshes,
  };
}
