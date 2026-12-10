import assert from "node:assert/strict";
import { test } from "node:test";
import { parseLead } from "./lead-input.ts";

const ok = { kind: "quote", consent: true, name: "Nguyễn Văn An", phone: "0912 345 678" };

test("nhận form đủ thông tin và cắt khoảng trắng", () => {
  const r = parseLead({ ...ok, name: "  Nguyễn Văn An ", note: "Giao\u0000 Hà Nội" });
  assert.ok("lead" in r);
  assert.equal(r.lead.name, "Nguyễn Văn An");
  assert.ok(!r.lead.note.includes("\u0000"));
});
test("chưa đồng ý thì không nhận", () => assert.ok("error" in parseLead({ ...ok, consent: false })));
test("số điện thoại sai thì báo lỗi", () => {
  for (const phone of ["", "12345", "abc", "0912", "<script>"]) assert.ok("error" in parseLead({ ...ok, phone }), phone);
  for (const phone of ["0912345678", "+84 912 345 678", "0227.355.2666"]) assert.ok("lead" in parseLead({ ...ok, phone }), phone);
});
test("ô gọi lại không cần tên, báo giá thì cần", () => {
  assert.ok("lead" in parseLead({ kind: "callback", consent: true, phone: "0912345678" }));
  assert.ok("error" in parseLead({ ...ok, name: "" }));
});
test("loại form lạ hoặc dữ liệu rác bị từ chối", () => {
  for (const b of [null, "x", [], { ...ok, kind: "admin" }]) assert.ok("error" in parseLead(b));
});
