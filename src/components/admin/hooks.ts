"use client";

import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiFail } from "@/components/admin/api";
import type { Errs } from "@/components/admin/validate";
import { useToast } from "@/components/shell/toast";

/** State lấy từ server: sửa tại chỗ được, và tự nhận bản mới mỗi khi trang được làm mới. */
export function useSynced<T>(value: T) {
  const [state, setState] = useState(value);
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    setState(value);
  }
  return [state, setState] as const;
}

/** Chạy một thao tác lưu: khoá nút khi đang chạy, báo lỗi của server, làm mới dữ liệu khi xong. */
export function useSave() {
  const toast = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const run = useCallback(
    async (fn: () => Promise<void>, onFail?: (fields: Errs) => void) => {
      if (lock.current) return;
      lock.current = true;
      setBusy(true);
      try {
        await fn();
        router.refresh();
      } catch (e) {
        if (!(e instanceof ApiFail)) console.error(e);
        toast(e instanceof ApiFail ? e.message : "Có lỗi, chưa lưu được. Thử lại sau ít phút.");
        onFail?.(e instanceof ApiFail ? e.fields : {});
      } finally {
        lock.current = false;
        setBusy(false);
      }
    },
    [router, toast],
  );
  return { busy, run, toast, router };
}

/** Đưa con trỏ tới ô lỗi đầu tiên. */
export function focusErr(root = ".ad-main") {
  requestAnimationFrame(() => {
    const el = document.querySelector<HTMLElement>(`${root} .ad-input.err, ${root} .ad-slot-box.err .ad-slot-btn, ${root} .err-msg`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.focus({ preventScroll: true });
  });
}

// ---------- rời trang khi chưa lưu ----------
const ASK = "Bạn có thay đổi chưa lưu. Rời trang và bỏ các thay đổi này?";
let dirtyNow = false;
/** Hỏi trước khi rời trang bằng nút (đăng xuất…). */
export const leaveOk = () => !dirtyNow || window.confirm(ASK);

/** Nhắc trước khi mất chữ đang gõ: tải lại, đóng thẻ, bấm link, hoặc bấm nút Quay lại. */
export function useLeaveGuard(dirty: boolean) {
  const armed = useRef(false);
  useEffect(() => {
    dirtyNow = dirty;
    if (!dirty) return;
    // Thêm một mốc lịch sử cùng trang, để nút Quay lại dừng ở đây và hỏi
    if (!armed.current) {
      armed.current = true;
      window.history.pushState(window.history.state, "", window.location.href);
    }
    const before = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || !/^https?:$/.test(a.protocol)) return;
      if (window.confirm(ASK)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const back = () => {
      if (window.confirm(ASK)) {
        dirtyNow = false;
        window.removeEventListener("popstate", back);
        window.removeEventListener("beforeunload", before);
        window.history.back();
      } else window.history.pushState(window.history.state, "", window.location.href);
    };
    window.addEventListener("beforeunload", before);
    window.addEventListener("popstate", back);
    document.addEventListener("click", click, true);
    return () => {
      dirtyNow = false;
      window.removeEventListener("beforeunload", before);
      window.removeEventListener("popstate", back);
      document.removeEventListener("click", click, true);
    };
  }, [dirty]);
}

// ---------- kéo thả ----------
/** Kéo hàng để đổi thứ tự. Gắn `row(i)` vào từng hàng, `cls(i)` vào className. */
export function useRowDrag(onMove: (from: number, to: number) => void) {
  const from = useRef<number | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const end = () => {
    from.current = null;
    setDrag(null);
    setOver(null);
  };
  return {
    cls: (i: number) => `${drag === i ? " dragging" : ""}${over === i && drag !== i ? " ad-over" : ""}`,
    row: (i: number) => ({
      draggable: true,
      onDragStart: (e: DragEvent) => {
        from.current = i;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(i));
        setDrag(i);
      },
      onDragOver: (e: DragEvent) => {
        if (from.current === null) return;
        e.preventDefault();
        setOver(i);
      },
      onDrop: (e: DragEvent) => {
        if (from.current === null) return;
        e.preventDefault();
        if (from.current !== i) onMove(from.current, i);
        end();
      },
      onDragEnd: end,
    }),
  };
}

/** Thả file từ máy vào một ô. */
export function useFileDrop(onFiles: (files: File[]) => void) {
  const [over, setOver] = useState(false);
  const has = (e: DragEvent) => e.dataTransfer.types.includes("Files");
  return {
    over: over ? " over" : "",
    drop: {
      onDragOver: (e: DragEvent) => {
        if (!has(e)) return;
        e.preventDefault();
        setOver(true);
      },
      onDragLeave: () => setOver(false),
      onDrop: (e: DragEvent) => {
        if (!has(e)) return;
        e.preventDefault();
        setOver(false);
        onFiles([...e.dataTransfer.files]);
      },
    },
  };
}
