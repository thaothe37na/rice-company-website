import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/login-form";
import Ic from "@/components/admin/icon";
import { loggedIn } from "@/components/admin/session";

export const metadata: Metadata = { title: { absolute: "Đăng nhập quản trị" } };

export default async function Page() {
  if (await loggedIn()) redirect("/quan-tri/tong-quan");
  return (
    <div className="ad-login">
      <div className="ad-login-pic">
        <img src="/img/hero-dong-vang.jpg" alt="Cánh đồng lúa chín ở Thái Bình" />
        <div className="ad-login-cap">
          <span className="eyebrow">Lam Sơn Thái Bình</span>
          <b>Quản trị website Lam Sơn Thái Bình</b>
          <span>Sản phẩm, đại lý, mã truy xuất, slide, popup và tin tức.</span>
        </div>
      </div>
      <div className="ad-login-side">
        <div className="ad-login-box">
          <span className="ad-login-brand"><img src="/img/logo.png" alt="Logo Lam Sơn Thái Bình" /><span>Lam Sơn Thái Bình</span></span>
          <h1>Đăng nhập</h1>
          <p className="ad-lead">Dành cho nhân viên Lam Sơn và VADI.</p>
          <LoginForm />
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="ad-back" href="/"><Ic n="ext" s={16} w={2} />Về trang chủ website</a>
        </div>
      </div>
    </div>
  );
}
