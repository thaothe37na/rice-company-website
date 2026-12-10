import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Không tìm thấy trang", robots: { index: false } };

/** Địa chỉ không có trên web: báo 404 nhưng vẫn giữ đầu trang, chân trang. */
export default function Missing() {
  notFound();
}
