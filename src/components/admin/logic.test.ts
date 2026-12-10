import { test } from "node:test";
import assert from "node:assert/strict";
import { ago, csvCell, isDate, isFile, isLink, moveItem, nextLotCode, orderBy, phoneText, placePin, toCsv, trackNorm, uniqueSlug } from "./logic.ts";

test("slug không trùng, không đụng đường dẫn /moi", () => {
  assert.equal(uniqueSlug("Gạo Đài thơm", []), "gao-dai-thom");
  assert.equal(uniqueSlug("Gạo Đài thơm", ["gao-dai-thom", "gao-dai-thom-2"]), "gao-dai-thom-3");
  assert.equal(uniqueSlug("Mới", []), "moi-2");
  assert.equal(uniqueSlug("!!!", [], "bai-viet"), "bai-viet");
});

test("mã lô kế tiếp theo năm, không cấp lại mã đã xoá", () => {
  assert.equal(nextLotCode([], "2027"), "LS-2027-0001");
  assert.equal(nextLotCode(["LS-2026-0142", "LS-2026-0162", "LS-2025-0900"], "2026"), "LS-2026-0163");
  assert.equal(nextLotCode(["LS-2026-0142"], "2026", 170), "LS-2026-0171");
  assert.equal(nextLotCode(["LS-2026-9999"], "2026"), "LS-2026-10000");
});

test("CSV: thoát dấu nháy, chặn công thức", () => {
  assert.equal(csvCell('Bếp "Hoa Sen", Hà Nội'), '"Bếp ""Hoa Sen"", Hà Nội"');
  for (const bad of ["=1+1", "+84904", "-5", "@SUM(A1)", "\t=1", "  =1"]) assert.ok(csvCell(bad).startsWith(`"'`), bad);
  assert.equal(toCsv([["a", "b"], ["1", "x\ny"]]), '﻿"a","b"\r\n"1","x\ny"\r\n');
  assert.equal(phoneText("0904123456"), "0904 123 456");
});

test("đổi thứ tự", () => {
  assert.deepEqual(moveItem([1, 2, 3], 0, 2), [2, 3, 1]);
  assert.deepEqual(moveItem([1, 2, 3], 0, 9), [1, 2, 3]);
  assert.deepEqual(orderBy(["a", "b", "c", "moi"], ["c", "a", "b"], (x) => x), ["c", "a", "b", "moi"]);
});

test("ghim đại lý không đè nhau", () => {
  const pins: { x: number; y: number }[] = [{ x: 56, y: 52 }, { x: 42, y: 62 }];
  for (let i = 0; i < 8; i++) pins.push(placePin("Hưng Yên", pins));
  for (let i = 0; i < pins.length; i++)
    for (let j = i + 1; j < pins.length; j++) assert.ok(Math.hypot(pins[i].x - pins[j].x, pins[i].y - pins[j].y) >= 9);
  assert.ok(pins.every((p) => p.x >= 6 && p.x <= 94 && p.y >= 8 && p.y <= 92));
});

test("đường dẫn và ngày", () => {
  for (const ok of ["/", "/san-pham?dong=cao-cap", "https://zalo.me/1"]) assert.ok(isLink(ok), ok);
  for (const bad of ["//evil.com", "/\\evil.com", "javascript:alert(1)", "san-pham", "https://a b", ""]) assert.ok(!isLink(bad), bad);
  assert.ok(isFile("/uploads/1765-ab.webp") && isFile("https://a.vn/x.jpg"));
  assert.ok(!isFile("/uploads/../admin.json") && !isFile("/api/x") && !isFile("http://a.vn/x.jpg"));
  assert.ok(isDate("2026-02-28") && !isDate("2026-02-30") && !isDate("2026-2-3") && !isDate(""));
});

test("thời gian theo giờ Việt Nam", () => {
  assert.equal(ago("2026-12-10T02:40:00.000Z", "2026-12-10"), "09:40");
  assert.equal(ago("2026-12-09T17:30:00.000Z", "2026-12-10"), "00:30"); // đã sang ngày 10 ở Việt Nam
  assert.equal(ago("2026-12-09T02:40:00.000Z", "2026-12-10"), "Hôm qua");
  assert.equal(ago("2026-12-07T02:40:00.000Z", "2026-12-10"), "3 ngày trước");
  assert.equal(ago("2026-09-02T02:40:00.000Z", "2026-12-10"), "02/09/2026");
});

test("mã theo dõi: nhận cả thẻ meta dán nguyên", () => {
  assert.equal(trackNorm("gsc", '<meta name="google-site-verification" content="abc_DEF-1234567" />'), "abc_DEF-1234567");
  assert.equal(trackNorm("ga4", " g-ab12cd34 "), "G-AB12CD34");
});
