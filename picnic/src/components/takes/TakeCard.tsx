"use client";

import { motion } from "framer-motion";
import { HotTakeStamp } from "@/components/ui/Stickers";
import { SPICE_LABEL } from "@/lib/event";

export type TakeView = {
  id: number;
  body: string;
  spice: string;
  fire: number;
  skull: number;
  starred: boolean;
  createdAt: number;
  mine?: { fire: boolean; skull: boolean };
};

export function timeAgo(ts: number) {
  const s = Math.max(1, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

const TILT = [-1.6, 0.9, -0.6, 1.4, -1.1, 0.4];

export default function TakeCard({
  take,
  onReact,
  actions,
}: {
  take: TakeView;
  onReact?: (kind: "fire" | "skull") => void;
  actions?: React.ReactNode;
}) {
  const panic = take.spice === "kernel_panic";
  const skin = panic
    ? "bg-ink text-phosphor scanlines"
    : take.spice === "controversial"
      ? "bg-coral-soft text-ink"
      : "bg-ochre/80 text-ink";
  const tilt = TILT[Math.abs(take.id) % TILT.length];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24, rotate: 0 }}
      animate={{ opacity: 1, y: 0, rotate: tilt }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ rotate: 0, y: -3 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      aria-label={`${SPICE_LABEL[take.spice as keyof typeof SPICE_LABEL]} hot take`}
      className={`relative mb-5 break-inside-avoid border-2 border-ink shadow-hard ${skin}`}
    >
      {/* tape */}
      {!panic && <span aria-hidden className="absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2 rotate-2 border border-ink/20 bg-paper/70" />}

      <header className={`flex items-center justify-between border-b-2 px-3 py-1.5 font-mono text-[10px] font-bold uppercase ${panic ? "border-phosphor/40" : "border-ink"}`}>
        <span>{panic ? "!! KERNEL PANIC" : take.spice === "controversial" ? "⚠ CONTROVERSIAL" : "◦ MILD"}</span>
        <time dateTime={new Date(take.createdAt).toISOString()} className="opacity-60" suppressHydrationWarning>
          {timeAgo(take.createdAt)}
        </time>
      </header>

      <p className={`px-4 py-4 leading-snug ${panic ? "font-mono text-[15px]" : "font-display text-[22px]"}`}>
        {panic && <span className="text-paper/50">$ </span>}
        {take.body}
      </p>

      {take.starred && <HotTakeStamp className="pointer-events-none absolute -right-5 -top-10 w-28 z-10 drop-shadow-[1px_1px_0_#F5F2EB]" />}

      <footer className={`flex items-center gap-2 border-t-2 border-dashed px-3 py-2 ${panic ? "border-phosphor/30" : "border-ink/60"}`}>
        {(["fire", "skull"] as const).map((k) => {
          const on = take.mine?.[k] ?? false;
          return (
            <motion.button
              key={k}
              type="button"
              whileTap={{ scale: 0.85 }}
              disabled={!onReact}
              onClick={() => onReact?.(k)}
              aria-pressed={on}
              aria-label={`${k === "fire" ? "Fire — agree" : "Skull — I'm dead"}: ${take[k]}`}
              className={`flex items-center gap-1.5 border-2 px-2 py-1 font-mono text-xs font-bold tabular-nums ${
                on ? (panic ? "border-phosphor bg-phosphor/20" : "border-ink bg-ink text-paper") : panic ? "border-phosphor/40" : "border-ink bg-paper/60"
              }`}
            >
              <span aria-hidden>{k === "fire" ? "🔥" : "💀"}</span>
              {take[k]}
            </motion.button>
          );
        })}
        <span className="ml-auto font-mono text-[10px] opacity-50">#{take.id.toString(16).padStart(4, "0")}</span>
        {actions}
      </footer>
    </motion.article>
  );
}
