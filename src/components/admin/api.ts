import type { Errs } from "@/components/admin/validate";

/** Lỗi API kèm lời nhắn để hiện cho người dùng và lỗi theo từng ô. */
export class ApiFail extends Error {
  constructor(message: string, public fields: Errs = {}) {
    super(message);
  }
}

async function call<T>(url: string, init: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new ApiFail("Mất kết nối, chưa lưu được. Kiểm tra mạng rồi bấm lại.");
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: Errs };
  // Hết phiên: giữ nguyên trang để không mất chữ đang gõ
  if (res.status === 401) throw new ApiFail("Phiên đăng nhập đã hết. Mở trang đăng nhập ở thẻ khác, đăng nhập rồi quay lại bấm lưu.");
  if (!res.ok) throw new ApiFail(data.error || "Chưa lưu được. Thử lại sau ít phút.", data.fields);
  return data as T;
}

export const api = <T = object>(method: "POST" | "PUT" | "PATCH" | "DELETE", what: string, body: object) =>
  call<T>(`/api/admin/${what}`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

/** Tải ảnh hoặc PDF lên, trả về đường dẫn. `wide` cho ảnh slide rộng 2400px. */
export async function upload(file: File, wide = false): Promise<string> {
  const form = new FormData();
  form.set("file", file);
  if (wide) form.set("wide", "1");
  return (await call<{ url: string }>("/api/admin/upload", { method: "POST", body: form })).url;
}
