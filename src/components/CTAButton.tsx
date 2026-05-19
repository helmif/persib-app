"use client";

import { ReactNode, useEffect, useRef } from "react";
import { gsap } from "gsap";

type CTAButtonProps = {
  children: ReactNode;
  mirror?: string;
  secondary?: boolean;
  glow?: boolean;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  type?: "button" | "submit";
};

export function CTAButton({
  children,
  mirror,
  secondary = false,
  glow = false,
  size = "md",
  onClick,
  type = "button",
}: CTAButtonProps) {
  const h = size === "lg" ? 64 : size === "sm" ? 44 : 56;
  const fs = size === "lg" ? 16 : size === "sm" ? 13 : 15;
  const px = size === "lg" ? 36 : size === "sm" ? 22 : 28;

  const btnRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (secondary) return;
    const el = btnRef.current;
    if (!el || typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
    function onMove(ev: MouseEvent) {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = ev.clientX - cx;
      const dy = ev.clientY - cy;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const pull = Math.max(0, 1 - distance / 140);
      if (pull <= 0) {
        xTo(0);
        yTo(0);
        return;
      }
      xTo(dx * 0.25 * pull);
      yTo(dy * 0.25 * pull);
    }
    function onLeave() {
      xTo(0);
      yTo(0);
    }
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseout", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseout", onLeave);
    };
  }, [secondary]);

  return secondary ? (
    <button
      type={type}
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg text-white/85 transition hover:scale-[1.02] hover:text-white active:scale-[0.98]"
      style={{
        height: h,
        padding: `0 ${px}px`,
        fontSize: fs,
        fontWeight: 600,
        letterSpacing: "0.02em",
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.16)",
        background: "transparent",
      }}
    >
      {children}
    </button>
  ) : (
    <button
      ref={btnRef}
      type={type}
      onClick={onClick}
      data-cursor="click"
      data-cursor-label="Klik"
      className={`bd-cta group relative inline-flex cursor-pointer items-center gap-3.5 rounded-lg text-white ${glow ? "gold-pulse" : ""}`}
      style={{
        height: h,
        padding: `0 ${px}px`,
        fontSize: fs,
        fontWeight: 600,
        letterSpacing: "0.02em",
        background: "linear-gradient(180deg, #2A4FA5 0%, #1E3A8A 100%)",
        boxShadow: glow
          ? "0 0 0 1px rgba(245,197,24,0.6), 0 0 40px rgba(245,197,24,0.45), 0 18px 36px -12px rgba(0,0,0,0.7)"
          : "0 10px 24px -8px rgba(0,0,0,0.6)",
      }}
    >
      {/* sheen sweep */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg"
      >
        <span
          className="bd-cta-sheen absolute inset-y-0 -left-1/3 w-1/3"
          style={{
            background:
              "linear-gradient(110deg, transparent, rgba(255,255,255,0.35), transparent)",
            transform: "skewX(-20deg)",
          }}
        />
      </span>
      <span className="inline-flex flex-col items-start gap-px">
        <span>{children}</span>
        {mirror ? (
          <span
            className="font-display italic text-white/55"
            style={{ fontSize: Math.max(10, fs - 4), fontWeight: 400 }}
          >
            {mirror}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden
        className="bd-cta-arrow text-champion-gold"
        style={{ fontSize: fs + 2 }}
      >
        →
      </span>
      <style jsx>{`
        .bd-cta {
          transition:
            transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 240ms ease,
            filter 240ms ease;
        }
        .bd-cta:hover {
          transform: translateY(-3px) scale(1.03);
          filter: brightness(1.12);
          box-shadow:
            0 0 0 1px rgba(245, 197, 24, 0.9),
            0 0 64px rgba(245, 197, 24, 0.6),
            0 28px 56px -16px rgba(0, 0, 0, 0.75);
        }
        .bd-cta:active {
          transform: translateY(-1px) scale(0.99);
        }
        .bd-cta-arrow {
          display: inline-block;
          transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .bd-cta:hover .bd-cta-arrow {
          transform: translateX(6px);
        }
        .bd-cta-sheen {
          animation: bdCtaSheen 3.4s ease-in-out infinite;
        }
        @keyframes bdCtaSheen {
          0% { transform: translateX(0) skewX(-20deg); opacity: 0; }
          20% { opacity: 1; }
          60% { transform: translateX(420%) skewX(-20deg); opacity: 0; }
          100% { transform: translateX(420%) skewX(-20deg); opacity: 0; }
        }
      `}</style>
    </button>
  );
}

type GoldCTAProps = {
  children: ReactNode;
  mirror?: string;
  onClick?: () => void;
  icon?: "share" | "replay";
};

export function GoldCTA({ children, mirror, onClick, icon = "share" }: GoldCTAProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-3.5 rounded-lg uppercase"
      style={{
        height: 60,
        padding: "0 32px",
        fontSize: 15,
        fontWeight: 700,
        letterSpacing: "0.04em",
        color: "#0F172A",
        background: "linear-gradient(180deg, #FFD84A 0%, #F5C518 60%, #C99B0E 100%)",
        boxShadow:
          "0 0 48px rgba(245,197,24,0.45), inset 0 1px 0 rgba(255,255,255,0.6), 0 18px 36px -12px rgba(0,0,0,0.7)",
      }}
    >
      {icon === "share" ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12a9 9 0 1 0 3-6.7" />
          <path d="M3 3v6h6" />
        </svg>
      )}
      <span className="inline-flex flex-col items-start gap-px">
        <span>{children}</span>
        {mirror ? (
          <span
            className="font-display italic normal-case"
            style={{ fontSize: 10, fontWeight: 500, letterSpacing: 0, color: "rgba(15,23,42,0.6)" }}
          >
            {mirror}
          </span>
        ) : null}
      </span>
    </button>
  );
}
