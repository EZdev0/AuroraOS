/** @type {import('next').NextConfig} */
const isProduction = process.env.NODE_ENV === 'production';
const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'AuroraOS';
const isProjectPages = isProduction && process.env.GITHUB_ACTIONS === 'true';
const basePath = isProjectPages ? `/${repositoryName}` : '';

const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  assetPrefix: basePath || undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
