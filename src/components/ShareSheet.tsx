"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { SHARE } from "@/lib/constants";
import { getStats, loadStats } from "@/lib/playerStats";
import { ShareCard } from "./ShareCard";

type ShareSheetProps = {
  open: boolean;
  onClose: () => void;
};

type Toast = { id: number; text: string };

export function ShareSheet({ open, onClose }: ShareSheetProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const squareCardRef = useRef<HTMLDivElement | null>(null);
  const storyCardRef = useRef<HTMLDivElement | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    loadStats();
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { y: 40, opacity: 0, scale: 0.94 },
        { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: "expo.out" },
      );
    }
  }, [open]);

  function toast(text: string) {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }

  const url = typeof window !== "undefined" ? window.location.origin : "";
  const caption = `${SHARE.caption} ${url}`;

  async function ensureClipboard() {
    try {
      await navigator.clipboard.writeText(caption);
    } catch {}
  }

  async function renderCard(variant: "square" | "story"): Promise<Blob | null> {
    const node = (variant === "story" ? storyCardRef.current : squareCardRef.current);
    if (!node) return null;
    const { default: html2canvas } = await import("html2canvas-pro");
    const canvas = await html2canvas(node, {
      width: variant === "story" ? 1080 : 1080,
      height: variant === "story" ? 1920 : 1080,
      scale: 1,
      backgroundColor: "#0F172A",
      useCORS: true,
    });
    return new Promise((res) => canvas.toBlob((b) => res(b), "image/png", 0.95));
  }

  async function downloadCard(variant: "square" | "story") {
    if (busy) return;
    setBusy(true);
    try {
      const blob = await renderCard(variant);
      if (!blob) {
        toast("Gagal membuat kartu");
        return;
      }
      const fileName = `blue-dynasty-${variant}-${Date.now()}.png`;
      const file = new File([blob], fileName, { type: "image/png" });
      // try native share with file (mobile)
      const nav = navigator as Navigator & {
        canShare?: (data: { files?: File[] }) => boolean;
      };
      if (nav.canShare?.({ files: [file] }) && nav.share) {
        try {
          await nav.share({ files: [file], title: "Blue Dynasty", text: caption });
          toast("Berhasil dibagikan!");
          return;
        } catch {
          /* fallthrough to download */
        }
      }
      // download fallback
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(a.href);
      toast(`Kartu ${variant === "story" ? "Story" : "Post"} diunduh · Saved`);
    } finally {
      setBusy(false);
    }
  }

  function openThreads() {
    const intent = `https://www.threads.net/intent/post?text=${encodeURIComponent(caption)}`;
    window.open(intent, "_blank", "noopener,noreferrer");
    onClose();
  }

  async function shareIGStory() {
    await downloadCard("story");
    toast("Buka Instagram → Story → upload kartu.");
    setTimeout(() => {
      window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
    }, 600);
  }

  async function shareIGPost() {
    await downloadCard("square");
    toast("Buka Instagram → + → Post → upload kartu.");
    setTimeout(() => {
      window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
    }, 600);
  }

  async function copyLink() {
    await ensureClipboard();
    toast("Tautan disalin · Link copied.");
  }

  if (!open) return null;

  const stats = getStats();

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-4"
      style={{ background: "rgba(15,23,42,0.78)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Bagikan · Share"
    >
      <div
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10"
        style={{
          background: "linear-gradient(160deg, #1E293B 0%, #0F172A 100%)",
          boxShadow: "0 30px 80px -20px rgba(0,0,0,0.8), 0 0 0 1px rgba(245,197,24,0.18)",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup · Close"
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/70 transition hover:text-white"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="px-6 pt-7 pb-4 text-center">
          <div className="eyebrow text-champion-gold">Bagikan · Share</div>
          <h3
            className="font-display mt-1 text-white"
            style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}
          >
            Kartu Dinasti.
          </h3>
          <p className="english-mirror font-display mt-1" style={{ fontSize: 14 }}>
            Your personal dynasty card.
          </p>
        </div>

        {/* Stats preview */}
        <div className="mx-6 mb-4 grid grid-cols-3 gap-3 rounded-lg border border-white/8 bg-white/[0.03] p-3 text-center">
          <PreviewStat label="Langkah" value={stats.totalMoves} />
          <PreviewStat
            label="Waktu"
            value={`${Math.floor(stats.totalSeconds / 60)}:${(stats.totalSeconds % 60).toString().padStart(2, "0")}`}
          />
          <PreviewStat label="Babak" value={`${stats.levelsCleared}/3`} />
        </div>

        <div className="grid grid-cols-2 gap-2 px-6">
          <ShareOption
            label="Instagram Story"
            sub={busy ? "Membuat…" : "Unduh kartu 9:16"}
            onClick={shareIGStory}
            gradient="linear-gradient(135deg, #F58529, #DD2A7B 45%, #8134AF 80%, #515BD4)"
            disabled={busy}
          />
          <ShareOption
            label="Instagram Post"
            sub={busy ? "Membuat…" : "Unduh kartu 1:1"}
            onClick={shareIGPost}
            gradient="linear-gradient(135deg, #DD2A7B, #8134AF)"
            disabled={busy}
          />
          <ShareOption
            label="Threads"
            sub="Pre-filled post"
            onClick={openThreads}
            gradient="linear-gradient(135deg, #0F172A, #2A2A2A)"
            border="rgba(255,255,255,0.18)"
          />
          <ShareOption
            label="Salin Tautan"
            sub="Copy link"
            onClick={copyLink}
            gradient="linear-gradient(135deg, #1E3A8A, #2A4FA5)"
          />
        </div>

        <div className="mt-5 border-t border-white/5 px-6 py-4">
          <div className="text-[10px] uppercase tracking-[0.22em] text-white/45">Caption</div>
          <div className="mt-1 rounded-md border border-white/8 bg-white/[0.03] p-3 text-sm text-white/85">
            {caption}
          </div>
        </div>

        <div className="px-6 pb-5 pt-2 text-center text-[10px] uppercase tracking-[0.22em] text-white/40">
          {SHARE.hashtag}
        </div>

        <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 space-y-1">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="rounded-md border border-champion-gold/40 bg-champion-gold/10 px-3 py-1.5 text-xs text-champion-gold"
              style={{ animation: "toastIn 220ms ease-out" }}
            >
              {t.text}
            </div>
          ))}
        </div>

        <style jsx>{`
          @keyframes toastIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </div>

      {/* Off-screen renderable share cards (used by html2canvas) */}
      <div
        style={{
          position: "fixed",
          left: -10000,
          top: 0,
          pointerEvents: "none",
          opacity: 0,
        }}
        aria-hidden
      >
        <ShareCard ref={squareCardRef} stats={stats} variant="square" />
        <ShareCard ref={storyCardRef} stats={stats} variant="story" />
      </div>
    </div>
  );
}

function PreviewStat({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <div className="text-[9px] uppercase tracking-[0.2em] text-white/45">{label}</div>
      <div className="font-numeric text-xl text-champion-gold">{value}</div>
    </div>
  );
}

function ShareOption({
  label,
  sub,
  onClick,
  gradient,
  border = "transparent",
  disabled = false,
}: {
  label: string;
  sub: string;
  onClick: () => void;
  gradient: string;
  border?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group relative flex h-20 flex-col items-start justify-end overflow-hidden rounded-lg p-3 text-left transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
      style={{
        background: gradient,
        border: `1px solid ${border}`,
        boxShadow: "0 8px 16px -6px rgba(0,0,0,0.5)",
      }}
    >
      <div
        className="absolute inset-0 opacity-0 transition group-hover:opacity-100"
        style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.18), transparent)" }}
      />
      <div className="relative text-sm font-semibold text-white">{label}</div>
      <div className="relative text-[10px] uppercase tracking-[0.18em] text-white/70">{sub}</div>
    </button>
  );
}
