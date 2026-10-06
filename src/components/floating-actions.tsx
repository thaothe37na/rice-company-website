"use client";

import { useEffect, useState } from "react";
import { ArrowUp, MessageSquareText, Phone, X } from "lucide-react";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import ContactForm from "@/components/contact-form";
import type { Settings } from "@/lib/settings";
import { cn } from "@/lib/utils";

const BTN =
  "grid h-12 w-12 place-items-center rounded-full text-white shadow-[0_6px_18px_rgba(0,0,0,0.18)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

export default function FloatingActions({ settings }: { settings: Settings }) {
  const [open, setOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div
        className="fixed bottom-5 right-4 z-[70] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <button
          type="button"
          aria-label="Lên đầu trang"
          title="Lên đầu trang"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className={cn(
            BTN,
            "bg-ink",
            showTop ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0",
          )}
        >
          <ArrowUp className="h-5 w-5" />
        </button>

        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Mở form tư vấn"
            title="Form tư vấn"
            className={cn(BTN, "bg-gold text-[#2A2107]")}
          >
            <MessageSquareText className="h-5 w-5" />
          </button>
        </PopoverTrigger>

        <a
          href={settings.zalo}
          target="_blank"
          rel="noopener"
          aria-label="Chat Zalo"
          title="Chat Zalo"
          className={cn(BTN, "bg-[#0068FF]")}
        >
          <span className="text-[11px] font-bold tracking-tight">Zalo</span>
        </a>

        <a
          href={settings.hotlineHref}
          aria-label={`Gọi ${settings.hotline}`}
          title={`Gọi ${settings.hotline}`}
          className={cn(BTN, "bg-brand")}
        >
          <Phone className="h-5 w-5" />
        </a>

        <PopoverAnchor asChild>
          <span aria-hidden className="absolute bottom-0 right-full mr-4 h-px w-px" />
        </PopoverAnchor>
      </div>

      <PopoverContent
        side="left"
        align="end"
        sideOffset={12}
        collisionPadding={12}
        className="w-[min(27rem,calc(100vw-2rem))] gap-0 overflow-hidden rounded-2xl p-0"
      >
        <div className="flex items-start justify-between gap-3 bg-brand px-5 py-4 text-white">
          <div>
            <h2 className="font-display text-lg font-semibold">Tư vấn &amp; báo giá</h2>
            <p className="text-[13px] text-white/75">
              Để lại số, chúng tôi gọi lại trong giờ làm việc.
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={() => setOpen(false)}
            className="grid h-8 w-8 flex-none place-items-center rounded-full bg-white/15 transition-colors hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[76vh] overflow-y-auto p-6">
          <ContactForm variant="plain" />
        </div>
      </PopoverContent>
    </Popover>
  );
}
