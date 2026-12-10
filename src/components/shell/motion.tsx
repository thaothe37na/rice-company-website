"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Hiệu ứng khi cuộn cho trang khách.
 * Nội dung luôn hiện sẵn trong HTML; hiệu ứng chỉ chạy đúng lúc khối vừa ló vào màn.
 * Nhờ vậy tắt JavaScript, in trang hay Google đọc trang đều không bị mất chữ.
 */

// con của các nhóm này trồi lên lần lượt
const GROUPS = [
  ".hb-facts", ".hb-shelf", ".hb-rail", ".hb-dl-list", ".hb-news", ".hm-trace-in",
  ".sp-grid", ".sp-cmp-t", ".sp-specs", ".sp-cook", ".sp-certs", ".sp-rel-grid",
  ".ct-stats", ".ct-miles", ".ct-vals", ".ct-gal", ".ct-stages", ".ct-zone-list", ".ct-zone-gal", ".ct-cards", ".ct-cert-grid", ".ct-certs-m", ".ct-logos", ".ct-prose", ".ct-aside",
  ".co-info", ".co-promos", ".co-svc-list", ".co-checks", ".co-pts", ".co-faq", ".co-rows", ".co-cta-in",
  ".tx-where-list", ".tx-see-grid", ".tx-see-d", ".tx-docs-r", ".fo-grid",
].map((s) => `${s} > *`);
// các khối này trồi lên nguyên khối
const BLOCKS = [
  "h2", ".lead", ".eyebrow", ".sec-head", ".hb-head", ".hb-film", ".chips", ".sp-grp-side", ".sp-help-in", ".sp-hero", ".sp-trace",
  ".ct-hero-ph", ".ct-story > *", ".ct-film-sec > *", ".ct-arch", ".ct-visit-in > *", ".ct-visit-img", ".ct-news-top", ".ct-art-hero",
  ".co-card", ".co-map", ".co-fmap", ".co-photomap", ".co-km > *", ".co-svc-in > *", ".co-quote-intro > *", ".co-dk-intro > *",
  ".tx-qrp", ".tx-where-img", ".tx-fake", ".tx-map", ".tx-prod", ".fo-cta", ".fo-trace",
];
const TARGETS = [...GROUPS, ...BLOCKS].join(",");
const PICS = ".ph img, .sp-card-ph img, .hb-label-pic img, .hb-n img, .co-promos img, .ct-cards img, .ct-gal img, .ct-zone-gal img, .sp-help-pic img";
const BARS = ".hb-m b.on, .sp-meter i.on";
const COUNTS = ".hb-facts b, .ct-stats b";
// ảnh lớn trôi chậm hơn trang
const DRIFT = ".hb-hero .hb-slide img, .hb-film > img, .ct-hero-ph img, .sp-hero img, .ct-art-hero img";
const EASE = "cubic-bezier(.22, 1, .36, 1)";

const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

function count(el: HTMLElement) {
  const node = el.firstChild;
  const full = node?.nodeType === 3 ? (node as Text).data : "";
  const m = full.match(/^(\d{1,4})(?!\s*\/)(.*)$/);
  if (!node || !m || +m[1] < 3) return;
  const end = +m[1];
  const from = end > 1900 ? end - 60 : 0; // năm thì chạy từ vài chục năm trước
  const t0 = performance.now();
  const dur = end < 20 ? 700 : 1300;
  const step = (t: number) => {
    if (!node.isConnected) return;
    const k = Math.min(1, Math.max(0, (t - t0) / dur));
    (node as Text).data = k === 1 ? full : Math.round(from + (end - from) * (1 - (1 - k) ** 4)) + m[2];
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

type Ready = { go: (delay: number) => void };

/** Đặt khối về tư thế chuẩn bị, trả về hàm cho chạy. */
function ready(el: HTMLElement): Ready {
  const small = window.innerWidth < 700;
  const acts: [Animation, number][] = [];
  const add = (t: HTMLElement, frames: Keyframe[], duration: number, after = 0) => {
    const a = t.animate(frames, { duration, easing: EASE, fill: "backwards" });
    a.pause();
    acts.push([a, after]);
  };
  add(el, [{ opacity: 0, translate: `0 ${small ? 30 : 48}px` }, { opacity: 1, translate: "0 0" }], small ? 750 : 950);
  (el.matches(PICS) ? [el] : [...el.querySelectorAll<HTMLElement>(PICS)]).forEach((t) => add(t, [{ scale: 1.2 }, { scale: 1 }], 1500));
  el.querySelectorAll<HTMLElement>(BARS).forEach((t, i) => add(t, [{ scale: "0 1" }, { scale: "1 1" }], 420, 260 + i * 45));
  let done = false;
  const go = (delay: number) => {
    if (done) return;
    done = true;
    acts.forEach(([a, after]) => {
      a.effect?.updateTiming({ delay: delay + after });
      a.play();
    });
    const n = el.querySelector<HTMLElement>("b");
    if (n?.matches(COUNTS)) count(n);
  };
  // dù có chuyện gì thì chữ cũng không ẩn quá 1,2 giây
  setTimeout(() => go(0), 1200);
  return { go };
}

export default function Motion() {
  const path = usePathname();
  const first = useRef(true);

  useIsoLayout(() => {
    const opening = first.current;
    first.current = false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const roots = document.querySelectorAll<HTMLElement>("#view, footer");
    const all = [...roots].flatMap((r) => [...r.querySelectorAll<HTMLElement>(TARGETS)]);
    const set = new Set(all);
    // khối nằm trong khối khác thì bỏ, tránh trồi lên hai lần
    const list = [...set].filter((el) => {
      for (let p = el.parentElement; p; p = p.parentElement) if (set.has(p)) return false;
      return !el.closest(".tx-jr, .hb-hero, .modal");
    });
    const waiting = new Map<Element, Ready>();
    let start = true;
    // vừa ló mép dưới: vào tư thế chuẩn bị
    const enter = new IntersectionObserver((es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        enter.unobserve(el);
        // lần mở web đầu tiên, phần đã nằm trong màn thì để yên cho khỏi nháy, chỉ chạy số
        if (start && opening) {
          const n = el.querySelector<HTMLElement>("b");
          if (n?.matches(COUNTS)) count(n);
          continue;
        }
        waiting.set(el, ready(el));
        inside.observe(el);
      }
      start = false;
    });
    // vào hẳn trong màn: chạy, khối bên cạnh nối theo sau
    const inside = new IntersectionObserver((es) => {
      es.filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach((e, i) => {
          inside.unobserve(e.target);
          waiting.get(e.target)?.go(Math.min(i * 90, 540));
          waiting.delete(e.target);
        });
    }, { rootMargin: "0px 0px -11% 0px" });
    list.forEach((el) => enter.observe(el));

    // ảnh lớn trôi theo tay cuộn
    const drift = [...document.querySelectorAll<HTMLElement>(DRIFT)];
    let raf = 0;
    const move = () => {
      raf = 0;
      const H = window.innerHeight;
      drift.forEach((img) => {
        const box = img.parentElement!.getBoundingClientRect();
        if (box.bottom < -80 || box.top > H + 80) return;
        const k = (box.top + box.height / 2 - H / 2) / (H / 2 + box.height / 2); // -1 đến 1
        img.style.scale = "1.12";
        img.style.translate = `0 ${(-k * box.height * 0.05).toFixed(1)}px`;
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(move); };
    if (drift.length) {
      move();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    }
    return () => {
      enter.disconnect();
      inside.disconnect();
      waiting.forEach((r) => r.go(0));
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [path]);

  return null;
}
