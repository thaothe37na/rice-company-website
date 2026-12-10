"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/components/admin/api";
import { useSave, useSynced } from "@/components/admin/hooks";
import Ic from "@/components/admin/icon";
import { NEWS_ST, newsStatus, type NewsStatus } from "@/components/admin/labels";
import { Ask, Head, Lbl, Tabs } from "@/components/admin/ui";
import { dmy, newsCat, plain } from "@/lib/catalog";
import type { Article } from "@/lib/types";

export type NewsRow = Pick<Article, "slug" | "title" | "cat" | "date" | "img" | "status">;
type Tab = NewsStatus | "all";
const PAGE = 30;

export default function News({ initial, today }: { initial: NewsRow[]; today: string }) {
  const [list, setList] = useSynced(initial);
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const [max, setMax] = useState(PAGE);
  const [asking, setAsking] = useState("");
  const { busy, run, toast } = useSave();
  const is = (n: NewsRow, t: Tab) => t === "all" || newsStatus(n, today) === t;
  const key = plain(q);
  const rows = list.filter((n) => is(n, tab) && (!key || plain(n.title).includes(key)));
  const remove = (n: NewsRow) =>
    run(async () => {
      await api("DELETE", "news", { slug: n.slug });
      setList(list.filter((x) => x.slug !== n.slug));
      setAsking("");
      toast("Đã xoá bài viết");
    });
  return (
    <>
      <Head crumb="Tin tức" title="Tin tức" lead="Bài đã đăng hiện ở trang Tin lúa gạo. Bài hẹn giờ tự đăng vào ngày đã chọn."
        actions={<Link className="ad-btn green" href="/quan-tri/tin-tuc/moi"><Ic n="plus" s={17} w={2.2} />Viết bài mới</Link>} />
      <Tabs<Tab> label="Trạng thái bài viết" cur={tab} onPick={setTab} items={([["all", "Tất cả"], ["pub", NEWS_ST.pub], ["sch", NEWS_ST.sch], ["draft", NEWS_ST.draft]] as [Tab, string][]).map(([id, t]) => [id, t, list.filter((n) => is(n, id)).length])} />
      {list.length > 8 && <div className="ad-tools"><label className="ad-search"><Ic n="search" s={17} w={2} /><span className="sr">Tìm bài viết</span><input type="search" value={q} placeholder="Tìm theo tiêu đề" onChange={(e) => setQ(e.target.value)} /></label></div>}
      <div className="ad-table ad-t-news">
        {rows.slice(0, max).map((n) => {
          const st = newsStatus(n, today);
          const ask = asking === n.slug;
          return (
            <div className={`ad-row${ask ? " asking" : ""}`} key={n.slug}>
              <span className="ad-news">{n.img ? <img src={n.img} alt="" loading="lazy" /> : <span className="ad-news-no"><Ic n="image" s={20} /></span>}<span><span className="ad-news-cat">{newsCat(n.cat).name}</span><b>{n.title}</b></span></span>
              <span className="ad-kv muted"><Lbl>Ngày</Lbl>{st === "sch" ? `Hẹn ${dmy(n.date)}` : dmy(n.date)}</span>
              <span className="ad-kv"><Lbl>Trạng thái</Lbl><span className={`ad-status ${st}`}><i />{NEWS_ST[st]}</span></span>
              <span className="ad-act">{ask
                ? <Ask text="Xoá bài này?" label={`Xác nhận xoá ${n.title}`} busy={busy} onYes={() => remove(n)} onNo={() => setAsking("")} />
                : <><Link className="ad-tbtn" href={`/quan-tri/tin-tuc/${n.slug}`}>Sửa</Link><button type="button" className="ad-tbtn red" onClick={() => setAsking(n.slug)}>Xoá</button></>}</span>
            </div>
          );
        })}
        {!rows.length && <p className="ad-empty">{list.length ? "Không có bài nào ở mục này." : "Chưa có bài viết nào. Bấm Viết bài mới để bắt đầu."}</p>}
      </div>
      {rows.length > max && <button type="button" className="ad-btn ad-morebtn" onClick={() => setMax(max + PAGE)}>Xem thêm {Math.min(PAGE, rows.length - max)} bài</button>}
    </>
  );
}
