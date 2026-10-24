import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { blockedFor, clientIp, hit } from "@/lib/rate-limit";
import { readSubmissions, writeSubmissions, type Submission } from "@/lib/submissions";
import { verifyTurnstile } from "@/lib/turnstile";

const NEEDS = [
  "Nhận báo giá gạo sỉ",
  "Đăng ký làm đại lý",
  "Mua gạo cao cấp (bán lẻ)",
  "Hợp tác / xuất khẩu",
];

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const { name, phone, need, company, turnstile } = (body ?? {}) as Record<string, unknown>;

  // Honeypot: bot điền trường ẩn -> giả vờ thành công, không lưu
  if (typeof company === "string" && company.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const ip = clientIp(req);
  const limitKey = `contact:${ip}`;
  if (blockedFor(limitKey, 5) > 0) {
    return NextResponse.json(
      { ok: false, error: "rate_limited", message: "Anh/chị gửi hơi nhiều yêu cầu, vui lòng thử lại sau ít phút hoặc gọi hotline." },
      { status: 429 },
    );
  }
  if (!(await verifyTurnstile(turnstile, ip))) {
    return NextResponse.json(
      { ok: false, error: "captcha", message: "Chưa xác minh được captcha, anh/chị thử lại giúp nhé." },
      { status: 400 },
    );
  }

  const errors: Record<string, string> = {};
  if (typeof name !== "string" || name.trim().length < 2) errors.name = "Vui lòng nhập tên.";
  if (typeof phone !== "string" || !/^[0-9+\s().-]{8,15}$/.test(phone.trim()))
    errors.phone = "Số điện thoại chưa hợp lệ.";
  if (typeof need !== "string" || !NEEDS.includes(need)) errors.need = "Nhu cầu không hợp lệ.";

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const submission: Submission = {
    id: `${Date.now()}-${randomBytes(4).toString("hex")}`,
    name: (name as string).trim(),
    phone: (phone as string).trim(),
    need: need as string,
    createdAt: new Date().toISOString(),
    handled: false,
  };

  try {
    const list = await readSubmissions();
    await writeSubmissions([submission, ...list]);
    hit(limitKey, 10 * 60 * 1000);
  } catch (e) {
    console.error("[lien-he] ghi dữ liệu thất bại", e);
    return NextResponse.json({ ok: false, error: "storage" }, { status: 500 });
  }

  // ponytail: ghi vào hộp thư admin; gửi email khi có SMTP/Resend key (env)
  return NextResponse.json({ ok: true });
}
