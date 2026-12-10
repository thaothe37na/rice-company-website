import { NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/admin-auth";
import { crossOrigin } from "../_lib/guard";

export async function POST(request: Request) {
  const bad = crossOrigin(request);
  if (bad) return bad;
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
