import type { NextConfig } from "next";

/**
 * External media hosts. Add a host here when a project's media moves to
 * dedicated video/image hosting (Mux, Cloudflare Stream, Bunny, Vimeo, etc).
 * Video URLs do not need this; only remote images rendered via next/image do.
 */
const remoteImageHosts: string[] = [];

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
      {
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
