import { NextResponse } from "next/server";
import { readAccount, sessionCookie, sessionToken, verifyCredentials } from "@/lib/admin-auth";
import { blockedFor, clear, clientIp, hit, minutes } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { crossOrigin } from "../_lib/guard";

const WINDOW = 15 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_PER_USER = 10; // cao hơn để người khác không dễ khoá tài khoản admin

export async function POST(request: Request) {
  const bad = crossOrigin(request);
  if (bad) return bad;
  const body = await request.json().catch(() => ({}));
  const username = body && typeof body.username === "string" ? body.username : "";
  const password = body && typeof body.password === "string" ? body.password : "";
  const ip = clientIp(request);
  const ipKey = `login:ip:${ip}`;
  const userKey = `login:user:${username.toLowerCase()}`;

  const wait = Math.max(blockedFor(ipKey, MAX_PER_IP), blockedFor(userKey, MAX_PER_USER));
  if (wait > 0) {
    return NextResponse.json(
      { ok: false, error: `Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau ${minutes(wait)} phút.` },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }

  if (!(await verifyTurnstile(body?.turnstile, ip))) {
    return NextResponse.json({ ok: false, error: "Vui lòng xác minh captcha rồi thử lại." }, { status: 400 });
  }

  if (!(await readAccount())) {
    return NextResponse.json(
      { ok: false, error: "Tài khoản quản trị chưa được cấu hình trên máy chủ." },
      { status: 503 },
    );
  }

  if (!(await verifyCredentials(username, password))) {
    hit(ipKey, WINDOW);
    hit(userKey, WINDOW);
    return NextResponse.json({ ok: false, error: "Sai tên đăng nhập hoặc mật khẩu" }, { status: 401 });
  }

  clear(ipKey);
  clear(userKey);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookie(await sessionToken()));
  return res;
}
