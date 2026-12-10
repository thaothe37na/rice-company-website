import Link from "next/link";
import { Crumb } from "@/components/products/bits";
import { TIcon } from "@/components/trace/bits";
import CodeForm from "@/components/trace/code-form";
import Icon from "@/components/ui/icon";
import { LINES, SCAN_WARN, bareName, normCode, zaloHref } from "@/lib/catalog";
import { publicProducts, readList, readSettings, sampleData } from "@/lib/data";
import { pageSeo } from "@/lib/page-seo";

export const generateMetadata = () => pageSeo("truy-xuat");

const EXAMPLE = "LS-2026-0142";
const WHERE = [
  ["01", "Tìm tem có mã QR", "Tem vàng, có chữ “Truy xuất nguồn gốc Lam Sơn”."],
  ["02", "Quét bằng camera hoặc Zalo", "Không cần cài ứng dụng, điện thoại mở thẳng trang kết quả."],
  ["03", "Hoặc gõ mã lô", `Mã in ngay dưới QR, dạng LS-năm-số lô, ví dụ ${EXAMPLE.replaceAll("-", "\u2011")}.`],
];
const SEE_M = [
  ["pin", "Vùng trồng", "Cánh đồng, xã, diện tích, cách canh tác."],
  ["sprout", "Giống và mùa vụ", "Giống lúa, vụ chiêm xuân hay vụ mùa."],
  ["cal", "Ngày thu hoạch", "Ngày gặt và ngày lúa về kho."],
  ["mill", "Xay xát, đóng gói", "Ngày xay xát, đóng bao, hạn dùng."],
  ["doc", "Phiếu kiểm nghiệm", "Kết quả kiểm nghiệm của lô, tải về được."],
  ["scan", "Số lần quét", "Cảnh báo khi mã bị quét bất thường."],
] as const;
const SEE_D = [
  ["01", "Vùng trồng", "Cánh đồng, xã, diện tích và cách canh tác.", "dong-lua-xa.jpg", "Cánh đồng lúa rộng"],
  ["02", "Giống và mùa vụ", "Giống lúa, vụ chiêm xuân hay vụ mùa.", "lua-xanh.jpg", "Lúa xanh đang lớn"],
  ["03", "Ngày thu hoạch", "Ngày gặt và ngày lúa về kho.", "bong-lua-vang.jpg", "Bông lúa chín vàng"],
  ["04", "Xay xát, đóng gói", "Ngày xay xát, đóng bao và hạn dùng.", "video-poster.webp", "Dây chuyền xay xát trong nhà máy"],
  ["05", "Phiếu kiểm nghiệm", "Kết quả kiểm nghiệm của lô, tải về được.", "hat-gao.jpg", "Hạt gạo trắng"],
];

export default async function TracePage({ searchParams }: PageProps<"/truy-xuat">) {
  const { ma } = await searchParams;
  const typed = typeof ma === "string" ? normCode(ma).slice(0, 40) : "";
  // mã mẫu chỉ hiện ở bản xem thử, web thật không công khai mã lô đang bán
  const [lots, products, settings] = await Promise.all([sampleData ? readList("lots") : [], publicProducts(), readSettings()]);
  const good = lots.filter((l) => l.scans <= SCAN_WARN).flatMap((l) => { const p = products.find((x) => x.slug === l.product); return p ? [{ l, p }] : []; }).slice(0, 7);
  const warn = lots.find((l) => l.scans > SCAN_WARN);
  return (
    <div className="tx tx-pg-home">
      <section className="wrap tx-lh">
        <div className="tx-lh-tx">
          <Crumb className="tx-bc" items={[["Trang chủ", "/"], ["Truy xuất nguồn gốc"]]} />
          <h1 className="h-display tx-lh-h">Hạt gạo này đến từ đâu?</h1>
          <p className="lead tx-lh-p">Nhập mã lô in dưới tem QR trên bao gạo, hoặc quét mã bằng camera. Bạn sẽ thấy cánh đồng, ngày gặt, ngày xay xát và phiếu kiểm nghiệm của đúng bao gạo đó.</p>
          <CodeForm key={typed} initial={typed || (good[0]?.l.code ?? "")} example={EXAMPLE} />
          <div className="tx-lh-alt"><span className="d-only">hoặc</span>
            <Link className="btn tx-scan-btn" href="/truy-xuat/quet"><Icon name="qr" size={17} sw={2.2} />Quét mã QR bằng camera</Link>
            {sampleData && <Link className="tx-wrong" href="/truy-xuat/LS-2026-9999">Thử mã sai</Link>}</div>
          {good.length > 0 && <div className="tx-samples"><span className="muted">Mã mẫu để thử</span><div className="chips">
            {good.map(({ l, p }) => <Link key={l.code} className="chip" href={`/truy-xuat/${l.code}`}><span className="dot" style={{ background: LINES[p.line].dot }} />{l.code}<span className="muted"> · {bareName(p)}</span></Link>)}
            {warn && <Link className="chip tx-chip-warn" href={`/truy-xuat/${warn.code}`}><span className="dot" style={{ background: "#E8A000" }} />{warn.code}<span> · cảnh báo</span></Link>}
          </div></div>}
        </div>
        <section className="tx-qrp" aria-label="Mã QR hạt gạo">
          <span className="tx-qrp-code d-only"><span className="dot" />{EXAMPLE}</span>
          <div className="tx-qrp-box">
            <img src="/img/canvas/qr-hat-gao.svg" alt="Mã QR ghép từ những hạt gạo" />
            <span className="cn tl" /><span className="cn tr" /><span className="cn bl" /><span className="cn br" />
            <span className="tx-scanline" aria-hidden="true" />
            <span className="tx-sticker m-only">Mỗi bao một mã<small>Không trùng, không dùng lại</small></span>
          </div>
          <span className="tx-sticker-d d-only"><b>Mỗi bao một mã</b><span>Không trùng, không dùng lại</span></span>
          <p className="tx-qrp-cap m-only">Quét một lần, xem cả hành trình <span>từ ruộng tới bếp nhà bạn.</span></p>
        </section>
      </section>

      <section className="wrap tx-where">
        <div className="tx-where-head"><h2 className="h2">Mã nằm ở đâu trên bao gạo?</h2><p className="lead">Tem truy xuất dán ở mặt sau bao, góc dưới bên phải, cạnh hạn sử dụng.</p></div>
        <div className="tx-where-img">
          <div className="tx-bag"><img src="/img/canvas/bao-st25.svg" alt="Bao gạo ST25 có tem truy xuất" /><span className="tem"><img src="/img/canvas/qr.svg" alt="Tem QR" /></span><span className="ring" aria-hidden="true" /></div>
          <span className="tx-tag">Bao bì minh hoạ</span>
        </div>
        <ol className="tx-where-list">{WHERE.map(([n, t, d]) => <li key={n}><span className="n">{n}</span><span><b>{t}</b><span>{d}</span></span></li>)}</ol>
      </section>

      <section className="tx-see">
        <div className="wrap">
          <div className="tx-see-head"><h2 className="h2">Bạn sẽ xem được gì</h2><p className="lead"><span className="m-only">Mỗi mã dẫn tới hồ sơ riêng của một lô gạo.</span><span className="d-only">Mỗi lô gạo có hồ sơ riêng, nhà máy cập nhật khi lô hàng đi qua từng khâu.</span></p></div>
          <div className="tx-see-m m-only">
            <div className="ph tx-see-pic"><img src="/img/dong-lua-xa.jpg" alt="Cánh đồng lúa vùng trồng Đông Hưng" loading="lazy" /><span className="note-demo">Ảnh minh hoạ</span></div>
            <div className="tx-see-grid">{SEE_M.map(([ic, t, d]) => <div key={t}><span className="ic"><TIcon name={ic} /></span><b>{t}</b><span>{d}</span></div>)}</div>
          </div>
          <div className="tx-see-d">{SEE_D.map(([n, t, d, img, alt]) => <div key={n}><div className="ph"><img src={`/img/${img}`} alt={alt} loading="lazy" /></div><span className="n">{n}</span><b>{t}</b><span>{d}</span></div>)}</div>
        </div>
      </section>

      <section className="wrap tx-fake-w">
        <div className="tx-fake">
          <span className="tx-fake-ic d-only"><TIcon name="shield" size={30} sw={1.9} /></span>
          <span className="tx-fake-tx"><span className="tx-fake-e m-only"><span className="dot" />Hàng giả nhãn</span>
            <b>Nghi ngờ gạo giả nhãn Lam Sơn?</b>
            <span className="p">Nếu mã không tra được, hoặc trang kết quả báo mã đã được quét quá nhiều lần ở nơi khác, hãy chụp ảnh bao gạo và gửi cho chúng tôi qua Zalo.</span></span>
          <span className="tx-fake-cta"><a className="btn btn-green" href={zaloHref(settings.contact)} target="_blank" rel="noopener noreferrer">Gửi ảnh qua Zalo</a>{warn && <Link className="tx-fake-l" href={`/truy-xuat/${warn.code}`}>Xem ví dụ cảnh báo</Link>}</span>
        </div>
      </section>
    </div>
  );
}
