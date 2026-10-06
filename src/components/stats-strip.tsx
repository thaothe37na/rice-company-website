import Counter from "@/components/counter";
import { readContent } from "@/lib/content";

function StatValue({ value }: { value: string }) {
  const m = value.match(/^(\d+)(.*)$/);
  if (!m) return <>{value}</>;
  const suffix = m[2] ?? "";
  const to = Number(m[1]);
  if (!Number.isFinite(to) || to <= 0 || suffix.includes("/")) return <>{value}</>;
  return <Counter to={to} suffix={suffix} />;
}

export default async function StatsStrip() {
  const { stats } = await readContent();

  return (
    <section className="bg-brand text-white">
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-y-8 px-5 py-10 md:grid-cols-4 md:px-8 md:py-12">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={"flex flex-col items-start px-1 md:px-6 " + (i > 0 ? "md:border-l md:border-line/25" : "")}
          >
            <span className="font-display text-[clamp(2rem,1.2rem+2.4vw,3rem)] font-bold leading-none tabular-nums">
              <StatValue value={s.value} />
            </span>
            <span className="mt-2 text-[13px] uppercase tracking-[0.14em] text-white/70">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
