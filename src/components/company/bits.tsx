import type { ReactNode } from "react";

const svg = (size: number, sw: number, inner: ReactNode) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{inner}</svg>
);
export const ChatIcon = () => svg(20, 2, <><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 20.5l1.6-5A8.4 8.4 0 1 1 21 11.5z" /><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" /></>);
export const NavIcon = () => svg(16, 2, <path d="m3 11 18-8-8 18-2-8z" />);
export const ErrIcon = ({ size = 14 }: { size?: number }) => svg(size, 2.2, <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" /></>);

export const Err = ({ children }: { children: ReactNode }) => <span className="co-err"><ErrIcon />{children}</span>;

export function Pic({ m, d, alt, className }: { m: string; d: string; alt: string; className: string }) {
  return <picture className={className}><source media="(min-width: 1000px)" srcSet={d} /><img src={m} alt={alt} loading="lazy" /></picture>;
}
