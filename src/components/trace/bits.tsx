import type { ReactNode } from "react";

const PATHS = {
  pin: <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
  sprout: <path d="M12 21V9M12 9c0-3 2-5 6-6 0 4-2 6-6 6zM12 13c0-3-2-5-6-6 0 4 2 6 6 6z" />,
  cal: <path d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4" />,
  mill: <path d="M3 21V10l6 3V10l6 3V6l6 3v12zM7 17h2M12 17h2M17 17h1" />,
  doc: <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 15l2 2 4-4" />,
  docLines: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>,
  scan: <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10" />,
  torch: <path d="M7 2h10v5l-3 4v11h-4V11L7 7zM7 7h10" />,
  shield: <><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /><path d="M12 8v5M12 16v.5" /></>,
  notFound: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5M8.5 8.5l5 5M13.5 8.5l-5 5" /></>,
  up: <path d="M18 15l-6-6-6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
} satisfies Record<string, ReactNode>;

export const TIcon = ({ name, size = 17, sw = 2 }: { name: keyof typeof PATHS; size?: number; sw?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[name]}</svg>
);
export const Grain = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 30 46" aria-hidden="true"><ellipse cx="15" cy="23" rx="12" ry="20" fill="#FFD000" stroke="#1C2A21" strokeWidth="2.5" /><path d="M11 12 q-3 11 1 22" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".85" /></svg>
);
