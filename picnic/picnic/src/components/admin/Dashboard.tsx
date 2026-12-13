"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import Window from "@/components/ui/Window";
import TakeCard, { type TakeView, timeAgo } from "@/components/takes/TakeCard";
import StageView from "./StageView";
import { DEBATES, ROLES, ROLE_LABEL } from "@/lib/event";

type Stats = {
  totalRsvps: number;
  byRole: Record<string, number>;
  totalTakes: number;
  starredTakes: number;
  totalVotes: number;
};
type RsvpRow = { id: number; name: string; contact: string; role: string; passId: string; createdAt: number };
type Tab = "overview" | "rsvps" | "takes";

function useAdminFetch() {
  const router = useRouter();
  return useCallback(
    async (url: string, init?: RequestInit) => {
      const r = await fetch(url, { cache: "no-store", ...init });
      if (r.status === 401) {
        router.refresh(); // session expired → server renders the login screen
        throw new Error("unauthorized");
      }
      return r;
    },
    [router],
  );
}

function Bars({ data, labels, color = "bg-coral" }: { data: Record<string, number>; labels: Record<string, string>; color?: string }) {
  const max = Math.max(1, ...Object.values(data));
  return (
    <ul className="space-y-2.5">
      {Object.entries(labels).map(([k, label]) => (
        <li key={k} className="grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3 font-mono text-xs">
          <span className="truncate font-bold uppercase">{label}</span>
          <span className="h-5 border-2 border-ink bg-paper" role="presentation">
            <span className={`block h-full ${color} transition-[width] duration-700`} style={{ width: `${((data[k] ?? 0) / max) * 100}%` }} />
          </span>
          <span className="text-right font-bold tabular-nums">{data[k] ?? 0}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const api = useAdminFetch();
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<Stats | null>(null);
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [rsvps, setRsvps] = useState<RsvpRow[]>([]);
  const [rsvpTotal, setRsvpTotal] = useState(0);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [takes, setTakes] = useState<TakeView[]>([]);
  const [starredOnly, setStarredOnly] = useState(false);
  const [stage, setStage] = useState(false);
  const closeStage = useCallback(() => setStage(false), []);

  const loadStats = useCallback(async () => {
    try {
      const [s, v] = await Promise.all([api("/api/admin/stats"), fetch("/api/debates", { cache: "no-store" })]);
      if (s.ok) setStats(await s.json());
      if (v.ok) setVotes((await v.json()).counts);
    } catch {}
  }, [api]);

  const filterQs = useMemo(() => new URLSearchParams({ q, role }).toString(), [q, role]);

  const loadRsvps = useCallback(async () => {
    try {
      const r = await api(`/api/admin/rsvps?${filterQs}`);
      if (r.ok) {
        const d = await r.json();
        setRsvps(d.rsvps);
        setRsvpTotal(d.total);
      }
    } catch {}
  }, [api, filterQs]);

  const loadTakes = useCallback(async () => {
    const r = await fetch("/api/takes?sort=top", { cache: "no-store" }).catch(() => null);
    if (r?.ok) setTakes((await r.json()).takes);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch from an external source
    loadStats();
    loadTakes();
    const id = setInterval(() => {
      if (document.hidden) return;
      loadStats();
      loadTakes();
    }, 10_000);
    return () => clearInterval(id);
  }, [loadStats, loadTakes]);

  useEffect(() => {
    const t = setTimeout(loadRsvps, 200); // debounce search
    return () => clearTimeout(t);
  }, [loadRsvps]);

  async function star(t: TakeView) {
    setTakes((ts) => ts.map((x) => (x.id === t.id ? { ...x, starred: !x.starred } : x)));
    try {
      const r = await api(`/api/admin/takes/${t.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ starred: !t.starred }),
      });
      if (!r.ok) throw new Error();
      loadStats();
    } catch {
      setTakes((ts) => ts.map((x) => (x.id === t.id ? { ...x, starred: t.starred } : x)));
    }
  }

  async function removeTake(t: TakeView) {
    if (!confirm(`Delete this take permanently?\n\n"${t.body}"`)) return;
    const prev = takes;
    setTakes((ts) => ts.filter((x) => x.id !== t.id));
    try {
      const r = await api(`/api/admin/takes/${t.id}`, { method: "DELETE" });
      if (!r.ok) throw new Error();
      loadStats();
    } catch {
      setTakes(prev);
    }
  }

  async function removeRsvp(r: RsvpRow) {
    if (!confirm(`Remove ${r.name} (${r.passId}) from the manifest? This can't be undone.`)) return;
    try {
      const res = await api(`/api/admin/rsvps/${r.id}`, { method: "DELETE" });
      if (res.ok) {
        loadRsvps();
        loadStats();
      }
    } catch {}
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.refresh();
  }

  const shownTakes = starredOnly ? takes.filter((t) => t.starred) : takes;
  const stageTakes = takes.filter((t) => t.starred).length ? takes.filter((t) => t.starred) : takes;

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-2.5 font-mono text-xs sm:px-6">
          <span className="grid size-6 place-items-center border-2 border-ink bg-coral font-bold text-paper">⌘</span>
          <h1 className="font-bold uppercase">Mission Control</h1>
          <nav role="tablist" aria-label="Admin sections" className="flex border-2 border-ink">
            {(["overview", "rsvps", "takes"] as Tab[]).map((t, i) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 font-bold uppercase ${i ? "border-l-2 border-ink" : ""} ${tab === t ? "bg-ink text-paper" : ""}`}
              >
                {t === "rsvps" ? "RSVPs" : t === "takes" ? "Hot takes" : "Overview"}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex gap-2">
            <button onClick={() => setStage(true)} className="press border-2 border-ink bg-ochre px-3 py-1.5 font-bold uppercase shadow-hard-sm">
              ▶ Stage view
            </button>
            <Link href="/" className="border-2 border-ink px-3 py-1.5 font-bold uppercase">Site</Link>
            <button onClick={logout} className="border-2 border-ink px-3 py-1.5 font-bold uppercase">Log out</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                ["RSVPs", stats?.totalRsvps, "bg-coral text-paper"],
                ["Hot takes", stats?.totalTakes, "bg-paper"],
                ["Starred takes", stats?.starredTakes, "bg-ochre"],
                ["Hype votes", stats?.totalVotes, "bg-ink text-phosphor"],
              ].map(([label, n, cls]) => (
                <div key={label as string} className={`border-2 border-ink p-4 shadow-hard ${cls}`}>
                  <p className="font-mono text-[11px] font-bold uppercase opacity-80">{label}</p>
                  <p className="mt-1 font-display text-6xl leading-none tabular-nums">{n ?? "—"}</p>
                </div>
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <Window title="roles.dat" accent="coral" bodyClassName="p-5">
                <Bars data={stats?.byRole ?? {}} labels={ROLE_LABEL} color="bg-pine" />
              </Window>
              <Window title="hype_meter.live" accent="pine" bodyClassName="p-5">
                <Bars data={votes} labels={Object.fromEntries(DEBATES.map((d) => [d.id, d.short]))} color="bg-ochre" />
              </Window>
            </div>
          </div>
        )}

        {tab === "rsvps" && (
          <Window title={`manifest — ${rsvps.length} of ${rsvpTotal}`} bodyClassName="p-0">
            <div className="flex flex-wrap items-end gap-3 border-b-2 border-ink p-4">
              <label className="flex-1 min-w-[12rem]">
                <span className="font-mono text-[11px] font-bold uppercase">Search</span>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="name, email, pass id…"
                  className="mt-1 w-full border-2 border-ink bg-paper px-3 py-2 font-mono text-sm outline-none focus:bg-white"
                />
              </label>
              <label>
                <span className="font-mono text-[11px] font-bold uppercase">Role</span>
                <select value={role} onChange={(e) => setRole(e.target.value)} className="mt-1 block border-2 border-ink bg-paper px-2 py-2 font-mono text-sm">
                  <option value="">All</option>
                  {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                </select>
              </label>
              <a
                href={`/api/admin/rsvps?${filterQs}&format=csv`}
                download
                className="press border-2 border-ink bg-coral px-4 py-2 font-mono text-xs font-bold uppercase text-paper shadow-hard-sm"
              >
                ↓ Export CSV
              </a>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-ink font-mono text-[11px] uppercase text-paper">
                  <tr>
                    {["Pass", "Name", "Email / handle", "Role", "When", ""].map((h) => (
                      <th key={h} scope="col" className="px-3 py-2 font-bold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rsvps.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center font-mono text-xs text-ink/60">No RSVPs match.</td></tr>
                  )}
                  {rsvps.map((r) => (
                    <tr key={r.id} className="border-b border-ink/20 odd:bg-paper-2/60 hover:bg-ochre/30">
                      <td className="px-3 py-2 font-mono text-xs font-bold">{r.passId}</td>
                      <td className="px-3 py-2 font-medium">{r.name}</td>
                      <td className="px-3 py-2 font-mono text-xs">{r.contact}</td>
                      <td className="px-3 py-2 text-xs">{ROLE_LABEL[r.role as keyof typeof ROLE_LABEL]}</td>
                      <td className="px-3 py-2 font-mono text-xs text-ink/60" title={new Date(r.createdAt).toLocaleString()}>{timeAgo(r.createdAt)}</td>
                      <td className="px-3 py-2 text-right">
                        <button onClick={() => removeRsvp(r)} aria-label={`Remove ${r.name}`} className="border-2 border-ink px-2 font-mono text-xs hover:bg-coral hover:text-paper">×</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Window>
        )}

        {tab === "takes" && (
          <div>
            <div className="mb-6 flex flex-wrap items-center gap-3 font-mono text-xs font-bold uppercase">
              <label className="flex cursor-pointer items-center gap-2 border-2 border-ink bg-paper px-3 py-2 shadow-hard-sm">
                <input type="checkbox" checked={starredOnly} onChange={(e) => setStarredOnly(e.target.checked)} className="accent-ink" />
                Starred only
              </label>
              <span className="text-ink/60">{takes.length} total · sorted by reactions · star the ones to project</span>
            </div>
            <div className="columns-1 gap-5 pt-3 sm:columns-2 xl:columns-3">
              {shownTakes.map((t) => (
                <TakeCard
                  key={t.id}
                  take={t}
                  actions={
                    <span className="flex gap-1.5">
                      <button
                        onClick={() => star(t)}
                        aria-pressed={t.starred}
                        aria-label={t.starred ? "Unstar take" : "Star take for stage view"}
                        className={`border-2 border-ink px-2 py-0.5 font-mono text-xs ${t.starred ? "bg-ochre text-ink" : "bg-paper text-ink"}`}
                      >
                        {t.starred ? "★" : "☆"}
                      </button>
                      <button onClick={() => removeTake(t)} aria-label="Delete take" className="border-2 border-ink bg-paper px-2 py-0.5 font-mono text-xs text-ink hover:bg-coral hover:text-paper">
                        Del
                      </button>
                    </span>
                  }
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {stage && <StageView takes={stageTakes} onClose={closeStage} />}
    </div>
  );
}
