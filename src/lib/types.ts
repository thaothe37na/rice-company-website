import type { Seo } from "@/lib/seo";

export type LineId = "cao-cap" | "bep-an" | "lam-hang";
export type Img = { src: string; alt: string; label?: string };
export type Doc = { name: string; url: string };

export type Product = {
  slug: string;
  /** Tên đầy đủ, ví dụ "Gạo ST25". */
  name: string;
  line: LineId;
  short: string;
  lead: string;
  /** Markdown đơn giản, các đoạn cách nhau một dòng trống. */
  desc: string;
  packs: string[];
  defaultPack: number;
  /** Dẻo, thơm, nở (1 đến 5). */
  taste: [number, number, number];
  specs: [string, string][];
  cook: string[];
  images: Img[];
  docs: Doc[];
  hidden: boolean;
  offMenu: boolean;
  seo?: Seo;
};

export type Slide = {
  id: string;
  img: string;
  imgM: string;
  alt: string;
  place: string;
  label: string;
  title: string;
  lead: string;
  cta: string;
  href: string;
  on: boolean;
};

export type DealerType = "Đại lý" | "Nhà phân phối" | "Cửa hàng" | "Siêu thị";
export type Dealer = {
  id: string;
  name: string;
  type: DealerType;
  prov: string;
  addr: string;
  phone: string;
  hours: string;
  /** Link Google Maps hoặc toạ độ. */
  maps: string;
  /** Vị trí ghim trên bản đồ minh hoạ (phần trăm). */
  x: number;
  y: number;
  hidden: boolean;
};

export type PromoTone = "cao-cap" | "bep-an" | "green" | "yellow";
export type Promo = {
  id: string;
  title: string;
  tag: string;
  tone: PromoTone;
  start: string;
  end: string;
  apply: string;
  offer: string;
  text: string;
  img: string;
  imgD: string;
  alt: string;
  sticker: string[];
  cta: { type: "lead" | "link"; label: string; href: string };
  cta2: { label: string; href: string };
  notice: boolean;
  featured: boolean;
  hidden: boolean;
};

/** Lô gạo in trên tem QR. Ngày dạng YYYY-MM-DD. */
export type Lot = {
  code: string;
  /** slug sản phẩm */
  product: string;
  pack: string;
  area: string;
  place: string;
  ha: number;
  season: string;
  sow: string;
  harvest: string;
  mill: string;
  packed: string;
  certNo: string;
  certUrl: string;
  scans: number;
};

export type NewsCatId = "gia-lua-gao" | "dich-benh" | "xuat-khau" | "hoat-dong" | "mon-ngon";
export type Article = {
  slug: string;
  title: string;
  /** Ngày đăng YYYY-MM-DD. Bài "pub" có ngày ở tương lai là bài hẹn giờ. */
  date: string;
  cat: NewsCatId;
  img: string;
  alt: string;
  excerpt: string;
  lead: string;
  /** Markdown */
  body: string;
  tags: [string, string][];
  status: "pub" | "draft";
  seo?: Seo;
};

export type LeadKind = "quote" | "dealer" | "popup" | "callback";
export type Lead = {
  id: string;
  kind: LeadKind;
  name: string;
  phone: string;
  type: string;
  rice: string;
  qty: string;
  place: string;
  note: string;
  createdAt: string;
  handled: boolean;
};

export type SeoKey = "trang-chu" | "san-pham" | "truy-xuat" | "dai-ly" | "khuyen-mai" | "gioi-thieu" | "tin-tuc" | "lien-he";
export type Popup = {
  on: boolean;
  mode: "lead" | "promo";
  title: string;
  desc: string;
  cta: string;
  /** "2500" | "5000" (mili giây) hoặc "scroll" (khi cuộn nửa trang) */
  delay: "2500" | "5000" | "scroll";
  freq: "session" | "day";
};
export type Contact = {
  company: string;
  address: string;
  hotline: string;
  email: string;
  tax: string;
  hours: string;
  /** Số hoặc link Zalo; trống thì dùng hotline. */
  zalo: string;
  facebook: string;
  youtube: string;
  /** Link Google Maps nhà máy; trống thì tìm theo tên và địa chỉ. */
  map: string;
};
export type Partner = { name: string; img: string; url: string };
/** Phần trang Về chúng tôi mà Lam Sơn tự sửa được. */
export type About = {
  filmTitle: string;
  filmSub: string;
  filmImg: string;
  /** [con số, chú thích] */
  stats: [string, string][];
  /** [năm, tên mốc, mô tả] */
  miles: [string, string, string][];
  /** [vùng, ghi chú] */
  zones: [string, string][];
  certs: Doc[];
  partners: Partner[];
};
export type Settings = {
  contact: Contact;
  seo: Record<SeoKey, { title: string; desc: string; img: string }>;
  tracking: { ga4: string; pixel: string; gsc: string };
  popup: Popup;
  /** Link YouTube phim giới thiệu. */
  film: string;
  about: About;
};
