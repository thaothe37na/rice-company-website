import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, validSession } from "@/lib/admin-auth";
import {
  normalizeGaId,
  normalizeGsc,
  normalizePixelId,
  readSettings,
  writeSettings,
  type Settings,
} from "@/lib/settings";

function unauthorized() {
  return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
}

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v.trim() : fallback;
}

export async function GET() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) return unauthorized();
  return NextResponse.json(await readSettings());
}

export async function PUT(request: Request) {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) return unauthorized();

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const o = body as Record<string, unknown>;
  const current = await readSettings();

  const phone = str(o.phone, current.phone);
  const hotline = str(o.hotline, current.hotline);
  const digits = (s: string) => s.replace(/[^0-9+]/g, "");

  const gaId = normalizeGaId(str(o.gaId, current.gaId));
  const gscVerification = normalizeGsc(str(o.gscVerification, current.gscVerification));
  const fbPixelId = normalizePixelId(str(o.fbPixelId, current.fbPixelId));
  const errors: Record<string, string> = {};
  if (gaId === null) errors.gaId = "Mã Google Analytics có dạng G-XXXXXXXXXX.";
  if (gscVerification === null) errors.gscVerification = "Mã xác minh Search Console chưa đúng, hãy dán lại thẻ meta Google đưa.";
  if (fbPixelId === null) errors.fbPixelId = "ID Facebook Pixel là một dãy số.";
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Có mã chưa đúng định dạng", errors }, { status: 422 });
  }

  const settings: Settings = {
    brandName: str(o.brandName, current.brandName),
    brandTagline: str(o.brandTagline, current.brandTagline),
    phone,
    phoneHref: `tel:${digits(phone)}`,
    hotline,
    hotlineHref: `tel:${digits(hotline)}`,
    zalo: str(o.zalo, current.zalo),
    facebook: str(o.facebook, current.facebook),
    email: str(o.email, current.email),
    address: str(o.address, current.address),
    hours: str(o.hours, current.hours),
    taxId: str(o.taxId, current.taxId),
    gaId: gaId!,
    gscVerification: gscVerification!,
    fbPixelId: fbPixelId!,
  };

  await writeSettings(settings);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, settings });
}
