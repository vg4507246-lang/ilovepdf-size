import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const STATIC_ENTRIES = [
  'css',
  'js',
  'hi',
  'compress-pdf',
  'compress-pdf-to-100kb',
  'compress-pdf-to-200kb',
  'compress-pdf-to-500kb',
  'compress-pdf-to-1mb',
  'merge-pdf',
  'split-pdf',
  'organize-pdf',
  'rotate-pdf',
  'pdf-to-jpg',
  'jpg-to-pdf',
  'page-numbers',
  'watermark-pdf',
  'crop-pdf',
  'flatten-pdf',
  'privacy-policy',
  'terms',
  'about',
  'contact',
  'favicon.svg',
  'robots.txt',
  'sitemap.xml',
  'ads.txt',
  'sw.js',
  '_headers',
];

export default defineConfig(() => {
  return {
    appType: 'mpa' as const,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'copy-static-site-files',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }
          for (const entry of STATIC_ENTRIES) {
            const srcPath = path.resolve(__dirname, entry);
            const destPath = path.resolve(distDir, entry);
            if (fs.existsSync(srcPath)) {
              fs.cpSync(srcPath, destPath, {recursive: true, force: true});
            }
          }
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
