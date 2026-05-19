"use client";

import { TopBar } from "@/components/TopBar";
import { PuzzleSection } from "@/components/PuzzleSection";
import { useTransition } from "@/components/TransitionProvider";

export default function PlayPage() {
  const { navigate } = useTransition();
  return (
    <main className="relative h-[100svh] w-full overflow-hidden">
      <TopBar />
      <PuzzleSection onAllLevelsComplete={() => navigate("/finale")} />
    </main>
  );
}
