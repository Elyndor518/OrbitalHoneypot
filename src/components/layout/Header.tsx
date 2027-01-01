import React, { useEffect, useRef, useState } from 'react';
import { Download, FileCode2, FolderArchive, Search, Volume2, VolumeX, X } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';

export function Header() {
  const {
    player,
    view,
    navigatePlanet,
    setView,
    startChallenge,
    openSearch,
    muted,
    toggleMute,
    glossaryOpen,
    openGlossary,
  } = useQuest();
  const [query, setQuery] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [downloading, setDownloading] = useState<'html' | 'zip' | null>(null);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const downloadMenuRef = useRef<HTMLDivElement>(null);
  const [canAccessDownload] = useState<boolean>(() => {
    if (typeof window === 'undefined' || window.location.protocol === 'file:') return false;
    return true;
  });

  useEffect(() => {
    if (!downloadMenuOpen) return;
    const onPointerDown = (ev: PointerEvent) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(ev.target as Node)) {
        setDownloadMenuOpen(false);
      }
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setDownloadMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [downloadMenuOpen]);

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);
  };

  const handleDownloadSingleHtml = async (e?: React.MouseEvent<HTMLElement>) => {
    e?.preventDefault();
    if (downloading) return;
    setDownloading('html');
    setDownloadError(null);
    setDownloadMenuOpen(false);
    try {
      const url = new URL('./orbital-honeypot-game.html', window.location.href).toString();
      const res = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const htmlText = await res.text();
      if (!htmlText.trimStart().toLowerCase().startsWith('<!doctype html') || !htmlText.includes('id="root"')) {
        throw new Error('Fichier HTML autonome invalide reçu du serveur');
      }
      const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
      triggerBlobDownload(blob, 'orbital-honeypot-game.html');
    } catch (err) {
      console.error('HTML download failed:', err);
      setDownloadError('Téléchargement du fichier HTML impossible pour le moment. Rechargez la page et réessayez.');
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadGameZip = async (e?: React.MouseEvent<HTMLElement>) => {
    e?.preventDefault();
    if (downloading) return;
    setDownloading('zip');
    setDownloadError(null);
    setDownloadMenuOpen(false);
    try {
      const url = new URL('./orbital-honeypot-game.zip', window.location.href).toString();
      const res = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const buf = await res.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const hasPkHeader =
        bytes.length > 22 &&
        bytes[0] === 0x50 &&
        bytes[1] === 0x4b &&
        bytes[2] === 0x03 &&
        bytes[3] === 0x04;
      let hasEocd = false;
      const searchStart = Math.max(0, bytes.length - 65558);
      for (let i = bytes.length - 22; i >= searchStart; i--) {
        if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 0x05 && bytes[i + 3] === 0x06) {
          hasEocd = true;
          break;
        }
      }
      if (!hasPkHeader || !hasEocd) {
        throw new Error('Archive ZIP invalide reçue du serveur');
      }
      const blob = new Blob([buf], { type: 'application/zip' });
      triggerBlobDownload(blob, 'orbital-honeypot-game.zip');
    } catch (err) {
      console.error('Download failed:', err);
      setDownloadError('Téléchargement impossible pour le moment. Rechargez la page et réessayez.');
    } finally {
      setDownloading(null);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    openSearch(query);
    setMobileSearchOpen(false);
  };

  useEffect(() => {
    if (mobileSearchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 30);
    }
  }, [mobileSearchOpen]);

  const navItems: { label: string; active: boolean; onClick: () => void }[] = [
    {
      label: 'Carte',
      active:
        (view.type === 'map' && view.planet !== 'solar') ||
        view.type === 'world' ||
        view.type === 'briefing',
      onClick: () => navigatePlanet(player.loc === 'solar' ? 'earth' : player.loc),
    },
    {
      label: 'Système solaire',
      active: view.type === 'map' && view.planet === 'solar',
      onClick: () => navigatePlanet('solar'),
    },
    {
      label: 'Défi 60 s',
      active: view.type === 'quiz' && view.mode === 'challenge',
      onClick: startChallenge,
    },
    {
      label: 'Glossaire',
      active: glossaryOpen || view.type === 'glossary',
      onClick: openGlossary,
    },
    {
      label: 'Scores',
      active: view.type === 'scores',
      onClick: () => setView({ type: 'scores' }),
    },
    {
      label: 'Base QCM',
      active: view.type === 'database',
      onClick: () => setView({ type: 'database' }),
    },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-teal-800/70 bg-[#07191f]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-1.5 sm:flex-nowrap sm:gap-5 sm:px-4 sm:py-3 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigatePlanet('earth')}
          className="flex shrink-0 items-center gap-2 text-left font-display text-base sm:text-lg font-extrabold tracking-tight text-white whitespace-nowrap hover:text-amber-300 transition-colors focus-visible:outline-2 focus-visible:outline-teal-400 rounded min-h-[40px]"
        >
          <span className="inline-flex items-end gap-[2px]" aria-hidden="true">
            <span className="w-[3px] h-2 bg-teal-400 rounded-sm" />
            <span className="w-[3px] h-3.5 bg-teal-400 rounded-sm" />
            <span className="w-[3px] h-5 bg-amber-400 rounded-sm" />
            <span className="w-[3px] h-3.5 bg-teal-400 rounded-sm" />
            <span className="w-[3px] h-2 bg-teal-400 rounded-sm" />
          </span>
          <span>
            Orbital<span className="text-amber-400">Honeypot</span>
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium" aria-label="Navigation principale">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                item.active
                  ? 'border-teal-400 text-white'
                  : 'border-transparent text-teal-100/75 hover:text-white hover:border-teal-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Search + Score & Sound */}
        <div className="contents sm:flex sm:flex-1 lg:flex-none sm:items-center sm:justify-end sm:gap-3 min-w-0">
          <form
            onSubmit={handleSearch}
            className={`${
              mobileSearchOpen ? 'flex' : 'hidden'
            } order-3 w-full sm:flex sm:order-none sm:w-auto sm:flex-1 sm:max-w-xs items-center gap-1.5`}
          >
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Recherche technique ou Wikipédia"
              placeholder="Ex : qu’est-ce qu’une DMZ ?"
              className="w-full min-w-0 min-h-[42px] sm:min-h-[40px] rounded-lg border border-teal-800/80 bg-[#061519] px-3 py-1.5 text-sm text-white placeholder:text-teal-200/45 focus:border-teal-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Rechercher"
              className="inline-flex shrink-0 min-h-[42px] min-w-[42px] sm:min-h-[40px] sm:min-w-[40px] items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-teal-500 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Répondre</span>
            </button>
          </form>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((o) => !o)}
              aria-expanded={mobileSearchOpen}
              aria-label={mobileSearchOpen ? 'Fermer la recherche' : 'Ouvrir la recherche'}
              className="sm:hidden inline-flex min-h-[40px] min-w-[40px] items-center justify-center shrink-0 rounded-lg border border-teal-800/70 bg-[#0b2228] p-2 text-teal-100/85 hover:text-white hover:border-teal-600 transition-colors cursor-pointer"
            >
              {mobileSearchOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
            </button>
            {canAccessDownload && (
              <div ref={downloadMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setDownloadMenuOpen((prev) => !prev)}
                  aria-expanded={downloadMenuOpen}
                  aria-haspopup="menu"
                  aria-busy={downloading !== null}
                  aria-label="Télécharger le jeu"
                  title="Télécharger le jeu (.zip pour mise en ligne ou .html hors-ligne)"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center shrink-0 rounded-lg border border-teal-900/50 bg-[#07191f]/75 p-2 text-teal-200/45 hover:text-teal-100 hover:border-teal-700/70 transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                </button>

                {downloadMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Options de téléchargement"
                    className="absolute right-0 mt-2 w-[min(288px,calc(100vw-24px))] rounded-xl border border-teal-700/50 bg-[#07191f] p-2 shadow-2xl shadow-black/60 z-50"
                  >
                    <a
                      role="menuitem"
                      href="./orbital-honeypot-game.zip"
                      download="orbital-honeypot-game.zip"
                      onClick={handleDownloadGameZip}
                      className="flex items-start gap-2.5 rounded-lg px-3 py-2.5 text-left hover:bg-teal-950/70 transition-colors"
                    >
                      <FolderArchive className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white">Dossier complet (.zip)</div>
                        <div className="text-[11px] leading-snug text-teal-100/75">
                          Prêt pour la mise en ligne (Netlify, Vercel, GitHub Pages, OVH...).
                        </div>
                      </div>
                    </a>
                    <a
                      role="menuitem"
                      href="./orbital-honeypot-game.html"
                      download="orbital-honeypot-game.html"
                      onClick={handleDownloadSingleHtml}
                      className="mt-1 flex items-start gap-2.5 rounded-lg px-3 py-2.5 text-left hover:bg-teal-950/70 transition-colors"
                    >
                      <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white">Fichier unique (.html)</div>
                        <div className="text-[11px] leading-snug text-teal-100/75">
                          1 seul fichier autonome : double-cliquez pour jouer hors-ligne.
                        </div>
                      </div>
                    </a>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Activer les sons' : 'Couper les sons'}
              title={muted ? 'Activer les sons' : 'Couper les sons'}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center shrink-0 rounded-lg border border-teal-800/70 bg-[#0b2228] p-2 text-teal-100/80 hover:text-white hover:border-teal-600 transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <span className="shrink-0 font-mono text-xs sm:text-sm font-semibold tabular-nums text-amber-300 whitespace-nowrap">
              {player.pts} pts
            </span>
          </div>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        className="flex lg:hidden items-center gap-3 overflow-x-auto border-t border-teal-900/70 px-3 py-1 text-xs font-medium"
        aria-label="Navigation mobile"
      >
        {navItems.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className={`whitespace-nowrap shrink-0 min-h-[38px] px-2 border-b-2 transition-colors ${
              item.active
                ? 'border-teal-400 text-white'
                : 'border-transparent text-teal-100/75 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
      {downloadError && (
        <div
          role="alert"
          className="border-t border-rose-500/40 bg-rose-950/90 px-4 py-1.5 text-center text-xs text-rose-200"
        >
          {downloadError}
        </div>
      )}
    </header>
  );
}
