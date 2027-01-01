interface RealisticRocketSvgProps {
  variant?: 'orbital' | 'lunar';
  className?: string;
}

export function RealisticRocketSvg({ variant = 'orbital', className = 'w-12 h-16' }: RealisticRocketSvgProps) {
  return (
    <svg viewBox="0 0 80 110" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`rk-body-${variant}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="35%" stopColor="#f8fafc" />
          <stop offset="70%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={`rk-dark-${variant}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="50%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={`rk-flame-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
        </linearGradient>
      </defs>

      {variant === 'orbital' && (
        /* Launch umbilical gantry tower */
        <g stroke="#64748b" strokeWidth="1.2" fill="none" opacity="0.85">
          <line x1="12" y1="18" x2="12" y2="96" strokeWidth="2.2" />
          <line x1="20" y1="18" x2="20" y2="96" strokeWidth="2.2" />
          <path d="M12,26 L20,34 M20,26 L12,34 M12,42 L20,50 M20,42 L12,50 M12,58 L20,66 M20,58 L12,66 M12,74 L20,82 M20,74 L12,82" />
          <line x1="20" y1="32" x2="34" y2="32" stroke="#94a3b8" strokeWidth="1.8" />
          <line x1="20" y1="56" x2="34" y2="56" stroke="#94a3b8" strokeWidth="1.8" />
        </g>
      )}

      {/* Side boosters (orbital) or landing struts (lunar) */}
      {variant === 'orbital' ? (
        <g>
          <path d="M27,48 L33,44 L33,86 L27,86 Z" fill={`url(#rk-body-${variant})`} stroke="#1e293b" strokeWidth="0.9" />
          <path d="M27,48 Q30,40 33,44 Z" fill="#e2e8f0" stroke="#1e293b" strokeWidth="0.8" />
          <path d="M47,44 L53,48 L53,86 L47,86 Z" fill={`url(#rk-body-${variant})`} stroke="#1e293b" strokeWidth="0.9" />
          <path d="M47,44 Q50,40 53,48 Z" fill="#e2e8f0" stroke="#1e293b" strokeWidth="0.8" />
          <polygon points="27,86 33,86 32,91 28,91" fill="#1e293b" />
          <polygon points="47,86 53,86 52,91 48,91" fill="#1e293b" />
        </g>
      ) : (
        <g stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round">
          <line x1="33" y1="78" x2="21" y2="96" />
          <line x1="47" y1="78" x2="59" y2="96" />
          <rect x="17" y="95" width="8" height="2.5" rx="1" fill="#eab308" stroke="none" />
          <rect x="55" y="95" width="8" height="2.5" rx="1" fill="#eab308" stroke="none" />
        </g>
      )}

      {/* Main fuselage & aerodynamic fairing */}
      <path
        d="M33,26 Q33,12 40,6 Q47,12 47,26 L48,84 L32,84 Z"
        fill={`url(#rk-body-${variant})`}
        stroke="#0f172a"
        strokeWidth="1.1"
      />
      {/* Interstage thermal stripe */}
      <rect x="32.5" y="42" width="15" height="5" fill={`url(#rk-dark-${variant})`} />
      {/* Agency accent band */}
      <rect x="33" y="25" width="14" height="2.5" fill="#0284c7" />
      <rect x="32.5" y="64" width="15" height="3" fill="#dc2626" />
      {/* Crew window / sensor port */}
      <circle cx="40" cy="34" r="2.6" fill="#0ea5e9" stroke="#1e293b" strokeWidth="1" />
      <circle cx="39.3" cy="33.3" r="0.8" fill="#ffffff" />

      {/* Main gimballed engine bell */}
      <polygon points="35,84 45,84 47,92 33,92" fill={`url(#rk-dark-${variant})`} stroke="#0f172a" strokeWidth="0.9" />

      {/* Subtle idle thruster glow */}
      <path d="M36,92 Q40,106 44,92 Z" fill={`url(#rk-flame-${variant})`} />

      {/* Launch pad base */}
      <rect x="8" y="96" width="64" height="5" rx="1.5" fill="#334155" stroke="#0f172a" strokeWidth="1" />
    </svg>
  );
}

export function RealisticStationSilhouette({ className = 'w-24 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 80" className={className} aria-hidden="true">
      {/* Solar array wings */}
      <g fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1">
        <rect x="6" y="14" width="38" height="16" rx="1" />
        <rect x="6" y="50" width="38" height="16" rx="1" />
        <rect x="96" y="14" width="38" height="16" rx="1" />
        <rect x="96" y="50" width="38" height="16" rx="1" />
      </g>
      {/* Solar cell grid lines */}
      <g stroke="#60a5fa" strokeWidth="0.6" opacity="0.65">
        <line x1="18" y1="14" x2="18" y2="30" />
        <line x1="30" y1="14" x2="30" y2="30" />
        <line x1="18" y1="50" x2="18" y2="66" />
        <line x1="30" y1="50" x2="30" y2="66" />
        <line x1="110" y1="14" x2="110" y2="30" />
        <line x1="122" y1="14" x2="122" y2="30" />
        <line x1="110" y1="50" x2="110" y2="66" />
        <line x1="122" y1="50" x2="122" y2="66" />
      </g>
      {/* Main truss beam */}
      <rect x="42" y="38" width="56" height="4" fill="#cbd5e1" stroke="#334155" strokeWidth="0.8" />
      <line x1="25" y1="30" x2="25" y2="50" stroke="#94a3b8" strokeWidth="2" />
      <line x1="115" y1="30" x2="115" y2="50" stroke="#94a3b8" strokeWidth="2" />
      {/* Pressurized habitat modules */}
      <rect x="54" y="32" width="32" height="16" rx="5" fill="#e2e8f0" stroke="#1e293b" strokeWidth="1.2" />
      <rect x="64" y="22" width="12" height="36" rx="4" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.2" />
      {/* Docking cupola beacon */}
      <circle cx="70" cy="40" r="4" fill="#38bdf8" stroke="#0f172a" strokeWidth="1" />
    </svg>
  );
}
