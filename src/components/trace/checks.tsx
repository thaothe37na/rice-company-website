"use client";

import { useState } from "react";
import Icon from "@/components/ui/icon";

/** Các điểm tự kiểm tra trên bao gạo, bấm để đánh dấu. */
export default function Checks({ items }: { items: string[] }) {
  const [on, setOn] = useState<string[]>([]);
  return <ul className="tx-check">{items.map((c) => <li key={c}><button type="button" aria-pressed={on.includes(c)} onClick={() => setOn((v) => (v.includes(c) ? v.filter((x) => x !== c) : [...v, c]))}><span className="bx"><Icon name="check" size={13} sw={3} /></span>{c}</button></li>)}</ul>;
}
