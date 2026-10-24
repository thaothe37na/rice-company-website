import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { promisify } from "util";

/**
 * Tài khoản admin lưu ở data/admin.json (mật khẩu đã băm scrypt).
 * Lần chạy đầu: tạo từ ADMIN_USERNAME / ADMIN_PASSWORD / ADMIN_EMAIL trong env.
 * Sau đó đổi mật khẩu trong trang quản trị; env không còn được dùng nữa.
 * Muốn đặt lại từ server: xoá data/admin.json rồi khởi động lại.
 */

const scryptAsync = promisify(scrypt) as (pw: string, salt: string, len: number) => Promise<Buffer>;

export const ADMIN_COOKIE = "lamson_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // giây
export const MIN_PASSWORD = 8;

const DATA_PATH = path.join(process.cwd(), "data", "admin.json");
// Giá trị mẫu từng nằm trong code / .env.example — không bao giờ chấp nhận
const BANNED_PASSWORDS = new Set(["lamson123", "doi-mat-khau-nay", "admin", "password", "12345678"]);

export interface AdminAccount {
  username: string;
  email: string;
  passwordHash: string;
  sessionVersion: number;
  sessionSecret: string;
  reset?: { tokenHash: string; expiresAt: number };
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const hash = await scryptAsync(password, salt, 64);
  return `scrypt:${salt}:${hash.toString("hex")}`;
}

async function checkPassword(password: string, stored: string): Promise<boolean> {
  const [algo, salt, hex] = stored.split(":");
  if (algo !== "scrypt" || !salt || !hex) return false;
  const hash = await scryptAsync(password, salt, 64);
  return safeEqual(hash.toString("hex"), hex);
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

export function passwordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD) return `Mật khẩu cần ít nhất ${MIN_PASSWORD} ký tự.`;
  if (BANNED_PASSWORDS.has(password.toLowerCase())) return "Mật khẩu này quá dễ đoán, vui lòng chọn mật khẩu khác.";
  return null;
}

async function writeAccount(account: AdminAccount): Promise<void> {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, `${JSON.stringify(account, null, 2)}\n`, { encoding: "utf-8", mode: 0o600 });
}

/** null = chưa cấu hình tài khoản (không có file và env thiếu/không hợp lệ). */
export async function readAccount(): Promise<AdminAccount | null> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf-8");
    return JSON.parse(raw) as AdminAccount;
  } catch {
    // chưa có file -> tạo từ env bên dưới
  }

  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!username || !password) {
    console.error("[admin] Chưa có data/admin.json và thiếu ADMIN_USERNAME / ADMIN_PASSWORD — không thể đăng nhập.");
    return null;
  }
  if (BANNED_PASSWORDS.has(password.toLowerCase())) {
    console.error("[admin] ADMIN_PASSWORD đang là mật khẩu mẫu — hãy đặt mật khẩu khác.");
    return null;
  }

  const account: AdminAccount = {
    username,
    email: process.env.ADMIN_EMAIL?.trim() ?? "",
    passwordHash: await hashPassword(password),
    sessionVersion: 1,
    sessionSecret: randomBytes(32).toString("hex"),
  };
  await writeAccount(account);
  return account;
}

export async function verifyCredentials(username: string, password: string): Promise<boolean> {
  const account = await readAccount();
  if (!account) return false;
  const passOk = await checkPassword(password, account.passwordHash);
  return safeEqual(username, account.username) && passOk;
}

export async function verifyPassword(password: string): Promise<boolean> {
  const account = await readAccount();
  return !!account && (await checkPassword(password, account.passwordHash));
}

/* ---------- phiên đăng nhập ---------- */

function secretOf(account: AdminAccount): string {
  return process.env.ADMIN_SECRET || account.sessionSecret;
}

function signSession(account: AdminAccount, expiresAt: number): string {
  const payload = `${account.username}.${account.sessionVersion}.${expiresAt}`;
  return createHmac("sha256", secretOf(account)).update(payload).digest("hex");
}

export async function sessionToken(): Promise<string> {
  const account = await readAccount();
  if (!account) throw new Error("admin account not configured");
  const expiresAt = Date.now() + SESSION_MAX_AGE * 1000;
  return `${expiresAt}.${signSession(account, expiresAt)}`;
}

/** Hợp lệ khi chữ ký đúng, chưa hết hạn và chưa đổi mật khẩu kể từ lúc đăng nhập. */
export async function validSession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  const expiresAt = Number(exp);
  if (!sig || !Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  const account = await readAccount();
  if (!account) return false;
  return safeEqual(sig, signSession(account, expiresAt));
}

export const sessionCookie = (value: string) => ({
  name: ADMIN_COOKIE,
  value,
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MAX_AGE,
});

/* ---------- đổi / đặt lại mật khẩu ---------- */

/** Đổi mật khẩu và đăng xuất mọi thiết bị khác (tăng sessionVersion). */
export async function setPassword(password: string): Promise<void> {
  const account = await readAccount();
  if (!account) throw new Error("admin account not configured");
  await writeAccount({
    ...account,
    passwordHash: await hashPassword(password),
    sessionVersion: account.sessionVersion + 1,
    reset: undefined,
  });
}

export async function setEmail(email: string): Promise<void> {
  const account = await readAccount();
  if (!account) throw new Error("admin account not configured");
  await writeAccount({ ...account, email });
}

const RESET_TTL = 30 * 60 * 1000;
const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/** Tạo link đặt lại nếu email khớp; trả token (gửi qua email) hoặc null. */
export async function createResetToken(email: string): Promise<string | null> {
  const account = await readAccount();
  if (!account?.email || account.email.toLowerCase() !== email.trim().toLowerCase()) return null;
  const token = randomBytes(32).toString("base64url");
  await writeAccount({ ...account, reset: { tokenHash: sha256(token), expiresAt: Date.now() + RESET_TTL } });
  return token;
}

export async function resetTokenValid(token: string): Promise<boolean> {
  const account = await readAccount();
  const reset = account?.reset;
  if (!token || !reset || reset.expiresAt < Date.now()) return false;
  return safeEqual(sha256(token), reset.tokenHash);
}
