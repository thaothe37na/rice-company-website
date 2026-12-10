import Link from "next/link";
import ProductForm from "@/components/admin/product-form";
import { adminTitle, requireAdmin } from "@/components/admin/session";
import { Head } from "@/components/admin/ui";
import { readList } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };
export const generateMetadata = async ({ params }: Props) => adminTitle((await params).slug === "moi" ? "Thêm sản phẩm" : "Sửa sản phẩm");

export default async function Page({ params }: Props) {
  await requireAdmin();
  const { slug } = await params;
  if (slug === "moi") return <ProductForm key="moi" />;
  const product = (await readList("products")).find((p) => p.slug === slug);
  if (!product) return <Head crumb="Sản phẩm" title="Không tìm thấy sản phẩm" lead="Sản phẩm này không có hoặc đã bị xoá." actions={<Link className="ad-btn" href="/quan-tri/san-pham">Về danh sách</Link>} />;
  return <ProductForm key={slug} product={product} />;
}
