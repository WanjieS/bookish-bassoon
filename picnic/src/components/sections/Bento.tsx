"use client";

import { useEffect, useState } from "react";
import Window from "@/components/ui/Window";
import { FadeUp, RevealText } from "@/components/ui/Motion";
import { FauxQR } from "@/components/ui/Stickers";
import { EVENT, SCHEDULE } from "@/lib/event";

function useCountdown(target: string) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const t = new Date(target).getTime();
    const tick = () => setLeft(Math.max(0, t - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  if (left === null) return null;
  const s = Math.floor(left / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

const pad = (n: number) => String(n).padStart(2, "0");

export default function Bento() {
  const cd = useCountdown(EVENT.startsAt);
  const [packed, setPacked] = useState<boolean[]>(() => EVENT.bring.map(() => false));

  return (
    <section id="details" aria-labelledby="details-title" className="mx-auto max-w-7xl scroll-mt-14 px-4 py-20 sm:px-6">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h2 id="details-title" className="font-display text-5xl leading-none sm:text-7xl">
          <span className="mb-3 block font-mono text-xs font-bold uppercase tracking-widest text-coral">01 / spec sheet</span>
          <RevealText text="The runtime environment." />
        </h2>
        <p className="max-w-xs font-mono text-xs leading-relaxed text-ink/70">
          {"// everything you need to know, in O(1) scroll time."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-6 lg:grid-cols-12">
        {/* DATE + VENUE + COUNTDOWN */}
        <FadeUp className="md:col-span-3 lg:col-span-5">
          <Window title="date.sys" accent="coral" className="h-full" bodyClassName="p-5">
            <div className="flex items-end gap-4">
              <span className="font-display text-[7rem] leading-[0.8]">{EVENT.day}</span>
              <div className="pb-2 font-mono text-sm font-bold uppercase leading-tight">
                {EVENT.weekday}
                <br />
                {EVENT.month}
              </div>
            </div>
            <p className="mt-4 font-mono text-sm font-bold uppercase">
              <span className="text-coral">@</span> {EVENT.venue} <span className="text-ink/50">· {EVENT.timeLabel}</span>
            </p>
            <div className="mt-4 grid grid-cols-4 border-2 border-ink bg-ink text-center font-mono text-paper" aria-live="off">
              {(["d", "h", "m", "s"] as const).map((k, i) => (
                <div key={k} className={`py-2 ${i < 3 ? "border-r border-paper/30" : ""}`}>
                  <div className="text-2xl font-bold tabular-nums text-phosphor" suppressHydrationWarning>
                    {cd ? pad(cd[k]) : "--"}
                  </div>
                  <div className="text-[10px] uppercase text-paper/60">{{ d: "days", h: "hrs", m: "min", s: "sec" }[k]}</div>
                </div>
              ))}
            </div>
            <p className="mt-2 font-mono text-[10px] uppercase text-ink/60">T-minus until blankets hit the grass</p>
          </Window>
        </FadeUp>

        {/* SCHEDULE */}
        <FadeUp delay={0.05} className="md:col-span-3 lg:col-span-7 lg:row-span-2">
          <Window title={`schedule.log — ${EVENT.timeLabel}`} className="h-full" bodyClassName="scanlines h-full bg-pine p-5 font-mono text-sm text-paper sm:p-7">
            <ol className="space-y-3.5">
              {SCHEDULE.map(([t, what], i) => (
                <li key={`${t}-${i}`} className="grid grid-cols-[3.5rem_1fr] gap-3">
                  <span className="font-bold text-phosphor">{t}</span>
                  <span className="text-paper/90">
                    <span className="text-paper/40">[{pad(i)}]</span> {what}
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-xs text-paper/50">
              $ tail -f schedule.log<span className="ml-1 inline-block h-3.5 w-2 animate-blink bg-phosphor align-middle" />
            </p>
          </Window>
        </FadeUp>

        {/* VIBE CHECK */}
        <FadeUp delay={0.1} className="md:col-span-6 lg:col-span-5">
          <Window title="vibe --check" accent="pine" className="h-full" bodyClassName="bg-ink p-5 font-mono text-xs text-paper">
            <p className="text-paper/50">$ forecast --where=school-field</p>
            <p className="mt-2 text-3xl">☀︎ 24°C</p>
            <ul className="mt-3 space-y-1">
              <li><span className="text-phosphor">✓</span> 0% chance of segfaults</li>
              <li><span className="text-phosphor">✓</span> 100% chance of hot takes</li>
              <li><span className="text-ochre">!</span> Grass detected — bring a blanket</li>
            </ul>
            <p className="mt-3 text-[10px] text-paper/40">{"// vibes, not meteorology."}</p>
          </Window>
        </FadeUp>

        {/* BLANKET REMINDER + PACKING LIST */}
        <FadeUp delay={0.15} className="md:col-span-6 lg:col-span-12">
          <Window title="bring.todo" accent="ochre" className="h-full" bodyClassName="flex flex-col gap-5 p-5 md:flex-row md:items-center">
            <div className="gingham-sm shrink-0 border-2 border-ink p-1 md:w-72">
              <div className="bg-paper p-4">
                <p className="font-mono text-[10px] font-bold uppercase text-coral">⚠ Reminder</p>
                <p className="mt-1 font-display text-3xl leading-none">Bring a blanket.</p>
                <p className="mt-2 text-sm text-ink/70">It&apos;s an open field — no chairs, no mats. BYOB: bring your own blanket.</p>
              </div>
            </div>
            <fieldset className="flex-1">
              <legend className="mb-3 font-mono text-[11px] font-bold uppercase text-ink/60">Packing list — tick as you go</legend>
              <ul className="grid gap-2 sm:grid-cols-3">
                {EVENT.bring.map((item, i) => (
                  <li key={item}>
                    <label className="flex h-full cursor-pointer items-center gap-2.5 border-2 border-ink bg-paper px-3 py-2 text-sm has-[:checked]:bg-ochre">
                      <input
                        type="checkbox"
                        className="size-4 shrink-0 accent-ink"
                        checked={packed[i]}
                        onChange={() => setPacked((p) => p.map((v, j) => (j === i ? !v : v)))}
                      />
                      <span className={packed[i] ? "line-through decoration-2" : ""}>{item}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
            <div className="flex items-center gap-3 md:border-l-2 md:border-dashed md:border-ink md:pl-5">
              <FauxQR value={EVENT.startsAt} className="w-20 border-2 border-ink" />
              <p className="max-w-[9rem] font-mono text-[10px] uppercase leading-snug text-ink/70">
                Show your pass on the field.<br />(Or just say hi.)
              </p>
            </div>
          </Window>
        </FadeUp>
      </div>
    </section>
  );
}
