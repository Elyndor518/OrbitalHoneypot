import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Search } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { getDeduplicatedGlossary, normalizeText } from '../../data/glossary';

export function GlossaryView() {
  const { player, navigatePlanet } = useQuest();
  const [filter, setFilter] = useState('');

  const allEntries = useMemo(() => getDeduplicatedGlossary(), []);

  const filtered = useMemo(() => {
    const q = normalizeText(filter);
    if (!q) return allEntries;
    return allEntries.filter(
      ([term, def]) => normalizeText(term).includes(q) || normalizeText(def).includes(q)
    );
  }, [allEntries, filter]);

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

        <span className="text-xs font-semibold text-teal-200/75 tabular-nums">
          {filtered.length} terme{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''} · {allEntries.length} au total
        </span>
      </div>

      <div className="rounded-xl border border-teal-700/60 bg-gradient-to-br from-[#0e2a30] via-[#0f2329] to-[#0b1b22] p-6 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-6 w-6 text-teal-300" />
            <h1 className="font-display text-2xl font-extrabold text-white">Glossaire technique</h1>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-teal-300/70" />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filtrer un terme ou acronyme…"
              aria-label="Filtrer le glossaire"
              className="w-full rounded-lg border border-teal-700/80 bg-[#061519] py-2 pl-9 pr-3 text-sm text-white placeholder:text-teal-200/40 focus:border-teal-400 focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-lg border border-teal-800/75 bg-[#07161b] p-6 text-center text-sm text-teal-200/70">
            Aucun terme ne correspond à « {filter} ».
          </p>
        ) : (
          <dl className="grid gap-3 sm:grid-cols-2">
            {filtered.map(([term, def]) => (
              <div
                key={term}
                className="rounded-xl border border-teal-800/75 bg-[#07161b] p-4 space-y-1"
              >
                <dt className="font-display text-base font-bold text-teal-300">{term}</dt>
                <dd className="text-sm leading-relaxed text-teal-50/85">{def}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
