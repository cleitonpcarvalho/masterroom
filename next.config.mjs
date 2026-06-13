const securityHeaders = [
  { key: "X-Frame-Options",            value: "DENY" },
  { key: "X-Content-Type-Options",     value: "nosniff" },
  { key: "Referrer-Policy",            value: "strict-origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control",     value: "on" },
  { key: "Permissions-Policy",         value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security",  value: "max-age=63072000; includeSubDomains; preload" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  images: {
    // R2 CDN já entrega imagens otimizadas — desabilitar o proxy /_next/image evita
    // o double-encoding de URLs que já contêm %20 (ex: nomes de arquivo com espaços).
    unoptimized: true,
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      // Cloudflare R2 — production assets
      {
        protocol: "https",
        hostname: "pub-93cba957ea2c4cab86a6752e91e0e038.r2.dev",
      },
      // Unsplash — seed/test images only
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      // DiceBear — generated avatars (SVG) for seed/test
      {
        protocol: "https",
        hostname: "api.dicebear.com",
      },
    ],
  },
};

export default nextConfig;
