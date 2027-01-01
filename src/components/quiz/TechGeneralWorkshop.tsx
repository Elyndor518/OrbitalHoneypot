import { Fragment, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Clock,
  Cpu,
  GraduationCap,
  Home,
  Laptop,
  Monitor,
  Server,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_TECH_THEME, type TechCardTheme } from '../../data/techPresentation';
import type { TechWorkshopDef } from '../../data/techWorkshops';

type SectionId = 'history' | 'hardware' | 'usages' | 'balance';

function InlineTechText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <code
              key={idx}
              className="rounded bg-[#051216] px-1.5 py-0.5 font-mono text-[11px] text-slate-100 border border-white/15"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </>
  );
}

export function TechGeneralWorkshop({
  workshop,
  theme = DEFAULT_TECH_THEME,
}: {
  workshop: TechWorkshopDef;
  theme?: TechCardTheme;
}) {
  const [section, setSection] = useState<SectionId>('history');
  const [eraId, setEraId] = useState<string>(
    workshop.eras[workshop.eras.length - 1]?.id ?? workshop.eras[0]?.id ?? ''
  );
  const [compId, setCompId] = useState<string>(workshop.comparisons[0].id);
  const [setupId, setSetupId] = useState<string>(workshop.setups[0]?.id ?? '');
  const [usageId, setUsageId] = useState<string>(workshop.usages[0]?.id ?? '');
  const [checkedHabits, setCheckedHabits] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    workshop.goodPractices.forEach((p, idx) => {
      initial[p.id] = idx < 2;
    });
    return initial;
  });

  const activeEra = workshop.eras.find((e) => e.id === eraId) ?? workshop.eras[0];
  const activeComp =
    workshop.comparisons.find((c) => c.id === compId) ?? workshop.comparisons[0];
  const activeSetup = workshop.setups.find((s) => s.id === setupId) ?? workshop.setups[0];
  const activeUsage = workshop.usages.find((u) => u.id === usageId) ?? workshop.usages[0];
  const habitScore = workshop.goodPractices.filter((p) => checkedHabits[p.id]).length;

  const toggleHabit = (id: string) => {
    setCheckedHabits((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className={`rounded-xl border p-4 sm:p-5 space-y-4 ${theme.workshopSurface}`}>
      <div className="space-y-3">
        <div>
          <h2 className="font-display text-lg font-bold text-white">{workshop.title}</h2>
          <p className={`mt-0.5 max-w-[78ch] text-xs leading-relaxed ${theme.mutedText}`}>
            <InlineTechText text={workshop.intro} />
          </p>
        </div>

        <div className={`flex flex-wrap gap-1.5 rounded-lg border p-1 ${theme.tabBarBg}`}>
          {(
            [
              ['history', 'Histoire & essor', Clock],
              ['hardware', 'Matériel & formats', Monitor],
              ['usages', 'Usages & services', Briefcase],
              ['balance', 'Avantages, limites & réflexes', ShieldCheck],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === id ? theme.tabActive : theme.tabIdle
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: HISTOIRE & ESSOR */}
      {section === 'history' && activeEra && (
        <div className="grid gap-4 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 space-y-2">
            {workshop.eras.map((era) => {
              const selected = era.id === activeEra.id;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => setEraId(era.id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    selected ? theme.itemSelected : theme.itemIdle
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-bold tabular-nums ${theme.accentText}`}>
                      {era.period}
                    </span>
                    <span className={`text-[11px] ${theme.mutedText}`}>{era.eraLabel}</span>
                  </div>
                  <div className="mt-1 text-sm font-bold leading-snug">{era.title}</div>
                </button>
              );
            })}
          </div>

          <div
            className={`lg:col-span-7 rounded-xl border p-4 sm:p-5 flex flex-col justify-between space-y-4 ${theme.detailPanel}`}
          >
            <div className="space-y-3.5">
              <div>
                <div className={`text-xs font-semibold tabular-nums ${theme.accentText}`}>
                  {activeEra.period}
                </div>
                <h3 className="mt-0.5 font-display text-xl font-bold text-white">
                  {activeEra.title}
                </h3>
                <p className={`mt-0.5 text-xs ${theme.mutedText}`}>{activeEra.subtitle}</p>
              </div>

              <svg
                viewBox="0 0 560 120"
                className={`w-full h-auto rounded-lg border ${theme.svgBg}`}
                role="img"
                aria-label={`Évolution : ${activeEra.period}`}
              >
                <line
                  x1="56"
                  y1="54"
                  x2="504"
                  y2="54"
                  stroke={theme.svgLineStroke}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {workshop.eras.map((era, idx) => {
                  const cx = 76 + idx * 136;
                  const active = era.id === activeEra.id;
                  return (
                    <g key={era.id}>
                      <circle
                        cx={cx}
                        cy={54}
                        r={active ? 14 : 9}
                        fill={active ? theme.svgNodeActiveFill : theme.svgNodeIdleFill}
                        stroke={active ? theme.svgNodeActiveStroke : theme.svgNodeIdleStroke}
                        strokeWidth={active ? 3 : 1.5}
                      />
                      <text
                        x={cx}
                        y={58}
                        textAnchor="middle"
                        className={`text-[10px] font-bold ${
                          active ? 'fill-white' : theme.svgTextIdle
                        }`}
                      >
                        {idx + 1}
                      </text>
                      <text
                        x={cx}
                        y={90}
                        textAnchor="middle"
                        className={`text-[9.5px] font-semibold ${
                          active ? theme.svgLabelActive : 'fill-slate-400'
                        }`}
                      >
                        {era.period}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <p className="text-sm leading-relaxed text-slate-100">
                <InlineTechText text={activeEra.summary} />
              </p>
            </div>

            <div className="rounded-lg border border-amber-500/35 bg-amber-950/25 p-3">
              <div className="text-xs font-semibold text-amber-300">Ce qu’il faut retenir</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                <InlineTechText text={activeEra.takeaway} />
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: MATÉRIEL & FORMATS */}
      {section === 'hardware' && activeSetup && (
        <div className="space-y-4">
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 ${theme.subPanel}`}
          >
            <div className="text-xs font-semibold text-white">{workshop.comparisonLabel}</div>
            <div className={`flex flex-wrap gap-1 rounded-md border p-0.5 ${theme.tabBarBg}`}>
              {workshop.comparisons.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCompId(c.id)}
                  className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                    activeComp.id === c.id ? theme.tabActive : theme.tabIdle
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className={`rounded-lg border px-4 py-3 text-xs leading-relaxed text-slate-200 ${theme.detailPanel}`}>
            <strong className={theme.accentText}>{activeComp.boldLead}</strong>{' '}
            <InlineTechText text={activeComp.description} />
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {workshop.setups.map((item) => {
              const selected = item.id === activeSetup.id;
              const Icon =
                item.icon === 'personal'
                  ? Laptop
                  : item.icon === 'office'
                    ? Server
                    : Cpu;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSetupId(item.id)}
                  className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer space-y-1.5 ${
                    selected ? theme.itemSelected : theme.itemIdle
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`h-4 w-4 shrink-0 ${theme.accentText}`} />
                    <span className="text-sm font-bold">{item.label}</span>
                  </div>
                  <p className={`text-xs leading-relaxed ${theme.mutedText}`}>{item.tagline}</p>
                </button>
              );
            })}
          </div>

          <div className={`rounded-xl border p-4 sm:p-5 grid gap-4 md:grid-cols-2 ${theme.detailPanel}`}>
            <div className="space-y-2.5">
              <div className={`text-xs font-semibold ${theme.accentText}`}>
                {workshop.setupLabels.elements}
              </div>
              <p className={`text-xs ${theme.mutedText}`}>{activeSetup.scope}</p>
              <ul className="space-y-1.5 text-xs text-slate-200 list-disc pl-4">
                {activeSetup.elements.map((el) => (
                  <li key={el} className="leading-relaxed">
                    <InlineTechText text={el} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <div className={`rounded-lg border p-3 ${theme.subPanel}`}>
                <div className={`text-xs font-semibold ${theme.accentText}`}>
                  {workshop.setupLabels.infra}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  <InlineTechText text={activeSetup.infra} />
                </p>
              </div>
              <div className={`rounded-lg border p-3 ${theme.subPanel}`}>
                <div className={`text-xs font-semibold ${theme.accentText}`}>
                  {workshop.setupLabels.software}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  <InlineTechText text={activeSetup.software} />
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: USAGES & SERVICES */}
      {section === 'usages' && activeUsage && (
        <div className="grid gap-4 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-4 space-y-2">
            {workshop.usages.map((u) => {
              const selected = u.id === activeUsage.id;
              const Icon =
                u.icon === 'work'
                  ? Briefcase
                  : u.icon === 'edu'
                    ? GraduationCap
                    : u.icon === 'infra'
                      ? Server
                      : Home;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setUsageId(u.id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                    selected ? theme.itemSelected : theme.itemIdle
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${theme.accentText}`} />
                  <span className="text-sm font-bold">{u.label}</span>
                </button>
              );
            })}
          </div>

          <div
            className={`lg:col-span-8 rounded-xl border p-4 sm:p-5 flex flex-col justify-between space-y-4 ${theme.detailPanel}`}
          >
            <div className="space-y-3">
              <div>
                <div className={`text-xs font-semibold ${theme.accentText}`}>Cas d’usage concret</div>
                <h3 className="mt-0.5 font-display text-lg font-bold text-white">
                  {activeUsage.headline}
                </h3>
              </div>

              <ul className="space-y-2 text-sm text-slate-200">
                {activeUsage.examples.map((ex) => (
                  <li
                    key={ex}
                    className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed ${theme.subPanel}`}
                  >
                    <Sparkles className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${theme.accentText}`} />
                    <span>
                      <InlineTechText text={ex} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={`rounded-lg border p-3 ${theme.extraPanel}`}>
              <div className={`text-xs font-semibold ${theme.accentText}`}>
                {workshop.usagesExtraLabel}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                <InlineTechText text={activeUsage.extras} />
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: AVANTAGES, LIMITES & BONNES PRATIQUES */}
      {section === 'balance' && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Principaux avantages
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-slate-200 list-disc pl-4">
                {workshop.advantages.map((adv) => (
                  <li key={adv.lead}>
                    <strong className="text-white">{adv.lead}</strong>{' '}
                    <InlineTechText text={adv.text} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Limites et points de vigilance
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-slate-200 list-disc pl-4">
                {workshop.limits.map((lim) => (
                  <li key={lim.lead}>
                    <strong className="text-white">{lim.lead}</strong>{' '}
                    <InlineTechText text={lim.text} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className={`rounded-xl border p-4 space-y-3 ${theme.detailPanel}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className={`text-xs font-semibold ${theme.accentText}`}>
                  Simulateur de bonnes pratiques
                </div>
                <p className={`text-xs ${theme.mutedText}`}>
                  Coche les bons réflexes à appliquer avec cette technologie :
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-300 tabular-nums">
                {habitScore} / {workshop.goodPractices.length} réflexes actifs
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {workshop.goodPractices.map((item) => {
                const checked = Boolean(checkedHabits[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleHabit(item.id)}
                    className={`flex items-start gap-2.5 rounded-lg border p-3 text-left text-xs leading-relaxed transition-colors cursor-pointer ${
                      checked
                        ? 'border-emerald-500/60 bg-emerald-950/35 text-white'
                        : theme.itemIdle
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${
                        checked
                          ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                          : 'border-white/25 bg-black/30 text-transparent'
                      }`}
                    >
                      ✓
                    </span>
                    <span>
                      <InlineTechText text={item.label} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
