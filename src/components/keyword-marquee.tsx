const WORDS = [
  "Đại điền Đông Hưng",
  "Xay xát khép kín",
  "Chỉ dẫn địa lý",
  "Hữu cơ chuyển đổi",
  "30 năm",
  "Truy xuất QR",
];

export default function KeywordMarquee() {
  return (
    <div className="overflow-hidden border-y border-line bg-surface2/50 py-4">
      <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap">
        {[...WORDS, ...WORDS].map((w, i) => (
          <span
            key={i}
            className="flex items-center gap-10 text-[13px] font-semibold uppercase tracking-[0.12em] text-brand"
          >
            {w}
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          </span>
        ))}
      </div>
    </div>
  );
}
