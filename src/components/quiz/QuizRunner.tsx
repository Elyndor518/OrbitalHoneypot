import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { extractGlossaryTerms, GLOSSARY, normalizeText } from '../../data/glossary';
import { MODULES, MODULES_BY_ID } from '../../data/modules';
import { getMergedDbQuestions, shuffleArray } from '../../data/questionsDb';
import { WORLDS_BY_ID } from '../../data/worlds';
import type { DragDropQuestion, LabQuestion, OrderQuestion, QcmQuestion, Question, TechDomain } from '../../types/quest';
import { RichGlossaryText } from '../common/RichGlossaryText';

type QuizRunnerProps =
  | { mode: 'level'; moduleId: string; levelIdx: number; worldId?: string }
  | { mode: 'challenge' }
  | { mode: 'adv'; tech: TechDomain; worldId: string };

const QUIPS_OK = [
  'Bien vu, agent !',
  'En plein dans le mille !',
  'Élémentaire, mon cher Watson !',
  'Paquet livré sans perte !',
];

const QUIPS_KO = [
  'Oups, perte de paquets !',
  'Presque ! Lis l’explication ci-dessous.',
  'C’est noté dans le carnet, on continue !',
];

function shuffleQcmQuestion(q: QcmQuestion): QcmQuestion {
  const indexed = q.o.map((opt, idx) => ({ opt, isCorrect: idx === q.a }));
  const shuffled = shuffleArray(indexed);
  return {
    ...q,
    o: shuffled.map((item) => item.opt),
    a: shuffled.findIndex((item) => item.isCorrect),
  };
}

export function QuizRunner(props: QuizRunnerProps) {
  const {
    player,
    awardPoints,
    finishLevel,
    finishChallenge,
    finishAdv,
    playSound,
    quip,
    sayPing,
    setPingOpen,
    openWorld,
    navigatePlanet,
    openGlossary,
  } = useQuest();

  const questions: Question[] = useMemo(() => {
    if (props.mode === 'level') {
      const mod = MODULES_BY_ID[props.moduleId];
      return mod?.lv[props.levelIdx]?.qs ?? [];
    }
    if (props.mode === 'challenge') {
      const pool: Question[] = [];
      for (const m of MODULES) {
        for (const lv of m.lv) {
          for (const q of lv.qs) {
            if (q.t === 'q' || q.t === 'tf') {
              pool.push(q.t === 'q' ? shuffleQcmQuestion(q) : q);
            }
          }
        }
      }
      return shuffleArray(pool);
    }
    const dbPool = shuffleArray(getMergedDbQuestions(props.tech, player.ext)).slice(0, 8);
    return dbPool.map((q) => (q.t === 'q' ? shuffleQcmQuestion(q) : q));
    // Recompute only when starting a different quiz route
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    props.mode,
    props.mode === 'level' ? props.moduleId : '',
    props.mode === 'level' ? props.levelIdx : -1,
    props.mode === 'adv' ? props.tech : '',
  ]);

  const [qIdx, setQIdx] = useState(0);
  const [okCount, setOkCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [answered, setAnswered] = useState<{ correct: boolean; selectedIdx?: number | boolean } | null>(
    null
  );
  const [timeLeft, setTimeLeft] = useState(60);

  // Refs to read latest counts cleanly if challenge timer expires
  const okRef = useRef(0);
  const answeredCountRef = useRef(0);
  const finishedRef = useRef(false);

  // Per-question interactive state
  const currentQ = questions[qIdx];

  // Drag & Drop / click-match state
  const [ddChips, setDdChips] = useState<string[]>([]);
  const [ddSelectedChip, setDdSelectedChip] = useState<string | null>(null);
  const [ddSlots, setDdSlots] = useState<Record<number, string>>({});

  // Order (pa) state
  const [paPool, setPaPool] = useState<string[]>([]);
  const [paChosen, setPaChosen] = useState<string[]>([]);

  // Lab text inputs state
  const [labValues, setLabValues] = useState<string[]>([]);

  // Reset per-question interactive state whenever qIdx changes
  useEffect(() => {
    setAnswered(null);
    if (!currentQ) return;
    if (currentQ.t === 'dd') {
      setDdChips(shuffleArray(currentQ.p.map((pair) => pair[1])));
      setDdSelectedChip(null);
      setDdSlots({});
    } else if (currentQ.t === 'pa') {
      setPaPool(shuffleArray(currentQ.s));
      setPaChosen([]);
    } else if (currentQ.t === 'lab') {
      setLabValues(currentQ.f.map(() => ''));
    }
  }, [qIdx, currentQ]);

  // Challenge mode 60s timer
  useEffect(() => {
    if (props.mode !== 'challenge') return;
    finishedRef.current = false;
    setTimeLeft(60);

    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          if (!finishedRef.current) {
            finishedRef.current = true;
            finishChallenge(okRef.current, answeredCountRef.current);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [props.mode, finishChallenge]);

  if (!currentQ) {
    return (
      <div className="rounded-xl border border-teal-700/60 bg-[#0b2228] p-6">
        <p className="text-teal-100/80">Aucune question disponible pour cette mission.</p>
        <button
          type="button"
          onClick={() => navigatePlanet(player.loc)}
          className="mt-4 rounded-lg bg-teal-600 hover:bg-teal-500 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
        >
          Retour à la carte
        </button>
      </div>
    );
  }

  const recordOutcome = (isCorrect: boolean, selected?: number | boolean) => {
    if (answered) return;
    setAnswered({ correct: isCorrect, selectedIdx: selected });
    answeredCountRef.current += 1;
    setAnsweredCount(answeredCountRef.current);
    if (isCorrect) {
      okRef.current += 1;
      setOkCount(okRef.current);
      awardPoints(100);
      playSound('ok');
      quip(QUIPS_OK[Math.floor(Math.random() * QUIPS_OK.length)]);
    } else {
      playSound('ko');
      quip(QUIPS_KO[Math.floor(Math.random() * QUIPS_KO.length)]);
    }
  };

  const handleNext = () => {
    if (qIdx + 1 < questions.length) {
      setQIdx((i) => i + 1);
      return;
    }
    if (finishedRef.current) return;
    finishedRef.current = true;

    if (props.mode === 'level') {
      finishLevel(props.moduleId, props.levelIdx, okRef.current, questions.length, props.worldId);
    } else if (props.mode === 'challenge') {
      finishChallenge(okRef.current, answeredCountRef.current);
    } else {
      finishAdv(props.tech, props.worldId, okRef.current, questions.length);
    }
  };

  const handleHint = () => {
    const rawPieces: string[] = [currentQ.q];
    if (currentQ.t === 'q') rawPieces.push(...currentQ.o);
    if (currentQ.t === 'dd') rawPieces.push(...currentQ.p.flat());
    if (currentQ.t === 'pa') rawPieces.push(...currentQ.s);

    const terms = extractGlossaryTerms(rawPieces.join(' '));
    const lines = terms.slice(0, 3).map((t) => `${t} : ${GLOSSARY[t]}`);
    const message = lines.length
      ? `Indice sur « ${terms.slice(0, 3).join(', ')} » :\n${lines.join('\n')}`
      : 'Indice : relis calmement les termes techniques de la question et élimine les réponses hors périmètre.';
    sayPing(message);
    setPingOpen(true);
  };

  const handleAbort = () => {
    if (props.mode === 'level' && props.worldId) {
      openWorld(props.worldId);
    } else if (props.mode === 'adv') {
      openWorld(props.worldId);
    } else {
      navigatePlanet(player.loc);
    }
  };

  const headerTitle =
    props.mode === 'challenge'
      ? '⚡ Défi 60 secondes'
      : props.mode === 'adv'
      ? `🎲 ${WORLDS_BY_ID[props.worldId]?.n ?? 'Mission avancée'}`
      : `${MODULES_BY_ID[props.moduleId]?.ic ?? '📘'} ${
          MODULES_BY_ID[props.moduleId]?.lv[props.levelIdx]?.t ?? 'Épreuve'
        }`;

  return (
    <div className="space-y-5">
      {/* Top progress bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-700/60 bg-[#0b2228] px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleAbort}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#07161b] px-3 py-1.5 text-xs font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quitter
          </button>
          <span className="font-display text-sm font-bold text-white">{headerTitle}</span>
        </div>

        <div className="flex items-center gap-3 text-sm font-semibold tabular-nums">
          <button
            type="button"
            onClick={openGlossary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#07161b] px-2.5 py-1.5 text-xs font-medium text-teal-200 hover:bg-teal-900/50 cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Glossaire
          </button>
          {props.mode === 'challenge' ? (
            <span
              className={`inline-flex items-center gap-1.5 font-mono ${
                timeLeft <= 10 ? 'text-rose-400' : 'text-amber-300'
              }`}
            >
              <Clock className="h-4 w-4" />
              {timeLeft} s
            </span>
          ) : (
            <span className="text-teal-200/80">
              Question {qIdx + 1} / {questions.length}
            </span>
          )}
          <span className="text-emerald-300">{okCount} réussies</span>
        </div>
      </div>

      {/* Linear progress bar (non-challenge) */}
      {props.mode !== 'challenge' && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-teal-950">
          <div
            className="h-full bg-teal-500 transition-[width] duration-300"
            style={{ width: `${((qIdx + (answered ? 1 : 0)) / questions.length) * 100}%` }}
          />
        </div>
      )}

      {/* Question Card */}
      <div className="rounded-xl border border-teal-700/60 bg-gradient-to-br from-[#0e2a30] via-[#0f2329] to-[#0b1b22] p-4 sm:p-6 md:p-8 space-y-5 sm:space-y-6 shadow-xl">
        <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-3">
          <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold leading-snug text-white">
            <RichGlossaryText text={currentQ.q} />
          </h2>
          <button
            type="button"
            onClick={handleHint}
            className="inline-flex shrink-0 min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Indice
          </button>
        </div>

        {/* QCM */}
        {currentQ.t === 'q' && (
          <div className="grid gap-3">
            {currentQ.o.map((opt, idx) => {
              const isCorrect = idx === currentQ.a;
              const isSelected = answered?.selectedIdx === idx;
              let style =
                'border-teal-800/80 bg-[#07161b]/85 text-teal-50 hover:border-teal-400 hover:bg-teal-950/60 cursor-pointer';
              if (answered) {
                if (isCorrect) {
                  style = 'border-emerald-500 bg-emerald-950/50 text-emerald-100 cursor-default';
                } else if (isSelected) {
                  style = 'border-rose-500 bg-rose-950/50 text-rose-100 cursor-default';
                } else {
                  style = 'border-teal-900/50 bg-[#061519]/50 text-teal-200/45 cursor-default';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(answered)}
                  onClick={() => recordOutcome(isCorrect, idx)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm md:text-base transition-colors ${style}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-teal-700/80 bg-[#0b2228] font-mono text-xs text-teal-200">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>
                      <RichGlossaryText text={opt} highlightGlossary={false} />
                    </span>
                  </span>
                  {answered && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-label="Bonne réponse" />
                  )}
                  {answered && isSelected && !isCorrect && (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-400" aria-label="Mauvaise réponse" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* True / False */}
        {currentQ.t === 'tf' && (
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Vrai', val: true },
              { label: 'Faux', val: false },
            ].map(({ label, val }) => {
              const isCorrect = val === currentQ.a;
              const isSelected = answered?.selectedIdx === val;
              let style =
                'border-teal-800/80 bg-[#07161b]/85 text-white hover:border-teal-400 hover:bg-teal-950/60 cursor-pointer';
              if (answered) {
                if (isCorrect) {
                  style = 'border-emerald-500 bg-emerald-950/50 text-emerald-100 cursor-default';
                } else if (isSelected) {
                  style = 'border-rose-500 bg-rose-950/50 text-rose-100 cursor-default';
                } else {
                  style = 'border-teal-900/50 bg-[#061519]/50 text-teal-200/45 cursor-default';
                }
              }

              return (
                <button
                  key={label}
                  type="button"
                  disabled={Boolean(answered)}
                  onClick={() => recordOutcome(isCorrect, val)}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-4 text-base font-bold transition-colors ${style}`}
                >
                  <span>{label}</span>
                  {answered && isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
                  {answered && isSelected && !isCorrect && <XCircle className="h-5 w-5 text-rose-400" />}
                </button>
              );
            })}
          </div>
        )}

        {/* Drag & Drop / Click Match */}
        {currentQ.t === 'dd' && (
          <DragDropPanel
            question={currentQ}
            chips={ddChips}
            selectedChip={ddSelectedChip}
            slots={ddSlots}
            answered={answered}
            onSelectChip={(chip) => setDdSelectedChip((prev) => (prev === chip ? null : chip))}
            onAssignSlot={(slotIdx, chip) => {
              if (answered) return;
              setDdSlots((prev) => {
                const next = { ...prev };
                // Remove chip from any previous slot
                for (const k of Object.keys(next)) {
                  const numK = Number(k);
                  if (next[numK] === chip) delete next[numK];
                }
                next[slotIdx] = chip;
                return next;
              });
              setDdSelectedChip(null);
            }}
            onClearSlot={(slotIdx) => {
              if (answered) return;
              setDdSlots((prev) => {
                const next = { ...prev };
                delete next[slotIdx];
                return next;
              });
            }}
            onValidate={() => {
              const allRight = currentQ.p.every((pair, idx) => ddSlots[idx] === pair[1]);
              recordOutcome(allRight);
            }}
          />
        )}

        {/* Sequence Ordering */}
        {currentQ.t === 'pa' && (
          <OrderPanel
            question={currentQ}
            pool={paPool}
            chosen={paChosen}
            answered={answered}
            onPick={(item) => {
              if (answered) return;
              setPaChosen((prev) => [...prev, item]);
              setPaPool((prev) => {
                const idx = prev.indexOf(item);
                if (idx === -1) return prev;
                return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
              });
            }}
            onUnpick={(idx) => {
              if (answered) return;
              const removed = paChosen[idx];
              setPaChosen((prev) => prev.filter((_, i) => i !== idx));
              setPaPool((prev) => [...prev, removed]);
            }}
            onReset={() => {
              if (answered) return;
              setPaPool(shuffleArray(currentQ.s));
              setPaChosen([]);
            }}
            onValidate={() => {
              const ok =
                paChosen.length === currentQ.s.length &&
                currentQ.s.every((step, idx) => paChosen[idx] === step);
              recordOutcome(ok);
            }}
          />
        )}

        {/* Lab Form */}
        {currentQ.t === 'lab' && (
          <LabPanel
            question={currentQ}
            values={labValues}
            answered={answered}
            onChange={(idx, val) => {
              setLabValues((prev) => prev.map((v, i) => (i === idx ? val : v)));
            }}
            onValidate={() => {
              const allOk = currentQ.f.every(([, accepted], idx) => {
                const normVal = normalizeText(labValues[idx] || '').replace(/\s+/g, '');
                return accepted.some(
                  (a) => normalizeText(a).replace(/\s+/g, '') === normVal
                );
              });
              recordOutcome(allOk);
            }}
          />
        )}

        {/* Explanation & Next Button */}
        {answered && (
          <div
            className={`rounded-xl border p-4 space-y-3 ${
              answered.correct
                ? 'border-emerald-500/50 bg-emerald-950/30'
                : 'border-rose-500/50 bg-rose-950/30'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              {answered.correct ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  <span className="text-emerald-200">Exact ! +100 pts</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-400" />
                  <span className="text-rose-200">Pas tout à fait</span>
                </>
              )}
            </div>
            <p className="text-sm leading-relaxed text-teal-50/90">
              <RichGlossaryText text={currentQ.e} />
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-500 cursor-pointer"
              >
                {qIdx + 1 < questions.length ? 'Question suivante' : 'Voir le résultat'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DragDropPanel({
  question,
  chips,
  selectedChip,
  slots,
  answered,
  onSelectChip,
  onAssignSlot,
  onClearSlot,
  onValidate,
}: {
  question: DragDropQuestion;
  chips: string[];
  selectedChip: string | null;
  slots: Record<number, string>;
  answered: { correct: boolean } | null;
  onSelectChip: (chip: string) => void;
  onAssignSlot: (slotIdx: number, chip: string) => void;
  onClearSlot: (slotIdx: number) => void;
  onValidate: () => void;
}) {
  const usedChips = new Set(Object.values(slots));
  const availableChips = chips.filter((c) => !usedChips.has(c));
  const allFilled = Object.keys(slots).length === question.p.length;

  return (
    <div className="space-y-4">
      <p className="text-xs text-teal-200/75">
        Touche une étiquette puis touche sa case correspondante (ou glisse-dépose sur ordinateur).
      </p>

      {/* Chip bank */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-teal-800/70 bg-[#07161b] p-3 min-h-[52px]">
        {availableChips.length === 0 ? (
          <span className="text-xs text-teal-200/50">Toutes les étiquettes sont placées.</span>
        ) : (
          availableChips.map((chip) => (
            <button
              key={chip}
              type="button"
              draggable={!answered}
              onDragStart={(e) => e.dataTransfer.setData('text/plain', chip)}
              onClick={() => onSelectChip(chip)}
              className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs md:text-sm font-medium transition-colors cursor-grab active:cursor-grabbing ${
                selectedChip === chip
                  ? 'border-amber-400 bg-amber-500/20 text-amber-100 ring-2 ring-amber-400/50'
                  : 'border-teal-700/80 bg-[#0b2228] text-teal-50 hover:border-teal-400'
              }`}
            >
              {chip}
            </button>
          ))
        )}
      </div>

      {/* Target slots */}
      <div className="space-y-2.5">
        {question.p.map(([prompt, expected], idx) => {
          const placed = slots[idx];
          const isMatch = placed === expected;
          return (
            <div
              key={idx}
              onDragOver={(e) => {
                if (!answered) e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.getData('text/plain');
                if (dropped) onAssignSlot(idx, dropped);
              }}
              onClick={() => {
                if (answered) return;
                if (selectedChip) {
                  onAssignSlot(idx, selectedChip);
                } else if (placed) {
                  onClearSlot(idx);
                }
              }}
              className={`flex min-h-[48px] flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                answered
                  ? isMatch
                    ? 'border-emerald-500/70 bg-emerald-950/30'
                    : 'border-rose-500/70 bg-rose-950/30'
                  : selectedChip
                  ? 'border-teal-400/75 bg-[#0b2228] cursor-pointer'
                  : 'border-teal-800/75 bg-[#07161b]/85'
              }`}
            >
              <span className="font-semibold text-white">{prompt}</span>
              <div className="flex items-center gap-2">
                {placed ? (
                  <span className="rounded-lg border border-teal-700/80 bg-[#0b2228] px-3 py-1.5 text-xs font-medium text-teal-50">
                    {placed}
                  </span>
                ) : (
                  <span className="text-xs italic text-teal-200/45">Déposer ici…</span>
                )}
                {answered && !isMatch && (
                  <span className="text-xs font-medium text-emerald-300">→ {expected}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!answered && (
        <button
          type="button"
          disabled={!allFilled}
          onClick={onValidate}
          className="min-h-[44px] w-full sm:w-auto rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-500 disabled:opacity-40 cursor-pointer"
        >
          Valider les associations
        </button>
      )}
    </div>
  );
}

function OrderPanel({
  question,
  pool,
  chosen,
  answered,
  onPick,
  onUnpick,
  onReset,
  onValidate,
}: {
  question: OrderQuestion;
  pool: string[];
  chosen: string[];
  answered: { correct: boolean } | null;
  onPick: (item: string) => void;
  onUnpick: (idx: number) => void;
  onReset: () => void;
  onValidate: () => void;
}) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-teal-200/70">
        Clique sur les étapes dans le bon ordre chronologique ou logique.
      </p>

      {/* Chosen sequence */}
      <div className="rounded-xl border border-teal-800/75 bg-[#07161b] p-3 min-h-[56px]">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-teal-300/80">
          Ton ordre ({chosen.length} / {question.s.length})
        </div>
        <div className="flex flex-wrap gap-2">
          {chosen.length === 0 ? (
            <span className="text-xs italic text-teal-200/45">Aucune étape sélectionnée…</span>
          ) : (
            chosen.map((item, idx) => {
              const stepOk = answered && question.s[idx] === item;
              return (
                <button
                  key={`${item}-${idx}`}
                  type="button"
                  disabled={Boolean(answered)}
                  onClick={() => onUnpick(idx)}
                  className={`inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    answered
                      ? stepOk
                        ? 'border-emerald-500 bg-emerald-950/40 text-emerald-100'
                        : 'border-rose-500 bg-rose-950/40 text-rose-100'
                      : 'border-teal-500/60 bg-teal-950/50 text-teal-100 hover:bg-teal-900/50 cursor-pointer'
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-75">{idx + 1}.</span>
                  {item}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Available pool */}
      {!answered && (
        <div className="flex flex-wrap gap-2">
          {pool.map((item, idx) => (
            <button
              key={`${item}-${idx}`}
              type="button"
              onClick={() => onPick(item)}
              className="min-h-[44px] sm:min-h-[38px] rounded-lg border border-teal-700/80 bg-[#0b2228] px-3 py-2 text-xs md:text-sm font-medium text-teal-50 hover:border-teal-400 cursor-pointer"
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {answered && !answered.correct && (
        <div className="rounded-lg border border-teal-800/70 bg-[#07161b] p-3 text-xs text-teal-100">
          <span className="font-bold text-emerald-300">Ordre attendu : </span>
          {question.s.join(' → ')}
        </div>
      )}

      {!answered && (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={chosen.length !== question.s.length}
            onClick={onValidate}
            className="min-h-[44px] rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-500 disabled:opacity-40 cursor-pointer"
          >
            Valider l’ordre
          </button>
          <button
            type="button"
            disabled={chosen.length === 0}
            onClick={onReset}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#07161b] px-4 py-2.5 text-sm font-medium text-teal-100 hover:bg-teal-900/50 disabled:opacity-40 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Réinitialiser
          </button>
        </div>
      )}
    </div>
  );
}

function LabPanel({
  question,
  values,
  answered,
  onChange,
  onValidate,
}: {
  question: LabQuestion;
  values: string[];
  answered: { correct: boolean } | null;
  onChange: (idx: number, val: string) => void;
  onValidate: () => void;
}) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answered) onValidate();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-3">
        {question.f.map(([label, accepted, placeholder], idx) => {
          const val = values[idx] ?? '';
          const normVal = normalizeText(val).replace(/\s+/g, '');
          const fieldOk = accepted.some(
            (a) => normalizeText(a).replace(/\s+/g, '') === normVal
          );

          return (
            <div key={idx} className="space-y-1">
              <label className="block text-sm font-semibold text-teal-100">{label}</label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={val}
                  disabled={Boolean(answered)}
                  placeholder={placeholder ?? 'Saisir la valeur…'}
                  onChange={(e) => onChange(idx, e.target.value)}
                  className={`w-full sm:flex-1 sm:min-w-[220px] min-h-[44px] rounded-lg border bg-[#061519] px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-teal-200/40 focus:outline-none ${
                    answered
                      ? fieldOk
                        ? 'border-emerald-500 text-emerald-200'
                        : 'border-rose-500 text-rose-200'
                      : 'border-teal-700/80 focus:border-teal-400'
                  }`}
                />
                {answered && !fieldOk && (
                  <span className="font-mono text-xs text-emerald-300">
                    Attendu : {accepted[0]}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!answered && (
        <button
          type="submit"
          className="min-h-[44px] w-full sm:w-auto rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-500 cursor-pointer"
        >
          Valider la configuration
        </button>
      )}
    </form>
  );
}
