import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'jsgyqtnvuaksexylbvvh.supabase.co', // 之前的 Supabase 域名 (保留着，防止旧图挂掉)
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 's3.siliconflow.cn', // 👈 新增：这次报错提示的 SiliconFlow 域名
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;