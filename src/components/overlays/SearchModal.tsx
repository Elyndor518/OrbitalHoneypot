import { useEffect, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { GLOSSARY, lookupGlossaryTerm } from '../../data/glossary';

interface WikiResult {
  status: 'loading' | 'loaded' | 'error';
  title?: string;
  extract?: string;
}

export function SearchModal() {
  const { searchQuery, closeSearch } = useQuest();
  const [wiki, setWiki] = useState<WikiResult>({ status: 'loading' });

  const localMatch = searchQuery ? lookupGlossaryTerm(searchQuery) : null;
  const matchedTerm = localMatch?.term ?? null;
  const cleaned = localMatch?.cleaned ?? '';

  useEffect(() => {
    if (!searchQuery) return;
    setWiki({ status: 'loading' });
    const controller = new AbortController();
    const wikiTerm = `${matchedTerm || cleaned} informatique`;

    fetch(
      `https://fr.wikipedia.org/w/api.php?action=query&generator=search&gsrlimit=1&prop=extracts&exintro=1&explaintext=1&format=json&origin=*&gsrsearch=${encodeURIComponent(
        wikiTerm
      )}`,
      { signal: controller.signal }
    )
      .then((res) => res.json())
      .then((data) => {
        const pages = data?.query?.pages;
        const firstPage = pages ? (Object.values(pages)[0] as { title?: string; extract?: string }) : null;
        if (firstPage && firstPage.title && firstPage.extract) {
          setWiki({
            status: 'loaded',
            title: firstPage.title,
            extract: firstPage.extract.slice(0, 900),
          });
        } else {
          setWiki({ status: 'error' });
        }
      })
      .catch((err) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        setWiki({ status: 'error' });
      });

    return () => controller.abort();
  }, [searchQuery, matchedTerm, cleaned]);

  if (!searchQuery) return null;

  const ddgUrl = `https://duckduckgo.com/?q=${encodeURIComponent(searchQuery)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 p-3 pt-12 sm:p-4 sm:pt-20 backdrop-blur-xs"
      onClick={closeSearch}
      role="dialog"
      aria-modal="true"
      aria-label={`Résultats pour ${searchQuery}`}
    >
      <div
        className="w-full max-w-2xl max-h-[85dvh] overflow-y-auto rounded-xl border border-teal-700/70 bg-[#07161b] p-4 sm:p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">
            🔎 {searchQuery}
          </h2>
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Fermer la recherche"
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] p-2 text-teal-200 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {matchedTerm && (
          <div className="mb-4 rounded-xl border border-teal-800/75 bg-[#0b2228] p-4">
            <h3 className="font-display text-sm font-bold text-amber-300">
              📖 Glossaire OrbitalHoneypot · {matchedTerm}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-teal-50/90">
              {GLOSSARY[matchedTerm]}
            </p>
          </div>
        )}

        <div className="rounded-xl border border-teal-800/75 bg-[#0b2228]/80 p-4">
          {wiki.status === 'loading' && (
            <p className="text-sm text-teal-100/80">🌐 Recherche sur Wikipédia…</p>
          )}
          {wiki.status === 'loaded' && wiki.title && (
            <>
              <h3 className="font-display text-sm font-bold text-teal-300">
                🌐 Wikipédia · {wiki.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-teal-50/90">
                {wiki.extract}…
              </p>
              <a
                href={`https://fr.wikipedia.org/wiki/${encodeURIComponent(wiki.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-teal-300 hover:text-teal-200 underline underline-offset-2"
              >
                Lire la suite sur Wikipédia
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </>
          )}
          {wiki.status === 'error' && (
            <p className="text-sm text-teal-100/80">
              🌐 Recherche Wikipédia indisponible dans ce contexte.{' '}
              {!matchedTerm && 'Terme absent du glossaire local. '}
              <a
                href={ddgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-teal-300 underline underline-offset-2 hover:text-teal-200"
              >
                Chercher sur DuckDuckGo
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
