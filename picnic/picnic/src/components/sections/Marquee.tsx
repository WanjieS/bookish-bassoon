import { TICKER } from "@/lib/event";

/** Infinite ticker tape. Content is duplicated once and translated -50% for a seamless loop. */
export default function Marquee({ reverse = false, tone = "ink" }: { reverse?: boolean; tone?: "ink" | "coral" }) {
  const items = [...TICKER, ...TICKER];
  const bg = tone === "ink" ? "bg-ink text-paper" : "bg-coral text-ink";
  return (
    <div
      className={`relative overflow-hidden border-y-2 border-ink ${bg} ${reverse ? "-rotate-1" : "rotate-1"} -mx-2 py-2.5`}
      role="marquee"
      aria-label={`Ticker: ${TICKER.join(" · ")}`}
    >
      <div
        aria-hidden
        className="flex w-max animate-marquee gap-0 font-mono text-sm font-bold uppercase tracking-widest hover:[animation-play-state:paused]"
        style={reverse ? { animationDirection: "reverse" } : undefined}
      >
        {items.map((t, i) => (
          <span key={i} className="flex items-center whitespace-nowrap">
            <span className="px-5">{t}</span>
            <span className={tone === "ink" ? "text-coral" : "text-paper"}>✶</span>
          </span>
        ))}
      </div>
    </div>
  );
}
