import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/admin-app.css";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: ReactNode }) {
  return children;
}
