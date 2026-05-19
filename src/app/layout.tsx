import type { Metadata } from "next";
import { Playfair_Display, Inter, Anton } from "next/font/google";
import "./globals.css";
import { CustomCursor } from "@/components/CustomCursor";
import { SiteLoader } from "@/components/SiteLoader";
import { TransitionProvider } from "@/components/TransitionProvider";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "600", "700", "900"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "The Blue Dynasty — Persib Three-Peat Tribute",
  description:
    "Tiga Tahun. Satu Dinasti. A fan-made tribute to Persib Bandung's 2026 Three-Peat — scroll, play, and unfurl the tifo.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${playfair.variable} ${inter.variable} ${anton.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-deep-navy text-white">
        <SiteLoader />
        <TransitionProvider>{children}</TransitionProvider>
        <CustomCursor />
      </body>
    </html>
  );
}
