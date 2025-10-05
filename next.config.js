/** @type {import('next').NextConfig} */
const nextConfig = {
    typescript: {
        ignoreBuildErrors: true,
      },
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['www.lottoresultados.com'],
  },
  async rewrites() {
    return [
      {
        source: '/api/scrape',
        destination: '/api/scrape',
      },
    ];
  },
};

module.exports = nextConfig;
