"use client";

import { Crest } from "./Crest";
import { SoundToggle } from "./SoundToggle";
import { LevelIndicator } from "./LevelIndicator";
import { useTransition } from "./TransitionProvider";

type TopBarProps = {
  showLevel?: boolean;
  level?: 1 | 2 | 3;
  levelLabel?: string;
  compact?: boolean;
};

export function TopBar({ showLevel = false, level = 1, levelLabel = "", compact = false }: TopBarProps) {
  const { navigate } = useTransition();
  return (
    <div
      className="fixed top-0 left-0 right-0 z-30 grid items-center bg-deep-navy/55 backdrop-blur-xl border-b border-white/5"
      style={{
        height: compact ? 56 : 64,
        gridTemplateColumns: "1fr auto 1fr",
        padding: compact ? "0 16px" : "0 24px",
      }}
    >
      <button
        type="button"
        onClick={() => navigate("/")}
        aria-label="Back to home · Kembali"
        data-cursor="click"
        data-cursor-label="Beranda"
        className="inline-flex w-fit items-center rounded-md transition hover:opacity-80 focus:opacity-100"
      >
        <Crest size={compact ? 24 : 28} withWordmark={!compact} />
      </button>
      <div className="justify-self-center">
        {showLevel ? <LevelIndicator level={level} label={levelLabel} /> : <span />}
      </div>
      <div className="justify-self-end">
        <SoundToggle size={compact ? 36 : 40} />
      </div>
    </div>
  );
}
