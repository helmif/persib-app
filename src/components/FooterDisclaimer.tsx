export function FooterDisclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className="border-t border-white/5 text-center text-white/40"
      style={{
        fontSize: 10,
        letterSpacing: "0.2em",
        textTransform: "uppercase",
        fontWeight: 500,
        padding: compact ? "8px 12px" : "14px 16px",
      }}
    >
      Karya penggemar · Tidak berafiliasi dengan Persib Bandung
    </div>
  );
}
