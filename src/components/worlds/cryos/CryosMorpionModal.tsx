import { useMemo, useState } from 'react';
import { CheckCircle2, Gamepad2, RotateCcw, Sparkles, X } from 'lucide-react';

type Cell = 'X' | 'O' | null;

const WIN_LINES: readonly [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Cell[]): { winner: 'X' | 'O' | 'draw' | null; line: number[] } {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  if (board.every((c) => c !== null)) {
    return { winner: 'draw', line: [] };
  }
  return { winner: null, line: [] };
}

function pickAiMove(board: Cell[]): number {
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (empty.length === 0) return -1;

  // Win if possible
  for (const idx of empty) {
    const next = [...board];
    next[idx] = 'O';
    if (checkWinner(next).winner === 'O') return idx;
  }

  // Block player win ~60% of the time so the game feels lively yet very beatable
  if (Math.random() < 0.6) {
    for (const idx of empty) {
      const next = [...board];
      next[idx] = 'X';
      if (checkWinner(next).winner === 'X') return idx;
    }
  }

  // Prefer center or corners slightly, otherwise random
  const preferred = [4, 0, 2, 6, 8].filter((i) => board[i] === null);
  if (preferred.length > 0 && Math.random() < 0.5) {
    return preferred[Math.floor(Math.random() * preferred.length)];
  }
  return empty[Math.floor(Math.random() * empty.length)];
}

interface CryosMorpionModalProps {
  alreadyUnlocked: boolean;
  onWin: () => void;
  onClose: () => void;
}

export function CryosMorpionModal({ alreadyUnlocked, onWin, onClose }: CryosMorpionModalProps) {
  const [board, setBoard] = useState<Cell[]>(() => Array<Cell>(9).fill(null));
  const [thinking, setThinking] = useState(false);

  const result = useMemo(() => checkWinner(board), [board]);

  const handleCellClick = (index: number) => {
    if (thinking || result.winner || board[index] !== null) return;
    const next = [...board];
    next[index] = 'X';
    const afterPlayer = checkWinner(next);
    setBoard(next);

    if (afterPlayer.winner === 'X') {
      onWin();
      return;
    }
    if (afterPlayer.winner) return;

    setThinking(true);
    window.setTimeout(() => {
      setBoard((prev) => {
        if (checkWinner(prev).winner) return prev;
        const aiIdx = pickAiMove(prev);
        if (aiIdx < 0) return prev;
        const afterAi = [...prev];
        afterAi[aiIdx] = 'O';
        return afterAi;
      });
      setThinking(false);
    }, 340);
  };

  const resetGame = () => {
    setThinking(false);
    setBoard(Array<Cell>(9).fill(null));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Terminal Morpion — Activation de la Porte des Étoiles"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020813]/90 p-4"
    >
      <div className="w-full max-w-sm rounded-2xl border border-cyan-400/45 bg-[#081a2e] p-5 text-sky-50 shadow-2xl shadow-cyan-950/60">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-300">
              <Gamepad2 className="h-3.5 w-3.5" />
              Terminal d’Abri · Protocole d’Accès
            </div>
            <h2 className="mt-0.5 font-display text-lg font-extrabold text-white">
              Morpion de Déverrouillage
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="rounded-lg border border-sky-300/30 bg-[#102742] p-1.5 text-sky-200 hover:bg-[#193b60] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-sky-100/85">
          {alreadyUnlocked
            ? 'La Porte des Étoiles est déjà alimentée. Tu peux rejouer librement ou rejoindre le fond du dôme.'
            : 'Remporte cette partie (X) contre la Sentinelle O pour alimenter les chevrons de la Porte des Étoiles.'}
        </p>

        {/* 3x3 holographic grid */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {board.map((cell, idx) => {
            const isWinCell = result.line.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleCellClick(idx)}
                disabled={Boolean(cell) || Boolean(result.winner) || thinking}
                className={`flex aspect-square items-center justify-center rounded-xl border text-3xl font-black transition-all cursor-pointer disabled:cursor-default ${
                  isWinCell
                    ? cell === 'X'
                      ? 'border-cyan-300 bg-cyan-500/30 text-cyan-200 shadow-lg shadow-cyan-500/30'
                      : 'border-rose-300 bg-rose-500/30 text-rose-200'
                    : 'border-sky-300/25 bg-[#0c223b] hover:border-cyan-300/65 hover:bg-[#133254]'
                }`}
              >
                {cell === 'X' ? (
                  <span className="text-cyan-300">X</span>
                ) : cell === 'O' ? (
                  <span className="text-amber-300">O</span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Status banner */}
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-sky-300/20 bg-[#061322] px-3 py-2 text-xs">
          <div className="flex items-center gap-1.5 font-semibold">
            {result.winner === 'X' ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                <span className="text-emerald-200">Victoire ! Porte des Étoiles activée !</span>
              </>
            ) : result.winner === 'O' ? (
              <span className="text-amber-300">La Sentinelle gagne — retente ta chance !</span>
            ) : result.winner === 'draw' ? (
              <span className="text-sky-200">Égalité — rejoue pour activer la porte.</span>
            ) : thinking ? (
              <span className="text-amber-200">Sentinelle O réfléchit…</span>
            ) : (
              <span className="text-cyan-200">À toi de jouer (X).</span>
            )}
          </div>
          <button
            type="button"
            onClick={resetGame}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-sky-300/30 bg-[#102742] px-2.5 py-1 text-[11px] font-bold text-sky-100 hover:bg-[#193c63] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Rejouer
          </button>
        </div>

        {(result.winner === 'X' || alreadyUnlocked) && (
          <button
            type="button"
            onClick={onClose}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-cyan-300/60 bg-cyan-600/90 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-500 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Rejoindre la Porte des Étoiles
          </button>
        )}
      </div>
    </div>
  );
}
