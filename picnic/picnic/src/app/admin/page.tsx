import type { Metadata } from "next";
import { Suspense } from "react";
import { isAdmin } from "@/lib/admin-guard";
import LoginScreen from "@/components/admin/LoginScreen";
import Dashboard from "@/components/admin/Dashboard";

export const metadata: Metadata = {
  title: "Mission Control — CS '29 Picnic",
  robots: { index: false, follow: false },
};

async function AdminGate() {
  if (!(await isAdmin())) return <LoginScreen configured={!!process.env.ADMIN_PASSWORD} />;
  return <Dashboard />;
}

export default function AdminPage() {
  // Auth reads request cookies, so it streams in behind a static shell.
  return (
    <Suspense fallback={<p className="grid min-h-dvh place-items-center font-mono text-xs uppercase">Booting mission control…</p>}>
      <AdminGate />
    </Suspense>
  );
}
