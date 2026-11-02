import { test } from "node:test";
import assert from "node:assert/strict";
import { countPhrase, countWords, scoreSeo, stripAccents, type SeoInput } from "./seo-score.ts";

const status = (input: SeoInput, id: string) => scoreSeo(input).checks.find((c) => c.id === id)?.status;

/** Đoạn văn n từ, không chứa từ khoá. */
const filler = (n: number) => Array.from({ length: n }, (_, i) => ["hạt", "cơm", "dẻo", "thơm", "ngon"][i % 5]).join(" ");

const GOOD_BODY = [
  "Gạo ST25 Thái Bình được trồng ở vùng phù sa ven biển. " + filler(60),
  "## Vì sao gạo ST25 được ưa chuộng",
  filler(120) + " gạo ST25 " + filler(20),
  "![Ruộng lúa ST25 ở Thái Bình](/uploads/ruong.webp)",
  "### Cách nấu",
  filler(140) + " Xem thêm [bảng giá](/san-pham) và [báo cáo của Bộ](https://mard.gov.vn/bao-cao). gạo ST25",
  "## Mua gạo ở đâu",
  filler(120) + " gạo ST25 " + filler(100),
  "Liên hệ đại lý gần nhất. gạo ST25",
].join("\n\n");

const GOOD: SeoInput = {
  keyword: "gạo ST25",
  title: "Gạo ST25 Thái Bình: vì sao được nhiều nhà ưa chuộng",
  seoTitle: "Gạo ST25 Thái Bình: vì sao được nhiều gia đình chọn",
  seoDescription:
    "Gạo ST25 Thái Bình hạt dài, dẻo thơm, trồng trên đất phù sa ven biển. Tìm hiểu vì sao gạo được ưa chuộng và cách chọn mua.",
  slug: "gao-st25-thai-binh",
  body: GOOD_BODY,
  coverImage: "/uploads/bia.webp",
  siteHost: "lamsonthaibinh.com",
};

test("đếm từ tiếng Việt theo âm tiết, không tính ký hiệu Markdown", () => {
  assert.equal(countWords("Gạo Lam Sơn — thơm, dẻo!"), 5);
  assert.equal(countWords(""), 0);
  assert.equal(scoreSeo({ title: "x", body: "## Tiêu đề\n\n**Đậm** và [link](/a) ![ảnh](/b.webp)" }).words, 5);
});

test("so khớp từ khoá không phân biệt hoa thường và dạng Unicode", () => {
  assert.equal(countPhrase("GẠO st25 ngon, gạo ST25 rẻ", "gạo ST25"), 2);
  // chữ tổ hợp (NFD) vẫn khớp chữ dựng sẵn
  assert.equal(countPhrase("Gạo ST25".normalize("NFD"), "gạo st25"), 1);
  // so theo từ: "gạoo" không phải "gạo"
  assert.equal(countPhrase("gạoo st25", "gạo st25"), 0);
});

test("từ khoá có dấu so có dấu, không dấu thì so cả hai bên sau khi bỏ dấu", () => {
  assert.equal(countPhrase("gáo nước", "gạo"), 0);
  assert.equal(countPhrase("Gạo Đài Thơm", "gao dai thom"), 1);
  assert.equal(stripAccents("Đồng Ruộng"), "dong ruong");
});

test("bài viết chuẩn được điểm cao, không có mục đỏ", () => {
  const r = scoreSeo(GOOD);
  const bad = r.checks.filter((c) => c.status === "bad");
  assert.deepEqual(bad, []);
  assert.ok(r.score >= 90, `điểm ${r.score}`);
  assert.ok(r.words >= 600, `${r.words} từ`);
});

test("bài trống: báo thiếu từ khoá, quá ngắn, thiếu H2/H3", () => {
  const r = scoreSeo({ title: "" });
  assert.equal(status({ title: "" }, "keyword"), "bad");
  assert.equal(status({ title: "" }, "length"), "bad");
  assert.equal(status({ title: "" }, "headings"), "bad");
  assert.ok(r.score < 50);
});

test("từ khoá trong tiêu đề: ở đầu là xanh, ở cuối là cam, không có là đỏ", () => {
  assert.equal(status({ ...GOOD, title: "Gạo ST25 có gì đặc biệt" }, "kw-title"), "good");
  assert.equal(status({ ...GOOD, title: "Năm điều cần biết khi chọn mua gạo ST25" }, "kw-title"), "ok");
  assert.equal(status({ ...GOOD, title: "Năm điều cần biết khi chọn gạo" }, "kw-title"), "bad");
});

test("từ khoá trong đường dẫn, mô tả và đoạn đầu", () => {
  assert.equal(status({ ...GOOD, slug: "tin-moi" }, "kw-slug"), "bad");
  assert.equal(status({ ...GOOD, slug: "gao-st25" }, "kw-slug"), "good");
  assert.equal(status({ ...GOOD, slug: "gao-st250" }, "kw-slug"), "bad");
  assert.equal(status({ ...GOOD, seoDescription: "Một mô tả khác hẳn." }, "kw-desc"), "bad");
  // mô tả SEO trống thì lấy mô tả ngắn
  assert.equal(status({ ...GOOD, seoDescription: "", excerpt: "Gạo ST25 là gì" }, "kw-desc"), "good");
  assert.equal(status({ ...GOOD, body: "Mở đầu không nhắc.\n\ngạo ST25 ở đây." }, "kw-intro"), "bad");
});

test("mật độ từ khoá 0,5–2,5%", () => {
  const body = (hits: number) => Array.from({ length: hits }, () => "gạo ST25").join(" ") + " " + filler(400 - hits * 2);
  assert.equal(status({ ...GOOD, body: body(0) }, "kw-density"), "bad");
  assert.equal(status({ ...GOOD, body: body(1) }, "kw-density"), "ok"); // 0,25%
  assert.equal(status({ ...GOOD, body: body(4) }, "kw-density"), "good"); // 1%
  assert.equal(status({ ...GOOD, body: body(15) }, "kw-density"), "bad"); // 3,75%
});

test("độ dài bài: <300 đỏ, 300–599 cam, ≥600 xanh", () => {
  assert.equal(status({ ...GOOD, body: filler(299) }, "length"), "bad");
  assert.equal(status({ ...GOOD, body: filler(300) }, "length"), "ok");
  assert.equal(status({ ...GOOD, body: filler(600) }, "length"), "good");
});

test("tiêu đề phụ H2/H3 và từ khoá trong tiêu đề phụ", () => {
  assert.equal(status({ ...GOOD, body: filler(200) }, "headings"), "bad");
  assert.equal(status({ ...GOOD, body: "<h2>Mục một</h2>\n\n" + filler(100) }, "headings"), "good");
  assert.equal(status({ ...GOOD, body: "## Mục một\n\n" + filler(400) }, "headings"), "ok");
  assert.equal(status({ ...GOOD, body: "## Mục một\n\n" + filler(50) }, "kw-heading"), "ok");
  assert.equal(status({ ...GOOD, body: "### Vì sao chọn Gạo st25\n\n" + filler(50) }, "kw-heading"), "good");
  assert.equal(status({ ...GOOD, body: "# Tiêu đề to\n\n" + filler(50) }, "h1"), "ok");
});

test("ảnh: alt mặc định hoặc trống bị báo, ảnh bìa bắt buộc", () => {
  assert.equal(status({ ...GOOD, body: "![ảnh bài viết](/u/a.webp)" }, "images"), "bad");
  assert.equal(status({ ...GOOD, body: "![](/u/a.webp)" }, "images"), "bad");
  assert.equal(status({ ...GOOD, body: '<img src="/u/a.webp" alt="Kho gạo">' }, "images"), "good");
  assert.equal(status({ ...GOOD, body: '<img src="/u/a.webp">' }, "images"), "bad");
  assert.equal(status({ ...GOOD, body: filler(10) }, "images"), "ok");
  assert.equal(status({ ...GOOD, coverImage: "" }, "cover"), "bad");
});

test("độ dài tiêu đề SEO và mô tả SEO", () => {
  assert.equal(status({ ...GOOD, seoTitle: "x".repeat(55) }, "seo-title-len"), "good");
  assert.equal(status({ ...GOOD, seoTitle: "x".repeat(45) }, "seo-title-len"), "ok");
  assert.equal(status({ ...GOOD, seoTitle: "x".repeat(90) }, "seo-title-len"), "bad");
  // tiêu đề SEO trống thì dùng tiêu đề mặc định
  assert.equal(status({ ...GOOD, seoTitle: "", fallbackSeoTitle: "y".repeat(58) }, "seo-title-len"), "good");
  assert.equal(status({ ...GOOD, seoDescription: "x".repeat(140) }, "seo-desc-len"), "good");
  assert.equal(status({ ...GOOD, seoDescription: "x".repeat(100) }, "seo-desc-len"), "ok");
  assert.equal(status({ ...GOOD, seoDescription: "", excerpt: "" }, "seo-desc-len"), "bad");
});

test("link nội bộ và link ngoài", () => {
  const b = (s: string) => ({ ...GOOD, body: s });
  assert.equal(status(b("[a](/san-pham)"), "link-internal"), "good");
  assert.equal(status(b("[a](https://lamsonthaibinh.com/tin-tuc)"), "link-internal"), "good");
  assert.equal(status(b("[a](https://lamsonthaibinh.com/tin-tuc)"), "link-external"), "ok");
  assert.equal(status(b('<a href="https://vnexpress.net">x</a>'), "link-external"), "good");
  assert.equal(status(b("[gọi](tel:0123)"), "link-internal"), "ok");
});

test("đoạn văn quá dài", () => {
  assert.equal(status({ ...GOOD, body: filler(160) }, "paragraphs"), "ok");
  assert.equal(status({ ...GOOD, body: `${filler(80)}\n\n${filler(80)}` }, "paragraphs"), "good");
  // gạch đầu dòng tính là đoạn riêng
  assert.equal(status({ ...GOOD, body: Array.from({ length: 30 }, () => `- ${filler(10)}`).join("\n") }, "paragraphs"), "good");
});

test("báo trùng từ khoá với bài khác", () => {
  assert.equal(status({ ...GOOD, otherKeywords: ["Gạo st25"] }, "keyword-dup"), "ok");
  assert.equal(status({ ...GOOD, otherKeywords: ["gạo tám"] }, "keyword-dup"), undefined);
});
