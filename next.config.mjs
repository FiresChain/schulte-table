/** @type {import('next').NextConfig} */
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1]
const autoBasePath =
  process.env.PAGES_BASE_PATH ||
  (process.env.GITHUB_ACTIONS === 'true' && repoName ? `/${repoName}` : '')

const nextConfig = {
  output: 'export',
  basePath: autoBasePath,
  assetPrefix: autoBasePath || undefined,
  images: {
    unoptimized: true,
  },
}

export default nextConfig
