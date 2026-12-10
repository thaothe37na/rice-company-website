import Lots from "@/components/admin/lots";
import { adminTitle, requireAdmin } from "@/components/admin/session";
import { todayVN } from "@/lib/catalog";
import { readList } from "@/lib/data";

export const metadata = adminTitle("Mã truy xuất");

export default async function Page({ searchParams }: { searchParams: Promise<{ moi?: string }> }) {
  await requireAdmin();
  const [lots, products] = await Promise.all([readList("lots"), readList("products")]);
  return <Lots initial={lots} products={products.map(({ slug, name, packs }) => ({ slug, name, packs }))} today={todayVN()} openNew={(await searchParams).moi === "1" && products.length > 0} />;
}
