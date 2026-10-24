"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";
import Turnstile, { turnstileOn } from "@/components/turnstile";

type Errors = Partial<Record<"name" | "phone", string>>;

export default function ContactForm({ variant = "card" }: { variant?: "card" | "plain" }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [need, setNeed] = useState("Nhận báo giá gạo sỉ");
  const [company, setCompany] = useState(""); // honeypot
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "pending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);

  const card = variant === "card";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Vui lòng nhập tên của bạn.";
    if (!/^[0-9+\s().-]{8,15}$/.test(phone.trim())) next.phone = "Số điện thoại chưa hợp lệ.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    if (turnstileOn && !captcha) {
      setErrorMsg("Vui lòng chờ xác minh captcha bên dưới.");
      setStatus("error");
      return;
    }

    setStatus("pending");
    setErrorMsg("");
    try {
      const res = await fetch("/api/lien-he", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, need, company, turnstile: captcha }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setErrorMsg(typeof d.message === "string" ? d.message : "");
        throw new Error(String(res.status));
      }
      track("generate_lead", { need });
      setStatus("sent");
    } catch {
      setCaptchaReset((n) => n + 1);
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div
        className={cn(
          "text-center",
          card &&
            "rounded-[var(--radius-card)] border border-line bg-surface p-8 shadow-[var(--shadow-soft)]",
        )}
      >
        <CheckCircle2 className="mx-auto h-10 w-10 text-brand" />
        <h3 className="mt-4 font-display text-xl font-semibold text-ink">Đã gửi yêu cầu</h3>
        <p className="mt-2 text-[14px] text-muted">
          Cảm ơn {name}. Chúng tôi sẽ liên hệ trong thời gian sớm nhất.
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setName("");
            setPhone("");
            setCaptchaReset((n) => n + 1);
          }}
          className="mt-5 rounded-full border border-brand/30 px-5 py-2.5 text-sm font-semibold text-brand"
        >
          Gửi yêu cầu khác
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className={cn(
        card &&
          "rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] md:p-8",
      )}
    >
      <div className={cn("grid", card ? "gap-5" : "gap-4")}>
        {/* honeypot — ẩn với người dùng, bot hay điền */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />

        <div>
          <label htmlFor="cf-name" className="text-[13px] font-semibold text-ink">
            Họ tên
          </label>
          <input
            id="cf-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nguyễn Văn A"
            className="mt-1.5 w-full rounded-xl border border-line bg-bg px-4 py-3 text-[15px] outline-none transition-colors focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25"
          />
          {errors.name && <p className="mt-1.5 text-[13px] text-accent-red">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="cf-phone" className="text-[13px] font-semibold text-ink">
            Số điện thoại
          </label>
          <input
            id="cf-phone"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09xx xxx xxx"
            className="mt-1.5 w-full rounded-xl border border-line bg-bg px-4 py-3 text-[15px] outline-none transition-colors focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25"
          />
          {errors.phone && <p className="mt-1.5 text-[13px] text-accent-red">{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="cf-need" className="text-[13px] font-semibold text-ink">
            Nhu cầu
          </label>
          <div className="relative mt-1.5">
            <select
              id="cf-need"
              value={need}
              onChange={(e) => setNeed(e.target.value)}
              className="w-full appearance-none rounded-xl border border-line bg-bg px-4 py-3 pr-11 text-[15px] outline-none transition-colors focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25"
            >
              <option>Nhận báo giá gạo sỉ</option>
              <option>Đăng ký làm đại lý</option>
              <option>Mua gạo cao cấp (bán lẻ)</option>
              <option>Hợp tác / xuất khẩu</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          </div>
        </div>

        <Turnstile onToken={setCaptcha} resetKey={captchaReset} theme="light" />

        {status === "error" && (
          <p className="rounded-xl border border-accent-red/30 bg-accent-red/5 px-4 py-3 text-[13px] text-accent-red">
            {errorMsg || "Gửi chưa thành công. Anh/chị thử lại, hoặc gọi hotline để được báo giá ngay."}
          </p>
        )}

        <button
          type="submit"
          disabled={status === "pending"}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-brand700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <Send className="h-4 w-4" />
          {status === "pending" ? "Đang gửi…" : "Gửi yêu cầu"}
        </button>
        <p className="text-center text-[12px] text-muted">
          Hoặc gọi hotline để được báo giá nhanh.
        </p>
      </div>
    </form>
  );
}
