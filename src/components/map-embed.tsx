import { site } from "@/content/site";
import { cn } from "@/lib/utils";

/** Google Maps nhúng không cần API key (dùng chế độ output=embed). */
export default function MapEmbed({ className }: { className?: string }) {
  const q = encodeURIComponent(site.address);
  return (
    <div className={cn("overflow-hidden rounded-[var(--radius-card)] border border-line", className)}>
      <iframe
        title={`Bản đồ ${site.brand} — ${site.address}`}
        src={`https://maps.google.com/maps?q=${q}&z=15&output=embed`}
        className="h-64 w-full md:h-72"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
