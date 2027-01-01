import { X } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { GLOSSARY } from '../../data/glossary';

export function TooltipPopover() {
  const { tooltipTerm, closeTooltip } = useQuest();
  if (!tooltipTerm || !GLOSSARY[tooltipTerm]) return null;

  return (
    <div
      role="dialog"
      aria-label={`Définition : ${tooltipTerm}`}
      className="fixed bottom-16 sm:bottom-20 left-3 right-3 sm:left-4 sm:right-4 z-40 mx-auto max-w-2xl rounded-xl border border-teal-500/60 bg-[#0b2228] p-3.5 sm:p-4 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3 sm:gap-4">
        <div>
          <h3 className="font-display text-base font-bold text-teal-300">{tooltipTerm}</h3>
          <p className="mt-1 text-sm leading-relaxed text-teal-50/90">
            {GLOSSARY[tooltipTerm]}
          </p>
        </div>
        <button
          type="button"
          onClick={closeTooltip}
          aria-label="Fermer la définition"
          className="shrink-0 rounded-lg border border-teal-700/60 bg-[#07161b] p-2 text-teal-200 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
