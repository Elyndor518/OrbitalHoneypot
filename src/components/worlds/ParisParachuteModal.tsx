import { useState } from 'react';
import { Compass, Wind, X } from 'lucide-react';
import { PARACHUTE_PACKS, type ParachutePackDef } from '../../data/cavernRobots';

interface ParisParachuteModalProps {
  equippedId: ParachutePackDef['id'] | null;
  onClose: () => void;
  onSelectParachute: (pack: ParachutePackDef, jumpNow: boolean) => void;
}

function ParachuteVisualIllustration({
  pack,
  detailed = false,
}: {
  pack: ParachutePackDef;
  detailed?: boolean;
}) {
  const { wearStyle, canopyHex } = pack;

  return (
    <svg
      viewBox="0 0 220 190"
      className={detailed ? 'h-48 w-full max-w-[260px] shrink-0' : 'h-24 w-24 shrink-0'}
      aria-hidden="true"
    >
      {/* Background locker backing */}
      <rect x="6" y="6" width="208" height="178" rx="12" fill="#09131d" stroke="#1e293b" strokeWidth="2" />

      {/* Metal rack hook at top */}
      <line x1="20" y1="20" x2="200" y2="20" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M110 20 C110 10, 120 10, 120 20 L115 34"
        fill="none"
        stroke={wearStyle === 'rusted' ? '#9a3412' : wearStyle === 'mint' ? '#e2e8f0' : '#94a3b8'}
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Tilted group for neglected packs vs perfectly straight mint pack */}
      <g
        transform={
          wearStyle === 'rusted'
            ? 'rotate(4.5 110 90)'
            : wearStyle === 'moth'
              ? 'rotate(-3.8 110 90)'
              : wearStyle === 'patched'
                ? 'rotate(2.6 110 90)'
                : undefined
        }
      >
        {/* Canopy fold preview tucked above pack */}
        <path
          d="M58 46 Q110 24 162 46 L154 62 Q110 52 66 62 Z"
          fill={canopyHex}
          stroke={wearStyle === 'mint' ? '#7dd3fc' : '#475569'}
          strokeWidth="2"
        />

        {/* Suspension cords (tangled/frayed vs straight taut kevlar lines) */}
        {wearStyle === 'mint' ? (
          <>
            <line x1="72" y1="60" x2="82" y2="82" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="92" y1="57" x2="96" y2="82" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="128" y1="57" x2="124" y2="82" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="148" y1="60" x2="138" y2="82" stroke="#cbd5e1" strokeWidth="2" />
          </>
        ) : (
          <>
            <path d="M72 60 Q64 72 86 82" fill="none" stroke="#9ca3af" strokeWidth="1.8" strokeDasharray={wearStyle === 'moth' ? '3 2' : undefined} />
            <path d="M96 57 Q114 70 92 84" fill="none" stroke="#78716c" strokeWidth="1.6" />
            <path d="M134 59 Q120 74 144 82" fill="none" stroke="#9ca3af" strokeWidth="1.6" />
            <path d="M150 61 Q166 76 156 102" fill="none" stroke="#a8a29e" strokeWidth="1.5" />
          </>
        )}

        {/* Main Backpack Container */}
        <rect
          x="64"
          y="76"
          width="92"
          height="88"
          rx={wearStyle === 'mint' ? 10 : 14}
          fill={canopyHex}
          stroke={wearStyle === 'mint' ? '#38bdf8' : '#334155'}
          strokeWidth="2.5"
        />

        {/* Top Flap */}
        <path
          d={
            wearStyle === 'mint'
              ? 'M64 84 Q110 74 156 84 L156 106 Q110 112 64 106 Z'
              : 'M65 86 Q110 80 154 88 L151 108 Q108 118 67 104 Z'
          }
          fill={wearStyle === 'mint' ? '#0369a1' : '#3f3f46'}
          opacity={wearStyle === 'mint' ? 0.95 : 0.72}
        />

        {/* Mint Pack: Clean bright stitching, polished titanium buckles & intact red/silver seal */}
        {wearStyle === 'mint' && (
          <>
            <rect
              x="70"
              y="82"
              width="80"
              height="76"
              rx="7"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="1.5"
              strokeDasharray="5 3"
            />
            {/* Symmetrical clean harnesses */}
            <rect x="78" y="80" width="12" height="84" rx="2" fill="#0f172a" />
            <rect x="130" y="80" width="12" height="84" rx="2" fill="#0f172a" />
            <line x1="84" y1="82" x2="84" y2="162" stroke="#38bdf8" strokeWidth="1.6" />
            <line x1="136" y1="82" x2="136" y2="162" stroke="#38bdf8" strokeWidth="1.6" />
            {/* Cross chest strap & gleaming polished titanium buckles */}
            <rect x="78" y="122" width="64" height="10" rx="2" fill="#1e293b" />
            <rect x="76" y="118" width="16" height="16" rx="3" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="128" y="118" width="16" height="16" rx="3" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="103" y="119" width="14" height="15" rx="3" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
            {/* Neatly seated reserve handle + green/silver intact seal pin */}
            <circle cx="144" cy="146" r="6" fill="#22c55e" stroke="#f8fafc" strokeWidth="1.5" />
            <rect x="142" y="150" width="4" height="18" rx="2" fill="#e2e8f0" />
          </>
        )}

        {/* Rusted Pack: Mud/water stains, orange-brown rust crust on cracked buckles, crooked frayed strap */}
        {wearStyle === 'rusted' && (
          <>
            <ellipse cx="92" cy="134" rx="18" ry="14" fill="#451a03" opacity="0.55" />
            <ellipse cx="136" cy="112" rx="14" ry="18" fill="#422006" opacity="0.48" />
            {/* Asymmetrical warped harness straps */}
            <path d="M80 80 L76 164" stroke="#1c1917" strokeWidth="11" strokeLinecap="round" />
            <path d="M136 82 L143 160" stroke="#1c1917" strokeWidth="11" strokeLinecap="round" />
            {/* Loose frayed end hanging below */}
            <path d="M76 162 Q68 176 74 182" fill="none" stroke="#57534e" strokeWidth="4" strokeLinecap="round" />
            {/* Heavily corroded rust-crusted buckles */}
            <rect x="71" y="117" width="16" height="16" rx="3" fill="#9a3412" stroke="#431407" strokeWidth="2" />
            <circle cx="75" cy="121" r="2.5" fill="#ea580c" />
            <circle cx="83" cy="128" r="2.8" fill="#c2410c" />
            <rect x="131" y="121" width="16" height="16" rx="3" fill="#7c2d12" stroke="#431407" strokeWidth="2" />
            <path d="M134 123 L144 134" stroke="#292524" strokeWidth="2.2" />
            {/* Rust spots on canvas */}
            <circle cx="112" cy="144" r="5" fill="#9a3412" opacity="0.65" />
            <circle cx="104" cy="96" r="4" fill="#7c2d12" opacity="0.65" />
          </>
        )}

        {/* Moth Pack: Dark jagged moth holes across canvas, eaten edges, dangling threads */}
        {wearStyle === 'moth' && (
          <>
            <rect x="79" y="80" width="10" height="82" fill="#27272a" />
            <rect x="131" y="82" width="10" height="80" fill="#27272a" />
            {/* Irregular dark moth holes */}
            <circle cx="102" cy="116" r="7.5" fill="#090d14" stroke="#78350f" strokeWidth="1.5" />
            <circle cx="121" cy="134" r="9" fill="#090d14" stroke="#78350f" strokeWidth="1.5" />
            <circle cx="94" cy="146" r="5.5" fill="#090d14" />
            <circle cx="116" cy="95" r="5" fill="#090d14" />
            <circle cx="145" cy="144" r="4.5" fill="#090d14" />
            <path d="M64 128 L72 134 L64 140 Z" fill="#09131d" />
            {/* Tarnished bent buckle & dangling threads */}
            <rect x="102" y="124" width="15" height="12" rx="2" fill="#78716c" stroke="#44403c" strokeWidth="1.5" />
            <path d="M104 164 Q100 176 107 180 M122 164 Q128 175 123 181" fill="none" stroke="#d6d3d1" strokeWidth="1.8" />
          </>
        )}

        {/* Patched Pack: Mismatched canvas patches & silver duct tape X strips + knotted handle */}
        {wearStyle === 'patched' && (
          <>
            <rect x="80" y="82" width="10" height="80" fill="#1e293b" />
            <rect x="130" y="82" width="10" height="80" fill="#1e293b" />
            {/* Mismatched patch cloth */}
            <rect x="92" y="114" width="38" height="30" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="1.5" transform="rotate(-7 111 129)" />
            {/* Silver duct tape strips slapped over tears */}
            <rect x="74" y="102" width="52" height="10" rx="1" fill="#cbd5e1" opacity="0.92" transform="rotate(22 100 107)" />
            <rect x="76" y="104" width="50" height="10" rx="1" fill="#94a3b8" opacity="0.9" transform="rotate(-24 101 109)" />
            <rect x="108" y="136" width="44" height="11" rx="1" fill="#cbd5e1" opacity="0.92" transform="rotate(-12 130 141)" />
            {/* Knotted tangled handle cord */}
            <path d="M142 146 Q162 154 148 168 Q138 176 154 180" fill="none" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
            <circle cx="149" cy="158" r="4.5" fill="#ea580c" />
          </>
        )}
      </g>
    </svg>
  );
}

export function ParisParachuteModal({
  equippedId,
  onClose,
  onSelectParachute,
}: ParisParachuteModalProps) {
  const [selectedId, setSelectedId] = useState<ParachutePackDef['id']>(
    equippedId ?? PARACHUTE_PACKS[0].id
  );

  const activePack = PARACHUTE_PACKS.find((p) => p.id === selectedId) ?? PARACHUTE_PACKS[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/86 p-3 sm:p-4">
      <div className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border-2 border-cyan-500/70 bg-[#07111a] p-4 sm:p-6 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/50 bg-cyan-950/70 text-cyan-300">
              <Wind className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-white">
                Placard Secret de la Corniche · 4 Parachutes
              </h2>
              <p className="text-xs text-slate-400">
                Observe attentivement l’état de chaque parachute pour choisir celui qui te semble fiable.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-700 bg-black/40 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4 Visual-Only Hanging Packs */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {PARACHUTE_PACKS.map((pack) => {
            const selected = pack.id === selectedId;
            const equipped = pack.id === equippedId;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => setSelectedId(pack.id)}
                className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition-colors cursor-pointer ${
                  selected
                    ? 'border-cyan-400 bg-[#0c1e2e]'
                    : 'border-slate-700/80 bg-[#0b1521] hover:border-slate-500'
                }`}
              >
                <ParachuteVisualIllustration pack={pack} />
                <div className="text-xs font-bold text-white">{pack.name}</div>
                {equipped && (
                  <span className="rounded bg-emerald-900/70 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                    ✓ Équipé
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Close-up Visual Inspection Pane (zero text descriptions!) */}
        <div className="mt-4 flex flex-col items-center rounded-xl border border-slate-700 bg-[#050c14] p-4">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
            Inspection visuelle · {activePack.name}
          </div>
          <ParachuteVisualIllustration pack={activePack} detailed />
        </div>

        {/* Footer Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onSelectParachute(activePack, false)}
            className="min-h-[44px] rounded-lg border border-cyan-500/60 bg-[#0b1f2e] px-4 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-950 cursor-pointer"
          >
            Équiper {activePack.name}
          </button>
          <button
            type="button"
            onClick={() => onSelectParachute(activePack, true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            <Compass className="h-4 w-4" />
            Équiper & S’élancer de la corniche !
          </button>
        </div>
      </div>
    </div>
  );
}
