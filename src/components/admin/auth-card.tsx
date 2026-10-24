import type { ReactNode } from "react";
import { Package } from "lucide-react";

/** Khung chung cho các trang đăng nhập / quên / đặt lại mật khẩu. */
export default function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand px-4 text-white">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-gold text-[#2A2107]">
            <Package className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-xl font-semibold">{title}</h1>
          <p className="mt-1 text-sm text-white/60">Gạo Lam Sơn Thái Bình</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">{children}</div>
      </div>
    </div>
  );
}

export const AUTH_INPUT =
  "mt-2 w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-[15px] text-white outline-none placeholder:text-white/40 focus:border-gold";
export const AUTH_LABEL = "block text-sm font-medium text-white/80";
export const AUTH_BUTTON =
  "mt-6 w-full rounded-full bg-gold px-5 py-3 text-[15px] font-semibold text-[#2A2107] transition-colors hover:bg-gold600 disabled:opacity-60";
export const AUTH_LINK = "mt-4 block text-center text-sm text-white/60 transition-colors hover:text-gold";
