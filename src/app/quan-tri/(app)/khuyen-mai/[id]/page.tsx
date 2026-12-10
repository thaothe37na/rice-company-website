import Link from "next/link";
import PromoForm from "@/components/admin/promo-form";
import { adminTitle, requireAdmin } from "@/components/admin/session";
import { Head } from "@/components/admin/ui";
import { todayVN } from "@/lib/catalog";
import { readList } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };
export const generateMetadata = async ({ params }: Props) => adminTitle((await params).id === "moi" ? "Thêm chương trình" : "Sửa chương trình");

export default async function Page({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  if (id === "moi") return <PromoForm key="moi" today={todayVN()} />;
  const promo = (await readList("promos")).find((p) => p.id === id);
  if (!promo) return <Head crumb="Khuyến mãi" title="Không tìm thấy chương trình" lead="Chương trình này không có hoặc đã bị xoá." actions={<Link className="ad-btn" href="/quan-tri/khuyen-mai">Về danh sách</Link>} />;
  return <PromoForm key={id} promo={promo} today={todayVN()} />;
}
