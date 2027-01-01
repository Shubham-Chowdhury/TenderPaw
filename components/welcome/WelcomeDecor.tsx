export function TenderPawsLogoEmblem({ className }: { className?: string }) {
  return (
    <svg
      id="tp-logo-paw"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 58"
      width="46"
      height="42"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g
        className="paw-stroke-group"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="1"
      >
        <path
          className="paw-path"
          d="M32 27.5C24.2 27.5 17.5 34.4 17.5 41.8C17.5 46.8 21.1 50 25.4 50C28.2 50 30.1 48.6 32 48.6C33.9 48.6 35.8 50 38.6 50C42.9 50 46.5 46.8 46.5 41.8C46.5 34.4 39.8 27.5 32 27.5Z"
        />
        <ellipse
          className="paw-path"
          cx="12.5"
          cy="24.5"
          rx="5.2"
          ry="7.2"
          transform="rotate(-22 12.5 24.5)"
        />
        <ellipse
          className="paw-path"
          cx="24.5"
          cy="14.5"
          rx="5.4"
          ry="7.8"
          transform="rotate(-8 24.5 14.5)"
        />
        <ellipse
          className="paw-path"
          cx="39.5"
          cy="14.5"
          rx="5.4"
          ry="7.8"
          transform="rotate(8 39.5 14.5)"
        />
        <ellipse
          className="paw-path"
          cx="51.5"
          cy="24.5"
          rx="5.2"
          ry="7.2"
          transform="rotate(22 51.5 24.5)"
        />
      </g>
    </svg>
  );
}

export function FloatingPaw({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 38"
      width="32"
      height="30"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20 18.2C15.1 18.2 11 22.5 11 27.1C11 30.2 13.3 32.2 16 32.2C17.8 32.2 18.9 31.3 20 31.3C21.1 31.3 22.2 32.2 24 32.2C26.7 32.2 29 30.2 29 27.1C29 22.5 24.9 18.2 20 18.2Z" />
      <ellipse cx="8.2" cy="16.2" rx="3.2" ry="4.5" transform="rotate(-24 8.2 16.2)" />
      <ellipse cx="15.6" cy="9.8" rx="3.4" ry="4.8" transform="rotate(-8 15.6 9.8)" />
      <ellipse cx="24.4" cy="9.8" rx="3.4" ry="4.8" transform="rotate(8 24.4 9.8)" />
      <ellipse cx="31.8" cy="16.2" rx="3.2" ry="4.5" transform="rotate(24 31.8 16.2)" />
    </svg>
  );
}

export function BotanicalSprig({
  className,
  mirrored = false,
}: {
  className?: string;
  mirrored?: boolean;
}) {
  const sprig = (
    <>
      <path
        d="M98 196C84 148 64 96 34 32"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M34 32C24 22 20 10 28 6C38 10 44 22 34 32Z" fill="currentColor" />
      <path d="M46 58C26 50 14 38 18 30C30 32 44 44 46 58Z" fill="currentColor" />
      <path d="M52 68C64 52 72 38 66 32C56 38 50 52 52 68Z" fill="currentColor" />
      <path d="M62 96C36 90 18 78 20 68C36 68 54 80 62 96Z" fill="currentColor" />
      <path d="M68 108C86 92 98 76 92 68C78 76 68 92 68 108Z" fill="currentColor" />
      <path d="M80 142C44 138 18 122 18 108C38 106 66 122 80 142Z" fill="currentColor" />
      <path d="M88 158C108 142 122 126 116 118C100 126 88 142 88 158Z" fill="currentColor" />
    </>
  );

  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 140 200"
      width="120"
      height="172"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {mirrored ? <g transform="translate(140 0) scale(-1 1)">{sprig}</g> : sprig}
    </svg>
  );
}
