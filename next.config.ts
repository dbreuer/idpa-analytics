import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Multiple root layouts need an explicit fallback for unmatched routes.
  experimental: { globalNotFound: true },
};

export default nextConfig;
