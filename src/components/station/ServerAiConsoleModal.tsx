import { FormEvent, useEffect, useRef, useState } from 'react';
import { Bot, Cpu, Orbit, Send, Sparkles, Terminal, X } from 'lucide-react';

export interface ConsoleMessage {
  id: string;
  from: 'user' | 'bot';
  text: string;
  isAiTopic?: boolean;
  isError?: boolean;
}

interface ServerAiConsoleModalProps {
  open: boolean;
  onClose: () => void;
  onLaunchTitan: () => void;
}

const INITIAL_MESSAGES: ConsoleMessage[] = [
  {
    id: 'welcome',
    from: 'bot',
    text: 'Console IA NEXUS-9 connectée. Pose-moi n’importe quelle question sur l’informatique d’aujourd’hui : cloud, cybersécurité, réseaux, Linux, développement, bases de données, matériel ou intelligence artificielle.\n\nSi ta question porte sur l’intelligence artificielle, je pourrai ouvrir un lien quantique direct vers le supercalculateur souterrain de Titan.',
  },
];

const QUICK_PROMPTS = [
  'Comment fonctionnent les Transformers en IA ?',
  'Quelle différence entre Docker et Kubernetes ?',
  'Qu’est-ce que le modèle Zero Trust ?',
  'C’est quoi le RAG avec un LLM ?',
  'Pourquoi parle-t-on de cryptographie post-quantique ?',
];

export function ServerAiConsoleModal({
  open,
  onClose,
  onLaunchTitan,
}: ServerAiConsoleModalProps) {
  const [messages, setMessages] = useState<ConsoleMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [titanUnlocked, setTitanUnlocked] = useState(false);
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
    setLoading(true);

    try {
      const response = await fetch('/api/console/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history: nextHistory, mode: 'station' }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        answer?: string;
        isAiTopic?: boolean;
        error?: string;
      };

      if (!response.ok || !data.answer) {
        const errText =
          data.error || `Erreur serveur (${response.status}). Vérifie la connexion API.`;
        setMessages((prev) => [
          ...prev,
          { id: `e-${Date.now()}`, from: 'bot', text: errText, isError: true },
        ]);
        return;
      }

      const isAiTopic = data.isAiTopic === true;
      if (isAiTopic) setTitanUnlocked(true);

      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          from: 'bot',
          text: data.answer!,
          isAiTopic,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          from: 'bot',
          text: 'Impossible de joindre le serveur IA. Vérifie que le serveur est actif (le mode hors-ligne statique ne permet pas les requêtes IA en direct).',
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Console IA NEXUS-9 de la salle des serveurs"
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#020612]/88 p-2.5 sm:p-4"
    >
      <div className="flex h-full max-h-[600px] w-full max-w-[680px] flex-col overflow-hidden rounded-2xl border-2 border-cyan-500/70 bg-[#06111e] text-slate-100 shadow-2xl">
        {/* Console Header */}
        <div className="flex items-center justify-between gap-2 border-b border-cyan-800/70 bg-[#091a2c] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/50 bg-cyan-950/90 text-cyan-300">
              <Terminal className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-sm sm:text-base font-extrabold text-white">
                Console IA · NEXUS-9
              </h2>
              <p className="truncate text-[11px] text-cyan-200/80">
                Salle des serveurs · Informatique moderne &amp; relais Titan
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {titanUnlocked && (
              <button
                type="button"
                onClick={onLaunchTitan}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-400/80 bg-amber-600/90 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-amber-500 cursor-pointer whitespace-nowrap"
              >
                <Orbit className="h-3.5 w-3.5" />
                Titan
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la console IA"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/90 text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Message History */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-[#050d17]"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.from === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  msg.from === 'user'
                    ? 'border border-sky-500/50 bg-sky-900/60 text-white'
                    : msg.isError
                      ? 'border border-red-500/60 bg-red-950/70 text-red-200'
                      : 'border border-cyan-800/80 bg-[#0a1a2a] text-slate-100'
                }`}
              >
                {msg.from === 'bot' && !msg.isError && (
                  <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                    <Cpu className="h-3 w-3" /> NEXUS-9
                  </div>
                )}
                {msg.text}
              </div>

              {msg.isAiTopic && (
                <div className="mt-2 w-full max-w-[92%] sm:max-w-[85%] rounded-xl border-2 border-amber-400/80 bg-[#1a1306] p-3 shadow-lg">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>Sujet Intelligence Artificielle détecté !</span>
                  </div>
                  <p className="mt-1 text-xs text-amber-100/90">
                    Le portail quantique vers l’immense salle souterraine de Titan est déverrouillé.
                    Un drone-relais t’y attend pour communiquer avec l’ordinateur central.
                  </p>
                  <button
                    type="button"
                    onClick={onLaunchTitan}
                    className="mt-2.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-amber-600 px-4 py-2 text-xs sm:text-sm font-extrabold text-white hover:bg-amber-500 cursor-pointer"
                  >
                    <Orbit className="h-4 w-4" />
                    Atterrir sur Titan (Salle IA souterraine)
                  </button>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-start">
              <div className="rounded-xl border border-cyan-800/80 bg-[#0a1a2a] px-3.5 py-2.5 text-xs text-cyan-200 flex items-center gap-2">
                <Bot className="h-4 w-4 text-cyan-300" />
                <span>Analyse en cours sur le cluster NEXUS-9…</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Topic Chips */}
        <div className="flex gap-1.5 overflow-x-auto border-t border-cyan-900/70 bg-[#071524] px-3 py-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => void sendQuestion(prompt)}
              className="shrink-0 rounded-lg border border-cyan-700/60 bg-[#0c2236] px-2.5 py-1.5 text-[11px] font-medium text-cyan-100 hover:border-cyan-400 hover:bg-cyan-900/60 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {prompt}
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
            placeholder="Pose une question informatique ou IA…"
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
