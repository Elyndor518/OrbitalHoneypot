import React from 'react';
import { useQuest } from '../../context/QuestContext';
import { GLOSSARY, GLOSSARY_REGEX } from '../../data/glossary';

function renderWithGlossary(
  text: string,
  keyPrefix: string,
  onSelectTerm: (term: string) => void
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  GLOSSARY_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = GLOSSARY_REGEX.exec(text)) !== null) {
    const term = match[0];
    const start = match.index;
    if (start > lastIndex) {
      nodes.push(text.slice(lastIndex, start));
    }
    const def = GLOSSARY[term];
    if (def) {
      nodes.push(
        <button
          key={`${keyPrefix}-${start}`}
          type="button"
          title={def}
          onClick={(e) => {
            e.stopPropagation();
            onSelectTerm(term);
          }}
          className="inline cursor-help border-b border-dotted border-teal-400 text-inherit hover:text-teal-300 focus-visible:outline-2 focus-visible:outline-teal-400"
        >
          {term}
        </button>
      );
    } else {
      nodes.push(term);
    }
    lastIndex = start + term.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

const INLINE_TAG_RE = /(<b>.*?<\/b>|<i>.*?<\/i>|<code>.*?<\/code>|<br\s*\/?>)/gi;
const BLOCK_SPLIT_RE = /(<ol>[\s\S]*?<\/ol>|<ul>[\s\S]*?<\/ul>)/gi;
const PARAGRAPH_SPLIT_RE = /<br\s*\/?>\s*<br\s*\/?>/gi;
const LIST_ITEM_RE = /<li>([\s\S]*?)<\/li>/gi;

function renderInline(
  text: string,
  keyPrefix: string,
  highlightGlossary: boolean,
  openTooltip: (term: string) => void
): React.ReactNode[] {
  const segments = text.split(INLINE_TAG_RE);

  return segments.map((seg, idx) => {
    if (/^<br\s*\/?>$/i.test(seg)) {
      return <br key={`${keyPrefix}-br-${idx}`} />;
    }
    if (seg.startsWith('<b>') && seg.endsWith('</b>')) {
      const inner = seg.slice(3, -4);
      return (
        <strong key={`${keyPrefix}-${idx}`} className="font-semibold text-white">
          {highlightGlossary ? renderWithGlossary(inner, `${keyPrefix}-b-${idx}`, openTooltip) : inner}
        </strong>
      );
    }
    if (seg.startsWith('<i>') && seg.endsWith('</i>')) {
      const inner = seg.slice(3, -4);
      return (
        <em key={`${keyPrefix}-${idx}`} className="italic text-slate-200">
          {highlightGlossary ? renderWithGlossary(inner, `${keyPrefix}-i-${idx}`, openTooltip) : inner}
        </em>
      );
    }
    if (seg.startsWith('<code>') && seg.endsWith('</code>')) {
      const inner = seg.slice(6, -7);
      return (
        <code
          key={`${keyPrefix}-${idx}`}
          className="rounded bg-[#061519] px-1.5 py-0.5 font-mono text-[0.9em] text-teal-300 border border-teal-800/70"
        >
          {inner}
        </code>
      );
    }
    return (
      <React.Fragment key={`${keyPrefix}-${idx}`}>
        {highlightGlossary ? renderWithGlossary(seg, `${keyPrefix}-t-${idx}`, openTooltip) : seg}
      </React.Fragment>
    );
  });
}

export function RichGlossaryText({
  text,
  highlightGlossary = true,
}: {
  text: string;
  highlightGlossary?: boolean;
}) {
  const { openTooltip } = useQuest();
  const hasBlocks = /<(ol|ul)>|<br\s*\/?>\s*<br\s*\/?>/i.test(text);

  if (!hasBlocks) {
    return <>{renderInline(text, 'inline', highlightGlossary, openTooltip)}</>;
  }

  const blockChunks = text.split(BLOCK_SPLIT_RE).filter((chunk) => chunk.trim().length > 0);

  return (
    <div className="space-y-3.5">
      {blockChunks.map((chunk, chunkIdx) => {
        const trimmed = chunk.trim();

        if (/^<ol>/i.test(trimmed) && /<\/ol>$/i.test(trimmed)) {
          const items = Array.from(trimmed.matchAll(LIST_ITEM_RE)).map((m) => m[1].trim());
          return (
            <ol key={`ol-${chunkIdx}`} className="space-y-2.5 pt-0.5">
              {items.map((item, itemIdx) => (
                <li
                  key={`ol-${chunkIdx}-${itemIdx}`}
                  className="flex items-start gap-3 rounded-lg border border-teal-800/60 bg-[#07161b]/75 px-3.5 py-2.5"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-teal-500/45 bg-teal-950/80 text-xs font-bold text-teal-300 tabular-nums">
                    {itemIdx + 1}
                  </span>
                  <div className="min-w-0 leading-relaxed text-slate-200">
                    {renderInline(item, `ol-${chunkIdx}-${itemIdx}`, highlightGlossary, openTooltip)}
                  </div>
                </li>
              ))}
            </ol>
          );
        }

        if (/^<ul>/i.test(trimmed) && /<\/ul>$/i.test(trimmed)) {
          const items = Array.from(trimmed.matchAll(LIST_ITEM_RE)).map((m) => m[1].trim());
          return (
            <ul key={`ul-${chunkIdx}`} className="space-y-1.5 list-disc pl-5 text-slate-200">
              {items.map((item, itemIdx) => (
                <li key={`ul-${chunkIdx}-${itemIdx}`} className="leading-relaxed">
                  {renderInline(item, `ul-${chunkIdx}-${itemIdx}`, highlightGlossary, openTooltip)}
                </li>
              ))}
            </ul>
          );
        }

        const paragraphs = trimmed
          .split(PARAGRAPH_SPLIT_RE)
          .map((p) => p.trim())
          .filter(Boolean);

        return paragraphs.map((para, pIdx) => (
          <p key={`p-${chunkIdx}-${pIdx}`} className="leading-relaxed text-slate-200">
            {renderInline(para, `p-${chunkIdx}-${pIdx}`, highlightGlossary, openTooltip)}
          </p>
        ));
      })}
    </div>
  );
}
