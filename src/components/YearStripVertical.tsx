type YearStripProps = {
  active?: 2024 | 2025 | 2026;
  compact?: boolean;
};

export function YearStripVertical({ active = 2026, compact = false }: YearStripProps) {
  const years = [2024, 2025, 2026] as const;
  const fs = compact ? 22 : 32;
  return (
    <div
      className="flex flex-col items-end font-numeric leading-none"
      style={{ gap: compact ? 18 : 28 }}
    >
      <div
        className="text-white/40"
        style={{
          fontSize: 9,
          letterSpacing: "0.3em",
          textTransform: "uppercase",
          writingMode: "vertical-rl",
          transform: "rotate(180deg)",
          marginBottom: compact ? 6 : 10,
          fontFamily: "var(--font-body)",
        }}
      >
        The Dynasty
      </div>
      {years.map((y) => {
        const isActive = y === active;
        return (
          <div key={y} className="flex items-center gap-3">
            <span
              style={{
                fontSize: 9,
                fontWeight: 600,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: isActive ? "#F5C518" : "rgba(255,255,255,0.35)",
                fontFamily: "var(--font-body)",
              }}
            >
              {y === 2024 ? "I" : y === 2025 ? "II" : "III"}
            </span>
            <span
              className="h-px transition-[width]"
              style={{
                width: isActive ? 28 : 14,
                background: isActive ? "#F5C518" : "rgba(255,255,255,0.18)",
              }}
            />
            <span
              style={{
                fontSize: fs,
                color: isActive ? "#F5C518" : "rgba(255,255,255,0.28)",
                letterSpacing: "0.04em",
                textShadow: isActive ? "0 0 24px rgba(245,197,24,0.45)" : "none",
                minWidth: fs * 2.4,
                textAlign: "right",
              }}
            >
              {y}
            </span>
          </div>
        );
      })}
    </div>
  );
}
