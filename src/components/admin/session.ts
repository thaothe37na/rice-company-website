import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, validSession } from "@/lib/admin-auth";

export const loggedIn = async () => validSession((await cookies()).get(ADMIN_COOKIE)?.value);
/** Gọi ở đầu mọi trang quản trị: layout không chạy lại khi chuyển trang nên không đủ để chặn. */
export async function requireAdmin() {
  if (!(await loggedIn())) redirect("/quan-tri");
}
export const adminTitle = (t: string): Metadata => ({ title: { absolute: `Quản trị · ${t}` } });
