"use client";

import { TopBar } from "@/components/TopBar";
import { HeroSection } from "@/components/HeroSection";
import { GatewaySection } from "@/components/GatewaySection";
import { FooterDisclaimer } from "@/components/FooterDisclaimer";
import { useTransition } from "@/components/TransitionProvider";

export default function Home() {
  const { navigate } = useTransition();
  return (
    <main className="relative w-full">
      <TopBar />
      <HeroSection />
      <GatewaySection onBegin={() => navigate("/play")} />
      <FooterDisclaimer />
    </main>
  );
}
