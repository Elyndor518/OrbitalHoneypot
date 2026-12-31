import { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Mic,
  MicOff,
  MonitorUp,
  Phone,
  PhoneOff,
  Server,
  Shield,
  Users,
} from 'lucide-react';
import { VisioGeneralWorkshop } from './VisioGeneralWorkshop';

export type VisioDiagramMode = 'visio-general' | 'visio-universal' | 'visio-vendors' | 'cisco-arch';

interface VisioArchitectureExplorerProps {
  mode: VisioDiagramMode;
  initialNode?: string;
}

type UniversalStageId = 'capture' | 'codec' | 'signal' | 'bridge' | 'nat';

interface UniversalStageInfo {
  id: UniversalStageId;
  stepNum: number;
  title: string;
  question: string;
  plainSummary: string;
  analogy: string;
  concrete: string;
  techTerms: string;
}

const UNIVERSAL_STAGES: UniversalStageInfo[] = [
  {
    id: 'capture',
    stepNum: 1,
    title: 'Filmer la salle et capter la voix sans écho',
    question: 'Dans la pièce',
    plainSummary:
      'Avant même d’utiliser Internet, la caméra filme les visages et les microphones captent les voix. Un processeur audio supprime l’écho pour que ton interlocuteur ne s’entende pas parler dans les haut-parleurs de ta salle.',
    analogy:
      'Un caméraman et un preneur de son qui filment une scène en évitant que le micro ne capte les enceintes de la salle.',
    concrete:
      'Sur les systèmes récents, la caméra repère automatiquement la personne qui parle et cadre sur elle.',
    techTerms: 'Caméra 1080p/4K · Micros de table · AEC (Annulation d’écho)',
  },
  {
    id: 'codec',
    stepNum: 2,
    title: 'Compresser l’image et le son pour voyager vite',
    question: 'Le rôle du codec',
    plainSummary:
      'Une vidéo brute pèserait plus de 1 500 Mbps : elle bloquerait Internet ! Le codec (Codeur-Décodeur) rétrécit l’image en n’envoyant que ce qui bouge, puis la reconstitue instantanément sur l’écran en face.',
    analogy:
      'Aspirer l’air d’une couette sous vide pour l’envoyer dans un petit colis, puis la regonfler à l’arrivée.',
    concrete:
      'Si ta connexion ralentit (Wi-Fi ou 4G), le codec baisse doucement la finesse de l’image mais protège la voix pour ne pas couper l’appel.',
    techTerms: 'Vidéo : H.264, H.265, AV1 · Audio : Opus, G.722',
  },
  {
    id: 'signal',
    stepNum: 3,
    title: 'Appeler et se mettre d’accord avant de parler',
    question: 'La signalisation',
    plainSummary:
      'Avant de transmettre la vidéo, il faut joindre le bon correspondant, faire sonner son appareil et négocier une qualité commune (format d’image, adresse d’envoi). C’est le rôle de la signalisation.',
    analogy:
      'Comme au téléphone : on compose le numéro, ça sonne, on dit « Allô, on se parle en HD ? » puis la discussion démarre.',
    concrete:
      'Dès que ton collègue décroche, la sonnerie s’arrête et la vidéo démarre en continu.',
    techTerms: 'SIP (téléphonie & salles) · WebRTC (navigateurs) · H.323 (ancien)',
  },
  {
    id: 'bridge',
    stepNum: 4,
    title: 'Réunir plusieurs personnes et partager un écran',
    question: 'Le pont de conférence',
    plainSummary:
      'À 10 personnes, impossible d’envoyer 9 vidéos séparées depuis son PC ! Un serveur central appelé « pont » rassemble tout le monde et réserve une deuxième voie dédiée au partage de présentation.',
    analogy:
      'Un bureau de tri postal central : chacun envoie un seul courrier et reçoit les nouvelles de tout le groupe.',
    concrete:
      'Un pont moderne (SFU : Teams, Zoom, Webex) redistribue les flux sans ré-encoder toute l’image, contrairement aux anciens ponts MCU.',
    techTerms: 'Pont moderne SFU vs ancien pont MCU · Partage d’écran BFCP / H.239',
  },
  {
    id: 'nat',
    stepNum: 5,
    title: 'Traverser les sécurités de l’entreprise sans bloquer',
    question: 'Pare-feu & DMZ',
    plainSummary:
      'Un pare-feu protège le réseau de l’entreprise en bloquant les connexions inconnues venues d’Internet. Pour laisser passer la vidéo sans danger, on utilise un guichet d’accueil sécurisé à l’entrée (DMZ ou relais TURN).',
    analogy:
      'Un visiteur passe par l’accueil à l’entrée du bâtiment plutôt que d’entrer directement dans les couloirs privés.',
    concrete:
      'Sans ce guichet ou relais, la sonnerie passe mais l’image reste noire ou l’appel coupe après 30 secondes.',
    techTerms: 'Pare-feu / NAT · Relais ICE / STUN / TURN · Passerelle DMZ / SBC',
  },
];

function UniversalVisualStage({
  stageId,
  aecActive,
  netProfile,
  bridgeCompare,
  firewallMode,
}: {
  stageId: UniversalStageId;
  aecActive: boolean;
  netProfile: 'fibre' | '4g' | 'wifi';
  bridgeCompare: 'mcu' | 'sfu';
  firewallMode: 'blocked' | 'dmz';
}) {
  if (stageId === 'capture') {
    return (
      <svg
        viewBox="0 0 600 180"
        className="w-full h-auto rounded-lg border border-teal-900/80 bg-[#061519]"
        role="img"
        aria-label="Illustration de la capture caméra et suppression d'écho dans une salle"
      >
        <defs>
          <linearGradient id="cam-cone" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(45,212,191,0.42)" />
            <stop offset="100%" stopColor="rgba(45,212,191,0.04)" />
          </linearGradient>
        </defs>
        {/* Room floor & screen wall */}
        <rect x="14" y="16" width="572" height="148" rx="10" fill="#081b21" stroke="#134e4a" />
        {/* TV + Camera bar on left wall */}
        <rect x="34" y="42" width="14" height="96" rx="4" fill="#0f2b33" stroke="#5eead4" strokeWidth="1.5" />
        <rect x="48" y="76" width="18" height="28" rx="4" fill="#0f766e" stroke="#99f6e4" />
        <circle cx="62" cy="90" r="4.5" fill="#061519" stroke="#5eead4" strokeWidth="1.5" />
        {/* Camera Field of View cone */}
        <polygon points="66,85 265,30 265,150 66,95" fill="url(#cam-cone)" />
        {/* Table & Speakers */}
        <rect x="170" y="72" width="120" height="44" rx="16" fill="#0f2b33" stroke="#2dd4bf" strokeWidth="1.2" />
        {/* Person 1 & 2 */}
        <circle cx="205" cy="54" r="12" fill="#2dd4bf" />
        <rect x="191" y="68" width="28" height="14" rx="7" fill="#0d9488" />
        <circle cx="255" cy="54" r="12" fill="#38bdf8" />
        <rect x="241" y="68" width="28" height="14" rx="7" fill="#0284c7" />
        {/* Table microphone */}
        <rect x="220" y="88" width="20" height="10" rx="3" fill="#f59e0b" />
        {/* Sound wave from speaker to mic vs Echo loop */}
        <path
          d="M 52 52 Q 130 28 225 84"
          fill="none"
          stroke={aecActive ? '#10b981' : '#ef4444'}
          strokeWidth="2.5"
          strokeDasharray={aecActive ? '4 4' : undefined}
        />
        {!aecActive && (
          <circle r="4.5" fill="#ef4444">
            <animateMotion dur="1.4s" repeatCount="indefinite" path="M 52 52 Q 130 28 225 84" />
          </circle>
        )}
        {/* Processor DSP box on right */}
        <rect x="335" y="42" width="230" height="96" rx="8" fill="#06181d" stroke={aecActive ? '#10b981' : '#ef4444'} strokeWidth="1.5" />
        <text x="450" y="66" textAnchor="middle" className="fill-white text-[12px] font-bold">
          {aecActive ? 'Processeur audio (AEC actif)' : 'Sans anti-écho (AEC coupé)'}
        </text>
        {/* Clean voice wave */}
        <path
          d={
            aecActive
              ? 'M 365 98 Q 385 78 405 98 T 445 98 T 485 98 T 525 98'
              : 'M 365 98 L 380 74 L 395 122 L 410 70 L 425 126 L 440 76 L 455 120 L 475 80 L 495 118 L 525 98'
          }
          fill="none"
          stroke={aecActive ? '#34d399' : '#f87171'}
          strokeWidth="2.5"
        />
        <text
          x="450"
          y="124"
          textAnchor="middle"
          className={`text-[10px] font-medium ${aecActive ? 'fill-emerald-300' : 'fill-rose-300'}`}
        >
          {aecActive ? 'Voix nette · Écho supprimé' : 'L’écho des enceintes repart dans le micro !'}
        </text>
      </svg>
    );
  }

  if (stageId === 'codec') {
    const resLabel = netProfile === 'fibre' ? '1080p HD' : netProfile === '4g' ? '720p fluide' : '360p allégé';
    const mbpsLabel = netProfile === 'fibre' ? '3,0 Mbps' : netProfile === '4g' ? '1,2 Mbps' : '0,45 Mbps';
    const packetWidth = netProfile === 'fibre' ? 14 : netProfile === '4g' ? 10 : 7;
    const screenColor = netProfile === 'fibre' ? '#2dd4bf' : netProfile === '4g' ? '#38bdf8' : '#f59e0b';
    return (
      <svg
        viewBox="0 0 600 180"
        className="w-full h-auto rounded-lg border border-teal-900/80 bg-[#061519]"
        role="img"
        aria-label="Illustration de la compression vidéo par un codec selon le réseau"
      >
        <rect x="14" y="16" width="572" height="148" rx="10" fill="#081b21" stroke="#134e4a" />
        {/* Huge raw video pipe on left */}
        <rect x="28" y="48" width="128" height="84" rx="8" fill="#0e2930" stroke="#2dd4bf" strokeOpacity="0.4" />
        <text x="92" y="76" textAnchor="middle" className="fill-teal-50 text-[11px] font-bold">
          Vidéo brute
        </text>
        <text x="92" y="96" textAnchor="middle" className="fill-rose-300 font-mono text-[12px] font-bold">
          1 500 Mbps
        </text>
        <text x="92" y="114" textAnchor="middle" className="fill-teal-200/70 text-[9.5px]">
          Trop lourd pour Internet
        </text>

        {/* Wide incoming arrow */}
        <rect x="156" y="72" width="46" height="36" fill="rgba(244,63,94,0.3)" />

        {/* Codec funnel */}
        <polygon points="202,42 292,66 292,114 202,138" fill="#0f766e" stroke="#99f6e4" strokeWidth="2" />
        <text x="246" y="88" textAnchor="middle" className="fill-white text-[12px] font-bold">
          CODEC
        </text>
        <text x="246" y="104" textAnchor="middle" className="fill-teal-100 text-[9.5px]">
          H.264 / Opus
        </text>

        {/* Compressed stream pipe */}
        <line x1="292" y1="90" x2="412" y2="90" stroke="#2dd4bf" strokeWidth="3" strokeDasharray="5 4" />
        <rect x="310" y="83" width={packetWidth} height="14" rx="3" fill="#fbbf24">
          <animate attributeName="x" from="296" to="394" dur="1.3s" repeatCount="indefinite" />
        </rect>
        <text x="352" y="72" textAnchor="middle" className="fill-emerald-300 font-mono text-[11px] font-bold">
          {mbpsLabel}
        </text>
        <text x="352" y="116" textAnchor="middle" className="fill-teal-200/70 text-[9.5px]">
          Paquets légers
        </text>

        {/* Distant screen preview */}
        <rect x="412" y="34" width="156" height="112" rx="8" fill="#06181d" stroke={screenColor} strokeWidth="2" />
        <circle cx="490" cy="70" r="15" fill={screenColor} opacity={netProfile === 'wifi' ? 0.65 : 0.95} />
        <rect x="466" y="88" width="48" height="22" rx="10" fill={screenColor} opacity={netProfile === 'wifi' ? 0.65 : 0.95} />
        <text x="490" y="128" textAnchor="middle" className="fill-white text-[10.5px] font-bold">
          Écran reçu : {resLabel}
        </text>
        <text x="490" y="140" textAnchor="middle" className="fill-emerald-300 text-[9px]">
          Voix fluide prioritaire
        </text>
      </svg>
    );
  }

  if (stageId === 'signal') {
    return (
      <svg
        viewBox="0 0 600 180"
        className="w-full h-auto rounded-lg border border-teal-900/80 bg-[#061519]"
        role="img"
        aria-label="Séquence visuelle d'établissement d'un appel vidéo"
      >
        <rect x="14" y="16" width="572" height="148" rx="10" fill="#081b21" stroke="#134e4a" />
        {/* Left caller */}
        <rect x="30" y="36" width="120" height="108" rx="8" fill="#0c2830" stroke="#2dd4bf" strokeWidth="1.5" />
        <text x="90" y="78" textAnchor="middle" className="fill-white text-[12px] font-bold">
          Salle Paris
        </text>
        <text x="90" y="96" textAnchor="middle" className="fill-teal-300 font-mono text-[10px]">
          8001@corp.local
        </text>
        <text x="90" y="122" textAnchor="middle" className="fill-teal-200/75 text-[9.5px]">
          Appelle...
        </text>

        {/* Right receiver */}
        <rect x="450" y="36" width="120" height="108" rx="8" fill="#0c2830" stroke="#10b981" strokeWidth="1.5" />
        <text x="510" y="78" textAnchor="middle" className="fill-white text-[12px] font-bold">
          PC Camille
        </text>
        <text x="510" y="96" textAnchor="middle" className="fill-emerald-300 font-mono text-[10px]">
          Télétravail
        </text>
        <text x="510" y="122" textAnchor="middle" className="fill-emerald-200 text-[9.5px]">
          Décroche !
        </text>

        {/* 3 Exchange Arrows */}
        <line x1="154" y1="54" x2="446" y2="54" stroke="#2dd4bf" strokeWidth="2" />
        <rect x="218" y="40" width="164" height="20" rx="5" fill="#0a292f" stroke="#2dd4bf" />
        <text x="300" y="54" textAnchor="middle" className="fill-teal-100 text-[10px] font-semibold">
          1. « Allô ? Je veux t’appeler »
        </text>

        <line x1="446" y1="90" x2="154" y2="90" stroke="#fbbf24" strokeWidth="2" />
        <rect x="214" y="76" width="172" height="20" rx="5" fill="#2c1d07" stroke="#f59e0b" />
        <text x="300" y="90" textAnchor="middle" className="fill-amber-200 text-[10px] font-semibold">
          2. « OK, on parle en H.264 / Opus »
        </text>

        <line x1="154" y1="126" x2="446" y2="126" stroke="#10b981" strokeWidth="3" strokeDasharray="6 4" />
        <circle r="4.5" fill="#34d399">
          <animateMotion dur="1.5s" repeatCount="indefinite" path="M154 126 L446 126" />
        </circle>
        <rect x="220" y="112" width="160" height="20" rx="5" fill="#06281e" stroke="#10b981" />
        <text x="300" y="126" textAnchor="middle" className="fill-emerald-200 text-[10px] font-bold">
          3. Vidéo et son en direct !
        </text>
      </svg>
    );
  }

  if (stageId === 'bridge') {
    const isSfu = bridgeCompare === 'sfu';
    return (
      <svg
        viewBox="0 0 600 180"
        className="w-full h-auto rounded-lg border border-teal-900/80 bg-[#061519]"
        role="img"
        aria-label="Comparaison visuelle entre un pont moderne SFU et un ancien pont MCU"
      >
        <rect x="14" y="16" width="572" height="148" rx="10" fill="#081b21" stroke="#134e4a" />
        {/* 3 participants on left */}
        {[
          { y: 42, label: 'Paris' },
          { y: 90, label: 'Lyon' },
          { y: 138, label: 'Camille' },
        ].map((p) => (
          <g key={p.label}>
            <rect x="28" y={p.y - 16} width="76" height="32" rx="6" fill="#0c2830" stroke="#2dd4bf" strokeOpacity="0.45" />
            <text x="66" y={p.y + 4} textAnchor="middle" className="fill-teal-50 text-[10.5px] font-semibold">
              {p.label}
            </text>
            <line x1="104" y1={p.y} x2="210" y2="90" stroke={isSfu ? '#2dd4bf' : '#f59e0b'} strokeWidth="2" />
          </g>
        ))}

        {/* Central bridge */}
        <rect
          x="210"
          y="46"
          width="136"
          height="88"
          rx="10"
          fill={isSfu ? '#0f4c4c' : '#451a03'}
          stroke={isSfu ? '#2dd4bf' : '#f59e0b'}
          strokeWidth="2"
        />
        <text x="278" y="80" textAnchor="middle" className="fill-white text-[12px] font-bold">
          {isSfu ? 'Pont SFU' : 'Pont MCU'}
        </text>
        <text x="278" y="98" textAnchor="middle" className="fill-teal-100 text-[9.5px]">
          {isSfu ? 'Aiguille sans ré-encoder' : 'Recalcule une mosaïque'}
        </text>
        <text x="278" y="114" textAnchor="middle" className="fill-emerald-300 text-[9.5px]">
          {isSfu ? 'CPU léger · Grand groupe' : 'CPU lourd · Mosaïque fixe'}
        </text>

        {/* Link to screen output */}
        <line x1="346" y1="90" x2="404" y2="90" stroke={isSfu ? '#2dd4bf' : '#f59e0b'} strokeWidth="2.5" />

        {/* Meeting screen mockup on right */}
        <rect x="404" y="30" width="166" height="120" rx="8" fill="#06181d" stroke="#2dd4bf" strokeOpacity="0.5" strokeWidth="1.5" />
        {isSfu ? (
          <>
            {/* Adaptive speaker + slide + small thumbnails */}
            <rect x="414" y="40" width="96" height="66" rx="4" fill="#0d353b" stroke="#2dd4bf" />
            <text x="462" y="76" textAnchor="middle" className="fill-teal-100 text-[9.5px] font-bold">
              Diapos (BFCP)
            </text>
            <rect x="516" y="40" width="44" height="30" rx="4" fill="#115e59" />
            <rect x="516" y="76" width="44" height="30" rx="4" fill="#0284c7" />
            <text x="487" y="132" textAnchor="middle" className="fill-emerald-300 text-[9.5px] font-semibold">
              Chaque écran adapté
            </text>
          </>
        ) : (
          <>
            {/* Fixed 2x2 mosaic */}
            <rect x="416" y="40" width="68" height="36" rx="3" fill="#78350f" />
            <rect x="490" y="40" width="68" height="36" rx="3" fill="#92400e" />
            <rect x="416" y="82" width="68" height="36" rx="3" fill="#92400e" />
            <rect x="490" y="82" width="68" height="36" rx="3" fill="#78350f" />
            <text x="487" y="135" textAnchor="middle" className="fill-amber-300 text-[9.5px] font-semibold">
              1 image unique pour tous
            </text>
          </>
        )}
      </svg>
    );
  }

  // nat / firewall
  const ok = firewallMode === 'dmz';
  return (
    <svg
      viewBox="0 0 600 180"
      className="w-full h-auto rounded-lg border border-teal-900/80 bg-[#061519]"
      role="img"
      aria-label="Illustration de la traversée d'un pare-feu d'entreprise"
    >
      <rect x="14" y="16" width="572" height="148" rx="10" fill="#081b21" stroke="#134e4a" />
      {/* Internal Company */}
      <rect x="28" y="34" width="160" height="112" rx="8" fill="#0b2930" stroke="#2dd4bf" />
      <text x="108" y="60" textAnchor="middle" className="fill-teal-200 text-[11px] font-bold">
        Entreprise (LAN privé)
      </text>
      <rect x="54" y="76" width="108" height="44" rx="6" fill="#0f766e" />
      <text x="108" y="102" textAnchor="middle" className="fill-white text-[11px] font-semibold">
        Salle de réunion
      </text>

      {/* Firewall wall */}
      <rect x="245" y="28" width="22" height="124" rx="4" fill="#991b1b" stroke="#f87171" />
      <text x="256" y="160" textAnchor="middle" className="fill-rose-300 text-[9px] font-bold">
        PARE-FEU
      </text>

      {/* DMZ Guard Booth */}
      <rect
        x="300"
        y="40"
        width="124"
        height="64"
        rx="8"
        fill={ok ? '#064e3b' : '#1f2937'}
        stroke={ok ? '#34d399' : '#475569'}
        strokeWidth="1.5"
      />
      <text x="362" y="68" textAnchor="middle" className="fill-white text-[11px] font-bold">
        Guichet sécurisé
      </text>
      <text x="362" y="86" textAnchor="middle" className="fill-emerald-300 text-[9.5px]">
        DMZ / Relais TURN
      </text>

      {/* External caller */}
      <rect x="462" y="54" width="108" height="72" rx="8" fill="#0e2930" stroke="#38bdf8" />
      <text x="516" y="86" textAnchor="middle" className="fill-white text-[11px] font-bold">
        Extérieur
      </text>
      <text x="516" y="104" textAnchor="middle" className="fill-sky-200 text-[9.5px]">
        Télétravail / B2B
      </text>

      {ok ? (
        <>
          <path d="M 162 92 L 300 72 L 462 86" fill="none" stroke="#34d399" strokeWidth="3" strokeDasharray="6 4" />
          <circle r="5" fill="#34d399">
            <animateMotion dur="1.7s" repeatCount="indefinite" path="M 162 92 L 300 72 L 462 86" />
          </circle>
          <text x="362" y="132" textAnchor="middle" className="fill-emerald-300 text-[10.5px] font-semibold">
            Passage autorisé et chiffré !
          </text>
        </>
      ) : (
        <>
          <line x1="462" y1="120" x2="274" y2="120" stroke="#ef4444" strokeWidth="3" />
          <circle cx="274" cy="120" r="10" fill="#dc2626" />
          <text x="274" y="124" textAnchor="middle" className="fill-white text-[11px] font-bold">
            X
          </text>
          <text x="368" y="138" textAnchor="middle" className="fill-rose-300 text-[10.5px] font-semibold">
            Flux bloqué : écran noir / coupe à 30s
          </text>
        </>
      )}
    </svg>
  );
}

type VendorId = 'cisco' | 'poly' | 'lifesize' | 'mtr';

interface VendorSpec {
  id: VendorId;
  name: string;
  tagline: string;
  controlModel: string;
  protocols: string;
  roomUiName: string;
  roomUiButtons: string[];
  accentHex: string;
  chain: { label: string; sub: string; zone: 'room' | 'core' | 'edge'; icon: 'cam' | 'srv' | 'cloud' | 'lock' | 'pc' }[];
  strengths: string;
}

const VENDORS: Record<VendorId, VendorSpec> = {
  cisco: {
    id: 'cisco',
    name: 'Cisco (On-Prem & Webex)',
    tagline: 'Contrôle interne CUCM ou cloud Webex avec traversée DMZ Expressway',
    controlModel: 'Hybride : CUCM interne (enregistrement SIP) + bascule possible vers Webex Cloud.',
    protocols: 'SIP TLS, SRTP, BFCP (partage), H.264/H.265, MRA (_collab-edge._tls)',
    roomUiName: 'Room Navigator (RoomOS)',
    roomUiButtons: ['Rejoindre Webex', 'Appeler SIP', 'Partager HDMI', 'Suivi caméra'],
    accentHex: '#0284c7',
    chain: [
      { label: 'Room Kit Pro', sub: 'Codec RoomOS', zone: 'room', icon: 'cam' },
      { label: 'CUCM', sub: 'Call Control LAN', zone: 'core', icon: 'srv' },
      { label: 'CMS', sub: 'Pont Spaces', zone: 'core', icon: 'srv' },
      { label: 'Exp-C / -E', sub: 'DMZ & MRA', zone: 'edge', icon: 'lock' },
      { label: 'Webex / B2B', sub: 'Externe', zone: 'edge', icon: 'cloud' },
    ],
    strengths: 'Sécurité granulaire (CSS/Partitions), séparation LAN/DMZ stricte et compatibilité téléphonie d’entreprise.',
  },
  poly: {
    id: 'poly',
    name: 'Poly / Polycom (HP)',
    tagline: 'Référence historique de l’interopérabilité SIP + H.323',
    controlModel: 'Infrastructure dédiée DMA (call control) + RMX (MCU) + RPAD (DMZ), ou mode natif Teams/Zoom sur Studio/G7500.',
    protocols: 'SIP, H.323, H.239 (partage dual-stream), BFCP, SRTP',
    roomUiName: 'Poly TC8 / TC10',
    roomUiButtons: ['Composer H.323/SIP', 'Rejoindre réunion', 'Contenu H.239', 'DirectorAI'],
    accentHex: '#0d9488',
    chain: [
      { label: 'Poly G7500', sub: 'Codec salle', zone: 'room', icon: 'cam' },
      { label: 'Poly DMA', sub: 'Routage SIP/H.323', zone: 'core', icon: 'srv' },
      { label: 'Poly RMX', sub: 'Pont MCU', zone: 'core', icon: 'srv' },
      { label: 'Poly RPAD', sub: 'Passerelle DMZ', zone: 'edge', icon: 'lock' },
      { label: 'Partenaires', sub: 'SIP / H.323', zone: 'edge', icon: 'pc' },
    ],
    strengths: 'Excellente passerelle entre anciens parcs H.323 et plateformes modernes SIP / Microsoft Teams.',
  },
  lifesize: {
    id: 'lifesize',
    name: 'Lifesize',
    tagline: 'Architecture Cloud-first : le terminal parle directement au cloud',
    controlModel: 'Zéro serveur local obligatoire : les terminaux Icon s’appairent via TLS directement au Cloud Lifesize.',
    protocols: 'SIP TLS, SRTP, WebRTC (navigateur), H.264 SVC',
    roomUiName: 'Lifesize Phone HD',
    roomUiButtons: ['Annuaire Cloud', 'Inviter par lien', 'Enregistrer', 'Partage sans fil'],
    accentHex: '#7c3aed',
    chain: [
      { label: 'Lifesize Icon', sub: 'Terminal 4K', zone: 'room', icon: 'cam' },
      { label: 'TLS Sortant', sub: 'Sans serveur LAN', zone: 'core', icon: 'lock' },
      { label: 'Lifesize Cloud', sub: 'Call Control + Pont', zone: 'edge', icon: 'cloud' },
      { label: 'Navigateurs', sub: 'WebRTC & Replay', zone: 'edge', icon: 'pc' },
    ],
    strengths: 'Déploiement très rapide sur sites distants sans infrastructure CUCM ou DMA à maintenir.',
  },
  mtr: {
    id: 'mtr',
    name: 'Logitech / Yealink (Teams & Zoom Rooms)',
    tagline: 'Barres tout-en-un pilotées directement par le cloud collaboratif',
    controlModel: 'L’appliance embarque l’OS Microsoft Teams Rooms ou Zoom Rooms et se connecte via un compte ressource cloud.',
    protocols: 'HTTPS/TLS, WebRTC/MVS (Teams), SRTP, HDMI ingest',
    roomUiName: 'Logitech Tap / Yealink CTP18',
    roomUiButtons: ['Rejoindre en 1 clic', 'Nouvelle réunion', 'Partager PC', 'RightSight'],
    accentHex: '#d97706',
    chain: [
      { label: 'Rally Bar / A30', sub: 'Barre Android/Win', zone: 'room', icon: 'cam' },
      { label: 'Compte Ressource', sub: 'Calendrier Exchange', zone: 'core', icon: 'srv' },
      { label: 'Teams / Zoom Cloud', sub: 'SFU & Signalisation', zone: 'edge', icon: 'cloud' },
      { label: 'Participants', sub: 'PC & Mobile', zone: 'edge', icon: 'pc' },
    ],
    strengths: 'Expérience utilisateur unifiée avec le calendrier de l’entreprise et maintenance centralisée dans le cloud.',
  },
};

type CiscoNodeId = 'endpoint' | 'cucm' | 'cms' | 'ad' | 'expc' | 'expe';
type CiscoFlowId = 'internal' | 'b2b' | 'mra' | 'cms' | 'ldap';

const CISCO_FLOWS: Record<
  CiscoFlowId,
  {
    label: string;
    summary: string;
    nodes: CiscoNodeId[];
    edges: string[];
    defaultNode: CiscoNodeId;
  }
> = {
  internal: {
    label: 'Appel interne 8001 → 8002',
    summary: 'CUCM vérifie le CSS et les Partitions puis autorise le flux vidéo SRTP direct entre les deux salles sur le LAN.',
    nodes: ['endpoint', 'cucm'],
    edges: ['endpoint-cucm'],
    defaultNode: 'endpoint',
  },
  b2b: {
    label: 'Appel B2B Internet',
    summary: 'Endpoint → CUCM → Trunk SIP vers Expressway-C → Traversée chiffrée port 7001 → Expressway-E en DMZ → Partenaire.',
    nodes: ['endpoint', 'cucm', 'expc', 'expe'],
    edges: ['endpoint-cucm', 'cucm-expc', 'expc-expe', 'expe-inet'],
    defaultNode: 'expe',
  },
  mra: {
    label: 'Télétravail MRA',
    summary: 'Un poste distant découvre _collab-edge._tls, se connecte à Expressway-E en DMZ puis s’enregistre sur CUCM sans VPN.',
    nodes: ['expe', 'expc', 'cucm'],
    edges: ['expe-inet', 'expc-expe', 'cucm-expc'],
    defaultNode: 'expc',
  },
  cms: {
    label: 'Conférence CMS',
    summary: 'CUCM route les salles vers un Space hébergé sur CMS (Cisco Meeting Server), qui mixe SIP et navigateurs WebRTC.',
    nodes: ['endpoint', 'cucm', 'cms'],
    edges: ['endpoint-cucm', 'cucm-cms'],
    defaultNode: 'cms',
  },
  ldap: {
    label: 'Synchro LDAP',
    summary: 'CUCM interroge Active Directory via LDAPS (636) pour importer les utilisateurs et les associer aux équipements.',
    nodes: ['cucm', 'ad'],
    edges: ['cucm-ad'],
    defaultNode: 'ad',
  },
};

const NODE_COORDS: Record<CiscoNodeId, { x: number; y: number; title: string; ip: string; zone: string }> = {
  endpoint: { x: 88, y: 74, title: 'Room Kit', ip: '10.10.20.41', zone: 'LAN' },
  ad: { x: 88, y: 205, title: 'Active Directory', ip: '10.10.1.5', zone: 'LAN' },
  cucm: { x: 256, y: 74, title: 'CUCM Cluster', ip: '10.10.1.10', zone: 'LAN' },
  cms: { x: 256, y: 205, title: 'CMS (Pont)', ip: '10.10.1.25', zone: 'LAN' },
  expc: { x: 404, y: 140, title: 'Expressway-C', ip: '10.10.1.30', zone: 'LAN' },
  expe: { x: 544, y: 140, title: 'Expressway-E', ip: '198.51.100.12', zone: 'DMZ' },
};

const CISCO_EQUIPMENT_GUIDE: Record<
  CiscoNodeId,
  {
    shortRole: string;
    analogy: string;
    howItWorks: string[];
  }
> = {
  endpoint: {
    shortRole: 'Le boîtier physique installé dans la salle de réunion (caméra, micros et codec).',
    analogy: 'C’est le poste de tournage et la télécommande de la salle.',
    howItWorks: [
      'Au démarrage, il reçoit son IP du réseau puis télécharge sa configuration (numéro 8001, annuaire) depuis le CUCM.',
      'Quand tu appelles depuis la tablette Room Navigator, il filme, supprime l’écho des micros et compresse la vidéo.',
      'Si tu branches un ordinateur, il ouvre une seconde voie (BFCP) pour partager tes diapositives à côté des visages.',
    ],
  },
  cucm: {
    shortRole: 'Le cerveau central qui gère l’annuaire, l’enregistrement et les droits d’appel en interne.',
    analogy: 'C’est le standardiste et l’agent de circulation de l’entreprise.',
    howItWorks: [
      'Chaque salle et téléphone IP s’enregistre auprès de lui pour déclarer qu’il est prêt à recevoir des appels.',
      'Quand un utilisateur compose un numéro, CUCM vérifie ses droits (CSS / Partitions) et la qualité réseau permise (Regions).',
      'Une fois l’appel autorisé, il met les deux appareils en relation directe pour que la vidéo circule sans saturer le serveur.',
    ],
  },
  expc: {
    shortRole: 'Le garde-frontière côté réseau interne (LAN) qui relie le CUCM vers l’extérieur.',
    analogy: 'C’est le messager interne qui va chercher les appels à l’accueil sans faire entrer d’inconnus dans les bureaux.',
    howItWorks: [
      'Il reste protégé à l’intérieur de l’entreprise et ouvre lui-même un tunnel chiffré sortant (port 7001) vers Expressway-E.',
      'Ses règles de tri (Search Rules) décident si un appel reste en interne (@corp.local → CUCM) ou doit sortir sur Internet.',
      'Grâce à cette connexion initiée de l’intérieur, le pare-feu n’a pas besoin d’ouvrir de brèche directe vers le LAN.',
    ],
  },
  expe: {
    shortRole: 'Le guichet d’entrée sécurisé placé en zone tampon (DMZ), visible depuis Internet.',
    analogy: 'C’est l’agent d’accueil derrière une vitre sécurisée à l’entrée du bâtiment.',
    howItWorks: [
      'Il porte l’adresse publique et un certificat SSL reconnu mondialement pour prouver l’identité de l’entreprise.',
      'Il reçoit les appels vidéo des partenaires externes (B2B) et ne transmet au tunnel Expressway-C que le trafic autorisé.',
      'En mode MRA, il permet aux télétravailleurs d’utiliser leurs outils d’appel depuis chez eux sans même lancer de VPN.',
    ],
  },
  cms: {
    shortRole: 'Le pont de conférence multi-participants qui héberge des salles de réunion virtuelles (Spaces).',
    analogy: 'C’est la grande salle de conférence virtuelle où chacun se rejoint quel que soit son appareil.',
    howItWorks: [
      'Dès qu’une réunion dépasse deux participants, CUCM transfère tout le monde vers un salon virtuel (Space) sur le CMS.',
      'Il sait réunir aussi bien des salles Cisco professionnelles (SIP) que des collègues connectés depuis un navigateur web (WebRTC).',
      'Il gère la mise en page des écrans : mosaïque égalitaire, zoom sur l’orateur actif ou affichage du partage d’écran.',
    ],
  },
  ad: {
    shortRole: 'L’annuaire central Microsoft de l’entreprise contenant les comptes employés.',
    analogy: 'C’est le registre officiel des ressources humaines partagé avec le système vidéo.',
    howItWorks: [
      'CUCM se synchronise régulièrement avec lui via une connexion chiffrée (LDAPS sur le port 636).',
      'Il importe automatiquement les identifiants, noms, adresses e-mail et numéros de téléphone sans double saisie.',
      'Il permet d’associer chaque salle ou poste à un utilisateur précis et d’authentifier les connexions MRA.',
    ],
  },
};

function renderCiscoNodeIcon(id: CiscoNodeId, x: number, y: number) {
  switch (id) {
    case 'endpoint':
      return (
        <g transform={`translate(${x}, ${y - 16})`}>
          <rect x="-15" y="-6" width="30" height="10" rx="3" fill="#0f172a" stroke="#bae6fd" strokeWidth="1.2" />
          <circle cx="0" cy="-1" r="2.8" fill="#38bdf8" />
          <circle cx="-8" cy="-1" r="1.4" fill="#94a3b8" />
          <circle cx="8" cy="-1" r="1.4" fill="#94a3b8" />
        </g>
      );
    case 'cucm':
      return (
        <g transform={`translate(${x}, ${y - 17})`}>
          <rect x="-13" y="-8" width="26" height="6" rx="1.5" fill="#0f172a" stroke="#bae6fd" strokeWidth="1" />
          <rect x="-13" y="0" width="26" height="6" rx="1.5" fill="#0f172a" stroke="#bae6fd" strokeWidth="1" />
          <circle cx="-9" cy="-5" r="1.2" fill="#34d399" />
          <circle cx="-9" cy="3" r="1.2" fill="#34d399" />
        </g>
      );
    case 'ad':
      return (
        <g transform={`translate(${x}, ${y - 16})`}>
          <circle cx="-6" cy="-3" r="3" fill="#bae6fd" />
          <circle cx="6" cy="-3" r="3" fill="#7dd3fc" />
          <rect x="-11" y="1" width="10" height="5" rx="2" fill="#bae6fd" />
          <rect x="1" y="1" width="10" height="5" rx="2" fill="#7dd3fc" />
        </g>
      );
    case 'cms':
      return (
        <g transform={`translate(${x}, ${y - 17})`}>
          <rect x="-12" y="-7" width="10" height="6" rx="1" fill="#38bdf8" />
          <rect x="2" y="-7" width="10" height="6" rx="1" fill="#818cf8" />
          <rect x="-12" y="1" width="10" height="6" rx="1" fill="#34d399" />
          <rect x="2" y="1" width="10" height="6" rx="1" fill="#fbbf24" />
        </g>
      );
    case 'expc':
    case 'expe':
      return (
        <g transform={`translate(${x}, ${y - 16})`}>
          <path
            d="M 0 -8 L 10 -4 L 8 4 Q 0 10 0 10 Q -8 4 -10 -4 Z"
            fill="#0f172a"
            stroke={id === 'expe' ? '#fbbf24' : '#38bdf8'}
            strokeWidth="1.4"
          />
          <line x1="-4" y1="0" x2="4" y2="0" stroke="#e2e8f0" strokeWidth="1.4" />
          <polyline points="1,-3 4,0 1,3" fill="none" stroke="#e2e8f0" strokeWidth="1.4" />
        </g>
      );
  }
}

export function VisioArchitectureExplorer({ mode, initialNode }: VisioArchitectureExplorerProps) {
  const [universalStage, setUniversalStage] = useState<UniversalStageId>('capture');
  const [aecActive, setAecActive] = useState(true);
  const [netProfile, setNetProfile] = useState<'fibre' | '4g' | 'wifi'>('fibre');
  const [bridgeCompare, setBridgeCompare] = useState<'mcu' | 'sfu'>('sfu');
  const [firewallMode, setFirewallMode] = useState<'blocked' | 'dmz'>('dmz');

  const [vendor, setVendor] = useState<VendorId>('cisco');

  const validInitial = (initialNode as CiscoNodeId | undefined) ?? 'endpoint';
  const [ciscoNode, setCiscoNode] = useState<CiscoNodeId>(
    NODE_COORDS[validInitial] ? validInitial : 'endpoint'
  );
  const [ciscoFlow, setCiscoFlow] = useState<CiscoFlowId>('b2b');
  const [endpointTab, setEndpointTab] = useState<'touch' | 'admin'>('touch');
  const [cucmTab, setCucmTab] = useState<'device' | 'routing' | 'cluster'>('device');
  const [expcTab, setExpcTab] = useState<'zones' | 'rules'>('zones');
  const [expeTab, setExpeTab] = useState<'mra' | 'cert'>('mra');
  const [cmsLayout, setCmsLayout] = useState<'grid' | 'speaker' | 'share'>('grid');

  const [inCall, setInCall] = useState(false);
  const [muted, setMuted] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [autoTrack, setAutoTrack] = useState(true);

  useEffect(() => {
    if (initialNode && NODE_COORDS[initialNode as CiscoNodeId]) {
      setCiscoNode(initialNode as CiscoNodeId);
    }
  }, [initialNode]);

  if (mode === 'visio-general') {
    return <VisioGeneralWorkshop />;
  }

  if (mode === 'visio-universal') {
    const activeIdx = UNIVERSAL_STAGES.findIndex((s) => s.id === universalStage);
    const active = UNIVERSAL_STAGES[activeIdx >= 0 ? activeIdx : 0];

    return (
      <section className="rounded-xl border border-teal-700/60 bg-[#0b2228] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Comment fonctionne une visioconférence, étape par étape
            </h2>
            <p className="text-xs text-teal-100/75">
              Explore chaque étape visuellement et manipule les commandes pour voir l’effet immédiat sur l’appel.
            </p>
          </div>
          <span className="text-xs text-teal-300 tabular-nums">
            Étape {active.stepNum} sur {UNIVERSAL_STAGES.length}
          </span>
        </div>

        <div className="border-y border-teal-800/60 py-3 grid gap-3 sm:grid-cols-3 text-xs">
          <div>
            <div className="font-semibold text-teal-200">À quoi ça sert ? Se réunir sans voyager</div>
            <p className="mt-0.5 text-teal-100/70 leading-relaxed">
              Dialoguer en vidéo et audio HD comme dans la même pièce, en économisant temps de trajet et déplacements.
            </p>
          </div>
          <div>
            <div className="font-semibold text-teal-200">Collaborer sur un écran partagé</div>
            <p className="mt-0.5 text-teal-100/70 leading-relaxed">
              Montrer une présentation, un tableau ou un support technique en direct pendant que tout le monde commente.
            </p>
          </div>
          <div>
            <div className="font-semibold text-teal-200">Relier salles, PC et mobiles</div>
            <p className="mt-0.5 text-teal-100/70 leading-relaxed">
              Connecter une salle équipée, un ordinateur en télétravail et des intervenants externes dans une seule réunion.
            </p>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-4 flex flex-col justify-between gap-2">
            <div className="space-y-2">
              {UNIVERSAL_STAGES.map((stage) => {
                const selected = stage.id === active.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setUniversalStage(stage.id)}
                    className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-teal-400 bg-teal-950/60 text-white'
                        : 'border-teal-900/70 bg-[#07161b] text-teal-100/80 hover:border-teal-700 hover:bg-[#0c242b]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-teal-300 tabular-nums">
                        Étape {stage.stepNum}
                      </span>
                      <span className="text-[11px] text-teal-200/70">{stage.question}</span>
                    </div>
                    <div className="mt-1 text-sm font-bold leading-snug">{stage.title}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={active.stepNum <= 1}
                onClick={() => setUniversalStage(UNIVERSAL_STAGES[active.stepNum - 2].id)}
                className="rounded-md border border-teal-800/80 bg-[#0b242b] px-3 py-1.5 text-xs font-medium text-teal-100 hover:bg-[#123640] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                Étape précédente
              </button>
              <button
                type="button"
                disabled={active.stepNum >= UNIVERSAL_STAGES.length}
                onClick={() => setUniversalStage(UNIVERSAL_STAGES[active.stepNum].id)}
                className="rounded-md bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                Étape suivante
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 rounded-xl border border-teal-800/70 bg-[#0e2830] p-4 sm:p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3.5">
              <div>
                <div className="text-xs font-semibold text-teal-300">
                  Étape {active.stepNum} · {active.question}
                </div>
                <h3 className="font-display text-xl font-bold text-white mt-0.5">
                  {active.title}
                </h3>
              </div>

              {/* Dynamic Visual Scene for each step */}
              <UniversalVisualStage
                stageId={active.id}
                aecActive={aecActive}
                netProfile={netProfile}
                bridgeCompare={bridgeCompare}
                firewallMode={firewallMode}
              />

              {/* Interactive Controls tied directly to the visual stage */}
              {active.id === 'capture' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal-800/70 bg-[#07161b] px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-white">
                    Tester l’anti-écho dans la salle :
                  </span>
                  <div className="flex gap-1 rounded-md bg-[#051115] p-0.5">
                    <button
                      type="button"
                      onClick={() => setAecActive(true)}
                      className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                        aecActive ? 'bg-emerald-600 text-white' : 'text-teal-200/70 hover:text-white'
                      }`}
                    >
                      Anti-écho activé
                    </button>
                    <button
                      type="button"
                      onClick={() => setAecActive(false)}
                      className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                        !aecActive ? 'bg-rose-600 text-white' : 'text-teal-200/70 hover:text-white'
                      }`}
                    >
                      Anti-écho coupé
                    </button>
                  </div>
                </div>
              )}

              {active.id === 'codec' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal-800/70 bg-[#07161b] px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-white">
                    Simuler ta connexion Internet :
                  </span>
                  <div className="flex gap-1 rounded-md bg-[#051115] p-0.5">
                    {(
                      [
                        ['fibre', 'Fibre bureau'],
                        ['4g', '4G moyenne'],
                        ['wifi', 'Wi-Fi saturé'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setNetProfile(id)}
                        className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                          netProfile === id ? 'bg-teal-600 text-white' : 'text-teal-200/70 hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {active.id === 'bridge' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal-800/70 bg-[#07161b] px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-white">
                    Type de pont de conférence :
                  </span>
                  <div className="flex gap-1 rounded-md bg-[#051115] p-0.5">
                    <button
                      type="button"
                      onClick={() => setBridgeCompare('sfu')}
                      className={`rounded px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        bridgeCompare === 'sfu' ? 'bg-teal-600 text-white' : 'text-teal-200/70 hover:text-white'
                      }`}
                    >
                      Pont moderne (SFU)
                    </button>
                    <button
                      type="button"
                      onClick={() => setBridgeCompare('mcu')}
                      className={`rounded px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        bridgeCompare === 'mcu' ? 'bg-amber-600 text-white' : 'text-teal-200/70 hover:text-white'
                      }`}
                    >
                      Ancien pont (MCU)
                    </button>
                  </div>
                </div>
              )}

              {active.id === 'nat' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal-800/70 bg-[#07161b] px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-white">
                    Passage du pare-feu :
                  </span>
                  <div className="flex gap-1 rounded-md bg-[#051115] p-0.5">
                    <button
                      type="button"
                      onClick={() => setFirewallMode('dmz')}
                      className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                        firewallMode === 'dmz' ? 'bg-emerald-600 text-white' : 'text-teal-200/70 hover:text-white'
                      }`}
                    >
                      Avec guichet sécurisé
                    </button>
                    <button
                      type="button"
                      onClick={() => setFirewallMode('blocked')}
                      className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                        firewallMode === 'blocked' ? 'bg-rose-600 text-white' : 'text-teal-200/70 hover:text-white'
                      }`}
                    >
                      Sans passerelle
                    </button>
                  </div>
                </div>
              )}

              <p className="text-sm leading-relaxed text-teal-50">{active.plainSummary}</p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-amber-500/35 bg-amber-950/25 p-3 space-y-1">
                  <div className="text-xs font-semibold text-amber-300">Image du quotidien</div>
                  <p className="text-xs leading-relaxed text-slate-200">{active.analogy}</p>
                </div>
                <div className="rounded-lg border border-teal-400/35 bg-teal-950/40 p-3 space-y-1">
                  <div className="text-xs font-semibold text-teal-300">En pratique</div>
                  <p className="text-xs leading-relaxed text-slate-200">{active.concrete}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-teal-800/70 pt-2.5 text-xs text-teal-100/70">
              Vocabulaire technique associé :{' '}
              <span className="font-mono text-emerald-300">{active.techTerms}</span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (mode === 'visio-vendors') {
    const activeVendor = VENDORS[vendor];
    return (
      <section className="rounded-xl border border-teal-700/60 bg-[#0b2228] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Modes de fonctionnement par constructeur
            </h2>
            <p className="text-xs text-teal-100/75">
              Compare visuellement l’équipement en salle, les serveurs utilisés et le pupitre de commande de chaque marque.
            </p>
          </div>
          <div className="flex flex-wrap gap-1 rounded-lg border border-teal-800/60 bg-[#07161a] p-1">
            {(Object.keys(VENDORS) as VendorId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setVendor(id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  vendor === id
                    ? 'bg-teal-600 text-white'
                    : 'text-teal-100/75 hover:text-white hover:bg-[#0f2b31]'
                }`}
              >
                {id === 'cisco'
                  ? 'Cisco'
                  : id === 'poly'
                  ? 'Poly / Polycom'
                  : id === 'lifesize'
                  ? 'Lifesize'
                  : 'Logitech / Yealink'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 rounded-lg border border-teal-900/70 bg-[#07161b] p-4 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="font-display text-base font-bold text-white">{activeVendor.name}</h3>
              <p className="text-xs text-teal-200/75 mt-0.5">{activeVendor.tagline}</p>
            </div>

            <svg
              viewBox="0 0 620 156"
              className="w-full h-auto"
              role="img"
              aria-label={`Chaîne visuelle architecture ${activeVendor.name}`}
            >
              <rect width="620" height="156" rx="8" fill="#061519" stroke="#134e4a" />
              {activeVendor.chain.map((step, idx) => {
                const count = activeVendor.chain.length;
                const boxW = Math.floor((596 - (count - 1) * 16) / count);
                const x = 12 + idx * (boxW + 16);
                const cx = x + boxW / 2;
                const fill =
                  step.zone === 'room'
                    ? '#0c3b46'
                    : step.zone === 'core'
                    ? '#115e59'
                    : '#7c2d12';
                const stroke =
                  step.zone === 'room'
                    ? '#2dd4bf'
                    : step.zone === 'core'
                    ? '#34d399'
                    : '#fb923c';
                return (
                  <g key={step.label}>
                    {idx < count - 1 && (
                      <>
                        <line
                          x1={x + boxW}
                          y1={78}
                          x2={x + boxW + 16}
                          y2={78}
                          stroke="#7dd3fc"
                          strokeWidth="2.5"
                          strokeDasharray="4 3"
                        />
                        <circle r="3.2" fill="#fbbf24">
                          <animateMotion
                            dur="1.4s"
                            begin={`${idx * 0.25}s`}
                            repeatCount="indefinite"
                            path={`M${x + boxW} 78 L${x + boxW + 16} 78`}
                          />
                        </circle>
                      </>
                    )}
                    <rect
                      x={x}
                      y={24}
                      width={boxW}
                      height={108}
                      rx="8"
                      fill={fill}
                      stroke={stroke}
                      strokeWidth="1.6"
                    />
                    {/* Visual hardware glyph at top of each box */}
                    {step.icon === 'cam' && (
                      <g transform={`translate(${cx}, 50)`}>
                        <rect x="-18" y="-6" width="36" height="11" rx="3" fill="#09111e" stroke="#bae6fd" />
                        <circle cx="0" cy="0" r="3" fill="#38bdf8" />
                      </g>
                    )}
                    {step.icon === 'srv' && (
                      <g transform={`translate(${cx}, 50)`}>
                        <rect x="-14" y="-9" width="28" height="7" rx="1.5" fill="#09111e" stroke="#5eead4" />
                        <rect x="-14" y="0" width="28" height="7" rx="1.5" fill="#09111e" stroke="#5eead4" />
                      </g>
                    )}
                    {step.icon === 'lock' && (
                      <g transform={`translate(${cx}, 50)`}>
                        <path d="M 0 -9 L 10 -4 L 8 5 Q 0 11 0 11 Q -8 5 -10 -4 Z" fill="#09111e" stroke="#fdba74" strokeWidth="1.3" />
                      </g>
                    )}
                    {step.icon === 'cloud' && (
                      <g transform={`translate(${cx}, 51)`}>
                        <ellipse cx="0" cy="2" rx="16" ry="7" fill="#09111e" stroke="#bae6fd" />
                        <circle cx="-6" cy="-3" r="6" fill="#09111e" stroke="#bae6fd" />
                        <circle cx="5" cy="-4" r="7" fill="#09111e" stroke="#bae6fd" />
                      </g>
                    )}
                    {step.icon === 'pc' && (
                      <g transform={`translate(${cx}, 50)`}>
                        <rect x="-14" y="-9" width="28" height="15" rx="2" fill="#09111e" stroke="#e2e8f0" />
                        <rect x="-18" y="7" width="36" height="3" rx="1" fill="#94a3b8" />
                      </g>
                    )}
                    <text
                      x={cx}
                      y={86}
                      textAnchor="middle"
                      className="fill-white text-[11px] font-bold"
                    >
                      {step.label}
                    </text>
                    <text
                      x={cx}
                      y={104}
                      textAnchor="middle"
                      className="fill-slate-200 text-[9px]"
                    >
                      {step.sub}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="grid gap-2 sm:grid-cols-2 text-xs">
              <div className="rounded-lg border border-teal-800/70 bg-[#0b2228] p-3">
                <div className="font-semibold text-teal-300 mb-1">Contrôle d’appel</div>
                <p className="text-teal-50/85 leading-relaxed">{activeVendor.controlModel}</p>
              </div>
              <div className="rounded-lg border border-teal-800/70 bg-[#0b2228] p-3">
                <div className="font-semibold text-emerald-300 mb-1">Forces clés</div>
                <p className="text-teal-50/85 leading-relaxed">{activeVendor.strengths}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-lg border border-teal-800/70 bg-[#0e2830] p-4 flex flex-col justify-between space-y-3">
            <div>
              <div className="text-xs font-semibold text-amber-300">Écran &amp; pupitre tactile de salle</div>
              <div className="text-sm font-bold text-white">{activeVendor.roomUiName}</div>
            </div>

            {/* Visual room monitor + touch panel mockup */}
            <div className="rounded-xl border border-teal-800/80 bg-[#051216] p-3.5 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-teal-100/80">
                <span>Salle Réunion · Connectée</span>
                <span className="font-mono text-emerald-300">Prêt à appeler</span>
              </div>

              <div
                className="rounded-lg border border-teal-900/70 p-3 flex items-center justify-between gap-3"
                style={{ backgroundColor: `${activeVendor.accentHex}22` }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="h-9 w-9 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
                    style={{ backgroundColor: activeVendor.accentHex }}
                  >
                    1080p
                  </div>
                  <div className="text-xs">
                    <div className="font-semibold text-white">Réunion Direction · 10:00</div>
                    <div className="text-teal-200/70">Salle prête · Caméra active</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {activeVendor.roomUiButtons.map((btnLabel) => (
                  <div
                    key={btnLabel}
                    className="rounded-md border border-teal-800/70 bg-[#0b242b] px-2.5 py-2 text-center text-xs font-medium text-teal-50"
                  >
                    {btnLabel}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-teal-800/70 bg-[#07161b] px-3 py-2 text-xs font-mono text-teal-200">
              {activeVendor.protocols}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // mode === 'cisco-arch'
  const activeFlow = CISCO_FLOWS[ciscoFlow];
  const edgeActive = (edgeId: string) => activeFlow.edges.includes(edgeId);
  const nodeHighlighted = (id: CiscoNodeId) => activeFlow.nodes.includes(id);

  return (
    <section className="rounded-xl border border-teal-700/60 bg-[#0b2228] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Architecture Cisco interactive
          </h2>
          <p className="text-xs text-teal-100/75">
            Clique sur n’importe quel équipement du schéma pour découvrir son fonctionnement et manipuler son interface.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg border border-teal-800/60 bg-[#07161a] p-1">
          {(Object.keys(CISCO_FLOWS) as CiscoFlowId[]).map((flowId) => (
            <button
              key={flowId}
              type="button"
              onClick={() => {
                setCiscoFlow(flowId);
                setCiscoNode(CISCO_FLOWS[flowId].defaultNode);
              }}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                ciscoFlow === flowId
                  ? 'bg-teal-600 text-white'
                  : 'text-teal-100/75 hover:text-white hover:bg-[#0f2b31]'
              }`}
            >
              {CISCO_FLOWS[flowId].label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12 items-stretch">
        {/* Left: Rich Visual Cisco Topology SVG */}
        <div className="lg:col-span-6 rounded-lg border border-teal-900/70 bg-[#07161b] p-3 flex flex-col justify-between space-y-3">
          <svg
            viewBox="0 0 640 278"
            className="w-full h-auto"
            role="img"
            aria-label="Schéma visuel interactif Cisco CUCM Expressway CMS Endpoint Active Directory"
          >
            <defs>
              <pattern id="cisco-blueprint-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(45,212,191,0.07)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="640" height="278" rx="10" fill="url(#cisco-blueprint-grid)" />

            {/* Network zones */}
            <rect x="10" y="10" width="452" height="258" rx="10" fill="rgba(8,33,40,0.88)" stroke="#115e59" strokeWidth="1.5" />
            <text x="24" y="28" className="fill-teal-300 text-[10px] font-bold">
              LAN INTERNE ENTREPRISE · 10.10.x.x
            </text>

            <rect x="478" y="10" width="152" height="258" rx="10" fill="rgba(38,24,10,0.88)" stroke="#92400e" strokeWidth="1.5" />
            <text x="490" y="28" className="fill-amber-300 text-[10px] font-bold">
              DMZ &amp; INTERNET
            </text>

            {/* Firewall Barrier */}
            <line x1="470" y1="18" x2="470" y2="260" stroke="#f59e0b" strokeWidth="3" strokeDasharray="7 4" />
            <rect x="444" y="34" width="52" height="16" rx="4" fill="#7c2d12" stroke="#f59e0b" />
            <text x="470" y="45" textAnchor="middle" className="fill-amber-200 text-[8.5px] font-bold">
              PARE-FEU
            </text>

            {/* Links */}
            {[
              { id: 'endpoint-cucm', x1: 150, y1: 74, x2: 194, y2: 74, label: 'SIP / TFTP' },
              { id: 'cucm-ad', x1: 144, y1: 184, x2: 204, y2: 106, label: 'LDAPS 636' },
              { id: 'cucm-cms', x1: 256, y1: 108, x2: 256, y2: 171, label: 'Trunk SIP' },
              { id: 'cucm-expc', x1: 318, y1: 86, x2: 348, y2: 122, label: 'Trunk SIP' },
              { id: 'expc-expe', x1: 458, y1: 140, x2: 490, y2: 140, label: 'TLS 7001' },
              { id: 'expe-inet', x1: 544, y1: 174, x2: 544, y2: 218, label: 'B2B / MRA' },
            ].map((edge) => {
              const active = edgeActive(edge.id);
              const midX = (edge.x1 + edge.x2) / 2;
              const midY = (edge.y1 + edge.y2) / 2 - 6;
              return (
                <g key={edge.id}>
                  <line
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    stroke={active ? '#2dd4bf' : '#1e4e54'}
                    strokeWidth={active ? '3' : '1.5'}
                    strokeDasharray={active ? '6 4' : undefined}
                  />
                  <text
                    x={midX}
                    y={midY}
                    textAnchor="middle"
                    className={`text-[9px] font-medium ${active ? 'fill-teal-200' : 'fill-teal-200/45'}`}
                  >
                    {edge.label}
                  </text>
                  {active && (
                    <circle r="4.2" fill="#fbbf24">
                      <animateMotion
                        dur="1.7s"
                        repeatCount="indefinite"
                        path={`M${edge.x1} ${edge.y1} L${edge.x2} ${edge.y2}`}
                      />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Internet / MRA destination */}
            <rect
              x="490"
              y="218"
              width="108"
              height="36"
              rx="6"
              fill={edgeActive('expe-inet') ? '#312e81' : '#1e293b'}
              stroke={edgeActive('expe-inet') ? '#818cf8' : '#475569'}
            />
            <text x="544" y="240" textAnchor="middle" className="fill-slate-100 text-[10px] font-semibold">
              Partenaire / MRA
            </text>

            {/* Clickable Equipment Cards with visual icons */}
            {(Object.keys(NODE_COORDS) as CiscoNodeId[]).map((id) => {
              const info = NODE_COORDS[id];
              const isSelected = ciscoNode === id;
              const inFlow = nodeHighlighted(id);
              const fill = isSelected
                ? '#0f766e'
                : inFlow
                ? '#134e4a'
                : '#0b2228';
              const stroke = isSelected
                ? '#99f6e4'
                : inFlow
                ? '#2dd4bf'
                : '#1e4e54';
              return (
                <g
                  key={id}
                  className="cursor-pointer"
                  onClick={() => setCiscoNode(id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setCiscoNode(id);
                    }
                  }}
                >
                  <rect
                    x={info.x - 60}
                    y={info.y - 34}
                    width="120"
                    height="68"
                    rx="9"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isSelected ? '2.5' : '1.5'}
                  />
                  {renderCiscoNodeIcon(id, info.x, info.y)}
                  <text
                    x={info.x}
                    y={info.y + 8}
                    textAnchor="middle"
                    className="fill-white text-[11px] font-bold"
                  >
                    {info.title}
                  </text>
                  <text
                    x={info.x}
                    y={info.y + 23}
                    textAnchor="middle"
                    className="fill-teal-200 font-mono text-[9px]"
                  >
                    {info.ip}
                  </text>
                </g>
              );
            })}
          </svg>

          <p className="rounded-lg border border-teal-800/70 bg-[#0b2228] px-3 py-2 text-xs text-teal-50/85 leading-relaxed">
            <strong className="text-teal-300">Scénario affiché :</strong> {activeFlow.summary}
          </p>
        </div>

        {/* Right: Equipment Explanation + Interactive Equipment Screen Inspector */}
        <div className="lg:col-span-6 rounded-lg border border-teal-800/70 bg-[#0e2830] p-4 flex flex-col justify-between space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-800/70 pb-2.5">
            <div className="text-sm font-bold text-white">
              {NODE_COORDS[ciscoNode].title}{' '}
              <span className="font-mono text-xs font-normal text-teal-200/70">
                · {NODE_COORDS[ciscoNode].ip} ({NODE_COORDS[ciscoNode].zone})
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {(Object.keys(NODE_COORDS) as CiscoNodeId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCiscoNode(id)}
                  className={`rounded px-2 py-1 text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                    ciscoNode === id
                      ? 'bg-teal-600 text-white'
                      : 'bg-[#07161b] text-teal-100/80 hover:bg-[#123138]'
                  }`}
                >
                  {id === 'endpoint'
                    ? 'Endpoint'
                    : id === 'cucm'
                    ? 'CUCM'
                    : id === 'expc'
                    ? 'Exp-C'
                    : id === 'expe'
                    ? 'Exp-E'
                    : id === 'cms'
                    ? 'CMS'
                    : 'AD'}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-teal-500/35 bg-[#081d23] p-3.5 space-y-2">
            <div className="text-xs font-semibold text-teal-300">
              Rôle et fonctionnement : {CISCO_EQUIPMENT_GUIDE[ciscoNode].shortRole}
            </div>
            <ul className="space-y-1 text-xs leading-relaxed text-slate-200">
              {CISCO_EQUIPMENT_GUIDE[ciscoNode].howItWorks.map((step, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono font-bold text-teal-300 tabular-nums shrink-0">
                    {i + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
            <div className="text-[11px] text-amber-200/90 pt-0.5">
              En image : {CISCO_EQUIPMENT_GUIDE[ciscoNode].analogy}
            </div>
          </div>

          {ciscoNode === 'endpoint' && (
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap gap-1 rounded-md bg-[#07161a] p-1">
                <button
                  type="button"
                  onClick={() => setEndpointTab('touch')}
                  className={`flex-1 rounded px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    endpointTab === 'touch' ? 'bg-teal-600 text-white' : 'text-teal-200/70 hover:text-white'
                  }`}
                >
                  Écran tactile salle (Room Navigator)
                </button>
                <button
                  type="button"
                  onClick={() => setEndpointTab('admin')}
                  className={`flex-1 rounded px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    endpointTab === 'admin' ? 'bg-teal-600 text-white' : 'text-teal-200/70 hover:text-white'
                  }`}
                >
                  Interface Web Admin
                </button>
              </div>

              {endpointTab === 'touch' ? (
                <div className="rounded-xl border border-teal-800/80 bg-gradient-to-b from-[#0b232a] to-[#051216] p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">Salle Paris-Lumière · 8001</span>
                    <span className="font-mono text-emerald-300 tabular-nums">
                      {inCall ? 'En appel · 8002 (1080p60)' : 'Enregistré sur CUCM'}
                    </span>
                  </div>

                  {/* Mini Live Wall Display Preview */}
                  <div className="grid grid-cols-2 gap-2 rounded-lg border border-teal-900/70 bg-[#041014] p-2.5">
                    <div className="rounded bg-[#0a232a] p-2 text-center space-y-1">
                      <div className="mx-auto h-7 w-7 rounded-full bg-teal-500/80 flex items-center justify-center text-[10px] font-bold text-white">
                        {inCall ? '8002' : 'Salle'}
                      </div>
                      <div className="text-[10px] text-teal-100/85">
                        {inCall
                          ? autoTrack
                            ? 'Orateur cadré'
                            : 'Plan large fixe'
                          : 'Caméra prête'}
                      </div>
                    </div>
                    <div className="rounded bg-[#091f25] p-2 text-center space-y-1">
                      <div className="text-[10px] font-semibold text-amber-300">
                        {sharing ? 'Diapos BFCP affichées' : '2e écran en veille'}
                      </div>
                      <div className="text-[10px] text-teal-200/70">
                        {muted ? 'Micro salle coupé' : 'Micro actif'}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => setInCall((v) => !v)}
                      className={`flex flex-col items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                        inCall
                          ? 'bg-rose-600 text-white hover:bg-rose-500'
                          : 'bg-emerald-600 text-white hover:bg-emerald-500'
                      }`}
                    >
                      {inCall ? <PhoneOff className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
                      {inCall ? 'Raccrocher' : 'Appeler 8002'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setMuted((v) => !v)}
                      className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-medium cursor-pointer ${
                        muted
                          ? 'border-rose-500 bg-rose-950/60 text-rose-200'
                          : 'border-teal-800/70 bg-[#0b242b] text-teal-50 hover:bg-[#123640]'
                      }`}
                    >
                      {muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      {muted ? 'Micro coupé' : 'Micro actif'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSharing((v) => !v)}
                      className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-medium cursor-pointer ${
                        sharing
                          ? 'border-teal-400 bg-teal-900/60 text-teal-100'
                          : 'border-teal-800/70 bg-[#0b242b] text-teal-50 hover:bg-[#123640]'
                      }`}
                    >
                      <MonitorUp className="h-4 w-4" />
                      {sharing ? 'BFCP actif' : 'Partager'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setAutoTrack((v) => !v)}
                      className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-medium cursor-pointer ${
                        autoTrack
                          ? 'border-amber-400/70 bg-amber-950/40 text-amber-100'
                          : 'border-teal-800/70 bg-[#0b242b] text-teal-50 hover:bg-[#123640]'
                      }`}
                    >
                      <Camera className="h-4 w-4" />
                      {autoTrack ? 'SpeakerTrack' : 'Caméra fixe'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-teal-800/70 bg-[#051216] p-3 font-mono text-xs space-y-1.5 text-slate-200">
                  <div className="flex justify-between gap-2">
                    <span className="text-teal-200/70">OS / Modèle :</span>
                    <span>RoomOS 11 · Cisco Room Kit Pro</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-teal-200/70">Provisioning Mode :</span>
                    <span className="text-teal-300">CUCM</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-teal-200/70">External Manager :</span>
                    <span>10.10.1.10 (TFTP + SIP)</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-teal-200/70">SIP URI / DN :</span>
                    <span>salle.lumiere@corp.local · 8001</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-teal-200/70">État SIP :</span>
                    <span className="text-emerald-300">Registered (TLS 5061)</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {ciscoNode === 'cucm' && (
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap gap-1 rounded-md bg-[#07161a] p-1">
                {(
                  [
                    ['device', 'Device & DN'],
                    ['routing', 'CSS / Partitions'],
                    ['cluster', 'Cluster DB'],
                  ] as const
                ).map(([tab, label]) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setCucmTab(tab)}
                    className={`flex-1 rounded px-2 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      cucmTab === tab ? 'bg-teal-600 text-white' : 'text-teal-200/70 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {cucmTab === 'device' && (
                <div className="rounded-lg border border-teal-800/70 bg-[#051216] p-3 text-xs space-y-2">
                  <div className="font-semibold text-teal-300">Device Configuration · SEP001122334455</div>
                  <div className="grid grid-cols-2 gap-y-1.5 font-mono text-slate-200">
                    <span className="text-teal-200/70">Product Type</span>
                    <span>Cisco Room Kit Pro</span>
                    <span className="text-teal-200/70">Device Pool</span>
                    <span>DP_PARIS_VISIO</span>
                    <span className="text-teal-200/70">Directory Number</span>
                    <span>8001 (Partition: PT_INTERNE)</span>
                    <span className="text-teal-200/70">Owner User ID</span>
                    <span>salle.lumiere (Sync AD)</span>
                    <span className="text-teal-200/70">Status</span>
                    <span className="text-emerald-300">Registered with CUCM-SUB1</span>
                  </div>
                </div>
              )}

              {cucmTab === 'routing' && (
                <div className="rounded-lg border border-teal-800/70 bg-[#051216] p-3 text-xs space-y-2">
                  <div className="font-semibold text-teal-300">Calling Search Space &amp; Route Pattern</div>
                  <p className="font-mono text-slate-200">
                    CSS_INTERNE_B2B = [PT_INTERNE, PT_CMS, PT_TRUNK_EXP]
                  </p>
                  <p className="font-mono text-slate-300">
                    SIP Route Pattern : *@* → Route List RL_EXPRESSWAY → Trunk SIP_EXPC
                  </p>
                  <p className="text-teal-100/70">
                    Region REG_VISIO : débit vidéo maximal autorisé = 4096 kbps en interne, 2048 kbps vers WAN.
                  </p>
                </div>
              )}

              {cucmTab === 'cluster' && (
                <div className="rounded-lg border border-teal-800/70 bg-[#051216] p-3 text-xs space-y-2 font-mono">
                  <div className="flex items-center gap-2 text-emerald-300 font-sans font-semibold">
                    <Server className="h-4 w-4" />
                    Publisher (10.10.1.10) + Subscriber (10.10.1.11)
                  </div>
                  <div className="text-slate-200">Database Replication State : 2 (Good)</div>
                  <div className="text-slate-300">Services actifs : Cisco CallManager, TFTP, DirSync</div>
                </div>
              )}
            </div>
          )}

          {ciscoNode === 'expc' && (
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap gap-1 rounded-md bg-[#07161a] p-1">
                <button
                  type="button"
                  onClick={() => setExpcTab('zones')}
                  className={`flex-1 rounded px-2 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    expcTab === 'zones' ? 'bg-teal-600 text-white' : 'text-teal-200/70 hover:text-white'
                  }`}
                >
                  Zones (Neighbor &amp; Traversal)
                </button>
                <button
                  type="button"
                  onClick={() => setExpcTab('rules')}
                  className={`flex-1 rounded px-2 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    expcTab === 'rules' ? 'bg-teal-600 text-white' : 'text-teal-200/70 hover:text-white'
                  }`}
                >
                  Search Rules
                </button>
              </div>
              {expcTab === 'zones' ? (
                <div className="rounded-lg border border-teal-800/70 bg-[#051216] p-3 text-xs font-mono space-y-2 text-slate-200">
                  <div>Neighbor Zone : CUCM_Cluster · SIP TLS 5061 · Active</div>
                  <div>Traversal Client : TO_EXP_E · Port 7001 sortant → 198.51.100.12 · Active</div>
                </div>
              ) : (
                <div className="rounded-lg border border-teal-800/70 bg-[#051216] p-3 text-xs font-mono space-y-1.5 text-slate-200">
                  <div>Prio 10 : .*@corp\.local → Neighbor Zone (CUCM)</div>
                  <div>Prio 50 : .*@.* → Traversal Zone (Expressway-E)</div>
                </div>
              )}
            </div>
          )}

          {ciscoNode === 'expe' && (
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap gap-1 rounded-md bg-[#07161a] p-1">
                <button
                  type="button"
                  onClick={() => setExpeTab('mra')}
                  className={`flex-1 rounded px-2 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    expeTab === 'mra' ? 'bg-teal-600 text-white' : 'text-teal-200/70 hover:text-white'
                  }`}
                >
                  DMZ, Traversal &amp; MRA
                </button>
                <button
                  type="button"
                  onClick={() => setExpeTab('cert')}
                  className={`flex-1 rounded px-2 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    expeTab === 'cert' ? 'bg-teal-600 text-white' : 'text-teal-200/70 hover:text-white'
                  }`}
                >
                  Certificat Public SAN
                </button>
              </div>
              {expeTab === 'mra' ? (
                <div className="rounded-lg border border-teal-800/70 bg-[#051216] p-3 text-xs font-mono space-y-1.5 text-slate-200">
                  <div>NIC Externe (DMZ) : 198.51.100.12 · Ports 5061 / 8443</div>
                  <div>Traversal Server : Listen TLS 7001 ← Expressway-C</div>
                  <div>DNS SRV MRA : _collab-edge._tls.corp.local</div>
                </div>
              ) : (
                <div className="rounded-lg border border-teal-800/70 bg-[#051216] p-3 text-xs font-mono space-y-1.5 text-slate-200">
                  <div className="flex items-center gap-1.5 text-emerald-300 font-sans font-semibold">
                    <Shield className="h-4 w-4" />
                    Certificat signé par une AC publique (DigiCert / Sectigo)
                  </div>
                  <div>CN : expe.corp.local</div>
                  <div>SAN : expe.corp.local, collab-edge.corp.local, corp.local</div>
                </div>
              )}
            </div>
          )}

          {ciscoNode === 'cms' && (
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-teal-300">
                  Cisco Meeting Server · Space « Direction_Hebdo »
                </span>
                <div className="flex gap-1 rounded bg-[#07161a] p-0.5">
                  {(
                    [
                      ['grid', 'Mosaïque'],
                      ['speaker', 'Orateur'],
                      ['share', 'Partage'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCmsLayout(id)}
                      className={`rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                        cmsLayout === id ? 'bg-teal-600 text-white' : 'text-teal-200/70 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-teal-800/70 bg-[#051216] p-3 space-y-2.5 text-xs">
                {/* Visual layout preview */}
                <div className="grid grid-cols-3 gap-1.5 rounded bg-[#081d23] p-2 border border-teal-900/70">
                  {cmsLayout === 'grid' && (
                    <>
                      <div className="rounded bg-teal-900/60 p-2 text-center text-[10px] text-teal-100">Paris</div>
                      <div className="rounded bg-cyan-900/60 p-2 text-center text-[10px] text-cyan-100">Camille</div>
                      <div className="rounded bg-emerald-900/60 p-2 text-center text-[10px] text-emerald-100">Lyon</div>
                    </>
                  )}
                  {cmsLayout === 'speaker' && (
                    <>
                      <div className="col-span-2 rounded bg-teal-800/70 p-2 text-center text-[10px] font-bold text-white">
                        Orateur principal : Paris
                      </div>
                      <div className="rounded bg-[#0d2c34] p-2 text-center text-[10px] text-teal-100">
                        Vignettes
                      </div>
                    </>
                  )}
                  {cmsLayout === 'share' && (
                    <>
                      <div className="col-span-2 rounded bg-amber-900/50 border border-amber-500/40 p-2 text-center text-[10px] font-bold text-amber-200">
                        Présentation BFCP
                      </div>
                      <div className="rounded bg-teal-900/60 p-2 text-center text-[10px] text-teal-100">
                        Camille
                      </div>
                    </>
                  )}
                </div>

                <div className="space-y-1 font-mono text-slate-200">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Salle Paris-Lumière · SIP H.264 1080p
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Camille (Navigateur) · WebRTC VP8 + Opus
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Salle Lyon-Rhône · SIP H.264 1080p
                  </div>
                </div>
              </div>
            </div>
          )}

          {ciscoNode === 'ad' && (
            <div className="space-y-3 flex-1">
              <div className="rounded-lg border border-teal-800/70 bg-[#051216] p-3 text-xs font-mono space-y-1.5 text-slate-200">
                <div className="flex items-center gap-1.5 text-teal-300 font-sans font-semibold mb-1">
                  <Users className="h-4 w-4" />
                  Synchronisation LDAPS (port 636) vers CUCM DirSync
                </div>
                <div>Base DN : OU=Utilisateurs,DC=corp,DC=local</div>
                <div>Bind Account : CN=svc-cucm,OU=Services,DC=corp,DC=local</div>
                <div>Attributs mappés : sAMAccountName, mail, telephoneNumber</div>
                <div className="text-emerald-300">Dernière synchronisation : Réussie · 248 comptes</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
