"use client";

import { useState, type InputHTMLAttributes } from "react";
import { api } from "@/components/admin/api";
import { leaveOk, useLeaveGuard, useSynced } from "@/components/admin/hooks";
import Ic from "@/components/admin/icon";
import { cut, lenState, type Range, SEO_D, SEO_T, TRACK_RX, type TrackKey, trackNorm } from "@/components/admin/logic";
import { Area, Dialog, Err, Field, Head, Lbl, Rows, Slot, Tabs, useFilePick, useUpload } from "@/components/admin/ui";
import { useForm } from "@/components/admin/use-form";
import { type AboutInput, type InfoInput, parseAbout, parseInfo, parseSeoPage, parseTracking, type SeoPageInput } from "@/components/admin/validate";
import { SEO_KEYS } from "@/lib/catalog";
import { BRAND, SITE_URL } from "@/lib/site";
import type { Settings } from "@/lib/types";

type Tab = "info" | "about" | "seo" | "track" | "account";
const TABS: [Tab, string][] = [["info", "Thông tin công ty"], ["about", "Trang giới thiệu"], ["seo", "SEO"], ["track", "Mã theo dõi"], ["account", "Tài khoản"]];

// ---------- thông tin công ty ----------
const INFO: [keyof InfoInput, string, string, InputHTMLAttributes<HTMLInputElement>?, boolean?][] = [
  ["company", "Tên công ty", "Công ty Cổ phần Lam Sơn Thái Bình", {}, true],
  ["address", "Địa chỉ", "Số nhà, đường, xã, tỉnh", {}, true],
  ["hotline", "Hotline", "0227 355 2666", { inputMode: "tel" }],
  ["email", "Email", "ten@congty.vn", { type: "email" }],
  ["tax", "Mã số thuế", "10 số", { inputMode: "numeric" }],
  ["hours", "Giờ làm việc", "Thứ Hai đến Thứ Bảy, 7:30 đến 17:00"],
  ["zalo", "Zalo (số hoặc link)", "Để trống thì dùng hotline"],
  ["facebook", "Trang Facebook", "https://www.facebook.com/…", { inputMode: "url" }],
  ["youtube", "Kênh YouTube", "https://www.youtube.com/@…", { inputMode: "url" }],
  ["map", "Link Google Maps nhà máy", "Để trống thì web tìm theo địa chỉ", { inputMode: "url" }, true],
];
function Info({ start }: { start: InfoInput }) {
  const { f, set, errs, submit, dirty, busy, toast, reset } = useForm<InfoInput>(start, ".ad-set");
  useLeaveGuard(dirty);
  const save = () => submit(parseInfo(f), async (item) => {
    await api("PUT", "settings", { section: "info", item });
    toast("Đã lưu. Đầu trang và chân trang website đã cập nhật");
  });
  return (
    <form className="ad-set" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
      <section className="ad-set-main ad-grid2">
        {INFO.map(([k, l, p, attrs, span]) => <Field key={k} label={l} span={span} placeholder={p} value={f[k]} err={errs[k]} maxLength={300} {...attrs} onChange={(e) => set({ [k]: e.target.value })} />)}
        <div className="ad-set-bar span2"><button type="button" className="ad-btn" onClick={reset} disabled={!dirty || busy}>Hoàn tác</button><button type="submit" className="ad-btn green" disabled={busy || !dirty}>{busy ? "Đang lưu…" : "Lưu thông tin"}</button></div>
      </section>
      <aside className="ad-set-side" aria-label="Xem trước chân trang">
        <h2 className="ad-h3">Chân trang website</h2>
        <span className="ad-hint">Đổi theo khi bạn gõ. Bấm Lưu để áp dụng cho cả web.</span>
        <div className="ad-ftp"><b>{f.company || "Tên công ty"}</b><span>{f.address || "Địa chỉ"}</span><span className="num">{f.hotline || "Hotline"} · {f.email || "Email"}</span><span className="num">MST {f.tax}</span>{f.hours && <span>{f.hours}</span>}</div>
        <p className="ad-hint">Facebook, YouTube để trống thì chân trang không hiện biểu tượng đó.</p>
      </aside>
    </form>
  );
}

// ---------- trang giới thiệu ----------
function AboutForm({ start }: { start: AboutInput }) {
  const { f, set, errs, submit, dirty, busy, toast, reset } = useForm<AboutInput>(start, ".ad-about");
  useLeaveGuard(dirty);
  const pdf = useUpload();
  const logo = useUpload();
  const pickPdf = useFilePick((files) => pdf.send(files, "pdf", (url, file) => set({ certs: [...f.certs, { name: file.name.replace(/\.pdf$/i, ""), url }] })), { pdf: true });
  const pickLogo = useFilePick((files) => logo.send(files, "image", (url) => set({ partners: [...f.partners, { name: "", img: url, url: "" }] })));
  const partner = (i: number, v: Partial<AboutInput["partners"][number]>) => set({ partners: f.partners.map((p, n) => (n === i ? { ...p, ...v } : p)) });
  const wait = busy || pdf.busy || logo.busy;
  const save = () => submit(parseAbout(f), async (item) => {
    await api("PUT", "settings", { section: "about", item });
    toast("Đã lưu. Website đã cập nhật");
    return item;
  });
  return (
    <form className="ad-about" noValidate onSubmit={(e) => { e.preventDefault(); if (!wait) save(); }}>
      <section className="ad-pf-sec ad-grid2">
        <h2 className="ad-h2 span2">Phim giới thiệu</h2>
        <Field label="Link YouTube" span inputMode="url" value={f.film} err={errs.film} maxLength={300} placeholder="https://www.youtube.com/watch?v=…" hint="Để trống thì nút xem phim và khung phim tự ẩn trên web." onChange={(e) => set({ film: e.target.value })} />
        <Field label="Tên phim" value={f.filmTitle} maxLength={80} onChange={(e) => set({ filmTitle: e.target.value })} />
        <Field label="Dòng chữ nhỏ" value={f.filmSub} maxLength={140} onChange={(e) => set({ filmSub: e.target.value })} />
        <div className="ad-slots ad-slots-share span2"><Slot label="Ảnh bìa phim" src={f.filmImg} ratio="16 / 9" hint="Ảnh ngang, từ 1600px. Hiện ở trang chủ và trang giới thiệu." onChange={(filmImg) => set({ filmImg })} /></div>
      </section>
      <section className="ad-pf-sec ad-grid2">
        <h2 className="ad-h2 span2">Con số và chặng đường</h2>
        <Rows label="Con số nổi bật" add="Thêm con số" max={3} rows={f.stats} err={errs.stats} cols={[{ ph: "1996", label: "Con số" }, { ph: "Năm thành lập", label: "Chú thích" }]} onChange={(r) => set({ stats: r as AboutInput["stats"] })} hint="Tối đa 3 ô. Ô thứ tư là số loại gạo, web tự đếm. Trang chủ lấy ô đầu và ô cuối." />
        <Rows label="Chặng đường" add="Thêm mốc" max={6} rows={f.miles} err={errs.miles} cols={[{ ph: "2008", label: "Năm" }, { ph: "Mở rộng nhà máy", label: "Tên mốc" }, { ph: "Một câu mô tả", label: "Mô tả" }]} onChange={(r) => set({ miles: r as AboutInput["miles"] })} hint="Xếp từ năm cũ tới năm mới, tối đa 6 mốc." />
        <Rows label="Vùng trồng liên kết" add="Thêm vùng" max={10} rows={f.zones} err={errs.zones} cols={[{ ph: "Đông Hưng", label: "Tên vùng" }, { ph: "Đại điền cạnh nhà máy", label: "Ghi chú" }]} onChange={(r) => set({ zones: r as AboutInput["zones"] })} />
      </section>
      <section className="ad-pf-sec">
        <h2 className="ad-h2">Chứng nhận và hồ sơ năng lực</h2>
        <div className="ad-pdfs">
          {f.certs.map((d, i) => (
            <div className="ad-pdf" key={d.url}>
              <span className="ad-pdf-i"><Ic n="file" s={19} w={2} /></span>
              <span><input className="ad-input ad-pdf-name" value={d.name} maxLength={120} aria-label={`Tên hồ sơ ${i + 1}`} onChange={(e) => set({ certs: f.certs.map((x, n) => (n === i ? { ...x, name: e.target.value } : x)) })} /></span>
              <a className="ad-tbtn" href={d.url} target="_blank">Xem</a>
              <button type="button" className="ad-tbtn muted" aria-label={`Gỡ ${d.name}`} onClick={() => set({ certs: f.certs.filter((_, n) => n !== i) })}>Gỡ</button>
            </div>
          ))}
          {!f.certs.length && <p className="ad-hint" style={{ padding: "14px 0" }}>Chưa có file nào nên web đang ẩn mục này.</p>}
        </div>
        {f.certs.length < 12 && <button type="button" className="ad-btn" style={{ marginTop: 14 }} onClick={pickPdf.open} disabled={pdf.busy}><Ic n="plus" s={16} w={2.2} />{pdf.busy ? "Đang tải…" : "Thêm file PDF"}</button>}
        {pickPdf.input}
      </section>
      <section className="ad-pf-sec">
        <h2 className="ad-h2">Đối tác</h2>
        {f.partners.map((p, i) => (
          <div className="ad-partner" key={i}>
            <span className="ad-partner-i">{p.img ? <img src={p.img} alt="" /> : "Logo"}</span>
            <input className="ad-input" value={p.name} maxLength={80} placeholder="Tên đối tác" aria-label={`Tên đối tác ${i + 1}`} onChange={(e) => partner(i, { name: e.target.value })} />
            <input className="ad-input" value={p.url} maxLength={300} inputMode="url" placeholder="Link website (không bắt buộc)" aria-label={`Link đối tác ${i + 1}`} onChange={(e) => partner(i, { url: e.target.value })} />
            <button type="button" className="ad-rowin-x" aria-label={`Bỏ đối tác ${p.name || i + 1}`} onClick={() => set({ partners: f.partners.filter((_, n) => n !== i) })}><Ic n="close" s={15} w={2.2} /></button>
          </div>
        ))}
        {!f.partners.length && <p className="ad-hint" style={{ padding: "14px 0" }}>Chưa có đối tác nào nên web đang ẩn mục này.</p>}
        <Err>{errs.partners}</Err>
        {f.partners.length < 24 && (
          <div className="ad-partner-add">
            <button type="button" className="ad-btn" onClick={pickLogo.open} disabled={logo.busy}><Ic n="plus" s={16} w={2.2} />{logo.busy ? "Đang tải…" : "Thêm logo đối tác"}</button>
            <button type="button" className="ad-tbtn" onClick={() => set({ partners: [...f.partners, { name: "", img: "", url: "" }] })}>Thêm tên, chưa có logo</button>
          </div>
        )}
        {pickLogo.input}
      </section>
      <div className="ad-set-bar ad-about-bar"><button type="button" className="ad-btn" onClick={reset} disabled={!dirty || wait}>Hoàn tác</button><button type="submit" className="ad-btn green" disabled={wait || !dirty}>{busy ? "Đang lưu…" : "Lưu trang giới thiệu"}</button></div>
    </form>
  );
}

// ---------- SEO ----------
const NOTE = { over: "Quá dài, Google sẽ cắt bớt", short: "Hơi ngắn", ok: "Vừa đẹp" };
function Count({ n, r }: { n: number; r: Range }) {
  const s = lenState(n, r);
  return <span className="ad-cnt"><b className={s}>{n}</b>/{r[1]} ký tự · <span className={s}>{NOTE[s]}</span></span>;
}
function SeoDialog({ start, label, path, onClose, onSaved }: { start: SeoPageInput; label: string; path: string; onClose: () => void; onSaved: (s: Settings) => void }) {
  const { f, set, errs, submit, dirty, busy, toast } = useForm<SeoPageInput>(start, ".ad-dlg");
  const save = () => submit(parseSeoPage(f), async (item) => {
    const { settings } = await api<{ settings: Settings }>("PUT", "settings", { section: "seo", item });
    toast(`Đã lưu SEO trang ${label}`);
    onSaved(settings);
  });
  return (
    <Dialog title={`SEO · ${label}`} sub="Tiêu đề và mô tả khi trang hiện trên Google." save="Lưu SEO" busy={busy} dirty={dirty} onClose={onClose} onSubmit={save}>
      <Field label="Tiêu đề trên Google" span value={f.title} maxLength={120} err={errs.title} hint={<Count n={f.title.length} r={SEO_T} />} onChange={(e) => set({ title: e.target.value })} />
      <Area label="Mô tả trên Google" span value={f.desc} maxLength={320} err={errs.desc} hint={<Count n={f.desc.length} r={SEO_D} />} onChange={(e) => set({ desc: e.target.value })} />
      <div className="ad-field span2"><span>Xem trước trên Google</span><div className="ad-serp">
        <span className="ad-serp-site"><img src="/img/logo.png" alt="" /><span><b>{BRAND}</b><span>{SITE_URL.replace(/^https?:\/\//, "")}{path === "/" ? "" : ` › ${path.slice(1)}`}</span></span></span>
        <b className="ad-serp-t">{cut(f.title || "Tiêu đề trang", 61)}</b><span className="ad-serp-d">{cut(f.desc || "Mô tả trang", 161)}</span></div></div>
      <div className="ad-slots ad-slots-share span2"><Slot label="Ảnh chia sẻ (Zalo, Facebook)" src={f.img} ratio="1200 / 630" spec={[1200, 630, "chia sẻ"]} hint="1200×630 px. Để trống thì dùng ảnh mặc định." rm onChange={(img) => set({ img })} /></div>
    </Dialog>
  );
}
function Seo({ initial }: { initial: Settings["seo"] }) {
  const [seo, setSeo] = useSynced(initial);
  const [edit, setEdit] = useState<(typeof SEO_KEYS)[number] | null>(null);
  return (
    <>
      <div className="ad-table ad-t-seo">
        <div className="ad-thead"><span>Trang</span><span>Tiêu đề trên Google</span><span>Mô tả</span><span>Độ dài</span><span className="r">Thao tác</span></div>
        {SEO_KEYS.map((k) => {
          const v = seo[k.key];
          const ok = lenState(v.title.length, SEO_T) === "ok" && lenState(v.desc.length, SEO_D) === "ok";
          return (
            <div className="ad-row" key={k.key}>
              <span className="ad-name"><b>{k.label}</b><span className="num">{k.path}</span></span>
              <span className="ad-kv ad-seo-t"><Lbl>Tiêu đề</Lbl><span>{v.title}</span></span>
              <span className="ad-kv muted ad-seo-d"><Lbl>Mô tả</Lbl><span>{v.desc}</span></span>
              <span className="ad-kv"><Lbl>Độ dài</Lbl><span className={`ad-status ${ok ? "pub" : "sch"}`}><i />{ok ? "Đạt" : "Nên sửa"}</span></span>
              <span className="ad-act"><button type="button" className="ad-tbtn" onClick={() => setEdit(k)}>Sửa</button></span>
            </div>
          );
        })}
      </div>
      <p className="ad-hint ad-setnote">Tiêu đề và mô tả của từng loại gạo, từng bài viết sửa ngay trong trang sửa sản phẩm và bài viết.</p>
      {edit && <SeoDialog start={{ key: edit.key, ...seo[edit.key] }} label={edit.label} path={edit.path} onClose={() => setEdit(null)} onSaved={(s) => { setSeo(s.seo); setEdit(null); }} />}
    </>
  );
}

// ---------- mã theo dõi ----------
const TRACK: [TrackKey, string, string, string][] = [
  ["ga4", "Google Analytics 4, mã đo lường", "G-XXXXXXXXXX", "Lấy ở Google Analytics: Quản trị › Luồng dữ liệu › Web."],
  ["pixel", "Facebook Pixel ID", "15 hoặc 16 chữ số", "Lấy ở Meta Events Manager › Nguồn dữ liệu. Chỉ gồm số."],
  ["gsc", "Google Search Console, mã xác minh", "Dán mã hoặc cả thẻ <meta …>", "Chọn cách xác minh Thẻ HTML, chép cả thẻ rồi dán vào đây."],
];
function Track({ start }: { start: Settings["tracking"] }) {
  const { f, set, errs, submit, dirty, busy, toast } = useForm(start, ".ad-track");
  useLeaveGuard(dirty);
  const save = () => {
    const r = parseTracking(f);
    submit(r, async (item) => {
      await api("PUT", "settings", { section: "tracking", item });
      toast(Object.values(item).some(Boolean) ? "Đã lưu mã theo dõi" : "Đã gỡ mã theo dõi");
      return item;
    });
  };
  return (
    <form className="ad-track" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
      {TRACK.map(([k, label, p, hint]) => {
        const v = trackNorm(k, f[k]);
        const ok = v && TRACK_RX[k].test(v);
        return (
          <div className="ad-trk" key={k}>
            <Field label={label} value={f[k]} placeholder={p} maxLength={500} autoComplete="off" spellCheck={false} err={errs[k]} onChange={(e) => set({ [k]: e.target.value })} />
            <span className={`ad-trk-st ${ok ? "on" : v ? "bad" : ""}`}>{!v ? "Chưa gắn" : ok ? <><Ic n="check" s={14} w={2.6} />Đúng định dạng</> : <><Ic n="warn" s={14} w={2} />Sai định dạng</>}</span>
            <span className="ad-hint">{hint}</span>
          </div>
        );
      })}
      <div className="ad-set-bar"><button type="submit" className="ad-btn green" disabled={busy || !dirty}>{busy ? "Đang lưu…" : "Lưu mã theo dõi"}</button></div>
      <p className="ad-hint">Mã gắn vào mọi trang công khai, không gắn vào trang quản trị.</p>
    </form>
  );
}

// ---------- tài khoản ----------
const EMPTY = { currentPassword: "", newPassword: "", again: "" };
function Account({ user }: { user: string }) {
  const { f, set, errs, submit, busy, toast } = useForm(EMPTY, ".ad-track");
  const save = () => {
    const e: Record<string, string> = {};
    if (!f.currentPassword) e.currentPassword = "Nhập mật khẩu đang dùng.";
    if (f.newPassword.length < 8) e.newPassword = "Mật khẩu mới cần ít nhất 8 ký tự.";
    else if (f.newPassword === f.currentPassword) e.newPassword = "Mật khẩu mới phải khác mật khẩu đang dùng.";
    if (f.again !== f.newPassword) e.again = "Hai lần nhập chưa giống nhau.";
    submit({ value: f, errs: e }, async ({ currentPassword, newPassword }) => {
      await api("PUT", "account", { currentPassword, newPassword });
      toast("Đã đổi mật khẩu. Các máy khác đã bị đăng xuất");
      return EMPTY;
    });
  };
  const field = (k: keyof typeof EMPTY, label: string, auto: string, hint?: string) => <Field label={label} type="password" autoComplete={auto} value={f[k]} err={errs[k]} hint={hint} maxLength={200} onChange={(e) => set({ [k]: e.target.value })} />;
  return (
    <form className="ad-track" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
      <h2 className="ad-h3">Đổi mật khẩu</h2>
      <Field label="Tên đăng nhập" value={user} autoComplete="username" readOnly />
      {field("currentPassword", "Mật khẩu đang dùng", "current-password")}
      {field("newPassword", "Mật khẩu mới", "new-password", "Ít nhất 8 ký tự. Nên dùng một câu ngắn dễ nhớ mà người khác khó đoán.")}
      {field("again", "Nhập lại mật khẩu mới", "new-password")}
      <div className="ad-set-bar"><button type="submit" className="ad-btn green" disabled={busy}>{busy ? "Đang lưu…" : "Đổi mật khẩu"}</button></div>
      <p className="ad-hint">Đổi xong, mọi máy khác đang đăng nhập sẽ bị đăng xuất.</p>
    </form>
  );
}

export default function SettingsAdmin({ settings, user }: { settings: Settings; user: string }) {
  const [tab, setTab] = useState<Tab>("info");
  return (
    <>
      <Head crumb="Cài đặt chung" title="Cài đặt chung" lead="Thông tin công ty, các đường link, phim và trang giới thiệu. SEO quyết định tiêu đề, mô tả khi web hiện trên Google." />
      <Tabs<Tab> label="Nhóm cài đặt" items={TABS} cur={tab} onPick={(t) => { if (t !== tab && leaveOk()) setTab(t); }} idOf={(id) => ({ id: `ad-set-${id}`, panel: "ad-set-panel" })} />
      <div id="ad-set-panel" role="tabpanel" aria-labelledby={`ad-set-${tab}`}>
        {tab === "info" && <Info start={settings.contact} />}
        {tab === "about" && <AboutForm start={{ ...settings.about, film: settings.film }} />}
        {tab === "seo" && <Seo initial={settings.seo} />}
        {tab === "track" && <Track start={settings.tracking} />}
        {tab === "account" && <Account user={user} />}
      </div>
    </>
  );
}
