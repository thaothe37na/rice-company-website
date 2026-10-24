import { NextResponse } from "next/server";
import { site } from "@/content/site";
import { createResetToken } from "@/lib/admin-auth";
import { mailerReady, sendMail } from "@/lib/mailer";
import { blockedFor, clientIp, hit, minutes } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";

// Trả cùng một câu dù email đúng hay sai, để không lộ email quản trị
const DONE = "Nếu email khớp với tài khoản quản trị, link đặt lại mật khẩu đã được gửi. Link có hiệu lực 30 phút.";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const email = body && typeof body.email === "string" ? body.email.trim() : "";
  const ip = clientIp(request);
  const key = `forgot:${ip}`;

  const wait = blockedFor(key, 3);
  if (wait > 0) {
    return NextResponse.json(
      { ok: false, error: `Bạn đã yêu cầu nhiều lần. Vui lòng thử lại sau ${minutes(wait)} phút.` },
      { status: 429 },
    );
  }
  if (!(await verifyTurnstile(body?.turnstile, ip))) {
    return NextResponse.json({ ok: false, error: "Vui lòng xác minh captcha rồi thử lại." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: "Email chưa hợp lệ." }, { status: 422 });
  }
  if (!mailerReady()) {
    console.error("[forgot] Thiếu SMTP_HOST / SMTP_USER / SMTP_PASS — không gửi được email đặt lại mật khẩu.");
    return NextResponse.json(
      { ok: false, error: "Chức năng gửi email chưa được cấu hình. Vui lòng liên hệ đơn vị kỹ thuật." },
      { status: 503 },
    );
  }

  hit(key, 60 * 60 * 1000);
  const token = await createResetToken(email);
  if (token) {
    const link = `${site.url}/dat-lai-mat-khau?token=${token}`;
    try {
      await sendMail(
        email,
        "Đặt lại mật khẩu quản trị website Lam Sơn Thái Bình",
        `Có yêu cầu đặt lại mật khẩu trang quản trị.\n\nMở link sau để đặt mật khẩu mới (hiệu lực 30 phút):\n${link}\n\nNếu bạn không yêu cầu, hãy bỏ qua email này.`,
        `<p>Có yêu cầu đặt lại mật khẩu trang quản trị website <b>Lam Sơn Thái Bình</b>.</p>
<p><a href="${link}">Bấm vào đây để đặt mật khẩu mới</a> (hiệu lực 30 phút).</p>
<p style="color:#666">Nếu bạn không yêu cầu, hãy bỏ qua email này — mật khẩu hiện tại vẫn giữ nguyên.</p>`,
      );
    } catch (e) {
      console.error("[forgot] gửi email thất bại", e);
      return NextResponse.json({ ok: false, error: "Gửi email thất bại, vui lòng thử lại sau." }, { status: 502 });
    }
  }
  return NextResponse.json({ ok: true, message: DONE });
}
