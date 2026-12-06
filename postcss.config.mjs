/** @type {import('postcss-load-config').Config} */
// Required for Next.js to process the Tailwind CSS directives in
// pages/globals.css. Without this file the @tailwind layers are passed through
// unprocessed and the whole UI renders unstyled.
const config = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};

export default config;
