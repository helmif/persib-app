type CrestProps = {
  size?: number;
  withWordmark?: boolean;
  color?: string;
};

export function Crest({ size = 28, withWordmark = true, color = "#fff" }: CrestProps) {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        aria-label="Persib crest"
        className="block"
      >
        <defs>
          <linearGradient id="crest-blue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2A4FA5" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        <path
          d="M32 3 L57 11 L57 31 C57 47 46 57 32 61 C18 57 7 47 7 31 L7 11 Z"
          fill="url(#crest-blue)"
          stroke="#F5C518"
          strokeWidth="2"
        />
        <circle cx="32" cy="28" r="11" fill="#fff" />
        <text
          x="32"
          y="33"
          textAnchor="middle"
          fontFamily="Anton, sans-serif"
          fontSize="14"
          fill="#1E3A8A"
          fontWeight="700"
        >
          P
        </text>
        <g fill="#F5C518">
          <circle cx="20" cy="48" r="2" />
          <circle cx="32" cy="50" r="2" />
          <circle cx="44" cy="48" r="2" />
        </g>
      </svg>
      {withWordmark ? (
        <span
          className="font-numeric"
          style={{
            fontSize: 13,
            letterSpacing: "0.22em",
            color,
          }}
        >
          PERSIB
        </span>
      ) : null}
    </div>
  );
}
