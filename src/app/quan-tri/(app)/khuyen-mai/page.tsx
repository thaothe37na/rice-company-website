import Promos from "@/components/admin/promos";
import { adminTitle, requireAdmin } from "@/components/admin/session";
import { todayVN } from "@/lib/catalog";
import { readList } from "@/lib/data";

export const metadata = adminTitle("Khuyến mãi");

export default async function Page() {
  await requireAdmin();
  return <Promos initial={await readList("promos")} today={todayVN()} />;
}
