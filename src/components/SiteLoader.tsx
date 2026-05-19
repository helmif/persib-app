"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

export function SiteLoader() {
  // Always show on full page load. SPA navigation doesn't remount this (it's in the root layout).
  const [show, setShow] = useState<boolean>(true);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const yearRef = useRef<HTMLSpanElement | null>(null);
  const particlesRef = useRef<HTMLDivElement | null>(null);
  const crestRef = useRef<SVGSVGElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!show) return;
    const root = rootRef.current;
    const year = yearRef.current;
    const particles = particlesRef.current;
    const crest = crestRef.current;
    const bar = barRef.current;
    if (!root || !year || !particles || !crest || !bar) return;

    // particle field assembles into a circle outline
    const N = 64;
    const PR = 70;
    const dots: HTMLSpanElement[] = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const tx = Math.cos(a) * PR;
      const ty = Math.sin(a) * PR;
      const el = document.createElement("span");
      el.style.cssText = `
        position:absolute; left:50%; top:50%;
        width:6px; height:6px; border-radius:999px;
        background:#F5C518; box-shadow:0 0 10px rgba(245,197,24,0.7);
        margin-left:-3px; margin-top:-3px;
        --tx:${tx}px; --ty:${ty}px;
      `;
      particles.appendChild(el);
      dots.push(el);
      gsap.set(el, {
        x: (Math.random() - 0.5) * 600,
        y: (Math.random() - 0.5) * 600,
        opacity: 0,
        scale: 0.2,
      });
    }

    gsap.set(crest, { opacity: 0, scale: 0.6 });
    gsap.set(year, { opacity: 0 });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.to(root, {
          yPercent: -100,
          duration: 0.8,
          ease: "expo.inOut",
          onComplete: () => setShow(false),
        });
      },
    });

    tl.to(dots, {
      opacity: 1,
      scale: 1,
      x: (i) => Math.cos((i / N) * Math.PI * 2) * PR,
      y: (i) => Math.sin((i / N) * Math.PI * 2) * PR,
      duration: 1,
      ease: "expo.out",
      stagger: { amount: 0.5, from: "random" },
    });

    // year ticker 2024 → 2025 → 2026
    tl.add(() => {
      year.style.opacity = "1";
      const years = ["2024", "2025", "2026"];
      let i = 0;
      year.textContent = years[i];
      const id = setInterval(() => {
        i++;
        if (i >= years.length) {
          clearInterval(id);
          return;
        }
        year.textContent = years[i];
        gsap.fromTo(year, { scale: 1.18 }, { scale: 1, duration: 0.35, ease: "back.out(2)" });
      }, 360);
    }, "-=0.3");

    tl.to(dots, {
      opacity: 0,
      x: 0,
      y: 0,
      scale: 0,
      duration: 0.5,
      ease: "power2.in",
      stagger: { amount: 0.2, from: "random" },
    }, "+=0.9");

    tl.to(crest, { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.6)" }, "-=0.3");

    tl.to(bar, { width: "100%", duration: 0.5, ease: "power2.inOut" }, "-=0.4");

    tl.to({}, { duration: 0.2 });

    return () => {
      tl.kill();
    };
  }, [show]);

  if (!show) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[9990] flex flex-col items-center justify-center"
      style={{ background: "#0F172A" }}
      aria-hidden
    >
      <div className="grain" />
      <div
        className="relative grid place-items-center"
        style={{ width: 220, height: 220 }}
      >
        <div ref={particlesRef} className="absolute inset-0" />
        <svg ref={crestRef} width="96" height="96" viewBox="0 0 64 64">
          <defs>
            <linearGradient id="loader-blue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2A4FA5" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <path
            d="M32 3 L57 11 L57 31 C57 47 46 57 32 61 C18 57 7 47 7 31 L7 11 Z"
            fill="url(#loader-blue)"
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
      </div>

      <div className="mt-10 flex items-baseline gap-3">
        <span
          className="eyebrow text-champion-gold"
          style={{ letterSpacing: "0.32em" }}
        >
          The Blue Dynasty
        </span>
      </div>
      <span
        ref={yearRef}
        className="font-numeric mt-2"
        style={{
          fontSize: 56,
          color: "#F5C518",
          letterSpacing: "0.04em",
          textShadow: "0 0 32px rgba(245,197,24,0.45)",
        }}
      >
        2024
      </span>

      <div className="mt-12 h-px w-48 overflow-hidden bg-white/10">
        <div
          ref={barRef}
          className="h-full"
          style={{ width: "0%", background: "linear-gradient(90deg, #1E3A8A, #F5C518)" }}
        />
      </div>
    </div>
  );
}
