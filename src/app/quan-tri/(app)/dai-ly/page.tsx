import Dealers from "@/components/admin/dealers";
import { adminTitle, requireAdmin } from "@/components/admin/session";
import { readList } from "@/lib/data";

export const metadata = adminTitle("Đại lý");

export default async function Page({ searchParams }: { searchParams: Promise<{ moi?: string }> }) {
  await requireAdmin();
  return <Dealers initial={await readList("dealers")} openNew={(await searchParams).moi === "1"} />;
}
