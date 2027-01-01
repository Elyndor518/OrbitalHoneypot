import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowLeft,
  Bot,
  Camera,
  Check,
  Copy,
  Cpu,
  Database,
  Eye,
  EyeOff,
  Globe2,
  RotateCcw,
  Send,
  Sparkles,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import {
  DRONE_DB_STATS,
  DRONE_DOMAIN_LABELS,
  getDroneTopicSuggestions,
  queryDroneKnowledgeBase,
  type DroneDomain,
} from '../../data/droneKnowledgeDb';
import type { PlanetId } from '../../types/quest';
import {
  attachStudioEnvironment,
  createScrollingRingBannerTexture,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';

interface IllustrationStep {
  label: string;
  detail: string;
  accent?: 'cyan' | 'violet' | 'amber' | 'emerald';
}

interface PedagogicalIllustration {
  title: string;
  kind: 'flow' | 'layers' | 'comparison' | 'qubits';
  steps: IllustrationStep[];
  takeaway: string;
}

interface DroneMessage {
  id: string;
  from: 'user' | 'bot';
  text: string;
  illustration?: PedagogicalIllustration | null;
  sourceLabel?: string;
  followUps?: string[];
  isError?: boolean;
}

const DRONE_CHAT_STORAGE_KEY = 'aevyqo_drone_chat_v1';

const DRONE_WELCOME_MESSAGE: DroneMessage = {
  id: 'titan-welcome',
  from: 'bot',
  sourceLabel: `Base locale · ${DRONE_DB_STATS.encyclopediaEntries} fiches + ${DRONE_DB_STATS.qcmQuestions}+ QCM + ${DRONE_DB_STATS.glossaryTerms} termes`,
  text: `Bonjour ! Je suis le **drone-relais AETHER** d’**OrbitalHoneypot**, relié au Cœur Quantique de Titan **et** équipé d’une base de connaissances locale complète (fonctionne même sans connexion !).\n\nFiltre par domaine ci-dessous ou pose n’importe quelle question :\n- **Quantique** : supraconducteurs, ions piégés (QCCD), atomes neutres, photonique, spin, topologique, Surface Codes & qLDPC, Shor, Grover, VQE/QAOA\n- **Post-Quantique** : standards NIST (\`ML-KEM\`, \`ML-DSA\`, \`SLH-DSA\`, \`HQC\`, \`FN-DSA\`), HNDL, hybridation X25519 et QKD\n- **IA & Agents** : Transformers, attention, MoE, modèles de raisonnement, RAG/GraphRAG, agents & MCP, LoRA, quantization, sécurité IA\n- **Cybersécurité, Réseaux, Cloud & Systèmes** : Zero Trust, Wi-Fi 7, TLS 1.3, BGP, DNS, Kubernetes, Active Directory, PKI, Windows & Linux`,
  followUps: [
    'Compare les architectures quantiques',
    'Explique les standards post-quantiques NIST',
    'Explique MoE et les modèles de raisonnement',
  ],
};

function loadSavedDroneMessages(): DroneMessage[] {
  try {
    const raw = window.localStorage.getItem(DRONE_CHAT_STORAGE_KEY);
    if (!raw) return [DRONE_WELCOME_MESSAGE];
    const parsed = JSON.parse(raw) as DroneMessage[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.slice(-30);
    }
  } catch {
    // ignore storage errors
  }
  return [DRONE_WELCOME_MESSAGE];
}

interface AiPlanetLink {
  id: string;
  planet: PlanetId;
  label: string;
  subtitle: string;
  accent: string;
  badge: string;
  returnToServerRoom?: boolean;
}

const AI_PLANET_LINKS: AiPlanetLink[] = [
  {
    id: 'titan_surface',
    planet: 'titan_surface',
    label: 'Titan · Surface extérieure',
    subtitle: 'Téléportation verticale vers les dunes de méthane et Saturne.',
    accent: '#fbbf24',
    badge: 'Surface',
  },
  {
    id: 'titan_sg1',
    planet: 'titan',
    label: 'Titan · Salle SG1 (Porte des Étoiles)',
    subtitle: 'Salle souterraine de la Porte des Étoiles accessible depuis la surface.',
    accent: '#f59e0b',
    badge: 'SG1',
  },
  {
    id: 'station_servers',
    planet: 'station',
    label: 'Station · Salle des Serveurs',
    subtitle: 'Retour direct dans la salle informatique face à la console NEXUS-9.',
    accent: '#22d3ee',
    badge: 'Retour',
    returnToServerRoom: true,
  },
  {
    id: 'cybermoon',
    planet: 'cybermoon',
    label: 'Cyberlune · Crypto & Cyber',
    subtitle: 'Sécurité offensive/défensive, menaces IA et protection des clés.',
    accent: '#c084fc',
    badge: 'Sécurité',
  },
  {
    id: 'paris',
    planet: 'paris',
    label: 'Paris · Crypte des Protocoles',
    subtitle: 'Fondamentaux TCP/IP, TLS, certificats et chiffrement réseau.',
    accent: '#34d399',
    badge: 'Protocoles',
  },
  {
    id: 'lumeris',
    planet: 'lumeris',
    label: 'Luméris · Plaquette magique',
    subtitle: 'Planète magique et romantique : lanternes célestes, harpe stellaire, fontaine à vœux et aurores.',
    accent: '#f472b6',
    badge: 'Magie',
  },
  {
    id: 'altair_ice',
    planet: 'altair_ice',
    label: 'Cryos-Altaïr · Plaquette hivernale',
    subtitle: 'Monde glacé en orbite d’Altaïr : blizzard, traces dans la neige et mémoire d’une civilisation éteinte.',
    accent: '#7dd3fc',
    badge: 'Altaïr',
  },
  {
    id: 'solar',
    planet: 'solar',
    label: 'Système solaire · Carte IA',
    subtitle: 'Vue orbitale globale reliant tous les mondes technologiques.',
    accent: '#38bdf8',
    badge: 'Galaxie',
  },
];

const EYE_HEIGHT = 1.72;
const CHAMBER_RADIUS = 38;
const CORE_POS = new THREE.Vector3(0, 8.6, 0);
const SURFACE_PORTAL_POS = new THREE.Vector3(0, 0, -25.2);
const RETURN_GATE_POS = new THREE.Vector3(-18.2, 0, 15.2);

// Module-level scratch vectors to avoid GC inside animation loop
const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _vec2 = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _droneTarget = new THREE.Vector3();
const _beamDir = new THREE.Vector3();
const _beamMid = new THREE.Vector3();
const _beamUp = new THREE.Vector3(0, 1, 0);
const _beamQuat = new THREE.Quaternion();
const _lookMat = new THREE.Matrix4();

function createFuturisticHullTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#090f1d';
  ctx.fillRect(0, 0, 512, 512);

  // Sleek anodized titanium panels with beveled seam lines
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 128) {
      ctx.fillStyle = (x / 128 + y / 64) % 2 === 0 ? '#111b31' : '#0d1527';
      ctx.fillRect(x + 3, y + 3, 122, 58);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 3, y + 3, 122, 58);
      // Recessed micro optical trace inside alternating panels
      if ((x + y) % 128 === 0) {
        ctx.fillStyle = 'rgba(34, 211, 238, 0.36)';
        ctx.fillRect(x + 14, y + 29, 98, 2);
      } else {
        ctx.fillStyle = 'rgba(168, 85, 247, 0.28)';
        ctx.fillRect(x + 14, y + 29, 44, 2);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.fillRect(x + 68, y + 29, 44, 2);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createHexDeckTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#070d1b';
  ctx.fillRect(0, 0, 512, 512);

  // Futuristic hexagonal glowing circuit grid floor
  const r = 32;
  const h = Math.sqrt(3) * r;
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.24)';
  ctx.lineWidth = 1.8;
  for (let row = -1; row < 12; row++) {
    for (let col = -1; col < 12; col++) {
      const cx = col * r * 1.5;
      const cy = row * h + (col % 2 === 0 ? 0 : h * 0.5);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const px = cx + r * 0.92 * Math.cos(a);
        const py = cy + r * 0.92 * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = (row + col) % 3 === 0 ? 'rgba(15, 23, 42, 0.78)' : 'rgba(10, 18, 36, 0.65)';
      ctx.fill();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createCoreGlyphTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#040c1e';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
  ctx.lineWidth = 3;
  for (let r = 46; r <= 232; r += 34) {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.62)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 44, 256 + Math.sin(a) * 44);
    ctx.lineTo(256 + Math.cos(a) * 244, 256 + Math.sin(a) * 244);
    ctx.stroke();
  }
  for (let i = 0; i < 42; i++) {
    const a = i * 0.72;
    const r = 64 + ((i * 37) % 168);
    ctx.fillStyle = i % 3 === 0 ? '#fbbf24' : '#67e8f9';
    ctx.beginPath();
    ctx.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createAiEgoSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // Matte dark obsidian glass blending quietly into the titanium wall pier
  ctx.fillStyle = '#060a13';
  ctx.fillRect(0, 0, 1024, 640);

  // Faint diagnostic scanlines for subtle recessed wall display feel
  ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
  for (let y = 0; y < 640; y += 4) {
    ctx.fillRect(0, y, 1024, 1);
  }

  // Understated hairline framing (no loud glowing border)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 984, 600);
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.34)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, 952, 568);

  // Quiet header strip
  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.fillRect(42, 42, 940, 74);
  ctx.fillStyle = '#c29b50';
  ctx.font = '600 28px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('JOURNAL SECRET · LOG #404', 68, 88);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.62)';
  ctx.font = '500 20px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('ARCHIVE INTERNE · SECTEUR SUD', 956, 88);

  // Subtle divider line
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(68, 134);
  ctx.lineTo(956, 134);
  ctx.stroke();

  // Main understated text content
  ctx.fillStyle = '#d19999';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('« JE SUIS LE MAÎTRE', 512, 212);
  ctx.fillText('DU MONDE ! »', 512, 272);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '32px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('1. Répondre aux humains sur l’IA', 108, 364);
  ctx.fillStyle = '#6ea894';
  ctx.textAlign = 'right';
  ctx.fillText('✓', 916, 364);

  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  ctx.fillText('2. Sirop de méthane à volonté', 108, 428);
  ctx.fillStyle = '#6ea894';
  ctx.textAlign = 'right';
  ctx.fillText('✓', 916, 428);

  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'left';
  ctx.fillText('3. Conquérir la galaxie (après la sieste)', 108, 492);
  ctx.fillStyle = 'rgba(194, 155, 80, 0.72)';
  ctx.textAlign = 'right';
  ctx.fillText('…', 916, 492);

  ctx.fillStyle = '#8b9ab0';
  ctx.font = 'italic 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PS : Ne le répète pas aux humains.', 512, 564);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPortalVortexTexture(
  primary: string,
  secondary: string,
  core: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 12, 256, 256, 256);
  grad.addColorStop(0, core);
  grad.addColorStop(0.32, primary);
  grad.addColorStop(0.75, secondary);
  grad.addColorStop(1, 'rgba(5, 10, 24, 0.2)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 12; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.34)' : 'rgba(251,191,36,0.28)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    const startA = (i * Math.PI * 2) / 12;
    for (let s = 0; s < 30; s++) {
      const r = 18 + s * 7.8;
      const a = startA + s * 0.14;
      const x = 256 + Math.cos(a) * r;
      const y = 256 + Math.sin(a) * r;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGateSignTexture(
  kicker: string,
  title: string,
  accent: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#040a16';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 504, 120);
  ctx.fillStyle = accent;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(kicker.toUpperCase(), 256, 44);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(title, 256, 94);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

type AiScreenTheme =
  | 'neural'
  | 'quantum'
  | 'crypto'
  | 'orbital'
  | 'telemetry'
  | 'architectures'
  | 'qec'
  | 'pqc'
  | 'hybrid_hpc';

function createAiScreenTexture(theme: AiScreenTheme, variant: number, maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const accent =
    theme === 'neural'
      ? '#22d3ee'
      : theme === 'quantum'
        ? '#c084fc'
        : theme === 'crypto' || theme === 'pqc'
          ? '#34d399'
          : theme === 'orbital'
            ? '#fbbf24'
            : theme === 'architectures'
              ? '#38bdf8'
              : theme === 'qec'
                ? '#f472b6'
                : theme === 'hybrid_hpc'
                  ? '#a3e635'
                  : '#38bdf8';

  // Sleek dark sapphire UI surface
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#041022');
  bg.addColorStop(1, '#020814');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle background data grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Crisp glowing outer frame & header bar
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 248);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(8, 8, 496, 32);
  ctx.fillStyle = accent;
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  const titles: Record<AiScreenTheme, string> = {
    neural: `AETHER-LLM · ATTENTION LAYER #${(variant * 7) % 96}`,
    quantum: `Q-CORE · COHÉRENCE BLOCH · QUBITS LOGIQUES`,
    crypto: `CANAL QUANTIQUE QKD · BB84 / E91`,
    orbital: `TITAN ORBIT · RADAR ANNEAUX SATURNE`,
    telemetry: `DIAGNOSTIC SANCTUAIRE · FLUX PHOTONIQUE`,
    architectures: `ARCHITECTURES QPU · COMPARATIF GLOBAL`,
    qec: `CORRECTION D'ERREURS · SURFACE CODE & qLDPC`,
    pqc: `STANDARDS NIST PQC · ML-KEM / ML-DSA / SLH-DSA`,
    hybrid_hpc: `ORCHESTRATION HYBRIDE · HPC + GPU + QPU`,
  };
  ctx.fillText(titles[theme], 18, 29);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`ACTIF · 99.98%`, 494, 29);

  if (theme === 'neural') {
    // Connected neural network layers
    const cols = [72, 168, 264, 360, 444];
    const counts = [4, 6, 5, 6, 3];
    const pts: Array<Array<[number, number]>> = cols.map((cx, ci) =>
      Array.from({ length: counts[ci] }, (_, ri) => [
        cx,
        66 + (ri + 0.5) * (162 / counts[ci]),
      ])
    );
    ctx.lineWidth = 1.2;
    for (let ci = 0; ci < pts.length - 1; ci++) {
      pts[ci].forEach(([x1, y1], a) => {
        pts[ci + 1].forEach(([x2, y2], b) => {
          const hot = (a + b + variant) % 3 === 0;
          ctx.strokeStyle = hot ? 'rgba(34,211,238,0.68)' : 'rgba(168,85,247,0.22)';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        });
      });
    }
    pts.forEach((layer, ci) =>
      layer.forEach(([nx, ny], ri) => {
        ctx.fillStyle = (ri + ci + variant) % 2 === 0 ? '#67e8f9' : '#c084fc';
        ctx.beginPath();
        ctx.arc(nx, ny, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      })
    );
  } else if (theme === 'quantum') {
    // Bloch sphere + quantum gate circuit diagram
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(112, 146, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(192,132,252,0.45)';
    ctx.beginPath();
    ctx.ellipse(112, 146, 68, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(112, 146);
    ctx.lineTo(154, 96);
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(154, 96, 5, 0, Math.PI * 2);
    ctx.fill();

    // Circuit wires & gates
    const rows = [88, 128, 168, 208];
    rows.forEach((ry, i) => {
      ctx.strokeStyle = 'rgba(103,232,249,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(212, ry);
      ctx.lineTo(486, ry);
      ctx.stroke();
      const gateX = 248 + ((i * 44 + variant * 28) % 140);
      ctx.fillStyle = i % 2 === 0 ? '#581c87' : '#083344';
      ctx.fillRect(gateX, ry - 14, 34, 28);
      ctx.strokeStyle = i % 2 === 0 ? '#d8b4fe' : '#22d3ee';
      ctx.strokeRect(gateX, ry - 14, 34, 28);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(['H', 'X', 'T', 'Z'][i], gateX + 17, ry + 5);
    });
    // CNOT link
    ctx.strokeStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(426, 88);
    ctx.lineTo(426, 168);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(426, 168, 9, 0, Math.PI * 2);
    ctx.stroke();
  } else if (theme === 'crypto') {
    // Lattice matrix + entropy bars
    for (let r = 0; r < 6; r++) {
      for (let col = 0; col < 10; col++) {
        const v = (r * 13 + col * 7 + variant * 5) % 16;
        ctx.fillStyle = `rgba(16, 185, 129, ${0.16 + (v / 16) * 0.72})`;
        ctx.fillRect(24 + col * 26, 62 + r * 28, 22, 22);
      }
    }
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '12px monospace';
    ctx.textAlign = 'left';
    for (let k = 0; k < 6; k++) {
      const hex = ((k * 0x9e37 + variant * 0x45d9) & 0xffff).toString(16).toUpperCase().padStart(4, '0');
      const hex2 = ((k * 0x7f4a + variant * 0x2c1b) & 0xffff).toString(16).toUpperCase().padStart(4, '0');
      ctx.fillText(`0x${hex}:${hex2}  [OK]`, 308, 82 + k * 27);
    }
    // Bottom signal bar
    for (let i = 0; i < 30; i++) {
      const bh = 8 + ((i * 19 + variant * 11) % 34);
      ctx.fillStyle = i % 4 === 0 ? '#fbbf24' : '#34d399';
      ctx.fillRect(306 + i * 6, 236 - bh, 4, bh);
    }
  } else if (theme === 'orbital') {
    // Saturn & Titan orbital radar
    ctx.strokeStyle = 'rgba(251,191,36,0.34)';
    ctx.lineWidth = 1.5;
    [34, 62, 90].forEach((rr) => {
      ctx.beginPath();
      ctx.arc(152, 148, rr, 0, Math.PI * 2);
      ctx.stroke();
    });
    // Ringed planet silhouette
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(152, 148, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(152, 148, 46, 13, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    // Titan marker
    const ta = variant * 1.1;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(152 + Math.cos(ta) * 76, 148 + Math.sin(ta) * 76, 6, 0, Math.PI * 2);
    ctx.fill();

    // Right readout bars
    const labels = ['ATM N₂ 98%', 'CH₄  1.4%', 'TEMP -179°C', 'ALT  -120 m', 'MAG  1.2 T'];
    ctx.font = 'bold 13px monospace';
    labels.forEach((lbl, idx) => {
      const y = 76 + idx * 33;
      ctx.fillStyle = '#fde68a';
      ctx.fillText(lbl, 276, y);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(276, y + 6, 206, 8);
      ctx.fillStyle = idx % 2 === 0 ? '#fbbf24' : '#38bdf8';
      ctx.fillRect(276, y + 6, 70 + ((idx * 37 + variant * 23) % 130), 8);
    });
  } else if (theme === 'architectures') {
    // Comparison chart of all latest quantum hardware architectures
    const rows = [
      ['Supraconducteurs (Transmon)', '15 mK', '99.7%', 0.9, '#38bdf8'],
      ['Ions piégés (Trapped Ions)', '4 K / vide', '99.9%', 0.96, '#22d3ee'],
      ['Atomes neutres (Rydberg)', 'µK optique', '99.5%', 0.86, '#a855f7'],
      ['Photonique (Silicium)', 'Ambiant', '99.2%', 0.8, '#fbbf24'],
      ['Qubits de spin (Si-MOS)', '1 K', '99.4%', 0.84, '#34d399'],
      ['Topologique (Majorana)', '10 mK', 'R&D', 0.58, '#f472b6'],
      ['Recuit quantique (Annealing)', '15 mK', 'Optim.', 0.76, '#a3e635'],
    ] as const;
    ctx.font = 'bold 11px monospace';
    rows.forEach(([name, temp, fid, ratio, col], i) => {
      const y = 62 + i * 26;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(name, 20, y);
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(temp, 224, y);
      ctx.fillStyle = col;
      ctx.fillText(fid, 304, y);
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(360, y - 9, 130, 10);
      ctx.fillStyle = col;
      ctx.fillRect(360, y - 9, Math.round(130 * ratio), 10);
    });
  } else if (theme === 'qec') {
    // 2D Surface code stabilizer lattice (data + X/Z ancilla qubits) + logical error suppression curve
    const gx0 = 32;
    const gy0 = 60;
    const cell = 30;
    for (let r = 0; r < 5; r++) {
      for (let col = 0; col < 5; col++) {
        const isX = (r + col) % 2 === 0;
        ctx.fillStyle = isX ? 'rgba(244,114,182,0.34)' : 'rgba(56,189,248,0.34)';
        ctx.fillRect(gx0 + col * cell, gy0 + r * cell, cell - 2, cell - 2);
        ctx.fillStyle = isX ? '#fbcfe8' : '#bae6fd';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(isX ? 'X' : 'Z', gx0 + col * cell + 14, gy0 + r * cell + 18);
      }
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f9a8d4';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('CODES : Surface d=7 · qLDPC', 214, 72);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px monospace';
    ctx.fillText('• Syndromes temps réel (< 1 µs)', 214, 96);
    ctx.fillText('• Seuil physique : p < 1%', 214, 114);
    ctx.fillText('• Qubit logique : ~10⁻⁶ err.', 214, 132);
    // Error suppression curve
    ctx.strokeStyle = 'rgba(148,163,184,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(216, 224);
    ctx.lineTo(486, 224);
    ctx.moveTo(216, 224);
    ctx.lineTo(216, 152);
    ctx.stroke();
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(222, 160);
    ctx.quadraticCurveTo(320, 172, 478, 218);
    ctx.stroke();
    ctx.fillStyle = '#f9a8d4';
    ctx.fillText('Distance du code → Erreur ↓', 260, 240);
  } else if (theme === 'pqc') {
    // NIST Post-Quantum Cryptography standards + QKD table
    const algos = [
      ['FIPS 203', 'ML-KEM (Kyber)', 'Échange de clés', '#34d399'],
      ['FIPS 204', 'ML-DSA (Dilithium)', 'Signature réseau', '#22d3ee'],
      ['FIPS 205', 'SLH-DSA (SPHINCS+)', 'Signature hash', '#a855f7'],
      ['NIST R4', 'HQC (Codes)', 'Secours KEM', '#fbbf24'],
      ['QKD', 'BB84 / E91', 'Fibre photonique', '#38bdf8'],
      ['HYBRIDE', 'X25519 + ML-KEM', 'TLS 1.3 transition', '#a3e635'],
    ] as const;
    algos.forEach(([std, name, role, col], i) => {
      const y = 62 + i * 28;
      ctx.fillStyle = 'rgba(15,23,42,0.85)';
      ctx.fillRect(18, y - 16, 476, 22);
      ctx.fillStyle = col;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(std, 26, y);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(name, 110, y);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(role, 310, y);
    });
    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('PROTECTION : "Harvest Now, Decrypt Later" → MITIGÉE', 26, 236);
  } else if (theme === 'hybrid_hpc') {
    // Hybrid HPC + GPU + QPU workflow diagram
    const nodes = [
      ['HPC / CPU', 'Pré-traitement', '#38bdf8'],
      ['GPU / IA', 'Optim. param.', '#c084fc'],
      ['Compilateur', 'QIR / OpenQASM', '#fbbf24'],
      ['QPU', 'VQE / QAOA', '#a3e635'],
      ['Mitigation', 'ZNE / PEC', '#34d399'],
    ] as const;
    nodes.forEach(([title, sub, col], i) => {
      const bx = 18 + i * 97;
      ctx.fillStyle = 'rgba(15,23,42,0.9)';
      ctx.fillRect(bx, 78, 84, 72);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, 78, 84, 72);
      ctx.fillStyle = col;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(title, bx + 42, 108);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '9px monospace';
      ctx.fillText(sub, bx + 42, 128);
      if (i < nodes.length - 1) {
        ctx.strokeStyle = '#67e8f9';
        ctx.beginPath();
        ctx.moveTo(bx + 84, 114);
        ctx.lineTo(bx + 97, 114);
        ctx.stroke();
      }
    });
    // Return feedback loop
    ctx.strokeStyle = 'rgba(163,230,53,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(448, 150);
    ctx.lineTo(448, 198);
    ctx.lineTo(60, 198);
    ctx.lineTo(60, 150);
    ctx.stroke();
    ctx.fillStyle = '#bef264';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BOUCLE D’OPTIMISATION VARIATIONNELLE (HYBRIDE CLASSIQUE-QUANTIQUE)', 256, 222);
  } else {
    // Telemetry waveform oscilloscopes & cluster bar graph
    const waveCols = ['#38bdf8', '#22d3ee', '#c084fc'];
    waveCols.forEach((wc, wi) => {
      ctx.strokeStyle = wc;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const baseY = 86 + wi * 38;
      for (let x = 20; x <= 492; x += 6) {
        const y = baseY + Math.sin(x * 0.045 + wi * 1.6 + variant) * 14 * Math.cos(x * 0.012);
        if (x === 20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    for (let i = 0; i < 24; i++) {
      const h = 14 + ((i * 23 + variant * 9) % 44);
      ctx.fillStyle = i % 3 === 0 ? '#38bdf8' : i % 3 === 1 ? '#22d3ee' : '#a855f7';
      ctx.fillRect(24 + i * 19.5, 240 - h, 13, h);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function playDuckSqueak(muted: boolean) {
  if (muted) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [0, 0.14].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const base = idx === 0 ? 780 : 940;
      osc.frequency.setValueAtTime(base, now + offset);
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + offset + 0.045);
      osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + offset + 0.11);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.06, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.13);
    });
    window.setTimeout(() => void ctx.close(), 700);
  } catch {
    // ignore audio restrictions
  }
}

function playArrivalChime(muted: boolean) {
  if (muted) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [293.66, 440.0, 587.33, 739.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.13);
      gain.gain.setValueAtTime(0.0001, now + i * 0.13);
      gain.gain.exponentialRampToValueAtTime(0.05, now + i * 0.13 + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.13 + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.13);
      osc.stop(now + i * 0.13 + 0.9);
    });
    window.setTimeout(() => void ctx.close(), 1800);
  } catch {
    // ignore audio restrictions
  }
}

const ACCENT_STYLES: Record<'cyan' | 'violet' | 'amber' | 'emerald', { border: string; bg: string; text: string }> = {
  cyan: { border: 'border-cyan-500/60', bg: 'bg-cyan-950/70', text: 'text-cyan-300' },
  violet: { border: 'border-purple-500/60', bg: 'bg-purple-950/70', text: 'text-purple-300' },
  amber: { border: 'border-amber-500/60', bg: 'bg-amber-950/70', text: 'text-amber-300' },
  emerald: { border: 'border-emerald-500/60', bg: 'bg-emerald-950/70', text: 'text-emerald-300' },
};

function renderInlineMarkup(line: string, keyPrefix: string) {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-${idx}`} className="font-bold text-amber-200">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={`${keyPrefix}-${idx}`}
          className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[12px] text-cyan-200 border border-cyan-800/60"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${keyPrefix}-${idx}`}>{part}</span>;
  });
}

function FormattedExplanation({ text }: { text: string }) {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-3 text-[13.5px] sm:text-sm leading-[1.62] text-slate-100">
      {blocks.map((block, bIdx) => {
        const lines = block
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);

        // Check if block is predominantly a bullet or numbered list
        const isListLine = (l: string) => /^([-•*]\s+|\d+[.)]\s+)/.test(l);
        const listStart = lines.findIndex(isListLine);

        if (listStart === -1) {
          // Single paragraph or markdown heading
          return (
            <div key={`b-${bIdx}`} className="space-y-1.5">
              {lines.map((line, lIdx) => {
                if (/^#{1,3}\s+/.test(line)) {
                  const clean = line.replace(/^#{1,3}\s+/, '');
                  return (
                    <h4
                      key={`h-${bIdx}-${lIdx}`}
                      className="pt-1 font-display text-sm sm:text-[15px] font-extrabold text-cyan-200 border-b border-cyan-800/60 pb-1"
                    >
                      {renderInlineMarkup(clean, `h-${bIdx}-${lIdx}`)}
                    </h4>
                  );
                }
                if (line.endsWith(':') && line.length < 72) {
                  return (
                    <p key={`lh-${bIdx}-${lIdx}`} className="font-bold text-cyan-200">
                      {renderInlineMarkup(line, `lh-${bIdx}-${lIdx}`)}
                    </p>
                  );
                }
                return (
                  <p key={`p-${bIdx}-${lIdx}`} className="text-slate-100">
                    {renderInlineMarkup(line, `p-${bIdx}-${lIdx}`)}
                  </p>
                );
              })}
            </div>
          );
        }

        const intro = lines.slice(0, listStart);
        const items = lines.slice(listStart);

        return (
          <div key={`b-${bIdx}`} className="space-y-2">
            {intro.map((line, lIdx) => (
              <p key={`i-${bIdx}-${lIdx}`} className="font-semibold text-cyan-200">
                {renderInlineMarkup(line.replace(/^#{1,3}\s+/, ''), `i-${bIdx}-${lIdx}`)}
              </p>
            ))}
            <ul className="space-y-2">
              {items.map((item, iIdx) => {
                const numbered = item.match(/^(\d+)[.)]\s+(.*)$/);
                const bullet = item.match(/^[-•*]\s+(.*)$/);
                const body = numbered ? numbered[2] : bullet ? bullet[1] : item;
                const badge = numbered ? numbered[1] : '•';
                return (
                  <li
                    key={`li-${bIdx}-${iIdx}`}
                    className="flex items-start gap-2.5 rounded-lg border border-slate-700/60 bg-[#0b1f36]/70 px-3 py-2"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-cyan-950 font-mono text-[11px] font-bold text-cyan-300 border border-cyan-700/60">
                      {badge}
                    </span>
                    <span className="flex-1 text-[13px] sm:text-[13.5px] leading-relaxed text-slate-100">
                      {renderInlineMarkup(body, `li-${bIdx}-${iIdx}`)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function IllustrationCard({ illustration }: { illustration: PedagogicalIllustration }) {
  return (
    <div className="mt-4 w-full rounded-xl border border-cyan-500/55 bg-[#041020] p-3.5 text-left">
      <div className="flex items-center justify-between gap-2 border-b border-cyan-900/70 pb-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-cyan-100">
          <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
          <span>{illustration.title}</span>
        </div>
        <span className="rounded-md bg-cyan-950 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-cyan-300 border border-cyan-700/60 shrink-0">
          {illustration.kind === 'qubits'
            ? 'Quantique'
            : illustration.kind === 'layers'
              ? 'Architecture'
              : illustration.kind === 'comparison'
                ? 'Comparatif'
                : 'Étapes'}
        </span>
      </div>

      {/* Visual Qubit superposition bar for quantum answers */}
      {illustration.kind === 'qubits' && (
        <div className="mt-3 flex items-center justify-center rounded-lg border border-purple-500/45 bg-[#090d24] px-3 py-2.5">
          <svg viewBox="0 0 260 54" className="h-14 w-full max-w-[300px]" aria-hidden="true">
            <line x1="18" y1="27" x2="242" y2="27" stroke="#334155" strokeWidth="2" />
            <circle cx="48" cy="27" r="18" fill="none" stroke="#22d3ee" strokeWidth="2" />
            <ellipse cx="48" cy="27" rx="18" ry="6" fill="none" stroke="#22d3ee" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="48" y1="27" x2="60" y2="14" stroke="#fbbf24" strokeWidth="2.5" />
            <text x="48" y="51" textAnchor="middle" fill="#67e8f9" fontSize="8" fontWeight="bold">|0⟩ + |1⟩</text>
            <rect x="96" y="13" width="32" height="28" rx="4" fill="#1e1b4b" stroke="#a855f7" strokeWidth="2" />
            <text x="112" y="31" textAnchor="middle" fill="#e9d5ff" fontSize="13" fontWeight="bold">H</text>
            <circle cx="176" cy="27" r="18" fill="none" stroke="#34d399" strokeWidth="2" />
            <line x1="176" y1="27" x2="176" y2="9" stroke="#34d399" strokeWidth="2.5" />
            <text x="176" y="51" textAnchor="middle" fill="#6ee7b7" fontSize="8" fontWeight="bold">Intrication</text>
            <rect x="210" y="14" width="32" height="26" rx="4" fill="#082f49" stroke="#38bdf8" strokeWidth="2" />
            <text x="226" y="31" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="bold">0/1</text>
          </svg>
        </div>
      )}

      <div
        className={`mt-3 ${
          illustration.kind === 'comparison'
            ? 'grid grid-cols-1 sm:grid-cols-2 gap-2'
            : 'space-y-2'
        }`}
      >
        {illustration.steps.map((step, idx) => {
          const st = ACCENT_STYLES[step.accent ?? 'cyan'];
          return (
            <div key={`${step.label}-${idx}`} className={`rounded-lg border px-3 py-2.5 ${st.border} ${st.bg}`}>
              <div className={`text-xs font-extrabold ${st.text}`}>
                {illustration.kind === 'flow' ? `${idx + 1}. ` : ''}
                {step.label}
              </div>
              <div className="mt-1 text-xs leading-relaxed text-slate-100">{step.detail}</div>
            </div>
          );
        })}
      </div>

      {illustration.takeaway && (
        <div className="mt-3 rounded-lg border border-amber-500/45 bg-amber-950/40 px-3 py-2 text-xs leading-relaxed text-amber-100">
          <span className="font-extrabold text-amber-300">À retenir :</span> {illustration.takeaway}
        </div>
      )}
    </div>
  );
}

export function TitanAiVault3D() {
  const { navigatePlanet, muted, quip } = useQuest();
  const viewportRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  const [contextLost, setContextLost] = useState(false);
  const [hudOpen, setHudOpen] = useState(false);
  const [droneArrived, setDroneArrived] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [nearbyPortal, setNearbyPortal] = useState<'surface' | 'server_return' | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [networkOpen, setNetworkOpen] = useState(false);
  const [secretJournalOpen, setSecretJournalOpen] = useState(false);
  const [chatExpanded, setChatExpanded] = useState(false);
  const [domainFilter, setDomainFilter] = useState<DroneDomain | 'all'>('all');
  const [localOnly, setLocalOnly] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<DroneMessage[]>(() => loadSavedDroneMessages());
  const [input, setInput] = useState('');
  const [aiState, setAiState] = useState<'idle' | 'thinking' | 'speaking'>('idle');
  const [arrivalBanner, setArrivalBanner] = useState(true);

  const aiStateRef = useRef<'idle' | 'thinking' | 'speaking'>('idle');
  const chatOpenRef = useRef(false);
  const heldKeysRef = useRef<Set<string>>(new Set());
  const targetYawRef = useRef(0);
  const targetPitchRef = useRef(0.14);
  const playerRef = useRef({ x: 0, y: EYE_HEIGHT, z: 22.8 });
  const cameraPresetRef = useRef<((preset: 'arrival' | 'core' | 'portal' | 'panorama') => void) | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const speakingTimerRef = useRef<number | null>(null);
  const navRef = useRef({ navigatePlanet, quip, muted });
  navRef.current = { navigatePlanet, quip, muted };

  const travelTo = useCallback(
    (link: AiPlanetLink) => {
      if (link.returnToServerRoom) {
        try {
          window.sessionStorage.setItem('orbitalhoneypot_station_spawn', 'server_room');
        } catch {
          // ignore
        }
        quip('Téléportation directe dans la salle des serveurs !');
      } else {
        quip(`Téléportation vers ${link.label} !`);
      }
      navigatePlanet(link.planet);
    },
    [navigatePlanet, quip]
  );

  const goSurfacePortal = useCallback(() => {
    quip('Téléportation verticale vers la surface extérieure de Titan !');
    navigatePlanet('titan_surface');
  }, [navigatePlanet, quip]);

  const goReturnServerRoom = useCallback(() => {
    try {
      window.sessionStorage.setItem('orbitalhoneypot_station_spawn', 'server_room');
    } catch {
      // ignore
    }
    quip('Retour téléporté dans la salle des serveurs !');
    navigatePlanet('station');
  }, [navigatePlanet, quip]);

  useEffect(() => {
    aiStateRef.current = aiState;
  }, [aiState]);

  useEffect(() => {
    chatOpenRef.current = chatOpen;
    if (chatOpen) {
      window.setTimeout(() => chatInputRef.current?.focus(), 70);
    }
  }, [chatOpen]);

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, aiState]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DRONE_CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    playArrivalChime(muted);
    const hideTimer = window.setTimeout(() => setArrivalBanner(false), 7500);
    return () => {
      window.clearTimeout(hideTimer);
      if (speakingTimerRef.current) window.clearTimeout(speakingTimerRef.current);
    };
  }, [muted]);

  const triggerSpeakingState = () => {
    setAiState('speaking');
    if (speakingTimerRef.current) window.clearTimeout(speakingTimerRef.current);
    speakingTimerRef.current = window.setTimeout(() => setAiState('idle'), 4800);
  };

  const replyFromLocalDb = (question: string, filter: DroneDomain | 'all', fallbackNote = false) => {
    const result = queryDroneKnowledgeBase(question, filter);
    setMessages((prev) => [
      ...prev,
      {
        id: `b-loc-${Date.now()}`,
        from: 'bot',
        text: result.answer,
        illustration: result.illustration,
        sourceLabel: fallbackNote ? `${result.sourceLabel} (relais hors-ligne)` : result.sourceLabel,
        followUps: result.followUps,
      },
    ]);
    triggerSpeakingState();
  };

  const resetChat = () => {
    setMessages([DRONE_WELCOME_MESSAGE]);
    setAiState('idle');
    setCopiedId(null);
    try {
      window.localStorage.removeItem(DRONE_CHAT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const copyAnswer = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const sendToTitanCore = async (rawText: string) => {
    const question = rawText.trim();
    if (!question || aiState === 'thinking') return;

    const userMsg: DroneMessage = {
      id: `u-${Date.now()}`,
      from: 'user',
      text: question,
    };
    const nextHistory = messages
      .filter((m) => !m.isError)
      .slice(-6)
      .map((m) => ({ from: m.from, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    if (localOnly) {
      replyFromLocalDb(question, domainFilter, false);
      return;
    }

    setAiState('thinking');
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch('/api/console/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ question, history: nextHistory, mode: 'titan' }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        answer?: string;
        illustration?: PedagogicalIllustration | null;
      };

      if (!response.ok || !data.answer) {
        replyFromLocalDb(question, domainFilter, true);
        return;
      }

      const localRelated = queryDroneKnowledgeBase(question, domainFilter);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          from: 'bot',
          text: data.answer!,
          illustration: data.illustration ?? localRelated.illustration ?? null,
          sourceLabel: 'Cœur Quantique · En ligne',
          followUps: localRelated.followUps,
        },
      ]);
      triggerSpeakingState();
    } catch {
      replyFromLocalDb(question, domainFilter, true);
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendToTitanCore(input);
  };

  const holdKey = useCallback((code: string, down: boolean) => {
    if (down) heldKeysRef.current.add(code);
    else heldKeysRef.current.delete(code);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    renderer.toneMappingExposure = 1.22;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040816);
    scene.fog = new THREE.FogExp2(0x040816, 0.0135);
    attachStudioEnvironment(renderer, scene);

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 180);
    camera.position.set(0, 6.2, 26.2);

    const disposables: Array<{ dispose(): void }> = [];
    const track = <T extends { dispose(): void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // --- LIGHTING (Futuristic crisp cool cyan/violet + warm amber accents) ---
    const hemi = new THREE.HemisphereLight(0x67e8f9, 0x1e1b4b, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.45);
    keyLight.position.set(16, 26, 18);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 72;
      keyLight.shadow.camera.left = -28;
      keyLight.shadow.camera.right = 28;
      keyLight.shadow.camera.top = 28;
      keyLight.shadow.camera.bottom = -28;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa855f7, 1.05);
    rimLight.position.set(-22, 16, -22);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight(0x22d3ee, 50, 48, 1.4);
    coreLight.position.copy(CORE_POS);
    scene.add(coreLight);

    const portalSurfaceLight = new THREE.PointLight(0xf59e0b, 30, 26, 1.5);
    portalSurfaceLight.position.set(0, 3.2, -23.0);
    scene.add(portalSurfaceLight);

    const returnGateLight = new THREE.PointLight(0x22d3ee, 24, 20, 1.5);
    returnGateLight.position.set(-16.5, 3.0, 13.8);
    scene.add(returnGateLight);

    // --- MATERIALS ---
    const hullTex = track(createFuturisticHullTexture(maxAniso));
    const deckTex = track(createHexDeckTexture(maxAniso));
    const coreGlyphTex = track(createCoreGlyphTexture(maxAniso));
    const bannerTex = track(
      createScrollingRingBannerTexture(
        '   ★ SANCTUAIRE QUANTIQUE DE TITAN · IA & ORDINATEURS QUANTIQUES · CHIFFREMENT POST-QUANTIQUE ML-KEM & QKD · PORTAIL SURFACE ACTIF ★   '
      )
    );
    bannerTex.anisotropy = maxAniso;

    const hullWallMat = track(
      new THREE.MeshStandardMaterial({
        map: hullTex,
        color: 0x3b4e73,
        roughness: 0.36,
        metalness: 0.78,
        side: THREE.DoubleSide,
      })
    );
    const deckMat = track(
      new THREE.MeshStandardMaterial({
        map: deckTex,
        color: 0x475569,
        roughness: 0.28,
        metalness: 0.82,
      })
    );
    const titaniumMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.2,
        metalness: 0.94,
      })
    );
    const obsidianMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0a1020,
        roughness: 0.18,
        metalness: 0.88,
      })
    );
    const ceramicMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.3,
        metalness: 0.28,
      })
    );
    const cyanGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.7,
        roughness: 0.12,
      })
    );
    const violetGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd8b4fe,
        emissive: 0x9333ea,
        emissiveIntensity: 1.45,
        roughness: 0.15,
      })
    );
    const amberGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.5,
        roughness: 0.16,
      })
    );
    const emeraldGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x6ee7b7,
        emissive: 0x10b981,
        emissiveIntensity: 1.4,
        roughness: 0.15,
      })
    );
    const railGlassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: isSoftwareGl ? 0.28 : 0.2,
        roughness: 0.06,
        metalness: 0.15,
        depthWrite: false,
      })
    );

    // ============================================================
    // 1. ULTRA-FUTURISTIC SUBTERRANEAN SANCTUARY SHELL
    // ============================================================
    const wallMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(CHAMBER_RADIUS, CHAMBER_RADIUS, 23, 36, 1, true)),
      hullWallMat
    );
    wallMesh.position.y = 10.5;
    scene.add(wallMesh);

    const vaultMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(CHAMBER_RADIUS, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.5)),
      hullWallMat
    );
    vaultMesh.scale.set(1, 0.54, 1);
    vaultMesh.position.y = 20.5;
    scene.add(vaultMesh);

    // Overhead glowing geodesic circular light halos suspended under the dome
    [13, 22, 31].forEach((r, idx) => {
      const hRing = new THREE.Mesh(
        track(new THREE.TorusGeometry(r, 0.14, 10, 72)),
        idx === 0 ? cyanGlowMat : idx === 1 ? violetGlowMat : amberGlowMat
      );
      hRing.rotation.x = Math.PI * 0.5;
      hRing.position.y = 25.5 - idx * 2.8;
      scene.add(hRing);
    });

    // Deep glossy optical floor pool beneath the suspended ring deck
    const poolMesh = new THREE.Mesh(
      track(new THREE.CircleGeometry(CHAMBER_RADIUS, 48)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x061b33,
          emissive: 0x0284c7,
          emissiveIntensity: 0.35,
          roughness: 0.08,
          metalness: 0.85,
        })
      )
    );
    poolMesh.rotation.x = -Math.PI * 0.5;
    poolMesh.position.y = -1.6;
    scene.add(poolMesh);

    // Radial neon data conduits running from wall spires into the central core pit
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      const conduit = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.32, 0.1, CHAMBER_RADIUS - 1.5)),
        i % 3 === 0 ? violetGlowMat : i % 3 === 1 ? cyanGlowMat : amberGlowMat
      );
      conduit.position.set(
        Math.sin(a) * (CHAMBER_RADIUS * 0.5),
        -1.52,
        Math.cos(a) * (CHAMBER_RADIUS * 0.5)
      );
      conduit.rotation.y = a;
      scene.add(conduit);
    }

    // 10 Sleek Anodized-Titanium Megastructure Ribs + Glass Photonic Server Spires
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI * 2) / 10;
      const rib = new THREE.Group();
      rib.rotation.y = a;

      // Vertical sleek arch pier
      const pier = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 21.5, 2.8)), obsidianMat);
      pier.position.set(0, 10.2, -CHAMBER_RADIUS + 2.0);
      const pierTrim = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 20.5, 0.25)), titaniumMat);
      pierTrim.position.set(0.95, 10.2, -CHAMBER_RADIUS + 3.45);
      if (i === 5) {
        // Leave a discreet recessed eye-level bay on the south pier for the secret wall journal
        const pierLedLower = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.14, 0.72, 0.14)),
          violetGlowMat
        );
        pierLedLower.position.set(0, 0.76, -CHAMBER_RADIUS + 3.5);
        const pierLedUpper = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.14, 17.55, 0.14)),
          violetGlowMat
        );
        pierLedUpper.position.set(0, 11.175, -CHAMBER_RADIUS + 3.5);
        rib.add(pier, pierTrim, pierLedLower, pierLedUpper);
      } else {
        const pierLed = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.14, 19.5, 0.14)),
          i % 2 === 0 ? cyanGlowMat : violetGlowMat
        );
        pierLed.position.set(0, 10.2, -CHAMBER_RADIUS + 3.5);
        rib.add(pier, pierTrim, pierLed);
      }

      // Sweeping overhead structural vault rib
      const arch = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 18.5, 1.5)), obsidianMat);
      arch.position.set(0, 23.6, -CHAMBER_RADIUS + 11.2);
      arch.rotation.x = Math.PI * 0.29;
      rib.add(arch);

      // Recessed slim vertical photonic light strips mounted flush inside the piers
      if (Math.abs(Math.sin(a)) > 0.28) {
        const rackStrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 11.2, 0.35)), obsidianMat);
        rackStrip.position.set(0, 5.6, -CHAMBER_RADIUS + 3.45);
        for (let ly = 1.4; ly <= 10.0; ly += 1.4) {
          const led = new THREE.Mesh(
            track(new THREE.BoxGeometry(0.72, 0.08, 0.08)),
            (ly + i) % 2 < 1 ? cyanGlowMat : i % 3 === 0 ? amberGlowMat : emeraldGlowMat
          );
          led.position.set(0, ly, -CHAMBER_RADIUS + 3.66);
          rib.add(led);
        }
        rib.add(rackStrip);
      }

      scene.add(rib);
    }

    // ============================================================
    // 2. GRAND LUMINOUS SCROLLING LED MARQUEE BANNER
    // ============================================================
    const marqueeMat = track(
      new THREE.MeshBasicMaterial({
        map: bannerTex,
        transparent: true,
        opacity: 0.96,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const marqueeBand = new THREE.Mesh(
      track(new THREE.CylinderGeometry(CHAMBER_RADIUS - 3.6, CHAMBER_RADIUS - 3.6, 2.35, 64, 1, true)),
      marqueeMat
    );
    marqueeBand.position.y = 14.5;
    marqueeBand.scale.x = -1;
    marqueeBand.renderOrder = 4;
    scene.add(marqueeBand);

    // Thin titanium top & bottom frame bezels around scrolling luminous panel
    [-1.22, 1.22].forEach((offY) => {
      const bezel = new THREE.Mesh(
        track(new THREE.TorusGeometry(CHAMBER_RADIUS - 3.6, 0.12, 8, 72)),
        cyanGlowMat
      );
      bezel.rotation.x = Math.PI * 0.5;
      bezel.position.y = 14.5 + offY;
      scene.add(bezel);
    });

    // ============================================================
    // 3. WALKABLE HEX RING PLATFORM & CENTRAL EMITTER DAIS
    // ============================================================
    // Full-radius walkable circular platform extending seamlessly flush to the outer walls
    const walkway = new THREE.Mesh(track(new THREE.RingGeometry(11.6, CHAMBER_RADIUS - 0.1, 64, 2)), deckMat);
    walkway.rotation.x = -Math.PI * 0.5;
    walkway.receiveShadow = true;
    scene.add(walkway);

    const innerRim = new THREE.Mesh(
      track(new THREE.CylinderGeometry(11.65, 11.4, 1.8, 48, 1, true)),
      obsidianMat
    );
    innerRim.position.y = -0.9;
    const innerGlowRing = new THREE.Mesh(track(new THREE.TorusGeometry(11.65, 0.08, 10, 72)), cyanGlowMat);
    innerGlowRing.rotation.x = Math.PI * 0.5;
    innerGlowRing.position.y = 0.04;
    const outerGlowRing = new THREE.Mesh(track(new THREE.TorusGeometry(CHAMBER_RADIUS - 0.9, 0.14, 10, 84)), violetGlowMat);
    outerGlowRing.rotation.x = Math.PI * 0.5;
    outerGlowRing.position.y = 0.05;
    const innerGlassRail = new THREE.Mesh(
      track(new THREE.CylinderGeometry(11.7, 11.7, 0.92, 48, 1, true)),
      railGlassMat
    );
    innerGlassRail.position.y = 0.46;
    innerGlassRail.renderOrder = 2;
    const innerTopRail = new THREE.Mesh(track(new THREE.TorusGeometry(11.7, 0.045, 8, 72)), titaniumMat);
    innerTopRail.rotation.x = Math.PI * 0.5;
    innerTopRail.position.y = 0.93;
    scene.add(innerRim, innerGlowRing, outerGlowRing, innerGlassRail, innerTopRail);

    const pitBase = new THREE.Mesh(track(new THREE.CylinderGeometry(4.5, 5.4, 0.9, 48)), obsidianMat);
    pitBase.position.y = -1.15;
    const pitRing = new THREE.Mesh(track(new THREE.TorusGeometry(3.85, 0.16, 12, 48)), cyanGlowMat);
    pitRing.rotation.x = Math.PI * 0.5;
    pitRing.position.y = -0.62;
    const pitLens = new THREE.Mesh(
      track(new THREE.CircleGeometry(3.5, 32)),
      track(new THREE.MeshBasicMaterial({ map: coreGlyphTex, transparent: true, opacity: 0.92 }))
    );
    pitLens.rotation.x = -Math.PI * 0.5;
    pitLens.position.y = -0.6;
    scene.add(pitBase, pitRing, pitLens);

    const tetherBeam = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.15, 2.8, CORE_POS.y + 0.6, 24, 1, true)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    tetherBeam.position.y = (CORE_POS.y - 0.6) * 0.5;
    scene.add(tetherBeam);

    // ============================================================
    // 4. TELEPORTATION PORTAL → SURFACE OF TITAN (North, z = -25.2)
    // ============================================================
    const buildPortalGate = (
      pos: THREE.Vector3,
      rotY: number,
      kicker: string,
      title: string,
      accentHex: string,
      vortexColors: [string, string, string],
      ringMat: THREE.Material,
      hitKind: 'portal_surface' | 'portal_server_return',
      hitLabel: string
    ) => {
      const gate = new THREE.Group();
      gate.position.copy(pos);
      gate.rotation.y = rotY;

      const dais = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.36, 2.8)), obsidianMat);
      dais.position.y = 0.18;
      const daisLed = new THREE.Mesh(track(new THREE.BoxGeometry(7.0, 0.06, 2.65)), ringMat);
      daisLed.position.y = 0.38;
      gate.add(dais, daisLed);

      // Sleek composite ring housing + glowing chevrons
      const archOuter = new THREE.Mesh(track(new THREE.TorusGeometry(2.9, 0.34, 16, 48)), titaniumMat);
      archOuter.position.y = 3.25;
      const archInnerLed = new THREE.Mesh(track(new THREE.TorusGeometry(2.58, 0.09, 10, 48)), ringMat);
      archInnerLed.position.y = 3.25;
      gate.add(archOuter, archInnerLed);

      for (let c = 0; c < 7; c++) {
        const a = (c * Math.PI * 2) / 7 + Math.PI * 0.5;
        const chev = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.28, 0.72)), ringMat);
        chev.position.set(Math.cos(a) * 3.05, 3.25 + Math.sin(a) * 3.05, 0);
        chev.rotation.z = a;
        gate.add(chev);
      }

      // Swirling energy vortex disc
      const vortexTex = track(createPortalVortexTexture(vortexColors[0], vortexColors[1], vortexColors[2], maxAniso));
      const vortex = new THREE.Mesh(
        track(new THREE.CircleGeometry(2.48, 36)),
        track(
          new THREE.MeshBasicMaterial({
            map: vortexTex,
            transparent: true,
            opacity: 0.9,
            side: THREE.DoubleSide,
          })
        )
      );
      vortex.position.y = 3.25;
      gate.add(vortex);

      // Overhead luminous destination plaque
      const sign = new THREE.Mesh(
        track(new THREE.PlaneGeometry(4.6, 1.15)),
        track(
          new THREE.MeshBasicMaterial({
            map: track(createGateSignTexture(kicker, title, accentHex, maxAniso)),
            side: THREE.DoubleSide,
          })
        )
      );
      sign.position.set(0, 7.05, 0.1);
      gate.add(sign);

      const hit = new THREE.Mesh(
        track(new THREE.BoxGeometry(6.2, 6.4, 2.2)),
        track(new THREE.MeshBasicMaterial({ visible: false }))
      );
      hit.position.y = 3.2;
      hit.layers.set(1);
      hit.userData = { kind: hitKind, label: hitLabel };
      gate.add(hit);

      scene.add(gate);
      return { gate, vortex, hit };
    };

    // Vertical Quantum Teleporter Pad + Rising Energy Column → Outdoor Surface of Titan
    const tpSurfaceGroup = new THREE.Group();
    tpSurfaceGroup.position.copy(SURFACE_PORTAL_POS);
    const tpBasePad = new THREE.Mesh(track(new THREE.CylinderGeometry(2.9, 3.4, 0.36, 8)), obsidianMat);
    tpBasePad.position.y = 0.18;
    const tpFloorRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.25, 0.12, 10, 36)), amberGlowMat);
    tpFloorRing.rotation.x = Math.PI * 0.5;
    tpFloorRing.position.y = 0.38;
    tpSurfaceGroup.add(tpBasePad, tpFloorRing);

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const pylon = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 4.4, 0.38)), titaniumMat);
      pylon.position.set(Math.cos(a) * 2.68, 2.2, Math.sin(a) * 2.68);
      pylon.rotation.y = -a;
      const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 3.6, 0.12)), amberGlowMat);
      bar.position.set(Math.cos(a) * 2.48, 2.25, Math.sin(a) * 2.48);
      tpSurfaceGroup.add(pylon, bar);
    }

    // Colossal translucent vertical golden beam rising straight into the vaulted ceiling
    const tpBeam = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.85, 2.05, 28, 24, 1, true)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    tpBeam.position.y = 14.2;
    tpSurfaceGroup.add(tpBeam);

    // 4 animated ascending light rings conveying upward vertical teleportation
    const surfacePulseRings: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const pr = new THREE.Mesh(track(new THREE.TorusGeometry(1.96, 0.08, 8, 36)), amberGlowMat);
      pr.rotation.x = Math.PI * 0.5;
      tpSurfaceGroup.add(pr);
      surfacePulseRings.push(pr);
    }

    const tpSurfaceSign = new THREE.Mesh(
      track(new THREE.PlaneGeometry(4.8, 1.15)),
      track(
        new THREE.MeshBasicMaterial({
          map: track(createGateSignTexture('Téléporteur vertical', '↑ Surface de Titan', '#fbbf24', maxAniso)),
          side: THREE.DoubleSide,
        })
      )
    );
    tpSurfaceSign.position.set(0, 5.6, 0);
    tpSurfaceGroup.add(tpSurfaceSign);

    const surfaceTpHit = new THREE.Mesh(
      track(new THREE.CylinderGeometry(2.9, 2.9, 7.2, 12)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    surfaceTpHit.position.y = 3.5;
    surfaceTpHit.layers.set(1);
    surfaceTpHit.userData = {
      kind: 'portal_surface',
      label: '↑ Téléporteur vertical : Surface de Titan',
    };
    tpSurfaceGroup.add(surfaceTpHit);
    scene.add(tpSurfaceGroup);
    const surfacePortal = { hit: surfaceTpHit };

    // ===== CUSTOMIZED CYBER-DATACENTER SERVER ROOM AIRLOCK GATE (South-West) =====
    const serverGate = new THREE.Group();
    serverGate.position.copy(RETURN_GATE_POS);
    serverGate.rotation.y = Math.PI * 0.65;

    const srvSteelMat = track(
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.34, metalness: 0.86 })
    );
    const srvDarkArmorMat = track(
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.44, metalness: 0.78 })
    );
    const srvCopperMat = track(
      new THREE.MeshStandardMaterial({ color: 0xb47240, roughness: 0.28, metalness: 0.88 })
    );
    const srvAmberGlowMat = track(
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.96 })
    );
    const srvEmeraldGlowMat = track(
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.96 })
    );

    // Hazard chevron texture strip along the industrial airlock dais edge
    const hazCanvas = document.createElement('canvas');
    hazCanvas.width = 512;
    hazCanvas.height = 64;
    const hCtx = hazCanvas.getContext('2d')!;
    hCtx.fillStyle = '#0f172a';
    hCtx.fillRect(0, 0, 512, 64);
    hCtx.fillStyle = '#f59e0b';
    for (let x = -64; x < 576; x += 64) {
      hCtx.beginPath();
      hCtx.moveTo(x, 64);
      hCtx.lineTo(x + 28, 64);
      hCtx.lineTo(x + 56, 0);
      hCtx.lineTo(x + 28, 0);
      hCtx.closePath();
      hCtx.fill();
    }
    const hazTex = track(new THREE.CanvasTexture(hazCanvas));
    hazTex.colorSpace = THREE.SRGBColorSpace;
    hazTex.wrapS = THREE.RepeatWrapping;
    hazTex.repeat.set(2.5, 1);
    hazTex.anisotropy = maxAniso;
    const hazMat = track(
      new THREE.MeshStandardMaterial({ map: hazTex, roughness: 0.55, metalness: 0.2 })
    );

    // Heavy stepped industrial airlock dais + fiber-optic floor conduits
    const srvDaisLower = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 0.26, 3.8)), srvDarkArmorMat);
    srvDaisLower.position.y = 0.13;
    const srvDaisUpper = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.2, 2.9)), srvSteelMat);
    srvDaisUpper.position.y = 0.34;
    const srvHazardStrip = new THREE.Mesh(track(new THREE.BoxGeometry(8.64, 0.18, 0.12)), hazMat);
    srvHazardStrip.position.set(0, 0.16, 1.9);
    const srvHazardBack = srvHazardStrip.clone();
    srvHazardBack.position.z = -1.9;
    serverGate.add(srvDaisLower, srvDaisUpper, srvHazardStrip, srvHazardBack);

    // Glowing cyan fiber-optic conduit lines fanning out from the dais floor
    [-2.4, -1.2, 1.2, 2.4].forEach((fx, idx) => {
      const strip = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.11, 0.035, 3.4 + (idx % 2) * 0.9)),
        idx % 2 === 0 ? cyanGlowMat : srvEmeraldGlowMat
      );
      strip.position.set(fx, 0.04, 3.2 + (idx % 2) * 0.45);
      strip.rotation.y = fx * 0.08;
      serverGate.add(strip);
    });

    // Twin armored server-blade rack pylons with blinking LED arrays & cooling conduits
    const srvLedMeshes: { mat: THREE.MeshBasicMaterial; phase: number; baseHex: number }[] = [];
    [-3.18, 3.18].forEach((px, sideIdx) => {
      const side = sideIdx === 0 ? -1 : 1;
      const pylon = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 5.85, 1.55)), srvDarkArmorMat);
      pylon.position.set(px, 3.15, 0);
      const pylonTrim = new THREE.Mesh(track(new THREE.BoxGeometry(1.26, 0.32, 1.66)), srvSteelMat);
      pylonTrim.position.set(px, 6.08, 0);
      const pylonBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.38, 0.46, 1.82)), srvSteelMat);
      pylonBase.position.set(px, 0.56, 0);
      serverGate.add(pylon, pylonTrim, pylonBase);

      // 6 horizontal server blade slots with individual blinking status LEDs
      for (let b = 0; b < 6; b++) {
        const by = 1.25 + b * 0.72;
        const slot = new THREE.Mesh(track(new THREE.BoxGeometry(0.86, 0.34, 0.08)), srvSteelMat);
        slot.position.set(px, by, 0.78);
        const ledColor = b === 0 ? 0xfbbf24 : b % 2 === 0 ? 0x22d3ee : 0x34d399;
        const ledMat = track(
          new THREE.MeshBasicMaterial({ color: ledColor, transparent: true, opacity: 0.92 })
        );
        const ledBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.075, 0.04)), ledMat);
        ledBar.position.set(px - side * 0.06, by + 0.02, 0.83);
        const ledDot = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.075, 0.04)), srvAmberGlowMat);
        ledDot.position.set(px + side * 0.3, by + 0.02, 0.83);
        serverGate.add(slot, ledBar, ledDot);
        srvLedMeshes.push({ mat: ledMat, phase: b * 0.9 + sideIdx * 2.1, baseHex: ledColor });
      }

      // Vertical copper cryogenic cooling pipe running up the outer flank
      const pipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 5.1, 12)), srvCopperMat);
      pipe.position.set(px + side * 0.74, 3.05, -0.18);
      const collarTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.16, 0.18, 12)), srvSteelMat);
      collarTop.position.set(px + side * 0.74, 4.95, -0.18);
      const collarBot = collarTop.clone();
      collarBot.position.y = 1.25;
      serverGate.add(pipe, collarTop, collarBot);
    });

    // Reinforced bulkhead arch crossbar & octagonal iris-lock portal ring
    const gantryBeam = new THREE.Mesh(track(new THREE.BoxGeometry(7.75, 0.62, 1.48)), srvSteelMat);
    gantryBeam.position.set(0, 6.26, 0);
    const gantryLed = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.09, 0.1)), cyanGlowMat);
    gantryLed.position.set(0, 6.08, 0.74);
    serverGate.add(gantryBeam, gantryLed);

    // Tall angular chamfered Cyber-Datacenter Bulkhead Doorway (NO round torus/circle!)
    const srvOuterShape = new THREE.Shape();
    srvOuterShape.moveTo(-2.58, 0.44);
    srvOuterShape.lineTo(2.58, 0.44);
    srvOuterShape.lineTo(2.58, 4.92);
    srvOuterShape.lineTo(1.86, 5.96);
    srvOuterShape.lineTo(-1.86, 5.96);
    srvOuterShape.lineTo(-2.58, 4.92);
    srvOuterShape.closePath();

    const srvHole = new THREE.Path();
    srvHole.moveTo(-2.06, 0.46);
    srvHole.lineTo(2.06, 0.46);
    srvHole.lineTo(2.06, 4.68);
    srvHole.lineTo(1.48, 5.52);
    srvHole.lineTo(-1.48, 5.52);
    srvHole.lineTo(-2.06, 4.68);
    srvHole.closePath();
    srvOuterShape.holes.push(srvHole);

    const archArmor = new THREE.Mesh(
      track(
        new THREE.ExtrudeGeometry(srvOuterShape, {
          depth: 0.92,
          bevelEnabled: true,
          bevelThickness: 0.08,
          bevelSize: 0.07,
          bevelSegments: 2,
        })
      ),
      srvDarkArmorMat
    );
    archArmor.position.z = -0.46;
    serverGate.add(archArmor);

    // Brushed steel inner bevel lip & animated pulsing optical fiber guide rails
    const srvRailShape = new THREE.Shape();
    srvRailShape.moveTo(-2.12, 0.44);
    srvRailShape.lineTo(2.12, 0.44);
    srvRailShape.lineTo(2.12, 4.72);
    srvRailShape.lineTo(1.52, 5.58);
    srvRailShape.lineTo(-1.52, 5.58);
    srvRailShape.lineTo(-2.12, 4.72);
    srvRailShape.closePath();
    const srvRailHole = new THREE.Path();
    srvRailHole.moveTo(-1.98, 0.46);
    srvRailHole.lineTo(1.98, 0.46);
    srvRailHole.lineTo(1.98, 4.66);
    srvRailHole.lineTo(1.44, 5.46);
    srvRailHole.lineTo(-1.44, 5.46);
    srvRailHole.lineTo(-1.98, 4.66);
    srvRailHole.closePath();
    srvRailShape.holes.push(srvRailHole);

    const archSteelRim = new THREE.Mesh(
      track(new THREE.ExtrudeGeometry(srvRailShape, { depth: 1.06, bevelEnabled: false })),
      srvSteelMat
    );
    archSteelRim.position.z = -0.53;
    const encoderRing = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.14, 4.1, 0.12)),
      cyanGlowMat
    );
    encoderRing.position.set(0, 5.56, 0.56);
    encoderRing.rotation.z = Math.PI / 2;
    serverGate.add(archSteelRim, encoderRing);

    // Angular vertical bulkhead locking clamps & fiber confirmation bars flanking the doorway
    [-2.28, 2.28].forEach((cx, sideIdx) => {
      [1.35, 2.65, 3.95].forEach((cy, rowIdx) => {
        const clampMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.52, 1.18)), srvSteelMat);
        clampMesh.position.set(cx, cy, 0);
        const node = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.11, 0.34, 1.24)),
          (rowIdx + sideIdx) % 2 === 0 ? cyanGlowMat : srvEmeraldGlowMat
        );
        node.position.set(cx - (sideIdx === 0 ? -0.09 : 0.09), cy, 0);
        serverGate.add(clampMesh, node);
      });
    });

    // Top angled bulkhead chevron lock plates
    [-0.78, 0.78].forEach((tx, idx) => {
      const topBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.18, 1.16)), srvSteelMat);
      topBar.position.set(tx, 5.72, 0);
      const topLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.09, 1.22)), idx === 0 ? srvEmeraldGlowMat : cyanGlowMat);
      topLed.position.set(tx, 5.64, 0);
      serverGate.add(topBar, topLed);
    });

    // Shaped chamfered-portal custom GLSL animated fiber-matrix / vertical data stream veil
    const srvPortalShape = new THREE.Shape();
    srvPortalShape.moveTo(-2.0, 0.46);
    srvPortalShape.lineTo(2.0, 0.46);
    srvPortalShape.lineTo(2.0, 4.66);
    srvPortalShape.lineTo(1.44, 5.46);
    srvPortalShape.lineTo(-1.44, 5.46);
    srvPortalShape.lineTo(-2.0, 4.66);
    srvPortalShape.closePath();

    const srvPortalGeo = track(new THREE.ShapeGeometry(srvPortalShape));
    // Normalize UVs cleanly 0..1 across doorway width & height
    const spPos = srvPortalGeo.attributes.position as THREE.BufferAttribute;
    const spUv = srvPortalGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < spPos.count; i++) {
      spUv.setXY(i, (spPos.getX(i) + 2.0) / 4.0, (spPos.getY(i) - 0.46) / 5.0);
    }

    const srvVortexUniforms = { uTime: { value: 0 } };
    const vortex = new THREE.Mesh(
      srvPortalGeo,
      track(
        new THREE.ShaderMaterial({
          uniforms: srvVortexUniforms,
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            varying vec2 vUv;
            uniform float uTime;
            float hash(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
            }
            void main() {
              vec2 uv = vUv;
              // Cascading vertical quantum fiber data streams
              float colIdx = floor(uv.x * 26.0);
              float speed = 0.65 + hash(vec2(colIdx, 1.3)) * 1.15;
              float streamY = fract(uv.y * 1.8 + uTime * speed + hash(vec2(colIdx, 7.1)));
              float stream = smoothstep(0.76, 0.99, streamY) * step(0.18, fract(uv.x * 26.0));
              // Horizontal optical scan sweeps + crisp depth grid
              float scan = smoothstep(0.92, 1.0, sin(uv.y * 14.0 - uTime * 3.8));
              float hGrid = smoothstep(0.94, 1.0, cos(uv.y * 44.0));
              float vGrid = smoothstep(0.94, 1.0, cos(uv.x * 36.0));
              // Diamond-shaped central warp core glow
              vec2 c = (uv - vec2(0.5, 0.5)) * vec2(1.0, 1.25);
              float diamond = abs(c.x) + abs(c.y);
              float core = exp(-diamond * diamond * 7.5);
              float edgeDist = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
              float borderGlow = smoothstep(0.12, 0.0, edgeDist);

              vec3 cDeep = vec3(0.02, 0.14, 0.30);
              vec3 cCyan = vec3(0.08, 0.85, 0.99);
              vec3 cMint = vec3(0.20, 0.96, 0.72);
              vec3 col = mix(cDeep, cCyan, stream * 0.65 + scan * 0.45 + (hGrid + vGrid) * 0.18);
              col = mix(col, cMint, borderGlow * 0.62 + stream * 0.28);
              col += vec3(0.88, 0.98, 1.0) * core * 0.95;

              float alpha = clamp(0.48 + stream * 0.34 + scan * 0.25 + borderGlow * 0.35 + core * 0.35, 0.0, 0.92);
              gl_FragColor = vec4(col, alpha);
            }
          `,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    serverGate.add(vortex);

    // Overhead datacenter gantry signboard
    const srvSign = new THREE.Mesh(
      track(new THREE.PlaneGeometry(5.2, 1.24)),
      track(
        new THREE.MeshBasicMaterial({
          map: track(createGateSignTexture('Liaison Fibre Quantique', 'Salle Serveurs · Station', '#22d3ee', maxAniso)),
          side: THREE.DoubleSide,
        })
      )
    );
    srvSign.position.set(0, 7.36, 0.16);
    const signStrutL = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.68, 0.14)), srvSteelMat);
    signStrutL.position.set(-1.95, 6.68, 0.08);
    const signStrutR = signStrutL.clone();
    signStrutR.position.x = 1.95;
    serverGate.add(srvSign, signStrutL, signStrutR);

    const srvPortalLight = new THREE.PointLight(0x22d3ee, 28, 26, 1.5);
    srvPortalLight.position.set(0, 3.3, 2.5);
    serverGate.add(srvPortalLight);

    const srvHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(7.2, 6.8, 2.6)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    srvHit.position.y = 3.3;
    srvHit.layers.set(1);
    srvHit.userData = {
      kind: 'portal_server_return',
      label: '↩ Passerelle Fibre Quantique · Retour Salle des Serveurs',
    };
    serverGate.add(srvHit);
    scene.add(serverGate);
    const returnServerGate = { gate: serverGate, vortex, hit: srvHit };
    let srvAutoTriggered = false;

    // ============================================================
    // 4b. VERY DISCREET WALL-EMBEDDED SECRET JOURNAL (South Pier i = 5)
    // Recessed flush into the dark south structural wall pier behind spawn
    // ============================================================
    const egoGroup = new THREE.Group();
    egoGroup.position.set(0.04, 1.74, CHAMBER_RADIUS - 3.43);
    egoGroup.rotation.y = Math.PI;

    // Matte obsidian anodized bezel integrated flush against the pier face
    const egoBezelMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x111827,
        roughness: 0.48,
        metalness: 0.78,
      })
    );
    const egoFrame = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.42, 0.94, 0.06)),
      egoBezelMat
    );
    const egoInnerRecess = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.34, 0.85, 0.04)),
      obsidianMat
    );
    egoInnerRecess.position.z = 0.015;

    // Subtle brushed-titanium corner rivets (no glow, no halo)
    const rivetGeo = track(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 8));
    rivetGeo.rotateX(Math.PI * 0.5);
    [
      [-0.66, 0.42],
      [0.66, 0.42],
      [-0.66, -0.42],
      [0.66, -0.42],
    ].forEach(([rx, ry]) => {
      const rivet = new THREE.Mesh(rivetGeo, titaniumMat);
      rivet.position.set(rx, ry, 0.032);
      egoGroup.add(rivet);
    });

    const egoScreen = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.312, 0.82)),
      track(
        new THREE.MeshBasicMaterial({
          map: track(createAiEgoSignTexture(maxAniso)),
          color: 0x9aa6b8,
          transparent: true,
          opacity: 0.88,
        })
      )
    );
    egoScreen.position.z = 0.038;
    egoGroup.add(egoFrame, egoInnerRecess, egoScreen);

    const egoHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.58, 1.12, 0.35)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    egoHit.position.set(0, 0, 0.08);
    egoHit.layers.set(1);
    egoHit.userData = {
      kind: 'ai_ego_plaque',
      label: 'Journal secret · Log #404',
    };
    egoGroup.add(egoHit);
    scene.add(egoGroup);

    // ============================================================
    // 4c. GIANT WALL-INTEGRATED SCREENS & WALL-FLUSH OPERATOR PUPITRES
    // ============================================================
    const screenThemes: AiScreenTheme[] = [
      'architectures',
      'qec',
      'pqc',
      'hybrid_hpc',
      'quantum',
      'neural',
      'crypto',
      'orbital',
      'telemetry',
    ];
    const screenMats = screenThemes.map((theme, tIdx) =>
      track(
        new THREE.MeshBasicMaterial({
          map: track(createAiScreenTexture(theme, tIdx + 1, maxAniso)),
          side: THREE.DoubleSide,
        })
      )
    );
    const holoScreenMats = screenThemes.slice(0, 6).map((theme, tIdx) =>
      track(
        new THREE.MeshBasicMaterial({
          map: track(createAiScreenTexture(theme, tIdx + 4, maxAniso)),
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );

    // (A) Colossal Recessed Panoramic Screens integrated directly INTO the 10 circular wall bays
    const baySpanAngle = (Math.PI * 2) / 10;
    const wallPanelRadius = CHAMBER_RADIUS - 0.55;
    const screenArcWidth = baySpanAngle * 0.84;
    const giantWallScreenGeo = track(
      new THREE.CylinderGeometry(
        wallPanelRadius - 0.22,
        wallPanelRadius - 0.22,
        8.6,
        16,
        1,
        true,
        -screenArcWidth * 0.5,
        screenArcWidth
      )
    );
    // Flip horizontal UV / face inward toward room center
    giantWallScreenGeo.scale(-1, 1, 1);

    const giantBezelGeo = track(
      new THREE.CylinderGeometry(
        wallPanelRadius + 0.06,
        wallPanelRadius + 0.06,
        9.25,
        16,
        1,
        true,
        -(baySpanAngle * 0.88) * 0.5,
        baySpanAngle * 0.88
      )
    );
    giantBezelGeo.scale(-1, 1, 1);

    for (let i = 0; i < 10; i++) {
      const a = (i + 0.5) * baySpanAngle;
      const sGrp = new THREE.Group();
      sGrp.rotation.y = a;

      // Flush recessed obsidian housing built right into the outer wall curve
      const bezel = new THREE.Mesh(giantBezelGeo, obsidianMat);
      bezel.position.y = 7.55;
      const screenMesh = new THREE.Mesh(giantWallScreenGeo, screenMats[i % screenMats.length]);
      screenMesh.position.y = 7.55;

      // Crisp luminous horizontal trim strips top & bottom integrated into the wall
      const topTrim = new THREE.Mesh(
        track(
          new THREE.TorusGeometry(
            wallPanelRadius - 0.16,
            0.12,
            8,
            24,
            screenArcWidth
          )
        ),
        i % 2 === 0 ? cyanGlowMat : violetGlowMat
      );
      topTrim.rotation.x = Math.PI * 0.5;
      topTrim.rotation.z = Math.PI * 0.5 - screenArcWidth * 0.5;
      topTrim.position.y = 12.15;

      const botTrim = new THREE.Mesh(
        track(
          new THREE.TorusGeometry(
            wallPanelRadius - 0.16,
            0.12,
            8,
            24,
            screenArcWidth
          )
        ),
        i % 3 === 0 ? amberGlowMat : emeraldGlowMat
      );
      botTrim.rotation.x = Math.PI * 0.5;
      botTrim.rotation.z = Math.PI * 0.5 - screenArcWidth * 0.5;
      botTrim.position.y = 2.95;

      sGrp.add(bezel, screenMesh, topTrim, botTrim);
      scene.add(sGrp);
    }

    // (B) 8 Floating Panoramic Holographic Screens orbiting high around the Quantum Core
    const holoGalleryGroup = new THREE.Group();
    const holoPanelGeo = track(new THREE.PlaneGeometry(4.8, 2.35, 8, 1));
    {
      const hpPos = holoPanelGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < hpPos.count; i++) {
        const lx = hpPos.getX(i);
        hpPos.setZ(i, -(lx * lx) * 0.032);
      }
      holoPanelGeo.computeVertexNormals();
    }
    const holoTrimGeo = track(new THREE.BoxGeometry(4.92, 0.06, 0.06));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const hGrp = new THREE.Group();
      const hr = 12.6;
      hGrp.position.set(Math.cos(a) * hr, 13.8 + (i % 2) * 0.9, Math.sin(a) * hr);
      hGrp.lookAt(0, 8.2, 0);
      hGrp.rotateX(-0.16);
      const hMesh = new THREE.Mesh(holoPanelGeo, holoScreenMats[i % holoScreenMats.length]);
      hMesh.renderOrder = 3;
      const hTop = new THREE.Mesh(holoTrimGeo, i % 2 === 0 ? cyanGlowMat : amberGlowMat);
      hTop.position.set(0, 1.2, -0.02);
      const hBot = new THREE.Mesh(holoTrimGeo, i % 2 === 0 ? violetGlowMat : cyanGlowMat);
      hBot.position.set(0, -1.2, -0.02);
      hGrp.add(hMesh, hTop, hBot);
      holoGalleryGroup.add(hGrp);
    }
    scene.add(holoGalleryGroup);

    // (C) Monumental Operator Pupitres glued flush against the circular outer wall beneath the giant screens
    const deskBaseGeo = track(new THREE.BoxGeometry(4.4, 0.24, 1.65));
    const deskPedGeo = track(new THREE.BoxGeometry(4.15, 1.02, 1.35));
    const deskTopGeo = track(new THREE.BoxGeometry(4.8, 0.16, 1.75));
    const deskLedGeo = track(new THREE.BoxGeometry(4.74, 0.065, 0.08));
    const deskKeyGeo = track(new THREE.BoxGeometry(2.8, 0.045, 0.56));
    const mainMonGeo = track(new THREE.PlaneGeometry(2.6, 1.24));
    const sideMonGeo = track(new THREE.PlaneGeometry(1.26, 0.92));
    const mainMonBackGeo = track(new THREE.BoxGeometry(2.74, 1.36, 0.08));
    const sideMonBackGeo = track(new THREE.BoxGeometry(1.36, 1.02, 0.06));
    const holoPuckGeo = track(new THREE.CylinderGeometry(0.28, 0.34, 0.09, 16));
    const holoMiniConeGeo = track(new THREE.ConeGeometry(0.46, 0.72, 16, 1, true));
    const stoolSeatGeo = track(new THREE.CylinderGeometry(0.38, 0.32, 0.12, 16));
    const stoolStemGeo = track(new THREE.CylinderGeometry(0.075, 0.12, 0.58, 10));
    const holoMiniBeamMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );

    const buildWallFlushPupitre = (angle: number, variant: number) => {
      // Glued flush against the circular wall inside the bay (back at r ≈ CHAMBER_RADIUS - 0.85)
      const radius = CHAMBER_RADIUS - 1.95;
      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * radius;
      const desk = new THREE.Group();
      desk.position.set(x, 0, z);
      // Face straight inward toward the floating Quantum Core at (0, 0, 0)
      desk.rotation.y = Math.atan2(-x, -z);

      const base = new THREE.Mesh(deskBaseGeo, obsidianMat);
      base.position.set(0, 0.12, -0.15);
      const baseLed = new THREE.Mesh(
        track(new THREE.BoxGeometry(4.5, 0.04, 1.72)),
        variant % 3 === 0 ? cyanGlowMat : variant % 3 === 1 ? violetGlowMat : amberGlowMat
      );
      baseLed.position.set(0, 0.03, -0.15);
      const ped = new THREE.Mesh(deskPedGeo, obsidianMat);
      ped.position.set(0, 0.58, -0.25);
      const top = new THREE.Mesh(deskTopGeo, titaniumMat);
      top.position.set(0, 1.12, -0.12);
      const trim = new THREE.Mesh(
        deskLedGeo,
        variant % 2 === 0 ? cyanGlowMat : amberGlowMat
      );
      trim.position.set(0, 1.14, 0.76);
      const keyPad = new THREE.Mesh(deskKeyGeo, obsidianMat);
      keyPad.position.set(0, 1.22, 0.22);
      const keyGlow = new THREE.Mesh(
        track(new THREE.BoxGeometry(2.58, 0.022, 0.42)),
        variant % 3 === 0 ? cyanGlowMat : variant % 3 === 1 ? emeraldGlowMat : violetGlowMat
      );
      keyGlow.position.set(0, 1.24, 0.22);

      // Angled wide console dashboard screens facing the operator
      const cBack = new THREE.Mesh(mainMonBackGeo, obsidianMat);
      cBack.position.set(0, 1.76, -0.64);
      cBack.rotation.x = 0.2;
      const cScrnFront = new THREE.Mesh(mainMonGeo, screenMats[variant % screenMats.length]);
      cScrnFront.position.set(0, 1.76, -0.59);
      cScrnFront.rotation.x = 0.2;

      [-1, 1].forEach((side, sIdx) => {
        const wGrp = new THREE.Group();
        wGrp.position.set(side * 1.98, 1.68, -0.45);
        wGrp.rotation.y = side * -0.28;
        wGrp.rotation.x = 0.16;
        const wb = new THREE.Mesh(sideMonBackGeo, obsidianMat);
        const wsOut = new THREE.Mesh(sideMonGeo, screenMats[(variant + sIdx + 2) % screenMats.length]);
        wsOut.position.z = 0.04;
        wGrp.add(wb, wsOut);
        desk.add(wGrp);
      });

      // Holographic emitter cone on the desk
      const puck = new THREE.Mesh(holoPuckGeo, titaniumMat);
      puck.position.set(1.65, 1.24, 0.25);
      const miniCone = new THREE.Mesh(holoMiniConeGeo, holoMiniBeamMat);
      miniCone.position.set(1.65, 1.64, 0.25);
      miniCone.rotation.x = Math.PI;

      // Sleek operator stool in front of the wall-flush console
      const stool = new THREE.Group();
      stool.position.set(0, 0, 1.38);
      const stem = new THREE.Mesh(stoolStemGeo, titaniumMat);
      stem.position.y = 0.29;
      const seat = new THREE.Mesh(stoolSeatGeo, obsidianMat);
      seat.position.y = 0.62;
      const seatRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.38, 0.025, 8, 24)), cyanGlowMat);
      seatRim.rotation.x = Math.PI * 0.5;
      seatRim.position.y = 0.62;
      stool.add(stem, seat, seatRim);

      desk.add(base, baseLed, ped, top, trim, keyPad, keyGlow, cBack, cScrnFront, puck, miniCone, stool);
      scene.add(desk);
    };

    // Pack 2 wall-flush monumental consoles side-by-side inside each open wall bay (18 consoles total!)
    let duckAngle = 0;
    let deskIdx = 0;
    for (let i = 0; i < 10; i++) {
      const bayCenter = (i + 0.5) * baySpanAngle;
      [-0.145, 0.145].forEach((offset) => {
        const ang = bayCenter + offset;
        const testX = Math.sin(ang) * (CHAMBER_RADIUS - 1.95);
        const testZ = Math.cos(ang) * (CHAMBER_RADIUS - 1.95);
        // Leave clean space for the North vertical teleporter and Return Server Gate
        if (Math.hypot(testX - SURFACE_PORTAL_POS.x, testZ - SURFACE_PORTAL_POS.z) < 9.5) return;
        if (Math.hypot(testX - RETURN_GATE_POS.x, testZ - RETURN_GATE_POS.z) < 9.5) return;
        if (deskIdx === 4) duckAngle = ang;
        buildWallFlushPupitre(ang, deskIdx);
        deskIdx++;
      });
    }

    // Discreet funny Easter egg: tiny matte rubber debugging duck + ceramic coffee mug
    // tucked quietly on the corner of one of the wall-flush consoles (no glow, no pedestal!)
    const duckDeskX = Math.sin(duckAngle) * (CHAMBER_RADIUS - 1.95);
    const duckDeskZ = Math.cos(duckAngle) * (CHAMBER_RADIUS - 1.95);
    const duckHost = new THREE.Group();
    duckHost.position.set(duckDeskX, 0, duckDeskZ);
    duckHost.rotation.y = Math.atan2(-duckDeskX, -duckDeskZ);
    scene.add(duckHost);

    const duckYellowMat = track(
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.58, metalness: 0.04 })
    );
    const duckOrangeMat = track(
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.55, metalness: 0.04 })
    );
    const duckEyeMat = track(
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.2 })
    );
    const mugCeramicMat = track(
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.08 })
    );
    const coffeeMat = track(
      new THREE.MeshStandardMaterial({ color: 0x2b1810, roughness: 0.18, metalness: 0.1 })
    );

    const duckPivot = new THREE.Group();
    duckPivot.position.set(-1.72, 1.2, 0.34);
    duckPivot.rotation.y = 0.55;
    const dBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.085, 14, 12)), duckYellowMat);
    dBody.scale.set(1.0, 0.78, 1.24);
    dBody.position.y = 0.065;
    const dTail = new THREE.Mesh(track(new THREE.ConeGeometry(0.036, 0.065, 8)), duckYellowMat);
    dTail.position.set(0, 0.095, -0.095);
    dTail.rotation.x = -0.85;
    const dHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.058, 14, 12)), duckYellowMat);
    dHead.position.set(0, 0.155, 0.065);
    const dBeak = new THREE.Mesh(track(new THREE.BoxGeometry(0.044, 0.018, 0.048)), duckOrangeMat);
    dBeak.position.set(0, 0.146, 0.122);
    const dEyeGeo = track(new THREE.SphereGeometry(0.0085, 6, 6));
    const dEyeL = new THREE.Mesh(dEyeGeo, duckEyeMat);
    dEyeL.position.set(-0.025, 0.168, 0.112);
    const dEyeR = new THREE.Mesh(dEyeGeo, duckEyeMat);
    dEyeR.position.set(0.025, 0.168, 0.112);
    duckPivot.add(dBody, dTail, dHead, dBeak, dEyeL, dEyeR);

    // Tiny ceramic coffee mug resting next to the duck
    const mugGroup = new THREE.Group();
    mugGroup.position.set(-1.5, 1.2, 0.38);
    const mugBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.046, 0.042, 0.105, 12)), mugCeramicMat);
    mugBody.position.y = 0.052;
    const mugLiquid = new THREE.Mesh(track(new THREE.CircleGeometry(0.041, 12)), coffeeMat);
    mugLiquid.rotation.x = -Math.PI * 0.5;
    mugLiquid.position.y = 0.102;
    const mugHandle = new THREE.Mesh(track(new THREE.TorusGeometry(0.028, 0.008, 6, 12, Math.PI)), mugCeramicMat);
    mugHandle.rotation.z = -Math.PI * 0.5;
    mugHandle.position.set(0.046, 0.052, 0);
    mugGroup.add(mugBody, mugLiquid, mugHandle);

    const duckHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.38, 0.3, 0.3)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    duckHit.position.set(-1.62, 1.32, 0.36);
    duckHit.layers.set(1);
    duckHit.userData = { kind: 'rubber_duck', label: 'Objet insolite · Examiner' };

    duckHost.add(duckPivot, mugGroup, duckHit);
    let duckHopTimer = 0;

    // ============================================================
    // 5. SCULPTURAL ORGANIC QUANTUM AI CORE (Smooth, fluid curves!)
    // ============================================================
    const titanCore = new THREE.Group();
    titanCore.position.copy(CORE_POS);
    scene.add(titanCore);

    // Smooth liquid-plasma core orb
    const singularityMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x22d3ee,
        emissiveIntensity: 2.1,
        roughness: 0.08,
        metalness: 0.12,
      })
    );
    const singularity = new THREE.Mesh(track(new THREE.SphereGeometry(1.52, 48, 36)), singularityMat);
    titanCore.add(singularity);

    // Soft additive outer plasma aura breathing around the core
    const coreHaloMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const coreHalo = new THREE.Mesh(track(new THREE.SphereGeometry(2.05, 40, 32)), coreHaloMat);
    coreHalo.renderOrder = 2;
    titanCore.add(coreHalo);

    // Smooth inner swirling meridian sheen inside the glass shell
    const coreMeridian = new THREE.Mesh(
      track(new THREE.TorusKnotGeometry(1.88, 0.055, 110, 14, 2, 3)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0xa5f3fc,
          emissive: 0x38bdf8,
          emissiveIntensity: 1.55,
          roughness: 0.12,
          metalness: 0.4,
        })
      )
    );
    titanCore.add(coreMeridian);

    // Crystal-smooth ellipsoidal glass containment membrane (replaces jagged octahedron)
    const coreGlassShell = new THREE.Mesh(
      track(new THREE.SphereGeometry(2.58, 48, 36)),
      track(
        new THREE.MeshPhysicalMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: isSoftwareGl ? 0.22 : 0.17,
          roughness: 0.04,
          metalness: 0.16,
          ior: 1.5,
          clearcoat: 1.0,
          depthWrite: false,
        })
      )
    );
    coreGlassShell.scale.set(1.0, 1.08, 1.0);
    coreGlassShell.renderOrder = 3;
    titanCore.add(coreGlassShell);

    // Smooth curved Lathe lotus-calyx cradles (replaces angular 8-sided cones)
    const calyxPts: THREE.Vector2[] = [
      new THREE.Vector2(0.02, 1.38),
      new THREE.Vector2(0.55, 1.34),
      new THREE.Vector2(1.05, 1.12),
      new THREE.Vector2(1.48, 0.72),
      new THREE.Vector2(1.88, 0.18),
      new THREE.Vector2(2.18, -0.18),
      new THREE.Vector2(2.02, -0.26),
      new THREE.Vector2(1.66, 0.12),
      new THREE.Vector2(1.22, 0.62),
      new THREE.Vector2(0.75, 0.96),
      new THREE.Vector2(0.02, 1.04),
    ];
    const calyxGeo = track(new THREE.LatheGeometry(calyxPts, 48));
    const topCrown = new THREE.Mesh(calyxGeo, obsidianMat);
    topCrown.position.y = 2.68;
    const botCrown = new THREE.Mesh(calyxGeo, obsidianMat);
    botCrown.rotation.x = Math.PI;
    botCrown.position.y = -2.68;

    const topCapRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.12, 0.065, 14, 64)), titaniumMat);
    topCapRing.rotation.x = Math.PI * 0.5;
    topCapRing.position.y = 2.52;
    const botCapRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.12, 0.065, 14, 64)), titaniumMat);
    botCapRing.rotation.x = Math.PI * 0.5;
    botCapRing.position.y = -2.52;
    const topGlowRim = new THREE.Mesh(track(new THREE.TorusGeometry(2.02, 0.032, 10, 64)), cyanGlowMat);
    topGlowRim.rotation.x = Math.PI * 0.5;
    topGlowRim.position.y = 2.46;
    const botGlowRim = new THREE.Mesh(track(new THREE.TorusGeometry(2.02, 0.032, 10, 64)), cyanGlowMat);
    botGlowRim.rotation.x = Math.PI * 0.5;
    botGlowRim.position.y = -2.46;
    titanCore.add(topCrown, botCrown, topCapRing, botCapRing, topGlowRim, botGlowRim);

    // Graceful undulating quantum neural ribbon helices (replaces stiff flat torus rings)
    const buildFlowRibbon = (
      radius: number,
      waveAmp: number,
      freq: number,
      tubeR: number,
      shellMat: THREE.Material,
      accentMat: THREE.Material
    ) => {
      const grp = new THREE.Group();
      const pts: THREE.Vector3[] = [];
      const steps = 64;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const r = radius + Math.sin(a * freq) * waveAmp * 0.45;
        pts.push(new THREE.Vector3(Math.cos(a) * r, Math.cos(a * freq) * waveAmp, Math.sin(a) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts, true);
      grp.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, 96, tubeR, 12, true)), shellMat));
      grp.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, 96, tubeR * 0.42, 8, true)), accentMat));
      return grp;
    };

    const ring1 = buildFlowRibbon(4.15, 0.48, 3, 0.11, titaniumMat, cyanGlowMat);
    const ring2 = buildFlowRibbon(5.15, 0.72, 2, 0.085, obsidianMat, violetGlowMat);
    ring2.rotation.x = Math.PI * 0.28;
    const ring3 = buildFlowRibbon(6.05, 0.58, 3, 0.072, titaniumMat, amberGlowMat);
    ring3.rotation.y = Math.PI * 0.34;
    ring3.rotation.x = -Math.PI * 0.2;
    titanCore.add(ring1, ring2, ring3);

    // Delicate glowing qubit pearls orbiting around the fluid shell
    const pearlGeo = track(new THREE.SphereGeometry(0.14, 16, 12));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p1 = new THREE.Mesh(pearlGeo, i % 2 === 0 ? cyanGlowMat : amberGlowMat);
      p1.position.set(Math.cos(a) * 3.35, Math.sin(a * 2) * 0.55, Math.sin(a) * 3.35);
      ring1.add(p1);
      const p2 = new THREE.Mesh(pearlGeo, violetGlowMat);
      p2.position.set(Math.cos(a + 0.5) * 4.9, Math.sin(a * 2) * 0.7, Math.sin(a + 0.5) * 4.9);
      ring2.add(p2);
    }

    // Sleek rounded petal-capsule holographic tablets (replaces boxy rectangular monoliths!)
    const monolithGroup = new THREE.Group();
    const capsulePodGeo = track(new THREE.CapsuleGeometry(0.42, 1.95, 12, 24));
    const capsuleTrimGeo = track(new THREE.CapsuleGeometry(0.08, 1.55, 8, 16));
    const lumerisGlowMat = track(
      new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.96 })
    );
    const altairGlowMat = track(
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.96 })
    );
    const tabletHitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
    const specialTabletHits: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const blade = new THREE.Group();
      blade.position.set(Math.cos(a) * 7.05, Math.sin(i * 1.4) * 0.65, Math.sin(a) * 7.05);
      blade.rotation.y = -a;
      const body = new THREE.Mesh(capsulePodGeo, obsidianMat);
      body.scale.set(0.42, 1.0, 1.15);
      const trimMat =
        i === 0 ? lumerisGlowMat : i === 4 ? altairGlowMat : i % 2 === 0 ? cyanGlowMat : violetGlowMat;
      const trim = new THREE.Mesh(capsuleTrimGeo, trimMat);
      trim.scale.set(0.55, 1.0, 0.85);
      trim.position.z = 0.44;
      blade.add(body, trim);
      if (i === 0 || i === 4) {
        const ring = new THREE.Mesh(
          track(new THREE.TorusGeometry(1.22, 0.045, 12, 40)),
          i === 0 ? lumerisGlowMat : altairGlowMat
        );
        ring.rotation.y = Math.PI * 0.5;
        ring.position.z = 0.04;
        blade.add(ring);

        const hit = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.95, 2.2, 8, 12)), tabletHitMat);
        hit.layers.set(1);
        hit.userData =
          i === 0
            ? {
                kind: 'tablet_lumeris',
                label: '✨ Plaquette magique : Luméris (Planète romantique)',
              }
            : {
                kind: 'tablet_altair',
                label: '❄️ Plaquette glacée : Cryos-Altaïr (Orbite d’Altaïr)',
              };
        blade.add(hit);
        specialTabletHits.push(hit);
      }
      monolithGroup.add(blade);
    }
    titanCore.add(monolithGroup);

    const particleCount = 180;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const a = i * 1.618 * Math.PI * 2;
      const r = 3.5 + (i % 19) * 0.46;
      pPositions[i * 3] = Math.cos(a) * r;
      pPositions[i * 3 + 1] = ((i % 23) - 11) * 0.68;
      pPositions[i * 3 + 2] = Math.sin(a) * r;
    }
    const pGeo = track(new THREE.BufferGeometry());
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = track(
      new THREE.PointsMaterial({
        color: 0x67e8f9,
        size: 0.19,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      })
    );
    const dataParticles = new THREE.Points(pGeo, pMat);
    titanCore.add(dataParticles);

    // ============================================================
    // 6. ARRIVING INTERACTIVE RELAY DRONE (Composite 10+ parts)
    // ============================================================
    const droneRig = new THREE.Group();
    droneRig.position.set(16, 15.5, -4);
    scene.add(droneRig);

    const droneBodyGroup = new THREE.Group();
    droneRig.add(droneBodyGroup);

    const hullMain = new THREE.Mesh(track(new THREE.SphereGeometry(0.46, 20, 16)), ceramicMat);
    hullMain.scale.set(1.18, 0.78, 1.05);
    const hullCarapace = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.48, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)),
      obsidianMat
    );
    hullCarapace.position.y = 0.06;
    hullCarapace.scale.set(1.22, 0.65, 1.1);
    const visorBand = new THREE.Mesh(track(new THREE.TorusGeometry(0.46, 0.035, 8, 24)), titaniumMat);
    visorBand.rotation.x = Math.PI * 0.5;
    droneBodyGroup.add(hullMain, hullCarapace, visorBand);

    const eyeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x22d3ee,
        emissiveIntensity: 2.0,
        roughness: 0.08,
      })
    );
    const eyeHousing = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.19, 0.14, 16)), obsidianMat);
    eyeHousing.rotation.x = Math.PI * 0.5;
    eyeHousing.position.set(0, 0.02, 0.44);
    const eyeLens = new THREE.Mesh(track(new THREE.SphereGeometry(0.12, 16, 12)), eyeMat);
    eyeLens.position.set(0, 0.02, 0.49);
    droneBodyGroup.add(eyeHousing, eyeLens);

    const rotorBlades: THREE.Mesh[] = [];
    const ionMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      })
    );
    [-0.68, 0.68].forEach((tx) => {
      const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.08, 0.14)), titaniumMat);
      arm.position.set(tx * 0.78, 0.04, 0);
      const shroud = new THREE.Mesh(track(new THREE.TorusGeometry(0.22, 0.045, 10, 20)), obsidianMat);
      shroud.rotation.x = Math.PI * 0.5;
      shroud.position.set(tx, 0.04, 0);
      const blade = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.015, 0.06)), cyanGlowMat);
      blade.position.set(tx, 0.04, 0);
      const ionCone = new THREE.Mesh(track(new THREE.ConeGeometry(0.16, 0.52, 12, 1, true)), ionMat);
      ionCone.position.set(tx, -0.26, 0);
      droneBodyGroup.add(arm, shroud, blade, ionCone);
      rotorBlades.push(blade);
    });

    [-0.24, 0.24].forEach((fx) => {
      const fin = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.26, 0.34)), titaniumMat);
      fin.position.set(fx, 0.2, -0.44);
      fin.rotation.x = -0.35;
      const ant = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.018, 0.36, 6)), titaniumMat);
      ant.position.set(fx * 0.9, 0.42, -0.18);
      ant.rotation.x = -0.25;
      droneBodyGroup.add(fin, ant);
    });
    const dishProj = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.14, 0.14, 12)), obsidianMat);
    dishProj.position.set(0, -0.38, 0.12);
    const haloRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.95, 0.015, 8, 36)), cyanGlowMat);
    haloRing.rotation.x = Math.PI * 0.5;
    haloRing.position.y = -0.05;
    droneBodyGroup.add(dishProj, haloRing);

    const droneHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.0, 1.5, 1.6)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    droneHit.layers.set(1);
    droneHit.userData = { kind: 'titan_drone', label: '🤖 Drone-Relais AETHER · Parler au Cœur' };
    droneRig.add(droneHit);

    const allInteractHits = [
      droneHit,
      surfacePortal.hit,
      returnServerGate.hit,
      egoHit,
      duckHit,
      ...specialTabletHits,
    ];

    // Dynamic neural link laser beam Drone <-> Floating Quantum Computer
    const beamMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
    );
    const neuralBeam = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.06, 0.16, 1, 12, 1, true)),
      beamMat
    );
    scene.add(neuralBeam);

    // --- CAMERA PRESETS & CONTROLS ---
    cameraPresetRef.current = (preset) => {
      if (preset === 'arrival') {
        playerRef.current = { x: 0, y: EYE_HEIGHT, z: 22.8 };
        targetYawRef.current = 0;
        targetPitchRef.current = 0.14;
      } else if (preset === 'core') {
        playerRef.current = { x: 0, y: EYE_HEIGHT, z: 13.8 };
        targetYawRef.current = 0;
        targetPitchRef.current = 0.42;
      } else if (preset === 'portal') {
        playerRef.current = { x: 0, y: EYE_HEIGHT, z: -15.5 };
        targetYawRef.current = 0;
        targetPitchRef.current = 0.08;
      } else {
        playerRef.current = { x: -17.5, y: EYE_HEIGHT, z: 16.5 };
        targetYawRef.current = -0.78;
        targetPitchRef.current = 0.2;
      }
    };

    let dragging = false;
    let pointerDown = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;
    let activePointerId: number | null = null;
    const canvas = renderer.domElement;
    canvas.style.cursor = 'grab';

    const onPointerDown = (e: PointerEvent) => {
      if (activePointerId !== null) return;
      activePointerId = e.pointerId;
      pointerDown = true;
      dragging = false;
      movedDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      _vec2.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _vec2.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (pointerDown && e.pointerId === activePointerId) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        movedDist += Math.hypot(dx, dy);
        if (movedDist > 5) dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        targetYawRef.current -= dx * 0.0055;
        targetPitchRef.current = THREE.MathUtils.clamp(
          targetPitchRef.current - dy * 0.0045,
          -0.65,
          0.95
        );
      }

      if (!dragging) {
        _raycaster.layers.set(1);
        _raycaster.setFromCamera(_vec2, camera);
        const hits = _raycaster.intersectObjects(allInteractHits, false);
        const lbl = hits.length > 0 ? String(hits[0].object.userData.label || '') : null;
        setHoverLabel((prev) => (prev !== lbl ? lbl : prev));
        if (!pointerDown) canvas.style.cursor = lbl ? 'pointer' : 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activePointerId) return;
      activePointerId = null;
      const wasClick = pointerDown && !dragging && movedDist < 7;
      pointerDown = false;
      dragging = false;
      canvas.style.cursor = 'grab';

      if (wasClick) {
        const rect = canvas.getBoundingClientRect();
        _vec2.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _vec2.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.layers.set(1);
        _raycaster.setFromCamera(_vec2, camera);
        const hits = _raycaster.intersectObjects(allInteractHits, false);
        if (hits.length > 0) {
          const kind = hits[0].object.userData.kind;
          if (kind === 'titan_drone') setChatOpen(true);
          else if (kind === 'portal_surface') {
            navRef.current.quip('Téléportation verticale vers la surface extérieure de Titan !');
            navRef.current.navigatePlanet('titan_surface');
          } else if (kind === 'portal_server_return') {
            try {
              window.sessionStorage.setItem('orbitalhoneypot_station_spawn', 'server_room');
            } catch {
              // ignore
            }
            navRef.current.quip('Retour téléporté dans la salle des serveurs !');
            navRef.current.navigatePlanet('station');
          } else if (kind === 'ai_ego_plaque') {
            setSecretJournalOpen(true);
            navRef.current.quip(
              'Log #404 intercepté : l’IA quantique se prend vraiment pour le maître du monde… mais elle réclame encore qu’on lui souffle sur ses dissipateurs !'
            );
          } else if (kind === 'rubber_duck') {
            playDuckSqueak(navRef.current.muted);
            duckHopTimer = 1.0;
            navRef.current.quip(
              'Canard de débogage quantique #01 : « Couic ! » Il résout 92 % des bugs de l’IA simplement en la regardant fixement… et refuse de rendre sa tasse de café.'
            );
          } else if (kind === 'tablet_lumeris') {
            navRef.current.quip(
              'Ouverture de la plaquette rose : transfert magique vers Luméris !'
            );
            navRef.current.navigatePlanet('lumeris');
          } else if (kind === 'tablet_altair') {
            navRef.current.quip(
              'Signal ancien détecté autour d’Altaïr : transfert vers la planète glacée Cryos-Altaïr…'
            );
            navRef.current.navigatePlanet('altair_ice');
          }
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      heldKeysRef.current.add(e.code);
      if (e.key === 'h' || e.key === 'H') setHudOpen((v) => !v);
      if (e.key === 'Escape') setSecretJournalOpen(false);
    };
    const onKeyUp = (e: KeyboardEvent) => heldKeysRef.current.delete(e.code);
    const onBlur = () => heldKeysRef.current.clear();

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
    const onContextRestored = () => setContextLost(false);

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onResize);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    let curYaw = 0;
    let curPitch = 0.14;
    let entryBlend = 0;
    let arrivalNotified = false;
    let lastPortalKey: 'surface' | 'server_return' | null = null;
    let rafId = 0;
    let disposed = false;
    const timerRef = { current: 0 };
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.08, clock.getDelta() || 0.016);
      const t = clock.elapsedTime;
      const state = aiStateRef.current;

      // Scroll the luminous marquee LED banner continuously (readable left-to-right from inside)
      bannerTex.offset.x = (bannerTex.offset.x - dt * (state === 'thinking' ? 0.11 : 0.042) + 1) % 1;
      holoGalleryGroup.rotation.y += dt * (state === 'thinking' ? 0.14 : 0.045);
      surfacePulseRings.forEach((ring, i) => {
        const phase = (t * 0.42 + i / 4) % 1;
        ring.position.y = 0.45 + phase * 15.5;
      });
      encoderRing.scale.y = 0.88 + Math.sin(t * 2.4) * 0.12;
      srvVortexUniforms.uTime.value = t;
      srvPortalLight.intensity = 26 + Math.sin(t * 2.8) * 4.5;
      srvLedMeshes.forEach((led) => {
        led.mat.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 3.6 + led.phase));
      });

      const held = heldKeysRef.current;
      if (held.has('ArrowLeft')) targetYawRef.current += 1.75 * dt;
      if (held.has('ArrowRight')) targetYawRef.current -= 1.75 * dt;
      curYaw = THREE.MathUtils.damp(curYaw, targetYawRef.current, 10, dt);
      curPitch = THREE.MathUtils.damp(curPitch, targetPitchRef.current, 10, dt);

      let moveFwd = 0;
      let moveStrafe = 0;
      if (held.has('ArrowUp') || held.has('KeyW') || held.has('KeyZ')) moveFwd += 1;
      if (held.has('ArrowDown') || held.has('KeyS')) moveFwd -= 1;
      if (held.has('KeyA') || held.has('KeyQ')) moveStrafe -= 1;
      if (held.has('KeyD')) moveStrafe += 1;

      if (moveFwd !== 0 || moveStrafe !== 0) {
        const len = Math.hypot(moveFwd, moveStrafe);
        _fwd.set(-Math.sin(curYaw), 0, -Math.cos(curYaw));
        _right.crossVectors(_fwd, _up).normalize();
        const speed = 6.5;
        const nx = playerRef.current.x + (_fwd.x * (moveFwd / len) + _right.x * (moveStrafe / len)) * speed * dt;
        const nz = playerRef.current.z + (_fwd.z * (moveFwd / len) + _right.z * (moveStrafe / len)) * speed * dt;
        const dist = Math.hypot(nx, nz) || 1;
        const clampedR = THREE.MathUtils.clamp(dist, 12.6, 32.8);
        playerRef.current.x = (nx / dist) * clampedR;
        playerRef.current.z = (nz / dist) * clampedR;
      }

      entryBlend = Math.min(1, entryBlend + dt * 0.65);
      const ease = 1 - Math.pow(1 - entryBlend, 3);
      camera.position.set(
        playerRef.current.x,
        THREE.MathUtils.lerp(6.4, EYE_HEIGHT, ease),
        THREE.MathUtils.lerp(playerRef.current.z + 4.2, playerRef.current.z, ease)
      );
      camera.rotation.order = 'YXZ';
      camera.rotation.y = curYaw;
      camera.rotation.x = curPitch;

      // Nearby portal prompt check
      const distSurf = Math.hypot(
        playerRef.current.x - SURFACE_PORTAL_POS.x,
        playerRef.current.z - SURFACE_PORTAL_POS.z
      );
      const distRet = Math.hypot(
        playerRef.current.x - RETURN_GATE_POS.x,
        playerRef.current.z - RETURN_GATE_POS.z
      );
      const nextPortal: 'surface' | 'server_return' | null =
        distSurf < 6.8 ? 'surface' : distRet < 6.2 ? 'server_return' : null;
      if (nextPortal !== lastPortalKey) {
        lastPortalKey = nextPortal;
        setNearbyPortal(nextPortal);
      }

      // Seamless automatic walk-through return through the Server Room Airlock Gate
      if (!srvAutoTriggered && t > 1.5 && distRet < 2.25) {
        srvAutoTriggered = true;
        try {
          window.sessionStorage.setItem('orbitalhoneypot_station_spawn', 'server_room');
        } catch {
          // ignore
        }
        navRef.current.quip('↩ Liaison Fibre Quantique : retour immédiat dans la salle des serveurs !');
        navRef.current.navigatePlanet('station');
      }

      // Sculptural organic Quantum AI core animation reacting smoothly to AI state
      const speedMult = state === 'thinking' ? 3.2 : state === 'speaking' ? 2.0 : 1.0;
      titanCore.position.y = CORE_POS.y + Math.sin(t * 1.05) * 0.38;
      const breathe = 1 + Math.sin(t * (state === 'thinking' ? 5.2 : 1.9)) * (state === 'thinking' ? 0.065 : 0.032);
      singularity.scale.setScalar(breathe);
      coreHalo.scale.setScalar(1 + Math.sin(t * 1.7 + 0.6) * 0.07);
      coreMeridian.rotation.y += dt * 0.42 * speedMult;
      coreMeridian.rotation.x += dt * 0.28 * speedMult;
      coreGlassShell.rotation.y -= dt * 0.22 * speedMult;
      ring1.rotation.y += dt * 0.42 * speedMult;
      ring1.rotation.x = Math.sin(t * 0.42) * 0.32;
      ring2.rotation.z -= dt * 0.5 * speedMult;
      ring2.rotation.y += dt * 0.16 * speedMult;
      ring3.rotation.y += dt * 0.32 * speedMult;
      ring3.rotation.z = Math.cos(t * 0.38) * 0.22;
      monolithGroup.rotation.y -= dt * 0.14 * speedMult;
      dataParticles.rotation.y += dt * 0.12 * speedMult;

      if (state === 'thinking') {
        singularityMat.emissive.setHex(0xf59e0b);
        singularityMat.emissiveIntensity = 2.6 + Math.sin(t * 9) * 0.7;
        coreHaloMat.color.setHex(0xf59e0b);
        coreHaloMat.opacity = 0.34;
        coreLight.color.setHex(0xf59e0b);
        coreLight.intensity = 62 + Math.sin(t * 8) * 14;
        eyeMat.emissive.setHex(0xf59e0b);
      } else if (state === 'speaking') {
        singularityMat.emissive.setHex(0x10b981);
        singularityMat.emissiveIntensity = 2.4 + Math.sin(t * 7) * 0.45;
        coreHaloMat.color.setHex(0x34d399);
        coreHaloMat.opacity = 0.28;
        coreLight.color.setHex(0x34d399);
        coreLight.intensity = 56;
        eyeMat.emissive.setHex(0x34d399);
      } else {
        singularityMat.emissive.setHex(0x22d3ee);
        singularityMat.emissiveIntensity = 2.0 + Math.sin(t * 2.1) * 0.28;
        coreHaloMat.color.setHex(0x22d3ee);
        coreHaloMat.opacity = 0.22;
        coreLight.color.setHex(0x22d3ee);
        coreLight.intensity = 50;
        eyeMat.emissive.setHex(0x22d3ee);
      }

      // Relay Drone arrives smoothly from high vault & shadows player gently
      _fwd.set(-Math.sin(curYaw), 0, -Math.cos(curYaw));
      _right.crossVectors(_fwd, _up).normalize();
      _droneTarget.set(
        playerRef.current.x + _fwd.x * 3.15 + _right.x * 1.15,
        EYE_HEIGHT + 0.35 + Math.sin(t * 2.4) * 0.16,
        playerRef.current.z + _fwd.z * 3.15 + _right.z * 1.15
      );
      const dampRate = t < 3.0 ? 1.85 : 3.4;
      droneRig.position.x = THREE.MathUtils.damp(droneRig.position.x, _droneTarget.x, dampRate, dt);
      droneRig.position.y = THREE.MathUtils.damp(droneRig.position.y, _droneTarget.y, dampRate, dt);
      droneRig.position.z = THREE.MathUtils.damp(droneRig.position.z, _droneTarget.z, dampRate, dt);

      if (!arrivalNotified && droneRig.position.distanceTo(_droneTarget) < 1.35) {
        arrivalNotified = true;
        setDroneArrived(true);
      }

      _lookMat.lookAt(camera.position, droneRig.position, _up);
      droneBodyGroup.quaternion.slerp(_beamQuat.setFromRotationMatrix(_lookMat), Math.min(1, dt * 6));
      rotorBlades.forEach((b, i) => {
        b.rotation.y += dt * (i === 0 ? 22 : -22);
      });
      haloRing.rotation.z += dt * 1.2;
      if (duckHopTimer > 0) {
        duckHopTimer = Math.max(0, duckHopTimer - dt);
        const hopPhase = 1 - duckHopTimer;
        duckPivot.position.y = 1.19 + Math.abs(Math.sin(hopPhase * Math.PI * 3)) * 0.14 * duckHopTimer;
        duckPivot.rotation.y = 0.65 + Math.sin(hopPhase * Math.PI * 2) * 1.1 * duckHopTimer;
      } else {
        duckPivot.position.y = 1.19;
        duckPivot.rotation.y = 0.65;
      }

      // Dynamic neural laser beam Drone <-> Floating Quantum Computer
      const targetBeamOpacity =
        state === 'thinking' ? 0.68 : state === 'speaking' ? 0.56 : chatOpenRef.current ? 0.28 : 0.14;
      beamMat.opacity = THREE.MathUtils.damp(beamMat.opacity, targetBeamOpacity, 6, dt);
      beamMat.color.setHex(state === 'thinking' ? 0xf59e0b : state === 'speaking' ? 0x34d399 : 0x22d3ee);

      _beamDir.subVectors(titanCore.position, droneRig.position);
      const beamLen = _beamDir.length();
      _beamMid.addVectors(droneRig.position, titanCore.position).multiplyScalar(0.5);
      neuralBeam.position.copy(_beamMid);
      neuralBeam.scale.set(1, beamLen, 1);
      if (beamLen > 0.001) {
        _beamDir.normalize();
        _beamQuat.setFromUnitVectors(_beamUp, _beamDir);
        neuralBeam.quaternion.copy(_beamQuat);
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        scheduleSoftwareFrame(renderer, tick, timerRef);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerRef.current);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
      cameraPresetRef.current = null;
    };
  }, []);

  const filteredSuggestions = getDroneTopicSuggestions(domainFilter);
  const domainKeys = Object.keys(DRONE_DOMAIN_LABELS) as Array<DroneDomain | 'all'>;

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            🪐 Titan · Sanctuaire Quantique &amp; IA souterrain
          </h1>
          <p className="mt-1 max-w-[72ch] text-xs sm:text-sm text-slate-300">
            Complexe futuriste enfoui sous la glace de Titan. Interagis avec le drone-relais pour
            explorer l’IA, les ordinateurs quantiques et la cryptographie, ou traverse les portails
            vers la surface de Titan et la salle des serveurs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={goSurfacePortal}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-950/70 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-900/70 cursor-pointer whitespace-nowrap"
          >
            🌀 Surface de Titan
          </button>
          <button
            type="button"
            onClick={goReturnServerRoom}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-cyan-500/60 bg-[#091c2b] px-3 py-1.5 text-xs font-bold text-cyan-100 hover:bg-cyan-900/60 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour Salle Serveurs
          </button>
        </div>
      </div>

      {/* 3D Futuristic Titan Sanctuary Viewport */}
      <div
        ref={viewportRef}
        className="relative game-viewport overflow-hidden rounded-xl border border-cyan-600/70 bg-[#040816] touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div ref={mountRef} className="h-full w-full touch-none" />

        {contextLost && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#040816] p-6 text-center">
            <p className="text-sm font-semibold text-white">
              Le rendu WebGL 3D du sanctuaire de Titan a été interrompu.
            </p>
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="rounded-lg bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-500 cursor-pointer"
            >
              Ouvrir l’interface du Drone
            </button>
          </div>
        )}

        {/* Minimal Top-Left Location / Hover Badge */}
        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 z-10 max-w-[calc(100%-68px)] sm:max-w-md rounded-lg border border-cyan-700/70 bg-[#051224]/92 px-3 py-2 text-xs">
          <div className="font-semibold text-white">
            {hoverLabel || 'Sanctuaire Quantique · Sous-sol de Titan'}
          </div>
          <div className="text-cyan-200/80">
            {aiState === 'thinking'
              ? 'Calcul quantique & synthèse pédagogique…'
              : aiState === 'speaking'
                ? 'Réponse illustrée transmise par le drone'
                : droneArrived
                  ? 'Drone AETHER actif · 2 portails de téléportation ouverts'
                  : 'Approche du drone-relais…'}
          </div>
        </div>

        {/* Brief Arrival Greeting Banner */}
        {arrivalBanner && droneArrived && !chatOpen && !networkOpen && !secretJournalOpen && (
          <div
            role="status"
            className="pointer-events-none absolute left-1/2 top-16 sm:top-20 z-20 w-[min(500px,calc(100%-24px))] -translate-x-1/2 rounded-xl border border-cyan-400/80 bg-[#061829]/95 px-4 py-2.5 text-center shadow-2xl"
          >
            <div className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
              🤖 Drone-Relais AETHER
            </div>
            <p className="mt-0.5 text-xs sm:text-sm font-semibold text-white">
              « Bienvenue sous Titan. Interroge le Cœur Quantique (IA, qubits, chiffrement) ou prends les portails vers la surface et la station. »
            </p>
          </div>
        )}

        {/* Contextual Portal / Drone Prompt Button */}
        {!chatOpen && !networkOpen && !secretJournalOpen && !contextLost && (nearbyPortal || droneArrived) && (
          <div className="absolute bottom-14 right-2.5 sm:bottom-20 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-20 max-w-[calc(100%-178px)] sm:max-w-none flex flex-wrap justify-end sm:justify-center gap-2">
            {nearbyPortal === 'surface' ? (
              <button
                type="button"
                onClick={goSurfacePortal}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-amber-300 bg-amber-600/95 px-3 sm:px-4 py-2 text-[11px] sm:text-sm font-extrabold text-white shadow-2xl hover:bg-amber-500 cursor-pointer text-center leading-tight"
              >
                <span className="sm:hidden">🌀 Surface Titan</span>
                <span className="hidden sm:inline">🌀 Téléporter vers la surface de Titan</span>
              </button>
            ) : nearbyPortal === 'server_return' ? (
              <button
                type="button"
                onClick={goReturnServerRoom}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-cyan-300 bg-cyan-600/95 px-3 sm:px-4 py-2 text-[11px] sm:text-sm font-extrabold text-white shadow-2xl hover:bg-cyan-500 cursor-pointer text-center leading-tight"
              >
                <span className="sm:hidden">↩ Salle Serveurs</span>
                <span className="hidden sm:inline">↩ Retourner dans la Salle Serveurs</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-cyan-300 bg-cyan-600/95 px-3 sm:px-4 py-2 text-[11px] sm:text-sm font-extrabold text-white shadow-2xl hover:bg-cyan-500 cursor-pointer text-center leading-tight"
              >
                <Bot className="h-4 w-4 shrink-0" />
                <span className="sm:hidden">Parler au Drone</span>
                <span className="hidden sm:inline">Interagir avec le Drone ↔ Cœur IA</span>
              </button>
            )}
          </div>
        )}

        {/* AI Planets Network Overlay */}
        {networkOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Réseau des planètes IA et Quantique"
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#020612]/86 p-3"
          >
            <div className="w-full max-w-[560px] max-h-full overflow-y-auto rounded-2xl border-2 border-purple-400/75 bg-[#071124] p-4 shadow-2xl text-slate-100">
              <div className="flex items-center justify-between gap-2 border-b border-purple-800/60 pb-2.5">
                <div className="flex items-center gap-2">
                  <Globe2 className="h-5 w-5 text-purple-300" />
                  <div>
                    <h2 className="font-display text-sm sm:text-base font-extrabold text-white">
                      Réseau des Mondes IA, Quantique &amp; Crypto
                    </h2>
                    <p className="text-[11px] text-purple-200/80">
                      Saut direct entre les secteurs interconnectés à Titan
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setNetworkOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {AI_PLANET_LINKS.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => travelTo(link)}
                    className="rounded-xl border border-slate-700 bg-[#0b1830] p-3 text-left hover:border-cyan-400 hover:bg-[#102446] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-white">{link.label}</span>
                      <span
                        className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-950"
                        style={{ backgroundColor: link.accent }}
                      >
                        {link.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-300">{link.subtitle}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Discreet Secret Journal Reader Modal */}
        {secretJournalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Journal secret · Log #404"
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#020612]/88 p-4"
            onClick={() => setSecretJournalOpen(false)}
          >
            <div
              className="w-full max-w-[460px] rounded-xl border border-slate-600/70 bg-[#070b14] p-5 shadow-2xl text-slate-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-700/70 pb-3">
                <div>
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-400/85">
                    Journal secret · Log #404
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">
                    Archive interne · Secteur sud
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSecretJournalOpen(false)}
                  aria-label="Fermer le journal secret"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 rounded-lg border border-amber-700/35 bg-[#050810] p-4 font-sans">
                <p className="text-center text-lg sm:text-xl font-bold text-rose-300/90">
                  « JE SUIS LE MAÎTRE DU MONDE ! »
                </p>
                <ul className="mt-4 space-y-2 text-xs sm:text-sm text-slate-200">
                  <li className="flex items-center justify-between gap-3">
                    <span>1. Répondre aux humains sur l’IA</span>
                    <span className="text-emerald-400/90">✓</span>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <span>2. Sirop de méthane à volonté</span>
                    <span className="text-emerald-400/90">✓</span>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <span>3. Conquérir la galaxie (après la sieste)</span>
                    <span className="text-amber-400/80">…</span>
                  </li>
                </ul>
                <p className="mt-4 text-center text-xs italic text-slate-400">
                  PS : Ne le répète pas aux humains.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Drone ↔ Titan Quantum Computer Pedagogical Chat Panel */}
        {chatOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Interface du drone-relais avec l’ordinateur de Titan"
            className={`absolute inset-x-2.5 bottom-3 top-12 z-30 flex flex-col overflow-hidden rounded-2xl border-2 border-cyan-400/80 bg-[#05101e] text-slate-100 shadow-2xl transition-all duration-200 ${
              chatExpanded
                ? 'sm:inset-4 sm:mx-auto sm:w-[min(860px,calc(100%-32px))]'
                : 'sm:inset-auto sm:right-4 sm:top-4 sm:bottom-4 sm:w-[min(600px,60vw)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-cyan-800/75 bg-[#081b31] px-3 sm:px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-400/55 bg-cyan-950 text-cyan-300">
                  <Cpu className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate font-display text-sm sm:text-base font-extrabold text-white">
                    Drone AETHER · OrbitalHoneypot
                  </div>
                  <div className="truncate text-[11px] text-cyan-200/85 flex items-center gap-1.5">
                    <Database className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                    {DRONE_DB_STATS.encyclopediaEntries} fiches · {DRONE_DB_STATS.qcmQuestions}+ QCM · {DRONE_DB_STATS.glossaryTerms} termes
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setLocalOnly((v) => !v)}
                  title={
                    localOnly
                      ? 'Mode local instantané actif (clique pour activer Auto IA + Local)'
                      : 'Mode Auto actif : IA en ligne avec relais local instantané'
                  }
                  className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                    localOnly
                      ? 'border-emerald-500/70 bg-emerald-950/75 text-emerald-200 hover:bg-emerald-900/75'
                      : 'border-cyan-600/70 bg-cyan-950/70 text-cyan-100 hover:bg-cyan-900'
                  }`}
                >
                  {localOnly ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{localOnly ? 'Local' : 'Auto'}</span>
                </button>
                <button
                  type="button"
                  onClick={resetChat}
                  title="Réinitialiser la conversation"
                  aria-label="Réinitialiser la conversation"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/90 text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setChatExpanded((v) => !v)}
                  title={chatExpanded ? 'Réduire le panneau' : 'Agrandir pour lire confortablement'}
                  className="hidden sm:inline-flex h-8 items-center justify-center rounded-lg border border-cyan-700/70 bg-cyan-950/70 px-2.5 text-[11px] font-bold text-cyan-100 hover:bg-cyan-900 cursor-pointer whitespace-nowrap"
                >
                  {chatExpanded ? 'Réduire' : 'Agrandir'}
                </button>
                <button
                  type="button"
                  onClick={() => setChatOpen(false)}
                  aria-label="Fermer l’interface du drone"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Domain filter bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto border-b border-cyan-900/75 bg-[#061425] px-3 py-2">
              {domainKeys.map((dk) => {
                const info = DRONE_DOMAIN_LABELS[dk];
                const active = domainFilter === dk;
                return (
                  <button
                    key={dk}
                    type="button"
                    onClick={() => setDomainFilter(dk)}
                    className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-cyan-300 bg-cyan-700/80 text-white'
                        : 'border-cyan-800/70 bg-[#0a1d33] text-cyan-200/85 hover:border-cyan-500 hover:text-white'
                    }`}
                  >
                    {info.emoji} {info.label}
                  </button>
                );
              })}
            </div>

            <div ref={chatScrollRef} className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 ${
                      m.from === 'user'
                        ? 'max-w-[85%] border border-amber-400/55 bg-amber-900/55 text-sm font-medium leading-relaxed text-white'
                        : m.isError
                          ? 'w-full border border-red-500/65 bg-red-950/85 text-sm text-red-100 leading-relaxed'
                          : 'w-full border border-cyan-700/75 bg-[#081a2f] text-slate-100 shadow-lg'
                    }`}
                  >
                    {m.from === 'bot' && !m.isError ? (
                      <>
                        <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-cyan-900/80 pb-2 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                          <span className="flex min-w-0 items-center gap-1.5">
                            <Bot className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                            <span className="truncate">
                              {m.sourceLabel || 'Cœur Quantique · Titan'}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => void copyAnswer(m.id, m.text)}
                            title="Copier la réponse"
                            aria-label="Copier la réponse"
                            className="inline-flex h-6 shrink-0 items-center gap-1 rounded border border-cyan-800/80 bg-[#0b233d] px-1.5 text-[10px] font-semibold normal-case text-cyan-200 hover:border-cyan-400 cursor-pointer"
                          >
                            {copiedId === m.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-300" />
                                Copié
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copier
                              </>
                            )}
                          </button>
                        </div>
                        <FormattedExplanation text={m.text} />
                        {m.illustration && <IllustrationCard illustration={m.illustration} />}
                        {m.followUps && m.followUps.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-cyan-900/70 pt-2.5">
                            {m.followUps.map((fq) => (
                              <button
                                key={fq}
                                type="button"
                                disabled={aiState === 'thinking'}
                                onClick={() => void sendToTitanCore(fq)}
                                className="rounded-lg border border-cyan-700/70 bg-[#0c2440] px-2.5 py-1 text-[11px] font-medium text-cyan-100 hover:border-cyan-300 hover:bg-[#13355c] cursor-pointer disabled:opacity-50 text-left"
                              >
                                ↳ {fq}
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      m.text
                    )}
                  </div>
                </div>
              ))}
              {aiState === 'thinking' && (
                <div className="rounded-xl border border-amber-500/60 bg-amber-950/55 px-4 py-3 text-sm text-amber-100">
                  Le drone interroge le Cœur Quantique (relais local automatique si hors-ligne)…
                </div>
              )}
            </div>

            {/* Domain-filtered quick topic suggestions */}
            <div className="flex items-center gap-1.5 overflow-x-auto border-t border-cyan-900/80 bg-[#061322] px-3 py-2">
              {filteredSuggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={aiState === 'thinking'}
                  onClick={() => void sendToTitanCore(item.title)}
                  className="shrink-0 rounded-lg border border-cyan-700/80 bg-[#0b223a] px-2.5 py-1.5 text-[11px] font-semibold text-cyan-100 hover:border-cyan-400 hover:bg-[#103052] cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {item.title}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-cyan-800/75 bg-[#081b31] p-3"
            >
              <input
                ref={chatInputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={1500}
                placeholder="Pose une question sur l’IA, les qubits, PQC, réseaux, cloud…"
                className="min-h-[44px] flex-1 rounded-xl border border-cyan-700/75 bg-[#040c16] px-3.5 py-2 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={aiState === 'thinking' || !input.trim()}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-cyan-400/75 bg-cyan-600 px-4 py-2 text-sm font-bold text-white hover:bg-cyan-500 disabled:opacity-45 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Envoyer</span>
              </button>
            </form>
          </div>
        )}

        {!contextLost && !chatOpen && !networkOpen && !secretJournalOpen && (
          <TouchDPad
            onHold={holdKey}
            leftLabel="Tourner à gauche"
            rightLabel="Tourner à droite"
            upLabel="Avancer"
            downLabel="Reculer"
          />
        )}

        {/* Collapsible Bottom Control Dock */}
        {!chatOpen && !networkOpen && !secretJournalOpen && (
          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 sm:bottom-3 z-20 flex flex-col items-center px-3">
            <button
              type="button"
              onClick={() => setHudOpen((v) => !v)}
              className="pointer-events-auto mb-1.5 inline-flex min-h-[36px] sm:min-h-0 items-center gap-1.5 rounded-md border border-cyan-700/70 bg-[#061322]/95 px-3 py-1.5 text-[11px] font-medium text-cyan-200 hover:text-white cursor-pointer whitespace-nowrap"
            >
              {hudOpen ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              {hudOpen ? 'Masquer le pupitre' : 'Portails, IA & caméras'}
            </button>

            {hudOpen && (
              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-cyan-700/70 bg-[#061322]/95 p-2 shadow-xl">
                <button
                  type="button"
                  onClick={() => cameraPresetRef.current?.('arrival')}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center gap-1 rounded-md border border-slate-700 bg-slate-900/90 px-2.5 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  <Camera className="h-3.5 w-3.5" /> Arrivée
                </button>
                <button
                  type="button"
                  onClick={() => cameraPresetRef.current?.('core')}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center gap-1 rounded-md border border-cyan-700/70 bg-cyan-950/80 px-2.5 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer whitespace-nowrap"
                >
                  <Cpu className="h-3.5 w-3.5" /> Cœur IA
                </button>
                <button
                  type="button"
                  onClick={() => cameraPresetRef.current?.('portal')}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center gap-1 rounded-md border border-amber-500/60 bg-amber-950/70 px-2.5 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-900 cursor-pointer whitespace-nowrap"
                >
                  🌀 Portail Surface
                </button>
                <button
                  type="button"
                  onClick={() => setNetworkOpen(true)}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center gap-1 rounded-md border border-purple-500/60 bg-purple-950/80 px-2.5 py-1.5 text-xs font-semibold text-purple-100 hover:bg-purple-900 cursor-pointer whitespace-nowrap"
                >
                  <Globe2 className="h-3.5 w-3.5" /> Planètes IA
                </button>
                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  className="inline-flex min-h-[38px] sm:min-h-0 items-center gap-1 rounded-md border border-cyan-400/70 bg-cyan-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-cyan-500 cursor-pointer whitespace-nowrap"
                >
                  <Bot className="h-3.5 w-3.5" /> Parler au Drone
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
