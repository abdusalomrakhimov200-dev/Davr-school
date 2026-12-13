import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const STATIC_FILES = [
  'index.html',
  'maktab.html',
  'talim.html',
  'qabul.html',
  'galereya.html',
  'yangiliklar.html',
  'aloqa.html',
  'styles.css',
  'manifest.webmanifest',
  'sw.js',
  'robots.txt',
  'sitemap.xml',
];

const STATIC_DIRS = ['js', 'data', 'icons', 'assets'];

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'copy-static-school-site',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            fs.mkdirSync(distDir, {recursive: true});
          }
          for (const file of STATIC_FILES) {
            const src = path.resolve(__dirname, file);
            const dest = path.resolve(distDir, file);
            if (fs.existsSync(src)) {
              fs.copyFileSync(src, dest);
            }
          }
          for (const dir of STATIC_DIRS) {
            const src = path.resolve(__dirname, dir);
            const dest = path.resolve(distDir, dir);
            if (fs.existsSync(src)) {
              fs.cpSync(src, dest, {recursive: true, force: true});
            }
          }
        },
      },
    ],
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
