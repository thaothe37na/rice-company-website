import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  passwordProblem,
  readAccount,
  sessionCookie,
  sessionToken,
  setEmail,
  setPassword,
  validSession,
  verifyPassword,
} from "@/lib/admin-auth";
import { mailerReady } from "@/lib/mailer";
import { blockedFor, clientIp, hit } from "@/lib/rate-limit";

function unauthorized() {
  return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
}

export async function GET() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) return unauthorized();
  const account = await readAccount();
  return NextResponse.json({ username: account?.username ?? "", email: account?.email ?? "", mailer: mailerReady() });
}

/** Đổi email khôi phục và/hoặc mật khẩu — luôn cần mật khẩu hiện tại. */
export async function PUT(request: Request) {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) return unauthorized();

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const o = body as Record<string, unknown>;
  const current = typeof o.currentPassword === "string" ? o.currentPassword : "";
  const email = typeof o.email === "string" ? o.email.trim() : undefined;
  const next = typeof o.newPassword === "string" && o.newPassword ? o.newPassword : undefined;

  const key = `account:${clientIp(request)}`;
  if (blockedFor(key, 5) > 0) {
    return NextResponse.json({ error: "Nhập sai mật khẩu quá nhiều lần, vui lòng thử lại sau 15 phút." }, { status: 429 });
  }
  if (!(await verifyPassword(current))) {
    hit(key, 15 * 60 * 1000);
    return NextResponse.json({ error: "Mật khẩu hiện tại không đúng." }, { status: 403 });
  }
  if (email !== undefined && email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Email chưa hợp lệ." }, { status: 422 });
  }
  if (next) {
    const problem = passwordProblem(next);
    if (problem) return NextResponse.json({ error: problem }, { status: 422 });
  }

  if (email !== undefined) await setEmail(email);
  const res = NextResponse.json({ ok: true });
  if (next) {
    await setPassword(next); // các thiết bị khác bị đăng xuất; thiết bị này nhận phiên mới
    res.cookies.set(sessionCookie(await sessionToken()));
  }
  return res;
}
