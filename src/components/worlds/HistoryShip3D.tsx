import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Anchor,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  LogOut,
  Monitor,
  Navigation,
  RotateCcw,
  Ship,
  ShoppingBag,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import {
  attachStudioEnvironment,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';
import { TouchDPad } from '../common/TouchDPad';
import { HISTORY_ERAS, type JourneyPhase } from './historyShip/eras';
import { ShipAudioEngine } from './historyShip/shipAudio';
import { buildHarborQuay } from './historyShip/buildHarborQuay';
import { buildHorizonLife } from './historyShip/buildHorizonLife';
import { buildShipEras } from './historyShip/buildShipEras';
import {
  createButtonSignTexture,
  createWoodPlankTexture,
  drawGiantScreenCanvas,
} from './historyShip/shipTextures';

const BAYONNE_SHOP_ITEMS = [
  {
    id: 'fog',
    name: 'Bocal de « Brouillard de Haute Mer »',
    price: '4,50 €',
    desc: 'Certifié 100 % vide (si vous voyez quelque chose, c’est de la buée).',
    reply: 'Bocal de brouillard acheté ! Ne l’ouvrez pas en Bretagne, personne ne verrait la différence.',
  },
  {
    id: 'ham',
    name: 'Jambon de Bayonne USB-C',
    price: '29,95 €',
    desc: 'Affiné 12 mois en salle serveur. Plug & Eat, compatible Linux et baguette.',
    reply: 'Jambon USB-C emballé ! Attention : le driver « moutarde.sys » est en option.',
  },
  {
    id: 'beret',
    name: 'Béret basque Wi-Fi 6G',
    price: '19,90 €',
    desc: 'Capte jusqu’à la station orbitale et même Vénus par temps sec.',
    reply: 'Béret Wi-Fi adopté ! Pensez à le pencher à 15° pour optimiser le ping.',
  },
  {
    id: 'wrench',
    name: 'Clé à molette quantique',
    price: '42,00 €',
    desc: 'À la fois vissée et dévissée tant que vous n’ouvrez pas la boîte à outils.',
    reply: 'Clé quantique livrée ! Si elle disparaît, elle est juste dans un autre état.',
  },
  {
    id: 'spray',
    name: 'Spray dégrippe-barrière (Spécial Chauffeur)',
    price: '14,00 €',
    desc: 'Ne fonctionne pas sur les capitaines de port têtus, mais sent le piment d’Espelette.',
    reply: 'Spray en poche ! Le chauffeur du camion vous remercie déjà des yeux.',
  },
  {
    id: 'air',
    name: 'Bouteille d’air marin de l’Adour (1969)',
    price: '7,00 €',
    desc: 'Millésime rare embouteillé le jour du premier message envoyé sur ARPANET.',
    reply: 'Crus d’Adour 1969 ! À respirer très lentement en écoutant les mouettes.',
  },
  {
    id: 'tart',
    name: 'Tarte aux cartes perforées',
    price: '6,50 €',
    desc: 'Recette sans gluten, 80 colonnes bien croustillantes, goût disquette 3"½.',
    reply: 'Bon appétit ! Chaque trou garantit zéro calorie (et parfois une erreur de syntaxe).',
  },
  {
    id: 'sausage',
    name: 'Saucisson au piment d’Espelette anti-bug',
    price: '9,99 €',
    desc: 'Une tranche devant l’écran fait fuir les NullPointerException.',
    reply: 'Saucisson anti-bug prêt ! Également efficace contre les boucles infinies du lundi matin.',
  },
];

export function HistoryShip3D() {
  const { navigatePlanet, sayPing } = useQuest();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<ShipAudioEngine | null>(null);

  const [phase, setPhase] = useState<JourneyPhase>('moored');
  const [onQuay, setOnQuay] = useState<boolean>(true);
  const [eraIdx, setEraIdx] = useState<number>(0);
  const [maxEraReached, setMaxEraReached] = useState<number>(0);
  const [nearConsole, setNearConsole] = useState<boolean>(false);
  const [nearGangway, setNearGangway] = useState<boolean>(false);
  const [nearEarthPortal, setNearEarthPortal] = useState<boolean>(false);
  const [shopOpen, setShopOpen] = useState<boolean>(false);
  const [shopMessage, setShopMessage] = useState<string | null>(null);
  const [insideSalon, setInsideSalon] = useState<boolean>(false);
  const [shipZone, setShipZone] = useState<'quay' | 'pontoon' | 'deck' | 'salon' | 'quarters' | 'stairs' | 'bridge'>('quay');
  const [panelCollapsed, setPanelCollapsed] = useState<boolean>(false);
  const [inThickFog, setInThickFog] = useState<boolean>(false);
  const [stormPhase, setStormPhase] = useState<boolean>(false);
  const [fogProgress, setFogProgress] = useState<number>(0);
  const [screenPowered, setScreenPowered] = useState<boolean>(false);
  const [departProgress, setDepartProgress] = useState<number>(0);
  const [mistFlash, setMistFlash] = useState<boolean>(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [pipBox, setPipBox] = useState<{ w: number; h: number; right: number; top: number }>({
    w: 268,
    h: 168,
    right: 16,
    top: 58,
  });

  const phaseRef = useRef<JourneyPhase>('moored');
  const eraRef = useRef<number>(0);
  const inThickFogRef = useRef<boolean>(false);
  const screenPoweredRef = useRef<boolean>(false);
  const pipBoxRef = useRef(pipBox);
  const keysRef = useRef<Set<string>>(new Set());
  const mistFlashTimerRef = useRef<number | null>(null);

  const shipStateRef = useRef({
    departT: 0,
    openSeaElapsed: 0,
    openSeaT: 0,
    stormAnnounced: false,
    fogAnnounced: false,
    returnT: 0,
    returnStartPos: new THREE.Vector3(),
    returnStartYaw: 0,
    pos: new THREE.Vector3(0, 2.0, 0),
    yaw: 0,
    fogDensity: 0.0022,
    targetFogDensity: 0.0022,
    screenNeedsRedraw: true,
    // Starts cleanly on the concrete quay aligned right beside the gangway at z = -9.4!
    playerLocal: new THREE.Vector3(-9.2, 0, -9.4),
    playerYaw: Math.PI / 2, // Facing +X (directly at the gangway & moored ship!)
    playerPitch: -0.04,
    isAboard: false,
    isOnBridge: false,
    // Smoothed atmospheric interpolation values
    curWaveAmp: 0.72,
    curWaveSpeed: 0.92,
    curStarAlpha: 0.0,
    curRain: 0.0,
    curSkyTop: new THREE.Color(0x1c69b5),
    curSkyHorizon: new THREE.Color(0xbfe2fa),
    curFogCol: new THREE.Color(0xcde4f6),
    curOceanDeep: new THREE.Color(0x053456),
    curOceanShallow: new THREE.Color(0x0d5d7e),
    curOceanSky: new THREE.Color(0xa6cde8),
    curSunDir: new THREE.Vector3(0.55, 0.36, 0.75).normalize(),
    curSunLightCol: new THREE.Color(0xfff4dd),
    curSunLightInt: 2.35,
    curHemiSky: new THREE.Color(0xcce8ff),
    curHemiGround: new THREE.Color(0x1d3f59),
    curHemiInt: 1.05,
    morphPulse: 0,
  });

  useEffect(() => {
    phaseRef.current = phase;
    audioRef.current?.updateEnvironment(eraRef.current, phase !== 'moored');
  }, [phase]);

  useEffect(() => {
    eraRef.current = eraIdx;
    shipStateRef.current.screenNeedsRedraw = true;
    audioRef.current?.updateEnvironment(eraIdx, phaseRef.current !== 'moored');
  }, [eraIdx]);

  useEffect(() => {
    screenPoweredRef.current = screenPowered;
    shipStateRef.current.screenNeedsRedraw = true;
  }, [screenPowered]);

  useEffect(() => {
    pipBoxRef.current = pipBox;
  }, [pipBox]);

  const toggleSound = () => {
    const engine = audioRef.current;
    if (!engine) return;
    engine.ensureStarted();
    const nextMuted = !soundMuted;
    engine.setMuted(nextMuted);
    setSoundMuted(nextMuted);
  };

  const triggerMistPulse = () => {
    setMistFlash(true);
    shipStateRef.current.morphPulse = 1.0;
    if (mistFlashTimerRef.current !== null) window.clearTimeout(mistFlashTimerRef.current);
    mistFlashTimerRef.current = window.setTimeout(() => {
      setMistFlash(false);
    }, 420);
  };

  const stepOntoShip = () => {
    audioRef.current?.ensureStarted();
    const st = shipStateRef.current;
    st.isAboard = true;
    st.isOnBridge = false;
    st.playerLocal.set(-1.8, 0, -9.4);
    st.playerYaw = 0.0; // Facing forward (+Z toward salon & open sea)
    st.playerPitch = 0.02;
    setOnQuay(false);
    setShipZone('deck');
  };

  const disembarkToQuay = () => {
    audioRef.current?.ensureStarted();
    const st = shipStateRef.current;
    if (phaseRef.current !== 'moored') return;
    st.isAboard = false;
    st.isOnBridge = false;
    st.playerLocal.set(-8.6, 0, -9.4);
    st.playerYaw = Math.PI / 2; // Facing back toward ship across gangway
    st.playerPitch = -0.03;
    setOnQuay(true);
    setShipZone('quay');
    sayPing('Vous avez débarqué sur le quai ! Vous pouvez remonter à bord à tout moment par la passerelle.');
  };

  const departHarbor = () => {
    audioRef.current?.ensureStarted();
    const st = shipStateRef.current;
    if (phaseRef.current !== 'moored') return;
    st.isAboard = true;
    st.isOnBridge = true;
    // Place player inside the panoramic upper bridge behind the helm (not exposed on the bow tip!)
    st.playerLocal.set(0, 3.6, 1.4);
    st.playerYaw = 0.0; // Facing strictly bow-forward (+Z / proue) toward the open sea!
    st.playerPitch = -0.1;
    setOnQuay(false);
    setShipZone('bridge');
    st.departT = 0;
    st.openSeaElapsed = 0;
    st.openSeaT = 0;
    st.stormAnnounced = false;
    st.fogAnnounced = false;
    st.targetFogDensity = 0.0022;
    inThickFogRef.current = false;
    setInThickFog(false);
    setStormPhase(false);
    setFogProgress(0);
    setDepartProgress(0);
    setPanelCollapsed(false);
    setPhase('departing');
    audioRef.current?.playShipHorn(true);
    sayPing('Les amarres sont larguées ! Sortie lente étrave en avant vers la haute mer…');
  };

  const activateHistoryScreen = () => {
    audioRef.current?.ensureStarted();
    const st = shipStateRef.current;
    if (phaseRef.current === 'moored') {
      sayPing('Le navire doit d’abord quitter le port et pénétrer dans le brouillard épais en pleine mer.');
      return;
    }
    if (phaseRef.current !== 'post_history' && !inThickFogRef.current) {
      sayPing(
        'L’écran temporel reste verrouillé tant que le navire n’est pas entré dans le banc de brouillard épais en pleine mer.'
      );
      return;
    }
    setScreenPowered(true);
    setEraIdx(0);
    setMaxEraReached(0);
    setPanelCollapsed(false);
    st.targetFogDensity = HISTORY_ERAS[0].atmosphere.salonMistDensity;
    // Place smoothly inside salon facing the giant forward display
    st.isOnBridge = false;
    st.playerLocal.set(0, 0, -1.6);
    st.playerYaw = 0; // Looking toward +Z (screen at z=+5.47)
    st.playerPitch = 0.02;
    setShipZone('salon');
    setPhase('fog_history');
    audioRef.current?.playShipHorn(false);
    audioRef.current?.playEraTransitionWhoosh(0);
    triggerMistPulse();
    sayPing(
      'Écran temporel activé ! Réduisez le panneau à tout moment pour visiter le salon, le quartier des équipages et la passerelle à chaque époque.'
    );
  };

  const goToEra = (nextIdx: number) => {
    audioRef.current?.ensureStarted();
    const clamped = Math.max(0, Math.min(HISTORY_ERAS.length - 1, nextIdx));
    if (clamped === eraRef.current) return;
    setEraIdx(clamped);
    setMaxEraReached((prev) => Math.max(prev, clamped));
    shipStateRef.current.targetFogDensity = HISTORY_ERAS[clamped].atmosphere.salonMistDensity;
    audioRef.current?.playEraTransitionWhoosh(clamped);
    triggerMistPulse();
  };

  const finishHistoryJourney = () => {
    audioRef.current?.ensureStarted();
    const st = shipStateRef.current;
    st.targetFogDensity = 0.0022;
    setEraIdx(0);
    setScreenPowered(false);
    setPhase('post_history');
    triggerMistPulse();
    audioRef.current?.playShipHorn(false);
    sayPing(
      'Le brouillard se dissipe et votre navire moderne reprend sa forme ! Souhaitez-vous rentrer au port de départ ?'
    );
  };

  const returnToPort = () => {
    audioRef.current?.ensureStarted();
    const st = shipStateRef.current;
    if (phaseRef.current === 'moored' || phaseRef.current === 'returning') return;
    // Do NOT snap fog density abruptly — let tick() fade mist, storm & sky gradually over the voyage back!
    st.openSeaElapsed = 0;
    st.openSeaT = 0;
    st.stormAnnounced = false;
    st.fogAnnounced = false;
    inThickFogRef.current = false;
    setInThickFog(false);
    setStormPhase(false);
    setFogProgress(0);
    setPanelCollapsed(false);
    st.returnStartPos.copy(st.pos);
    st.returnStartYaw = st.yaw;
    st.returnT = 0;
    st.isAboard = true;
    st.isOnBridge = true;
    // Place player inside the panoramic upper bridge looking bow-forward into Bayonne harbor!
    st.playerLocal.set(0, 3.6, 1.4);
    st.playerYaw = 0.0; // Facing strictly bow-forward (+Z / proue) during return voyage!
    st.playerPitch = -0.1;
    setOnQuay(false);
    setShipZone('bridge');
    setEraIdx(0);
    setScreenPowered(false);
    setPhase('returning');
    audioRef.current?.playShipHorn(true);
    sayPing('Le brouillard se dissipe peu à peu… Retour lent au port étrave en avant.');
  };

  const keepSailing = () => {
    audioRef.current?.ensureStarted();
    shipStateRef.current.targetFogDensity = 0.0022;
    shipStateRef.current.openSeaElapsed = 0;
    shipStateRef.current.openSeaT = 0;
    shipStateRef.current.stormAnnounced = false;
    shipStateRef.current.fogAnnounced = false;
    inThickFogRef.current = false;
    setInThickFog(false);
    setStormPhase(false);
    setFogProgress(0);
    setPhase('open_sea');
    sayPing('Très bien, nous poursuivons en haute mer ! Une nouvelle tempête et un banc de brouillard approchent.');
  };

  const holdKey = (code: string, active: boolean) => {
    if (active) keysRef.current.add(code);
    else keysRef.current.delete(code);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const audio = new ShipAudioEngine();
    audioRef.current = audio;

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(260, container.clientHeight);
    const isSoftware = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftware);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftware;
    renderer.autoClear = false;

    const updatePipLayout = (w: number, h: number) => {
      const compact = w < 640;
      setPipBox({
        w: compact ? 156 : Math.min(292, Math.floor(w * 0.27)),
        h: compact ? 100 : Math.min(182, Math.floor(h * 0.3)),
        right: compact ? 10 : 16,
        top: compact ? 54 : 58,
      });
    };
    updatePipLayout(width, height);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const scene = new THREE.Scene();
    const clearFogColor = new THREE.Color(0xcde4f6);
    const fog = new THREE.FogExp2(clearFogColor.getHex(), 0.0022);
    scene.fog = fog;
    scene.background = clearFogColor.clone();

    const envTex = attachStudioEnvironment(renderer, scene);
    track(envTex);

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.12, 950);
    const pipCamera = new THREE.PerspectiveCamera(44, 16 / 10, 0.5, 550);

    // ---- Lighting ----
    const hemiLight = new THREE.HemisphereLight(0xcce8ff, 0x1d3f59, 1.05);
    scene.add(hemiLight);

    const sunDir = new THREE.Vector3(0.55, 0.36, 0.75).normalize();
    const sunLight = new THREE.DirectionalLight(0xfff4dd, 2.35);
    sunLight.position.copy(sunDir).multiplyScalar(140);
    if (!isSoftware) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 20;
      sunLight.shadow.camera.far = 260;
      const sc = 48;
      sunLight.shadow.camera.left = -sc;
      sunLight.shadow.camera.right = sc;
      sunLight.shadow.camera.top = sc;
      sunLight.shadow.camera.bottom = -sc;
    }
    scene.add(sunLight);

    // ---- Dynamic Sky Dome with Sun/Moon, Clouds & Starry Night ----
    const skyGeo = track(new THREE.SphereGeometry(540, 32, 20));
    const skyMat = track(
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uSunDir: { value: sunDir.clone() },
          uTopColor: { value: new THREE.Color(0x1c69b5) },
          uHorizonColor: { value: new THREE.Color(0xcde4f6) },
          uFogColor: { value: new THREE.Color(0xcde4f6) },
          uFogBlend: { value: 0.0 },
          uMoonAlpha: { value: 0.0 },
          uTime: { value: 0.0 },
        },
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uSunDir;
          uniform vec3 uTopColor;
          uniform vec3 uHorizonColor;
          uniform vec3 uFogColor;
          uniform float uFogBlend;
          uniform float uMoonAlpha;
          uniform float uTime;
          varying vec3 vWorldPos;
          void main() {
            vec3 dir = normalize(vWorldPos);
            float h = clamp(dir.y, 0.0, 1.0);
            vec3 sky = mix(uHorizonColor, uTopColor, pow(h, 0.55));
            float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
            vec3 discCol = mix(vec3(1.0, 0.94, 0.78), vec3(0.86, 0.93, 1.0), uMoonAlpha);
            sky += discCol * pow(sunDot, 220.0) * 1.45;
            sky += discCol * pow(sunDot, 16.0) * 0.25;
            // Subtle drifting horizon cloud bands
            float cloud = sin(dir.x * 7.5 + uTime * 0.04) * cos(dir.z * 6.0 - uTime * 0.025);
            float cloudMask = smoothstep(0.18, 0.85, cloud) * smoothstep(0.02, 0.28, h) * (1.0 - smoothstep(0.45, 0.9, h));
            sky = mix(sky, mix(uHorizonColor, vec3(0.95, 0.97, 1.0), 0.35), cloudMask * 0.24 * (1.0 - uFogBlend * 0.7));
            gl_FragColor = vec4(mix(sky, uFogColor, clamp(uFogBlend, 0.0, 1.0)), 1.0);
          }
        `,
      })
    );
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // 900 procedural stars for twilight & Antiquity starry night!
    const starCount = 900;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.12 + Math.random() * 0.88);
      const r = 460;
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = track(
      new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, transparent: true, opacity: 0.0, depthWrite: false })
    );
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Rain / Sea Spray Streaks for stormy eras
    const rainCount = 650;
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 62;
      rainPos[i * 3 + 1] = Math.random() * 28;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 62;
    }
    const rainGeo = track(new THREE.BufferGeometry());
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = track(
      new THREE.PointsMaterial({ color: 0xcbe4f7, size: 0.24, transparent: true, opacity: 0.0, depthWrite: false })
    );
    const rainPoints = new THREE.Points(rainGeo, rainMat);
    scene.add(rainPoints);

    // Big dark billowing storm clouds (cumulonimbus anvil bank looming during open-sea storm & Era 3)
    const stormCloudGroup = new THREE.Group();
    const stormCloudMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1e2936,
        emissive: 0x0a111a,
        emissiveIntensity: 0.35,
        roughness: 0.96,
        metalness: 0.0,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
    );
    const stormPuffGeo = track(new THREE.IcosahedronGeometry(1, 3));
    const stormClusters: Array<{ grp: THREE.Group; baseX: number; baseZ: number; phase: number }> = [];
    for (let ci = 0; ci < 18; ci++) {
      const cGrp = new THREE.Group();
      const ang = (ci / 18) * Math.PI * 2 + (ci % 2) * 0.14;
      const dist = ci < 6 ? 18 + ci * 7 : 52 + (ci % 5) * 16;
      const bx = Math.cos(ang) * dist;
      const bz = Math.sin(ang) * dist;
      const by = ci < 6 ? 34 + (ci % 3) * 4 : 28 + (ci % 4) * 5;
      const puffs = 5 + (ci % 3);
      for (let pi = 0; pi < puffs; pi++) {
        const pm = new THREE.Mesh(stormPuffGeo, stormCloudMat);
        const rx = 12 + ((ci * 7 + pi * 11) % 10);
        pm.scale.set(rx * 1.45, rx * 0.56, rx * 1.15);
        pm.position.set(
          (pi - (puffs - 1) * 0.5) * 10.5,
          Math.sin(pi * 1.7 + ci) * 3.8,
          Math.cos(pi * 1.3 + ci) * 5.2
        );
        cGrp.add(pm);
      }
      cGrp.position.set(bx, by, bz);
      stormCloudGroup.add(cGrp);
      stormClusters.push({ grp: cGrp, baseX: bx, baseZ: bz, phase: ci * 0.73 });
    }
    stormCloudGroup.visible = false;
    scene.add(stormCloudGroup);

    // Jagged 3D lightning bolts piercing down from dark storm clouds into the ocean
    const lightningGroup = new THREE.Group();
    const boltMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
    );
    const boltHaloMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
    );
    const bolts: THREE.Group[] = [];
    for (let bi = 0; bi < 3; bi++) {
      const bGrp = new THREE.Group();
      const segs = 7;
      let cx = 0;
      let cz = 0;
      const topY = 44;
      const segH = 46 / segs;
      for (let si = 0; si < segs; si++) {
        const nx = cx + (si % 2 === 0 ? 1 : -1) * (1.8 + ((bi * 3 + si) % 3) * 1.4);
        const nz = cz + Math.sin(si * 2.1 + bi) * 2.2;
        const p0 = new THREE.Vector3(cx, topY - si * segH, cz);
        const p1 = new THREE.Vector3(nx, topY - (si + 1) * segH, nz);
        const dirV = p1.clone().sub(p0);
        const core = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.18, 0.28, dirV.length(), 6)),
          boltMat
        );
        core.position.copy(p0).lerp(p1, 0.5);
        core.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirV.clone().normalize());
        const halo = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.65, 0.95, dirV.length(), 6)),
          boltHaloMat
        );
        halo.position.copy(core.position);
        halo.quaternion.copy(core.quaternion);
        bGrp.add(core, halo);
        if (si === 2 || si === 4) {
          const branchEnd = p1.clone().add(new THREE.Vector3((si % 4 === 0 ? 1 : -1) * 5.2, -5.5, 2.4));
          const bDir = branchEnd.clone().sub(p1);
          const branch = new THREE.Mesh(
            track(new THREE.CylinderGeometry(0.08, 0.16, bDir.length(), 5)),
            boltMat
          );
          branch.position.copy(p1).lerp(branchEnd, 0.5);
          branch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bDir.clone().normalize());
          bGrp.add(branch);
        }
        cx = nx;
        cz = nz;
      }
      bGrp.visible = false;
      lightningGroup.add(bGrp);
      bolts.push(bGrp);
    }
    scene.add(lightningGroup);


    // ---- Ultra-Realistic Multi-Octave GLSL Ocean ----
    const oceanGeo = track(
      new THREE.PlaneGeometry(1150, 1150, isSoftware ? 44 : 112, isSoftware ? 44 : 112)
    );
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uWaveAmp: { value: 0.72 },
          uWaveSpeed: { value: 0.92 },
          uSunDir: { value: sunDir.clone() },
          uFogColor: { value: clearFogColor.clone() },
          uFogDensity: { value: 0.0022 },
          uDeepColor: { value: new THREE.Color(0x053456) },
          uShallowColor: { value: new THREE.Color(0x0d5d7e) },
          uSkyColor: { value: new THREE.Color(0xa6cde8) },
        },
        vertexShader: `
          uniform float uTime;
          uniform float uWaveAmp;
          uniform float uWaveSpeed;
          varying vec3 vWorldPos;
          varying float vWaveH;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            float t = uTime * uWaveSpeed;
            float w1 = sin(wp.x * 0.075 + t * 1.1) * cos(wp.z * 0.062 + t * 0.78) * 0.48;
            float w2 = sin(wp.x * 0.16 - wp.z * 0.12 + t * 1.65) * 0.24;
            float w3 = cos(wp.z * 0.27 + wp.x * 0.1 - t * 2.2) * 0.12;
            float w4 = sin((wp.x + wp.z) * 0.39 - t * 2.8) * 0.05;
            float h = (w1 + w2 + w3 + w4) * uWaveAmp;
            wp.y += h;
            vWaveH = h;
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uWaveAmp;
          uniform float uWaveSpeed;
          uniform vec3 uSunDir;
          uniform vec3 uFogColor;
          uniform float uFogDensity;
          uniform vec3 uDeepColor;
          uniform vec3 uShallowColor;
          uniform vec3 uSkyColor;
          varying vec3 vWorldPos;
          varying float vWaveH;
          void main() {
            float t = uTime * uWaveSpeed;
            vec3 viewVec = normalize(cameraPosition - vWorldPos);
            float nx = (cos(vWorldPos.x * 0.075 + t * 1.1) * 0.16
                      + cos(vWorldPos.x * 0.34 - vWorldPos.z * 0.26 + t * 2.2) * 0.09) * uWaveAmp;
            float nz = (sin(vWorldPos.z * 0.062 + t * 0.78) * 0.16
                      + sin(vWorldPos.z * 0.42 + vWorldPos.x * 0.18 - t * 2.5) * 0.09) * uWaveAmp;
            vec3 n = normalize(vec3(-nx, 1.0, -nz));

            float fresnel = pow(1.0 - max(dot(viewVec, n), 0.0), 3.4);
            vec3 waterCol = mix(uDeepColor, uShallowColor, smoothstep(-0.45 * uWaveAmp, 0.55 * uWaveAmp, vWaveH));
            vec3 col = mix(waterCol, uSkyColor, clamp(fresnel * 0.85, 0.0, 0.9));

            vec3 halfV = normalize(normalize(uSunDir) + viewVec);
            float spec = pow(max(dot(n, halfV), 0.0), 130.0);
            float broadSpec = pow(max(dot(n, halfV), 0.0), 20.0);
            col += vec3(1.0, 0.95, 0.85) * (spec * 1.35 + broadSpec * 0.18);

            // Dynamic whitecap foam crests stronger in stormy swells
            float crest = vWaveH / max(0.35, uWaveAmp) + sin(vWorldPos.x * 0.55 + vWorldPos.z * 0.48 + t * 2.3) * 0.12;
            float foam = smoothstep(0.46, 0.76, crest) * clamp(uWaveAmp * 0.65, 0.25, 1.0);
            col = mix(col, vec3(0.9, 0.95, 0.98), foam * 0.58);

            float dist = length(cameraPosition - vWorldPos);
            float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
            gl_FragColor = vec4(mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0)), 1.0);
          }
        `,
      })
    );
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.y = -2.0;
    scene.add(ocean);

    // ---- Ultra-Detailed Harbor & Quay Environment ----
    const harborQuay = buildHarborQuay(scene, isSoftware, track);

    // ---- SHIP GROUP ----
    const shipGroup = new THREE.Group();
    shipGroup.position.set(0, 2.0, 0);
    scene.add(shipGroup);

    const teakTex = track(createWoodPlankTexture('#a47142', '#3c2512', 4, 8));
    const deckMat = track(new THREE.MeshStandardMaterial({ map: teakTex, roughness: 0.78 }));
    const deckFloor = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 0.36, 26.2)), deckMat);
    deckFloor.position.set(0, -0.18, 0);
    deckFloor.receiveShadow = true;
    shipGroup.add(deckFloor);

    const bowDeckShape = new THREE.Shape();
    bowDeckShape.moveTo(-4.3, 0);
    bowDeckShape.quadraticCurveTo(-4.0, 4.2, 0, 6.2);
    bowDeckShape.quadraticCurveTo(4.0, 4.2, 4.3, 0);
    bowDeckShape.closePath();
    const bowDeckGeo = track(
      new THREE.ExtrudeGeometry(bowDeckShape, { depth: 0.36, bevelEnabled: false })
    );
    bowDeckGeo.rotateX(Math.PI / 2);
    bowDeckGeo.translate(0, 0, 13.0);
    shipGroup.add(new THREE.Mesh(bowDeckGeo, deckMat));

    // Main Salon / Archive Room Shell (shell hidden on Era 6 open galley while keeping central console!)
    const salonGroup = new THREE.Group();
    shipGroup.add(salonGroup);
    const salonShellGroup = new THREE.Group();
    salonGroup.add(salonShellGroup);

    const salonWallMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.25 })
    );
    const salonTrimMat = track(
      new THREE.MeshStandardMaterial({ color: 0xb48a54, roughness: 0.45, metalness: 0.3 })
    );
    const salonGlassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xbde0ff,
        transparent: true,
        opacity: 0.12,
        roughness: 0.06,
        metalness: 0.35,
        side: THREE.DoubleSide,
      })
    );

    const salonCeil = new THREE.Mesh(track(new THREE.BoxGeometry(6.1, 0.24, 11.2)), salonWallMat);
    salonCeil.position.set(0, 3.34, -0.1);
    salonShellGroup.add(salonCeil);

    for (const sx of [-2.95, 2.95]) {
      const knee = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.92, 11.0)), salonWallMat);
      knee.position.set(sx, 0.46, -0.1);
      const topBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.32, 11.0)), salonTrimMat);
      topBar.position.set(sx, 3.1, -0.1);
      const glass = new THREE.Mesh(track(new THREE.PlaneGeometry(10.8, 2.08)), salonGlassMat);
      glass.rotation.y = Math.PI / 2;
      glass.position.set(sx, 1.98, -0.1);
      salonShellGroup.add(knee, topBar, glass);
      for (const pz of [-5.4, -2.7, 0.0, 2.7, 5.2]) {
        const pillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 3.2, 0.24)), salonTrimMat);
        pillar.position.set(sx, 1.6, pz);
        salonShellGroup.add(pillar);
      }
    }

    for (const ax of [-2.04, 2.04]) {
      const aw = new THREE.Mesh(track(new THREE.BoxGeometry(1.95, 3.25, 0.24)), salonWallMat);
      aw.position.set(ax, 1.62, -5.6);
      salonShellGroup.add(aw);
    }
    const aftHeader = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.72, 0.26)), salonTrimMat);
    aftHeader.position.set(0, 2.9, -5.6);
    salonShellGroup.add(aftHeader);

    // Forward Salon bulkhead split around TWO wide lit doorways leading straight into Crew Quarters!
    const fwdWallCenter = new THREE.Mesh(track(new THREE.BoxGeometry(3.25, 3.25, 0.28)), salonWallMat);
    fwdWallCenter.position.set(0, 1.62, 5.4);
    salonShellGroup.add(fwdWallCenter);
    for (const dx of [-2.22, 2.22]) {
      const doorHdr = new THREE.Mesh(track(new THREE.BoxGeometry(1.38, 0.72, 0.3)), salonTrimMat);
      doorHdr.position.set(dx, 2.9, 5.4);
      salonShellGroup.add(doorHdr);
    }

    // Helper for small illuminated doorway plaques inside the ship
    const makeShipPlaque = (title: string, sub: string) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 128;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#0b1e2e';
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, 500, 116);
      ctx.fillStyle = '#e0f2fe';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 256, 48);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(sub, 256, 92);
      const tex = track(new THREE.CanvasTexture(c));
      tex.colorSpace = THREE.SRGBColorSpace;
      return track(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    };

    const crewPlaqueMat = makeShipPlaque('QUARTIER ÉQUIPAGE', 'COUCHETTES · CARRÉ · ÉPOQUES');
    for (const px of [-2.22, 2.22]) {
      const pSign = new THREE.Mesh(track(new THREE.PlaneGeometry(1.16, 0.3)), crewPlaqueMat);
      pSign.position.set(px, 2.86, 5.22);
      pSign.rotation.y = Math.PI;
      salonShellGroup.add(pSign);
    }
    const bridgePlaque = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.42, 0.36)),
      makeShipPlaque('PASSERELLE ↑', 'TIMONERIE PANORAMIQUE')
    );
    bridgePlaque.position.set(2.35, 2.05, -12.05);
    bridgePlaque.rotation.y = Math.PI;
    shipGroup.add(bridgePlaque);

    // Giant Widescreen Temporal Display inside Salon (sized cleanly so twin side doorways remain open!)
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 1024;
    screenCanvas.height = 512;
    drawGiantScreenCanvas(screenCanvas, false, 0);
    const screenTex = track(new THREE.CanvasTexture(screenCanvas));
    screenTex.colorSpace = THREE.SRGBColorSpace;
    const screenFrame = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.15, 1.88, 0.14)),
      track(new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 }))
    );
    screenFrame.position.set(0, 1.76, 5.18);
    const screenPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(2.96, 1.68)),
      track(new THREE.MeshBasicMaterial({ map: screenTex }))
    );
    screenPlane.rotation.y = Math.PI;
    screenPlane.position.set(0, 1.76, 5.09);
    salonShellGroup.add(screenFrame, screenPlane);

    const salonLight = new THREE.PointLight(0xffebd0, 2.8, 16, 1.4);
    salonLight.position.set(0, 2.9, -0.2);
    salonGroup.add(salonLight);
    const salonDomes: THREE.Mesh[] = [];
    for (const lz of [-3.6, 0.1, 3.5]) {
      const dome = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.18, 10, 8)),
        track(new THREE.MeshBasicMaterial({ color: 0xfff3d4 }))
      );
      dome.position.set(0, 3.16, lz);
      salonDomes.push(dome);
      salonShellGroup.add(dome);
    }

    // ---- Walkable Forward Crew Quarters Shell (Quartier des Équipages, z = 5.4 .. 12.4, y = 0) ----
    const quartersGroup = new THREE.Group();
    shipGroup.add(quartersGroup);
    const qCeil = new THREE.Mesh(track(new THREE.BoxGeometry(6.1, 0.24, 7.1)), salonWallMat);
    qCeil.position.set(0, 3.1, 8.95);
    const qFwd = new THREE.Mesh(track(new THREE.BoxGeometry(6.1, 3.1, 0.28)), salonWallMat);
    qFwd.position.set(0, 1.55, 12.4);
    quartersGroup.add(qCeil, qFwd);
    for (const sx of [-2.95, 2.95]) {
      const qWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 3.1, 7.0)), salonWallMat);
      qWall.position.set(sx, 1.55, 8.9);
      quartersGroup.add(qWall);
      // Warm brass-rimmed circular portholes gazing out at sea & dolphins!
      for (const pz of [7.6, 10.4]) {
        const rim = new THREE.Mesh(
          track(new THREE.TorusGeometry(0.42, 0.06, 8, 18)),
          salonTrimMat
        );
        rim.rotation.y = Math.PI / 2;
        rim.position.set(sx < 0 ? sx + 0.12 : sx - 0.12, 1.75, pz);
        const pGlass = new THREE.Mesh(
          track(new THREE.CircleGeometry(0.38, 16)),
          salonGlassMat
        );
        pGlass.rotation.y = Math.PI / 2;
        pGlass.position.set(sx < 0 ? sx + 0.13 : sx - 0.13, 1.75, pz);
        quartersGroup.add(rim, pGlass);
      }
    }
    const qLight = new THREE.PointLight(0xffe4be, 2.5, 14, 1.35);
    qLight.position.set(0, 2.75, 9.1);
    const qDome = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.18, 10, 8)),
      track(new THREE.MeshBasicMaterial({ color: 0xffeec8 }))
    );
    qDome.position.set(0, 2.95, 9.1);
    quartersGroup.add(qLight, qDome);

    // ---- Starboard Exterior Companionway Staircase (Aft Deck y=0 → Upper Bridge y=3.6) ----
    const stairsGroup = new THREE.Group();
    shipGroup.add(stairsGroup);
    const stairSteps = 14;
    const stairStepMat = track(new THREE.MeshStandardMaterial({ color: 0x8b623c, roughness: 0.8 }));
    const stairRailMat = track(new THREE.MeshStandardMaterial({ color: 0xd1dce8, metalness: 0.85, roughness: 0.25 }));
    for (let si = 0; si < stairSteps; si++) {
      const t = si / (stairSteps - 1);
      const tread = new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 0.08, 0.38)), stairStepMat);
      tread.position.set(2.35, 0.12 + t * 3.42, -12.0 + t * 4.8);
      stairsGroup.add(tread);
    }
    for (const rx of [1.62, 3.08]) {
      const rCurve = new THREE.LineCurve3(
        new THREE.Vector3(rx, 0.95, -12.05),
        new THREE.Vector3(rx, 4.55, -7.2)
      );
      stairsGroup.add(new THREE.Mesh(track(new THREE.TubeGeometry(rCurve, 1, 0.036, 6, false)), stairRailMat));
      for (const frac of [0, 0.5, 1]) {
        const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 0.95, 6)), stairRailMat);
        post.position.set(rx, 0.45 + frac * 3.55, -12.0 + frac * 4.8);
        stairsGroup.add(post);
      }
    }

    // ---- Walkable Panoramic Upper Bridge (Passerelle, y = 3.6) ----
    const bridgeGroup = new THREE.Group();
    bridgeGroup.position.set(0, 3.6, 0);
    shipGroup.add(bridgeGroup);
    // Generic modern rectangular bridge shell (hidden in Era 5 curved oak wheelhouse & Era 6 Antiquity!)
    const bridgeShellGroup = new THREE.Group();
    bridgeGroup.add(bridgeShellGroup);
    const bFloor = new THREE.Mesh(track(new THREE.BoxGeometry(6.6, 0.12, 12.8)), deckMat);
    bFloor.position.set(0, -0.06, -0.9);
    const bRoof = new THREE.Mesh(track(new THREE.BoxGeometry(6.5, 0.22, 10.0)), salonWallMat);
    bRoof.position.set(0, 2.86, 0.5);
    bridgeShellGroup.add(bFloor, bRoof);
    // Panoramic low knee walls + crystal clear wraparound glass windows!
    const bGlassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xbde0ff,
        transparent: true,
        opacity: 0.14,
        roughness: 0.06,
        metalness: 0.35,
        side: THREE.DoubleSide,
      })
    );
    const bFwdKnee = new THREE.Mesh(track(new THREE.BoxGeometry(6.3, 0.95, 0.2)), salonWallMat);
    bFwdKnee.position.set(0, 0.48, 5.38);
    const bFwdGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(6.2, 1.85)), bGlassMat);
    bFwdGlass.position.set(0, 1.88, 5.36);
    bridgeShellGroup.add(bFwdKnee, bFwdGlass);
    for (const sx of [-3.15, 3.15]) {
      const sKnee = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.95, 9.8)), salonWallMat);
      sKnee.position.set(sx, 0.48, 0.5);
      const sGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(9.6, 1.85)), bGlassMat);
      sGlass.rotation.y = Math.PI / 2;
      sGlass.position.set(sx, 1.88, 0.5);
      bridgeShellGroup.add(sKnee, sGlass);
      for (const pz of [-4.4, -0.8, 2.4, 5.3]) {
        const mullion = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 2.8, 0.16)), salonTrimMat);
        mullion.position.set(sx, 1.4, pz);
        bridgeShellGroup.add(mullion);
      }
      // Safety rail along aft open-air bridge balcony
      const bRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.08, 2.9)), stairRailMat);
      bRail.position.set(sx, 1.0, -5.85);
      bridgeShellGroup.add(bRail);
    }
    const bAftLeftRail = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.08, 0.08)), stairRailMat);
    bAftLeftRail.position.set(-0.85, 1.0, -7.25);
    bridgeShellGroup.add(bAftLeftRail);
    for (const ax of [-2.2, 2.2]) {
      const bAftW = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 2.75, 0.18)), salonWallMat);
      bAftW.position.set(ax, 1.38, -4.4);
      bridgeShellGroup.add(bAftW);
    }
    const bLight = new THREE.PointLight(0xdbeafe, 2.4, 14, 1.35);
    bLight.position.set(0, 2.5, 1.2);
    bridgeGroup.add(bLight);

    // Glowing Physical Push-Button Console inside Salon (centered cleanly away from side doorways!)
    const consoleGroup = new THREE.Group();
    consoleGroup.position.set(0, 0, 2.15);
    const pedestal = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.86, 1.02, 0.62)),
      track(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.3 }))
    );
    pedestal.position.y = 0.51;
    const btnRing = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.24, 0.27, 0.08, 20)),
      track(new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.25 }))
    );
    btnRing.position.set(0, 1.05, 0);
    const btnMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x475569,
        emissive: 0x334155,
        emissiveIntensity: 0.35,
        roughness: 0.2,
      })
    );
    const pushBtn = new THREE.Mesh(track(new THREE.CylinderGeometry(0.19, 0.19, 0.16, 20)), btnMat);
    pushBtn.position.set(0, 1.12, 0);
    const signPlate = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.48, 0.36)),
      track(new THREE.MeshBasicMaterial({ map: track(createButtonSignTexture()), side: THREE.DoubleSide }))
    );
    signPlate.position.set(0, 1.58, 0.15);
    signPlate.rotation.y = Math.PI;
    consoleGroup.add(pedestal, btnRing, pushBtn, signPlate);
    salonGroup.add(consoleGroup);

    // ---- Visible Approaching Thick Sea Fog Bank Planes (rolls straight over the bow!) ----
    const seaFogBankGroup = new THREE.Group();
    const mistCanvas = document.createElement('canvas');
    mistCanvas.width = 512;
    mistCanvas.height = 256;
    const mctx = mistCanvas.getContext('2d')!;
    const mGrad = mctx.createRadialGradient(256, 148, 24, 256, 140, 240);
    mGrad.addColorStop(0.0, 'rgba(138, 178, 182, 0.80)');
    mGrad.addColorStop(0.55, 'rgba(98, 134, 140, 0.48)');
    mGrad.addColorStop(1.0, 'rgba(78, 106, 112, 0.0)');
    mctx.fillStyle = mGrad;
    mctx.fillRect(0, 0, 512, 256);
    const mistTex = track(new THREE.CanvasTexture(mistCanvas));
    const mistPlaneMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x8bb6ba,
        map: mistTex,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    for (let mi = 0; mi < 6; mi++) {
      const mp = new THREE.Mesh(track(new THREE.PlaneGeometry(150, 52)), mistPlaneMat);
      mp.position.set((mi % 2 === 0 ? -1 : 1) * (mi * 4), 12 + (mi % 3) * 4, 95 - mi * 14);
      seaFogBankGroup.add(mp);
    }
    // Two eerie low deck-skimming mist ribbons creeping across the bow
    for (let li = 0; li < 2; li++) {
      const lm = new THREE.Mesh(track(new THREE.PlaneGeometry(78, 16)), mistPlaneMat);
      lm.position.set(li === 0 ? -6 : 6, 3.2 + li * 1.4, 24 - li * 18);
      lm.rotation.y = li === 0 ? 0.18 : -0.18;
      seaFogBankGroup.add(lm);
    }
    seaFogBankGroup.visible = false;
    shipGroup.add(seaFogBankGroup);

    // Stern wake spray ribbons
    const wakeMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xe2f1fb,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const wakeLeft = new THREE.Mesh(track(new THREE.PlaneGeometry(3.4, 28)), wakeMat);
    wakeLeft.rotation.x = -Math.PI / 2;
    wakeLeft.position.set(-3.2, -1.9, -27);
    const wakeRight = wakeLeft.clone();
    wakeRight.position.x = 3.2;
    // Dynamic V-shaped bow wave foam wings & subtle hull shadow reflection
    const bowWaveL = new THREE.Mesh(track(new THREE.PlaneGeometry(1.9, 13.5)), wakeMat);
    bowWaveL.rotation.x = -Math.PI / 2;
    bowWaveL.rotation.z = 0.42;
    bowWaveL.position.set(-5.8, -1.86, 12.2);
    const bowWaveR = bowWaveL.clone();
    bowWaveR.rotation.z = -0.42;
    bowWaveR.position.x = 5.8;
    const contactShadow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(12.2, 34.5)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0x020c18,
          transparent: true,
          opacity: 0.36,
          depthWrite: false,
        })
      )
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -1.94, 0.4);
    // Expanding radial chronoshift shockwave ring around ship on era switch
    const chronoRingMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const chronoRing = new THREE.Mesh(track(new THREE.TorusGeometry(14, 0.75, 10, 48)), chronoRingMat);
    chronoRing.rotation.x = Math.PI / 2;
    chronoRing.position.set(0, 1.4, 0);
    shipGroup.add(wakeLeft, wakeRight, bowWaveL, bowWaveR, contactShadow, chronoRing);

    // Build all 7 hyper-detailed ship eras (exterior + salon + bridge + crew quarters!) & horizon wildlife!
    const shipEras = buildShipEras(shipGroup, salonGroup, bridgeGroup, quartersGroup, track);
    const horizonLife = buildHorizonLife(scene, track);

    // ---- Pointer Drag Look & Click ----
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let dragging = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      audio.ensureStarted();
      dragging = true;
      movedDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      movedDist += Math.hypot(dx, dy);
      const st = shipStateRef.current;
      st.playerYaw -= dx * 0.0052;
      st.playerPitch = THREE.MathUtils.clamp(st.playerPitch - dy * 0.0042, -0.72, 0.72);
    };
    const onPointerUp = (e: PointerEvent) => {
      const wasClick = movedDist < 7;
      dragging = false;
      if (!wasClick) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      if (phaseRef.current === 'moored') {
        // Clickable Earth return globe on the barrels pontoon (quai des barils)
        const earthHits = raycaster.intersectObjects([harborQuay.earthPortalGroup], true);
        if (earthHits.length > 0) {
          navigatePlanet('earth');
          return;
        }
        const santaHits = raycaster.intersectObjects([harborQuay.santaGroup], true);
        if (santaHits.length > 0) {
          harborQuay.triggerSantaTalk();
          sayPing("Qu'est-ce que tu fais ici à te promener ? Tu devrais être en bas en train de travailler, non ? ... Moi je me repose ... la Chine c'est loin !!!");
          return;
        }
        const shopHits = raycaster.intersectObjects([harborQuay.kioskGroup], true);
        if (shopHits.length > 0) {
          setShopOpen(true);
          return;
        }
      }
      const hits = raycaster.intersectObjects([pushBtn, signPlate], true);
      if (hits.length > 0 && phaseRef.current !== 'moored') {
        activateHistoryScreen();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.code);
      if (e.code === 'KeyE') {
        audio.ensureStarted();
        const st = shipStateRef.current;
        if (phaseRef.current === 'moored') {
          const distEarth = Math.hypot(
            st.playerLocal.x - 4.2,
            st.playerLocal.z - 31.95
          );
          if (distEarth < 3.6 && !st.isAboard) {
            navigatePlanet('earth');
            return;
          }
          const distGw = Math.hypot(st.playerLocal.x - -5.2, st.playerLocal.z - -9.4);
          const distShop = Math.hypot(st.playerLocal.x - -9.2, st.playerLocal.z - -4.8);
          if (distShop < 4.2 && !st.isAboard) {
            setShopOpen((v) => !v);
          } else if (distGw < 5.5) {
            if (st.isAboard) disembarkToQuay();
            else stepOntoShip();
          }
        } else if (phaseRef.current === 'open_sea' || phaseRef.current === 'post_history') {
          const distBtn = Math.hypot(st.playerLocal.x - 0, st.playerLocal.z - 2.15);
          if (distBtn < 4.8 && !st.isOnBridge) activateHistoryScreen();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(260, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      updatePipLayout(w, h);
    };
    window.addEventListener('resize', onResize);

    // ---- Main Render Loop ----
    let rafId = 0;
    const softwareTimerRef = { current: 0 };
    let lastTime = performance.now();
    let elapsed = 0;
    let lastNearBtn = false;
    let lastNearGw = false;
    let lastNearEarth = false;
    let lastInSalon = false;
    let lastOnQuay = true;
    let lastZone: 'quay' | 'pontoon' | 'deck' | 'salon' | 'quarters' | 'stairs' | 'bridge' = 'quay';
    let lastDepartPct = -1;
    let lastFogPct = -1;
    let lastStormActive = false;
    let disposed = false;

    const tempWorldEye = new THREE.Vector3();
    const tempLookTarget = new THREE.Vector3();
    const tempPipFocus = new THREE.Vector3();
    const targetSunDirVec = new THREE.Vector3();

    const shortestAngleDiff = (from: number, to: number) => {
      let d = (to - from + Math.PI * 3) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      return d;
    };

    // Pure bow-first departure curve: leaves straight ahead (tan=(0,0,+1)), curves smoothly starboard
    // clearing the barrels pier (>5m) and every moored harbor boat (>20m) with zero crabbing or reversal!
    const departCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.0, 2.0, 0.0),
        new THREE.Vector3(0.0, 2.0, 3.2),
        new THREE.Vector3(2.2, 2.0, 7.6),
        new THREE.Vector3(9.0, 2.0, 13.5),
        new THREE.Vector3(21.0, 2.0, 21.8),
        new THREE.Vector3(33.5, 2.0, 34.0),
        new THREE.Vector3(39.5, 2.0, 54.0),
        new THREE.Vector3(40.5, 2.0, 88.0),
        new THREE.Vector3(40.0, 2.0, 142.0),
        new THREE.Vector3(40.0, 2.0, 215.0),
      ],
      false,
      'centripetal'
    );
    let returnCurve: THREE.CatmullRomCurve3 | null = null;
    let lastReturnStart = new THREE.Vector3(9999, 0, 9999);

    // Build a smooth Dubins-style pure bow-first return path from any open-sea pose back into (0, 0) heading +Z
    const buildBowFirstReturnCurve = (startPos: THREE.Vector3, startYaw: number): THREE.CatmullRomCurve3 => {
      const fx = Math.sin(startYaw);
      const fz = Math.cos(startYaw);
      const pts: THREE.Vector3[] = [
        new THREE.Vector3(startPos.x, 2.0, startPos.z),
        new THREE.Vector3(startPos.x + fx * 6.0, 2.0, startPos.z + fz * 6.0),
      ];
      let curX = startPos.x + fx * 6.0;
      let curZ = startPos.z + fz * 6.0;
      let curYaw = startYaw;
      const targetX = 108.0;
      const targetZ = 55.0;
      const ds = 8.0;
      const turnRadius = 42.0;
      const maxTurn = ds / turnRadius;
      for (let i = 0; i < 42; i++) {
        const toTx = targetX - curX;
        const toTz = targetZ - curZ;
        const distT = Math.hypot(toTx, toTz);
        const desiredYaw = Math.atan2(toTx, toTz);
        const diff = shortestAngleDiff(curYaw, desiredYaw);
        if (Math.abs(diff) <= maxTurn && distT < 260) {
          curYaw = desiredYaw;
        } else {
          curYaw += Math.sign(diff) * maxTurn;
        }
        curX += Math.sin(curYaw) * ds;
        curZ += Math.cos(curYaw) * ds;
        if (i % 3 === 2) {
          pts.push(new THREE.Vector3(curX, 2.0, curZ));
        }
        if (Math.hypot(targetX - curX, targetZ - curZ) < 18 && curZ < targetZ + 25) break;
      }
      pts.push(
        new THREE.Vector3(108.0, 2.0, 10.0),
        new THREE.Vector3(104.0, 2.0, -68.0),
        new THREE.Vector3(82.0, 2.0, -118.0),
        new THREE.Vector3(44.0, 2.0, -134.0),
        new THREE.Vector3(10.0, 2.0, -116.0),
        new THREE.Vector3(0.0, 2.0, -74.0),
        new THREE.Vector3(0.0, 2.0, -32.0),
        new THREE.Vector3(0.0, 2.0, 0.0)
      );
      return new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.max(0.001, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const st = shipStateRef.current;
      const curPhase = phaseRef.current;
      const curEra = eraRef.current;
      const eraObj = HISTORY_ERAS[curEra] || HISTORY_ERAS[0];
      const atmo = eraObj.atmosphere;

      if (st.screenNeedsRedraw) {
        drawGiantScreenCanvas(screenCanvas, screenPoweredRef.current, curEra);
        screenTex.needsUpdate = true;
        st.screenNeedsRedraw = false;
      }

      const isMoored = curPhase === 'moored';
      const isMoving = !isMoored;

      if (isMoored) {
        // Completely steady moored hull — zero heave, roll or pitch at the quay!
        st.pos.set(0, 2.0, 0);
        st.yaw = 0;
        wakeLeft.visible = false;
        wakeRight.visible = false;
        bowWaveL.visible = false;
        bowWaveR.visible = false;
        seaFogBankGroup.visible = false;
      } else if (curPhase === 'departing') {
        wakeLeft.visible = true;
        wakeRight.visible = true;
        bowWaveL.visible = true;
        bowWaveR.visible = true;
        seaFogBankGroup.visible = true;
        st.departT = Math.min(1, st.departT + dt / 34.0);
        const t = st.departT;
        // Pure bow-first forward navigation strictly locked to curve tangent — NEVER reverses or crabs sideways!
        const u = THREE.MathUtils.clamp(t * t * (3 - 2 * t) * 0.45 + t * 0.55, 0, 1);
        const pt = departCurve.getPointAt(u);
        const tan = departCurve.getTangentAt(u);
        const targetYaw = Math.atan2(tan.x, tan.z);
        st.yaw = targetYaw;
        st.pos.set(pt.x, 2.0 + Math.sin(elapsed * 0.72) * 0.24 * THREE.MathUtils.smoothstep(t, 0, 0.25), pt.z);
        const s = THREE.MathUtils.smoothstep(t, 0, 1);
        // Fog bank visibly looms ahead on the horizon during departure
        mistPlaneMat.opacity = s * 0.52;
        seaFogBankGroup.position.x = Math.sin(elapsed * 0.35) * 6.5;
        seaFogBankGroup.position.z = 85 - s * 54;
        st.targetFogDensity = 0.0022 + s * 0.0125;
        const pct = Math.round(st.departT * 100);
        if (pct !== lastDepartPct) {
          lastDepartPct = pct;
          setDepartProgress(pct);
        }
        if (st.departT >= 1) {
          st.openSeaElapsed = 0;
          st.openSeaT = 0;
          st.stormAnnounced = false;
          setPhase('open_sea');
          sayPing(
            'Haute mer atteinte ! Le ciel s’assombrit brutalement : une énorme tempête s’abat sur le navire !'
          );
        }
      } else if (curPhase === 'open_sea' || curPhase === 'fog_history' || curPhase === 'post_history') {
        wakeLeft.visible = true;
        wakeRight.visible = true;
        bowWaveL.visible = true;
        bowWaveR.visible = true;
        const cruiseSpeed = 2.8;
        st.pos.x += Math.sin(st.yaw) * cruiseSpeed * dt;
        st.pos.z += Math.cos(st.yaw) * cruiseSpeed * dt;
        if (Math.hypot(st.pos.x, st.pos.z) > 290) {
          st.yaw += 0.08 * dt;
        }
        // Heavy smooth vertical swell heave during storm — ZERO high-frequency shaking/trembling!
        const heavyHeave =
          Math.sin(elapsed * 0.72) * 0.58 * st.curWaveAmp +
          Math.sin(elapsed * 0.41 + 0.9) * 0.22 * st.curWaveAmp;
        st.pos.y = 2.0 + heavyHeave;

        if (curPhase === 'open_sea') {
          st.openSeaElapsed += dt;
          // 0..10s: VIOLENT STORM -> 10..20s: storm fades smoothly into thick oppressive fog!
          const inStormNow = st.openSeaElapsed < 10.5;
          if (inStormNow !== lastStormActive) {
            lastStormActive = inStormNow;
            setStormPhase(inStormNow);
          }
          if (inStormNow) {
            const sFrac = THREE.MathUtils.clamp(st.openSeaElapsed / 10.0, 0, 1);
            st.openSeaT = 0;
            st.targetFogDensity = 0.0085 + sFrac * 0.009;
            seaFogBankGroup.visible = sFrac > 0.65;
            mistPlaneMat.opacity = Math.max(0, (sFrac - 0.65) * 0.85);
            seaFogBankGroup.position.z = 56 - Math.max(0, sFrac - 0.65) * 35;
            const sPct = Math.round(sFrac * 100);
            if (sPct !== lastFogPct) {
              lastFogPct = sPct;
              setFogProgress(sPct);
            }
            if (!st.stormAnnounced && st.openSeaElapsed > 0.4) {
              st.stormAnnounced = true;
              audio.playThunderRumble();
            }
          } else {
            const fogElapsed = st.openSeaElapsed - 10.0;
            st.openSeaT = Math.min(1, fogElapsed / 10.0);
            const fSmooth = THREE.MathUtils.smoothstep(st.openSeaT, 0, 1);
            const fogPulse = Math.sin(elapsed * 0.7) * 0.007 * fSmooth;
            st.targetFogDensity = 0.017 + fSmooth * 0.068 + fogPulse;
            seaFogBankGroup.visible = true;
            seaFogBankGroup.position.x = Math.sin(elapsed * 0.42) * 11.0;
            seaFogBankGroup.position.z = 42 - fSmooth * 56 + Math.cos(elapsed * 0.31) * 5.0;
            mistPlaneMat.opacity = 0.32 + fSmooth * 0.62;
            const fPct = Math.round(st.openSeaT * 100);
            if (fPct !== lastFogPct) {
              lastFogPct = fPct;
              setFogProgress(fPct);
            }
            const thickNow = st.fogDensity >= 0.052;
            if (thickNow !== inThickFogRef.current) {
              inThickFogRef.current = thickNow;
              setInThickFog(thickNow);
              if (thickNow && !st.fogAnnounced) {
                st.fogAnnounced = true;
                audio.playShipHorn(false);
                sayPing(
                  'La tempête s’est tue… un brouillard très épais et oppressant nous enveloppe ! L’écran temporel est déverrouillé [E].'
                );
              }
            }
          }
        } else if (curPhase === 'fog_history') {
          seaFogBankGroup.visible = true;
          seaFogBankGroup.position.x = Math.sin(elapsed * 0.48) * 10.0;
          seaFogBankGroup.position.z = -10 + Math.cos(elapsed * 0.36) * 4.5;
          mistPlaneMat.opacity = 0.68 + Math.sin(elapsed * 0.8) * 0.08;
        } else {
          // post_history: gradually clear visible fog sheets
          mistPlaneMat.opacity = Math.max(0, mistPlaneMat.opacity - dt * 0.25);
          seaFogBankGroup.visible = mistPlaneMat.opacity > 0.02;
        }
      } else if (curPhase === 'returning') {
        wakeLeft.visible = true;
        wakeRight.visible = true;
        bowWaveL.visible = true;
        bowWaveR.visible = true;
        // Gradual fade of fog sheets and density back to clear Bayonne harbor weather (slower calm return!)
        st.returnT = Math.min(1, st.returnT + dt / 40.0);
        const clearEase = THREE.MathUtils.smoothstep(st.returnT, 0, 0.72);
        st.targetFogDensity = THREE.MathUtils.lerp(0.068, 0.0022, clearEase);
        mistPlaneMat.opacity = Math.max(0, (1 - clearEase) * 0.68);
        seaFogBankGroup.visible = mistPlaneMat.opacity > 0.02;

        if (!returnCurve || lastReturnStart.distanceToSquared(st.returnStartPos) > 0.01) {
          lastReturnStart.copy(st.returnStartPos);
          // Smooth Dubins-style pure bow-first turning arc down the eastern channel, arriving straight north (+Z)!
          returnCurve = buildBowFirstReturnCurve(st.returnStartPos, st.returnStartYaw);
        }
        const rawR = st.returnT;
        const uR = THREE.MathUtils.clamp(rawR * rawR * (3 - 2 * rawR) * 0.35 + rawR * 0.65, 0, 1);
        const rPt = returnCurve.getPointAt(uR);
        const rTan = returnCurve.getTangentAt(uR);
        // Bow (+Z) ALWAYS tracks strictly along the forward curve tangent — zero reversal or hairpin pivot!
        st.yaw = Math.atan2(rTan.x, rTan.z);
        st.pos.set(rPt.x, 2.0 + Math.sin(elapsed * 1.1) * 0.14 * (1 - uR), rPt.z);
        if (st.returnT >= 1) {
          st.pos.set(0, 2.0, 0);
          st.yaw = 0;
          st.targetFogDensity = 0.0022;
          mistPlaneMat.opacity = 0;
          seaFogBankGroup.visible = false;
          st.isAboard = true;
          st.isOnBridge = false;
          st.playerLocal.set(-2.2, 0, -9.4);
          st.playerYaw = -Math.PI / 2; // Facing directly out the OPEN gangway onto the quay!
          setOnQuay(false);
          setShipZone('deck');
          setPhase('moored');
          audio.playShipHorn(false);
          sayPing('Navire amarré ! La passerelle est rouverte : marchez à gauche pour débarquer ou cliquez sur « Débarquer sur le quai ».');
        }
      }

      // Morph visual pulse + radial chronoshift shockwave ring + subtle FOV warp!
      st.morphPulse = Math.max(0, st.morphPulse - dt * 1.55);
      const pulseScale = 1 + Math.sin(st.morphPulse * Math.PI) * 0.022;
      shipGroup.scale.set(pulseScale, 1, pulseScale);
      const ringProgress = 1 - st.morphPulse;
      chronoRing.visible = st.morphPulse > 0.01;
      if (chronoRing.visible) {
        const rs = 0.7 + ringProgress * 2.6;
        chronoRing.scale.set(rs, rs, 1);
        chronoRingMat.color.set(eraObj.accent);
        chronoRingMat.opacity = st.morphPulse * 0.78;
      }
      const targetFov = 62 + Math.sin(st.morphPulse * Math.PI) * 4.2;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }


      shipGroup.position.copy(st.pos);
      shipGroup.rotation.y = st.yaw;
      const stormIntensity =
        curPhase === 'open_sea'
          ? st.openSeaElapsed < 10.5
            ? THREE.MathUtils.smoothstep(st.openSeaElapsed, 0, 2.8)
            : THREE.MathUtils.clamp(1 - (st.openSeaElapsed - 10.5) / 8.0, 0, 1)
          : 0;
      // Smooth, majestic ocean-swell pitch & roll — NO jitter/trembling!
      const rollSwell = 0.014 * st.curWaveAmp * (1 + stormIntensity * 0.65);
      const pitchSwell = 0.018 * st.curWaveAmp * (1 + stormIntensity * 0.85);
      shipGroup.rotation.z = isMoored
        ? 0
        : Math.sin(elapsed * 0.56) * rollSwell + Math.sin(elapsed * 0.33 + 1.2) * rollSwell * 0.35;
      shipGroup.rotation.x = isMoored
        ? 0
        : Math.cos(elapsed * 0.68) * pitchSwell + Math.sin(elapsed * 0.39) * pitchSwell * 0.3;
      // Ensure shipGroup.matrixWorld is fresh before localToWorld camera & PiP transforms!
      shipGroup.updateMatrixWorld(true);

      // Hide the entire coast, harbor, hills & channel buoys when in open sea!
      const showCoast =
        curPhase === 'moored' ||
        (curPhase === 'departing' && st.departT < 0.88) ||
        (curPhase === 'returning' && st.returnT > 0.14);
      harborQuay.harbor.visible = showCoast;
      if (showCoast) {
        harborQuay.update(elapsed, isMoored);
      }
      const fogAnxiety =
        curPhase === 'fog_history'
          ? 1.0
          : curPhase === 'open_sea'
          ? THREE.MathUtils.clamp((st.fogDensity - 0.012) / 0.055, 0, 1)
          : curPhase === 'departing'
          ? THREE.MathUtils.clamp((st.departT - 0.65) * 1.1, 0, 0.35)
          : 0;
      // Hide entire bridge, stairs, plaque, salon shelter & crew quarters in Antiquity (Era 6)!
      const hasBridge = curEra !== 6;
      bridgeGroup.visible = hasBridge;
      bridgeShellGroup.visible = curEra < 5;
      stairsGroup.visible = hasBridge;
      bridgePlaque.visible = hasBridge;
      salonShellGroup.visible = hasBridge;
      quartersGroup.visible = hasBridge;
      bLight.color.setHex(curEra === 5 ? 0xffd28e : 0xdbeafe);
      salonDomes.forEach((d) => {
        d.visible = curEra !== 6;
      });
      if (curEra === 6) {
        salonLight.color.setHex(0xffa852);
        salonLight.intensity = 3.1 + Math.sin(elapsed * 11.5) * 0.25 + Math.cos(elapsed * 19.2) * 0.14;
      } else {
        salonLight.color.setHex(0xffebd0);
        salonLight.intensity = 2.8;
      }
      if (!hasBridge && (st.isOnBridge || st.playerLocal.y > 0.05)) {
        st.isOnBridge = false;
        st.playerLocal.set(0, 0, -6.5);
        st.playerYaw = 0;
      }

      // Gate crew speech bubbles strictly so they NEVER show through bulkheads from outside the room!
      const showCrewBubbles = curEra === 6 ? lastZone === 'salon' : lastZone === 'bridge';
      shipEras.update(elapsed, dt, curEra, isMoving, isMoored, fogAnxiety, showCrewBubbles);
      horizonLife.update(elapsed, st.pos, curEra, atmo.skyTraffic, !isMoored, showCoast);

      const wakeS = 0.92 + Math.sin(elapsed * 5) * 0.14;
      wakeLeft.scale.set(wakeS, 1, 1);
      wakeRight.scale.set(wakeS, 1, 1);
      bowWaveL.scale.set(0.88 + Math.sin(elapsed * 6.2) * 0.14, 1, 1);
      bowWaveR.scale.set(0.88 + Math.cos(elapsed * 6.2) * 0.14, 1, 1);

      // Physical button illuminates bright cyan ONLY once deep inside the thick sea fog bank!
      const btnUnlocked =
        (curPhase === 'open_sea' && inThickFogRef.current) || curPhase === 'post_history';
      if (screenPoweredRef.current) {
        btnMat.color.setHex(0x38bdf8);
        btnMat.emissive.setHex(0x0ea5e9);
        btnMat.emissiveIntensity = 0.72;
      } else if (btnUnlocked) {
        btnMat.color.setHex(0x38bdf8);
        btnMat.emissive.setHex(0x0ea5e9);
        btnMat.emissiveIntensity = 1.45 + Math.sin(elapsed * 4.8) * 0.75;
      } else {
        btnMat.color.setHex(0x475569);
        btnMat.emissive.setHex(0x1e293b);
        btnMat.emissiveIntensity = 0.22;
      }

      // ---- Smooth Multi-Zone Player Movement (Quay ↔ Gangway ↔ Deck ↔ Salon ↔ Crew Quarters ↔ Stairs ↔ Upper Bridge!) ----
      const keys = keysRef.current;
      let moveFwd = 0;
      let moveSide = 0;
      if (keys.has('KeyW') || keys.has('KeyZ') || keys.has('ArrowUp')) moveFwd += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) moveFwd -= 1;
      if (keys.has('KeyA') || keys.has('KeyQ')) moveSide -= 1;
      if (keys.has('KeyD')) moveSide += 1;
      if (keys.has('ArrowLeft')) st.playerYaw += dt * 1.95;
      if (keys.has('ArrowRight')) st.playerYaw -= dt * 1.95;

      const speed = 5.4;
      const sinY = Math.sin(st.playerYaw);
      const cosY = Math.cos(st.playerYaw);
      const nextX = st.playerLocal.x + (sinY * moveFwd - cosY * moveSide) * speed * dt;
      const nextZ = st.playerLocal.z + (cosY * moveFwd + sinY * moveSide) * speed * dt;

      let activeZone: 'quay' | 'pontoon' | 'deck' | 'salon' | 'quarters' | 'stairs' | 'bridge' = 'deck';

      const hitsSolidRect = (
        x: number,
        z: number,
        r: number,
        rects: readonly [number, number, number, number][]
      ) => {
        for (let i = 0; i < rects.length; i++) {
          const [x0, x1, z0, z1] = rects[i];
          if (x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r) return true;
        }
        return false;
      };

      const slideAgainstWalls = (
        curX: number,
        curZ: number,
        candX: number,
        candZ: number,
        r: number,
        rects: readonly [number, number, number, number][]
      ): [number, number] => {
        let ox = curX;
        let oz = curZ;
        if (!hitsSolidRect(candX, oz, r, rects)) ox = candX;
        if (!hitsSolidRect(ox, candZ, r, rects)) oz = candZ;
        return [ox, oz];
      };

      const shipWallRects: readonly [number, number, number, number][] =
        curEra === 6
          ? [
              // Open galley deck: NO salon walls & NO crew quarters walls — only benches, drum dais & temporal console!
              [-0.45, 0.45, 1.82, 2.48],
              [-2.82, -1.62, -4.0, 4.3],
              [1.62, 2.82, -4.0, 4.3],
              [-0.65, 0.65, 6.85, 8.6],
            ]
          : [
              // Salon side bulkheads
              [-3.08, -2.82, -5.6, 5.4],
              [2.82, 3.08, -5.6, 5.4],
              // Salon aft wall leaving open center doorway [-1.06, 1.06]
              [-3.08, -1.06, -5.74, -5.46],
              [1.06, 3.08, -5.74, -5.46],
              // Forward center screen bulkhead leaving twin doorways into crew quarters
              [-1.6, 1.6, 5.18, 5.56],
              // Crew quarters side & forward bulkheads (narrowed slightly so side decks easily lead out to the bow!)
              [-3.0, -2.82, 5.4, 12.4],
              [2.82, 3.0, 5.4, 12.4],
              [-3.0, 3.0, 12.26, 12.54],
              // Central temporal button console pedestal
              [-0.45, 0.45, 1.82, 2.48],
              // Banquettes & tables
              [-2.82, -1.94, -4.15, 1.45],
              [1.94, 2.82, -4.15, 1.45],
              [-1.72, -1.04, -2.02, -0.68],
              [1.04, 1.72, -2.02, -0.68],
            ];

      const bridgeWallRects: readonly [number, number, number, number][] = [
        // Wheelhouse aft bulkhead leaving open center doorway [-1.25, 1.25]
        [-3.15, -1.25, -4.54, -4.26],
        [1.25, 3.15, -4.54, -4.26],
      ];

      const pontoonObstacles: readonly [number, number, number, number][] = [
        // Barrels cluster
        [0.15, 1.75, 31.0, 32.6],
        [7.85, 9.45, 35.85, 36.75],
        // Earth return globe pedestal on the barrels pontoon
        [3.65, 4.75, 31.4, 32.5],
        // Crates & jib crane base
        [4.65, 7.4, 35.0, 36.55],
        [10.65, 12.55, 33.05, 34.95],
      ];

      const shoreObstacles: readonly [number, number, number, number][] = [
        // Capitainerie building footprint
        [-29.9, -18.5, -11.5, 2.5],
        // Fish stall kiosk footprint
        [-12.2, -8.6, -7.2, -2.4],
      ];

      if (st.isOnBridge) {
        // Upper Bridge level (y = 3.6): strict wheelhouse walls, open aft balcony, and starboard stairs top!
        const onTopStairs = nextX >= 1.55 && nextX <= 3.1 && nextZ < -7.08 && nextZ >= -12.0;
        if (onTopStairs) {
          st.playerLocal.x = THREE.MathUtils.clamp(nextX, 1.68, 3.0);
          st.playerLocal.z = nextZ;
          const tSt = THREE.MathUtils.clamp((st.playerLocal.z - -12.0) / 4.8, 0, 1);
          st.playerLocal.y = tSt * 3.6;
          if (st.playerLocal.z <= -11.75) {
            st.isOnBridge = false;
            st.playerLocal.y = 0;
          }
          activeZone = 'stairs';
        } else {
          const clampedX = THREE.MathUtils.clamp(nextX, -2.82, 2.82);
          const minZ = st.playerLocal.x >= 1.55 && st.playerLocal.x <= 3.08 ? -7.25 : -7.05;
          const clampedZ = THREE.MathUtils.clamp(nextZ, minZ, 4.18);
          const [rx, rz] = slideAgainstWalls(
            st.playerLocal.x,
            st.playerLocal.z,
            clampedX,
            clampedZ,
            0.28,
            bridgeWallRects
          );
          st.playerLocal.x = rx;
          st.playerLocal.z = rz;
          st.playerLocal.y = 3.6;
          activeZone = st.playerLocal.z > -4.4 ? 'bridge' : 'deck';
        }
        st.isAboard = true;
      } else {
        // Main level (y = 0): Quay, Barrels Pontoon, Gangway, Deck, Stairs, Salon & Crew Quarters!
        const enteringStairs =
          st.playerLocal.x >= 1.6 && st.playerLocal.x <= 3.1 && nextZ >= -12.1 && nextZ <= -7.1 && st.playerLocal.y > 0.1;
        const footOfStairs =
          nextX >= 1.62 && nextX <= 3.08 && nextZ >= -12.0 && nextZ <= -10.8 && st.playerLocal.z <= -11.2 && moveFwd > 0;
        const inGangwayZ = nextZ >= -10.45 && nextZ <= -8.35;
        const isOnQuayOrPontoon =
          isMoored && (st.playerLocal.x <= -6.08 || (st.playerLocal.z >= 29.8 && st.playerLocal.x > -6.08));
        const isOnGangway = isMoored && st.playerLocal.x > -6.12 && st.playerLocal.x < -3.75 && st.playerLocal.z < 29.8;

        const hasBridgeNow = curEra !== 6;
        if (
          hasBridgeNow &&
          (enteringStairs ||
            footOfStairs ||
            (st.playerLocal.y > 0.05 && nextX >= 1.55 && nextX <= 3.15 && nextZ >= -12.1 && nextZ <= -7.1))
        ) {
          st.playerLocal.x = THREE.MathUtils.clamp(nextX, 1.68, 3.0);
          st.playerLocal.z = THREE.MathUtils.clamp(nextZ, -12.05, -7.15);
          const tSt = THREE.MathUtils.clamp((st.playerLocal.z - -12.0) / 4.8, 0, 1);
          st.playerLocal.y = tSt * 3.6;
          if (st.playerLocal.z >= -7.35) {
            st.isOnBridge = true;
            st.playerLocal.y = 3.6;
          }
          activeZone = 'stairs';
        } else if (isMoored && isOnGangway) {
          // Crossing gangway between quay and ship port deck
          st.playerLocal.x = THREE.MathUtils.clamp(nextX, -6.35, -3.45);
          st.playerLocal.z = THREE.MathUtils.clamp(nextZ, -10.45, -8.35);
          st.playerLocal.y = 0;
        } else if (isMoored && isOnQuayOrPontoon) {
          // Can walk onto gangway or onto the wooden barrels pontoon!
          const steppingIntoGangway = inGangwayZ && nextX > -6.12 && st.playerLocal.z < 29.8;
          const insidePontoon = nextZ >= 30.2 && nextZ <= 37.8 && nextX >= -6.4 && nextX <= 12.2;
          if (steppingIntoGangway) {
            st.playerLocal.x = Math.min(nextX, -3.5);
            st.playerLocal.z = THREE.MathUtils.clamp(nextZ, -10.45, -8.35);
            st.playerLocal.y = 0;
          } else if (nextX > -6.12 && nextZ >= 30.2) {
            const cx = THREE.MathUtils.clamp(nextX, -6.4, 12.2);
            const cz = THREE.MathUtils.clamp(nextZ, 30.4, 37.6);
            const [px, pz] = slideAgainstWalls(
              st.playerLocal.x,
              st.playerLocal.z,
              cx,
              cz,
              0.3,
              pontoonObstacles
            );
            st.playerLocal.x = px;
            st.playerLocal.z = pz;
            st.playerLocal.y = 0;
          } else if (insidePontoon) {
            const [px, pz] = slideAgainstWalls(
              st.playerLocal.x,
              st.playerLocal.z,
              nextX,
              nextZ,
              0.3,
              pontoonObstacles
            );
            st.playerLocal.x = px;
            st.playerLocal.z = pz;
            st.playerLocal.y = 0;
          } else {
            const cx = THREE.MathUtils.clamp(nextX, -92.0, -6.12);
            const cz = THREE.MathUtils.clamp(nextZ, -60.0, 46.0);
            const [sx, sz] = slideAgainstWalls(
              st.playerLocal.x,
              st.playerLocal.z,
              cx,
              cz,
              0.35,
              shoreObstacles
            );
            st.playerLocal.x = sx;
            st.playerLocal.z = sz;
            const targetHillLocalY = Math.max(0, harborQuay.getHillGroundY(sx, sz) - 2.0);
            st.playerLocal.y = THREE.MathUtils.lerp(
              st.playerLocal.y,
              targetHillLocalY,
              Math.min(1, dt * 12)
            );
          }
        } else {
          // Strictly aboard ship: allow exiting portside onto gangway when moored, block EVERY bulkhead!
          const leavingToGangway = isMoored && inGangwayZ && nextX < -3.92 && st.playerLocal.z < 29.8;
          if (leavingToGangway) {
            st.playerLocal.x = THREE.MathUtils.clamp(nextX, -6.35, -3.45);
            st.playerLocal.z = THREE.MathUtils.clamp(nextZ, -10.45, -8.35);
          } else {
            // Allow walking across the ENTIRE ship including the full pointed bow (étrave up to z = 18.4)!
            const clampedZ = THREE.MathUtils.clamp(nextZ, -12.1, 18.4);
            const bowT = clampedZ > 13.0 ? THREE.MathUtils.clamp((clampedZ - 13.0) / 6.0, 0, 1) : 0;
            const maxHalfX = clampedZ > 13.0 ? Math.max(0.42, 3.96 * (1 - Math.pow(bowT, 1.55))) : 3.96;
            const clampedX = THREE.MathUtils.clamp(nextX, -maxHalfX, maxHalfX);
            const [rx, rz] = slideAgainstWalls(
              st.playerLocal.x,
              st.playerLocal.z,
              clampedX,
              clampedZ,
              0.24,
              shipWallRects
            );
            st.playerLocal.x = rx;
            st.playerLocal.z = rz;
          }
          st.playerLocal.y = 0;
        }

        const onPontoonNow = isMoored && st.playerLocal.x > -5.9 && st.playerLocal.z >= 29.8;
        st.isAboard = !isMoored || (!onPontoonNow && st.playerLocal.x > -4.85);
        if (onPontoonNow) activeZone = 'pontoon';
        else if (!st.isAboard) activeZone = 'quay';
        else if (st.playerLocal.y > 0.1) activeZone = 'stairs';
        else if (Math.abs(st.playerLocal.x) < 2.82 && st.playerLocal.z >= 5.2) activeZone = 'quarters';
        else if (Math.abs(st.playerLocal.x) < 2.82 && st.playerLocal.z > -5.46 && st.playerLocal.z < 5.2) activeZone = 'salon';
        else activeZone = 'deck';
      }

      const nowOnQuay = !st.isAboard;
      const nowInSalon = activeZone === 'salon';
      const nowNearBtn =
        btnUnlocked &&
        !st.isOnBridge &&
        Math.hypot(st.playerLocal.x - 0, st.playerLocal.z - 2.15) < 4.8;
      const nowNearGw =
        isMoored && !st.isOnBridge && Math.hypot(st.playerLocal.x - -5.2, st.playerLocal.z - -9.4) < 5.5;
      const nowNearEarth =
        isMoored &&
        !st.isAboard &&
        Math.hypot(st.playerLocal.x - 4.2, st.playerLocal.z - 31.95) < 3.6;

      if (activeZone !== lastZone) {
        lastZone = activeZone;
        setShipZone(activeZone);
      }
      if (nowOnQuay !== lastOnQuay) {
        lastOnQuay = nowOnQuay;
        setOnQuay(nowOnQuay);
      }
      if (nowInSalon !== lastInSalon) {
        lastInSalon = nowInSalon;
        setInsideSalon(nowInSalon);
      }
      if (nowNearBtn !== lastNearBtn) {
        lastNearBtn = nowNearBtn;
        setNearConsole(nowNearBtn);
      }
      if (nowNearGw !== lastNearGw) {
        lastNearGw = nowNearGw;
        setNearGangway(nowNearGw);
      }
      if (nowNearEarth !== lastNearEarth) {
        lastNearEarth = nowNearEarth;
        setNearEarthPortal(nowNearEarth);
      }

      const eyeY = st.playerLocal.y + 1.66;
      tempWorldEye.set(st.playerLocal.x, eyeY, st.playerLocal.z);
      shipGroup.localToWorld(tempWorldEye);
      tempLookTarget.set(
        st.playerLocal.x + Math.sin(st.playerYaw) * Math.cos(st.playerPitch) * 6,
        eyeY + Math.sin(st.playerPitch) * 6,
        st.playerLocal.z + Math.cos(st.playerYaw) * Math.cos(st.playerPitch) * 6
      );
      shipGroup.localToWorld(tempLookTarget);
      camera.position.copy(tempWorldEye);
      camera.lookAt(tempLookTarget);

      // ---- Smooth Real-Time Atmospheric, Weather & Ocean Lerp (gradual fade when leaving fog/storm!) ----
      const lerpF = Math.min(
        1,
        dt * (curPhase === 'returning' || curPhase === 'post_history' ? 0.36 : 1.05)
      );
      const useEraAtmo = curPhase === 'fog_history' || curPhase === 'open_sea' || curPhase === 'post_history';
      const inStormSky = curPhase === 'open_sea' && stormIntensity > 0.08;
      const inEerieFog = curPhase === 'fog_history' || (curPhase === 'open_sea' && st.openSeaT > 0.15);

      const targetSkyTop = inStormSky
        ? 0x0b1622
        : useEraAtmo
        ? atmo.skyTop
        : 0x1c69b5;
      const targetSkyHorizon = inStormSky
        ? 0x263848
        : useEraAtmo
        ? atmo.skyHorizon
        : 0xbfe2fa;
      const eeriePulse = Math.sin(elapsed * 0.55) * 0.5 + 0.5;
      const targetFogHex = inStormSky && !inEerieFog
        ? 0x2e4152
        : inEerieFog
        ? eeriePulse > 0.5
          ? 0x4e676b
          : 0x597378
        : useEraAtmo
        ? atmo.fogColor
        : 0xcde4f6;
      const targetOceanDeep = inStormSky ? 0x071a26 : useEraAtmo ? atmo.oceanDeep : 0x053456;
      const targetOceanShallow = inStormSky ? 0x14384a : useEraAtmo ? atmo.oceanShallow : 0x0d5d7e;
      const targetOceanSky = inStormSky ? 0x3b5368 : useEraAtmo ? atmo.oceanSkyReflect : 0xa6cde8;

      // Big majestic rolling waves during storm (slower speed so waves heave instead of jitter!)
      const targetWaveAmp = Math.max(useEraAtmo ? atmo.waveAmp : 0.72, 0.72 + stormIntensity * 2.85);
      const targetWaveSpeed = stormIntensity > 0.1 ? 0.96 : useEraAtmo ? atmo.waveSpeed : 0.92;
      const targetRain = Math.max(useEraAtmo ? atmo.rainIntensity : 0.0, stormIntensity * 1.0);

      st.fogDensity = THREE.MathUtils.lerp(st.fogDensity, st.targetFogDensity, lerpF);
      st.curWaveAmp = THREE.MathUtils.lerp(st.curWaveAmp, targetWaveAmp, lerpF);
      st.curWaveSpeed = THREE.MathUtils.lerp(st.curWaveSpeed, targetWaveSpeed, lerpF);
      st.curStarAlpha = THREE.MathUtils.lerp(st.curStarAlpha, useEraAtmo ? atmo.starAlpha : 0.0, lerpF);
      st.curRain = THREE.MathUtils.lerp(st.curRain, targetRain, lerpF);
      st.curSkyTop.lerp(new THREE.Color(targetSkyTop), lerpF);
      st.curSkyHorizon.lerp(new THREE.Color(targetSkyHorizon), lerpF);
      st.curFogCol.lerp(new THREE.Color(targetFogHex), lerpF);
      st.curOceanDeep.lerp(new THREE.Color(targetOceanDeep), lerpF);
      st.curOceanShallow.lerp(new THREE.Color(targetOceanShallow), lerpF);
      st.curOceanSky.lerp(new THREE.Color(targetOceanSky), lerpF);
      targetSunDirVec.set(atmo.sunDir[0], atmo.sunDir[1], atmo.sunDir[2]).normalize();
      if (!useEraAtmo) targetSunDirVec.set(0.55, 0.36, 0.75).normalize();
      st.curSunDir.lerp(targetSunDirVec, lerpF);
      const targetSunCol = inStormSky ? 0x6b849b : inEerieFog ? 0x9cbec2 : useEraAtmo ? atmo.sunLightColor : 0xfff4dd;
      const targetSunInt = inStormSky
        ? 0.58
        : inEerieFog
        ? 0.68 + Math.sin(elapsed * 0.6) * 0.12
        : useEraAtmo
        ? atmo.sunLightIntensity
        : 2.35;
      const targetHemiSky = inStormSky ? 0x3b5368 : inEerieFog ? 0x6b9296 : useEraAtmo ? atmo.hemiSkyColor : 0xcce8ff;
      const targetHemiInt = inStormSky ? 0.55 : inEerieFog ? 0.62 : useEraAtmo ? atmo.hemiIntensity : 1.05;
      st.curSunLightCol.lerp(new THREE.Color(targetSunCol), lerpF);
      st.curSunLightInt = THREE.MathUtils.lerp(st.curSunLightInt, targetSunInt, lerpF);
      st.curHemiSky.lerp(new THREE.Color(targetHemiSky), lerpF);
      st.curHemiGround.lerp(new THREE.Color(useEraAtmo ? atmo.hemiGroundColor : 0x1d3f59), lerpF);
      st.curHemiInt = THREE.MathUtils.lerp(st.curHemiInt, targetHemiInt, lerpF);

      const fogBlend = THREE.MathUtils.clamp((st.fogDensity - 0.003) / 0.085, 0, 1);

      fog.density = st.fogDensity;
      fog.color.copy(st.curFogCol);
      scene.background = st.curFogCol;

      // Occasional 3D jagged lightning bolts + flashes + thunder during open-sea storm AND stormy 1940–1969 era!
      const eraStormClouds = curEra === 3 && useEraAtmo ? 0.85 : 0.0;
      const departApproachClouds = curPhase === 'departing' ? THREE.MathUtils.smoothstep(st.departT, 0.55, 1.0) * 0.65 : 0.0;
      const stormCloudOpacity = Math.max(stormIntensity * 0.92, eraStormClouds, departApproachClouds);
      stormCloudGroup.visible = stormCloudOpacity > 0.03;
      if (stormCloudGroup.visible) {
        stormCloudGroup.position.set(st.pos.x, 0, st.pos.z);
        stormCloudMat.opacity = stormCloudOpacity;
        stormCloudMat.emissiveIntensity = 0.25;
        for (let ci = 0; ci < stormClusters.length; ci++) {
          const sc = stormClusters[ci];
          sc.grp.position.x = sc.baseX + Math.sin(elapsed * 0.09 + sc.phase) * 8.0;
          sc.grp.position.z = sc.baseZ + Math.cos(elapsed * 0.07 + sc.phase) * 6.0;
        }
      }

      let lightningBoost = 0;
      let boltAlpha = 0;
      if ((curEra === 3 && useEraAtmo) || (curPhase === 'open_sea' && stormIntensity > 0.28)) {
        const period = curPhase === 'open_sea' ? 2.6 : 7.8;
        const boltIdx = Math.floor(elapsed / period);
        const boltPhase = elapsed % period;
        if (boltPhase > 0.0 && boltPhase < 0.34) {
          const flicker = boltPhase < 0.12 ? 1.0 : boltPhase < 0.19 ? 0.28 : Math.sin(((boltPhase - 0.19) / 0.15) * Math.PI);
          lightningBoost = flicker * (curPhase === 'open_sea' ? 4.4 : 3.2);
          boltAlpha = Math.max(0, flicker);
          if (boltPhase < dt * 1.5) audio.playThunderRumble();
          lightningGroup.position.set(st.pos.x, 0, st.pos.z);
          for (let bi = 0; bi < bolts.length; bi++) {
            const show = bi === boltIdx % bolts.length;
            bolts[bi].visible = show;
            if (show) {
              const bAng = st.yaw + ((boltIdx % 3) - 1) * 0.42;
              const bDist = 42 + (boltIdx % 4) * 14;
              bolts[bi].position.set(Math.sin(bAng) * bDist, 0, Math.cos(bAng) * bDist);
              bolts[bi].rotation.y = bAng + 0.5;
            }
          }
        } else {
          for (let bi = 0; bi < bolts.length; bi++) bolts[bi].visible = false;
        }
      } else {
        for (let bi = 0; bi < bolts.length; bi++) bolts[bi].visible = false;
      }
      boltMat.opacity = boltAlpha;
      boltHaloMat.opacity = boltAlpha * 0.42;
      if (stormCloudGroup.visible && boltAlpha > 0.05) {
        stormCloudMat.emissive.setHex(0x60a5fa);
        stormCloudMat.emissiveIntensity = 0.25 + boltAlpha * 0.9;
      } else {
        stormCloudMat.emissive.setHex(0x0a111a);
      }

      sunLight.position.copy(st.curSunDir).multiplyScalar(140);
      sunLight.color.copy(st.curSunLightCol);
      sunLight.intensity = st.curSunLightInt + lightningBoost;
      hemiLight.color.copy(st.curHemiSky);
      hemiLight.groundColor.copy(st.curHemiGround);
      hemiLight.intensity = st.curHemiInt + lightningBoost * 0.55;

      skyMat.uniforms.uTime.value = elapsed;
      skyMat.uniforms.uSunDir.value.copy(st.curSunDir);
      skyMat.uniforms.uTopColor.value.copy(st.curSkyTop);
      skyMat.uniforms.uHorizonColor.value.copy(st.curSkyHorizon);
      skyMat.uniforms.uFogColor.value.copy(st.curFogCol);
      skyMat.uniforms.uFogBlend.value = fogBlend;
      skyMat.uniforms.uMoonAlpha.value = useEraAtmo ? atmo.moonAlpha : 0.0;

      oceanMat.uniforms.uTime.value = elapsed;
      oceanMat.uniforms.uWaveAmp.value = st.curWaveAmp;
      oceanMat.uniforms.uWaveSpeed.value = st.curWaveSpeed;
      oceanMat.uniforms.uSunDir.value.copy(st.curSunDir);
      oceanMat.uniforms.uFogColor.value.copy(st.curFogCol);
      oceanMat.uniforms.uFogDensity.value = st.fogDensity;
      oceanMat.uniforms.uDeepColor.value.copy(st.curOceanDeep);
      oceanMat.uniforms.uShallowColor.value.copy(st.curOceanShallow);
      oceanMat.uniforms.uSkyColor.value.copy(st.curOceanSky);

      skyDome.position.set(st.pos.x, 0, st.pos.z);
      stars.position.set(st.pos.x, 0, st.pos.z);
      starMat.opacity = st.curStarAlpha * (1.0 - fogBlend * 0.85);
      ocean.position.set(Math.floor(st.pos.x / 40) * 40, -2.0, Math.floor(st.pos.z / 40) * 40);

      // Update animated rain particles
      rainMat.opacity = st.curRain * 0.55;
      if (st.curRain > 0.05) {
        rainPoints.position.set(st.pos.x, 0, st.pos.z);
        const rp = rainGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < rainCount; i++) {
          let ry = rp.getY(i) - dt * 28;
          if (ry < -1) ry = 26;
          rp.setY(i, ry);
        }
        rp.needsUpdate = true;
      }

      // ---- PASS 1: Main Player View ----
      const cw = renderer.domElement.clientWidth || width;
      const ch = renderer.domElement.clientHeight || height;
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, cw, ch);
      renderer.clear();
      renderer.render(scene, camera);

      // ---- PASS 2: Scissored PiP Exterior Ship Window (showing clear weather, sky, stars & morph!) ----
      if (curPhase === 'fog_history') {
        const pb = pipBoxRef.current;
        const px = Math.max(4, cw - pb.right - pb.w);
        const py = Math.max(4, ch - pb.top - pb.h);

        const savedFogD = fog.density;
        const savedFogC = fog.color.clone();
        const savedSkyBlend = skyMat.uniforms.uFogBlend.value;
        const savedSkyFogCol = skyMat.uniforms.uFogColor.value.clone();
        const savedOceanD = oceanMat.uniforms.uFogDensity.value;
        const savedOceanC = oceanMat.uniforms.uFogColor.value.clone();
        const savedStarOp = starMat.opacity;

        const pipFogCol = new THREE.Color(atmo.fogColor);
        fog.density = atmo.seaFogDensity;
        fog.color.copy(pipFogCol);
        scene.background = pipFogCol;
        skyMat.uniforms.uFogBlend.value = 0.14;
        skyMat.uniforms.uFogColor.value.copy(pipFogCol);
        oceanMat.uniforms.uFogDensity.value = atmo.seaFogDensity;
        oceanMat.uniforms.uFogColor.value.copy(pipFogCol);
        starMat.opacity = atmo.starAlpha;

        const orbitAngle = elapsed * 0.25 + 0.72;
        const orbitDist = 37;
        const pipLocal = new THREE.Vector3(
          Math.sin(orbitAngle) * orbitDist,
          9.6 + Math.sin(elapsed * 0.6) * 0.8,
          Math.cos(orbitAngle) * orbitDist
        );
        shipGroup.localToWorld(pipLocal);
        tempPipFocus.set(0, 4.2, 0.2);
        shipGroup.localToWorld(tempPipFocus);
        pipCamera.aspect = pb.w / pb.h;
        pipCamera.updateProjectionMatrix();
        pipCamera.position.copy(pipLocal);
        pipCamera.lookAt(tempPipFocus);

        renderer.setScissorTest(true);
        renderer.setViewport(px, py, pb.w, pb.h);
        renderer.setScissor(px, py, pb.w, pb.h);
        renderer.clear(true, true, true);
        renderer.render(scene, pipCamera);
        renderer.setScissorTest(false);

        fog.density = savedFogD;
        fog.color.copy(savedFogC);
        scene.background = savedFogC;
        skyMat.uniforms.uFogBlend.value = savedSkyBlend;
        skyMat.uniforms.uFogColor.value.copy(savedSkyFogCol);
        oceanMat.uniforms.uFogDensity.value = savedOceanD;
        oceanMat.uniforms.uFogColor.value.copy(savedOceanC);
        starMat.opacity = savedStarOp;
      }

      if (isSoftware) {
        scheduleSoftwareFrame(renderer, () => tick(performance.now()), softwareTimerRef);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      if (softwareTimerRef.current) window.clearTimeout(softwareTimerRef.current);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      if (mistFlashTimerRef.current !== null) window.clearTimeout(mistFlashTimerRef.current);
      audio.dispose();
      audioRef.current = null;
      disposables.forEach((d) => {
        try {
          d.dispose();
        } catch {
          // ignore
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [sayPing]);

  const currentEra = HISTORY_ERAS[eraIdx];
  const isAtSea = phase !== 'moored';
  const reachedOrigin = maxEraReached >= HISTORY_ERAS.length - 1;

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            🚢 Navire de l’Histoire de l’Informatique
          </h1>
          <p className="mt-1 max-w-3xl text-xs sm:text-sm text-slate-300">
            Marchez librement entre le quai, le pont, le grand salon, le quartier des équipages et la passerelle panoramique. En pleine mer, dès que le navire pénètre dans un brouillard très épais, activez l’écran temporel pour explorer chaque époque et ses technologies à bord.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              soundMuted
                ? 'border-slate-600 bg-slate-900 text-slate-400 hover:bg-slate-800'
                : 'border-sky-500/60 bg-sky-950/80 text-sky-200 hover:bg-sky-900/70'
            }`}
          >
            {soundMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            {soundMuted ? 'Son coupé' : 'Audio spatialisé'}
          </button>

          {isAtSea && phase !== 'returning' && (
            <button
              type="button"
              onClick={returnToPort}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-600/90 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-500 transition-colors cursor-pointer"
            >
              <Anchor className="h-3.5 w-3.5" />
              Rentrer au port
            </button>
          )}
          <button
            type="button"
            onClick={() => navigatePlanet('earth')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-600/60 bg-[#0b2228] px-3 py-2 text-xs font-semibold text-teal-100 hover:bg-teal-900/60 cursor-pointer"
          >
            🌍 Terre
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet('station')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600/60 bg-[#0b2228] px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer"
          >
            🛰️ Station
          </button>
        </div>
      </div>

      {/* Main 3D Viewport */}
      <div
        ref={viewportRef}
        className="relative game-viewport w-full overflow-hidden rounded-xl border-2 border-sky-700/60 bg-[#081725] shadow-2xl touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

        {/* Subtle luminous mist flash during era transformation */}
        {mistFlash && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 bg-slate-200/50 transition-opacity duration-300"
          />
        )}

        {/* Minimal Top-Left Status Strip + Quick Zone Explorer */}
        <div className="absolute left-3 top-3 z-20 flex flex-col gap-1.5 max-w-[calc(100%-90px)]">
          <div className="pointer-events-none inline-flex w-fit items-center gap-2 rounded-lg border border-sky-500/45 bg-[#071826]/92 px-3 py-1.5 text-xs font-semibold text-sky-100 shadow-md">
            <Navigation className="h-3.5 w-3.5 text-sky-300" />
            {phase === 'moored' &&
              (shipZone === 'quay'
                ? 'Port de Bayonne · Sur le quai'
                : shipZone === 'pontoon'
                ? 'Port de Bayonne · Ponton des barils'
                : shipZone === 'bridge'
                ? 'Port de Bayonne · Passerelle'
                : shipZone === 'quarters'
                ? 'Port de Bayonne · Quartier des équipages'
                : shipZone === 'salon'
                ? 'Port de Bayonne · Grand salon'
                : 'Port de Bayonne · À bord (amarré, sans roulis)')}
            {phase === 'departing' && `Sortie du port de Bayonne · ${departProgress}%`}
            {phase === 'open_sea' &&
              (inThickFog
                ? 'Pleine mer · Brouillard très épais atteint !'
                : stormPhase
                ? `Pleine mer · Énorme tempête ! (${fogProgress}%)`
                : `Pleine mer · Brouillard épais en approche (${fogProgress}%)`)}
            {phase === 'fog_history' && `${currentEra.period} · ${currentEra.atmosphere.weatherLabel}`}
            {phase === 'post_history' && 'Brouillard dissipé · Navire moderne rétabli'}
            {phase === 'returning' && 'Retour vers le port de Bayonne…'}
          </div>

          {phase === 'open_sea' && insideSalon && (
            <div className="pointer-events-none inline-flex w-fit items-center gap-1.5 rounded-lg border border-amber-400/50 bg-[#1a1407]/90 px-2.5 py-1 text-[11px] font-semibold text-amber-200">
              <Sparkles className="h-3 w-3 text-amber-300" />
              {inThickFog
                ? 'Salon principal · Appuyez sur le bouton lumineux bleu [E] pour lancer le voyage temporel !'
                : 'Salon principal · Patientez jusqu’au brouillard très épais pour déverrouiller le bouton'}
            </div>
          )}
        </div>

        {/* Live Scissored PiP Exterior Window */}
        {phase === 'fog_history' && (
          <div
            style={{
              width: `${pipBox.w}px`,
              height: `${pipBox.h}px`,
              right: `${pipBox.right}px`,
              top: `${pipBox.top}px`,
            }}
            className="pointer-events-none absolute z-20 rounded-lg border-2 border-sky-300/85 shadow-2xl overflow-hidden"
          >
            <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-[#06131f]/88 px-2 py-1 text-[10px] font-bold text-sky-100">
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3 w-3 text-sky-300" />
                EXTÉRIEUR
              </span>
              <span className="font-mono text-amber-300 truncate ml-1">{currentEra.shortLabel}</span>
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-[#06131f]/88 px-2 py-1 text-[10px] font-semibold text-slate-100 truncate">
              {currentEra.shipName}
            </div>
          </div>
        )}

        {/* Contextual Controls when MOORED (Reliable Embark + Disembark + Depart!) */}
        {phase === 'moored' && (
          <div className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center gap-2 w-[min(96%,560px)]">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {onQuay ? (
                <>
                  <button
                    type="button"
                    onClick={stepOntoShip}
                    className="inline-flex items-center gap-2 rounded-xl border border-sky-300/80 bg-sky-600 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xl hover:bg-sky-500 transition-colors cursor-pointer"
                  >
                    <Ship className="h-4 w-4" />
                    {nearGangway ? '[E] Monter à bord' : 'Monter à bord'}
                  </button>
                  <button
                    type="button"
                    onClick={departHarbor}
                    className="inline-flex items-center gap-2 rounded-xl border-2 border-amber-300/80 bg-amber-500 px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-950 shadow-xl hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    <Navigation className="h-4 w-4" />
                    Embarquer &amp; partir en mer
                  </button>
                  {nearEarthPortal && (
                    <button
                      type="button"
                      onClick={() => navigatePlanet('earth')}
                      className="inline-flex items-center gap-2 rounded-xl border border-teal-300/90 bg-teal-600 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xl hover:bg-teal-500 transition-colors cursor-pointer"
                    >
                      🌍 [E] Carte de la Terre
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={disembarkToQuay}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/80 bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xl hover:bg-emerald-500 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    {nearGangway ? '[E] Débarquer sur le quai' : 'Débarquer sur le quai'}
                  </button>
                  <button
                    type="button"
                    onClick={departHarbor}
                    className="inline-flex items-center gap-2 rounded-xl border-2 border-amber-300/80 bg-amber-500 px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-950 shadow-xl hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    <Navigation className="h-4 w-4" />
                    Larguer les amarres &amp; partir en mer
                  </button>
                </>
              )}
            </div>
            <span className="rounded-md bg-[#06131f]/88 px-2.5 py-0.5 text-[11px] text-slate-200 text-center">
              ZQSD / Flèches pour circuler · Cliquez sur le globe terrestre sur le quai des barils pour revenir sur la carte de la Terre
            </span>
          </div>
        )}

        {/* Funny Bayonne Harbor Shop Modal */}
        {shopOpen && phase === 'moored' && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/65 p-3">
            <div className="w-full max-w-xl rounded-2xl border-2 border-amber-400/80 bg-[#1a0d0e] shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between border-b border-rose-800/80 bg-[#3a0d12] px-4 py-3">
                <div>
                  <h3 className="font-display text-base sm:text-lg font-extrabold text-amber-200 flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4" />
                    Boutique du Port de Bayonne
                  </h3>
                  <p className="text-[11px] text-rose-200/85">
                    Souvenirs improbables, piment d’Espelette &amp; accessoires 100 % fictifs pour rire !
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShopOpen(false);
                    setShopMessage(null);
                  }}
                  className="rounded-lg border border-rose-600/70 bg-rose-950/80 p-1.5 text-rose-100 hover:bg-rose-800 cursor-pointer"
                  aria-label="Fermer la boutique"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {shopMessage && (
                <div className="border-b border-emerald-700/60 bg-emerald-950/90 px-4 py-2 text-xs font-semibold text-emerald-200">
                  {shopMessage}
                </div>
              )}
              <div className="grid max-h-[52dvh] gap-2 overflow-y-auto p-3 sm:grid-cols-2">
                {BAYONNE_SHOP_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-rose-800/60 bg-[#261214] p-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-extrabold text-amber-100 leading-tight">
                          {item.name}
                        </span>
                        <span className="shrink-0 font-mono text-xs font-bold text-amber-300">
                          {item.price}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-rose-100/75">
                        {item.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShopMessage(item.reply);
                        sayPing(item.reply);
                      }}
                      className="mt-2.5 w-full rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
                    >
                      Prendre (pour rire)
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* At Sea: Activate Temporal Screen — STRICTLY LOCKED until ship is in open sea AND deep thick fog! */}
        {(phase === 'open_sea' || phase === 'departing') && (
          <div className="absolute bottom-4 right-3 z-20 flex flex-col items-end gap-1.5">
            {!inThickFog && (
              <div className="rounded-lg border border-slate-600/70 bg-[#071826]/92 px-3 py-1 text-[11px] font-semibold text-slate-200 shadow">
                {phase === 'departing'
                  ? `Sortie vers la pleine mer… ${departProgress}%`
                  : stormPhase
                  ? `Tempête en haute mer… ${fogProgress}%`
                  : `Brouillard épais en approche… ${fogProgress}%`}
              </div>
            )}
            <button
              type="button"
              disabled={!inThickFog}
              onClick={activateHistoryScreen}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs sm:text-sm font-bold shadow-xl transition-colors ${
                inThickFog
                  ? 'border-sky-300 bg-sky-500 text-slate-950 hover:bg-sky-400 cursor-pointer'
                  : 'border-slate-700 bg-slate-900/85 text-slate-400 opacity-65 cursor-not-allowed'
              }`}
            >
              <Monitor className="h-4 w-4" />
              {inThickFog
                ? nearConsole
                  ? '[E] Activer l’écran temporel'
                  : 'Activer l’écran temporel'
                : 'Écran verrouillé (brouillard requis)'}
            </button>
          </div>
        )}

        {/* Reverse Chronograph Reader Panel (collapsible so player can freely walk Bridge & Crew Quarters in every era!) */}
        {phase === 'fog_history' && panelCollapsed && (
          <div className="absolute bottom-3 left-1/2 z-30 -translate-x-1/2 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-sky-400/70 bg-[#071522]/94 px-3 py-2 shadow-2xl">
            <button
              type="button"
              disabled={eraIdx === 0}
              onClick={() => goToEra(eraIdx - 1)}
              className="rounded-lg border border-slate-600 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="text-xs font-bold text-amber-300 whitespace-nowrap">
              {currentEra.shortLabel}
            </span>
            <button
              type="button"
              disabled={eraIdx === HISTORY_ERAS.length - 1}
              onClick={() => goToEra(eraIdx + 1)}
              className="rounded-lg bg-sky-500 px-2.5 py-1 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPanelCollapsed(false)}
              className="rounded-lg border border-sky-400/70 bg-sky-950 px-3 py-1 text-xs font-bold text-sky-100 hover:bg-sky-900 cursor-pointer"
            >
              Afficher la fiche
            </button>
          </div>
        )}

        {phase === 'fog_history' && !panelCollapsed && (
          <div className="absolute bottom-3 left-1/2 z-30 w-[min(800px,95%)] -translate-x-1/2 rounded-xl border border-sky-400/55 bg-[#071522]/94 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-700/80 bg-[#040d16] px-3 py-2">
              <div className="flex items-center gap-1 overflow-x-auto">
                {HISTORY_ERAS.map((e, i) => {
                  const active = i === eraIdx;
                  const visited = i <= maxEraReached;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => goToEra(i)}
                      className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-sky-400 text-slate-950'
                          : visited
                          ? 'bg-slate-800 text-sky-200 hover:bg-slate-700'
                          : 'bg-slate-900/70 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {e.shortLabel}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setPanelCollapsed(true)}
                className="shrink-0 rounded-md border border-slate-600/80 bg-slate-800 px-2.5 py-1 text-[10px] font-bold text-sky-100 hover:bg-slate-700 cursor-pointer"
              >
                Réduire pour visiter
              </button>
            </div>

            <div className="max-h-[28dvh] overflow-y-auto px-4 py-3 space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                    Chronographe inversé · {eraIdx + 1} / {HISTORY_ERAS.length} · {currentEra.atmosphere.weatherLabel}
                  </div>
                  <h2 className="text-base sm:text-lg font-extrabold text-white leading-tight">
                    {currentEra.period} — {currentEra.headline}
                  </h2>
                </div>
                <span className="rounded-md border border-amber-400/50 bg-amber-950/70 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                  ⛵ {currentEra.shipName}
                </span>
              </div>

              <p className="text-xs text-slate-300 italic">{currentEra.summary}</p>
              <p className="text-[11px] text-sky-200/85">
                <strong>Équipement naval &amp; intérieur :</strong> {currentEra.shipDesc}
              </p>

              <div className="grid gap-2 sm:grid-cols-3">
                {currentEra.milestones.map((m) => (
                  <div key={m.year} className="rounded-lg border border-slate-700/80 bg-[#0b1f31] p-2.5">
                    <div className="font-mono text-xs font-extrabold text-amber-300">{m.year}</div>
                    <div className="mt-0.5 text-xs font-bold text-white">{m.title}</div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-300">{m.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-700/80 bg-[#05101b] px-3 py-2">
              <button
                type="button"
                disabled={eraIdx === 0}
                onClick={() => goToEra(eraIdx - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-600/80 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Plus récent
              </button>

              {reachedOrigin ? (
                <button
                  type="button"
                  onClick={finishHistoryJourney}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 cursor-pointer shadow-lg"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Sortir du brouillard (Terminer)
                </button>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Parcourez jusqu’à l’Antiquité pour dissiper le brouillard
                </span>
              )}

              <button
                type="button"
                disabled={eraIdx === HISTORY_ERAS.length - 1}
                onClick={() => goToEra(eraIdx + 1)}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                Remonter le temps
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Post-History Modal */}
        {phase === 'post_history' && (
          <div className="absolute inset-x-0 bottom-5 z-30 mx-auto w-[min(480px,92%)] rounded-2xl border-2 border-amber-400/70 bg-[#071826]/95 p-5 shadow-2xl text-center space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-emerald-950/80 border border-emerald-500/50 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
              <Compass className="h-3.5 w-3.5" />
              Traversée temporelle accomplie !
            </div>
            <h2 className="font-display text-lg font-extrabold text-white">
              Voulez-vous rentrer au port de départ ?
            </h2>
            <p className="text-xs text-slate-300">
              Le brouillard s’est dissipé et votre navire moderne a repris sa forme d’origine. À quai, la passerelle s’ouvrira automatiquement pour débarquer librement.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={returnToPort}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer"
              >
                <Anchor className="h-4 w-4" />
                Oui, rentrer au port
              </button>
              <button
                type="button"
                onClick={keepSailing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/60 bg-slate-800 px-4 py-2 text-xs font-bold text-sky-100 hover:bg-slate-700 cursor-pointer"
              >
                <Navigation className="h-4 w-4" />
                Non, continuer de naviguer
              </button>
              <button
                type="button"
                onClick={activateHistoryScreen}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600/70 bg-transparent px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Revoir l’Histoire
              </button>
            </div>
          </div>
        )}

        {(phase !== 'fog_history' || panelCollapsed) && phase !== 'post_history' && (
          <TouchDPad
            onHold={holdKey}
            upLabel="Avancer"
            downLabel="Reculer"
            leftLabel="Pivoter à gauche"
            rightLabel="Pivoter à droite"
          />
        )}
      </div>
    </div>
  );
}
