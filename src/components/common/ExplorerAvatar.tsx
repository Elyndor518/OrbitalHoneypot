interface ExplorerAvatarProps {
  spaceSuit?: boolean;
  walking?: boolean;
}

export function ExplorerAvatar({ spaceSuit = false, walking = false }: ExplorerAvatarProps) {
  return (
    <div
      className={`relative w-[54px] h-[88px] drop-shadow-[0_6px_8px_rgba(0,0,0,0.48)] ${
        walking ? 'avatar-walking' : ''
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 104" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id="exp-coat" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d8ba8a" />
            <stop offset="55%" stopColor="#b8935d" />
            <stop offset="100%" stopColor="#856537" />
          </linearGradient>
          <linearGradient id="exp-coat-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8c6a3a" />
            <stop offset="100%" stopColor="#5e4522" />
          </linearGradient>
          <linearGradient id="exp-skin" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#f8d8bc" />
            <stop offset="65%" stopColor="#eab78e" />
            <stop offset="100%" stopColor="#cc9267" />
          </linearGradient>
          <linearGradient id="exp-hat" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6c523c" />
            <stop offset="60%" stopColor="#4c3826" />
            <stop offset="100%" stopColor="#2e2116" />
          </linearGradient>
          <linearGradient id="exp-pants" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#353c4a" />
            <stop offset="100%" stopColor="#1e2430" />
          </linearGradient>
          <radialGradient id="exp-lens" cx="35%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#bae6fd" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.25" />
          </radialGradient>
          <radialGradient id="exp-helmet" cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#7dd3fc" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.32" />
          </radialGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="32" cy="99" rx="16" ry="3.5" fill="rgba(0,0,0,0.42)" />

        <g className="mf-body [transform-box:fill-box] origin-center">
          {/* Oxygen backpack behind torso in space/underwater suit */}
          {spaceSuit && (
            <g>
              <rect x="15" y="42" width="34" height="24" rx="5" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
              <rect x="19" y="45" width="7" height="18" rx="3" fill="#94a3b8" />
              <rect x="38" y="45" width="7" height="18" rx="3" fill="#94a3b8" />
            </g>
          )}

          {/* Left Leg + Leather Boot */}
          <g className="mf-leg-l [transform-box:fill-box] origin-[50%_0%]">
            <path d="M23 70 L29 70 L28 92 L22 92 Z" fill="url(#exp-pants)" stroke="#111827" strokeWidth="0.9" />
            <path d="M21 91 Q25 90 29 91 L30 96 Q24 98 19 96 Z" fill="#2c1d12" stroke="#0f0a06" strokeWidth="0.9" />
            <rect x="20" y="95.5" width="10" height="2" rx="1" fill="#18120e" />
          </g>

          {/* Right Leg + Leather Boot */}
          <g className="mf-leg-r [transform-box:fill-box] origin-[50%_0%]">
            <path d="M34 70 L40 70 L41 92 L35 92 Z" fill="url(#exp-pants)" stroke="#111827" strokeWidth="0.9" />
            <path d="M34 91 Q38 90 42 91 L45 96 Q39 98 34 96 Z" fill="#2c1d12" stroke="#0f0a06" strokeWidth="0.9" />
            <rect x="34" y="95.5" width="11" height="2" rx="1" fill="#18120e" />
          </g>

          {/* Left Arm */}
          <g className="mf-arm-l [transform-box:fill-box] origin-[50%_8%]">
            <path
              d="M19 41 Q13 48 12 63 L17 65 Q19 54 22 46 Z"
              fill="url(#exp-coat)"
              stroke="#4a371b"
              strokeWidth="0.9"
            />
            <rect x="11.5" y="60.5" width="6" height="3" rx="1" fill="url(#exp-coat-dark)" />
            <circle cx="14.2" cy="66" r="2.8" fill="url(#exp-skin)" stroke="#8c5a37" strokeWidth="0.7" />
          </g>

          {/* Tailored Trench Coat Torso */}
          <g>
            {/* Shirt V-neck & tie */}
            <polygon points="27,37 37,37 32,48" fill="#f1f5f9" />
            <polygon points="31,38 33,38 33.6,45 32,47.5 30.4,45" fill="#7f1d1d" />

            {/* Coat body + skirt flare */}
            <path
              d="M21 38 Q32 36 43 38 L46 74 Q32 76.5 18 74 Z"
              fill="url(#exp-coat)"
              stroke="#4a371b"
              strokeWidth="1"
            />
            {/* Lapels & collar */}
            <polygon points="24,37 29,37 31,47 23,44" fill="#c7a470" stroke="#6e4f24" strokeWidth="0.7" />
            <polygon points="40,37 35,37 33,47 41,44" fill="#c7a470" stroke="#6e4f24" strokeWidth="0.7" />
            {/* Center seam & tortoise buttons */}
            <line x1="32" y1="47" x2="32" y2="75" stroke="#6e4f24" strokeWidth="0.9" />
            <circle cx="29.5" cy="52" r="1.2" fill="#3e2a14" />
            <circle cx="29.5" cy="61" r="1.2" fill="#3e2a14" />
            <circle cx="34.5" cy="52" r="1.2" fill="#3e2a14" />
            <circle cx="34.5" cy="61" r="1.2" fill="#3e2a14" />
            {/* Trench belt + brass buckle */}
            <rect x="20" y="55" width="24" height="3.2" rx="1" fill="url(#exp-coat-dark)" />
            <rect x="29.8" y="54.4" width="4.4" height="4.4" rx="0.8" fill="none" stroke="#eab308" strokeWidth="1.1" />
          </g>

          {/* Neck, Realistic Head & Fedora Hat */}
          <g>
            {/* Neck */}
            <rect x="28.8" y="32.5" width="6.4" height="5.5" rx="2" fill="url(#exp-skin)" />
            {/* Ears */}
            <ellipse cx="22.4" cy="24.5" rx="1.8" ry="3" fill="#dfa57b" />
            <ellipse cx="41.6" cy="24.5" rx="1.8" ry="3" fill="#dfa57b" />
            {/* Jaw & face contour */}
            <path
              d="M23 18 Q23 12 32 12 Q41 12 41 18 L40.5 26 Q40 33 32 34.5 Q24 33 23.5 26 Z"
              fill="url(#exp-skin)"
              stroke="#9a643d"
              strokeWidth="0.8"
            />
            {/* Hair temples */}
            <path d="M23 19 Q23.5 14 27 14 L25 22 Z" fill="#332216" />
            <path d="M41 19 Q40.5 14 37 14 L39 22 Z" fill="#332216" />
            {/* Eyebrows */}
            <path d="M25.8 20.5 Q27.8 19.3 29.8 20.2" fill="none" stroke="#2c1c10" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M34.2 20.2 Q36.2 19.3 38.2 20.5" fill="none" stroke="#2c1c10" strokeWidth="1.2" strokeLinecap="round" />
            {/* Eyes with sclera + iris + glint */}
            <ellipse cx="27.8" cy="22.4" rx="1.9" ry="1.3" fill="#ffffff" />
            <circle cx="28" cy="22.4" r="1" fill="#1e293b" />
            <circle cx="28.3" cy="22" r="0.35" fill="#ffffff" />
            <ellipse cx="36.2" cy="22.4" rx="1.9" ry="1.3" fill="#ffffff" />
            <circle cx="36" cy="22.4" r="1" fill="#1e293b" />
            <circle cx="36.3" cy="22" r="0.35" fill="#ffffff" />
            {/* Nose bridge & shadow */}
            <path d="M32 21.5 L31.2 26.2 L33 26.8" fill="none" stroke="#b57a52" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round" />
            {/* Determined mouth */}
            <path d="M29.2 29.6 Q32 30.8 35 29.4" fill="none" stroke="#7c3e2a" strokeWidth="1.1" strokeLinecap="round" />

            {/* Fedora Detective Hat */}
            <path
              d="M21 15.5 Q22 7 32 7 Q42 7 43 15.5 Z"
              fill="url(#exp-hat)"
              stroke="#24180f"
              strokeWidth="0.9"
            />
            <path d="M28 8.5 Q32 10.5 36 8.5" fill="none" stroke="#2a1d13" strokeWidth="1.1" />
            {/* Hat ribbon */}
            <path d="M21.5 13.8 Q32 15.5 42.5 13.8 L42.8 15.6 Q32 17.2 21.2 15.6 Z" fill="#1c1917" />
            {/* Fedora brim */}
            <path
              d="M15 16.5 Q32 20.2 49 16.5 Q47 14.2 32 14.8 Q17 14.2 15 16.5 Z"
              fill="url(#exp-hat)"
              stroke="#24180f"
              strokeWidth="0.9"
            />
          </g>

          {/* Right Arm holding Brass Magnifying Glass */}
          <g className="mf-arm-r [transform-box:fill-box] origin-[50%_8%]">
            <path
              d="M44 41 Q50 48 51 62 L46 64 Q44 54 41 46 Z"
              fill="url(#exp-coat)"
              stroke="#4a371b"
              strokeWidth="0.9"
            />
            <rect x="45.5" y="59.5" width="6" height="3" rx="1" fill="url(#exp-coat-dark)" />
            <circle cx="49" cy="65" r="2.8" fill="url(#exp-skin)" stroke="#8c5a37" strokeWidth="0.7" />
            {/* Magnifier handle + brass rim + optical lens */}
            <line x1="49" y1="65" x2="53.5" y2="57.5" stroke="#5b371d" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="55.5" cy="53.5" r="6" fill="url(#exp-lens)" stroke="#d97706" strokeWidth="2" />
            <path d="M52.5 51 A3.8 3.8 0 0 1 56.5 49.5" fill="none" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" />
          </g>

          {/* Pressurized EVA Visor Helmet when off-Earth / underwater */}
          {spaceSuit && (
            <g>
              <ellipse cx="32" cy="36.5" rx="12" ry="3.2" fill="#64748b" stroke="#334155" strokeWidth="1" />
              <circle
                cx="32"
                cy="21"
                r="16.5"
                fill="url(#exp-helmet)"
                stroke="#bae6fd"
                strokeWidth="1.8"
              />
              <path
                d="M21 15 A12 12 0 0 1 33 8"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.8"
                strokeOpacity="0.75"
                strokeLinecap="round"
              />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
