"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";

type Ctx = {
  navigate: (url: string) => void;
};

const TransitionCtx = createContext<Ctx>({ navigate: () => {} });

export function useTransition(): Ctx {
  return useContext(TransitionCtx);
}

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const crestRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const pendingPathRef = useRef<string | null>(null);
  const [labels, setLabels] = useState<{ id: string; mirror: string }>({
    id: "Buka",
    mirror: "Loading",
  });

  function pathLabel(url: string): { id: string; mirror: string } {
    if (url === "/" || url.startsWith("/?")) return { id: "Beranda", mirror: "Home" };
    if (url.startsWith("/play")) return { id: "Tantangan", mirror: "Challenge" };
    if (url.startsWith("/finale")) return { id: "Tifo", mirror: "Finale" };
    return { id: "Buka", mirror: "Open" };
  }

  function navigate(url: string) {
    if (typeof window === "undefined") return;
    if (url === pathname) return;
    const overlay = overlayRef.current;
    const crest = crestRef.current;
    const bar = barRef.current;
    if (!overlay || !crest || !bar) {
      router.push(url);
      return;
    }
    pendingPathRef.current = url;
    setLabels(pathLabel(url));

    const tl = gsap.timeline();
    // cover: slide overlay in from left
    tl.fromTo(
      overlay,
      { xPercent: -100 },
      { xPercent: 0, duration: 0.42, ease: "expo.in" },
    );
    // crest pulse + label fade-in + bar fill
    tl.fromTo(crest, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.28, ease: "back.out(2)" }, "-=0.18");
    tl.fromTo(labelRef.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.25 }, "<");
    tl.fromTo(bar, { width: "0%" }, { width: "100%", duration: 0.5, ease: "power2.out" }, "<");
    tl.add(() => {
      router.push(url);
    });
  }

  // When the pathname actually changes after navigate(), reveal the new page.
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    if (pendingPathRef.current === null) return;
    pendingPathRef.current = null;

    const tl = gsap.timeline();
    // tiny hold so the user perceives the crest, then sweep out
    tl.to({}, { duration: 0.18 });
    tl.to(overlay, { xPercent: 100, duration: 0.55, ease: "expo.out" });
    tl.set(overlay, { xPercent: -100 });
    return () => {
      tl.kill();
    };
  }, [pathname]);

  return (
    <TransitionCtx.Provider value={{ navigate }}>
      {children}
      <div
        ref={overlayRef}
        className="pointer-events-none fixed inset-0 z-[9970] flex flex-col items-center justify-center"
        style={{
          transform: "translateX(-100%)",
          background:
            "radial-gradient(60% 50% at 50% 40%, #1E3A8A 0%, #0F172A 70%), #0F172A",
        }}
        aria-hidden
      >
        <div className="grain" />
        <div ref={crestRef} className="relative" style={{ opacity: 0 }}>
          <svg width="86" height="86" viewBox="0 0 64 64">
            <defs>
              <linearGradient id="tr-blue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2A4FA5" />
                <stop offset="100%" stopColor="#1E3A8A" />
              </linearGradient>
            </defs>
            <path
              d="M32 3 L57 11 L57 31 C57 47 46 57 32 61 C18 57 7 47 7 31 L7 11 Z"
              fill="url(#tr-blue)"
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
        <div
          ref={labelRef}
          className="mt-5 text-center"
          style={{ opacity: 0 }}
        >
          <div
            className="font-numeric text-champion-gold"
            style={{ fontSize: 22, letterSpacing: "0.18em" }}
          >
            {labels.id}
          </div>
          <div
            className="english-mirror font-display"
            style={{ fontSize: 14 }}
          >
            {labels.mirror}
          </div>
        </div>
        <div className="mt-6 h-px w-44 overflow-hidden bg-white/10">
          <div
            ref={barRef}
            style={{
              height: "100%",
              width: "0%",
              background: "linear-gradient(90deg, #1E3A8A, #F5C518)",
            }}
          />
        </div>
      </div>
    </TransitionCtx.Provider>
  );
}
