/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  typescript: {
    // Désactive la vérification des types pendant le build
    ignoreBuildErrors: true,
    staticPageGenerationTimeout: 120,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
};

module.exports = nextConfig;