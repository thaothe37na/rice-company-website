"use client";

import { useEffect } from "react";

/**
 * Reveal-on-scroll. Dùng MutationObserver để bắt cả các `.reveal` được thêm
 * SAU khi mount (điều hướng client-side của Next.js không remount layout,
 * nên IntersectionObserver chạy-một-lần sẽ bỏ sót → nội dung kẹt ở opacity:0,
 * phải F5 mới hiện).
 */
export default function Reveal() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let io: IntersectionObserver | null = null;
    if (!reduce) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.16 },
      );
    }

    const scan = () => {
      document.querySelectorAll(".reveal:not(.is-in)").forEach((el) => {
        if (reduce) el.classList.add("is-in");
        else io?.observe(el);
      });
    };

    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io?.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
