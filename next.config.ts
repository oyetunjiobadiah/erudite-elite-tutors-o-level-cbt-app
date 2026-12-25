import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // The question banks are read on the server only (never from /public), so they must be packed with the API routes.
  outputFileTracingIncludes: { '/api/**': ['./content/questions/**'] },
  turbopack: {
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } },
  },
}

export default nextConfig
