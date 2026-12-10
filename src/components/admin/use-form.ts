"use client";

import { useState } from "react";
import { focusErr, useSave } from "@/components/admin/hooks";
import type { Checked, Errs } from "@/components/admin/validate";

/** Form quản trị: giữ giá trị, lỗi theo ô, biết có thay đổi chưa lưu, kiểm tra rồi mới gửi. */
export function useForm<T extends object>(start: T, root: string) {
  const [f, setF] = useState<T>(start);
  const [base, setBase] = useState(() => JSON.stringify(start));
  const [errs, setErrs] = useState<Errs>({});
  const save = useSave();
  /** Sửa giá trị và xoá lỗi của các ô đó; `also` là tên lỗi của ô nằm trong nhóm con. */
  const set = (v: Partial<T>, ...also: string[]) => {
    setF((o) => ({ ...o, ...v }));
    setErrs((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in v) && !also.includes(k))));
  };
  const fail = (bad: Errs) => {
    setErrs(bad);
    if (Object.keys(bad).length) focusErr(root);
  };
  const submit = <V,>(checked: Checked<V>, send: (value: V) => Promise<T | void>) => {
    if (Object.keys(checked.errs).length) {
      fail(checked.errs);
      return save.toast("Còn thông tin chưa đúng");
    }
    setErrs({});
    void save.run(async () => {
      const next = (await send(checked.value)) ?? f; // form cần đổi theo bản đã lưu thì trả về giá trị mới
      setF(next);
      setBase(JSON.stringify(next));
    }, fail);
  };
  return { f, set, errs, submit, dirty: JSON.stringify(f) !== base, reset: () => { setF(JSON.parse(base) as T); setErrs({}); }, ...save };
}
