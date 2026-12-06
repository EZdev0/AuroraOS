/**
 * Next.js only ships a default PostCSS pipeline (flexbugs fixes + preset-env).
 * Tailwind CSS is NOT part of it, so without this file the `@tailwind`
 * directives in styles/globals.css are never compiled and the whole UI
 * renders unstyled. Keep this file in CommonJS: package.json has no
 * "type": "module" entry.
 */
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
