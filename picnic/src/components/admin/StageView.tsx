"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { TakeView } from "@/components/takes/TakeCard";
import { SPICE_LABEL } from "@/lib/event";

/** Projector-friendly presenter for starred takes. ← → / space to navigate, F for fullscreen, Esc to exit. */
export default function StageView({ takes, onClose }: { takes: TakeView[]; onClose: () => void }) {
  const [i, setI] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const take = takes[i];

  useEffect(() => {
    root.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (document.fullscreenElement) document.exitFullscreen();
        onClose();
      } else if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        setI((x) => Math.min(takes.length - 1, x + 1));
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") setI((x) => Math.max(0, x - 1));
      else if (e.key.toLowerCase() === "f") toggleFs();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [takes.length, onClose]);

  function toggleFs() {
    if (document.fullscreenElement) document.exitFullscreen();
    else root.current?.requestFullscreen?.().catch(() => {});
  }

  const panic = take?.spice === "kernel_panic";

  return (
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Stage view"
      className={`fixed inset-0 z-[90] flex flex-col outline-none ${panic ? "bg-ink text-phosphor" : "gingham"}`}
    >
      <div className="flex items-center justify-between border-b-2 border-ink bg-paper px-4 py-2 font-mono text-xs font-bold uppercase text-ink">
        <span>CS &apos;29 // hot take {takes.length ? i + 1 : 0} of {takes.length}</span>
        <span className="hidden sm:inline text-ink/50">← → navigate · F fullscreen · Esc exit</span>
        <div className="flex gap-2">
          <button onClick={toggleFs} className="border-2 border-ink px-2 py-0.5">⤢</button>
          <button onClick={onClose} className="border-2 border-ink bg-coral px-2 py-0.5 text-paper" aria-label="Close stage view">×</button>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center p-6 sm:p-12" onClick={() => setI((x) => Math.min(takes.length - 1, x + 1))}>
        {!take ? (
          <p className="border-2 border-ink bg-paper p-8 font-mono text-ink">No takes to show. Star some in the moderation queue.</p>
        ) : (
          <AnimatePresence mode="wait">
            <motion.figure
              key={take.id}
              initial={{ opacity: 0, y: 40, rotate: -2 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: -40, rotate: 2 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={`max-w-5xl border-2 border-ink p-8 shadow-hard-lg sm:p-14 ${panic ? "bg-ink" : "bg-paper text-ink"}`}
            >
              <p className="mb-6 font-mono text-sm font-bold uppercase tracking-widest text-coral">
                {SPICE_LABEL[take.spice as keyof typeof SPICE_LABEL]} · 🔥 {take.fire} · 💀 {take.skull}
              </p>
              <blockquote className={`leading-[1.05] ${panic ? "font-mono text-[clamp(1.8rem,4.5vw,4rem)]" : "font-display text-[clamp(2.4rem,6vw,6rem)]"}`}>
                &ldquo;{take.body}&rdquo;
              </blockquote>
              <figcaption className="mt-8 font-mono text-sm uppercase opacity-60">— Anonymous, Class of 2029</figcaption>
            </motion.figure>
          </AnimatePresence>
        )}
      </div>

      <div className="h-2 bg-ink/20" aria-hidden>
        <motion.div className="h-full bg-coral" animate={{ width: takes.length ? `${((i + 1) / takes.length) * 100}%` : "0%" }} />
      </div>
    </div>
  );
}
