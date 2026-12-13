"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import AsciiBlanket from "@/components/hero/AsciiBlanket";
import Window from "@/components/ui/Window";
import { Magnetic, RevealText } from "@/components/ui/Motion";
import { AppleIcon, CoffeeIcon, CompileChillStamp } from "@/components/ui/Stickers";
import { EVENT } from "@/lib/event";

/** Draggable stickers that spring back a little — "subtle physics" without a physics engine. */
function Sticker({
  children,
  className,
  rotate,
  bounds,
  label,
}: {
  children: React.ReactNode;
  className: string;
  rotate: number;
  bounds: React.RefObject<HTMLDivElement | null>;
  label: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-label={label}
      role="img"
      drag={!reduce}
      dragConstraints={bounds}
      dragElastic={0.35}
      dragTransition={{ bounceStiffness: 260, bounceDamping: 14 }}
      whileHover={{ scale: 1.06, rotate: rotate + 6 }}
      whileDrag={{ scale: 1.12, cursor: "grabbing" }}
      initial={{ opacity: 0, scale: 0.4, rotate: rotate - 30 }}
      animate={reduce ? { opacity: 1, scale: 1, rotate } : { opacity: 1, scale: 1, rotate, y: [0, -8, 0] }}
      transition={{
        opacity: { duration: 0.4, delay: 0.6 },
        scale: { type: "spring", stiffness: 260, damping: 14, delay: 0.6 },
        y: { duration: 5 + rotate / 10, repeat: Infinity, ease: "easeInOut" },
      }}
      className={`absolute z-20 cursor-grab touch-none ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default function Hero() {
  const bounds = useRef<HTMLDivElement>(null);

  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div ref={bounds} className="relative mx-auto grid max-w-7xl gap-8 px-4 pb-14 pt-8 sm:px-6 md:pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-20">
        {/* Copy column */}
        <div className="relative z-10 flex flex-col justify-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-5 inline-flex w-fit items-center gap-2 border-2 border-ink bg-paper px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider shadow-hard-sm"
          >
            <span className="text-coral">●</span> {`Invite // ${EVENT.cohort} // Computer Science`}
          </motion.p>

          <h1 id="hero-title" className="font-display text-[clamp(3.4rem,11vw,8.6rem)] leading-[0.86] tracking-[-0.02em]">
            <RevealText text="Compile" className="block" />
            <span className="block">
              <RevealText text="&" className="italic text-coral" delay={0.12} />{" "}
              <RevealText text="Chill." delay={0.2} />
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mt-6 max-w-md text-base leading-relaxed text-ink/80 sm:text-lg"
          >
            The {EVENT.name}. Sunshine, grass and four motions designed to end friendships.
            Bring a <strong className="bg-ochre px-1 font-semibold text-ink">blanket</strong> and your <em className="font-display text-xl not-italic text-ink">most defensible</em> opinion.
          </motion.p>

          <motion.dl
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75, duration: 0.5 }}
            className="mt-6 grid max-w-md grid-cols-3 border-2 border-ink font-mono text-[11px] uppercase"
          >
            {[
              ["date", EVENT.dateLabel],
              ["time", EVENT.timeLabel],
              ["where", EVENT.venue],
            ].map(([k, v], i) => (
              <div key={k} className={`px-2.5 py-2 ${i < 2 ? "border-r-2 border-ink" : ""}`}>
                <dt className="text-ink/50">{k}</dt>
                <dd className="mt-0.5 font-bold leading-tight">{v}</dd>
              </div>
            ))}
          </motion.dl>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Magnetic
              href="#rsvp"
              className="press group inline-flex items-center gap-3 border-2 border-ink bg-coral px-6 py-4 font-mono text-sm font-bold uppercase tracking-wider text-paper shadow-hard"
            >
              Claim your pass
              <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
            </Magnetic>
            <a href="#wall" className="font-mono text-xs font-bold uppercase tracking-wider underline decoration-2 underline-offset-4 hover:text-coral">
              Drop a hot take_
            </a>
          </div>
        </div>

        {/* Visual column */}
        <div className="relative min-h-[340px] sm:min-h-[440px]">
          <Window
            as="div"
            title="blanket.ascii — 1:1"
            className="relative h-full min-h-[340px] sm:min-h-[440px]"
            bodyClassName="relative h-[calc(100%-1.75rem)] min-h-[312px] sm:min-h-[412px] overflow-hidden bg-paper"
          >
            <AsciiBlanket className="absolute inset-0" />
            <div className="pointer-events-none absolute bottom-2 left-2 border-2 border-ink bg-paper px-2 py-1 font-mono text-[10px] uppercase shadow-hard-sm">
              move · tap · ripple
            </div>
          </Window>

          <Sticker bounds={bounds} rotate={-12} label="Draggable 'Compile and Chill' sticker" className="-left-4 -top-6 w-28 sm:-left-10 sm:w-36">
            <CompileChillStamp className="drop-shadow-[3px_3px_0_#121212]" />
          </Sticker>
          <Sticker bounds={bounds} rotate={14} label="Draggable apple sticker" className="-right-2 top-1/3 w-14 sm:w-20">
            <AppleIcon className="drop-shadow-[3px_3px_0_#121212]" />
          </Sticker>
          <Sticker bounds={bounds} rotate={-8} label="Draggable coffee sticker" className="-bottom-5 right-1/4 w-14 sm:w-20">
            <CoffeeIcon className="drop-shadow-[3px_3px_0_#121212]" />
          </Sticker>
          <Sticker bounds={bounds} rotate={6} label="Draggable curly braces sticker" className="-bottom-4 -left-2 sm:left-6">
            <span className="block border-2 border-ink bg-ochre px-3 py-1 font-display text-4xl italic shadow-hard-sm">{"{ }"}</span>
          </Sticker>
        </div>
      </div>
    </section>
  );
}
