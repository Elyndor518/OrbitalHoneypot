import { AlertTriangle, ArrowLeft, Compass, Glasses, Power, Shield, X } from 'lucide-react';
import {
  PARIS_SECRET_BLUEPRINTS,
  type BlueprintVesselId,
} from '../../data/parisSecretBlueprints';

interface ParisBlueprintModalProps {
  onClose: () => void;
  activePlanId: BlueprintVesselId | null;
  onSelectPlan: (id: BlueprintVesselId | null) => void;
  selectedCalloutNum: number;
  onSelectCallout: (num: number) => void;
}

export function ParisBlueprintModal({
  onClose,
  activePlanId,
  onSelectPlan,
  selectedCalloutNum,
  onSelectCallout,
}: ParisBlueprintModalProps) {
  if (!activePlanId) {
    const enterprise = PARIS_SECRET_BLUEPRINTS.enterprise;
    const deathStar = PARIS_SECRET_BLUEPRINTS.death_star;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 p-3 sm:p-6">
        <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-cyan-400/75 bg-[#04101d] text-slate-100 shadow-2xl">
          {/* Holographic Visor Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/30 bg-[#06182c] px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/60 bg-cyan-950/80 text-cyan-300">
                <Glasses className="h-5 w-5" />
              </div>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                  Lunettes 3D · Projection Holographique Active
                </div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-white">
                  Choisir un plan de vaisseau à projeter
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/45 bg-black/45 px-3 py-1.5 text-xs font-bold text-cyan-100 hover:bg-cyan-950/80 cursor-pointer"
            >
              <Power className="h-3.5 w-3.5 text-cyan-300" />
              Éteindre les lunettes
            </button>
          </div>

          {/* 2-Vessel Selector Menu */}
          <div className="grid flex-1 gap-4 overflow-y-auto p-4 sm:grid-cols-2 sm:p-6">
            {[enterprise, deathStar].map((vessel) => {
              const isEnt = vessel.id === 'enterprise';
              return (
                <button
                  key={vessel.id}
                  type="button"
                  onClick={() => onSelectPlan(vessel.id)}
                  className={`group flex flex-col justify-between rounded-xl border-2 p-4 text-left transition-all cursor-pointer ${
                    isEnt
                      ? 'border-sky-500/55 bg-[#06182c] hover:border-sky-300 hover:bg-[#08223d]'
                      : 'border-rose-500/55 bg-[#1b090e] hover:border-rose-300 hover:bg-[#290c14]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono text-[10px] font-bold uppercase tracking-widest"
                        style={{ color: vessel.accentHex }}
                      >
                        {vessel.codeName}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">{vessel.universe}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-extrabold text-white group-hover:text-cyan-200">
                      {isEnt ? '🖖 USS Enterprise (NCC-1701)' : '🌑 Étoile Noire (DS-1)'}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">{vessel.overview}</p>

                    <div className="mt-3 grid grid-cols-2 gap-1.5">
                      {vessel.metrics.slice(0, 4).map((m) => (
                        <div
                          key={m.label}
                          className="rounded-lg border border-white/10 bg-black/35 px-2 py-1.5"
                        >
                          <div className="text-[10px] text-slate-400">{m.label}</div>
                          <div className="font-mono text-[11px] font-bold text-white">{m.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-extrabold text-slate-950"
                    style={{ backgroundColor: vessel.accentHex }}
                  >
                    <Compass className="h-4 w-4" />
                    Afficher le plan complet en 3D
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const plan = PARIS_SECRET_BLUEPRINTS[activePlanId];
  const activeCallout =
    plan.callouts.find((c) => c.num === selectedCalloutNum) ?? plan.callouts[0];
  const isEnterprise = activePlanId === 'enterprise';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/86 p-2.5 sm:p-5">
      <div
        className="flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border-2 text-slate-100 shadow-2xl"
        style={{
          backgroundColor: plan.bgHex,
          borderColor: plan.borderHex,
        }}
      >
        {/* Top Classified Header & Vessel Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-black/35 px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onSelectPlan(null)}
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/45 bg-cyan-950/60 px-2.5 py-1.5 text-xs font-bold text-cyan-100 hover:bg-cyan-900/70 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Menu
            </button>
            <Compass className="h-5 w-5 shrink-0" style={{ color: plan.accentHex }} />
            <div className="min-w-0">
              <div
                className="font-mono text-[10px] font-bold uppercase tracking-widest"
                style={{ color: plan.accentHex }}
              >
                Lunettes 3D · {plan.codeName}
              </div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white truncate">
                {plan.title}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectPlan('enterprise')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                isEnterprise
                  ? 'border-sky-400 bg-sky-500/25 text-sky-100'
                  : 'border-slate-700 bg-slate-900/75 text-slate-300 hover:border-sky-500/60'
              }`}
            >
              🖖 USS Enterprise
            </button>
            <button
              type="button"
              onClick={() => onSelectPlan('death_star')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                !isEnterprise
                  ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                  : 'border-slate-700 bg-slate-900/75 text-slate-300 hover:border-rose-500/60'
              }`}
            >
              🌑 Étoile Noire
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Éteindre les lunettes"
              className="ml-1 inline-flex items-center gap-1 rounded-lg border border-white/20 bg-black/45 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-black/75 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Blueprint Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          <div className="grid gap-4 lg:grid-cols-12">
            {/* Left Column: Interactive Technical Blueprint SVG + Active Callout Card */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div
                className="relative overflow-hidden rounded-xl border bg-[#040d18] p-2 shadow-inner"
                style={{ borderColor: `${plan.accentHex}55` }}
              >
                <div className="flex items-center justify-between px-2 pb-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  <span>{plan.universe}</span>
                  <span>Cliquer sur les repères 1–6</span>
                </div>

                <svg
                  viewBox="0 0 540 300"
                  className="w-full h-auto rounded-lg border border-white/10"
                  style={{ backgroundColor: isEnterprise ? '#041224' : '#120709' }}
                >
                  <defs>
                    <pattern
                      id={`bp-grid-${activePlanId}`}
                      width="20"
                      height="20"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 20 0 L 0 0 0 20"
                        fill="none"
                        stroke={isEnterprise ? 'rgba(56,189,248,0.12)' : 'rgba(248,113,113,0.12)'}
                        strokeWidth="0.7"
                      />
                    </pattern>
                  </defs>

                  <rect width="540" height="300" fill={`url(#bp-grid-${activePlanId})`} />

                  {/* Technical drafting axes & dimension frame */}
                  <rect
                    x="10"
                    y="10"
                    width="520"
                    height="280"
                    fill="none"
                    stroke={isEnterprise ? 'rgba(56,189,248,0.3)' : 'rgba(248,113,113,0.3)'}
                    strokeWidth="1"
                  />

                  {isEnterprise ? (
                    <g stroke="#38bdf8" fill="none" strokeLinecap="round" strokeLinejoin="round">
                      {/* Inset Top-Down Plan View (Top-Left Corner) */}
                      <g transform="translate(76, 58)">
                        <text
                          x="0"
                          y="-38"
                          textAnchor="middle"
                          fill="#7dd3fc"
                          stroke="none"
                          fontSize="7.5"
                          fontFamily="monospace"
                        >
                          VUE DESSUS
                        </text>
                        <circle cx="-18" cy="0" r="24" strokeWidth="1.2" fill="rgba(56,189,248,0.08)" />
                        <circle cx="-18" cy="0" r="9" strokeWidth="0.8" strokeDasharray="2 2" />
                        <line x1="-2" y1="0" x2="26" y2="0" strokeWidth="1.4" />
                        <rect x="6" y="-17" width="38" height="5" rx="2" strokeWidth="1" />
                        <rect x="6" y="12" width="38" height="5" rx="2" strokeWidth="1" />
                        <line x1="14" y1="-12" x2="10" y2="0" strokeWidth="0.9" />
                        <line x1="14" y1="12" x2="10" y2="0" strokeWidth="0.9" />
                      </g>

                      {/* Dimension Lines */}
                      <line x1="68" y1="264" x2="486" y2="264" stroke="rgba(125,211,252,0.55)" strokeWidth="0.8" />
                      <line x1="68" y1="258" x2="68" y2="270" stroke="rgba(125,211,252,0.55)" strokeWidth="0.8" />
                      <line x1="486" y1="258" x2="486" y2="270" stroke="rgba(125,211,252,0.55)" strokeWidth="0.8" />
                      <text
                        x="277"
                        y="277"
                        textAnchor="middle"
                        fill="#bae6fd"
                        stroke="none"
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        LONGUEUR HORS-TOUT : 288,6 M · POUTRELLE CONSTITUTION
                      </text>

                      {/* 1. Primary Saucer Hull (Side Elevation) */}
                      <polygon
                        points="70,118 130,104 226,104 282,118 232,129 124,129"
                        fill="rgba(56,189,248,0.12)"
                        strokeWidth="1.8"
                      />
                      {/* Deck lines inside saucer */}
                      <line x1="94" y1="114" x2="256" y2="114" strokeWidth="0.7" strokeDasharray="4 3" />
                      <line x1="112" y1="122" x2="244" y2="122" strokeWidth="0.7" strokeDasharray="4 3" />
                      {/* Bridge Dome & Upper Sensor */}
                      <path d="M 154 104 L 160 95 L 194 95 L 200 104" strokeWidth="1.5" />
                      <rect x="168" y="88" width="18" height="7" rx="1.5" strokeWidth="1.3" />
                      <line x1="177" y1="88" x2="177" y2="82" strokeWidth="1.2" />
                      {/* Lower Sensor Dome */}
                      <path d="M 160 129 Q 177 140 194 129" strokeWidth="1.3" />
                      {/* Impulse Engine Rear Housing */}
                      <polygon points="244,107 278,107 284,118 248,118" strokeWidth="1.3" />

                      {/* 2. Dorsal Interconnecting Neck */}
                      <polygon
                        points="250,128 286,128 320,192 276,192"
                        fill="rgba(56,189,248,0.1)"
                        strokeWidth="1.6"
                      />
                      <line x1="268" y1="132" x2="296" y2="190" strokeWidth="0.8" strokeDasharray="3 3" />
                      {/* Photon Torpedo Launcher Bay */}
                      <rect x="256" y="160" width="16" height="8" rx="1" stroke="#fbbf24" strokeWidth="1.1" />

                      {/* 3 & 4 & 6. Secondary Engineering Hull */}
                      <polygon
                        points="236,192 426,192 454,205 446,232 246,232 232,212"
                        fill="rgba(56,189,248,0.12)"
                        strokeWidth="1.8"
                      />
                      {/* Engineering Warp Core Vertical Chamber */}
                      <rect
                        x="324"
                        y="196"
                        width="16"
                        height="33"
                        rx="2"
                        stroke="#7dd3fc"
                        fill="rgba(14,165,233,0.28)"
                        strokeWidth="1.2"
                      />
                      <line x1="252" y1="205" x2="432" y2="205" strokeWidth="0.7" strokeDasharray="4 3" />
                      <line x1="252" y1="219" x2="432" y2="219" strokeWidth="0.7" strokeDasharray="4 3" />

                      {/* Deflector Dish at Prow */}
                      <path d="M 232 197 Q 214 212 232 227" stroke="#f59e0b" strokeWidth="2" />
                      <line x1="224" y1="212" x2="206" y2="212" stroke="#f59e0b" strokeWidth="1.6" />
                      <circle cx="232" cy="212" r="5" stroke="#f59e0b" strokeWidth="1.2" />

                      {/* 6. Shuttlebay Clamshell */}
                      <path d="M 440 205 L 458 205 L 452 228 L 434 228" stroke="#bae6fd" strokeWidth="1.3" />
                      <line x1="436" y1="217" x2="454" y2="217" strokeWidth="0.8" />

                      {/* 5. Swept Pylon & Warp Nacelle */}
                      <polygon
                        points="350,192 382,192 414,104 390,104"
                        fill="rgba(56,189,248,0.1)"
                        strokeWidth="1.5"
                      />
                      {/* Nacelle Cylinder */}
                      <rect
                        x="312"
                        y="76"
                        width="164"
                        height="26"
                        rx="12"
                        fill="rgba(56,189,248,0.14)"
                        strokeWidth="1.8"
                      />
                      {/* Bussard Collector Dome */}
                      <path
                        d="M 326 76 C 304 76, 304 102, 326 102 Z"
                        fill="rgba(249,115,22,0.35)"
                        stroke="#fb923c"
                        strokeWidth="1.5"
                      />
                      {/* Warp Coils & Exhaust */}
                      <line x1="340" y1="84" x2="454" y2="84" strokeWidth="0.9" strokeDasharray="6 3" />
                      <line x1="340" y1="94" x2="454" y2="94" strokeWidth="0.9" strokeDasharray="6 3" />
                      <circle cx="477" cy="89" r="5" stroke="#38bdf8" strokeWidth="1.2" />

                      {/* Registry Text on Hull */}
                      <text
                        x="176"
                        y="116"
                        textAnchor="middle"
                        fill="#e0f2fe"
                        stroke="none"
                        fontSize="7"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        NCC-1701
                      </text>
                    </g>
                  ) : (
                    <g stroke="#f87171" fill="none" strokeLinecap="round" strokeLinejoin="round">
                      {/* Dimension Annotation */}
                      <line x1="146" y1="28" x2="146" y2="278" stroke="rgba(252,165,165,0.45)" strokeWidth="0.8" />
                      <text
                        x="90"
                        y="156"
                        textAnchor="middle"
                        fill="#fecaca"
                        stroke="none"
                        fontSize="8.5"
                        fontFamily="monospace"
                      >
                        Ø 160 KM
                      </text>

                      {/* Main Orbital Sphere Cutaway */}
                      <circle
                        cx="266"
                        cy="165"
                        r="116"
                        fill="rgba(220,38,38,0.08)"
                        strokeWidth="2"
                      />
                      <circle cx="266" cy="165" r="106" strokeWidth="0.7" strokeDasharray="3 4" />

                      {/* Horizontal Structural Deck Latitude Bands */}
                      {[-80, -48, 48, 80].map((dy) => {
                        const dx = Math.sqrt(Math.max(0, 114 * 114 - dy * dy));
                        return (
                          <line
                            key={dy}
                            x1={266 - dx}
                            y1={165 + dy}
                            x2={266 + dx}
                            y2={165 + dy}
                            strokeWidth="0.75"
                            stroke="rgba(248,113,113,0.38)"
                          />
                        );
                      })}

                      {/* 3. Equatorial Trench */}
                      <rect
                        x="150"
                        y="159"
                        width="232"
                        height="12"
                        fill="rgba(15,23,42,0.7)"
                        stroke="#f87171"
                        strokeWidth="1.4"
                      />

                      {/* 1. Concave Superlaser Dish & Converging Kyber Beams */}
                      <ellipse
                        cx="220"
                        cy="112"
                        rx="34"
                        ry="30"
                        fill="rgba(248,113,113,0.16)"
                        stroke="#fca5a5"
                        strokeWidth="1.6"
                      />
                      <circle cx="220" cy="112" r="7" fill="rgba(52,211,153,0.4)" stroke="#34d399" strokeWidth="1.3" />
                      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                        const rad = (deg * Math.PI) / 180;
                        return (
                          <line
                            key={deg}
                            x1={220 + Math.cos(rad) * 28}
                            y1={112 + Math.sin(rad) * 25}
                            x2={220 + Math.cos(rad) * 7}
                            y2={112 + Math.sin(rad) * 7}
                            stroke="#34d399"
                            strokeWidth="0.9"
                            strokeDasharray="2 2"
                          />
                        );
                      })}
                      {/* Superlaser Firing Axis Hint */}
                      <line
                        x1="220"
                        y1="112"
                        x2="68"
                        y2="54"
                        stroke="#34d399"
                        strokeWidth="1.2"
                        strokeDasharray="5 3"
                      />

                      {/* 2. Central Hypermatter Reactor Core */}
                      <circle
                        cx="266"
                        cy="165"
                        r="26"
                        fill="rgba(245,158,11,0.25)"
                        stroke="#fbbf24"
                        strokeWidth="1.8"
                      />
                      <circle cx="266" cy="165" r="14" stroke="#fde047" strokeWidth="1.1" strokeDasharray="3 2" />

                      {/* 6. CRITICAL WEAKNESS: North Polar Thermal Exhaust Shaft (Straight to Reactor!) */}
                      <line
                        x1="266"
                        y1="49"
                        x2="266"
                        y2="139"
                        stroke="#fbbf24"
                        strokeWidth="3.2"
                        strokeDasharray="4 2"
                      />
                      <rect x="259" y="45" width="14" height="6" fill="#fbbf24" stroke="none" />
                      <text
                        x="340"
                        y="42"
                        fill="#fde047"
                        stroke="none"
                        fontSize="8.5"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        FAILLE : CONDUIT 2 M
                      </text>
                      <line x1="274" y1="48" x2="335" y2="40" stroke="#fde047" strokeWidth="0.9" />

                      {/* 4. Command Overbridge & 5. Turbolaser Quadrant */}
                      <rect x="302" y="84" width="24" height="12" stroke="#fca5a5" strokeWidth="1.2" />
                      <path d="M 350 198 L 382 214 L 365 224" stroke="#f87171" strokeWidth="1.2" />
                    </g>
                  )}

                  {/* Interactive Numbered Callout Pins 1..6 */}
                  {plan.callouts.map((c) => {
                    const selected = c.num === activeCallout.num;
                    return (
                      <g
                        key={c.num}
                        transform={`translate(${c.cx}, ${c.cy})`}
                        onClick={() => onSelectCallout(c.num)}
                        className="cursor-pointer"
                      >
                        <circle
                          r={selected ? 14 : 11}
                          fill={selected ? plan.accentHex : '#090d16'}
                          stroke={plan.accentHex}
                          strokeWidth={selected ? 2.2 : 1.5}
                        />
                        <text
                          y="3.8"
                          textAnchor="middle"
                          fill={selected ? '#090d16' : '#f8fafc'}
                          stroke="none"
                          fontSize="11"
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          {c.num}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Selected Zone / Component Detail Card */}
              <div
                className="rounded-xl border bg-black/45 p-3.5"
                style={{ borderColor: `${plan.accentHex}66` }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-extrabold text-slate-950"
                      style={{ backgroundColor: plan.accentHex }}
                    >
                      {activeCallout.num}
                    </span>
                    <h3 className="font-display text-sm sm:text-base font-bold text-white">
                      {activeCallout.title}
                    </h3>
                  </div>
                  <span
                    className="font-mono text-[11px] font-semibold"
                    style={{ color: plan.accentHex }}
                  >
                    {activeCallout.zone}
                  </span>
                </div>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-200">
                  {activeCallout.summary}
                </p>
                <ul className="mt-2 space-y-1 text-xs text-slate-300">
                  {activeCallout.specs.map((sp) => (
                    <li key={sp} className="flex items-start gap-2">
                      <span style={{ color: plan.accentHex }}>▸</span>
                      <span>{sp}</span>
                    </li>
                  ))}
                </ul>

                {/* Quick Callout Index Buttons */}
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-2.5">
                  {plan.callouts.map((c) => (
                    <button
                      key={c.num}
                      type="button"
                      onClick={() => onSelectCallout(c.num)}
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        c.num === activeCallout.num
                          ? 'text-slate-950 font-bold'
                          : 'border-white/15 bg-black/35 text-slate-300 hover:bg-white/10'
                      }`}
                      style={
                        c.num === activeCallout.num
                          ? { backgroundColor: plan.accentHex, borderColor: plan.accentHex }
                          : undefined
                      }
                    >
                      {c.num}. {c.title.split('(')[0].trim()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Engineering Metrics, Subsystems & Tactical Vulnerability */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              <div className="rounded-xl border border-white/12 bg-black/35 p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <Shield className="h-4 w-4" style={{ color: plan.accentHex }} />
                  Fiche Technique & Dimensions
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{plan.overview}</p>
                <div className="mt-3 grid grid-cols-2 gap-1.5 text-xs">
                  {plan.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5"
                    >
                      <div className="text-[10px] text-slate-400">{m.label}</div>
                      <div className="font-mono text-[11px] font-bold text-white">{m.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-white/12 bg-black/35 p-3.5 space-y-2.5">
                {plan.subsystems.map((sub) => (
                  <div key={sub.title} className="border-b border-white/10 pb-2 last:border-b-0 last:pb-0">
                    <h4 className="text-xs font-bold" style={{ color: plan.accentHex }}>
                      {sub.title}
                    </h4>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{sub.detail}</p>
                  </div>
                ))}
              </div>

              <div
                className="rounded-xl border p-3.5 text-xs"
                style={{
                  borderColor: `${plan.accentHex}88`,
                  backgroundColor: isEnterprise ? 'rgba(2,132,199,0.14)' : 'rgba(220,38,38,0.16)',
                }}
              >
                <div className="flex items-center gap-2 font-bold text-amber-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {plan.tacticalNote.heading}
                </div>
                <p className="mt-1.5 leading-relaxed text-slate-100">{plan.tacticalNote.body}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
