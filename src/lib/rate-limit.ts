/**
 * Đếm số lần trong một khung thời gian, lưu trong bộ nhớ (web chạy 1 container nên đủ dùng).
 * Khởi động lại server thì bộ đếm về 0.
 */

type Bucket = { count: number; resetAt: number };

const store: Map<string, Bucket> =
  ((globalThis as { __rateLimit?: Map<string, Bucket> }).__rateLimit ??= new Map());

function bucket(key: string): Bucket | undefined {
  const b = store.get(key);
  if (b && b.resetAt <= Date.now()) {
    store.delete(key);
    return undefined;
  }
  return b;
}

/** Số giây còn bị chặn (0 = chưa bị chặn). */
export function blockedFor(key: string, max: number): number {
  const b = bucket(key);
  return b && b.count >= max ? Math.ceil((b.resetAt - Date.now()) / 1000) : 0;
}

export function hit(key: string, windowMs: number): void {
  if (store.size > 5000) for (const k of store.keys()) bucket(k); // dọn key hết hạn
  const b = bucket(key);
  if (b) b.count += 1;
  else store.set(key, { count: 1, resetAt: Date.now() + windowMs });
}

export function clear(key: string): void {
  store.delete(key);
}

/** IP người gửi: Traefik (Coolify) đặt x-real-ip; dự phòng phần tử cuối của x-forwarded-for. */
export function clientIp(req: Request): string {
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",").pop()!.trim();
  return "unknown";
}

export const minutes = (sec: number) => Math.max(1, Math.ceil(sec / 60));
