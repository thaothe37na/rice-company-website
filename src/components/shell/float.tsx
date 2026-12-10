"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Nút Zalo, gọi điện nổi. Trên điện thoại chỉ hiện sau khi cuộn, để không che nút ở màn đầu. */
export default function Float({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => setOn(window.scrollY > window.innerHeight * 0.6);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  return <div className={`float${on ? " on" : ""}`} id="float">{children}</div>;
}
