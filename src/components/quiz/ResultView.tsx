import { ArrowRight, Award, BookOpen, Map, RotateCcw, Trophy } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { isLevelLocked, MODULES_BY_ID } from '../../data/modules';
import { BADGES } from '../../data/worlds';
import type { TechDomain } from '../../types/quest';

interface ResultViewProps {
  mode: 'level' | 'challenge' | 'adv';
  okCount: number;
  total: number;
  moduleId?: string;
  levelIdx?: number;
  worldId?: string;
  tech?: TechDomain;
  newBadges: string[];
  bonus: number;
}

export function ResultView({
  mode,
  okCount,
  total,
  moduleId,
  levelIdx,
  worldId,
  tech,
  newBadges,
  bonus,
}: ResultViewProps) {
  const {
    player,
    startBriefing,
    startChallenge,
    startAdvQuiz,
    openWorld,
    navigatePlanet,
    openGlossary,
  } = useQuest();

  const passed =
    mode === 'challenge' ? okCount >= 5 : total > 0 && okCount >= Math.ceil(total * 0.6);
  const stars =
    mode === 'challenge'
      ? okCount >= 8
        ? 3
        : okCount >= 5
        ? 2
        : okCount >= 2
        ? 1
        : 0
      : okCount === total && total > 0
      ? 3
      : passed
      ? okCount >= total - 1
        ? 2
        : 1
      : 0;

  const mod = moduleId ? MODULES_BY_ID[moduleId] : undefined;
  const hasNextLevel =
    mode === 'level' &&
    mod &&
    levelIdx !== undefined &&
    levelIdx + 1 < mod.lv.length &&
    !isLevelLocked(mod.id, levelIdx + 1, player.done);

  return (
    <div className="mx-auto max-w-2xl rounded-xl border border-teal-700/60 bg-gradient-to-br from-[#0e2a30] via-[#0f2329] to-[#0b1b22] p-6 md:p-8 text-center space-y-6 shadow-xl">
      <div className="text-4xl" aria-hidden="true">
        {passed ? '🏆' : '🛠️'}
      </div>

      <div className="space-y-2">
        <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white">
          {mode === 'challenge'
            ? 'Fin du défi 60 secondes !'
            : passed
            ? 'Mission accomplie !'
            : 'À retravailler'}
        </h1>
        <p className="text-sm text-teal-100/80">
          {mode === 'challenge'
            ? 'Score enregistré au tableau des enquêteurs.'
            : passed
            ? 'Tu as validé les objectifs techniques de cette mission.'
            : 'Il faut au moins 60 % de bonnes réponses pour débloquer la suite.'}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 rounded-xl border border-teal-800/75 bg-[#07161b] p-4 tabular-nums">
        <div>
          <div className="text-xs uppercase tracking-wider text-teal-200/70">Réussite</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-white">
            {okCount} / {total}
          </div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-teal-200/70">Étoiles</div>
          <div className="mt-1 text-2xl text-amber-300" aria-label={`${stars} étoiles sur 3`}>
            {'★'.repeat(stars) + '☆'.repeat(3 - stars)}
          </div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-teal-200/70">Bonus</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-300">
            +{bonus} pts
          </div>
        </div>
      </div>

      {newBadges.length > 0 && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-2 text-left">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Award className="h-4 w-4" />
            Nouveaux badges débloqués
          </div>
          <div className="flex flex-wrap gap-2">
            {newBadges.map((b) => (
              <span
                key={b}
                className="rounded-lg border border-amber-400/40 bg-slate-900/80 px-3 py-1.5 text-sm font-semibold text-amber-200"
              >
                {BADGES[b] ?? b}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        {hasNextLevel && moduleId && levelIdx !== undefined && (
          <button
            type="button"
            onClick={() => startBriefing(moduleId, levelIdx + 1, worldId)}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
          >
            Niveau suivant
            <ArrowRight className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            if (mode === 'level' && moduleId && levelIdx !== undefined) {
              startBriefing(moduleId, levelIdx, worldId);
            } else if (mode === 'challenge') {
              startChallenge();
            } else if (mode === 'adv' && tech && worldId) {
              startAdvQuiz(tech, worldId);
            }
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-500 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Rejouer
        </button>

        {worldId ? (
          <button
            type="button"
            onClick={() => openWorld(worldId)}
            className="inline-flex items-center gap-2 rounded-lg border border-teal-700/60 bg-[#07161b] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <Trophy className="h-4 w-4" />
            Retour au monde
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigatePlanet(player.loc)}
            className="inline-flex items-center gap-2 rounded-lg border border-teal-700/60 bg-[#07161b] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <Map className="h-4 w-4" />
            Retour à la carte
          </button>
        )}
        <button
          type="button"
          onClick={openGlossary}
          className="inline-flex items-center gap-2 rounded-lg border border-teal-700/60 bg-[#07161b] px-4 py-2.5 text-sm font-medium text-teal-200 hover:bg-teal-900/50 cursor-pointer"
        >
          <BookOpen className="h-4 w-4" />
          Glossaire
        </button>
      </div>
    </div>
  );
}
