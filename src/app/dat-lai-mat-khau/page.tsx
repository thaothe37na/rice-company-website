import type { Metadata } from "next";
import AuthCard from "@/components/admin/auth-card";
import ResetForm from "@/components/admin/reset-form";

export const metadata: Metadata = {
  title: "Đặt lại mật khẩu | Quản trị",
  robots: { index: false, follow: false },
  referrer: "no-referrer", // không để token trong URL lọt sang trang khác
};

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthCard title="Đặt mật khẩu mới">
      <ResetForm token={typeof token === "string" ? token : ""} />
    </AuthCard>
  );
}
