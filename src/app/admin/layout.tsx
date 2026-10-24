import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/admin-shell";
import { ADMIN_COOKIE, validSession } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: "Quản trị | Lam Sơn Thái Bình",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await validSession(token))) redirect("/login");
  return <AdminShell>{children}</AdminShell>;
}
