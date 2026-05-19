"use client";

import { forwardRef } from "react";
import { formatDuration, dynastyRating, type PlayerStats } from "@/lib/playerStats";

type ShareCardProps = {
  stats: PlayerStats;
  variant: "square" | "story";
};

export const ShareCard = forwardRef<HTMLDivElement, ShareCardProps>(function ShareCard(
  { stats, variant },
  ref,
) {
  const w = variant === "story" ? 1080 : 1080;
  const h = variant === "story" ? 1920 : 1080;
  const { tier, mirror } = dynastyRating(stats);

  return (
    <div
      ref={ref}
      style={{
        width: w,
        height: h,
        position: "relative",
        overflow: "hidden",
        background:
          "radial-gradient(60% 50% at 50% 25%, #1E3A8A 0%, #0F172A 70%), #0F172A",
        color: "#fff",
        fontFamily: "var(--font-inter), Inter, sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: variant === "story" ? "180px 80px 140px" : "120px 100px",
      }}
    >
      {/* gold rings */}
      <div
        style={{
          position: "absolute",
          left: "-20%",
          top: "-30%",
          width: "140%",
          height: "140%",
          borderRadius: "50%",
          border: "2px solid rgba(245,197,24,0.12)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "-10%",
          top: "-15%",
          width: "120%",
          height: "120%",
          borderRadius: "50%",
          border: "2px solid rgba(245,197,24,0.18)",
        }}
      />

      {/* crest */}
      <svg width={140} height={140} viewBox="0 0 64 64">
        <defs>
          <linearGradient id="sc-blue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2A4FA5" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        <path
          d="M32 3 L57 11 L57 31 C57 47 46 57 32 61 C18 57 7 47 7 31 L7 11 Z"
          fill="url(#sc-blue)"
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

      <div
        style={{
          marginTop: 24,
          fontSize: 18,
          letterSpacing: "0.32em",
          textTransform: "uppercase",
          color: "#F5C518",
          fontWeight: 600,
        }}
      >
        2024 · 2025 · 2026
      </div>

      <h1
        style={{
          fontFamily: "var(--font-playfair), 'Playfair Display', serif",
          fontSize: variant === "story" ? 110 : 96,
          fontWeight: 700,
          letterSpacing: "-0.025em",
          textAlign: "center",
          margin: "20px 0 0",
          lineHeight: 1.02,
        }}
      >
        Tiga Tahun.
        <br />
        Satu Dinasti.
      </h1>
      <p
        style={{
          fontFamily: "var(--font-playfair), serif",
          fontSize: variant === "story" ? 30 : 26,
          fontStyle: "italic",
          color: "rgba(255,255,255,0.55)",
          margin: "8px 0 0",
        }}
      >
        Three years. One dynasty.
      </p>

      {/* tier */}
      <div
        style={{
          marginTop: 48,
          display: "inline-flex",
          alignItems: "center",
          gap: 16,
          padding: "12px 28px",
          background: "rgba(245,197,24,0.08)",
          border: "2px solid rgba(245,197,24,0.5)",
          borderRadius: 999,
        }}
      >
        <span
          style={{
            fontSize: 16,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: "#F5C518",
            fontWeight: 600,
          }}
        >
          Tingkat
        </span>
        <span style={{ width: 1, height: 18, background: "rgba(245,197,24,0.4)" }} />
        <span
          style={{
            fontFamily: "Anton, sans-serif",
            fontSize: 36,
            color: "#F5C518",
            letterSpacing: "0.04em",
          }}
        >
          {tier}
        </span>
        <span
          style={{
            fontFamily: "var(--font-playfair), serif",
            fontStyle: "italic",
            fontSize: 18,
            color: "rgba(255,255,255,0.5)",
          }}
        >
          {mirror}
        </span>
      </div>

      {/* stats */}
      <div
        style={{
          marginTop: 56,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: variant === "story" ? 32 : 56,
          textAlign: "center",
        }}
      >
        <StatBlock label="Langkah" mirror="Moves" value={stats.totalMoves.toString()} />
        <StatBlock label="Waktu" mirror="Time" value={formatDuration(stats.totalSeconds)} />
        <StatBlock label="Babak" mirror="Rounds" value={`${stats.levelsCleared}/3`} />
      </div>

      <div style={{ flex: 1 }} />

      <div
        style={{
          marginTop: 56,
          display: "inline-flex",
          alignItems: "center",
          gap: 16,
          fontSize: 16,
          letterSpacing: "0.32em",
          textTransform: "uppercase",
          color: "rgba(255,255,255,0.65)",
        }}
      >
        <span style={{ height: 1, width: 48, background: "rgba(255,255,255,0.25)" }} />
        <span>#BLUEDYNASTY2026</span>
        <span style={{ height: 1, width: 48, background: "rgba(255,255,255,0.25)" }} />
      </div>
      <div
        style={{
          marginTop: 18,
          fontSize: 13,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "rgba(255,255,255,0.4)",
        }}
      >
        Karya penggemar · Tidak berafiliasi dengan Persib Bandung
      </div>
    </div>
  );
});

function StatBlock({ label, mirror, value }: { label: string; mirror: string; value: string }) {
  return (
    <div>
      <div
        style={{
          fontSize: 14,
          letterSpacing: "0.24em",
          textTransform: "uppercase",
          color: "rgba(255,255,255,0.45)",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: "Anton, sans-serif",
          fontSize: 84,
          color: "#F5C518",
          letterSpacing: "0.04em",
          margin: "4px 0",
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: "var(--font-playfair), serif",
          fontStyle: "italic",
          fontSize: 16,
          color: "rgba(255,255,255,0.4)",
        }}
      >
        {mirror}
      </div>
    </div>
  );
}
