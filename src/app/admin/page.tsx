import Link from "next/link";
import { FileText, MessageSquareText, Newspaper, Package, Settings2 } from "lucide-react";
import { readProducts } from "@/lib/products";
import { readNews } from "@/lib/news";
import { readSubmissions } from "@/lib/submissions";

export default async function AdminDashboard() {
  const [products, news, submissions] = await Promise.all([
    readProducts(),
    readNews(),
    readSubmissions(),
  ]);
  const unread = submissions.filter((s) => !s.handled).length;

  const cards = [
    { href: "/admin/noi-dung", label: "Nội dung trang", desc: "Hero, số liệu, chứng nhận, dịch vụ…", icon: FileText },
    { href: "/admin/san-pham", label: "Sản phẩm", desc: "Thêm, sửa, xoá gạo và quy cách.", count: products.length, icon: Package },
    { href: "/admin/tin-tuc", label: "Tin tức", desc: "Viết và quản lý bài đăng.", count: news.length, icon: Newspaper },
    { href: "/admin/lien-he", label: "Yêu cầu tư vấn", desc: "Khách gửi từ form liên hệ.", count: submissions.length, badge: unread, icon: MessageSquareText },
    { href: "/admin/cai-dat", label: "Thông tin & liên hệ", desc: "Điện thoại, email, địa chỉ…", icon: Settings2 },
  ];

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-ink">Tổng quan</h2>
      <p className="mt-1 text-sm text-muted">
        Quản lý nội dung website Gạo Lam Sơn Thái Bình.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.href}
              href={c.href}
              className="rounded-xl border border-line bg-surface p-5 transition-colors hover:border-brand/50"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand/10 text-brand">
                  <Icon className="h-5 w-5" />
                </span>
                {"count" in c && typeof c.count === "number" && (
                  <span className="font-display text-2xl font-bold text-ink">{c.count}</span>
                )}
              </div>
              <p className="mt-4 text-[15px] font-semibold text-ink">{c.label}</p>
              <p className="mt-1 text-[13px] text-muted">{c.desc}</p>
              {"badge" in c && c.badge ? (
                <p className="mt-2 inline-flex rounded-full bg-accent-red/10 px-2.5 py-0.5 text-[12px] font-semibold text-accent-red">
                  {c.badge} chưa xử lý
                </p>
              ) : null}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
