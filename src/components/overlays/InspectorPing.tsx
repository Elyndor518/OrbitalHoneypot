import React, { useEffect, useRef, useState } from 'react';
import { CornerDownLeft, Search, X } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';

function MrPingAvatar({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Badge backdrop */}
      <circle cx="32" cy="32" r="30" fill="#0f2930" stroke="#fbbf24" strokeWidth="3" />
      {/* Shoulders / trench coat */}
      <path d="M12 56c3-12 11-16 20-16s17 4 20 16" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
      <path d="M25 40l7 10 7-10" fill="#f8fafc" />
      <path d="M31 44l1 12 2-12" fill="#dc2626" />
      {/* Coat collar lapels */}
      <path d="M20 42l12 9-4 5-11-9z" fill="#334155" />
      <path d="M44 42l-12 9 4 5 11-9z" fill="#334155" />
      {/* Head */}
      <ellipse cx="32" cy="30" rx="12.5" ry="13" fill="#0f172a" />
      <ellipse cx="32" cy="31" rx="9.2" ry="10.2" fill="#f8fafc" />
      {/* Detective fedora */}
      <ellipse cx="32" cy="20.5" rx="18" ry="4.2" fill="#d97706" stroke="#78350f" strokeWidth="1.5" />
      <path d="M19 20l3-10.5c1-2 4-2.5 10-2.5s9 .5 10 2.5L45 20" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
      <rect x="20.5" y="16.5" width="23" height="3.2" rx="1.2" fill="#0f2930" />
      {/* Eyes & smart glasses */}
      <circle cx="27.5" cy="29.5" r="4.2" fill="#0ea5e9" fillOpacity="0.18" stroke="#334155" strokeWidth="1.5" />
      <circle cx="36.5" cy="29.5" r="4.2" fill="#0ea5e9" fillOpacity="0.18" stroke="#334155" strokeWidth="1.5" />
      <line x1="31.7" y1="29.5" x2="32.3" y2="29.5" stroke="#334155" strokeWidth="1.5" />
      <circle cx="27.5" cy="29.5" r="1.7" fill="#0f172a" />
      <circle cx="36.5" cy="29.5" r="1.7" fill="#0f172a" />
      <circle cx="28.1" cy="28.8" r="0.6" fill="#ffffff" />
      <circle cx="37.1" cy="28.8" r="0.6" fill="#ffffff" />
      {/* Friendly penguin beak */}
      <path d="M28.5 34.2L32 38.8l3.5-4.6c-1.8-.9-5.2-.9-7 0z" fill="#f59e0b" stroke="#b45309" strokeWidth="1" />
      {/* Magnifying glass held at side */}
      <line x1="47.5" y1="45" x2="54" y2="52" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="45" cy="42" r="5.5" fill="#bae6fd" fillOpacity="0.45" stroke="#fbbf24" strokeWidth="2.2" />
    </svg>
  );
}

const QUICK_TOPICS = ['DNS vs DHCP', 'Ports TCP clés', 'Kerberos AD', 'TLS 1.3'];

export function InspectorPing() {
  const {
    pingMessages,
    pingOpen,
    pingUnread,
    pingLoading,
    setPingOpen,
    quipText,
    askPing,
    startBriefing,
    openSearch,
  } = useQuest();
  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (pingOpen && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [pingMessages, pingLoading, pingOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || pingLoading) return;
    void askPing(input);
    setInput('');
  };

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40">
      {pingOpen && (
        <section
          aria-label="Assistant Mr Ping"
          className="absolute bottom-14 sm:bottom-16 right-0 w-[min(390px,calc(100vw-24px))] rounded-xl border border-teal-600/80 bg-[#07161b] p-3 shadow-2xl"
        >
          <div className="mb-2 flex items-center justify-between border-b border-teal-800/70 pb-2">
            <div className="flex items-center gap-2.5">
              <MrPingAvatar size={36} />
              <div>
                <div className="font-display text-sm font-bold text-amber-300 leading-tight">
                  Mr Ping
                </div>
                <div className="text-[11px] text-teal-200/75">
                  Expert tech · Réseaux, Systèmes &amp; Sécurité
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPingOpen(false)}
              aria-label="Fermer Mr Ping"
              className="rounded p-1.5 text-teal-200/70 hover:bg-teal-900/50 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            ref={listRef}
            className="max-h-[44vh] space-y-2 overflow-y-auto pr-1 text-sm"
          >
            {pingMessages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-lg border px-3 py-2 leading-relaxed ${
                  msg.from === 'user'
                    ? 'ml-6 border-teal-600/60 bg-teal-950/70 text-teal-100'
                    : 'border-teal-800/75 bg-[#0b2228] text-teal-50/92'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                {msg.links && msg.links.length > 0 && (
                  <div className="mt-1.5 space-y-1 border-t border-teal-800/60 pt-1.5 text-xs">
                    {msg.links.map((lnk) => (
                      <div key={`${lnk.moduleId}-${lnk.levelIdx}`}>
                        {lnk.locked ? (
                          <span className="text-teal-200/60">
                            🔒 Niveau verrouillé : {lnk.label}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startBriefing(lnk.moduleId, lnk.levelIdx)}
                            className="text-teal-300 underline underline-offset-2 hover:text-teal-200 cursor-pointer"
                          >
                            📚 Voir « {lnk.label} »
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {msg.webSearchQuery && (
                  <div className="mt-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => openSearch(msg.webSearchQuery!)}
                      className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer"
                    >
                      <Search className="h-3 w-3" />
                      Chercher sur le web
                    </button>
                  </div>
                )}
              </div>
            ))}

            {pingLoading && (
              <div className="rounded-lg border border-amber-500/40 bg-[#0b2228] px-3 py-2 text-xs font-medium text-amber-200/90">
                Mr Ping analyse ta question technique…
              </div>
            )}
          </div>

          {/* Quick technical prompt suggestions */}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                disabled={pingLoading}
                onClick={() => void askPing(`Explique simplement : ${topic}`)}
                className="rounded border border-teal-700/70 bg-[#0a1f26] px-2 py-1 text-[11px] text-teal-200 hover:border-amber-400/70 hover:text-amber-200 disabled:opacity-50 cursor-pointer"
              >
                {topic}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-2 flex gap-1.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pose n’importe quelle question technique…"
              aria-label="Question technique à Mr Ping"
              className="min-w-0 flex-1 rounded-lg border border-teal-700/80 bg-[#061519] px-3 py-2 text-sm text-white placeholder:text-teal-200/45 focus:border-teal-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={pingLoading || !input.trim()}
              aria-label="Envoyer"
              className="shrink-0 rounded-lg bg-teal-600 px-3 py-2 text-white hover:bg-teal-500 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <CornerDownLeft className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      {quipText && !pingOpen && (
        <div
          role="status"
          className="absolute bottom-2 right-[58px] sm:bottom-3 sm:right-[68px] w-max max-w-[210px] sm:max-w-[240px] rounded-xl border-2 border-slate-900 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-lg"
        >
          {quipText}
        </div>
      )}

      <button
        type="button"
        onClick={() => setPingOpen(!pingOpen)}
        aria-label="Ouvrir Mr Ping"
        className={`flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full shadow-lg transition-transform hover:scale-105 cursor-pointer ${
          pingUnread && !pingOpen ? 'anim-bob' : ''
        }`}
      >
        <MrPingAvatar size={54} />
      </button>
    </div>
  );
}
