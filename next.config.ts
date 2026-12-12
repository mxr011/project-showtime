import type { NextConfig } from "next";

/**
 * External media hosts. Add a host here when a project's media moves to
 * dedicated video/image hosting (Mux, Cloudflare Stream, Bunny, Vimeo, etc).
 * Video URLs do not need this; only remote images rendered via next/image do.
 */
const remoteImageHosts: string[] = [];

/**
 * Security headers. The CSP allows inline scripts/styles because the site is fully static
 * (Next's bootstrap scripts, the pre-paint .js flag, GSAP inline styles); nonces would force
 * dynamic rendering. It still locks down framing, plugins, base URI, forms and origins.
 * Embeds: Vimeo / YouTube players. media-src allows https for externally hosted video.
 * vercel.live: Vercel's preview toolbar (preview deployments only).
 * Production only: the dev server needs eval.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://vercel.live",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://vercel.live https://vercel.com",
  "font-src 'self' https://vercel.live",
  "media-src 'self' https:",
  "connect-src 'self' https://vercel.live wss://ws-us3.pusher.com",
  "frame-src https://player.vimeo.com https://www.youtube-nocookie.com https://www.youtube.com https://vercel.live",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: csp }] : []),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 90],
    deviceSizes: [640, 828, 1080, 1440, 1920, 2560],
    remotePatterns: remoteImageHosts.map((hostname) => ({ protocol: "https" as const, hostname })),
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
