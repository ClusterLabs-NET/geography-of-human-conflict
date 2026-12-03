import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        // Google Search Console HTML-tag verification: set GOOGLE_SITE_VERIFICATION
        // (the content value of the tag Search Console gives you) at build time.
        name: 'google-site-verification',
        transformIndexHtml(html) {
          const code = (env.GOOGLE_SITE_VERIFICATION || '').trim();
          if (!/^[\w-]+$/.test(code)) return html;
          return html.replace(
            '</head>',
            `    <meta name="google-site-verification" content="${code}" />\n  </head>`,
          );
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
