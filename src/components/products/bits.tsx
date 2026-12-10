import Link from "next/link";

export const TASTE_KEYS = ["Dẻo", "Thơm", "Nở"] as const;
export const TASTE_WORDS = {
  Dẻo: ["", "Khô", "Hơi dẻo", "Dẻo vừa", "Dẻo", "Rất dẻo"],
  Thơm: ["", "Ít thơm", "Thơm nhẹ", "Thơm vừa", "Thơm", "Rất thơm"],
  Nở: ["", "Rất ít nở", "Ít nở", "Nở vừa", "Nở nhiều", "Rất nở"],
};

export function Meter({ n, label }: { n: number; label: string }) {
  return <span className="sp-meter" role="img" aria-label={`${label} ${n} trên 5`}>{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= n ? "on" : undefined} />)}</span>;
}

/** Đường dẫn đầu trang. Mỗi nhóm trang có class riêng trong thiết kế. */
export function Crumb({ items, className = "sp-crumb" }: { items: [string, string?][]; className?: string }) {
  return (
    <nav className={className} aria-label="Breadcrumb">
      {items.map(([t, h], i) => (
        <span key={t} style={{ display: "contents" }}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {h ? <Link href={h}>{t}</Link> : <span aria-current="page">{t}</span>}
        </span>
      ))}
    </nav>
  );
}
