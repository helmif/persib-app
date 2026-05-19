"use client";

import { toggleMuted, useMuted } from "@/lib/soundStore";

type SoundToggleProps = {
  size?: number;
};

export function SoundToggle({ size = 40 }: SoundToggleProps) {
  const muted = useMuted();
  return (
    <button
      type="button"
      aria-label={muted ? "Buka suara" : "Bisukan"}
      onClick={() => toggleMuted()}
      className="inline-flex items-center justify-center rounded-full border border-white/15 bg-deep-navy/50 text-white/75 backdrop-blur-md transition hover:text-white"
      style={{ width: size, height: size }}
    >
      {muted ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      )}
    </button>
  );
}
