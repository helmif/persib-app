"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import confetti from "canvas-confetti";
import {
  canMove,
  isSolved,
  shuffle as shuffleBoard,
  slide,
  type SlidingBoard,
} from "@/lib/sliding";
import { sfxCombo, sfxCorrect, sfxInvalid, sfxSlide, sfxWin } from "@/lib/sfx";

const CHEER_WORDS = ["Bagus!", "Sip!", "Mantap!", "Hebat!", "PERSIB!", "Bobotoh!", "Maung!"];

type SlidingPuzzleProps = {
  size: number;
  imageUrl: string;
  shuffleMoves: number;
  onComplete: (moves: number, seconds: number) => void;
};

export function SlidingPuzzle({ size, imageUrl, shuffleMoves, onComplete }: SlidingPuzzleProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  // SSR/CSR safety: render a placeholder until the random shuffle runs on the client.
  const [ready, setReady] = useState(false);
  const [board, setBoard] = useState<SlidingBoard>(() => {
    const solvedB: SlidingBoard = [];
    for (let i = 0; i < size * size - 1; i++) solvedB.push(i);
    solvedB.push(-1);
    return solvedB;
  });
  useEffect(() => {
    setBoard(shuffleBoard(size, shuffleMoves));
    setReady(true);
  }, [size, shuffleMoves]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [combo, setCombo] = useState(0);
  const [lastMoveAt, setLastMoveAt] = useState(0);
  const [hintIdx, setHintIdx] = useState<number | null>(null);
  const lastInteract = useRef<number>(Date.now());

  const total = size * size;
  // Don't trigger win until we've actually shuffled
  const solved = ready && isSolved(board);

  // entry stagger
  useEffect(() => {
    const els = Array.from(tileRefs.current.values());
    gsap.fromTo(
      els,
      { opacity: 0, scale: 0.6, rotate: -8 },
      {
        opacity: 1,
        scale: 1,
        rotate: 0,
        duration: 0.7,
        ease: "back.out(1.7)",
        stagger: { amount: 0.5, from: "center" },
      },
    );
  }, [size]);

  // timer
  useEffect(() => {
    if (!running || solved) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running, solved]);

  // idle hint after 20s
  useEffect(() => {
    if (solved) return;
    const tick = setInterval(() => {
      if (Date.now() - lastInteract.current > 20_000) {
        const emptyIdx = board.indexOf(-1);
        const r = Math.floor(emptyIdx / size);
        const c = emptyIdx % size;
        const candidates = [
          r > 0 ? emptyIdx - size : -1,
          r < size - 1 ? emptyIdx + size : -1,
          c > 0 ? emptyIdx - 1 : -1,
          c < size - 1 ? emptyIdx + 1 : -1,
        ].filter((x) => x >= 0);
        setHintIdx(candidates[Math.floor(Math.random() * candidates.length)] ?? null);
      }
    }, 2500);
    return () => clearInterval(tick);
  }, [board, size, solved]);

  // win sequence — depend ONLY on `solved` so the timeout isn't torn down
  // when we flip `revealing` mid-effect.
  useEffect(() => {
    if (!solved) return;
    setRunning(false);
    setRevealing(true);
    tileRefs.current.forEach((el, value) => {
      gsap.fromTo(
        el,
        { filter: "brightness(1)" },
        {
          filter: "brightness(1.5)",
          duration: 0.4,
          yoyo: true,
          repeat: 1,
          ease: "sine.inOut",
          delay: (value / total) * 0.5,
        },
      );
    });
    if (navigator.vibrate) navigator.vibrate([20, 40, 20, 40, 20]);
    sfxWin();
    confetti({
      particleCount: 110,
      spread: 110,
      origin: { y: 0.55 },
      colors: ["#F5C518", "#FFFFFF", "#1E3A8A", "#FFD84A"],
    });
    setTimeout(() => {
      confetti({
        particleCount: 60,
        spread: 70,
        angle: 60,
        origin: { x: 0, y: 0.7 },
        colors: ["#F5C518", "#FFD84A"],
      });
      confetti({
        particleCount: 60,
        spread: 70,
        angle: 120,
        origin: { x: 1, y: 0.7 },
        colors: ["#F5C518", "#FFD84A"],
      });
    }, 300);
    const movesAtWin = moves;
    const secondsAtWin = seconds;
    const t = setTimeout(() => onComplete(movesAtWin, secondsAtWin), 2000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved]);

  const performSlide = useCallback(
    (idx: number, direction: "up" | "down" | "left" | "right") => {
      if (solved || revealing) return;
      if (!canMove(board, size, idx)) {
        const el = tileRefs.current.get(board[idx]);
        if (el) {
          gsap.fromTo(
            el,
            { x: direction === "left" || direction === "right" ? (direction === "left" ? -6 : 6) : 0, y: direction === "up" || direction === "down" ? (direction === "up" ? -6 : 6) : 0 },
            { x: 0, y: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" },
          );
        }
        sfxInvalid();
        return;
      }
      if (!running) setRunning(true);
      const next = slide(board, size, idx);
      setBoard(next);
      setMoves((m) => m + 1);

      const now = Date.now();
      let newCombo = 1;
      if (lastMoveAt && now - lastMoveAt < 900) {
        newCombo = combo + 1;
        setCombo(newCombo);
      } else {
        setCombo(1);
      }
      setLastMoveAt(now);

      sfxSlide();
      if (newCombo >= 3) {
        sfxCombo(newCombo);
        // screen shake on the board
        if (boardRef.current) {
          gsap.fromTo(
            boardRef.current,
            { x: -4 },
            {
              x: 0,
              duration: 0.45,
              ease: "elastic.out(1, 0.3)",
            },
          );
        }
        spawnCheer(boardRef.current, newCombo >= 5 ? "PERSIB!" : CHEER_WORDS[newCombo % CHEER_WORDS.length]);
      }

      if (navigator.vibrate) navigator.vibrate(8);
      lastInteract.current = now;
      setHintIdx(null);

      const movedValue = board[idx];
      const el = tileRefs.current.get(movedValue);
      if (el) {
        const dx = direction === "left" ? -8 : direction === "right" ? 8 : 0;
        const dy = direction === "up" ? -8 : direction === "down" ? 8 : 0;
        gsap.fromTo(
          el,
          { x: dx, y: dy, scale: 1.1, filter: "brightness(1.4)" },
          {
            x: 0,
            y: 0,
            scale: 1,
            filter: "brightness(1)",
            duration: 0.36,
            ease: "back.out(2.2)",
          },
        );
        // expanding ring ripple
        const rect = el.getBoundingClientRect();
        const ring = document.createElement("span");
        ring.style.cssText = `position:fixed;left:${rect.left + rect.width / 2}px;top:${rect.top + rect.height / 2}px;width:8px;height:8px;border-radius:999px;border:2px solid rgba(245,197,24,0.7);transform:translate(-50%,-50%) scale(1);pointer-events:none;z-index:50;`;
        document.body.appendChild(ring);
        gsap.to(ring, {
          scale: 14,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
          onComplete: () => ring.remove(),
        });
      }

      // tiny confetti burst at the slide tile
      const rect = el?.getBoundingClientRect();
      if (rect) {
        const ox = (rect.left + rect.width / 2) / window.innerWidth;
        const oy = (rect.top + rect.height / 2) / window.innerHeight;
        confetti({
          particleCount: 8,
          spread: 50,
          startVelocity: 18,
          ticks: 50,
          scalar: 0.6,
          origin: { x: ox, y: oy },
          colors: ["#F5C518", "#FFD84A", "#FFFFFF"],
          disableForReducedMotion: true,
        });
      }

      // bigger burst if this slide places a tile into its correct slot
      const slotR = Math.floor(idx / size);
      const slotC = idx % size;
      const targetR = Math.floor(board[idx] / size);
      const targetC = board[idx] % size;
      const targetEmptyIdx = next.indexOf(movedValue);
      const targetEmptyR = Math.floor(targetEmptyIdx / size);
      const targetEmptyC = targetEmptyIdx % size;
      if (targetEmptyR === targetR && targetEmptyC === targetC) {
        if (rect) {
          confetti({
            particleCount: 28,
            spread: 75,
            startVelocity: 30,
            scalar: 0.85,
            origin: {
              x: (rect.left + rect.width / 2) / window.innerWidth,
              y: (rect.top + rect.height / 2) / window.innerHeight,
            },
            colors: ["#F5C518", "#FFD84A", "#FFFFFF", "#1E3A8A"],
            disableForReducedMotion: true,
          });
        }
        if (navigator.vibrate) navigator.vibrate([5, 30, 5]);
        sfxCorrect();
        spawnCheer(boardRef.current, "+1");
      }
      // suppress unused-var lint
      void slotR;
      void slotC;
    },
    [board, size, solved, revealing, running, lastMoveAt],
  );

  const handleTileClick = useCallback(
    (idx: number) => {
      const emptyIdx = board.indexOf(-1);
      const dir: "up" | "down" | "left" | "right" =
        idx === emptyIdx - size
          ? "down"
          : idx === emptyIdx + size
          ? "up"
          : idx === emptyIdx - 1
          ? "right"
          : "left";
      performSlide(idx, dir);
    },
    [board, size, performSlide],
  );

  // arrow keys: move tile in the OPPOSITE direction into the empty slot
  // ← key → tile to the right of empty slides left into empty
  useEffect(() => {
    function onKey(ev: KeyboardEvent) {
      if (solved || revealing) return;
      const empty = board.indexOf(-1);
      const r = Math.floor(empty / size);
      const c = empty % size;
      let target = -1;
      let dir: "up" | "down" | "left" | "right" = "up";
      if (ev.key === "ArrowLeft" && c < size - 1) {
        target = empty + 1;
        dir = "left";
      } else if (ev.key === "ArrowRight" && c > 0) {
        target = empty - 1;
        dir = "right";
      } else if (ev.key === "ArrowUp" && r < size - 1) {
        target = empty + size;
        dir = "up";
      } else if (ev.key === "ArrowDown" && r > 0) {
        target = empty - size;
        dir = "down";
      } else {
        return;
      }
      ev.preventDefault();
      performSlide(target, dir);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [board, size, solved, revealing, performSlide]);

  function handleShuffle() {
    setBoard(shuffleBoard(size, shuffleMoves, Date.now()));
    setMoves(0);
    setSeconds(0);
    setCombo(0);
    setRunning(false);
    setRevealing(false);
    setHintIdx(null);
    lastInteract.current = Date.now();
  }

  function handlePeek() {
    const original = board;
    const solvedB: SlidingBoard = [];
    for (let i = 0; i < total - 1; i++) solvedB.push(i);
    solvedB.push(-1);
    setBoard(solvedB);
    setTimeout(() => setBoard(original), 1200);
  }

  const tilesByValue = useMemo(() => {
    const out: Array<{ value: number; row: number; col: number; idx: number }> = [];
    for (let i = 0; i < total; i++) {
      const value = board[i];
      if (value === -1) continue;
      out.push({ value, row: Math.floor(i / size), col: i % size, idx: i });
    }
    return out;
  }, [board, size, total]);

  function tileBgPosition(value: number): string {
    const originalRow = Math.floor(value / size);
    const originalCol = value % size;
    return `${(originalCol / Math.max(1, size - 1)) * 100}% ${(originalRow / Math.max(1, size - 1)) * 100}%`;
  }

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const correctCount = tilesByValue.filter(
    ({ value, row, col }) => row === Math.floor(value / size) && col === value % size,
  ).length;

  const boardCap = "min(92vw, 58vh, 560px)";

  if (!ready) {
    return (
      <div
        className="flex h-full w-full items-center justify-center"
        style={{ maxWidth: boardCap, margin: "0 auto" }}
      >
        <div
          className="aspect-square w-full rounded-xl"
          style={{
            background:
              "linear-gradient(160deg, rgba(30,41,59,0.85) 0%, rgba(15,23,42,0.95) 100%)",
            boxShadow:
              "inset 0 0 0 1px rgba(245,197,24,0.18), 0 30px 60px -16px rgba(0,0,0,0.7)",
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-2 sm:gap-3"
      style={{ maxWidth: boardCap, margin: "0 auto" }}
    >
      {/* HUD */}
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <div className="flex gap-4">
          <Stat label="Langkah" value={moves.toString()} />
          <Stat
            label="Waktu"
            value={`${mins}:${secs.toString().padStart(2, "0")}`}
            color="#fff"
          />
          <Stat
            label="Tepat"
            value={`${correctCount}/${total - 1}`}
            color="#F5C518"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handlePeek}
            className="rounded-md border border-white/15 px-3 py-1.5 text-xs uppercase tracking-widest text-white/70 transition hover:border-champion-gold/60 hover:text-champion-gold"
          >
            Intip
          </button>
          <button
            type="button"
            onClick={handleShuffle}
            className="rounded-md border border-champion-gold/40 bg-champion-gold/10 px-3 py-1.5 text-xs uppercase tracking-widest text-champion-gold transition hover:bg-champion-gold/20"
          >
            Acak
          </button>
        </div>
      </div>

      {/* Combo flash */}
      <div className="h-4">
        {combo >= 3 ? (
          <div
            key={combo}
            className="font-numeric"
            style={{
              fontSize: 14,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#F5C518",
              animation: "comboPop 600ms ease-out",
            }}
          >
            Combo ×{combo}
          </div>
        ) : null}
      </div>

      {/* Board */}
      <div
        ref={boardRef}
        className="relative aspect-square w-full overflow-hidden rounded-xl board-3d"
        style={{
          background:
            "linear-gradient(160deg, rgba(30,41,59,0.85) 0%, rgba(15,23,42,0.95) 100%)",
          boxShadow:
            "inset 0 0 0 1px rgba(245,197,24,0.18), inset 0 1px 0 rgba(255,255,255,0.06), 0 30px 60px -16px rgba(0,0,0,0.7), 0 0 100px -20px rgba(30,58,138,0.6)",
          transform: "perspective(900px) rotateX(2deg)",
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: `url(${imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            background:
              "radial-gradient(60% 60% at 50% 0%, rgba(30,58,138,0.4), transparent 60%)",
          }}
        />

        {/* Empty-slot magnet — pulsing gold ring + label */}
        {(() => {
          const emptyIdx = board.indexOf(-1);
          const er = Math.floor(emptyIdx / size);
          const ec = emptyIdx % size;
          return (
            <div
              className="pointer-events-none absolute"
              style={{
                left: `${(ec / size) * 100}%`,
                top: `${(er / size) * 100}%`,
                width: `${100 / size}%`,
                height: `${100 / size}%`,
                padding: 4,
                transition:
                  "left 280ms cubic-bezier(0.22,1,0.36,1), top 280ms cubic-bezier(0.22,1,0.36,1)",
                zIndex: 0,
              }}
            >
              <div
                className="h-full w-full rounded-lg"
                style={{
                  border: "2px dashed rgba(245,197,24,0.55)",
                  background:
                    "radial-gradient(circle, rgba(245,197,24,0.16), transparent 70%)",
                  boxShadow:
                    "inset 0 0 24px rgba(245,197,24,0.18), 0 0 18px rgba(245,197,24,0.18)",
                  animation: "emptyPulse 2.2s ease-in-out infinite",
                }}
              />
            </div>
          );
        })()}

        {tilesByValue.map(({ value, row, col, idx }) => {
          const originalRow = Math.floor(value / size);
          const originalCol = value % size;
          const isCorrect = row === originalRow && col === originalCol;
          const isHint = hintIdx === idx;
          return (
            <button
              key={value}
              type="button"
              ref={(el) => {
                if (el) tileRefs.current.set(value, el);
                else tileRefs.current.delete(value);
              }}
              onClick={() => handleTileClick(idx)}
              aria-label={`Tile ${value + 1}${isCorrect ? " (correct)" : ""}`}
              className="absolute select-none"
              style={{
                left: `${(col / size) * 100}%`,
                top: `${(row / size) * 100}%`,
                width: `${100 / size}%`,
                height: `${100 / size}%`,
                padding: 3,
                background: "transparent",
                border: 0,
                cursor: solved ? "default" : "pointer",
                transition:
                  "left 280ms cubic-bezier(0.22,1,0.36,1), top 280ms cubic-bezier(0.22,1,0.36,1)",
                zIndex: isHint ? 3 : 1,
              }}
            >
              <div
                className="tile-face relative h-full w-full overflow-hidden rounded-lg"
                style={{
                  backgroundImage: `url(${imageUrl})`,
                  backgroundSize: `${size * 100}% ${size * 100}%`,
                  backgroundPosition: tileBgPosition(value),
                  boxShadow: isCorrect
                    ? "inset 0 0 0 1.5px rgba(245,197,24,0.75), inset 0 0 18px rgba(245,197,24,0.25), 0 8px 18px -4px rgba(0,0,0,0.7)"
                    : isHint
                    ? "inset 0 0 0 1.5px rgba(245,197,24,0.9), 0 0 24px rgba(245,197,24,0.7)"
                    : "inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -2px 0 rgba(0,0,0,0.35), 0 8px 18px -4px rgba(0,0,0,0.65)",
                  animation: isHint ? "tilePulse 1.2s ease-in-out infinite" : undefined,
                }}
              >
                {/* glossy sheen */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-lg"
                  style={{
                    background:
                      "linear-gradient(150deg, rgba(255,255,255,0.18) 0%, transparent 35%, transparent 70%, rgba(0,0,0,0.18) 100%)",
                  }}
                />
                <span
                  className="absolute left-1.5 top-1 font-numeric"
                  style={{
                    fontSize: Math.max(10, 240 / size),
                    letterSpacing: "0.08em",
                    color: isCorrect ? "#F5C518" : "rgba(255,255,255,0.65)",
                    textShadow: "0 1px 2px rgba(0,0,0,0.7)",
                  }}
                >
                  {value + 1}
                </span>
              </div>
            </button>
          );
        })}

        {solved ? (
          <div
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2"
            style={{
              background:
                "radial-gradient(60% 60% at 50% 50%, rgba(245,197,24,0.22), transparent 70%)",
              animation: "solvedGlow 1.2s ease-out",
            }}
          >
            <div className="eyebrow text-champion-gold">Selesai · Solved</div>
            <div
              className="font-display text-white"
              style={{ fontSize: "clamp(22px, 4vw, 36px)", fontWeight: 700, letterSpacing: "-0.02em" }}
            >
              Babak ditaklukkan.
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex items-center gap-3 text-center text-[11px] uppercase tracking-[0.22em] text-white/45">
        <KeyHint label="↑ ↓ ← →" />
        <span>atau ketuk · or tap</span>
      </div>

      <style jsx>{`
        .board-3d :global(button) {
          transition:
            left 280ms cubic-bezier(0.22, 1, 0.36, 1),
            top 280ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .board-3d :global(button):hover .tile-face {
          transform: translateY(-2px) scale(1.02);
          filter: brightness(1.15);
        }
        .board-3d :global(.tile-face) {
          transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
            filter 220ms ease, box-shadow 220ms ease;
        }
        @keyframes comboPop {
          0% { transform: scale(0.6) translateY(6px); opacity: 0; }
          40% { transform: scale(1.15) translateY(0); opacity: 1; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        @keyframes solvedGlow {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes tilePulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.04); }
        }
        @keyframes emptyPulse {
          0%, 100% {
            transform: scale(1);
            box-shadow: inset 0 0 24px rgba(245,197,24,0.18), 0 0 18px rgba(245,197,24,0.15);
            border-color: rgba(245,197,24,0.45);
          }
          50% {
            transform: scale(0.96);
            box-shadow: inset 0 0 38px rgba(245,197,24,0.32), 0 0 38px rgba(245,197,24,0.4);
            border-color: rgba(245,197,24,0.85);
          }
        }
      `}</style>
    </div>
  );
}

function spawnCheer(host: HTMLElement | null, text: string) {
  if (typeof window === "undefined") return;
  const target = host ?? document.body;
  const rect = target.getBoundingClientRect();
  const el = document.createElement("div");
  const isHype = text === "PERSIB!" || text === "Maung!" || text === "Bobotoh!";
  el.textContent = text;
  el.style.cssText = `
    position: fixed;
    left: ${rect.left + rect.width / 2}px;
    top: ${rect.top + rect.height / 2}px;
    transform: translate(-50%, -50%);
    font-family: var(--font-anton), 'Anton', sans-serif;
    font-size: ${isHype ? "48px" : "28px"};
    letter-spacing: 0.04em;
    color: ${isHype ? "#F5C518" : "#FFFFFF"};
    text-shadow: 0 0 18px rgba(245,197,24,0.55), 0 4px 12px rgba(0,0,0,0.6);
    pointer-events: none;
    z-index: 60;
    will-change: transform, opacity;
  `;
  document.body.appendChild(el);
  gsap.fromTo(
    el,
    { opacity: 0, y: 10, scale: 0.6, rotate: isHype ? -6 : 0 },
    {
      opacity: 1,
      y: -40,
      scale: isHype ? 1.1 : 1,
      rotate: 0,
      duration: 0.6,
      ease: "back.out(2.2)",
      onComplete: () => {
        gsap.to(el, {
          y: -90,
          opacity: 0,
          scale: isHype ? 1.25 : 1.05,
          duration: 0.55,
          ease: "power2.in",
          onComplete: () => el.remove(),
        });
      },
    },
  );
}

function Stat({ label, value, color = "#F5C518" }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.22em] text-white/45">{label}</div>
      <div className="font-numeric text-2xl" style={{ color }}>
        {value}
      </div>
    </div>
  );
}

function KeyHint({ label }: { label: string }) {
  return (
    <span
      className="rounded border border-white/15 px-2 py-1 font-numeric text-white/70"
      style={{ letterSpacing: "0.12em", fontSize: 12 }}
    >
      {label}
    </span>
  );
}
