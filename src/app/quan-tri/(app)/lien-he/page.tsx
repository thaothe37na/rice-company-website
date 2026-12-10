import Leads from "@/components/admin/leads";
import { adminTitle, requireAdmin } from "@/components/admin/session";
import { todayVN } from "@/lib/catalog";
import { readList } from "@/lib/data";

export const metadata = adminTitle("Liên hệ và báo giá");

export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  await requireAdmin();
  const { id } = await searchParams;
  return <Leads key={id ?? ""} initial={await readList("leads")} today={todayVN()} pick={typeof id === "string" ? id : ""} />;
}
