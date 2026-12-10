import type { NextConfig } from "next";

const to = (source: string, destination: string) => ({ source, destination, permanent: true });

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  // chạy nhiều bản thử cùng lúc trên một máy thì đặt NEXT_DIST_DIR khác nhau
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // địa chỉ của web cũ
  redirects: async () => [
    to("/dich-vu", "/khuyen-mai"),
    to("/login", "/quan-tri"),
    to("/admin/:rest*", "/quan-tri"),
    ...["cao-cap", "bep-an", "lam-hang"].map((l) => to(`/san-pham/${l}`, `/san-pham?dong=${l}`)),
    ...["st25", "dai-thom", "bc", "vn10", "khang-dan"].map((s) => to(`/san-pham/gao-${s}`, `/san-pham/${s}`)),
    ...["gao-ngoc-nuong-9", "gao-dai-thom-8"].map((s) => to(`/san-pham/${s}`, "/san-pham")),
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
      ],
    },
  ],
};

export default nextConfig;
