import { useState } from 'react';
import { ArrowLeft, BookOpen, Trash2, Trophy } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';

export function LeaderboardView() {
  const { player, navigatePlanet, resetProgress, openGlossary } = useQuest();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigatePlanet(player.loc)}
          className="inline-flex items-center gap-2 rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à la carte
        </button>

        <button
          type="button"
          onClick={openGlossary}
          className="inline-flex items-center gap-2 rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-200 hover:bg-teal-900/50 cursor-pointer"
        >
          <BookOpen className="h-4 w-4" />
          Glossaire
        </button>
      </div>

      <div className="rounded-xl border border-teal-700/60 bg-gradient-to-br from-[#0e2a30] via-[#0f2329] to-[#0b1b22] p-6 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-6 w-6 text-amber-400" />
            <h1 className="font-display text-2xl font-extrabold text-white">
              Tableau des enquêteurs
            </h1>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Réinitialiser la progression
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-200">Effacer niveaux, badges et scores ?</span>
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500 cursor-pointer"
              >
                Confirmer
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-teal-700/60 bg-[#07161b] px-3 py-1.5 text-xs font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
              >
                Annuler
              </button>
            </div>
          )}
        </div>

        {player.scores.length === 0 ? (
          <div className="rounded-xl border border-teal-800/75 bg-[#07161b] p-8 text-center text-sm text-teal-200/70">
            Aucun score enregistré pour le moment. Termine une mission ou lance un défi 60 secondes !
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-teal-800/75">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-teal-800/75 bg-[#061519] text-xs uppercase tracking-wider text-teal-200/75">
                <tr>
                  <th className="px-4 py-3 font-semibold">#</th>
                  <th className="px-4 py-3 font-semibold">Agent</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 text-right font-semibold">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal-900/60 bg-[#07161b] tabular-nums">
                {player.scores.map((entry, idx) => (
                  <tr key={`${entry.n}-${entry.d}-${idx}`} className="hover:bg-teal-950/50">
                    <td className="px-4 py-3 font-mono text-teal-200/70">{idx + 1}</td>
                    <td className="px-4 py-3 font-semibold text-white">{entry.n}</td>
                    <td className="px-4 py-3 text-teal-200/70">{entry.d}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-amber-300">
                      {entry.p} pts
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
