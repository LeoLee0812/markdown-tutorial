import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 静态导出：整站无服务端逻辑，产物直接由 Cloudflare Workers Static Assets 托管
  output: "export",
  // 静态导出下不能用 Next 的图片优化服务
  images: { unoptimized: true },
  // 导出成 /path/index.html，配合静态托管的目录索引
  trailingSlash: true,
};

export default nextConfig;
