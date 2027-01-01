import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Lock,
  Rocket,
  Sparkles,
  X,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { MODULES_BY_ID, isModuleCompleted, levelKey } from '../../data/modules';
import { WORLDS, WORLDS_BY_ID, getRequiredWorldName, isWorldUnlocked } from '../../data/worlds';
import {
  attachStudioEnvironment,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';
import { AgentBottomBar } from './AgentBottomBar';
import { buildCyberMoonScene3D, buildForbiddenScene3D } from './scenes/chaosAndCyberScenes';
import { buildEuropaScene3D, buildPlutonScene3D } from './scenes/europaAndPlutoScenes';
import { EUROPA_HERO_INFO, type EuropaHeroId } from './scenes/europaSkatingHeroes';
import { buildJupiterScene3D } from './scenes/jupiterScene';
import { buildMarsScene3D, buildSaturnScene3D } from './scenes/marsAndSaturnScenes';
import { buildVenusScene3D } from './scenes/venusScene';
import { mapPctTo3D, type Explorer3DPlanet, type PlanetSceneHandle } from './scenes/types';

const PLANET_META: Record<
  Explorer3DPlanet,
  { title: string; subtitle: string; borderClass: string }
> = {
  venus: {
    title: '🟡 Vénus 3D · Bases de données (SQL, Oracle & NoSQL)',
    subtitle:
      'Explore les citadelles dorées des SGBDR : SQL relationnel, Oracle, PostgreSQL, indexation, NoSQL et PRA.',
    borderClass: 'border-amber-700/80',
  },
  mars: {
    title: '🔴 Mars 3D · Technologies Workspace',
    subtitle:
      'Explore les avant-postes Google Workspace & Microsoft Teams en 1ʳᵉ personne — et surveille le skieur furieux sur Olympus Mons !',
    borderClass: 'border-orange-800/80',
  },
  europe: {
    title: '🧊 Europe 3D · Active Directory & Exchange',
    subtitle:
      'Mr IP survole la banquise pendant que les Avengers font du patin à glace — clique sur chaque héros pour discuter !',
    borderClass: 'border-sky-800/80',
  },
  saturn: {
    title: '🪐 Saturne 3D · Certificats & PKI',
    subtitle:
      'Découvre la cryptographie et les certificats X.509 sous l’immense anneau basculant de Saturne.',
    borderClass: 'border-amber-700/80',
  },
  jupiter: {
    title: '🟠 Jupiter 3D · Cloud & Conteneurs',
    subtitle:
      'Explore l’architecture Cloud (IaaS/PaaS/SaaS, VPC, Kubernetes, Serverless, Terraform) face à la Grande Tache Rouge !',
    borderClass: 'border-orange-700/80',
  },
  pluton: {
    title: '🟤 Pluton 3D · Systèmes Windows & Linux',
    subtitle:
      'Windows (Services, Applications, PowerShell) & Linux (Kernel, Commandes de base, Gestion des fichiers) : bases, modules avancés, labos et zones aléatoires.',
    borderClass: 'border-stone-700/80',
  },
  forb: {
    title: '🌋 Planète interdite 3D · Monde du Chaos',
    subtitle:
      'Sous la Montagne du Destin et l’Œil de Sauron, clique sur la lune violette dans le ciel pour rejoindre la Cybersécurité.',
    borderClass: 'border-red-900/80',
  },
  cybermoon: {
    title: '🟣 Lune du Chaos 3D · Cybersécurité',
    subtitle:
      'Démarre par la vue générale sur la cybersécurité pendant que l’enquêteur sème le monstre du Chaos !',
    borderClass: 'border-purple-800/80',
  },
};

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _forward = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function isObjVisibleInTree(obj: THREE.Object3D | null): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

export function PlanetWorld3D({ planet }: { planet: Explorer3DPlanet }) {
  const {
    player,
    openWorld,
    navigatePlanet,
    quip,
    sayPing,
    openGlossary,
    setView,
  } = useQuest();

  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const sceneHandleRef = useRef<PlanetSceneHandle | null>(null);
  const [dockOpen, setDockOpen] = useState(false);
  const [specialLabel, setSpecialLabel] = useState<string | null>(null);
  const [hoveredTarget, setHoveredTarget] = useState<{
    kind: 'world' | 'rocket' | 'cybermoon' | 'marsSkier' | 'marsRover' | 'cyberChase' | 'plutoAliens' | 'europaHero';
    worldId?: string;
    heroId?: EuropaHeroId;
  } | null>(null);
  const [heroBubble, setHeroBubble] = useState<{
    id: EuropaHeroId;
    line: string;
  } | null>(null);
  const heroLineIdxRef = useRef<Partial<Record<EuropaHeroId, number>>>({});
  const heroBubbleTimerRef = useRef<number>(0);

  const playerDoneRef = useRef(player.done);
  const playerBadgesRef = useRef(player.badges);
  playerDoneRef.current = player.done;
  playerBadgesRef.current = player.badges;

  const actionsRef = useRef({ openWorld, navigatePlanet, quip, sayPing });
  actionsRef.current = { openWorld, navigatePlanet, quip, sayPing };

  const navRef = useRef({
    posX: 0,
    posZ: 12,
    yaw: 0,
    pitch: 0.04,
    targetPos: null as { x: number; z: number; yaw: number } | null,
    dragging: false,
    lastX: 0,
    lastY: 0,
    keys: new Set<string>(),
    stepPhase: 0,
  });

  // Reset hover, hero speech bubble & intro ping when entering planet
  useEffect(() => {
    setHoveredTarget(null);
    setHeroBubble(null);
    window.clearTimeout(heroBubbleTimerRef.current);
    if (planet === 'forb') {
      actionsRef.current.sayPing(
        'Monde du Chaos 3D 🌋 : l’Œil de Sauron balaie la plaine ! Lève les yeux vers la lune violette pour accéder à la Cybersécurité.'
      );
    } else if (planet === 'pluton') {
      actionsRef.current.sayPing(
        'Pluton 3D 🟤 : explore librement Windows & Linux — bases, modules avancés, labos et zones aléatoires !'
      );
    } else if (planet === 'venus') {
      actionsRef.current.sayPing(
        'Vénus 3D 🟡 : bienvenue aux archives SQL, Oracle, PostgreSQL et NoSQL ! Commence par « Bases de données : bases ».'
      );
    } else if (planet === 'mars') {
      actionsRef.current.sayPing(
        'Mars 3D 🔴 : explore Google Workspace & Microsoft Teams en vue 1ʳᵉ personne — et admire le skieur sur Olympus Mons !'
      );
    } else if (planet === 'cybermoon') {
      actionsRef.current.sayPing(
        'Lune violette 3D 🟣 : commence par « Cybersécurité : vue générale »… pendant que le monstre court après l’enquêteur !'
      );
    } else if (planet === 'jupiter') {
      actionsRef.current.sayPing(
        'Jupiter 🟠 : bienvenue dans les citadelles du Cloud ! Commence par « Cloud : bases » pour débloquer la suite.'
      );
    } else if (planet === 'europe') {
      actionsRef.current.sayPing(
        'Europe 3D 🧊 : Mr IP patrouille dans les airs et les Avengers patinent sur le lac gelé — clique sur eux pour discuter !'
      );
    }
    return () => {
      window.clearTimeout(heroBubbleTimerRef.current);
    };
  }, [planet]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const envTex = attachStudioEnvironment(renderer, scene);
    const disposables: { dispose(): void }[] = [envTex];
    const track = <T extends { dispose(): void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    const sceneCtx = {
      scene,
      isSoftwareGl,
      maxAnisotropy,
      playerDone: playerDoneRef.current,
      playerBadges: playerBadgesRef.current,
      track,
    };

    let handle: PlanetSceneHandle;
    if (planet === 'venus') handle = buildVenusScene3D(sceneCtx);
    else if (planet === 'mars') handle = buildMarsScene3D(sceneCtx);
    else if (planet === 'saturn') handle = buildSaturnScene3D(sceneCtx);
    else if (planet === 'jupiter') handle = buildJupiterScene3D(sceneCtx);
    else if (planet === 'europe') handle = buildEuropaScene3D(sceneCtx);
    else if (planet === 'pluton') handle = buildPlutonScene3D(sceneCtx);
    else if (planet === 'forb') handle = buildForbiddenScene3D(sceneCtx);
    else handle = buildCyberMoonScene3D(sceneCtx);

    sceneHandleRef.current = handle;
    setSpecialLabel(handle.specialActionLabel ?? null);

    navRef.current = {
      posX: handle.startPose.x,
      posZ: handle.startPose.z,
      yaw: handle.startPose.yaw,
      pitch: planet === 'forb' ? 0.24 : 0.04,
      targetPos: null,
      dragging: false,
      lastX: 0,
      lastY: 0,
      keys: new Set<string>(),
      stepPhase: 0,
    };

    const camera = new THREE.PerspectiveCamera(
      planet === 'europe' ? 68 : 64,
      (container.clientWidth || 800) / (container.clientHeight || 500),
      0.1,
      1050
    );
    camera.rotation.order = 'YXZ';
    camera.position.set(
      handle.startPose.x,
      handle.heightAt(handle.startPose.x, handle.startPose.z) + 1.9,
      handle.startPose.z
    );

    // Event listeners
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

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
      navRef.current.keys.add(e.code);
      navRef.current.targetPos = null;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      navRef.current.keys.delete(e.code);
    };
    const onWindowBlur = () => {
      navRef.current.keys.clear();
      navRef.current.dragging = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    const pickTarget = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster
        .intersectObjects(handle.interactiveTargets, false)
        .filter((h) => isObjVisibleInTree(h.object));
      const obj = hits[0]?.object;
      if (!obj) return null;
      const kind = obj.userData.targetKind as
        | 'world'
        | 'rocket'
        | 'cybermoon'
        | 'marsSkier'
        | 'marsRover'
        | 'cyberChase'
        | 'plutoAliens'
        | 'europaHero'
        | undefined;
      if (!kind) return null;
      return {
        kind,
        worldId: obj.userData.worldId as string | undefined,
        heroId: obj.userData.heroId as EuropaHeroId | undefined,
      };
    };

    let lastHover = 0;
    let downPos = { x: 0, y: 0 };

    let activeLookPointerId: number | null = null;

    const onPointerDown = (e: PointerEvent) => {
      if (activeLookPointerId !== null) return;
      activeLookPointerId = e.pointerId;
      downPos = { x: e.clientX, y: e.clientY };
      navRef.current.dragging = true;
      navRef.current.lastX = e.clientX;
      navRef.current.lastY = e.clientY;
      navRef.current.targetPos = null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const c = navRef.current;
      if (c.dragging && e.pointerId === activeLookPointerId) {
        const dx = e.clientX - c.lastX;
        const dy = e.clientY - c.lastY;
        c.lastX = e.clientX;
        c.lastY = e.clientY;
        const sens = e.pointerType === 'touch' ? 1.25 : 1;
        c.yaw -= dx * 0.0045 * sens;
        c.pitch = Math.max(-0.55, Math.min(0.68, c.pitch - dy * 0.0035 * sens));
      }
      if (e.pointerType !== 'touch') {
        const now = performance.now();
        if (now - lastHover > 60) {
          lastHover = now;
          setHoveredTarget(pickTarget(e.clientX, e.clientY));
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activeLookPointerId) return;
      activeLookPointerId = null;
      navRef.current.dragging = false;
      const tapThreshold = e.pointerType === 'touch' ? 16 : 12;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < tapThreshold) {
        const picked = pickTarget(e.clientX, e.clientY);
        if (!picked) return;
        if (picked.kind === 'rocket') {
          if (handle.rocketDestination === 'forb') {
            actionsRef.current.sayPing('Retour vers la Planète interdite (Monde du Chaos) 🚀 !');
          }
          actionsRef.current.navigatePlanet(handle.rocketDestination);
          return;
        }
        if (picked.kind === 'cybermoon') {
          actionsRef.current.sayPing('Décollage vers la lune violette 🟣 : cap sur la Cybersécurité !');
          actionsRef.current.navigatePlanet('cybermoon');
          return;
        }
        if (picked.kind === 'marsSkier') {
          actionsRef.current.quip('GRRR ! Cette neige martienne glisse trop ! Après 3 chutes je vais au guichet ! ⛷️');
          return;
        }
        if (picked.kind === 'marsRover') {
          actionsRef.current.quip('🤖 Perseverance : prélèvement de roche martienne en cours ! L’orbiteur MRO relaie mes données vers la Terre !');
          return;
        }
        if (picked.kind === 'cyberChase') {
          actionsRef.current.quip('AU SECOURS ! Activer le pare-feu et le MFA vite ! 😱');
          return;
        }
        if (picked.kind === 'europaHero' && picked.heroId) {
          const info = EUROPA_HERO_INFO[picked.heroId];
          if (info) {
            const idx = heroLineIdxRef.current[picked.heroId] ?? 0;
            const line = info.lines[idx % info.lines.length];
            heroLineIdxRef.current[picked.heroId] = (idx + 1) % info.lines.length;
            setHeroBubble({ id: picked.heroId, line });
            window.clearTimeout(heroBubbleTimerRef.current);
            heroBubbleTimerRef.current = window.setTimeout(() => {
              setHeroBubble((cur) => (cur?.id === picked.heroId && cur?.line === line ? null : cur));
            }, 8500);
            actionsRef.current.quip(`${info.emoji} ${info.name} : ${line}`);
            actionsRef.current.sayPing(`${info.emoji} ${info.name} : ${line}`);
          }
          return;
        }
        if (picked.kind === 'plutoAliens') {
          const lines = [
            '👽 « Je relance de 2 conteneurs Docker et un `sudo rm -rf` ! — Bluff ! T’as même pas les droits root ! »',
            '👽 « Quinte flush royale sur Windows… mince, écran bleu juste au moment d’abattre mon jeu ! »',
            '👽 « Qui a planqué un As de Pique dans `/dev/null` ?! »',
            '👽 « Sur Pluton il fait -230 °C, mais cette partie de cartes chauffe plus qu’un noyau Linux ! »',
          ];
          const chosen = lines[Math.floor(Math.random() * lines.length)];
          actionsRef.current.quip(chosen);
          actionsRef.current.sayPing(chosen);
          return;
        }
        if (picked.kind === 'world' && picked.worldId) {
          const w = WORLDS_BY_ID[picked.worldId];
          if (w && !isWorldUnlocked(w, playerDoneRef.current)) {
            const req = w.requiresModuleId ? getRequiredWorldName(w.requiresModuleId) : '';
            actionsRef.current.sayPing(`🔒 Termine d’abord « ${req} » pour débloquer ${w.n}.`);
            actionsRef.current.quip('Avant-poste verrouillé !');
            return;
          }
          actionsRef.current.openWorld(picked.worldId);
        }
      }
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (activeLookPointerId === null || e.pointerId === activeLookPointerId) {
        activeLookPointerId = null;
        onWindowBlur();
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);

    let frameId = 0;
    const timerRef = { current: 0 };
    let prev = performance.now();
    let elapsed = 0;
    let disposed = false;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      elapsed += dt;

      const c = navRef.current;
      let moving = false;

      if (c.targetPos) {
        c.posX = THREE.MathUtils.damp(c.posX, c.targetPos.x, 4.0, dt);
        c.posZ = THREE.MathUtils.damp(c.posZ, c.targetPos.z, 4.0, dt);
        c.yaw = THREE.MathUtils.damp(c.yaw, c.targetPos.yaw, 4.8, dt);
        c.pitch = THREE.MathUtils.damp(c.pitch, planet === 'forb' ? 0.14 : 0.04, 4.8, dt);
        moving = true;
        if (
          Math.hypot(c.posX - c.targetPos.x, c.posZ - c.targetPos.z) < 0.1 &&
          Math.abs(c.yaw - c.targetPos.yaw) < 0.02
        ) {
          c.targetPos = null;
        }
      }

      if (c.keys.has('ArrowLeft') || c.keys.has('KeyQ')) c.yaw += 1.65 * dt;
      if (c.keys.has('ArrowRight') || c.keys.has('KeyD')) c.yaw -= 1.65 * dt;

      const walkSpeed = 7.8 * dt;
      _forward.set(-Math.sin(c.yaw), 0, -Math.cos(c.yaw));

      if (c.keys.has('ArrowUp') || c.keys.has('KeyW') || c.keys.has('KeyZ')) {
        c.posX += _forward.x * walkSpeed;
        c.posZ += _forward.z * walkSpeed;
        moving = true;
      }
      if (c.keys.has('ArrowDown') || c.keys.has('KeyS')) {
        c.posX -= _forward.x * walkSpeed;
        c.posZ -= _forward.z * walkSpeed;
        moving = true;
      }

      c.posX = THREE.MathUtils.clamp(c.posX, handle.bounds.minX, handle.bounds.maxX);
      c.posZ = THREE.MathUtils.clamp(c.posZ, handle.bounds.minZ, handle.bounds.maxZ);
      if (moving) c.stepPhase += dt * 7;

      const groundY = handle.heightAt(c.posX, c.posZ);
      camera.position.set(
        c.posX,
        groundY + 1.9 + Math.abs(Math.sin(c.stepPhase)) * (moving ? 0.07 : 0),
        c.posZ
      );
      camera.rotation.set(c.pitch, c.yaw, 0);

      handle.outposts.forEach((op, i) => {
        if (!op.visible) return;
        op.beacon.scale.setScalar(0.85 + Math.sin(elapsed * 3.2 + i) * 0.22);
        if (op.dish) op.dish.rotation.y = Math.sin(elapsed * 0.5 + i) * 0.35;
      });
      handle.update(dt, elapsed, camera.position);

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
      sceneHandleRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerRef.current);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [planet]);

  // Sync progressive Pluton visibility when player.done updates
  useEffect(() => {
    sceneHandleRef.current?.syncProgress?.(player.done);
  }, [planet, player.done]);

  const planetWorlds = useMemo(() => WORLDS.filter((w) => w.planet === planet), [planet]);
  const visibleWorlds = planetWorlds;

  const focusCoords = (tx: number, tz: number, dist = 7.5) => {
    const c = navRef.current;
    const dx = tx - c.posX;
    const dz = tz - c.posZ;
    const len = Math.hypot(dx, dz) || 1;
    const standX = len > dist ? tx - (dx / len) * dist : c.posX;
    const standZ = len > dist ? tz - (dz / len) * dist : c.posZ;
    const yaw = Math.atan2(-(tx - standX), -(tz - standZ));
    c.targetPos = { x: standX, z: standZ, yaw };
  };

  const handleOpenOutpost = (worldId: string) => {
    const world = WORLDS_BY_ID[worldId];
    if (!world) return;
    if (!isWorldUnlocked(world, player.done)) {
      const req = world.requiresModuleId ? getRequiredWorldName(world.requiresModuleId) : '';
      sayPing(`🔒 Termine d’abord « ${req} » pour débloquer ${world.n}.`);
      quip('Avant-poste verrouillé !');
      return;
    }
    openWorld(worldId);
  };

  const holdKey = (code: string, active: boolean) => {
    navRef.current.targetPos = null;
    if (active) navRef.current.keys.add(code);
    else navRef.current.keys.delete(code);
  };

  const meta = PLANET_META[planet];
  const hoveredWorld =
    hoveredTarget?.kind === 'world' && hoveredTarget.worldId
      ? WORLDS_BY_ID[hoveredTarget.worldId]
      : null;
  const hoveredUnlocked = hoveredWorld ? isWorldUnlocked(hoveredWorld, player.done) : true;

  return (
    <div className="space-y-6">
      {/* Top Header + Quick Planet Nav */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white">{meta.title}</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-300">{meta.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigatePlanet('solar')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/50 bg-[#0b2228] px-3.5 py-2 text-xs font-bold text-teal-100 hover:bg-teal-900/60 transition-colors cursor-pointer"
          >
            🌌 Système solaire &amp; Trous de ver
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet('station')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-xs font-semibold text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <Rocket className="h-3.5 w-3.5 text-teal-300" />
            Station spatiale
          </button>
        </div>
      </div>

      {/* Unobstructed 3D First-Person Viewport */}
      <div
        ref={viewportRef}
        className="relative game-viewport w-full overflow-hidden rounded-xl border-2 border-teal-700/60 bg-[#02040a] shadow-2xl touch-none select-none"
      >
        <SceneFullscreenButton targetRef={viewportRef} />
        <div
          ref={mountRef}
          className={`h-full w-full touch-none ${
            hoveredTarget ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
          }`}
        />

        {/* Minimal Crosshair */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-200/50"
        />

        {/* Very discreet scrolling Morse SOS drift in Pluton sky */}
        {planet === 'pluton' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-2.5 z-10 overflow-hidden select-none"
          >
            <div className="morse-sos-sky w-full text-center">
              <span className="inline-block font-mono text-[10px] tracking-[0.5em] text-amber-100/[0.17]">
                ··· --- ···
              </span>
            </div>
          </div>
        )}

        {/* Top-Right Quick Access Actions */}
        <div className="absolute right-14 top-2.5 sm:top-3 z-10 flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={openGlossary}
            className="min-h-[40px] sm:min-h-0 rounded-lg border border-teal-700/70 bg-[#07161b]/92 px-3 py-1.5 text-xs font-semibold text-teal-200 hover:bg-teal-900/60 cursor-pointer"
          >
            📖 <span className="hidden sm:inline">Glossaire</span>
          </button>
          <button
            type="button"
            onClick={() => setView({ type: 'scores' })}
            className="min-h-[40px] sm:min-h-0 rounded-lg border border-teal-700/70 bg-[#07161b]/92 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-teal-900/60 cursor-pointer"
          >
            🏆 <span className="hidden sm:inline">Scores</span>
          </button>
        </div>

        {/* Minimal Top-Left Hover Spec */}
        {hoveredTarget && (
          <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[calc(100%-156px)] rounded-lg border border-teal-500/45 bg-[#07161b]/92 px-3.5 py-2 text-xs text-teal-50">
            {hoveredTarget.kind === 'rocket' ? (
              <>
                <div className="font-bold text-teal-300">🚀 Fusée de retour</div>
                <div className="mt-0.5 text-teal-100/80">
                  Cliquer pour retourner vers :{' '}
                  {planet === 'cybermoon' ? 'Planète interdite' : 'Station spatiale'}
                </div>
              </>
            ) : hoveredTarget.kind === 'cybermoon' ? (
              <>
                <div className="font-bold text-purple-300">🟣 Lune violette · Cybersécurité</div>
                <div className="mt-0.5 text-teal-100/80">Cliquer pour décoller vers cette lune</div>
              </>
            ) : hoveredTarget.kind === 'marsSkier' ? (
              <>
                <div className="font-bold text-orange-300">⛷️ Skieur martien furieux</div>
                <div className="mt-0.5 text-teal-100/80">Cliquer pour l’écouter râler !</div>
              </>
            ) : hoveredTarget.kind === 'marsRover' ? (
              <>
                <div className="font-bold text-amber-300">🤖 Rover Perseverance & Ingenuity</div>
                <div className="mt-0.5 text-teal-100/80">Cliquer pour lire le rapport de mission</div>
              </>
            ) : hoveredTarget.kind === 'cyberChase' ? (
              <>
                <div className="font-bold text-red-300">😱 L’enquêteur poursuivi !</div>
                <div className="mt-0.5 text-teal-100/80">L’enquêteur sprinte devant le monstre du Chaos !</div>
              </>
            ) : hoveredTarget.kind === 'plutoAliens' ? (
              <>
                <div className="font-bold text-emerald-300">👽 Extraterrestres joueurs de cartes</div>
                <div className="mt-0.5 text-teal-100/80">Cliquer pour écouter leur partie sur Pluton !</div>
              </>
            ) : hoveredTarget.kind === 'europaHero' && hoveredTarget.heroId ? (
              (() => {
                const hi = EUROPA_HERO_INFO[hoveredTarget.heroId];
                return hi ? (
                  <>
                    <div className={`font-bold ${hi.textClass}`}>
                      {hi.emoji} {hi.name}
                    </div>
                    <div className="mt-0.5 text-teal-100/80">Cliquer pour lui parler !</div>
                  </>
                ) : null;
              })()
            ) : hoveredWorld ? (
              <>
                <div className="font-bold text-teal-300">
                  {hoveredWorld.ic} {hoveredWorld.n}
                </div>
                <div className="mt-0.5 text-teal-100/80">
                  {hoveredUnlocked
                    ? 'Cliquer pour ouvrir cet avant-poste'
                    : `🔒 Verrouillé · termine ${
                        hoveredWorld.requiresModuleId
                          ? getRequiredWorldName(hoveredWorld.requiresModuleId)
                          : 'le module précédent'
                      }`}
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* Superhero Comic Quip Speech Card (Europa) */}
        {heroBubble && EUROPA_HERO_INFO[heroBubble.id] && (
          <div
            role="status"
            aria-live="polite"
            className={`absolute left-1/2 top-14 sm:top-16 z-30 w-[min(460px,90%)] -translate-x-1/2 rounded-xl border-2 bg-[#07161b]/95 px-4 py-3 shadow-2xl ${EUROPA_HERO_INFO[heroBubble.id].borderClass}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div
                  className={`text-sm font-extrabold tracking-wide ${EUROPA_HERO_INFO[heroBubble.id].textClass}`}
                >
                  {EUROPA_HERO_INFO[heroBubble.id].emoji}{' '}
                  {EUROPA_HERO_INFO[heroBubble.id].name}
                </div>
                <p className="mt-1 text-xs sm:text-sm leading-snug text-slate-100">
                  {heroBubble.line}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  window.clearTimeout(heroBubbleTimerRef.current);
                  setHeroBubble(null);
                }}
                aria-label="Fermer la bulle du super-héros"
                className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Collapsible Bottom Control & Navigation Dock */}
        <div className="absolute bottom-3 left-1/2 z-20 flex w-[min(920px,95%)] -translate-x-1/2 flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((o) => !o)}
            className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-teal-700/70 bg-[#07161b]/95 px-3 py-1.5 text-[11px] font-semibold text-teal-100 hover:text-white cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {dockOpen ? 'Masquer le panneau de navigation 3D' : 'Navigation & modules 3D'}
          </button>

          {dockOpen && (
            <div className="max-h-[46dvh] w-full space-y-2.5 overflow-y-auto rounded-xl border border-teal-700/70 bg-[#07161b]/95 p-3 shadow-2xl">
              {/* Top Row: Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {planet === 'forb' && (
                    <button
                      type="button"
                      onClick={() => {
                        sayPing('Décollage vers la lune violette 🟣 : cap sur la Cybersécurité !');
                        navigatePlanet('cybermoon');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-purple-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-purple-600 cursor-pointer"
                    >
                      🟣 Aller sur la Lune violette (Cybersécurité)
                    </button>
                  )}

                  {specialLabel && (
                    <button
                      type="button"
                      onClick={() => {
                        sceneHandleRef.current?.triggerSpecial?.();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-950/60 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-900/60 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {specialLabel}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      navigatePlanet(planet === 'cybermoon' ? 'forb' : 'station')
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/70 bg-[#0b2228] px-3 py-1.5 text-xs font-semibold text-teal-100 hover:bg-teal-900/50 cursor-pointer"
                  >
                    <Rocket className="h-3.5 w-3.5 text-teal-300" />
                    {planet === 'cybermoon' ? 'Retour : Planète interdite' : 'Retour à la Station'}
                  </button>
                </div>
              </div>

              {/* Modules on this Planet */}
              {visibleWorlds.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {visibleWorlds.map((w) => {
                    const unlocked = isWorldUnlocked(w, player.done);
                    const mod = w.moduleId ? MODULES_BY_ID[w.moduleId] : undefined;
                    const doneLv = mod
                      ? mod.lv.filter((_, i) => Boolean(player.done[levelKey(mod.id, i)])).length
                      : 0;
                    const pos3 = mapPctTo3D(w.x, w.y);

                    return (
                      <div
                        key={w.id}
                        className="flex items-center rounded-lg border border-teal-800/75 bg-[#0b2228]"
                      >
                        <button
                          type="button"
                          onClick={() => focusCoords(pos3.x, pos3.z)}
                          title={`Aller devant ${w.n}`}
                          className="border-r border-teal-800/75 px-2.5 py-2 text-xs text-teal-200/80 hover:bg-teal-900/50 hover:text-white rounded-l-lg cursor-pointer"
                        >
                          <Compass className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenOutpost(w.id)}
                          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-r-lg cursor-pointer ${
                            unlocked ? 'text-white hover:bg-teal-900/50' : 'text-teal-200/50 hover:bg-teal-900/35'
                          }`}
                        >
                          {!unlocked && <Lock className="h-3.5 w-3.5 text-teal-200/50" />}
                          <span>
                            {w.ic} {w.n}
                          </span>
                          <span className="font-mono text-[11px] text-teal-300 tabular-nums">
                            {mod ? `${doneLv}/${mod.lv.length}` : '🎲'}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Always-accessible Smartphone & Touch D-Pad */}
        <TouchDPad onHold={holdKey} />
      </div>

      <AgentBottomBar />
    </div>
  );
}
