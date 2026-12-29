export default function HeroIllustration() {
  return (
    <svg viewBox="0 0 480 420" fill="none" className="w-full h-auto" aria-hidden="true">
      <circle cx="240" cy="210" r="190" fill="#F2F8F4" />
      <circle cx="240" cy="210" r="150" fill="#E3F1E9" />

      {/* connecting path: student -> match -> company */}
      <path
        d="M110 260 C 170 200, 210 200, 240 210 C 270 220, 310 200, 370 150"
        stroke="#1F9463"
        strokeWidth="2.5"
        strokeDasharray="5 7"
        fill="none"
      />

      {/* laptop / student card */}
      <g transform="translate(60,220)">
        <rect x="0" y="0" width="130" height="88" rx="14" fill="#ffffff" stroke="#E7ECE6" strokeWidth="1.5" />
        <circle cx="26" cy="28" r="12" fill="#146B47" />
        <rect x="46" y="20" width="64" height="7" rx="3.5" fill="#14211B" opacity="0.85" />
        <rect x="46" y="34" width="46" height="6" rx="3" fill="#9AA89F" />
        <rect x="16" y="58" width="98" height="6" rx="3" fill="#E7ECE6" />
        <rect x="16" y="70" width="70" height="6" rx="3" fill="#E7ECE6" />
      </g>

      {/* compatibility badge */}
      <g transform="translate(200,140)">
        <rect
          x="0"
          y="0"
          width="112"
          height="112"
          rx="20"
          fill="#ffffff"
          stroke="#E7ECE6"
          strokeWidth="1.5"
        />
        <circle cx="56" cy="46" r="30" fill="none" stroke="#E7ECE6" strokeWidth="8" />
        <path
          d="M56 16 A 30 30 0 1 1 27.5 60"
          fill="none"
          stroke="#D98E2B"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <text
          x="56"
          y="52"
          textAnchor="middle"
          fontSize="16"
          fontWeight="700"
          fill="#14211B"
          fontFamily="Space Grotesk, sans-serif"
        >
          87%
        </text>
        <rect x="18" y="86" width="76" height="7" rx="3.5" fill="#E3F1E9" />
      </g>

      {/* company building */}
      <g transform="translate(330,110)">
        <rect x="0" y="0" width="96" height="120" rx="12" fill="#146B47" />
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2].map((col) => (
            <rect
              key={`${row}-${col}`}
              x={14 + col * 26}
              y={16 + row * 24}
              width="14"
              height="14"
              rx="3"
              fill={(row + col) % 3 === 0 ? "#D98E2B" : "#F2F8F4"}
              opacity={(row + col) % 3 === 0 ? 0.9 : 0.35}
            />
          )),
        )}
      </g>

      {/* floating dots */}
      <circle cx="120" cy="130" r="5" fill="#D98E2B" />
      <circle cx="390" cy="260" r="6" fill="#1F9463" />
      <circle cx="420" cy="90" r="4" fill="#146B47" />
    </svg>
  );
}
