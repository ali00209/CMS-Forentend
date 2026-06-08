/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: "/cms",
  assetPrefix: "/cms",
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
