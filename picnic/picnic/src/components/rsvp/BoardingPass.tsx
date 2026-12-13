"use client";

import { forwardRef, useEffect, useState } from "react";
import { Barcode } from "@/components/ui/Stickers";
import { EVENT, ROLE_LABEL } from "@/lib/event";

export type PassData = { name: string; passId: string | null; role: string; createdAt?: number };

const HEX = "0123456789ABCDEF";

/** While the server allocates the real id, the hex digits scramble like a split-flap board. */
function useScramble(target: string | null) {
  const [text, setText] = useState("0x29····");
  useEffect(() => {
    if (target) {
      let frame = 0;
      const id = setInterval(() => {
        frame++;
        const settled = Math.min(target.length, 4 + Math.floor(frame / 2));
        setText(target.slice(0, settled) + Array.from({ length: target.length - settled }, () => HEX[(Math.random() * 16) | 0]).join(""));
        if (settled >= target.length) clearInterval(id);
      }, 45);
      return () => clearInterval(id);
    }
    const id = setInterval(() => setText("0x29" + Array.from({ length: 4 }, () => HEX[(Math.random() * 16) | 0]).join("")), 70);
    return () => clearInterval(id);
  }, [target]);
  return text;
}

const DISPLAY = "var(--font-display)";
const MONO = "var(--font-mono)";

/**
 * The pass is a single self-contained SVG so it can be exported to PNG
 * pixel-for-pixel (see downloadPass) without html2canvas.
 */
const BoardingPass = forwardRef<SVGSVGElement, { pass: PassData }>(function BoardingPass({ pass }, ref) {
  const id = useScramble(pass.passId);
  const name = pass.name.length > 22 ? pass.name.slice(0, 21) + "…" : pass.name;
  const role = ROLE_LABEL[pass.role as keyof typeof ROLE_LABEL] ?? pass.role;

  return (
    <svg
      ref={ref}
      viewBox="0 0 760 320"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`CS '29 boarding pass for ${pass.name}, pass ID ${pass.passId ?? "pending"}, ${role}, ${EVENT.dateLabel} at ${EVENT.venue}`}
      className="h-auto w-full"
    >
      <defs>
        <pattern id="gg" width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill="#F5F2EB" />
          <rect width="8" height="16" fill="#FF5436" opacity="0.45" />
          <rect width="16" height="8" fill="#FF5436" opacity="0.45" />
        </pattern>
        <mask id="notches">
          <rect width="760" height="320" fill="#fff" />
          <circle cx="548" cy="0" r="14" fill="#000" />
          <circle cx="548" cy="320" r="14" fill="#000" />
        </mask>
      </defs>

      <g mask="url(#notches)">
        <rect x="0" y="0" width="760" height="320" fill="#F5F2EB" />
        {/* left gingham spine */}
        <rect x="0" y="0" width="34" height="320" fill="url(#gg)" />
        <line x1="34" y1="0" x2="34" y2="320" stroke="#121212" strokeWidth="2" />
        {/* header band */}
        <rect x="34" y="0" width="514" height="52" fill="#121212" />
        <text x="54" y="33" fill="#F5F2EB" fontFamily={MONO} fontSize="14" fontWeight="700" letterSpacing="3">
          BOARDING PASS // CS &apos;29
        </text>
        <text x="530" y="33" textAnchor="end" fill="#39FF14" fontFamily={MONO} fontSize="14" fontWeight="700">
          {id}
        </text>

        {/* passenger */}
        <text x="54" y="86" fill="#121212" opacity="0.55" fontFamily={MONO} fontSize="11" letterSpacing="2">PASSENGER</text>
        <text x="54" y="132" fill="#121212" fontFamily={DISPLAY} fontSize="46">{name}</text>

        {/* route */}
        <text x="54" y="182" fill="#121212" opacity="0.55" fontFamily={MONO} fontSize="11" letterSpacing="2">FROM</text>
        <text x="54" y="210" fill="#121212" fontFamily={MONO} fontSize="24" fontWeight="700">LAB</text>
        <text x="140" y="208" fill="#FF5436" fontFamily={MONO} fontSize="22">—✈—</text>
        <text x="230" y="182" fill="#121212" opacity="0.55" fontFamily={MONO} fontSize="11" letterSpacing="2">TO</text>
        <text x="230" y="210" fill="#121212" fontFamily={MONO} fontSize="24" fontWeight="700">FIELD</text>
        <text x="340" y="182" fill="#121212" opacity="0.55" fontFamily={MONO} fontSize="11" letterSpacing="2">CLASS</text>
        <text x="340" y="210" fill="#121212" fontFamily={MONO} fontSize="15" fontWeight="700">{role.toUpperCase()}</text>

        {/* details row */}
        <line x1="54" y1="232" x2="530" y2="232" stroke="#121212" strokeWidth="1.5" strokeDasharray="4 4" />
        {[
          ["DATE", EVENT.dateLabel],
          ["BOARDING", EVENT.timeLabel.split(" ")[0]],
          ["GATE", EVENT.venue.toUpperCase()],
        ].map(([k, v], i) => (
          <g key={k} transform={`translate(${54 + i * 150} 0)`}>
            <text y="256" fill="#121212" opacity="0.55" fontFamily={MONO} fontSize="10" letterSpacing="2">{k}</text>
            <text y="278" fill="#121212" fontFamily={MONO} fontSize="13" fontWeight="700">{v}</text>
          </g>
        ))}
        <text x="54" y="304" fill="#FF5436" fontFamily={MONO} fontSize="10" fontWeight="700">⚠ BRING YOUR OWN BLANKET — NO BLANKET, NO SEAT</text>

        {/* perforation */}
        <line x1="548" y1="14" x2="548" y2="306" stroke="#121212" strokeWidth="2" strokeDasharray="6 6" />

        {/* stub */}
        <rect x="549" y="0" width="211" height="320" fill="#F4B942" />
        <text x="572" y="40" fill="#121212" fontFamily={MONO} fontSize="11" fontWeight="700" letterSpacing="2">ADMIT ONE</text>
        <text x="572" y="96" fill="#121212" fontFamily={DISPLAY} fontSize="40" fontStyle="italic">Compile</text>
        <text x="572" y="134" fill="#121212" fontFamily={DISPLAY} fontSize="40" fontStyle="italic">&amp; Chill</text>
        <text x="572" y="170" fill="#121212" fontFamily={MONO} fontSize="12" fontWeight="700">SEAT: YOUR OWN</text>
        <text x="572" y="186" fill="#121212" fontFamily={MONO} fontSize="12" fontWeight="700">BLANKET (BYOB)</text>
        <rect x="572" y="210" width="166" height="62" fill="#F5F2EB" stroke="#121212" strokeWidth="2" />
        <svg x="580" y="216" width="150" height="50">
          <Barcode value={pass.passId ?? "pending"} />
        </svg>
        <text x="655" y="296" textAnchor="middle" fill="#121212" fontFamily={MONO} fontSize="12" fontWeight="700">{id}</text>
      </g>
      <rect x="1" y="1" width="758" height="318" fill="none" stroke="#121212" strokeWidth="2" mask="url(#notches)" />
    </svg>
  );
});

export default BoardingPass;

/** Renders the SVG to a 2× PNG. Web fonts aren't available inside an SVG image, so we swap in system stacks. */
export async function downloadPass(svg: SVGSVGElement, filename: string) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("width", "1520");
  clone.setAttribute("height", "640");
  let xml = new XMLSerializer().serializeToString(clone);
  xml = xml
    .replaceAll("var(--font-display)", "Georgia, 'Times New Roman', serif")
    .replaceAll("var(--font-mono)", "Consolas, 'Courier New', monospace");

  const img = new Image();
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = rej;
    img.src = url;
  });
  const canvas = document.createElement("canvas");
  canvas.width = 1520;
  canvas.height = 640;
  canvas.getContext("2d")!.drawImage(img, 0, 0, 1520, 640);
  URL.revokeObjectURL(url);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
  if (!blob) return null;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return blob;
}
