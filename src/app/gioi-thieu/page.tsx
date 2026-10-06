import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Boxes,
  Building2,
  Compass,
  Eye,
  Factory,
  FileCheck2,
  FlaskConical,
  Globe2,
  History,
  Landmark,
  MapPinned,
  Phone,
  ShieldCheck,
  Target,
  Truck,
} from "lucide-react";
import Counter from "@/components/counter";
import SectionHeading from "@/components/section-heading";
import { certifications, site } from "@/content/site";

export const metadata: Metadata = {
  alternates: { canonical: "/gioi-thieu" },
  title: "Giới thiệu — Lam Sơn Thái Bình (LATEXCO)",
  description:
    "30 năm xay xát, đánh bóng gạo và sản xuất bột thô: câu chuyện từ 1996, sứ mệnh — tầm nhìn, cơ cấu tập đoàn 4 công ty thành viên và năng lực nhà máy Lam Sơn Thái Bình.",
};

/** ponytail: mốc thời gian là bản nháp — KH xác nhận trước go-live (Build Spec §5, §6). */
const MILESTONES = [
  {
    year: "1996",
    title: "Khởi nghiệp từ xay xát",
    desc: "Thành lập cơ sở xay xát và kinh doanh vật tư nông nghiệp tại Thái Bình — tiền thân của LATEXCO.",
  },
  {
    year: "2005",
    title: "Xây nhà máy riêng",
    desc: "Đầu tư dây chuyền xay xát — lau bóng đầu tiên, chủ động chất lượng thay vì gia công thuê.",
  },
  {
    year: "2013",
    title: "Mở rộng thành tập đoàn",
    desc: "Lần lượt thành lập các công ty thành viên: vận tải, thương mại và đầu tư.",
  },
  {
    year: "2018",
    title: "Thêm dây chuyền bột thô",
    desc: "Đa dạng hóa từ hạt lúa: sản xuất bột thô phục vụ chế biến và chăn nuôi.",
  },
  {
    year: "2021",
    title: "Chuyển đổi hữu cơ",
    desc: "Khởi động chương trình chuyển đổi hữu cơ trên vùng nguyên liệu liên kết.",
  },
  {
    year: "2024",
    title: "Vốn điều lệ 288 tỷ",
    desc: "Tăng vốn điều lệ, chuẩn hóa mô hình 4 công ty thành viên trong tập đoàn.",
  },
  {
    year: "Nay",
    title: "Minh bạch tới từng bao",
    desc: "Hoàn thiện truy xuất QR từng lô, mở rộng cung ứng gạo sỉ và bước ra thị trường xuất khẩu.",
  },
] as const;

const COMPANIES = [
  {
    icon: Truck,
    name: "Vận tải Lam Sơn",
    role: "Chủ động đội xe giao gạo tận kho cho đại lý, nhà phân phối và đối tác.",
  },
  {
    icon: Globe2,
    name: "Lam Sơn Global",
    role: "Đầu mối thương mại quốc tế — xúc tiến và xuất khẩu gạo ra thị trường nước ngoài.",
  },
  {
    icon: Boxes,
    name: "ABC Việt Nam",
    role: "Thành viên phụ trách chuỗi cung ứng và phân phối trong tập đoàn.",
  },
  {
    icon: Landmark,
    name: "Đầu tư Lam Sơn",
    role: "Đầu tư hạ tầng nhà máy, kho bãi và vùng nguyên liệu cho các mảng sản xuất.",
  },
] as const;

const CAPABILITIES = [
  { value: <Counter to={1996} />, label: "Năm thành lập" },
  { value: <Counter to={288} suffix=" tỷ" />, label: "Vốn điều lệ" },
  { value: "1/3", label: "Sản lượng lúa toàn tỉnh" },
  { value: <Counter to={30} />, label: "Năm kinh nghiệm" },
] as const;

const CERT_ICONS = [Award, FileCheck2, FlaskConical, MapPinned];

const STRENGTHS = [
  {
    icon: Factory,
    text: "Quy trình khép kín: sấy — xay xát — đánh bóng — đóng bao tại một nhà máy.",
  },
  {
    icon: ShieldCheck,
    text: "Kiểm soát chất lượng theo lô, có phiếu kiểm nghiệm và mã truy xuất từng bao.",
  },
  {
    icon: Truck,
    text: "Chủ động đội xe, giao tận kho cho đại lý và đối tác.",
  },
] as const;

export default function AboutPage() {
  return (
    <main>
      {/* 1. Hero ngắn */}
      <section>
        <div className="mx-auto max-w-[1280px] px-5 pb-10 pt-12 md:px-8 md:pb-14 md:pt-20">
          <p className="reveal flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-brand">
            <Building2 className="h-4 w-4" /> Về chúng tôi · Từ 1996
          </p>
          <h1 className="reveal mt-4 max-w-[22ch] font-display text-[clamp(2.25rem,1.4rem+4vw,4rem)] font-semibold text-ink">
            Ba mươi năm gắn với đồng đất Thái Bình
          </h1>
          <p className="reveal mt-5 max-w-[58ch] text-[17px] text-muted">
            Thành lập năm 1996, Lam Sơn Thái Bình (LATEXCO) đi từ cơ sở xay xát nhỏ tới tập đoàn
            4 công ty thành viên: xay xát, đánh bóng gạo, sản xuất bột thô và cung ứng gạo sỉ.
          </p>
        </div>

        {/* Dải facts — đồng bộ dải signature ở trang chủ */}
        <div className="border-y border-line bg-surface2/60">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-8 gap-y-2 px-5 py-4 text-[13px] font-semibold text-brand md:px-8">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-accent-red" /> Nhà máy riêng tại Cụm CN Xuân Động
            </span>
            <span className="text-muted">4 công ty thành viên · Vốn điều lệ 288 tỷ</span>
          </div>
        </div>
      </section>

      {/* 2. Câu chuyện 30 năm */}
      <section className="bg-surface">
        <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
          <SectionHeading
            eyebrow="Câu chuyện 30 năm"
            icon={<History className="h-4 w-4" />}
            title="Từ 1996 đến nay, thêm việc chứ không bỏ việc"
            lead="Mỗi cột mốc là một việc đã làm thật trong nhà máy và trên đồng — không có bước ngoặt thần kỳ nào."
          />
          <p className="reveal mt-4 text-[13px] italic text-muted">
            * Nội dung sẽ được KH xác nhận.
          </p>

          <ol className="mt-12">
            {MILESTONES.map((m) => (
              <li
                key={m.year}
                className="reveal relative border-l border-line pb-10 pl-8 last:pb-0 md:grid md:grid-cols-[7rem_1fr] md:gap-8 md:pl-12"
              >
                <span
                  aria-hidden
                  className="absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-gold bg-surface"
                />
                <span className="font-display text-xl font-bold leading-none text-gold600 md:text-2xl">
                  {m.year}
                </span>
                <div className="mt-2 md:mt-0">
                  <p className="font-semibold text-ink">{m.title}</p>
                  <p className="mt-1 text-[14px] text-muted">{m.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Sứ mệnh / tầm nhìn */}
      <section>
        <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
          <SectionHeading
            eyebrow="Sứ mệnh & tầm nhìn"
            icon={<Compass className="h-4 w-4" />}
            title="Làm gạo tử tế, nghĩ dài hạn"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="reveal rounded-[var(--radius-card)] bg-brand p-8 text-white shadow-[var(--shadow-soft)] md:p-10">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-gold">
                <Target className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-2xl font-semibold">Sứ mệnh</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-white/80">
                Để mỗi bao gạo xuất xưởng đều truy được về vùng trồng, ngày đóng gói và người
                chịu trách nhiệm — gạo ngon đến tay bếp ăn với giá của người làm thật, không
                qua trung gian đội giá.
              </p>
            </div>
            <div className="reveal rounded-[var(--radius-card)] border border-line bg-surface p-8 shadow-[var(--shadow-soft)] md:p-10">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/15 text-gold600">
                <Eye className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-2xl font-semibold text-ink">Tầm nhìn</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                Một trong những doanh nghiệp lúa gạo dẫn đầu miền Bắc về quy mô và độ minh
                bạch: vùng nguyên liệu chuyển đổi hữu cơ, nhà máy vận hành khép kín, thị
                trường mở rộng từ nội địa tới xuất khẩu.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Cơ cấu tổ chức & tập đoàn */}
      <section className="bg-surface">
        <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
          <SectionHeading
            eyebrow="Cơ cấu tập đoàn"
            icon={<Boxes className="h-4 w-4" />}
            title="Một tập đoàn, bốn công ty thành viên"
            lead="Công ty Cổ phần Lam Sơn Thái Bình là hạt nhân của tập đoàn — mỗi công ty thành viên phụ trách một mắt xích riêng."
          />
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {COMPANIES.map((c) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.name}
                  className="reveal rounded-[var(--radius-card)] border border-line bg-bg p-6 shadow-[var(--shadow-soft)]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">{c.name}</h3>
                  <p className="mt-2 text-[14px] text-muted">{c.role}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-6 text-[13px] text-muted">
            * Vai trò và hồ sơ sở hữu từng công ty sẽ cập nhật theo tài liệu pháp lý KH cung cấp.
          </p>
        </div>
      </section>

      {/* 5. Nhà máy & năng lực */}
      <section>
        <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
          <SectionHeading
            eyebrow="Nhà máy & năng lực"
            icon={<Factory className="h-4 w-4" />}
            title="Năng lực đủ để giữ lời hứa sản lượng"
            lead="Nhà máy đặt tại Cụm công nghiệp Xuân Động — chủ động từ khâu sấy, xay xát đến đóng bao và giao hàng."
          />
          <div className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {CAPABILITIES.map((c) => (
              <div
                key={c.label}
                className="reveal rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)]"
              >
                <span className="font-display text-[clamp(1.9rem,1.2rem+2.2vw,2.75rem)] font-bold leading-none text-brand">
                  {c.value}
                </span>
                <p className="mt-3 text-[12px] uppercase tracking-[0.14em] text-muted">
                  {c.label}
                </p>
              </div>
            ))}
          </div>

          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {STRENGTHS.map((s) => {
              const Icon = s.icon;
              return (
                <li key={s.text} className="reveal flex gap-3 text-[14px] text-muted">
                  <Icon className="mt-0.5 h-5 w-5 flex-none text-brand" />
                  {s.text}
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-[13px] text-muted">
            * Thông số công suất chi tiết sẽ cập nhật khi KH xác nhận.
          </p>
        </div>
      </section>

      {/* 6. Chứng nhận */}
      <section className="bg-surface">
        <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
          <SectionHeading
            eyebrow="Chứng nhận & hồ sơ"
            icon={<Award className="h-4 w-4" />}
            title="Cam kết có giấy tờ, không nói suông"
            lead="Hồ sơ năng lực sẵn sàng cho nhà phân phối, bếp ăn và đối tác kiểm tra."
          />
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {certifications.map((c, i) => {
              const Icon = CERT_ICONS[i] ?? Award;
              return (
                <div
                  key={c.name}
                  className="reveal rounded-[var(--radius-card)] border border-line bg-bg p-6 shadow-[var(--shadow-soft)]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">{c.name}</h3>
                  <p className="mt-1 text-[14px] text-muted">{c.note}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-6 text-[13px] text-muted">
            * Hình ảnh/file chứng nhận sẽ được cập nhật khi khách hàng gửi hồ sơ.
          </p>
        </div>
      </section>

      {/* 7. CTA band */}
      <section className="bg-brand text-white">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start gap-8 px-5 py-16 md:flex-row md:items-center md:justify-between md:px-8 md:py-20">
          <div className="reveal">
            <h2 className="font-display text-[clamp(1.8rem,1.2rem+2.4vw,2.75rem)] font-semibold">
              Xem nhà máy trước khi đặt đơn?
            </h2>
            <p className="mt-3 max-w-[52ch] text-[15px] text-white/75">
              Đặt lịch tham quan hoặc để lại nhu cầu — đội ngũ Lam Sơn phản hồi trong ngày làm việc.
            </p>
          </div>
          <div className="reveal flex flex-wrap gap-3 md:justify-end">
            <Link
              href="/lien-he"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-[15px] font-semibold text-ink transition-transform hover:-translate-y-0.5 hover:bg-gold600"
            >
              Liên hệ với chúng tôi <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={site.hotlineHref}
              className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-white/40 px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10"
            >
              <Phone className="h-4 w-4" /> {site.hotline}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
