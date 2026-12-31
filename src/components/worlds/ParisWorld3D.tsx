import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  BookOpen,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  Glasses,
  Globe,
  HelpCircle,
  KeyRound,
  Lock,
  Power,
  Shield,
  Skull,
  Sparkles,
  Wind,
  X,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import {
  CAVERN_ROBOTS,
  generateParisPortLocks,
  PARACHUTE_PACKS,
  type CavernRobotDef,
  type ParachutePackDef,
} from '../../data/cavernRobots';
import {
  PARIS_PROTOCOL_BOOKS,
  type ProtocolBookDef,
  type ProtocolSectionBlock,
} from '../../data/parisProtocolBooks';
import {
  attachStudioEnvironment,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import type { BlueprintVesselId } from '../../data/parisSecretBlueprints';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';
import { ParisBlueprintModal } from './ParisBlueprintModal';
import { ParisParachuteModal } from './ParisParachuteModal';
import { ParisRobotModal } from './ParisRobotModal';
import { DEEP_CITY_Y } from './scenes/parisCavernGeometry';
import { buildParisScene, createRealisticFlameTexture, type TorchRig } from './scenes/parisGeometry';

type KnightState =
  | 'hidden'
  | 'entering'
  | 'awaiting'
  | 'drawing'
  | 'bone_pile'
  | 'bones_moving'
  | 'reassembling'
  | 'seated'
  | 'stepping'
  | 'aside';
type BookChapterKey = 'overview' | 'mechanics' | 'packetAndWireshark' | 'specsAndCli' | 'securityAndDebug';

interface BookPageItem {
  kind: 'cover' | 'section';
  chapterKey?: BookChapterKey;
  chapterLabel?: string;
  section?: ProtocolSectionBlock;
  pageNumber: number;
}

interface KnightQuestion {
  prompt: string;
  choices: string[];
  correctIdx: number;
  successNote: string;
}

const KNIGHT_QUESTIONS: KnightQuestion[] = [
  {
    prompt: 'Quelle est la fonction d’un DNS ?',
    choices: [
      'Traduire des noms de domaine lisibles (ex. paris.fr) en adresses IP routables',
      'Chiffrer automatiquement tout le trafic HTTP sur le port 443',
      'Attribuer des adresses MAC uniques aux cartes réseau en usine',
      'Calculer le plus court chemin entre systèmes autonomes BGP',
    ],
    correctIdx: 0,
    successNote: 'Exact ! Le DNS relie les noms humains aux adresses IPv4/IPv6 (A, AAAA, MX, CNAME…).',
  },
  {
    prompt:
      'Quel protocole attribue dynamiquement une adresse IP, un masque et une passerelle lors de l’arrivée d’une machine sur le réseau (cycle DORA) ?',
    choices: [
      'ARP (Address Resolution Protocol)',
      'DHCP (Dynamic Host Configuration Protocol)',
      'SNMP (Simple Network Management Protocol)',
      'ICMP (Internet Control Message Protocol)',
    ],
    correctIdx: 1,
    successNote: 'Parfait ! Discover, Offer, Request, Acknowledge : le cycle DORA de DHCP.',
  },
];

const CHAPTER_TABS: { key: BookChapterKey; label: string }[] = [
  { key: 'overview', label: 'Vue d’ensemble' },
  { key: 'mechanics', label: 'Mécanismes & Flux' },
  { key: 'packetAndWireshark', label: 'Paquets & Wireshark' },
  { key: 'specsAndCli', label: 'Specs & Commandes' },
  { key: 'securityAndDebug', label: 'Sécurité & Debug' },
];

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _skyOut = new THREE.Color(0xd2dce6);
const _skyMetro = new THREE.Color(0x0b1220);
const _skyDark = new THREE.Color(0x000000);
const _skyTorchStair = new THREE.Color(0x000000);
const _skyCrypt = new THREE.Color(0x05060a);
const _skyLib = new THREE.Color(0x110e17);
const _skyCorridor = new THREE.Color(0x020306);
const _skyCavern = new THREE.Color(0x0c2433);
const _workSky = new THREE.Color();

const CAMEO_QUIPS: Record<string, { speaker: string; line: string }> = {
  yoda: {
    speaker: 'Maître Yoda',
    line: '« Un bon espresso avec le Seigneur Vador je savoure… Sous l’Arc de Triomphe, cherche la pierre sculptée dans le pilier est, hmm ! »',
  },
  vader: {
    speaker: 'Dark Vador',
    line: '« Tu sous-estimes le pouvoir d’un double café parisien… L’Empereur ne sait rien de cette pause en terrasse, voyageur. »',
  },
  luffy: {
    speaker: 'Monkey D. Luffy (Chapeau de Paille)',
    line: '« Shishishi ! C’est immense Paris ! Dis, tu sais où on trouve des croissants géants ou le One Piece par ici ? »',
  },
  zoro: {
    speaker: 'Roronoa Zoro',
    line: '« Hé, on devait juste traverser la rue pour la boulangerie... Comment j’ai fini devant les Champs-Élysées ?! »',
  },
  nami: {
    speaker: 'Nami',
    line: '« Ces immeubles haussmanniens valent une fortune ! Garde un œil sur ton Log Pose... ou sur les lunettes 3D sous l’Arc ! »',
  },
  sanji: {
    speaker: 'Sanji',
    line: '« Des croissants tout chauds sur les Champs-Élysées... Ce quartier est un paradis gastronomique ! »',
  },
  usopp: {
    speaker: 'Usopp',
    line: '« Avec mon lance-pierre Kabuto, je peux toucher le sommet de la Tour Eiffel d’ici ! Enfin... presque ! »',
  },
  chopper: {
    speaker: 'Tony Tony Chopper',
    line: '« Ohhh ! Tu as vu cette grande dame en fer là-bas ? Et Maître Yoda prend carrément un café avec Dark Vador en terrasse ! »',
  },
  devil: {
    speaker: '👹 Le Diable des Enfers',
    line: '« hum que c\'est bon les oursons a la guimauve grillés. je vais tous les bouffer !! »',
  },
};

function getParisFloorY(x: number, inUnderground: boolean, inMetro = false, inDeepCity = false): number {
  if (inMetro) {
    if (x <= 10.5) return 0;
    if (x <= 18.6) {
      const t = Math.min(1, Math.max(0, (x - 10.5) / 8.1));
      return -5.2 * t;
    }
    return -5.2;
  }
  if (!inUnderground) return 0;
  if (inDeepCity) return DEEP_CITY_Y;
  if (x <= 6.08) return 0;
  if (x < 20.4) {
    const t = Math.min(1, Math.max(0, (x - 6.08) / 14.32));
    return -11.5 * t;
  }
  return -11.5;
}

export function ParisWorld3D() {
  const { player, awardPoints, unlockBadge, navigatePlanet, startBriefing, quip, sayPing, playSound, openGlossary } =
    useQuest();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [portLocks] = useState(() => generateParisPortLocks());
  const portLocksRef = useRef(portLocks);
  portLocksRef.current = portLocks;
  const updateClosetPlaqueRef = useRef<((placedCorrect: number, total: number, unlocked: boolean) => void) | null>(null);
  const stoneActionRef = useRef<{
    pickStone: (idx: 0 | 1 | 2) => void;
    placeOnSocket: (socketIdx: 0 | 1 | 2) => void;
    dropCarried: () => void;
  } | null>(null);

  const [dockOpen, setDockOpen] = useState(false);
  const [secretDoorOpen, setSecretDoorOpen] = useState(false);
  const [ancientDoorOpen, setAncientDoorOpen] = useState(false);
  const [torchHolder, setTorchHolder] = useState<'wall' | 'hand' | 'ledge' | 'city'>('wall');
  const hasTorch = torchHolder === 'hand';
  const [knightState, setKnightState] = useState<KnightState>('hidden');
  const [vaultUnlocked, setVaultUnlocked] = useState(false);

  const [knightModalOpen, setKnightModalOpen] = useState(false);
  const [knightStep, setKnightStep] = useState(0);
  const [knightFeedback, setKnightFeedback] = useState<string | null>(null);

  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [digits, setDigits] = useState<[number, number, number, number]>([0, 0, 0, 0]);
  const [vaultError, setVaultError] = useState<string | null>(null);

  const [heldBook, setHeldBook] = useState<ProtocolBookDef | null>(null);
  const [activeBook, setActiveBook] = useState<ProtocolBookDef | null>(null);
  const [bookPageIdx, setBookPageIdx] = useState(0);
  const [pageFlipDir, setPageFlipDir] = useState<'next' | 'prev' | null>(null);
  const [readBooks, setReadBooks] = useState<string[]>([]);
  const readBooksRef = useRef<string[]>([]);
  readBooksRef.current = readBooks;
  const bookPageIdxRef = useRef(0);
  bookPageIdxRef.current = bookPageIdx;
  const flipTimerRef = useRef<number>(0);
  const bookKeyNavRef = useRef<{ isOpen: boolean; turn: (delta: number) => void }>({
    isOpen: false,
    turn: () => {},
  });

  const [nearPrompt, setNearPrompt] = useState<{
    kind:
      | 'metro_descend'
      | 'metro_board'
      | 'secret_door'
      | 'ancient_door'
      | 'take_torch'
      | 'put_torch'
      | 'knight'
      | 'vault_door'
      | 'secret_chest'
      | 'npc_cameo'
      | 'book_pickup'
      | 'read_held'
      | 'return_book'
      | 'secret_door_1'
      | 'secret_door_1_gate'
      | 'secret_door_2'
      | 'secret_door_3'
      | 'wall_screen'
      | 'dark_force_field'
      | 'cavern_torch_ledge'
      | 'cavern_torch_city'
      | 'ledge_stone'
      | 'ledge_socket'
      | 'drop_ledge_stone'
      | 'closet_clue_plaque'
      | 'parachute_closet'
      | 'cliff_parachute_jump'
      | 'city_return_ledge'
      | 'city_containers_terminal'
      | 'hell_corridor_door'
      | 'hell_chaos_toggle'
      | 'hell_devil_quote'
      | 'city_return_library'
      | 'cavern_robot';
    label: string;
    book?: ProtocolBookDef;
    cameoId?: string;
  } | null>(null);
  const [zoneLabel, setZoneLabel] = useState('Champs-Élysées · Paris');
  const [inDarkStairs, setInDarkStairs] = useState(false);
  const [knightSpeech, setKnightSpeech] = useState<string | null>(null);
  const [cameoSpeech, setCameoSpeech] = useState<{ speaker: string; line: string } | null>(null);
  const knightSpeechTimerRef = useRef<number>(0);
  const cameoSpeechTimerRef = useRef<number>(0);

  const [chestUnlocked, setChestUnlocked] = useState(false);
  const [chestModalOpen, setChestModalOpen] = useState(false);
  const [chestDigits, setChestDigits] = useState<[number, number, number, number]>([0, 0, 0, 0]);
  const [chestError, setChestError] = useState<string | null>(null);

  const [hasGlasses, setHasGlasses] = useState(false);
  const [glassesWorn, setGlassesWorn] = useState(false);
  const [glassesPowered, setGlassesPowered] = useState(false);
  const [plansModalOpen, setPlansModalOpen] = useState(false);
  const [activePlanId, setActivePlanId] = useState<BlueprintVesselId | null>(null);
  const [selectedCalloutNum, setSelectedCalloutNum] = useState(1);

  const [libBookPulled, setLibBookPulled] = useState(false);
  const [libDoor1Open, setLibDoor1Open] = useState(false);
  const [libDoor2Open, setLibDoor2Open] = useState(false);
  const [libDoor3Open, setLibDoor3Open] = useState(false);
  const [hellDoorOpen, setHellDoorOpen] = useState(false);
  const [hellDoorModalOpen, setHellDoorModalOpen] = useState(false);
  const [hellDigits, setHellDigits] = useState<[number, number, number, number]>([0, 0, 0, 0]);
  const [hellError, setHellError] = useState<string | null>(null);
  const [containersLabModalOpen, setContainersLabModalOpen] = useState(false);
  const [closetClueModalOpen, setClosetClueModalOpen] = useState(false);

  const [visitedCavern, setVisitedCavern] = useState(false);
  const [closetModalOpen, setClosetModalOpen] = useState(false);
  const [equippedParachute, setEquippedParachute] = useState<ParachutePackDef | null>(null);
  const [activeRobot, setActiveRobot] = useState<CavernRobotDef | null>(null);
  const [flightTelemetry, setFlightTelemetry] = useState<{
    packName: string;
    altitude: number;
    stalled: boolean;
  } | null>(null);
  const [crashFlash, setCrashFlash] = useState(false);
  const [crashBanner, setCrashBanner] = useState<string | null>(null);
  const crashTimerRef = useRef<number>(0);
  const [inDeepCity, setInDeepCity] = useState(false);
  const [visitedDeepCity, setVisitedDeepCity] = useState(false);
  const [inCavernZone, setInCavernZone] = useState(false);
  const [inHellBay, setInHellBay] = useState(false);
  const [hellChaosMode, setHellChaosMode] = useState(true);
  const [forceFieldFlash, setForceFieldFlash] = useState(false);
  const forceFieldTimerRef = useRef<number>(0);

  const [metroRiding, setMetroRiding] = useState(false);
  const [metroFadeBlack, setMetroFadeBlack] = useState(false);

  const [carriedStone, setCarriedStone] = useState<{
    idx: 0 | 1 | 2;
    name: string;
    symbol: string;
    cssColor: string;
  } | null>(null);
  const [stonesSolvedCount, setStonesSolvedCount] = useState(0);
  const [closetUnlocked, setClosetUnlocked] = useState(false);

  const actionsRef = useRef({
    awardPoints,
    unlockBadge,
    navigatePlanet,
    startBriefing,
    quip,
    sayPing,
    playSound,
  });
  actionsRef.current = { awardPoints, unlockBadge, navigatePlanet, startBriefing, quip, sayPing, playSound };

  const progressRef = useRef({
    secretDoorOpen: false,
    ancientDoorOpen: false,
    hasTorch: false,
    torchHolder: 'wall' as 'wall' | 'hand' | 'ledge' | 'city',
    torchXpAwarded: false,
    knightState: 'hidden' as KnightState,
    vaultUnlocked: false,
    chestUnlocked: false,
    hasGlasses: false,
    glassesWorn: false,
    glassesPowered: false,
    heldBook: null as ProtocolBookDef | null,
    modalPaused: false,
    knightAutoTriggered: false,
    darkWarned: false,
    metroBoarded: false,
    metroRiding: false,
    libBookPulled: false,
    libDoor1Open: false,
    libDoor2Open: false,
    libDoor3Open: false,
    hellDoorOpen: false,
    visitedCavern: false,
    passedForceField: false,
    closetUnlocked: false,
    carriedStoneIdx: null as 0 | 1 | 2 | null,
    equippedParachute: null as ParachutePackDef | null,
    closetRevealedNotified: false,
    inDeepCity: false,
    visitedDeepCity: false,
    hellChaosMode: true,
    chaosBlend: 1,
    devilQuoteShown: false,
  });
  progressRef.current.secretDoorOpen = secretDoorOpen;
  progressRef.current.ancientDoorOpen = ancientDoorOpen;
  progressRef.current.torchHolder = torchHolder;
  progressRef.current.hasTorch = hasTorch;
  progressRef.current.knightState = knightState;
  progressRef.current.vaultUnlocked = vaultUnlocked;
  progressRef.current.chestUnlocked = chestUnlocked;
  progressRef.current.hasGlasses = hasGlasses;
  progressRef.current.glassesWorn = glassesWorn;
  progressRef.current.glassesPowered = glassesPowered;
  progressRef.current.heldBook = heldBook;
  progressRef.current.libBookPulled = libBookPulled;
  progressRef.current.libDoor1Open = libDoor1Open;
  progressRef.current.libDoor2Open = libDoor2Open;
  progressRef.current.libDoor3Open = libDoor3Open;
  progressRef.current.hellDoorOpen = hellDoorOpen;
  progressRef.current.visitedCavern = visitedCavern;
  progressRef.current.closetUnlocked = closetUnlocked;
  progressRef.current.equippedParachute = equippedParachute;
  progressRef.current.inDeepCity = inDeepCity;
  progressRef.current.visitedDeepCity = visitedDeepCity;
  progressRef.current.hellChaosMode = hellChaosMode;
  progressRef.current.modalPaused =
    knightModalOpen ||
    vaultModalOpen ||
    chestModalOpen ||
    plansModalOpen ||
    closetModalOpen ||
    hellDoorModalOpen ||
    containersLabModalOpen ||
    closetClueModalOpen ||
    Boolean(activeRobot) ||
    Boolean(activeBook);
  progressRef.current.metroRiding = metroRiding;

  const navRef = useRef({
    posX: 0,
    posY: 1.72,
    posZ: 24,
    yaw: 0,
    pitch: 0.03,
    inUnderground: false,
    inMetro: false,
    dragging: false,
    lastX: 0,
    lastY: 0,
    keys: new Set<string>(),
    stepPhase: 0,
    knightAnimT: 0,
    metroRideT: 0,
    trainOffsetX: 0,
    metroExitTriggered: false,
    metroTunnelPinged: false,
    metroFadeStarted: false,
    stairWhispered: false,
    lastBookExitWarnAt: 0,
    flight: null as null | {
      pack: ParachutePackDef;
      t: number;
      roll: number;
    },
  });

  useEffect(() => {
    actionsRef.current.sayPing(
      'Bienvenue à Paris 🥐 ! Promène-toi sur les Champs-Élysées (salue Maître Yoda et Luffy avec son équipage !), puis cherche la porte discrète sous l’Arc de Triomphe...'
    );
    return () => {
      window.clearTimeout(flipTimerRef.current);
      window.clearTimeout(knightSpeechTimerRef.current);
      window.clearTimeout(cameoSpeechTimerRef.current);
      window.clearTimeout(forceFieldTimerRef.current);
      window.clearTimeout(crashTimerRef.current);
    };
  }, []);

  const openBookModal = (book: ProtocolBookDef) => {
    setActiveBook(book);
    bookPageIdxRef.current = 0;
    setBookPageIdx(0);
    setPageFlipDir(null);
    actionsRef.current.playSound('ok');
    if (!readBooksRef.current.includes(book.id)) {
      const next = [...readBooksRef.current, book.id];
      readBooksRef.current = next;
      setReadBooks(next);
      actionsRef.current.awardPoints(35);
      if (next.length === 1) {
        actionsRef.current.unlockBadge('paris_biblio', 60);
        actionsRef.current.quip('Premier grimoire des protocoles ouvert ! +35 XP 📚');
      } else if (next.length === PARIS_PROTOCOL_BOOKS.length) {
        actionsRef.current.awardPoints(150);
        actionsRef.current.quip('Incroyable ! Les 10 grimoires des protocoles ont été étudiés ! +150 XP 🏆');
      }
    }
  };

  const triggerInteractionRef = useRef<(kind: string, bookId?: string) => void>(() => {});
  triggerInteractionRef.current = (kind: string, bookId?: string) => {
    if (kind === 'metro_descend') {
      navRef.current.inMetro = true;
      navRef.current.posX = 11.4;
      navRef.current.posZ = 15.0;
      navRef.current.yaw = -Math.PI / 2;
      navRef.current.pitch = -0.22;
      actionsRef.current.playSound('ok');
      actionsRef.current.sayPing(
        '🚇 Tu descends dans la station Étoile (Ligne 1) ! Rejoins le quai et monte dans la rame pour rentrer sur Terre.'
      );
      return;
    }
    if (kind === 'metro_board') {
      if (progressRef.current.metroBoarded) return;
      progressRef.current.metroBoarded = true;
      progressRef.current.metroRiding = true;
      navRef.current.inMetro = true;
      navRef.current.metroRideT = 0;
      navRef.current.yaw = -Math.PI / 2;
      navRef.current.pitch = 0.02;
      setMetroRiding(true);
      actionsRef.current.playSound('ok');
      actionsRef.current.sayPing(
        '🚇 Tu montes à bord de la rame Ligne 1 ! Les portes se referment avant le départ dans le tunnel...'
      );
      return;
    }
    if (kind === 'secret_door') {
      if (!progressRef.current.secretDoorOpen) {
        setSecretDoorOpen(true);
        actionsRef.current.playSound('ok');
        actionsRef.current.sayPing(
          'La porte discrète s’ouvre sur un petit couloir de pierre mal éclairé… Tout au fond se dresse une très vieille porte en bois !'
        );
      }
      return;
    }
    if (kind === 'ancient_door') {
      if (!progressRef.current.ancientDoorOpen) {
        setAncientDoorOpen(true);
        actionsRef.current.playSound('ok');
        actionsRef.current.sayPing(
          'La vieille porte en bois grince et s’ouvre sur un escalier sombre qui plonge sous l’Arc ! Prends la torche au mur [E] avant de descendre.'
        );
      }
      return;
    }
    if (kind === 'take_torch') {
      if (progressRef.current.torchHolder === 'wall') {
        setTorchHolder('hand');
        actionsRef.current.playSound('ok');
        if (!progressRef.current.torchXpAwarded) {
          progressRef.current.torchXpAwarded = true;
          actionsRef.current.awardPoints(20);
        }
        actionsRef.current.sayPing(
          'Tu prends la torche 🔥 à l’entrée de l’escalier ! Tu pourras aussi la déposer dans la cité souterraine.'
        );
      } else if (progressRef.current.hasTorch && navRef.current.posX <= 7.4) {
        setTorchHolder('wall');
        actionsRef.current.playSound('ok');
        actionsRef.current.sayPing(
          '🔥 Tu reposes la torche dans son anneau de fer forgé à l’entrée de l’escalier.'
        );
      }
      return;
    }
    if (kind === 'put_torch') {
      if (progressRef.current.hasTorch && navRef.current.posX <= 7.4) {
        setTorchHolder('wall');
        actionsRef.current.playSound('ok');
        actionsRef.current.sayPing(
          '🔥 Tu reposes la torche dans son anneau de fer forgé à l’entrée de l’escalier.'
        );
      }
      return;
    }
    if (kind === 'knight') {
      if (progressRef.current.knightState === 'awaiting') {
        setKnightStep(0);
        setKnightFeedback(null);
        setKnightModalOpen(true);
      } else if (progressRef.current.knightState === 'seated') {
        const line = '« Je crois que je manque un peu d’activité sportive. »';
        setKnightSpeech(line);
        window.clearTimeout(knightSpeechTimerRef.current);
        knightSpeechTimerRef.current = window.setTimeout(() => setKnightSpeech(null), 6000);
        actionsRef.current.quip(`Chevalier Jean de Toulix : ${line}`);
        actionsRef.current.sayPing(`Chevalier Jean de Toulix : ${line}`);
      }
      return;
    }
    if (kind === 'vault_door') {
      if (!progressRef.current.vaultUnlocked) {
        setVaultError(null);
        setVaultModalOpen(true);
      }
      return;
    }
    if (kind === 'secret_chest') {
      if (!progressRef.current.chestUnlocked) {
        setChestError(null);
        setChestModalOpen(true);
        actionsRef.current.playSound('ok');
      } else if (!progressRef.current.hasGlasses) {
        setHasGlasses(true);
        actionsRef.current.playSound('win');
        actionsRef.current.awardPoints(45);
        actionsRef.current.quip('🕶️ Paire de lunettes 3D récupérée dans le coffre ! (+45 XP)');
        actionsRef.current.sayPing(
          '🕶️ Tu prends la paire de lunettes 3D ! Mets-les sur ton visage [G], puis allume-les [V] pour ouvrir le menu des plans.'
        );
      } else {
        actionsRef.current.sayPing(
          '🕶️ Tu as déjà pris les lunettes 3D du coffre ! Utilise [G] pour les mettre sur ton visage puis [V] pour les allumer.'
        );
      }
      return;
    }
    if (kind === 'npc_cameo' && bookId) {
      const entry = CAMEO_QUIPS[bookId];
      if (entry) {
        setCameoSpeech(entry);
        window.clearTimeout(cameoSpeechTimerRef.current);
        cameoSpeechTimerRef.current = window.setTimeout(() => setCameoSpeech(null), 6000);
        actionsRef.current.playSound('ok');
        actionsRef.current.quip(`${entry.speaker} : ${entry.line}`);
      }
      return;
    }
    if (kind === 'book_pickup' && bookId) {
      const found = PARIS_PROTOCOL_BOOKS.find((b) => b.id === bookId);
      if (found) {
        setHeldBook(found);
        actionsRef.current.playSound('ok');
        actionsRef.current.sayPing(
          `📖 Tu prends « ${found.title.split(':')[0].trim()} » dans ta main ! Appuie sur [L] (ou clique « Ouvrir le grimoire ») pour le lire.`
        );
      }
      return;
    }
    if (kind === 'return_book' && progressRef.current.heldBook) {
      setHeldBook(null);
      actionsRef.current.playSound('ok');
      actionsRef.current.sayPing('📚 Tu reposes le grimoire sur son étagère. Tu peux maintenant quitter la salle !');
      return;
    }
    if (kind === 'read_held' && progressRef.current.heldBook) {
      openBookModal(progressRef.current.heldBook);
      return;
    }
    if (kind === 'secret_door_1') {
      if (!progressRef.current.libBookPulled) {
        setLibBookPulled(true);
        actionsRef.current.playSound('ok');
        actionsRef.current.quip('📖 Rayonnage secret #9 ouvert ! (+25 XP)');
        actionsRef.current.sayPing(
          '📖 Tu tires le livre bordeaux qui dépasse ! Le faux rayonnage pivote et dévoile un très long couloir sombre et inquiétant… Avance dans l’obscurité jusqu’à la première porte blindée !'
        );
        actionsRef.current.awardPoints(25);
      } else if (!progressRef.current.libDoor1Open) {
        navRef.current.posX = 77.0;
        navRef.current.posZ = -18.5;
        navRef.current.yaw = Math.PI;
        navRef.current.pitch = -0.02;
        actionsRef.current.playSound('ok');
      }
      return;
    }
    if (kind === 'secret_door_1_gate' || kind === 'secret_door_2' || kind === 'secret_door_3' || kind === 'wall_screen') {
      const idx =
        kind === 'secret_door_1_gate'
          ? 0
          : kind === 'secret_door_2'
            ? 1
            : kind === 'secret_door_3'
              ? 2
              : bookId === '1'
                ? 1
                : bookId === '2'
                  ? 2
                  : 0;
      const targetZ = idx === 0 ? 14.9 : idx === 1 ? 38.9 : 58.1;
      navRef.current.posX = 74.45;
      navRef.current.posZ = targetZ;
      navRef.current.yaw = Math.PI;
      navRef.current.pitch = 0.0;
      actionsRef.current.playSound('ok');
      actionsRef.current.sayPing(
        `🖥️ Terminal mural 0${idx + 1} cadré ! Clique directement sur n’importe quel bouton de l’écran incrusté dans le mur.`
      );
      return;
    }
    if (kind === 'dark_force_field' && progressRef.current.libDoor3Open) {
      navRef.current.posX = 77.0;
      navRef.current.posZ = 66.2;
      navRef.current.yaw = Math.PI;
      navRef.current.pitch = -0.14;
      setForceFieldFlash(true);
      window.clearTimeout(forceFieldTimerRef.current);
      forceFieldTimerRef.current = window.setTimeout(() => setForceFieldFlash(false), 480);
      actionsRef.current.playSound('win');
      return;
    }
    if (kind === 'cavern_torch_ledge' || kind === 'cavern_torch_city' || kind === 'cavern_drop_torch') {
      const targetSlot: 'ledge' | 'city' =
        kind === 'cavern_torch_city' || (kind === 'cavern_drop_torch' && progressRef.current.inDeepCity)
          ? 'city'
          : 'ledge';
      if (progressRef.current.hasTorch) {
        setTorchHolder(targetSlot);
        actionsRef.current.playSound('ok');
        actionsRef.current.quip('🔥 Torche posée sur le socle de la cité souterraine !');
        actionsRef.current.sayPing(
          targetSlot === 'city'
            ? '🔥 Tu déposes ta torche sur le socle lumineux de la cité ! Tu peux la reprendre à tout moment.'
            : '🔥 Tu déposes ta torche sur le socle en pierre de la corniche ! Tu pourras la reprendre à tout moment.'
        );
      } else if (progressRef.current.torchHolder === targetSlot) {
        setTorchHolder('hand');
        actionsRef.current.playSound('ok');
        actionsRef.current.quip('🔥 Torche reprise en main !');
      }
      return;
    }
    if (kind === 'ledge_stone') {
      const idx = Number(bookId ?? 0) as 0 | 1 | 2;
      stoneActionRef.current?.pickStone(idx);
      return;
    }
    if (kind === 'ledge_socket') {
      const idx = Number(bookId ?? 0) as 0 | 1 | 2;
      stoneActionRef.current?.placeOnSocket(idx);
      return;
    }
    if (kind === 'drop_ledge_stone') {
      stoneActionRef.current?.dropCarried();
      return;
    }
    if (kind === 'closet_clue_plaque') {
      actionsRef.current.playSound('ok');
      setClosetClueModalOpen(true);
      return;
    }
    if (kind === 'parachute_closet') {
      if (!progressRef.current.closetUnlocked) {
        actionsRef.current.playSound('ko');
        actionsRef.current.quip(
          `🔒 Placard scellé : déplace les 3 pierres runiques sur leurs socles devant le rocher (${stonesSolvedCount}/3) !`
        );
        setClosetClueModalOpen(true);
        return;
      }
      actionsRef.current.playSound('ok');
      setClosetModalOpen(true);
      return;
    }
    if (kind === 'cliff_parachute_jump') {
      const pack = progressRef.current.equippedParachute;
      if (!pack) {
        actionsRef.current.playSound('ko');
        actionsRef.current.sayPing(
          '🪂 Il te faut d’abord équiper un parachute dans le placard secret de la corniche avant de t’élancer dans le vide !'
        );
        return;
      }
      if (navRef.current.flight === null && !progressRef.current.inDeepCity) {
        navRef.current.posX = 77.0;
        navRef.current.posZ = 74.8;
        navRef.current.posY = -9.78;
        navRef.current.yaw = Math.PI;
        navRef.current.pitch = -0.18;
        navRef.current.flight = { pack, t: 0, roll: 0 };
        setFlightTelemetry({
          packName: pack.name,
          altitude: 222,
          stalled: false,
        });
        actionsRef.current.playSound('launch');
        actionsRef.current.sayPing(
          `🪂 Tu t’élances dans la mer de nuages avec ${pack.name} !`
        );
      }
      return;
    }
    if (kind === 'city_return_ledge') {
      if (progressRef.current.inDeepCity && navRef.current.flight === null) {
        setInDeepCity(false);
        progressRef.current.inDeepCity = false;
        navRef.current.posX = 77.0;
        navRef.current.posY = -11.5 + 1.72;
        navRef.current.posZ = 70.5;
        navRef.current.yaw = Math.PI;
        navRef.current.pitch = -0.06;
        actionsRef.current.playSound('launch');
        actionsRef.current.sayPing('⛰️ Le propulseur ascensionnel te ramène sur la corniche au-dessus des nuages.');
      }
      return;
    }
    if (kind === 'city_containers_terminal') {
      actionsRef.current.playSound('ok');
      setContainersLabModalOpen(true);
      return;
    }
    if (kind === 'hell_corridor_door') {
      if (!progressRef.current.hellDoorOpen) {
        setHellError(null);
        setHellDoorModalOpen(true);
        actionsRef.current.playSound('ok');
      }
      return;
    }
    if (kind === 'hell_chaos_toggle') {
      const next = !progressRef.current.hellChaosMode;
      progressRef.current.hellChaosMode = next;
      setHellChaosMode(next);
      actionsRef.current.playSound(next ? 'launch' : 'ok');
      actionsRef.current.quip(
        next
          ? '🌋 CHAOS APOCALYPTIQUE ACTIVÉ ! Éruption infernale en cours !'
          : '🔥 Mode Chaos Apocalyptique désactivé.'
      );
      return;
    }
    if (kind === 'hell_devil_quote') {
      actionsRef.current.playSound('ok');
      window.clearTimeout(cameoSpeechTimerRef.current);
      setCameoSpeech(CAMEO_QUIPS.devil);
      cameoSpeechTimerRef.current = window.setTimeout(() => setCameoSpeech(null), 7000);
      actionsRef.current.sayPing(
        '👹 Le Diable : « hum que c\'est bon les oursons a la guimauve grillés. je vais tous les bouffer !! »'
      );
      return;
    }
    if (kind === 'city_return_library') {
      if (progressRef.current.inDeepCity && navRef.current.flight === null) {
        setInDeepCity(false);
        progressRef.current.inDeepCity = false;
        navRef.current.inUnderground = true;
        navRef.current.posX = 61.0;
        navRef.current.posY = -11.5 + 1.72;
        navRef.current.posZ = -34.0;
        navRef.current.yaw = 0;
        navRef.current.pitch = 0.02;
        actionsRef.current.playSound('launch');
        actionsRef.current.quip('📚 Retour express dans la Bibliothèque de Paris !');
        actionsRef.current.sayPing(
          '📚 Le portail du pavillon te ramène directement au cœur de la Grande Bibliothèque des Protocoles !'
        );
      }
      return;
    }
    if (kind === 'cavern_robot' && bookId) {
      const robot = CAVERN_ROBOTS.find((r) => r.id === bookId);
      if (robot) {
        setActiveRobot(robot);
        actionsRef.current.playSound('ok');
      }
      return;
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xd2dce6);
    const fog = new THREE.FogExp2(0xd2dce6, 0.0085);
    scene.fog = fog;
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      64,
      (container.clientWidth || 900) / (container.clientHeight || 560),
      0.1,
      900
    );
    scene.add(camera);

    const hemi = new THREE.HemisphereLight(0xe2e8f0, 0x8a7d6b, 1.32);
    const sunLight = new THREE.DirectionalLight(0xfff7ea, 1.78);
    sunLight.position.set(38, 56, 36);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
    }
    scene.add(hemi, sunLight);

    const disposables: { dispose(): void }[] = [envTex];
    const track = <T extends { dispose(): void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    const assets = buildParisScene(track, maxAniso);
    assets.updateVaultCluePlaque(portLocksRef.current.vault.engraving);
    assets.cavern.updateHellCluePlaque(portLocksRef.current.hell);
    assets.cavern.updateClosetCluePlaque(0, 3, progressRef.current.closetUnlocked);
    updateClosetPlaqueRef.current = assets.cavern.updateClosetCluePlaque;

    const recomputeStonePuzzle = () => {
      let matched = 0;
      assets.cavern.ledgeStones.forEach((s) => {
        if (
          s.placedOnSocketIdx !== null &&
          assets.cavern.ledgeSockets[s.placedOnSocketIdx]?.expectedStoneId === s.id
        ) {
          matched++;
        }
      });
      setStonesSolvedCount(matched);
      const allAligned = matched === assets.cavern.ledgeSockets.length;
      assets.cavern.updateClosetCluePlaque(matched, assets.cavern.ledgeSockets.length, allAligned);
      return { matched, allAligned };
    };

    const dropCarriedStone = () => {
      const carriedIdx = progressRef.current.carriedStoneIdx;
      if (carriedIdx === null) return;
      const stone = assets.cavern.ledgeStones[carriedIdx];
      const n = navRef.current;
      const fx = -Math.sin(n.yaw);
      const fz = -Math.cos(n.yaw);
      stone.placedOnSocketIdx = null;
      stone.targetX = THREE.MathUtils.clamp(n.posX + fx * 1.35, 70.5, 83.4);
      stone.targetY = -11.5;
      stone.targetZ = THREE.MathUtils.clamp(n.posZ + fz * 1.35, 65.8, 74.4);
      progressRef.current.carriedStoneIdx = null;
      setCarriedStone(null);
      recomputeStonePuzzle();
      actionsRef.current.playSound('ok');
      actionsRef.current.quip(`🪨 Tu reposes ${stone.name} sur la corniche.`);
    };

    const pickLedgeStone = (idx: 0 | 1 | 2) => {
      if (progressRef.current.closetUnlocked) {
        actionsRef.current.playSound('ok');
        actionsRef.current.quip('✓ Les 3 pierres sont déjà alignées et le placard secret est ouvert !');
        return;
      }
      const prevIdx = progressRef.current.carriedStoneIdx;
      if (prevIdx === idx) {
        dropCarriedStone();
        return;
      }
      if (prevIdx !== null) {
        const prevStone = assets.cavern.ledgeStones[prevIdx];
        prevStone.placedOnSocketIdx = null;
        prevStone.targetX = prevStone.startX;
        prevStone.targetY = -11.5;
        prevStone.targetZ = prevStone.startZ;
      }
      const stone = assets.cavern.ledgeStones[idx];
      stone.placedOnSocketIdx = null;
      progressRef.current.carriedStoneIdx = idx;
      setCarriedStone({
        idx: stone.idx,
        name: stone.name,
        symbol: stone.symbol,
        cssColor: stone.cssColor,
      });
      recomputeStonePuzzle();
      actionsRef.current.playSound('ok');
      actionsRef.current.quip(
        `🪨 ${stone.name} (${stone.symbol}) en main ! Clique sur son socle devant le rocher ou appuie sur [E].`
      );
    };

    const placeStoneOnSocket = (socketIdx: 0 | 1 | 2) => {
      if (progressRef.current.closetUnlocked) {
        actionsRef.current.playSound('ok');
        actionsRef.current.quip('✓ Les 3 pierres sont verrouillées : ouvre le placard secret des parachutes !');
        return;
      }
      const sock = assets.cavern.ledgeSockets[socketIdx];
      const occupant = assets.cavern.ledgeStones.find((s) => s.placedOnSocketIdx === socketIdx);
      const carriedIdx = progressRef.current.carriedStoneIdx;

      if (carriedIdx === null) {
        if (occupant) {
          pickLedgeStone(occupant.idx);
        } else {
          actionsRef.current.playSound('ko');
          actionsRef.current.sayPing(
            `🪨 Socle « ${sock.name} (${sock.symbol}) » vide : clique sur une pierre runique (ou approche-toi + [E]) pour la déplacer ici.`
          );
        }
        return;
      }

      const stone = assets.cavern.ledgeStones[carriedIdx];
      if (occupant && occupant.idx !== stone.idx) {
        occupant.placedOnSocketIdx = null;
        occupant.targetX = occupant.startX;
        occupant.targetY = -11.5;
        occupant.targetZ = occupant.startZ;
      }

      stone.placedOnSocketIdx = socketIdx;
      stone.targetX = sock.x;
      stone.targetY = -11.42;
      stone.targetZ = sock.z;
      progressRef.current.carriedStoneIdx = null;
      setCarriedStone(null);

      const { matched, allAligned } = recomputeStonePuzzle();
      const isMatch = stone.id === sock.expectedStoneId;
      if (allAligned) {
        progressRef.current.closetUnlocked = true;
        setClosetUnlocked(true);
        actionsRef.current.playSound('win');
        actionsRef.current.awardPoints(90);
        actionsRef.current.quip(
          '🪨✨ Les 3 pierres sont parfaitement alignées ! Le placard des parachutes s’ouvre ! (+90 XP)'
        );
        actionsRef.current.sayPing(
          '🪂 Bravo ! Les 3 pierres runiques alimentent la paroi : le rocher coulisse et révèle le placard secret aux 4 parachutes !'
        );
      } else if (isMatch) {
        actionsRef.current.playSound('ok');
        actionsRef.current.quip(
          `✨ ${stone.name} (${stone.symbol}) enclenchée au bon endroit ! (${matched}/3)`
        );
      } else {
        actionsRef.current.playSound('ko');
        actionsRef.current.quip(
          `⚠️ ${stone.name} (${stone.symbol}) n’est pas sur son socle (${sock.symbol}) !`
        );
        actionsRef.current.sayPing(
          `⚠️ Ce socle attend « ${sock.name} (${sock.symbol}) ». Clique sur le socle ou appuie sur [E] pour reprendre la pierre et la déplacer.`
        );
      }
    };

    stoneActionRef.current = {
      pickStone: pickLedgeStone,
      placeOnSocket: placeStoneOnSocket,
      dropCarried: dropCarriedStone,
    };
    scene.add(assets.outdoorsGroup);
    scene.add(assets.metroStationGroup);
    scene.add(assets.undergroundGroup);

    // Camera-attached Hand-Held Torch viewmodel with realistic organic flame planes (zero cones!)
    const handTorchGroup = new THREE.Group();
    handTorchGroup.position.set(0.36, -0.34, -0.56);
    handTorchGroup.rotation.set(0.28, -0.15, 0.14);
    handTorchGroup.visible = false;

    const hStick = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.028, 0.022, 0.42, 8)),
      track(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 }))
    );
    hStick.position.y = -0.12;
    const hEmber = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.036, 8, 8)),
      track(new THREE.MeshBasicMaterial({ color: 0xf97316 }))
    );
    hEmber.position.y = 0.09;

    const hFlameTex = track(createRealisticFlameTexture(false));
    const hCoreTex = track(createRealisticFlameTexture(true));
    const hHaloTex = track(
      (() => {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext('2d')!;
        const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        g.addColorStop(0, 'rgba(255, 224, 130, 0.72)');
        g.addColorStop(0.5, 'rgba(249, 115, 22, 0.28)');
        g.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
      })()
    );
    const hOuterMat = track(
      new THREE.MeshBasicMaterial({
        map: hFlameTex,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const hCoreMat = track(
      new THREE.MeshBasicMaterial({
        map: hCoreTex,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const hCardGeo = track(new THREE.PlaneGeometry(0.18, 0.28));
    hCardGeo.translate(0, 0.12, 0);
    const hCoreGeo = track(new THREE.PlaneGeometry(0.12, 0.2));
    hCoreGeo.translate(0, 0.09, 0);
    const handFlameLayers: THREE.Mesh[] = [];
    [-0.5, 0.5].forEach((ry) => {
      const card = new THREE.Mesh(hCardGeo, hOuterMat);
      card.position.y = 0.08;
      card.rotation.y = ry;
      handTorchGroup.add(card);
      handFlameLayers.push(card);
    });
    [0.1, 1.4].forEach((ry) => {
      const core = new THREE.Mesh(hCoreGeo, hCoreMat);
      core.position.y = 0.08;
      core.rotation.y = ry;
      handTorchGroup.add(core);
      handFlameLayers.push(core);
    });
    const handGlowSprite = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: hHaloTex,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    handGlowSprite.scale.set(0.36, 0.36, 1);
    handGlowSprite.position.y = 0.18;

    const handTorchLight = new THREE.PointLight(0xff9b42, 5.2, 13.5, 1.42);
    handTorchLight.position.set(-0.08, 0.25, -0.15);
    handTorchGroup.add(hStick, hEmber, handGlowSprite, handTorchLight);
    camera.add(handTorchGroup);

    // Camera-attached Left-Hand 3D Grimoire Viewmodel (visible whenever a protocol book is held in hand!)
    const handBookGroup = new THREE.Group();
    handBookGroup.position.set(-0.34, -0.31, -0.52);
    handBookGroup.rotation.set(0.32, 0.34, -0.14);
    handBookGroup.visible = false;

    const handBookCoverMat = track(
      new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.48, metalness: 0.22 })
    );
    const handBookAccentMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xfbbf24,
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.72,
      })
    );
    const handBookPageMat = track(new THREE.MeshStandardMaterial({ color: 0xf5ecd8, roughness: 0.9 }));
    const hbBot = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.016, 0.32)), handBookCoverMat);
    hbBot.position.y = -0.022;
    const hbPages = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.036, 0.295)), handBookPageMat);
    const hbTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.016, 0.32)), handBookCoverMat);
    hbTop.position.y = 0.022;
    const hbSpine = new THREE.Mesh(track(new THREE.BoxGeometry(0.026, 0.06, 0.32)), handBookCoverMat);
    hbSpine.position.x = -0.118;
    const hbEmblem = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.008, 0.14)), handBookAccentMat);
    hbEmblem.position.y = 0.032;
    handBookGroup.add(hbBot, hbPages, hbTop, hbSpine, hbEmblem);
    camera.add(handBookGroup);

    // Overhead 3D Parachute Canopy Rig attached to Camera during flight/glide
    const flightCanopyGroup = new THREE.Group();
    flightCanopyGroup.position.set(0, 1.56, -0.32);
    flightCanopyGroup.visible = false;
    const canopyMainMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        roughness: 0.55,
        metalness: 0.08,
        side: THREE.DoubleSide,
      })
    );
    const canopyAccentMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x0891b2,
        emissiveIntensity: 0.25,
        roughness: 0.4,
        side: THREE.DoubleSide,
      })
    );
    const canopyShell = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.42, 1.42, 2.35, 16, 1, true, -Math.PI * 0.36, Math.PI * 0.72)),
      canopyMainMat
    );
    canopyShell.rotation.z = Math.PI * 0.5;
    canopyShell.position.y = -0.35;
    const canopyStripe = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.44, 1.44, 0.36, 16, 1, true, -Math.PI * 0.34, Math.PI * 0.68)),
      canopyAccentMat
    );
    canopyStripe.rotation.z = Math.PI * 0.5;
    canopyStripe.position.y = -0.35;
    flightCanopyGroup.add(canopyShell, canopyStripe);

    const riserMat = track(new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
    const riserGeo = track(new THREE.CylinderGeometry(0.008, 0.008, 1.55, 4));
    [
      [-0.78, -0.58, -0.2, 0.36, 0.14],
      [0.78, -0.58, -0.2, -0.36, 0.14],
      [-0.72, -0.58, 0.34, 0.34, -0.22],
      [0.72, -0.58, 0.34, -0.34, -0.22],
    ].forEach(([rx, ry, rz, tz, tx]) => {
      const cord = new THREE.Mesh(riserGeo, riserMat);
      cord.position.set(rx, ry, rz);
      cord.rotation.set(tx, 0, tz);
      flightCanopyGroup.add(cord);
    });
    camera.add(flightCanopyGroup);

    // Collision check helper across Paris avenues, Metro station, Eiffel plaza, stairwell under Arc, crypt & library
    const canStep = (nx: number, nz: number): boolean => {
      const p = progressRef.current;
      const underground = navRef.current.inUnderground;
      const inMetro = navRef.current.inMetro;

      if (inMetro) {
        if (p.metroRiding) return false;
        // Descending tiled stairs (x = 9.5..18.6)
        if (nx <= 18.6) {
          return nx >= 9.4 && nz >= 13.95 && nz <= 16.05;
        }
        // Underground station platform (x = 18.6..33.2, z = 12.1..16.7)
        if (nx <= 33.2 && nz >= 12.1 && nz <= 16.7) {
          return true;
        }
        // Wide open double doors leading straight into the Ligne 1 Metro car (x = 24.4..27.2, z = 16.7..19.5)
        if (nx >= 24.4 && nx <= 27.2 && nz > 16.7 && nz <= 19.5) {
          return true;
        }
        return false;
      }

      if (navRef.current.flight !== null) return false;

      if (underground) {
        if (p.inDeepCity) {
          // Main Arrival Plaza (x = 62.8..91.2, z = 69.8..125.5)
          if (nz >= 69.8 && nz <= 125.5 && nx >= 62.8 && nx <= 91.2) {
            return true;
          }
          // Central Boulevard southward (x = 70.6..85.4, z = 125.5..203.2)
          if (nz > 125.5 && nz <= 203.2 && nx >= 70.6 && nx <= 85.4) {
            return true;
          }
          // Building 1 (West of Plaza): Containers Lab (Linux & Windows)
          if (nx >= 61.4 && nx <= 63.6 && nz >= 91.4 && nz <= 94.6) {
            return true;
          }
          if (nx >= 47.0 && nx <= 62.4 && nz >= 84.8 && nz <= 101.2) {
            if (nx < 54.8 && (nz < 88.6 || nz > 97.4)) return false;
            if (nx < 50.8 && nz >= 91.0 && nz <= 95.0) return false;
            return true;
          }
          // Building 3 (South-West off Boulevard): Library Return Pavilion
          if (nx >= 69.0 && nx <= 71.2 && nz >= 134.5 && nz <= 137.5) {
            return true;
          }
          if (nx >= 57.2 && nx <= 69.4 && nz >= 130.9 && nz <= 141.1) {
            return true;
          }
          // Building 2 (East of Plaza): 62m Skeleton Corridor + Port-Locked Door + Hell Glass Observation Chamber
          if (nx >= 90.6 && nx <= 152.2 && nz >= 112.1 && nz <= 115.9) {
            return true;
          }
          if (p.hellDoorOpen && nx > 152.2 && nx <= 161.3) {
            if (nx <= 153.8) {
              return nz >= 112.4 && nz <= 115.6;
            }
            return nz >= 109.2 && nz <= 118.8;
          }
          return false;
        }

        // Corridor ends at ancient wooden door (x = 5.85) until opened!
        if (!p.ancientDoorOpen && nx > 5.45) {
          return false;
        }
        // Strict progression gate: allow stepping into the stairwell landing (x <= 7.2) to peer down,
        // but CANNOT descend into the deep dark stairwell without taking the corridor torch!
        if (!p.hasTorch && nx > 7.2 && nx > navRef.current.posX) {
          return false;
        }

        // Strict rule: player CANNOT exit the library room while carrying a grimoire in hand!
        if (p.heldBook && navRef.current.posX > 40.0 && nx <= 40.65) {
          return false;
        }
        if (p.heldBook && navRef.current.posZ <= -20.6 && nz > -20.6) {
          return false;
        }

        // 1. Immense Dusty Protocol Library (x = 40.0 .. 82.4) & Hidden Corridors / Cavern Southward (nz > -21.2)
        if (nx > 40.0) {
          if (!p.vaultUnlocked) return false;
          if (nz > -21.2) {
            if (!p.libBookPulled) return false;
            if (nz <= 12.8) {
              return nx >= 75.85 && nx <= 78.35;
            }
            if (nz <= 17.15) {
              return nx >= 73.15 && nx <= 78.35;
            }
            if (nz <= 18.85) {
              return p.libDoor1Open && nx >= 75.95 && nx <= 78.15;
            }
            if (nz <= 36.8) {
              return p.libDoor1Open && nx >= 75.65 && nx <= 78.35;
            }
            if (nz <= 41.15) {
              return p.libDoor1Open && nx >= 73.15 && nx <= 78.35;
            }
            if (nz <= 42.85) {
              return p.libDoor1Open && p.libDoor2Open && nx >= 75.95 && nx <= 78.15;
            }
            if (nz <= 56.0) {
              return p.libDoor1Open && p.libDoor2Open && nx >= 75.65 && nx <= 78.35;
            }
            if (nz <= 60.35) {
              return p.libDoor1Open && p.libDoor2Open && nx >= 73.15 && nx <= 78.35;
            }
            if (nz <= 62.05) {
              return p.libDoor1Open && p.libDoor2Open && p.libDoor3Open && nx >= 75.85 && nx <= 78.15;
            }
            if (nz <= 65.2) {
              return p.libDoor3Open && nx >= 75.4 && nx <= 78.6;
            }
            if (nz <= 75.0) {
              return p.libDoor3Open && nx >= 69.8 && nx <= 84.3;
            }
            return false;
          }
          if (nx > 80.6 || nz < -46.8) return false;
          if (nx < 40.7 && (nz < -35.6 || nz > -32.4)) return false;
          // Central antique reading table obstacle
          if (nx >= 58.4 && nx <= 63.6 && nz >= -35.6 && nz <= -32.4) return false;
          return true;
        }

        // 2. Templar Crypt Hall directly under the Arc (x = 20.4 .. 40.0) + Adjacent North Guardroom
        if (nx > 20.4) {
          if (nz > -26.8) return false;
          // Inside or entering the Adjacent Guardroom through Gothic Archway (x = 28.5..32.1 at z = -42.1)
          if (nz < -41.2) {
            if (nz < -48.0 || nx < 27.0 || nx > 33.6) return false;
            if (nz > -42.7 && (nx < 28.5 || nx > 32.1)) return false;
            // Solid table & chest footprint inside guardroom
            if (nx >= 26.8 && nx <= 28.9 && nz <= -46.5) return false;
            if (nx >= 31.8 && nx <= 33.7 && nz <= -46.9) return false;
            return true;
          }
          // Staircase mouth bulkhead at x = 20.4
          if (nx < 20.9 && (nz < -35.1 || nz > -32.9)) return false;
          // Antique Armchair (Fauteuil) obstacle in North-East corner of Crypt
          if (nx >= 34.1 && nx <= 36.2 && nz >= -40.1 && nz <= -37.9) return false;
          // Knight Jean de Toulix guards the center path until resolved
          if (
            p.knightState !== 'bone_pile' &&
            p.knightState !== 'bones_moving' &&
            p.knightState !== 'reassembling' &&
            p.knightState !== 'seated' &&
            p.knightState !== 'aside'
          ) {
            if (nx > 28.4 && nz > -36.4 && nz < -31.6) return false;
          }
          if (!p.vaultUnlocked && nx > 39.1) return false;
          return true;
        }

        // 3. Straight descending stone staircase Eastward (x = 3.0..20.4, z = -35.05..-32.95)
        if (nx >= 3.0) {
          return nz >= -35.05 && nz <= -32.95;
        }

        // Stepping back out through inner open secret door under the Arc barrel vault
        return p.secretDoorOpen && nz >= -35.05 && nz <= -32.95 && nx >= 0.5;
      }

      // Open Outdoors Paris (wide promenade along Champs-Élysées, cross-streets, Place de l'Étoile & Champ-de-Mars!)
      if (Math.hypot(nx, nz + 30) > 155 || nz > 112 || nz < -168 || nx < -130 || nx > 130) {
        return false;
      }

      // Metro Guimard iron railings (N/S/E sides closed, West entrance open!)
      if (nx >= 10.1 && nx <= 14.5) {
        if ((nz >= 13.1 && nz <= 13.9) || (nz >= 16.1 && nz <= 16.9)) return false;
        if (nx >= 13.8 && nz >= 13.3 && nz <= 16.7) return false;
      }

      // Collide only against physical Haussmann building blocks & curb-parked cars
      const r = 0.9;
      for (const box of assets.outdoorObstacles) {
        if (nx >= box.minX - r && nx <= box.maxX + r && nz >= box.minZ - r && nz <= box.maxZ + r) {
          return false;
        }
      }

      // Arc de Triomphe West & East Stone Piers (secret door is on INNER East face at x = +3.04!)
      if (nx >= -8.0 && nx <= -2.7 && nz >= -38.5 && nz <= -29.5) return false;
      if (nx >= 2.7 && nx <= 8.0 && nz >= -38.5 && nz <= -29.5) {
        return p.secretDoorOpen && nx <= 5.4 && nz >= -34.95 && nz <= -33.05;
      }

      // Eternal Flame / Unknown Soldier plinth under Arc center (slimmed to x = -1.85..+1.85 for inner pier aisle)
      if (nx >= -1.85 && nx <= 1.85 && nz >= -35.45 && nz <= -32.55) return false;

      // Eiffel Tower corner foundation pads at Champ-de-Mars (center arches remain walkable underneath!)
      const edx = nx - -50.85;
      const edz = nz - -133.79;
      const er = Math.hypot(edx, edz);
      if (er < 11.2 && er > 5.8 && Math.abs(edx) > 4.2 && Math.abs(edz) > 4.2) return false;

      return true;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let downPos = { x: 0, y: 0 };
    let activeLookPointerId: number | null = null;

    const onPointerDown = (e: PointerEvent) => {
      if (progressRef.current.modalPaused) return;
      if (activeLookPointerId !== null) return;
      activeLookPointerId = e.pointerId;
      downPos = { x: e.clientX, y: e.clientY };
      navRef.current.dragging = true;
      navRef.current.lastX = e.clientX;
      navRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const n = navRef.current;
      if (!n.dragging || e.pointerId !== activeLookPointerId) return;
      const dx = e.clientX - n.lastX;
      const dy = e.clientY - n.lastY;
      n.lastX = e.clientX;
      n.lastY = e.clientY;
      const sens = e.pointerType === 'touch' ? 1.25 : 1;
      n.yaw -= dx * 0.0046 * sens;
      n.pitch = THREE.MathUtils.clamp(n.pitch - dy * 0.0038 * sens, -0.82, 0.72);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activeLookPointerId) return;
      activeLookPointerId = null;
      navRef.current.dragging = false;
      if (progressRef.current.modalPaused) return;
      const tapThreshold = e.pointerType === 'touch' ? 16 : 12;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < tapThreshold) {
        const rect = renderer.domElement.getBoundingClientRect();
        _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.setFromCamera(_ndc, camera);
        const hits = _raycaster.intersectObjects(assets.interactiveHits, false);
        const validHits = hits.filter((h) => {
          const ud = h.object.userData as { interactKind?: string; stoneIdx?: number };
          return !(
            ud.interactKind === 'ledge_stone' &&
            typeof ud.stoneIdx === 'number' &&
            ud.stoneIdx === progressRef.current.carriedStoneIdx
          );
        });
        const first =
          validHits.find((h) => (h.object.userData as { interactKind?: string }).interactKind === 'wall_screen') ??
          validHits[0];
        const hitKind = (first?.object.userData as { interactKind?: string } | undefined)?.interactKind;
        const maxDist =
          hitKind === 'ledge_stone' || hitKind === 'ledge_socket'
            ? 16.0
            : hitKind === 'wall_screen'
              ? 11.5
              : 9.5;
        if (first && first.distance <= maxDist) {
          const { interactKind, bookId, cameoId, robotId, screenIdx, stoneIdx, socketIdx } = first.object.userData as {
            interactKind?: string;
            bookId?: string;
            cameoId?: string;
            robotId?: string;
            screenIdx?: 0 | 1 | 2;
            stoneIdx?: 0 | 1 | 2;
            socketIdx?: 0 | 1 | 2;
          };
          if (interactKind === 'ledge_stone' && typeof stoneIdx === 'number') {
            stoneActionRef.current?.pickStone(stoneIdx as 0 | 1 | 2);
            return;
          }
          if (interactKind === 'ledge_socket' && typeof socketIdx === 'number') {
            stoneActionRef.current?.placeOnSocket(socketIdx as 0 | 1 | 2);
            return;
          }
          if (interactKind === 'wall_screen' && typeof screenIdx === 'number' && first.uv) {
            const handled = assets.cavern.handleCorridorWallScreenClick(
              screenIdx as 0 | 1 | 2,
              first.uv.x,
              first.uv.y,
              {
                onSolve: (idx) => {
                  actionsRef.current.playSound('win');
                  if (idx === 0) {
                    setLibDoor1Open(true);
                    actionsRef.current.awardPoints(80);
                    actionsRef.current.quip('🔓 Porte 01 déverrouillée directement au mur ! (+80 XP)');
                    actionsRef.current.sayPing(
                      'La première porte blindée s’ouvre ! Avance dans ce très long couloir sombre et inquiétant jusqu’à l’écran mural 02.'
                    );
                  } else if (idx === 1) {
                    setLibDoor2Open(true);
                    actionsRef.current.awardPoints(95);
                    actionsRef.current.quip('🔓 Porte 02 Expressway déverrouillée ! (+95 XP)');
                    actionsRef.current.sayPing(
                      'La seconde porte blindée cède ! Une galerie encore plus profonde mène vers l’écran mural 03.'
                    );
                  } else {
                    setLibDoor3Open(true);
                    actionsRef.current.awardPoints(115);
                    actionsRef.current.quip('🌀 Sceau 03 dissous ! Champ de force sombre actif ! (+115 XP)');
                    actionsRef.current.sayPing(
                      'La troisième porte s’ouvre sur un champ de force sombre et tourbillonnant… Avance et traverse-le !'
                    );
                  }
                },
                onWrong: (msg) => {
                  actionsRef.current.playSound('ko');
                  actionsRef.current.quip(msg);
                },
                onHint: (msg) => {
                  actionsRef.current.playSound('ok');
                  actionsRef.current.sayPing(`💡 ${msg}`);
                },
              }
            );
            if (!handled) {
              actionsRef.current.playSound('ok');
            }
            return;
          }
          if (interactKind) triggerInteractionRef.current(interactKind, bookId ?? cameoId ?? robotId);
        }
      }
    };

    const onBlurOrCancel = () => {
      activeLookPointerId = null;
      navRef.current.dragging = false;
      navRef.current.keys.clear();
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (activeLookPointerId === null || e.pointerId === activeLookPointerId) {
        onBlurOrCancel();
      }
    };

    const computeNearestPrompt = (): {
      kind:
        | 'metro_descend'
        | 'metro_board'
        | 'secret_door'
        | 'ancient_door'
        | 'take_torch'
        | 'put_torch'
        | 'knight'
        | 'vault_door'
        | 'secret_chest'
        | 'npc_cameo'
        | 'book_pickup'
        | 'read_held'
        | 'return_book'
        | 'secret_door_1'
        | 'secret_door_1_gate'
        | 'secret_door_2'
        | 'secret_door_3'
        | 'wall_screen'
        | 'dark_force_field'
        | 'cavern_torch_ledge'
        | 'cavern_torch_city'
        | 'ledge_stone'
        | 'ledge_socket'
        | 'drop_ledge_stone'
        | 'closet_clue_plaque'
        | 'parachute_closet'
        | 'cliff_parachute_jump'
        | 'city_return_ledge'
        | 'city_containers_terminal'
        | 'hell_corridor_door'
        | 'hell_chaos_toggle'
        | 'hell_devil_quote'
        | 'city_return_library'
        | 'cavern_robot';
      label: string;
      book?: ProtocolBookDef;
      cameoId?: string;
    } | null => {
      const n = navRef.current;
      const pr = progressRef.current;

      if (pr.metroRiding) return null;

      if (n.inMetro) {
        const dTrain = Math.hypot(n.posX - 25.8, n.posZ - 17.5);
        if (dTrain < 3.8) {
          return { kind: 'metro_board', label: '[E] Monter dans la rame Ligne 1 · Départ vers la Terre' };
        }
      }
      if (!n.inUnderground && !n.inMetro) {
        const dMetro = Math.hypot(n.posX - 9.8, n.posZ - 15.0);
        if (dMetro < 3.2) {
          return { kind: 'metro_descend', label: '[E] Descendre dans la station de Métro Étoile' };
        }
        let nearestCameo: { d: number; id: string; label: string } | null = null;
        for (const npc of assets.cameoNpcs) {
          const d = Math.hypot(n.posX - npc.group.position.x, n.posZ - npc.group.position.z);
          if (d < 3.4 && (!nearestCameo || d < nearestCameo.d)) {
            nearestCameo = { d, id: npc.id, label: npc.label };
          }
        }
        if (nearestCameo) {
          return {
            kind: 'npc_cameo',
            label: `[E] Parler à ${nearestCameo.label}`,
            cameoId: nearestCameo.id,
          };
        }
      }
      if (!pr.secretDoorOpen && !n.inUnderground && !n.inMetro) {
        const d = Math.hypot(n.posX - 2.35, n.posZ - -34.0);
        if (d < 2.15 && Math.abs(n.posZ + 34.0) < 1.75) {
          return { kind: 'secret_door', label: '[E] Pousser la pierre secrète dans le pilier de l’Arc' };
        }
      }
      if (pr.secretDoorOpen && !pr.ancientDoorOpen && n.posX >= 3.2 && n.posX <= 6.2 && Math.abs(n.posZ + 34.0) < 2.2) {
        const dWood = Math.hypot(n.posX - 5.55, n.posZ - -34.0);
        if (dWood < 2.2) {
          return { kind: 'ancient_door', label: '[E] Pousser la très vieille porte en bois' };
        }
      }
      if (pr.secretDoorOpen && !pr.hasTorch && n.posX >= 2.8 && n.posX <= 7.4 && Math.abs(n.posZ + 34.0) < 2.2) {
        const d = Math.hypot(n.posX - 5.28, n.posZ - -33.55);
        if (d < 3.0) {
          return { kind: 'take_torch', label: '[E] Prendre la torche à l’entrée de l’escalier' };
        }
      }
      if (pr.secretDoorOpen && pr.hasTorch && pr.ancientDoorOpen && n.posX >= 3.6 && n.posX <= 7.2 && Math.abs(n.posZ + 34.0) < 2.2) {
        const d = Math.hypot(n.posX - 5.28, n.posZ - -33.55);
        if (d < 2.8) {
          return { kind: 'put_torch', label: '[E] Reposer la torche à l’entrée de l’escalier' };
        }
      }
      if (n.inUnderground && (pr.knightState === 'awaiting' || pr.knightState === 'seated')) {
        const d = Math.hypot(
          n.posX - assets.knightGroup.position.x,
          n.posZ - assets.knightGroup.position.z
        );
        if (d < 5.5) {
          return { kind: 'knight', label: '[E] Parler au chevalier Jean de Toulix' };
        }
      }
      if (n.inUnderground && !pr.vaultUnlocked) {
        const d = Math.hypot(n.posX - 39.2, n.posZ - -34.0);
        if (d < 3.8) {
          return { kind: 'vault_door', label: '[E] Saisir la combinaison de la porte' };
        }
      }
      if (n.inUnderground && n.posX > 25.0 && n.posX <= 36.0 && n.posZ < -41.5 && !pr.hasGlasses) {
        const dChest = Math.hypot(n.posX - 32.8, n.posZ - -47.8);
        if (dChest < 3.6) {
          return {
            kind: 'secret_chest',
            label: pr.chestUnlocked
              ? '[E] Prendre les lunettes 3D dans le coffre'
              : '[E] Déverrouiller le coffre à code de la petite salle',
          };
        }
      }
      if (n.inUnderground && pr.vaultUnlocked && n.posX > 40.2) {
        if (pr.heldBook && ((n.posX <= 42.8 && Math.abs(n.posZ + 34.0) < 2.8) || (n.posZ >= -23.0 && Math.abs(n.posX - 77.0) < 2.6))) {
          return {
            kind: 'return_book',
            label: `[E] Reposer « ${pr.heldBook.title.split(':')[0].trim()} » avant de sortir`,
            book: pr.heldBook,
          };
        }
        if (!pr.libBookPulled && n.posZ >= -23.6 && n.posZ <= -20.5 && Math.abs(n.posX - 77.0) < 1.9) {
          return {
            kind: 'secret_door_1',
            label: '[E] Tirer le livre bordeaux qui dépasse du rayonnage',
          };
        }
        if (pr.libBookPulled && !pr.libDoor1Open && n.posZ >= 12.6 && n.posZ <= 18.2 && n.posX >= 72.8 && n.posX <= 79.0) {
          return {
            kind: 'secret_door_1_gate',
            label: '[E] Viser l’écran mural 01 · Clic direct sur le mur (ToIP Cisco)',
          };
        }
        if (pr.libDoor1Open && !pr.libDoor2Open && n.posZ >= 36.6 && n.posZ <= 42.2 && n.posX >= 72.8 && n.posX <= 79.0) {
          return {
            kind: 'secret_door_2',
            label: '[E] Viser l’écran mural 02 · Clic direct sur le mur (Visioconférence)',
          };
        }
        if (pr.libDoor2Open && !pr.libDoor3Open && n.posZ >= 55.8 && n.posZ <= 61.4 && n.posX >= 72.8 && n.posX <= 79.0) {
          return {
            kind: 'secret_door_3',
            label: '[E] Viser l’écran mural 03 · Clic direct sur le mur (Protocoles)',
          };
        }
        if (pr.libDoor3Open && n.posZ >= 61.5 && n.posZ <= 64.5 && Math.abs(n.posX - 77.0) < 3.0) {
          return {
            kind: 'dark_force_field',
            label: '[E] Traverser le champ de force sombre',
          };
        }
        // Cavern Cliff Ledge & Deep Subterranean City interactions
        if (pr.libDoor3Open && n.posZ >= 64.2 && n.flight === null) {
          if (!pr.inDeepCity) {
            if (!pr.closetUnlocked) {
              let nearSock: { d: number; idx: 0 | 1 | 2; label: string } | null = null;
              for (const sock of assets.cavern.ledgeSockets) {
                const d = Math.hypot(n.posX - sock.x, n.posZ - sock.z);
                if (d < 2.25 && (!nearSock || d < nearSock.d)) {
                  const occ = assets.cavern.ledgeStones.find((s) => s.placedOnSocketIdx === sock.idx);
                  if (pr.carriedStoneIdx !== null) {
                    const cs = assets.cavern.ledgeStones[pr.carriedStoneIdx];
                    nearSock = {
                      d,
                      idx: sock.idx,
                      label: `[E] Poser ${cs.name} (${cs.symbol}) sur le socle ${sock.symbol}`,
                    };
                  } else if (occ) {
                    nearSock = {
                      d,
                      idx: sock.idx,
                      label: `[E] Reprendre ${occ.name} (${occ.symbol}) de ce socle`,
                    };
                  } else {
                    nearSock = {
                      d,
                      idx: sock.idx,
                      label: `[E] Socle ${sock.name} (${sock.symbol}) · Apporte la pierre correspondante`,
                    };
                  }
                }
              }
              if (nearSock) {
                return {
                  kind: 'ledge_socket',
                  label: nearSock.label,
                  cameoId: String(nearSock.idx),
                };
              }

              let nearStone: { d: number; idx: 0 | 1 | 2; label: string } | null = null;
              for (const st of assets.cavern.ledgeStones) {
                if (pr.carriedStoneIdx === st.idx) continue;
                const d = Math.hypot(n.posX - st.x, n.posZ - st.z);
                if (d < 2.25 && (!nearStone || d < nearStone.d)) {
                  nearStone = {
                    d,
                    idx: st.idx,
                    label: `[E] Soulever ${st.name} (${st.symbol})`,
                  };
                }
              }
              if (nearStone) {
                return {
                  kind: 'ledge_stone',
                  label: nearStone.label,
                  cameoId: String(nearStone.idx),
                };
              }
            }

            const dLedgeTorch = Math.hypot(n.posX - 72.0, n.posZ - 67.2);
            if (dLedgeTorch < 2.6 && (pr.hasTorch || pr.torchHolder === 'ledge')) {
              return {
                kind: 'cavern_torch_ledge',
                label: pr.hasTorch
                  ? '[E] Poser la torche sur le socle de la corniche'
                  : '[E] Reprendre la torche sur la corniche',
              };
            }
            const dClue = Math.hypot(n.posX - 82.4, n.posZ - 68.4);
            if (dClue < 2.5) {
              return {
                kind: 'closet_clue_plaque',
                label: '[E] Lire le mécanisme des pierres pour ouvrir le placard',
              };
            }
            const dCloset = Math.hypot(n.posX - 83.45, n.posZ - 71.8);
            if (dCloset < 3.6) {
              return {
                kind: 'parachute_closet',
                label: pr.closetUnlocked
                  ? '[E] Ouvrir le placard secret des parachutes'
                  : '[E] Placard scellé · Déplace les 3 pierres sur leurs socles',
              };
            }
            const dJump = Math.hypot(n.posX - 77.0, n.posZ - 74.65);
            if (dJump < 3.4 && pr.equippedParachute) {
              return {
                kind: 'cliff_parachute_jump',
                label: `[E] S’élancer dans les nuages avec ${pr.equippedParachute.name}`,
              };
            }
          } else {
            // Building 1: Containers Lab (Linux & Windows + Pluton link)
            const dTerm = Math.hypot(n.posX - 49.8, n.posZ - 93.0);
            if (dTerm < 3.8) {
              return {
                kind: 'city_containers_terminal',
                label: '[E] Ouvrir le Labo Conteneurs Linux & Windows (lien Pluton)',
              };
            }
            // Building 3: Return to Paris Underground Library
            const dLibPortal = Math.hypot(n.posX - 59.6, n.posZ - 136.0);
            if (dLibPortal < 3.4) {
              return {
                kind: 'city_return_library',
                label: '[E] Traverser le portail de retour vers la Bibliothèque',
              };
            }
            // Building 2: Iron Port-Locked Door at end of 62m Skeleton Corridor
            if (!pr.hellDoorOpen && n.posX >= 149.2 && n.posX <= 153.4 && Math.abs(n.posZ - 114.0) < 2.5) {
              return {
                kind: 'hell_corridor_door',
                label: '[E] Saisir le code port IT de la Porte des Enfers',
              };
            }
            if (pr.hellDoorOpen && Math.hypot(n.posX - 160.8, n.posZ - 117.4) < 3.0) {
              return {
                kind: 'hell_chaos_toggle',
                label: pr.hellChaosMode
                  ? '[E] Couper le mode Chaos Apocalyptique'
                  : '[E] Déclencher le mode Chaos Apocalyptique !',
              };
            }
            if (pr.hellDoorOpen && n.posX > 158.0 && Math.abs(n.posZ - 114.0) < 4.5) {
              return {
                kind: 'hell_devil_quote',
                label: '[E] Écouter le Diable derrière la baie vitrée',
              };
            }
            const dCityTorch = Math.hypot(n.posX - 73.2, n.posZ - 88.0);
            if (dCityTorch < 3.0 && (pr.hasTorch || pr.torchHolder === 'city')) {
              return {
                kind: 'cavern_torch_city',
                label: pr.hasTorch
                  ? '[E] Déposer la torche sur le socle de la cité'
                  : '[E] Reprendre la torche de la cité',
              };
            }
            const dReturnPad = Math.hypot(n.posX - 82.6, n.posZ - 73.2);
            if (dReturnPad < 3.6) {
              return {
                kind: 'city_return_ledge',
                label: '[E] Remonter vers la corniche de la caverne',
              };
            }
            let nearBot: { d: number; id: string; name: string } | null = null;
            for (const rb of assets.cavern.cavernRobots) {
              const d = Math.hypot(n.posX - rb.group.position.x, n.posZ - rb.group.position.z);
              if (d < 4.2 && (!nearBot || d < nearBot.d)) {
                nearBot = { d, id: rb.id, name: rb.name };
              }
            }
            if (nearBot) {
              return {
                kind: 'cavern_robot',
                label: `[E] Parler à l’ourson ${nearBot.name}`,
                cameoId: nearBot.id,
              };
            }
          }
        }
        let closest: { d: number; book: ProtocolBookDef } | null = null;
        for (const shelf of assets.bookShelves) {
          if (pr.heldBook?.id === shelf.book.id) continue;
          const d = Math.hypot(n.posX - shelf.x, n.posZ - shelf.z);
          if (d < 3.6 && (!closest || d < closest.d)) {
            closest = { d, book: shelf.book };
          }
        }
        if (closest) {
          return {
            kind: 'book_pickup',
            label: `[E] Prendre « ${closest.book.title.split(':')[0].trim()} » dans la main`,
            book: closest.book,
          };
        }
      }
      if (pr.heldBook) {
        return {
          kind: 'read_held',
          label: `[E] Ouvrir & lire « ${pr.heldBook.title.split(':')[0].trim()} » en main`,
          book: pr.heldBook,
        };
      }
      return null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'Escape') {
        setKnightModalOpen(false);
        setVaultModalOpen(false);
        setChestModalOpen(false);
        setPlansModalOpen(false);
        setGlassesPowered(false);
        setClosetModalOpen(false);
        setHellDoorModalOpen(false);
        setContainersLabModalOpen(false);
        setClosetClueModalOpen(false);
        setActiveRobot(null);
        setActiveBook(null);
        return;
      }
      if (bookKeyNavRef.current.isOpen) {
        if (e.code === 'ArrowRight') {
          e.preventDefault();
          bookKeyNavRef.current.turn(1);
        } else if (e.code === 'ArrowLeft') {
          e.preventDefault();
          bookKeyNavRef.current.turn(-1);
        }
        return;
      }
      if (progressRef.current.modalPaused) return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'KeyE') {
        const p = computeNearestPrompt();
        if (p) triggerInteractionRef.current(p.kind, p.book?.id ?? p.cameoId);
        return;
      }
      if (e.code === 'KeyG' && progressRef.current.hasGlasses) {
        const nextWorn = !progressRef.current.glassesWorn;
        setGlassesWorn(nextWorn);
        if (!nextWorn) {
          setGlassesPowered(false);
          setPlansModalOpen(false);
        }
        actionsRef.current.playSound('ok');
        actionsRef.current.sayPing(
          nextWorn
            ? '🕶️ Tu poses les lunettes 3D sur ton visage ! Appuie sur [V] (ou « Allumer les lunettes ») pour afficher le menu.'
            : '🕶️ Tu retires les lunettes 3D.'
        );
        return;
      }
      if (e.code === 'KeyV' && progressRef.current.hasGlasses && progressRef.current.glassesWorn) {
        setGlassesPowered(true);
        setActivePlanId(null);
        setPlansModalOpen(true);
        actionsRef.current.playSound('win');
        return;
      }
      if (e.code === 'KeyL' && progressRef.current.heldBook) {
        triggerInteractionRef.current('read_held');
        return;
      }
      if (e.code === 'KeyR' && progressRef.current.heldBook) {
        setHeldBook(null);
        actionsRef.current.sayPing('Tu reposes le grimoire sur son étagère.');
        return;
      }
      if (e.code === 'KeyR' && progressRef.current.carriedStoneIdx !== null) {
        stoneActionRef.current?.dropCarried();
        return;
      }
      navRef.current.keys.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      navRef.current.keys.delete(e.code);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('blur', onBlurOrCancel);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let frameId = 0;
    const timerRef = { current: 0 };
    let prev = performance.now();
    let elapsed = 0;
    let disposed = false;
    let uiTimer = 0;
    let lastZone = '';
    let lastPromptKey = '';

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      elapsed += dt;

      const n = navRef.current;
      const pr = progressRef.current;

      // 1. Player Movement (or Automated Metro Train Ride into Dark Tunnel)
      let moving = false;
      let trainSpeed = 0;
      if (!pr.modalPaused && n.flight === null) {
        const turnSpeed = 1.85;
        if (n.keys.has('ArrowLeft')) n.yaw += turnSpeed * dt;
        if (n.keys.has('ArrowRight')) n.yaw -= turnSpeed * dt;

        if (!pr.metroRiding) {
          _forward.set(-Math.sin(n.yaw), 0, -Math.cos(n.yaw));
          _right.crossVectors(_forward, _up).normalize();

          let moveF = 0;
          let moveR = 0;
          if (n.keys.has('KeyW') || n.keys.has('KeyZ') || n.keys.has('ArrowUp')) moveF += 1;
          if (n.keys.has('KeyS') || n.keys.has('ArrowDown')) moveF -= 1;
          if (n.keys.has('KeyD')) moveR += 1;
          if (n.keys.has('KeyA') || n.keys.has('KeyQ')) moveR -= 1;

          if (moveF !== 0 || moveR !== 0) {
            moving = true;
            const speed = (n.inUnderground && n.posX < 20.4) || (n.inMetro && n.posX < 18.6) ? 4.4 : 6.4;
            const stepX = (_forward.x * moveF + _right.x * moveR) * speed * dt;
            const stepZ = (_forward.z * moveF + _right.z * moveR) * speed * dt;
            if (canStep(n.posX + stepX, n.posZ)) {
              n.posX += stepX;
            } else if (n.inUnderground && !pr.hasTorch && pr.ancientDoorOpen && n.posX + stepX > 7.2 && !pr.darkWarned) {
              pr.darkWarned = true;
              actionsRef.current.sayPing(
                '⚠️ Obscurité abyssale en bas des marches ! Reviens prendre la torche sur le mur du couloir [E] pour descendre.'
              );
            } else if (n.inUnderground && pr.heldBook && n.posX > 40.0 && n.posX + stepX <= 40.65) {
              if (elapsed - n.lastBookExitWarnAt > 2.4) {
                n.lastBookExitWarnAt = elapsed;
                actionsRef.current.playSound('ko');
                actionsRef.current.quip('📚 Repose le grimoire [R] avant de quitter la bibliothèque !');
                actionsRef.current.sayPing(
                  '🔒 Impossible de sortir de la salle avec un livre en main ! Repose d’abord le grimoire avec [R] ou le bouton « Reposer ».'
                );
              }
            }
            if (canStep(n.posX, n.posZ + stepZ)) {
              n.posZ += stepZ;
            } else if (n.inUnderground && pr.heldBook && n.posZ <= -20.6 && n.posZ + stepZ > -20.6) {
              if (elapsed - n.lastBookExitWarnAt > 2.4) {
                n.lastBookExitWarnAt = elapsed;
                actionsRef.current.playSound('ko');
                actionsRef.current.quip('📚 Repose le grimoire [R] avant de quitter la bibliothèque !');
                actionsRef.current.sayPing(
                  '🔒 Impossible de sortir de la bibliothèque avec un livre en main ! Repose d’abord le grimoire avec [R] ou le bouton « Reposer ».'
                );
              }
            }
            n.stepPhase += dt * 9.5;
          }
        }
      }

      // Transition seamlessly between Champs-Élysées sidewalk and Metro Station Étoile
      if (!n.inUnderground && !n.inMetro && n.posX > 10.6 && Math.abs(n.posZ - 15.0) < 1.25) {
        n.inMetro = true;
      } else if (n.inMetro && !pr.metroRiding && n.posX <= 10.5 && Math.abs(n.posZ - 15.0) < 1.25) {
        n.inMetro = false;
      }

      // Walk through the open train doors inside the Ligne 1 carriage -> Close doors, depart & enter dark tunnel!
      if (n.inMetro && !pr.metroBoarded && n.posX >= 24.0 && n.posX <= 27.6 && n.posZ >= 17.35) {
        triggerInteractionRef.current('metro_board');
      }

      // Animated Metro Train Departure Sequence:
      // 0..1.15s: sliding doors close; 1.15s+: accelerate East into unlit dark tunnel (x > 34);
      // deep in dark tunnel (x >= 74): fade to black, then return to Earth (x >= 88)!
      if (pr.metroRiding) {
        n.metroRideT += dt;
        assets.trainDoorLeft.position.x = THREE.MathUtils.damp(assets.trainDoorLeft.position.x, -0.64, 5.5, dt);
        assets.trainDoorRight.position.x = THREE.MathUtils.damp(assets.trainDoorRight.position.x, 0.64, 5.5, dt);
        n.posZ = THREE.MathUtils.damp(n.posZ, 18.65, 5.2, dt);

        if (n.metroRideT >= 1.15) {
          const accelT = n.metroRideT - 1.15;
          trainSpeed = Math.min(24.0, accelT * 7.2);
          const dx = trainSpeed * dt;
          n.trainOffsetX += dx;
          assets.trainGroup.position.x = 25.8 + n.trainOffsetX;
          n.posX += dx;

          if (!n.metroTunnelPinged && assets.trainGroup.position.x > 36.0) {
            n.metroTunnelPinged = true;
            actionsRef.current.sayPing(
              '🌑 La rame quitte le quai et s’enfonce dans le tunnel obscur non éclairé · Retour vers la Terre...'
            );
          }
          if (!n.metroFadeStarted && assets.trainGroup.position.x >= 74.0) {
            n.metroFadeStarted = true;
            setMetroFadeBlack(true);
          }
          if (!n.metroExitTriggered && assets.trainGroup.position.x >= 88.0) {
            n.metroExitTriggered = true;
            actionsRef.current.playSound('win');
            actionsRef.current.navigatePlanet('earth');
          }
        } else {
          n.posX = THREE.MathUtils.damp(n.posX, 25.8, 4.0, dt);
        }
      }

      // Transition seamlessly between Arc de Triomphe (inside archway) and Poorly-Lit Corridor -> Staircase
      if (!n.inUnderground && !n.inMetro && pr.secretDoorOpen && n.posX > 3.25 && n.posX < 8.5 && Math.abs(n.posZ + 34.0) < 1.2) {
        n.inUnderground = true;
      } else if (n.inUnderground && n.posX <= 3.05 && Math.abs(n.posZ + 34.0) < 1.2) {
        n.inUnderground = false;
      }

      // Auto-close the discreet Arc secret door as soon as the player moves away from the Arc
      if (!n.inUnderground && pr.secretDoorOpen) {
        const distFromArc = Math.hypot(n.posX, n.posZ + 34.0);
        if (n.inMetro || distFromArc > 8.6) {
          pr.secretDoorOpen = false;
          pr.ancientDoorOpen = false;
          setSecretDoorOpen(false);
          setAncientDoorOpen(false);
          actionsRef.current.sayPing(
            'La porte secrète sous l’Arc de Triomphe se referme silencieusement derrière vous...'
          );
        }
      }

      if (n.flight !== null) {
        const fl = n.flight;
        fl.t += dt;
        flightCanopyGroup.visible = true;
        canopyMainMat.color.set(fl.pack.canopyHex);
        canopyAccentMat.color.set(fl.pack.accentHex);

        if (fl.pack.isViable) {
          // Graceful extended multi-second cloud glide (16.5s) from cliff ledge through the clouds down to -232 m
          const dur = 16.5;
          const u = Math.min(1, fl.t / dur);
          const ease = u * u * (3 - 2 * u);
          n.posX = 77.0 + Math.sin(u * Math.PI * 2.2) * 18.0;
          n.posZ = 74.8 + Math.sin(u * Math.PI) * 96.0 + 13.2 * ease;
          n.posY = THREE.MathUtils.lerp(-9.78, DEEP_CITY_Y + 1.72, Math.pow(u, 0.92));

          // Camera looks forward along glide arc and gently turns back toward Arrival Plaza for landing
          const targetYaw =
            u < 0.58
              ? Math.PI + Math.cos(u * Math.PI * 2.2) * 0.28
              : Math.atan2(Math.sin(Math.PI + u * Math.PI), Math.cos(Math.PI + u * Math.PI));
          let dYaw = ((targetYaw - n.yaw + Math.PI) % (Math.PI * 2)) - Math.PI;
          if (dYaw < -Math.PI) dYaw += Math.PI * 2;
          n.yaw += dYaw * Math.min(1, dt * 2.8);
          n.pitch = THREE.MathUtils.damp(n.pitch, -0.22 + u * 0.14, 3.0, dt);
          fl.roll = Math.cos(u * Math.PI * 2.2) * 0.08;
          flightCanopyGroup.rotation.set(-0.08, 0, -fl.roll * 0.6);

          if (u >= 1) {
            n.flight = null;
            fl.roll = 0;
            flightCanopyGroup.visible = false;
            n.posX = 77.0;
            n.posY = DEEP_CITY_Y + 1.72;
            n.posZ = 88.0;
            n.yaw = Math.PI;
            n.pitch = 0.02;
            setFlightTelemetry(null);
            setInDeepCity(true);
            progressRef.current.inDeepCity = true;
            actionsRef.current.playSound('win');
            if (!progressRef.current.visitedDeepCity) {
              progressRef.current.visitedDeepCity = true;
              setVisitedDeepCity(true);
              actionsRef.current.unlockBadge('paris_city_robots', 180);
              actionsRef.current.quip('🧸 Atterrissage en douceur à -232 m chez les Oursons Chocolat & Guimauve ! (+180 XP)');
            }
            actionsRef.current.sayPing(
              '🧸 Atterrissage parfait à -232 m ! Pose ta torche, interroge les 18 oursons en chocolat & guimauve, visite le Labo Conteneurs (Ouest) ou le Portail Bibliothèque !'
            );
          }
        } else {
          // Defective parachute: brief shaky glide (1.9s) then drops steeply through the clouds (5.6s total) & respawns on cliff ledge!
          const dur = 5.6;
          const u = Math.min(1, fl.t / dur);
          const stallDrop = Math.pow(u, 1.65);
          const flutter = u < 0.34 ? Math.sin(u * Math.PI * 6) * 1.4 : 0;
          n.posX = 77.0 + Math.sin(fl.t * 3.8) * (1.4 + u * 4.8);
          n.posZ = 74.8 + Math.min(38.0, fl.t * (9.2 - u * 3.2));
          n.posY = THREE.MathUtils.lerp(-9.78, DEEP_CITY_Y + 2.4, stallDrop) + flutter;
          n.pitch = THREE.MathUtils.damp(n.pitch, u < 0.34 ? -0.26 : -0.62, 4.2, dt);
          fl.roll = Math.sin(fl.t * 14.0) * (u < 0.34 ? 0.08 : 0.18 + u * 0.22);
          flightCanopyGroup.rotation.set(0.32 + Math.sin(fl.t * 12) * 0.22, 0, Math.sin(fl.t * 18) * 0.42);

          if (u >= 1 || n.posY <= DEEP_CITY_Y + 2.45) {
            const crashMsg = fl.pack.crashLine;
            n.flight = null;
            flightCanopyGroup.visible = false;
            n.posX = 77.0;
            n.posY = -11.5 + 1.72;
            n.posZ = 70.5;
            n.yaw = Math.PI;
            n.pitch = -0.08;
            setFlightTelemetry(null);
            setEquippedParachute(null);
            progressRef.current.equippedParachute = null;
            setInDeepCity(false);
            progressRef.current.inDeepCity = false;
            setCrashFlash(true);
            setCrashBanner(crashMsg);
            window.clearTimeout(crashTimerRef.current);
            crashTimerRef.current = window.setTimeout(() => {
              setCrashFlash(false);
            }, 520);
            window.setTimeout(() => {
              setCrashBanner(null);
            }, 5500);
            actionsRef.current.playSound('ko');
            actionsRef.current.quip('💥 Crash à -232 m ! Retour sur la corniche.');
            actionsRef.current.sayPing(crashMsg);
          }
        }
      } else {
        flightCanopyGroup.visible = false;
        const groundY = getParisFloorY(n.posX, n.inUnderground, n.inMetro, pr.inDeepCity);
        const bob = moving
          ? Math.sin(n.stepPhase) * 0.045
          : trainSpeed > 0.5
            ? Math.sin(elapsed * 22) * 0.012
            : Math.sin(elapsed * 1.4) * 0.008;
        n.posY = THREE.MathUtils.damp(n.posY, groundY + 1.72 + bob, 14, dt);
      }

      const chaosTremor = pr.inDeepCity && n.posX > 152.2 && pr.chaosBlend > 0.05 ? pr.chaosBlend : 0;
      const quakeX = chaosTremor * Math.sin(elapsed * 33.0) * 0.032;
      const quakeY = chaosTremor * Math.cos(elapsed * 41.0) * 0.026;
      camera.position.set(n.posX + quakeX, n.posY + quakeY, n.posZ);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = n.yaw;
      camera.rotation.x = n.pitch;
      camera.rotation.z = n.flight ? n.flight.roll : chaosTremor * Math.sin(elapsed * 27.0) * 0.008;

      // Trigger Chevalier Jean de Toulix emerging from the adjacent stone chamber upon entering Crypt Hall
      if (pr.knightState === 'hidden' && n.inUnderground && n.posX > 22.8) {
        setKnightState('entering');
        actionsRef.current.sayPing(
          'Une silhouette s’avance lourdement hors d’une pièce adjacente... C’est le chevalier Jean de Toulix !'
        );
      }

      // 2. Dynamic Lighting, Occlusion, Environment Map & Sky Transition
      const inCorridor = n.inUnderground && n.posX <= 5.95;
      const onStairs = n.inUnderground && n.posX > 5.95 && n.posX <= 20.4;
      const inCrypt = n.inUnderground && n.posX > 20.4 && n.posX <= 40.0;
      const inLibrary = n.inUnderground && n.posX > 40.0 && n.posZ <= -20.1;
      const inSecretCorridor1 = n.inUnderground && n.posX > 70.0 && n.posZ > -20.1 && n.posZ <= 18.0;
      const inSecretCorridor2 = n.inUnderground && n.posX > 70.0 && n.posZ > 18.0 && n.posZ <= 61.2;
      const inForceChamber = n.inUnderground && n.posX > 70.0 && n.posZ > 61.2 && n.posZ < 64.2;
      const inCavern = n.inUnderground && n.posX > 66.0 && n.posZ >= 64.2;
      const inMetroDarkTunnel = n.inMetro && assets.trainGroup.position.x > 34.5;
      const inMetroHall = n.inMetro && n.posX > 14.3;

      if (inCavern && pr.libDoor3Open) {
        if (!pr.passedForceField) {
          pr.passedForceField = true;
          setForceFieldFlash(true);
          window.clearTimeout(forceFieldTimerRef.current);
          forceFieldTimerRef.current = window.setTimeout(() => setForceFieldFlash(false), 480);
          actionsRef.current.playSound('win');
        }
        if (!pr.visitedCavern) {
          pr.visitedCavern = true;
          setVisitedCavern(true);
          actionsRef.current.unlockBadge('paris_cavern', 160);
          actionsRef.current.quip(
            '🌿 Tu traverses le champ de force sombre et découvres une caverne gigantesque ! (+160 XP)'
          );
          actionsRef.current.sayPing(
            '☁️ Tu débouches sur une corniche vertigineuse ! Le plafond est si haut qu’il abrite des nuages, et tout au fond s’étend une cité verdoyante ultra-moderne !'
          );
        }
      } else if (n.posZ < 62.5 && pr.passedForceField) {
        pr.passedForceField = false;
      }

      // Strict group & pier doorway isolation:
      // - Keep Arc outer East pier plug & plaza cobble cover 100% solid outdoors,
      //   but hide them seamlessly when inside the corridor/under the Arc with the wooden door open!
      const insideArcOrCorridor =
        !n.inMetro && n.posX >= -1.5 && n.posX <= 7.5 && Math.abs(n.posZ + 34.0) < 4.5;
      assets.eastDoorPlug.visible = !(pr.ancientDoorOpen && (n.inUnderground || insideArcOrCorridor));
      assets.arcPlazaCoverMesh.visible = !(n.inUnderground || (pr.ancientDoorOpen && insideArcOrCorridor));
      assets.outdoorsGroup.visible = (!n.inUnderground || n.posX < 7.2) && !(n.inMetro && n.posX > 14.3);
      assets.metroStationGroup.visible = !n.inUnderground;
      assets.undergroundGroup.visible =
        n.inUnderground || pr.secretDoorOpen || Math.abs(assets.secretDoorPivot.rotation.y) > 0.02;

      const showCavernLighting = inCavern || inForceChamber;
      const insideHellBuilding = pr.inDeepCity && n.posX > 91.22 && Math.abs(n.posZ - 114.0) < 5.5;
      const inSkeletonCorridor = insideHellBuilding;
      const inHellBayNow = insideHellBuilding && (pr.hellDoorOpen || n.posX > 152.2);
      const inCursedDarkHall = insideHellBuilding && n.posX <= 153.1;
      const inContainersLab = pr.inDeepCity && n.posX < 62.6 && n.posZ >= 84.0 && n.posZ <= 102.5;
      assets.cavern.b2DoorBlind.visible = !insideHellBuilding;
      assets.cavern.b2RearGroup.visible = insideHellBuilding;
      assets.cavern.hellGroup.visible = inHellBayNow;
      assets.cavern.cavernLightRig.cavernLights.forEach((l) => {
        l.visible = showCavernLighting && !inSkeletonCorridor;
      });
      assets.cavern.cavernLightRig.hellCorridorLights.forEach((l) => {
        l.visible = false;
      });
      assets.cavern.cavernLightRig.hellPanoramaLights.forEach((l) => {
        l.visible = showCavernLighting && inHellBayNow;
      });
      const showSecretCorridorLights = n.inUnderground && n.posZ > -22.0 && n.posZ < 64.5;
      assets.cavern.cavernLightRig.corridorLights.forEach((l) => {
        l.visible = showSecretCorridorLights;
      });

      // Gently drift volumetric Parisian clouds across the overcast sky
      assets.cloudGroup.rotation.y += dt * 0.0045;

      // Dim oppressive atmosphere in corridor & pitch blackness down the stairs (no bright sky IBL bounce)
      const pitchDarkNoTorch = onStairs && !pr.hasTorch;
      scene.environment =
        inCorridor || onStairs || inMetroDarkTunnel || inSecretCorridor1 || inSecretCorridor2 || inSkeletonCorridor
          ? null
          : envTex;

      if (inCursedDarkHall) {
        _workSky.setHex(0x000000);
        hemi.color.setHex(0x000000);
        hemi.groundColor.setHex(0x000000);
        hemi.intensity = 0;
        sunLight.intensity = 0;
        fog.density = 0.095;
        (scene.background as THREE.Color).setHex(0x000000);
        fog.color.setHex(0x000000);
      } else if (inSkeletonCorridor) {
        _workSky.setHex(0x140406);
        hemi.color.setHex(0xef4444);
        hemi.groundColor.setHex(0x160406);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.14, 6, dt);
        sunLight.intensity = 0;
        fog.density = THREE.MathUtils.damp(fog.density, 0.005, 8, dt);
      } else if (inCavern) {
        _workSky.copy(_skyCavern);
        hemi.color.setHex(0x99f6e4);
        hemi.groundColor.setHex(0x0b2b20);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.96, 5, dt);
        sunLight.intensity = THREE.MathUtils.damp(sunLight.intensity, 0.0, 5, dt);
        fog.density = THREE.MathUtils.damp(fog.density, pr.inDeepCity ? 0.0028 : 0.0024, 5, dt);
      } else if (inForceChamber) {
        _workSky.setHex(0x0b0518);
        hemi.color.setHex(0x7c3aed);
        hemi.groundColor.setHex(0x04020a);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.14, 6, dt);
        sunLight.intensity = 0;
        fog.density = THREE.MathUtils.damp(fog.density, 0.032, 6, dt);
      } else if (inSecretCorridor1 || inSecretCorridor2) {
        _workSky.copy(_skyCorridor);
        hemi.color.setHex(0x1e293b);
        hemi.groundColor.setHex(0x010204);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, inSecretCorridor1 ? 0.008 : 0.018, 6, dt);
        sunLight.intensity = 0;
        fog.density = THREE.MathUtils.damp(fog.density, inSecretCorridor1 ? 0.135 : 0.078, 6, dt);
      } else if (inLibrary) {
        _workSky.copy(_skyLib);
        hemi.color.setHex(0xc4b5fd);
        hemi.groundColor.setHex(0x27201a);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.42, 4, dt);
        sunLight.intensity = THREE.MathUtils.damp(sunLight.intensity, 0.05, 4, dt);
        fog.density = THREE.MathUtils.damp(fog.density, 0.016, 4, dt);
      } else if (inCrypt) {
        _workSky.copy(_skyCrypt);
        hemi.color.setHex(0x64748b);
        hemi.groundColor.setHex(0x090a0f);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.06, 5, dt);
        sunLight.intensity = THREE.MathUtils.damp(sunLight.intensity, 0.0, 5, dt);
        fog.density = THREE.MathUtils.damp(fog.density, 0.052, 5, dt);
      } else if (pitchDarkNoTorch) {
        _workSky.copy(_skyDark);
        hemi.color.setHex(0x475569);
        hemi.groundColor.setHex(0x05070c);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.04, 8, dt);
        sunLight.intensity = 0;
        fog.density = THREE.MathUtils.damp(fog.density, 0.22, 8, dt);
      } else if (onStairs) {
        _workSky.copy(_skyTorchStair);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.0, 9, dt);
        sunLight.intensity = THREE.MathUtils.damp(sunLight.intensity, 0.0, 9, dt);
        fog.density = THREE.MathUtils.damp(fog.density, 0.16, 7, dt);
      } else if (inCorridor) {
        _workSky.copy(_skyDark);
        hemi.color.setHex(0x64748b);
        hemi.groundColor.setHex(0x090a0f);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.08, 7, dt);
        sunLight.intensity = THREE.MathUtils.damp(sunLight.intensity, 0.0, 8, dt);
        fog.density = THREE.MathUtils.damp(fog.density, 0.045, 7, dt);
      } else if (inMetroDarkTunnel) {
        _workSky.copy(_skyDark);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.03, 5, dt);
        sunLight.intensity = 0;
        fog.density = THREE.MathUtils.damp(fog.density, 0.022, 4, dt);
      } else if (inMetroHall) {
        _workSky.copy(_skyMetro);
        hemi.color.setHex(0xe2e8f0);
        hemi.groundColor.setHex(0x1e293b);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 0.65, 5, dt);
        sunLight.intensity = THREE.MathUtils.damp(sunLight.intensity, 0.0, 6, dt);
        fog.density = THREE.MathUtils.damp(fog.density, 0.008, 5, dt);
      } else {
        _workSky.copy(_skyOut);
        hemi.color.setHex(0xe2e8f0);
        hemi.groundColor.setHex(0x8a7d6b);
        hemi.intensity = THREE.MathUtils.damp(hemi.intensity, 1.32, 4, dt);
        sunLight.intensity = THREE.MathUtils.damp(sunLight.intensity, 1.72, 4, dt);
        fog.density = THREE.MathUtils.damp(fog.density, 0.0085, 4, dt);
      }
      (scene.background as THREE.Color).lerp(_workSky, Math.min(1, dt * 8));
      fog.color.copy(scene.background as THREE.Color);

      if (!n.stairWhispered && n.inUnderground && pr.hasTorch && n.posX > 12.5) {
        n.stairWhispered = true;
        actionsRef.current.sayPing(
          '🕯️ L’air devient glacial... Des chaînes grincent dans l’ombre et des souffles anciens résonnent sous les voûtes de l’Arc.'
        );
      }

      // 3. Doors, Secret Stone Trigger, Organic Flames, Eyes, Realistic Knight & Library Animations
      assets.secretStoneMesh.position.x = THREE.MathUtils.damp(
        assets.secretStoneMesh.position.x,
        pr.secretDoorOpen ? 3.015 : 2.99,
        9.0,
        dt
      );
      assets.secretDoorPivot.rotation.y = THREE.MathUtils.damp(
        assets.secretDoorPivot.rotation.y,
        pr.secretDoorOpen ? -Math.PI * 0.48 : 0,
        5.5,
        dt
      );
      assets.ancientDoorLeftPivot.rotation.y = THREE.MathUtils.damp(
        assets.ancientDoorLeftPivot.rotation.y,
        pr.ancientDoorOpen ? Math.PI * 0.48 : 0,
        4.2,
        dt
      );
      assets.ancientDoorPivot.rotation.y = THREE.MathUtils.damp(
        assets.ancientDoorPivot.rotation.y,
        pr.ancientDoorOpen ? -Math.PI * 0.48 : 0,
        4.2,
        dt
      );

      assets.vaultLeftPivot.rotation.y = THREE.MathUtils.damp(
        assets.vaultLeftPivot.rotation.y,
        pr.vaultUnlocked ? Math.PI * 0.56 : 0,
        3.8,
        dt
      );
      assets.vaultRightPivot.rotation.y = THREE.MathUtils.damp(
        assets.vaultRightPivot.rotation.y,
        pr.vaultUnlocked ? -Math.PI * 0.56 : 0,
        3.8,
        dt
      );

      // Secret Library Bookcase Door (triggered via pulled burgundy clue book -> swings cleanly North into Library),
      // Corridor Gates 1, 2 & 3 (unlocked directly on the 3D Wall Screens!), Dark Force Field & Hell Door
      assets.libClueBookPivot.rotation.x = THREE.MathUtils.damp(
        assets.libClueBookPivot.rotation.x,
        pr.libBookPulled ? -0.46 : -0.13,
        6.5,
        dt
      );
      assets.libSecretDoorPivot.rotation.y = THREE.MathUtils.damp(
        assets.libSecretDoorPivot.rotation.y,
        pr.libBookPulled ? Math.PI * 0.56 : 0,
        4.0,
        dt
      );

      assets.cavern.corridor1DoorLeftPivot.rotation.y = THREE.MathUtils.damp(
        assets.cavern.corridor1DoorLeftPivot.rotation.y,
        pr.libDoor1Open ? Math.PI * 0.52 : 0,
        3.8,
        dt
      );
      assets.cavern.corridor1DoorRightPivot.rotation.y = THREE.MathUtils.damp(
        assets.cavern.corridor1DoorRightPivot.rotation.y,
        pr.libDoor1Open ? -Math.PI * 0.52 : 0,
        3.8,
        dt
      );

      assets.cavern.corridor2DoorLeftPivot.rotation.y = THREE.MathUtils.damp(
        assets.cavern.corridor2DoorLeftPivot.rotation.y,
        pr.libDoor2Open ? Math.PI * 0.52 : 0,
        3.8,
        dt
      );
      assets.cavern.corridor2DoorRightPivot.rotation.y = THREE.MathUtils.damp(
        assets.cavern.corridor2DoorRightPivot.rotation.y,
        pr.libDoor2Open ? -Math.PI * 0.52 : 0,
        3.8,
        dt
      );
      assets.cavern.door2NodeLeds.forEach((led) => {
        (led.material as THREE.MeshBasicMaterial).color.setHex(pr.libDoor2Open ? 0x22d3ee : 0xf59e0b);
      });

      assets.cavern.corridor3DoorLeftPivot.rotation.y = THREE.MathUtils.damp(
        assets.cavern.corridor3DoorLeftPivot.rotation.y,
        pr.libDoor3Open ? Math.PI * 0.52 : 0,
        3.8,
        dt
      );
      assets.cavern.corridor3DoorRightPivot.rotation.y = THREE.MathUtils.damp(
        assets.cavern.corridor3DoorRightPivot.rotation.y,
        pr.libDoor3Open ? -Math.PI * 0.52 : 0,
        3.8,
        dt
      );
      assets.cavern.door3ConduitBeams.forEach((beam) => {
        const bMat = beam.material as THREE.MeshBasicMaterial;
        bMat.color.setHex(pr.libDoor3Open ? 0x22d3ee : 0x9333ea);
        bMat.opacity = pr.libDoor3Open ? 0.92 : 0.45 + Math.sin(elapsed * 3.5) * 0.15;
      });

      assets.cavern.forceFieldGroup.visible = pr.libDoor3Open;
      if (pr.libDoor3Open) {
        assets.cavern.forceFieldMat.uniforms.uTime.value = elapsed;
        assets.cavern.forceFieldMat.uniforms.uProximity.value = THREE.MathUtils.clamp(
          1 - Math.abs(n.posZ - 63.8) / 6.0,
          0,
          1
        );
        assets.cavern.forceFieldParticles.rotation.z += dt * 0.35;
      }

      if (showSecretCorridorLights) {
        assets.cavern.updateCorridorWallScreen(0, pr.libDoor1Open);
        assets.cavern.updateCorridorWallScreen(1, pr.libDoor2Open);
        assets.cavern.updateCorridorWallScreen(2, pr.libDoor3Open);
        assets.cavern.corridorMistPoints.position.x = Math.sin(elapsed * 0.24) * 0.25;
        assets.cavern.corridorChains.forEach((ch, i) => {
          ch.rotation.z = Math.sin(elapsed * 1.1 + i * 1.3) * 0.055;
        });
        assets.cavern.corridorEyes.forEach((ep) => {
          const blink = Math.sin(elapsed * 1.9 + ep.phase) > 0.96 ? 1.0 : 0.05;
          ep.leftLid.scale.y = blink;
          ep.rightLid.scale.y = blink;
        });
        assets.cavern.cavernLightRig.corridorLights.forEach((cl, i) => {
          cl.intensity = (inSecretCorridor1 ? 0.62 : 1.05) + Math.sin(elapsed * 9.0 + i * 2.1) * 0.24;
        });
      }

      if (showCavernLighting) {
        assets.cavern.cavernCloudLayers.forEach((layer, idx) => {
          layer.position.x = Math.sin(elapsed * 0.045 + idx * 1.7) * 9.5;
          layer.position.z = Math.cos(elapsed * 0.035 + idx * 1.2) * 5.0;
        });
        assets.cavern.cavernWaterfalls.forEach((wf) => {
          wf.mat.uniforms.uTime.value = elapsed;
        });
        assets.cavern.cavernShuttles.forEach((sh) => {
          const ang = elapsed * sh.speed + sh.phase;
          const x = sh.centerX + Math.cos(ang) * sh.rx;
          const z = sh.centerZ + Math.sin(ang) * sh.rz;
          const vx = -Math.sin(ang) * sh.rx * sh.speed;
          const vz = Math.cos(ang) * sh.rz * sh.speed;
          sh.group.position.set(x, sh.baseY + Math.sin(elapsed * 1.4 + sh.phase) * 1.2, z);
          sh.group.rotation.y = Math.atan2(vx, vz);
        });

        // 3 Runic Stones & Target Sockets animation on Cliff Ledge
        _forward.set(-Math.sin(n.yaw), 0, -Math.cos(n.yaw));
        _right.crossVectors(_forward, _up).normalize();
        assets.cavern.ledgeStones.forEach((st) => {
          const isCarried = pr.carriedStoneIdx === st.idx;
          if (isCarried) {
            const hx = n.posX + _forward.x * 1.45 - _right.x * 0.48;
            const hy = n.posY - 0.38 + Math.sin(elapsed * 3.6) * 0.045;
            const hz = n.posZ + _forward.z * 1.45 - _right.z * 0.48;
            st.x = THREE.MathUtils.damp(st.x, hx, 14, dt);
            st.y = THREE.MathUtils.damp(st.y, hy, 14, dt);
            st.z = THREE.MathUtils.damp(st.z, hz, 14, dt);
            st.group.rotation.y += dt * 1.5;
            st.runeMat.emissiveIntensity = 1.05;
            st.haloMesh.visible = true;
            st.haloMesh.scale.setScalar(1.06 + Math.sin(elapsed * 5.0) * 0.06);
          } else {
            st.x = THREE.MathUtils.damp(st.x, st.targetX, 8.5, dt);
            st.y = THREE.MathUtils.damp(st.y, st.targetY, 8.5, dt);
            st.z = THREE.MathUtils.damp(st.z, st.targetZ, 8.5, dt);
            st.group.rotation.y = THREE.MathUtils.damp(st.group.rotation.y, 0, 7, dt);
            const matchedSock =
              st.placedOnSocketIdx !== null &&
              assets.cavern.ledgeSockets[st.placedOnSocketIdx]?.expectedStoneId === st.id;
            st.runeMat.emissiveIntensity = matchedSock
              ? 1.15 + Math.sin(elapsed * 4.5 + st.idx) * 0.18
              : st.placedOnSocketIdx !== null
                ? 0.18
                : 0.05;
            st.haloMesh.visible = matchedSock;
            st.haloMesh.scale.setScalar(matchedSock ? 1.08 : 1.0);
          }
          st.group.position.set(st.x, st.y, st.z);
        });

        assets.cavern.ledgeSockets.forEach((sock) => {
          const occ = assets.cavern.ledgeStones.find((s) => s.placedOnSocketIdx === sock.idx);
          if (occ && occ.id === sock.expectedStoneId) {
            sock.ringMat.color.setHex(sock.colorHex);
            sock.ringMat.opacity = 0.86;
            sock.conduitMat.opacity = 0.82;
          } else if (occ) {
            sock.ringMat.color.setHex(0xef4444);
            sock.ringMat.opacity = 0.38 + Math.sin(elapsed * 8.0) * 0.22;
            sock.conduitMat.opacity = 0.08;
          } else {
            sock.ringMat.color.setHex(sock.colorHex);
            sock.ringMat.opacity =
              pr.carriedStoneIdx !== null ? 0.32 + Math.sin(elapsed * 5.0) * 0.14 : 0.12;
            sock.conduitMat.opacity = 0.045;
          }
        });

        // Stone-aligned Secret Parachute Closet reveal, Cliff Jump Rim Beacon & Torch Pedestals
        const closetOpen = pr.closetUnlocked;
        assets.cavern.closetRockCover.position.y = THREE.MathUtils.damp(
          assets.cavern.closetRockCover.position.y,
          closetOpen ? -4.2 : 0,
          4.5,
          dt
        );
        assets.cavern.closetRockCover.visible = assets.cavern.closetRockCover.position.y > -3.95;
        assets.cavern.closetLeftDoorPivot.rotation.y = THREE.MathUtils.damp(
          assets.cavern.closetLeftDoorPivot.rotation.y,
          closetOpen ? -Math.PI * 0.62 : 0,
          4.2,
          dt
        );
        assets.cavern.closetRightDoorPivot.rotation.y = THREE.MathUtils.damp(
          assets.cavern.closetRightDoorPivot.rotation.y,
          closetOpen ? Math.PI * 0.62 : 0,
          4.2,
          dt
        );
        assets.cavern.closetInteriorLight.visible = closetOpen;
        assets.cavern.closetLedMat.color.setHex(closetOpen ? 0x22d3ee : 0x334155);
        PARACHUTE_PACKS.forEach((pack) => {
          const m = assets.cavern.closetPackMeshes[pack.id];
          if (m) m.visible = pr.equippedParachute?.id !== pack.id;
        });
        if (closetOpen && !pr.closetRevealedNotified && inCavern) {
          pr.closetRevealedNotified = true;
          actionsRef.current.sayPing(
            '🪂 Les 3 pierres runiques sont alignées ! Le rocher de la corniche glisse et dévoile le placard secret aux 4 parachutes !'
          );
        }

        const showCliffJump = Boolean(pr.equippedParachute) && !pr.inDeepCity && n.flight === null;
        assets.cavern.cliffJumpGroup.visible = showCliffJump;
        if (showCliffJump) {
          assets.cavern.cliffJumpRingMat.opacity = 0.55 + Math.sin(elapsed * 5.0) * 0.3;
        }

        const ledgeLit = pr.torchHolder === 'ledge';
        assets.cavern.ledgeTorchPedestal.flameGroup.visible = ledgeLit;
        assets.cavern.ledgeTorchPedestal.light.visible = ledgeLit;
        if (ledgeLit) {
          assets.cavern.ledgeTorchPedestal.light.intensity = 4.2 + Math.sin(elapsed * 14) * 0.6;
        }
        const cityLit = pr.torchHolder === 'city';
        assets.cavern.cityTorchPedestal.flameGroup.visible = cityLit;
        assets.cavern.cityTorchPedestal.light.visible = cityLit;
        if (cityLit) {
          assets.cavern.cityTorchPedestal.light.intensity = 4.5 + Math.sin(elapsed * 14) * 0.6;
        }

        // 18 Animated Chocolate & Marshmallow Teddy Bears in the Deep Subterranean City
        assets.cavern.cavernRobots.forEach((rb) => {
          if (rb.stationary) {
            rb.head.rotation.y = Math.sin(elapsed * 1.2 + rb.phase) * 0.35;
            rb.rightArm.rotation.x = -0.35 + Math.sin(elapsed * 2.1 + rb.phase) * 0.14;
            rb.leftArm.rotation.x = Math.sin(elapsed * 1.4 + rb.phase) * 0.08;
          } else {
            const ang = elapsed * rb.speed + rb.phase;
            const x = rb.centerX + Math.cos(ang) * rb.rx;
            const z = rb.centerZ + Math.sin(ang) * rb.rz;
            const vx = -Math.sin(ang) * rb.rx * rb.speed;
            const vz = Math.cos(ang) * rb.rz * rb.speed;
            rb.group.position.set(x, DEEP_CITY_Y + Math.abs(Math.sin(elapsed * 6.4 + rb.phase)) * 0.05, z);
            rb.group.rotation.y = Math.atan2(vx, vz);
            const stride = Math.sin(elapsed * 6.4 + rb.phase);
            rb.leftLeg.rotation.x = stride * 0.42;
            rb.rightLeg.rotation.x = -stride * 0.42;
            rb.leftArm.rotation.x = -stride * 0.32;
            rb.rightArm.rotation.x = stride * 0.32;
            rb.head.rotation.y = Math.sin(elapsed * 1.6 + rb.phase) * 0.18;
          }
        });

        // Skeleton Corridor Door, Crimson Sconces & Hell Panorama Animations (Devil + Demonic Teddy Bears + Fire!)
        assets.cavern.hellDoorLeftPivot.rotation.y = THREE.MathUtils.damp(
          assets.cavern.hellDoorLeftPivot.rotation.y,
          pr.hellDoorOpen ? Math.PI * 0.55 : 0,
          4.0,
          dt
        );
        assets.cavern.hellDoorRightPivot.rotation.y = THREE.MathUtils.damp(
          assets.cavern.hellDoorRightPivot.rotation.y,
          pr.hellDoorOpen ? -Math.PI * 0.55 : 0,
          4.0,
          dt
        );

        if (pr.inDeepCity && assets.cavern.hellGroup.visible) {
          pr.chaosBlend = THREE.MathUtils.damp(pr.chaosBlend, pr.hellChaosMode ? 1 : 0, 3.2, dt);
          const ch = pr.chaosBlend;
          assets.cavern.devilSpeechBubble.position.y = DEEP_CITY_Y + 6.45 + Math.sin(elapsed * 2.1) * 0.12;
          if (n.posX > 153.5 && !pr.devilQuoteShown) {
            pr.devilQuoteShown = true;
            window.clearTimeout(cameoSpeechTimerRef.current);
            setCameoSpeech(CAMEO_QUIPS.devil);
            cameoSpeechTimerRef.current = window.setTimeout(() => setCameoSpeech(null), 7000);
            actionsRef.current.sayPing(
              '👹 Le Diable : « hum que c\'est bon les oursons a la guimauve grillés. je vais tous les bouffer !! »'
            );
          }

          assets.cavern.hellChaosLever.rotation.z = THREE.MathUtils.damp(
            assets.cavern.hellChaosLever.rotation.z,
            pr.hellChaosMode ? -0.52 : 0.45,
            8,
            dt
          );
          assets.cavern.hellChaosSwitchMat.color.setHex(pr.hellChaosMode ? 0xef4444 : 0xf97316);
          assets.cavern.hellChaosSwitchLight.intensity = pr.hellChaosMode
            ? 4.2 + Math.sin(elapsed * 18) * 1.4
            : 2.0;

          assets.cavern.cavernLightRig.hellCorridorLights.forEach((hl, i) => {
            hl.intensity = 1.05 + Math.sin(elapsed * 11.5 + i * 2.1) * 0.45 + ch * 0.7;
          });
          assets.cavern.cavernLightRig.hellCorridorFlames.forEach((fl, i) => {
            const sc = 0.85 + Math.sin(elapsed * 14 + i * 1.7) * 0.25;
            fl.scale.set(sc, sc * 1.2, sc);
          });
          assets.cavern.hellFlameMat.uniforms.uTime.value = elapsed;
          assets.cavern.hellFlameMat.uniforms.uChaos.value = ch;
          assets.cavern.hellLavaMat.uniforms.uTime.value = elapsed;
          assets.cavern.hellLavaMat.uniforms.uChaos.value = ch;
          assets.cavern.hellGeyserMat.uniforms.uTime.value = elapsed;
          assets.cavern.hellGeyserMat.uniforms.uChaos.value = ch;
          assets.cavern.hellCaveDomeMat.emissiveIntensity = 0.42 + ch * 0.95;
          assets.cavern.hellStormCloudGroup.rotation.y += dt * (0.04 + ch * 0.16);

          const lightningPulse =
            ch > 0.1 && Math.sin(elapsed * 21.7) * Math.cos(elapsed * 13.3) > 0.66 ? 320 * ch : 0;
          assets.cavern.hellLightningLight.intensity = lightningPulse;

          assets.cavern.hellChaosBolts.forEach((b) => {
            const flash =
              ch > 0.1 && Math.sin(elapsed * 19.3 + b.phase * 3.1) * Math.cos(elapsed * 11.7 + b.phase) > 0.62;
            b.line.visible = flash;
          });

          assets.cavern.hellChaosMeteors.forEach((m) => {
            m.mesh.visible = ch > 0.08;
            if (m.mesh.visible) {
              const frac = (elapsed * m.speed + m.phase) % 1;
              m.mesh.position.set(
                m.startX + m.dirX * frac,
                m.startY - frac * 46.0,
                m.startZ + m.dirZ * frac
              );
              const s = 0.7 + ch * 0.55;
              m.mesh.scale.set(s, s, s);
            }
          });

          assets.cavern.hellChaosGeysers.forEach((g) => {
            g.mesh.visible = ch > 0.05;
            if (g.mesh.visible) {
              const burst = Math.max(0.24, 0.62 + Math.sin(elapsed * 8.6 + g.phase) * 0.58);
              g.mesh.scale.set(1 + ch * 0.55, g.baseScaleY * burst * (0.4 + ch * 0.85), 1 + ch * 0.55);
            }
          });
          assets.cavern.hellChaosBoulders.forEach((b) => {
            b.mesh.visible = ch > 0.05;
            if (b.mesh.visible) {
              b.mesh.position.set(
                b.baseX + Math.sin(elapsed * 2.1 + b.phase) * 1.6 * ch,
                b.baseY + Math.sin(elapsed * 3.4 + b.phase) * 1.9 * ch,
                b.baseZ + Math.cos(elapsed * 2.4 + b.phase) * 1.7 * ch
              );
              b.mesh.rotation.x += dt * (0.9 + (b.phase % 1) * 0.8) * ch;
              b.mesh.rotation.y += dt * 1.1 * ch;
            }
          });
          assets.cavern.hellChaosAshPoints.visible = ch > 0.05;
          if (assets.cavern.hellChaosAshPoints.visible) {
            const ashPos = assets.cavern.hellChaosAshPoints.geometry.attributes.position as THREE.BufferAttribute;
            for (let i = 0; i < ashPos.count; i++) {
              let py = ashPos.getY(i) + dt * (5.2 + (i % 5) * 1.25) * ch;
              let pz = ashPos.getZ(i) + Math.sin(elapsed * 6.0 + i) * dt * 3.2 * ch;
              if (py > DEEP_CITY_Y + 27.0) py = DEEP_CITY_Y - 1.2;
              if (pz < 82) pz = 146;
              if (pz > 146) pz = 82;
              ashPos.setY(i, py);
              ashPos.setZ(i, pz);
            }
            ashPos.needsUpdate = true;
          }

          const emberPos = assets.cavern.hellEmberPoints.geometry.attributes.position as THREE.BufferAttribute;
          const emberSpeed = 1 + ch * 2.3;
          for (let i = 0; i < emberPos.count; i++) {
            let py = emberPos.getY(i) + dt * (2.0 + (i % 5) * 0.5) * emberSpeed;
            if (py > DEEP_CITY_Y + 23.0) py = DEEP_CITY_Y - 1.2;
            emberPos.setY(i, py);
          }
          emberPos.needsUpdate = true;

          const dv = assets.cavern.hellDevil;
          const flapFreq = 3.2 + ch * 5.2;
          dv.leftWing.rotation.y = Math.sin(elapsed * flapFreq) * (0.34 + ch * 0.24);
          dv.rightWing.rotation.y = -Math.sin(elapsed * flapFreq) * (0.34 + ch * 0.24);
          dv.rightArm.rotation.x = -0.58 + Math.sin(elapsed * (2.8 + ch * 3.5)) * (0.28 + ch * 0.22);
          dv.leftArm.rotation.x = -0.35 + Math.cos(elapsed * (2.2 + ch * 3.0)) * (0.22 + ch * 0.2);
          dv.head.rotation.y = Math.sin(elapsed * (1.4 + ch * 1.8)) * (0.26 + ch * 0.14);
          dv.head.rotation.x = 0.08 + Math.sin(elapsed * 2.6) * 0.09 - ch * 0.12;
          dv.jaw.rotation.x = 0.08 + Math.max(0, Math.sin(elapsed * (3.0 + ch * 5.5))) * (0.24 + ch * 0.28);
          dv.tail.rotation.y = Math.sin(elapsed * (4.2 + ch * 4.5)) * (0.42 + ch * 0.2);

          assets.cavern.hellDemonBears.forEach((db) => {
            const hop = Math.abs(Math.sin(elapsed * (5.2 + ch * 4.8) + db.phase)) * (0.28 + ch * 0.42);
            db.group.position.set(db.baseX, db.baseY + hop, db.baseZ);
            db.leftArm.rotation.x = -0.7 + Math.sin(elapsed * (7.0 + ch * 5.0) + db.phase) * 0.55;
            db.rightArm.rotation.x = -0.7 - Math.sin(elapsed * (7.0 + ch * 5.0) + db.phase) * 0.55;
            db.leftLeg.rotation.x = Math.sin(elapsed * (5.2 + ch * 4.8) + db.phase) * 0.48;
            db.rightLeg.rotation.x = -Math.sin(elapsed * (5.2 + ch * 4.8) + db.phase) * 0.48;
          });
        }
      }

      assets.chestPadlockGroup.visible = !pr.chestUnlocked;
      assets.chestGlassesGroup.visible = !pr.hasGlasses;
      assets.chestLidPivot.rotation.x = THREE.MathUtils.damp(
        assets.chestLidPivot.rotation.x,
        pr.chestUnlocked ? -Math.PI * 0.58 : 0,
        5.5,
        dt
      );

      // Animate Parisian pedestrians strolling along sidewalks & cross-streets + tree canopy breeze + morning mist + Yoda / Straw Hat Crew idle life
      if (assets.outdoorsGroup.visible) {
        assets.outdoorMistPoints.rotation.y += dt * 0.006;
        assets.outdoorMistPoints.position.x = Math.sin(elapsed * 0.14) * 1.8;
        for (let i = 0; i < assets.treeCanopies.length; i++) {
          const tc = assets.treeCanopies[i];
          tc.group.rotation.z =
            Math.sin(elapsed * 0.92 + tc.phase) * 0.014 + Math.sin(elapsed * 2.1 + tc.phase * 1.7) * 0.005;
          tc.group.rotation.x =
            Math.cos(elapsed * 0.74 + tc.phase * 0.85) * 0.011 + Math.cos(elapsed * 1.85 + tc.phase) * 0.004;
        }
        for (let i = 0; i < assets.pedestrians.length; i++) {
          const p = assets.pedestrians[i];
          if (p.mode === 'idle') {
            p.torso.position.y = 0.86 + Math.sin(elapsed * 1.75 + p.phase) * 0.006;
            p.torso.rotation.y = Math.sin(elapsed * 0.75 + p.phase) * 0.13;
            p.headGroup.rotation.y = Math.sin(elapsed * 0.62 + p.phase * 1.2) * 0.16;
            p.headGroup.rotation.x = Math.sin(elapsed * 1.18 + p.phase) * 0.055;
            p.leftArm.rotation.x = -0.14 + Math.sin(elapsed * 1.35 + p.phase) * 0.06;
            p.leftElbow.rotation.x = -0.34 - Math.sin(elapsed * 1.35 + p.phase) * 0.08;
            p.rightArm.rotation.x = -0.22 + Math.cos(elapsed * 1.1 + p.phase) * 0.09;
            p.rightElbow.rotation.x = -0.46 + Math.cos(elapsed * 1.1 + p.phase) * 0.11;
            p.leftKnee.rotation.x = 0.05;
            p.rightKnee.rotation.x = 0.04;
            continue;
          }
          const t = elapsed * p.speed + p.phase;
          const pingPong = Math.sin((t / Math.max(1, p.range)) * Math.PI * 0.5);
          const velSign = Math.cos((t / Math.max(1, p.range)) * Math.PI * 0.5) >= 0 ? 1 : -1;
          if (p.mode === 'walk_z') {
            p.group.position.z = p.baseZ + pingPong * p.range;
            p.group.rotation.y = velSign > 0 ? 0 : Math.PI;
          } else {
            p.group.position.x = p.baseX + pingPong * p.range;
            p.group.rotation.y = velSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
          }
          const gait = elapsed * p.speed * 4.5 + p.phase;
          const stride = Math.sin(gait);
          const swingCos = Math.cos(gait);
          p.torso.position.y = 0.86 + Math.abs(swingCos) * 0.016;
          p.leftLeg.rotation.x = stride * 0.4;
          p.leftKnee.rotation.x = Math.max(0.06, -swingCos * 0.56);
          p.rightLeg.rotation.x = -stride * 0.4;
          p.rightKnee.rotation.x = Math.max(0.06, swingCos * 0.56);
          p.leftArm.rotation.x = -stride * 0.32;
          p.leftElbow.rotation.x = -0.28 - Math.max(0, -stride) * 0.24;
          p.rightArm.rotation.x = stride * 0.32;
          p.rightElbow.rotation.x = -0.28 - Math.max(0, stride) * 0.24;
          p.torso.rotation.y = stride * 0.055;
          p.headGroup.rotation.y = -stride * 0.03 + Math.sin(elapsed * 0.5 + p.phase) * 0.04;
          p.headGroup.rotation.x = Math.cos(gait * 2) * 0.018;
        }
        for (let i = 0; i < assets.cameoNpcs.length; i++) {
          const c = assets.cameoNpcs[i];
          if (c.walkWaypoints && c.walkWaypoints.length >= 2) {
            const wps = c.walkWaypoints;
            let totalLen = 0;
            for (let k = 0; k < wps.length; k++) {
              const a = wps[k];
              const b = wps[(k + 1) % wps.length];
              totalLen += Math.hypot(b.x - a.x, b.z - a.z);
            }
            const speed = c.walkSpeed ?? 1.7;
            c.walkProgress = ((c.walkProgress ?? 0) + dt * speed) % totalLen;
            let rem = c.walkProgress;
            let wx = wps[0].x;
            let wz = wps[0].z;
            let targetYaw = 0;
            for (let k = 0; k < wps.length; k++) {
              const a = wps[k];
              const b = wps[(k + 1) % wps.length];
              const dx = b.x - a.x;
              const dz = b.z - a.z;
              const segLen = Math.hypot(dx, dz) || 1;
              if (rem <= segLen) {
                const f = rem / segLen;
                const nx = dx / segLen;
                const nz = dz / segLen;
                const lat = (c.lateralOffset ?? 0) + Math.sin(elapsed * 0.45 + c.phase) * 0.14;
                wx = a.x + dx * f + -nz * lat;
                wz = a.z + dz * f + nx * lat;
                targetYaw = Math.atan2(dx, dz);
                break;
              }
              rem -= segLen;
            }
            c.group.position.x = wx;
            c.group.position.z = wz;
            const onSidewalk =
              Math.abs(wx) >= 8.0 &&
              Math.abs(wx) <= 16.5 &&
              wz >= -24 &&
              Math.abs(wz - 40) > 4.9 &&
              Math.abs(wz - 80) > 4.9;
            c.baseY = THREE.MathUtils.damp(c.baseY, onSidewalk ? 0.14 : 0.02, 8, dt);
            c.group.position.y = c.baseY;
            const dYaw = Math.atan2(Math.sin(targetYaw - c.group.rotation.y), Math.cos(targetYaw - c.group.rotation.y));
            c.group.rotation.y += dYaw * Math.min(1, dt * 6.5);

            const gaitSpeed = c.id === 'chopper' ? 7.8 : 4.7;
            const gait = elapsed * speed * gaitSpeed + c.phase;
            const stride = Math.sin(gait);
            const swingCos = Math.cos(gait);
            c.bodyPivot.position.y =
              c.id === 'chopper'
                ? Math.abs(stride) * 0.032
                : c.id === 'luffy'
                  ? Math.abs(swingCos) * 0.024
                  : Math.abs(swingCos) * 0.015;
            c.bodyPivot.rotation.y = stride * 0.055;
            if (c.leftLeg) c.leftLeg.rotation.x = stride * (c.id === 'chopper' ? 0.56 : 0.42);
            if (c.leftKnee) c.leftKnee.rotation.x = Math.max(0.06, -swingCos * 0.58);
            if (c.rightLeg) c.rightLeg.rotation.x = -stride * (c.id === 'chopper' ? 0.56 : 0.42);
            if (c.rightKnee) c.rightKnee.rotation.x = Math.max(0.06, swingCos * 0.58);
            if (c.leftArm && !c.keepLeftArmPose) c.leftArm.rotation.x = -stride * 0.36;
            if (c.leftElbow && !c.keepLeftArmPose) c.leftElbow.rotation.x = -0.26 - Math.max(0, -stride) * 0.24;
            if (c.rightArm) c.rightArm.rotation.x = stride * 0.36;
            if (c.rightElbow) c.rightElbow.rotation.x = -0.26 - Math.max(0, stride) * 0.24;
            if (c.headGroup) {
              c.headGroup.rotation.y = Math.sin(elapsed * 0.8 + c.phase) * 0.14;
              c.headGroup.rotation.x = Math.cos(gait * 2) * 0.025;
            }
          } else if (c.seated) {
            c.bodyPivot.rotation.x = Math.sin(elapsed * 1.1 + c.phase) * 0.022;
            c.bodyPivot.rotation.y = Math.sin(elapsed * 0.65 + c.phase) * 0.065;
            if (c.rightArm) {
              c.rightArm.rotation.x = Math.sin(elapsed * 1.35 + c.phase) * 0.08;
            }
          } else {
            c.bodyPivot.position.y = Math.abs(Math.sin(elapsed * 1.2 + c.phase)) * 0.02;
            c.bodyPivot.rotation.y = Math.sin(elapsed * 0.7 + c.phase) * 0.08;
            if (c.rightArm) {
              c.rightArm.rotation.x = -0.14 + Math.sin(elapsed * 1.5 + c.phase) * 0.08;
            }
          }
        }
      }

      // Torches & Held Book in hand (torch is completely snuffed in the cursed corridor of Building 2!)
      assets.wallTorch.group.visible = pr.torchHolder === 'wall';
      handTorchGroup.visible = pr.hasTorch && !inCursedDarkHall;
      if (pr.hasTorch) {
        if (inCursedDarkHall) {
          handTorchLight.intensity = 0;
          handGlowSprite.visible = false;
          for (let i = 0; i < handFlameLayers.length; i++) {
            handFlameLayers[i].visible = false;
          }
        } else {
          handGlowSprite.visible = true;
          for (let i = 0; i < handFlameLayers.length; i++) {
            handFlameLayers[i].visible = true;
          }
          const flick = 1 + Math.sin(elapsed * 16.5) * 0.12 + Math.cos(elapsed * 23) * 0.08;
          const stutter = n.inUnderground && !inLibrary && Math.sin(elapsed * 37) > 0.92 ? 0.65 : 1.0;
          for (let i = 0; i < handFlameLayers.length; i++) {
            const layer = handFlameLayers[i];
            layer.scale.set(
              1 + Math.sin(elapsed * 12 + i * 1.3) * 0.07,
              flick + Math.sin(elapsed * 18 + i * 1.9) * 0.08,
              1
            );
            layer.rotation.z = Math.sin(elapsed * 10 + i * 1.7) * 0.05;
          }
          handGlowSprite.scale.set(0.36 * flick, 0.36 * flick, 1);
          const tightTorch = onStairs || inSecretCorridor1 || inSecretCorridor2;
          handTorchLight.intensity = (onStairs ? 3.7 : tightTorch ? 3.0 : 6.0) * flick * stutter;
          handTorchLight.distance = (onStairs ? 6.6 : tightTorch ? 7.4 : 14.2) * (0.9 + 0.1 * stutter);
          handTorchLight.decay = tightTorch ? 1.92 : 1.42;
          handTorchGroup.position.y = -0.34 + (moving ? Math.sin(n.stepPhase) * 0.018 : 0);
        }
      }

      handBookGroup.visible = Boolean(pr.heldBook);
      if (pr.heldBook) {
        handBookCoverMat.color.set(pr.heldBook.coverHex);
        handBookAccentMat.color.set(pr.heldBook.spineAccentHex);
        handBookAccentMat.emissive.set(pr.heldBook.spineAccentHex);
        handBookGroup.position.y = -0.31 + (moving ? Math.cos(n.stepPhase) * 0.016 : Math.sin(elapsed * 1.8) * 0.006);
      }

      const animateTorch = (t: TorchRig) => {
        const f = 1 + Math.sin(elapsed * 14 + t.phase) * 0.15 + Math.cos(elapsed * 21 + t.phase) * 0.08;
        for (let i = 0; i < t.flameLayers.length; i++) {
          const layer = t.flameLayers[i];
          layer.scale.set(
            1 + Math.sin(elapsed * 11 + t.phase + i * 1.4) * 0.08,
            f + Math.sin(elapsed * 17 + t.phase + i * 2.1) * 0.09,
            1
          );
          layer.rotation.z = Math.sin(elapsed * 9 + t.phase + i * 1.7) * 0.055;
        }
        t.glowSprite.scale.set(0.9 * f, 0.82 * f, 1);
        const spPos = t.sparks.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < spPos.count; i++) {
          let py = spPos.getY(i) + dt * (0.42 + (i % 3) * 0.14);
          if (py > 0.78) py = 0.03;
          spPos.setY(i, py);
        }
        spPos.needsUpdate = true;
        if (t.light) t.light.intensity = (t === assets.wallTorch ? 0.95 : 3.5) * f;
      };
      if (pr.torchHolder === 'wall') animateTorch(assets.wallTorch);
      assets.hallTorches.forEach(animateTorch);

      for (let i = 0; i < assets.hangingChains.length; i++) {
        const ch = assets.hangingChains[i];
        ch.rotation.z = Math.sin(elapsed * 0.9 + i * 1.4) * 0.045;
        ch.rotation.x = Math.cos(elapsed * 0.7 + i) * 0.03;
      }
      assets.cryptMistPoints.position.x = Math.sin(elapsed * 0.18) * 0.45;
      assets.stairMistPoints.position.z = Math.sin(elapsed * 0.32) * 0.24;

      // Vivid Animated Organic Eternal Flame under the Arc de Triomphe
      const ef = 1 + Math.sin(elapsed * 13) * 0.16 + Math.cos(elapsed * 19) * 0.09;
      for (let i = 0; i < assets.eternalFlameLayers.length; i++) {
        const layer = assets.eternalFlameLayers[i];
        layer.scale.set(
          1 + Math.sin(elapsed * 10 + i * 1.3) * 0.08,
          ef + Math.sin(elapsed * 16 + i * 2.0) * 0.11,
          1
        );
        layer.rotation.z = Math.sin(elapsed * 8.5 + i * 1.6) * 0.06;
      }
      assets.eternalGlowSprite.scale.set(2.8 * ef, 2.4 * ef, 1);
      const espPos = assets.eternalSparks.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < espPos.count; i++) {
        let py = espPos.getY(i) + dt * (0.95 + (i % 4) * 0.25);
        if (py > 2.4) py = 0.06;
        espPos.setY(i, py);
      }
      espPos.needsUpdate = true;
      assets.eternalLight.intensity = 9.5 * ef;

      assets.eiffelLights.forEach((sp, idx) => {
        const mat = sp.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.32 + Math.max(0, Math.sin(elapsed * 7.5 + idx * 1.9)) * 0.68;
      });

      // Dark eyes only become visible once the torch is taken!
      assets.eyePairs.forEach((ep) => {
        ep.group.visible = pr.hasTorch;
        if (!pr.hasTorch) return;
        const blink = Math.sin(elapsed * 1.7 + ep.phase) > 0.965 ? 1.0 : 0.05;
        ep.leftLid.scale.y = blink;
        ep.rightLid.scale.y = blink;
        const dy = THREE.MathUtils.clamp((n.posY - ep.baseY) * 0.01, -0.025, 0.025);
        ep.leftIris.position.y = 0.08 + dy;
        ep.rightIris.position.y = 0.08 + dy;
      });

      // Natural human helpers for multi-joint damping & smoothstep easing
      const smooth01 = (v: number) => {
        const c = Math.max(0, Math.min(1, v));
        return c * c * (3 - 2 * c);
      };
      const dampRot = (e: THREE.Euler, tx: number, ty: number, tz: number, lambda: number) => {
        e.x = THREE.MathUtils.damp(e.x, tx, lambda, dt);
        e.y = THREE.MathUtils.damp(e.y, ty, lambda, dt);
        e.z = THREE.MathUtils.damp(e.z, tz, lambda, dt);
      };
      const dampAngle = (cur: number, tgt: number, lambda: number) => {
        let diff = ((tgt - cur + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (diff < -Math.PI) diff += Math.PI * 2;
        return cur + diff * (1 - Math.exp(-lambda * dt));
      };

      // Natural blinking anchor animation
      const isBlinking = Math.sin(elapsed * 0.92) > 0.985;
      const lidScaleY = isBlinking ? 1.0 : 0.12;
      assets.knightLeftEyeLid.scale.y = THREE.MathUtils.damp(assets.knightLeftEyeLid.scale.y, lidScaleY, 18, dt);
      assets.knightRightEyeLid.scale.y = THREE.MathUtils.damp(assets.knightRightEyeLid.scale.y, lidScaleY, 18, dt);

      // Knight Jean de Toulix biomechanical multi-joint + bone-pile animation
      assets.knightDroppedSword.visible = false;

      if (pr.knightState === 'hidden') {
        assets.knightBodyPivot.visible = true;
        assets.knightBonePileGroup.visible = false;
        assets.knightGroup.position.set(30.3, -11.5, -45.8);
        assets.knightGroup.rotation.y = 0;
        assets.knightSheathedSword.visible = true;
        assets.knightSheathedSword.position.y = 0;
        assets.knightDrawnSword.visible = false;
        assets.knightBodyPivot.position.set(0, 0.94, 0);
        assets.knightBodyPivot.rotation.set(0, 0, 0);
        assets.knightTorsoPivot.rotation.set(0.03 + Math.sin(elapsed * 1.1) * 0.014, 0, 0);
        assets.knightSkirtGroup.rotation.set(0, 0, 0);
        assets.knightMantleGroup.rotation.set(0.03, 0, 0);
        assets.knightScabbardPivot.rotation.set(-0.34, 0, 0.24);
        assets.knightLeftLeg.rotation.set(0, 0, 0);
        assets.knightLeftKnee.rotation.set(0.04, 0, 0);
        assets.knightLeftAnkle.rotation.set(0, 0, 0);
        assets.knightRightLeg.rotation.set(0, 0, 0);
        assets.knightRightKnee.rotation.set(0.04, 0, 0);
        assets.knightRightAnkle.rotation.set(0, 0, 0);
        assets.knightLeftArm.rotation.set(-0.14, -0.06, -0.1);
        assets.knightLeftElbow.rotation.set(-0.48, 0, 0);
        assets.knightLeftWrist.rotation.set(0, 0, 0);
        assets.knightRightArm.rotation.set(-0.08, 0.04, -0.05);
        assets.knightRightElbow.rotation.set(-0.32, 0, 0);
        assets.knightRightWrist.rotation.set(0, 0, 0);
        assets.knightHeadGroup.rotation.set(0, 0, 0);
      } else if (pr.knightState === 'entering') {
        assets.knightBodyPivot.visible = true;
        assets.knightBonePileGroup.visible = false;
        assets.knightSheathedSword.visible = true;
        assets.knightSheathedSword.position.y = 0;
        assets.knightDrawnSword.visible = false;
        const cz = assets.knightGroup.position.z;
        if (cz < -34.08) {
          assets.knightGroup.position.z = Math.min(-34.0, cz + dt * 3.1);
          const g = elapsed * 7.2;
          const s = Math.sin(g);
          const c = Math.cos(g);
          assets.knightBodyPivot.position.y = 0.94 + Math.abs(s) * 0.032;
          dampRot(assets.knightTorsoPivot.rotation, 0.07, s * 0.075, -s * 0.025, 10);
          dampRot(assets.knightMantleGroup.rotation, 0.1 + Math.abs(s) * 0.05, 0, 0, 8);
          dampRot(assets.knightSkirtGroup.rotation, -Math.abs(s) * 0.08, 0, 0, 10);
          dampRot(assets.knightHeadGroup.rotation, 0.02, -s * 0.04, 0, 8);
          // Opposite hip & knee articulation (Left = +X, Right = -X)
          assets.knightLeftLeg.rotation.x = s * 0.44 - 0.04;
          assets.knightLeftKnee.rotation.x = Math.max(0.06, -c * 0.66);
          assets.knightLeftAnkle.rotation.x = -assets.knightLeftKnee.rotation.x * 0.28;
          assets.knightRightLeg.rotation.x = -s * 0.44 - 0.04;
          assets.knightRightKnee.rotation.x = Math.max(0.06, c * 0.66);
          assets.knightRightAnkle.rotation.x = -assets.knightRightKnee.rotation.x * 0.28;
          // Natural counter-swinging arms with relaxed elbow flexion
          assets.knightLeftArm.rotation.set(-s * 0.32 - 0.08, 0, 0.06);
          assets.knightLeftElbow.rotation.set(-0.36 - Math.max(0, -s) * 0.26, 0, 0);
          assets.knightRightArm.rotation.set(s * 0.32 - 0.08, 0, -0.06);
          assets.knightRightElbow.rotation.set(-0.36 - Math.max(0, s) * 0.26, 0, 0);
        } else {
          assets.knightGroup.position.z = -34.0;
          assets.knightGroup.rotation.y = dampAngle(assets.knightGroup.rotation.y, -Math.PI / 2, 6);
          assets.knightBodyPivot.position.y = THREE.MathUtils.damp(assets.knightBodyPivot.position.y, 0.94, 8, dt);
          dampRot(assets.knightTorsoPivot.rotation, 0.04, 0, 0, 8);
          dampRot(assets.knightMantleGroup.rotation, 0.04, 0, 0, 8);
          dampRot(assets.knightSkirtGroup.rotation, 0, 0, 0, 8);
          dampRot(assets.knightLeftLeg.rotation, 0, 0, 0, 8);
          dampRot(assets.knightRightLeg.rotation, 0, 0, 0, 8);
          dampRot(assets.knightLeftKnee.rotation, 0.05, 0, 0, 8);
          dampRot(assets.knightRightKnee.rotation, 0.05, 0, 0, 8);
          dampRot(assets.knightLeftAnkle.rotation, 0, 0, 0, 8);
          dampRot(assets.knightRightAnkle.rotation, 0, 0, 0, 8);
          dampRot(assets.knightLeftArm.rotation, -0.16, -0.08, -0.12, 8);
          dampRot(assets.knightLeftElbow.rotation, -0.54, 0, 0, 8);
          dampRot(assets.knightRightArm.rotation, -0.08, 0.04, -0.05, 8);
          dampRot(assets.knightRightElbow.rotation, -0.32, 0, 0, 8);
          if (Math.abs(assets.knightGroup.rotation.y - -Math.PI / 2) < 0.06) {
            assets.knightGroup.rotation.y = -Math.PI / 2;
            setKnightState('awaiting');
            if (!pr.knightAutoTriggered) {
              pr.knightAutoTriggered = true;
              setKnightStep(0);
              setKnightFeedback(null);
              setKnightModalOpen(true);
            }
          }
        }
      } else if (pr.knightState === 'drawing') {
        assets.knightBodyPivot.visible = true;
        assets.knightBonePileGroup.visible = false;
        assets.knightSheathedSword.visible = true;
        assets.knightDrawnSword.visible = false;
        n.knightAnimT += dt;
        const t = n.knightAnimT;
        if (t < 0.38) {
          // Phase 1: Reach across chest to grip sword hilt while left hand steadies scabbard
          const t1 = smooth01(t / 0.38);
          assets.knightBodyPivot.position.y = THREE.MathUtils.lerp(0.94, 0.91, t1);
          assets.knightBodyPivot.rotation.set(0, 0, 0);
          assets.knightTorsoPivot.rotation.set(
            THREE.MathUtils.lerp(0.04, 0.14, t1),
            THREE.MathUtils.lerp(0, 0.34, t1),
            THREE.MathUtils.lerp(0, 0.06, t1)
          );
          assets.knightHeadGroup.rotation.set(
            THREE.MathUtils.lerp(0, 0.22, t1),
            THREE.MathUtils.lerp(0, 0.26, t1),
            0
          );
          assets.knightLeftKnee.rotation.x = THREE.MathUtils.lerp(0.05, 0.16, t1);
          assets.knightRightKnee.rotation.x = THREE.MathUtils.lerp(0.05, 0.16, t1);
          assets.knightLeftLeg.rotation.x = THREE.MathUtils.lerp(0, -0.08, t1);
          assets.knightRightLeg.rotation.x = THREE.MathUtils.lerp(0, -0.08, t1);
          assets.knightScabbardPivot.rotation.x = THREE.MathUtils.lerp(-0.34, -0.48, t1);
          assets.knightLeftArm.rotation.set(
            THREE.MathUtils.lerp(-0.16, -0.26, t1),
            THREE.MathUtils.lerp(-0.08, -0.14, t1),
            THREE.MathUtils.lerp(-0.12, -0.22, t1)
          );
          assets.knightLeftElbow.rotation.x = THREE.MathUtils.lerp(-0.54, -0.78, t1);
          assets.knightRightArm.rotation.set(
            THREE.MathUtils.lerp(-0.08, -0.72, t1),
            THREE.MathUtils.lerp(0.04, 0.42, t1),
            THREE.MathUtils.lerp(-0.05, 0.86, t1)
          );
          assets.knightRightElbow.rotation.x = THREE.MathUtils.lerp(-0.32, -1.04, t1);
          assets.knightRightWrist.rotation.set(THREE.MathUtils.lerp(0, -0.22, t1), 0, THREE.MathUtils.lerp(0, -0.38, t1));
        } else if (t < 1.65) {
          // Phase 2: Three strained tugs to pull the rusted sword out — it barely budges and snaps back!
          const tugNorm = (t - 0.38) / 1.27;
          const pullOsc = Math.max(0, Math.sin(tugNorm * Math.PI * 3.0));
          assets.knightSheathedSword.position.y = pullOsc * 0.14;
          assets.knightScabbardPivot.rotation.x = -0.48 + pullOsc * 0.24;
          assets.knightBodyPivot.position.y = 0.91 - pullOsc * 0.05;
          assets.knightTorsoPivot.rotation.set(
            0.14 - pullOsc * 0.34,
            0.34 - pullOsc * 0.26,
            0.06 - pullOsc * 0.16
          );
          assets.knightHeadGroup.rotation.set(
            0.22 - pullOsc * 0.36,
            0.26 + Math.sin(t * 24) * 0.06,
            Math.sin(t * 20) * 0.05
          );
          assets.knightLeftKnee.rotation.x = 0.16 + pullOsc * 0.24;
          assets.knightRightKnee.rotation.x = 0.16 + pullOsc * 0.24;
          assets.knightLeftLeg.rotation.x = -0.08 - pullOsc * 0.14;
          assets.knightRightLeg.rotation.x = -0.08 - pullOsc * 0.14;
          assets.knightLeftArm.rotation.set(-0.26 + pullOsc * 0.12, -0.14, -0.22);
          assets.knightLeftElbow.rotation.x = -0.78 - pullOsc * 0.18;
          assets.knightRightArm.rotation.set(-0.72 - pullOsc * 0.44, 0.42 - pullOsc * 0.24, 0.86 - pullOsc * 0.22);
          assets.knightRightElbow.rotation.x = -1.04 + pullOsc * 0.34;
        } else if (t < 2.75) {
          // Phase 3: Furious tantrum — throws bony fists up, stomps & rattles violently before shattering!
          const rage = (t - 1.65) / 1.1;
          const hop = Math.abs(Math.sin(t * 16)) * 0.085;
          const shake = rage > 0.62 ? Math.sin(t * 52) * (rage - 0.62) * 0.72 : 0;
          assets.knightSheathedSword.position.y = 0;
          assets.knightScabbardPivot.rotation.x = -0.34 + Math.sin(t * 18) * 0.18;
          assets.knightBodyPivot.position.y = 0.94 + hop;
          assets.knightBodyPivot.rotation.set(0, 0, shake);
          assets.knightTorsoPivot.rotation.set(
            -0.06 + Math.sin(t * 20) * 0.14,
            Math.sin(t * 15) * 0.22,
            Math.sin(t * 22) * 0.12
          );
          assets.knightHeadGroup.rotation.set(
            -0.26 + Math.sin(t * 20) * 0.15,
            Math.sin(t * 28) * 0.4,
            Math.sin(t * 24) * 0.16
          );
          assets.knightLeftLeg.rotation.x = Math.sin(t * 16) * 0.32;
          assets.knightRightLeg.rotation.x = -Math.sin(t * 16) * 0.32;
          assets.knightLeftKnee.rotation.x = 0.15 + Math.max(0, -Math.sin(t * 16)) * 0.45;
          assets.knightRightKnee.rotation.x = 0.15 + Math.max(0, Math.sin(t * 16)) * 0.45;
          assets.knightLeftArm.rotation.set(-1.4 + Math.sin(t * 22) * 0.52, 0, -0.42);
          assets.knightLeftElbow.rotation.x = -0.82;
          assets.knightRightArm.rotation.set(-1.4 - Math.sin(t * 22) * 0.52, 0, 0.42);
          assets.knightRightElbow.rotation.x = -0.82;
          assets.knightRightWrist.rotation.set(0, 0, 0);
        } else {
          // Collapses into a pile of bones + Templar attire!
          assets.knightBodyPivot.visible = false;
          assets.knightBodyPivot.rotation.set(0, 0, 0);
          assets.knightBonePileGroup.visible = true;
          n.knightAnimT = 0;
          setKnightState('bone_pile');
          actionsRef.current.playSound('ko');
          actionsRef.current.unlockBadge('paris_templier', 80);
          actionsRef.current.quip(
            'CLAC-BRRR ! Incapable de dégainer sa lame coincée, le chevalier s’emporte et s’effondre en un tas d’os ! La voie est libre ! (+80 XP)'
          );
        }
      } else if (pr.knightState === 'bone_pile') {
        assets.knightBodyPivot.visible = false;
        assets.knightBonePileGroup.visible = true;
        assets.knightGroup.position.set(30.3, -11.5, -34.0);
        assets.knightGroup.rotation.y = -Math.PI / 2;
        n.knightAnimT += dt;
        const t = n.knightAnimT;
        const settleBounce = Math.abs(Math.sin(t * 18)) * Math.max(0, 1 - t / 0.38) * 0.14;
        const warnTwitch = t > 2.0 ? Math.sin(t * 36) * 0.022 : 0;
        assets.knightBonePieces.forEach((piece) => {
          piece.mesh.position.set(
            piece.pilePos.x + warnTwitch * Math.cos(piece.phase),
            piece.pilePos.y + settleBounce * (0.6 + piece.hopAmp * 2.5),
            piece.pilePos.z + warnTwitch * Math.sin(piece.phase)
          );
          piece.mesh.rotation.set(
            piece.pileRot.x + warnTwitch * 2.2,
            piece.pileRot.y,
            piece.pileRot.z + warnTwitch * 2.2
          );
        });
        if (t >= 2.8) {
          n.knightAnimT = 0;
          setKnightState('bones_moving');
          actionsRef.current.sayPing(
            '« Rhaaa… mes os… tous vers mon fauteuil… » — Le tas d’os s’anime et rampe jusqu’au fauteuil !'
          );
        }
      } else if (pr.knightState === 'bones_moving') {
        assets.knightBodyPivot.visible = false;
        assets.knightBonePileGroup.visible = true;
        n.knightAnimT += dt;
        const p = smooth01(n.knightAnimT / 2.4);
        assets.knightGroup.position.x = THREE.MathUtils.lerp(30.3, 35.16, p);
        assets.knightGroup.position.z = THREE.MathUtils.lerp(-34.0, -38.96, p);
        assets.knightGroup.rotation.y = dampAngle(assets.knightGroup.rotation.y, -Math.PI * 0.25, 4.5);

        assets.knightBonePieces.forEach((piece) => {
          const hop = Math.abs(Math.sin(elapsed * piece.hopFreq + piece.phase)) * piece.hopAmp;
          const wiggle = Math.sin(elapsed * (piece.hopFreq * 0.6) + piece.phase) * 0.075;
          piece.mesh.position.set(
            piece.pilePos.x + wiggle,
            piece.pilePos.y + hop,
            piece.pilePos.z + Math.cos(elapsed * 7 + piece.phase) * 0.05
          );
          piece.mesh.rotation.set(
            piece.pileRot.x + Math.sin(elapsed * 8.5 + piece.phase) * piece.rollSpin,
            piece.pileRot.y + elapsed * piece.rollSpin * 0.5,
            piece.pileRot.z + Math.cos(elapsed * 7.5 + piece.phase) * piece.rollSpin * 0.7
          );
        });

        if (n.knightAnimT >= 2.4) {
          n.knightAnimT = 0;
          setKnightState('reassembling');
          actionsRef.current.playSound('ok');
        }
      } else if (pr.knightState === 'reassembling') {
        assets.knightGroup.position.set(35.16, -11.5, -38.96);
        assets.knightGroup.rotation.y = -Math.PI * 0.25;
        n.knightAnimT += dt;
        const t = n.knightAnimT;
        if (t < 1.05) {
          assets.knightBodyPivot.visible = false;
          assets.knightBonePileGroup.visible = true;
          const r = smooth01(t / 1.05);
          const arc = Math.sin(r * Math.PI) * 0.24;
          assets.knightBonePieces.forEach((piece) => {
            piece.mesh.position.set(
              THREE.MathUtils.lerp(piece.pilePos.x, piece.seatPos.x, r) + Math.cos(piece.phase + r * 6) * arc,
              THREE.MathUtils.lerp(piece.pilePos.y, piece.seatPos.y, r) + arc * 0.65,
              THREE.MathUtils.lerp(piece.pilePos.z, piece.seatPos.z, r) + Math.sin(piece.phase + r * 6) * arc
            );
            piece.mesh.rotation.set(
              THREE.MathUtils.lerp(piece.pileRot.x, piece.seatRot.x, r),
              THREE.MathUtils.lerp(piece.pileRot.y, piece.seatRot.y, r),
              THREE.MathUtils.lerp(piece.pileRot.z, piece.seatRot.z, r)
            );
          });
        } else if (t < 1.75) {
          const s = smooth01((t - 1.05) / 0.7);
          assets.knightBonePileGroup.visible = false;
          assets.knightBodyPivot.visible = true;
          assets.knightSheathedSword.visible = true;
          assets.knightSheathedSword.position.y = 0;
          assets.knightDrawnSword.visible = false;
          assets.knightBodyPivot.position.set(0, 0.56 + Math.sin(s * Math.PI) * 0.14 * (1 - s), 0);
          assets.knightBodyPivot.rotation.set(0, 0, 0);
          assets.knightTorsoPivot.rotation.set(THREE.MathUtils.lerp(0.18, -0.06, s), 0, 0);
          assets.knightSkirtGroup.rotation.x = -1.18;
          assets.knightMantleGroup.rotation.x = 0.08;
          assets.knightScabbardPivot.rotation.x = -0.95;
          assets.knightLeftLeg.rotation.set(-1.48, 0, 0);
          assets.knightRightLeg.rotation.set(-1.48, 0, 0);
          assets.knightLeftKnee.rotation.set(1.46, 0, 0);
          assets.knightRightKnee.rotation.set(1.46, 0, 0);
          assets.knightLeftAnkle.rotation.set(0.04, 0, 0);
          assets.knightRightAnkle.rotation.set(0.04, 0, 0);
          assets.knightLeftArm.rotation.set(THREE.MathUtils.lerp(-0.9, -0.32, s), 0.04, 0.1);
          assets.knightLeftElbow.rotation.set(-0.98, 0, 0);
          assets.knightRightArm.rotation.set(THREE.MathUtils.lerp(-0.9, -0.32, s), -0.04, -0.1);
          assets.knightRightElbow.rotation.set(-0.98, 0, 0);
          assets.knightHeadGroup.rotation.set(
            THREE.MathUtils.lerp(-0.2, 0.12, s),
            Math.sin(t * 24) * 0.22 * (1 - s),
            0
          );
        } else {
          setKnightState('seated');
          const line = '« Hmpf… même mes os refusent d’obéir… et cette maudite épée reste coincée ! »';
          setKnightSpeech(line);
          window.clearTimeout(knightSpeechTimerRef.current);
          knightSpeechTimerRef.current = window.setTimeout(() => setKnightSpeech(null), 6500);
          actionsRef.current.quip(`Chevalier Jean de Toulix : ${line}`);
          actionsRef.current.sayPing(
            `Chevalier Jean de Toulix (reconstitué dans son fauteuil) : ${line} La voie vers la porte à combinaison est libre !`
          );
        }
      } else if (pr.knightState === 'seated') {
        assets.knightBodyPivot.visible = true;
        assets.knightBonePileGroup.visible = false;
        assets.knightSheathedSword.visible = true;
        assets.knightSheathedSword.position.y = 0;
        assets.knightDrawnSword.visible = false;
        assets.knightGroup.position.set(35.16, -11.5, -38.96);
        assets.knightGroup.rotation.y = -Math.PI * 0.25;
        assets.knightBodyPivot.position.set(0, 0.56, 0);
        assets.knightBodyPivot.rotation.set(0, 0, 0);
        assets.knightTorsoPivot.rotation.set(-0.06 + Math.sin(elapsed * 1.1) * 0.016, 0, 0);
        assets.knightSkirtGroup.rotation.x = -1.18;
        assets.knightMantleGroup.rotation.x = 0.08;
        assets.knightScabbardPivot.rotation.x = -0.95;
        assets.knightLeftLeg.rotation.set(-1.48, 0, 0);
        assets.knightRightLeg.rotation.set(-1.48, 0, 0);
        assets.knightLeftKnee.rotation.set(1.46, 0, 0);
        assets.knightRightKnee.rotation.set(1.46, 0, 0);
        assets.knightLeftAnkle.rotation.set(0.04, 0, 0);
        assets.knightRightAnkle.rotation.set(0.04, 0, 0);
        assets.knightLeftArm.rotation.set(-0.32, 0.04, 0.1);
        assets.knightLeftElbow.rotation.set(-0.98, 0, 0);
        assets.knightRightArm.rotation.set(-0.32, -0.04, -0.1);
        assets.knightRightElbow.rotation.set(-0.98, 0, 0);
        assets.knightHeadGroup.rotation.set(0.12 + Math.sin(elapsed * 1.1) * 0.038, Math.sin(elapsed * 0.45) * 0.05, 0);
      } else if (pr.knightState === 'stepping') {
        assets.knightBodyPivot.visible = true;
        assets.knightBonePileGroup.visible = false;
        assets.knightSheathedSword.visible = true;
        assets.knightDrawnSword.visible = false;
        assets.knightGroup.position.z = THREE.MathUtils.damp(assets.knightGroup.position.z, -38.4, 3.6, dt);
        assets.knightGroup.rotation.y = dampAngle(assets.knightGroup.rotation.y, -0.12, 4);
        const stepOsc = Math.sin(elapsed * 7.5);
        assets.knightBodyPivot.position.y = 0.94 + Math.abs(stepOsc) * 0.025;
        dampRot(assets.knightTorsoPivot.rotation, 0.06, stepOsc * 0.05, 0, 8);
        dampRot(assets.knightHeadGroup.rotation, 0.02, 0, 0, 8);
        assets.knightLeftLeg.rotation.x = stepOsc * 0.26;
        assets.knightLeftKnee.rotation.x = Math.max(0.06, -Math.cos(elapsed * 7.5) * 0.42);
        assets.knightRightLeg.rotation.x = -stepOsc * 0.26;
        assets.knightRightKnee.rotation.x = Math.max(0.06, Math.cos(elapsed * 7.5) * 0.42);
        dampRot(assets.knightLeftArm.rotation, -stepOsc * 0.2 - 0.1, 0, 0.05, 8);
        dampRot(assets.knightLeftElbow.rotation, -0.35, 0, 0, 8);
        dampRot(assets.knightRightArm.rotation, stepOsc * 0.2 - 0.1, 0, -0.05, 8);
        dampRot(assets.knightRightElbow.rotation, -0.35, 0, 0, 8);
        if (Math.abs(assets.knightGroup.position.z - -38.4) < 0.08) {
          setKnightState('aside');
        }
      } else if (pr.knightState === 'aside') {
        assets.knightBodyPivot.visible = true;
        assets.knightBonePileGroup.visible = false;
        assets.knightSheathedSword.visible = true;
        assets.knightDrawnSword.visible = false;
        assets.knightGroup.position.z = -38.4;
        assets.knightGroup.rotation.y = -0.12;
        assets.knightBodyPivot.position.y = 0.94;
        dampRot(assets.knightTorsoPivot.rotation, 0.04 + Math.sin(elapsed * 1.2) * 0.015, 0, 0, 8);
        dampRot(assets.knightLeftLeg.rotation, 0, 0, 0, 8);
        dampRot(assets.knightRightLeg.rotation, 0, 0, 0, 8);
        dampRot(assets.knightLeftKnee.rotation, 0.05, 0, 0, 8);
        dampRot(assets.knightRightKnee.rotation, 0.05, 0, 0, 8);
        dampRot(assets.knightLeftArm.rotation, -0.14, -0.06, -0.1, 8);
        dampRot(assets.knightLeftElbow.rotation, -0.48, 0, 0, 8);
        dampRot(assets.knightRightArm.rotation, -0.08, 0.04, -0.05, 8);
        dampRot(assets.knightRightElbow.rotation, -0.32, 0, 0, 8);
      } else {
        // 'awaiting' — dignified portrait stance, left hand poised near scabbard, subtle breathing
        assets.knightBodyPivot.visible = true;
        assets.knightBonePileGroup.visible = false;
        assets.knightGroup.position.set(30.3, -11.5, -34.0);
        assets.knightGroup.rotation.y = -Math.PI / 2;
        assets.knightSheathedSword.visible = true;
        assets.knightSheathedSword.position.y = 0;
        assets.knightDrawnSword.visible = false;
        assets.knightBodyPivot.position.set(0, 0.94, 0);
        assets.knightBodyPivot.rotation.set(0, 0, 0);
        assets.knightTorsoPivot.rotation.set(0.04 + Math.sin(elapsed * 1.3) * 0.015, 0, 0);
        assets.knightSkirtGroup.rotation.set(0, 0, 0);
        assets.knightMantleGroup.rotation.set(0.03, 0, 0);
        assets.knightScabbardPivot.rotation.set(-0.34, 0, 0.24);
        assets.knightLeftLeg.rotation.set(0, 0, 0);
        assets.knightRightLeg.rotation.set(0, 0, 0);
        assets.knightLeftKnee.rotation.set(0.05, 0, 0);
        assets.knightRightKnee.rotation.set(0.05, 0, 0);
        assets.knightLeftAnkle.rotation.set(0, 0, 0);
        assets.knightRightAnkle.rotation.set(0, 0, 0);
        assets.knightLeftArm.rotation.set(-0.16, -0.08, -0.12);
        assets.knightLeftElbow.rotation.set(-0.54, 0, 0);
        assets.knightLeftWrist.rotation.set(0, 0, 0);
        assets.knightRightArm.rotation.set(-0.08, 0.04, -0.05);
        assets.knightRightElbow.rotation.set(-0.32, 0, 0);
        assets.knightRightWrist.rotation.set(0, 0, 0);
        assets.knightHeadGroup.rotation.set(0, Math.sin(elapsed * 0.65) * 0.1, 0);
      }

      assets.dustPoints.rotation.y = Math.sin(elapsed * 0.05) * 0.01;
      assets.libraryDustPoints.position.y = Math.sin(elapsed * 0.25) * 0.14;
      assets.bookShelves.forEach((shelf) => {
        shelf.bookMeshGroup.visible = pr.heldBook?.id !== shelf.book.id;
      });

      uiTimer += dt;
      if (uiTimer > 0.1) {
        uiTimer = 0;
        setInCavernZone(inCavern);
        setInHellBay(pr.inDeepCity && n.posX > 152.2);
        if (n.flight) {
          setFlightTelemetry({
            packName: n.flight.pack.name,
            altitude: Math.max(0, Math.round(n.posY - DEEP_CITY_Y)),
            stalled: !n.flight.pack.isViable && n.flight.t > 1.9,
          });
        }
        const zName = inCavern
          ? n.flight !== null
            ? `Vol Parachute · ${n.flight.pack.name}`
            : inSkeletonCorridor
              ? n.posX > 152.5
                ? 'Baie Vitrée sur l’Enfer · -232 m'
                : 'Couloir des Squelettes de Nounours · Enfers'
              : inContainersLab
                ? 'Labo Conteneurs Linux & Windows · -232 m'
                : pr.inDeepCity
                  ? 'Cité des Oursons Chocolat & Guimauve · -232 m'
                  : 'Corniche au-dessus des Nuages · Caverne'
          : inForceChamber
            ? 'Seuil du Champ de Force Sombre'
            : inSecretCorridor2
              ? 'Galerie Basalte · Vers le Sceau du Noyau'
              : inSecretCorridor1
                ? 'Très Long Couloir Obscur · Sous la Bibliothèque'
                : inLibrary
                  ? 'Grande Bibliothèque des Protocoles (sous Paris)'
                  : inCrypt
                    ? n.posZ < -42.1
                      ? 'Petite salle des gardes · Coffre secret sous l’Arc'
                      : 'Salle poussiéreuse du Templier · Sous l’Arc'
                    : onStairs
                      ? pr.hasTorch
                        ? 'Escalier sombre descendant sous l’Arc'
                        : 'Seuil de l’escalier · Prends la torche dans le couloir !'
                      : inCorridor
                        ? 'Couloir obscur sous l’Arc de Triomphe'
                      : pr.metroRiding
                        ? inMetroDarkTunnel
                          ? 'Tunnel obscur · Retour vers la Terre...'
                          : 'Rame Ligne 1 · Départ de la station Étoile'
                        : n.inMetro
                          ? n.posX > 18.2
                            ? 'Station Métro Étoile · Ligne 1 (Monte dans la rame !)'
                            : 'Escalier du Métro Étoile · Paris'
                          : Math.hypot(n.posX - -50.85, n.posZ - -133.79) < 34
                            ? 'Champ-de-Mars · Tour Eiffel'
                            : n.posZ < -22
                              ? 'Place Charles de Gaulle · Arc de Triomphe'
                              : 'Avenue des Champs-Élysées · Paris';
        const darkVignetteActive = onStairs || inSecretCorridor1 || inSecretCorridor2 || inSkeletonCorridor;
        if (zName !== lastZone) {
          lastZone = zName;
          setZoneLabel(zName);
          setInDarkStairs(darkVignetteActive);
        } else {
          setInDarkStairs(darkVignetteActive);
        }

        const p = computeNearestPrompt();
        const key = p ? `${p.kind}:${p.book?.id ?? p.cameoId ?? ''}` : '';
        if (key !== lastPromptKey) {
          lastPromptKey = key;
          setNearPrompt(p);
        }
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        scheduleSoftwareFrame(renderer, tick, timerRef);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerRef.current);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('blur', onBlurOrCancel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      stoneActionRef.current = null;
      updateClosetPlaqueRef.current = null;
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const answerKnight = (choiceIdx: number) => {
    const q = KNIGHT_QUESTIONS[knightStep];
    if (!q) return;

    if (choiceIdx === q.correctIdx) {
      playSound('ok');
      awardPoints(45);
      if (knightStep + 1 < KNIGHT_QUESTIONS.length) {
        setKnightFeedback(`« Hmpf... ${q.successNote} » Mais écoute bien la seconde énigme, manant !`);
        setKnightStep(knightStep + 1);
      } else {
        setKnightModalOpen(false);
        setKnightState('stepping');
        unlockBadge('paris_templier', 100);
        sayPing(
          '« Bien joué, voyageur... Tu possèdes le savoir des anciens réseaux. Je m’écarte du chemin ! » (+100 XP) ⚔️'
        );
      }
    } else {
      navRef.current.knightAnimT = 0;
      setKnightModalOpen(false);
      setKnightState('drawing');
      sayPing(
        '« MAUVAISE RÉPONSE, MANANT ! Goûte à ma lame ! » — Le chevalier essaie de tirer l’épée de son fourreau… mais elle reste coincée !'
      );
    }
  };

  const cycleDigit = (idx: number, delta: number) => {
    setDigits((prev) => {
      const next: [number, number, number, number] = [...prev] as [number, number, number, number];
      next[idx] = (next[idx] + delta + 10) % 10;
      return next;
    });
    setVaultError(null);
  };

  const cycleChestDigit = (idx: number, delta: number) => {
    setChestDigits((prev) => {
      const next: [number, number, number, number] = [...prev] as [number, number, number, number];
      next[idx] = (next[idx] + delta + 10) % 10;
      return next;
    });
    setChestError(null);
  };

  const cycleHellDigit = (idx: number, delta: number) => {
    setHellDigits((prev) => {
      const next: [number, number, number, number] = [...prev] as [number, number, number, number];
      next[idx] = (next[idx] + delta + 10) % 10;
      return next;
    });
    setHellError(null);
  };

  const submitChestCode = () => {
    const code = chestDigits.join('');
    if (code === portLocks.chest.code) {
      playSound('win');
      awardPoints(50);
      setChestUnlocked(true);
      setChestModalOpen(false);
      quip(`🔓 Coffre déverrouillé (port ${portLocks.chest.code}) ! Des lunettes 3D reposent sur le velours ! (+50 XP)`);
      sayPing(
        '🔓 Le cadenas du coffre cède ! À l’intérieur se trouve une paire de lunettes 3D : appuie sur [E] pour les prendre.'
      );
    } else {
      playSound('ko');
      setChestError(`Code ${code} incorrect : ${portLocks.chest.engraving}`);
    }
  };

  const submitVaultCode = () => {
    const code = digits.join('');
    if (code === portLocks.vault.code) {
      playSound('win');
      awardPoints(90);
      setVaultUnlocked(true);
      setVaultModalOpen(false);
      sayPing(
        `Le sceau ${portLocks.vault.code} (${portLocks.vault.protocolLabel}) cède et ouvre les portes sur une immense bibliothèque poussiéreuse remplie de toiles d’araignée ! 📚`
      );
    } else {
      playSound('ko');
      setVaultError(`Combinaison ${code} incorrecte : ${portLocks.vault.engraving}`);
    }
  };

  const submitHellDoorCode = () => {
    const code = hellDigits.join('');
    if (code === portLocks.hell.code) {
      playSound('win');
      awardPoints(130);
      setHellDoorOpen(true);
      setHellDoorModalOpen(false);
      progressRef.current.devilQuoteShown = true;
      window.clearTimeout(cameoSpeechTimerRef.current);
      setCameoSpeech(CAMEO_QUIPS.devil);
      cameoSpeechTimerRef.current = window.setTimeout(() => setCameoSpeech(null), 7000);
      quip(`🔥 Porte des Enfers déverrouillée (${portLocks.hell.code}) ! (+130 XP)`);
      sayPing(
        '👹 Le Diable s’exclame derrière l’immense baie vitrée : « hum que c\'est bon les oursons a la guimauve grillés. je vais tous les bouffer !! »'
      );
    } else {
      playSound('ko');
      setHellError(`Code ${code} incorrect : ${portLocks.hell.engraving}`);
    }
  };

  const warpTo = (x: number, z: number, yaw: number, underground: boolean, metro = false, deepCity = false) => {
    if (progressRef.current.metroRiding || navRef.current.flight !== null) return;
    if (
      progressRef.current.heldBook &&
      navRef.current.inUnderground &&
      navRef.current.posX > 40.0 &&
      (!underground || x <= 40.0 || z > -20.6)
    ) {
      playSound('ko');
      quip('📚 Repose d’abord le grimoire [R] avant de quitter la bibliothèque !');
      sayPing(
        '🔒 Tu ne peux pas sortir de la bibliothèque avec un livre en main ! Repose d’abord le grimoire avec [R] ou le bouton « Reposer ».'
      );
      return;
    }
    setInDeepCity(deepCity);
    progressRef.current.inDeepCity = deepCity;
    navRef.current.inUnderground = underground;
    navRef.current.inMetro = metro;
    navRef.current.posX = x;
    navRef.current.posZ = z;
    navRef.current.posY = getParisFloorY(x, underground, metro, deepCity) + 1.72;
    navRef.current.yaw = yaw;
    navRef.current.pitch = underground && x < 20.4 ? -0.18 : metro && x < 18.0 ? -0.2 : 0.02;
  };

  const holdKey = (code: string, active: boolean) => {
    if (active) navRef.current.keys.add(code);
    else navRef.current.keys.delete(code);
  };

  const unlockedBooks = useMemo(
    () => PARIS_PROTOCOL_BOOKS.filter((b) => readBooks.includes(b.id) || heldBook?.id === b.id),
    [readBooks, heldBook]
  );

  const activeBookIndex = useMemo(
    () => (activeBook ? PARIS_PROTOCOL_BOOKS.findIndex((b) => b.id === activeBook.id) : -1),
    [activeBook]
  );

  const activeUnlockedIndex = useMemo(
    () => (activeBook ? unlockedBooks.findIndex((b) => b.id === activeBook.id) : -1),
    [activeBook, unlockedBooks]
  );

  const { bookPages, chapterStarts } = useMemo(() => {
    if (!activeBook) {
      return {
        bookPages: [] as BookPageItem[],
        chapterStarts: {} as Record<BookChapterKey, number>,
      };
    }
    const pages: BookPageItem[] = [{ kind: 'cover', pageNumber: 1 }];
    const starts = {} as Record<BookChapterKey, number>;
    for (const tab of CHAPTER_TABS) {
      starts[tab.key] = pages.length;
      for (const sec of activeBook[tab.key]) {
        pages.push({
          kind: 'section',
          chapterKey: tab.key,
          chapterLabel: tab.label,
          section: sec,
          pageNumber: pages.length + 1,
        });
      }
    }
    return { bookPages: pages, chapterStarts: starts };
  }, [activeBook]);

  const turnBookPage = (direction: -1 | 1) => {
    if (!bookPages.length) return;
    const isSpread = typeof window !== 'undefined' && window.innerWidth >= 768;
    const step = isSpread ? 2 : 1;
    const prev = bookPageIdxRef.current;
    const base = isSpread ? prev - (prev % 2) : prev;
    const maxBase = isSpread
      ? Math.max(0, bookPages.length - 1 - ((bookPages.length - 1) % 2))
      : bookPages.length - 1;
    const next = Math.max(0, Math.min(maxBase, base + direction * step));
    if (next !== base) {
      bookPageIdxRef.current = next;
      setBookPageIdx(next);
      setPageFlipDir(direction > 0 ? 'next' : 'prev');
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = window.setTimeout(() => setPageFlipDir(null), 260);
    }
  };

  const jumpToBookPage = (idx: number) => {
    const isSpread = typeof window !== 'undefined' && window.innerWidth >= 768;
    const target = Math.max(0, Math.min(bookPages.length - 1, isSpread ? idx - (idx % 2) : idx));
    if (target !== bookPageIdxRef.current) {
      setPageFlipDir(target > bookPageIdxRef.current ? 'next' : 'prev');
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = window.setTimeout(() => setPageFlipDir(null), 260);
    }
    bookPageIdxRef.current = target;
    setBookPageIdx(target);
  };

  bookKeyNavRef.current = {
    isOpen: Boolean(activeBook),
    turn: (delta: number) => turnBookPage(delta > 0 ? 1 : -1),
  };

  const spreadLeftIdx = bookPageIdx - (bookPageIdx % 2);
  const spreadLeftPage = bookPages[spreadLeftIdx];
  const spreadRightPage = bookPages[spreadLeftIdx + 1] ?? null;
  const mobileSinglePage = bookPages[bookPageIdx] ?? bookPages[0];
  const canTurnPrev = bookPageIdx > 0;
  const canTurnNextSpread = spreadLeftIdx + 2 < bookPages.length;
  const canTurnNextMobile = bookPageIdx + 1 < bookPages.length;

  const renderParchmentPage = (
    page: BookPageItem | null,
    side: 'left' | 'right' | 'single',
    book: ProtocolBookDef
  ) => {
    const cornerFlipPrev = (side === 'left' || side === 'single') && canTurnPrev;
    const cornerFlipNext =
      (side === 'right' && canTurnNextSpread) || (side === 'single' && canTurnNextMobile);

    return (
      <div
        className={`relative flex min-h-[430px] md:min-h-[500px] flex-col justify-between bg-[#f6eedb] px-5 py-5 sm:px-7 sm:py-6 text-[#2b1e16] ${
          side === 'left'
            ? 'border-b md:border-b-0 md:border-r border-[#d4c29a] shadow-[inset_-14px_0_24px_-14px_rgba(45,28,12,0.28)]'
            : side === 'right'
              ? 'shadow-[inset_14px_0_24px_-14px_rgba(45,28,12,0.28)]'
              : 'shadow-[inset_10px_0_18px_-12px_rgba(45,28,12,0.22)]'
        }`}
      >
        {!page ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center px-4 py-8">
            <Shield className="h-8 w-8 text-[#7c4d25]/70 mb-3" />
            <div className="font-serif text-lg font-bold text-[#3f1d0b]">Fin du Grimoire</div>
            <p className="mt-2 max-w-xs font-serif text-sm leading-relaxed text-[#4f3929]">
              Tu as parcouru toutes les pages de « {book.title.split(':')[0].trim()} ». Explore les autres
              rayons de la bibliothèque souterraine pour compléter ta maîtrise des protocoles.
            </p>
            <div className="mt-5 font-mono text-xs text-[#6f523b] tabular-nums">
              {readBooks.length} / {PARIS_PROTOCOL_BOOKS.length} grimoires étudiés
            </div>
          </div>
        ) : page.kind === 'cover' ? (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between border-b border-[#d4c29a] pb-2 font-mono text-[11px] uppercase tracking-wider text-[#6f523b]">
                <span>Tome {activeBookIndex + 1} / {PARIS_PROTOCOL_BOOKS.length}</span>
                <span>{book.layerTag}</span>
              </div>

              <h3 className="mt-4 font-serif text-xl sm:text-2xl font-extrabold leading-snug text-[#3f1d0b]">
                {book.title}
              </h3>
              <p className="mt-1 font-serif text-sm italic text-[#5c402c]">{book.subtitle}</p>
              <p className="mt-3 font-mono text-[11px] text-[#6b4423]">{book.ports.join(' · ')}</p>

              <p className="mt-4 border-y border-[#decda7] py-3 font-serif text-sm leading-relaxed text-[#2b1e16]">
                {book.summary}
              </p>
            </div>

            <div>
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#6f523b] mb-2">
                Sommaire du Grimoire
              </div>
              <ol className="space-y-1.5">
                {CHAPTER_TABS.map((tab, tIdx) => {
                  const startIdx = chapterStarts[tab.key] ?? 1;
                  const startPage = bookPages[startIdx];
                  return (
                    <li key={tab.key}>
                      <button
                        type="button"
                        onClick={() => jumpToBookPage(startIdx)}
                        className="group flex w-full items-baseline justify-between gap-2 rounded px-2 py-1 text-left transition-colors hover:bg-[#e9dcc0] cursor-pointer"
                      >
                        <span className="font-serif text-sm font-semibold text-[#3f1d0b] group-hover:text-[#7f1d1d]">
                          {tIdx + 1}. {tab.label}
                        </span>
                        <span className="flex-1 border-b border-dotted border-[#bfa980]" />
                        <span className="font-mono text-xs font-semibold text-[#6b4423] tabular-nums">
                          p. {startPage?.pageNumber ?? startIdx + 1}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col">
            <div className="flex items-center justify-between gap-2 border-b border-[#d4c29a] pb-2 font-mono text-[11px] uppercase tracking-wider text-[#6f523b]">
              <span className="truncate font-bold text-[#7c3f16]">{page.chapterLabel}</span>
              <span className="truncate">{book.title.split(':')[0].trim()}</span>
            </div>

            {page.section && (
              <div className="mt-4 space-y-3">
                <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug text-[#3f1d0b]">
                  {page.section.heading}
                </h3>
                <p className="font-serif text-[14px] leading-relaxed text-[#2b1e16]">
                  {page.section.body}
                </p>

                {page.section.bullets && page.section.bullets.length > 0 && (
                  <ul className="space-y-1.5 pt-1 font-serif text-[13.5px] leading-relaxed text-[#352419]">
                    {page.section.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span className="mt-0.5 text-xs text-[#854d0e]">◆</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {page.section.code && (
                  <pre className="mt-2 overflow-x-auto rounded border border-[#bfa980] bg-[#1c1612] p-3 font-mono text-[11.5px] leading-relaxed text-amber-100 shadow-inner">
                    {page.section.code}
                  </pre>
                )}
              </div>
            )}
          </div>
        )}

        {/* Parchment Folio Footer & Interactive Page-Corner Turn */}
        <div className="mt-5 flex items-center justify-between border-t border-[#decda7] pt-3 font-mono text-[11px] text-[#6f523b] tabular-nums">
          {cornerFlipPrev ? (
            <button
              type="button"
              onClick={() => turnBookPage(-1)}
              className="inline-flex items-center gap-1 font-semibold text-[#5c3618] hover:text-[#7f1d1d] cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Page préc.
            </button>
          ) : (
            <span />
          )}

          <span>
            {page ? `Folio ${page.pageNumber} / ${bookPages.length}` : 'Colophon'}
          </span>

          {cornerFlipNext ? (
            <button
              type="button"
              onClick={() => turnBookPage(1)}
              className="inline-flex items-center gap-1 font-semibold text-[#5c3618] hover:text-[#7f1d1d] cursor-pointer"
            >
              Tourner
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white">
            🥐 Paris 3D · La Crypte des Protocoles
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-300">
            Remonte les Champs-Élysées jusqu’à l’Arc de Triomphe (ZQSD / Flèches + glisser pour regarder), explore la
            bibliothèque cachée et descends dans le Métro Étoile pour remonter dans la rame vers la Terre.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-lg border border-amber-500/40 bg-[#0b2228] px-3 py-2 text-xs font-semibold text-amber-200 tabular-nums">
            📚 Grimoires lus : {readBooks.length} / {PARIS_PROTOCOL_BOOKS.length}
          </div>
          <button
            type="button"
            onClick={() => openGlossary()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/50 bg-[#0b2228] px-3 py-2 text-xs font-semibold text-teal-100 hover:bg-teal-900/60 cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Glossaire
          </button>
          <button
            type="button"
            onClick={() => {
              warpTo(8.2, 15.0, -Math.PI / 2, false, false);
              actionsRef.current.sayPing(
                '🚇 Entrée du Métro Étoile devant toi ! Descends les marches jusqu’au quai et monte dans la rame Ligne 1.'
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-600 cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5" />
            🚇 Entrée du Métro
          </button>
        </div>
      </div>

      {/* 3D Viewport */}
      <div
        ref={viewportRef}
        className="relative h-[min(74dvh,760px)] min-h-[380px] sm:h-[min(86vh,780px)] sm:min-h-[540px] w-full overflow-hidden rounded-xl border-2 border-amber-600/45 bg-[#03050c] shadow-2xl touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} accent="amber" />
        <div
          ref={mountRef}
          className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
        />

        {/* Oppressive Claustrophobic Vignette inside the Dark Staircase */}
        {inDarkStairs && !metroFadeBlack && (
          <div
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 32%, rgba(0,0,0,0.68) 76%, rgba(0,0,0,0.92) 100%)',
            }}
          />
        )}

        {/* Smooth Dark-Tunnel Fade Curtain right before returning to Earth */}
        <div
          className={`pointer-events-none absolute inset-0 z-20 bg-black transition-opacity duration-500 ${
            metroFadeBlack ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Brief Dark Force Field Crossing Ripple Flash */}
        <div
          className={`pointer-events-none absolute inset-0 z-20 bg-purple-950/75 transition-opacity duration-300 ${
            forceFieldFlash ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Defective Parachute Crash Flash Overlay */}
        <div
          className={`pointer-events-none absolute inset-0 z-30 bg-rose-900/80 transition-opacity duration-300 ${
            crashFlash ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Apocalyptic Chaos Crimson Vignette in Hell Observation Bay */}
        {inHellBay && hellChaosMode && (
          <div
            className="pointer-events-none absolute inset-0 z-10 border-4 border-red-500/55 shadow-[inset_0_0_80px_rgba(220,38,38,0.45)]"
          />
        )}

        {/* Parachute Flight Altitude HUD (zero spoilers before actual stall!) */}
        {flightTelemetry && (
          <div className="pointer-events-none absolute left-1/2 top-16 z-30 -translate-x-1/2 rounded-xl border border-cyan-400/75 bg-[#051420]/94 px-4 py-2 text-center shadow-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-cyan-200">
              <Wind className="h-4 w-4 text-cyan-300" />
              <span>{flightTelemetry.packName}</span>
            </div>
            <div className="mt-0.5 font-mono text-xs font-extrabold tabular-nums text-white">
              Altitude : +{flightTelemetry.altitude} m ·{' '}
              {flightTelemetry.stalled ? '⚠️ VOILURE DÉCHIRÉE · CHUTE !' : 'Descente dans les nuages...'}
            </div>
          </div>
        )}

        {/* Defective Parachute Crash Toast */}
        {crashBanner && !flightTelemetry && (
          <div className="pointer-events-none absolute left-1/2 top-16 z-30 w-[min(560px,92%)] -translate-x-1/2 rounded-xl border-2 border-rose-500/80 bg-[#220a10]/95 px-4 py-3 text-center shadow-2xl">
            <div className="text-xs font-bold text-rose-200">{crashBanner}</div>
          </div>
        )}

        {/* 3D Glasses Anaglyph Visor Rim Overlay when worn on face (center completely clear!) */}
        {glassesWorn && !plansModalOpen && (
          <div className="pointer-events-none absolute inset-0 z-10 border-[5px] border-cyan-400/55 shadow-[inset_0_0_24px_rgba(34,211,238,0.22)]">
            <div className="absolute left-0 top-0 h-3 w-12 border-l-4 border-t-4 border-sky-400" />
            <div className="absolute right-0 top-0 h-3 w-12 border-r-4 border-t-4 border-rose-500" />
            <div className="absolute bottom-0 left-0 h-3 w-12 border-b-4 border-l-4 border-sky-400" />
            <div className="absolute bottom-0 right-0 h-3 w-12 border-b-4 border-r-4 border-rose-500" />
          </div>
        )}

        {/* Seated Templar Knight Speech Bubble */}
        {knightSpeech && !knightModalOpen && !vaultModalOpen && !chestModalOpen && !plansModalOpen && !closetModalOpen && !hellDoorModalOpen && !containersLabModalOpen && !closetClueModalOpen && !activeRobot && !activeBook && (
          <div className="pointer-events-none absolute left-1/2 top-14 z-20 w-[min(520px,92%)] -translate-x-1/2 rounded-xl border border-amber-500/70 bg-[#14100d]/95 px-4 py-2.5 shadow-2xl">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 shrink-0 text-amber-400" />
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  Chevalier Jean de Toulix
                </div>
                <div className="text-sm font-medium italic text-amber-100">{knightSpeech}</div>
              </div>
            </div>
          </div>
        )}

        {/* Yoda & Straw Hat Crew Speech Bubble */}
        {cameoSpeech && !knightModalOpen && !vaultModalOpen && !chestModalOpen && !plansModalOpen && !closetModalOpen && !hellDoorModalOpen && !containersLabModalOpen && !closetClueModalOpen && !activeRobot && !activeBook && (
          <div className="pointer-events-none absolute left-1/2 top-14 z-20 w-[min(540px,92%)] -translate-x-1/2 rounded-xl border border-emerald-500/70 bg-[#0b161b]/95 px-4 py-2.5 shadow-2xl">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 shrink-0 text-emerald-400" />
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  {cameoSpeech.speaker}
                </div>
                <div className="text-sm font-medium italic text-slate-100">{cameoSpeech.line}</div>
              </div>
            </div>
          </div>
        )}

        {/* Subtle Top-Left Zone, Torch, Parachute, 3D Glasses & Held Book Badges */}
        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 z-20 flex max-w-[calc(100%-68px)] flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="rounded-lg border border-amber-500/40 bg-[#090d16]/94 px-3 py-1.5 text-xs font-semibold text-amber-100 shadow-lg">
            📍 {zoneLabel}
          </div>
          {hasTorch && (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-orange-500/50 bg-[#1a1008]/94 px-3 py-1.5 text-xs font-semibold text-orange-200 shadow-lg">
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              Torche équipée
            </div>
          )}
          {equippedParachute && !inDeepCity && (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-[#061826]/94 px-3 py-1.5 text-xs font-semibold text-cyan-200 shadow-lg">
              <Wind className="h-3.5 w-3.5 text-cyan-300" />
              {equippedParachute.name}
            </div>
          )}
          {hasGlasses && (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-[#041422]/94 px-3 py-1.5 text-xs font-semibold text-cyan-200 shadow-lg">
              <Glasses className="h-3.5 w-3.5 text-cyan-300" />
              {glassesWorn ? 'Lunettes 3D sur le visage' : 'Lunettes 3D en poche'}
            </div>
          )}
          {heldBook && (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/55 bg-[#0b1e18]/94 px-3 py-1.5 text-xs font-semibold text-emerald-200 shadow-lg">
              <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
              En main : {heldBook.title.split(':')[0].trim()}
            </div>
          )}
          {carriedStone && (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/65 bg-[#1b1407]/94 px-3 py-1.5 text-xs font-semibold text-amber-100 shadow-lg">
              <span style={{ color: carriedStone.cssColor }}>{carriedStone.symbol}</span>
              Pierre en main : {carriedStone.name}
            </div>
          )}
        </div>

        {/* Center-Bottom (Desktop) / Right-Stacked (Mobile) Context Action Prompt, Parachute, 3D Glasses & Book Controls */}
        {!metroRiding &&
          !flightTelemetry &&
          (nearPrompt || heldBook || carriedStone || hasGlasses || (inCavernZone && !inDeepCity && Boolean(equippedParachute))) &&
          !knightModalOpen &&
          !vaultModalOpen &&
          !chestModalOpen &&
          !plansModalOpen &&
          !closetModalOpen &&
          !hellDoorModalOpen &&
          !containersLabModalOpen &&
          !closetClueModalOpen &&
          !activeRobot &&
          !activeBook && (
          <div className="absolute bottom-14 right-2.5 z-20 flex max-h-[48%] max-w-[calc(100%-174px)] flex-wrap items-center justify-end gap-1.5 overflow-y-auto sm:bottom-20 sm:left-1/2 sm:right-auto sm:max-h-none sm:max-w-[92%] sm:-translate-x-1/2 sm:justify-center sm:gap-2 sm:overflow-visible">
            {nearPrompt && (
              <button
                type="button"
                onClick={() => triggerInteractionRef.current(nearPrompt.kind, nearPrompt.book?.id ?? nearPrompt.cameoId)}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-2 rounded-xl border border-amber-400/75 bg-[#0f172a]/96 px-3.5 py-2.5 text-left text-xs font-bold text-amber-100 shadow-2xl hover:bg-amber-950/90 active:bg-amber-500 active:text-slate-950 cursor-pointer"
              >
                <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                <span className="leading-tight">{nearPrompt.label}</span>
              </button>
            )}
            {inHellBay && nearPrompt?.kind !== 'hell_chaos_toggle' && (
              <button
                type="button"
                onClick={() => triggerInteractionRef.current('hell_chaos_toggle')}
                className={`inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold shadow-2xl cursor-pointer ${
                  hellChaosMode
                    ? 'border-red-400 bg-red-600 text-white hover:bg-red-500'
                    : 'border-orange-500/80 bg-[#240a08]/96 text-orange-100 hover:bg-red-950'
                }`}
              >
                <Flame className="h-4 w-4 shrink-0 text-amber-300" />
                <span>{hellChaosMode ? 'Chaos ACTIF' : 'Chaos Apocalyptique'}</span>
              </button>
            )}
            {equippedParachute && inCavernZone && !inDeepCity && nearPrompt?.kind !== 'cliff_parachute_jump' && (
              <button
                type="button"
                onClick={() => triggerInteractionRef.current('cliff_parachute_jump')}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-xl border border-cyan-400/80 bg-[#051d2b]/96 px-3.5 py-2 text-xs font-bold text-cyan-100 shadow-2xl hover:bg-cyan-950/90 cursor-pointer"
              >
                <Wind className="h-4 w-4 shrink-0 text-cyan-300" />
                S’élancer
                <span className="hidden sm:inline"> de la corniche</span>
              </button>
            )}
            {hasTorch && inCavernZone && nearPrompt?.kind !== 'cavern_torch_ledge' && nearPrompt?.kind !== 'cavern_torch_city' && (
              <button
                type="button"
                onClick={() => triggerInteractionRef.current('cavern_drop_torch')}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-xl border border-orange-400/75 bg-[#1b1108]/96 px-3 py-2 text-xs font-bold text-orange-100 shadow-2xl hover:bg-orange-950/90 cursor-pointer"
              >
                <Flame className="h-4 w-4 shrink-0 text-orange-400" />
                <span>Poser la torche</span>
              </button>
            )}
            {hasGlasses && (
              <button
                type="button"
                onClick={() => {
                  const nextWorn = !glassesWorn;
                  setGlassesWorn(nextWorn);
                  if (!nextWorn) {
                    setGlassesPowered(false);
                    setPlansModalOpen(false);
                  }
                  playSound('ok');
                }}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-xl border border-cyan-400/75 bg-[#051829]/96 px-3 py-2 text-xs font-bold text-cyan-100 shadow-2xl hover:bg-cyan-950/90 cursor-pointer"
              >
                <Glasses className="h-4 w-4 shrink-0 text-cyan-300" />
                <span>
                  {glassesWorn ? 'Retirer lunettes' : 'Lunettes 3D'}
                  <span className="hidden sm:inline">{glassesWorn ? ' [G]' : ' sur le visage [G]'}</span>
                </span>
              </button>
            )}
            {hasGlasses && glassesWorn && (
              <button
                type="button"
                onClick={() => {
                  setGlassesPowered(true);
                  setActivePlanId(null);
                  setPlansModalOpen(true);
                  playSound('win');
                }}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-xl border border-sky-300 bg-cyan-500 px-3 py-2 text-xs font-extrabold text-slate-950 shadow-2xl hover:bg-cyan-400 cursor-pointer"
              >
                <Power className="h-4 w-4 shrink-0" />
                <span>
                  Allumer 3D
                  <span className="hidden sm:inline"> [V]</span>
                </span>
              </button>
            )}
            {heldBook && nearPrompt?.kind !== 'read_held' && (
              <button
                type="button"
                onClick={() => triggerInteractionRef.current('read_held')}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-xl border border-emerald-400/75 bg-[#0a221c]/96 px-3.5 py-2 text-xs font-bold text-emerald-100 shadow-2xl hover:bg-emerald-950/90 cursor-pointer"
              >
                <BookOpen className="h-4 w-4 shrink-0 text-emerald-300" />
                <span>
                  <span className="hidden sm:inline">[L] </span>
                  Ouvrir « {heldBook.title.split(':')[0].trim()} »
                </span>
              </button>
            )}
            {heldBook && (
              <button
                type="button"
                onClick={() => setHeldBook(null)}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-xl border border-slate-600/75 bg-[#0f172a]/95 px-3 py-2 text-xs font-semibold text-slate-300 shadow-2xl hover:bg-slate-800 cursor-pointer"
              >
                <span>
                  Reposer
                  <span className="hidden sm:inline"> [R]</span>
                </span>
              </button>
            )}
            {carriedStone && (
              <button
                type="button"
                onClick={() => triggerInteractionRef.current('drop_ledge_stone')}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-xl border border-amber-500/70 bg-[#1a1308]/95 px-3 py-2 text-xs font-semibold text-amber-200 shadow-2xl hover:bg-amber-950 cursor-pointer"
              >
                <span>
                  Poser la pierre
                  <span className="hidden sm:inline"> au sol [R]</span>
                </span>
              </button>
            )}
          </div>
        )}

        {/* Collapsible Bottom Navigation / Waypoint Dock */}
        {!metroRiding && !flightTelemetry && (
          <div className="absolute bottom-2.5 sm:bottom-3 left-1/2 z-20 flex w-[min(900px,94%)] -translate-x-1/2 flex-col items-center">
            <button
              type="button"
              onClick={() => setDockOpen((o) => !o)}
              className={`inline-flex min-h-[38px] sm:min-h-0 items-center gap-1.5 border border-amber-700/70 bg-[#090d16]/95 text-[11px] font-semibold text-amber-100 hover:text-white cursor-pointer ${
                dockOpen ? 'mb-1.5 rounded-t-lg border-b-0 px-3 py-1.5' : 'rounded-lg px-3.5 py-1.5 shadow-lg'
              }`}
            >
              {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
              {dockOpen ? 'Masquer les étapes' : 'Étapes & raccourcis'}
            </button>

            {dockOpen && (
              <div className="max-h-[45dvh] w-full flex flex-wrap items-center justify-center gap-2 overflow-y-auto rounded-xl border border-amber-700/70 bg-[#090d16]/96 p-3 shadow-2xl text-xs">
                <button
                  type="button"
                  onClick={() => warpTo(0, 24, 0, false, false)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer"
                >
                  🌳 Champs-Élysées
                </button>
                <button
                  type="button"
                  onClick={() => warpTo(8.2, 15.0, -Math.PI / 2, false, false)}
                  className="rounded-lg border border-emerald-700/70 bg-emerald-950/70 px-3 py-1.5 font-semibold text-emerald-100 hover:bg-emerald-900/70 cursor-pointer"
                >
                  🚇 Station Métro
                </button>
                <button
                  type="button"
                  onClick={() => warpTo(-38.0, -109.0, 0.48, false, false)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer"
                >
                  🗼 Tour Eiffel
                </button>
                <button
                  type="button"
                  onClick={() => warpTo(1.8, -34.0, -Math.PI / 2, false, false)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer"
                >
                  🏛️ Intérieur de l’Arc
                </button>
                {secretDoorOpen && (
                  <button
                    type="button"
                    onClick={() => warpTo(4.0, -34.0, -Math.PI / 2, true, false)}
                    className="rounded-lg border border-orange-700/60 bg-orange-950/60 px-3 py-1.5 font-semibold text-orange-100 hover:bg-orange-900/60 cursor-pointer"
                  >
                    🔥 Escalier sous l’Arc
                  </button>
                )}
                {hasTorch &&
                  (knightState === 'bone_pile' ||
                    knightState === 'bones_moving' ||
                    knightState === 'reassembling' ||
                    knightState === 'seated' ||
                    knightState === 'aside' ||
                    navRef.current.posX > 20.4) && (
                    <button
                      type="button"
                      onClick={() => warpTo(25.0, -34.0, -Math.PI / 2, true, false)}
                      className="rounded-lg border border-red-700/60 bg-red-950/60 px-3 py-1.5 font-semibold text-red-100 hover:bg-red-900/60 cursor-pointer"
                    >
                      ⚔️ Salle du Templier
                    </button>
                  )}
                {vaultUnlocked && (
                  <button
                    type="button"
                    onClick={() => warpTo(44.0, -34.0, -Math.PI / 2, true, false)}
                    className="rounded-lg border border-amber-500/60 bg-amber-950/70 px-3 py-1.5 font-semibold text-amber-100 hover:bg-amber-900/70 cursor-pointer"
                  >
                    📚 Bibliothèque des Protocoles
                  </button>
                )}
                {libBookPulled && (
                  <button
                    type="button"
                    onClick={() => warpTo(77.0, -18.5, Math.PI, true, false)}
                    className="rounded-lg border border-rose-600/60 bg-rose-950/70 px-3 py-1.5 font-semibold text-rose-100 hover:bg-rose-900/70 cursor-pointer"
                  >
                    🕳️ Couloir Obscur 01
                  </button>
                )}
                {libDoor1Open && (
                  <button
                    type="button"
                    onClick={() => warpTo(77.0, 21.0, Math.PI, true, false)}
                    className="rounded-lg border border-purple-500/60 bg-purple-950/70 px-3 py-1.5 font-semibold text-purple-100 hover:bg-purple-900/70 cursor-pointer"
                  >
                    🔮 Couloir Profond 2
                  </button>
                )}
                {visitedCavern && (
                  <button
                    type="button"
                    onClick={() => warpTo(77.0, 71.0, Math.PI, true, false, false)}
                    className="rounded-lg border border-emerald-500/60 bg-emerald-950/70 px-3 py-1.5 font-semibold text-emerald-100 hover:bg-emerald-900/70 cursor-pointer"
                  >
                    🌿 Corniche Nuages
                  </button>
                )}
                {visitedDeepCity && (
                  <button
                    type="button"
                    onClick={() => warpTo(77.0, 82.0, Math.PI, true, false, true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/60 bg-cyan-950/70 px-3 py-1.5 font-semibold text-cyan-100 hover:bg-cyan-900/70 cursor-pointer"
                  >
                    🧸 Cité Oursons (-232 m)
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {!metroRiding &&
          !flightTelemetry &&
          !knightModalOpen &&
          !vaultModalOpen &&
          !chestModalOpen &&
          !plansModalOpen &&
          !closetModalOpen &&
          !hellDoorModalOpen &&
          !containersLabModalOpen &&
          !closetClueModalOpen &&
          !activeRobot &&
          !activeBook && <TouchDPad onHold={holdKey} accent="amber" />}

        {/* MODAL 1 : CHEVALIER JEAN DE TOULIX */}
        {knightModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border-2 border-red-600/70 bg-[#141110] p-4 sm:p-6 text-slate-100 shadow-2xl">
              <div className="flex items-start justify-between gap-3 sm:gap-4">
                <div className="flex items-start gap-3">
                  <div className="h-24 w-18 sm:h-32 sm:w-24 shrink-0 overflow-hidden rounded-xl border-2 border-amber-500/70 bg-[#1a1816] shadow-lg flex items-center justify-center">
                    <svg viewBox="0 0 96 128" className="h-full w-full" aria-label="Chevalier squelette Jean de Toulix">
                      <defs>
                        <radialGradient id="cryptBg" cx="50%" cy="38%" r="65%">
                          <stop offset="0%" stopColor="#352d24" />
                          <stop offset="100%" stopColor="#12100e" />
                        </radialGradient>
                        <linearGradient id="skullBone" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#efe6d2" />
                          <stop offset="100%" stopColor="#c4b496" />
                        </linearGradient>
                      </defs>
                      <rect width="96" height="128" fill="url(#cryptBg)" />
                      {/* Cream-white Templar Mantle & Surcoat */}
                      <path d="M6 128 L16 86 Q48 74 80 86 L90 128 Z" fill="#e6dcc6" />
                      <path d="M18 128 L25 90 Q48 82 71 90 L78 128 Z" fill="#efe8d8" />
                      {/* Chainmail Camail Collar */}
                      <path d="M26 92 Q48 80 70 92 L65 76 Q48 70 31 76 Z" fill="#5e6878" stroke="#9aa5b5" strokeWidth="1.2" />
                      {/* Crimson Templar Cross on Chest */}
                      <path d="M44 96 L52 96 L50 104 L58 102 L58 110 L50 108 L52 116 L44 116 L46 108 L38 110 L38 102 L46 104 Z" fill="#9b1c1f" />
                      {/* Gold Throat Clasp */}
                      <rect x="44" y="83" width="8" height="8" rx="1.5" fill="#d4a73c" stroke="#6f4e10" strokeWidth="1" />
                      {/* Cervical Spine */}
                      <rect x="43" y="65" width="10" height="13" rx="2" fill="#cbbba0" />
                      <line x1="43" y1="70" x2="53" y2="70" stroke="#7d6e58" strokeWidth="1.2" />
                      <line x1="43" y1="74" x2="53" y2="74" stroke="#7d6e58" strokeWidth="1.2" />
                      {/* Anatomical Skull */}
                      <path d="M28 40 C28 20, 68 20, 68 40 C68 48, 63 52, 61 57 L59 68 Q48 73 37 68 L35 57 C33 52, 28 48, 28 40 Z" fill="url(#skullBone)" stroke="#8b7b62" strokeWidth="1.2" />
                      {/* Hollow Eye Sockets + Subtle Amber Embers */}
                      <ellipse cx="40" cy="43" rx="5.8" ry="5.2" fill="#0c0d12" />
                      <ellipse cx="56" cy="43" rx="5.8" ry="5.2" fill="#0c0d12" />
                      <circle cx="40" cy="43" r="1.5" fill="#ffae42" />
                      <circle cx="56" cy="43" r="1.5" fill="#ffae42" />
                      {/* Nasal Cavity */}
                      <path d="M48 47 L44.5 54 L51.5 54 Z" fill="#0c0d12" />
                      {/* Teeth & Jawline */}
                      <rect x="39" y="59" width="18" height="6" rx="1.5" fill="#181512" />
                      <path d="M41 59 V65 M44.5 59 V65 M48 59 V65 M51.5 59 V65 M55 59 V65" stroke="#efe6d2" strokeWidth="2.1" />
                    </svg>
                  </div>
                  <div className="space-y-1.5">
                    <div>
                      <h2 className="font-display text-lg sm:text-xl font-extrabold text-amber-300">
                        Chevalier Jean de Toulix
                      </h2>
                      <p className="text-xs text-slate-400">
                        Gardien Templier · Énigme {knightStep + 1} / {KNIGHT_QUESTIONS.length}
                      </p>
                    </div>
                    <blockquote className="rounded-xl border-l-4 border-amber-500 bg-black/45 p-3 text-xs sm:text-sm italic text-amber-100 leading-relaxed">
                      « Halte là, manant. Je suis le chevalier Jean de Toulix, je suis là depuis des temps immémoriaux.
                      Si tu veux passer, tu devras répondre à des énigmes. »
                    </blockquote>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setKnightModalOpen(false)}
                  aria-label="Fermer"
                  className="shrink-0 rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {knightFeedback && (
                <div className="mt-3 rounded-lg border border-emerald-500/50 bg-emerald-950/50 px-3.5 py-2 text-xs font-medium text-emerald-200">
                  {knightFeedback}
                </div>
              )}

              <div className="mt-4">
                <div className="font-display text-base font-bold text-white">
                  {KNIGHT_QUESTIONS[knightStep].prompt}
                </div>
                <div className="mt-3 grid gap-2">
                  {KNIGHT_QUESTIONS[knightStep].choices.map((ch, idx) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => answerKnight(idx)}
                      className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-left text-sm text-slate-100 hover:border-amber-400 hover:bg-amber-950/50 transition-colors cursor-pointer"
                    >
                      <span className="mr-2 font-mono text-xs font-bold text-amber-400">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 2 : PORTE À COMBINAISON DE LA BIBLIOTHÈQUE */}
        {vaultModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-amber-500/70 bg-[#12141a] p-5 sm:p-6 text-slate-100 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/60 bg-amber-950/80 text-amber-300">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-amber-300">
                      Sceau de la Bibliothèque
                    </h2>
                    <p className="text-xs text-slate-400">Combinaison antique à 4 chiffres</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVaultModalOpen(false)}
                  aria-label="Fermer"
                  className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 rounded-xl border border-amber-700/50 bg-[#0a0c10] p-3.5 text-xs leading-relaxed text-amber-100">
                <strong className="text-amber-300">Gravure sur la pierre (aléatoire · Ports IT) :</strong>{' '}
                {portLocks.vault.engraving}
              </div>

              <div className="mt-5 flex items-center justify-center gap-2.5 sm:gap-3">
                {digits.map((d, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center rounded-xl border border-amber-600/60 bg-[#1c1f29] p-1.5 sm:p-2"
                  >
                    <button
                      type="button"
                      onClick={() => cycleDigit(idx, 1)}
                      aria-label={`Augmenter chiffre ${idx + 1}`}
                      className="flex h-11 w-11 items-center justify-center rounded text-amber-300 hover:bg-slate-800 cursor-pointer"
                    >
                      <ChevronUp className="h-5 w-5" />
                    </button>
                    <span className="my-1 font-mono text-2xl font-extrabold text-white tabular-nums w-9 text-center">
                      {d}
                    </span>
                    <button
                      type="button"
                      onClick={() => cycleDigit(idx, -1)}
                      aria-label={`Diminuer chiffre ${idx + 1}`}
                      className="flex h-11 w-11 items-center justify-center rounded text-amber-300 hover:bg-slate-800 cursor-pointer"
                    >
                      <ChevronDown className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>

              {vaultError && (
                <p className="mt-3 text-center text-xs font-medium text-rose-300">{vaultError}</p>
              )}

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setVaultError(`Indice : ${portLocks.vault.hint}`)}
                  className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  💡 Indice
                </button>
                <button
                  type="button"
                  onClick={submitVaultCode}
                  className="min-h-[40px] rounded-lg bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-500 cursor-pointer"
                >
                  Déverrouiller la porte
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 3 : VÉRITABLE GRIMOIRE OUVERT À FEUILLETER (TOURNER LES PAGES) */}
        {activeBook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/86 p-2.5 sm:p-5">
            <div
              className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border-4 p-2 sm:p-3 shadow-2xl"
              style={{
                backgroundColor: activeBook.coverHex,
                borderColor: '#422006',
              }}
            >
              {/* Leather Hardcover Top Bar + Chapter Bookmarks */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2.5 text-amber-100">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <BookOpen className="h-4 w-4 shrink-0 text-amber-300" />
                  <h2 className="font-serif text-base sm:text-lg font-bold text-white truncate">
                    {activeBook.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  {CHAPTER_TABS.map((tab) => {
                    const startIdx = chapterStarts[tab.key] ?? 1;
                    const activeSectionKey =
                      spreadLeftPage?.chapterKey === tab.key || spreadRightPage?.chapterKey === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => jumpToBookPage(startIdx)}
                        className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                          activeSectionKey
                            ? 'bg-amber-400 text-[#2b1e16]'
                            : 'bg-black/35 text-amber-100/90 hover:bg-black/55'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setActiveBook(null)}
                    aria-label="Fermer le grimoire"
                    className="ml-1 rounded border border-white/25 bg-black/40 p-1.5 text-white hover:bg-black/65 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Parchment Book Pages Container (2-page spread on md+, 1-page turn on mobile) */}
              <div
                className={`relative flex-1 overflow-y-auto rounded-lg border border-[#a88d5c] bg-[#f6eedb] transition-transform duration-200 ${
                  pageFlipDir === 'next'
                    ? 'scale-[0.992]'
                    : pageFlipDir === 'prev'
                      ? 'scale-[0.992]'
                      : 'scale-100'
                }`}
              >
                {/* Mobile Single-Page View */}
                <div className="md:hidden">
                  {renderParchmentPage(mobileSinglePage ?? null, 'single', activeBook)}
                </div>

                {/* Desktop Open Two-Page Spread with Central Sewn Spine */}
                <div className="hidden md:grid md:grid-cols-2 relative min-h-full">
                  {renderParchmentPage(spreadLeftPage ?? null, 'left', activeBook)}
                  {renderParchmentPage(spreadRightPage, 'right', activeBook)}
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-gradient-to-r from-[#2c1a0a]/20 via-[#1f1206]/35 to-[#2c1a0a]/20" />
                </div>
              </div>

              {/* Bottom Book Turn-Page Controls + Switching Discovered Tomes */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-amber-100">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!canTurnPrev}
                    onClick={() => turnBookPage(-1)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold ${
                      canTurnPrev
                        ? 'bg-black/45 text-amber-100 hover:bg-black/65 cursor-pointer'
                        : 'bg-black/20 text-amber-200/40 cursor-not-allowed'
                    }`}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Page précédente
                  </button>
                  <button
                    type="button"
                    disabled={!canTurnNextSpread && !canTurnNextMobile}
                    onClick={() => turnBookPage(1)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-bold ${
                      canTurnNextSpread || canTurnNextMobile
                        ? 'bg-amber-400 text-[#2b1e16] hover:bg-amber-300 cursor-pointer'
                        : 'bg-black/20 text-amber-200/40 cursor-not-allowed'
                    }`}
                  >
                    Tourner la page
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <span className="font-mono text-[11px] text-amber-100/85 tabular-nums">
                  ← / → pour feuilleter · {readBooks.length}/{PARIS_PROTOCOL_BOOKS.length} grimoires étudiés
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={unlockedBooks.length <= 1}
                    onClick={() => {
                      if (unlockedBooks.length <= 1 || activeUnlockedIndex < 0) return;
                      const prevIdx =
                        (activeUnlockedIndex - 1 + unlockedBooks.length) % unlockedBooks.length;
                      openBookModal(unlockedBooks[prevIdx]);
                    }}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                      unlockedBooks.length > 1
                        ? 'border-white/25 bg-black/35 text-amber-100 hover:bg-black/60 cursor-pointer'
                        : 'border-white/10 bg-black/15 text-amber-100/40 cursor-not-allowed'
                    }`}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Tome préc.
                  </button>
                  <button
                    type="button"
                    disabled={unlockedBooks.length <= 1}
                    onClick={() => {
                      if (unlockedBooks.length <= 1 || activeUnlockedIndex < 0) return;
                      const nextIdx = (activeUnlockedIndex + 1) % unlockedBooks.length;
                      openBookModal(unlockedBooks[nextIdx]);
                    }}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                      unlockedBooks.length > 1
                        ? 'border-white/25 bg-black/35 text-amber-100 hover:bg-black/60 cursor-pointer'
                        : 'border-white/10 bg-black/15 text-amber-100/40 cursor-not-allowed'
                    }`}
                  >
                    Tome suiv.
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 4 : CADENAS À CODE DU COFFRE DE LA PETITE SALLE */}
        {chestModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 p-3 sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-cyan-500/70 bg-[#0b1320] p-5 sm:p-6 text-slate-100 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/60 bg-cyan-950/80 text-cyan-300">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-cyan-300">
                      Coffre Verrouillé · Petite Salle
                    </h2>
                    <p className="text-xs text-slate-400">Code de sécurité à 4 chiffres</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setChestModalOpen(false)}
                  aria-label="Fermer"
                  className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 rounded-xl border border-cyan-700/50 bg-[#060b14] p-3.5 text-xs leading-relaxed text-cyan-100">
                <strong className="text-cyan-300">Serrure port informatique (aléatoire) :</strong>{' '}
                {portLocks.chest.engraving}
              </div>

              <div className="mt-5 flex items-center justify-center gap-2.5 sm:gap-3">
                {chestDigits.map((d, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center rounded-xl border border-cyan-600/60 bg-[#121d2f] p-1.5 sm:p-2"
                  >
                    <button
                      type="button"
                      onClick={() => cycleChestDigit(idx, 1)}
                      aria-label={`Augmenter chiffre coffre ${idx + 1}`}
                      className="flex h-11 w-11 items-center justify-center rounded text-cyan-300 hover:bg-slate-800 cursor-pointer"
                    >
                      <ChevronUp className="h-5 w-5" />
                    </button>
                    <span className="my-1 font-mono text-2xl font-extrabold text-white tabular-nums w-9 text-center">
                      {d}
                    </span>
                    <button
                      type="button"
                      onClick={() => cycleChestDigit(idx, -1)}
                      aria-label={`Diminuer chiffre coffre ${idx + 1}`}
                      className="flex h-11 w-11 items-center justify-center rounded text-cyan-300 hover:bg-slate-800 cursor-pointer"
                    >
                      <ChevronDown className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>

              {chestError && (
                <p className="mt-3 text-center text-xs font-medium text-rose-300">{chestError}</p>
              )}

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setChestError(`Indice : ${portLocks.chest.hint}`)}
                  className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  💡 Indice
                </button>
                <button
                  type="button"
                  onClick={submitChestCode}
                  className="min-h-[40px] rounded-lg bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 cursor-pointer"
                >
                  Ouvrir le coffre
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 5 : MENU HOLOGRAPHIQUE DES LUNETTES 3D (USS ENTERPRISE & ÉTOILE NOIRE) */}
        {plansModalOpen && glassesPowered && (
          <ParisBlueprintModal
            onClose={() => {
              setPlansModalOpen(false);
              setGlassesPowered(false);
            }}
            activePlanId={activePlanId}
            onSelectPlan={(id) => {
              setActivePlanId(id);
              setSelectedCalloutNum(1);
            }}
            selectedCalloutNum={selectedCalloutNum}
            onSelectCallout={setSelectedCalloutNum}
          />
        )}

        {/* MODAL 6 : MÉCANISME DES PIERRES POUR OUVRIR LE PLACARD DES PARACHUTES */}
        {closetClueModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 p-3 sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border-2 border-amber-500/75 bg-[#0b1322] p-5 sm:p-6 text-slate-100 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/60 bg-amber-950/80 text-amber-300">
                    <HelpCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-amber-300">
                      Comment ouvrir le placard des parachutes ?
                    </h2>
                    <p className="text-xs text-slate-400">
                      Pierres runiques correctement placées : {stonesSolvedCount} / 3
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setClosetClueModalOpen(false)}
                  aria-label="Fermer"
                  className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-200">
                <div className="rounded-xl border border-cyan-500/40 bg-[#071526] p-3.5">
                  <strong className="text-cyan-300">Mécanisme de la corniche :</strong> 3 pierres runiques reposent sur le sol rocheux à l’Ouest de la corniche. Déplace chaque pierre jusque sur son <strong>socle gravé correspondant</strong> devant la paroi du placard :
                  <ul className="mt-2 space-y-1.5 text-slate-200">
                    <li>
                      <span className="font-bold text-amber-300">☀ Pierre Solaire (Ambre)</span> → socle Nord (<span className="text-amber-300">☀</span>)
                    </li>
                    <li>
                      <span className="font-bold text-cyan-300">◈ Pierre Abyssale (Cyan)</span> → socle Centre (<span className="text-cyan-300">◈</span>)
                    </li>
                    <li>
                      <span className="font-bold text-emerald-300">▲ Pierre Émeraude (Jade)</span> → socle Sud (<span className="text-emerald-300">▲</span>)
                    </li>
                  </ul>
                </div>
                <div className="rounded-xl border border-emerald-500/40 bg-[#071c19] p-3.5">
                  <strong className="text-emerald-300">Comment déplacer une pierre ?</strong>
                  <p className="mt-1 text-slate-300">
                    Clique directement sur une pierre en 3D puis clique sur le socle souhaité — ou approche-toi et appuie sur <strong>[E]</strong> pour la soulever puis sur <strong>[E]</strong> devant son socle. Dès que les 3 pierres sont alignées, le rocher glisse et ouvre le placard !
                  </p>
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setClosetClueModalOpen(false)}
                  className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
                >
                  Compris · Déplacer les pierres
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 7 : PLACARD SECRET DES PARACHUTES */}
        {closetModalOpen && (
          <ParisParachuteModal
            equippedId={equippedParachute?.id ?? null}
            onClose={() => setClosetModalOpen(false)}
            onSelectParachute={(pack, jumpNow) => {
              setEquippedParachute(pack);
              progressRef.current.equippedParachute = pack;
              setClosetModalOpen(false);
              playSound('ok');
              if (jumpNow) {
                triggerInteractionRef.current('cliff_parachute_jump');
              } else {
                sayPing(
                  `🪂 ${pack.name} équipé ! Approche-toi du bord sud de la corniche et appuie sur [E] (ou « S’élancer ») pour sauter.`
                );
              }
            }}
          />
        )}

        {/* MODAL 8 : BÂTIMENT 1 · LABO CONTENEURS LINUX & WINDOWS + LIEN PLUTON */}
        {containersLabModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 p-3 sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border-2 border-teal-400/75 bg-[#07131a] p-5 sm:p-6 text-slate-100 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-400/60 bg-teal-950/80 text-teal-300">
                    <Box className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg sm:text-xl font-extrabold text-teal-300">
                      🐳 Labo Conteneurs · Linux & Windows (-232 m)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Relié directement aux systèmes d’exploitation sur la planète Pluton
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setContainersLabModalOpen(false)}
                  aria-label="Fermer"
                  className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs leading-relaxed">
                <div className="rounded-xl border border-amber-500/45 bg-[#12161f] p-4 space-y-2">
                  <div className="font-display text-sm font-bold text-amber-300">🐧 Conteneurs Linux</div>
                  <p className="text-slate-300">
                    Isolés nativement par le noyau Linux sans hyperviseur grâce aux <strong>Namespaces</strong> (PID, NET, MNT, UTS, IPC, USER) et aux <strong>cgroups v2</strong> (quotas CPU / RAM / I/O).
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-400">
                    <li>Stockage par couches Copy-on-Write (<strong>OverlayFS</strong>)</li>
                    <li>Moteurs : <strong>Docker Engine</strong> (containerd / runc) &amp; <strong>Podman</strong> (sans démon, rootless)</li>
                  </ul>
                </div>

                <div className="rounded-xl border border-sky-500/45 bg-[#0b1724] p-4 space-y-2">
                  <div className="font-display text-sm font-bold text-sky-300">🪟 Conteneurs Windows & WSL 2</div>
                  <p className="text-slate-300">
                    Les conteneurs natifs Windows utilisent des images de base <strong>Nano Server</strong> ou <strong>Server Core</strong> sous deux modes d’isolation :
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-400">
                    <li><strong>Isolation Processus</strong> : partage le noyau Windows Server de l’hôte (version exacte requise)</li>
                    <li><strong>Isolation Hyper-V</strong> : micro-VM légère par conteneur (noyau isolé)</li>
                    <li><strong>WSL 2</strong> : exécute des conteneurs Linux à pleine vitesse sur un poste Windows</li>
                  </ul>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setContainersLabModalOpen(false);
                    navigatePlanet('pluton');
                  }}
                  className="rounded-lg border border-sky-400/60 bg-sky-950/80 px-4 py-2.5 text-xs font-bold text-sky-200 hover:bg-sky-900 cursor-pointer"
                >
                  🪐 Explorer Pluton (Systèmes Windows & Linux)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setContainersLabModalOpen(false);
                    startBriefing('ctn', 0, 'conteneurs-os');
                  }}
                  className="rounded-lg bg-teal-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-teal-400 cursor-pointer"
                >
                  🐳 Lancer le module & quiz Conteneurs
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 9 : DIGICODE PORT IT · PORTE DES ENFERS (AU BOUT DU COULOIR DES SQUELETTES) */}
        {hellDoorModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/86 p-3 sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-red-500/80 bg-[#18070a] p-5 sm:p-6 text-slate-100 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/70 bg-red-950/90 text-red-300">
                    <Skull className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-red-300">
                      Porte Blindée des Enfers
                    </h2>
                    <p className="text-xs text-slate-400">Code port informatique à 4 chiffres</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setHellDoorModalOpen(false)}
                  aria-label="Fermer"
                  className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 rounded-xl border border-red-700/60 bg-[#0d0305] p-3.5 text-xs leading-relaxed text-red-100">
                <strong className="text-red-300">Gravure infernale (aléatoire) :</strong>{' '}
                {portLocks.hell.engraving}
              </div>

              <div className="mt-5 flex items-center justify-center gap-2.5 sm:gap-3">
                {hellDigits.map((d, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center rounded-xl border border-red-600/60 bg-[#240b10] p-1.5 sm:p-2"
                  >
                    <button
                      type="button"
                      onClick={() => cycleHellDigit(idx, 1)}
                      aria-label={`Augmenter chiffre porte enfer ${idx + 1}`}
                      className="flex h-11 w-11 items-center justify-center rounded text-red-300 hover:bg-red-950 cursor-pointer"
                    >
                      <ChevronUp className="h-5 w-5" />
                    </button>
                    <span className="my-1 font-mono text-2xl font-extrabold text-white tabular-nums w-9 text-center">
                      {d}
                    </span>
                    <button
                      type="button"
                      onClick={() => cycleHellDigit(idx, -1)}
                      aria-label={`Diminuer chiffre porte enfer ${idx + 1}`}
                      className="flex h-11 w-11 items-center justify-center rounded text-red-300 hover:bg-red-950 cursor-pointer"
                    >
                      <ChevronDown className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>

              {hellError && (
                <p className="mt-3 text-center text-xs font-medium text-amber-300">{hellError}</p>
              )}

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setHellError(`Indice : ${portLocks.hell.hint}`)}
                  className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  💡 Indice
                </button>
                <button
                  type="button"
                  onClick={submitHellDoorCode}
                  className="min-h-[40px] rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500 cursor-pointer"
                >
                  Ouvrir vers la baie vitrée
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 10 : Q&A HUMORISTIQUE DES 18 OURSONS CHOCOLAT & GUIMAUVE */}
        {activeRobot && (
          <ParisRobotModal
            robot={activeRobot}
            onClose={() => setActiveRobot(null)}
            onAsked={() => playSound('ok')}
          />
        )}
      </div>

      {/* Bottom Summary Shelf of the 10 Library Protocol Books (must be found & taken in hand first!) */}
      <div className="rounded-xl border border-amber-700/40 bg-[#0b161b] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-amber-200">
            📚 Grimoires cachés dans les rayons de la Bibliothèque{' '}
            {vaultUnlocked ? '(à trouver sur les étagères en 3D)' : '(verrouillés derrière la porte à code)'}
          </h3>
          <span className="text-xs text-slate-400">
            {player.badges.includes('paris_templier')
              ? '⚔️ Épreuve du Templier accomplie'
              : '⚔️ Rencontre Jean de Toulix sous l’Arc'}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2">
          {PARIS_PROTOCOL_BOOKS.map((b) => {
            const isRead = readBooks.includes(b.id);
            const isHeld = heldBook?.id === b.id;
            const canConsult = vaultUnlocked && (isRead || isHeld);
            return (
              <button
                key={b.id}
                type="button"
                disabled={!canConsult}
                onClick={() => openBookModal(b)}
                className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                  canConsult
                    ? isRead
                      ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-100 hover:bg-emerald-900/50 cursor-pointer'
                      : 'border-amber-400/75 bg-amber-950/50 text-amber-100 hover:bg-amber-900/60 cursor-pointer'
                    : 'border-slate-800 bg-slate-950/60 text-slate-500 cursor-not-allowed'
                }`}
              >
                <div className="font-bold truncate">{b.title.split(':')[0].trim()}</div>
                <div className="mt-0.5 text-[10px] opacity-85 truncate">
                  {!vaultUnlocked
                    ? '🔒 Sceau fermé'
                    : isRead
                      ? '✓ Étudié · Relire'
                      : isHeld
                        ? '📖 En main · Ouvrir'
                        : '🔍 À chercher en rayon'}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
