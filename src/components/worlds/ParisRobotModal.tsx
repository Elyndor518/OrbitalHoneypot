import { useState, type FormEvent } from 'react';
import { Heart, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { TECH_DOMAINS } from '../../data/questionsDb';
import {
  buildHumorousRobotReply,
  type CavernRobotDef,
} from '../../data/cavernRobots';
import type { TechDomain } from '../../types/quest';

interface ChatTurn {
  id: string;
  question: string;
  topicLabel: string;
  reply: string;
}

interface ParisRobotModalProps {
  robot: CavernRobotDef;
  onClose: () => void;
  onAsked?: () => void;
}

const ROLE_BADGE: Record<CavernRobotDef['role'], { label: string; style: string }> = {
  engineer: {
    label: 'Ourson Ingénieur Cacao',
    style: 'border-amber-500/60 bg-amber-950/60 text-amber-200',
  },
  gardener: {
    label: 'Ourson Botaniste Guimauve',
    style: 'border-emerald-500/60 bg-emerald-950/60 text-emerald-200',
  },
  citizen: {
    label: 'Ourson Citoyen de -232 m',
    style: 'border-pink-400/60 bg-pink-950/50 text-pink-200',
  },
};

export function ParisRobotModal({ robot, onClose, onAsked }: ParisRobotModalProps) {
  const [customQuery, setCustomQuery] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);

  const askDomain = (domainId: TechDomain, label: string) => {
    const res = buildHumorousRobotReply(robot, { domain: domainId });
    setTurns((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        question: `Parle-moi du domaine : ${label}`,
        topicLabel: res.topicLabel,
        reply: res.reply,
      },
      ...prev,
    ]);
    onAsked?.();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = customQuery.trim();
    if (!q) return;
    const res = buildHumorousRobotReply(robot, { customQuestion: q });
    setTurns((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        question: q,
        topicLabel: res.topicLabel,
        reply: res.reply,
      },
      ...prev,
    ]);
    setCustomQuery('');
    onAsked?.();
  };

  const badge = ROLE_BADGE[robot.role];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/86 p-3 sm:p-4">
      <div className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border-2 border-cyan-500/70 bg-[#07131b] p-4 sm:p-6 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/50 bg-[#2a150b] text-2xl">
              🧸
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-white">
                  {robot.name} · {robot.title}
                </h2>
                <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${badge.style}`}>
                  {badge.label}
                </span>
              </div>
              <p className="mt-1 text-xs italic text-amber-100">{robot.greeting}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-h-[40px] min-w-[40px] shrink-0 flex items-center justify-center rounded-lg border border-slate-700 bg-black/40 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Custom Free-Text Question Form */}
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            placeholder={`Pose une question à ${robot.name} (ex: Docker, WSL 2, DHCP, BGP, Kerberos, OCSP...)`}
            className="min-h-[44px] flex-1 rounded-xl border border-slate-700 bg-[#040a0f] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            Demander
          </button>
        </form>

        {/* All Game Domains Quick-Topic Buttons */}
        <div className="mt-4">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            Ou choisis l’un des {TECH_DOMAINS.length} domaines du jeu :
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {TECH_DOMAINS.map((dom) => (
              <button
                key={dom.id}
                type="button"
                onClick={() => askDomain(dom.id, dom.label)}
                className={`min-h-[38px] rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  dom.id === robot.specialty
                    ? 'border-amber-400/70 bg-amber-950/50 text-amber-200 hover:bg-amber-900/60'
                    : 'border-slate-700 bg-[#0b1822] text-slate-200 hover:border-cyan-400 hover:text-cyan-100'
                }`}
              >
                {dom.label}
                {dom.id === robot.specialty ? ' ★' : ''}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation Feed */}
        <div className="mt-4 space-y-3">
          {turns.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-[#050d13] p-4 text-xs leading-relaxed text-slate-300">
              <Heart className="mr-1.5 inline h-4 w-4 text-pink-400" />
              <MessageCircle className="mr-1.5 inline h-4 w-4 text-amber-400" />
              {robot.name} (ourson en chocolat &amp; guimauve) connaît tous les domaines abordés dans le jeu — et adore
              saupoudrer ses explications techniques d’humour cacaoté. Pose ta question ou clique sur un domaine !
            </div>
          ) : (
            turns.map((turn) => (
              <div
                key={turn.id}
                className="rounded-xl border border-cyan-700/45 bg-[#050e15] p-3.5 shadow-inner"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-400">
                  <span>Toi : « {turn.question} »</span>
                  <span className="rounded border border-cyan-600/40 bg-cyan-950/60 px-2 py-0.5 text-cyan-200">
                    {turn.topicLabel}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-100">
                  <strong className="text-cyan-300">{robot.name} :</strong> {turn.reply}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
