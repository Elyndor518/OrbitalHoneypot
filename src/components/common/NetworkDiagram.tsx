import { useState } from 'react';
import type { DiagramLink, DiagramNode } from '../../types/quest';

interface NetworkDiagramProps {
  nodes: DiagramNode[];
  links: DiagramLink[];
}

export function NetworkDiagram({ nodes, links }: NetworkDiagramProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const selectedNode = selectedIdx !== null ? nodes[selectedIdx] : null;
  const connectedLabels =
    selectedIdx !== null
      ? links
          .filter(([a, b]) => a === selectedIdx || b === selectedIdx)
          .map(([a, b, label]) => {
            const other = a === selectedIdx ? nodes[b]?.[0] : nodes[a]?.[0];
            return label ? `${other} (${label})` : other;
          })
          .filter(Boolean)
      : [];

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-teal-700/60 bg-[#061519] p-3 space-y-2">
      <svg
        viewBox="0 0 600 175"
        className="w-full max-w-2xl mx-auto block"
        role="img"
        aria-label="Schéma réseau interactif du briefing"
      >
        <defs>
          <pattern id="diag-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(45,212,191,0.08)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="600" height="175" fill="url(#diag-grid)" rx="6" />

        {links.map(([fromIdx, toIdx, label], idx) => {
          const a = nodes[fromIdx];
          const b = nodes[toIdx];
          if (!a || !b) return null;
          const isHighlighted =
            selectedIdx === null || fromIdx === selectedIdx || toIdx === selectedIdx;
          const midX = (a[1] + b[1]) / 2;
          const midY = (a[2] + b[2]) / 2 - 5;
          return (
            <g key={`link-${idx}`} opacity={isHighlighted ? 1 : 0.25}>
              <line
                x1={a[1]}
                y1={a[2]}
                x2={b[1]}
                y2={b[2]}
                stroke={selectedIdx !== null && isHighlighted ? '#2dd4bf' : '#5eead4'}
                strokeWidth={selectedIdx !== null && isHighlighted ? '3' : '2.2'}
                strokeDasharray="6 4"
                opacity="0.88"
              />
              {label && (
                <text
                  x={midX}
                  y={midY}
                  textAnchor="middle"
                  className="fill-teal-50 text-[10px] font-medium"
                  style={{
                    paintOrder: 'stroke',
                    stroke: '#061519',
                    strokeWidth: 4,
                  }}
                >
                  {label}
                </text>
              )}
              {isHighlighted && (
                <circle r="4.2" fill="#fbbf24" stroke="#061519" strokeWidth="1.5">
                  <animateMotion
                    dur="2.4s"
                    begin={`${idx * 0.55}s`}
                    repeatCount="indefinite"
                    path={`M${a[1]} ${a[2]} L${b[1]} ${b[2]}`}
                  />
                </circle>
              )}
            </g>
          );
        })}

        {nodes.map(([label, x, y, variant], idx) => {
          const fill =
            variant === 'c' ? '#dc2626' : variant === 'x' ? '#d97706' : '#0f766e';
          const isSelected = selectedIdx === idx;
          return (
            <g
              key={`node-${idx}`}
              className="cursor-pointer"
              onClick={() => setSelectedIdx((cur) => (cur === idx ? null : idx))}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedIdx((cur) => (cur === idx ? null : idx));
                }
              }}
            >
              {[-28, 0, 28].map((dx) => (
                <rect
                  key={dx}
                  x={x + dx - 6}
                  y={y - 21}
                  width="12"
                  height="6"
                  rx="2"
                  fill={fill}
                  stroke="#061519"
                  strokeWidth="1.5"
                />
              ))}
              <rect
                x={x - 54}
                y={y - 16}
                width="108"
                height="32"
                rx="6"
                fill={fill}
                stroke={isSelected ? '#fde047' : '#061519'}
                strokeWidth={isSelected ? '3' : '2'}
              />
              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                fill="#ffffff"
                className="text-[11px] font-semibold"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-teal-900/70 pt-2 text-xs text-teal-100/80">
        {selectedNode ? (
          <span>
            <strong className="text-amber-300">{selectedNode[0]}</strong>
            {connectedLabels.length > 0
              ? ` · Relié à : ${connectedLabels.join(' · ')}`
              : ' · Équipement sélectionné'}
          </span>
        ) : (
          <span className="text-teal-200/70">
            Clique sur un bloc du schéma pour isoler ses échanges.
          </span>
        )}
        {selectedIdx !== null && (
          <button
            type="button"
            onClick={() => setSelectedIdx(null)}
            className="text-teal-300 hover:underline cursor-pointer"
          >
            Tout afficher
          </button>
        )}
      </div>
    </div>
  );
}
