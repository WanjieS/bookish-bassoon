import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

/**
 * Gatekeeper for every admin API route. The /admin page itself renders a login
 * screen when unauthenticated (see app/admin/page.tsx), so only APIs are hard-blocked here.
 */
export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname === "/api/admin/login") return NextResponse.next();
  const ok = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/admin/:path*"],
};
