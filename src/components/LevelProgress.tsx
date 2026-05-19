"use client";

import { LEVELS } from "@/lib/constants";

type LevelProgressProps = {
  currentIdx: number;
  completed: Set<number>;
};

export function LevelProgress({ currentIdx, completed }: LevelProgressProps) {
  return (
    <div className="mx-auto flex w-full max-w-2xl items-center gap-2 sm:gap-3">
      {LEVELS.map((lvl, i) => {
        const isDone = completed.has(i);
        const isActive = i === currentIdx;
        const isUpcoming = !isDone && !isActive;
        return (
          <div key={lvl.id} className="flex flex-1 items-center gap-2 sm:gap-3">
            <div className="flex flex-1 flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <div
                  className="grid h-7 w-7 place-items-center rounded-full font-numeric text-xs transition"
                  style={{
                    background: isDone
                      ? "#F5C518"
                      : isActive
                      ? "rgba(245,197,24,0.15)"
                      : "rgba(255,255,255,0.06)",
                    color: isDone ? "#0F172A" : isActive ? "#F5C518" : "rgba(255,255,255,0.4)",
                    border: isActive ? "1px solid rgba(245,197,24,0.7)" : "1px solid transparent",
                    boxShadow: isActive
                      ? "0 0 16px rgba(245,197,24,0.5)"
                      : isDone
                      ? "0 0 12px rgba(245,197,24,0.4)"
                      : "none",
                  }}
                >
                  {isDone ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </div>
                <div className="min-w-0">
                  <div
                    className="text-[10px] uppercase tracking-[0.18em]"
                    style={{ color: isUpcoming ? "rgba(255,255,255,0.35)" : "#F5C518" }}
                  >
                    Babak {i + 1}
                  </div>
                  <div
                    className="truncate text-xs font-medium"
                    style={{ color: isUpcoming ? "rgba(255,255,255,0.4)" : "#fff" }}
                  >
                    {lvl.size}×{lvl.size}
                  </div>
                </div>
              </div>
              <div className="h-0.5 w-full overflow-hidden rounded-full bg-white/8">
                <div
                  className="h-full transition-[width] duration-500"
                  style={{
                    width: isDone ? "100%" : isActive ? "30%" : "0%",
                    background: "linear-gradient(90deg, #1E3A8A 0%, #F5C518 100%)",
                  }}
                />
              </div>
            </div>
            {i < LEVELS.length - 1 ? (
              <div className="h-px w-3 sm:w-6" style={{ background: isDone ? "#F5C518" : "rgba(255,255,255,0.1)" }} />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
