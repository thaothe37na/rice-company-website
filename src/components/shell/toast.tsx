"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import Icon from "@/components/ui/icon";

const Ctx = createContext<(msg: string) => void>(() => {});
/** toast("Đã lưu") hiện thông báo ngắn ở cuối màn hình. */
export const useToast = () => useContext(Ctx);

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState("");
  const [on, setOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((m: string) => {
    setMsg(m);
    setOn(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOn(false), 2600);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div className={`toast${on ? " on" : ""}`} role="status" aria-live="polite">
        {msg && <span style={{ color: "var(--yellow)" }}><Icon name="check" size={16} sw={3} /></span>}
        {msg}
      </div>
    </Ctx.Provider>
  );
}
