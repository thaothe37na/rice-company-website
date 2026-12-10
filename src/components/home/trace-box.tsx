"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "@/components/ui/icon";
import { normCode } from "@/lib/catalog";

export default function TraceBox({ sample }: { sample?: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [v, setV] = useState("");
  return (
    <form
      className="hb-trace"
      onSubmit={(e) => {
        e.preventDefault();
        const c = normCode(v);
        if (!c) return input.current?.focus();
        router.push(`/truy-xuat/${encodeURIComponent(c)}`);
      }}
    >
      <span className="hb-trace-h"><Icon name="qr" size={18} sw={2.2} /><b>Tra nguồn gốc bao gạo</b></span>
      <span className="hb-trace-p">Nhập mã lô in dưới tem QR trên bao.</span>
      <span className="pill-search"><label className="sr" htmlFor="hb-code">Mã lô gạo</label><input id="hb-code" ref={input} value={v} onChange={(e) => setV(e.target.value)} placeholder={`Ví dụ ${sample ?? "LS-2026-0142"}`} autoComplete="off" autoCapitalize="characters" maxLength={40} /><button className="btn btn-yellow" type="submit">Tra cứu</button></span>
      <span className="hb-trace-alt"><Link href="/truy-xuat/quet"><Icon name="camera" size={15} />Quét bằng camera</Link>{sample && <button type="button" onClick={() => { setV(sample); input.current?.focus(); }}>Thử mã mẫu</button>}</span>
    </form>
  );
}
