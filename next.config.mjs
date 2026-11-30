import path from "node:path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: [
    "localhost:3000",
    "*.localhost:3000",
    "127.0.0.1:3000",
    "localhost:8080",
    "*.localhost:8080",
    "127.0.0.1:8080",
    "dev.shop.bizbuddy.lk",
    "*.dev.shop.bizbuddy.lk",
  ],
  webpack: (config) => {
    config.resolve.alias["@/pages"] = path.resolve("./src/legacy-pages");
    return config;
  },
};

export default nextConfig;
