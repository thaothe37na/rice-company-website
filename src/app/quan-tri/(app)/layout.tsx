import type { ReactNode } from "react";
import { requireAdmin } from "@/components/admin/session";
import Shell from "@/components/admin/shell";
import { readAccount } from "@/lib/admin-auth";

export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return <Shell user={(await readAccount())?.username ?? ""}>{children}</Shell>;
}
