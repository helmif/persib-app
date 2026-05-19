"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CTAButton } from "./CTAButton";
import { HeadlineBlock } from "./HeadlineBlock";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type GatewaySectionProps = {
  onBegin: () => void;
};

export function GatewaySection({ onBegin }: GatewaySectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const vaultRef = useRef<HTMLDivElement | null>(null);
  const [unlocking, setUnlocking] = useState(false);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        vaultRef.current,
        { scale: 0.7, opacity: 0.0 },
        {
          scale: 1,
          opacity: 1,
          ease: "expo.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            end: "center center",
            scrub: 0.8,
          },
        },
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  function handleBegin() {
    setUnlocking(true);
    if (vaultRef.current) {
      gsap.to(vaultRef.current, { rotate: 90, scale: 1.4, opacity: 0, duration: 1.2, ease: "expo.in" });
    }
    setTimeout(onBegin, 900);
  }

  return (
    <section
      ref={sectionRef}
      id="gateway"
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-deep-navy"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 50%, rgba(30,58,138,0.5), transparent 70%), linear-gradient(180deg, #0F172A, #0a1024)",
        }}
      />
      <div className="grain" />

      <div className="relative z-10 flex flex-col items-center gap-12 px-6 text-center">
        <HeadlineBlock
          eyebrow="Gerbang · Gateway"
          headline="Buka ruang ganti."
          mirror="Open the locker room."
          align="center"
          size="md"
          maxWidth={680}
        />

        <div
          ref={vaultRef}
          className="relative grid place-items-center"
          style={{ width: 320, height: 320 }}
        >
          {/* Concentric pulse rings */}
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="absolute inset-0 rounded-full border border-champion-gold/30"
              style={{
                transform: `scale(${1 - i * 0.12})`,
                animation: `goldPulse ${2.4 + i * 0.4}s var(--ease-out-expo) ${i * 0.3}s infinite`,
              }}
            />
          ))}
          {/* Vault body */}
          <div
            className="relative grid place-items-center rounded-full"
            style={{
              width: 240,
              height: 240,
              background:
                "radial-gradient(circle at 50% 30%, #2A4FA5, #1E3A8A 60%, #0F172A 100%)",
              boxShadow:
                "inset 0 4px 24px rgba(255,255,255,0.06), inset 0 -8px 32px rgba(0,0,0,0.6), 0 30px 60px -20px rgba(0,0,0,0.8)",
            }}
          >
            {/* tick marks */}
            <svg className="absolute inset-0" viewBox="0 0 240 240">
              {Array.from({ length: 24 }).map((_, i) => {
                const a = (i / 24) * Math.PI * 2;
                const r1 = 108;
                const r2 = 116;
                const fix = (n: number) => n.toFixed(3);
                return (
                  <line
                    key={i}
                    x1={fix(120 + Math.cos(a) * r1)}
                    y1={fix(120 + Math.sin(a) * r1)}
                    x2={fix(120 + Math.cos(a) * r2)}
                    y2={fix(120 + Math.sin(a) * r2)}
                    stroke="rgba(245,197,24,0.55)"
                    strokeWidth="1.2"
                  />
                );
              })}
            </svg>
            <div
              className="rounded-full"
              style={{
                width: 84,
                height: 84,
                background: "linear-gradient(180deg, #FFD84A, #F5C518 60%, #C99B0E)",
                boxShadow: "inset 0 2px 4px rgba(255,255,255,0.5), 0 0 32px rgba(245,197,24,0.5)",
              }}
            />
            <div
              className="absolute"
              style={{
                bottom: -10,
                background: "rgba(15,23,42,0.85)",
                border: "1px solid rgba(245,197,24,0.4)",
                padding: "4px 12px",
                borderRadius: 999,
                fontSize: 10,
                letterSpacing: "0.2em",
                color: "#F5C518",
                textTransform: "uppercase",
                fontWeight: 600,
              }}
            >
              Terkunci
            </div>
          </div>
        </div>

        <CTAButton glow size="lg" mirror="Begin Challenge" onClick={handleBegin}>
          {unlocking ? "Membuka…" : "Mulai Tantangan"}
        </CTAButton>
      </div>
    </section>
  );
}
