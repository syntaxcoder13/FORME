import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: process.cwd() },
  devIndicators: false,
  images: {
    deviceSizes: [480, 640, 768, 960, 1080, 1254],
    qualities: [75, 96],
  },
};

export default config;
