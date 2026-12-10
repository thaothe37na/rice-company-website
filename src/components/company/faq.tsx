"use client";

import { useState } from "react";
import Icon from "@/components/ui/icon";

export default function Faq({ items }: { items: [string, string][] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="co-faq">
      {items.map(([q, a], i) => (
        <div key={q} className={`co-faq-it${i === open ? " open" : ""}`}>
          <button type="button" className="co-faq-q" aria-expanded={i === open} aria-controls={`co-faq-${i}`} onClick={() => setOpen(i === open ? -1 : i)}>{q}<span className="co-faq-ic"><Icon name="plus" size={15} sw={2.4} /></span></button>
          <p className="co-faq-a" id={`co-faq-${i}`} hidden={i !== open}>{a}</p>
        </div>
      ))}
    </div>
  );
}
