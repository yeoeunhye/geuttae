import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 개발 중에 같은 와이파이의 휴대폰으로 열어 볼 수 있게 한다. 배포에는 영향이 없다.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  cacheComponents: true,
  // 방과 관련된 주소는 그림까지 모두 검색에 나오지 않게 한다.
  async headers() {
    const headers = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      { source: "/r/:path*", headers },
      { source: "/api/:path*", headers },
    ];
  },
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
