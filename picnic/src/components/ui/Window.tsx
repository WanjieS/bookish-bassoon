import type { ReactNode } from "react";

/** A classic-Mac-style window: striped title bar, close box, hard offset shadow. */
export default function Window({
  title,
  children,
  className = "",
  bodyClassName = "",
  accent,
  right,
  as: Tag = "section",
  ...rest
}: {
  title: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  accent?: "coral" | "ochre" | "pine";
  right?: ReactNode;
  as?: "section" | "div" | "article";
} & React.HTMLAttributes<HTMLElement>) {
  const accentBg = accent === "coral" ? "bg-coral" : accent === "ochre" ? "bg-ochre" : accent === "pine" ? "bg-pine" : "bg-paper";
  return (
    <Tag className={`border-2 border-ink bg-paper shadow-hard ${className}`} {...rest}>
      <div className={`flex h-7 items-center gap-2 border-b-2 border-ink px-2 ${accentBg}`}>
        <span aria-hidden className="size-3.5 shrink-0 border-2 border-ink bg-paper" />
        <span aria-hidden className="titlebar-stripes h-2.5 flex-1 opacity-80" />
        <span
          className={`shrink-0 px-2 font-mono text-[11px] font-bold uppercase tracking-wider ${accent === "pine" ? "text-paper" : ""}`}
        >
          {title}
        </span>
        <span aria-hidden className="titlebar-stripes h-2.5 flex-1 opacity-80" />
        {right ?? <span aria-hidden className="size-3.5 shrink-0 border-2 border-ink bg-paper" />}
      </div>
      <div className={bodyClassName}>{children}</div>
    </Tag>
  );
}
