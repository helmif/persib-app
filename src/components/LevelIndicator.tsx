type LevelIndicatorProps = {
  level: 1 | 2 | 3;
  total?: number;
  label: string;
};

export function LevelIndicator({ level, total = 3, label }: LevelIndicatorProps) {
  return (
    <div
      className="inline-flex items-center gap-3 rounded-full border border-champion-gold/35 bg-champion-gold/10 px-3.5 py-1.5 text-champion-gold"
      style={{ fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", fontWeight: 600 }}
    >
      <span className="font-numeric" style={{ letterSpacing: "0.1em" }}>LVL {level}</span>
      <span className="h-2.5 w-px bg-champion-gold/35" />
      <span className="whitespace-nowrap">{label}</span>
      <span className="ml-1 inline-flex gap-1">
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: i < level ? "#F5C518" : "rgba(245,197,24,0.22)" }}
          />
        ))}
      </span>
    </div>
  );
}
