"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const Ctx = createContext(1);
export const useScans = () => useContext(Ctx);
export const ScanCount = () => <>{useScans()}</>;

/** Báo lượt quét một lần khi mở trang, rồi hiện số mới cho mọi chỗ bên trong. */
export default function ScanProvider({ code, initial, children }: { code: string; initial: number; children: ReactNode }) {
  const [n, setN] = useState(Math.max(1, initial));
  useEffect(() => {
    fetch("/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((r: { scans?: number } | null) => { if (r?.scans) setN(r.scans); })
      .catch(() => {});
  }, [code]);
  return <Ctx.Provider value={n}>{children}</Ctx.Provider>;
}
