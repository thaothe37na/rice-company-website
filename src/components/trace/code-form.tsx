"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/ui/icon";
import { normCode } from "@/lib/catalog";

/** Ô nhập mã lô lớn ở trang Truy xuất và trang báo mã sai. */
export default function CodeForm({ initial = "", example, className = "tx-form" }: { initial?: string; example: string; className?: string }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [bad, setBad] = useState(false);
  return (
    <>
      <form
        className={`${className}${bad ? " err" : ""}`}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const c = normCode(v);
          if (!c) {
            setBad(true);
            return void e.currentTarget.querySelector("input")?.focus();
          }
          router.push(`/truy-xuat/${encodeURIComponent(c)}`);
        }}
      >
        <label className="tx-form-l" htmlFor="tx-code"><span className="ic"><Icon name="search" size={18} /></span><span className="sr">Mã lô gạo</span>
          <input id="tx-code" value={v} onChange={(e) => { setV(e.target.value); setBad(false); }} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder={example} maxLength={40} aria-invalid={bad} aria-describedby="tx-code-err" /></label>
        <button className="btn tx-form-b" type="submit">Tra cứu</button>
      </form>
      {bad && <span className="err-msg tx-err" id="tx-code-err">Nhập mã lô in dưới tem QR, ví dụ {example}.</span>}
    </>
  );
}
