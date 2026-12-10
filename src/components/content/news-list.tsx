"use client";

import { useEffect, useRef, useState } from "react";
import { NewsCard, type CardData } from "@/components/content/news-bits";
import Icon from "@/components/ui/icon";

const FIRST = 6;
/** Các bài sau bài nổi bật; `total` tính cả bài nổi bật. */
export default function NewsList({ items, total }: { items: CardData[]; total: number }) {
  const [shown, setShown] = useState(FIRST);
  const box = useRef<HTMLDivElement>(null);
  const prev = useRef(FIRST);
  useEffect(() => {
    if (shown === prev.current) return;
    box.current?.querySelectorAll<HTMLElement>(".ct-card")[prev.current]?.focus({ preventScroll: true });
    prev.current = shown;
  }, [shown]);
  const more = items.length > shown;
  return (
    <div ref={box}>
      {items.length > 0 && <div className="ct-cards">{items.slice(0, shown).map((n, i) => <NewsCard key={n.slug} n={n} className={i >= FIRST ? "ct-new" : ""} />)}</div>}
      {items.length > FIRST && <div className="ct-more">{more && <button className="btn btn-soft" type="button" onClick={() => setShown((s) => s + FIRST)}>Xem thêm bài<Icon name="chevDown" size={16} sw={2.2} /></button>}<span className="muted">Đang xem {Math.min(shown + 1, total)}/{total} bài</span></div>}
    </div>
  );
}
