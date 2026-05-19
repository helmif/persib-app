"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { LEVELS } from "@/lib/constants";
import { finishGame, recordLevel, resetStats, startGame } from "@/lib/playerStats";
import { SlidingPuzzle } from "./SlidingPuzzle";
import { LevelProgress } from "./LevelProgress";

type PuzzleSectionProps = {
  onAllLevelsComplete: () => void;
};

export function PuzzleSection({ onAllLevelsComplete }: PuzzleSectionProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [transitioning, setTransitioning] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const level = LEVELS[levelIdx];

  useEffect(() => {
    resetStats();
    startGame();
  }, []);

  function handleLevelComplete(moves: number, seconds: number) {
    recordLevel(moves, seconds);
    setCompleted((prev) => {
      const next = new Set(prev);
      next.add(levelIdx);
      return next;
    });
    setTransitioning(true);

    if (cardRef.current) {
      gsap.to(cardRef.current, {
        y: -20,
        opacity: 0,
        scale: 0.96,
        duration: 0.5,
        ease: "power2.in",
      });
    }

    setTimeout(() => {
      if (levelIdx >= LEVELS.length - 1) {
        finishGame();
        onAllLevelsComplete();
        return;
      }
      setLevelIdx((i) => i + 1);
      setTransitioning(false);
    }, 600);
  }

  useEffect(() => {
    if (transitioning) return;
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, y: 20, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "expo.out" },
    );
  }, [levelIdx, transitioning]);

  const difficulty = levelIdx === 0 ? "Mudah" : levelIdx === 1 ? "Menengah" : "Legendaris";

  return (
    <section
      id="puzzle"
      className="relative h-[100svh] w-full overflow-hidden bg-deep-navy"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 60% at 50% 0%, rgba(30,58,138,0.3), transparent 60%), linear-gradient(180deg, #0F172A, #0a1024)",
        }}
      />
      <div className="grain" />
      <div
        className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full opacity-30"
        style={{
          background: "radial-gradient(circle, rgba(30,58,138,0.6), transparent 70%)",
          filter: "blur(40px)",
          animation: "ambientDrift 14s ease-in-out infinite",
        }}
      />
      <div
        className="pointer-events-none absolute -right-40 bottom-1/4 h-72 w-72 rounded-full opacity-[0.08]"
        style={{
          background: "radial-gradient(circle, rgba(30,58,138,0.7), transparent 70%)",
          filter: "blur(48px)",
          animation: "ambientDrift 18s ease-in-out infinite 2s reverse",
        }}
      />

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col gap-3 px-4 pb-3 pt-[72px] sm:px-6 sm:pt-[76px] lg:px-12">
        <LevelProgress currentIdx={levelIdx} completed={completed} />

        <div className="text-center">
          <div
            className="inline-flex items-center gap-2.5 rounded-full border border-champion-gold/35 bg-champion-gold/10 px-3 py-1 text-champion-gold"
            style={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", fontWeight: 600 }}
          >
            <span className="font-numeric" style={{ letterSpacing: "0.1em" }}>
              Babak {level.id}
            </span>
            <span className="h-2 w-px bg-champion-gold/35" />
            <span>{level.label}</span>
            <span className="h-2 w-px bg-champion-gold/35" />
            <span className="font-numeric" style={{ letterSpacing: "0.1em" }}>
              {level.size}×{level.size}
            </span>
            <span className="h-2 w-px bg-champion-gold/35" />
            <span>{difficulty}</span>
          </div>
        </div>

        <div
          ref={cardRef}
          className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center"
          style={{ minHeight: 0 }}
        >
          <SlidingPuzzle
            key={level.id}
            size={level.size}
            shuffleMoves={level.shuffleMoves}
            imageUrl={`https://picsum.photos/seed/${level.seed}/900/900`}
            onComplete={handleLevelComplete}
          />
        </div>
      </div>

      <style jsx>{`
        @keyframes ambientDrift {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(40px, -30px); }
        }
      `}</style>
    </section>
  );
}
