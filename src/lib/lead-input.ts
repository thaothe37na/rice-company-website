/** Kiểm tra dữ liệu khách gửi từ các form. Không import gì để test chạy thẳng bằng node --test. */
export type LeadInput = { kind: "quote" | "dealer" | "popup" | "callback"; name: string; phone: string; type: string; rice: string; qty: string; place: string; note: string };

const KINDS = ["quote", "dealer", "popup", "callback"] as const;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "");
const phoneOk = (s: string) => /^(\+?84|0)\d{8,10}$/.test(s.replace(/[\s.()-]/g, ""));

/** Trả về dữ liệu sạch, hoặc câu báo lỗi tiếng Việt. */
export function parseLead(body: unknown): { lead: LeadInput } | { error: string } {
  const o = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const kind = KINDS.find((k) => k === o.kind);
  if (!kind) return { error: "Yêu cầu không hợp lệ." };
  if (o.consent !== true) return { error: "Đánh dấu ô đồng ý để Lam Sơn được phép liên hệ với bạn." };
  const name = text(o.name, 80);
  const phone = text(o.phone, 20);
  // popup và ô "gọi lại" ở chân trang không bắt buộc tên
  if ((kind === "quote" || kind === "dealer") && name.length < 2) return { error: "Nhập họ tên để phòng kinh doanh tiện liên hệ." };
  if (!phoneOk(phone)) return { error: "Số điện thoại cần đủ 10 số, ví dụ 0912 345 678." };
  return { lead: { kind, name, phone, type: text(o.type, 60), rice: text(o.rice, 200), qty: text(o.qty, 60), place: text(o.place, 200), note: text(o.note, 1000) } };
}
