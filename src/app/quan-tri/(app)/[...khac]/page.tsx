import Link from "next/link";
import { adminTitle, requireAdmin } from "@/components/admin/session";
import { Head } from "@/components/admin/ui";

export const metadata = adminTitle("Không tìm thấy");

export default async function Page() {
  await requireAdmin();
  return <Head crumb="Không tìm thấy" title="Không có mục này" lead="Mục quản trị bạn mở không tồn tại." actions={<Link className="ad-btn green" href="/quan-tri/tong-quan">Về Tổng quan</Link>} />;
}
