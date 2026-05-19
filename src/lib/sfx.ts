"use client";

import { getMuted } from "./soundStore";

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function blip(freq: number, dur: number, type: OscillatorType = "sine", vol = 0.12): void {
  if (getMuted()) return;
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export function sfxSlide(): void {
  blip(420, 0.12, "triangle", 0.08);
}

export function sfxCorrect(): void {
  blip(660, 0.08, "sine", 0.1);
  setTimeout(() => blip(990, 0.18, "sine", 0.12), 60);
}

export function sfxCombo(combo: number): void {
  const base = 520 + Math.min(8, combo) * 60;
  blip(base, 0.1, "square", 0.06);
  setTimeout(() => blip(base * 1.5, 0.14, "triangle", 0.07), 40);
}

export function sfxWin(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => setTimeout(() => blip(n, 0.22, "triangle", 0.12), i * 90));
}

export function sfxInvalid(): void {
  blip(180, 0.12, "sawtooth", 0.05);
}
