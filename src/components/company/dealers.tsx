"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pic } from "@/components/company/bits";
import DealerForm, { type DealerFormHandle } from "@/components/company/dealer-form";
import { Crumb } from "@/components/products/bits";
import Icon from "@/components/ui/icon";
import { DEALER_TYPES, PROVINCES, mapsHref, plain, telHref } from "@/lib/catalog";
import type { Dealer } from "@/lib/types";

// nhãn tỉnh trên bản đồ minh hoạ (phần trăm trong vùng ghim)
const LABELS: [string, number, number][] = [["Hà Nội", 3, 34], ["Hưng Yên", 50, 78], ["Hải Phòng", 70, 52], ["Ninh Bình", 3, 66], ["Quảng Ninh", 76, 2]];
const ve = { vectorEffect: "non-scaling-stroke" } as const;

export default function Dealers({ dealers, prov, type, hotline }: { dealers: Dealer[]; prov: string; type: string; hotline: string }) {
  const router = useRouter();
  const [term, setTerm] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const map = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLElement>(null);
  const dk = useRef<HTMLElement>(null);
  const form = useRef<DealerFormHandle>(null);
  const chips = useRef<HTMLDivElement>(null);

  // màn hẹp: cuộn hàng nút để thấy tỉnh đang chọn
  useEffect(() => {
    const on = chips.current?.querySelector<HTMLElement>(".chip.on");
    if (on && chips.current) chips.current.scrollLeft = on.offsetLeft > innerWidth * 0.6 ? on.offsetLeft - 40 : 0;
  }, [prov]);

  const list = useMemo(() => {
    const t = plain(term);
    return dealers.filter((d) => (!prov || d.prov === prov) && (!type || d.type === type) && (!t || plain(`${d.name} ${d.addr} ${d.prov} ${d.type}`).includes(t)));
  }, [dealers, prov, type, term]);
  const cur = list.find((d) => d.id === sel) ?? list[0];
  const known = [...new Set([...PROVINCES, ...dealers.map((d) => d.prov)])];
  const provs = ["", ...(prov && !known.includes(prov) ? [...known, prov] : known)];
  const none = !dealers.length || (!!prov && !dealers.some((d) => d.prov === prov));

  const go = (p: string, t: string) => {
    setSel(null);
    const q = new URLSearchParams();
    if (p) q.set("tinh", p);
    if (t) q.set("loai", t);
    router.replace(`/dai-ly${q.size ? `?${q}` : ""}`, { scroll: false });
  };
  const pick = (id: string, fromList: boolean) => {
    setSel(id);
    if (!fromList || innerWidth >= 1000 || !map.current) return;
    const r = map.current.getBoundingClientRect();
    if (r.top < 64 || r.bottom > innerHeight) map.current.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const register = (p: string) => {
    dk.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    form.current?.focusFor(p);
  };

  return (
    <>
      <section className="wrap co-head">
        <Crumb className="co-crumb" items={[["Trang chủ", "/"], ["Hệ thống đại lý"]]} />
        <div className="co-head-grid"><h1 className="h-display co-h1">Hệ thống đại lý<br />phân phối</h1>
          <p className="lead co-head-p">Tìm nhà phân phối, đại lý và cửa hàng bán gạo Lam Sơn gần bạn. Gọi trước để hỏi loại gạo và quy cách bao đang có sẵn.</p></div>
        <form className="co-search" role="search" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
          <span className="co-search-ic"><Icon name="search" size={18} /></span>
          <label className="sr" htmlFor="co-q">Tìm đại lý</label>
          <input id="co-q" type="search" placeholder="Tên cửa hàng, đường, phường…" value={term} onChange={(e) => { setTerm(e.target.value); setSel(null); }} autoComplete="off" maxLength={80} />
          <label className="co-search-prov"><span className="sr">Tỉnh, thành</span><Icon name="pin" size={17} />
            <select value={prov} onChange={(e) => go(e.target.value, type)}>{provs.map((p) => <option key={p} value={p}>{p || "Tất cả tỉnh, thành"}</option>)}</select></label>
          <button className="btn btn-green co-search-btn" type="submit">Tìm đại lý</button>
        </form>
      </section>

      <section className={`wrap co-dl${none ? " co-none" : ""}`} ref={listRef}>
        <div className="chips co-provs" ref={chips} role="group" aria-label="Lọc theo tỉnh">{provs.map((p) => <button key={p} className={`chip${p === prov ? " on" : ""}`} type="button" aria-pressed={p === prov} onClick={() => go(p, type)}>{p || "Tất cả"}</button>)}</div>
        <div className={`co-map${list.length ? "" : " is-empty"}`} ref={map} aria-label="Bản đồ đại lý" role="region">
          <svg className="co-map-bg" viewBox="0 0 600 760" preserveAspectRatio="none" aria-hidden="true">
            <g fill="#E4EBD3"><rect x="40" y="430" width="120" height="80" rx="10" /><rect x="180" y="470" width="90" height="110" rx="10" /><rect x="360" y="90" width="140" height="70" rx="10" /><rect x="420" y="520" width="120" height="120" rx="10" /><rect x="70" y="250" width="100" height="70" rx="10" /></g>
            <g fill="none" strokeLinecap="round">
              <path d="M-20 140 C 110 170, 170 270, 270 320 S 430 430, 640 470" stroke="#D3E2DF" strokeWidth="22" {...ve} />
              <path d="M250 330 C 300 420, 300 520, 380 600 S 520 700, 640 720" stroke="#D3E2DF" strokeWidth="10" {...ve} />
              <path d="M60 -10 L 230 780" stroke="#fff" strokeWidth="7" {...ve} />
              <path d="M-10 400 L 610 340" stroke="#fff" strokeWidth="7" {...ve} />
              <path d="M330 -10 C 350 200, 400 420, 440 780" stroke="#fff" strokeWidth="5" {...ve} />
              <path d="M-10 610 C 150 590, 300 640, 610 600" stroke="#fff" strokeWidth="4" {...ve} />
            </g>
          </svg>
          <span className="co-map-tag">Bản đồ minh hoạ</span>
          <div className="co-map-area">
            {LABELS.map(([t, x, y]) => <span key={t} className="co-map-lb" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true">{t}</span>)}
            <span className="co-map-lb co-river" style={{ left: "30%", top: "30%" }} aria-hidden="true">sông Hồng</span>
            <div>{list.map((d, i) => <button key={d.id} className={`co-pin${d === cur ? " on" : ""}`} type="button" style={{ left: `${d.x}%`, top: `${d.y}%` }} aria-pressed={d === cur} aria-label={`${i + 1}. ${d.name}`} onClick={() => pick(d.id, false)}>{i + 1}</button>)}</div>
          </div>
          <div className="co-mapcard">
            {cur ? (
              <><span className="co-mapcard-tx"><b>{cur.name}</b><span>{cur.addr}</span></span>
                <a className="btn btn-green co-mapcard-btn" href={telHref(cur.phone)}><Icon name="phone" size={16} /><span>Gọi<span className="co-d-in"> {cur.phone}</span></span></a></>
            ) : (
              <><span className="co-mapcard-tx"><b>{none ? "Chưa có đại lý ở tỉnh này" : "Không có nơi nào khớp"}</b><span>Gọi phòng kinh doanh để được giới thiệu nơi mua gần nhất</span></span>
                <a className="btn btn-green co-mapcard-btn" href={telHref(hotline)}><Icon name="phone" size={16} /><span>Gọi<span className="co-d-in"> {hotline}</span></span></a></>
            )}
          </div>
        </div>
        <div className="co-list">
          <div className="co-count"><span aria-live="polite">Đang hiện <b>{list.length}</b> đại lý{list.length > 0 && <span className="co-d-in">Bấm vào một nơi để xem trên bản đồ</span>}</span>
            <label className="co-type"><span className="sr">Loại hình</span><select value={type} onChange={(e) => go(prov, e.target.value)}><option value="">Tất cả loại hình</option>{DEALER_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label></div>
          <div className="co-rows">
            {list.map((d, i) => (
              <div className={`co-row${d === cur ? " on" : ""}`} key={d.id}>
                <button className="co-row-main" type="button" aria-pressed={d === cur} onClick={() => pick(d.id, true)}>
                  <span className="co-num">{i + 1}</span>
                  <span className="co-row-tx"><span className="co-tp">{d.type} · {d.prov}</span><b>{d.name}</b>
                    <span className="co-addr"><span className="co-m-ic"><Icon name="pin" size={15} /></span><span>{d.addr}{d.hours && <span className="co-d-in">Mở cửa {d.hours}</span>}</span></span>
                    {d.hours && <span className="co-hours"><Icon name="clock" size={15} />Mở cửa {d.hours}</span>}</span>
                </button>
                <span className="co-row-act"><a className="co-tel" href={telHref(d.phone)}><Icon name="phone" size={15} />{d.phone}</a>
                  <a className="co-dir" href={mapsHref(d)} target="_blank" rel="noopener noreferrer">Chỉ đường<span className="co-m-ic"><Icon name="arrow" size={15} /></span></a></span>
              </div>
            ))}
            {!list.length && (none ? (
              <>
                <div className="co-empty"><span className="co-empty-ic"><Icon name="pin" size={34} /></span>
                  <h2>{prov ? `${prov} chưa có đại lý` : "Danh sách đại lý đang được cập nhật"}</h2>
                  <p>Gọi phòng kinh doanh để được giới thiệu nơi mua gần nhất, hoặc đặt giao tận nơi.</p>
                  <div className="co-empty-btns"><a className="btn btn-green" href={telHref(hotline)}><Icon name="phone" size={17} />Gọi {hotline}</a>{prov && dealers.length > 0 && <button className="btn btn-soft" type="button" onClick={() => go("", type)}>Xem tất cả tỉnh</button>}</div></div>
                <div className="co-become"><img src="/img/nhom-lam-hang.webp" alt="Bao gạo trong kho" loading="lazy" />
                  <span><b>Bạn muốn làm đại lý{prov && ` ở ${prov}`}?</b><span>Lam Sơn đang tìm đối tác phân phối{prov ? " tại tỉnh này" : " tại các tỉnh miền Bắc"}.</span>
                    <button className="co-become-link" type="button" onClick={() => register(prov || PROVINCES[0])}>Đăng ký làm đại lý<Icon name="arrow" size={14} /></button></span></div>
              </>
            ) : (
              <div className="co-empty co-empty-left"><h2>Không tìm thấy đại lý phù hợp</h2>
                <p>Thử tên khác, hoặc gọi {hotline} để được giới thiệu nơi mua gần nhất.</p>
                <div className="co-empty-btns"><button className="btn btn-green" type="button" onClick={() => { setTerm(""); go("", ""); }}>Xoá bộ lọc</button><Link className="btn btn-soft" href="/lien-he">Liên hệ phòng kinh doanh</Link></div></div>
            ))}
          </div>
        </div>
      </section>

      <section className="co-dk" id="dang-ky" ref={dk}><div className="wrap co-dk-in">
        <div className="co-dk-intro">
          <h2 className="h2">Đăng ký làm đại lý</h2>
          <p className="lead">Nguồn gạo ổn định từ nhà máy, có mã truy xuất trên từng bao để bạn yên tâm bán cho khách.</p>
          <Pic m="/img/nhom-lam-hang.webp" d="/img/sp-vn10.webp" alt="Công nhân bốc bao gạo trong kho Lam Sơn" className="co-dk-img" />
          <ul className="co-pts co-d"><li>Giá theo sản lượng và quy cách đóng bao</li><li>Giao tận kho trong khu vực miền Bắc</li><li>Mỗi lô hàng kèm mã truy xuất và phiếu kiểm nghiệm</li></ul>
        </div>
        <div className="co-card"><DealerForm ref={form} prov={prov} hotline={hotline} /></div>
      </div></section>
    </>
  );
}
