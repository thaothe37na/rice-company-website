import type { Metadata } from "next";
import AuthCard from "@/components/admin/auth-card";
import ForgotForm from "@/components/admin/forgot-form";

export const metadata: Metadata = {
  title: "Quên mật khẩu | Quản trị",
  robots: { index: false, follow: false },
};

export default function ForgotPage() {
  return (
    <AuthCard title="Quên mật khẩu">
      <ForgotForm />
    </AuthCard>
  );
}
