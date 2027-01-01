import React, { useEffect, useState } from 'react';
import { useQuest } from '../../context/QuestContext';
import { ExplorerAvatar } from '../common/ExplorerAvatar';

const Mountain = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <g>
    <polygon
      points={`${x - 10 * k},${y} ${x},${y - 14 * k} ${x + 10 * k},${y}`}
      fill="#6b5d4d"
    />
    <polygon
      points={`${x},${y - 14 * k} ${x + 10 * k},${y} ${x + 1.5 * k},${y}`}
      fill="#4b4034"
    />
    <polygon
      points={`${x - 3.6 * k},${y - 9 * k} ${x},${y - 14 * k} ${x + 3.6 * k},${y - 9 * k} ${x + 0.8 * k},${y - 7.5 * k} ${x - 1.5 * k},${y - 8.2 * k}`}
      fill="#f8fafc"
    />
  </g>
);

const StarField = ({ count, color = '#fff', maxY = 240 }: { count: number; color?: string; maxY?: number }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <circle
        key={i}
        className="anim-twinkle"
        cx={(i * 197) % 1000}
        cy={(i * 59) % maxY}
        r={1 + (i % 3) * 0.5}
        fill={color}
        style={{ animationDelay: `${(i % 5) * 0.4}s` }}
      />
    ))}
  </>
);

export function EarthScene() {
  return (
    <>
      <svg
        viewBox="0 0 1000 500"
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label="Carte réaliste de la Terre avec Archipel Visio et Cité Téléphonie"
      >
        <defs>
          {/* Deep oceanic bathymetry */}
          <radialGradient id="ocean-depth" cx="48%" cy="46%" r="65%">
            <stop offset="0%" stopColor="#14537a" />
            <stop offset="55%" stopColor="#0d3b5c" />
            <stop offset="100%" stopColor="#07223a" />
          </radialGradient>
          <radialGradient id="pacific-shoal" cx="14%" cy="59%" r="16%">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.45" />
            <stop offset="45%" stopColor="#0ea5e9" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="atlantic-shelf" cx="34%" cy="38%" r="22%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="land-temperate" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#467346" />
            <stop offset="55%" stopColor="#3c6b3d" />
            <stop offset="100%" stopColor="#2d5432" />
          </linearGradient>
          <linearGradient id="desert-sand" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#dfc07c" />
            <stop offset="100%" stopColor="#b88e4d" />
          </linearGradient>
          <linearGradient id="ice-cap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <filter id="coast-glow" x="-5%" y="-5%" width="110%" height="110%">
            <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#38bdf8" floodOpacity="0.42" />
          </filter>
        </defs>

        {/* Ocean layers & bathymetry ridges */}
        <rect width="1000" height="500" fill="url(#ocean-depth)" />
        <rect width="1000" height="500" fill="url(#pacific-shoal)" />
        <rect width="1000" height="500" fill="url(#atlantic-shelf)" />

        {/* Subtle bathymetric contour arcs */}
        <path
          d="M200 170 Q360 220 390 390 M640 240 Q720 310 740 430 M40 120 Q120 260 95 410"
          fill="none"
          stroke="#38bdf8"
          strokeOpacity="0.1"
          strokeWidth="18"
          strokeLinecap="round"
        />

        {/* Cartographic Graticule */}
        <g stroke="#bae6fd" strokeOpacity="0.14" strokeWidth="0.8" fill="none">
          <path d="M0 83H1000M0 166H1000M0 334H1000M0 417H1000" />
          <path d="M125 0V500M250 0V500M375 0V500M500 0V500M625 0V500M750 0V500M875 0V500" />
          <line x1="0" y1="250" x2="1000" y2="250" stroke="#7dd3fc" strokeOpacity="0.28" strokeDasharray="5 5" />
        </g>

        {/* Continents with realistic coastlines & continental shelf halo */}
        <g filter="url(#coast-glow)" stroke="#1f3b26" strokeWidth="1.2" strokeLinejoin="round">
          {/* North & Central America */}
          <path
            d="M84,78 L128,58 L184,48 L244,44 L276,62 L262,84 L298,88 L314,104 L294,126 L282,150 L262,172 L248,176 L236,192 L248,210 L264,224 L250,232 L228,216 L210,192 L192,166 L170,136 L146,112 L116,96 L88,92 Z"
            fill="url(#land-temperate)"
          />
          {/* Greenland */}
          <path d="M332,34 L412,24 L434,48 L398,74 L352,78 L328,58 Z" fill="url(#ice-cap)" stroke="#94a3b8" />
          {/* South America */}
          <path
            d="M266,228 L314,220 L356,238 L394,266 L382,306 L354,344 L326,386 L310,418 L294,412 L292,366 L282,318 L268,268 Z"
            fill="url(#land-temperate)"
          />
          {/* Europe & UK & Scandinavia */}
          <path
            d="M466,144 L484,126 L508,116 L516,88 L544,62 L572,66 L576,94 L556,110 L562,136 L538,144 L512,146 L488,150 Z"
            fill="url(#land-temperate)"
          />
          <path d="M468,108 L482,92 L488,114 L472,118 Z" fill="url(#land-temperate)" />
          {/* Africa */}
          <path
            d="M454,186 L478,154 L536,150 L586,162 L606,194 L636,214 L616,256 L608,298 L586,336 L556,362 L536,336 L528,284 L518,244 L482,238 L456,214 Z"
            fill="url(#land-temperate)"
          />
          {/* Madagascar */}
          <path d="M618,302 L630,294 L626,332 L614,334 Z" fill="url(#land-temperate)" />
          {/* Asia */}
          <path
            d="M562,136 L584,96 L628,58 L718,48 L818,44 L918,52 L968,72 L932,96 L894,110 L868,144 L844,168 L812,196 L792,226 L776,252 L754,228 L734,202 L714,228 L692,202 L662,188 L646,204 L612,206 L594,174 L568,156 Z"
            fill="url(#land-temperate)"
          />
          {/* Japan & Maritime SE Asia */}
          <path d="M876,124 L892,112 L886,144 L870,148 Z" fill="url(#land-temperate)" />
          <path d="M776,262 L808,266 L818,278 L784,278 Z" fill="url(#land-temperate)" />
          {/* Australia & New Zealand */}
          <path
            d="M808,318 L852,292 L898,288 L924,322 L908,360 L870,356 L822,348 Z"
            fill="url(#land-temperate)"
          />
          <path d="M944,368 L958,358 L954,382 L940,384 Z" fill="url(#land-temperate)" />
        </g>

        {/* Biomes: Deserts & Rainforests */}
        <path
          d="M468,166 L576,158 L596,192 L572,216 L502,214 L466,192 Z"
          fill="url(#desert-sand)"
          opacity="0.88"
        />
        <path d="M598,168 L646,174 L636,204 L604,202 Z" fill="url(#desert-sand)" opacity="0.85" />
        <ellipse cx="868" cy="328" rx="34" ry="18" fill="url(#desert-sand)" opacity="0.82" />
        {/* Amazon & Congo rainforests */}
        <ellipse cx="322" cy="264" rx="36" ry="26" fill="#235c2d" opacity="0.85" />
        <ellipse cx="556" cy="258" rx="26" ry="22" fill="#235c2d" opacity="0.78" />
        {/* Boreal forests */}
        <ellipse cx="204" cy="84" rx="54" ry="15" fill="#275332" opacity="0.72" />
        <ellipse cx="722" cy="82" rx="108" ry="18" fill="#275332" opacity="0.68" />

        {/* Polar Ice Caps */}
        <path d="M0,0 L1000,0 L1000,18 Q760,26 500,16 Q240,26 0,18 Z" fill="url(#ice-cap)" opacity="0.92" />
        <path d="M0,500 L1000,500 L1000,480 Q740,472 500,482 Q240,472 0,480 Z" fill="url(#ice-cap)" opacity="0.94" />

        {/* Mountain Ranges (Rockies, Andes, Alps, Himalayas) */}
        {[
          [168, 108, 1],
          [184, 122, 1.15],
          [198, 138, 1.05],
          [294, 286, 1.1],
          [302, 318, 1.15],
          [306, 352, 1.05],
          [510, 124, 0.85],
          [524, 127, 0.8],
          [724, 168, 1.35],
          [744, 172, 1.3],
          [764, 176, 1.1],
        ].map(([x, y, k], i) => (
          <Mountain key={i} x={x} y={y} k={k} />
        ))}

        {/* Realistic Coral Archipelago Atolls (Archipel Visio portal in Pacific) */}
        <g transform="translate(135, 295)">
          <circle cx="-18" cy="4" r="24" fill="#2dd4bf" fillOpacity="0.22" />
          <circle cx="16" cy="-6" r="19" fill="#2dd4bf" fillOpacity="0.18" />
          <path d="M-28,6 Q-18,-6 -4,4 Q-14,14 -28,6 Z" fill="#e6cfa0" stroke="#9b8352" strokeWidth="0.9" />
          <path d="M-24,4 Q-18,-2 -10,4 Z" fill="#2e6f40" />
          <path d="M6,-8 Q18,-16 28,-4 Q18,4 6,-8 Z" fill="#e6cfa0" stroke="#9b8352" strokeWidth="0.9" />
          <path d="M10,-7 Q18,-12 24,-5 Z" fill="#2e6f40" />
          <circle cx="2" cy="14" r="5" fill="#e6cfa0" stroke="#9b8352" strokeWidth="0.8" />
        </g>

        {/* Realistic Manhattan Skyline Silhouette (New York / Cité Téléphonie) */}
        <g transform="translate(262, 134)">
          <rect x="-4" y="24" width="48" height="4" rx="1" fill="#1e293b" />
          <rect x="0" y="10" width="7" height="15" fill="#475569" stroke="#0f172a" strokeWidth="0.8" />
          <rect x="8" y="4" width="8" height="21" fill="#64748b" stroke="#0f172a" strokeWidth="0.8" />
          <line x1="12" y1="-2" x2="12" y2="4" stroke="#94a3b8" strokeWidth="1" />
          <rect x="17" y="-1" width="9" height="26" fill="#7c8ea6" stroke="#0f172a" strokeWidth="0.8" />
          <line x1="21.5" y1="-9" x2="21.5" y2="-1" stroke="#38bdf8" strokeWidth="1.2" />
          <rect x="27" y="7" width="8" height="18" fill="#475569" stroke="#0f172a" strokeWidth="0.8" />
          <rect x="36" y="12" width="6" height="13" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
          <g fill="#fde68a" opacity="0.85">
            <rect x="10" y="7" width="2" height="2" />
            <rect x="13" y="11" width="2" height="2" />
            <rect x="19" y="4" width="2" height="2" />
            <rect x="22" y="9" width="2" height="2" />
            <rect x="19" y="14" width="2" height="2" />
            <rect x="29" y="11" width="2" height="2" />
          </g>
        </g>

        {/* Subsea & Transatlantic Fiber Telecom Routes */}
        <path
          d="M135 295 Q205 220 285 158"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeDasharray="6 6"
          strokeOpacity="0.65"
        />
        <path
          d="M285 158 Q460 72 675 130"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2"
          strokeDasharray="6 6"
          strokeOpacity="0.55"
        />

        {/* Compass Rose */}
        <g transform="translate(948, 438)" opacity="0.65">
          <circle r="20" fill="rgba(15,23,42,0.55)" stroke="#7dd3fc" strokeWidth="1" />
          <polygon points="0,-16 4,0 0,16 -4,0" fill="#7dd3fc" />
          <polygon points="-16,0 0,-4 16,0 0,4" fill="#cbd5e1" />
          <text y="-22" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontWeight="700">
            N
          </text>
        </g>
      </svg>

      {/* Subtle atmospheric cloud wisps */}
      {[
        { top: 14, dur: 92, delay: -15, w: 120 },
        { top: 36, dur: 115, delay: -58, w: 150 },
        { top: 70, dur: 105, delay: -32, w: 130 },
      ].map((cl, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="anim-sail pointer-events-none absolute h-5 rounded-full bg-white/15 blur-md"
          style={{
            top: `${cl.top}%`,
            width: `${cl.w}px`,
            animationDuration: `${cl.dur}s`,
            animationDelay: `${cl.delay}s`,
          }}
        />
      ))}
    </>
  );
}

export function MoonScene() {
  return (
    <svg viewBox="0 0 1000 500" className="absolute inset-0 h-full w-full" role="img" aria-label="Carte de la Lune">
      <StarField count={55} maxY={290} />
      <polygon
        points="0,310 130,292 290,325 470,300 650,330 820,295 1000,320 1000,500 0,500"
        fill="#a4a9bd"
        stroke="#6f748a"
        strokeWidth="2"
      />
      <g fill="#8b90a6" stroke="#6f748a">
        <ellipse cx="150" cy="420" rx="60" ry="14" />
        <ellipse cx="520" cy="440" rx="80" ry="16" />
        <ellipse cx="860" cy="410" rx="55" ry="12" />
        <ellipse cx="330" cy="470" rx="40" ry="9" />
      </g>
      <text x="55" y="72" fontSize="50" textAnchor="middle">🌍</text>
      <text x="930" y="330" fontSize="26" textAnchor="middle">🚩</text>
      <text x="700" y="100" fontSize="30" textAnchor="middle">🛸</text>
      <text x="420" y="60" fontSize="22" textAnchor="middle">🌠</text>
      <text x="330" y="150" fontSize="24" textAnchor="middle">🛰️</text>
      <g fill="#fff" opacity="0.45" fontSize="28" fontWeight="800">
        <text x="640" y="198">🔌 LAN</text>
        <text x="640" y="318">📶 Wi-Fi</text>
        <text x="640" y="438">🌐 WAN</text>
      </g>
    </svg>
  );
}

export function AlienSvg({ mean }: { mean: boolean }) {
  return (
    <svg viewBox="0 0 120 140" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="alien-stone" cx="42%" cy="38%" r="65%">
          <stop offset="0%" stopColor={mean ? '#5f6b61' : '#738074'} />
          <stop offset="70%" stopColor={mean ? '#3d473f' : '#4a544c'} />
          <stop offset="100%" stopColor="#262c28" />
        </radialGradient>
      </defs>
      <ellipse
        cx="60"
        cy="62"
        rx="46"
        ry="54"
        fill="url(#alien-stone)"
        stroke="#1e2420"
        strokeWidth="2.5"
      />
      {mean ? (
        <>
          <path d="M22 48 L52 68 L30 78 Z M98 48 L68 68 L90 78 Z" fill="#0d110f" />
          <path d="M18 40 L54 60 M102 40 L66 60" stroke="#18201b" strokeWidth="5" strokeLinecap="round" />
          <circle cx="42" cy="70" r="3" fill="#b45309" opacity="0.85" />
          <circle cx="78" cy="70" r="3" fill="#b45309" opacity="0.85" />
          <path d="M36 98 Q60 116 84 98" fill="none" stroke="#141917" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path
            d="M22 54 Q34 44 52 66 Q34 80 22 54Z M98 54 Q86 44 68 66 Q86 80 98 54Z"
            fill="#101513"
          />
          <circle cx="38" cy="59" r="2.2" fill="#94a3b8" opacity="0.65" />
          <circle cx="82" cy="59" r="2.2" fill="#94a3b8" opacity="0.65" />
          <path d="M46 98 Q60 104 74 98" fill="none" stroke="#252e28" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function MarsScene() {
  const { quip } = useQuest();
  const [skierPhase, setSkierPhase] = useState<'r1' | 'r2' | 'mad' | 'bye' | 'gone'>('r1');
  const [phraseIdx, setPhraseIdx] = useState(0);

  const phrases = [
    'GRRR !!!',
    '@#%&*!!!',
    'Encore raté, saleté de montagne !',
    'Je vais me plaindre au club de ski !',
    '$%#@ de neige martienne !',
  ];

  useEffect(() => {
    const timers: number[] = [
      window.setTimeout(() => setSkierPhase('r2'), 7000),
      window.setTimeout(() => {
        setSkierPhase('mad');
        quip('Ce skieur est furieux !');
      }, 14000),
      window.setTimeout(() => setPhraseIdx(1), 16500),
      window.setTimeout(() => setPhraseIdx(2), 19000),
      window.setTimeout(() => setPhraseIdx(3), 21500),
      window.setTimeout(() => setPhraseIdx(4), 23000),
      window.setTimeout(() => setSkierPhase('bye'), 24000),
      window.setTimeout(() => setSkierPhase('gone'), 25400),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [quip]);

  return (
    <>
      <svg viewBox="0 0 1000 500" className="absolute inset-0 h-full w-full" role="img" aria-label="Carte de Mars">
        <StarField count={30} maxY={170} />
        <polygon
          points="0,310 140,285 300,320 480,295 650,325 830,290 1000,315 1000,500 0,500"
          fill="#b4491a"
          stroke="#7a2e0c"
          strokeWidth="2"
        />
        <polygon points="560,300 660,160 760,300" fill="#9a3a12" stroke="#6b2509" strokeWidth="3" />
        <polygon points="630,200 660,160 690,200 665,210" fill="#e8a37a" />
        <g fill="#8f3a14" stroke="#6b2509">
          <ellipse cx="170" cy="420" rx="62" ry="14" />
          <ellipse cx="480" cy="445" rx="85" ry="16" />
          <ellipse cx="880" cy="410" rx="55" ry="12" />
        </g>
        <circle cx="140" cy="70" r="16" fill="#ddd" />
        <circle cx="220" cy="40" r="9" fill="#bbb" />
        <text x="860" y="90" fontSize="28" textAnchor="middle">🛰️</text>
        {/* Google Workspace & Microsoft Teams routes */}
        <path
          fill="none"
          stroke="#fde68a"
          strokeWidth="2.5"
          strokeDasharray="8 6"
          strokeOpacity="0.85"
          d="M140,180 L380,120 L860,120 M140,180 L620,190"
        />
        <path
          fill="none"
          stroke="#c4b5fd"
          strokeWidth="2.5"
          strokeDasharray="8 6"
          strokeOpacity="0.85"
          d="M140,360 L380,290 L860,300 M140,360 L660,360"
        />
      </svg>

      {skierPhase !== 'gone' && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 ${
            skierPhase === 'r1'
              ? 'skier-r1'
              : skierPhase === 'r2'
              ? 'skier-r2'
              : skierPhase === 'mad'
              ? 'left-[77.6%] top-[61%] opacity-100'
              : 'left-[77.6%] top-[61%] opacity-0 transition-opacity duration-1000'
          }`}
        >
          {skierPhase === 'mad' || skierPhase === 'bye' ? (
            <div className="relative">
              <div className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-xl border-2 border-black bg-white px-2.5 py-1 text-xs font-extrabold text-black">
                {phrases[phraseIdx]}
              </div>
              <span className="anim-bob absolute -right-3 -top-2 text-lg">💢</span>
              <svg className="skier-tantrum h-11 w-11" viewBox="0 0 42 46">
                <path d="M3 43 H39" stroke="#ffd84a" strokeWidth="3" strokeLinecap="round" />
                <path d="M17 42 V30 M25 42 V30" stroke="#2b6cff" strokeWidth="4.5" strokeLinecap="round" />
                <rect x="14" y="17" width="14" height="15" rx="3" fill="#e53935" />
                <path d="M14 20 L6 9 M28 20 L36 9" stroke="#e53935" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="6" cy="8" r="3.2" fill="#f2c9a0" />
                <circle cx="36" cy="8" r="3.2" fill="#f2c9a0" />
                <circle cx="21" cy="10" r="7.5" fill="#ff5a4a" />
                <path d="M13.5 9 A7.5 7.5 0 0 1 28.5 9 Z" fill="#222" />
                <path d="M14.5 8 L20 11.5 M27.5 8 L22 11.5" stroke="#111" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="18" cy="12.5" r="1.2" fill="#111" />
                <circle cx="24" cy="12.5" r="1.2" fill="#111" />
                <ellipse cx="21" cy="17" rx="3.6" ry="2.7" fill="#4a0000" />
                <path d="M18.4 15.8 H23.6" stroke="#fff" strokeWidth="1.3" />
              </svg>
            </div>
          ) : (
            <svg className="h-6 w-8" viewBox="0 0 42 30">
              <path d="M3 27 L38 21" stroke="#ffd84a" strokeWidth="3" strokeLinecap="round" />
              <path d="M18 24 L16 17 L22 12" stroke="#2b6cff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M22 12 L29 8" stroke="#e53935" strokeWidth="4.6" strokeLinecap="round" />
              <circle cx="32" cy="6" r="3.2" fill="#f2c9a0" />
              <path d="M29.2 5 A3.4 3.4 0 0 1 35 4.6 Z" fill="#222" />
              <path d="M27 10 L34 15 L39 21" stroke="#ddd" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            </svg>
          )}
        </div>
      )}
    </>
  );
}

export function SaturnScene() {
  const ringRef = useRefPlaceholder();
  useEffect(() => {
    let rafId = 0;
    let state: 'toV' | 'hold' | 'back' | 'rest' = 'toV';
    let ang = 0;
    const tgt = 90;
    let last = performance.now();
    let holdStart = last;
    let restT = 0;

    const tick = (now: number) => {
      if (!ringRef.current) return;
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (state === 'toV') {
        ang += (tgt - ang) * Math.min(1, d * 2.2) + d * 20;
        if (ang >= tgt - 0.8) {
          ang = tgt;
          state = 'hold';
          holdStart = now;
        }
      } else if (state === 'hold') {
        if (now - holdStart > 5000) state = 'back';
      } else if (state === 'back') {
        ang += (0 - ang) * Math.min(1, d * 3);
        if (Math.abs(ang) < 0.8) {
          ang = 0;
          state = 'rest';
          restT = 0;
        }
      } else {
        restT += d;
        ang = 7 * Math.sin(restT * 0.8);
      }
      ringRef.current.setAttribute('transform', `rotate(${ang} 500 95)`);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [ringRef]);

  return (
    <svg viewBox="0 0 1000 500" className="absolute inset-0 h-full w-full" role="img" aria-label="Carte de Saturne">
      <g ref={ringRef}>
        <ellipse cx="500" cy="95" rx="340" ry="44" fill="none" stroke="#a9742a" strokeWidth="10" />
        <ellipse cx="500" cy="95" rx="300" ry="36" fill="none" stroke="#e9c987" strokeWidth="6" />
        <path id="saturn-ring-path" d="M180 95 a320 40 0 1 1 640 0 a320 40 0 1 1 -640 0" fill="none" />
        <text fontSize="12" fill="#4a2e08" opacity=".6" fontWeight="600">
          <textPath href="#saturn-ring-path" textLength="1300" lengthAdjust="spacing">
            <animate attributeName="startOffset" from="0" to="-185.7" dur="30s" repeatCount="indefinite" />
            {'les certificats ce n’est pas cool  ✦  '.repeat(7)}
          </textPath>
        </text>
      </g>
      <circle cx="500" cy="95" r="95" fill="#e8c987" stroke="#a9742a" strokeWidth="3" />
      <path d="M410 70 Q500 55 590 70 M405 100 Q500 118 595 100 M415 130 Q500 140 585 130" stroke="#c99a4a" strokeWidth="9" fill="none" />
      <path d="M0 255 Q250 235 500 260 T1000 250 L1000 500 L0 500Z" fill="#b9792a" />
      <path d="M0 330 Q250 310 500 335 T1000 325" stroke="#f0c36a" strokeWidth="12" fill="none" />
      <path d="M0 400 Q250 380 500 405 T1000 395" stroke="#d9a441" strokeWidth="14" fill="none" />
      <text x="150" y="300" fontSize="50" textAnchor="middle">☁️</text>
      <text x="780" y="350" fontSize="60" textAnchor="middle">☁️</text>
      <text x="880" y="170" fontSize="30" textAnchor="middle">🛰️</text>
      <text x="120" y="70" fontSize="24" textAnchor="middle">🌟</text>
      <text x="930" y="440" fontSize="34" textAnchor="middle">🔐</text>
      <polyline fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="9 7" points="200,340 500,200 800,340" />
    </svg>
  );
}

function useRefPlaceholder() {
  return React.useRef<SVGGElement | null>(null);
}

export function PlutoScene() {
  return (
    <svg viewBox="0 0 1000 500" className="absolute inset-0 h-full w-full" role="img" aria-label="Carte de Pluton">
      <StarField count={45} />
      {/* Charon in distant sky */}
      <circle cx="190" cy="82" r="54" fill="#9a9aa6" stroke="#6b6b78" strokeWidth="2.5" />
      <circle cx="170" cy="70" r="10" fill="#7b7b88" />
      <circle cx="208" cy="96" r="7" fill="#7b7b88" />
      <circle cx="890" cy="54" r="5" fill="#fff6c8" />
      {/* Pluto nitrogen ice plains & distant ridges */}
      <polygon points="0,245 1000,245 1000,500 0,500" fill="#bfa396" />
      <polygon points="0,245 130,175 260,245 380,195 510,245 670,185 810,245 930,180 1000,235 1000,270 0,270" fill="#9a7f74" stroke="#6d564d" strokeWidth="2" />
      {/* Sputnik Planitia heart */}
      <path d="M485 335 C440 290 395 360 485 430 C575 360 530 290 485 335 Z" fill="#efe0d8" stroke="#d9c4ba" strokeWidth="3" />
      {/* Subtle surface craters */}
      <g fill="#a4887c" stroke="#7d645a" strokeWidth="1.5" opacity="0.75">
        <ellipse cx="180" cy="400" rx="52" ry="12" />
        <ellipse cx="810" cy="410" rx="58" ry="13" />
        <ellipse cx="640" cy="295" rx="34" ry="8" />
      </g>
      <text x="315" y="64" fontSize="24" textAnchor="middle">🛰️</text>
      <text x="625" y="48" fontSize="20" textAnchor="middle">🌟</text>
    </svg>
  );
}

export function EuropaScene({
  crackWidth,
  crackDuration,
}: {
  crackWidth: number;
  crackDuration: number;
}) {
  return (
    <svg viewBox="0 0 1000 500" className="absolute inset-0 h-full w-full" role="img" aria-label="Carte d’Europe">
      <StarField count={40} />
      <polygon points="0,260 1000,260 1000,500 0,500" fill="#eaf4ff" />
      <polygon points="80,260 170,150 260,260" fill="#cfe6ff" stroke="#7fb0e0" strokeWidth="2" />
      <polygon points="430,260 520,170 610,260" fill="#cfe6ff" stroke="#7fb0e0" strokeWidth="2" />
      <polygon points="700,260 780,180 860,260" fill="#cfe6ff" stroke="#7fb0e0" strokeWidth="2" />
      <g
        style={{
          stroke: '#02060f',
          strokeWidth: crackWidth,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          fill: 'none',
          transition: `stroke-width ${crackDuration}s ease-in-out`,
        }}
      >
        <path d="M0 360 L180 340 L340 385 L520 350 L700 395 L1000 370" />
        <path d="M150 500 L230 420 L210 360 L260 300 L240 262" />
        <path d="M760 500 L700 430 L740 380 L690 320" />
        <path d="M480 500 L520 430 L500 390" />
      </g>
      <text x="150" y="420" fontSize="26" textAnchor="middle">🐧</text>
      <text x="300" y="60" fontSize="26" textAnchor="middle">🛰️</text>
      <polyline fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="9 7" points="120,360 300,220 480,360 660,220 840,360 880,150" />
    </svg>
  );
}

export function ForbiddenWorldScene() {
  return (
    <svg
      viewBox="0 0 1000 500"
      className="absolute inset-0 h-full w-full"
      role="img"
      aria-label="Monde du Chaos inspiré de Sauron et du Mordor"
    >
      <defs>
        <linearGradient id="mordor-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#080308" />
          <stop offset="38%" stopColor="#1e060b" />
          <stop offset="72%" stopColor="#4c0d09" />
          <stop offset="100%" stopColor="#8c1d0b" />
        </linearGradient>
        <radialGradient id="mount-doom-glow" cx="27%" cy="52%" r="36%">
          <stop offset="0%" stopColor="#ff6b1a" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#b91c1c" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sauron-eye-aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="1" />
          <stop offset="35%" stopColor="#f97316" stopOpacity="0.9" />
          <stop offset="75%" stopColor="#dc2626" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="searchlight" x1="0.85" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fb923c" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="lava-flow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="45%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
        <linearGradient id="ash-cloud" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b080d" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#261015" stopOpacity="0.25" />
        </linearGradient>
      </defs>

      {/* Stormy volcanic sky */}
      <rect width="1000" height="500" fill="url(#mordor-sky)" />
      <rect width="1000" height="500" fill="url(#mount-doom-glow)" />

      {/* Ash storm clouds & distant lightning glow */}
      <path d="M0,38 Q140,12 280,55 Q420,18 590,62 Q730,25 890,52 L1000,40 L1000,0 L0,0 Z" fill="url(#ash-cloud)" />
      <ellipse cx="260" cy="115" rx="220" ry="42" fill="#1b090e" opacity="0.65" />
      <ellipse cx="640" cy="95" rx="180" ry="32" fill="#18080c" opacity="0.55" />

      {/* Distant jagged Ephel Duath mountain range */}
      <polygon
        points="0,335 75,260 140,300 220,235 280,295 360,245 430,305 520,260 610,310 720,255 830,295 925,245 1000,315 1000,500 0,500"
        fill="#16090e"
        stroke="#3b1216"
        strokeWidth="2"
      />

      {/* Mount Doom (Orodruin) erupting on left-center */}
      <g>
        {/* Smoke plume */}
        <path d="M225,205 Q195,140 245,88 Q285,52 340,70 Q310,135 295,205 Z" fill="#1f0b10" opacity="0.82" />
        <ellipse cx="260" cy="195" rx="58" ry="22" fill="#ea580c" opacity="0.38" />
        {/* Volcano cone */}
        <polygon points="85,365 225,200 295,200 445,375" fill="#1c0b0e" stroke="#451513" strokeWidth="2.5" />
        {/* Magma fissures down Mount Doom */}
        <path d="M242,202 L230,255 L205,295 L180,355" fill="none" stroke="url(#lava-flow)" strokeWidth="5" strokeLinecap="round" />
        <path d="M275,202 L292,250 L328,305 L350,362" fill="none" stroke="url(#lava-flow)" strokeWidth="4" strokeLinecap="round" />
        <path d="M225,200 L260,210 L295,200 L268,195 Z" fill="#fde047" />
      </g>

      {/* Barad-dûr (Sauron's Dark Fortress) & The Fiery Eye */}
      <g>
        {/* Sweeping Eye searchlight */}
        <polygon points="642,118 280,390 480,435" fill="url(#searchlight)" />
        {/* Dark Iron Tower */}
        <polygon
          points="595,380 615,215 628,155 620,104 633,138 652,138 665,104 657,155 670,215 692,380"
          fill="#0a060a"
          stroke="#3b181f"
          strokeWidth="2"
        />
        {/* Buttresses & glowing forge windows */}
        <polygon points="565,390 600,275 612,390" fill="#110910" stroke="#2d1219" strokeWidth="1.5" />
        <polygon points="676,390 688,275 725,390" fill="#110910" stroke="#2d1219" strokeWidth="1.5" />
        <rect x="638" y="235" width="8" height="24" rx="2" fill="#ea580c" opacity="0.7" />
        <rect x="639" y="290" width="6" height="32" rx="2" fill="#dc2626" opacity="0.65" />

        {/* The Eye of Sauron */}
        <g className="sauron-eye-glow">
          <circle cx="642.5" cy="118" r="34" fill="url(#sauron-eye-aura)" />
          <path d="M617,118 Q642.5,101 668,118 Q642.5,135 617,118 Z" fill="#fef08a" stroke="#dc2626" strokeWidth="2.5" />
          <ellipse cx="642.5" cy="118" rx="4" ry="12" fill="#090204" />
        </g>
      </g>

      {/* Gorgoroth Obsidian Crags & Magma Rivers */}
      <polygon
        points="0,350 180,335 390,360 560,338 770,362 1000,342 1000,500 0,500"
        fill="#14080c"
        stroke="#4a1618"
        strokeWidth="2"
      />
      {/* Glowing Lava Rivers */}
      <path
        d="M175,355 Q235,385 215,435 Q195,470 235,500"
        fill="none"
        stroke="url(#lava-flow)"
        strokeWidth="12"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M350,362 Q435,395 415,442 Q398,475 440,500"
        fill="none"
        stroke="url(#lava-flow)"
        strokeWidth="8"
        strokeLinecap="round"
        opacity="0.82"
      />
      <path
        d="M660,382 Q755,415 845,455 Q915,480 960,500"
        fill="none"
        stroke="url(#lava-flow)"
        strokeWidth="9"
        strokeLinecap="round"
        opacity="0.78"
      />

      {/* Foreground Jagged Basalt Spires */}
      <polygon points="15,500 45,390 78,500" fill="#090407" stroke="#2d1115" strokeWidth="1.5" />
      <polygon points="905,500 945,385 985,500" fill="#090407" stroke="#2d1115" strokeWidth="1.5" />

      {/* Rising glowing embers */}
      {Array.from({ length: 34 }, (_, i) => (
        <circle
          key={i}
          className="anim-twinkle"
          cx={(i * 173 + 45) % 980}
          cy={90 + ((i * 89) % 380)}
          r={1.1 + (i % 3) * 0.7}
          fill={i % 2 === 0 ? '#fb923c' : '#fde047'}
          style={{ animationDelay: `${(i % 6) * 0.35}s` }}
        />
      ))}
    </svg>
  );
}

export function CyberMoonScene() {
  return (
    <>
      <svg
        viewBox="0 0 1000 500"
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label="Lune violette du Chaos : Cybersécurité"
      >
        <defs>
          <linearGradient id="cybermoon-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#090418" />
            <stop offset="55%" stopColor="#1e0b3b" />
            <stop offset="100%" stopColor="#3b1163" />
          </linearGradient>
          <radialGradient id="distant-mordor" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="55%" stopColor="#7f1d1d" />
            <stop offset="100%" stopColor="#1c050a" />
          </radialGradient>
        </defs>

        <rect width="1000" height="500" fill="url(#cybermoon-sky)" />
        <StarField count={60} color="#e9d5ff" maxY={260} />

        {/* Distant crimson Forbidden Planet glowing in the upper-left sky */}
        <g transform="translate(115, 86)">
          <circle r="44" fill="url(#distant-mordor)" stroke="#f97316" strokeWidth="1.5" strokeOpacity="0.65" />
          <path d="M-24,-10 Q0,-22 22,-5 Q4,8 -24,-10 Z" fill="#fb923c" opacity="0.45" />
          <path d="M-12,18 Q10,6 28,16" fill="none" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
        </g>

        {/* Purple jagged lunar horizon */}
        <polygon
          points="0,275 110,235 230,270 365,215 495,268 625,220 770,272 895,228 1000,262 1000,500 0,500"
          fill="#2d124d"
          stroke="#7e22ce"
          strokeWidth="2"
        />
        {/* Lunar regolith & violet craters */}
        <polygon
          points="0,295 160,282 360,302 580,285 810,304 1000,288 1000,500 0,500"
          fill="#431c70"
          stroke="#9333ea"
          strokeWidth="2"
        />
        <g fill="#2d1052" stroke="#7e22ce" strokeWidth="1.5" opacity="0.85">
          <ellipse cx="180" cy="415" rx="68" ry="15" />
          <ellipse cx="520" cy="442" rx="86" ry="16" />
          <ellipse cx="835" cy="408" rx="60" ry="13" />
          <ellipse cx="360" cy="360" rx="40" ry="9" />
        </g>

        {/* Progression trails between Cybersécurité modules */}
        <path
          fill="none"
          stroke="#e9d5ff"
          strokeWidth="2.8"
          strokeDasharray="8 6"
          strokeOpacity="0.85"
          d="M160,330 L360,210 L600,140 L860,220 M360,210 L680,330"
        />
      </svg>

      {/* Background chase scene: terrified little guy running away from a chasing monster */}
      <div
        aria-hidden="true"
        className="cyber-chase-track pointer-events-none absolute top-[45%] z-[5] flex items-end gap-5 opacity-95"
      >
        {/* Menacing Monster Chaser (left, trailing the victim) */}
        <div className="cyber-monster-chaser relative">
          <svg viewBox="0 0 80 72" className="h-14 w-16 drop-shadow-[0_4px_10px_rgba(0,0,0,0.7)]">
            {/* Spiky monster silhouette */}
            <path
              d="M16,58 L12,38 L4,32 L14,26 L12,12 L24,18 L34,4 L42,16 L54,8 L52,22 L66,20 L58,34 L62,48 L52,58 Z"
              fill="#190826"
              stroke="#a855f7"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Outstretched claws */}
            <path d="M56,30 L74,24 M58,36 L77,35 M56,42 L73,46" stroke="#c084fc" strokeWidth="2.8" strokeLinecap="round" />
            {/* Glowing angry red eyes */}
            <polygon points="32,26 42,30 34,33" fill="#ef4444" />
            <polygon points="48,26 56,29 50,33" fill="#ef4444" />
            {/* Jagged toothy maw */}
            <path d="M32,42 Q44,36 55,44 Q44,53 32,42 Z" fill="#450a0a" stroke="#ef4444" strokeWidth="1" />
            <polygon points="36,41 39,46 42,40" fill="#fef2f2" />
            <polygon points="45,40 48,46 51,41" fill="#fef2f2" />
            {/* Running feet */}
            <path d="M24,58 L16,69 M46,58 L56,68" stroke="#190826" strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>

        {/* Terrified Earth Enquêteur sprinting in panic (right, running ahead) */}
        <div className="cyber-panic-runner relative">
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-purple-950 bg-white px-1.5 py-0.5 text-[9px] font-black text-purple-950 shadow">
            AU SECOURS ! 😱
          </div>
          <div className="origin-bottom scale-[0.72]">
            <ExplorerAvatar spaceSuit={false} walking={true} />
          </div>
        </div>
      </div>
    </>
  );
}
