"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import confetti from "canvas-confetti";
import { GoldCTA } from "./CTAButton";
import { ShareSheet } from "./ShareSheet";
import { BD } from "@/lib/constants";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const PHASE_NAMES = ["Final", "Pull Back", "Shatter", "Mosaic", "Salam"] as const;
const PUZZLE_IMG = "https://picsum.photos/seed/persib-trophy-2026/720/720";

function tifoColorFor(r: number, c: number, rows: number, cols: number): string {
  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;
  const dx = c - cx;
  const dy = r - cy;
  const d = Math.sqrt(dx * dx + dy * dy);
  const R = Math.min(rows, cols) / 2;

  if (d > R * 0.78 && d < R * 0.92) return BD.gold;
  if (d > R * 0.55 && d <= R * 0.62) return BD.gold;
  if (d > R * 0.62 && d <= R * 0.78) return BD.white;
  if (d <= R * 0.55) {
    const starRow = r === Math.round(rows * 0.42);
    if (
      starRow &&
      (c === Math.round(cols * 0.42) ||
        c === Math.round(cols * 0.5) ||
        c === Math.round(cols * 0.58))
    )
      return BD.gold;
    if (Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6) return BD.gold;
    return BD.navy;
  }
  if (d > R * 0.92) {
    const sprinkle = ((r * 7 + c * 13) % 11) === 0;
    return sprinkle ? BD.blue2 : BD.blue;
  }
  return BD.blue;
}

export function TifoFinale() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageInnerRef = useRef<HTMLDivElement | null>(null);
  const tileFieldRef = useRef<HTMLDivElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const finaleRef = useRef<HTMLDivElement | null>(null);
  const smokeRef = useRef<HTMLDivElement | null>(null);
  const sparksRef = useRef<HTMLDivElement | null>(null);
  const tierBandsRef = useRef<HTMLDivElement | null>(null);
  const phase1Ref = useRef<HTMLDivElement | null>(null);
  const phase2Ref = useRef<HTMLDivElement | null>(null);
  const phase3Ref = useRef<HTMLDivElement | null>(null);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    if (!stageRef.current || !tileFieldRef.current) return;

    const ROWS = 12;
    const COLS = 16;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const isMobile = W < 768;

    const puzzleAreaW = Math.min(W * 0.6, 760);
    const tileSize = Math.floor(puzzleAreaW / COLS);
    const puzzleW = tileSize * COLS;
    const puzzleH = tileSize * ROWS;
    const puzzleX0 = (W - puzzleW) / 2;
    const puzzleY0 = (H - puzzleH) / 2;

    const tifoTile = Math.floor(tileSize * (isMobile ? 1.05 : 1.25));
    const tifoW = tifoTile * COLS;
    const tifoH = tifoTile * ROWS;
    const tifoX0 = (W - tifoW) / 2;
    const tifoY0 = (H - tifoH) / 2 - (isMobile ? 20 : 40);

    const tileEls: HTMLDivElement[] = [];
    const photoEls: HTMLDivElement[] = [];
    const tiles: Array<{
      startX: number;
      startY: number;
      endX: number;
      endY: number;
      scatterX: number;
      scatterY: number;
      rot: number;
    }> = [];

    const field = tileFieldRef.current;
    field.innerHTML = "";

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = document.createElement("div");
        tile.style.cssText = `position:absolute;top:0;left:0;width:${tileSize}px;height:${tileSize}px;background-color:${tifoColorFor(r, c, ROWS, COLS)};will-change:transform;`;

        const photo = document.createElement("div");
        photo.style.cssText = `position:absolute;inset:0;background-image:url(${PUZZLE_IMG});background-size:${puzzleW}px ${puzzleH}px;background-position:${-c * tileSize}px ${-r * tileSize}px;will-change:opacity;`;

        tile.appendChild(photo);
        field.appendChild(tile);

        const startX = puzzleX0 + c * tileSize;
        const startY = puzzleY0 + r * tileSize;
        const endX = tifoX0 + c * tifoTile;
        const endY = tifoY0 + r * tifoTile;

        const angleFromCenter = Math.atan2(r - (ROWS - 1) / 2, c - (COLS - 1) / 2);
        const noise = (Math.random() - 0.5) * 1.2;
        const angle = angleFromCenter + noise;
        const dist = (isMobile ? 220 : 340) + Math.random() * (isMobile ? 200 : 320);
        const scatterX = startX + Math.cos(angle) * dist;
        const scatterY = startY + Math.sin(angle) * dist - 60;
        const rot = (Math.random() - 0.5) * 540;

        gsap.set(tile, { x: startX, y: startY, rotation: 0, scale: 1 });

        tileEls.push(tile);
        photoEls.push(photo);
        tiles.push({ startX, startY, endX, endY, scatterX, scatterY, rot });
      }
    }

    const tifoScale = tifoTile / tileSize;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        tileEls.forEach((el, i) => {
          gsap.set(el, { x: tiles[i].endX, y: tiles[i].endY, scale: tifoScale });
        });
        gsap.set(photoEls, { opacity: 0 });
        gsap.set(bgRef.current, { opacity: 1, scale: 1 });
        gsap.set(tierBandsRef.current, { opacity: 1 });
        gsap.set(smokeRef.current, { opacity: 0.7 });
        gsap.set(sparksRef.current, { opacity: 1 });
        gsap.set(finaleRef.current?.children ?? null, { opacity: 1 });
        setPhaseIdx(4);
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: stageRef.current,
          start: "top top",
          end: "+=3600",
          scrub: 1.2,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            const idx = p < 0.08 ? 0 : p < 0.22 ? 1 : p < 0.48 ? 2 : p < 0.82 ? 3 : 4;
            setPhaseIdx(idx);
          },
        },
      });

      tl.fromTo(phase1Ref.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, 0.15);
      tl.to(phase1Ref.current, { opacity: 0, y: -20, duration: 0.4 }, 1.2);
      tl.to(stageInnerRef.current, { scale: 0.88, duration: 1.5, ease: "power2.inOut" }, 0);
      tl.to(bgRef.current, { opacity: 0.6, scale: 1.05, duration: 2 }, 0.2);
      tl.to(tierBandsRef.current, { opacity: 1, duration: 1.5 }, 0.5);

      tl.fromTo(phase2Ref.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, 1.7);
      tl.to(phase2Ref.current, { opacity: 0, y: -20, duration: 0.4 }, 3.4);
      tl.to(
        tileEls,
        {
          x: (i: number) => tiles[i].scatterX,
          y: (i: number) => tiles[i].scatterY,
          rotation: (i: number) => tiles[i].rot,
          rotationX: () => (Math.random() - 0.5) * 90,
          rotationY: () => (Math.random() - 0.5) * 90,
          scale: 1.2,
          duration: 2.4,
          ease: "power2.out",
          stagger: { amount: 0.7, from: "center" },
        },
        1.5,
      );
      // camera tilt during shatter
      tl.to(
        stageInnerRef.current,
        { rotationX: 6, rotationY: -4, duration: 1.5, ease: "power2.inOut" },
        1.5,
      );
      tl.to(
        stageInnerRef.current,
        { rotationX: 0, rotationY: 0, duration: 1.5, ease: "power2.inOut" },
        4,
      );
      tl.to(
        stageInnerRef.current,
        {
          keyframes: [
            { x: -6, y: 4, duration: 0.08 },
            { x: 8, y: -3, duration: 0.08 },
            { x: -4, y: -6, duration: 0.08 },
            { x: 5, y: 5, duration: 0.08 },
            { x: 0, y: 0, duration: 0.1 },
          ],
          ease: "power1.inOut",
        },
        2.3,
      );
      tl.to(bgRef.current, { opacity: 1, duration: 1 }, 2.2);

      tl.fromTo(phase3Ref.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, 4.0);
      tl.to(phase3Ref.current, { opacity: 0, y: -20, duration: 0.4 }, 6.4);
      tl.to(stageInnerRef.current, { scale: 1, duration: 2.5, ease: "power2.inOut" }, 4);
      tl.to(
        tileEls,
        {
          x: (i: number) => tiles[i].endX,
          y: (i: number) => tiles[i].endY,
          rotation: 0,
          rotationX: 0,
          rotationY: 0,
          scale: tifoScale,
          duration: 3,
          ease: "power3.inOut",
          stagger: { amount: 0.8, from: "random" },
        },
        4,
      );
      tl.to(
        photoEls,
        { opacity: 0, duration: 1.6, ease: "power2.in", stagger: { amount: 0.6, from: "random" } },
        5.4,
      );
      tl.to(bgRef.current, { opacity: 0.45, duration: 1.2 }, 5.5);

      tl.to(sparksRef.current, { opacity: 1, duration: 0.6 }, 7.2);
      tl.to(smokeRef.current, { opacity: 0.75, duration: 1.2 }, 7.3);

      const finaleEl = finaleRef.current;
      if (finaleEl) {
        tl.fromTo(
          finaleEl.querySelector(".finale-eyebrow"),
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
          7.6,
        );
        tl.fromTo(
          finaleEl.querySelector("h2"),
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
          7.7,
        );
        tl.fromTo(
          finaleEl.querySelector(".finale-mirror"),
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
          7.9,
        );
        tl.fromTo(
          finaleEl.querySelector(".finale-cta"),
          { opacity: 0, y: 24, scale: 0.92 },
          { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(1.4)" },
          8.0,
        );
        tl.fromTo(
          finaleEl.querySelector(".finale-hashtag"),
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.5 },
          8.3,
        );
      }
    }, stageRef);

    return () => {
      ctx.revert();
    };
  }, []);

  // continuous confetti while in Salam phase
  useEffect(() => {
    if (phaseIdx !== 4) return;
    const interval = setInterval(() => {
      confetti({
        particleCount: 22,
        spread: 90,
        startVelocity: 45,
        origin: { x: Math.random(), y: Math.random() * 0.25 },
        colors: ["#F5C518", "#FFFFFF", "#1E3A8A", "#FFD84A"],
        disableForReducedMotion: true,
      });
    }, 320);
    // dramatic opening cannons
    confetti({
      particleCount: 80,
      angle: 60,
      spread: 70,
      origin: { x: 0, y: 0.7 },
      colors: ["#F5C518", "#FFD84A", "#FFFFFF"],
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: 80,
      angle: 120,
      spread: 70,
      origin: { x: 1, y: 0.7 },
      colors: ["#F5C518", "#FFD84A", "#FFFFFF"],
      disableForReducedMotion: true,
    });
    return () => clearInterval(interval);
  }, [phaseIdx]);

  function handleShare() {
    setShareOpen(true);
  }

  return (
    <>
      {/* Intro before pinned stage */}
      <section className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 text-center">
        <div className="eyebrow text-champion-gold/90">Keping Terakhir</div>
        <h2
          className="font-display mt-3 max-w-2xl text-white"
          style={{ fontSize: "clamp(32px, 6vw, 64px)", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.04 }}
        >
          Keping terakhir telah terpasang.
        </h2>
        <p className="english-mirror font-display mt-2" style={{ fontSize: "clamp(16px, 2vw, 22px)" }}>
          The final piece is placed.
        </p>
        <div className="scroll-bob mt-12 h-10 w-6 rounded-full border border-white/30">
          <div className="mx-auto mt-2 h-2 w-px bg-white/60" />
        </div>
      </section>

      {/* Era timeline — scroll-driven photo chapters */}
      <EraTimeline />


      {/* Pinned cinematic stage */}
      <div
        ref={stageRef}
        id="stage"
        className="relative h-screen w-full overflow-hidden"
        style={{ background: BD.navy }}
      >
        {/* Aerial stadium background */}
        <div
          ref={bgRef}
          id="bgStadium"
          className="absolute inset-0"
          style={{
            opacity: 0,
            backgroundImage: `url(https://picsum.photos/seed/persib-aerial-stadium/1600/900)`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "saturate(0.6) brightness(0.45)",
            transform: "scale(1)",
          }}
        />
        {/* Tier bands */}
        <div
          ref={tierBandsRef}
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: 0,
            backgroundImage:
              "repeating-linear-gradient(180deg, transparent 0 22px, rgba(255,255,255,0.04) 22px 23px)",
            mixBlendMode: "screen",
          }}
        />
        {/* Smoke flares (corners, roar-red) */}
        <div ref={smokeRef} className="pointer-events-none absolute inset-0" style={{ opacity: 0 }}>
          <div
            className="absolute"
            style={{
              left: -80,
              bottom: -80,
              width: 320,
              height: 320,
              borderRadius: 999,
              background: "radial-gradient(circle, rgba(220,38,38,0.65), transparent 65%)",
              filter: "blur(20px)",
              animation: "smokeDrift 4s ease-in-out infinite",
            }}
          />
          <div
            className="absolute"
            style={{
              right: -80,
              bottom: -80,
              width: 320,
              height: 320,
              borderRadius: 999,
              background: "radial-gradient(circle, rgba(220,38,38,0.55), transparent 65%)",
              filter: "blur(20px)",
              animation: "smokeDrift 5s ease-in-out infinite 1s",
            }}
          />
        </div>
        {/* Ambient sparks */}
        <div ref={sparksRef} className="pointer-events-none absolute inset-0" style={{ opacity: 0 }} />

        <div
          ref={stageInnerRef}
          className="absolute inset-0"
          style={{ perspective: "1200px", transformStyle: "preserve-3d" }}
        >
          <div ref={tileFieldRef} className="absolute inset-0" />
        </div>

        {/* Phase pill */}
        <div className="pointer-events-none fixed left-1/2 top-20 z-20 -translate-x-1/2">
          <div
            className="inline-flex items-center gap-3 rounded-full border border-champion-gold/35 bg-champion-gold/10 px-3.5 py-1.5 text-champion-gold"
            style={{ fontSize: 10, letterSpacing: "0.24em", textTransform: "uppercase", fontWeight: 600 }}
          >
            <span className="font-numeric" style={{ letterSpacing: "0.1em" }}>
              Phase {phaseIdx + 1}
            </span>
            <span className="h-2.5 w-px bg-champion-gold/35" />
            <span>{PHASE_NAMES[phaseIdx]}</span>
            <span className="ml-1 inline-flex gap-1">
              {PHASE_NAMES.map((_, i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full transition"
                  style={{
                    background: i === phaseIdx ? "#F5C518" : "rgba(245,197,24,0.22)",
                    boxShadow: i === phaseIdx ? "0 0 10px rgba(245,197,24,0.7)" : "none",
                  }}
                />
              ))}
            </span>
          </div>
        </div>

        {/* Side phase ticker */}
        <div className="pointer-events-none fixed right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-4 lg:flex">
          {PHASE_NAMES.map((name, i) => (
            <div key={name} className="flex items-center gap-2 justify-end">
              <span
                className="text-xs uppercase"
                style={{
                  letterSpacing: "0.2em",
                  color: i === phaseIdx ? "#F5C518" : "rgba(255,255,255,0.35)",
                }}
              >
                {name}
              </span>
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  background: i === phaseIdx ? "#F5C518" : "rgba(255,255,255,0.25)",
                  boxShadow: i === phaseIdx ? "0 0 10px rgba(245,197,24,0.7)" : "none",
                  transform: i === phaseIdx ? "scale(1.3)" : "scale(1)",
                  transition: "transform 200ms",
                }}
              />
            </div>
          ))}
        </div>

        {/* Phase labels */}
        <div
          ref={phase1Ref}
          className="pointer-events-none absolute bottom-24 left-1/2 -translate-x-1/2 text-center"
          style={{ opacity: 0 }}
        >
          <div className="eyebrow text-champion-gold/90">Tarik Kamera</div>
          <h2
            className="font-display mt-1 text-white"
            style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em" }}
          >
            Stadion mengembang.
          </h2>
        </div>
        <div
          ref={phase2Ref}
          className="pointer-events-none absolute bottom-24 left-1/2 -translate-x-1/2 text-center"
          style={{ opacity: 0 }}
        >
          <div className="eyebrow text-champion-gold/90">Pecah</div>
          <h2 className="font-display mt-1 text-white" style={{ fontSize: 32, fontWeight: 700 }}>
            Keping-keping beterbangan.
          </h2>
        </div>
        <div
          ref={phase3Ref}
          className="pointer-events-none absolute bottom-24 left-1/2 -translate-x-1/2 text-center"
          style={{ opacity: 0 }}
        >
          <div className="eyebrow text-champion-gold/90">Mosaik</div>
          <h2 className="font-display mt-1 text-white" style={{ fontSize: 32, fontWeight: 700 }}>
            Tifo terbentuk.
          </h2>
        </div>

        {/* Finale text overlay */}
        <div
          ref={finaleRef}
          className="pointer-events-auto absolute bottom-10 left-1/2 z-10 -translate-x-1/2 text-center w-[min(94vw,720px)]"
        >
          <div className="finale-eyebrow eyebrow text-champion-gold" style={{ opacity: 0 }}>
            Salam Persib
          </div>
          <h2
            className="font-display mt-3 text-white"
            style={{ opacity: 0, fontSize: "clamp(32px, 6vw, 64px)", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.04 }}
          >
            Salam Persib. Selamanya.
          </h2>
          <p
            className="finale-mirror english-mirror font-display mt-1"
            style={{ opacity: 0, fontSize: 18 }}
          >
            Hail Persib. Forever.
          </p>
          <div className="finale-cta mt-6" style={{ opacity: 0 }}>
            <GoldCTA mirror="Share The Dynasty" onClick={handleShare}>
              Bagikan Dinasti
            </GoldCTA>
          </div>
          <div
            className="finale-hashtag mt-4 inline-flex items-center gap-2 text-xs uppercase text-white/55"
            style={{ opacity: 0, letterSpacing: "0.3em" }}
          >
            <span className="h-px w-8 bg-white/20" />
            <span>#BLUEDYNASTY2026</span>
            <span className="h-px w-8 bg-white/20" />
          </div>
        </div>
      </div>

      {/* Outro */}
      <section className="relative flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
        <p
          className="font-display max-w-2xl text-white/85"
          style={{ fontSize: 26, fontStyle: "italic", lineHeight: 1.35 }}
        >
          “Tiga tahun. Satu nyanyian. Bandung tetap biru — selamanya.”
        </p>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="inline-flex items-center gap-2 rounded-md border border-white/15 px-5 py-2.5 text-sm uppercase tracking-widest text-white/80 transition hover:text-white"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
          Putar Ulang · Replay
        </button>
      </section>

      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} />

      <style jsx>{`
        @keyframes smokeDrift {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.55; }
          50% { transform: translate(-12px, -8px) scale(1.08); opacity: 0.85; }
        }
      `}</style>
    </>
  );
}

/* ─────────────────────────────────────────────────────────
   Era Timeline — three-chapter scroll-driven photo reveal
   2024 → 2025 → 2026, each pinned with character split-text
   ───────────────────────────────────────────────────────── */
function EraTimeline() {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!wrapRef.current) return;
    const ctx = gsap.context(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const chapters = gsap.utils.toArray<HTMLElement>(".era-chapter");

      chapters.forEach((ch, i) => {
        const photo = ch.querySelector<HTMLElement>(".era-photo");
        const headline = ch.querySelector<HTMLElement>(".era-headline");
        const year = ch.querySelector<HTMLElement>(".era-year");
        const chars = ch.querySelectorAll<HTMLElement>(".era-char");

        if (reduced) {
          gsap.set([photo, headline, year, ...Array.from(chars)], { opacity: 1, y: 0, scale: 1 });
          return;
        }

        // photo parallax + zoom
        if (photo) {
          gsap.fromTo(
            photo,
            { scale: 1.18, y: 30 },
            {
              scale: 1,
              y: -20,
              ease: "none",
              scrollTrigger: {
                trigger: ch,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            },
          );
        }

        // year number tilts in
        if (year) {
          gsap.fromTo(
            year,
            { opacity: 0, y: 80, rotateX: -40 },
            {
              opacity: 1,
              y: 0,
              rotateX: 0,
              ease: "expo.out",
              duration: 1.4,
              scrollTrigger: {
                trigger: ch,
                start: "top 70%",
                toggleActions: "play none none reverse",
              },
            },
          );
        }

        // headline character split reveal
        if (chars.length) {
          gsap.fromTo(
            chars,
            { opacity: 0, y: 40, rotateX: -30 },
            {
              opacity: 1,
              y: 0,
              rotateX: 0,
              duration: 0.9,
              ease: "back.out(1.6)",
              stagger: 0.025,
              scrollTrigger: {
                trigger: ch,
                start: "top 65%",
                toggleActions: "play none none reverse",
              },
            },
          );
        }

        void i;
      });
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  const eras = [
    {
      year: 2024,
      seed: "persib-2024-title",
      eyebrow: "Babak I · Juara",
      headline: "Mahkota pertama kembali.",
      mirror: "The first crown returns.",
    },
    {
      year: 2025,
      seed: "persib-2025-backtoback",
      eyebrow: "Babak II · Back-to-Back",
      headline: "Bandung berdiri dua kali.",
      mirror: "Bandung stands twice.",
    },
    {
      year: 2026,
      seed: "persib-2026-treble",
      eyebrow: "Babak III · Dinasti",
      headline: "Tiga tahun, satu nyanyian.",
      mirror: "Three years, one anthem.",
    },
  ];

  return (
    <div ref={wrapRef} className="relative w-full">
      {eras.map((era) => (
        <section
          key={era.year}
          className="era-chapter relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-deep-navy"
        >
          <div
            className="era-photo absolute inset-0"
            style={{
              backgroundImage: `url(https://picsum.photos/seed/${era.seed}/1600/900)`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              filter: "saturate(0.65) contrast(1.05) brightness(0.5)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(15,23,42,0.55) 0%, rgba(15,23,42,0.85) 70%, #0F172A 100%)",
            }}
          />
          <div className="grain" />
          <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center gap-4 px-6 text-center">
            <div className="eyebrow text-champion-gold">{era.eyebrow}</div>
            <div
              className="era-year font-numeric"
              style={{
                fontSize: "clamp(120px, 22vw, 280px)",
                lineHeight: 0.9,
                color: "rgba(245,197,24,0.92)",
                textShadow: "0 0 60px rgba(245,197,24,0.45)",
                letterSpacing: "0.02em",
              }}
            >
              {era.year}
            </div>
            <h2
              className="era-headline font-display max-w-3xl text-white"
              style={{
                fontSize: "clamp(28px, 5vw, 56px)",
                fontWeight: 700,
                letterSpacing: "-0.02em",
                lineHeight: 1.05,
              }}
            >
              {era.headline.split("").map((ch, i) => (
                <span
                  key={i}
                  className="era-char inline-block"
                  style={{ whiteSpace: ch === " " ? "pre" : undefined }}
                >
                  {ch}
                </span>
              ))}
            </h2>
            <p
              className="english-mirror font-display"
              style={{ fontSize: "clamp(15px, 1.8vw, 20px)" }}
            >
              {era.mirror}
            </p>
          </div>
        </section>
      ))}
    </div>
  );
}

