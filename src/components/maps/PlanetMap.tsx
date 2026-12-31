import { useEffect, useState } from 'react';
import { useQuest } from '../../context/QuestContext';
import { MODULES_BY_ID, isModuleCompleted, levelKey } from '../../data/modules';
import {
  BADGES,
  EARTH_PORTALS,
  WORLDS,
  WORLDS_BY_ID,
  getRequiredWorldName,
  isWorldUnlocked,
  type EarthPortalDef,
} from '../../data/worlds';
import type { WorldDef } from '../../types/quest';
import { ExplorerAvatar } from '../common/ExplorerAvatar';
import { MrIpAvatar } from '../common/MrIpAvatar';
import { RealisticRocketSvg } from '../common/RealisticRocketSvg';
import {
  CyberMoonScene,
  EarthScene,
  EuropaScene,
  ForbiddenWorldScene,
  MarsScene,
  PlutoScene,
  SaturnScene,
} from './planetScenes';

type StandardMapPlanet = 'earth' | 'mars' | 'europe' | 'saturn' | 'pluton' | 'cybermoon';

const PLANET_META: Record<
  StandardMapPlanet,
  { title: string; subtitle: string; bgClass: string }
> = {
  earth: {
    title: '🌍 Tech Quest : carte du monde',
    subtitle:
      'Clique sur Archipel Visio pour plonger dans le monde sous-marin 3D, sur Cité Téléphonie pour explorer New York en 3D, ou sur la fusée vers la station spatiale.',
    bgClass: 'bg-[#092842]',
  },
  mars: {
    title: '🔴 Mars : Technologies Workspace',
    subtitle:
      'Explore les suites collaboratives d’entreprise : Google Workspace en haut et Microsoft Teams en bas. Termine les bases pour débloquer la suite.',
    bgClass: 'bg-gradient-to-b from-[#f4b183] via-[#d4632a] to-[#9a3a12]',
  },
  europe: {
    title: '🧊 Europe : Active Directory et Exchange',
    subtitle:
      'Clique sur un lieu glacé pour y marcher. Les bases d’abord, puis l’avancé et les labos.',
    bgClass: 'bg-gradient-to-b from-[#0a1230] via-[#223a7a] to-[#cfe6ff]',
  },
  saturn: {
    title: '🪐 Saturne : certificats et PKI',
    subtitle: 'Clique sur un lieu de Saturne : bases, avancé, puis le labo PKI.',
    bgClass: 'bg-gradient-to-b from-[#f6dca5] via-[#d9a441] to-[#b9792a]',
  },
  pluton: {
    title: '🟤 Pluton : postes de travail Windows et Linux',
    subtitle:
      'Commence par les 2 modules de base : chaque module terminé révèle de nouveaux secteurs dispersés sur la planète.',
    bgClass: 'bg-gradient-to-b from-[#0b0a18] via-[#2a2238] to-[#a98e83]',
  },
  cybermoon: {
    title: '🟣 Lune du Chaos : Cybersécurité',
    subtitle:
      'Démarre par la vue générale sur la cybersécurité et ses enjeux, puis progresse vers les bases, l’avancé, le labo et la zone aléatoire.',
    bgClass: 'bg-gradient-to-b from-[#090418] via-[#1e0b3b] to-[#431c70]',
  },
};

export function ForbiddenPlanetMap() {
  const {
    player,
    navigatePlanet,
    sayPing,
    startChallenge,
    setView,
    updateAgentName,
    openIntro,
    openGlossary,
  } = useQuest();

  const [avatarPos, setAvatarPos] = useState({ x: 32, y: 74 });
  const [walking, setWalking] = useState(false);

  useEffect(() => {
    sayPing(
      'Bienvenue sur le Monde du Chaos 🌋 ! L’Œil veille sur ces terres… Clique sur la lune violette en haut à droite pour explorer la Cybersécurité.'
    );
  }, [sayPing]);

  const handleGoCyberMoon = () => {
    if (walking) return;
    setWalking(true);
    setAvatarPos({ x: 86, y: 18 });
    sayPing('Décollage vers la lune violette 🟣 : cap sur la Cybersécurité !');
    window.setTimeout(() => {
      setWalking(false);
      navigatePlanet('cybermoon');
    }, 950);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white">
            🌋 Planète interdite · Monde du Chaos
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-300">
            Sous l’Œil incandescent de la forteresse noire et les fleuves de magma, observe la{' '}
            <strong className="text-purple-300">lune violette en haut à droite</strong> pour rejoindre
            les missions de Cybersécurité.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigatePlanet('solar')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/50 bg-[#0b2228] px-3.5 py-2 text-xs font-bold text-teal-100 hover:bg-teal-900/60 transition-colors cursor-pointer"
          >
            🌌 Système solaire &amp; Trous de ver
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border-2 border-red-900/80 shadow-2xl">
        <div className="relative min-w-[780px] aspect-[2/1] overflow-hidden bg-[#160508]">
          <ForbiddenWorldScene />

          {/* Clickable Purple Moon in Top-Right Sky */}
          <button
            type="button"
            onClick={handleGoCyberMoon}
            aria-label="Aller sur la lune violette : Cybersécurité"
            style={{ left: '86%', top: '19%' }}
            className="anim-bob group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-purple-300"
          >
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full shadow-[0_0_28px_rgba(168,85,247,0.75)] transition-transform duration-300 group-hover:scale-110">
              <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
                <defs>
                  <radialGradient id="purple-moon-orb" cx="35%" cy="32%" r="68%">
                    <stop offset="0%" stopColor="#f3e8ff" />
                    <stop offset="35%" stopColor="#a855f7" />
                    <stop offset="78%" stopColor="#581c87" />
                    <stop offset="100%" stopColor="#2e1065" />
                  </radialGradient>
                </defs>
                <circle cx="50" cy="50" r="46" fill="url(#purple-moon-orb)" stroke="#d8b4fe" strokeWidth="2" />
                <circle cx="34" cy="36" r="8" fill="#4c1d95" opacity="0.55" />
                <circle cx="66" cy="44" r="11" fill="#4c1d95" opacity="0.45" />
                <circle cx="48" cy="68" r="7" fill="#4c1d95" opacity="0.5" />
                <circle cx="62" cy="24" r="4" fill="#e9d5ff" opacity="0.45" />
              </svg>
            </div>
            <span className="mt-1 rounded-md border border-purple-400/70 bg-purple-950/90 px-2.5 py-0.5 text-[11px] font-bold text-purple-100 shadow-lg whitespace-nowrap group-hover:bg-purple-800">
              🟣 Lune violette · Cybersécurité
            </span>
          </button>

          {/* Return Rocket to Space Station */}
          <button
            type="button"
            onClick={() => navigatePlanet('station')}
            aria-label="Retour à la station"
            style={{ left: '50%', top: '87%' }}
            className="anim-bob absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center cursor-pointer text-center"
          >
            <RealisticRocketSvg
              variant="lunar"
              className="h-14 w-11 drop-shadow-[0_4px_12px_rgba(0,0,0,0.75)]"
            />
            <span className="mt-0.5 block rounded-md border border-slate-600 bg-black/80 px-2.5 py-0.5 text-[11px] font-semibold text-white whitespace-nowrap">
              Retour à la station
            </span>
          </button>

          {/* Explorer Avatar */}
          <div
            style={{
              left: `${avatarPos.x}%`,
              top: `${avatarPos.y}%`,
            }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[145%] transition-all duration-1000 ease-in-out"
          >
            <ExplorerAvatar spaceSuit={true} walking={walking} />
          </div>
        </div>
      </div>

      {/* Agent Profile & Quick Actions Panel */}
      <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
        <div className="rounded-xl border border-teal-700/60 bg-[#0b2228] p-4 flex flex-wrap items-center justify-between gap-4">
          <label className="flex items-center gap-3 text-sm font-medium text-teal-100">
            <span>Nom d’agent :</span>
            <input
              type="text"
              value={player.n}
              maxLength={20}
              onChange={(e) => updateAgentName(e.target.value)}
              className="rounded-lg border border-teal-700/80 bg-[#061519] px-3 py-1.5 text-sm text-white focus:border-teal-400 focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="font-mono font-bold text-amber-300 tabular-nums">
              🏅 {player.pts} pts
            </span>
            <span className="text-teal-700" aria-hidden="true">·</span>
            <span className="text-teal-100/80 tabular-nums">
              {player.badges.length} badge{player.badges.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={startChallenge}
            className="rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            ⚡ Défi 60 s
          </button>
          <button
            type="button"
            onClick={openGlossary}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
          >
            📖 Glossaire
          </button>
          <button
            type="button"
            onClick={() => setView({ type: 'scores' })}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
          >
            🏆 Scores
          </button>
          <button
            type="button"
            onClick={() => setView({ type: 'database' })}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
          >
            🗄️ Base QCM
          </button>
          <button
            type="button"
            onClick={openIntro}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
          >
            🎬 Intro
          </button>
        </div>
      </div>
    </div>
  );
}

export function PlanetMap({ planet }: { planet: StandardMapPlanet }) {
  const {
    player,
    openWorld,
    sayPing,
    quip,
    startRocketLaunch,
    navigatePlanet,
    startChallenge,
    setView,
    updateAgentName,
    markEuropeSeen,
    openIntro,
    openGlossary,
  } = useQuest();

  const planetWorlds = WORLDS.filter((w) => w.planet === planet);
  const visibleWorlds = planetWorlds;

  const getInitialPos = () => {
    if (planet === 'earth') {
      const lastPlanet = WORLDS_BY_ID[player.posWorldId]?.planet;
      const portal = EARTH_PORTALS.find((p) => p.targetPlanet === lastPlanet) ?? EARTH_PORTALS[0];
      return { x: portal.x, y: portal.y };
    }
    const candidate = WORLDS_BY_ID[player.posWorldId];
    const target =
      candidate?.planet === planet && visibleWorlds.some((w) => w.id === candidate.id)
        ? candidate
        : visibleWorlds[0];
    return target ? { x: target.x, y: target.y } : { x: 50, y: 50 };
  };

  const [avatarPos, setAvatarPos] = useState(getInitialPos);
  const [walking, setWalking] = useState(false);
  const [rocketFlying, setRocketFlying] = useState(false);

  // Europa earthquake state
  const [euPhase, setEuPhase] = useState<'idle' | 'quake' | 'fall' | 'held' | 'done'>('idle');
  const [euBanner, setEuBanner] = useState('');
  const [crackWidth, setCrackWidth] = useState(3);
  const [crackDuration, setCrackDuration] = useState(3);

  // Sync avatar position when changing planet
  useEffect(() => {
    setAvatarPos(getInitialPos());
    setWalking(false);
    setRocketFlying(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planet, player.posWorldId]);

  // Arrow-key movement on 2D map fallback
  useEffect(() => {
    const keys = new Set<string>();
    let rafId = 0;
    let prev = performance.now();
    const step = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      let dx = 0;
      let dy = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA') || keys.has('KeyQ')) dx -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1;
      if (keys.has('ArrowUp') || keys.has('KeyW') || keys.has('KeyZ')) dy -= 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) dy += 1;
      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy) || 1;
        const speed = 28 * dt;
        setAvatarPos((p) => ({
          x: Math.max(4, Math.min(96, p.x + (dx / len) * speed)),
          y: Math.max(6, Math.min(94, p.y + (dy / len) * speed)),
        }));
        setWalking(true);
      } else {
        setWalking(false);
      }
      if (keys.size > 0) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyZ', 'KeyS', 'KeyA', 'KeyQ', 'KeyD'].includes(e.code)) {
        keys.add(e.code);
        if (!rafId) {
          prev = performance.now();
          rafId = window.requestAnimationFrame(step);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
      if (keys.size === 0) setWalking(false);
    };
    const onBlur = () => {
      keys.clear();
      setWalking(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [planet]);

  // Trigger Europa earthquake cinematic once
  useEffect(() => {
    if (planet !== 'europe' || player.euSeen) return;
    markEuropeSeen();
    setEuPhase('quake');
    setEuBanner('⚠️ Tremblement de terre ! Le sol s’ouvre…');
    setCrackDuration(3);
    setCrackWidth(46);

    const t1 = window.setTimeout(() => {
      setEuPhase('fall');
      setEuBanner('😱 Les modules glissent vers les fissures !');
    }, 1500);
    const t2 = window.setTimeout(() => {
      setEuPhase('held');
      setEuBanner('🦸 M@IP reste dans les airs et les Avengers accourent au sol pour soutenir tous les modules !');
      setCrackDuration(5);
      setCrackWidth(3);
    }, 3200);
    const t3 = window.setTimeout(() => {
      setEuPhase('done');
      setEuBanner('✅ Fissures refermées : les modules sont accessibles');
    }, 8200);
    const t4 = window.setTimeout(() => {
      setEuBanner('');
      setEuPhase('idle');
    }, 11500);

    return () => {
      [t1, t2, t3, t4].forEach(window.clearTimeout);
    };
  }, [planet, player.euSeen, markEuropeSeen]);

  const handleSelectWorld = (world: WorldDef) => {
    if (euPhase === 'quake' || euPhase === 'fall' || euPhase === 'held') {
      quip('Attends que les fissures se referment !');
      return;
    }
    if (!isWorldUnlocked(world, player.done)) {
      const reqName = world.requiresModuleId ? getRequiredWorldName(world.requiresModuleId) : '';
      sayPing(`🔒 Termine d’abord « ${reqName} » pour accéder à ce monde.`);
      quip('Cette porte est verrouillée, enquête d’abord !');
      return;
    }
    setWalking(true);
    setAvatarPos({ x: world.x, y: world.y });
    window.setTimeout(() => {
      setWalking(false);
      openWorld(world.id);
    }, 1050);
  };

  const handleEarthPortal = (portal: EarthPortalDef) => {
    setWalking(true);
    setAvatarPos({ x: portal.x, y: portal.y });
    sayPing(portal.say);
    window.setTimeout(() => {
      setWalking(false);
      navigatePlanet(portal.targetPlanet);
    }, 1000);
  };

  const handleEarthRocket = () => {
    setWalking(true);
    setAvatarPos({ x: 67.5, y: 26 });
    sayPing('Direction le pas de tir de la fusée ! 🚀');
    window.setTimeout(() => {
      setWalking(false);
      setRocketFlying(true);
      startRocketLaunch();
    }, 1150);
  };

  const handlePlanetReturnRocket = () => {
    if (planet === 'cybermoon') {
      setWalking(true);
      setAvatarPos({ x: 50, y: 87 });
      sayPing('Retour vers la Planète interdite (Monde du Chaos) 🚀 !');
      window.setTimeout(() => {
        setWalking(false);
        navigatePlanet('forb');
      }, 900);
      return;
    }
    navigatePlanet('station');
  };

  const meta = PLANET_META[planet];
  const isEventBlocked = euPhase === 'quake' || euPhase === 'fall' || euPhase === 'held';

  return (
    <div className="space-y-6">
      {/* Header + Quick Planet Jump */}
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
        </div>
      </div>

      {/* Map Canvas */}
      <div className="overflow-x-auto rounded-xl border-2 border-teal-800/80 shadow-2xl">
        <div className={`relative min-w-[780px] aspect-[2/1] overflow-hidden ${meta.bgClass}`}>
          {planet === 'earth' && <EarthScene />}
          {planet === 'mars' && <MarsScene />}
          {planet === 'europe' && (
            <EuropaScene crackWidth={crackWidth} crackDuration={crackDuration} />
          )}
          {planet === 'saturn' && <SaturnScene />}
          {planet === 'pluton' && <PlutoScene />}
          {planet === 'cybermoon' && <CyberMoonScene />}

          {/* Trails for Pluton Windows & Linux clusters */}
          {planet === 'pluton' && (
            <svg viewBox="0 0 1000 500" className="pointer-events-none absolute inset-0 h-full w-full">
              {[
                ['windows-bases', 'windows-avance', '#38bdf8'],
                ['windows-avance', 'zone-aleatoire-windows', '#38bdf8'],
                ['windows-bases', 'labo-windows', '#38bdf8'],
                ['linux-bases', 'linux-avance', '#fbbf24'],
                ['linux-avance', 'zone-aleatoire-linux', '#fbbf24'],
                ['linux-bases', 'labo-linux', '#fbbf24'],
              ].map(([fromId, toId, color]) => {
                const parent = planetWorlds.find((p) => p.id === fromId);
                const child = planetWorlds.find((p) => p.id === toId);
                if (!parent || !child) return null;
                return (
                  <line
                    key={`${parent.id}-${child.id}`}
                    x1={parent.x * 10}
                    y1={parent.y * 5}
                    x2={child.x * 10}
                    y2={child.y * 5}
                    stroke={color}
                    strokeWidth="2.5"
                    strokeDasharray="8 6"
                    strokeOpacity="0.7"
                  />
                );
              })}
            </svg>
          )}

          {/* Europa Earthquake Overlay */}
          {planet === 'europe' && euBanner && (
            <div className="absolute inset-x-0 top-0 z-20 bg-black/75 px-4 py-1.5 text-center text-sm font-semibold text-white">
              {euBanner}
            </div>
          )}
          {planet === 'europe' && (euPhase === 'fall' || euPhase === 'held') && (
            <>
              {/* M@IP stays hovering in the sky (no cables) */}
              <div className="pointer-events-none absolute left-1/2 top-[16%] z-20 -translate-x-1/2 flex flex-col items-center text-center anim-bob">
                <MrIpAvatar />
                <b className="mt-1 rounded bg-red-600 px-2.5 py-0.5 text-sm text-white shadow">M@IP</b>
              </div>
              {/* Ground Avengers running in beside every module to physically hold them up */}
              {planetWorlds.map((w, idx) => {
                const avengerBadges = [
                  '🦾 Iron Man',
                  '🛡️ Cap',
                  '⚡ Thor',
                  '💚 Hulk',
                  '🕷️ Spider-Man',
                  '🐾 Panther',
                  '🕸️ Widow',
                  '🏹 Hawkeye',
                ];
                const label = avengerBadges[idx % avengerBadges.length];
                const sideOffset = idx % 2 === 0 ? -7 : 7;
                const startX = w.x < 50 ? 2 : 98;
                const posX = euPhase === 'held' ? Math.max(4, Math.min(96, w.x + sideOffset)) : startX;
                const posY = Math.min(92, w.y + 4);
                return (
                  <div
                    key={`avenger-${w.id}`}
                    style={{ left: `${posX}%`, top: `${posY}%` }}
                    className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-out"
                  >
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border border-amber-300/60 bg-slate-900/90 px-2 py-0.5 text-[11px] font-bold text-white shadow-lg whitespace-nowrap ${
                        euPhase === 'fall' ? 'animate-bounce' : ''
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </>
          )}

          {/* Earth Portals (Archipel Visio 3D & Cité Téléphonie New York 3D) */}
          {planet === 'earth' &&
            EARTH_PORTALS.map((portal) => {
              const portalWorlds = portal.worldIds.map((id) => WORLDS_BY_ID[id]).filter(Boolean);
              let totalLevels = 0;
              let doneLevels = 0;
              portalWorlds.forEach((w) => {
                if (w.moduleId && MODULES_BY_ID[w.moduleId]) {
                  const mod = MODULES_BY_ID[w.moduleId];
                  totalLevels += mod.lv.length;
                  doneLevels += mod.lv.filter((_, i) => Boolean(player.done[levelKey(mod.id, i)])).length;
                } else if (w.advTech) {
                  totalLevels += 1;
                  if (player.badges.includes(`adv${w.advTech}`)) doneLevels += 1;
                }
              });

              return (
                <button
                  key={portal.id}
                  type="button"
                  onClick={() => handleEarthPortal(portal)}
                  style={{ left: `${portal.x}%`, top: `${portal.y}%` }}
                  className="absolute z-10 w-[148px] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-teal-400/55 bg-[#07161b]/92 px-2.5 py-2 text-center text-white shadow-xl transition-transform hover:-translate-y-[54%] hover:border-teal-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-300"
                >
                  <span className="block text-2xl leading-tight">{portal.ic}</span>
                  <span className="mt-0.5 block font-display text-xs font-bold leading-tight">
                    {portal.name}
                  </span>
                  <span className="mt-0.5 block text-[10px] font-medium text-teal-300">
                    {portal.subtitle}
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] text-teal-100/75 tabular-nums">
                    {totalLevels > 0 ? `${doneLevels}/${totalLevels} validés` : '10 grimoires 3D'}
                  </span>
                </button>
              );
            })}

          {/* World Nodes for non-Earth 2D maps */}
          {planet !== 'earth' &&
            visibleWorlds.map((w) => {
              const unlocked = isWorldUnlocked(w, player.done);
              const mod = w.moduleId ? MODULES_BY_ID[w.moduleId] : undefined;
              const completedCount = mod
                ? mod.lv.filter((_, idx) => Boolean(player.done[levelKey(mod.id, idx)])).length
                : 0;
              const totalLevels = mod ? mod.lv.length : 0;

              return (
                <button
                  key={w.id}
                  type="button"
                  disabled={isEventBlocked}
                  onClick={() => handleSelectWorld(w)}
                  style={{ left: `${w.x}%`, top: `${w.y}%` }}
                  className={`absolute z-10 w-[124px] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-teal-400/50 bg-[#07161b]/92 px-2 py-1.5 text-center text-xs text-white shadow-lg transition-transform hover:-translate-y-[54%] hover:border-teal-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-300 ${
                    !unlocked ? 'opacity-75 grayscale' : ''
                  } ${euPhase === 'quake' ? 'anim-quake' : ''} ${
                    euPhase === 'fall' ? 'translate-y-3 rotate-6' : ''
                  }`}
                >
                  <span className="block text-3xl leading-tight">
                    {unlocked ? w.ic : '🔒'}
                  </span>
                  <span className="mt-0.5 block font-semibold leading-tight">{w.n}</span>
                  <span className="mt-0.5 block text-[11px] text-teal-200/80 tabular-nums">
                    {w.advTech
                      ? player.badges.includes(`adv${w.advTech}`)
                        ? '✅ Expert'
                        : '🎲 Aléatoire'
                      : `${completedCount}/${totalLevels} niveaux`}
                  </span>
                </button>
              );
            })}

          {/* Realistic Interplanetary Rocket Launchpad */}
          {planet === 'earth' ? (
            <button
              type="button"
              onClick={handleEarthRocket}
              aria-label="Fusée vers la station spatiale"
              style={{ left: '67.5%', top: '25%' }}
              className={`absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center cursor-pointer text-center transition-all duration-[1500ms] ${
                rocketFlying ? '-translate-y-[500px] scale-50 opacity-0' : 'anim-bob'
              }`}
            >
              <RealisticRocketSvg variant="orbital" className="h-16 w-12 drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]" />
              <span className="mt-0.5 block rounded-md border border-slate-600 bg-black/80 px-2 py-0.5 text-[11px] font-semibold text-white whitespace-nowrap">
                Vers la station
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePlanetReturnRocket}
              aria-label={planet === 'cybermoon' ? 'Retour sur la planète interdite' : 'Retour à la station'}
              style={{ left: '50%', top: '87%' }}
              className="anim-bob absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center cursor-pointer text-center"
            >
              <RealisticRocketSvg variant="lunar" className="h-14 w-11 drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]" />
              <span className="mt-0.5 block rounded-md border border-slate-600 bg-black/80 px-2 py-0.5 text-[11px] font-semibold text-white whitespace-nowrap">
                {planet === 'cybermoon' ? 'Retour : Planète interdite' : 'Retour à la station'}
              </span>
            </button>
          )}

          {/* Explorer Avatar */}
          <div
            style={{
              left: `${avatarPos.x}%`,
              top: `${avatarPos.y}%`,
              opacity: rocketFlying ? 0 : 1,
            }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[145%] transition-all duration-1000 ease-in-out"
          >
            <ExplorerAvatar spaceSuit={planet !== 'earth'} walking={walking} />
          </div>
        </div>
      </div>

      {/* Agent Profile & Quick Actions Panel */}
      <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
        <div className="rounded-xl border border-teal-700/60 bg-[#0b2228] p-4 flex flex-wrap items-center justify-between gap-4">
          <label className="flex items-center gap-3 text-sm font-medium text-teal-100">
            <span>Nom d’agent :</span>
            <input
              type="text"
              value={player.n}
              maxLength={20}
              onChange={(e) => updateAgentName(e.target.value)}
              className="rounded-lg border border-teal-700/80 bg-[#061519] px-3 py-1.5 text-sm text-white focus:border-teal-400 focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="font-mono font-bold text-amber-300 tabular-nums">
              🏅 {player.pts} pts
            </span>
            <span className="text-teal-700" aria-hidden="true">·</span>
            <span className="text-teal-100/80 tabular-nums">
              {player.badges.length} badge{player.badges.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={startChallenge}
            className="rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            ⚡ Défi 60 s
          </button>
          <button
            type="button"
            onClick={openGlossary}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
          >
            📖 Glossaire
          </button>
          <button
            type="button"
            onClick={() => setView({ type: 'scores' })}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
          >
            🏆 Scores
          </button>
          <button
            type="button"
            onClick={() => setView({ type: 'database' })}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
          >
            🗄️ Base QCM
          </button>
          <button
            type="button"
            onClick={openIntro}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
          >
            🎬 Intro
          </button>
        </div>
      </div>

      {/* Badges showcase */}
      <div className="rounded-xl border border-teal-700/60 bg-[#0b2228] p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-teal-300/80">
          Badges débloqués
        </div>
        {player.badges.length > 0 ? (
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-teal-50">
            {player.badges.map((b, idx) => (
              <span key={b} className="inline-flex items-center gap-1.5">
                {idx > 0 && <span className="text-teal-700" aria-hidden="true">·</span>}
                <span>{BADGES[b] ?? b}</span>
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-1.5 text-sm text-teal-200/70">
            Aucun badge pour l’instant — termine une première mission pour commencer !
          </p>
        )}
      </div>
    </div>
  );
}
