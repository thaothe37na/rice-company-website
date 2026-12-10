"use client";

import { useState } from "react";
import { useLead } from "@/components/forms/use-lead";
import { useToast } from "@/components/shell/toast";
import { validPhone } from "@/lib/catalog";

/** Ô để lại số điện thoại ở chân trang. */
export default function QuickQuote() {
  const toast = useToast();
  const { busy, send, checkConsent, consentBox } = useLead("callback");
  const [phone, setPhone] = useState("");
  const [bad, setBad] = useState(false);
  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        if (!validPhone(phone)) {
          setBad(true);
          e.currentTarget.querySelector<HTMLInputElement>("#ft-phone")?.focus();
          return toast("Nhập số điện thoại để phòng kinh doanh gọi lại");
        }
        if (!checkConsent()) return;
        if (await send({ phone })) {
          setPhone("");
          toast("Đã nhận. Phòng kinh doanh sẽ gọi lại trong giờ hành chính");
        }
      }}
    >
      <label className="sr" htmlFor="ft-phone">Số điện thoại</label>
      <input className={`input${bad ? " err" : ""}`} id="ft-phone" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="Số điện thoại của bạn" value={phone} aria-invalid={bad} onChange={(e) => { setPhone(e.target.value); setBad(false); }} />
      <button className="btn btn-green" type="submit" disabled={busy}>{busy ? "Đang gửi…" : "Nhận báo giá"}</button>
      {consentBox}
    </form>
  );
}
