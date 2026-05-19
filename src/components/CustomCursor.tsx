"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const targetRect = useRef<DOMRect | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Touch / coarse pointer → bail entirely
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    document.documentElement.classList.add("custom-cursor-on");

    if (!dotRef.current || !ringRef.current || !labelRef.current) return;
    const dot: HTMLDivElement = dotRef.current;
    const ring: HTMLDivElement = ringRef.current;
    const label: HTMLSpanElement = labelRef.current;

    const xDot = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
    const yDot = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });
    const xRing = gsap.quickTo(ring, "x", { duration: 0.35, ease: "power3.out" });
    const yRing = gsap.quickTo(ring, "y", { duration: 0.35, ease: "power3.out" });

    function onMove(ev: MouseEvent) {
      let x = ev.clientX;
      let y = ev.clientY;
      // magnetic snap to interactive targets
      const t = targetRect.current;
      if (t) {
        const cx = t.left + t.width / 2;
        const cy = t.top + t.height / 2;
        x = cx + (x - cx) * 0.55;
        y = cy + (y - cy) * 0.55;
      }
      xDot(x);
      yDot(y);
      xRing(x);
      yRing(y);
    }

    function isInteractive(el: Element | null): HTMLElement | null {
      while (el && el !== document.body) {
        if (el instanceof HTMLElement) {
          if (
            el.tagName === "BUTTON" ||
            el.tagName === "A" ||
            el.getAttribute("role") === "button" ||
            el.dataset.cursor === "click"
          ) {
            return el;
          }
        }
        el = el.parentElement;
      }
      return null;
    }

    function onOver(ev: MouseEvent) {
      const target = isInteractive(ev.target as Element);
      if (target) {
        targetRect.current = target.getBoundingClientRect();
        ring.classList.add("on-target");
        dot.classList.add("on-target");
        const labelText =
          target.dataset.cursorLabel ||
          (target.tagName === "A" ? "Open" : "Klik");
        label.textContent = labelText;
        label.classList.add("on");
      } else {
        targetRect.current = null;
        ring.classList.remove("on-target");
        dot.classList.remove("on-target");
        label.classList.remove("on");
      }
    }

    function onDown() {
      ring.classList.add("pressing");
    }
    function onUp() {
      ring.classList.remove("pressing");
    }
    function onLeave() {
      ring.style.opacity = "0";
      dot.style.opacity = "0";
    }
    function onEnter() {
      ring.style.opacity = "1";
      dot.style.opacity = "1";
    }

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
      document.documentElement.classList.remove("custom-cursor-on");
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        className="custom-cursor-dot pointer-events-none fixed left-0 top-0 z-[9999] -translate-x-1/2 -translate-y-1/2"
        style={{
          width: 6,
          height: 6,
          borderRadius: 999,
          background: "#F5C518",
          boxShadow: "0 0 12px rgba(245,197,24,0.8)",
          opacity: 0,
        }}
      />
      <div
        ref={ringRef}
        className="custom-cursor-ring pointer-events-none fixed left-0 top-0 z-[9998] -translate-x-1/2 -translate-y-1/2"
        style={{
          width: 36,
          height: 36,
          borderRadius: 999,
          border: "1.5px solid rgba(245,197,24,0.6)",
          opacity: 0,
        }}
      >
        <span
          ref={labelRef}
          className="custom-cursor-label absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-numeric"
          style={{
            fontSize: 9,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#F5C518",
            opacity: 0,
            whiteSpace: "nowrap",
          }}
        />
      </div>

      <style jsx global>{`
        html.custom-cursor-on,
        html.custom-cursor-on body,
        html.custom-cursor-on * {
          cursor: none !important;
        }
        .custom-cursor-dot,
        .custom-cursor-ring {
          transition: opacity 220ms ease, width 220ms ease, height 220ms ease,
            border-color 220ms ease, background 220ms ease;
          will-change: transform;
        }
        .custom-cursor-dot.on-target {
          width: 0;
          height: 0;
          opacity: 0;
        }
        .custom-cursor-ring.on-target {
          width: 64px;
          height: 64px;
          border-color: rgba(245, 197, 24, 0.95);
          background: rgba(245, 197, 24, 0.08);
          box-shadow: 0 0 32px rgba(245, 197, 24, 0.3);
        }
        .custom-cursor-ring.pressing {
          width: 24px !important;
          height: 24px !important;
        }
        .custom-cursor-label.on {
          opacity: 1 !important;
          transition: opacity 200ms ease 80ms;
        }
        @media (pointer: coarse) {
          .custom-cursor-dot, .custom-cursor-ring { display: none; }
        }
      `}</style>
    </>
  );
}
