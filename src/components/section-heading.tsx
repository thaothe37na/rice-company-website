import type { ReactNode } from "react";

export default function SectionHeading({
  eyebrow,
  icon,
  title,
  lead,
  action,
}: {
  eyebrow: string;
  icon?: ReactNode;
  title: string;
  lead?: string;
  action?: ReactNode;
}) {
  return (
    <div className="reveal flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-gold600">
          {icon}
          {eyebrow}
        </p>
        <h2 className="mt-3 font-display text-[clamp(2rem,1.2rem+3vw,3.1rem)] font-semibold text-ink">
          {title}
        </h2>
        {lead && <p className="mt-3 text-[15px] text-muted">{lead}</p>}
      </div>
      {action}
    </div>
  );
}
