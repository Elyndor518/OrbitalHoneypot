import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Lock,
  Play,
  Shuffle,
  Trophy,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { MODULES_BY_ID, isLevelLocked, levelKey } from '../../data/modules';
import { getMergedDbQuestions } from '../../data/questionsDb';
import {
  DEFAULT_TECH_THEME,
  getTechPresentation,
  isWorkshopOpenByDefault,
} from '../../data/techPresentation';
import { TECH_WORKSHOPS } from '../../data/techWorkshops';
import { WORLDS_BY_ID } from '../../data/worlds';
import type { Lesson } from '../../types/quest';
import { CiscoPracticeLab } from '../quiz/CiscoPracticeLab';
import { TechGeneralWorkshop } from '../quiz/TechGeneralWorkshop';
import { VisioArchitectureExplorer, type VisioDiagramMode } from '../quiz/VisioArchitectureExplorer';

export function WorldDetailView({ worldId }: { worldId: string }) {
  const { player, navigatePlanet, startBriefing, startAdvQuiz, setView, openGlossary } =
    useQuest();
  const world = WORLDS_BY_ID[worldId];
  const [sandboxOpen, setSandboxOpen] = useState(() => isWorkshopOpenByDefault(worldId));
  const [sandboxMode, setSandboxMode] = useState<VisioDiagramMode>('visio-general');
  const [practiceLabOpen, setPracticeLabOpen] = useState(true);

  useEffect(() => {
    setSandboxOpen(isWorkshopOpenByDefault(worldId));
    setSandboxMode('visio-general');
  }, [worldId]);

  const presentation = getTechPresentation(worldId);
  const theme = presentation?.theme ?? DEFAULT_TECH_THEME;
  const techWorkshop =
    presentation?.workshopId ? TECH_WORKSHOPS[presentation.workshopId] : undefined;

  if (!world) {
    return (
      <div className="rounded-xl border border-teal-700/60 bg-[#0b2228] p-6">
        <p className="text-teal-100/80">Monde introuvable.</p>
        <button
          type="button"
          onClick={() => navigatePlanet('earth')}
          className="mt-4 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-500 cursor-pointer"
        >
          Retour à la carte
        </button>
      </div>
    );
  }

  const mod = world.moduleId ? MODULES_BY_ID[world.moduleId] : undefined;
  const advCount = world.advTech ? getMergedDbQuestions(world.advTech, player.ext).length : 0;

  // Group levels by optional chapter while keeping their original global level index
  const chapters: { name: string | null; items: { lv: Lesson; idx: number }[] }[] = [];
  if (mod) {
    mod.lv.forEach((lv, idx) => {
      const chap = lv.chapter ?? null;
      const last = chapters[chapters.length - 1];
      if (!last || last.name !== chap) {
        chapters.push({ name: chap, items: [{ lv, idx }] });
      } else {
        last.items.push({ lv, idx });
      }
    });
  }

  const completedCount = mod
    ? mod.lv.filter((_, idx) => (player.done[levelKey(mod.id, idx)] ?? 0) > 0).length
    : 0;
  const earnedStars = mod
    ? mod.lv.reduce((acc, _, idx) => acc + (player.done[levelKey(mod.id, idx)] ?? 0), 0)
    : 0;
  const progressPct = mod && mod.lv.length > 0 ? Math.round((completedCount / mod.lv.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigatePlanet(world.planet)}
          className="inline-flex items-center gap-2 rounded-lg border border-teal-800/70 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-100 hover:bg-[#123138] cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à la carte
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openGlossary}
            className="inline-flex items-center gap-2 rounded-lg border border-teal-800/70 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-200 hover:bg-[#123138] cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-4 w-4" />
            Glossaire
          </button>
          <button
            type="button"
            onClick={() => setView({ type: 'scores' })}
            className="inline-flex items-center gap-2 rounded-lg border border-teal-800/70 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-amber-200 hover:bg-[#123138] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trophy className="h-4 w-4" />
            Scores
          </button>
        </div>
      </div>

      {/* Convivial Module Header + Progress */}
      <div className={`rounded-xl border p-6 space-y-4 ${theme.cardSurface}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-extrabold text-white">
              {world.ic} {world.n}
            </h1>
            <p className={`max-w-[68ch] text-sm leading-relaxed ${theme.mutedText}`}>{world.d}</p>
          </div>
          {mod && (
            <div className={`text-right text-xs tabular-nums space-y-1 ${theme.mutedText}`}>
              <div className="font-semibold text-white">
                {completedCount} / {mod.lv.length} niveaux validés
              </div>
              <div className="text-amber-300">
                {earnedStars} / {mod.lv.length * 3} étoiles obtenues
              </div>
            </div>
          )}
        </div>

        {presentation && (
          <div className={`border-t pt-4 space-y-2 ${theme.dividerBorder}`}>
            <h2 className={`text-xs font-bold uppercase tracking-wider ${theme.accentText}`}>
              {presentation.purposeTitle}
            </h2>
            <div className="grid gap-3 sm:grid-cols-3 text-xs leading-relaxed text-slate-100/90">
              {presentation.pillars.map((pillar) => (
                <div key={pillar.title}>
                  <div className="font-semibold text-white">{pillar.title}</div>
                  <p className={theme.mutedText}>{pillar.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {mod && (
          <div className="space-y-1.5">
            <div className={`h-2 w-full overflow-hidden rounded-full ${theme.progressTrack}`}>
              <div
                className={`h-full rounded-full transition-all duration-300 ${theme.progressFill}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className={`flex flex-wrap items-center justify-between gap-2 text-xs ${theme.mutedText}`}>
              <span>Choisis une étape pour ouvrir son schéma interactif et ses épreuves.</span>
              <span className="tabular-nums">{progressPct} % complété</span>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Visio Discovery Lab inside Visio worlds */}
      {presentation?.id === 'visio' ? (
        <div className={`rounded-xl border p-4 sm:p-5 space-y-4 ${theme.cardSurface}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Layers className={`h-5 w-5 shrink-0 ${theme.accentText}`} />
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Atelier interactif Visio, Constructeurs &amp; Architecture Cisco
                </h2>
                <p className={`text-xs ${theme.mutedText}`}>
                  Découvre la visioconférence en général (histoire, matériel, usages), compare les marques et clique sur les serveurs Cisco.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSandboxOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${theme.toggleBtn}`}
            >
              {sandboxOpen ? 'Réduire l’atelier' : 'Ouvrir l’atelier'}
              {sandboxOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>

          {sandboxOpen && (
            <div className="space-y-3">
              <div className={`flex flex-nowrap sm:flex-wrap gap-1 rounded-lg border p-1 max-w-full overflow-x-auto ${theme.tabBarBg}`}>
                {(
                  [
                    ['visio-general', '1. La visioconférence en général'],
                    ['visio-vendors', '2. Constructeurs (Cisco, Polycom, Lifesize…)'],
                    ['cisco-arch', '3. Architecture Cisco cliquable'],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSandboxMode(m)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      sandboxMode === m ? theme.tabActive : theme.tabIdle
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <VisioArchitectureExplorer mode={sandboxMode} initialNode="endpoint" />
            </div>
          )}
        </div>
      ) : techWorkshop && presentation ? (
        <div className={`rounded-xl border p-4 sm:p-5 space-y-4 ${theme.cardSurface}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Layers className={`h-5 w-5 shrink-0 ${theme.accentText}`} />
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  {presentation.workshopTitle}
                </h2>
                <p className={`text-xs ${theme.mutedText}`}>{presentation.workshopSubtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSandboxOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${theme.toggleBtn}`}
            >
              {sandboxOpen ? 'Réduire l’atelier' : 'Ouvrir l’atelier'}
              {sandboxOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>

          {sandboxOpen && (
            <TechGeneralWorkshop
              key={techWorkshop.moduleId}
              workshop={techWorkshop}
              theme={theme}
            />
          )}
        </div>
      ) : null}

      {/* Interactive Cisco Practice Labs inside Labo Visio & Labo Téléphonie */}
      {(world.id === 'chantier-visio' || world.id === 'labo-telephonie') && (
        <div className={`rounded-xl border p-4 sm:p-5 space-y-4 ${theme.cardSurface}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Layers className={`h-5 w-5 shrink-0 ${theme.accentText}`} />
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Cisco Practice Labs Interactifs ({world.id === 'chantier-visio' ? 'Visio & Expressway' : 'ToIP, CUCM & CUBE'})
                </h2>
                <p className={`text-xs ${theme.mutedText}`}>
                  Manipule directement les interfaces Cisco (CUCM, Expressway, Switch/DHCP, CLI IOS-XE) et teste tes configurations en direct.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPracticeLabOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${theme.toggleBtn}`}
            >
              {practiceLabOpen ? 'Réduire le lab' : 'Ouvrir le lab'}
              {practiceLabOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>

          {practiceLabOpen && (
            <CiscoPracticeLab
              track={world.id === 'chantier-visio' ? 'visio' : 'toip'}
              showLabSelector
            />
          )}
        </div>
      )}

      {world.advTech ? (
        <div className={`rounded-xl border p-6 space-y-4 ${theme.cardSurface}`}>
          <h2 className="font-display text-xl font-bold text-white">🎲 Mission aléatoire</h2>
          <p className={`text-sm ${theme.mutedText}`}>
            8 questions tirées au hasard parmi{' '}
            <strong className="text-white tabular-nums">{advCount}</strong> questions de la base
            technique (QCM, vrai/faux, associations, scénarios). Les options sont mélangées à
            chaque partie.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={advCount === 0}
              onClick={() => startAdvQuiz(world.advTech!, world.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold cursor-pointer disabled:opacity-50 ${theme.tabActive}`}
            >
              <Shuffle className="h-4 w-4" />
              Lancer la mission
            </button>
            <button
              type="button"
              onClick={() => setView({ type: 'database' })}
              className={`rounded-lg border px-4 py-2.5 text-sm font-medium cursor-pointer ${theme.toggleBtn}`}
            >
              🗄️ Base de données
            </button>
          </div>
        </div>
      ) : mod ? (
        <div className="space-y-6">
          {chapters.map((chap, cIdx) => (
            <section key={chap.name ?? `chap-${cIdx}`} className="space-y-3">
              {chap.name && (
                <div className="flex items-center justify-between border-b border-teal-900/70 pb-2">
                  <h2 className="font-display text-base font-bold text-teal-300">{chap.name}</h2>
                  <span className="text-xs text-teal-200/65 tabular-nums">
                    {chap.items.length} module{chap.items.length > 1 ? 's' : ''}
                  </span>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {chap.items.map(({ lv, idx }) => {
                  const locked = isLevelLocked(mod.id, idx, player.done);
                  const stars = player.done[levelKey(mod.id, idx)] ?? 0;
                  const completed = stars > 0;
                  return (
                    <button
                      key={lv.t}
                      type="button"
                      disabled={locked}
                      onClick={() => startBriefing(mod.id, idx, world.id)}
                      className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                        locked
                          ? 'border-teal-950/70 bg-[#07161a]/80 text-teal-100/35 cursor-not-allowed'
                          : completed
                          ? 'border-emerald-500/55 bg-[#0c2927] text-white hover:border-emerald-400/80 hover:-translate-y-0.5 cursor-pointer'
                          : 'border-teal-800/70 bg-[#0b2228] text-white hover:border-teal-400/70 hover:-translate-y-0.5 cursor-pointer'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                          <span
                            className={`inline-flex items-center gap-1.5 ${
                              locked
                                ? 'text-teal-100/35'
                                : completed
                                ? 'text-emerald-300'
                                : 'text-teal-300'
                            }`}
                          >
                            {locked ? (
                              <Lock className="h-3.5 w-3.5" />
                            ) : completed ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <Play className="h-3.5 w-3.5" />
                            )}
                            Niveau {idx + 1}
                          </span>
                          <span className="text-amber-300 tabular-nums" aria-label={`${stars} étoiles sur 3`}>
                            {stars > 0 ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : `${lv.qs.length} épreuves`}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-display text-base font-bold">{lv.t}</h3>
                      </div>
                      <p className="mt-2 text-xs text-teal-100/65 line-clamp-2">{lv.ex}</p>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : null}
    </div>
  );
}
