import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { Checked, Errs } from "@/components/admin/validate";
import { ADMIN_COOKIE, validSession } from "@/lib/admin-auth";

const MAX_BODY = 512 * 1024;

/** Lỗi có lời nhắn cho người dùng đọc. `fields` là lỗi theo từng ô. */
export class Fail extends Error {
  constructor(public status: number, message: string, public fields?: Errs) {
    super(message);
  }
}
export const json = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Trình duyệt luôn gửi Origin khi ghi; khác tên miền nghĩa là web lạ đang mượn phiên của người dùng. */
export function crossOrigin(req: Request): NextResponse | null {
  const origin = req.headers.get("origin");
  let ok: boolean;
  if (origin) {
    try {
      ok = new URL(origin).host === req.headers.get("host");
    } catch {
      ok = false; // "null"
    }
  } else {
    const site = req.headers.get("sec-fetch-site");
    ok = !site || site === "same-origin" || site === "none";
  }
  return ok ? null : json({ error: "Yêu cầu không hợp lệ." }, 403);
}

/** Chặn yêu cầu từ web khác và người chưa đăng nhập. null = được đi tiếp. */
export async function deny(req: Request): Promise<NextResponse | null> {
  const bad = crossOrigin(req);
  if (bad) return bad;
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return (await validSession(token)) ? null : json({ error: "Chưa đăng nhập" }, 401);
}

type Body = Record<string, unknown>;
/** Bọc một thao tác ghi: kiểm tra quyền, đọc JSON, ghi, làm mới trang công khai, đổi lỗi thành lời nhắn. */
export const write = (fn: (body: Body) => Promise<object>) => async (req: Request) => {
  const no = await deny(req);
  if (no) return no;
  try {
    if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) throw new Fail(413, "Nội dung quá dài.");
    const raw = await req.text();
    if (raw.length > MAX_BODY) throw new Fail(413, "Nội dung quá dài.");
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      throw new Fail(400, "Dữ liệu không hợp lệ.");
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Fail(400, "Dữ liệu không hợp lệ.");
    const out = await fn(body as Body);
    revalidatePath("/", "layout");
    return json({ ok: true, ...out });
  } catch (e) {
    if (e instanceof Fail) return json({ error: e.message, ...(e.fields ? { fields: e.fields } : {}) }, e.status);
    console.error("[admin]", e);
    return json({ error: "Máy chủ gặp lỗi, chưa lưu được. Thử lại sau ít phút." }, 500);
  }
};

/** Dữ liệu form đã kiểm tra; có lỗi thì trả lỗi theo từng ô. */
export function must<T>(c: Checked<T>): T {
  if (Object.keys(c.errs).length) throw new Fail(422, "Còn thông tin chưa đúng", c.errs);
  return c.value;
}
export const idOf = (v: unknown): string => (typeof v === "string" ? v.slice(0, 200) : "");
export const keysOf = (v: unknown): string[] => (Array.isArray(v) ? v.slice(0, 2000).filter((x): x is string => typeof x === "string") : []);
/** Vị trí của mục trong danh sách, không có thì báo lỗi. */
export function at<T>(list: T[], hit: (x: T) => boolean, msg: string): number {
  const i = list.findIndex(hit);
  if (i < 0) throw new Fail(404, msg);
  return i;
}
