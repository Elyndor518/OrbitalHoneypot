export function MrIpAvatar() {
  return (
    <div
      className="relative h-[108px] w-[88px] drop-shadow-[0_8px_12px_rgba(0,0,0,0.6)]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 110 132" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id="mrip-cape" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="60%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
          <linearGradient id="mrip-suit" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="55%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
          <linearGradient id="mrip-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#ca8a04" />
          </linearGradient>
          <linearGradient id="mrip-skin" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#f8d8bc" />
            <stop offset="65%" stopColor="#eab78e" />
            <stop offset="100%" stopColor="#cc9267" />
          </linearGradient>
          <linearGradient id="mrip-hat" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6c523c" />
            <stop offset="60%" stopColor="#4c3826" />
            <stop offset="100%" stopColor="#2e2116" />
          </linearGradient>
        </defs>

        {/* Billowing Red Superman Cape behind hero */}
        <path
          d="M36 42 Q20 68 8 106 Q36 116 55 104 Q74 116 102 106 Q90 68 74 42 Z"
          fill="url(#mrip-cape)"
          stroke="#7f1d1d"
          strokeWidth="1.2"
        />

        {/* Heroic Muscular Legs & Crimson Boots */}
        <path d="M42 78 L51 78 L48 104 L38 104 Z" fill="url(#mrip-suit)" stroke="#172554" strokeWidth="1" />
        <path d="M59 78 L68 78 L72 104 L62 104 Z" fill="url(#mrip-suit)" stroke="#172554" strokeWidth="1" />
        {/* Red superhero boots */}
        <path d="M37 101 L49 101 L47 122 Q41 125 34 121 Z" fill="url(#mrip-cape)" stroke="#7f1d1d" strokeWidth="1" />
        <path d="M61 101 L73 101 L76 121 Q69 125 63 122 Z" fill="url(#mrip-cape)" stroke="#7f1d1d" strokeWidth="1" />

        {/* Muscular Hero Arms stretched out gripping cables */}
        <path
          d="M35 44 Q20 48 11 63 L18 67 Q26 56 38 52 Z"
          fill="url(#mrip-suit)"
          stroke="#172554"
          strokeWidth="1"
        />
        <circle cx="13.5" cy="66" r="4" fill="url(#mrip-skin)" stroke="#8c5a37" strokeWidth="0.9" />
        <path
          d="M75 44 Q90 48 99 63 L92 67 Q84 56 72 52 Z"
          fill="url(#mrip-suit)"
          stroke="#172554"
          strokeWidth="1"
        />
        <circle cx="96.5" cy="66" r="4" fill="url(#mrip-skin)" stroke="#8c5a37" strokeWidth="0.9" />

        {/* Broad Muscular Superman Torso + Red Trunks + Gold Belt */}
        <path
          d="M32 42 Q55 38 78 42 L68 76 Q55 80 42 76 Z"
          fill="url(#mrip-suit)"
          stroke="#172554"
          strokeWidth="1.2"
        />
        {/* Pectoral muscle shading */}
        <path d="M40 50 Q48 56 54 51 M56 51 Q62 56 70 50" fill="none" stroke="#1e3a8a" strokeWidth="1.2" strokeOpacity="0.65" />

        {/* Red Trunks & Gold Belt */}
        <path d="M41 72 L69 72 L67 84 Q55 88 43 84 Z" fill="url(#mrip-cape)" stroke="#7f1d1d" strokeWidth="1" />
        <rect x="40.5" y="70" width="29" height="4.2" rx="1.2" fill="url(#mrip-gold)" stroke="#854d0e" strokeWidth="0.9" />
        <rect x="51.5" y="69.2" width="7" height="5.8" rx="1" fill="#fef08a" stroke="#92400e" strokeWidth="1" />

        {/* Superman-style Diamond Crest with "IP" */}
        <polygon points="55,44 65,51 59,62 51,62 45,51" fill="url(#mrip-gold)" stroke="#dc2626" strokeWidth="2" />
        <text x="55" y="56.5" textAnchor="middle" fill="#dc2626" fontSize="8.8" fontWeight="900" fontFamily="sans-serif">
          IP
        </text>

        {/* Exact Enquêteur Head + Brown Fedora */}
        <g transform="translate(23, 2)">
          <rect x="28.5" y="32" width="7" height="6" rx="2" fill="url(#mrip-skin)" />
          <ellipse cx="22.4" cy="24.5" rx="1.9" ry="3" fill="#dfa57b" />
          <ellipse cx="41.6" cy="24.5" rx="1.9" ry="3" fill="#dfa57b" />
          <path
            d="M23 18 Q23 12 32 12 Q41 12 41 18 L40.5 26 Q40 33 32 34.5 Q24 33 23.5 26 Z"
            fill="url(#mrip-skin)"
            stroke="#9a643d"
            strokeWidth="0.9"
          />
          <path d="M23 19 Q23.5 14 27 14 L25 22 Z" fill="#332216" />
          <path d="M41 19 Q40.5 14 37 14 L39 22 Z" fill="#332216" />
          <path d="M25.8 20.5 Q27.8 19.3 29.8 20.2" fill="none" stroke="#2c1c10" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M34.2 20.2 Q36.2 19.3 38.2 20.5" fill="none" stroke="#2c1c10" strokeWidth="1.3" strokeLinecap="round" />
          <ellipse cx="27.8" cy="22.4" rx="1.9" ry="1.3" fill="#ffffff" />
          <circle cx="28" cy="22.4" r="1" fill="#1e293b" />
          <circle cx="28.3" cy="22" r="0.35" fill="#ffffff" />
          <ellipse cx="36.2" cy="22.4" rx="1.9" ry="1.3" fill="#ffffff" />
          <circle cx="36" cy="22.4" r="1" fill="#1e293b" />
          <circle cx="36.3" cy="22" r="0.35" fill="#ffffff" />
          <path d="M32 21.5 L31.2 26.2 L33 26.8" fill="none" stroke="#b57a52" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M29.2 29.6 Q32 30.8 35 29.4" fill="none" stroke="#7c3e2a" strokeWidth="1.15" strokeLinecap="round" />
          {/* Signature Enquêteur Fedora */}
          <path d="M21 15.5 Q22 7 32 7 Q42 7 43 15.5 Z" fill="url(#mrip-hat)" stroke="#24180f" strokeWidth="0.9" />
          <path d="M28 8.5 Q32 10.5 36 8.5" fill="none" stroke="#2a1d13" strokeWidth="1.1" />
          <path d="M21.5 13.8 Q32 15.5 42.5 13.8 L42.8 15.6 Q32 17.2 21.2 15.6 Z" fill="#1c1917" />
          <path d="M15 16.5 Q32 20.2 49 16.5 Q47 14.2 32 14.8 Q17 14.2 15 16.5 Z" fill="url(#mrip-hat)" stroke="#24180f" strokeWidth="0.9" />
        </g>
      </svg>
    </div>
  );
}
