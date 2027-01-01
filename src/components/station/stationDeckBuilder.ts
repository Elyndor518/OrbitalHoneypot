import * as THREE from 'three';

export const UPPER_DECK_Y = 4.6;
export const LOWER_DECK_Y = -4.4;
export const EYE_HEIGHT = 1.65;
export const SERVER_SECURITY_CODE = '2280'; // SSH (22) + HTTP (80)

export const OBS_CENTER_X = 0;
export const OBS_CENTER_Z = -21.6;
export const OBS_RADIUS = 8.4;

export type StationZoneId =
  | 'rotunda'
  | 'stair_up'
  | 'stair_down'
  | 'upper_antechamber'
  | 'observatory'
  | 'lower_corridor'
  | 'crew_room'
  | 'medbay'
  | 'server_room'
  | 'hydro_lab'
  | 'storage_west'
  | 'storage_east';

export interface StationSlidingDoor {
  id: string;
  label: string;
  roomLabel: string;
  x: number;
  y: number;
  z: number;
  axis: 'x' | 'z';
  leftPanel: THREE.Mesh;
  rightPanel: THREE.Mesh;
  statusMat: THREE.MeshStandardMaterial;
  hitMesh: THREE.Mesh;
  openProgress: number;
  manualOpen: boolean;
  closedOffset: number;
  openOffset: number;
  locked?: boolean;
}

export interface CarryableBox {
  id: string;
  mesh: THREE.Mesh;
  width: number;
  height: number;
  depth: number;
}

export interface StationDecksBuild {
  group: THREE.Group;
  doors: StationSlidingDoor[];
  doorHits: THREE.Mesh[];
  interactHits: THREE.Mesh[];
  carryableBoxes: CarryableBox[];
  setSecurityState: (
    hasBadge: boolean,
    badgeApplied: boolean,
    serverUnlocked: boolean,
    terminalOn: boolean
  ) => void;
  updateAnimations: (elapsed: number, dt: number, playerPos: THREE.Vector3) => void;
  getFloorY: (x: number, z: number, curY: number) => number;
  clampWalkable: (x: number, z: number, curY: number) => { x: number; z: number };
  getZoneLabel: (x: number, y: number, z: number) => { id: StationZoneId; label: string };
  getNearbyAction: (
    playerPos: THREE.Vector3,
    hasBadge: boolean,
    badgeApplied: boolean,
    serverUnlocked: boolean,
    terminalOn: boolean
  ) => {
    kind: 'badge' | 'crew_power' | 'apply_badge' | 'server_keypad' | 'server_console' | 'medbay_door' | 'obs_telescope' | 'ports_book' | 'elevator_down' | 'elevator_up';
    label: string;
  } | null;
}

function makeRoomSignTexture(
  kicker: string,
  title: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#071221';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 502, 118);

  ctx.fillStyle = accentHex;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(kicker.toUpperCase(), 256, 38);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(title, 256, 82);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeHoloScreenTexture(
  heading: string,
  lines: string[],
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#04101d';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 240);

  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 12; y < 244; y += 8) ctx.fillRect(10, y, 492, 2);

  ctx.fillStyle = accentHex;
  ctx.font = 'bold 22px monospace';
  ctx.fillText(heading, 24, 46);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '18px monospace';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 24, 92 + idx * 34);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeMedAnatomyScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#03131e';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 500, 244);

  // Subtle grid
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 24; x < 500; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 10);
    ctx.lineTo(x, 246);
    ctx.stroke();
  }
  for (let y = 24; y < 246; y += 24) {
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.lineTo(500, y);
    ctx.stroke();
  }

  // Stylized bio-scan silhouette on the left
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(106, 56, 18, 0, Math.PI * 2); // head
  ctx.moveTo(86, 82);
  ctx.lineTo(126, 82);
  ctx.lineTo(132, 152);
  ctx.lineTo(80, 152);
  ctx.closePath();
  ctx.moveTo(86, 86);
  ctx.lineTo(62, 148);
  ctx.moveTo(126, 86);
  ctx.lineTo(150, 148);
  ctx.moveTo(94, 152);
  ctx.lineTo(88, 224);
  ctx.moveTo(118, 152);
  ctx.lineTo(124, 224);
  ctx.stroke();

  // ECG heartbeat trace
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  const ecg = [
    [186, 118],
    [224, 118],
    [236, 98],
    [248, 134],
    [262, 56],
    [276, 160],
    [290, 118],
    [340, 118],
    [352, 98],
    [364, 134],
    [378, 60],
    [392, 156],
    [406, 118],
    [486, 118],
  ];
  ctx.moveTo(ecg[0][0], ecg[0][1]);
  for (let i = 1; i < ecg.length; i++) ctx.lineTo(ecg[i][0], ecg[i][1]);
  ctx.stroke();

  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('BIO-SCANNER QUANTIQUE', 186, 42);

  ctx.fillStyle = '#e0f2fe';
  ctx.font = '18px monospace';
  ctx.fillText('SpO₂ : 99.4 %   BPM : 66', 186, 186);
  ctx.fillStyle = '#34d399';
  ctx.fillText('TEMP : 36.8 °C  STATUT : OK', 186, 218);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeBadgeFaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 152);

  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(20, 22, 42, 30);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(28, 28, 26, 18);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('ACCÈS NIVEAU 5', 76, 36);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('BADGE SERVEURS', 22, 96);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px monospace';
  ctx.fillText('ID: ALPHA-SEC-03', 22, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeCorridorTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#182436';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
  for (let y = 0; y < 512; y += 128) {
    for (let x = 0; x < 512; x += 128) {
      ctx.fillRect(x + 8, y + 8, 112, 112);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 6);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeObservatoryMarbleDeckTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0e1726';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeNebulaBackdropTexture(
  c1: string,
  c2: string,
  c3: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  const g1 = ctx.createRadialGradient(145, 118, 8, 145, 118, 140);
  g1.addColorStop(0, c1);
  g1.addColorStop(0.5, c2);
  g1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, 512, 256);

  const g2 = ctx.createRadialGradient(345, 142, 10, 345, 142, 155);
  g2.addColorStop(0, c3);
  g2.addColorStop(0.55, c2);
  g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, 512, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeOffScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#090d14');
  grad.addColorStop(0.5, '#0f1622');
  grad.addColorStop(1, '#070a10');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle screen glare line
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(220, 0);
  ctx.lineTo(90, 256);
  ctx.lineTo(0, 256);
  ctx.closePath();
  ctx.fill();

  // Tiny red standby LED in bottom-right corner
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(482, 232, 5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Exact compact stair & deck walkable footprints.
 *
 * Level 0 (Rotunda): y = 0, radius 11.8 (West stairwell hole x=[-4.85..-3.6], z=[-8.2..-1.4])
 * East Staircase UP (compact 1.15m):   x=[3.65..4.80], z=[-7.8..-1.4], y=0 -> +4.6
 * West Staircase DOWN (compact 1.15m): x=[-4.80..-3.65], z=[-8.2..-1.4], y=0 -> -4.4
 * Upper Room (above arrival Bay 0):    x=[-5.2..5.2], z=[-12.6..-7.8], y=+4.6
 * Skybridge:                           x=[-2.0..2.0], z=[-14.0..-12.6], y=+4.6
 * 360° Glass Observatory Dome:         center=(0, +4.6, -21.6), radius=8.4
 * Lower Vestibule:                     x=[-5.2..2.4], z=[-12.4..-8.2], y=-4.4
 * Lower Corridor:                      x=[-2.3..2.3], z=[-35.0..-12.4], y=-4.4
 *   Door 1 West (z=-17.0): Crew Quarters   x=[-9.8..-2.3], z=[-20.8..-13.2] (hidden Badge + OFF terminal!)
 *   Door 2 East (z=-17.0): Medbay          x=[2.3..9.8],   z=[-20.8..-13.2]
 *   Door 3 West (z=-27.0): Server Room     x=[-9.8..-2.3], z=[-30.8..-23.2] (Badge on reader + random Code!)
 *   Door 4 East (z=-27.0): Hydroponics Lab x=[2.3..9.8],   z=[-30.8..-23.2]
 */
export function buildStationDecks(
  track: <T extends { dispose(): void }>(item: T) => T,
  maxAnisotropy: number,
  rotundaRadius: number,
  serverProtocol: string
): StationDecksBuild {
  const group = new THREE.Group();
  const doors: StationSlidingDoor[] = [];
  const doorHits: THREE.Mesh[] = [];
  const interactHits: THREE.Mesh[] = [];
  const carryableBoxes: CarryableBox[] = [];

  let hasBadgeState = false;
  let badgeAppliedState = false;
  let serverUnlockedState = false;
  let terminalOnState = false;

  // Shared materials
  const corrTileTex = track(makeCorridorTileTexture(maxAnisotropy));
  const obsDeckTex = track(makeObservatoryMarbleDeckTexture(maxAnisotropy));

  const corrFloorMat = track(
    new THREE.MeshStandardMaterial({
      map: corrTileTex,
      roughness: 0.42,
      metalness: 0.55,
    })
  );
  const obsFloorMat = track(
    new THREE.MeshStandardMaterial({
      map: obsDeckTex,
      roughness: 0.3,
      metalness: 0.62,
    })
  );
  const hullDarkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x162133,
      roughness: 0.5,
      metalness: 0.58,
    })
  );
  const hullLightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x26354d,
      roughness: 0.38,
      metalness: 0.72,
    })
  );
  const sterileWhiteMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.28,
      metalness: 0.18,
    })
  );
  const trimSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.24,
      metalness: 0.88,
    })
  );
  const ceilingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.58,
      metalness: 0.42,
    })
  );
  const ledCyanMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.15,
      roughness: 0.2,
    })
  );
  const ledAmberMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.05,
      roughness: 0.2,
    })
  );
  const ledRedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfca5a5,
      emissive: 0xef4444,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    })
  );
  const ledEmeraldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x86efac,
      emissive: 0x10b981,
      emissiveIntensity: 1.0,
      roughness: 0.2,
    })
  );
  const ledWhiteMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xe0f2fe,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    })
  );
  const ledGrowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf5d0fe,
      emissive: 0xc026d3,
      emissiveIntensity: 1.2,
      roughness: 0.25,
    })
  );
  const clearSpaceGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.065,
      roughness: 0.05,
      metalness: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    })
  );
  const railGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.19,
      roughness: 0.1,
      metalness: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const hitMat = track(new THREE.MeshBasicMaterial({ visible: false }));

  // Helper: Build a sliding double-door assembly
  const createSlidingDoor = (opts: {
    id: string;
    label: string;
    roomLabel: string;
    kicker: string;
    accentHex: string;
    accentColor: number;
    x: number;
    y: number;
    z: number;
    axis: 'x' | 'z';
    rotY: number;
    width?: number;
    height?: number;
    locked?: boolean;
  }): StationSlidingDoor => {
    const w = opts.width ?? 2.3;
    const h = opts.height ?? 2.75;
    const doorGroup = new THREE.Group();
    doorGroup.position.set(opts.x, opts.y, opts.z);
    doorGroup.rotation.y = opts.rotY;

    const postGeo = track(new THREE.BoxGeometry(0.24, h + 0.2, 0.34));
    const postL = new THREE.Mesh(postGeo, hullLightMat);
    postL.position.set(-w * 0.5 - 0.12, (h + 0.2) * 0.5, 0);
    const postR = new THREE.Mesh(postGeo, hullLightMat);
    postR.position.set(w * 0.5 + 0.12, (h + 0.2) * 0.5, 0);
    const header = new THREE.Mesh(
      track(new THREE.BoxGeometry(w + 0.48, 0.3, 0.38)),
      hullLightMat
    );
    header.position.set(0, h + 0.15, 0);
    doorGroup.add(postL, postR, header);

    const signTex = track(
      makeRoomSignTexture(opts.kicker, opts.roomLabel, opts.accentHex, maxAnisotropy)
    );
    const signMat = track(new THREE.MeshBasicMaterial({ map: signTex }));
    const signGeo = track(new THREE.PlaneGeometry(2.1, 0.52));
    const signFront = new THREE.Mesh(signGeo, signMat);
    signFront.position.set(0, h + 0.56, 0.19);
    const signBack = new THREE.Mesh(signGeo, signMat);
    signBack.position.set(0, h + 0.56, -0.19);
    signBack.rotation.y = Math.PI;
    doorGroup.add(signFront, signBack);

    const statusMat = track(
      new THREE.MeshStandardMaterial({
        color: opts.accentColor,
        emissive: opts.accentColor,
        emissiveIntensity: 0.9,
        roughness: 0.25,
      })
    );
    const stripGeo = track(new THREE.BoxGeometry(w, 0.08, 0.4));
    const statusStrip = new THREE.Mesh(stripGeo, statusMat);
    statusStrip.position.set(0, h + 0.02, 0);
    doorGroup.add(statusStrip);

    const panelW = w * 0.5 + 0.01;
    const panelGeo = track(new THREE.BoxGeometry(panelW, h, 0.12));
    const panelMat = track(
      new THREE.MeshStandardMaterial({
        color: opts.locked ? 0x1e293b : 0x334155,
        roughness: 0.32,
        metalness: 0.82,
      })
    );
    const leftPanel = new THREE.Mesh(panelGeo, panelMat);
    leftPanel.position.set(-panelW * 0.5, h * 0.5, 0);
    const rightPanel = new THREE.Mesh(panelGeo, panelMat);
    rightPanel.position.set(panelW * 0.5, h * 0.5, 0);

    const trimGeo = track(new THREE.BoxGeometry(panelW * 0.8, 0.06, 0.14));
    leftPanel.add(new THREE.Mesh(trimGeo, statusMat));
    rightPanel.add(new THREE.Mesh(trimGeo, statusMat));

    doorGroup.add(leftPanel, rightPanel);

    const hitMesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(w + 0.2, h, 0.75)),
      hitMat
    );
    hitMesh.position.set(0, h * 0.5, 0);
    hitMesh.layers.set(1);
    hitMesh.userData = { kind: 'station_door', doorId: opts.id, label: opts.label };
    doorGroup.add(hitMesh);
    doorHits.push(hitMesh);

    group.add(doorGroup);

    const rig: StationSlidingDoor = {
      id: opts.id,
      label: opts.label,
      roomLabel: opts.roomLabel,
      x: opts.x,
      y: opts.y,
      z: opts.z,
      axis: opts.axis,
      leftPanel,
      rightPanel,
      statusMat,
      hitMesh,
      openProgress: 0,
      manualOpen: false,
      closedOffset: panelW * 0.5,
      openOffset: panelW * 0.5 + w * 0.44,
      locked: opts.locked,
    };
    doors.push(rig);
    return rig;
  };

  // ============================================================
  // 1. COMPACT FLOATING STAIRCASE EAST (UP to Level +1 Observatory)
  // x: [3.65 .. 4.80] (1.15m wide), z: [-1.4 .. -7.8], y: 0 -> +4.6
  // ============================================================
  const STAIR_UP_STEPS = 16;
  const upCenterX = 4.225;
  const upZStart = -1.4;
  const upZEnd = -7.8;
  const upRun = Math.abs(upZEnd - upZStart);
  const upStepDepth = upRun / STAIR_UP_STEPS;
  const upStepHeight = UPPER_DECK_Y / STAIR_UP_STEPS;
  const upTreadGeo = track(new THREE.BoxGeometry(1.15, 0.075, upStepDepth * 0.94));
  const upNoseGeo = track(new THREE.BoxGeometry(1.06, 0.02, 0.035));
  for (let i = 0; i < STAIR_UP_STEPS; i++) {
    const topY = (i + 1) * upStepHeight;
    const sz = upZStart - (i + 0.5) * upStepDepth;
    const step = new THREE.Mesh(upTreadGeo, hullLightMat);
    step.position.set(upCenterX, topY - 0.0375, sz);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);

    const nose = new THREE.Mesh(upNoseGeo, ledAmberMat);
    nose.position.set(upCenterX, topY + 0.008, sz + upStepDepth * 0.42);
    group.add(nose);
  }
  const upSlopeLen = Math.hypot(upRun, UPPER_DECK_Y);
  const upSlopeAngle = Math.atan2(UPPER_DECK_Y, upRun);
  // Single slim central steel spine stringer underneath floating steps
  const upSpine = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.14, 0.16, upSlopeLen)),
    hullDarkMat
  );
  upSpine.position.set(upCenterX, UPPER_DECK_Y * 0.5 - 0.16, (upZStart + upZEnd) * 0.5);
  upSpine.rotation.x = upSlopeAngle;
  group.add(upSpine);
  // Low sleek frameless glass side guards + slim handrails
  [3.63, 4.82].forEach((rx) => {
    const glass = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.035, 0.78, upSlopeLen)),
      railGlassMat
    );
    glass.position.set(rx, UPPER_DECK_Y * 0.5 + 0.42, (upZStart + upZEnd) * 0.5);
    glass.rotation.x = upSlopeAngle;
    group.add(glass);

    const rail = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.055, 0.045, upSlopeLen)),
      trimSteelMat
    );
    rail.position.set(rx, UPPER_DECK_Y * 0.5 + 0.82, (upZStart + upZEnd) * 0.5);
    rail.rotation.x = upSlopeAngle;
    group.add(rail);
  });

  // ============================================================
  // 2. FUTURISTIC ORBITAL MAG-LEV CAPSULE ELEVATOR (Level 0 <-> Level -1)
  // Centered at x = -4.22, z = -7.35, traveling vertically y: 0 <-> -4.4
  // ============================================================
  const dnCenterX = -4.22;
  const elevZ = -7.35;
  const elevHalfW = 0.86;
  const elevHalfD = 0.92;
  const elevFloorH = Math.abs(LOWER_DECK_Y); // 4.4m

  const elevRailGlowMat = track(
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 })
  );
  const elevVioletGlowMat = track(
    new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.72 })
  );
  const elevGlassTintMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x99e0ff,
      transparent: true,
      opacity: 0.16,
      roughness: 0.08,
      metalness: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const elevDoorGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.34,
      roughness: 0.1,
      metalness: 0.35,
      side: THREE.DoubleSide,
    })
  );

  // Ultra-slim discreet glass-edge mag-lev guide rails with delicate cyan/indigo plasma filaments
  const elevSlimFrameMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.78,
      roughness: 0.24,
      transparent: true,
      opacity: 0.36,
    })
  );
  [-1, 1].forEach((side) => {
    const px = dnCenterX + side * (elevHalfW + 0.04);
    const pylon = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.022, 0.024, elevFloorH + 3.0, 10)),
      elevSlimFrameMat
    );
    pylon.position.set(px, -elevFloorH * 0.5 + 1.4, elevZ);
    group.add(pylon);
    [-0.08, 0.08].forEach((zOff, zi) => {
      const conduit = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.008, 0.008, elevFloorH + 2.85, 6)),
        zi === 0 ? elevRailGlowMat : elevVioletGlowMat
      );
      conduit.position.set(px - side * 0.03, -elevFloorH * 0.5 + 1.4, elevZ + zOff);
      group.add(conduit);
    });
    // Subtle vertical shaft chevron ticks flashing past during ride for strong sense of vertical motion
    for (let ti = 0; ti < 16; ti++) {
      const ty = LOWER_DECK_Y + 0.18 + ti * ((elevFloorH + 2.2) / 16);
      const tick = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.018, 0.022, 0.16)),
        ti % 2 === 0 ? elevRailGlowMat : elevVioletGlowMat
      );
      tick.position.set(dnCenterX + side * (elevHalfW - 0.02), ty, elevZ);
      group.add(tick);
    }
  });

  // Curved semi-cylindrical panoramic glass shaft enclosure (virtually frameless)
  const shaftOuterCyl = new THREE.Mesh(
    track(new THREE.CylinderGeometry(elevHalfW + 0.04, elevHalfW + 0.04, elevFloorH + 2.65, 16, 1, true)),
    elevGlassTintMat
  );
  shaftOuterCyl.position.set(dnCenterX, -elevFloorH * 0.5 + 1.25, elevZ);
  shaftOuterCyl.rotation.y = Math.PI / 8;
  group.add(shaftOuterCyl);

  // Hairline horizontal brushed-titanium structural bands
  [LOWER_DECK_Y + 0.04, -elevFloorH * 0.5, 0.04, 2.5].forEach((by) => {
    const band = new THREE.Mesh(
      track(new THREE.TorusGeometry(elevHalfW + 0.045, 0.011, 6, 24)),
      elevSlimFrameMat
    );
    band.rotation.x = Math.PI / 2;
    band.position.set(dnCenterX, by, elevZ);
    group.add(band);
  });

  // 14 animated holographic octagonal velocity rings & 8 vertical light streaks conveying speed/direction!
  const shaftPulseRings: Array<{ mesh: THREE.Object3D; baseY: number }> = [];
  for (let ri = 0; ri < 14; ri++) {
    const rY = LOWER_DECK_Y + 0.15 + ri * ((elevFloorH + 2.3) / 14);
    const rMat = track(
      new THREE.MeshBasicMaterial({
        color: ri % 3 === 0 ? 0xe0f2fe : ri % 2 === 0 ? 0x38bdf8 : 0x818cf8,
        transparent: true,
        opacity: ri % 3 === 0 ? 0.55 : 0.34,
      })
    );
    const octRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(elevHalfW - 0.03, 0.013, 6, 8)),
      rMat
    );
    octRing.rotation.x = Math.PI / 2;
    octRing.rotation.z = Math.PI / 8;
    octRing.position.set(dnCenterX, rY, elevZ);
    group.add(octRing);
    shaftPulseRings.push({ mesh: octRing, baseY: rY });
  }
  const shaftSpeedStreaks: Array<{ mesh: THREE.Mesh; offset: number; angle: number }> = [];
  for (let si = 0; si < 8; si++) {
    const sAng = (si / 8) * Math.PI * 2 + Math.PI / 8;
    const sMat = track(
      new THREE.MeshBasicMaterial({
        color: si % 2 === 0 ? 0x7dd3fc : 0xa5b4fc,
        transparent: true,
        opacity: 0.25,
      })
    );
    const streak = new THREE.Mesh(track(new THREE.BoxGeometry(0.016, 0.55, 0.016)), sMat);
    streak.position.set(
      dnCenterX + Math.cos(sAng) * (elevHalfW - 0.06),
      LOWER_DECK_Y + si * 0.75,
      elevZ + Math.sin(sAng) * (elevHalfW - 0.06)
    );
    group.add(streak);
    shaftSpeedStreaks.push({ mesh: streak, offset: si * 0.85, angle: sAng });
  }

  // Sculpted futuristic portal arches, glowing floor threshold rings & animated sliding split doors at Levels 0 & -1
  const buildPortalArch = (yBase: number, zFace: number, faceDir: 1 | -1, kicker: string, title: string) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(dnCenterX, yBase, zFace);
    const hdr = new THREE.Mesh(track(new THREE.BoxGeometry(elevHalfW * 2.24, 0.34, 0.22)), hullDarkMat);
    hdr.position.set(0, 2.58, 0);
    const hdrGlow = new THREE.Mesh(track(new THREE.BoxGeometry(elevHalfW * 1.9, 0.04, 0.06)), elevRailGlowMat);
    hdrGlow.position.set(0, 2.4, faceDir * 0.11);
    const signMesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.56, 0.42)),
      track(
        new THREE.MeshBasicMaterial({
          map: track(makeRoomSignTexture(kicker, title, '#38bdf8', maxAnisotropy)),
          side: THREE.DoubleSide,
        })
      )
    );
    signMesh.position.set(0, 2.6, faceDir * 0.125);
    if (faceDir < 0) signMesh.rotation.y = Math.PI;
    // Ultra-slim frameless portal jambs with subtle glowing cyan edge strip
    [-1, 1].forEach((sx) => {
      const jamb = new THREE.Mesh(track(new THREE.BoxGeometry(0.042, 2.54, 0.08)), elevSlimFrameMat);
      jamb.position.set(sx * (elevHalfW + 0.03), 1.28, 0);
      const jambLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 2.38, 0.022)), elevRailGlowMat);
      jambLed.position.set(sx * (elevHalfW + 0.005), 1.24, faceDir * 0.04);
      pGroup.add(jamb, jambLed);
    });
    // Floor holographic landing pad halo
    const padHalo = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.66, 0.015, 6, 32)),
      elevRailGlowMat
    );
    padHalo.rotation.x = Math.PI / 2;
    padHalo.position.set(0, 0.016, faceDir * 0.32);
    // Frameless sliding translucent glass doors with hairline glowing seam
    const doorL = new THREE.Group();
    const dPaneL = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 2.32, 0.026)), elevDoorGlassMat);
    const dEdgeL = new THREE.Mesh(track(new THREE.BoxGeometry(0.014, 2.3, 0.032)), elevRailGlowMat);
    dEdgeL.position.x = 0.415;
    doorL.add(dPaneL, dEdgeL);
    doorL.position.set(-0.43, 1.18, faceDir * 0.02);

    const doorR = new THREE.Group();
    const dPaneR = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 2.32, 0.026)), elevDoorGlassMat);
    const dEdgeR = new THREE.Mesh(track(new THREE.BoxGeometry(0.014, 2.3, 0.032)), elevRailGlowMat);
    dEdgeR.position.x = -0.415;
    doorR.add(dPaneR, dEdgeR);
    doorR.position.set(0.43, 1.18, faceDir * 0.02);

    pGroup.add(hdr, hdrGlow, signMesh, padHalo, doorL, doorR);
    group.add(pGroup);
    return { doorL, doorR };
  };

  const elevTopDoors = buildPortalArch(0, elevZ + elevHalfD, 1, 'NIVEAU 0 → -1 · MAG-LEV', '⬇ ASCENSEUR');
  const elevBotDoors = buildPortalArch(LOWER_DECK_Y, elevZ - elevHalfD, -1, 'NIVEAU -1 → 0 · MAG-LEV', '⬆ ASCENSEUR');

  // Sculpted Futuristic Octagonal Orbital Capsule Cab (`elevCabGroup`)
  const elevCabGroup = new THREE.Group();
  elevCabGroup.position.set(dnCenterX, 0, elevZ);
  // Chamfered octagonal deck base with glowing concentric plasma rings
  const elevFloor = new THREE.Mesh(
    track(new THREE.CylinderGeometry(elevHalfW * 1.03, elevHalfW * 0.96, 0.16, 8)),
    hullDarkMat
  );
  elevFloor.rotation.y = Math.PI / 8;
  elevFloor.position.y = -0.08;
  elevFloor.receiveShadow = true;
  const elevDeckInlay = new THREE.Mesh(
    track(new THREE.CylinderGeometry(elevHalfW * 0.86, elevHalfW * 0.86, 0.02, 8)),
    hullLightMat
  );
  elevDeckInlay.rotation.y = Math.PI / 8;
  elevDeckInlay.position.y = 0.006;
  const elevFloorHalo = new THREE.Mesh(
    track(new THREE.TorusGeometry(elevHalfW * 0.78, 0.018, 8, 8)),
    elevRailGlowMat
  );
  elevFloorHalo.rotation.x = Math.PI / 2;
  elevFloorHalo.rotation.z = Math.PI / 8;
  elevFloorHalo.position.y = 0.018;
  const elevFloorInnerHalo = new THREE.Mesh(
    track(new THREE.TorusGeometry(elevHalfW * 0.42, 0.014, 8, 24)),
    elevVioletGlowMat
  );
  elevFloorInnerHalo.rotation.x = Math.PI / 2;
  elevFloorInnerHalo.position.y = 0.018;

  // Aerodynamic octagonal canopy roof with dual concentric glowing orbital plasma rings
  const elevCeiling = new THREE.Mesh(
    track(new THREE.CylinderGeometry(elevHalfW * 0.82, elevHalfW * 1.05, 0.22, 8)),
    hullDarkMat
  );
  elevCeiling.rotation.y = Math.PI / 8;
  elevCeiling.position.y = 2.42;
  const elevGlowRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(elevHalfW * 0.72, 0.028, 8, 32)),
    ledCyanMat
  );
  elevGlowRing.rotation.x = Math.PI / 2;
  elevGlowRing.position.y = 2.29;
  const elevGlowRingInner = new THREE.Mesh(
    track(new THREE.TorusGeometry(elevHalfW * 0.36, 0.02, 8, 24)),
    elevVioletGlowMat
  );
  elevGlowRingInner.rotation.x = Math.PI / 2;
  elevGlowRingInner.position.y = 2.31;

  // 4 hairline translucent glass-edge ribs arching smoothly into the canopy ceiling (barely visible!)
  [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].forEach((ang) => {
    const r = elevHalfW * 0.94;
    const ribCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(Math.cos(ang) * r, 0.0, Math.sin(ang) * r),
      new THREE.Vector3(Math.cos(ang) * (r + 0.04), 1.2, Math.sin(ang) * (r + 0.04)),
      new THREE.Vector3(Math.cos(ang) * (r * 0.94), 2.36, Math.sin(ang) * (r * 0.94))
    );
    elevCabGroup.add(
      new THREE.Mesh(track(new THREE.TubeGeometry(ribCurve, 14, 0.011, 6, false)), elevSlimFrameMat)
    );
  });

  // Under-cab magnetic repulsor turbine & pulsing cyan plasma thrust cone
  const elevTurbine = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.56, 0.42, 0.16, 16)),
    hullDarkMat
  );
  elevTurbine.position.y = -0.22;
  const elevRepulsorMat = track(
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42 })
  );
  const elevUnderGlow = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.46, 0.55, 20, 1, true)),
    elevRepulsorMat
  );
  elevUnderGlow.rotation.x = Math.PI;
  elevUnderGlow.position.y = -0.52;

  // Sleek backlit side handrails + angled interior holographic destination readout console!
  [-1, 1].forEach((side) => {
    const railBar = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.022, 0.022, 1.05, 10)),
      trimSteelMat
    );
    railBar.rotation.x = Math.PI / 2;
    railBar.position.set(side * (elevHalfW - 0.16), 0.95, 0);
    const railGlow = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.018, 0.02, 0.98)),
      elevRailGlowMat
    );
    railGlow.position.set(side * (elevHalfW - 0.18), 0.93, 0);
    elevCabGroup.add(railBar, railGlow);
  });

  // Live holographic interior readout canvas updated during vertical rides
  const cabHudCanvas = document.createElement('canvas');
  cabHudCanvas.width = 256;
  cabHudCanvas.height = 384;
  const cabHudTex = track(new THREE.CanvasTexture(cabHudCanvas));
  cabHudTex.colorSpace = THREE.SRGBColorSpace;
  const drawCabHud = (statusLabel: string, frac0to1: number, dir: -1 | 0 | 1) => {
    const ctx = cabHudCanvas.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 384);
    ctx.fillStyle = 'rgba(4, 18, 36, 0.92)';
    ctx.fillRect(0, 0, 256, 384);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 368);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ORBITAL MAG-LEV', 128, 48);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText(dir < 0 ? '▼' : dir > 0 ? '▲' : '●', 128, 126);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(statusLabel, 128, 174);
    // Vertical glowing shaft depth progress bar
    ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.fillRect(102, 204, 52, 134);
    const fillH = Math.max(12, Math.round(frac0to1 * 130));
    const grad = ctx.createLinearGradient(0, 204, 0, 338);
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(1, '#818cf8');
    ctx.fillStyle = grad;
    ctx.fillRect(104, 336 - fillH, 48, fillH);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('N0 ROTONDE', 128, 198);
    ctx.fillText('N-1 COULOIR', 128, 360);
    cabHudTex.needsUpdate = true;
  };
  drawCabHud('NIVEAU 0', 1, 0);
  const cabHudMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.28, 0.42)),
    track(new THREE.MeshBasicMaterial({ map: cabHudTex, transparent: true, side: THREE.DoubleSide }))
  );
  cabHudMesh.position.set(elevHalfW - 0.14, 1.38, 0.0);
  cabHudMesh.rotation.y = -Math.PI / 2;
  elevCabGroup.add(
    elevFloor,
    elevDeckInlay,
    elevFloorHalo,
    elevFloorInnerHalo,
    elevCeiling,
    elevGlowRing,
    elevGlowRingInner,
    elevTurbine,
    elevUnderGlow,
    cabHudMesh
  );
  group.add(elevCabGroup);

  // Futuristic standing holographic call pedestals + click hit targets (Levels 0 & -1)
  const elevTopBtnMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x38bdf8, emissiveIntensity: 1.5, roughness: 0.15 })
  );
  const buildCallPedestal = (yBase: number, zPos: number, dirSign: 1 | -1) => {
    const ped = new THREE.Group();
    ped.position.set(dnCenterX + elevHalfW + 0.34, yBase, zPos);
    const stem = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 1.08, 0.11)), hullDarkMat);
    stem.position.y = 0.54;
    const head = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.36, 0.1)), trimSteelMat);
    head.position.set(0, 1.12, dirSign * 0.03);
    head.rotation.x = -dirSign * 0.32;
    const halo = new THREE.Mesh(track(new THREE.TorusGeometry(0.062, 0.012, 6, 20)), elevRailGlowMat);
    halo.position.set(0, 1.13, dirSign * 0.088);
    const btn = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16)), elevTopBtnMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0, 1.13, dirSign * 0.085);
    ped.add(stem, head, halo, btn);
    group.add(ped);
  };
  buildCallPedestal(0, elevZ + elevHalfD + 0.12, 1);
  buildCallPedestal(LOWER_DECK_Y, elevZ - elevHalfD - 0.12, -1);

  const elevTopHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.9, 2.5, 0.65)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  elevTopHit.position.set(dnCenterX, 1.22, elevZ + elevHalfD - 0.05);
  elevTopHit.layers.enable(1);
  elevTopHit.userData = { kind: 'elevator_down', label: '⬇ Prendre l’ascenseur mag-lev · Niveau -1 (Couloir)' };
  group.add(elevTopHit);
  interactHits.push(elevTopHit);

  const elevBotHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.9, 2.5, 0.65)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  elevBotHit.position.set(dnCenterX, LOWER_DECK_Y + 1.22, elevZ - elevHalfD + 0.05);
  elevBotHit.layers.enable(1);
  elevBotHit.userData = { kind: 'elevator_up', label: '⬆ Prendre l’ascenseur mag-lev · Niveau 0 (Rotonde)' };
  group.add(elevBotHit);
  interactHits.push(elevBotHit);

  let lastHudBucket = -1;
  let lastHudDir: -1 | 0 | 1 = 0;

  // Rear panoramic safety glass above Level 0 facing north
  const dnBackRail = new THREE.Mesh(
    track(new THREE.BoxGeometry(elevHalfW * 2, 0.055, 0.055)),
    trimSteelMat
  );
  dnBackRail.position.set(dnCenterX, 0.88, elevZ - elevHalfD);
  const dnBackGlass = new THREE.Mesh(
    track(new THREE.BoxGeometry(elevHalfW * 2, 0.88, 0.04)),
    railGlassMat
  );
  dnBackGlass.position.set(dnCenterX, 0.44, elevZ - elevHalfD);
  group.add(dnBackRail, dnBackGlass);

  // ============================================================
  // 3. LEVEL +1 — UPPER ROOM ABOVE ARRIVAL DOOR + 360° GLASS DOME
  // ============================================================
  const anteFloor = new THREE.Mesh(
    track(new THREE.BoxGeometry(10.6, 0.32, 4.9)),
    obsFloorMat
  );
  anteFloor.position.set(0, UPPER_DECK_Y - 0.16, -10.25);
  anteFloor.receiveShadow = true;
  group.add(anteFloor);

  const anteUnderGlow = new THREE.Mesh(
    track(new THREE.BoxGeometry(9.6, 0.07, 0.12)),
    ledAmberMat
  );
  anteUnderGlow.position.set(0, UPPER_DECK_Y - 0.33, -7.84);
  group.add(anteUnderGlow);

  // Overlook glass railing facing rotunda (leaves East stair landing x=[3.6..4.85] open!)
  const anteRailGlass = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.7, 0.9, 0.05)),
    railGlassMat
  );
  anteRailGlass.position.set(-0.82, UPPER_DECK_Y + 0.45, -7.84);
  const anteRailTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.75, 0.06, 0.08)),
    trimSteelMat
  );
  anteRailTop.position.set(-0.82, UPPER_DECK_Y + 0.92, -7.84);
  group.add(anteRailGlass, anteRailTop);

  // Sleek panoramic glass side rails for the antechamber instead of heavy opaque walls
  [-5.2, 5.2].forEach((sx) => {
    const sGlass = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.05, 3.6, 4.8)),
      clearSpaceGlassMat
    );
    sGlass.position.set(sx, UPPER_DECK_Y + 1.8, -10.25);
    sGlass.renderOrder = 2;
    group.add(sGlass);
    const sRail = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.08, 0.07, 4.8)),
      trimSteelMat
    );
    sRail.position.set(sx, UPPER_DECK_Y + 0.92, -10.25);
    group.add(sRail);
  });

  // Compact overhead canopy beam over antechamber (glass skylight keeps view open!)
  const anteCeil = new THREE.Mesh(
    track(new THREE.BoxGeometry(10.6, 0.14, 4.8)),
    clearSpaceGlassMat
  );
  anteCeil.position.set(0, UPPER_DECK_Y + 3.65, -10.25);
  anteCeil.renderOrder = 2;
  group.add(anteCeil);

  [-2.6, 2.6].forEach((lx) => {
    const strip = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.12, 0.05, 4.4)),
      ledAmberMat
    );
    strip.position.set(lx, UPPER_DECK_Y + 3.56, -10.25);
    group.add(strip);
  });

  // Display consoles flanking the upper room
  [-3.85, 3.85].forEach((cx, idx) => {
    const desk = new THREE.Group();
    desk.position.set(cx, UPPER_DECK_Y, -10.6);
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.88, 0.58)), hullLightMat);
    body.position.y = 0.44;
    desk.add(body);
    const scr = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.32, 0.64)),
      track(
        new THREE.MeshBasicMaterial({
          map: track(
            makeHoloScreenTexture(
              idx === 0 ? 'ORBITAL NAV' : 'DÔME 360° ESPACE',
              idx === 0
                ? ['ALTITUDE : 408.4 km', 'INCLINAISON : 51.6°', 'VUE : 360° LIBRE']
                : ['VERRE : OPTIQUE PUR', 'COUPLE : 1.01 ATM', 'PANORAMA : TOTAL'],
              idx === 0 ? '#38bdf8' : '#fbbf24',
              maxAnisotropy
            )
          ),
        })
      )
    );
    scr.position.set(0, 1.24, 0.08);
    scr.rotation.x = -0.18;
    desk.add(scr);
    group.add(desk);
  });

  // Transparent blast-glass doorway leading straight onto the 360° Observatory Skybridge
  [-3.5, 3.5].forEach((wx) => {
    const glassPart = new THREE.Mesh(
      track(new THREE.PlaneGeometry(3.4, 3.6)),
      clearSpaceGlassMat
    );
    glassPart.position.set(wx, UPPER_DECK_Y + 1.8, -12.6);
    glassPart.renderOrder = 2;
    group.add(glassPart);
  });

  createSlidingDoor({
    id: 'observatory_door',
    label: 'Ouvrir le Dôme 360°',
    roomLabel: 'Observatoire 360°',
    kicker: 'Passerelle · Vue Espace Totale',
    accentHex: '#fbbf24',
    accentColor: 0xf59e0b,
    x: 0,
    y: UPPER_DECK_Y,
    z: -12.6,
    axis: 'x',
    rotY: 0,
    width: 3.1,
    height: 2.95,
  });

  // --- GLASS SKYBRIDGE connecting Antechamber (z=-12.6) to Circular 360° Dome ---
  const bridgeFloor = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.6, 0.24, 1.9)),
    obsFloorMat
  );
  bridgeFloor.position.set(0, UPPER_DECK_Y - 0.12, -13.45);
  group.add(bridgeFloor);
  [-1.78, 1.78].forEach((bx) => {
    const bGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.9, 1.8)), railGlassMat);
    bGlass.position.set(bx, UPPER_DECK_Y + 0.45, -13.45);
    const bRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.06, 1.82)), trimSteelMat);
    bRail.position.set(bx, UPPER_DECK_Y + 0.92, -13.45);
    group.add(bGlass, bRail);
  });

  // --- TRUE 360° CIRCULAR GLASS OBSERVATORY DOME (center = 0, 4.6, -21.6 | R = 8.4m) ---
  const obsFloorCircle = new THREE.Mesh(
    track(new THREE.CylinderGeometry(OBS_RADIUS, OBS_RADIUS - 0.25, 0.34, 48)),
    obsFloorMat
  );
  obsFloorCircle.position.set(OBS_CENTER_X, UPPER_DECK_Y - 0.17, OBS_CENTER_Z);
  obsFloorCircle.receiveShadow = true;
  group.add(obsFloorCircle);

  // Subtle glowing amber compass ring inlaid around the deck perimeter
  const obsCompassRing = new THREE.Mesh(
    track(new THREE.RingGeometry(OBS_RADIUS - 0.85, OBS_RADIUS - 0.72, 64)),
    ledAmberMat
  );
  obsCompassRing.rotation.x = -Math.PI * 0.5;
  obsCompassRing.position.set(OBS_CENTER_X, UPPER_DECK_Y + 0.015, OBS_CENTER_Z);
  group.add(obsCompassRing);

  // Low perimeter knee-curb + full 360° ultra-clear curved glass wall (no solid walls anywhere!)
  const obsWallH = 2.45;
  const obsGlassWall = new THREE.Mesh(
    track(new THREE.CylinderGeometry(OBS_RADIUS, OBS_RADIUS, obsWallH, 48, 1, true)),
    clearSpaceGlassMat
  );
  obsGlassWall.position.set(OBS_CENTER_X, UPPER_DECK_Y + obsWallH * 0.5, OBS_CENTER_Z);
  obsGlassWall.renderOrder = 2;
  group.add(obsGlassWall);

  // Full 360° hemispherical glass sky-dome overhead!
  const obsDomeGlass = new THREE.Mesh(
    track(new THREE.SphereGeometry(OBS_RADIUS, 44, 20, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    clearSpaceGlassMat
  );
  obsDomeGlass.position.set(OBS_CENTER_X, UPPER_DECK_Y + obsWallH, OBS_CENTER_Z);
  obsDomeGlass.renderOrder = 2;
  group.add(obsDomeGlass);

  // Equatorial sleek steel structural ring + ultra-thin radial ribs for 95% unobstructed sky
  const eqRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(OBS_RADIUS, 0.1, 10, 64)),
    trimSteelMat
  );
  eqRing.rotation.x = Math.PI * 0.5;
  eqRing.position.set(OBS_CENTER_X, UPPER_DECK_Y + obsWallH, OBS_CENTER_Z);
  group.add(eqRing);

  const zenithRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.15, 0.08, 10, 32)),
    trimSteelMat
  );
  zenithRing.rotation.x = Math.PI * 0.5;
  zenithRing.position.set(OBS_CENTER_X, UPPER_DECK_Y + obsWallH + OBS_RADIUS - 0.12, OBS_CENTER_Z);
  group.add(zenithRing);

  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8 + Math.PI / 8; // avoids blocking straight South entrance
    const ribArch = new THREE.Mesh(
      track(new THREE.TorusGeometry(OBS_RADIUS, 0.048, 8, 28, Math.PI * 0.5)),
      trimSteelMat
    );
    ribArch.position.set(OBS_CENTER_X, UPPER_DECK_Y + obsWallH, OBS_CENTER_Z);
    ribArch.rotation.y = a;
    group.add(ribArch);

    const post = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.048, 0.055, obsWallH, 8)),
      trimSteelMat
    );
    post.position.set(
      OBS_CENTER_X + Math.cos(a) * OBS_RADIUS,
      UPPER_DECK_Y + obsWallH * 0.5,
      OBS_CENTER_Z - Math.sin(a) * OBS_RADIUS
    );
    group.add(post);
  }

  // Sleek 360° glass waist-high safety rail (leaves narrow gap at South skybridge entrance)
  const gapAngle = 0.23; // half-angle open toward +Z skybridge
  const railArcLen = Math.PI * 2 - gapAngle * 2;
  const obsSafetyRailGlass = new THREE.Mesh(
    track(new THREE.CylinderGeometry(OBS_RADIUS - 0.42, OBS_RADIUS - 0.42, 0.86, 48, 1, true, gapAngle, railArcLen)),
    railGlassMat
  );
  obsSafetyRailGlass.position.set(OBS_CENTER_X, UPPER_DECK_Y + 0.43, OBS_CENTER_Z);
  obsSafetyRailGlass.renderOrder = 2;
  const obsSafetyTop = new THREE.Mesh(
    track(new THREE.TorusGeometry(OBS_RADIUS - 0.42, 0.036, 8, 56, railArcLen)),
    trimSteelMat
  );
  obsSafetyTop.rotation.x = Math.PI * 0.5;
  obsSafetyTop.rotation.z = Math.PI * 0.5 + gapAngle;
  obsSafetyTop.position.set(OBS_CENTER_X, UPPER_DECK_Y + 0.88, OBS_CENTER_Z);
  group.add(obsSafetyRailGlass, obsSafetyTop);

  // Sculpted curved benches facing outward in 4 directions around the dome
  [Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.25, -Math.PI * 0.75].forEach((ba) => {
    const bench = new THREE.Group();
    bench.position.set(
      OBS_CENTER_X + Math.cos(ba) * 4.5,
      UPPER_DECK_Y,
      OBS_CENTER_Z + Math.sin(ba) * 4.5
    );
    bench.lookAt(OBS_CENTER_X, UPPER_DECK_Y, OBS_CENTER_Z);
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.12, 0.65)), hullLightMat);
    seat.position.y = 0.46;
    const cushion = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.96, 0.08, 0.54)),
      track(new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.82 }))
    );
    cushion.position.y = 0.54;
    const legL = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.44, 0.5)), trimSteelMat);
    legL.position.set(-0.78, 0.22, 0);
    const legR = legL.clone();
    legR.position.x = 0.78;
    bench.add(seat, cushion, legL, legR);
    group.add(bench);
  });

  // Central holographic planetarium table in the Observatory Dome
  const holoTable = new THREE.Group();
  holoTable.position.set(OBS_CENTER_X, UPPER_DECK_Y, OBS_CENTER_Z);
  const hPedestal = new THREE.Mesh(track(new THREE.CylinderGeometry(1.05, 1.24, 0.82, 24)), hullLightMat);
  hPedestal.position.y = 0.41;
  const hRim = new THREE.Mesh(track(new THREE.TorusGeometry(1.06, 0.04, 10, 32)), ledCyanMat);
  hRim.rotation.x = Math.PI * 0.5;
  hRim.position.y = 0.83;
  const holoPlanet = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.4, 24, 18)),
    track(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.68,
      })
    )
  );
  holoPlanet.position.y = 1.5;
  const holoOrbit = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.72, 0.014, 8, 40)),
    ledAmberMat
  );
  holoOrbit.position.y = 1.5;
  holoOrbit.rotation.x = 0.65;
  holoTable.add(hPedestal, hRim, holoPlanet, holoOrbit);
  group.add(holoTable);

  // Composite Observatory Brass & Titanium Telescope pointing toward Véga & Altaïr
  const scopeGroup = new THREE.Group();
  scopeGroup.position.set(OBS_CENTER_X + 3.45, UPPER_DECK_Y, OBS_CENTER_Z - 3.35);
  scopeGroup.rotation.y = -0.68;

  const brassMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4a045, roughness: 0.24, metalness: 0.88 })
  );
  const scopeShadow = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.75, 18)),
    track(
      new THREE.MeshBasicMaterial({
        color: 0x020617,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
    )
  );
  scopeShadow.rotation.x = -Math.PI * 0.5;
  scopeShadow.position.y = 0.015;
  scopeGroup.add(scopeShadow);

  // Heavy tripod legs grounded flush at y = 0
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.045, 1.38, 8)), trimSteelMat);
    leg.position.set(Math.cos(a) * 0.34, 0.65, Math.sin(a) * 0.34);
    leg.rotation.z = -Math.cos(a) * 0.34;
    leg.rotation.x = Math.sin(a) * 0.34;
    scopeGroup.add(leg);
  }
  const mountHub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 0.24, 16)), hullDarkMat);
  mountHub.position.y = 1.24;
  const scopeTubePivot = new THREE.Group();
  scopeTubePivot.position.set(0, 1.44, 0);
  // Positive X rotation lifts the front lens (-Z) steeply upward toward the starry sky & nebula!
  scopeTubePivot.rotation.x = 0.62;
  const mainTube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.115, 0.09, 1.52, 20)), brassMat);
  mainTube.rotation.x = Math.PI * 0.5;
  const dewShield = new THREE.Mesh(track(new THREE.CylinderGeometry(0.135, 0.125, 0.32, 20)), hullDarkMat);
  dewShield.rotation.x = Math.PI * 0.5;
  dewShield.position.z = -0.82;
  const lensGlass = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.11, 18)),
    track(new THREE.MeshBasicMaterial({ color: 0x7dd3fc }))
  );
  lensGlass.position.z = -0.985;
  lensGlass.rotation.y = Math.PI;
  const eyepiece = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.055, 0.22, 12)), trimSteelMat);
  eyepiece.rotation.x = Math.PI * 0.5;
  eyepiece.position.z = 0.84;
  const finder = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 10)), brassMat);
  finder.rotation.x = Math.PI * 0.5;
  finder.position.set(0.14, 0.14, -0.05);
  const scopeAuraRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.015, 8, 28)), ledAmberMat);
  scopeAuraRing.position.z = 0.72;
  scopeTubePivot.add(mainTube, dewShield, lensGlass, eyepiece, finder, scopeAuraRing);
  scopeGroup.add(mountHub, scopeTubePivot);

  const scopeHit = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 2.2, 1.8)), hitMat);
  scopeHit.position.set(0, 1.15, 0);
  scopeHit.layers.set(1);
  scopeHit.userData = {
    kind: 'obs_telescope',
    label: '🔭 Télescope (Légende de Véga & Altaïr)',
  };
  scopeGroup.add(scopeHit);
  interactHits.push(scopeHit);
  group.add(scopeGroup);

  // Exterior 360° Sky Highlights: multiple nebulas & celestial bodies around all sides of the dome!
  const nebNorthTex = track(
    makeNebulaBackdropTexture('rgba(56,189,248,0.28)', 'rgba(99,102,241,0.14)', 'rgba(244,114,182,0.18)')
  );
  const nebNorth = new THREE.Mesh(
    track(new THREE.PlaneGeometry(118, 58)),
    track(
      new THREE.MeshBasicMaterial({
        map: nebNorthTex,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    )
  );
  nebNorth.position.set(-14, 18, -110);
  group.add(nebNorth);

  const nebEastTex = track(
    makeNebulaBackdropTexture('rgba(45,212,191,0.24)', 'rgba(56,189,248,0.12)', 'rgba(167,139,250,0.2)')
  );
  const nebEast = new THREE.Mesh(
    track(new THREE.PlaneGeometry(98, 52)),
    track(
      new THREE.MeshBasicMaterial({
        map: nebEastTex,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    )
  );
  nebEast.position.set(92, 26, -24);
  nebEast.rotation.y = -Math.PI * 0.5;
  group.add(nebEast);

  const nebWest = new THREE.Mesh(
    track(new THREE.PlaneGeometry(98, 52)),
    track(
      new THREE.MeshBasicMaterial({
        map: nebNorthTex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    )
  );
  nebWest.position.set(-96, 22, -20);
  nebWest.rotation.y = Math.PI * 0.5;
  group.add(nebWest);

  const distantRingedGroup = new THREE.Group();
  distantRingedGroup.position.set(-36, 16, -94);
  const dPlanet = new THREE.Mesh(
    track(new THREE.SphereGeometry(8.2, 32, 22)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x92400e,
        emissive: 0x451a03,
        emissiveIntensity: 0.35,
        roughness: 0.72,
        fog: false,
      })
    )
  );
  const dRings = new THREE.Mesh(
    track(new THREE.RingGeometry(10.8, 16.5, 48)),
    track(
      new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
        fog: false,
      })
    )
  );
  dRings.rotation.set(Math.PI * 0.4, 0.25, 0.15);
  distantRingedGroup.add(dPlanet, dRings);
  group.add(distantRingedGroup);

  // --- Discreet Observatory Easter Egg #1 (INSIDE): tiny Astronaut Rubber Duck on NW window rim ---
  const duckGroup = new THREE.Group();
  duckGroup.position.set(-4.65, UPPER_DECK_Y, -26.85);
  duckGroup.rotation.y = 0.65;
  const duckYellowMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.36, metalness: 0.04 })
  );
  const duckOrangeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45, metalness: 0.04 })
  );
  const duckBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.115, 14, 10)), duckYellowMat);
  duckBody.scale.set(0.92, 0.72, 1.18);
  duckBody.position.y = 0.085;
  const duckTail = new THREE.Mesh(track(new THREE.ConeGeometry(0.05, 0.09, 8)), duckYellowMat);
  duckTail.rotation.x = -0.85;
  duckTail.position.set(0, 0.13, -0.12);
  const duckHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.072, 12, 10)), duckYellowMat);
  duckHead.position.set(0, 0.195, 0.075);
  const duckBeak = new THREE.Mesh(track(new THREE.BoxGeometry(0.048, 0.018, 0.058)), duckOrangeMat);
  duckBeak.position.set(0, 0.184, 0.145);
  const duckEyeGeo = track(new THREE.SphereGeometry(0.011, 8, 6));
  const duckEyeMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 }));
  [-0.03, 0.03].forEach((ex) => {
    const e = new THREE.Mesh(duckEyeGeo, duckEyeMat);
    e.position.set(ex, 0.212, 0.132);
    duckGroup.add(e);
  });
  const duckCollar = new THREE.Mesh(track(new THREE.TorusGeometry(0.076, 0.011, 8, 18)), trimSteelMat);
  duckCollar.rotation.x = Math.PI * 0.5;
  duckCollar.position.set(0, 0.142, 0.075);
  const duckHelmet = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.098, 16, 12)),
    track(
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.34,
        roughness: 0.08,
        metalness: 0.12,
        depthWrite: false,
      })
    )
  );
  duckHelmet.position.set(0, 0.205, 0.075);
  duckHelmet.renderOrder = 3;
  const duckPack = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.1, 0.05)), sterileWhiteMat);
  duckPack.position.set(0, 0.125, -0.05);
  const duckHit = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.45, 0.45)), hitMat);
  duckHit.position.y = 0.18;
  duckHit.layers.set(1);
  duckHit.userData = {
    kind: 'easter_quip',
    label: 'Canard cosmonaute',
    quip: 'Coin-coin en apesanteur ! Ce canard a été nommé chef de la sécurité… personne ne sait pourquoi.',
  };
  duckGroup.add(duckBody, duckTail, duckHead, duckBeak, duckCollar, duckHelmet, duckPack, duckHit);
  interactHits.push(duckHit);
  group.add(duckGroup);

  // Soft warm key light inside the Observatory Dome
  const obsLight = new THREE.PointLight(0xfde68a, 3.0, 22, 1.3);
  obsLight.position.set(OBS_CENTER_X, UPPER_DECK_Y + 4.8, OBS_CENTER_Z);
  group.add(obsLight);

  // ============================================================
  // 4. LEVEL -1 — CORRIDOR, 4 DOORS, 4 HIGH-DETAIL ROOMS + REACTOR
  // ============================================================
  const lowerFloorY = LOWER_DECK_Y;
  const corrCeilY = LOWER_DECK_Y + 3.6;

  // Lower Vestibule (x=[-5.2..2.4], z=[-12.4..-8.2])
  const vestFloor = new THREE.Mesh(
    track(new THREE.BoxGeometry(7.8, 0.32, 4.4)),
    corrFloorMat
  );
  vestFloor.position.set(-1.4, lowerFloorY - 0.16, -10.3);
  vestFloor.receiveShadow = true;
  group.add(vestFloor);

  const vestCeil = new THREE.Mesh(
    track(new THREE.BoxGeometry(7.8, 0.28, 4.4)),
    ceilingMat
  );
  vestCeil.position.set(-1.4, corrCeilY + 0.14, -10.3);
  group.add(vestCeil);

  const vestSouthEast = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.05, 3.8, 0.26)),
    hullDarkMat
  );
  vestSouthEast.position.set(-0.62, lowerFloorY + 1.9, -8.2);
  const vestWestWall = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.26, 3.8, 4.4)),
    hullDarkMat
  );
  vestWestWall.position.set(-5.25, lowerFloorY + 1.9, -10.3);
  const vestEastWall = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.26, 3.8, 4.4)),
    hullDarkMat
  );
  vestEastWall.position.set(2.4, lowerFloorY + 1.9, -10.3);
  const vestNorthWest = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.0, 3.8, 0.26)),
    hullDarkMat
  );
  vestNorthWest.position.set(-3.8, lowerFloorY + 1.9, -12.4);
  group.add(vestSouthEast, vestWestWall, vestEastWall, vestNorthWest);

  const corrEntrySign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.2, 0.72)),
    track(
      new THREE.MeshBasicMaterial({
        map: track(
          makeRoomSignTexture('Niveau -1 · Secteur B', 'Couloir des équipages & systèmes', '#38bdf8', maxAnisotropy)
        ),
      })
    )
  );
  corrEntrySign.position.set(0, lowerFloorY + 3.05, -12.2);
  group.add(corrEntrySign);

  // Main Corridor (x=[-2.3..2.3], z=[-35.0..-12.4])
  const corrLen = 22.8;
  const corrCenterZ = -23.7;
  const corrFloor = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.8, 0.32, corrLen)),
    corrFloorMat
  );
  corrFloor.position.set(0, lowerFloorY - 0.16, corrCenterZ);
  corrFloor.receiveShadow = true;
  group.add(corrFloor);

  const corrCeil = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.8, 0.28, corrLen)),
    ceilingMat
  );
  corrCeil.position.set(0, corrCeilY + 0.14, corrCenterZ);
  group.add(corrCeil);

  [-1.65, 1.65].forEach((lx) => {
    const strip = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.08, 0.025, corrLen - 0.8)),
      ledCyanMat
    );
    strip.position.set(lx, lowerFloorY + 0.015, corrCenterZ);
    group.add(strip);
  });

  for (let rz = -14; rz >= -33; rz -= 3.8) {
    const archTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(4.65, 0.24, 0.36)),
      hullLightMat
    );
    archTop.position.set(0, corrCeilY - 0.12, rz);
    group.add(archTop);

    const lightTube = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.2, 0.06, 0.12)),
      ledWhiteMat
    );
    lightTube.position.set(0, corrCeilY - 0.22, rz);
    group.add(lightTube);
  }

  const buildCorridorWallSeg = (x: number, z1: number, z2: number) => {
    const segLen = Math.abs(z2 - z1);
    const segZ = (z1 + z2) * 0.5;
    const mesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.28, 3.8, segLen)),
      hullDarkMat
    );
    mesh.position.set(x, lowerFloorY + 1.9, segZ);
    group.add(mesh);
  };
  [-2.35, 2.35].forEach((wx) => {
    buildCorridorWallSeg(wx, -12.4, -15.8);
    buildCorridorWallSeg(wx, -18.2, -21.25);
    buildCorridorWallSeg(wx, -22.75, -25.8);
    buildCorridorWallSeg(wx, -28.2, -35.0);
    [-17.0, -27.0].forEach((dz) => {
      const hdr = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.28, 1.05, 2.4)),
        hullDarkMat
      );
      hdr.position.set(wx, lowerFloorY + 3.28, dz);
      group.add(hdr);
    });
    // Header & doorway frame above the 2 storage rooms at z = -22.0 (opening 1.5m wide)
    const stHdr = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.28, 1.25, 1.5)),
      hullDarkMat
    );
    stHdr.position.set(wx, lowerFloorY + 3.18, -22.0);
    group.add(stHdr);
    [-21.25, -22.75].forEach((jz) => {
      const jamb = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.32, 2.55, 0.14)),
        trimSteelMat
      );
      jamb.position.set(wx, lowerFloorY + 1.275, jz);
      group.add(jamb);
    });
    const lintel = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.32, 0.14, 1.64)),
      trimSteelMat
    );
    lintel.position.set(wx, lowerFloorY + 2.55, -22.0);
    group.add(lintel);
  });

  const corrLight1 = new THREE.PointLight(0xbae6fd, 2.8, 16, 1.4);
  corrLight1.position.set(0, corrCeilY - 0.6, -15.5);
  const corrLight2 = new THREE.PointLight(0xe0f2fe, 2.6, 16, 1.4);
  corrLight2.position.set(0, corrCeilY - 0.6, -24.5);
  const corrLight3 = new THREE.PointLight(0x38bdf8, 3.2, 16, 1.3);
  corrLight3.position.set(0, corrCeilY - 0.6, -32.8);
  group.add(corrLight1, corrLight2, corrLight3);

  // Reactor Core Viewing Window at end of corridor
  const reactorGlass = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.6, 3.4)),
    clearSpaceGlassMat
  );
  reactorGlass.position.set(0, lowerFloorY + 1.75, -35.0);
  reactorGlass.renderOrder = 2;
  group.add(reactorGlass);

  const reactorRail = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.4, 0.92, 0.08)),
    railGlassMat
  );
  reactorRail.position.set(0, lowerFloorY + 0.46, -34.55);
  const reactorRailTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.5, 0.07, 0.12)),
    trimSteelMat
  );
  reactorRailTop.position.set(0, lowerFloorY + 0.94, -34.55);
  group.add(reactorRail, reactorRailTop);

  const reactorChamber = new THREE.Mesh(
    track(new THREE.CylinderGeometry(4.8, 4.8, 8.2, 24, 1, true)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x081326,
        roughness: 0.55,
        metalness: 0.6,
        side: THREE.BackSide,
      })
    )
  );
  reactorChamber.position.set(0, lowerFloorY + 1.8, -40.2);
  group.add(reactorChamber);

  const reactorCore = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.95, 0.95, 6.4, 20)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 2.2,
        roughness: 0.15,
      })
    )
  );
  reactorCore.position.set(0, lowerFloorY + 1.8, -40.2);
  group.add(reactorCore);

  const reactorRings: THREE.Mesh[] = [];
  [-0.9, 0.3, 1.5].forEach((ry) => {
    const rMesh = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.7, 0.14, 10, 32)),
      trimSteelMat
    );
    rMesh.rotation.x = Math.PI * 0.5;
    rMesh.position.set(0, lowerFloorY + 1.8 + ry, -40.2);
    group.add(rMesh);
    reactorRings.push(rMesh);
  });

  // ============================================================
  // 5. FOUR DETAILED ROOMS OFF THE CORRIDOR
  // ============================================================
  const buildRoomShell = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    side: 'west' | 'east',
    accentColor: number,
    floorOverrideMat?: THREE.Material
  ) => {
    const rFloor = new THREE.Mesh(
      track(new THREE.BoxGeometry(w, 0.3, d)),
      floorOverrideMat ?? corrFloorMat
    );
    rFloor.position.set(cx, lowerFloorY - 0.15, cz);
    rFloor.receiveShadow = true;
    group.add(rFloor);

    const rCeil = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.28, d)), ceilingMat);
    rCeil.position.set(cx, corrCeilY + 0.14, cz);
    group.add(rCeil);

    [-d * 0.5, d * 0.5].forEach((dz) => {
      const nw = new THREE.Mesh(track(new THREE.BoxGeometry(w, 3.8, 0.26)), hullDarkMat);
      nw.position.set(cx, lowerFloorY + 1.9, cz + dz);
      group.add(nw);
    });

    const outerX = side === 'west' ? cx - w * 0.5 : cx + w * 0.5;
    const oWallTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 1.15, d)), hullDarkMat);
    oWallTop.position.set(outerX, lowerFloorY + 3.22, cz);
    const oWallBot = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 1.2, d)), hullDarkMat);
    oWallBot.position.set(outerX, lowerFloorY + 0.6, cz);
    const oWallN = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 1.5, 2.2)), hullDarkMat);
    oWallN.position.set(outerX, lowerFloorY + 1.95, cz - d * 0.5 + 1.1);
    const oWallS = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 1.5, 2.2)), hullDarkMat);
    oWallS.position.set(outerX, lowerFloorY + 1.95, cz + d * 0.5 - 1.1);
    const rGlass = new THREE.Mesh(
      track(new THREE.PlaneGeometry(d - 4.4, 1.45)),
      clearSpaceGlassMat
    );
    rGlass.position.set(outerX, lowerFloorY + 1.92, cz);
    rGlass.rotation.y = Math.PI * 0.5;
    rGlass.renderOrder = 2;
    group.add(oWallTop, oWallBot, oWallN, oWallS, rGlass);

    const light = new THREE.PointLight(accentColor, 2.6, 12, 1.35);
    light.position.set(cx, corrCeilY - 0.55, cz);
    group.add(light);
  };

  // --- TWO EMPTY STORAGE ROOMS FILLED WITH CARDBOARD BOXES (z = -22.0, west & east) ---
  const makeCardboardTexture = (withFragile: boolean): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = withFragile ? '#b88b58' : '#a97b49';
    ctx.fillRect(0, 0, 256, 256);
    // Subtle corrugated kraft paper grain
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92,58,28,0.12)' : 'rgba(232,202,160,0.10)';
      ctx.fillRect(0, i * 4, 256, 2);
    }
    // Box flap seam + packing tape across center
    ctx.fillStyle = 'rgba(72,44,20,0.45)';
    ctx.fillRect(0, 125, 256, 4);
    ctx.fillStyle = 'rgba(218,188,142,0.72)';
    ctx.fillRect(0, 108, 256, 36);
    ctx.fillStyle = 'rgba(130,96,58,0.22)';
    ctx.fillRect(0, 108, 256, 3);
    ctx.fillRect(0, 141, 256, 3);
    // White shipping barcode label
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(22, 26, 86, 52);
    ctx.fillStyle = '#1e293b';
    for (let bx = 30; bx < 100; bx += 6) {
      ctx.fillRect(bx, 34, (bx % 12 === 0 ? 4 : 2), 26);
    }
    ctx.font = 'bold 9px monospace';
    ctx.fillText(withFragile ? 'FRG-042' : 'STK-209', 30, 71);
    if (withFragile) {
      // Small red fragile arrow icons
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.moveTo(205, 32);
      ctx.lineTo(192, 56);
      ctx.lineTo(218, 56);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(202, 56, 6, 18);
      ctx.fillRect(190, 78, 30, 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };
  const cardboardMatA = track(
    new THREE.MeshStandardMaterial({
      map: track(makeCardboardTexture(false)),
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  const cardboardMatB = track(
    new THREE.MeshStandardMaterial({
      map: track(makeCardboardTexture(true)),
      roughness: 0.9,
      metalness: 0.02,
    })
  );
  const cardboardLightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc29869,
      roughness: 0.93,
      metalness: 0.02,
    })
  );
  const palletWoodMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x6b4c2f,
      roughness: 0.95,
      metalness: 0.02,
    })
  );
  const storageFloorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e2530,
      roughness: 0.78,
      metalness: 0.28,
    })
  );

  const buildStorageRoom = (side: 'west' | 'east') => {
    const dir = side === 'west' ? -1 : 1;
    const cx = dir * 6.05;
    const w = 7.5;
    const d = 2.4;
    const cz = -22.0;

    // Floor, ceiling & outer bulkhead wall (north/south walls shared flush with adjacent rooms)
    const stFloor = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.3, d)), storageFloorMat);
    stFloor.position.set(cx, lowerFloorY - 0.15, cz);
    stFloor.receiveShadow = true;
    const stCeil = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.28, d)), ceilingMat);
    stCeil.position.set(cx, corrCeilY + 0.14, cz);
    const outerWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 3.8, d)), hullDarkMat);
    outerWall.position.set(dir * 9.8, lowerFloorY + 1.9, cz);
    // Warm utilitarian storage strip light
    const stLightBar = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.6, 0.06, 0.16)),
      ledAmberMat
    );
    stLightBar.position.set(cx, corrCeilY - 0.08, cz);
    const stPtLight = new THREE.PointLight(0xfde68a, 2.2, 9.5, 1.45);
    stPtLight.position.set(dir * 5.2, corrCeilY - 0.55, cz);
    group.add(stFloor, stCeil, outerWall, stLightBar, stPtLight);

    // Doorway sign facing corridor
    const signTex = track(
      makeRoomSignTexture(
        side === 'west' ? 'Stockage A · Niveau -1' : 'Stockage B · Niveau -1',
        'Réserve & Cartons',
        '#f59e0b',
        maxAnisotropy
      )
    );
    const signMesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.5, 0.42)),
      track(new THREE.MeshBasicMaterial({ map: signTex }))
    );
    signMesh.position.set(dir * 2.19, lowerFloorY + 2.95, cz);
    signMesh.rotation.y = side === 'west' ? Math.PI * 0.5 : -Math.PI * 0.5;
    group.add(signMesh);

    // Low wooden shipping pallets lining the floor
    [dir * 5.2, dir * 7.2, dir * 8.9].forEach((px) => {
      const pallet = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.1, 1.5)), palletWoodMat);
      pallet.position.set(px, lowerFloorY + 0.05, cz);
      group.add(pallet);
    });

    // Dense natural stacks of corrugated cardboard boxes filling the empty storage room
    const boxDefs: Array<[number, number, number, number, number, number, number, number]> =
      side === 'west'
        ? [
            // [xOffsetFromDoor, yBase, zOff, sx, sy, sz, rotY, matIdx]
            [-3.9, 0.1, -0.45, 0.72, 0.54, 0.62, 0.08, 0],
            [-3.9, 0.64, -0.44, 0.62, 0.46, 0.54, -0.14, 1],
            [-3.9, 1.1, -0.42, 0.5, 0.38, 0.46, 0.22, 2],
            [-4.1, 0.1, 0.46, 0.66, 0.48, 0.56, -0.09, 1],
            [-4.1, 0.58, 0.48, 0.58, 0.44, 0.48, 0.16, 0],
            [-5.1, 0.1, -0.5, 0.78, 0.62, 0.68, -0.05, 0],
            [-5.1, 0.72, -0.48, 0.7, 0.52, 0.58, 0.11, 2],
            [-5.1, 1.24, -0.46, 0.56, 0.42, 0.5, -0.18, 1],
            [-5.15, 0.1, 0.44, 0.74, 0.56, 0.62, 0.07, 1],
            [-5.15, 0.66, 0.45, 0.64, 0.48, 0.54, -0.12, 0],
            [-5.15, 1.14, 0.46, 0.5, 0.36, 0.44, 0.25, 2],
            [-6.35, 0.1, -0.44, 0.84, 0.66, 0.72, 0.04, 1],
            [-6.35, 0.76, -0.44, 0.72, 0.56, 0.62, -0.07, 0],
            [-6.35, 1.32, -0.42, 0.62, 0.48, 0.52, 0.13, 1],
            [-6.35, 1.8, -0.44, 0.48, 0.36, 0.42, -0.2, 2],
            [-6.35, 0.1, 0.44, 0.8, 0.6, 0.68, -0.06, 0],
            [-6.35, 0.7, 0.44, 0.68, 0.52, 0.58, 0.09, 2],
            [-6.35, 1.22, 0.44, 0.56, 0.44, 0.48, -0.15, 1],
            [-2.9, 0.0, -0.66, 0.58, 0.44, 0.48, 0.14, 2],
            [-2.9, 0.44, -0.65, 0.48, 0.36, 0.42, -0.22, 1],
            [-2.85, 0.0, 0.64, 0.56, 0.46, 0.46, -0.18, 0],
            [-2.85, 0.46, 0.64, 0.44, 0.34, 0.38, 0.27, 2],
            [-1.75, 0.0, -0.7, 0.54, 0.42, 0.44, 0.19, 1],
            [-1.65, 0.0, 0.7, 0.52, 0.38, 0.44, -0.12, 0],
            [-1.65, 0.38, 0.7, 0.42, 0.32, 0.36, 0.24, 2],
          ]
        : [
            [3.9, 0.1, -0.46, 0.74, 0.56, 0.62, -0.08, 1],
            [3.9, 0.66, -0.44, 0.62, 0.48, 0.54, 0.15, 0],
            [3.9, 1.14, -0.44, 0.5, 0.38, 0.44, -0.21, 2],
            [4.05, 0.1, 0.46, 0.68, 0.5, 0.58, 0.11, 0],
            [4.05, 0.6, 0.45, 0.58, 0.42, 0.5, -0.17, 1],
            [5.1, 0.1, -0.48, 0.8, 0.64, 0.68, 0.06, 2],
            [5.1, 0.74, -0.46, 0.68, 0.52, 0.58, -0.12, 1],
            [5.1, 1.26, -0.45, 0.54, 0.42, 0.48, 0.19, 0],
            [5.15, 0.1, 0.44, 0.76, 0.58, 0.64, -0.07, 0],
            [5.15, 0.68, 0.44, 0.64, 0.48, 0.54, 0.13, 2],
            [5.15, 1.16, 0.44, 0.52, 0.38, 0.46, -0.24, 1],
            [6.35, 0.1, -0.44, 0.84, 0.66, 0.72, -0.04, 0],
            [6.35, 0.76, -0.44, 0.72, 0.54, 0.62, 0.09, 1],
            [6.35, 1.3, -0.44, 0.6, 0.48, 0.52, -0.15, 2],
            [6.35, 1.78, -0.44, 0.48, 0.38, 0.42, 0.21, 0],
            [6.35, 0.1, 0.44, 0.8, 0.62, 0.68, 0.05, 1],
            [6.35, 0.72, 0.44, 0.68, 0.52, 0.58, -0.11, 0],
            [6.35, 1.24, 0.44, 0.56, 0.44, 0.48, 0.17, 2],
            [2.9, 0.0, -0.66, 0.58, 0.46, 0.48, -0.15, 0],
            [2.9, 0.46, -0.66, 0.46, 0.36, 0.4, 0.23, 2],
            [2.85, 0.0, 0.65, 0.56, 0.44, 0.46, 0.18, 1],
            [2.85, 0.44, 0.64, 0.46, 0.34, 0.38, -0.25, 0],
            [1.75, 0.0, -0.7, 0.54, 0.4, 0.44, -0.16, 2],
            [1.65, 0.0, 0.7, 0.52, 0.4, 0.44, 0.14, 1],
            [1.65, 0.4, 0.7, 0.42, 0.3, 0.36, -0.22, 0],
          ];

    const boxMats = [cardboardMatA, cardboardMatB, cardboardLightMat];
    boxDefs.forEach(([ox, yb, oz, sx, sy, sz, ry, mi], bIdx) => {
      const box = new THREE.Mesh(track(new THREE.BoxGeometry(sx, sy, sz)), boxMats[mi]);
      box.position.set(dir * 2.35 + ox, lowerFloorY + yb + sy * 0.5, cz + oz);
      box.rotation.y = ry;
      box.castShadow = true;
      box.receiveShadow = true;
      const boxId = `carton_${side}_${bIdx}`;
      box.layers.enable(1);
      box.userData = { kind: 'carry_box', boxId };
      interactHits.push(box);
      carryableBoxes.push({ id: boxId, mesh: box, width: sx, height: sy, depth: sz });
      group.add(box);
    });
  };
  buildStorageRoom('west');
  buildStorageRoom('east');

  // --- ROOM 1 (West, z=-17): LIVED-IN QUARTIERS DE L'ÉQUIPAGE (4 lits, meubles, affaires & badge caché) ---
  buildRoomShell(-6.05, -17.0, 7.5, 7.6, 'west', 0x93c5fd);
  createSlidingDoor({
    id: 'door_crew',
    label: 'Ouvrir les Quartiers',
    roomLabel: 'Quartiers équipage',
    kicker: 'Porte 01 · Niveau -1',
    accentHex: '#60a5fa',
    accentColor: 0x3b82f6,
    x: -2.35,
    y: lowerFloorY,
    z: -17.0,
    axis: 'z',
    rotY: Math.PI * 0.5,
  });

  // Shared cozy cabin materials
  const fabricNavyMat = track(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.9 }));
  const fabricTealMat = track(new THREE.MeshStandardMaterial({ color: 0x115e59, roughness: 0.92 }));
  const fabricRustMat = track(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.9 }));
  const fabricGreyMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }));
  const fabricSandMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88 }));
  const woodTrimMat = track(new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.78, metalness: 0.05 }));
  const rugMat = track(new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.96, metalness: 0.02 }));
  const mugRedMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.08 }));
  const mugCreamMat = track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.32, metalness: 0.06 }));
  const magCoverMat = track(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.55 }));
  const leatherDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.65, metalness: 0.1 }));

  // Cozy woven floor rug beneath central mess table
  const rug = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 0.025, 2.2)), rugMat);
  rug.position.set(-5.7, lowerFloorY + 0.015, -16.95);
  group.add(rug);

  // Two FULL Double Bunk Beds (4 berths total with side ladders, pillows, rumpled blankets & clip lamps)
  const buildDoubleBunk = (x: number, z: number, blanketA: THREE.Material, blanketB: THREE.Material) => {
    const bunk = new THREE.Group();
    bunk.position.set(x, lowerFloorY, z);

    // 4 corner steel posts
    [
      [-1.02, -0.52],
      [1.02, -0.52],
      [-1.02, 0.52],
      [1.02, 0.52],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 2.18, 0.08)), trimSteelMat);
      post.position.set(px, 1.09, pz);
      bunk.add(post);
    });

    // Lower & Upper berths
    [
      { by: 0.48, blanket: blanketA, rumpleZ: 0.06 },
      { by: 1.56, blanket: blanketB, rumpleZ: -0.05 },
    ].forEach((b, bi) => {
      const deck = new THREE.Mesh(track(new THREE.BoxGeometry(2.08, 0.08, 1.08)), hullLightMat);
      deck.position.y = b.by;
      const mattr = new THREE.Mesh(track(new THREE.BoxGeometry(1.96, 0.14, 0.96)), fabricSandMat);
      mattr.position.y = b.by + 0.1;
      const blanket = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.11, 0.92)), b.blanket);
      blanket.position.set(0.32, b.by + 0.18, b.rumpleZ);
      blanket.rotation.y = bi === 0 ? 0.06 : -0.05;
      const pillow = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.12, 0.68)), fabricSandMat);
      pillow.position.set(-0.68, b.by + 0.21, 0.02);
      pillow.rotation.z = 0.08;
      const lamp = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.045, 0.07)), ledAmberMat);
      lamp.position.set(-0.78, b.by + 0.62, 0.48);
      bunk.add(deck, mattr, blanket, pillow, lamp);
    });

    // Upper bunk safety guard rail & front side ladder
    const topRail = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.05, 0.05)), trimSteelMat);
    topRail.position.set(-0.22, 1.95, 0.52);
    bunk.add(topRail);

    [-0.18, 0.18].forEach((lx) => {
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 1.75, 0.04)), trimSteelMat);
      rail.position.set(0.76 + lx, 0.9, 0.56);
      bunk.add(rail);
    });
    for (let ry = 0.35; ry <= 1.55; ry += 0.3) {
      const rung = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.035, 0.035)), trimSteelMat);
      rung.position.set(0.76, ry, 0.56);
      bunk.add(rung);
    }
    group.add(bunk);
  };
  buildDoubleBunk(-8.15, -19.85, fabricNavyMat, fabricTealMat);
  buildDoubleBunk(-8.15, -14.15, fabricRustMat, fabricNavyMat);

  // Tall 3-Door Crew Wardrobe / Lockers along solid South wall (keeps West window completely clear!)
  const lockers = new THREE.Group();
  lockers.position.set(-4.02, lowerFloorY, -13.68);
  lockers.rotation.y = Math.PI * 0.5;
  const lockBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 2.28, 3.0)), hullLightMat);
  lockBody.position.y = 1.14;
  lockers.add(lockBody);
  [-0.96, 0, 0.96].forEach((lz, li) => {
    const doorPivot = new THREE.Group();
    doorPivot.position.set(0.33, 1.14, lz - 0.44);
    const lDoor = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 2.1, 0.88)), hullDarkMat);
    lDoor.position.z = 0.44;
    const handle = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.22, 0.04)), trimSteelMat);
    handle.position.set(0.04, 0, 0.78);
    doorPivot.add(lDoor, handle);
    if (li === 1) doorPivot.rotation.y = 0.28; // slightly ajar locker!
    lockers.add(doorPivot);
  });
  group.add(lockers);

  // Wall Bookshelf / Storage Rack on North wall (x=-6.4, z=-20.48)
  const shelf = new THREE.Group();
  shelf.position.set(-6.45, lowerFloorY, -20.5);
  const sFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 2.0, 0.42)), woodTrimMat);
  sFrame.position.y = 1.0;
  shelf.add(sFrame);
  [0.45, 0.95, 1.45].forEach((sy, ri) => {
    const board = new THREE.Mesh(track(new THREE.BoxGeometry(1.36, 0.05, 0.44)), hullLightMat);
    board.position.y = sy;
    shelf.add(board);
    // Books & small storage boxes
    for (let bx = -0.45; bx <= 0.45; bx += 0.24) {
      const item = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.16, 0.22 + ((ri + Math.round(bx * 10)) % 2) * 0.06, 0.24)),
        (ri + Math.round(bx * 5)) % 2 === 0 ? fabricTealMat : magCoverMat
      );
      item.position.set(bx, sy + 0.14, 0.08);
      shelf.add(item);
    }
  });
  group.add(shelf);

  // Central Low Mess / Coffee Table + 2 Stools
  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(-5.7, lowerFloorY, -16.95);
  const ctTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 20)), woodTrimMat);
  ctTop.position.y = 0.56;
  const ctBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.34, 0.55, 14)), trimSteelMat);
  ctBase.position.y = 0.275;
  coffeeTable.add(ctTop, ctBase);
  group.add(coffeeTable);

  [
    [-4.65, -16.35],
    [-6.65, -17.5],
  ].forEach(([sx, sz]) => {
    const stool = new THREE.Group();
    stool.position.set(sx, lowerFloorY, sz);
    const sSeat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.22, 0.07, 14)), fabricGreyMat);
    sSeat.position.y = 0.44;
    const sLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.18, 0.42, 10)), trimSteelMat);
    sLeg.position.y = 0.21;
    stool.add(sSeat, sLeg);
    group.add(stool);
  });

  // Crew Desk + Rolling Chair + OFF Monitor + Physical Power Button!
  const crewDesk = new THREE.Group();
  crewDesk.position.set(-4.35, lowerFloorY, -19.8);
  const dTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.07, 0.92)), woodTrimMat);
  dTop.position.y = 0.76;
  const dDrawers = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.68, 0.82)), hullLightMat);
  dDrawers.position.set(-0.62, 0.38, 0);
  const dLegR = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.76, 0.76)), trimSteelMat);
  dLegR.position.set(0.84, 0.38, 0);
  crewDesk.add(dTop, dDrawers, dLegR);

  // Monitor stand + OFF/ON swappable CanvasTexture screen!
  const monStand = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.18, 0.18)), hullDarkMat);
  monStand.position.set(0, 0.88, -0.25);
  const monBezel = new THREE.Mesh(track(new THREE.BoxGeometry(1.38, 0.74, 0.06)), hullDarkMat);
  monBezel.position.set(0, 1.24, -0.28);
  const screenOffTex = track(makeOffScreenTexture(maxAnisotropy));
  const screenOnTex = track(
    makeHoloScreenTexture(
      'ACCÈS SERVEURS · PROTOCOLE REQUIS',
      [
        'AUTHENTIFICATION PORTE 03 :',
        `PROTOCOLE : ${serverProtocol}`,
        'PORT RÉSEAU = CODE À 4 CHIFFRES',
        '→ Cherche dans le livre sur le bureau',
      ],
      '#38bdf8',
      maxAnisotropy
    )
  );
  const deskScreenMat = track(
    new THREE.MeshBasicMaterial({
      map: screenOffTex,
    })
  );
  const deskScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(1.26, 0.64)), deskScreenMat);
  deskScreen.position.set(0, 1.24, -0.245);
  crewDesk.add(monStand, monBezel, deskScreen);

  // Keyboard resting on desk
  const kbMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.03, 0.2)), leatherDarkMat);
  kbMesh.position.set(-0.05, 0.81, 0.12);
  crewDesk.add(kbMesh);

  // Tactile glowing Physical Power Button beside the screen!
  const powerBtnMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    })
  );
  const powerBtnBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.05, 0.18)), trimSteelMat);
  powerBtnBase.position.set(0.62, 0.81, 0.1);
  const powerBtnCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.065, 0.055, 14)), powerBtnMat);
  powerBtnCap.position.set(0.62, 0.85, 0.1);
  const powerHit = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 1.05, 0.95)), hitMat);
  powerHit.position.set(0.32, 1.15, -0.05);
  powerHit.layers.set(1);
  powerHit.userData = { kind: 'crew_power_btn', label: 'Allumer le terminal' };
  crewDesk.add(powerBtnBase, powerBtnCap, powerHit);
  interactHits.push(powerHit);

  // Interactive hardcover "Manuel des Ports & Protocoles" resting on the left side of the desk
  const bookGroup = new THREE.Group();
  bookGroup.position.set(-0.62, 0.8, 0.14);
  bookGroup.rotation.y = 0.24;
  const bookCoverMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.45, metalness: 0.18 })
  );
  const bookPagesMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf1ece0, roughness: 0.88 })
  );
  const bookGoldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.85 })
  );
  const bookCover = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.052, 0.42)), bookCoverMat);
  const bookPages = new THREE.Mesh(track(new THREE.BoxGeometry(0.295, 0.038, 0.395)), bookPagesMat);
  bookPages.position.set(0.012, 0, 0);
  const bookSpineBand = new THREE.Mesh(track(new THREE.BoxGeometry(0.025, 0.056, 0.424)), bookGoldMat);
  bookSpineBand.position.set(-0.15, 0, 0);
  const bookPlaque = new THREE.Mesh(track(new THREE.BoxGeometry(0.19, 0.008, 0.09)), bookGoldMat);
  bookPlaque.position.set(0.01, 0.028, -0.05);
  const bookHit = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.32, 0.6)), hitMat);
  bookHit.position.set(0, 0.1, 0);
  bookHit.layers.set(1);
  bookHit.userData = {
    kind: 'ports_book',
    label: '📖 Livre des Ports & Protocoles · Ouvrir et rechercher',
  };
  bookGroup.add(bookCover, bookPages, bookSpineBand, bookPlaque, bookHit);
  crewDesk.add(bookGroup);
  interactHits.push(bookHit);

  group.add(crewDesk);

  // Angled rolling office chair pushed back from desk
  const chair = new THREE.Group();
  chair.position.set(-4.35, lowerFloorY, -18.75);
  chair.rotation.y = 0.42;
  const cSeat = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.08, 0.48)), leatherDarkMat);
  cSeat.position.y = 0.48;
  const cBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.56, 0.07)), leatherDarkMat);
  cBack.position.set(0, 0.78, 0.22);
  const cPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 8)), trimSteelMat);
  cPole.position.y = 0.24;
  const cBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.3, 0.05, 8)), trimSteelMat);
  cBase.position.y = 0.04;
  // Tossed jacket draped over the chair back!
  const chairJacket = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.38, 0.12)), fabricRustMat);
  chairJacket.position.set(0.06, 0.92, 0.28);
  chairJacket.rotation.z = -0.18;
  chair.add(cSeat, cBack, cPole, cBase, chairJacket);
  group.add(chair);

  // Small Waste Bin tucked beside desk
  const wasteBin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.14, 0.38, 12)), hullLightMat);
  wasteBin.position.set(-3.2, lowerFloorY + 0.19, -19.85);
  group.add(wasteBin);

  // Heavy metal Crew Footlocker Chest near South-West Bunk (Hiding spot for the Badge!)
  const footlocker = new THREE.Group();
  footlocker.position.set(-6.28, lowerFloorY, -14.28);
  const chestBox = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.52, 0.68)), hullLightMat);
  chestBox.position.y = 0.26;
  const chestRim = new THREE.Mesh(track(new THREE.BoxGeometry(1.22, 0.06, 0.72)), trimSteelMat);
  chestRim.position.y = 0.52;
  // Clutter piled right on top of the footlocker to camouflage the badge!
  const foldedSweater = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.12, 0.36)), fabricTealMat);
  foldedSweater.position.set(-0.32, 0.59, -0.08);
  foldedSweater.rotation.y = 0.28;
  const openMag = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.025, 0.28)), magCoverMat);
  openMag.position.set(0.28, 0.56, 0.12);
  openMag.rotation.y = -0.45;
  const looseSocks = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.08, 0.16)), fabricGreyMat);
  looseSocks.position.set(0.36, 0.58, -0.18);
  looseSocks.rotation.y = 0.62;
  footlocker.add(chestBox, chestRim, foldedSweater, openMag, looseSocks);
  group.add(footlocker);

  // --- MESSY BELONGINGS STREWN EVERYWHERE AROUND THE ROOM ---
  // Coffee mugs (desk, coffee table, bunk floor)
  [
    [-4.85, lowerFloorY + 0.85, -19.55, mugRedMat],
    [-5.45, lowerFloorY + 0.64, -16.75, mugCreamMat],
    [-6.0, lowerFloorY + 0.64, -17.15, mugRedMat],
  ].forEach(([mx, my, mz, mat]) => {
    const mug = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.055, 0.048, 0.11, 10)),
      mat as THREE.Material
    );
    mug.position.set(mx as number, my as number, mz as number);
    group.add(mug);
  });

  // Scattered clothes / folded towel / duffel bag / boots / crate / datapads / bottles
  const duffelBag = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.18, 0.45, 6, 12)), fabricNavyMat);
  duffelBag.position.set(-5.15, lowerFloorY + 0.18, -14.88);
  duffelBag.rotation.set(Math.PI * 0.5, 0.48, 0.15);
  group.add(duffelBag);

  const rationCrate = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.34, 0.42)), woodTrimMat);
  rationCrate.position.set(-3.35, lowerFloorY + 0.17, -14.82);
  rationCrate.rotation.y = -0.32;
  group.add(rationCrate);

  // Tossed clothes piles on the floor near lockers & bunks
  const floorShirt = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.07, 0.36)), fabricRustMat);
  floorShirt.position.set(-8.55, lowerFloorY + 0.035, -16.4);
  floorShirt.rotation.y = 0.7;
  const floorTowel = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.06, 0.44)), fabricSandMat);
  floorTowel.position.set(-7.15, lowerFloorY + 0.03, -18.5);
  floorTowel.rotation.y = -0.5;
  group.add(floorShirt, floorTowel);

  // Kicked-off pair of boots near North bunk
  [-6.85, -6.58].forEach((bx, bi) => {
    const boot = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.16, 0.28)), leatherDarkMat);
    boot.position.set(bx, lowerFloorY + 0.08, -18.85 + bi * 0.14);
    boot.rotation.y = bi === 0 ? 0.35 : -0.4;
    group.add(boot);
  });

  // Scattered datapads, magazines & canteen bottles on coffee table & desk
  const tablePad = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.02, 0.2)), leatherDarkMat);
  tablePad.position.set(-5.78, lowerFloorY + 0.6, -16.65);
  tablePad.rotation.y = 0.38;
  const tableMag = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.02, 0.24)), magCoverMat);
  tableMag.position.set(-5.4, lowerFloorY + 0.6, -17.25);
  tableMag.rotation.y = -0.55;
  const canteen = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 10)), trimSteelMat);
  canteen.position.set(-3.72, lowerFloorY + 0.9, -19.45);
  group.add(tablePad, tableMag, canteen);

  // DISCREETLY HIDDEN SECURITY BADGE nestled flat among the clutter on the footlocker chest!
  const badgeGroup = new THREE.Group();
  badgeGroup.position.set(-6.08, lowerFloorY + 0.562, -14.22);
  badgeGroup.rotation.set(0, 0.52, 0);
  const badgeCard = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.26, 0.018, 0.17)),
    track(
      new THREE.MeshStandardMaterial({
        map: track(makeBadgeFaceTexture(maxAnisotropy)),
        roughness: 0.32,
        metalness: 0.45,
      })
    )
  );
  // Subtle lanyard strap peeking beneath the sweater
  const lanyard = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.025, 0.012, 0.22)),
    fabricNavyMat
  );
  lanyard.position.set(-0.08, -0.002, 0.16);
  lanyard.rotation.y = -0.4;
  const badgeHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.65, 0.45, 0.65)),
    hitMat
  );
  badgeHit.layers.set(1);
  badgeHit.userData = { kind: 'server_badge', label: 'Ramasser le Badge Serveurs' };
  badgeGroup.add(badgeCard, lanyard, badgeHit);
  interactHits.push(badgeHit);
  group.add(badgeGroup);

  // --- ROOM 2 (East, z=-17): ULTRA-MODERN INFIRMERIE / MEDBAY ---
  const medFloorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.24,
      metalness: 0.14,
    })
  );
  buildRoomShell(6.05, -17.0, 7.5, 7.6, 'east', 0x67e8f9, medFloorMat);
  const medbayDoor = createSlidingDoor({
    id: 'door_medbay',
    label: 'Pousser la porte · Infirmerie',
    roomLabel: 'Infirmerie haute-tech',
    kicker: 'Porte 02 · Pousser pour ouvrir',
    accentHex: '#22d3ee',
    accentColor: 0x06b6d4,
    x: 2.35,
    y: lowerFloorY,
    z: -17.0,
    axis: 'z',
    rotY: -Math.PI * 0.5,
  });

  // High-tech floating diagnostic Med-Bed with sliding MRI/CT Cryo-Ring Scanner!
  const medPod = new THREE.Group();
  medPod.position.set(6.15, lowerFloorY, -17.0);
  const pedBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.55, 0.18, 2.75)), sterileWhiteMat);
  pedBase.position.y = 0.09;
  const pedStem = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.48, 1.55)), hullLightMat);
  pedStem.position.y = 0.36;
  const pedDeck = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.12, 2.4)), sterileWhiteMat);
  pedDeck.position.y = 0.65;
  const mattressPad = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.06, 0.14, 2.24)),
    track(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.1 }))
  );
  mattressPad.position.y = 0.77;
  const headRest = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.1, 0.38)), sterileWhiteMat);
  headRest.position.set(0, 0.85, -0.82);
  medPod.add(pedBase, pedStem, pedDeck, mattressPad, headRest);

  // Sliding MRI/CT cylindrical ring scanner arch
  const medScannerRingGroup = new THREE.Group();
  medScannerRingGroup.position.set(0, 1.15, 0);
  const outerCT = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.86, 0.14, 14, 32)),
    sterileWhiteMat
  );
  const innerCTGlow = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.73, 0.032, 10, 32)),
    ledCyanMat
  );
  medScannerRingGroup.add(outerCT, innerCTGlow);
  medPod.add(medScannerRingGroup);
  group.add(medPod);

  // Articulated ceiling-mounted Surgical Robotic Arm
  const robArmPivot = new THREE.Group();
  robArmPivot.position.set(6.15, corrCeilY - 0.12, -16.8);
  const robMount = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.24, 0.24, 16)), trimSteelMat);
  robMount.position.y = -0.12;
  const robUpper = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.045, 1.05, 10)), sterileWhiteMat);
  robUpper.position.set(0.28, -0.62, 0);
  robUpper.rotation.z = 0.46;
  const robTip = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.14, 0.22)), trimSteelMat);
  robTip.position.set(0.54, -1.08, 0);
  const robLaser = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 8)), ledCyanMat);
  robLaser.position.set(0.54, -1.24, 0);
  robArmPivot.add(robMount, robUpper, robTip, robLaser);
  group.add(robArmPivot);

  // Holographic Anatomy + ECG Screen mounted cleanly along North wall
  const medScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.15, 1.06)),
    track(
      new THREE.MeshBasicMaterial({
        map: track(makeMedAnatomyScreenTexture(maxAnisotropy)),
      })
    )
  );
  medScreen.position.set(6.1, lowerFloorY + 1.9, -20.55);
  group.add(medScreen);

  // Illuminated Sterile Glass Pharmacy / Cryo-Cabinet with Vials!
  const pharmaCab = new THREE.Group();
  pharmaCab.position.set(4.1, lowerFloorY, -20.3);
  const cabBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 2.35, 0.48)), sterileWhiteMat);
  cabBody.position.y = 1.175;
  const cabGlass = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.58, 1.9)),
    railGlassMat
  );
  cabGlass.position.set(0, 1.25, 0.25);
  cabGlass.renderOrder = 2;
  pharmaCab.add(cabBody, cabGlass);
  // Rows of colorful medical ampoules inside
  [0.72, 1.22, 1.72].forEach((sy, rowIdx) => {
    for (let vx = -0.58; vx <= 0.58; vx += 0.29) {
      const vial = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 10)),
        rowIdx === 0 ? ledCyanMat : rowIdx === 1 ? ledEmeraldMat : ledAmberMat
      );
      vial.position.set(vx, sy, 0.12);
      pharmaCab.add(vial);
    }
  });
  group.add(pharmaCab);

  // IV Infusion Stand & Defibrillator Monitor Cart (positioned clear of the chase loop)
  const ivStand = new THREE.Group();
  ivStand.position.set(8.55, lowerFloorY, -18.55);
  const ivBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.32, 0.06, 12)), trimSteelMat);
  ivBase.position.y = 0.03;
  const ivPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 1.95, 8)), trimSteelMat);
  ivPole.position.y = 1.0;
  const ivBag = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.14, 0.24, 0.08)),
    track(new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, roughness: 0.1 }))
  );
  ivBag.position.set(0.12, 1.78, 0);
  ivStand.add(ivBase, ivPole, ivBag);
  group.add(ivStand);

  const defibCart = new THREE.Group();
  defibCart.position.set(8.55, lowerFloorY, -14.85);
  const cartBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.96, 0.58)), sterileWhiteMat);
  cartBox.position.y = 0.48;
  const cartTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.38, 0.36)), hullLightMat);
  cartTop.position.y = 1.15;
  const cartLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.22, 0.04)), ledEmeraldMat);
  cartLed.position.set(0, 1.15, 0.18);
  defibCart.add(cartBox, cartTop, cartLed);
  group.add(defibCart);

  // --- Animated Medbay Scene: Realistic articulated Doctor chasing a Patient around the table ---
  const makeContactShadowTex = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    g.addColorStop(0, 'rgba(2, 6, 23, 0.55)');
    g.addColorStop(0.55, 'rgba(2, 6, 23, 0.24)');
    g.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const makeHospitalGownTex = (aniso: number): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(0, 0, 256, 256);
    // Subtle cotton weave + faint medical print diamonds
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.14)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 256; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(3, 105, 161, 0.26)';
    for (let y = 16; y < 256; y += 32) {
      for (let x = 16; x < 256; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, y - 5);
        ctx.lineTo(x + 5, y);
        ctx.lineTo(x, y + 5);
        ctx.lineTo(x - 5, y);
        ctx.closePath();
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = aniso;
    return tex;
  };

  const makeSyringeScaleTex = (aniso: number): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 128, 256);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.18)';
    ctx.fillRect(0, 0, 128, 256);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.font = 'bold 14px monospace';
    for (let i = 1; i <= 10; i++) {
      const y = 26 + i * 20;
      const w = i % 2 === 0 ? 44 : 24;
      ctx.lineWidth = i % 2 === 0 ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(14, y);
      ctx.lineTo(14 + w, y);
      ctx.stroke();
      if (i % 2 === 0) ctx.fillText(`${i * 2}`, 64, y + 5);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = aniso;
    return tex;
  };

  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: track(makeContactShadowTex()),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const shadowGeo = track(new THREE.PlaneGeometry(0.95, 0.95));

  const patSkinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe6b694, roughness: 0.56, metalness: 0.02 })
  );
  const docSkinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdca782, roughness: 0.54, metalness: 0.02 })
  );
  const lipMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb97a72, roughness: 0.62, metalness: 0.02 })
  );
  const patientGownMat = track(
    new THREE.MeshStandardMaterial({
      map: track(makeHospitalGownTex(maxAnisotropy)),
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const patientPantMat = track(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9, metalness: 0.02 })
  );
  const patientSockMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.92, metalness: 0.01 })
  );
  const patientHairMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2f2119, roughness: 0.82, metalness: 0.04 })
  );
  const docCoatMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.78, metalness: 0.02, side: THREE.DoubleSide })
  );
  const docScrubMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.84, metalness: 0.02 })
  );
  const docTrouserMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.86, metalness: 0.04 })
  );
  const leatherShoeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.34, metalness: 0.14 })
  );
  const soleMat = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85, metalness: 0.04 })
  );
  const gloveMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.04 })
  );
  const eyeWhiteMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.0 })
  );
  const irisBlueMat = track(
    new THREE.MeshStandardMaterial({ color: 0x335c67, roughness: 0.18, metalness: 0.02 })
  );
  const irisBrownMat = track(
    new THREE.MeshStandardMaterial({ color: 0x452b18, roughness: 0.18, metalness: 0.02 })
  );
  const pupilMat = track(
    new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.12, metalness: 0.0 })
  );
  const mouthOpenMat = track(
    new THREE.MeshStandardMaterial({ color: 0x5f1b20, roughness: 0.65, metalness: 0.0 })
  );
  const docGreyHairMat = track(
    new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.78, metalness: 0.06 })
  );
  const crossRedMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, metalness: 0.05 })
  );
  const glassLensMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.26,
      roughness: 0.06,
      metalness: 0.12,
      depthWrite: false,
    })
  );
  const syringeSerumMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.52,
      roughness: 0.18,
      metalness: 0.06,
    })
  );
  const syringeGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      map: track(makeSyringeScaleTex(maxAnisotropy)),
      color: 0xf0f9ff,
      transparent: true,
      opacity: 0.64,
      roughness: 0.06,
      metalness: 0.06,
      depthWrite: false,
    })
  );

  // Reusable sculpted head helper for realistic anatomical proportions
  const buildHead = (
    skin: THREE.Material,
    hair: THREE.Material,
    iris: THREE.Material,
    isDoctor: boolean
  ) => {
    const head = new THREE.Group();
    const skull = new THREE.Mesh(track(new THREE.SphereGeometry(0.112, 20, 16)), skin);
    skull.scale.set(0.88, 1.05, 0.98);
    const jaw = new THREE.Mesh(track(new THREE.SphereGeometry(0.088, 14, 12)), skin);
    jaw.scale.set(0.84, 0.82, 0.9);
    jaw.position.set(0, -0.045, 0.02);
    const nose = new THREE.Mesh(track(new THREE.BoxGeometry(0.024, 0.042, 0.036)), skin);
    nose.position.set(0, -0.008, 0.114);
    nose.rotation.x = -0.22;
    const earGeo = track(new THREE.SphereGeometry(0.026, 8, 8));
    const earL = new THREE.Mesh(earGeo, skin);
    earL.scale.set(0.45, 1.15, 0.72);
    earL.position.set(-0.098, -0.005, -0.005);
    const earR = earL.clone();
    earR.position.x = 0.098;
    // Neck connecting cleanly down into collar
    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.052, 0.062, 0.12, 12)), skin);
    neck.position.set(0, -0.145, -0.008);
    head.add(skull, jaw, nose, earL, earR, neck);

    // Proportional eyes (sclera + iris + pupil)
    const eyeScleraGeo = track(new THREE.SphereGeometry(0.017, 10, 8));
    const irisGeo = track(new THREE.SphereGeometry(0.0095, 8, 6));
    const pupGeo = track(new THREE.SphereGeometry(0.0052, 8, 6));
    [-0.036, 0.036].forEach((ex) => {
      const ew = new THREE.Mesh(eyeScleraGeo, eyeWhiteMat);
      ew.scale.set(1.1, 0.78, 0.65);
      ew.position.set(ex, 0.015, 0.094);
      const ir = new THREE.Mesh(irisGeo, iris);
      ir.position.set(ex, 0.015, 0.103);
      const pu = new THREE.Mesh(pupGeo, pupilMat);
      pu.position.set(ex, 0.015, 0.108);
      head.add(ew, ir, pu);
    });

    // Mouth & brows
    const mouth = new THREE.Mesh(
      track(new THREE.SphereGeometry(isDoctor ? 0.022 : 0.026, 10, 8)),
      mouthOpenMat
    );
    mouth.scale.set(1.15, isDoctor ? 0.52 : 0.85, 0.42);
    mouth.position.set(0, -0.058, 0.094);
    const upperLip = new THREE.Mesh(track(new THREE.BoxGeometry(0.046, 0.009, 0.012)), lipMat);
    upperLip.position.set(0, -0.045, 0.1);
    head.add(mouth, upperLip);

    const browGeo = track(new THREE.BoxGeometry(0.038, 0.009, 0.014));
    const browL = new THREE.Mesh(browGeo, hair);
    browL.position.set(-0.036, isDoctor ? 0.036 : 0.044, 0.1);
    browL.rotation.z = isDoctor ? -0.26 : 0.28;
    const browR = new THREE.Mesh(browGeo, hair);
    browR.position.set(0.036, isDoctor ? 0.036 : 0.044, 0.1);
    browR.rotation.z = isDoctor ? 0.26 : -0.28;
    head.add(browL, browR);

    // Layered realistic hair cap
    const hairCrown = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.116, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      hair
    );
    hairCrown.scale.set(0.91, 1.02, 1.01);
    hairCrown.position.set(0, 0.018, -0.012);
    const hairBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.165, 0.11, 0.085)), hair);
    hairBack.position.set(0, -0.008, -0.072);
    head.add(hairCrown, hairBack);

    if (!isDoctor) {
      // Messy panicked fringe locks
      [-0.045, 0, 0.048].forEach((lx, i) => {
        const lock = new THREE.Mesh(track(new THREE.BoxGeometry(0.042, 0.038, 0.036)), hair);
        lock.position.set(lx, 0.095 + (i % 2) * 0.012, 0.068);
        lock.rotation.set(-0.35, 0, (i - 1) * 0.28);
        head.add(lock);
      });
    } else {
      // Neat combed hair, mustache, wire-rimmed glasses & clinical forehead mirror
      const mustache = new THREE.Mesh(track(new THREE.BoxGeometry(0.068, 0.016, 0.02)), hair);
      mustache.position.set(0, -0.036, 0.104);
      head.add(mustache);
      // Glasses frame + bridge + lenses
      [-0.036, 0.036].forEach((gx) => {
        const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.022, 0.003, 6, 16)), trimSteelMat);
        rim.position.set(gx, 0.015, 0.11);
        const lens = new THREE.Mesh(track(new THREE.CircleGeometry(0.021, 12)), glassLensMat);
        lens.position.set(gx, 0.015, 0.11);
        lens.renderOrder = 3;
        head.add(rim, lens);
      });
      const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.028, 0.004, 0.004)), trimSteelMat);
      bridge.position.set(0, 0.018, 0.112);
      const templeL = new THREE.Mesh(track(new THREE.BoxGeometry(0.004, 0.004, 0.105)), trimSteelMat);
      templeL.position.set(-0.058, 0.015, 0.058);
      const templeR = templeL.clone();
      templeR.position.x = 0.058;
      // Thin dark headband + stainless ENT reflector mirror
      const band = new THREE.Mesh(track(new THREE.TorusGeometry(0.108, 0.006, 6, 28)), leatherShoeMat);
      band.rotation.x = Math.PI * 0.5;
      band.scale.set(0.91, 1.0, 1.0);
      band.position.y = 0.058;
      const mirror = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.034, 0.01, 16)), trimSteelMat);
      mirror.rotation.x = Math.PI * 0.5;
      mirror.position.set(0, 0.062, 0.112);
      const mirrorCore = new THREE.Mesh(track(new THREE.CircleGeometry(0.009, 10)), leatherShoeMat);
      mirrorCore.position.set(0, 0.062, 0.118);
      head.add(bridge, templeL, templeR, band, mirror, mirrorCore);
    }
    return head;
  };

  // --- PATIENT RIG (~1.74m tall, grounded at y = 0, facing +Z local) ---
  const patientRig = new THREE.Group();
  const patShadow = new THREE.Mesh(shadowGeo, shadowMat);
  patShadow.rotation.x = -Math.PI * 0.5;
  patShadow.position.y = 0.018;
  patientRig.add(patShadow);

  const patBody = new THREE.Group();
  const patTorsoPivot = new THREE.Group();
  patTorsoPivot.position.y = 0.9;

  // Pelvis / hips
  const patPelvis = new THREE.Mesh(track(new THREE.CylinderGeometry(0.135, 0.142, 0.16, 14)), patientPantMat);
  patPelvis.scale.set(1.08, 1.0, 0.72);
  patPelvis.position.y = 0.88;
  patBody.add(patPelvis);

  // Articulated legs (thigh + knee joint + calf + hospital slipper)
  const makeLeg = (
    hipX: number,
    hipY: number,
    upperMat: THREE.Material,
    lowerMat: THREE.Material,
    shoeUpperMat: THREE.Material,
    isBoot: boolean
  ) => {
    const hip = new THREE.Group();
    hip.position.set(hipX, hipY, 0);
    const thigh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.056, 0.42, 12)), upperMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    const knee = new THREE.Group();
    knee.position.set(0, -0.41, 0);
    const kneeCap = new THREE.Mesh(track(new THREE.SphereGeometry(0.054, 10, 8)), upperMat);
    const calf = new THREE.Mesh(track(new THREE.CylinderGeometry(0.054, 0.038, 0.4, 12)), lowerMat);
    calf.position.y = -0.2;
    const foot = new THREE.Group();
    foot.position.set(0, -0.42, 0);
    const shoeTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.088, isBoot ? 0.068 : 0.052, 0.19)),
      shoeUpperMat
    );
    shoeTop.position.set(0, 0.015, 0.055);
    const toe = new THREE.Mesh(track(new THREE.SphereGeometry(0.044, 10, 8)), shoeUpperMat);
    toe.scale.set(1.0, isBoot ? 0.78 : 0.6, 1.25);
    toe.position.set(0, 0.012, 0.14);
    const sole = new THREE.Mesh(track(new THREE.BoxGeometry(0.092, 0.02, 0.24)), soleMat);
    sole.position.set(0, -0.02, 0.065);
    foot.add(shoeTop, toe, sole);
    knee.add(kneeCap, calf, foot);
    hip.add(thigh, knee);
    return { hip, knee };
  };

  const patLegL = makeLeg(-0.095, 0.86, patientPantMat, patientPantMat, patientSockMat, false);
  const patLegR = makeLeg(0.095, 0.86, patientPantMat, patientPantMat, patientSockMat, false);
  patBody.add(patLegL.hip, patLegR.hip);

  // Sculpted torso + hospital gown skirt draping over hips + shoulders
  const patChest = new THREE.Mesh(track(new THREE.CylinderGeometry(0.165, 0.132, 0.44, 14)), patientGownMat);
  patChest.scale.set(1.12, 1.0, 0.7);
  patChest.position.y = 0.26;
  const patGownSkirt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.148, 0.215, 0.42, 16, 1, true)), patientGownMat);
  patGownSkirt.scale.set(1.08, 1.0, 0.78);
  patGownSkirt.position.y = -0.06;
  const patGownHemBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.26, 0.018)), eyeWhiteMat);
  patGownHemBack.position.set(0, 0.12, -0.145);
  const patShoulders = new THREE.Mesh(track(new THREE.SphereGeometry(0.175, 14, 10)), patientGownMat);
  patShoulders.scale.set(1.22, 0.48, 0.62);
  patShoulders.position.y = 0.46;
  const patHead = buildHead(patSkinMat, patientHairMat, irisBlueMat, false);
  patHead.position.set(0, 0.69, 0.015);
  patTorsoPivot.add(patChest, patGownSkirt, patGownHemBack, patShoulders, patHead);

  // Articulated arms (shoulder + upper arm + elbow + forearm + hand + wristband)
  const makeArm = (
    shX: number,
    shY: number,
    sleeveMat: THREE.Material,
    foreMat: THREE.Material,
    handMat: THREE.Material,
    longSleeve: boolean
  ) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(shX, shY, 0);
    const deltoid = new THREE.Mesh(track(new THREE.SphereGeometry(0.058, 10, 8)), sleeveMat);
    const upper = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.052, 0.044, 0.28, 10)),
      sleeveMat
    );
    upper.position.y = -0.14;
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.28, 0);
    const joint = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 8, 8)), longSleeve ? sleeveMat : foreMat);
    const fore = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.042, 0.032, 0.26, 10)),
      longSleeve ? sleeveMat : foreMat
    );
    fore.position.y = -0.13;
    const hand = new THREE.Group();
    hand.position.set(0, -0.275, 0);
    const palm = new THREE.Mesh(track(new THREE.BoxGeometry(0.064, 0.078, 0.034)), handMat);
    palm.position.y = -0.025;
    const thumb = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.008, 0.04, 6)), handMat);
    thumb.position.set(shX > 0 ? -0.035 : 0.035, -0.01, 0.012);
    thumb.rotation.z = shX > 0 ? 0.45 : -0.45;
    hand.add(palm, thumb);
    elbow.add(joint, fore, hand);
    shoulder.add(deltoid, upper, elbow);
    return { shoulder, elbow, hand };
  };

  const patArmL = makeArm(-0.205, 0.43, patientGownMat, patSkinMat, patSkinMat, false);
  const wristband = new THREE.Mesh(track(new THREE.TorusGeometry(0.034, 0.007, 6, 14)), eyeWhiteMat);
  wristband.rotation.x = Math.PI * 0.5;
  wristband.position.y = 0.02;
  patArmL.hand.add(wristband);
  const patArmR = makeArm(0.205, 0.43, patientGownMat, patSkinMat, patSkinMat, false);
  patTorsoPivot.add(patArmL.shoulder, patArmR.shoulder);

  patBody.add(patTorsoPivot);
  patBody.rotation.x = 0.14;
  patientRig.add(patBody);
  patientRig.position.set(6.15 + 1.62, lowerFloorY, -17.0);
  group.add(patientRig);

  // --- DOCTOR RIG (~1.80m tall, grounded at y = 0, facing +Z local) ---
  const doctorRig = new THREE.Group();
  const docShadow = new THREE.Mesh(shadowGeo, shadowMat);
  docShadow.rotation.x = -Math.PI * 0.5;
  docShadow.position.y = 0.018;
  doctorRig.add(docShadow);

  const docBody = new THREE.Group();
  const docTorsoPivot = new THREE.Group();
  docTorsoPivot.position.y = 0.9;

  const docPelvis = new THREE.Mesh(track(new THREE.CylinderGeometry(0.142, 0.148, 0.16, 14)), docTrouserMat);
  docPelvis.scale.set(1.08, 1.0, 0.72);
  docPelvis.position.y = 0.88;
  docBody.add(docPelvis);

  const docLegL = makeLeg(-0.1, 0.86, docTrouserMat, docTrouserMat, leatherShoeMat, true);
  const docLegR = makeLeg(0.1, 0.86, docTrouserMat, docTrouserMat, leatherShoeMat, true);
  docBody.add(docLegL.hip, docLegR.hip);

  // Tailored lab coat torso + open lapels + surgical scrubs underneath + split coat tails
  const docScrubTorso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.168, 0.142, 0.48, 14)), docScrubMat);
  docScrubTorso.scale.set(1.12, 1.0, 0.68);
  docScrubTorso.position.y = 0.25;
  const docCoatL = new THREE.Mesh(track(new THREE.BoxGeometry(0.145, 0.5, 0.255)), docCoatMat);
  docCoatL.position.set(-0.105, 0.25, 0.005);
  const docCoatR = new THREE.Mesh(track(new THREE.BoxGeometry(0.145, 0.5, 0.255)), docCoatMat);
  docCoatR.position.set(0.105, 0.25, 0.005);
  const docCoatBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, 0.52, 0.085)), docCoatMat);
  docCoatBack.position.set(0, 0.25, -0.09);
  const docLapelL = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.24, 0.025)), docCoatMat);
  docLapelL.position.set(-0.048, 0.36, 0.132);
  docLapelL.rotation.z = -0.32;
  const docLapelR = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.24, 0.025)), docCoatMat);
  docLapelR.position.set(0.048, 0.36, 0.132);
  docLapelR.rotation.z = 0.32;
  const docShoulders = new THREE.Mesh(track(new THREE.SphereGeometry(0.19, 14, 10)), docCoatMat);
  docShoulders.scale.set(1.22, 0.48, 0.66);
  docShoulders.position.y = 0.49;
  // Flared coat tail panels hanging below waist
  const coatTailL = new THREE.Mesh(track(new THREE.BoxGeometry(0.15, 0.42, 0.24)), docCoatMat);
  coatTailL.position.set(-0.105, -0.18, -0.01);
  coatTailL.rotation.x = -0.18;
  const coatTailR = coatTailL.clone();
  coatTailR.position.x = 0.105;
  // Pocket badge, red cross & pen tucked into breast pocket
  const docPocket = new THREE.Mesh(track(new THREE.BoxGeometry(0.085, 0.075, 0.018)), docCoatMat);
  docPocket.position.set(0.11, 0.32, 0.136);
  const docCrossH = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.014, 0.008)), crossRedMat);
  docCrossH.position.set(0.11, 0.32, 0.148);
  const docCrossV = new THREE.Mesh(track(new THREE.BoxGeometry(0.014, 0.045, 0.008)), crossRedMat);
  docCrossV.position.set(0.11, 0.32, 0.148);
  const docPen = new THREE.Mesh(track(new THREE.CylinderGeometry(0.005, 0.005, 0.06, 6)), leatherShoeMat);
  docPen.position.set(0.135, 0.365, 0.14);
  const docBadge = new THREE.Mesh(track(new THREE.BoxGeometry(0.056, 0.036, 0.008)), eyeWhiteMat);
  docBadge.position.set(-0.11, 0.33, 0.138);
  // Realistic stethoscope draping around neck & resting on chest
  const stethNeck = new THREE.Mesh(track(new THREE.TorusGeometry(0.092, 0.01, 8, 22, Math.PI * 1.15)), leatherShoeMat);
  stethNeck.rotation.set(Math.PI * 0.45, 0, -Math.PI * 0.075);
  stethNeck.position.set(0, 0.515, 0.02);
  const stethTubeL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6)), leatherShoeMat);
  stethTubeL.position.set(-0.075, 0.38, 0.11);
  stethTubeL.rotation.z = 0.08;
  const stethTubeR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6)), leatherShoeMat);
  stethTubeR.position.set(0.075, 0.38, 0.11);
  stethTubeR.rotation.z = -0.08;
  const stethBell = new THREE.Mesh(track(new THREE.CylinderGeometry(0.026, 0.026, 0.012, 12)), trimSteelMat);
  stethBell.rotation.x = Math.PI * 0.5;
  stethBell.position.set(-0.07, 0.25, 0.12);

  const docHead = buildHead(docSkinMat, docGreyHairMat, irisBrownMat, true);
  docHead.position.set(0, 0.72, 0.015);
  docTorsoPivot.add(
    docScrubTorso,
    docCoatL,
    docCoatR,
    docCoatBack,
    docLapelL,
    docLapelR,
    docShoulders,
    coatTailL,
    coatTailR,
    docPocket,
    docCrossH,
    docCrossV,
    docPen,
    docBadge,
    stethNeck,
    stethTubeL,
    stethTubeR,
    stethBell,
    docHead
  );

  // Articulated arms with white coat sleeves & blue nitrile medical gloves
  const docArmL = makeArm(-0.225, 0.46, docCoatMat, docCoatMat, gloveMat, true);
  const docArmR = makeArm(0.225, 0.46, docCoatMat, docCoatMat, gloveMat, true);

  // Realistic graduated glass & stainless clinical syringe held in right gloved hand
  const syringeGroup = new THREE.Group();
  syringeGroup.position.set(0, -0.045, 0.025);
  syringeGroup.rotation.x = Math.PI * 0.5;
  const syrBarrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 0.24, 16)), syringeGlassMat);
  syrBarrel.rotation.x = Math.PI * 0.5;
  syrBarrel.renderOrder = 3;
  const syrLiquid = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 12)), syringeSerumMat);
  syrLiquid.rotation.x = Math.PI * 0.5;
  syrLiquid.position.z = 0.02;
  const syrStopper = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.018, 12)), leatherShoeMat);
  syrStopper.rotation.x = Math.PI * 0.5;
  syrStopper.position.z = -0.065;
  const syrFlange = new THREE.Mesh(track(new THREE.BoxGeometry(0.105, 0.014, 0.036)), docCoatMat);
  syrFlange.position.z = -0.12;
  const syrPlunger = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 8)), trimSteelMat);
  syrPlunger.rotation.x = Math.PI * 0.5;
  syrPlunger.position.z = -0.185;
  const syrThumbCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 12)), crossRedMat);
  syrThumbCap.rotation.x = Math.PI * 0.5;
  syrThumbCap.position.z = -0.252;
  const syrHub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.018, 0.028, 10)), trimSteelMat);
  syrHub.rotation.x = Math.PI * 0.5;
  syrHub.position.z = 0.132;
  const syrNeedle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.0022, 0.0045, 0.19, 8)), trimSteelMat);
  syrNeedle.rotation.x = Math.PI * 0.5;
  syrNeedle.position.z = 0.235;
  syringeGroup.add(syrBarrel, syrLiquid, syrStopper, syrFlange, syrPlunger, syrThumbCap, syrHub, syrNeedle);
  docArmR.hand.add(syringeGroup);

  docTorsoPivot.add(docArmL.shoulder, docArmR.shoulder);
  docBody.add(docTorsoPivot);
  docBody.rotation.x = 0.18;
  doctorRig.add(docBody);
  doctorRig.position.set(6.15 - 1.62, lowerFloorY, -17.0);
  group.add(doctorRig);

  // --- ROOM 3 (West, z=-27): HIGH-SECURITY SERVER ROOM & NETWORK ---
  buildRoomShell(-6.05, -27.0, 7.5, 7.6, 'west', 0x818cf8);
  const serverDoor = createSlidingDoor({
    id: 'door_servers',
    label: 'Accès sécurisé · Serveurs',
    roomLabel: 'Serveurs [VERROUILLÉ]',
    kicker: 'Haute Sécurité · Badge + Code',
    accentHex: '#f87171',
    accentColor: 0xef4444,
    x: -2.35,
    y: lowerFloorY,
    z: -27.0,
    axis: 'z',
    rotY: Math.PI * 0.5,
    locked: true,
  });

  // Glowing Red Security Laser Grid across locked Server Doorway!
  const laserGridGroup = new THREE.Group();
  laserGridGroup.position.set(-2.35, lowerFloorY, -27.0);
  for (let ly = 0.55; ly <= 2.35; ly += 0.45) {
    const beam = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.015, 0.015, 2.25, 8)),
      ledRedMat
    );
    beam.rotation.x = Math.PI * 0.5;
    beam.position.set(0.18, ly, 0);
    laserGridGroup.add(beam);
  }
  group.add(laserGridGroup);

  // Wall-mounted Badge Reader + Numeric Keypad Terminal beside Server Door
  const keypadGroup = new THREE.Group();
  keypadGroup.position.set(-2.14, lowerFloorY + 1.35, -25.45);
  const kpBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.68, 0.44)), hullLightMat);
  const kpStatusMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    })
  );
  const kpScreen = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.22, 0.3)), kpStatusMat);
  kpScreen.position.set(0.065, 0.16, 0);
  const kpPad = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.18, 0.28)), trimSteelMat);
  kpPad.position.set(0.065, -0.06, 0);
  // Dedicated physical Badge Reader Pad beneath the keypad
  const readerBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.14, 0.28)), hullDarkMat);
  readerBase.position.set(0.075, -0.26, 0);
  const readerLedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    })
  );
  const readerStrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.03, 0.24)), readerLedMat);
  readerStrip.position.set(0.105, -0.18, 0);
  // Visual badge card snapped onto the reader once player applies it!
  const appliedBadgeMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.015, 0.14, 0.22)),
    track(
      new THREE.MeshStandardMaterial({
        map: track(makeBadgeFaceTexture(maxAnisotropy)),
        roughness: 0.28,
        metalness: 0.45,
      })
    )
  );
  appliedBadgeMesh.position.set(0.11, -0.26, 0);
  appliedBadgeMesh.visible = false;

  const kpHit = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 1.25, 0.95)), hitMat);
  kpHit.layers.set(1);
  kpHit.userData = { kind: 'server_keypad', label: 'Lecteur de badge & clavier' };
  keypadGroup.add(kpBody, kpScreen, kpPad, readerBase, readerStrip, appliedBadgeMesh, kpHit);
  interactHits.push(kpHit);
  group.add(keypadGroup);

  // Sweeping Overhead Security Dome CCTV Camera
  const cctvPivot = new THREE.Group();
  cctvPivot.position.set(-2.05, corrCeilY - 0.15, -25.95);
  const cctvHousing = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.12, 0.14)), hullLightMat);
  const cctvLens = new THREE.Mesh(track(new THREE.SphereGeometry(0.036, 10, 8)), ledRedMat);
  cctvLens.position.set(0.13, -0.01, 0);
  cctvPivot.add(cctvHousing, cctvLens);
  group.add(cctvPivot);

  // Server Room interior: realistic high-density futuristic blade racks + cold-aisle grates + overhead fiber ladder trays + multi-tier Quantum Firewall Core
  const rackMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.28, metalness: 0.88 })
  );
  const rackBezelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.22, metalness: 0.92 })
  );
  const rackGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
      roughness: 0.08,
      metalness: 0.2,
      depthWrite: false,
    })
  );

  // High-resolution procedural blade rack front-door texture (honeycomb vents, 1U/2U blades, LCD readout, fiber patch panels & LEDs)
  const makeServerRackFrontTex = (variant: number): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#070d18';
    ctx.fillRect(0, 0, 256, 512);

    // Side structural mounting rails with rack-U screw holes
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 18, 512);
    ctx.fillRect(238, 0, 18, 512);
    ctx.fillStyle = '#475569';
    for (let y = 14; y < 504; y += 16) {
      ctx.fillRect(6, y, 5, 5);
      ctx.fillRect(245, y, 5, 5);
    }

    // Stacked futuristic 1U/2U blade chassis + LCD telemetry unit
    let y = 14;
    let unit = 0;
    while (y < 484) {
      const h = unit === 3 ? 46 : unit % 3 === 0 ? 34 : 22;
      if (y + h > 498) break;
      ctx.fillStyle = unit % 2 === 0 ? '#0f172a' : '#111c30';
      ctx.fillRect(22, y, 212, h - 3);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(22, y, 212, h - 3);

      if (unit === 3) {
        // Integrated miniature LCD diagnostic screen
        ctx.fillStyle = '#020617';
        ctx.fillRect(34, y + 6, 134, h - 15);
        ctx.strokeStyle = variant % 2 === 0 ? '#22d3ee' : '#818cf8';
        ctx.strokeRect(34, y + 6, 134, h - 15);
        ctx.fillStyle = variant % 2 === 0 ? '#67e8f9' : '#c4b5fd';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`NODE-Q${variant + 1} · 38°C`, 40, y + 19);
        ctx.fillStyle = '#34d399';
        ctx.fillText('LINK 400G OK', 40, y + 32);
      } else {
        // Perforated honeycomb airflow vents
        ctx.fillStyle = '#020617';
        for (let vx = 30; vx < 156; vx += 10) {
          for (let vy = y + 5; vy < y + h - 7; vy += 6) {
            ctx.fillRect(vx, vy, 6, 3);
          }
        }
        // Subtle fiber patch cords on alternating units
        if (unit % 4 === 1) {
          ctx.fillStyle = variant % 2 === 0 ? '#0ea5e9' : '#a855f7';
          ctx.fillRect(160, y + 4, 34, 3);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(160, y + 9, 28, 3);
        }
      }

      // Crisp micro activity LEDs along right bezel
      const colors = ['#22d3ee', '#10b981', '#818cf8', '#fbbf24'];
      for (let li = 0; li < 4; li++) {
        ctx.fillStyle = (unit + li + variant) % 5 === 0 ? '#0f172a' : colors[(unit + li + variant) % colors.length];
        ctx.fillRect(202 + li * 7, y + Math.floor((h - 8) * 0.5), 4, 4);
      }

      y += h;
      unit++;
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  // Floor recessed cold-aisle cooling grates + cyan ambient floor trim along server walkway
  const aisleGrate = new THREE.Mesh(
    track(new THREE.PlaneGeometry(5.6, 1.35)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x0c4a6e,
        emissiveIntensity: 0.35,
        roughness: 0.4,
        metalness: 0.85,
      })
    )
  );
  aisleGrate.rotation.x = -Math.PI * 0.5;
  aisleGrate.position.set(-6.5, lowerFloorY + 0.015, -27.0);
  group.add(aisleGrate);

  // Overhead horizontal fiber-optic cable ladder trays linking racks to central core
  [-29.3, -24.7].forEach((tz) => {
    const trayX = tz < -27 ? -6.5 : -5.2;
    const trayW = tz < -27 ? 5.4 : 4.4;
    const tray = new THREE.Mesh(track(new THREE.BoxGeometry(trayW, 0.08, 0.46)), rackBezelMat);
    tray.position.set(trayX, lowerFloorY + 3.05, tz);
    group.add(tray);
    const fiberA = new THREE.Mesh(track(new THREE.BoxGeometry(trayW - 0.2, 0.05, 0.07)), ledCyanMat);
    fiberA.position.set(trayX, lowerFloorY + 3.1, tz + (tz < -27 ? 0.1 : -0.1));
    const fiberB = new THREE.Mesh(track(new THREE.BoxGeometry(trayW - 0.2, 0.04, 0.06)), ledAmberMat);
    fiberB.position.set(trayX, lowerFloorY + 3.1, tz + (tz < -27 ? -0.08 : 0.08));
    group.add(fiberA, fiberB);
  });

  const rackFrontMats = [0, 1, 2].map((v) =>
    track(
      new THREE.MeshStandardMaterial({
        map: track(makeServerRackFrontTex(v)),
        emissive: 0x0ea5e9,
        emissiveMap: undefined,
        emissiveIntensity: 0.08,
        roughness: 0.3,
        metalness: 0.72,
      })
    )
  );

  // Futuristic shared materials for liquid-cooling tubes, animated telemetry blades & fiber arcs
  const ledMagentaMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe879f9,
      emissive: 0xc026d3,
      emissiveIntensity: 1.5,
      roughness: 0.16,
    })
  );
  const coolantTubeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.72,
      transparent: true,
      opacity: 0.76,
      roughness: 0.1,
      metalness: 0.1,
      clearcoat: 1.0,
    })
  );
  const fiberArcMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.35,
      roughness: 0.2,
    })
  );
  const serverTelemetryBars: Array<{ mesh: THREE.Mesh; phase: number; speed: number; baseY: number }> = [];
  const serverHoloPanels: Array<{ mesh: THREE.Mesh; phase: number; baseY: number }> = [];

  // 6 Ultra-Futuristic Quantum-Era Blade Server Monoliths
  // Shift the south row slightly east so the back-left corner houses the AI console clear of the window
  [-29.3, -24.7].forEach((rz, rowIdx) => {
    const faceZ = rz < -27 ? 1 : -1;
    const rackXs = rz < -27 ? [-8.3, -6.5, -4.7] : [-6.8, -5.2, -3.6];
    rackXs.forEach((rx, colIdx) => {
      const rack = new THREE.Group();
      rack.position.set(rx, lowerFloorY, rz);

      // Levitating-style chamfered plinth with recessed neon under-glow halo
      const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 0.12, 1.12)), rackMat);
      plinth.position.y = 0.06;
      const underGlow = new THREE.Mesh(
        track(new THREE.BoxGeometry(1.06, 0.032, 0.06)),
        colIdx === 1 ? ledEmeraldMat : colIdx === 2 ? ledMagentaMat : ledCyanMat
      );
      underGlow.position.set(0, 0.125, faceZ * 0.56);
      rack.add(plinth, underGlow);

      // Main obsidian/titanium sculpted chassis
      const box = new THREE.Mesh(track(new THREE.BoxGeometry(1.08, 2.52, 1.0)), rackMat);
      box.position.y = 1.38;
      rack.add(box);

      // Angled futuristic cooling side fins & twin vertical liquid-cooling glass tubes
      [-0.56, 0.56].forEach((bx, sideIdx) => {
        const bezel = new THREE.Mesh(track(new THREE.BoxGeometry(0.072, 2.6, 0.12)), rackBezelMat);
        bezel.position.set(bx, 1.4, faceZ * 0.48);
        rack.add(bezel);

        const coolTube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.034, 0.034, 2.28, 12)), coolantTubeMat);
        coolTube.position.set(bx * 0.99, 1.38, faceZ * 0.54);
        rack.add(coolTube);

        // Metallic clamping collars holding cooling tubes
        [0.45, 1.38, 2.3].forEach((cy) => {
          const clamp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.048, 0.065, 10)), rackBezelMat);
          clamp.position.set(bx * 0.99, cy, faceZ * 0.54);
          rack.add(clamp);
        });

        // Subtle glowing vertical plasma trim accent
        const edgeGlow = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.018, 2.36, 0.025)),
          (colIdx + sideIdx) % 2 === 0 ? ledCyanMat : ledEmeraldMat
        );
        edgeGlow.position.set(bx * 0.9, 1.38, faceZ * 0.57);
        rack.add(edgeGlow);
      });

      // Sleek beveled futuristic top crown cowling with glowing status visor
      const topCrown = new THREE.Mesh(track(new THREE.BoxGeometry(1.22, 0.14, 1.14)), rackBezelMat);
      topCrown.position.y = 2.69;
      const crownStrip = new THREE.Mesh(
        track(new THREE.BoxGeometry(1.04, 0.04, 0.055)),
        colIdx === 1 ? ledEmeraldMat : colIdx === 2 ? ledMagentaMat : ledCyanMat
      );
      crownStrip.position.set(0, 2.71, faceZ * 0.57);
      rack.add(topCrown, crownStrip);

      // High-density server blade front panel + recessed glass security door
      const frontPlate = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.98, 2.38)),
        rackFrontMats[(rowIdx + colIdx) % rackFrontMats.length]
      );
      frontPlate.position.set(0, 1.38, faceZ * 0.505);
      if (faceZ < 0) frontPlate.rotation.y = Math.PI;
      rack.add(frontPlate);

      // Animated holographic telemetry equalizer bars pulsing across the glass front!
      for (let bi = 0; bi < 4; bi++) {
        const bar = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.06, 0.24, 0.018)),
          bi === 3 ? ledMagentaMat : bi % 2 === 0 ? ledCyanMat : ledEmeraldMat
        );
        const by = 0.72 + bi * 0.42;
        bar.position.set(-0.28 + bi * 0.185, by, faceZ * 0.525);
        rack.add(bar);
        serverTelemetryBars.push({
          mesh: bar,
          phase: rowIdx * 2.1 + colIdx * 1.4 + bi * 0.9,
          speed: 2.2 + ((bi + colIdx) % 3) * 0.85,
          baseY: by,
        });
      }

      const frontDoorGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(0.98, 2.38)), rackGlassMat);
      frontDoorGlass.position.set(0, 1.38, faceZ * 0.545);
      if (faceZ < 0) frontDoorGlass.rotation.y = Math.PI;
      frontDoorGlass.renderOrder = 2;
      rack.add(frontDoorGlass);

      // Sweeping translucent fiber-optic umbilical arc curving from cabinet top into central Quantum Core!
      const pStart = new THREE.Vector3(rx, lowerFloorY + 2.74, rz);
      const pMid = new THREE.Vector3((rx - 6.5) * 0.5, lowerFloorY + 3.45, (rz - 27.0) * 0.5);
      const pEnd = new THREE.Vector3(-6.5, lowerFloorY + 2.86, -27.0);
      const arcCurve = new THREE.CatmullRomCurve3([pStart, pMid, pEnd]);
      const arcMesh = new THREE.Mesh(
        track(new THREE.TubeGeometry(arcCurve, 20, 0.028, 7, false)),
        (rowIdx + colIdx) % 2 === 0 ? fiberArcMat : ledEmeraldMat
      );
      group.add(arcMesh);

      // Twin armored fiber conduit risers up to overhead ladder tray
      [-0.24, 0.24].forEach((dx, di) => {
        const duct = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.065, 0.42, 8)), rackBezelMat);
        duct.position.set(dx, 2.88, 0);
        const sleeve = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.066, 0.066, 0.085, 8)),
          di === 0 ? ledCyanMat : ledMagentaMat
        );
        sleeve.position.set(dx, 2.88, 0);
        rack.add(duct, sleeve);
      });

      group.add(rack);
    });
  });

  // Floating translucent volumetric status holograms orbiting beside the central Quantum Core
  [-1.35, 1.35].forEach((hx, hi) => {
    const hPane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.68, 0.36)),
      track(
        new THREE.MeshBasicMaterial({
          color: hi === 0 ? 0x38bdf8 : 0xc084fc,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    hPane.position.set(-6.5 + hx, lowerFloorY + 1.85, -27.0 + (hi === 0 ? 0.85 : -0.85));
    hPane.rotation.y = hi === 0 ? -0.45 : 0.45;
    group.add(hPane);
    serverHoloPanels.push({ mesh: hPane, phase: hi * Math.PI, baseY: lowerFloorY + 1.85 });
  });

  // Central Upgraded Octagonal Quantum Firewall Core Switch inside glass security cage
  const coreCage = new THREE.Group();
  coreCage.position.set(-6.5, lowerFloorY, -27.0);
  const coreBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.88, 1.02, 0.22, 8)), rackBezelMat);
  coreBase.position.y = 0.11;
  const coreTopCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.96, 0.88, 0.24, 8)), rackBezelMat);
  coreTopCap.position.y = 2.72;
  const corePillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.38, 2.38, 12)), rackMat);
  corePillar.position.y = 1.38;
  const corePlasma = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.18, 0.18, 2.32, 12)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.9,
        roughness: 0.1,
      })
    )
  );
  corePlasma.position.y = 1.38;
  const coreRings: THREE.Mesh[] = [];
  [0.62, 1.16, 1.7, 2.24].forEach((cy, idx) => {
    const cr = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.54, 0.036, 8, 28)),
      idx % 2 === 0 ? ledCyanMat : ledEmeraldMat
    );
    cr.rotation.x = Math.PI * 0.5;
    cr.position.y = cy;
    coreCage.add(cr);
    coreRings.push(cr);
  });
  // 4 sleek vertical cage frame mullions around the octagonal glass cylinder
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const mullion = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 2.65, 8)), rackBezelMat);
    mullion.position.set(Math.cos(a) * 0.94, 1.38, Math.sin(a) * 0.94);
    coreCage.add(mullion);
  }
  const cageGlass = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.92, 0.92, 2.48, 8, 1, true)),
    railGlassMat
  );
  cageGlass.position.y = 1.4;
  cageGlass.renderOrder = 2;
  // Overhead fiber link bridges connecting Core top cap straight into North & South cable trays
  [-1.15, 1.15].forEach((bz) => {
    const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.12, 1.95)), rackBezelMat);
    bridge.position.set(0, 2.98, bz);
    const bridgeGlow = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.04, 1.9)), ledCyanMat);
    bridgeGlow.position.set(0, 3.05, bz);
    coreCage.add(bridge, bridgeGlow);
  });
  coreCage.add(coreBase, coreTopCap, corePillar, corePlasma, cageGlass);
  group.add(coreCage);

  const serverInfoScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.75, 0.88)),
    track(
      new THREE.MeshBasicMaterial({
        map: track(
          makeHoloScreenTexture(
            'PROTOCOLES RÉSEAU · ACTIFS',
            [
              'TRANSPORT : TCP · UDP · QUIC',
              'WEB / SÉCU : HTTP/3 · TLS 1.3 · SSH',
              'INFRA : DNS · DHCP · NTP · SNMP',
              'ROUTAGE / MAIL : BGP · OSPF · SMTP',
              '→ Ouvrir le livre sur le bureau (ports)',
            ],
            '#38bdf8',
            maxAnisotropy
          )
        ),
      })
    )
  );
  serverInfoScreen.position.set(-9.6, lowerFloorY + 2.75, -24.3);
  serverInfoScreen.rotation.y = Math.PI * 0.5;
  group.add(serverInfoScreen);

  // --- Composite NEXUS-9 AI Terminal Console integrated flush against the back-left West wall (clear of window) ---
  const aiConsoleGroup = new THREE.Group();
  aiConsoleGroup.position.set(-9.28, lowerFloorY, -24.3);
  aiConsoleGroup.rotation.y = Math.PI * 0.5;

  // Brushed-steel recessed wall backplate anchoring the console firmly to the West wall
  const aiWallPlate = new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 2.2, 0.14)), hullDarkMat);
  aiWallPlate.position.set(0, 1.1, -0.32);
  const aiWallTrim = new THREE.Mesh(track(new THREE.BoxGeometry(1.56, 0.06, 0.16)), ledCyanMat);
  aiWallTrim.position.set(0, 2.18, -0.32);
  aiConsoleGroup.add(aiWallPlate, aiWallTrim);

  // Heavy beveled base plinth + contact shadow disc
  const aiShadowMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x020617,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );
  const aiShadow = new THREE.Mesh(track(new THREE.CircleGeometry(0.78, 24)), aiShadowMat);
  aiShadow.rotation.x = -Math.PI * 0.5;
  aiShadow.position.y = 0.015;
  aiConsoleGroup.add(aiShadow);

  const aiBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.06, 0.14, 0.62)), hullDarkMat);
  aiBase.position.y = 0.07;
  const aiBaseTrim = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.03, 0.66)), ledCyanMat);
  aiBaseTrim.position.y = 0.15;
  aiConsoleGroup.add(aiBase, aiBaseTrim);

  // Twin angled brushed-steel support struts + recessed central spine
  [-0.36, 0.36].forEach((sx) => {
    const strut = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.88, 0.24)), trimSteelMat);
    strut.position.set(sx, 0.56, -0.05);
    strut.rotation.x = 0.12;
    aiConsoleGroup.add(strut);
  });
  const aiSpine = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.72, 0.16)), rackMat);
  aiSpine.position.set(0, 0.52, -0.08);
  aiConsoleGroup.add(aiSpine);

  // Angled workstation keyboard deck + illuminated key clusters + wrist rest
  const aiDeskDeck = new THREE.Mesh(track(new THREE.BoxGeometry(1.02, 0.09, 0.54)), hullLightMat);
  aiDeskDeck.position.set(0, 0.98, 0.06);
  aiDeskDeck.rotation.x = 0.22;
  const aiWristRest = new THREE.Mesh(track(new THREE.BoxGeometry(0.94, 0.035, 0.09)), rackMat);
  aiWristRest.position.set(0, 1.0, 0.28);
  aiWristRest.rotation.x = 0.22;
  const aiKeyboardPlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.02, 0.2)), rackMat);
  aiKeyboardPlate.position.set(-0.08, 1.035, 0.06);
  aiKeyboardPlate.rotation.x = 0.22;
  const aiKeyStrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.014, 0.04)), ledCyanMat);
  aiKeyStrip.position.set(-0.08, 1.045, 0.02);
  aiKeyStrip.rotation.x = 0.22;
  const aiTrackpad = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.02, 0.14)), ledAmberMat);
  aiTrackpad.position.set(0.32, 1.035, 0.08);
  aiTrackpad.rotation.x = 0.22;
  aiConsoleGroup.add(aiDeskDeck, aiWristRest, aiKeyboardPlate, aiKeyStrip, aiTrackpad);

  // Side armored status fins
  [-0.54, 0.54].forEach((fx) => {
    const fin = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.62, 0.32)), hullDarkMat);
    fin.position.set(fx, 1.32, -0.06);
    fin.rotation.x = -0.1;
    aiConsoleGroup.add(fin);
    const finLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.44, 0.04)), ledCyanMat);
    finLed.position.set(fx > 0 ? fx + 0.025 : fx - 0.025, 1.32, 0.06);
    finLed.rotation.x = -0.1;
    aiConsoleGroup.add(finLed);
  });

  // Main high-contrast holographic display screen
  const aiScreenFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.02, 0.64, 0.06)), hullDarkMat);
  aiScreenFrame.position.set(0, 1.44, -0.14);
  aiScreenFrame.rotation.x = -0.16;
  const aiScreenDisplay = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.92, 0.54)),
    track(
      new THREE.MeshBasicMaterial({
        map: track(
          makeHoloScreenTexture(
            'CONSOLE IA · NEXUS-9',
            [
              'INFORMATIQUE MODERNE : PRÊT',
              'CLOUD · CYBER · RÉSEAUX · DEV',
              'SUJET IA ? → TRANSIT TITAN',
              'CLIQUER POUR COMMUNIQUER',
            ],
            '#22d3ee',
            maxAnisotropy
          )
        ),
      })
    )
  );
  aiScreenDisplay.position.set(0, 1.44, -0.105);
  aiScreenDisplay.rotation.x = -0.16;
  aiConsoleGroup.add(aiScreenFrame, aiScreenDisplay);

  // Floating miniature quantum orb + tilted orbital ring above console
  const aiOrbGroup = new THREE.Group();
  aiOrbGroup.position.set(0, 1.98, -0.04);
  const aiOrbCoreMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.5,
      roughness: 0.12,
      metalness: 0.25,
    })
  );
  const aiOrbCore = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.11, 1)), aiOrbCoreMat);
  const aiOrbRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.2, 0.012, 8, 28)), ledAmberMat);
  aiOrbRing.rotation.x = Math.PI * 0.38;
  const aiOrbRing2 = new THREE.Mesh(track(new THREE.TorusGeometry(0.25, 0.008, 8, 28)), ledCyanMat);
  aiOrbRing2.rotation.y = Math.PI * 0.45;
  aiOrbGroup.add(aiOrbCore, aiOrbRing, aiOrbRing2);
  aiConsoleGroup.add(aiOrbGroup);

  // Dedicated layer-1 raycast hit box
  const aiConsoleHit = new THREE.Mesh(track(new THREE.BoxGeometry(1.35, 2.25, 1.05)), hitMat);
  aiConsoleHit.position.set(0, 1.15, 0);
  aiConsoleHit.layers.set(1);
  aiConsoleHit.userData = {
    kind: 'server_console',
    label: 'Console IA NEXUS-9 (Informatique & Titan)',
  };
  aiConsoleGroup.add(aiConsoleHit);
  interactHits.push(aiConsoleHit);
  group.add(aiConsoleGroup);

  // --- ROOM 4 (East, z=-27): LABORATOIRE HYDROPONIQUE WITH REAL MULTI-PART PLANTS ---
  buildRoomShell(6.05, -27.0, 7.5, 7.6, 'east', 0x34d399);
  createSlidingDoor({
    id: 'door_hydro',
    label: 'Ouvrir le Labo Botanique',
    roomLabel: 'Labo hydroponique',
    kicker: 'Porte 04 · Niveau -1',
    accentHex: '#34d399',
    accentColor: 0x10b981,
    x: 2.35,
    y: lowerFloorY,
    z: -27.0,
    axis: 'z',
    rotY: -Math.PI * 0.5,
  });

  const soilMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2b1d12, roughness: 0.95, metalness: 0.02 })
  );
  const stemMat = track(
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72, metalness: 0.04 })
  );
  const leafDarkMat = track(
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.58, metalness: 0.05, side: THREE.DoubleSide })
  );
  const leafBrightMat = track(
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.54, metalness: 0.06, side: THREE.DoubleSide })
  );
  const tomatoMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25, metalness: 0.08 })
  );
  const flowerMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xca8a04, emissiveIntensity: 0.15, roughness: 0.5 })
  );
  const trunkMat = track(
    new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.92, metalness: 0.02 })
  );

  // Sculpted broad oval botanical leaf geometry (not a cone!)
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.11, 0.12, 0.075, 0.3);
  leafShape.quadraticCurveTo(0, 0.44, 0, 0.46);
  leafShape.quadraticCurveTo(0, 0.44, -0.075, 0.3);
  leafShape.quadraticCurveTo(-0.11, 0.12, 0, 0);
  const broadLeafGeo = track(new THREE.ShapeGeometry(leafShape, 8));

  const buildLushRosettePlant = (x: number, y: number, z: number, scale: number, withFruits: boolean) => {
    const p = new THREE.Group();
    p.position.set(x, y, z);
    p.scale.setScalar(scale);

    // Central woody/herbaceous stem
    const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.028, 0.42, 7)), stemMat);
    stem.position.y = 0.21;
    p.add(stem);

    // Layered splayed organic leaves fanning outward at natural angles
    const tiers = [
      { h: 0.14, count: 6, pitch: 1.08, s: 1.0, mat: leafDarkMat },
      { h: 0.28, count: 5, pitch: 0.78, s: 0.86, mat: leafBrightMat },
      { h: 0.4, count: 4, pitch: 0.48, s: 0.65, mat: leafBrightMat },
    ];
    tiers.forEach((t, ti) => {
      for (let i = 0; i < t.count; i++) {
        const ang = (i * Math.PI * 2) / t.count + ti * 0.55;
        const leaf = new THREE.Mesh(broadLeafGeo, t.mat);
        leaf.position.set(0, t.h, 0);
        leaf.rotation.order = 'YXZ';
        leaf.rotation.y = ang;
        leaf.rotation.x = t.pitch;
        leaf.scale.setScalar(t.s);
        p.add(leaf);
      }
    });

    if (withFruits) {
      for (let f = 0; f < 3; f++) {
        const fa = (f * Math.PI * 2) / 3 + 0.4;
        const fruit = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 10, 8)), tomatoMat);
        fruit.position.set(Math.cos(fa) * 0.12, 0.26 + (f % 2) * 0.08, Math.sin(fa) * 0.12);
        p.add(fruit);
      }
    } else {
      const bloom = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.055, 0)), flowerMat);
      bloom.position.y = 0.46;
      p.add(bloom);
    }
    return p;
  };

  // Two long irrigated hydroponic troughs with rich soil, misting bars, grow lights & real plants
  [-29.2, -24.8].forEach((pz, bIdx) => {
    const bed = new THREE.Group();
    bed.position.set(6.2, lowerFloorY, pz);
    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.68, 1.25)), hullLightMat);
    frame.position.y = 0.34;
    const soil = new THREE.Mesh(track(new THREE.BoxGeometry(3.96, 0.08, 1.02)), soilMat);
    soil.position.y = 0.69;
    bed.add(frame, soil);

    // Sleek steel gantry + full-spectrum grow-light bar overhead
    [-1.9, 1.9].forEach((gx) => {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 1.85, 8)), trimSteelMat);
      post.position.set(gx, 1.6, 0);
      bed.add(post);
    });
    const lightBar = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.9, 0.08, 0.22)),
      bIdx === 0 ? ledGrowMat : ledEmeraldMat
    );
    lightBar.position.set(0, 2.48, 0);
    bed.add(lightBar);

    for (let px = -1.78; px <= 1.79; px += 0.59) {
      bed.add(
        buildLushRosettePlant(
          px,
          0.72,
          (Math.sin(px * 3.1) > 0 ? 1 : -1) * 0.28,
          0.95 + Math.abs(Math.sin(px * 2.1)) * 0.42,
          bIdx === 0 && Math.abs(px) < 1.3
        )
      );
      bed.add(
        buildLushRosettePlant(
          px + 0.14,
          0.72,
          (Math.cos(px * 2.7) > 0 ? -1 : 1) * 0.04,
          0.85 + Math.abs(Math.cos(px * 1.9)) * 0.36,
          bIdx === 1
        )
      );
      bed.add(
        buildLushRosettePlant(
          px - 0.12,
          0.72,
          (Math.sin(px * 3.1) > 0 ? -1 : 1) * 0.31,
          0.78 + Math.abs(Math.sin(px * 1.4)) * 0.3,
          bIdx === 0
        )
      );
    }
    group.add(bed);
  });

  // 4 Tall Vertical Aeroponic Growing Towers packed with radiating foliage rings
  const buildAeroponicTower = (tx: number, tz: number) => {
    const tower = new THREE.Group();
    tower.position.set(tx, lowerFloorY, tz);
    const tBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.4, 0.46, 0.34, 16)), sterileWhiteMat);
    tBase.position.y = 0.17;
    const tCol = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.22, 2.75, 14)), sterileWhiteMat);
    tCol.position.y = 1.52;
    const tCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.2, 0.12, 14)), hullLightMat);
    tCap.position.y = 2.94;
    const tGlow = new THREE.Mesh(track(new THREE.TorusGeometry(0.41, 0.025, 8, 24)), ledEmeraldMat);
    tGlow.rotation.x = Math.PI * 0.5;
    tGlow.position.y = 0.36;
    tower.add(tBase, tCol, tCap, tGlow);
    for (let row = 0; row < 5; row++) {
      const ry = 0.65 + row * 0.48;
      const count = 5;
      for (let k = 0; k < count; k++) {
        const ang = (k * Math.PI * 2) / count + row * 0.62;
        const leaf = new THREE.Mesh(broadLeafGeo, (row + k) % 2 === 0 ? leafBrightMat : leafDarkMat);
        leaf.position.set(Math.cos(ang) * 0.18, ry, Math.sin(ang) * 0.18);
        leaf.rotation.order = 'YXZ';
        leaf.rotation.y = ang;
        leaf.rotation.x = 1.05;
        leaf.scale.setScalar(0.92 + (row % 2) * 0.18);
        tower.add(leaf);
        if ((row + k) % 3 === 0) {
          const berry = new THREE.Mesh(track(new THREE.SphereGeometry(0.036, 8, 8)), row % 2 === 0 ? tomatoMat : flowerMat);
          berry.position.set(Math.cos(ang) * 0.26, ry + 0.06, Math.sin(ang) * 0.26);
          tower.add(berry);
        }
      }
    }
    group.add(tower);
  };
  buildAeroponicTower(3.15, -23.95);
  buildAeroponicTower(3.15, -30.05);
  buildAeroponicTower(9.05, -23.95);
  buildAeroponicTower(9.05, -30.05);

  // Wall-mounted living herb walls along North & South hydro walls
  [-30.56, -23.44].forEach((wz, wi) => {
    const faceDir = wi === 0 ? 1 : -1;
    const panel = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 1.55, 0.12)), hullDarkMat);
    panel.position.set(6.15, lowerFloorY + 1.8, wz);
    group.add(panel);
    for (let hx = 4.6; hx <= 7.7; hx += 0.52) {
      [1.3, 1.8, 2.3].forEach((hy, hi) => {
        for (let lf = 0; lf < 3; lf++) {
          const leaf = new THREE.Mesh(
            broadLeafGeo,
            (lf + hi) % 2 === 0 ? leafDarkMat : leafBrightMat
          );
          leaf.position.set(hx + (lf - 1) * 0.08, lowerFloorY + hy, wz + faceDir * 0.09);
          leaf.rotation.order = 'YXZ';
          leaf.rotation.y = faceDir > 0 ? (lf - 1) * 0.55 : Math.PI + (lf - 1) * 0.55;
          leaf.rotation.x = 1.15 - hi * 0.12;
          leaf.scale.setScalar(0.82);
          group.add(leaf);
        }
      });
    }
  });

  // Hanging ceiling planters with cascading vines above the central aisle
  [4.4, 5.95, 7.45].forEach((hx, hi) => {
    const basket = new THREE.Group();
    basket.position.set(hx, corrCeilY - 0.55, -27.0 + (hi === 1 ? 0.35 : -0.35));
    const cord = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6)), trimSteelMat);
    cord.position.y = 0.28;
    const bowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.16, 0.18, 12)), sterileWhiteMat);
    basket.add(cord, bowl);
    for (let v = 0; v < 8; v++) {
      const ang = (v * Math.PI * 2) / 8;
      const vineLen = 0.55 + (v % 3) * 0.28;
      const vine = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.01, 0.012, vineLen, 5)),
        stemMat
      );
      vine.position.set(Math.cos(ang) * 0.24, -vineLen * 0.5, Math.sin(ang) * 0.24);
      basket.add(vine);
      for (let d = 0.14; d <= vineLen; d += 0.2) {
        const lf = new THREE.Mesh(broadLeafGeo, d > vineLen * 0.5 ? leafBrightMat : leafDarkMat);
        lf.position.set(Math.cos(ang) * 0.26, -d, Math.sin(ang) * 0.26);
        lf.rotation.y = ang + d * 2.1;
        lf.rotation.x = 1.9;
        lf.scale.setScalar(0.55);
        basket.add(lf);
      }
    }
    group.add(basket);
  });

  // Potted floor ferns framing the entrance doorway and walkway
  [
    [3.22, -25.88, 0.92],
    [3.22, -28.12, 0.86],
    [8.95, -25.75, 1.05],
    [8.95, -28.25, 1.02],
  ].forEach(([fx, fz, fs], fi) => {
    const pot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.26, 0.2, 0.36, 12)), sterileWhiteMat);
    pot.position.set(fx, lowerFloorY + 0.18, fz);
    const potSoil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.23, 0.23, 0.04, 12)), soilMat);
    potSoil.position.set(fx, lowerFloorY + 0.36, fz);
    group.add(pot, potSoil);
    group.add(buildLushRosettePlant(fx, lowerFloorY + 0.36, fz, fs, fi % 2 === 0));
  });

  // Hero Bio-Dome Micro-Tree in a central glass nutrient cylinder (extra lush canopy)
  const heroPlanter = new THREE.Group();
  heroPlanter.position.set(8.3, lowerFloorY, -27.0);
  const hPot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.62, 0.52, 0.62, 20)), sterileWhiteMat);
  hPot.position.y = 0.31;
  const hSoil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 20)), soilMat);
  hSoil.position.y = 0.62;
  const hTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.11, 1.4, 10)), trunkMat);
  hTrunk.position.y = 1.3;
  heroPlanter.add(hPot, hSoil, hTrunk);
  // Rich groundcover ferns around the tree base
  for (let g = 0; g < 6; g++) {
    const ga = (g * Math.PI * 2) / 6;
    heroPlanter.add(buildLushRosettePlant(Math.cos(ga) * 0.34, 0.62, Math.sin(ga) * 0.34, 0.58, g % 2 === 0));
  }
  // Multi-cluster leafy canopy made of layered angled leaf sprays
  [
    { x: 0, y: 2.18, z: 0, s: 1.32 },
    { x: 0.38, y: 1.88, z: 0.22, s: 0.96 },
    { x: -0.34, y: 1.94, z: -0.18, s: 1.0 },
    { x: 0.18, y: 1.86, z: -0.36, s: 0.92 },
    { x: -0.22, y: 1.84, z: 0.36, s: 0.88 },
    { x: 0.0, y: 2.48, z: 0.0, s: 0.86 },
  ].forEach((cl, idx) => {
    const canopy = buildLushRosettePlant(cl.x, cl.y - 0.15, cl.z, cl.s, idx % 2 === 0);
    heroPlanter.add(canopy);
  });
  const waterGlow = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.59, 0.032, 8, 24)),
    ledCyanMat
  );
  waterGlow.rotation.x = Math.PI * 0.5;
  waterGlow.position.y = 0.64;
  heroPlanter.add(waterGlow);
  group.add(heroPlanter);

  // ============================================================
  // SECURITY STATE SYNC
  // ============================================================
  const setSecurityState = (
    hasBadge: boolean,
    badgeApplied: boolean,
    unlocked: boolean,
    terminalOn: boolean
  ) => {
    hasBadgeState = hasBadge;
    badgeAppliedState = badgeApplied;
    serverUnlockedState = unlocked;
    terminalOnState = terminalOn;

    badgeGroup.visible = !hasBadge;
    badgeHit.userData.disabled = hasBadge;

    // Crew desk monitor OFF vs ON + power button glow
    deskScreenMat.map = terminalOn ? screenOnTex : screenOffTex;
    deskScreenMat.needsUpdate = true;
    powerBtnMat.color.setHex(terminalOn ? 0x10b981 : 0xef4444);
    powerBtnMat.emissive.setHex(terminalOn ? 0x10b981 : 0xef4444);
    powerHit.userData.label = terminalOn ? 'Écran allumé (protocole affiché)' : 'Allumer le terminal';

    // Server room door & badge reader LEDs + physical badge snapped onto reader
    appliedBadgeMesh.visible = badgeApplied;
    serverDoor.locked = !unlocked;
    laserGridGroup.visible = !unlocked;
    if (unlocked) {
      serverDoor.statusMat.color.setHex(0x10b981);
      serverDoor.statusMat.emissive.setHex(0x10b981);
      kpStatusMat.color.setHex(0x10b981);
      kpStatusMat.emissive.setHex(0x10b981);
      readerLedMat.color.setHex(0x10b981);
      readerLedMat.emissive.setHex(0x10b981);
    } else if (badgeApplied) {
      serverDoor.statusMat.color.setHex(0x38bdf8);
      serverDoor.statusMat.emissive.setHex(0x38bdf8);
      kpStatusMat.color.setHex(0x38bdf8);
      kpStatusMat.emissive.setHex(0x38bdf8);
      readerLedMat.color.setHex(0x10b981);
      readerLedMat.emissive.setHex(0x10b981);
    } else if (hasBadge) {
      serverDoor.statusMat.color.setHex(0xf59e0b);
      serverDoor.statusMat.emissive.setHex(0xf59e0b);
      kpStatusMat.color.setHex(0xf59e0b);
      kpStatusMat.emissive.setHex(0xf59e0b);
      readerLedMat.color.setHex(0xf59e0b);
      readerLedMat.emissive.setHex(0xf59e0b);
    } else {
      serverDoor.statusMat.color.setHex(0xef4444);
      serverDoor.statusMat.emissive.setHex(0xef4444);
      kpStatusMat.color.setHex(0xef4444);
      kpStatusMat.emissive.setHex(0xef4444);
      readerLedMat.color.setHex(0xef4444);
      readerLedMat.emissive.setHex(0xef4444);
    }
  };
  setSecurityState(false, false, false, false);

  // ============================================================
  // WALKABILITY, HEIGHT & COLLISION SOLVER
  // ============================================================
  const getFloorY = (x: number, z: number, curY: number): number => {
    if (curY > UPPER_DECK_Y - 1.3 && z <= -7.6) {
      return UPPER_DECK_Y;
    }
    // Compact East ascending staircase (x=[3.55..4.90], z=[-1.4..-7.8])
    if (x >= 3.55 && x <= 4.9 && z <= -1.2 && z >= -7.95 && curY >= -1.0) {
      const t = THREE.MathUtils.clamp((upZStart - z) / upRun, 0, 1);
      return t * UPPER_DECK_Y;
    }
    if (curY < -1.8) {
      return LOWER_DECK_Y;
    }
    return 0;
  };

  const isInUpperDeck = (x: number, z: number): boolean => {
    // Antechamber
    if (z <= -7.8 && z >= -12.6 && Math.abs(x) <= 4.85) return true;
    // Skybridge
    if (z <= -12.4 && z >= -14.5 && Math.abs(x) <= 1.55) return true;
    // Circular 360° Observatory Dome
    const distDome = Math.hypot(x - OBS_CENTER_X, z - OBS_CENTER_Z);
    if (distDome <= OBS_RADIUS - 0.68) return true;
    return false;
  };

  const isInLowerDeck = (x: number, z: number): boolean => {
    if (x >= -4.85 && x <= 2.05 && z >= -12.2 && z <= -8.4) return true;
    if (Math.abs(x) <= 1.95 && z >= -34.2 && z <= -12.1) return true;
    // West Room 1 (Crew)
    if (x >= -9.35 && x <= -1.9 && z >= -20.3 && z <= -13.7) {
      if (x < -2.35 || (z >= -18.0 && z <= -16.0)) return true;
    }
    // East Room 2 (Medbay — push-only door: block crossing threshold while closed!)
    if (x >= 1.9 && x <= 9.35 && z >= -20.3 && z <= -13.7) {
      if (x > 2.35) return true;
      if (medbayDoor.openProgress > 0.4 && z >= -18.0 && z <= -16.0) return true;
    }
    // Two Storage Rooms filled with cardboard boxes (z = -22.0)
    if (x >= -5.6 && x <= -1.9 && z >= -22.75 && z <= -21.25) {
      return true;
    }
    if (x >= 1.9 && x <= 5.6 && z >= -22.75 && z <= -21.25) {
      return true;
    }
    // West Room 3 (Server Room — hard-locked until badge + port code!)
    if (serverUnlockedState && x >= -9.35 && x <= -1.9 && z >= -30.3 && z <= -23.7) {
      if (x < -2.35 || (z >= -28.0 && z <= -26.0)) return true;
    }
    // East Room 4 (Hydroponics)
    if (x >= 1.9 && x <= 9.35 && z >= -30.3 && z <= -23.7) {
      if (x > 2.35 || (z >= -28.0 && z <= -26.0)) return true;
    }
    return false;
  };

  const clampWalkable = (x: number, z: number, curY: number): { x: number; z: number } => {
    if (curY >= UPPER_DECK_Y - 0.9) {
      // Stepping back down East stair
      if (x >= 3.7 && x <= 4.72 && z >= -8.0 && z <= -1.2) return { x, z };
      if (isInUpperDeck(x, z)) {
        if (Math.abs(z - -12.6) < 0.3 && Math.abs(x) > 1.4) {
          return { x, z: z > -12.6 ? -12.28 : -12.92 };
        }
        return { x, z };
      }
      // Inside circular dome clamp cleanly along rim
      if (z < -13.6) {
        const dx = x - OBS_CENTER_X;
        const dz = z - OBS_CENTER_Z;
        const d = Math.hypot(dx, dz) || 1;
        const maxR = OBS_RADIUS - 0.82;
        return {
          x: OBS_CENTER_X + (dx / d) * maxR,
          z: OBS_CENTER_Z + (dz / d) * maxR,
        };
      }
      return {
        x: THREE.MathUtils.clamp(x, -4.8, 4.8),
        z: THREE.MathUtils.clamp(z, -12.5, -8.1),
      };
    }

    if (curY > 0.35) {
      return {
        x: THREE.MathUtils.clamp(x, 3.75, 4.68),
        z: THREE.MathUtils.clamp(z, -8.1, -1.25),
      };
    }

    if (curY <= LOWER_DECK_Y + 1.0) {
      if (x >= -4.68 && x <= -3.75 && z >= -8.5 && z <= -1.25) return { x, z };
      if (isInLowerDeck(x, z)) return { x, z };
      if (z >= -12.4) {
        return {
          x: THREE.MathUtils.clamp(x, -4.75, 1.95),
          z: THREE.MathUtils.clamp(z, -12.3, -8.5),
        };
      }
      return {
        x: THREE.MathUtils.clamp(x, -1.88, 1.88),
        z: THREE.MathUtils.clamp(z, -34.0, -12.1),
      };
    }

    if (curY < -0.35) {
      return {
        x: THREE.MathUtils.clamp(x, -4.68, -3.75),
        z: THREE.MathUtils.clamp(z, -8.55, -1.25),
      };
    }

    // Level 0 Main Rotunda
    const maxR = rotundaRadius - 1.35;
    const dist = Math.hypot(x, z);
    let nx = x;
    let nz = z;
    if (dist > maxR) {
      const s = maxR / dist;
      nx *= s;
      nz *= s;
    }
    // Keep clear of West glass elevator shaft enclosure on main rotunda floor
    if (nz < elevZ + elevHalfD + 0.12 && nz > elevZ - elevHalfD - 0.12) {
      if (nx > dnCenterX - elevHalfW - 0.25 && nx < dnCenterX + elevHalfW + 0.25) {
        if (Math.abs(nz - (elevZ + elevHalfD)) < Math.abs(nx - (dnCenterX + elevHalfW))) {
          nz = elevZ + elevHalfD + 0.18;
        } else {
          nx = nx > dnCenterX ? dnCenterX + elevHalfW + 0.25 : dnCenterX - elevHalfW - 0.25;
        }
      }
    }
    return { x: nx, z: nz };
  };

  const getZoneLabel = (x: number, y: number, z: number): { id: StationZoneId; label: string } => {
    if (y >= UPPER_DECK_Y - 1.0) {
      if (z < -13.2) return { id: 'observatory', label: 'Observatoire 360° · Vue Espace' };
      return { id: 'upper_antechamber', label: 'Passerelle supérieure (au-dessus du sas d’arrivée)' };
    }
    if (y > 0.6) return { id: 'stair_up', label: 'Escalier ↑ Niveau +1 Observatoire 360°' };
    if (y <= LOWER_DECK_Y + 1.0) {
      if (x < -2.5 && z <= -20.8 && z >= -23.2) return { id: 'storage_west', label: 'Stockage A · Cartons' };
      if (x > 2.5 && z <= -20.8 && z >= -23.2) return { id: 'storage_east', label: 'Stockage B · Cartons' };
      if (x < -2.5 && z > -20.8) return { id: 'crew_room', label: 'Quartiers de l’équipage' };
      if (x > 2.5 && z > -20.8) return { id: 'medbay', label: 'Infirmerie haute-tech' };
      if (x < -2.5 && z < -23.2) return { id: 'server_room', label: 'Salle des serveurs · Haute sécurité' };
      if (x > 2.5 && z < -23.2) return { id: 'hydro_lab', label: 'Laboratoire hydroponique' };
      return { id: 'lower_corridor', label: 'Couloir Niveau -1 · 6 pièces' };
    }
    if (y < -0.6) return { id: 'stair_down', label: 'Ascenseur ↓ Niveau -1 Couloir' };
    return { id: 'rotunda', label: 'Rotonde centrale · 9 sas orbitaux' };
  };

  const getNearbyAction = (
    playerPos: THREE.Vector3,
    hasBadge: boolean,
    badgeApplied: boolean,
    serverUnlocked: boolean,
    terminalOn: boolean
  ): {
    kind: 'badge' | 'crew_power' | 'apply_badge' | 'server_keypad' | 'server_console' | 'medbay_door' | 'obs_telescope' | 'ports_book' | 'elevator_down' | 'elevator_up';
    label: string;
  } | null => {
    // Upper-deck Observatory telescope check
    if (Math.abs(playerPos.y - (UPPER_DECK_Y + EYE_HEIGHT)) < 2.2) {
      if (Math.hypot(playerPos.x - (OBS_CENTER_X + 3.45), playerPos.z - (OBS_CENTER_Z - 3.35)) < 2.35) {
        return { kind: 'obs_telescope', label: '🔭 Regarder dans le télescope (Véga & Altaïr)' };
      }
      return null;
    }
    // Main rotunda Level 0 elevator check
    if (Math.abs(playerPos.y - EYE_HEIGHT) < 1.8) {
      if (Math.hypot(playerPos.x - dnCenterX, playerPos.z - (elevZ + elevHalfD + 0.6)) < 2.2) {
        return { kind: 'elevator_down', label: '🛗 Descendre au Niveau -1 (Couloir & 6 pièces)' };
      }
      return null;
    }
    if (Math.abs(playerPos.y - (LOWER_DECK_Y + EYE_HEIGHT)) > 2.4) return null;
    // Lower deck Level -1 elevator check
    if (Math.hypot(playerPos.x - dnCenterX, playerPos.z - (elevZ - elevHalfD - 0.6)) < 2.2) {
      return { kind: 'elevator_up', label: '🛗 Remonter au Niveau 0 (Rotonde)' };
    }
    if (!hasBadge && Math.hypot(playerPos.x - -6.08, playerPos.z - -14.22) < 1.65) {
      return { kind: 'badge', label: '🪪 Ramasser le badge caché' };
    }
    if (Math.hypot(playerPos.x - -4.77, playerPos.z - -19.06) < 1.95 && terminalOn) {
      return { kind: 'ports_book', label: '📖 Livre des Ports & Protocoles (Rechercher)' };
    }
    if (!terminalOn && Math.hypot(playerPos.x - -4.15, playerPos.z - -19.2) < 1.85) {
      return { kind: 'crew_power', label: '⏻ Allumer l’écran' };
    }
    // Door prompts ONLY when standing right in front of the door (never from middle of corridor x = 0)
    if (Math.abs(playerPos.x - 2.35) < 1.25 && Math.abs(playerPos.z - -17.0) < 1.1) {
      return {
        kind: 'medbay_door',
        label: medbayDoor.manualOpen
          ? '🚪 Refermer l’Infirmerie'
          : '✋ Pousser la porte (Infirmerie)',
      };
    }
    if (!serverUnlocked && Math.abs(playerPos.x - -2.14) < 1.25 && Math.abs(playerPos.z - -26.2) < 1.25) {
      if (!hasBadge) {
        return { kind: 'server_keypad', label: '🔒 Badge requis (Quartiers)' };
      }
      if (!badgeApplied) {
        return { kind: 'apply_badge', label: '🪪 Apposer le badge sur le lecteur' };
      }
      return { kind: 'server_keypad', label: '🔐 Saisir le code Serveurs' };
    }
    if (
      serverUnlocked &&
      playerPos.x < -7.1 &&
      Math.hypot(playerPos.x - -9.28, playerPos.z - -24.3) < 2.65
    ) {
      return { kind: 'server_console', label: '🤖 Ouvrir la Console IA NEXUS-9' };
    }
    return null;
  };

  const updateAnimations = (elapsed: number, dt: number, playerPos: THREE.Vector3) => {
    holoPlanet.rotation.y += dt * 0.45;
    holoOrbit.rotation.z += dt * 0.35;
    distantRingedGroup.rotation.y += dt * 0.01;

    // Subtle animated Observatory Easter egg
    duckGroup.position.y = UPPER_DECK_Y + Math.sin(elapsed * 2.1) * 0.008;
    duckHead.rotation.y = Math.sin(elapsed * 0.9) * 0.25;

    // Gentle pulse on crew desk power button when still turned OFF
    if (!terminalOnState) {
      powerBtnMat.emissiveIntensity = 0.8 + Math.sin(elapsed * 3.5) * 0.45;
    } else {
      powerBtnMat.emissiveIntensity = 1.2;
    }
    // Gentle pulse on badge reader when waiting for badge scan
    if (hasBadgeState && !badgeAppliedState && !serverUnlockedState) {
      readerLedMat.emissiveIntensity = 0.9 + Math.sin(elapsed * 4.5) * 0.6;
    } else {
      readerLedMat.emissiveIntensity = 1.1;
    }

    // Medbay sliding CT ring scanner + gently sweeping robotic arm
    medScannerRingGroup.position.z = Math.sin(elapsed * 0.85) * 0.72;
    robArmPivot.rotation.y = Math.sin(elapsed * 0.5) * 0.45;

    // Animated realistic Medbay chase around the examination table!
    const chaseCenterX = 6.15;
    const chaseCenterZ = -17.0;
    const chaseRx = 1.62;
    const chaseRz = 2.15;
    const chaseSpeed = 1.65;
    const stride = elapsed * 13.0;

    // Patient running frantically ahead with bent knees, pumping elbows & nervous glances back
    const pAngle = elapsed * chaseSpeed;
    const px = chaseCenterX + Math.cos(pAngle) * chaseRx;
    const pz = chaseCenterZ + Math.sin(pAngle) * chaseRz;
    const pvx = -Math.sin(pAngle) * chaseRx;
    const pvz = Math.cos(pAngle) * chaseRz;
    const pPhase = Math.sin(stride);
    const pBob = Math.abs(pPhase) * 0.065;
    patientRig.position.set(px, lowerFloorY, pz);
    patBody.position.y = pBob;
    patientRig.rotation.y = Math.atan2(pvx, pvz);
    patTorsoPivot.rotation.y = -pPhase * 0.14;
    patLegL.hip.rotation.x = pPhase * 0.72;
    patLegL.knee.rotation.x = 0.18 + Math.max(0, -Math.sin(stride - 0.5)) * 0.92;
    patLegR.hip.rotation.x = -pPhase * 0.72;
    patLegR.knee.rotation.x = 0.18 + Math.max(0, Math.sin(stride - 0.5)) * 0.92;
    patArmL.shoulder.rotation.set(-2.05 + pPhase * 0.25, 0, -0.22 + Math.cos(stride) * 0.12);
    patArmL.elbow.rotation.x = -0.65 - Math.abs(Math.sin(stride * 0.8)) * 0.35;
    patArmR.shoulder.rotation.set(-2.05 - pPhase * 0.25, 0, 0.22 - Math.cos(stride) * 0.12);
    patArmR.elbow.rotation.x = -0.65 - Math.abs(Math.cos(stride * 0.8)) * 0.35;
    patHead.rotation.y = Math.sin(elapsed * 3.8) * 0.52;
    patHead.rotation.x = -0.06;

    // Doctor sprinting behind with natural bent-knee stride, fluttering coat tails & steady syringe arm
    const dAngle = pAngle - 1.15;
    const dx = chaseCenterX + Math.cos(dAngle) * chaseRx;
    const dz = chaseCenterZ + Math.sin(dAngle) * chaseRz;
    const dvx = -Math.sin(dAngle) * chaseRx;
    const dvz = Math.cos(dAngle) * chaseRz;
    const dPhase = Math.sin(stride - 0.9);
    const dBob = Math.abs(dPhase) * 0.055;
    doctorRig.position.set(dx, lowerFloorY, dz);
    docBody.position.y = dBob;
    doctorRig.rotation.y = Math.atan2(dvx, dvz);
    docTorsoPivot.rotation.y = -dPhase * 0.12;
    docLegL.hip.rotation.x = dPhase * 0.7;
    docLegL.knee.rotation.x = 0.16 + Math.max(0, -Math.sin(stride - 1.4)) * 0.88;
    docLegR.hip.rotation.x = -dPhase * 0.7;
    docLegR.knee.rotation.x = 0.16 + Math.max(0, Math.sin(stride - 1.4)) * 0.88;
    coatTailL.rotation.x = -0.22 - Math.max(0, -dPhase) * 0.18;
    coatTailR.rotation.x = -0.22 - Math.max(0, dPhase) * 0.18;
    docArmL.shoulder.rotation.set(-dPhase * 0.65, 0, -0.08);
    docArmL.elbow.rotation.x = -0.95;
    docArmR.shoulder.rotation.set(-1.38 + Math.sin(elapsed * 7.5) * 0.09, 0, 0.04);
    docArmR.elbow.rotation.x = -0.22;
    docHead.rotation.x = -0.14;

    // Sweeping CCTV camera, Server core rings, pulsing telemetry blades, holo panels & NEXUS-9 console holo orb
    cctvPivot.rotation.y = Math.sin(elapsed * 0.7) * 0.55;
    coreRings.forEach((cr, idx) => {
      cr.rotation.z += dt * (idx % 2 === 0 ? 0.65 : -0.5);
    });
    serverTelemetryBars.forEach((tb) => {
      const s = 0.35 + (Math.sin(elapsed * tb.speed + tb.phase) + 1) * 0.45;
      tb.mesh.scale.y = s;
      tb.mesh.position.y = tb.baseY + (s - 0.8) * 0.06;
    });
    serverHoloPanels.forEach((hp) => {
      hp.mesh.position.y = hp.baseY + Math.sin(elapsed * 1.4 + hp.phase) * 0.08;
    });
    aiOrbGroup.position.y = 1.98 + Math.sin(elapsed * 2.2) * 0.055;
    aiOrbCore.rotation.y += dt * 1.15;
    aiOrbCore.rotation.x += dt * 0.45;
    aiOrbRing.rotation.z -= dt * 1.3;
    aiOrbRing2.rotation.x += dt * 0.85;

    reactorRings.forEach((ring, i) => {
      ring.rotation.z += dt * (i % 2 === 0 ? 0.5 : -0.4);
      ring.position.y = lowerFloorY + 1.8 + (-0.9 + i * 1.2) + Math.sin(elapsed * 1.6 + i) * 0.08;
    });

    // Sync futuristic mag-lev capsule cab, plasma thrusters, velocity rings, speed streaks, split glass doors & live HUD!
    const inElevShaft =
      Math.hypot(playerPos.x - dnCenterX, playerPos.z - elevZ) < 1.25 && playerPos.y < 2.2 && playerPos.y > LOWER_DECK_Y + 0.2;
    const cabTargetY = inElevShaft
      ? THREE.MathUtils.clamp(playerPos.y - EYE_HEIGHT, LOWER_DECK_Y, 0)
      : playerPos.y < -1.0
      ? LOWER_DECK_Y
      : 0;
    const prevCabY = elevCabGroup.position.y;
    elevCabGroup.position.y = inElevShaft ? cabTargetY : THREE.MathUtils.damp(prevCabY, cabTargetY, 8, dt);
    const cabDelta = elevCabGroup.position.y - prevCabY;
    const cabSpeed = Math.abs(cabDelta) / Math.max(0.001, dt);
    const cabDir: -1 | 0 | 1 = cabSpeed > 0.12 ? (cabDelta < 0 ? -1 : 1) : 0;

    elevRailGlowMat.opacity = 0.68 + Math.min(0.32, cabSpeed * 0.2) + Math.sin(elapsed * 4.5) * 0.1;
    elevVioletGlowMat.opacity = 0.52 + Math.min(0.42, cabSpeed * 0.22) + Math.cos(elapsed * 3.8) * 0.1;
    elevRepulsorMat.opacity = 0.34 + Math.min(0.55, cabSpeed * 0.26) + Math.sin(elapsed * 9.0) * 0.08;
    elevUnderGlow.scale.set(1 + Math.min(0.32, cabSpeed * 0.08), 0.9 + Math.min(1.15, cabSpeed * 0.38), 1 + Math.min(0.32, cabSpeed * 0.08));
    elevTopBtnMat.emissiveIntensity = 1.15 + Math.sin(elapsed * 3.4) * 0.4;

    const ringSpan = elevFloorH + 2.3;
    const dirSign = cabDir < 0 ? 1 : -1;
    const ringRate = cabSpeed > 0.15 ? 4.4 + cabSpeed * 1.4 : 0.72;
    shaftPulseRings.forEach((sr, idx) => {
      const drift = ((elapsed * ringRate * dirSign + idx * (ringSpan / 14)) % ringSpan + ringSpan) % ringSpan;
      sr.mesh.position.y = LOWER_DECK_Y + 0.1 + drift;
    });
    shaftSpeedStreaks.forEach((st) => {
      const drift = ((elapsed * (cabSpeed > 0.15 ? 8.2 : 1.3) * dirSign + st.offset) % ringSpan + ringSpan) % ringSpan;
      st.mesh.position.y = LOWER_DECK_Y + 0.1 + drift;
      st.mesh.scale.y = cabSpeed > 0.15 ? 2.2 : 0.85;
      (st.mesh.material as THREE.MeshBasicMaterial).opacity = cabSpeed > 0.15 ? 0.62 : 0.2;
    });

    // Smooth split glass portal doors open automatically when player approaches the landing or exits cab
    const nearTopElev =
      !inElevShaft && playerPos.y > -1.2 && Math.hypot(playerPos.x - dnCenterX, playerPos.z - (elevZ + elevHalfD + 0.5)) < 2.25;
    const nearBotElev =
      !inElevShaft && playerPos.y <= -1.2 && Math.hypot(playerPos.x - dnCenterX, playerPos.z - (elevZ - elevHalfD - 0.5)) < 2.25;
    const topDoorT = nearTopElev ? 0.94 : 0.43;
    const botDoorT = nearBotElev ? 0.94 : 0.43;
    elevTopDoors.doorL.position.x = THREE.MathUtils.damp(elevTopDoors.doorL.position.x, -topDoorT, 8, dt);
    elevTopDoors.doorR.position.x = THREE.MathUtils.damp(elevTopDoors.doorR.position.x, topDoorT, 8, dt);
    elevBotDoors.doorL.position.x = THREE.MathUtils.damp(elevBotDoors.doorL.position.x, -botDoorT, 8, dt);
    elevBotDoors.doorR.position.x = THREE.MathUtils.damp(elevBotDoors.doorR.position.x, botDoorT, 8, dt);

    // Refresh live interior holographic display only when quantized level or travel direction changes
    const hudFrac = THREE.MathUtils.clamp((elevCabGroup.position.y - LOWER_DECK_Y) / elevFloorH, 0, 1);
    const hudBucket = Math.round(hudFrac * 10);
    if (hudBucket !== lastHudBucket || cabDir !== lastHudDir) {
      lastHudBucket = hudBucket;
      lastHudDir = cabDir;
      const hudText =
        cabDir < 0
          ? 'DESCENTE…'
          : cabDir > 0
          ? 'MONTÉE…'
          : hudFrac > 0.5
          ? 'NIVEAU 0'
          : 'NIVEAU -1';
      drawCabHud(hudText, hudFrac, cabDir);
    }

    for (const d of doors) {
      const dist = Math.hypot(playerPos.x - d.x, playerPos.z - d.z);
      const sameFloor = Math.abs(playerPos.y - (d.y + EYE_HEIGHT)) < 2.6;
      const locked = d.id === 'door_servers' && !serverUnlockedState;
      const manualOnly = d.id === 'door_medbay';
      const shouldOpen = !locked && (manualOnly ? d.manualOpen : d.manualOpen || (sameFloor && dist < 3.4));
      const target = shouldOpen ? 1 : 0;
      d.openProgress = THREE.MathUtils.damp(d.openProgress, target, 8, dt);
      const offset = THREE.MathUtils.lerp(d.closedOffset, d.openOffset, d.openProgress);
      d.leftPanel.position.x = -offset;
      d.rightPanel.position.x = offset;
      d.statusMat.emissiveIntensity = locked ? 1.15 + Math.sin(elapsed * 4.0) * 0.3 : shouldOpen ? 1.5 : 0.75;
    }
  };

  return {
    group,
    doors,
    doorHits,
    interactHits,
    carryableBoxes,
    setSecurityState,
    updateAnimations,
    getFloorY,
    clampWalkable,
    getZoneLabel,
    getNearbyAction,
  };
}
