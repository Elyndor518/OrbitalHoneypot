import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Terminal,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { extractGlossaryTerms, getFirstSentence, GLOSSARY } from '../../data/glossary';
import { isLevelLocked, MODULES_BY_ID } from '../../data/modules';
import { MODULE_VULGARIZATION } from '../../data/vulgarization';
import { getTechThemeByModuleId } from '../../data/techPresentation';
import { TECH_WORKSHOPS } from '../../data/techWorkshops';
import { NetworkDiagram } from '../common/NetworkDiagram';
import { RichGlossaryText } from '../common/RichGlossaryText';
import { CiscoPracticeLab } from './CiscoPracticeLab';
import { TechGeneralWorkshop } from './TechGeneralWorkshop';
import { VisioArchitectureExplorer } from './VisioArchitectureExplorer';

interface BriefingViewProps {
  moduleId: string;
  levelIdx: number;
  worldId?: string;
}

export function BriefingView({ moduleId, levelIdx, worldId }: BriefingViewProps) {
  const {
    openWorld,
    navigatePlanet,
    startBriefing,
    startLevelQuiz,
    openTooltip,
    openGlossary,
    player,
  } = useQuest();
  const mod = MODULES_BY_ID[moduleId];
  const lesson = mod?.lv[levelIdx];
  const [showSummary, setShowSummary] = useState(false);

  if (!mod || !lesson) {
    return (
      <div className="rounded-xl border border-teal-700/60 bg-[#0b2228] p-6">
        <p className="text-teal-100/80">Briefing introuvable.</p>
        <button
          type="button"
          onClick={() => navigatePlanet(player.loc)}
          className="mt-4 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-500 cursor-pointer"
        >
          Retour à la carte
        </button>
      </div>
    );
  }

  const terms = extractGlossaryTerms(`${lesson.txt} ${lesson.ex}`);
  const vulgarizationLines = MODULE_VULGARIZATION[moduleId] ?? [];
  const hasPrev = levelIdx > 0;
  const hasNext = levelIdx + 1 < mod.lv.length && !isLevelLocked(moduleId, levelIdx + 1, player.done);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => (worldId ? openWorld(worldId) : navigatePlanet(player.loc))}
            className="inline-flex items-center gap-2 rounded-lg border border-teal-800/70 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-100 hover:bg-[#123138] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour au module
          </button>

          <button
            type="button"
            onClick={openGlossary}
            className="inline-flex items-center gap-2 rounded-lg border border-teal-800/70 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-200 hover:bg-[#123138] cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-4 w-4" />
            Glossaire
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-teal-200/70 tabular-nums">
          <span>{mod.name}</span>
          <span aria-hidden="true">·</span>
          <span>
            Niveau {levelIdx + 1} sur {mod.lv.length}
          </span>
        </div>
      </div>

      <article className="rounded-xl border border-teal-500/45 bg-gradient-to-br from-[#0e2a30] via-[#0f2329] to-[#0b1b22] p-5 sm:p-7 space-y-6">
        <header className="space-y-2">
          {lesson.chapter && (
            <div className="text-xs font-semibold text-teal-300">{lesson.chapter}</div>
          )}
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white">
            {lesson.t}
          </h1>
          <div className="max-w-[68ch] text-base leading-relaxed text-slate-200">
            <RichGlossaryText text={lesson.txt} />
          </div>
        </header>

        {levelIdx === 0 && TECH_WORKSHOPS[moduleId] && !lesson.practiceLab && !lesson.interactiveDiagram && (
          <TechGeneralWorkshop
            key={moduleId}
            workshop={TECH_WORKSHOPS[moduleId]}
            theme={getTechThemeByModuleId(moduleId)}
          />
        )}

        {lesson.practiceLab ? (
          <CiscoPracticeLab
            track={lesson.practiceLab.track}
            initialLabIndex={lesson.practiceLab.labIdx}
          />
        ) : lesson.interactiveDiagram ? (
          <VisioArchitectureExplorer
            mode={lesson.interactiveDiagram}
            initialNode={lesson.defaultNode}
          />
        ) : (
          lesson.n.length > 0 && <NetworkDiagram nodes={lesson.n} links={lesson.l} />
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-teal-500/35 bg-[#07161b]/90 p-4 text-sm leading-relaxed text-slate-200">
            <div className="mb-1.5 text-xs font-semibold text-teal-300">Mise en situation</div>
            <RichGlossaryText text={lesson.ex} />
          </div>

          {lesson.code ? (
            <div className="rounded-xl border border-teal-800/70 bg-[#061519] p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-emerald-300">
                <Terminal className="h-3.5 w-3.5" />
                Configuration / Commandes
              </div>
              <pre className="overflow-x-auto font-mono text-xs md:text-sm leading-relaxed text-teal-200">
                <code>{lesson.code}</code>
              </pre>
            </div>
          ) : (
            vulgarizationLines.length > 0 && (
              <div className="rounded-xl border border-teal-800/70 bg-[#07161b] p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-amber-300">
                    Vue d’ensemble du thème
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-teal-100/75">
                    Besoin d’un rappel rapide avant le quiz ? Déplie les 10 points essentiels de « {mod.name} ».
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSummary((v) => !v)}
                  className="inline-flex items-center justify-between gap-2 rounded-lg border border-teal-700/70 bg-[#0b2228] px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-[#123138] cursor-pointer"
                >
                  <span>Comprendre en 10 points essentiels</span>
                  {showSummary ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              </div>
            )
          )}
        </div>

        {lesson.code && vulgarizationLines.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setShowSummary((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg border border-teal-700/70 bg-[#07161b] px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-[#123138] cursor-pointer"
            >
              <span>Comprendre {mod.name} en 10 points essentiels</span>
              {showSummary ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          </div>
        )}

        {showSummary && vulgarizationLines.length > 0 && (
          <section className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-5 space-y-3">
            <div className="text-xs font-semibold text-amber-300">
              L’essentiel de « {mod.name} » en 10 points
            </div>
            <ol className="grid gap-2 sm:grid-cols-2 text-sm leading-relaxed text-slate-200">
              {vulgarizationLines.map((line, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="font-mono text-xs font-semibold text-amber-400/90 tabular-nums pt-0.5 shrink-0">
                    {String(i + 1).padStart(2, '0')}.
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {terms.length > 0 && (
          <section className="rounded-xl border border-teal-800/70 bg-[#07161b]/80 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <BookOpen className="h-3.5 w-3.5" />
              Mots-clés à retenir ({terms.length})
            </div>
            <dl className="grid gap-2 sm:grid-cols-2">
              {terms.map((term) => (
                <div
                  key={term}
                  className="rounded-lg border border-teal-900/70 bg-[#0b2228] px-3 py-2 text-xs"
                >
                  <dt className="inline">
                    <button
                      type="button"
                      onClick={() => openTooltip(term)}
                      className="font-bold text-teal-300 hover:underline cursor-pointer"
                    >
                      {term}
                    </button>
                  </dt>
                  <dd className="mt-0.5 text-teal-100/80">
                    {getFirstSentence(GLOSSARY[term] || '')}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-teal-900/70 pt-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => startBriefing(moduleId, levelIdx - 1, worldId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-800/70 bg-[#07161b] px-3 py-2 text-xs font-medium text-teal-100 hover:bg-[#123138] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Précédent
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={() => startBriefing(moduleId, levelIdx + 1, worldId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-800/70 bg-[#07161b] px-3 py-2 text-xs font-medium text-teal-100 hover:bg-[#123138] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              Suivant
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <span className="ml-1 text-xs text-teal-200/70 tabular-nums">
              {lesson.qs.length} épreuve{lesson.qs.length > 1 ? 's' : ''} dans ce niveau
            </span>
          </div>

          <button
            type="button"
            onClick={() => startLevelQuiz(moduleId, levelIdx, worldId)}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-6 py-3 text-sm font-bold text-white hover:bg-teal-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Lancer les épreuves
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </article>
    </div>
  );
}
