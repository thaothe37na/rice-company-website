import { Play } from "lucide-react";
import SectionHeading from "@/components/section-heading";

export default function VideoIntro() {
  return (
    <section id="video" className="bg-surface">
      <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
        <SectionHeading
          eyebrow="Video giới thiệu"
          icon={<Play className="h-4 w-4" />}
          title="Nhìn thấy nhà máy, thấy con người"
          lead="Video giới thiệu công ty — thay bằng video thật khi khách hàng gửi link."
        />
        <div className="reveal mt-12 overflow-hidden rounded-[var(--radius-card)] border border-line shadow-[var(--shadow-soft)]">
          <div className="relative grid aspect-video place-items-center bg-gradient-to-br from-[#E9DFC6] via-[#DCE4C2] to-[#8FB473]">
            <button
              type="button"
              aria-label="Phát video giới thiệu"
              className="group grid h-20 w-20 place-items-center rounded-full bg-brand text-white shadow-xl transition-transform hover:scale-105"
            >
              <Play className="h-8 w-8 translate-x-0.5" fill="currentColor" />
            </button>
            <span className="absolute bottom-5 left-5 rounded-full bg-surface/90 px-4 py-1.5 text-[12px] font-semibold text-brand backdrop-blur">
              Video giới thiệu · đang chờ nội dung thật
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
