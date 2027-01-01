import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { getDeduplicatedGlossary, normalizeText } from '../../data/glossary';

export function GlossaryModal() {
  const { glossaryOpen, closeGlossary } = useQuest();
  const [filter, setFilter] = useState('');
  const allEntries = useMemo(() => getDeduplicatedGlossary(), []);

  useEffect(() => {
    if (!glossaryOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeGlossary();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [glossaryOpen, closeGlossary]);

  const filtered = useMemo(() => {
    const q = normalizeText(filter);
    if (!q) return allEntries;
    return allEntries.filter(
      ([term, def]) => normalizeText(term).includes(q) || normalizeText(def).includes(q)
    );
  }, [allEntries, filter]);

  if (!glossaryOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Glossaire technique"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeGlossary();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4"
    >
      <div className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-teal-700/70 bg-[#07161b] shadow-2xl">
        {/* Header with prominent close button */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-teal-800/80 bg-[#0b2228] px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-teal-300" />
            <h2 className="font-display text-xl font-extrabold text-white">Glossaire technique</h2>
            <span className="font-mono text-xs text-teal-200/70 tabular-nums">
              ({filtered.length}/{allEntries.length})
            </span>
          </div>

          <button
            type="button"
            onClick={closeGlossary}
            aria-label="Fermer le glossaire"
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#07161b] px-3 py-1.5 text-sm font-semibold text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <X className="h-4 w-4" />
            Fermer
          </button>
        </div>

        {/* Search input */}
        <div className="border-b border-teal-900/70 bg-[#061519] px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-teal-300/70" />
            <input
              type="search"
              autoFocus
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Rechercher un terme, protocole ou acronyme (SIP, VLAN, Kerberos…)"
              aria-label="Filtrer le glossaire"
              className="w-full rounded-lg border border-teal-700/80 bg-[#0b2228] py-2 pl-9 pr-3 text-sm text-white placeholder:text-teal-200/40 focus:border-teal-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Terms grid */}
        <div className="overflow-y-auto p-5">
          {filtered.length === 0 ? (
            <p className="rounded-lg border border-teal-800/75 bg-[#0b2228] p-6 text-center text-sm text-teal-200/70">
              Aucun terme ne correspond à « {filter} ».
            </p>
          ) : (
            <dl className="grid gap-3 sm:grid-cols-2">
              {filtered.map(([term, def]) => (
                <div
                  key={term}
                  className="rounded-xl border border-teal-800/75 bg-[#0b2228] p-3.5 space-y-1"
                >
                  <dt className="font-display text-sm font-bold text-teal-300">{term}</dt>
                  <dd className="text-xs leading-relaxed text-teal-50/85">{def}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </div>
  );
}
