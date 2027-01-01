import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  Cpu,
  Database,
  Orbit,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  NEXUS_DB_STATS,
  NEXUS_DOMAIN_LABELS,
  detectRestrictedTopic,
  getNexusTopicSuggestions,
  queryNexusKnowledgeBase,
  type NexusDomain,
  type NexusIllustration,
} from '../../data/nexusKnowledgeDb';

export interface ConsoleMessage {
  id: string;
  from: 'user' | 'bot';
  text: string;
  illustration?: NexusIllustration | null;
  sourceLabel?: string;
  followUps?: string[];
  isAiTopic?: boolean;
  isError?: boolean;
}

interface ServerAiConsoleModalProps {
  open: boolean;
  onClose: () => void;
  onLaunchTitan: () => void;
}

const DOMAIN_KEYS: Array<NexusDomain | 'all'> = [
  'all',
  'reseaux',
  'cyber',
  'cloud',
  'systemes',
  'dev',
  'data',
  'materiel',
];

const INITIAL_MESSAGES: ConsoleMessage[] = [
  {
    id: 'welcome',
    from: 'bot',
    sourceLabel: `Base locale · ${NEXUS_DB_STATS.encyclopediaEntries} fiches + ${NEXUS_DB_STATS.qcmQuestions}+ QCM + ${NEXUS_DB_STATS.glossaryTerms} termes`,
    text: `Console informatique **NEXUS-9** connectée (fonctionne aussi **100 % hors-ligne**).\n\nPose-moi n’importe quelle question sur l’informatique classique et moderne :\n- **Réseaux & Télécoms** : OSI, TCP/UDP, IPv4/IPv6/CIDR, DNS, DHCP, HTTP/3, TLS 1.3, VLAN/STP/LACP, OSPF/BGP, Wi-Fi 7, VPN, VoIP\n- **Cybersécurité** : Zero Trust, OWASP Top 10, Ransomware/3-2-1-1-0, FIDO2/DMARC, crypto classique (AES/RSA/Argon2)\n- **Cloud, DevOps & Systèmes** : AWS/Azure/GCP, Docker/Kubernetes, Terraform, CI/CD, GitOps, Linux, AD/Entra ID/OAuth2/PKI\n- **Dev, Data & Matériel** : Git, REST/GraphQL/gRPC, SOLID, JS/TS/Python/Rust, tests, SQL/ACID, NoSQL, CPU/RAM/NVMe\n\n*(Les questions sur l’**IA** et l’**informatique quantique** sont automatiquement redirigées vers le Cœur Quantique de **Titan**.)*`,
    followUps: [
      'Quelle différence entre Docker et Kubernetes ?',
      'Explique le modèle OSI et TCP/IP',
      'Qu’est-ce que le modèle Zero Trust ?',
    ],
  },
];

const ACCENT_STYLES = {
  cyan: { border: 'border-cyan-500/60', bg: 'bg-cyan-950/70', text: 'text-cyan-300' },
  violet: { border: 'border-violet-500/60', bg: 'bg-violet-950/70', text: 'text-violet-300' },
  amber: { border: 'border-amber-500/60', bg: 'bg-amber-950/70', text: 'text-amber-300' },
  emerald: { border: 'border-emerald-500/60', bg: 'bg-emerald-950/70', text: 'text-emerald-300' },
};

function renderInlineMarkup(line: string, keyPrefix: string) {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-${idx}`} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={`${keyPrefix}-${idx}`}
          className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[12px] text-cyan-200 border border-cyan-800/70"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={`${keyPrefix}-${idx}`} className="italic text-cyan-100/95">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={`${keyPrefix}-${idx}`}>{part}</span>;
  });
}

function FormattedAnswer({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed">
      {blocks.map((block, bIdx) => {
        const lines = block
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        const isList = lines.length > 0 && lines.every((l) => /^([-•]|\d+\.)\s+/.test(l));
        if (isList) {
          return (
            <ul key={`ul-${bIdx}`} className="space-y-1.5 pl-1">
              {lines.map((line, lIdx) => (
                <li key={`li-${bIdx}-${lIdx}`} className="flex items-start gap-2 text-slate-100">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <span>
                    {renderInlineMarkup(line.replace(/^([-•]|\d+\.)\s+/, ''), `li-${bIdx}-${lIdx}`)}
                  </span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <div key={`b-${bIdx}`} className="space-y-1">
            {lines.map((line, lIdx) => (
              <p key={`p-${bIdx}-${lIdx}`} className="text-slate-100">
                {renderInlineMarkup(line, `p-${bIdx}-${lIdx}`)}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function IllustrationCard({ illustration }: { illustration: NexusIllustration }) {
  return (
    <div className="mt-3 rounded-xl border border-cyan-700/70 bg-[#051120] p-3">
      <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
        <span>{illustration.title}</span>
        <span className="rounded bg-cyan-950 px-1.5 py-0.5 text-[10px] text-cyan-200 border border-cyan-800/70">
          {illustration.kind === 'comparison'
            ? 'Comparatif'
            : illustration.kind === 'layers'
              ? 'Couches'
              : 'Flux'}
        </span>
      </div>
      <div
        className={`grid gap-2 ${
          illustration.steps.length <= 2
            ? 'grid-cols-1 sm:grid-cols-2'
            : illustration.steps.length === 3
              ? 'grid-cols-1 sm:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {illustration.steps.map((st, i) => {
          const acc = ACCENT_STYLES[st.accent ?? (['cyan', 'violet', 'amber', 'emerald'] as const)[i % 4]];
          return (
            <div key={`${st.label}-${i}`} className={`rounded-lg border ${acc.border} ${acc.bg} p-2`}>
              <div className={`text-[11px] font-extrabold ${acc.text}`}>{st.label}</div>
              <div className="mt-0.5 text-[11px] leading-snug text-slate-200">{st.detail}</div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 border-t border-cyan-900/70 pt-1.5 text-[11px] text-cyan-100/85">
        <span className="font-bold text-emerald-300">À retenir : </span>
        {illustration.takeaway}
      </div>
    </div>
  );
}

export function ServerAiConsoleModal({
  open,
  onClose,
  onLaunchTitan,
}: ServerAiConsoleModalProps) {
  const [messages, setMessages] = useState<ConsoleMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [localOnly, setLocalOnly] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [domainFilter, setDomainFilter] = useState<NexusDomain | 'all'>('all');
  const [titanUnlocked, setTitanUnlocked] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  if (!open) return null;

  const resetChat = () => {
    setMessages(INITIAL_MESSAGES);
    setInput('');
  };

  const copyAnswer = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      // Clipboard unavailable in restricted sandbox
    }
  };

  const replyFromLocalDb = (question: string, filter: NexusDomain | 'all', fallbackNote: boolean) => {
    const res = queryNexusKnowledgeBase(question, filter);
    if (res.isRestrictedTopic) {
      setTitanUnlocked(true);
    }
    setMessages((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        from: 'bot',
        text: res.answer,
        illustration: res.illustration,
        sourceLabel: fallbackNote ? `${res.sourceLabel} (relais hors-ligne)` : res.sourceLabel,
        followUps: res.followUps,
        isAiTopic: res.isRestrictedTopic,
      },
    ]);
  };

  const sendQuestion = async (rawText: string) => {
    const question = rawText.trim();
    if (!question || loading) return;

    const userMsg: ConsoleMessage = {
      id: `u-${Date.now()}`,
      from: 'user',
      text: question,
    };
    const nextHistory = messages
      .filter((m) => !m.isError)
      .slice(-6)
      .map((m) => ({ from: m.from, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    // Strict local gate: NEVER answer AI or quantum questions on NEXUS-9 (online OR offline!)
    if (detectRestrictedTopic(question) !== null) {
      replyFromLocalDb(question, domainFilter, false);
      return;
    }

    if (localOnly) {
      replyFromLocalDb(question, domainFilter, false);
      return;
    }

    setLoading(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch('/api/console/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ question, history: nextHistory, mode: 'station' }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        answer?: string;
        isAiTopic?: boolean;
        illustration?: NexusIllustration | null;
      };

      if (!response.ok || !data.answer) {
        replyFromLocalDb(question, domainFilter, true);
        return;
      }

      const isRestricted = data.isAiTopic === true;
      if (isRestricted) {
        setTitanUnlocked(true);
        const redirectLocal = queryNexusKnowledgeBase('ia quantique', domainFilter);
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            from: 'bot',
            text: data.answer!,
            illustration: redirectLocal.illustration,
            sourceLabel: 'NEXUS-9 · Redirection Titan',
            followUps: redirectLocal.followUps,
            isAiTopic: true,
          },
        ]);
        return;
      }

      const localRelated = queryNexusKnowledgeBase(question, domainFilter);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          from: 'bot',
          text: data.answer!,
          illustration: data.illustration ?? localRelated.illustration ?? null,
          sourceLabel: 'NEXUS-9 · En ligne + Base locale',
          followUps: localRelated.followUps,
          isAiTopic: false,
        },
      ]);
    } catch {
      replyFromLocalDb(question, domainFilter, true);
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const filteredSuggestions = getNexusTopicSuggestions(domainFilter);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Console NEXUS-9 de la salle des serveurs"
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#020612]/90 p-2 sm:p-4"
    >
      <div
        className={`flex h-full flex-col overflow-hidden rounded-2xl border-2 border-cyan-500/75 bg-[#06111e] text-slate-100 shadow-2xl transition-all duration-200 ${
          expanded
            ? 'max-h-[calc(100%-8px)] w-full max-w-[960px]'
            : 'max-h-[680px] w-full max-w-[740px]'
        }`}
      >
        {/* Console Header */}
        <div className="flex items-center justify-between gap-2 border-b border-cyan-800/70 bg-[#091a2c] px-3 sm:px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/50 bg-cyan-950/90 text-cyan-300">
              <Terminal className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-sm sm:text-base font-extrabold text-white">
                Console NEXUS-9 · OrbitalHoneypot
              </h2>
              <p className="flex items-center gap-1.5 truncate text-[11px] text-cyan-200/85">
                <Database className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                {NEXUS_DB_STATS.encyclopediaEntries} fiches · {NEXUS_DB_STATS.qcmQuestions}+ QCM ·{' '}
                {NEXUS_DB_STATS.glossaryTerms} termes
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {titanUnlocked && (
              <button
                type="button"
                onClick={onLaunchTitan}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-400/80 bg-amber-600/90 px-2.5 text-[11px] font-bold text-white hover:bg-amber-500 cursor-pointer whitespace-nowrap"
              >
                <Orbit className="h-3.5 w-3.5" />
                Titan
              </button>
            )}
            <button
              type="button"
              onClick={() => setLocalOnly((v) => !v)}
              title={
                localOnly
                  ? 'Mode local hors-ligne actif (clique pour repasser en Auto)'
                  : 'Mode Auto actif : en ligne avec relais local instantané sans internet'
              }
              className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                localOnly
                  ? 'border-emerald-500/70 bg-emerald-950/75 text-emerald-200 hover:bg-emerald-900/75'
                  : 'border-cyan-600/70 bg-cyan-950/70 text-cyan-100 hover:bg-cyan-900'
              }`}
            >
              {localOnly ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{localOnly ? 'Local' : 'Auto'}</span>
            </button>
            <button
              type="button"
              onClick={resetChat}
              title="Réinitialiser la conversation"
              aria-label="Réinitialiser la conversation"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/90 text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              title={expanded ? 'Réduire la console' : 'Agrandir la console'}
              className="hidden sm:inline-flex h-8 items-center justify-center rounded-lg border border-cyan-700/70 bg-cyan-950/70 px-2.5 text-[11px] font-bold text-cyan-100 hover:bg-cyan-900 cursor-pointer whitespace-nowrap"
            >
              {expanded ? 'Réduire' : 'Agrandir'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la console NEXUS-9"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/90 text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Domain Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-cyan-900/75 bg-[#061425] px-3 py-2">
          {DOMAIN_KEYS.map((dk) => {
            const info = NEXUS_DOMAIN_LABELS[dk];
            const active = domainFilter === dk;
            return (
              <button
                key={dk}
                type="button"
                onClick={() => setDomainFilter(dk)}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-cyan-300 bg-cyan-700/80 text-white'
                    : 'border-cyan-800/70 bg-[#0a1d33] text-cyan-200/85 hover:border-cyan-500 hover:text-white'
                }`}
              >
                {info.emoji} {info.label}
              </button>
            );
          })}
        </div>

        {/* Message History */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-3 sm:px-4 py-3.5 space-y-3.5 bg-[#050d17]"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.from === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`rounded-2xl px-3.5 py-3 ${
                  msg.from === 'user'
                    ? 'max-w-[88%] border border-sky-500/55 bg-sky-900/60 text-xs sm:text-sm font-medium text-white'
                    : msg.isError
                      ? 'w-full border border-red-500/60 bg-red-950/75 text-xs sm:text-sm text-red-200'
                      : 'w-full border border-cyan-800/80 bg-[#0a1a2a] text-slate-100 shadow-lg'
                }`}
              >
                {msg.from === 'bot' && !msg.isError ? (
                  <>
                    <div className="mb-2 flex items-center justify-between gap-2 border-b border-cyan-900/80 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <Cpu className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                        <span className="truncate">{msg.sourceLabel || 'NEXUS-9'}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => void copyAnswer(msg.id, msg.text)}
                        title="Copier la réponse"
                        aria-label="Copier la réponse"
                        className="inline-flex h-6 shrink-0 items-center gap-1 rounded border border-cyan-800/80 bg-[#0b233d] px-1.5 text-[10px] font-semibold normal-case text-cyan-200 hover:border-cyan-400 cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-300" />
                            Copié
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copier
                          </>
                        )}
                      </button>
                    </div>
                    <FormattedAnswer text={msg.text} />
                    {msg.illustration && <IllustrationCard illustration={msg.illustration} />}
                    {msg.followUps && msg.followUps.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-cyan-900/70 pt-2">
                        {msg.followUps.map((fq) => (
                          <button
                            key={fq}
                            type="button"
                            disabled={loading}
                            onClick={() => void sendQuestion(fq)}
                            className="rounded-lg border border-cyan-700/70 bg-[#0c2440] px-2.5 py-1 text-[11px] font-medium text-cyan-100 hover:border-cyan-300 hover:bg-[#13355c] cursor-pointer disabled:opacity-50 text-left"
                          >
                            {fq}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  msg.text
                )}
              </div>

              {msg.isAiTopic && (
                <div className="mt-2 w-full rounded-xl border-2 border-amber-400/80 bg-[#1a1306] p-3 shadow-lg">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>Sujet réservé au Cœur Quantique de Titan (IA / Quantique)</span>
                  </div>
                  <p className="mt-1 text-xs text-amber-100/90">
                    NEXUS-9 ne traite ni l’intelligence artificielle ni l’informatique quantique.
                    Rejoins l’immense salle souterraine de Titan et son drone-relais AETHER pour ces domaines.
                  </p>
                  <button
                    type="button"
                    onClick={onLaunchTitan}
                    className="mt-2.5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-amber-600 px-4 py-2 text-xs sm:text-sm font-extrabold text-white hover:bg-amber-500 cursor-pointer"
                  >
                    <Orbit className="h-4 w-4" />
                    Atterrir sur Titan (Drone AETHER · IA &amp; Quantique)
                  </button>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-start">
              <div className="flex items-center gap-2 rounded-xl border border-cyan-800/80 bg-[#0a1a2a] px-3.5 py-2.5 text-xs text-cyan-200">
                <Bot className="h-4 w-4 text-cyan-300" />
                <span>Analyse en cours sur le cluster NEXUS-9…</span>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Domain Topic Suggestions */}
        <div className="flex gap-1.5 overflow-x-auto border-t border-cyan-900/70 bg-[#071524] px-3 py-2">
          {filteredSuggestions.map((entry) => (
            <button
              key={entry.id}
              type="button"
              disabled={loading}
              onClick={() => void sendQuestion(entry.title)}
              className="shrink-0 rounded-lg border border-cyan-700/60 bg-[#0c2236] px-2.5 py-1.5 text-[11px] font-medium text-cyan-100 hover:border-cyan-400 hover:bg-cyan-900/60 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {entry.title}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-cyan-800/70 bg-[#091a2c] p-2.5 sm:p-3"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1500}
            placeholder="Pose une question informatique (hors IA & quantique)…"
            className="min-h-[44px] flex-1 rounded-xl border border-cyan-700/70 bg-[#040c16] px-3.5 py-2 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-cyan-400/70 bg-cyan-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-cyan-500 disabled:opacity-45 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Envoyer</span>
          </button>
        </form>
      </div>
    </div>
  );
}
