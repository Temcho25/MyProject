import type { NextConfig } from "next";

// STATIC_EXPORT=1 (npm run build:static) produces plain files in out/ for ordinary cPanel hosting.
// There /api/lead, redirects and headers do not exist: see scripts/build-static.mjs and hosting/.htaccess.
const isStatic = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  // route.server.ts is only a route when a Node server runs the site.
  pageExtensions: isStatic ? ["tsx", "ts"] : ["server.ts", "tsx", "ts"],
  ...(isStatic ? { output: "export" as const, distDir: ".next-static" } : {}),
  // Every page lives under /ru/, /en/ or /ka/ and ends with a slash, as in the brief.
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 80, 85],
    deviceSizes: [640, 828, 1080, 1280, 1600, 1920, 2560],
    imageSizes: [96, 160, 256, 384],
    // Keep these widths in step with scripts/build-static.mjs.
    ...(isStatic
      ? { loader: "custom" as const, loaderFile: "./src/lib/static-image-loader.ts", deviceSizes: [640, 828, 1280, 1920, 2560], imageSizes: [96, 256, 384] }
      : {}),
  },
  experimental: {
    globalNotFound: true,
  },
  async redirects() {
    if (isStatic) return [];
    return [
      // Russian is the default language.
      { source: "/", destination: "/ru/", permanent: false },
    ];
  },
  async headers() {
    if (isStatic) return [];
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/:dir(images|video)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
