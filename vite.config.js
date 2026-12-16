import { defineConfig } from 'vite';
import vilare from './.vilare/vite/index.js';
import copy from './.vilare/vite/copy.js';

export default defineConfig({
  build: {
    manifest: 'manifest.json',
    assetsDir: '.',
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: [
        'resources/scripts/alpine.js',
        'resources/styles/swiper.scss',
        'resources/scripts/swiper.js',
        'resources/styles/styles.scss',
        'resources/scripts/scripts.js',
        'resources/styles/admin.scss',
        'resources/scripts/admin.js',
      ],
      output: {
        entryFileNames: '[hash].js',
        assetFileNames: '[hash].[ext]',
        chunkFileNames: '[hash].js',
      },
    },
  },

  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `
          @import "@styles/_mixins.scss";
          @import "@styles/_modifiers.scss";
        `,
      },
    },
  },

  plugins: [
    vilare(),

    copy({
      targets: [
        {
          src: 'resources/images/**/*.{mp4,png,jpg,jpeg,svg,webp,avif}',
        },
        {
          src: 'resources/videos/**/*.{mp4,png,jpg,jpeg,svg,webp,avif}',
        },
      ],
    }),
  ],
});
