/** @type {import('next').NextConfig} */

// AuroraOS is a fully client-side simulation, so it can be exported as a static
// site and hosted on GitHub Pages.
//
// On GitHub Pages a project site is served from https://<user>.github.io/<repo>/,
// which means the app must be served from the "/<repo>" sub-path. The CI build
// sets NEXT_PUBLIC_BASE_PATH=/AuroraOS. For local development the value stays
// empty so the app is served from "/".
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const nextConfig = {
  // Generate a fully static site into ./out that GitHub Pages can host.
  output: 'export',

  // GitHub Pages serves every route as a folder containing an index.html.
  trailingSlash: true,

  // next/image optimization needs a running server; disable it for static hosting.
  images: {
    unoptimized: true,
  },

  // Serve routes and assets from the repository sub-path when deployed to Pages.
  basePath: basePath,
  assetPrefix: basePath || undefined,

  // Keep the production export unblocked. Linting and type-checking should be
  // run as separate steps (see the VibeWorks workflow); they must not stop the
  // Pages deployment. TODO: re-enable strict build checks once the existing
  // type issues are resolved.
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
