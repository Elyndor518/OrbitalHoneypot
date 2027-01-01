import { useQuest } from '../../context/QuestContext';
import { BADGES } from '../../data/worlds';

export function AgentBottomBar() {
  const {
    player,
    startChallenge,
    openGlossary,
    setView,
    updateAgentName,
    openIntro,
  } = useQuest();

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
        <div className="rounded-xl border border-teal-700/60 bg-[#0b2228] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <label className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 text-sm font-medium text-teal-100 w-full sm:w-auto">
            <span className="shrink-0">Nom d’agent :</span>
            <input
              type="text"
              value={player.n}
              maxLength={20}
              onChange={(e) => updateAgentName(e.target.value)}
              className="w-full sm:w-44 min-h-[44px] sm:min-h-[40px] rounded-lg border border-teal-700/80 bg-[#061519] px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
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
            className="min-h-[44px] sm:min-h-[40px] rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            ⚡ Défi 60 s
          </button>
          <button
            type="button"
            onClick={openGlossary}
            className="min-h-[44px] sm:min-h-[40px] rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
          >
            📖 Glossaire
          </button>
          <button
            type="button"
            onClick={() => setView({ type: 'scores' })}
            className="min-h-[44px] sm:min-h-[40px] rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
          >
            🏆 Scores
          </button>
          <button
            type="button"
            onClick={() => setView({ type: 'database' })}
            className="min-h-[44px] sm:min-h-[40px] rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
          >
            🗄️ Base QCM
          </button>
          <button
            type="button"
            onClick={openIntro}
            className="min-h-[44px] sm:min-h-[40px] rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer whitespace-nowrap"
          >
            🎬 Intro
          </button>
        </div>
      </div>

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
    </>
  );
}
