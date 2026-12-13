import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import { EVENT } from "@/lib/event";
import "./globals.css";

const instrument = Instrument_Serif({ variable: "--font-instrument", weight: "400", style: ["normal", "italic"], subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "500", "700"] });

export const metadata: Metadata = {
  title: `${EVENT.name} — CS ${EVENT.cohort}`,
  description: `${EVENT.tagline}. ${EVENT.dateLabel} at ${EVENT.venue}. RSVP, vote on the motions, and drop an anonymous hot take.`,
  openGraph: {
    title: `CS '29 // ${EVENT.tagline}`,
    description: `${EVENT.name} · ${EVENT.dateLabel} · ${EVENT.venue}`,
  },
};

export const viewport: Viewport = {
  themeColor: "#F5F2EB",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${instrument.variable} ${inter.variable} ${jetbrains.variable}`}>
      <body className="grain min-h-dvh antialiased">{children}</body>
    </html>
  );
}
