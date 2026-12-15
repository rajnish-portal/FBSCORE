import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* PAGES_OPTIONS */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  ...(process.env.PAGES_BUILD ? {
    output: "export" as const,
    basePath: process.env.NEXT_PUBLIC_PAGES_PATH || "/FBSCORE",
    trailingSlash: true,
    images: {unoptimized: true},
    cacheComponents: false,
    partialPrefetching: false,
  } : {}),
  devIndicators: false,
};

export default nextConfig;
