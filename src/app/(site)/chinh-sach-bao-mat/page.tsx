import Link from "next/link";
import Icon from "@/components/ui/icon";
import { readSettings, sampleData } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import type { Contact } from "@/lib/types";

export const metadata = pageMetadata({ title: "Chính sách bảo mật | Lam Sơn Thái Bình", description: "Lam Sơn Thái Bình thu thông tin gì khi bạn gửi form trên website, dùng vào việc gì, giữ bao lâu và cách yêu cầu xem, sửa, xoá.", path: "/chinh-sach-bao-mat" });

type Block = string | string[];
const sections = (C: Contact): [string, string, Block[]][] => [
  ["muc-dich", "Lam Sơn thu thông tin để làm gì", [
    "Lam Sơn chỉ thu thông tin khi bạn tự điền vào các ô trên website: nhận ưu đãi, nhận báo giá sỉ, đăng ký làm đại lý hoặc gửi yêu cầu liên hệ.",
    ["Gọi điện hoặc nhắn Zalo tư vấn loại gạo, báo giá theo yêu cầu của bạn.", "Gửi chương trình khuyến mãi và bảng giá mới khi bạn đăng ký nhận ưu đãi.", "Xem xét hồ sơ và liên hệ khi bạn đăng ký làm đại lý, nhà phân phối.", "Giải đáp khi bạn báo mã truy xuất có dấu hiệu bất thường."],
  ]],
  ["loai-du-lieu", "Những thông tin được thu", [
    ["Họ tên và số điện thoại (Zalo).", "Tỉnh, thành nơi bạn ở hoặc nơi giao hàng.", "Loại khách: gia đình, cửa hàng, bếp ăn, đại lý.", "Nội dung bạn ghi trong ô yêu cầu: loại gạo, số lượng, ghi chú."],
    "Lam Sơn không thu số căn cước, thông tin tài khoản ngân hàng hay dữ liệu cá nhân nhạy cảm qua website. Trang truy xuất nguồn gốc không cần đăng nhập và không lưu thông tin người tra mã.",
  ]],
  ["dong-y", "Sự đồng ý của bạn", [
    "Mỗi form có ô \"Tôi đồng ý để Lam Sơn liên hệ tư vấn\". Lam Sơn chỉ ghi nhận thông tin khi bạn đã đánh dấu ô này. Bạn có thể rút lại sự đồng ý bất cứ lúc nào bằng cách gọi hotline hoặc gửi email, Lam Sơn sẽ ngừng liên hệ và xoá thông tin trong vòng 72 giờ làm việc.",
  ]],
  ["luu-tru", "Lưu trữ và bảo vệ", [
    "Thông tin được lưu trên hệ thống quản trị website, chỉ nhân viên phòng kinh doanh được giao việc mới xem được. Lam Sơn lưu thông tin tối đa 24 tháng kể từ lần liên hệ gần nhất, sau đó xoá.",
  ]],
  ["chia-se", "Chia sẻ thông tin", [
    "Lam Sơn không bán hay cho thuê thông tin của bạn. Thông tin chỉ được chuyển cho đại lý phụ trách khu vực của bạn khi bạn yêu cầu mua hàng qua đại lý, hoặc cung cấp cho cơ quan nhà nước khi có yêu cầu theo quy định pháp luật.",
  ]],
  ["quyen", "Quyền của bạn", [
    ["Được biết thông tin nào của mình đang được lưu và dùng vào việc gì.", "Yêu cầu xem, sửa hoặc xoá thông tin của mình.", "Rút lại sự đồng ý, phản đối việc nhận tin khuyến mãi.", "Khiếu nại nếu thấy thông tin bị dùng sai mục đích."],
  ]],
  ["cookie", "Cookie và công cụ đo lượt xem", [
    "Website dùng công cụ thống kê lượt xem (Google Analytics) và có thể dùng Facebook Pixel để đo hiệu quả quảng cáo. Các công cụ này không cho Lam Sơn biết bạn là ai. Bạn có thể chặn cookie trong cài đặt trình duyệt mà vẫn dùng website bình thường.",
  ]],
  ["lien-he", "Liên hệ về thông tin cá nhân", [`${C.company}. Địa chỉ: ${C.address}. Hotline: ${C.hotline}. Email: ${C.email}.`]],
];
const no = (i: number) => String(i + 1).padStart(2, "0");

export default async function PolicyPage() {
  const C = (await readSettings()).contact;
  const S = sections(C);
  return (
    <>
      <section className="wrap pl-head">
        <nav className="pl-crumb" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span>/</span>Chính sách bảo mật</nav>
        <h1 className="h-display">Chính sách bảo mật thông tin cá nhân</h1>
        <p className="lead">Áp dụng cho thông tin bạn gửi qua website Lam Sơn Thái Bình. Cập nhật ngày 28/10/2026.</p>
        {sampleData && <p className="pl-draft"><Icon name="alert" size={16} />Bản dự thảo theo Nghị định 13/2023/NĐ-CP. LSTB cần rà soát pháp lý trước khi đăng chính thức.</p>}
      </section>
      <div className="wrap pl-body">
        <nav className="pl-toc" aria-label="Mục lục"><b>Nội dung</b>{S.map(([id, t], i) => <a key={id} href={`#pl-${id}`}><span>{no(i)}</span>{t}</a>)}</nav>
        <article className="pl-text">
          {S.map(([id, t, body], i) => <section key={id} id={`pl-${id}`}><h2><span>{no(i)}</span>{t}</h2>{body.map((b, k) => (typeof b === "string" ? <p key={k}>{b}</p> : <ul key={k}>{b.map((li) => <li key={li}>{li}</li>)}</ul>))}</section>)}
          <div className="pl-cta"><span><b>Muốn xem hoặc xoá thông tin của mình?</b><span className="muted">Gọi hotline {C.hotline} hoặc gửi email {C.email}.</span></span><Link className="btn btn-green" href="/lien-he">Gửi yêu cầu</Link></div>
        </article>
      </div>
    </>
  );
}
