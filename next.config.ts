import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/categories",
        destination: "/tools",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
