import type { Metadata } from "next";
import Scanner from "@/components/trace/scanner";

export const metadata: Metadata = { title: "Quét mã truy xuất", robots: { index: false } };

export default function ScanPage() {
  return <div className="tx tx-pg-scan"><Scanner example="LS-2026-0142" /></div>;
}
