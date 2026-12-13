import MenuBar from "@/components/sections/MenuBar";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import Bento from "@/components/sections/Bento";
import DebateArena from "@/components/sections/DebateArena";
import RsvpSection from "@/components/rsvp/RsvpSection";
import HotTakesWall from "@/components/takes/HotTakesWall";
import { Barcode, CompileChillStamp } from "@/components/ui/Stickers";
import { EVENT } from "@/lib/event";

export default function Home() {
  return (
    <>
      <a href="#rsvp" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-12 focus:z-[80] focus:border-2 focus:border-ink focus:bg-ochre focus:px-3 focus:py-2 focus:font-mono focus:text-xs">
        Skip to RSVP
      </a>
      <MenuBar />
      <main>
        <Hero />
        <div className="overflow-hidden py-4">
          <Marquee />
        </div>
        <Bento />
        <DebateArena />
        <div className="overflow-hidden py-4">
          <Marquee reverse tone="coral" />
        </div>
        <RsvpSection />
        <HotTakesWall />
      </main>
      <footer className="border-t-2 border-ink bg-ink text-paper">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-[1fr_auto]">
          <div>
            <p className="font-display text-6xl leading-none sm:text-8xl">
              See you on <span className="italic text-coral">the grass.</span>
            </p>
            <p className="mt-6 font-mono text-xs uppercase text-paper/60">
              {EVENT.name} · {EVENT.cohort} · {EVENT.dateLabel} · {EVENT.venue}
            </p>
            <Barcode value={EVENT.startsAt} color="#F5F2EB" className="mt-6 h-10 w-64 opacity-70" />
          </div>
          <CompileChillStamp className="w-36 self-end justify-self-start md:justify-self-end" />
        </div>
        <div className="border-t border-paper/20 px-4 py-3 text-center font-mono text-[10px] uppercase text-paper/40">
          Built with too much caffeine · exit code 0
        </div>
      </footer>
    </>
  );
}
