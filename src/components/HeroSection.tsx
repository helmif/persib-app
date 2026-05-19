"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { StadiumBg } from "./StadiumBg";
import { YearStripVertical } from "./YearStripVertical";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      gsap.fromTo(
        headlineRef.current,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", delay: 0.2 },
      );

      if (reduced) return;

      gsap.to(bgRef.current, {
        scale: 1.08,
        yPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
      gsap.to(headlineRef.current, {
        yPercent: -20,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[100svh] w-full overflow-hidden bg-deep-navy"
      id="hero"
    >
      <div ref={bgRef} className="absolute inset-0">
        <StadiumBg seed="persib-stadium-hero" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-7xl flex-col justify-end px-6 pb-24 pt-24 sm:pb-32 lg:px-12 lg:pb-40">
        <div ref={headlineRef} className="max-w-3xl">
          <div
            className="font-body mb-4 text-champion-gold"
            style={{
              fontSize: "clamp(10px, 1.1vw, 12px)",
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              fontWeight: 600,
            }}
          >
            2024 · 2025 · 2026
          </div>
          <h1
            className="font-display m-0 text-white"
            style={{
              fontSize: "clamp(40px, 7vw, 88px)",
              lineHeight: 1.02,
              fontWeight: 700,
              letterSpacing: "-0.025em",
              textWrap: "balance",
            }}
          >
            Tiga Tahun. Satu Dinasti.
          </h1>
          <p
            className="english-mirror font-display mt-2"
            style={{
              fontSize: "clamp(16px, 2.2vw, 28px)",
              lineHeight: 1.2,
            }}
          >
            Three years. One dynasty.
          </p>
          <p
            className="mt-6 max-w-xl text-white/70"
            style={{ fontSize: "clamp(14px, 1.4vw, 18px)", lineHeight: 1.55 }}
          >
            Maung Bandung tak pernah surut. Gulir untuk merasakan dinasti — dari kemenangan
            pertama hingga gemuruh tifo Bobotoh.
          </p>
        </div>
      </div>

      <div className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 md:right-10 lg:block">
        <YearStripVertical active={2026} />
      </div>

      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-center">
        <div className="eyebrow mb-2 text-white/55" style={{ letterSpacing: "0.22em" }}>
          Gulir · Scroll
        </div>
        <div className="scroll-bob mx-auto h-9 w-5 rounded-full border border-white/25">
          <div className="mx-auto mt-1.5 h-2 w-px bg-white/60" />
        </div>
      </div>
    </section>
  );
}
