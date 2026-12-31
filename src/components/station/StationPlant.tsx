interface StationPlantProps {
  variant: number;
  side: 'left' | 'right';
}

/**
 * Realistic botanical hydroponic planter SVGs for the orbital Space Station walls,
 * replacing flat emojis with layered foliage, venation, soil substrate, and grow-light pots.
 */
export function StationPlant({ variant, side }: StationPlantProps) {
  const species = variant % 4;
  const uid = `plant-${side}-${variant}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none h-[118px] w-[94px] drop-shadow-[0_10px_14px_rgba(0,0,0,0.72)]"
    >
      <svg viewBox="0 0 100 126" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id={`${uid}-pot`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="35%" stopColor="#94a3b8" />
            <stop offset="70%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <linearGradient id={`${uid}-leafA`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="55%" stopColor="#16a34a" />
            <stop offset="100%" stopColor="#14532d" />
          </linearGradient>
          <linearGradient id={`${uid}-leafB`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#14532d" />
            <stop offset="55%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#86efac" />
          </linearGradient>
          <radialGradient id={`${uid}-soil`} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#3f2a1d" />
            <stop offset="100%" stopColor="#1b110b" />
          </radialGradient>
        </defs>

        {/* Contact shadow on station deck */}
        <ellipse cx="50" cy="120" rx="28" ry="5" fill="rgba(0,0,0,0.55)" />

        {/* Hydroponic Planter Pot (brushed alloy + LED ring) */}
        <path
          d="M27 84 L73 84 L66 118 Q50 122 34 118 Z"
          fill={`url(#${uid}-pot)`}
          stroke="#0f172a"
          strokeWidth="1.2"
        />
        <rect x="24" y="79" width="52" height="7" rx="3" fill={`url(#${uid}-rim)`} stroke="#1e293b" strokeWidth="1" />
        {/* Thin cyan hydroponic status ring */}
        <line x1="28" y1="86.5" x2="72" y2="86.5" stroke="#38bdf8" strokeWidth="1.5" strokeOpacity="0.75" />
        {/* Moisture gauge plate on pot front */}
        <rect x="44" y="96" width="12" height="14" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="0.9" />
        <rect x="46.5" y="102" width="7" height="6" rx="1" fill="#10b981" />

        {/* Dark organic substrate */}
        <ellipse cx="50" cy="80" rx="22" ry="4" fill={`url(#${uid}-soil)`} />

        {/* Species 0: Tropical Broadleaf Fiddle/Monstera */}
        {species === 0 && (
          <g>
            <path d="M50 80 Q46 58 34 40" fill="none" stroke="#15803d" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M50 80 Q52 54 66 36" fill="none" stroke="#15803d" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M50 80 Q50 48 49 22" fill="none" stroke="#166534" strokeWidth="3" strokeLinecap="round" />

            {/* Left leaf */}
            <path
              d="M34 40 C20 34, 14 20, 26 14 C36 10, 44 26, 34 40 Z"
              fill={`url(#${uid}-leafA)`}
              stroke="#14532d"
              strokeWidth="0.9"
            />
            <path d="M33 38 Q27 25 26 16" fill="none" stroke="#86efac" strokeWidth="0.8" strokeOpacity="0.65" />

            {/* Right leaf */}
            <path
              d="M66 36 C82 32, 88 18, 74 12 C62 8, 56 24, 66 36 Z"
              fill={`url(#${uid}-leafB)`}
              stroke="#14532d"
              strokeWidth="0.9"
            />
            <path d="M66 34 Q72 22 73 14" fill="none" stroke="#bbf7d0" strokeWidth="0.8" strokeOpacity="0.6" />

            {/* Center tall leaf */}
            <path
              d="M49 24 C36 14, 38 -2, 50 -2 C62 -2, 62 14, 49 24 Z"
              fill={`url(#${uid}-leafB)`}
              stroke="#14532d"
              strokeWidth="0.9"
            />
            <path d="M49 23 L50 1" fill="none" stroke="#bbf7d0" strokeWidth="0.9" strokeOpacity="0.7" />

            {/* Lower accent leaves */}
            <path
              d="M46 60 C28 60, 20 48, 30 43 C40 39, 46 50, 46 60 Z"
              fill={`url(#${uid}-leafA)`}
              stroke="#14532d"
              strokeWidth="0.8"
            />
            <path
              d="M54 62 C72 62, 78 50, 68 45 C58 41, 53 52, 54 62 Z"
              fill={`url(#${uid}-leafA)`}
              stroke="#14532d"
              strokeWidth="0.8"
            />
          </g>
        )}

        {/* Species 1: Orbital Arch Palm */}
        {species === 1 && (
          <g>
            {/* Woody segmented trunk */}
            <path d="M48 81 Q49 56 50 32" fill="none" stroke="#6b4f35" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M46 72 L52 72 M47 62 L52 62 M47 52 L53 52 M48 42 L52 42" stroke="#3e2b1a" strokeWidth="1.1" />
            {[
              [-28, 12, -16],
              [28, 12, 16],
              [-24, -6, -8],
              [24, -6, 8],
              [0, -18, 0],
            ].map(([dx, dy, curve], idx) => (
              <g key={idx}>
                <path
                  d={`M50 32 Q${50 + dx * 0.6} ${32 + dy - 14} ${50 + dx} ${32 + dy}`}
                  fill="none"
                  stroke="#15803d"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d={`M50 32 Q${50 + dx * 0.55} ${32 + dy - 18} ${50 + dx} ${32 + dy} Q${50 + dx * 0.55 + curve * 0.2} ${32 + dy - 4} 50 32 Z`}
                  fill={idx % 2 === 0 ? `url(#${uid}-leafA)` : `url(#${uid}-leafB)`}
                  stroke="#14532d"
                  strokeWidth="0.7"
                />
              </g>
            ))}
          </g>
        )}

        {/* Species 2: Dense Botanical Fern */}
        {species === 2 && (
          <g>
            {[
              [-32, 34, -0.5],
              [-22, 18, -0.35],
              [-10, 8, -0.15],
              [10, 8, 0.15],
              [22, 18, 0.35],
              [32, 34, 0.5],
              [0, 4, 0],
            ].map(([tx, ty, rot], idx) => (
              <g key={idx}>
                <path
                  d={`M50 80 Q${50 + tx * 0.45} ${42 + ty * 0.4} ${50 + tx} ${ty}`}
                  fill="none"
                  stroke="#166534"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                {[0.32, 0.52, 0.72, 0.88].map((t, j) => {
                  const lx = 50 + tx * t;
                  const ly = 80 - (80 - ty) * t;
                  const w = (1 - t * 0.45) * 10;
                  return (
                    <g key={j} transform={`rotate(${rot * 35}, ${lx}, ${ly})`}>
                      <ellipse cx={lx - w * 0.55} cy={ly} rx={w * 0.65} ry="3" fill={`url(#${uid}-leafA)`} />
                      <ellipse cx={lx + w * 0.55} cy={ly} rx={w * 0.65} ry="3" fill={`url(#${uid}-leafB)`} />
                    </g>
                  );
                })}
              </g>
            ))}
          </g>
        )}

        {/* Species 3: Architectural Agave / Desert Succulent */}
        {species === 3 && (
          <g>
            {[
              [-26, 46],
              [26, 46],
              [-18, 28],
              [18, 28],
              [-9, 18],
              [9, 18],
              [0, 12],
            ].map(([tx, ty], idx) => (
              <path
                key={idx}
                d={`M50 81 Q${50 + tx * 0.35} ${(81 + ty) * 0.5} ${50 + tx} ${ty} Q${50 + tx * 0.65} ${(81 + ty) * 0.52 + 6} 50 81 Z`}
                fill={idx % 2 === 0 ? `url(#${uid}-leafA)` : `url(#${uid}-leafB)`}
                stroke="#14532d"
                strokeWidth="1"
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
