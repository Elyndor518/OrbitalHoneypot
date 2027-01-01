import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import * as THREE from 'three';
import { useQuest } from '../../context/QuestContext';
import { STATION_AIRLOCKS, type StationAirlock } from '../../data/worlds';
import {
  attachStudioEnvironment,
  createCloudLayerTexture,
  createDetailedEarthTexture,
  createLunarRegolithTexture,
  createPlanetSurfaceTexture,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
  type PlanetSurfaceTheme,
} from '../../utils/threeHelpers';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';
import {
  EYE_HEIGHT,
  LOWER_DECK_Y,
  OBS_CENTER_Z,
  UPPER_DECK_Y,
  buildStationDecks,
  type CarryableBox,
} from './stationDeckBuilder';
import { ServerAiConsoleModal } from './ServerAiConsoleModal';
import { ObservatoryTelescopeModal } from './ObservatoryTelescopeModal';
import { PortsBookModal } from './PortsBookModal';
import { createRotundaPlantKit } from './rotundaPlants';

const NUM_BAYS = STATION_AIRLOCKS.length;
const BAY_ANGLE_STEP = (Math.PI * 2) / NUM_BAYS;
const ROTUNDA_RADIUS = 11.8;

const _vec2 = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createDeckPlateTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#192233';
  ctx.fillRect(0, 0, 512, 512);

  // Fine metallic diamond/grid deck grooves
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 2;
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

  // Tread dots
  ctx.fillStyle = 'rgba(203, 213, 225, 0.12)';
  for (let y = 16; y < 512; y += 32) {
    for (let x = 16; x < 512; x += 32) {
      ctx.fillRect(x - 1, y - 3, 2, 6);
    }
  }

  // Subtle corner bolts
  ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
  for (let y = 8; y < 512; y += 128) {
    for (let x = 8; x < 512; x += 128) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createHazardStripeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 256, 64);

  ctx.fillStyle = '#eab308';
  for (let x = -64; x < 320; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x + 24, 64);
    ctx.lineTo(x + 56, 0);
    ctx.lineTo(x + 32, 0);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBaySignTexture(
  bayNumber: number,
  name: string,
  subtitle: string,
  ok: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#09111f';
  ctx.fillRect(0, 0, 512, 144);

  ctx.strokeStyle = ok ? '#38bdf8' : '#ef4444';
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, 500, 132);

  // Header strip
  ctx.fillStyle = ok ? '#0c243d' : '#2f1116';
  ctx.fillRect(10, 10, 492, 34);

  ctx.fillStyle = ok ? '#7dd3fc' : '#fca5a5';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SAS 0${bayNumber} · ${ok ? 'PRESSURISÉ 1.0 ATM' : 'VERROUILLÉ'}`, 24, 27);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(name, 24, 78);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(subtitle, 24, 114);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createNoEntryPlateTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, 384, 96);

  ctx.strokeStyle = '#fcd34d';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 372, 84);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NO ENTRY', 192, 49);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createTitanSurfaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const hTi = (a: number, b: number) => {
    const s = Math.sin(a * 127.1 + b * 311.7 + 11.4) * 43758.5453123;
    return s - Math.floor(s);
  };

  // Cassini false-color sage-teal hazy Titan globe matching Titan_e480103c.jpg!
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#c88058');  // subtle warm peach-terracotta north polar cap
  grad.addColorStop(0.07, '#648f84');
  grad.addColorStop(0.28, '#7ea89a'); // soft dusty mint-teal northern highlands
  grad.addColorStop(0.5, '#527c78');
  grad.addColorStop(0.76, '#90b4a4'); // bright pale seafoam-cream southern lowlands
  grad.addColorStop(0.92, '#c8b8a4');
  grad.addColorStop(1.0, '#dc9468');  // delicate apricot south polar haze
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Broad irregular dark slate-charcoal equatorial sand-sea belt (Shangri-La / Fensal / Aztlan)
  const darkSeas: Array<[number, number, number, number, number]> = [
    [136, 132, 82, 28, 0.84],
    [224, 124, 72, 30, 0.88],
    [308, 138, 86, 26, 0.82],
    [388, 128, 68, 22, 0.72],
    [52, 136, 62, 24, 0.68],
    [186, 102, 54, 16, 0.56],
    [274, 152, 58, 18, 0.62],
    [352, 110, 48, 14, 0.52],
  ];
  darkSeas.forEach(([cx, cy, rx, ry, al]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx);
    g.addColorStop(0, `rgba(36, 48, 56, ${al})`);
    g.addColorStop(0.58, `rgba(54, 68, 76, ${al * 0.72})`);
    g.addColorStop(1, 'rgba(54, 68, 76, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Bright pale mint-cream highland patches (Xanadu-like contrast along equatorial border & south)
  const brightHighlands: Array<[number, number, number, number, number]> = [
    [256, 154, 38, 14, 0.72],
    [164, 158, 42, 15, 0.68],
    [194, 212, 74, 24, 0.58],
    [318, 204, 62, 22, 0.54],
    [88, 198, 52, 20, 0.46],
    [412, 178, 48, 16, 0.48],
    [214, 142, 26, 10, 0.66],
    [332, 148, 28, 11, 0.58],
  ];
  brightHighlands.forEach(([cx, cy, rx, ry, al]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
    g.addColorStop(0, `rgba(210, 222, 206, ${al})`);
    g.addColorStop(0.6, `rgba(154, 196, 180, ${al * 0.68})`);
    g.addColorStop(1, 'rgba(154, 196, 180, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Subtle Cassini mosaic atmospheric mottling
  for (let i = 0; i < 48; i++) {
    const px = hTi(i, 1) * 512;
    const py = 22 + hTi(i, 2) * 212;
    const rx = 14 + hTi(i, 3) * 34;
    const ry = 6 + hTi(i, 4) * 14;
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(196, 218, 204, 0.14)'
        : i % 3 === 1
          ? 'rgba(42, 56, 66, 0.16)'
          : 'rgba(218, 152, 108, 0.1)';
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, (hTi(i, 5) - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSaturnRingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 16);

  // Authentic cool pearl-silver & cream-beige Cassini rings with crisp dark Cassini Division!
  const stops: Array<[number, string]> = [
    [0.0, 'rgba(128, 122, 114, 0.0)'],
    [0.07, 'rgba(116, 112, 106, 0.22)'],  // translucent inner C-ring
    [0.2, 'rgba(148, 142, 132, 0.38)'],
    [0.26, 'rgba(210, 202, 186, 0.88)'],  // bright B-ring start
    [0.4, 'rgba(232, 224, 208, 0.94)'],
    [0.53, 'rgba(198, 190, 174, 0.88)'],
    [0.62, 'rgba(222, 214, 198, 0.86)'],
    [0.65, 'rgba(18, 16, 14, 0.12)'],     // crisp Cassini division!
    [0.71, 'rgba(18, 16, 14, 0.12)'],
    [0.74, 'rgba(196, 188, 172, 0.82)'],  // outer A-ring
    [0.88, 'rgba(208, 200, 186, 0.78)'],
    [0.92, 'rgba(30, 28, 26, 0.15)'],     // Encke gap
    [0.94, 'rgba(192, 184, 170, 0.65)'],
    [1.0, 'rgba(184, 176, 164, 0.0)'],
  ];
  const g = ctx.createLinearGradient(0, 0, 512, 0);
  stops.forEach(([s, col]) => g.addColorStop(s, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 16);

  // Fine delicate concentric ringlets
  for (let x = 36; x < 492; x += 5) {
    if (x > 330 && x < 368) continue; // keep Cassini Division clear
    ctx.fillStyle = x % 10 === 0 ? 'rgba(244, 238, 226, 0.16)' : 'rgba(68, 62, 54, 0.16)';
    ctx.fillRect(x, 0, 2, 16);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createStarSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.22, 'rgba(240, 249, 255, 0.95)');
  grad.addColorStop(0.55, 'rgba(186, 230, 253, 0.35)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface AirlockHandle {
  airlock: StationAirlock;
  bayIdx: number;
  doorPivot: THREE.Group;
  wheelMesh: THREE.Group;
  planetMesh: THREE.Mesh;
  hitMesh: THREE.Mesh;
  bezelMat: THREE.MeshStandardMaterial;
  openProgress: number;
}

export function SpaceStation3D() {
  const { navigatePlanet, quip, sayPing, setView, openGlossary } = useQuest();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const targetYawRef = useRef(0);
  const targetPitchRef = useRef(0.04);
  const playerRef = useRef({ x: 0, y: EYE_HEIGHT, z: 3.2 });
  const teleportRef = useRef<((level: 'rotunda' | 'corridor' | 'observatory') => void) | null>(null);
  const toggleMedbayDoorRef = useRef<(() => void) | null>(null);
  const openingIdRef = useRef<string | null>(null);
  const hoverBayRef = useRef<number | null>(null);
  const hoverTerminatorRef = useRef(false);
  const hoverDoorRef = useRef<string | null>(null);
  const termSpeechTimerRef = useRef(0);
  const termQuoteTimeoutRef = useRef<number | null>(null);

  const [activeBayIdx, setActiveBayIdx] = useState(0);
  const [zoneLabel, setZoneLabel] = useState('Rotonde centrale · 9 sas orbitaux');
  const [hoveredAirlock, setHoveredAirlock] = useState<StationAirlock | null>(null);
  const [hoveredDoorLabel, setHoveredDoorLabel] = useState<string | null>(null);
  const [hoveredTerminator, setHoveredTerminator] = useState(false);
  const [terminatorQuote, setTerminatorQuote] = useState<string | null>(null);
  const [medbayLine, setMedbayLine] = useState<{
    speaker: 'patient' | 'doctor';
    text: string;
  } | null>(null);
  const medbayDoorOpenRef = useRef(false);
  const medbayTimersRef = useRef<number[]>([]);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [hudOpen, setHudOpen] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  // High-security Server Room progression (hidden Badge + OFF Crew terminal showing ONLY a protocol to look up in the Ports Book!)
  const [serverPuzzle] = useState(() => {
    const pool = [
      { protocol: 'MySQL / MariaDB', code: '3306' },
      { protocol: 'PostgreSQL', code: '5432' },
      { protocol: 'RDP', code: '3389' },
      { protocol: 'SQL Server', code: '1433' },
      { protocol: 'Redis', code: '6379' },
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  });
  const serverCode = serverPuzzle.code;
  const serverProtocol = serverPuzzle.protocol;
  const [hasServerBadge, setHasServerBadge] = useState(false);
  const [badgeApplied, setBadgeApplied] = useState(false);
  const [terminalOn, setTerminalOn] = useState(false);
  const [serverUnlocked, setServerUnlocked] = useState(false);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [telescopeOpen, setTelescopeOpen] = useState(false);
  const [portsBookOpen, setPortsBookOpen] = useState(false);
  const [deniedOpen, setDeniedOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [showPinHint, setShowPinHint] = useState(false);
  const [nearbyAction, setNearbyAction] = useState<{
    kind: 'badge' | 'crew_power' | 'apply_badge' | 'server_keypad' | 'server_console' | 'medbay_door' | 'obs_telescope' | 'ports_book' | 'elevator_down' | 'elevator_up';
    label: string;
  } | null>(null);

  const [carryingBox, setCarryingBox] = useState(false);

  const carriedBoxRef = useRef<CarryableBox | null>(null);
  const dropCarriedBoxRef = useRef<(() => void) | null>(null);
  const serverCodeRef = useRef(serverCode);
  const serverProtocolRef = useRef(serverProtocol);
  const hasBadgeRef = useRef(false);
  const badgeAppliedRef = useRef(false);
  const terminalOnRef = useRef(false);
  const serverUnlockedRef = useRef(false);
  const syncSecurityRef = useRef<
    ((hasBadge: boolean, applied: boolean, unlocked: boolean, termOn: boolean) => void) | null
  >(null);

  const navRef = useRef({ navigatePlanet, quip, sayPing });
  navRef.current = { navigatePlanet, quip, sayPing };
  const heldKeysRef = useRef<Set<string>>(new Set());

  const DENIED_MESSAGE =
    'non mais dit donc petit malin tu te crois ou ? elles sont ou tes habilitations Secret Terrien ?';

  const syncSec = useCallback(() => {
    syncSecurityRef.current?.(
      hasBadgeRef.current,
      badgeAppliedRef.current,
      serverUnlockedRef.current,
      terminalOnRef.current
    );
  }, []);

  const collectServerBadge = useCallback(() => {
    if (hasBadgeRef.current) return;
    hasBadgeRef.current = true;
    setHasServerBadge(true);
    syncSec();
    navRef.current.quip('Badge caché trouvé ! Apporte-le sur le lecteur de la Porte 03.');
    navRef.current.sayPing(
      'Tu as déniché le Badge Niveau 5 sous les affaires ! Pense aussi à allumer l’écran du bureau pour lire le code.'
    );
  }, [syncSec]);

  const toggleCrewTerminal = useCallback(() => {
    terminalOnRef.current = true;
    setTerminalOn(true);
    syncSec();
    navRef.current.quip(
      `Terminal allumé ! Protocole requis : ${serverProtocolRef.current}. Cherche son port dans le livre !`
    );
    navRef.current.sayPing(
      `Écran des Quartiers allumé ! Protocole affiché : « ${serverProtocolRef.current} ». Ouvre le Livre des Ports sur le bureau pour trouver le code.`
    );
  }, [syncSec]);

  const applyBadgeOnReader = useCallback(() => {
    if (!hasBadgeRef.current || badgeAppliedRef.current) return;
    badgeAppliedRef.current = true;
    setBadgeApplied(true);
    syncSec();
    navRef.current.quip('Badge apposé sur le lecteur ! Saisis maintenant le code.');
    window.setTimeout(() => {
      if (!serverUnlockedRef.current) {
        setPinInput('');
        setPinError(null);
        setKeypadOpen(true);
      }
    }, 280);
  }, [syncSec]);

  const openServerKeypad = useCallback(() => {
    if (serverUnlockedRef.current) return;
    if (!hasBadgeRef.current) {
      navRef.current.quip('Badge requis ! Fouille les affaires des Quartiers (Porte 01).');
      navRef.current.sayPing(
        'Accès refusé : retrouve d’abord le badge dissimulé parmi les affaires dans les Quartiers (Porte 01).'
      );
      return;
    }
    if (!badgeAppliedRef.current) {
      applyBadgeOnReader();
      return;
    }
    setPinInput('');
    setPinError(null);
    setKeypadOpen(true);
  }, [applyBadgeOnReader]);

  const submitPin = useCallback(
    (codeOverride?: string) => {
      const attempt = codeOverride ?? pinInput;
      if (attempt === serverCodeRef.current) {
        serverUnlockedRef.current = true;
        setServerUnlocked(true);
        setKeypadOpen(false);
        setDeniedOpen(false);
        setPinError(null);
        syncSec();
        navRef.current.quip(`Accès autorisé ! Port ${serverProtocolRef.current} validé.`);
        navRef.current.sayPing('Salle des serveurs déverrouillée ! Les lasers de sécurité sont désactivés.');
      } else {
        setPinInput('');
        setPinError(null);
        setKeypadOpen(false);
        setDeniedOpen(true);
      }
    },
    [pinInput, syncSec]
  );

  const pressDigit = useCallback(
    (digit: string) => {
      setPinError(null);
      setPinInput((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          window.setTimeout(() => submitPin(next), 120);
        }
        return next;
      });
    },
    [submitPin]
  );

  const holdKey = useCallback((code: string, active: boolean) => {
    if (active) heldKeysRef.current.add(code);
    else heldKeysRef.current.delete(code);
  }, []);

  const triggerTerminator = useCallback(() => {
    const line = 'i will be back ! ...or not';
    setTerminatorQuote(line);
    termSpeechTimerRef.current = 4.6;
    navRef.current.quip(line);
    if (termQuoteTimeoutRef.current) window.clearTimeout(termQuoteTimeoutRef.current);
    termQuoteTimeoutRef.current = window.setTimeout(() => {
      setTerminatorQuote(null);
    }, 4600);
  }, []);

  const triggerMedbayDialogue = useCallback(() => {
    medbayTimersRef.current.forEach((id) => window.clearTimeout(id));
    medbayTimersRef.current = [];

    const patientText = 'Au secours, il veut me faire une piqure ..';
    const doctorText = "vient ici espèce d'andouille";
    setMedbayLine({ speaker: 'patient', text: patientText });

    const t1 = window.setTimeout(() => {
      setMedbayLine({ speaker: 'doctor', text: doctorText });
    }, 2600);
    const t2 = window.setTimeout(() => {
      setMedbayLine(null);
    }, 5600);
    medbayTimersRef.current = [t1, t2];
  }, []);

  const triggerAirlock = useCallback((airlock: StationAirlock) => {
    if (openingIdRef.current) return;
    if (!airlock.ok || !airlock.targetPlanet) {
      navRef.current.quip('Ce sas est verrouillé !');
      navRef.current.sayPing(`Sas verrouillé : ${airlock.name} (${airlock.subtitle}).`);
      return;
    }
    openingIdRef.current = airlock.id;
    setOpeningId(airlock.id);
    window.setTimeout(() => {
      openingIdRef.current = null;
      setOpeningId(null);
      navRef.current.navigatePlanet(airlock.targetPlanet!);
      if (airlock.quip) navRef.current.quip(airlock.quip);
    }, 680);
  }, []);

  const focusBay = useCallback((idx: number) => {
    const normalized = ((idx % NUM_BAYS) + NUM_BAYS) % NUM_BAYS;
    // Pick nearest angular equivalent so camera turns the shortest way
    const desiredYaw = -normalized * BAY_ANGLE_STEP;
    const current = targetYawRef.current;
    const diff = Math.atan2(Math.sin(desiredYaw - current), Math.cos(desiredYaw - current));
    targetYawRef.current = current + diff;
    setActiveBayIdx(normalized);
  }, []);

  useEffect(() => {
    navRef.current.sayPing(
      'Station orbitale 3D : déplace-toi librement ! Escalier à droite ↑ Observatoire panoramique, ascenseur à gauche ↓ Couloir & 6 pièces.'
    );

    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createThreeRenderer(container, isSoftwareGl);
    } catch {
      setContextLost(true);
      return;
    }

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const disposables: { dispose(): void }[] = [];
    const track = <T extends { dispose(): void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);
    scene.fog = new THREE.FogExp2(0x060b16, 0.012);

    const envTex = track(attachStudioEnvironment(renderer, scene));
    void envTex;

    const camera = new THREE.PerspectiveCamera(
      64,
      (container.clientWidth || 960) / (container.clientHeight || 580),
      0.1,
      320
    );
    camera.position.set(playerRef.current.x, playerRef.current.y, playerRef.current.z);

    // Three-point + warm/cool orbital station lighting
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    keyLight.position.set(6, 12, 8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 36;
      keyLight.shadow.camera.left = -15;
      keyLight.shadow.camera.right = 15;
      keyLight.shadow.camera.top = 15;
      keyLight.shadow.camera.bottom = -15;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-8, 6, -10);
    scene.add(rimLight);

    // Shared PBR materials
    const deckTex = track(createDeckPlateTexture(maxAnisotropy));
    const hazardTex = track(createHazardStripeTexture(maxAnisotropy));
    const earthTex = track(createDetailedEarthTexture(maxAnisotropy));
    const cloudTex = track(createCloudLayerTexture(maxAnisotropy));
    const moonTex = track(createLunarRegolithTexture(maxAnisotropy));
    const titanTex = track(createTitanSurfaceTexture(maxAnisotropy));

    const deckMat = track(
      new THREE.MeshStandardMaterial({
        map: deckTex,
        roughness: 0.48,
        metalness: 0.62,
      })
    );
    const titaniumMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.34,
        metalness: 0.82,
      })
    );
    const brushedSteelMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.25,
        metalness: 0.88,
      })
    );
    const darkBulkheadMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x162032,
        roughness: 0.52,
        metalness: 0.55,
      })
    );
    const amberStripMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.75,
        roughness: 0.3,
        metalness: 0.2,
      })
    );
    const coolLedMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0xbae6fd,
        emissiveIntensity: 1.2,
        roughness: 0.2,
      })
    );
    const hazardMat = track(
      new THREE.MeshStandardMaterial({
        map: hazardTex,
        roughness: 0.55,
        metalness: 0.25,
      })
    );
    const glassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xdbeafe,
        transparent: true,
        opacity: 0.22,
        roughness: 0.08,
        metalness: 0.1,
        depthWrite: false,
      })
    );

    // 1. Cylindrical Deck Floor WITH real stairwell opening cut for West stairs down to Level -1
    const floorShape = new THREE.Shape();
    floorShape.absarc(0, 0, ROTUNDA_RADIUS + 0.8, 0, Math.PI * 2, false);
    // Shape X = world X, Shape Y = -world Z after rotateX(-PI/2)
    // Compact glass elevator shaft opening (world x in [-5.08 .. -3.36], z in [-8.27 .. -6.43] => shape y in [6.43 .. 8.27])
    const stairHole = new THREE.Path();
    stairHole.moveTo(-5.08, 6.43);
    stairHole.lineTo(-3.36, 6.43);
    stairHole.lineTo(-3.36, 8.27);
    stairHole.lineTo(-5.08, 8.27);
    stairHole.closePath();
    floorShape.holes.push(stairHole);

    const floorGeo = track(
      new THREE.ExtrudeGeometry(floorShape, { depth: 0.3, bevelEnabled: false, curveSegments: 48 })
    );
    floorGeo.rotateX(-Math.PI / 2);
    floorGeo.computeVertexNormals();
    const floorMesh = new THREE.Mesh(floorGeo, deckMat);
    floorMesh.position.y = -0.3;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const centerRingGeo = track(new THREE.RingGeometry(2.7, 2.95, 48));
    const centerRing = new THREE.Mesh(centerRingGeo, amberStripMat);
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.y = 0.025;
    scene.add(centerRing);

    const outerTrimGeo = track(new THREE.RingGeometry(ROTUNDA_RADIUS - 1.5, ROTUNDA_RADIUS - 1.32, 54));
    const outerTrimMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x0369a1,
        emissiveIntensity: 0.5,
        roughness: 0.35,
      })
    );
    const outerTrim = new THREE.Mesh(outerTrimGeo, outerTrimMat);
    outerTrim.rotation.x = -Math.PI / 2;
    outerTrim.position.y = 0.022;
    scene.add(outerTrim);

    const spaceGlassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.12,
        roughness: 0.06,
        metalness: 0.1,
        depthWrite: false,
        fog: false,
      })
    );

    // 1b. Multi-level Decks (Upper Room over Bay 0 + 360° Glass Observatory Dome + Lower Corridor & 4 Rooms)
    const decks = buildStationDecks(track, maxAnisotropy, ROTUNDA_RADIUS, serverProtocolRef.current);
    decks.setSecurityState(
      hasBadgeRef.current,
      badgeAppliedRef.current,
      serverUnlockedRef.current,
      terminalOnRef.current
    );
    syncSecurityRef.current = decks.setSecurityState;
    toggleMedbayDoorRef.current = () => {
      const medDoor = decks.doors.find((d) => d.id === 'door_medbay');
      if (!medDoor) return;
      medDoor.manualOpen = !medDoor.manualOpen;
      navRef.current.quip(
        medDoor.manualOpen ? `${medDoor.roomLabel} ouvert !` : `${medDoor.roomLabel} refermé.`
      );
    };
    scene.add(decks.group);

    // 2. Panoramic Upper Observation Glass Ring & Geodesic Cupola (open arc above Bay 0 for Upper Room)
    const northGapHalfRad = 0.45; // leaves wide clear opening straight into Upper Room above Bay 0
    const upperWallGeo = track(
      new THREE.CylinderGeometry(
        ROTUNDA_RADIUS + 0.35,
        ROTUNDA_RADIUS + 0.35,
        1.35,
        45,
        1,
        true,
        Math.PI + northGapHalfRad,
        Math.PI * 2 - northGapHalfRad * 2
      )
    );
    const upperWallMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.11,
        roughness: 0.08,
        metalness: 0.05,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      })
    );
    const upperWall = new THREE.Mesh(upperWallGeo, upperWallMat);
    upperWall.position.y = 4.65;
    upperWall.renderOrder = 2;
    scene.add(upperWall);

    const upperGapHalfRad = 0.52;
    const upperSillRingGeo = track(
      new THREE.TorusGeometry(ROTUNDA_RADIUS + 0.05, 0.14, 10, 54, Math.PI * 2 - upperGapHalfRad * 2)
    );
    const upperSillRing = new THREE.Mesh(upperSillRingGeo, titaniumMat);
    upperSillRing.rotation.x = Math.PI / 2;
    upperSillRing.rotation.z = -Math.PI / 2 + upperGapHalfRad;
    upperSillRing.position.y = 4.0;
    scene.add(upperSillRing);

    // Geodesic Cupola Frame Overhead (y = 5.35) — open North arc so nothing crosses in front of the observatory door
    const cupolaGroup = new THREE.Group();
    cupolaGroup.position.y = 5.35;
    const cupolaCollarGeo = track(
      new THREE.TorusGeometry(ROTUNDA_RADIUS - 0.1, 0.34, 14, 54, Math.PI * 2 - upperGapHalfRad * 2)
    );
    const cupolaCollar = new THREE.Mesh(cupolaCollarGeo, titaniumMat);
    cupolaCollar.rotation.x = Math.PI / 2;
    cupolaCollar.rotation.z = -Math.PI / 2 + upperGapHalfRad;
    cupolaGroup.add(cupolaCollar);

    const innerCupolaRingGeo = track(new THREE.TorusGeometry(4.6, 0.22, 12, 36));
    const innerCupolaRing = new THREE.Mesh(innerCupolaRingGeo, brushedSteelMat);
    innerCupolaRing.rotation.x = Math.PI / 2;
    innerCupolaRing.position.y = 2.65;
    cupolaGroup.add(innerCupolaRing);

    const strutGeo = track(new THREE.CylinderGeometry(0.11, 0.15, 7.8, 8));
    for (let i = 0; i < NUM_BAYS; i++) {
      const angle = i * BAY_ANGLE_STEP + BAY_ANGLE_STEP * 0.5;
      if (Math.cos(angle) > 0.85) continue; // Keep clear headroom above Bay 0 / Upper Room
      const strut = new THREE.Mesh(strutGeo, titaniumMat);
      const midR = (ROTUNDA_RADIUS + 4.6) * 0.5;
      strut.position.set(Math.sin(angle) * midR, 1.32, -Math.cos(angle) * midR);
      strut.lookAt(Math.sin(angle) * 4.6, 2.65, -Math.cos(angle) * 4.6);
      strut.rotateX(Math.PI / 2);
      cupolaGroup.add(strut);
    }
    scene.add(cupolaGroup);

    // 3. Deep Space Outside Windows, Cupola & Panoramic Bay: Isotropic Mulberry32 Starfield + Earth + Solar Wings
    const starSpriteTex = track(createStarSpriteTexture());
    const starPalette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xe0f2fe),
      new THREE.Color(0xbae6fd),
      new THREE.Color(0xfef08a),
      new THREE.Color(0x99f6e4),
      new THREE.Color(0xfbcfe8),
      new THREE.Color(0xc7d2fe),
    ];

    const buildStarLayer = (
      count: number,
      size: number,
      seed: number,
      baseOpacity: number
    ) => {
      const rand = mulberry32(seed);
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        // Uniform isotropic 4π spherical distribution (zero banding!)
        const theta = rand() * Math.PI * 2;
        const cosPhi = rand() * 2 - 1;
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
        const r = 128 + rand() * 90;

        positions[i * 3] = r * sinPhi * Math.cos(theta);
        positions[i * 3 + 1] = r * cosPhi + 6;
        positions[i * 3 + 2] = r * sinPhi * Math.sin(theta) - 10;

        const c = starPalette[Math.floor(rand() * starPalette.length)];
        const lum = 0.68 + rand() * 0.32;
        colors[i * 3] = c.r * lum;
        colors[i * 3 + 1] = c.g * lum;
        colors[i * 3 + 2] = c.b * lum;
      }

      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const mat = track(
        new THREE.PointsMaterial({
          map: starSpriteTex,
          size,
          sizeAttenuation: true,
          vertexColors: true,
          transparent: true,
          opacity: baseOpacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      scene.add(pts);
      return { pts, mat };
    };

    const fineStars = buildStarLayer(3200, 1.1, 1337, 0.9);
    const mediumStars = buildStarLayer(1400, 1.75, 4242, 0.96);
    const heroStars = buildStarLayer(320, 2.75, 9001, 1.0);
    void fineStars;
    void mediumStars;

    // Dramatic Earth positioned straight ahead outside the immense Panoramic Bay Window!
    const earthOrbitGroup = new THREE.Group();
    earthOrbitGroup.position.set(14, 15, -72);
    const earthSphereGeo = track(new THREE.SphereGeometry(22, 42, 30));
    const earthSphereMat = track(
      new THREE.MeshStandardMaterial({
        map: earthTex,
        roughness: 0.72,
        metalness: 0.06,
        fog: false,
      })
    );
    const earthMesh = new THREE.Mesh(earthSphereGeo, earthSphereMat);
    earthMesh.rotation.z = 0.28;
    earthOrbitGroup.add(earthMesh);

    const cloudSphereGeo = track(new THREE.SphereGeometry(22.35, 38, 26));
    const cloudSphereMat = track(
      new THREE.MeshStandardMaterial({
        map: cloudTex,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        roughness: 0.9,
        fog: false,
      })
    );
    const cloudMesh = new THREE.Mesh(cloudSphereGeo, cloudSphereMat);
    earthOrbitGroup.add(cloudMesh);

    const atmoGeo = track(new THREE.SphereGeometry(23.6, 34, 24));
    const atmoMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.16,
        side: THREE.BackSide,
        fog: false,
      })
    );
    earthOrbitGroup.add(new THREE.Mesh(atmoGeo, atmoMat));
    scene.add(earthOrbitGroup);

    // Exterior station solar array wings visible through cupola & windows
    const solarGroup = new THREE.Group();
    solarGroup.position.set(-14, 15, -18);
    solarGroup.rotation.set(0.25, 0.4, -0.15);
    const trussGeo = track(new THREE.BoxGeometry(24, 0.35, 0.35));
    const panelGeo = track(new THREE.BoxGeometry(3.2, 0.06, 8.6));
    const panelMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1e3a8a,
        emissive: 0x0c4a6e,
        emissiveIntensity: 0.35,
        roughness: 0.22,
        metalness: 0.75,
        fog: false,
      })
    );
    solarGroup.add(new THREE.Mesh(trussGeo, titaniumMat));
    [-8.5, -4.5, 4.5, 8.5].forEach((px) => {
      [-4.9, 4.9].forEach((pz) => {
        const wing = new THREE.Mesh(panelGeo, panelMat);
        wing.position.set(px, 0, pz);
        solarGroup.add(wing);
      });
    });
    scene.add(solarGroup);

    // 3b. Articulated EVA Astronaut swimming in zero-G outside the panoramic windows
    const astronautGroup = new THREE.Group();
    const swimRig = new THREE.Group();
    // Tilt slightly toward the station so the gold visor, chest pack, and limbs read clearly from inside
    swimRig.rotation.set(Math.PI * 0.44, 0, -0.32);
    astronautGroup.add(swimRig);

    const suitWhiteMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        emissive: 0x1e293b,
        emissiveIntensity: 0.22,
        roughness: 0.4,
        metalness: 0.08,
        fog: false,
      })
    );
    const suitJointMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.55,
        metalness: 0.35,
        fog: false,
      })
    );
    const suitOrangeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0x9a3412,
        emissiveIntensity: 0.25,
        roughness: 0.38,
        metalness: 0.15,
        fog: false,
      })
    );
    const visorGoldMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xfbbf24,
        emissive: 0xb45309,
        emissiveIntensity: 0.35,
        roughness: 0.1,
        metalness: 0.92,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        fog: false,
      })
    );
    const astroCyanLedMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.4,
        roughness: 0.2,
        fog: false,
      })
    );
    const astroThrusterMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.65,
        fog: false,
      })
    );

    const astroScale = 1.42;
    swimRig.scale.setScalar(astroScale);

    // Torso, suit stripes & waist ring
    const torsoGeo = track(new THREE.CapsuleGeometry(0.24, 0.38, 8, 16));
    const torsoMesh = new THREE.Mesh(torsoGeo, suitWhiteMat);
    torsoMesh.position.y = 0.05;
    swimRig.add(torsoMesh);

    const waistRingGeo = track(new THREE.CylinderGeometry(0.23, 0.23, 0.1, 16));
    const waistRing = new THREE.Mesh(waistRingGeo, suitOrangeMat);
    waistRing.position.y = -0.18;
    swimRig.add(waistRing);

    const dcmGeo = track(new THREE.BoxGeometry(0.28, 0.22, 0.11));
    const dcmMesh = new THREE.Mesh(dcmGeo, suitWhiteMat);
    dcmMesh.position.set(0, 0.11, 0.23);
    swimRig.add(dcmMesh);

    const dcmLedGeo = track(new THREE.BoxGeometry(0.16, 0.045, 0.02));
    const dcmLed = new THREE.Mesh(dcmLedGeo, astroCyanLedMat);
    dcmLed.position.set(0, 0.14, 0.29);
    swimRig.add(dcmLed);

    // PLSS Life-Support Backpack + twin antenna + thruster nozzles
    const plssGeo = track(new THREE.BoxGeometry(0.42, 0.56, 0.24));
    const plssMesh = new THREE.Mesh(plssGeo, suitWhiteMat);
    plssMesh.position.set(0, 0.08, -0.25);
    swimRig.add(plssMesh);

    const plssTrimGeo = track(new THREE.BoxGeometry(0.44, 0.08, 0.25));
    const plssTrim = new THREE.Mesh(plssTrimGeo, suitOrangeMat);
    plssTrim.position.set(0, 0.28, -0.25);
    swimRig.add(plssTrim);

    const antennaGeo = track(new THREE.CylinderGeometry(0.012, 0.015, 0.34, 8));
    const antenna = new THREE.Mesh(antennaGeo, brushedSteelMat);
    antenna.position.set(0.14, 0.48, -0.28);
    swimRig.add(antenna);

    const thrusterNozzleGeo = track(new THREE.CylinderGeometry(0.035, 0.055, 0.09, 10));
    const thrusterPlumeGeo = track(new THREE.ConeGeometry(0.045, 0.22, 10));
    const astroThrusterPlumes: THREE.Mesh[] = [];
    [-0.14, 0.14].forEach((tx) => {
      const nozzle = new THREE.Mesh(thrusterNozzleGeo, suitJointMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(tx, -0.1, -0.4);
      swimRig.add(nozzle);

      const plume = new THREE.Mesh(thrusterPlumeGeo, astroThrusterMat);
      plume.rotation.x = -Math.PI / 2;
      plume.position.set(tx, -0.1, -0.54);
      swimRig.add(plume);
      astroThrusterPlumes.push(plume);
    });

    // Helmet + Gold Reflective Visor + Twin Helmet Lamps
    const neckGeo = track(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 14));
    const neckRing = new THREE.Mesh(neckGeo, suitOrangeMat);
    neckRing.position.set(0, 0.36, 0.02);
    swimRig.add(neckRing);

    const helmetGeo = track(new THREE.SphereGeometry(0.22, 18, 16));
    const helmetMesh = new THREE.Mesh(helmetGeo, suitWhiteMat);
    helmetMesh.position.set(0, 0.54, 0.03);
    swimRig.add(helmetMesh);

    const visorGeo = track(
      new THREE.SphereGeometry(0.205, 18, 14, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.18, Math.PI * 0.58)
    );
    const visorMesh = new THREE.Mesh(visorGeo, visorGoldMat);
    visorMesh.rotation.y = Math.PI / 2;
    visorMesh.position.set(0, 0.54, 0.075);
    swimRig.add(visorMesh);

    const lampGeo = track(new THREE.SphereGeometry(0.032, 8, 8));
    [-0.19, 0.19].forEach((lx) => {
      const lamp = new THREE.Mesh(lampGeo, astroCyanLedMat);
      lamp.position.set(lx, 0.58, 0.08);
      swimRig.add(lamp);
    });

    // Articulated Arms & Legs
    const upperLimbGeo = track(new THREE.CapsuleGeometry(0.078, 0.24, 6, 10));
    const forearmGeo = track(new THREE.CapsuleGeometry(0.068, 0.22, 6, 10));
    const gloveGeo = track(new THREE.SphereGeometry(0.075, 10, 10));
    const thighGeo = track(new THREE.CapsuleGeometry(0.095, 0.28, 6, 10));
    const shinGeo = track(new THREE.CapsuleGeometry(0.082, 0.26, 6, 10));
    const bootGeo = track(new THREE.BoxGeometry(0.14, 0.1, 0.23));
    const jointBallGeo = track(new THREE.SphereGeometry(0.08, 10, 10));

    const makeArm = (side: -1 | 1) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.31, 0.27, 0.02);
      shoulder.add(new THREE.Mesh(jointBallGeo, suitJointMat));

      const upper = new THREE.Mesh(upperLimbGeo, suitWhiteMat);
      upper.position.set(0, -0.17, 0);
      shoulder.add(upper);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.34, 0);
      elbow.add(new THREE.Mesh(jointBallGeo, suitJointMat));
      const forearm = new THREE.Mesh(forearmGeo, suitWhiteMat);
      forearm.position.set(0, -0.16, 0);
      elbow.add(forearm);

      const glove = new THREE.Mesh(gloveGeo, suitOrangeMat);
      glove.position.set(0, -0.32, 0.02);
      elbow.add(glove);

      shoulder.add(elbow);
      swimRig.add(shoulder);
      return { shoulder, elbow };
    };

    const makeLeg = (side: -1 | 1) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.14, -0.26, 0);
      hip.add(new THREE.Mesh(jointBallGeo, suitJointMat));

      const thigh = new THREE.Mesh(thighGeo, suitWhiteMat);
      thigh.position.set(0, -0.2, 0);
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.set(0, -0.4, 0);
      knee.add(new THREE.Mesh(jointBallGeo, suitJointMat));
      const shin = new THREE.Mesh(shinGeo, suitWhiteMat);
      shin.position.set(0, -0.19, 0);
      knee.add(shin);

      const boot = new THREE.Mesh(bootGeo, suitJointMat);
      boot.position.set(0, -0.38, 0.05);
      knee.add(boot);

      hip.add(knee);
      swimRig.add(hip);
      return { hip, knee };
    };

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    astronautGroup.position.set(Math.sin(0.36) * 18.8, 2.6, -Math.cos(0.36) * 18.8);
    scene.add(astronautGroup);

    // 4. Shared geometries for the 9 Airlock Bays & Hydroponic Pods
    const airlockHandles: AirlockHandle[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    const centerBackingGeo = track(new THREE.BoxGeometry(3.04, 5.2, 0.32));
    const kneeWallGeo = track(new THREE.BoxGeometry(7.9, 0.98, 0.34));
    const headerWallGeo = track(new THREE.BoxGeometry(7.9, 0.72, 0.34));
    const bayWindowGlassGeo = track(new THREE.PlaneGeometry(2.04, 2.94));
    const bayWindowSillGeo = track(new THREE.BoxGeometry(2.14, 0.12, 0.42));
    const bayWindowMullionGeo = track(new THREE.BoxGeometry(0.11, 2.94, 0.28));
    const pillarGeo = track(new THREE.BoxGeometry(0.68, 5.4, 0.78));
    const floorStripGeo = track(new THREE.BoxGeometry(0.16, 0.03, 7.0));
    const sillGeo = track(new THREE.BoxGeometry(3.4, 0.12, 0.7));
    const frameVertGeo = track(new THREE.BoxGeometry(0.26, 3.3, 0.45));
    const frameTopGeo = track(new THREE.BoxGeometry(2.8, 0.26, 0.45));
    const doorGeo = track(new THREE.BoxGeometry(2.26, 3.02, 0.16));
    const portholeRimGeo = track(new THREE.TorusGeometry(0.58, 0.085, 14, 28));
    const portholeWellGeo = track(new THREE.CylinderGeometry(0.55, 0.55, 0.36, 24));
    const portholeGlassGeo = track(new THREE.CircleGeometry(0.54, 24));
    const miniPlanetGeo = track(new THREE.SphereGeometry(0.39, 24, 18));
    const saturnRingGeo = track(new THREE.RingGeometry(0.47, 0.66, 28));
    const wheelRingGeo = track(new THREE.TorusGeometry(0.24, 0.04, 10, 20));
    const wheelSpokeGeo = track(new THREE.CylinderGeometry(0.025, 0.025, 0.46, 8));
    const signGeo = track(new THREE.PlaneGeometry(3.15, 0.88));
    const lightBarGeo = track(new THREE.BoxGeometry(2.6, 0.11, 0.18));
    const pipeGeo = track(new THREE.CylinderGeometry(0.065, 0.065, 5.0, 10));
    const hitGeo = track(new THREE.BoxGeometry(3.4, 3.8, 1.4));
    const hitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
    const wellMat = track(new THREE.MeshBasicMaterial({ color: 0x020617, side: THREE.BackSide }));
    const noEntryGeo = track(new THREE.PlaneGeometry(1.5, 0.38));
    const noEntryTex = track(createNoEntryPlateTexture(maxAnisotropy));
    const noEntryMat = track(new THREE.MeshBasicMaterial({ map: noEntryTex }));

    // Curated realistic botanical statement planters (Monstera, Ficus, Kentia palm)
    const rotundaPlantKit = createRotundaPlantKit(track, maxAnisotropy);
    const curatedPlantBays: Record<number, number> = { 2: 0, 5: 1, 7: 2 };

    const saturnRingTex = track(createSaturnRingTexture(maxAnisotropy));
    const saturnRingMat = track(
      new THREE.MeshBasicMaterial({
        map: saturnRingTex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
      })
    );

    const planetTextureMap: Record<string, THREE.CanvasTexture> = {
      earth: earthTex,
      moon: moonTex,
      titan: titanTex,
    };

    const getPlanetTexture = (cssKey: string): THREE.CanvasTexture => {
      if (planetTextureMap[cssKey]) return planetTextureMap[cssKey];
      const themeMap: Record<string, PlanetSurfaceTheme> = {
        venus: 'venus',
        mars: 'mars',
        europe: 'europe',
        saturn: 'saturn',
        forb: 'forb',
        jupiter: 'jupiter',
        pluto: 'pluton',
      };
      const theme = themeMap[cssKey] ?? 'mars';
      const t = track(createPlanetSurfaceTexture(theme, maxAnisotropy));
      planetTextureMap[cssKey] = t;
      return t;
    };

    STATION_AIRLOCKS.forEach((airlock, k) => {
      const bayGroup = new THREE.Group();
      const angle = k * BAY_ANGLE_STEP;
      const bx = Math.sin(angle) * ROTUNDA_RADIUS;
      const bz = -Math.cos(angle) * ROTUNDA_RADIUS;
      bayGroup.position.set(bx, 0, bz);
      bayGroup.lookAt(0, 0, 0);

      // Center bulkhead behind airlock + lower knee-wall + upper header, leaving panoramic space windows on left & right
      // Keep Bay 0 (k === 0) cleanly beneath Level +1 floor slab (bottom y = 4.28) so nothing protrudes in front of the Observatory door
      const centerWall =
        k === 0
          ? new THREE.Mesh(track(new THREE.BoxGeometry(3.04, 4.28, 0.32)), darkBulkheadMat)
          : new THREE.Mesh(centerBackingGeo, darkBulkheadMat);
      centerWall.position.set(0, k === 0 ? 2.14 : 2.55, -0.25);
      centerWall.receiveShadow = true;
      bayGroup.add(centerWall);

      const kneeWall = new THREE.Mesh(kneeWallGeo, darkBulkheadMat);
      kneeWall.position.set(0, 0.49, -0.25);
      kneeWall.receiveShadow = true;
      bayGroup.add(kneeWall);

      const headerWall = new THREE.Mesh(headerWallGeo, darkBulkheadMat);
      headerWall.position.set(0, 4.92, -0.25);
      if (k !== 0) {
        bayGroup.add(headerWall);
      }

      [-2.5, 2.5].forEach((wx) => {
        const winGlass = new THREE.Mesh(bayWindowGlassGeo, spaceGlassMat);
        winGlass.position.set(wx, 2.45, -0.2);
        winGlass.renderOrder = 2;
        bayGroup.add(winGlass);

        const winSill = new THREE.Mesh(bayWindowSillGeo, titaniumMat);
        winSill.position.set(wx, 1.0, -0.18);
        bayGroup.add(winSill);

        const winTop = new THREE.Mesh(bayWindowSillGeo, titaniumMat);
        winTop.position.set(wx, 3.92, -0.18);
        bayGroup.add(winTop);

        const mullion = new THREE.Mesh(bayWindowMullionGeo, brushedSteelMat);
        mullion.position.set(wx, 2.46, -0.18);
        bayGroup.add(mullion);
      });

      // Structural titanium side ribs + conduits tucked cleanly beside the door frame
      const bayPillarGeo =
        k === 0 ? track(new THREE.BoxGeometry(0.68, 4.28, 0.78)) : pillarGeo;
      const bayPillarY = k === 0 ? 2.14 : 2.65;
      const leftPillar = new THREE.Mesh(bayPillarGeo, titaniumMat);
      leftPillar.position.set(-3.85, bayPillarY, 0.12);
      leftPillar.castShadow = true;
      bayGroup.add(leftPillar);

      const rightPillar = new THREE.Mesh(bayPillarGeo, titaniumMat);
      rightPillar.position.set(3.85, bayPillarY, 0.12);
      rightPillar.castShadow = true;
      bayGroup.add(rightPillar);

      const bayPipeGeo =
        k === 0 ? track(new THREE.CylinderGeometry(0.065, 0.065, 4.28, 10)) : pipeGeo;
      [-1.46, 1.46].forEach((px) => {
        const pipe = new THREE.Mesh(bayPipeGeo, brushedSteelMat);
        pipe.position.set(px, k === 0 ? 2.14 : 2.55, 0.02);
        bayGroup.add(pipe);
      });

      // Floor directional guide strip (shortened on bays 1 & 8 so markings never cross the staircases)
      if (k === 1 || k === 8) {
        const shortStrip = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.16, 0.03, 2.8)),
          outerTrimMat
        );
        shortStrip.position.set(0, 0.02, 2.1);
        bayGroup.add(shortStrip);
      } else {
        const guideStrip = new THREE.Mesh(floorStripGeo, outerTrimMat);
        guideStrip.position.set(0, 0.02, 4.2);
        bayGroup.add(guideStrip);
      }

      // Caution threshold sill
      const sill = new THREE.Mesh(sillGeo, hazardMat);
      sill.position.set(0, 0.06, 0.34);
      bayGroup.add(sill);

      // Overhead LED bar (lowered under slab on Bay 0)
      const ledBar = new THREE.Mesh(lightBarGeo, coolLedMat);
      ledBar.position.set(0, k === 0 ? 4.2 : 4.75, 0.25);
      bayGroup.add(ledBar);

      // Illuminated Signboard
      const signTex = track(
        createBaySignTexture(k + 1, airlock.name, airlock.subtitle, airlock.ok, maxAnisotropy)
      );
      const signMat = track(new THREE.MeshBasicMaterial({ map: signTex }));
      const signMesh = new THREE.Mesh(signGeo, signMat);
      signMesh.position.set(0, k === 0 ? 3.74 : 4.02, 0.06);
      bayGroup.add(signMesh);

      // Airlock Door Frame
      const bezelMat = track(
        new THREE.MeshStandardMaterial({
          color: airlock.ok ? 0x10b981 : 0xef4444,
          emissive: airlock.ok ? 0x059669 : 0xb91c1c,
          emissiveIntensity: 0.65,
          roughness: 0.3,
          metalness: 0.4,
        })
      );

      const frameLeft = new THREE.Mesh(frameVertGeo, titaniumMat);
      frameLeft.position.set(-1.26, 1.72, 0.14);
      bayGroup.add(frameLeft);

      const frameRight = new THREE.Mesh(frameVertGeo, titaniumMat);
      frameRight.position.set(1.26, 1.72, 0.14);
      bayGroup.add(frameRight);

      const frameTop = new THREE.Mesh(frameTopGeo, titaniumMat);
      frameTop.position.set(0, 3.3, 0.14);
      bayGroup.add(frameTop);

      const statusStripGeo = track(new THREE.BoxGeometry(2.3, 0.09, 0.12));
      const statusStrip = new THREE.Mesh(statusStripGeo, bezelMat);
      statusStrip.position.set(0, 3.16, 0.34);
      bayGroup.add(statusStrip);

      // Hinged Door Pivot (left edge at x = -1.13)
      const doorPivot = new THREE.Group();
      doorPivot.position.set(-1.13, 1.72, 0.14);

      const doorPanel = new THREE.Mesh(doorGeo, brushedSteelMat);
      doorPanel.position.set(1.13, 0, 0);
      doorPanel.castShadow = true;
      doorPivot.add(doorPanel);

      // Recessed Porthole with live 3D rotating planet inside
      const portholeWell = new THREE.Mesh(portholeWellGeo, wellMat);
      portholeWell.rotation.x = Math.PI / 2;
      portholeWell.position.set(1.13, 0.48, 0.04);
      doorPivot.add(portholeWell);

      const portholeRim = new THREE.Mesh(portholeRimGeo, titaniumMat);
      portholeRim.position.set(1.13, 0.48, 0.1);
      doorPivot.add(portholeRim);

      const pTex = getPlanetTexture(airlock.planetCss);
      const isIcyOrRocky =
        airlock.id === 'moon' || airlock.id === 'mars' || airlock.id === 'europe' || airlock.id === 'pluton';
      const pMat = track(
        new THREE.MeshStandardMaterial({
          map: pTex,
          roughness: isIcyOrRocky
            ? 0.78
            : airlock.id === 'earth'
              ? 0.48
              : airlock.id === 'venus'
                ? 0.68
                : airlock.id === 'jupiter'
                  ? 0.72
                  : 0.62,
          metalness: airlock.id === 'earth' ? 0.14 : 0.06,
          // Gentle minimal ambient lift so dark side keeps natural shadow relief matching Mars & Europe!
          emissiveMap: pTex,
          emissive: 0xffffff,
          emissiveIntensity: isIcyOrRocky
            ? 0.08
            : airlock.id === 'venus'
              ? 0.28
              : airlock.id === 'jupiter'
                ? 0.22
                : 0.15,
        })
      );
      const planetMesh = new THREE.Mesh(miniPlanetGeo, pMat);
      planetMesh.position.set(1.13, 0.48, 0.14);
      if (airlock.id === 'jupiter') {
        planetMesh.rotation.y = -Math.PI * 0.5;
        planetMesh.rotation.x = 0.12;
      }

      // Authentic astronomical atmosphere halos & multi-band pearl-beige Saturn rings matching Saturne_dc75a957.jpg
      if (airlock.planetCss === 'saturn') {
        const cassiniRingGeo = track(new THREE.RingGeometry(0.45, 0.92, 64));
        const crPos = cassiniRingGeo.attributes.position as THREE.BufferAttribute;
        const crUv = cassiniRingGeo.attributes.uv as THREE.BufferAttribute;
        for (let ri = 0; ri < crPos.count; ri++) {
          const rx = crPos.getX(ri);
          const ry = crPos.getY(ri);
          const dist = Math.hypot(rx, ry);
          crUv.setXY(ri, THREE.MathUtils.clamp((dist - 0.45) / (0.92 - 0.45), 0, 1), 0.5);
        }
        const ringsDisc = new THREE.Mesh(cassiniRingGeo, saturnRingMat);
        ringsDisc.rotation.x = Math.PI * 0.42;
        ringsDisc.rotation.y = -0.35;
        ringsDisc.rotation.z = -0.48;
        planetMesh.add(ringsDisc);
      }
      const atmoColorMap: Record<string, [number, number]> = {
        earth: [0x38bdf8, 0.24],
        venus: [0xf97316, 0.24],
        titan: [0x84b5a6, 0.22],
        jupiter: [0xdcc8b2, 0.16],
        saturn: [0xe8dfd0, 0.14],
        pluton: [0xe8c49e, 0.22],
        forb: [0xef4444, 0.22],
      };
      const atmoSpec = atmoColorMap[airlock.id];
      if (atmoSpec) {
        const atmoShell = new THREE.Mesh(
          track(new THREE.SphereGeometry(0.415, 24, 18)),
          track(
            new THREE.MeshBasicMaterial({
              color: atmoSpec[0],
              transparent: true,
              opacity: atmoSpec[1],
              side: THREE.BackSide,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          )
        );
        const rimRing = new THREE.Mesh(
          track(new THREE.TorusGeometry(0.405, 0.014, 8, 28)),
          track(
            new THREE.MeshBasicMaterial({
              color: atmoSpec[0],
              transparent: true,
              opacity: atmoSpec[1] * 1.65,
            })
          )
        );
        planetMesh.add(atmoShell, rimRing);
      }
      // Faint backlit orbital highlight inside every porthole well for sculptural depth
      const portholeAccent = new THREE.Mesh(
        track(new THREE.RingGeometry(0.39, 0.48, 32)),
        track(
          new THREE.MeshBasicMaterial({
            color: atmoSpec ? atmoSpec[0] : 0xcbd5e1,
            transparent: true,
            opacity: 0.2,
            side: THREE.DoubleSide,
          })
        )
      );
      portholeAccent.position.set(1.13, 0.48, 0.08);
      doorPivot.add(portholeAccent);
      doorPivot.add(planetMesh);

      const portholeGlass = new THREE.Mesh(portholeGlassGeo, glassMat);
      portholeGlass.position.set(1.13, 0.48, 0.19);
      portholeGlass.renderOrder = 2;
      doorPivot.add(portholeGlass);

      // Spoked Locking Handwheel
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(1.13, -0.58, 0.15);
      wheelGroup.add(new THREE.Mesh(wheelRingGeo, titaniumMat));
      for (let s = 0; s < 2; s++) {
        const spoke = new THREE.Mesh(wheelSpokeGeo, titaniumMat);
        spoke.rotation.z = (s * Math.PI) / 2;
        wheelGroup.add(spoke);
      }
      doorPivot.add(wheelGroup);

      // Crisp engraved planet nameplate directly on the airlock door panel (above the porthole)
      const doorLabelMap: Record<string, string> = {
        earth: 'TERRE',
        moon: 'LUNE',
        venus: 'VÉNUS',
        mars: 'MARS',
        europe: 'EUROPE',
        saturn: 'SATURNE',
        forb: 'CHAOS',
        jupiter: 'JUPITER',
        titan: 'TITAN',
        pluton: 'PLUTON',
      };
      const doorLabelText = doorLabelMap[airlock.id] ?? airlock.name.toUpperCase();
      const dPlateCanvas = document.createElement('canvas');
      dPlateCanvas.width = 512;
      dPlateCanvas.height = 112;
      const dpCtx = dPlateCanvas.getContext('2d')!;
      dpCtx.fillStyle = '#091522';
      dpCtx.fillRect(0, 0, 512, 112);
      dpCtx.strokeStyle = airlock.ok ? '#38bdf8' : '#ef4444';
      dpCtx.lineWidth = 8;
      dpCtx.strokeRect(6, 6, 500, 100);
      dpCtx.fillStyle = '#f8fafc';
      dpCtx.font = 'bold 38px sans-serif';
      dpCtx.textAlign = 'center';
      dpCtx.textBaseline = 'middle';
      dpCtx.fillText(doorLabelText, 256, 58);
      const dPlateTex = track(new THREE.CanvasTexture(dPlateCanvas));
      dPlateTex.colorSpace = THREE.SRGBColorSpace;
      dPlateTex.anisotropy = maxAnisotropy;
      const dPlateMesh = new THREE.Mesh(
        track(new THREE.PlaneGeometry(1.38, 0.29)),
        track(
          new THREE.MeshBasicMaterial({
            map: dPlateTex,
          })
        )
      );
      dPlateMesh.position.set(1.13, 1.19, 0.092);
      doorPivot.add(dPlateMesh);

      // Preserve user-requested "NO ENTRY" plate on Titan door
      if (airlock.id === 'titan') {
        const noEntryMesh = new THREE.Mesh(noEntryGeo, noEntryMat);
        noEntryMesh.position.set(1.13, -0.14, 0.11);
        noEntryMesh.rotation.z = -0.05;
        doorPivot.add(noEntryMesh);
      }

      bayGroup.add(doorPivot);

      // Replace bay 0's botanical plant with a film-accurate Terminator T-800 endoskeleton; keep plants on bays 1..8
      if (k === 0) {
        const termChromeMat = track(
          new THREE.MeshPhysicalMaterial({
            color: 0xe8eef5,
            metalness: 0.96,
            roughness: 0.13,
            clearcoat: 0.9,
            clearcoatRoughness: 0.08,
            anisotropy: 0.65,
          })
        );
        const termSatinSteelMat = track(
          new THREE.MeshStandardMaterial({
            color: 0x94a3b8,
            metalness: 0.88,
            roughness: 0.28,
          })
        );
        const termDarkAlloyMat = track(
          new THREE.MeshStandardMaterial({
            color: 0x161f2e,
            metalness: 0.82,
            roughness: 0.42,
          })
        );
        const termCableMat = track(
          new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            metalness: 0.35,
            roughness: 0.72,
          })
        );
        const termTeethMat = track(
          new THREE.MeshStandardMaterial({
            color: 0xf1f5f9,
            metalness: 0.75,
            roughness: 0.18,
          })
        );
        const termEyeCoreMat = track(
          new THREE.MeshStandardMaterial({
            color: 0xcc1f1f,
            emissive: 0xaa0c0c,
            emissiveIntensity: 1.45,
            roughness: 0.14,
          })
        );
        const termShadowMat = track(
          new THREE.MeshBasicMaterial({
            color: 0x020617,
            transparent: true,
            opacity: 0.62,
            depthWrite: false,
          })
        );

        const termGroup = new THREE.Group();
        // Tucked discreetly behind Bay 0's left structural pillar as a subtle Easter egg
        termGroup.position.set(-3.46, 0, 0.24);
        termGroup.rotation.y = 0.56;
        termGroup.scale.setScalar(0.92);

        // Very subdued rim glint so the T-800 stays hidden in shadow until spotted closely
        const termRimLight = new THREE.PointLight(0x94a3b8, 0.36, 3.2, 2.2);
        termRimLight.position.set(0.45, 2.1, 0.85);
        termGroup.add(termRimLight);

        const termShadowGeo = track(new THREE.CircleGeometry(0.56, 28));
        termShadowGeo.rotateX(-Math.PI / 2);
        const termShadow = new THREE.Mesh(termShadowGeo, termShadowMat);
        termShadow.position.y = 0.014;
        termGroup.add(termShadow);

        // Beveled armor plate helper
        const makePlate = (pts: [number, number][], depth: number, bevel = 0.012) => {
          const shape = new THREE.Shape();
          shape.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
          shape.closePath();
          const geo = track(
            new THREE.ExtrudeGeometry(shape, {
              depth,
              bevelEnabled: true,
              bevelThickness: bevel,
              bevelSize: bevel,
              bevelSegments: 2,
            })
          );
          geo.center();
          return geo;
        };

        // --- FEET, ANKLES & DUAL-STRUT HYDRAULIC LEGS ---
        const footChassisGeo = track(new THREE.BoxGeometry(0.115, 0.042, 0.21));
        const toePlateGeo = track(new THREE.BoxGeometry(0.044, 0.028, 0.095));
        const heelSpurGeo = track(new THREE.BoxGeometry(0.085, 0.045, 0.075));
        const shinMainGeo = track(new THREE.CylinderGeometry(0.034, 0.026, 0.44, 14));
        const shinGuardGeo = makePlate(
          [
            [-0.036, -0.18],
            [0.036, -0.18],
            [0.048, 0.14],
            [0, 0.19],
            [-0.048, 0.14],
          ],
          0.032,
          0.008
        );
        const damperOuterGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 10));
        const damperInnerGeo = track(new THREE.CylinderGeometry(0.011, 0.011, 0.28, 10));
        const jointDrumGeo = track(new THREE.CylinderGeometry(0.048, 0.048, 0.075, 16));
        const patellaShieldGeo = makePlate(
          [
            [-0.034, -0.042],
            [0.034, -0.042],
            [0.042, 0.015],
            [0, 0.052],
            [-0.042, 0.015],
          ],
          0.025,
          0.008
        );
        const femurRodGeo = track(new THREE.CylinderGeometry(0.032, 0.028, 0.43, 14));
        const thighGuardGeo = makePlate(
          [
            [-0.046, -0.16],
            [0.046, -0.16],
            [0.058, 0.13],
            [0, 0.18],
            [-0.058, 0.13],
          ],
          0.045,
          0.01
        );

        [-1, 1].forEach((side) => {
          const lx = side * 0.135;
          const foot = new THREE.Mesh(footChassisGeo, termDarkAlloyMat);
          foot.position.set(lx, 0.025, 0.035);
          foot.castShadow = true;
          termGroup.add(foot);

          [-1, 1].forEach((toeSide) => {
            const toe = new THREE.Mesh(toePlateGeo, termChromeMat);
            toe.position.set(lx + toeSide * 0.034, 0.018, 0.135);
            termGroup.add(toe);
          });

          const heel = new THREE.Mesh(heelSpurGeo, termSatinSteelMat);
          heel.position.set(lx, 0.026, -0.068);
          termGroup.add(heel);

          const ankleBall = new THREE.Mesh(jointDrumGeo, termDarkAlloyMat);
          ankleBall.rotation.z = Math.PI / 2;
          ankleBall.scale.setScalar(0.75);
          ankleBall.position.set(lx, 0.068, 0);
          termGroup.add(ankleBall);

          const shin = new THREE.Mesh(shinMainGeo, termChromeMat);
          shin.position.set(lx, 0.295, 0.006);
          shin.castShadow = true;
          termGroup.add(shin);

          const shinGuard = new THREE.Mesh(shinGuardGeo, termChromeMat);
          shinGuard.position.set(lx, 0.305, 0.032);
          shinGuard.rotation.x = -0.05;
          termGroup.add(shinGuard);

          // Twin rear calf hydraulic dampers
          [-0.022, 0.022].forEach((dx) => {
            const dOut = new THREE.Mesh(damperOuterGeo, termDarkAlloyMat);
            dOut.position.set(lx + dx, 0.36, -0.045);
            dOut.rotation.x = 0.09;
            termGroup.add(dOut);

            const dIn = new THREE.Mesh(damperInnerGeo, termChromeMat);
            dIn.position.set(lx + dx, 0.23, -0.052);
            dIn.rotation.x = 0.09;
            termGroup.add(dIn);
          });

          // Knee hinge + patella guard
          const knee = new THREE.Mesh(jointDrumGeo, termDarkAlloyMat);
          knee.rotation.z = Math.PI / 2;
          knee.position.set(lx, 0.535, 0.008);
          termGroup.add(knee);

          const patella = new THREE.Mesh(patellaShieldGeo, termChromeMat);
          patella.position.set(lx, 0.538, 0.052);
          termGroup.add(patella);

          // Femur + outer thigh armor + inner hydraulic strut
          const femur = new THREE.Mesh(femurRodGeo, termChromeMat);
          femur.position.set(lx, 0.76, 0);
          femur.rotation.z = side * -0.04;
          femur.castShadow = true;
          termGroup.add(femur);

          const thighPlate = new THREE.Mesh(thighGuardGeo, termChromeMat);
          thighPlate.position.set(lx + side * 0.018, 0.765, 0.028);
          thighPlate.rotation.y = side * 0.2;
          termGroup.add(thighPlate);

          const thighPiston = new THREE.Mesh(damperInnerGeo, termSatinSteelMat);
          thighPiston.position.set(lx - side * 0.034, 0.76, -0.024);
          termGroup.add(thighPiston);

          const hipJoint = new THREE.Mesh(jointDrumGeo, termDarkAlloyMat);
          hipJoint.rotation.z = Math.PI / 2;
          hipJoint.position.set(lx, 0.985, 0);
          termGroup.add(hipJoint);
        });

        // --- SCULPTED PELVIS, LUMBAR SPINE & ABDOMINAL PISTONS ---
        const pelvisGeo = makePlate(
          [
            [-0.08, -0.085],
            [0.08, -0.085],
            [0.19, 0.04],
            [0.16, 0.085],
            [-0.16, 0.085],
            [-0.19, 0.04],
          ],
          0.13,
          0.012
        );
        const pelvisMesh = new THREE.Mesh(pelvisGeo, termChromeMat);
        pelvisMesh.position.set(0, 1.02, 0.01);
        pelvisMesh.castShadow = true;
        termGroup.add(pelvisMesh);

        const pelvisCoreGeo = track(new THREE.BoxGeometry(0.14, 0.1, 0.16));
        const pelvisCore = new THREE.Mesh(pelvisCoreGeo, termDarkAlloyMat);
        pelvisCore.position.set(0, 1.0, 0.01);
        termGroup.add(pelvisCore);

        const spineVertGeo = track(new THREE.CylinderGeometry(0.056, 0.06, 0.036, 14));
        const spineDiscGeo = track(new THREE.CylinderGeometry(0.045, 0.045, 0.018, 12));
        for (let v = 0; v < 5; v++) {
          const vy = 1.1 + v * 0.044;
          const vert = new THREE.Mesh(spineVertGeo, termChromeMat);
          vert.position.set(0, vy, -0.025);
          termGroup.add(vert);
          const disc = new THREE.Mesh(spineDiscGeo, termDarkAlloyMat);
          disc.position.set(0, vy + 0.024, -0.025);
          termGroup.add(disc);
        }

        // V-cluster abdominal hydraulic pistons
        [-1, 1].forEach((side) => {
          [0, 1].forEach((idx) => {
            const cyl = new THREE.Mesh(damperOuterGeo, termDarkAlloyMat);
            cyl.scale.set(0.85, 0.6, 0.85);
            cyl.position.set(side * (0.075 + idx * 0.034), 1.21, 0.032 - idx * 0.028);
            cyl.rotation.z = side * (0.12 + idx * 0.08);
            termGroup.add(cyl);

            const rod = new THREE.Mesh(damperInnerGeo, termChromeMat);
            rod.scale.set(0.9, 0.55, 0.9);
            rod.position.set(side * (0.065 + idx * 0.024), 1.13, 0.032 - idx * 0.028);
            rod.rotation.z = side * (0.12 + idx * 0.08);
            termGroup.add(rod);
          });
        });

        // --- ARMORED THORAX, RIBCAGE, PECTORAL PLATES & SHOULDER YOKE ---
        const innerThoraxGeo = track(new THREE.CylinderGeometry(0.14, 0.11, 0.34, 14));
        const innerThorax = new THREE.Mesh(innerThoraxGeo, termDarkAlloyMat);
        innerThorax.position.set(0, 1.44, -0.015);
        termGroup.add(innerThorax);

        // 5 pairs of swept anatomical steel ribs
        for (let r = 0; r < 5; r++) {
          const ry = 1.29 + r * 0.044;
          const rw = 0.145 + (r / 4) * 0.048;
          const rd = 0.095 + (r / 4) * 0.028;
          [-1, 1].forEach((side) => {
            const ribCurve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(side * 0.03, 0.01, -0.055),
              new THREE.Vector3(side * rw, 0, -0.01),
              new THREE.Vector3(side * (rw * 0.88), -0.016, rd),
              new THREE.Vector3(side * 0.028, -0.01, rd * 1.05),
            ]);
            const ribGeo = track(new THREE.TubeGeometry(ribCurve, 12, 0.011, 7, false));
            const ribMesh = new THREE.Mesh(ribGeo, termChromeMat);
            ribMesh.position.y = ry;
            termGroup.add(ribMesh);
          });
        }

        // Sculpted T-800 pectoral chest armor plates + split sternum (chrome & dark steel, no chest orb)
        const pecPlateGeo = makePlate(
          [
            [-0.082, -0.068],
            [0.072, -0.078],
            [0.096, 0.045],
            [0.045, 0.082],
            [-0.082, 0.062],
          ],
          0.034,
          0.01
        );
        [-1, 1].forEach((side) => {
          const pec = new THREE.Mesh(pecPlateGeo, termChromeMat);
          pec.position.set(side * 0.105, 1.495, 0.108);
          pec.rotation.y = side * -0.22;
          pec.rotation.x = -0.12;
          pec.scale.x = side;
          pec.castShadow = true;
          termGroup.add(pec);

          const chestBolt = new THREE.Mesh(jointDrumGeo, termDarkAlloyMat);
          chestBolt.rotation.x = Math.PI / 2;
          chestBolt.scale.set(0.32, 0.28, 0.32);
          chestBolt.position.set(side * 0.145, 1.505, 0.125);
          termGroup.add(chestBolt);
        });

        const sternumPlateGeo = makePlate(
          [
            [-0.026, -0.14],
            [0.026, -0.14],
            [0.038, 0.08],
            [0, 0.12],
            [-0.038, 0.08],
          ],
          0.036,
          0.008
        );
        const sternumPlate = new THREE.Mesh(sternumPlateGeo, termSatinSteelMat);
        sternumPlate.position.set(0, 1.43, 0.112);
        termGroup.add(sternumPlate);

        // Shoulder yoke / clavicle collar + trapezius struts
        const yokeGeo = makePlate(
          [
            [-0.29, -0.025],
            [0.29, -0.025],
            [0.25, 0.048],
            [-0.25, 0.048],
          ],
          0.095,
          0.012
        );
        const yokeMesh = new THREE.Mesh(yokeGeo, termChromeMat);
        yokeMesh.position.set(0, 1.615, 0.01);
        yokeMesh.castShadow = true;
        termGroup.add(yokeMesh);

        // --- STAN WINSTON MULTI-PISTON HYDRAULIC NECK ---
        const neckCoreGeo = track(new THREE.CylinderGeometry(0.042, 0.048, 0.155, 12));
        const neckCore = new THREE.Mesh(neckCoreGeo, termDarkAlloyMat);
        neckCore.position.set(0, 1.69, -0.012);
        termGroup.add(neckCore);

        for (let nr = 0; nr < 4; nr++) {
          const ring = new THREE.Mesh(spineVertGeo, termSatinSteelMat);
          ring.scale.set(0.76, 0.55, 0.76);
          ring.position.set(0, 1.645 + nr * 0.032, -0.012);
          termGroup.add(ring);
        }

        // 6 angled hydraulic neck struts & braided cables
        [
          [-0.068, 0.038, -0.24],
          [0.068, 0.038, 0.24],
          [-0.088, -0.005, -0.32],
          [0.088, -0.005, 0.32],
          [-0.055, -0.045, -0.2],
          [0.055, -0.045, 0.2],
        ].forEach(([nx, nz, tilt], idx) => {
          const strutCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(nx * 1.45, 1.615, nz),
            new THREE.Vector3(nx * 0.72, 1.755, nz * 0.65),
          ]);
          const strutGeo = track(new THREE.TubeGeometry(strutCurve, 8, idx < 2 ? 0.012 : 0.009, 7, false));
          const strut = new THREE.Mesh(strutGeo, idx % 2 === 0 ? termChromeMat : termCableMat);
          strut.rotation.z = tilt * 0.08;
          termGroup.add(strut);
        });

        // --- ICONIC T-800 CHROME SKULL (SCULPTED BROW, DEEP SOCKETS, CHEEKBONES, JAW PISTONS & ARCHED TEETH) ---
        const termHeadGroup = new THREE.Group();
        termHeadGroup.position.set(0, 1.815, 0.018);
        termGroup.add(termHeadGroup);

        // Chrome cranium dome + temporal side armor plates
        const craniumGeo = track(new THREE.SphereGeometry(0.114, 22, 18));
        const cranium = new THREE.Mesh(craniumGeo, termChromeMat);
        cranium.scale.set(0.88, 1.04, 1.06);
        cranium.position.set(0, 0.058, -0.015);
        cranium.castShadow = true;
        termHeadGroup.add(cranium);

        const templePlateGeo = makePlate(
          [
            [-0.048, -0.042],
            [0.042, -0.038],
            [0.052, 0.048],
            [-0.032, 0.058],
          ],
          0.022,
          0.006
        );
        [-1, 1].forEach((side) => {
          const temple = new THREE.Mesh(templePlateGeo, termSatinSteelMat);
          temple.position.set(side * 0.094, 0.025, 0.005);
          temple.rotation.y = side * (Math.PI / 2 - 0.14);
          termHeadGroup.add(temple);
        });

        // Menacing V-angled supraorbital brow ridges
        const browHalfGeo = makePlate(
          [
            [-0.055, -0.014],
            [0.052, -0.008],
            [0.052, 0.018],
            [-0.052, 0.016],
          ],
          0.055,
          0.007
        );
        [-1, 1].forEach((side) => {
          const browHalf = new THREE.Mesh(browHalfGeo, termChromeMat);
          browHalf.position.set(side * 0.048, 0.05, 0.088);
          browHalf.rotation.z = side * 0.18;
          browHalf.rotation.y = side * -0.18;
          browHalf.rotation.x = 0.18;
          termHeadGroup.add(browHalf);
        });

        // Deep dark eye sockets + glowing pinpoint crimson photoreceptor lenses
        const socketRimGeo = track(new THREE.TorusGeometry(0.026, 0.007, 8, 18));
        const socketBackGeo = track(new THREE.SphereGeometry(0.025, 12, 12));
        const eyeLensGeo = track(new THREE.SphereGeometry(0.0115, 12, 12));
        [-1, 1].forEach((side) => {
          const sx = side * 0.042;
          const socketBack = new THREE.Mesh(socketBackGeo, termDarkAlloyMat);
          socketBack.scale.set(1, 0.85, 0.65);
          socketBack.position.set(sx, 0.018, 0.082);
          termHeadGroup.add(socketBack);

          const rim = new THREE.Mesh(socketRimGeo, termSatinSteelMat);
          rim.position.set(sx, 0.018, 0.095);
          rim.rotation.y = side * 0.16;
          termHeadGroup.add(rim);

          const eyeLens = new THREE.Mesh(eyeLensGeo, termEyeCoreMat);
          eyeLens.position.set(sx, 0.018, 0.104);
          termHeadGroup.add(eyeLens);

          // Swept zygomatic cheekbone arch
          const cheekCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.028, -0.014, 0.104),
            new THREE.Vector3(side * 0.074, -0.018, 0.082),
            new THREE.Vector3(side * 0.092, 0.002, 0.018),
          ]);
          const cheekGeo = track(new THREE.TubeGeometry(cheekCurve, 10, 0.014, 8, false));
          termHeadGroup.add(new THREE.Mesh(cheekGeo, termChromeMat));

          // External masseter jaw hydraulic piston connecting cheekbone to mandible
          const jawPistonCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.074, -0.022, 0.045),
            new THREE.Vector3(side * 0.068, -0.088, 0.028),
          ]);
          const jawPistonGeo = track(new THREE.TubeGeometry(jawPistonCurve, 6, 0.0085, 7, false));
          termHeadGroup.add(new THREE.Mesh(jawPistonGeo, termSatinSteelMat));
        });

        const termEyeLight = new THREE.PointLight(0xff1e1e, 0.28, 1.4, 2.4);
        termEyeLight.position.set(0, 0.02, 0.16);
        termHeadGroup.add(termEyeLight);

        // Recessed triangular nasal cavity + nasal bridge
        const nasalBridgeGeo = track(new THREE.BoxGeometry(0.018, 0.048, 0.026));
        const nasalBridge = new THREE.Mesh(nasalBridgeGeo, termChromeMat);
        nasalBridge.position.set(0, 0.02, 0.106);
        nasalBridge.rotation.x = -0.22;
        termHeadGroup.add(nasalBridge);

        const noseHoleGeo = track(new THREE.ConeGeometry(0.015, 0.036, 4));
        const noseHole = new THREE.Mesh(noseHoleGeo, termDarkAlloyMat);
        noseHole.position.set(0, -0.012, 0.1);
        termHeadGroup.add(noseHole);

        // Upper maxilla & U-shaped articulated lower mandible
        const maxillaCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.055, -0.036, 0.048),
          new THREE.Vector3(-0.046, -0.038, 0.095),
          new THREE.Vector3(0, -0.036, 0.114),
          new THREE.Vector3(0.046, -0.038, 0.095),
          new THREE.Vector3(0.055, -0.036, 0.048),
        ]);
        const maxillaGeo = track(new THREE.TubeGeometry(maxillaCurve, 14, 0.013, 8, false));
        termHeadGroup.add(new THREE.Mesh(maxillaGeo, termChromeMat));

        const jawCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.078, -0.02, 0.008),
          new THREE.Vector3(-0.064, -0.092, 0.038),
          new THREE.Vector3(-0.036, -0.104, 0.096),
          new THREE.Vector3(0, -0.106, 0.112),
          new THREE.Vector3(0.036, -0.104, 0.096),
          new THREE.Vector3(0.064, -0.092, 0.038),
          new THREE.Vector3(0.078, -0.02, 0.008),
        ]);
        const jawGeo = track(new THREE.TubeGeometry(jawCurve, 18, 0.016, 8, false));
        termHeadGroup.add(new THREE.Mesh(jawGeo, termChromeMat));

        const chinPlateGeo = track(new THREE.BoxGeometry(0.052, 0.03, 0.026));
        const chinPlate = new THREE.Mesh(chinPlateGeo, termChromeMat);
        chinPlate.position.set(0, -0.098, 0.106);
        termHeadGroup.add(chinPlate);

        const mouthCavityGeo = track(new THREE.CylinderGeometry(0.042, 0.042, 0.042, 12));
        const mouthCavity = new THREE.Mesh(mouthCavityGeo, termDarkAlloyMat);
        mouthCavity.position.set(0, -0.064, 0.068);
        termHeadGroup.add(mouthCavity);

        // Individual curved metallic upper & lower teeth
        const toothGeo = track(new THREE.BoxGeometry(0.011, 0.015, 0.011));
        for (let t = -3; t <= 3; t++) {
          const ta = t * 0.21;
          const tx = Math.sin(ta) * 0.046;
          const tz = 0.062 + Math.cos(ta) * 0.048;
          const upperTooth = new THREE.Mesh(toothGeo, termTeethMat);
          upperTooth.position.set(tx, -0.052, tz);
          upperTooth.rotation.y = ta;
          termHeadGroup.add(upperTooth);

          const lowerTooth = new THREE.Mesh(toothGeo, termTeethMat);
          lowerTooth.position.set(tx, -0.074, tz);
          lowerTooth.rotation.y = ta;
          termHeadGroup.add(lowerTooth);
        }

        // --- ARTICULATED ARMS (LAYERED PAULDRONS, TWIN-ROD FOREARMS & 5-FINGER METAL HANDS) ---
        const shoulderSocketGeo = track(new THREE.SphereGeometry(0.068, 14, 12));
        const deltoidCowlGeo = makePlate(
          [
            [-0.062, -0.055],
            [0.062, -0.055],
            [0.072, 0.032],
            [0, 0.068],
            [-0.072, 0.032],
          ],
          0.088,
          0.012
        );
        const upperArmMainGeo = track(new THREE.CylinderGeometry(0.036, 0.03, 0.29, 12));
        const upperArmRodGeo = track(new THREE.CylinderGeometry(0.014, 0.014, 0.27, 8));
        const forearmBoneGeo = track(new THREE.CylinderGeometry(0.02, 0.016, 0.27, 10));
        const palmPlateGeo = track(new THREE.BoxGeometry(0.068, 0.075, 0.026));
        const fingerSegGeo = track(new THREE.CylinderGeometry(0.007, 0.006, 0.036, 7));

        const buildTerminatorArm = (side: -1 | 1) => {
          const shoulder = new THREE.Group();
          shoulder.position.set(side * 0.305, 1.565, 0.01);
          shoulder.add(new THREE.Mesh(shoulderSocketGeo, termDarkAlloyMat));

          const cowl = new THREE.Mesh(deltoidCowlGeo, termChromeMat);
          cowl.position.set(side * 0.026, 0.018, 0);
          cowl.rotation.z = side * -0.22;
          shoulder.add(cowl);

          const uMain = new THREE.Mesh(upperArmMainGeo, termChromeMat);
          uMain.position.set(0, -0.155, 0);
          uMain.castShadow = true;
          shoulder.add(uMain);

          const uPiston = new THREE.Mesh(upperArmRodGeo, termDarkAlloyMat);
          uPiston.position.set(side * 0.032, -0.155, -0.022);
          shoulder.add(uPiston);

          const elbow = new THREE.Group();
          elbow.position.set(0, -0.315, 0);
          const elbowDrum = new THREE.Mesh(jointDrumGeo, termDarkAlloyMat);
          elbowDrum.rotation.z = Math.PI / 2;
          elbowDrum.scale.setScalar(0.76);
          elbow.add(elbowDrum);

          // Twin radius & ulna forearm bones with hydraulic gap
          const fRadius = new THREE.Mesh(forearmBoneGeo, termChromeMat);
          fRadius.position.set(-0.016, -0.145, 0.012);
          elbow.add(fRadius);

          const fUlna = new THREE.Mesh(forearmBoneGeo, termSatinSteelMat);
          fUlna.position.set(0.018, -0.145, -0.012);
          elbow.add(fUlna);

          // Mechanical palm & 5 individually jointed chrome fingers
          const handGroup = new THREE.Group();
          handGroup.position.set(0, -0.295, 0.004);
          handGroup.rotation.y = side * -Math.PI * 0.42;

          const palm = new THREE.Mesh(palmPlateGeo, termDarkAlloyMat);
          palm.position.y = -0.032;
          handGroup.add(palm);

          for (let f = 0; f < 5; f++) {
            const isThumb = f === 0;
            const fg = new THREE.Group();
            fg.position.set(isThumb ? side * 0.036 : (f - 2.5) * 0.015, isThumb ? -0.028 : -0.068, 0);
            fg.rotation.z = isThumb ? side * 0.55 : 0;
            fg.rotation.x = side === 1 ? -0.42 : -0.22;

            const seg1 = new THREE.Mesh(fingerSegGeo, termChromeMat);
            seg1.position.y = -0.018;
            fg.add(seg1);

            const seg2 = new THREE.Mesh(fingerSegGeo, termSatinSteelMat);
            seg2.scale.set(0.85, 0.8, 0.85);
            seg2.position.set(0, -0.044, -0.008);
            seg2.rotation.x = -0.45;
            fg.add(seg2);

            handGroup.add(fg);
          }

          elbow.add(handGroup);
          shoulder.add(elbow);
          termGroup.add(shoulder);
          return { shoulder, elbow };
        };

        const termLeftArm = buildTerminatorArm(-1);
        termLeftArm.shoulder.rotation.set(0.08, 0, -0.14);
        termLeftArm.elbow.rotation.set(-0.28, 0, 0.08);

        const termRightArm = buildTerminatorArm(1);
        termRightArm.shoulder.rotation.set(-0.18, 0, 0.14);
        termRightArm.elbow.rotation.set(-0.85, -0.12, -0.06);

        // Raycast proxy for clicking/hovering the Terminator
        const termHitGeo = track(new THREE.BoxGeometry(1.25, 2.25, 1.05));
        const termHitMesh = new THREE.Mesh(termHitGeo, hitMat);
        termHitMesh.position.set(0, 1.08, 0.05);
        termHitMesh.layers.set(1);
        termHitMesh.userData = { kind: 'terminator', label: 'Terminator T-800' };
        termGroup.add(termHitMesh);
        hitMeshes.push(termHitMesh);

        // Store animation handles cleanly on scene userData
        scene.userData.terminatorAnim = {
          head: termHeadGroup,
          rightShoulder: termRightArm.shoulder,
          rightElbow: termRightArm.elbow,
          eyeMat: termEyeCoreMat,
          eyeLight: termEyeLight,
        };

        bayGroup.add(termGroup);

        // Lush Monstera planter placed directly in front of the T-800 along the rotunda sightline
        const termCoverPlant = rotundaPlantKit.buildPod(0, 4.2);
        termCoverPlant.position.set(-3.18, 0, 1.38);
        termCoverPlant.scale.setScalar(1.52);
        bayGroup.add(termCoverPlant);
      } else if (curatedPlantBays[k] !== undefined) {
        // Fewer, far larger & more realistic botanical statement planters evenly spaced around the rotunda
        const pod = rotundaPlantKit.buildPod(curatedPlantBays[k], k * 1.7);
        pod.position.set(-2.92, 0, 1.02);
        pod.scale.setScalar(1.52);
        bayGroup.add(pod);
      }

      // Raycast hit proxy
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.set(0, 1.85, 0.4);
      hitMesh.layers.set(1);
      hitMesh.userData = { bayIdx: k };
      bayGroup.add(hitMesh);
      hitMeshes.push(hitMesh);

      scene.add(bayGroup);
      airlockHandles.push({
        airlock,
        bayIdx: k,
        doorPivot,
        wheelMesh: wheelGroup,
        planetMesh,
        hitMesh,
        bezelMat,
        openProgress: 0,
      });
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Combine airlocks, Terminator, sliding doors & security interactables for raycasting
    const allHits: THREE.Mesh[] = [...hitMeshes, ...decks.doorHits, ...decks.interactHits];

    // Pointer / drag / multi-touch look / raycast interaction
    let activeLookPointerId: number | null = null;
    let dragging = false;
    let movedDist = 0;
    let lastClientX = 0;
    let lastClientY = 0;
    let lastHoverCheck = 0;

    const canvas = renderer.domElement;
    canvas.style.touchAction = 'none';

    const updateHover = (clientX: number, clientY: number) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;

      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      _vec2.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _vec2.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      _raycaster.layers.set(1);
      _raycaster.setFromCamera(_vec2, camera);
      const hits = _raycaster.intersectObjects(allHits, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.kind === 'server_badge' && !data.disabled) {
          if (hoverBayRef.current !== null) {
            hoverBayRef.current = null;
            setHoveredAirlock(null);
          }
          if (hoverTerminatorRef.current) {
            hoverTerminatorRef.current = false;
            setHoveredTerminator(false);
          }
          if (hoverDoorRef.current !== 'badge') {
            hoverDoorRef.current = 'badge';
            setHoveredDoorLabel(data.label as string);
          }
          canvas.style.cursor = 'pointer';
        } else if (data.kind === 'crew_power_btn') {
          if (hoverBayRef.current !== null) {
            hoverBayRef.current = null;
            setHoveredAirlock(null);
          }
          if (hoverTerminatorRef.current) {
            hoverTerminatorRef.current = false;
            setHoveredTerminator(false);
          }
          if (hoverDoorRef.current !== 'crew_power') {
            hoverDoorRef.current = 'crew_power';
            setHoveredDoorLabel(data.label as string);
          }
          canvas.style.cursor = 'pointer';
        } else if (data.kind === 'server_keypad') {
          if (hoverBayRef.current !== null) {
            hoverBayRef.current = null;
            setHoveredAirlock(null);
          }
          if (hoverTerminatorRef.current) {
            hoverTerminatorRef.current = false;
            setHoveredTerminator(false);
          }
          if (hoverDoorRef.current !== 'server_keypad') {
            hoverDoorRef.current = 'server_keypad';
            setHoveredDoorLabel(
              serverUnlockedRef.current
                ? 'Serveurs déverrouillés'
                : badgeAppliedRef.current
                  ? 'Saisir le code Serveurs'
                  : hasBadgeRef.current
                    ? 'Apposer le badge sur le lecteur'
                    : (data.label as string)
            );
          }
          canvas.style.cursor = 'pointer';
        } else if (data.kind === 'server_console' || data.kind === 'obs_telescope' || data.kind === 'ports_book') {
          if (hoverBayRef.current !== null) {
            hoverBayRef.current = null;
            setHoveredAirlock(null);
          }
          if (hoverTerminatorRef.current) {
            hoverTerminatorRef.current = false;
            setHoveredTerminator(false);
          }
          if (hoverDoorRef.current !== data.kind) {
            hoverDoorRef.current = data.kind as string;
            setHoveredDoorLabel(data.label as string);
          }
          canvas.style.cursor = 'pointer';
        } else if (data.kind === 'carry_box') {
          if (hoverBayRef.current !== null) {
            hoverBayRef.current = null;
            setHoveredAirlock(null);
          }
          if (hoverTerminatorRef.current) {
            hoverTerminatorRef.current = false;
            setHoveredTerminator(false);
          }
          const boxHoverKey = `carry_box:${data.boxId as string}`;
          if (hoverDoorRef.current !== boxHoverKey) {
            hoverDoorRef.current = boxHoverKey;
            setHoveredDoorLabel(
              carriedBoxRef.current
                ? '📦 Carton · Cliquer pour déposer'
                : '📦 Carton · Cliquer pour prendre'
            );
          }
          canvas.style.cursor = 'pointer';
        } else if (data.kind === 'station_door') {
          if (hoverBayRef.current !== null) {
            hoverBayRef.current = null;
            setHoveredAirlock(null);
          }
          if (hoverTerminatorRef.current) {
            hoverTerminatorRef.current = false;
            setHoveredTerminator(false);
          }
          if (hoverDoorRef.current !== data.doorId) {
            hoverDoorRef.current = data.doorId as string;
            setHoveredDoorLabel(data.label as string);
          }
          canvas.style.cursor = 'pointer';
        } else if (data.kind === 'terminator') {
          if (hoverDoorRef.current !== null) {
            hoverDoorRef.current = null;
            setHoveredDoorLabel(null);
          }
          if (hoverBayRef.current !== null) {
            hoverBayRef.current = null;
            setHoveredAirlock(null);
          }
          if (!hoverTerminatorRef.current) {
            hoverTerminatorRef.current = true;
            setHoveredTerminator(true);
          }
          canvas.style.cursor = 'pointer';
        } else {
          if (hoverDoorRef.current !== null) {
            hoverDoorRef.current = null;
            setHoveredDoorLabel(null);
          }
          if (hoverTerminatorRef.current) {
            hoverTerminatorRef.current = false;
            setHoveredTerminator(false);
          }
          const bIdx = data.bayIdx as number;
          if (hoverBayRef.current !== bIdx) {
            hoverBayRef.current = bIdx;
            const al = STATION_AIRLOCKS[bIdx];
            setHoveredAirlock(al ?? null);
            canvas.style.cursor = al?.ok ? 'pointer' : 'not-allowed';
          }
        }
      } else {
        if (hoverDoorRef.current !== null) {
          hoverDoorRef.current = null;
          setHoveredDoorLabel(null);
        }
        if (hoverTerminatorRef.current) {
          hoverTerminatorRef.current = false;
          setHoveredTerminator(false);
        }
        if (hoverBayRef.current !== null) {
          hoverBayRef.current = null;
          setHoveredAirlock(null);
        }
        canvas.style.cursor = dragging ? 'grabbing' : 'grab';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (activeLookPointerId !== null) return;
      activeLookPointerId = e.pointerId;
      dragging = true;
      movedDist = 0;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragging && e.pointerId === activeLookPointerId) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        movedDist += Math.hypot(dx, dy);
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        const sens = e.pointerType === 'touch' ? 1.25 : 1;
        targetYawRef.current -= dx * 0.0046 * sens;
        targetPitchRef.current = THREE.MathUtils.clamp(
          targetPitchRef.current - dy * 0.0036 * sens,
          -0.85,
          1.32
        );
      } else if (e.pointerType !== 'touch' && !dragging) {
        updateHover(e.clientX, e.clientY);
      }
    };

    const dropCarriedBox = () => {
      const box = carriedBoxRef.current;
      if (!box) return;
      const dropDist = 1.15 + Math.max(box.width, box.depth) * 0.25;
      const tx = playerRef.current.x - Math.sin(curYaw) * dropDist;
      const tz = playerRef.current.z - Math.cos(curYaw) * dropDist;
      const clamped = decks.clampWalkable(tx, tz, curFloorY);
      const floorY = decks.getFloorY(clamped.x, clamped.z, curFloorY);
      let baseY = floorY;
      for (const other of decks.carryableBoxes) {
        if (other.id === box.id) continue;
        const overlapX = Math.abs(clamped.x - other.mesh.position.x) < (box.width + other.width) * 0.42;
        const overlapZ = Math.abs(clamped.z - other.mesh.position.z) < (box.depth + other.depth) * 0.42;
        if (overlapX && overlapZ) {
          const otherTop = other.mesh.position.y + other.height * 0.5;
          if (otherTop >= floorY - 0.05 && otherTop <= floorY + 2.4) {
            baseY = Math.max(baseY, otherTop);
          }
        }
      }
      box.mesh.position.set(clamped.x, baseY + box.height * 0.5, clamped.z);
      box.mesh.rotation.set(0, curYaw, 0);
      box.mesh.layers.enable(1);
      carriedBoxRef.current = null;
      setCarryingBox(false);
      hoverDoorRef.current = null;
      setHoveredDoorLabel(null);
      navRef.current.quip(baseY > floorY + 0.05 ? '📦 Carton empilé !' : '📦 Carton déposé !');
    };
    dropCarriedBoxRef.current = dropCarriedBox;

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activeLookPointerId) return;
      activeLookPointerId = null;
      const tapThreshold = e.pointerType === 'touch' ? 16 : 12;
      const wasClick = dragging && movedDist < tapThreshold;
      dragging = false;
      canvas.style.cursor = 'grab';

      if (wasClick) {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        _vec2.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _vec2.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.layers.set(1);
        _raycaster.setFromCamera(_vec2, camera);
        const hits = _raycaster.intersectObjects(allHits, false);
        if (hits.length > 0) {
          const data = hits[0].object.userData;
          if (data.kind === 'server_badge' && !data.disabled) {
            collectServerBadge();
          } else if (data.kind === 'crew_power_btn') {
            toggleCrewTerminal();
          } else if (data.kind === 'server_keypad') {
            openServerKeypad();
          } else if (data.kind === 'server_console') {
            setConsoleOpen(true);
          } else if (data.kind === 'obs_telescope') {
            setTelescopeOpen(true);
          } else if (data.kind === 'ports_book') {
            setPortsBookOpen(true);
          } else if (data.kind === 'elevator_down') {
            elevRide = {
              active: true,
              t: 0,
              duration: 2.65,
              startY: 0,
              endY: LOWER_DECK_Y,
              exitZ: -9.35,
              label: '🛗 Ascenseur mag-lev : arrivée au Niveau -1 (Couloir & 6 pièces).',
            };
            playerRef.current.x = -4.22;
            playerRef.current.z = -7.35;
            targetYawRef.current = Math.PI;
            targetPitchRef.current = -0.08;
            navRef.current.quip('⬇ Descente mag-lev vers le Niveau -1…');
          } else if (data.kind === 'elevator_up') {
            elevRide = {
              active: true,
              t: 0,
              duration: 2.65,
              startY: LOWER_DECK_Y,
              endY: 0,
              exitZ: -5.45,
              label: '🛗 Ascenseur mag-lev : arrivée au Niveau 0 (Rotonde centrale).',
            };
            playerRef.current.x = -4.22;
            playerRef.current.z = -7.35;
            targetYawRef.current = 0;
            targetPitchRef.current = 0.08;
            navRef.current.quip('⬆ Ascension mag-lev vers le Niveau 0…');
          } else if (data.kind === 'carry_box') {
            if (carriedBoxRef.current) {
              dropCarriedBox();
              return;
            }
            const targetBox = decks.carryableBoxes.find((b) => b.id === data.boxId);
            if (targetBox) {
              carriedBoxRef.current = targetBox;
              targetBox.mesh.layers.disable(1);
              setCarryingBox(true);
              hoverDoorRef.current = null;
              setHoveredDoorLabel(null);
              navRef.current.quip('📦 Carton ramassé ! Clique ou appuie sur E pour le déposer.');
            }
          } else if (data.kind === 'easter_quip' && typeof data.quip === 'string') {
            navRef.current.quip(data.quip);
            navRef.current.sayPing(`✨ Découverte secrète : ${data.quip}`);
          } else if (data.kind === 'station_door') {
            const targetDoor = decks.doors.find((d) => d.id === data.doorId);
            if (targetDoor) {
              if (targetDoor.id === 'door_servers' && !serverUnlockedRef.current) {
                openServerKeypad();
                return;
              }
              targetDoor.manualOpen = !targetDoor.manualOpen;
              navRef.current.quip(
                targetDoor.manualOpen ? `${targetDoor.roomLabel} ouvert !` : `${targetDoor.roomLabel} refermé.`
              );
            }
          } else if (data.kind === 'terminator') {
            triggerTerminator();
          } else if (carriedBoxRef.current) {
            dropCarriedBox();
          } else {
            const bIdx = data.bayIdx as number;
            const al = STATION_AIRLOCKS[bIdx];
            if (al) {
              focusBay(bIdx);
              triggerAirlock(al);
            }
          }
        } else if (carriedBoxRef.current) {
          dropCarriedBox();
        }
      }
    };

    const heldKeys = heldKeysRef.current;

    const onPointerCancel = (e: PointerEvent) => {
      if (activeLookPointerId === null || e.pointerId === activeLookPointerId) {
        activeLookPointerId = null;
        dragging = false;
        canvas.style.cursor = 'grab';
      }
    };

    const onWindowBlur = () => {
      activeLookPointerId = null;
      dragging = false;
      heldKeys.clear();
      canvas.style.cursor = 'grab';
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      heldKeys.add(e.code);
      if (e.code === 'KeyE' && carriedBoxRef.current) {
        e.preventDefault();
        dropCarriedBox();
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setHudOpen((v) => !v);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeys.delete(e.code);
    };

    const onResize = () => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('resize', onResize);

    // Quick warp helper for jumping directly between decks from the bottom dock
    let curFloorY = 0;
    let elevRide: {
      active: boolean;
      t: number;
      duration: number;
      startY: number;
      endY: number;
      exitZ: number;
      label: string;
    } = { active: false, t: 0, duration: 2.35, startY: 0, endY: 0, exitZ: -7.35, label: '' };
    let walkPhase = 0;
    let lastZoneText = 'Rotonde centrale · 9 sas orbitaux';
    let lastActionKey = '';
    let pendingActionKey = '';
    let actionDwell = 0;

    teleportRef.current = (level) => {
      if (level === 'rotunda') {
        playerRef.current = { x: 0, y: EYE_HEIGHT, z: 3.2 };
        curFloorY = 0;
        targetYawRef.current = 0;
        targetPitchRef.current = 0.04;
      } else if (level === 'corridor') {
        playerRef.current = { x: 0, y: LOWER_DECK_Y + EYE_HEIGHT, z: -10.5 };
        curFloorY = LOWER_DECK_Y;
        targetYawRef.current = 0;
        targetPitchRef.current = 0.0;
      } else {
        playerRef.current = { x: 0, y: UPPER_DECK_Y + EYE_HEIGHT, z: OBS_CENTER_Z + 5.2 };
        curFloorY = UPPER_DECK_Y;
        targetYawRef.current = 0;
        targetPitchRef.current = 0.22;
      }
      camera.position.set(playerRef.current.x, playerRef.current.y, playerRef.current.z);
    };

    // Smooth camera + first-person walking state & loop
    let curYaw = 0;
    let curPitch = 0.04;
    // Direct return portal from Titan underground AI sanctuary lands right inside the unlocked Server Room!
    try {
      if (window.sessionStorage.getItem('orbitalhoneypot_station_spawn') === 'server_room') {
        window.sessionStorage.removeItem('orbitalhoneypot_station_spawn');
        hasBadgeRef.current = true;
        badgeAppliedRef.current = true;
        terminalOnRef.current = true;
        serverUnlockedRef.current = true;
        setHasServerBadge(true);
        setBadgeApplied(true);
        setTerminalOn(true);
        setServerUnlocked(true);
        decks.setSecurityState(true, true, true, true);
        playerRef.current = { x: -2.55, y: LOWER_DECK_Y + EYE_HEIGHT, z: -27.0 };
        curFloorY = LOWER_DECK_Y;
        curYaw = Math.PI * 0.5;
        targetYawRef.current = Math.PI * 0.5;
        curPitch = 0.0;
        targetPitchRef.current = 0.0;
        camera.position.set(playerRef.current.x, playerRef.current.y, playerRef.current.z);
        navRef.current.quip('Retour téléporté dans la salle des serveurs !');
      }
    } catch {
      // ignore sessionStorage errors
    }
    let lastReportedBay = 0;
    const clock = new THREE.Clock();
    const timerRef = { current: 0 };
    let rafId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.08, clock.getDelta() || 0.016);

      // Keyboard / D-pad rotation (Left/Right arrows turn smoothly)
      const turnSpeed = 1.85;
      if (heldKeys.has('ArrowLeft')) targetYawRef.current += turnSpeed * dt;
      if (heldKeys.has('ArrowRight')) targetYawRef.current -= turnSpeed * dt;

      curYaw = THREE.MathUtils.damp(curYaw, targetYawRef.current, 10, dt);
      curPitch = THREE.MathUtils.damp(curPitch, targetPitchRef.current, 10, dt);

      // Walk & strafe movement vector relative to look yaw
      let moveFwd = 0;
      let moveStrafe = 0;
      if (heldKeys.has('ArrowUp') || heldKeys.has('KeyW') || heldKeys.has('KeyZ')) moveFwd += 1;
      if (heldKeys.has('ArrowDown') || heldKeys.has('KeyS')) moveFwd -= 1;
      if (heldKeys.has('KeyA') || heldKeys.has('KeyQ')) moveStrafe -= 1;
      if (heldKeys.has('KeyD')) moveStrafe += 1;

      const isMoving = !elevRide.active && (moveFwd !== 0 || moveStrafe !== 0);
      if (elevRide.active) {
        elevRide.t = Math.min(1, elevRide.t + dt / elevRide.duration);
        // Smooth S-curve acceleration / deceleration with realistic vertical momentum feel
        const s = elevRide.t * elevRide.t * (3 - 2 * elevRide.t);
        const rideY = THREE.MathUtils.lerp(elevRide.startY, elevRide.endY, s);
        const speedPulse = Math.sin(elevRide.t * Math.PI);
        // Subtle inertia FOV kick & tiny cabin thrust vibration while travelling!
        const targetFov = 64 + speedPulse * 5.8;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = targetFov;
          camera.updateProjectionMatrix();
        }
        playerRef.current.x = -4.22 + Math.sin(elevRide.t * 32.0) * 0.011 * speedPulse;
        playerRef.current.z = THREE.MathUtils.lerp(-7.35, elevRide.exitZ, Math.max(0, (elevRide.t - 0.86) / 0.14));
        curFloorY = rideY;
        playerRef.current.y = rideY + EYE_HEIGHT;
        if (elevRide.t >= 1) {
          elevRide.active = false;
          curFloorY = elevRide.endY;
          camera.fov = 64;
          camera.updateProjectionMatrix();
          navRef.current.quip(elevRide.label);
        }
      } else {
        if (Math.abs(camera.fov - 64) > 0.05) {
          camera.fov = THREE.MathUtils.damp(camera.fov, 64, 8, dt);
          camera.updateProjectionMatrix();
        }
        if (isMoving) {
          const len = Math.hypot(moveFwd, moveStrafe);
          const nf = moveFwd / len;
          const ns = moveStrafe / len;
          const sprint = heldKeys.has('ShiftLeft') || heldKeys.has('ShiftRight') ? 1.55 : 1.0;
          const walkSpeed = 5.4 * sprint;

          _fwd.set(-Math.sin(curYaw), 0, -Math.cos(curYaw));
          _right.crossVectors(_fwd, _up).normalize();

          const nextX = playerRef.current.x + (_fwd.x * nf + _right.x * ns) * walkSpeed * dt;
          const nextZ = playerRef.current.z + (_fwd.z * nf + _right.z * ns) * walkSpeed * dt;
          const clamped = decks.clampWalkable(nextX, nextZ, curFloorY);
          playerRef.current.x = clamped.x;
          playerRef.current.z = clamped.z;
          walkPhase += dt * (sprint > 1 ? 11.5 : 8.5);
        }

        const targetFloor = decks.getFloorY(playerRef.current.x, playerRef.current.z, curFloorY);
        curFloorY = THREE.MathUtils.damp(curFloorY, targetFloor, 10, dt);
        const bob = isMoving ? Math.sin(walkPhase) * 0.045 : 0;
        playerRef.current.y = curFloorY + EYE_HEIGHT + bob;
      }

      camera.position.set(playerRef.current.x, playerRef.current.y, playerRef.current.z);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = curYaw;
      camera.rotation.x = curPitch;

      // Zone readout update (only on change)
      const zone = decks.getZoneLabel(playerRef.current.x, curFloorY, playerRef.current.z);
      if (zone.label !== lastZoneText) {
        lastZoneText = zone.label;
        setZoneLabel(zone.label);
      }

      // Contextual prompts: door badges/push prompts only show after lingering right in front of the door
      const nearby = decks.getNearbyAction(
        camera.position,
        hasBadgeRef.current,
        badgeAppliedRef.current,
        serverUnlockedRef.current,
        terminalOnRef.current
      );
      const rawKey = nearby ? `${nearby.kind}:${nearby.label}` : '';
      const isDoorPrompt =
        nearby?.kind === 'medbay_door' ||
        nearby?.kind === 'server_keypad' ||
        nearby?.kind === 'apply_badge';
      if (rawKey !== pendingActionKey) {
        pendingActionKey = rawKey;
        actionDwell = 0;
      } else if (nearby) {
        actionDwell += dt;
      }
      const ready = nearby && (!isDoorPrompt || actionDwell >= 0.45) ? nearby : null;
      const actionKey = ready ? `${ready.kind}:${ready.label}` : '';
      if (actionKey !== lastActionKey) {
        lastActionKey = actionKey;
        setNearbyAction(ready);
      }

      // Update focused bay readout without causing superfluous React renders
      const norm = ((-curYaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const bayIdx = Math.round(norm / BAY_ANGLE_STEP) % NUM_BAYS;
      if (bayIdx !== lastReportedBay) {
        lastReportedBay = bayIdx;
        setActiveBayIdx(bayIdx);
      }

      // Carry selected cardboard box smoothly in front of the player
      if (carriedBoxRef.current) {
        const box = carriedBoxRef.current;
        const holdDist = 1.0 + Math.max(box.width, box.depth) * 0.35;
        const fwdX = -Math.sin(curYaw);
        const fwdZ = -Math.cos(curYaw);
        const carryBob = isMoving ? Math.sin(walkPhase) * 0.025 : 0;
        const minBoxY = curFloorY + box.height * 0.5 + 0.04;
        const targetBoxY = Math.max(minBoxY, camera.position.y - 0.54 + Math.sin(curPitch) * 0.25 + carryBob);
        box.mesh.position.set(
          camera.position.x + fwdX * holdDist,
          targetBoxY,
          camera.position.z + fwdZ * holdDist
        );
        box.mesh.rotation.set(0, curYaw, 0);
      }

      // Animate multi-level doors, observatory holo-table, reactor core
      decks.updateAnimations(clock.elapsedTime, dt, camera.position);

      // Trigger comic patient/doctor dialogue when the medbay sliding door opens
      const medDoor = decks.doors.find((d) => d.id === 'door_medbay');
      if (medDoor) {
        if (medDoor.openProgress > 0.25 && !medbayDoorOpenRef.current) {
          medbayDoorOpenRef.current = true;
          triggerMedbayDialogue();
        } else if (medDoor.openProgress < 0.08 && medbayDoorOpenRef.current) {
          medbayDoorOpenRef.current = false;
        }
      }

      // Spin outside Earth, clouds, solar arrays, star twinkle & miniature planets in portholes
      earthMesh.rotation.y += dt * 0.03;
      cloudMesh.rotation.y += dt * 0.042;
      solarGroup.rotation.z = -0.15 + Math.sin(clock.elapsedTime * 0.25) * 0.04;
      heroStars.mat.opacity = 0.85 + Math.sin(clock.elapsedTime * 2.4) * 0.15;
      heroStars.pts.rotation.y += dt * 0.002;
      fineStars.pts.rotation.y += dt * 0.001;

      // Orbit & animate EVA astronaut swimming outside the panoramic bay windows
      const astroT = clock.elapsedTime;
      const orbitAngle = astroT * 0.13 + 0.36;
      const orbitR = 18.8 + Math.sin(astroT * 0.45) * 0.6;
      const astroY = 2.65 + Math.sin(astroT * 0.68) * 0.9;
      const ax = Math.sin(orbitAngle) * orbitR;
      const az = -Math.cos(orbitAngle) * orbitR;
      const tangentX = Math.cos(orbitAngle);
      const tangentZ = Math.sin(orbitAngle);
      const bobVy = Math.cos(astroT * 0.68) * 0.25;
      astronautGroup.position.set(ax, astroY, az);
      astronautGroup.lookAt(ax + tangentX * 4, astroY + bobVy, az + tangentZ * 4);
      swimRig.rotation.z = -0.34 + Math.sin(astroT * 1.1) * 0.1;

      // Coordinated alternating breaststroke / crawl arms + flutter-kicking legs
      const stroke = astroT * 2.5;
      leftArm.shoulder.rotation.set(
        -0.55 + Math.sin(stroke) * 0.85,
        0.15,
        -0.38 - Math.cos(stroke) * 0.36
      );
      leftArm.elbow.rotation.x = -0.55 - Math.max(0, Math.sin(stroke)) * 0.55;

      rightArm.shoulder.rotation.set(
        -0.55 + Math.sin(stroke + Math.PI) * 0.85,
        -0.15,
        0.38 + Math.cos(stroke + Math.PI) * 0.36
      );
      rightArm.elbow.rotation.x = -0.55 - Math.max(0, Math.sin(stroke + Math.PI)) * 0.55;

      const kick = astroT * 4.4;
      leftLeg.hip.rotation.x = Math.sin(kick) * 0.38;
      leftLeg.knee.rotation.x = 0.28 + Math.max(0, -Math.sin(kick)) * 0.42;
      rightLeg.hip.rotation.x = Math.sin(kick + Math.PI) * 0.38;
      rightLeg.knee.rotation.x = 0.28 + Math.max(0, -Math.sin(kick + Math.PI)) * 0.42;

      astroThrusterPlumes.forEach((plume, idx) => {
        const pulse = 0.72 + Math.sin(astroT * 9 + idx * 1.7) * 0.28;
        plume.scale.set(pulse, 0.85 + pulse * 0.35, pulse);
      });

      const termAnim = scene.userData.terminatorAnim as
        | {
            head: THREE.Group;
            rightShoulder: THREE.Group;
            rightElbow: THREE.Group;
            eyeMat: THREE.MeshStandardMaterial;
            eyeLight: THREE.PointLight;
          }
        | undefined;
      if (termAnim) {
        if (termSpeechTimerRef.current > 0) {
          termSpeechTimerRef.current = Math.max(0, termSpeechTimerRef.current - dt);
        }
        const speaking = termSpeechTimerRef.current > 0;
        const targetHeadYaw = speaking ? -0.14 : Math.sin(astroT * 0.7) * 0.26;
        const targetHeadPitch = speaking ? Math.sin(astroT * 5.2) * 0.05 : -0.03;
        termAnim.head.rotation.y = THREE.MathUtils.damp(termAnim.head.rotation.y, targetHeadYaw, 7, dt);
        termAnim.head.rotation.x = THREE.MathUtils.damp(termAnim.head.rotation.x, targetHeadPitch, 7, dt);
        termAnim.rightShoulder.rotation.x = THREE.MathUtils.damp(
          termAnim.rightShoulder.rotation.x,
          speaking ? -0.45 : -0.18 + Math.sin(astroT * 1.1) * 0.04,
          6,
          dt
        );
        termAnim.rightElbow.rotation.x = THREE.MathUtils.damp(
          termAnim.rightElbow.rotation.x,
          speaking ? -1.22 : -0.85,
          6,
          dt
        );
        const eyePulse = speaking ? 3.2 + Math.sin(astroT * 12) * 0.9 : 1.35 + Math.sin(astroT * 2.2) * 0.22;
        termAnim.eyeMat.emissiveIntensity = eyePulse;
        termAnim.eyeLight.intensity = speaking ? 0.9 : 0.24;
      }

      for (const h of airlockHandles) {
        h.planetMesh.rotation.y += dt * 0.45;
        const targetOpen = openingIdRef.current === h.airlock.id ? 1 : 0;
        h.openProgress = THREE.MathUtils.damp(h.openProgress, targetOpen, 8, dt);
        h.doorPivot.rotation.y = -h.openProgress * 1.42;
        h.wheelMesh.rotation.z = -h.openProgress * Math.PI * 2.2;
        h.bezelMat.emissiveIntensity =
          hoverBayRef.current === h.bayIdx ? 1.25 : h.airlock.ok ? 0.6 : 0.45;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleSoftwareFrame(renderer, tick, timerRef);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      scheduleSoftwareFrame(renderer, tick, timerRef);
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerRef.current);
      if (termQuoteTimeoutRef.current) window.clearTimeout(termQuoteTimeoutRef.current);
      medbayTimersRef.current.forEach((id) => window.clearTimeout(id));
      medbayTimersRef.current = [];
      carriedBoxRef.current = null;
      dropCarriedBoxRef.current = null;
      setCarryingBox(false);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('resize', onResize);

      disposables.forEach((d) => {
        try {
          d.dispose();
        } catch {
          // Ignore already disposed
        }
      });
      syncSecurityRef.current = null;
      toggleMedbayDoorRef.current = null;
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [collectServerBadge, focusBay, openServerKeypad, toggleCrewTerminal, triggerAirlock, triggerTerminator]);

  const activeAirlock = hoveredAirlock ?? STATION_AIRLOCKS[activeBayIdx] ?? STATION_AIRLOCKS[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white">🛰️ Station spatiale</h1>
          <p className="mt-1 max-w-[68ch] text-sm text-slate-300">
            Explore librement les 3 niveaux de la station (flèches, ZQSD/WASD ou pavé tactile + glisser
            pour regarder à 360°) : les 9 sas orbitaux, l’Observatoire en dôme de verre à 360° et le
            Niveau -1 (quartiers avec badge, infirmerie haute-tech, labo botanique et salle serveurs sécurisée).
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigatePlanet('solar')}
          className="inline-flex shrink-0 min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-lg border border-teal-500/50 bg-[#0b2228] px-3.5 py-2 text-xs font-bold text-teal-100 hover:bg-teal-900/60 transition-colors cursor-pointer whitespace-nowrap"
        >
          🌌 Système solaire &amp; Trous de ver
        </button>
      </div>

      {/* 3D WebGL Viewport + Unified Collapsible Bottom Control Dock */}
      <div
        ref={viewportRef}
        className="relative game-viewport overflow-hidden rounded-xl border border-teal-800/80 bg-[#030712] touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div ref={mountRef} className="h-full w-full touch-none" />

        {contextLost && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#061519] p-6 text-center">
            <p className="text-base font-semibold text-white">
              Le rendu WebGL 3D de la station a été interrompu.
            </p>
            <div className="grid gap-2 sm:grid-cols-3 max-w-2xl w-full">
              {STATION_AIRLOCKS.map((al, idx) => (
                <button
                  key={al.id}
                  type="button"
                  onClick={() => triggerAirlock(al)}
                  className="rounded-lg border border-teal-700/70 bg-[#0b2228] px-3 py-2.5 text-left text-xs text-white hover:border-teal-400 cursor-pointer"
                >
                  <div className="font-bold">
                    Sas {idx + 1} · {al.name}
                  </div>
                  <div className="text-teal-200/70">{al.subtitle}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Minimal Center Reticle */}
        {!contextLost && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-teal-200/45"
          />
        )}

        {/* Top-left compact zone / bay / door / Terminator focus indicator */}
        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[calc(100%-68px)] sm:max-w-md z-10 rounded-lg border border-teal-700/70 bg-[#07161b]/92 px-3 py-2 text-xs text-teal-100">
          {hoveredTerminator ? (
            <>
              <div className="font-semibold text-red-300">🤖 Terminator T-800</div>
              <div className="text-red-200/80">Toucher / cliquer pour l’entendre</div>
            </>
          ) : hoveredDoorLabel ? (
            hoveredDoorLabel.startsWith('📦') ? (
              <>
                <div className="font-semibold text-amber-300">{hoveredDoorLabel}</div>
                <div className="text-teal-200/80">
                  {carryingBox
                    ? 'Clique ou appuie sur E pour le poser'
                    : 'Déplace-le et empile-le ailleurs dans la station'}
                </div>
              </>
            ) : (
              <>
                <div className="font-semibold text-amber-300">🚪 {hoveredDoorLabel}</div>
                <div className="text-teal-200/80">
                  {hoveredDoorLabel.toLowerCase().includes('infirmerie')
                    ? 'Touche ou clique pour pousser la porte'
                    : 'Approche-toi ou touche la porte pour l’ouvrir'}
                </div>
              </>
            )
          ) : (
            <>
              <div className="font-semibold text-white">{zoneLabel}</div>
              <div className="flex flex-wrap items-center gap-2 text-teal-200/75">
                <span>
                  Sas {activeBayIdx + 1} · {activeAirlock.name}
                  {openingId === activeAirlock.id ? ' · Ouverture…' : ''}
                </span>
                {(hasServerBadge || serverUnlocked) && (
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-950/90 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/40">
                    {serverUnlocked ? (
                      <>
                        <ShieldCheck className="h-3 w-3" /> Serveurs ouverts
                      </>
                    ) : (
                      <>
                        <KeyRound className="h-3 w-3" /> Badge OK
                      </>
                    )}
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Floating carried-box indicator & drop button (PC & Smartphone friendly) */}
        {carryingBox && !contextLost && (
          <div className="absolute left-1/2 top-[4.5rem] sm:top-4 z-20 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-amber-400/80 bg-[#07161b]/95 px-3 py-1.5 text-xs text-amber-100 shadow-lg">
            <span className="font-semibold whitespace-nowrap">📦 Carton en main</span>
            <button
              type="button"
              onClick={() => dropCarriedBoxRef.current?.()}
              className="min-h-[34px] sm:min-h-0 rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-[#1a1102] hover:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              Déposer (E)
            </button>
          </div>
        )}

        {/* Contextual Badge / Terminal Power / Medbay Push / Server Security / AI Console Action Button (PC & Smartphone friendly) */}
        {nearbyAction && !keypadOpen && !deniedOpen && !consoleOpen && !telescopeOpen && !portsBookOpen && !contextLost && (
          <div className="absolute bottom-24 sm:bottom-20 left-1/2 z-20 -translate-x-1/2 px-3">
            <button
              type="button"
              onClick={() => {
                if (nearbyAction.kind === 'badge') collectServerBadge();
                else if (nearbyAction.kind === 'crew_power') toggleCrewTerminal();
                else if (nearbyAction.kind === 'apply_badge') applyBadgeOnReader();
                else if (nearbyAction.kind === 'medbay_door') toggleMedbayDoorRef.current?.();
                else if (nearbyAction.kind === 'server_console') setConsoleOpen(true);
                else if (nearbyAction.kind === 'obs_telescope') setTelescopeOpen(true);
                else if (nearbyAction.kind === 'ports_book') setPortsBookOpen(true);
                else if (nearbyAction.kind === 'elevator_down') teleportRef.current?.('corridor');
                else if (nearbyAction.kind === 'elevator_up') teleportRef.current?.('rotunda');
                else openServerKeypad();
              }}
              className={`min-h-[44px] inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-2xl cursor-pointer whitespace-nowrap transition-colors ${
                nearbyAction.kind === 'badge' || nearbyAction.kind === 'apply_badge' || nearbyAction.kind === 'obs_telescope' || nearbyAction.kind === 'ports_book'
                  ? 'border-amber-400 bg-amber-600/95 hover:bg-amber-500'
                  : nearbyAction.kind === 'crew_power'
                    ? 'border-emerald-400 bg-emerald-600/95 hover:bg-emerald-500'
                    : nearbyAction.kind === 'medbay_door' || nearbyAction.kind === 'server_console'
                      ? 'border-cyan-300 bg-cyan-700/95 hover:bg-cyan-600'
                      : badgeApplied
                        ? 'border-indigo-400 bg-indigo-600/95 hover:bg-indigo-500'
                        : 'border-red-400 bg-red-700/95 hover:bg-red-600'
              }`}
            >
              {nearbyAction.label}
            </button>
          </div>
        )}

        {/* Observatory Telescope Modal — Romantic Legend of Véga & Altaïr */}
        <ObservatoryTelescopeModal open={telescopeOpen} onClose={() => setTelescopeOpen(false)} />

        {/* Searchable Network Ports & Protocols Reference Book */}
        <PortsBookModal open={portsBookOpen} onClose={() => setPortsBookOpen(false)} />

        {/* Server Room NEXUS-9 AI Console Modal (Modern IT Q&A + Titan AI Vault Transit) */}
        <ServerAiConsoleModal
          open={consoleOpen}
          onClose={() => setConsoleOpen(false)}
          onLaunchTitan={() => {
            setConsoleOpen(false);
            quip('Transit quantique vers la salle souterraine de Titan !');
            navigatePlanet('titan_ai');
          }}
        />

        {/* High-Security Server Room Keypad Modal (solid surface, zero backdrop-blur over WebGL) */}
        {keypadOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Terminal de sécurité de la salle des serveurs"
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#030712]/80 p-3"
          >
            <div className="w-full max-w-[330px] rounded-2xl border-2 border-indigo-400/80 bg-[#0b1324] p-4 shadow-2xl text-white">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-amber-300" />
                  <h2 className="font-display text-sm font-extrabold">
                    Sécurité · Salle Serveurs
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setKeypadOpen(false)}
                  className="min-h-[34px] min-w-[34px] rounded-lg border border-slate-700 bg-slate-800 text-xs font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="mt-2 rounded-lg border border-emerald-500/40 bg-emerald-950/50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300">
                ✓ Badge apposé &amp; vérifié sur le lecteur
              </div>

              <p className="mt-2.5 text-xs text-slate-200">
                Saisis le <span className="font-bold text-amber-300">port réseau à 4 chiffres</span>{' '}
                correspondant au protocole affiché sur l’écran des Quartiers (cherche-le dans le Livre des Ports).
              </p>

              {/* LED Code Display */}
              <div className="mt-2.5 flex items-center justify-center gap-2 rounded-xl border border-indigo-500/50 bg-[#040914] py-2.5 font-mono text-2xl font-extrabold tracking-[0.3em] text-cyan-300">
                {[0, 1, 2, 3].map((idx) => (
                  <span key={idx} className={pinInput[idx] ? 'text-cyan-300' : 'text-slate-700'}>
                    {pinInput[idx] ?? '•'}
                  </span>
                ))}
              </div>

              {pinError && (
                <div className="mt-2 rounded-lg border border-red-500/50 bg-red-950/70 px-2.5 py-1.5 text-[11px] text-red-200">
                  {pinError}
                </div>
              )}

              {/* Tactile Keypad */}
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => pressDigit(d)}
                    className="min-h-[44px] rounded-lg border border-slate-700 bg-slate-800/90 text-base font-bold text-white hover:bg-indigo-700/70 cursor-pointer"
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setPinError(null);
                    setPinInput((prev) => prev.slice(0, -1));
                  }}
                  className="min-h-[44px] rounded-lg border border-slate-700 bg-slate-900 text-sm font-bold text-amber-300 hover:bg-slate-800 cursor-pointer"
                >
                  ⌫
                </button>
                <button
                  type="button"
                  onClick={() => pressDigit('0')}
                  className="min-h-[44px] rounded-lg border border-slate-700 bg-slate-800/90 text-base font-bold text-white hover:bg-indigo-700/70 cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => submitPin()}
                  className="min-h-[44px] rounded-lg border border-emerald-500/60 bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
                >
                  OK
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowPinHint((v) => !v)}
                className="mt-2.5 w-full rounded-lg border border-slate-700/80 bg-slate-900/70 px-2.5 py-1.5 text-[11px] font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
              >
                {showPinHint
                  ? terminalOn
                    ? `Indice : cherche le port de « ${serverProtocol} » dans le Livre des Ports sur le bureau des Quartiers !`
                    : 'Indice : va dans les Quartiers (Porte 01) et allume l’écran du bureau pour connaître le protocole requis !'
                  : '💡 Besoin d’un indice pour trouver le code ?'}
              </button>
            </div>
          </div>
        )}

        {/* Access Denied Alert Screen with animated wagging "NON" hand */}
        {deniedOpen && (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label="Accès refusé à la salle des serveurs"
            className="absolute inset-0 z-40 flex items-center justify-center bg-[#180307]/92 p-4"
          >
            <div className="w-full max-w-[410px] rounded-2xl border-2 border-red-500 bg-[#23060c] p-5 text-center shadow-2xl text-white">
              <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-2 border-red-400/70 bg-red-950/70">
                <svg
                  viewBox="0 0 120 120"
                  className="h-24 w-24 anim-finger-wag"
                  aria-hidden="true"
                >
                  {/* Wagging index finger + sculpted cartoon hand saying NON */}
                  <rect x="49" y="14" width="18" height="54" rx="9" fill="#f8d2b0" stroke="#7c2d12" strokeWidth="3" />
                  <rect x="52" y="18" width="12" height="11" rx="5" fill="#fde6d2" />
                  <rect x="66" y="49" width="14" height="24" rx="7" fill="#f1c29b" stroke="#7c2d12" strokeWidth="3" />
                  <rect x="79" y="54" width="13" height="22" rx="6.5" fill="#eab78d" stroke="#7c2d12" strokeWidth="3" />
                  <rect x="90" y="61" width="11" height="18" rx="5.5" fill="#e2a87b" stroke="#7c2d12" strokeWidth="3" />
                  <path
                    d="M34 66 C34 55, 48 53, 52 60 L90 62 C98 63, 100 76, 94 86 C88 97, 74 103, 58 103 C41 103, 30 92, 30 78 Z"
                    fill="#f8d2b0"
                    stroke="#7c2d12"
                    strokeWidth="3"
                  />
                  <path
                    d="M27 72 C22 65, 29 56, 39 59 L50 64 C55 68, 52 78, 43 79 Z"
                    fill="#f1c29b"
                    stroke="#7c2d12"
                    strokeWidth="3"
                  />
                </svg>
              </div>

              <div className="mt-3 text-xs font-extrabold uppercase tracking-widest text-red-400">
                ⛔ ACCÈS REFUSÉ · NON !
              </div>

              <p className="mt-2 font-display text-base sm:text-lg font-extrabold leading-snug text-white">
                « {DENIED_MESSAGE} »
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDeniedOpen(false);
                    setKeypadOpen(true);
                  }}
                  className="min-h-[42px] rounded-lg border border-indigo-400/70 bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500 cursor-pointer"
                >
                  🔐 Réessayer
                </button>
                <button
                  type="button"
                  onClick={() => setDeniedOpen(false)}
                  className="min-h-[42px] rounded-lg border border-slate-600 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Terminator speech banner when clicked */}
        {terminatorQuote && (
          <div
            role="status"
            className="pointer-events-none absolute bottom-16 left-1/2 z-20 w-[min(360px,calc(100%-24px))] -translate-x-1/2 rounded-xl border-2 border-red-500/80 bg-[#140608]/95 px-4 py-2.5 text-center shadow-2xl"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-red-400">
              🤖 T-800 · Unité cybernétique
            </div>
            <div className="mt-0.5 font-display text-sm sm:text-base font-extrabold text-white">
              « {terminatorQuote} »
            </div>
          </div>
        )}

        {/* Medbay chase comic dialogue banner when Infirmerie door opens */}
        {medbayLine && !terminatorQuote && (
          <div
            role="status"
            className={`pointer-events-none absolute bottom-16 left-1/2 z-20 w-[min(420px,calc(100%-24px))] -translate-x-1/2 rounded-xl border-2 px-4 py-2.5 text-center shadow-2xl ${
              medbayLine.speaker === 'patient'
                ? 'border-sky-400/90 bg-[#081a28]/95'
                : 'border-emerald-400/90 bg-[#071f1a]/95'
            }`}
          >
            <div
              className={`text-[11px] font-bold uppercase tracking-wider ${
                medbayLine.speaker === 'patient' ? 'text-sky-300' : 'text-emerald-300'
              }`}
            >
              {medbayLine.speaker === 'patient'
                ? '🏃 Patient paniqué · Infirmerie'
                : '💉 Docteur · Infirmerie'}
            </div>
            <div className="mt-0.5 font-display text-sm sm:text-base font-extrabold text-white">
              « {medbayLine.text} »
            </div>
          </div>
        )}

        {!contextLost && (
          <TouchDPad
            onHold={holdKey}
            leftLabel="Tourner à gauche"
            rightLabel="Tourner à droite"
            upLabel="Avancer"
            downLabel="Reculer"
          />
        )}

        {!contextLost && !hudOpen && (
          <button
            type="button"
            onClick={() => triggerAirlock(activeAirlock)}
            className="sm:hidden absolute bottom-14 right-2.5 z-10 min-h-[44px] max-w-[calc(100%-174px)] truncate rounded-lg bg-teal-600/95 px-3 py-2 text-xs font-bold text-white shadow-lg hover:bg-teal-500 cursor-pointer"
          >
            🚪 Ouvrir {activeAirlock.name}
          </button>
        )}

        {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
        <div className="absolute inset-x-0 bottom-2.5 sm:bottom-3 z-20 flex flex-col items-center px-3 pointer-events-none">
          <button
            type="button"
            onClick={() => setHudOpen((v) => !v)}
            className="pointer-events-auto mb-1.5 inline-flex min-h-[38px] sm:min-h-0 items-center gap-1.5 rounded-md border border-teal-700/70 bg-[#07161b]/95 px-3 py-1.5 text-[11px] font-medium text-teal-200 hover:text-white cursor-pointer whitespace-nowrap"
          >
            {hudOpen ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            {hudOpen ? 'Masquer le pupitre' : 'Niveaux & sas'}
          </button>

          {hudOpen && (
            <div className="pointer-events-auto w-full max-w-[940px] max-h-[46dvh] overflow-y-auto rounded-xl border border-teal-700/70 bg-[#07161b]/95 p-2.5 shadow-xl space-y-2">
              {/* Quick deck shortcuts */}
              <div className="flex flex-wrap items-center gap-1.5 border-b border-teal-900/70 pb-2">
                <button
                  type="button"
                  onClick={() => teleportRef.current?.('rotunda')}
                  className="min-h-[38px] sm:min-h-0 rounded-md border border-teal-700/70 bg-[#0b2228] px-2.5 py-1.5 text-xs font-semibold text-teal-100 hover:bg-teal-900/60 cursor-pointer whitespace-nowrap"
                >
                  🛰️ Rotonde (0)
                </button>
                <button
                  type="button"
                  onClick={() => teleportRef.current?.('corridor')}
                  className="min-h-[38px] sm:min-h-0 rounded-md border border-sky-600/60 bg-sky-950/60 px-2.5 py-1.5 text-xs font-semibold text-sky-100 hover:bg-sky-900/60 cursor-pointer whitespace-nowrap"
                >
                  🚪 Couloir &amp; 6 pièces (-1)
                </button>
                <button
                  type="button"
                  onClick={() => teleportRef.current?.('observatory')}
                  className="min-h-[38px] sm:min-h-0 rounded-md border border-amber-500/60 bg-amber-950/60 px-2.5 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-900/60 cursor-pointer whitespace-nowrap"
                >
                  🌌 Observatoire 360° (+1)
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-teal-100">
                  <Compass className="h-4 w-4 text-teal-300 shrink-0" />
                  <span className="font-semibold text-white whitespace-nowrap">
                    {activeAirlock.name}
                  </span>
                  <span className="text-teal-700 hidden sm:inline">·</span>
                  <span className="text-teal-200/75 hidden sm:inline truncate max-w-[260px]">
                    {activeAirlock.subtitle}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => focusBay(activeBayIdx - 1)}
                    aria-label="Sas précédent"
                    className="min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 flex items-center justify-center rounded-md border border-teal-700/70 bg-[#0b2228] p-1.5 text-white hover:bg-teal-900/60 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerAirlock(activeAirlock)}
                    className="min-h-[40px] sm:min-h-0 rounded-md bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-500 cursor-pointer whitespace-nowrap"
                  >
                    Ouvrir {activeAirlock.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => focusBay(activeBayIdx + 1)}
                    aria-label="Sas suivant"
                    className="min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 flex items-center justify-center rounded-md border border-teal-700/70 bg-[#0b2228] p-1.5 text-white hover:bg-teal-900/60 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {STATION_AIRLOCKS.map((al, idx) => (
                  <button
                    key={al.id}
                    type="button"
                    onClick={() => focusBay(idx)}
                    className={`min-h-[38px] sm:min-h-0 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      activeBayIdx === idx
                        ? 'bg-teal-600 text-white'
                        : 'bg-[#0b2228] text-teal-200/80 hover:bg-teal-900/50 hover:text-white'
                    }`}
                  >
                    {idx + 1}. {al.name.replace('Sortie ', '').replace('Retour sur ', '')}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => navigatePlanet('earth')}
          className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
        >
          🌍 Retour sur Terre
        </button>
        <button
          type="button"
          onClick={openGlossary}
          className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
        >
          📖 Glossaire
        </button>
        <button
          type="button"
          onClick={() => setView({ type: 'scores' })}
          className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
        >
          🏆 Scores
        </button>
      </div>
    </div>
  );
}
