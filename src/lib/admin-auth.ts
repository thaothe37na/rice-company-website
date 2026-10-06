import { createHmac, timingSafeEqual } from "crypto";

const USERNAME = process.env.ADMIN_USERNAME ?? "admin";
const PASSWORD = process.env.ADMIN_PASSWORD ?? "lamson123";
const SECRET = process.env.ADMIN_SECRET ?? "lamson-gao-admin-secret";

export const ADMIN_COOKIE = "lamson_admin";

function sign(): string {
  return createHmac("sha256", SECRET).update("lamson-admin").digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

export function verifyCredentials(username: string, password: string): boolean {
  return safeEqual(username, USERNAME) && safeEqual(password, PASSWORD);
}

export function sessionToken(): string {
  return sign();
}

export function validSession(token: string | undefined): boolean {
  if (!token) return false;
  return safeEqual(token, sign());
}
