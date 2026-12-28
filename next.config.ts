import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 개발 중에 같은 와이파이의 휴대폰으로 열어 볼 수 있게 한다. 배포에는 영향이 없다.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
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
};

export default nextConfig;
