import { Play } from "lucide-react";
import SectionHeading from "@/components/section-heading";
import VideoPlayer from "@/components/video-player";
import { youtubeId } from "@/lib/youtube";
import { readContent } from "@/lib/content";

export default async function VideoIntro() {
  const { home } = await readContent();
  const youtube = home.videoUrl ? youtubeId(home.videoUrl) : null;

  return (
    <section id="video" className="bg-surface">
      <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
        <SectionHeading
          eyebrow="Video giới thiệu"
          icon={<Play className="h-4 w-4" />}
          title="Nhìn thấy nhà máy, thấy con người"
          lead="Hành trình 30 năm của Lam Sơn Thái Bình — từ xưởng xay xát đầu tiên năm 1996 tới nhà máy chế biến lương thực và hệ thống kho vận hôm nay."
        />
        <div className="reveal relative mt-12 aspect-video overflow-hidden rounded-[var(--radius-card)] border border-line bg-ink shadow-[var(--shadow-soft)]">
          <VideoPlayer
            youtube={youtube}
            poster="/images/video-poster.webp"
            title="Video giới thiệu Lam Sơn Thái Bình"
          />
        </div>
      </div>
    </section>
  );
}
