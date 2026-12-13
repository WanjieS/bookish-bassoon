/** Hand-built vector stamps. All are pure SVG so they stay crisp at any size. */

type P = { className?: string; title?: string };

export function CompileChillStamp({ className = "", title = "CS '29 — Compile and Chill" }: P) {
  const text = "CS '29 // COMPILE & CHILL // CS '29 // COMPILE & CHILL // ";
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={title}>
      <defs>
        <path id="circ" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
      </defs>
      <circle cx="100" cy="100" r="96" fill="#F4B942" stroke="#121212" strokeWidth="3" />
      <circle cx="100" cy="100" r="60" fill="#F5F2EB" stroke="#121212" strokeWidth="2" />
      <g className="animate-spin-slow" style={{ transformOrigin: "100px 100px" }}>
        <text fontFamily="var(--font-mono), monospace" fontSize="12" fontWeight="700" fill="#121212">
          <textPath href="#circ" textLength="462" lengthAdjust="spacing">{text}</textPath>
        </text>
      </g>
      <text x="100" y="96" textAnchor="middle" fontFamily="var(--font-display), serif" fontSize="40" fontStyle="italic" fill="#121212">
        {"{ }"}
      </text>
      <text x="100" y="124" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="12" fontWeight="700" fill="#FF5436">
        2029
      </text>
    </svg>
  );
}

export function HotTakeStamp({ className = "", title = "Verified hot take" }: P) {
  return (
    <svg viewBox="0 0 220 90" className={className} role="img" aria-label={title}>
      <g transform="rotate(-6 110 45)">
        <rect x="6" y="10" width="208" height="70" rx="6" fill="none" stroke="#FF5436" strokeWidth="4" />
        <rect x="13" y="17" width="194" height="56" rx="3" fill="none" stroke="#FF5436" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="110" y="44" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontWeight="700" fontSize="18" fill="#FF5436" letterSpacing="2">
          VERIFIED
        </text>
        <text x="110" y="64" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontWeight="700" fontSize="14" fill="#FF5436" letterSpacing="4">
          ✶ HOT TAKE ✶
        </text>
      </g>
    </svg>
  );
}

export function CoordMarker({ className = "", lat, lng }: P & { lat: number; lng: number }) {
  const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(4)}°${v >= 0 ? pos : neg}`;
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label={`Coordinates ${fmt(lat, "N", "S")} ${fmt(lng, "E", "W")}`}>
      <circle cx="80" cy="80" r="56" fill="none" stroke="#121212" strokeWidth="1.5" strokeDasharray="3 4" />
      <circle cx="80" cy="80" r="30" fill="none" stroke="#121212" strokeWidth="1.5" />
      <line x1="80" y1="6" x2="80" y2="154" stroke="#121212" strokeWidth="1.5" />
      <line x1="6" y1="80" x2="154" y2="80" stroke="#121212" strokeWidth="1.5" />
      <circle cx="80" cy="80" r="8" fill="#FF5436" stroke="#121212" strokeWidth="2" />
      <text x="84" y="20" fontFamily="var(--font-mono), monospace" fontSize="9" fill="#121212">{fmt(lat, "N", "S")}</text>
      <text x="84" y="150" fontFamily="var(--font-mono), monospace" fontSize="9" fill="#121212">{fmt(lng, "E", "W")}</text>
    </svg>
  );
}

/** Deterministic barcode from a string — visual only, not scannable. */
export function Barcode({ value, className = "", color = "#121212" }: P & { value: string; color?: string }) {
  let seed = 0;
  for (const c of value) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (let i = 0; i < 48; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const w = 1 + (seed % 3);
    const gap = 1 + ((seed >> 8) % 2);
    bars.push({ x, w });
    x += w + gap;
  }
  return (
    <svg viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" className={className} aria-hidden>
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y="0" width={b.w} height="40" fill={color} />
      ))}
    </svg>
  );
}

/** Decorative QR-style matrix (deterministic from value). */
export function FauxQR({ value, className = "" }: P & { value: string }) {
  const n = 21;
  let seed = 7;
  for (const c of value) seed = (seed * 131 + c.charCodeAt(0)) >>> 0;
  const cells: [number, number][] = [];
  const finder = (r: number, c: number) => (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8);
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      if (finder(r, c)) continue;
      seed = (seed * 1103515245 + 12345) >>> 0;
      if ((seed >> 16) & 1) cells.push([r, c]);
    }
  const finders = [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ];
  return (
    <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} className={className} shapeRendering="crispEdges" aria-hidden>
      <rect x="-1" y="-1" width={n + 2} height={n + 2} fill="#F5F2EB" />
      {cells.map(([r, c]) => (
        <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#121212" />
      ))}
      {finders.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="7" height="7" fill="#121212" />
          <rect x={x + 1} y={y + 1} width="5" height="5" fill="#F5F2EB" />
          <rect x={x + 2} y={y + 2} width="3" height="3" fill="#121212" />
        </g>
      ))}
    </svg>
  );
}

export function AppleIcon({ className = "" }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M32 18c-4-6-14-6-18 2-5 9 1 30 10 32 3 1 5-1 8-1s5 2 8 1c9-2 15-23 10-32-4-8-14-8-18-2z" fill="#FF5436" stroke="#121212" strokeWidth="2.5" />
      <path d="M32 18c0-5 2-9 6-11" fill="none" stroke="#121212" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M36 12c5-4 11-3 13 0-4 3-9 3-13 0z" fill="#1E4D3B" stroke="#121212" strokeWidth="2" />
      <path d="M20 26c-2 3-2 7-1 10" fill="none" stroke="#F5F2EB" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function CoffeeIcon({ className = "" }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M12 24h34v14c0 9-7 16-17 16S12 47 12 38z" fill="#F5F2EB" stroke="#121212" strokeWidth="2.5" />
      <path d="M46 28h4a6 6 0 010 12h-5" fill="none" stroke="#121212" strokeWidth="2.5" />
      <rect x="12" y="24" width="34" height="6" fill="#121212" />
      <path d="M22 8c-3 4 3 6 0 10M30 6c-3 4 3 6 0 10M38 8c-3 4 3 6 0 10" fill="none" stroke="#121212" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
