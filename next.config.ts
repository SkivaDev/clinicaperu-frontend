import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.s3.*.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: 'clinica-peru-upload-storage.s3.us-east-1.amazonaws.com',
      },
    ],
  },
};

export default nextConfig;
