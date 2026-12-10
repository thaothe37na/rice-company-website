import { parseAbout, parseInfo, parsePopup, parseSeoPage, parseTracking } from "@/components/admin/validate";
import { updateSettings } from "@/lib/data";
import { Fail, must, write } from "../_lib/guard";

/** Mỗi lần chỉ lưu một nhóm, để hai người sửa hai nhóm khác nhau không đè nhau. */
export const PUT = write(async (b) => {
  if (b.section === "info") {
    const contact = must(parseInfo(b.item));
    return { settings: await updateSettings((s) => ({ ...s, contact })) };
  }
  if (b.section === "about") {
    const { film, ...about } = must(parseAbout(b.item));
    return { settings: await updateSettings((s) => ({ ...s, film, about })) };
  }
  if (b.section === "seo") {
    const { key, ...page } = must(parseSeoPage(b.item));
    return { settings: await updateSettings((s) => ({ ...s, seo: { ...s.seo, [key]: page } })) };
  }
  if (b.section === "tracking") {
    const tracking = must(parseTracking(b.item));
    return { settings: await updateSettings((s) => ({ ...s, tracking })) };
  }
  if (b.section === "popup") {
    const popup = must(parsePopup(b.item));
    return { settings: await updateSettings((s) => ({ ...s, popup })) };
  }
  throw new Fail(400, "Dữ liệu không hợp lệ.");
});
