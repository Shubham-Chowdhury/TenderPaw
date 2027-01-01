export function PencilCat({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `pencil-cat ${className}` : "pencil-cat"}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 92 60"
      width="74"
      height="48"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Subtle hand-drawn graphite sketch lines — 2D minimal doodle, no 3D shading */}
      <g
        className="pencil-cat-body-group"
        stroke="#3B423D"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Playful upright curled sketched tail — anchored deep inside torso behind fill */}
        <g className="pencil-cat-tail">
          <path
            d="M27.5 34.5 C16.5 32.5, 11 23, 14 14 C16 9, 21 9, 21 14"
            strokeWidth="1.65"
          />
          <path
            d="M28 33.5 C17.5 31.2, 12.6 22.5, 15.2 14.8"
            stroke="#69716B"
            strokeWidth="0.9"
            opacity="0.48"
          />
        </g>

        {/* All 4 short legs start DEEP inside the #FAF8F2-filled torso (y=34..35)
            and render behind the torso silhouette so they stay 100% attached
            throughout the entire walk cycle. */}
        <g className="pencil-cat-leg-bl">
          <path d="M31 35 L27.5 52 L30.8 53" strokeWidth="1.65" />
          <path
            d="M32 36 L28.6 51.4"
            stroke="#69716B"
            strokeWidth="0.85"
            opacity="0.42"
          />
        </g>
        <g className="pencil-cat-leg-br">
          <path d="M38 35 L40 52 L43.2 53" strokeWidth="1.65" />
          <path
            d="M38.9 36 L40.8 51.4"
            stroke="#69716B"
            strokeWidth="0.85"
            opacity="0.42"
          />
        </g>
        <g className="pencil-cat-leg-fl">
          <path d="M50 35 L48.5 52 L51.8 53" strokeWidth="1.65" />
          <path
            d="M50.9 36 L49.4 51.4"
            stroke="#69716B"
            strokeWidth="0.85"
            opacity="0.42"
          />
        </g>
        <g className="pencil-cat-leg-fr">
          <path d="M56 35 L58.8 51.6 L62 52.6" strokeWidth="1.65" />
          <path
            d="M56.8 36 L59.4 51"
            stroke="#69716B"
            strokeWidth="0.85"
            opacity="0.42"
          />
        </g>

        {/* Soft oval cat body filled with warm ivory so leg roots tuck cleanly behind */}
        <path
          d="M25 35 C27 28, 39 27, 52 29 C57 30, 60 35, 58 40 C55 44, 34 45, 27 41 C24 39.5, 24 37, 25 35 Z"
          fill="#FAF8F2"
          strokeWidth="1.65"
        />
        <path
          d="M26 36 C30 29.5, 41 28.5, 52 30.5"
          stroke="#69716B"
          strokeWidth="0.9"
          opacity="0.42"
        />
        {/* Tiny graphite fur tick marks on back */}
        <path
          d="M36 29 L38 31.5 M42 29 L43.5 31.5"
          stroke="#69716B"
          strokeWidth="0.9"
          opacity="0.52"
        />

        {/* Cute slightly oversized sketched head */}
        <g className="pencil-cat-head">
          {/* Left & right triangular ears */}
          <path d="M54 21 L55 11 L63 17" fill="#FAF8F2" strokeWidth="1.6" />
          <path d="M68 17 L75 11 L76 22" fill="#FAF8F2" strokeWidth="1.6" />
          {/* Faint inner ear pencil hatch */}
          <path
            d="M57 18 L57.5 14"
            stroke="#69716B"
            strokeWidth="0.85"
            opacity="0.5"
          />
          <path
            d="M73.5 18 L73.5 14.5"
            stroke="#69716B"
            strokeWidth="0.85"
            opacity="0.5"
          />

          {/* Roundish head contour */}
          <path
            d="M52 26 C51.5 19.5, 57 15.5, 65.5 16 C73.5 16.5, 78.5 21, 78 27.5 C77.5 33.5, 71.5 36.5, 64 36 C57 35.5, 52.5 31.5, 52 26 Z"
            fill="#FAF8F2"
            strokeWidth="1.65"
          />
          <path
            d="M54 21.5 C57.5 17.5, 63 16.8, 69 17.5"
            stroke="#69716B"
            strokeWidth="0.9"
            opacity="0.38"
          />

          {/* Tiny dot eyes */}
          <circle cx="62" cy="24.8" r="1.3" fill="#2F3631" stroke="none" />
          <circle cx="71.2" cy="25.2" r="1.3" fill="#2F3631" stroke="none" />

          {/* Tiny nose + delicate w mouth */}
          <path
            d="M66.2 27.5 L67.6 27.5 L66.9 28.5 Z"
            fill="#3B423D"
            strokeWidth="0.8"
          />
          <path
            d="M64.2 29.6 Q65.5 31, 66.9 29.2 Q68.3 31, 69.6 29.6"
            strokeWidth="1.1"
          />

          {/* Delicate pencil whiskers */}
          <path
            d="M57 26.8 L48 25.5 M57 28.6 L48.5 29.6 M76 27 L84 25.8 M75.8 29 L83.5 30.2"
            stroke="#58615B"
            strokeWidth="0.9"
            opacity="0.72"
          />
        </g>

        {/* Faint sketchy ground-tick marks */}
        <path
          d="M21 54.5 L34 54.5 M44 54.5 L65 54.5"
          stroke="#7A837C"
          strokeWidth="0.95"
          strokeDasharray="3 3"
          opacity="0.45"
        />
      </g>
    </svg>
  );
}
