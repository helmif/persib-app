export const BD = {
  navy: "#0F172A",
  blue: "#1E3A8A",
  blue2: "#2A4FA5",
  fog: "#1E293B",
  white: "#FFFFFF",
  gold: "#F5C518",
  red: "#DC2626",
} as const;

export const SHARE = {
  caption: "Tiga Tahun. Satu Dinasti. 💙 #BlueDynasty2026",
  hashtag: "#BlueDynasty2026",
} as const;

export const LEVELS = [
  {
    id: 1,
    size: 3,
    label: "Babak Pertama — Gol Kemenangan",
    seed: "persib-goal",
    shuffleMoves: 30,
  },
  {
    id: 2,
    size: 4,
    label: "Babak Kedua — Bobotoh",
    seed: "bobotoh-choreo",
    shuffleMoves: 80,
  },
  {
    id: 3,
    size: 5,
    label: "Babak Pamungkas — Trofi Ketiga",
    seed: "trophy-lift",
    shuffleMoves: 160,
  },
] as const;

export type LevelConfig = (typeof LEVELS)[number];
