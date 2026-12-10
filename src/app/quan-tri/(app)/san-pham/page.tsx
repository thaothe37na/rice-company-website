import Products from "@/components/admin/products";
import { adminTitle, requireAdmin } from "@/components/admin/session";
import { readList } from "@/lib/data";

export const metadata = adminTitle("Sản phẩm");

export default async function Page() {
  await requireAdmin();
  const [products, lots] = await Promise.all([readList("products"), readList("lots")]);
  const last: Record<string, string> = {};
  for (const l of [...lots].sort((a, b) => a.packed.localeCompare(b.packed) || a.code.localeCompare(b.code))) last[l.product] = l.code;
  return <Products initial={products} lastLot={last} />;
}
