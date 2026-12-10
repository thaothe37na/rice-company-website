import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { updateList } from "@/lib/data";
import { parseLead } from "@/lib/lead-input";
import { blockedFor, clientIp, hit } from "@/lib/rate-limit";
import { sameOrigin } from "@/lib/same-origin";
import { verifyTurnstile } from "@/lib/turnstile";

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

/** Nhận báo giá, đăng ký đại lý, nhận ưu đãi, gọi lại. Vào thẳng mục Liên hệ trong Quản trị. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Yêu cầu không hợp lệ.", 403);
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  // ô ẩn chỉ bot mới điền: giả vờ thành công, không lưu
  if (typeof body?.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });

  const ip = clientIp(req);
  const key = `lead:${ip}`;
  if (blockedFor(key, 5) > 0) return fail("Bạn gửi hơi nhiều lần. Thử lại sau ít phút hoặc gọi hotline giúp Lam Sơn nhé.", 429);

  const r = parseLead(body);
  if ("error" in r) return fail(r.error, 422);
  if (!(await verifyTurnstile(body?.turnstile, ip))) return fail("Chưa xác minh được bạn không phải robot. Thử lại giúp Lam Sơn nhé.", 400);

  hit(key, 10 * 60 * 1000);
  try {
    await updateList("leads", (cur) => [
      { id: `${Date.now()}-${randomBytes(4).toString("hex")}`, ...r.lead, createdAt: new Date().toISOString(), handled: false },
      ...cur,
    ]);
  } catch (e) {
    console.error("[leads] ghi dữ liệu thất bại", e);
    return fail("Hệ thống đang bận, chưa lưu được. Gọi hotline giúp Lam Sơn nhé.", 500);
  }
  return NextResponse.json({ ok: true });
}
