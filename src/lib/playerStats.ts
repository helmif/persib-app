"use client";

import { useSyncExternalStore } from "react";

export type PlayerStats = {
  totalMoves: number;
  totalSeconds: number;
  levelsCleared: number;
  startedAt: number | null;
  finishedAt: number | null;
};

const STORAGE_KEY = "bd-stats-v1";

function initial(): PlayerStats {
  return {
    totalMoves: 0,
    totalSeconds: 0,
    levelsCleared: 0,
    startedAt: null,
    finishedAt: null,
  };
}

let state: PlayerStats = initial();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function loadStats(): void {
  if (typeof window === "undefined") return;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...initial(), ...JSON.parse(raw) };
  } catch {}
  notify();
}

export function resetStats(): void {
  state = initial();
  persist();
  notify();
}

export function startGame(): void {
  if (state.startedAt) return;
  state = { ...state, startedAt: Date.now() };
  persist();
  notify();
}

export function recordLevel(moves: number, seconds: number): void {
  state = {
    ...state,
    totalMoves: state.totalMoves + moves,
    totalSeconds: state.totalSeconds + seconds,
    levelsCleared: state.levelsCleared + 1,
  };
  persist();
  notify();
}

export function finishGame(): void {
  state = { ...state, finishedAt: Date.now() };
  persist();
  notify();
}

export function getStats(): PlayerStats {
  return state;
}

export function useStats(): PlayerStats {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => state,
    () => state,
  );
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function dynastyRating(stats: PlayerStats): { tier: string; mirror: string } {
  const { totalSeconds, totalMoves } = stats;
  const score = totalSeconds + totalMoves * 0.8;
  if (score < 220) return { tier: "Legenda", mirror: "Legend" };
  if (score < 420) return { tier: "Maung", mirror: "Tiger" };
  if (score < 700) return { tier: "Bobotoh", mirror: "Loyalist" };
  return { tier: "Pendukung", mirror: "Supporter" };
}
