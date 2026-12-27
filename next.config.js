// Set NEXT_PUBLIC_BASE_PATH=/Loanify to build for GitHub Pages (see scripts/build-pages.mjs).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: {
    unoptimized: true
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  serverExternalPackages: ['tesseract.js']
}

module.exports = nextConfig
