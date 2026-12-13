"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "#details", label: "Details" },
  { href: "#arena", label: "Arena" },
  { href: "#rsvp", label: "RSVP" },
  { href: "#wall", label: "Hot Takes" },
];

export default function MenuBar() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const tick = () =>
      setNow(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-paper/95 backdrop-blur-sm">
      <nav aria-label="Primary" className="mx-auto flex h-10 max-w-7xl items-center gap-1 px-3 font-mono text-xs sm:gap-4 sm:px-5">
        <a href="#top" className="flex items-center gap-2 font-bold" aria-label="CS '29 Picnic — back to top">
          <span aria-hidden className="grid size-5 place-items-center border-2 border-ink bg-coral text-[10px] text-paper">
            {"{}"}
          </span>
          <span className="hidden sm:inline">CS&apos;29</span>
        </a>
        <ul className="flex flex-1 items-center gap-0.5 overflow-x-auto sm:gap-1 [scrollbar-width:none]">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="block whitespace-nowrap px-2 py-1 hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <span className="hidden items-center gap-1.5 md:flex" aria-hidden>
          <span className="size-2 rounded-full bg-phosphor shadow-[0_0_6px_#39ff14]" />
          picnic.exe running
        </span>
        <time className="tabular-nums" suppressHydrationWarning>
          {now || "--:--"}
        </time>
      </nav>
    </header>
  );
}
