import { NextResponse } from "next/server";
import { passwordProblem, resetTokenValid, setPassword } from "@/lib/admin-auth";
import { blockedFor, clientIp, hit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const token = body && typeof body.token === "string" ? body.token : "";
  const password = body && typeof body.password === "string" ? body.password : "";
  const key = `reset:${clientIp(request)}`;

  if (blockedFor(key, 10) > 0) {
    return NextResponse.json({ ok: false, error: "Thử quá nhiều lần, vui lòng thử lại sau." }, { status: 429 });
  }
  if (!(await resetTokenValid(token))) {
    hit(key, 60 * 60 * 1000);
    return NextResponse.json(
      { ok: false, error: "Link đặt lại đã hết hạn hoặc không hợp lệ. Vui lòng yêu cầu link mới." },
      { status: 400 },
    );
  }
  const problem = passwordProblem(password);
  if (problem) return NextResponse.json({ ok: false, error: problem }, { status: 422 });

  await setPassword(password); // xoá token + đăng xuất mọi thiết bị
  return NextResponse.json({ ok: true });
}
