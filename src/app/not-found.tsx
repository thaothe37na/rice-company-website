import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-[60vh] max-w-[1280px] place-items-center px-5 py-24 md:px-8">
      <div className="text-center">
        <SearchX className="mx-auto h-12 w-12 text-brand" />
        <p className="mt-6 text-[12px] font-semibold uppercase tracking-[0.18em] text-gold600">
          Lỗi 404
        </p>
        <h1 className="mt-3 font-display text-[clamp(2.5rem,1.5rem+4vw,4rem)] font-semibold text-ink">
          Không tìm thấy trang
        </h1>
        <p className="mx-auto mt-3 max-w-[46ch] text-[15px] text-muted">
          Trang này không tồn tại hoặc đã được di chuyển. Anh/chị quay lại trang chủ hoặc xem bộ
          sản phẩm gạo.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-brand700"
          >
            Về trang chủ
          </Link>
          <Link
            href="/san-pham"
            className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-brand px-6 py-3.5 text-[15px] font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
          >
            Xem sản phẩm
          </Link>
        </div>
      </div>
    </main>
  );
}
