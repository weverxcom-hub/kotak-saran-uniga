import createNextIntlPlugin from "next-intl/plugin";

// Tunjuk ke konfigurasi i18n di src/i18n/request.ts.
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const securityHeaders = [
  // Form pelaporan tidak boleh dibingkai situs lain (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Jangan kirim URL lengkap (bisa memuat Case ID) ke situs lain; cukup
  // origin-nya (dibutuhkan tombol login Google).
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Optimizer gambar (/_next/image) dimatikan: satu-satunya gambar adalah logo
  // 14 KB, dan Next 14 punya advisori kritis di Image Optimization API
  // (GHSA-2xp9-vwfh-vxw4, GHSA-2464-fhr4-w9xw) yang tidak ditambal di seri 14.
  // Hapus setelah upgrade Next (audit A7).
  images: { unoptimized: true },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default withNextIntl(nextConfig);
