import { defineConfig } from 'vite';
import { twilightReact } from '@salla.sa/twilight-theme-engine/vite';
import { visualizer } from 'rollup-plugin-visualizer';
import path from 'path';

export default defineConfig(async () => ({
  plugins: [
    ...(await twilightReact({
      localesDir: './locales',
    })),
    ...(process.env.ANALYZE === 'true'
      ? [
          visualizer({
            open: false,
            gzipSize: true,
            brotliSize: true,
            filename: 'dist/stats.html',
          }),
        ]
      : []),
  ],
  resolve: {
    alias: [
      {
        find: /^swiper\/css(\/navigation|\/autoplay)?$/,
        replacement: path.resolve(import.meta.dirname, './app/lib/empty-css.ts'),
      },
    ],
    dedupe: [
      'react',
      'react-dom',
      'react/jsx-runtime',
      '@tanstack/react-router',
      '@tanstack/react-query',
      'react-i18next',
      'i18next',
    ],
  },
  environments: {
    ssr: {
      optimizeDeps: {
        // Pre-bundle React together with everything that imports it so the SSR
        // worker never ends up with two React copies (null hook dispatcher).
        include: [
          'react',
          'react/jsx-runtime',
          'react/jsx-dev-runtime',
          'react-dom',
          'react-dom/server',
          'react-dom/server.edge',
          '@tanstack/react-query',
          '@salla.sa/twilight-theme-engine > react-i18next',
          '@salla.sa/twilight-theme-engine > i18next',
          '@salla.sa/twilight-theme-engine > react-i18next > html-parse-stringify',
          '@salla.sa/twilight-theme-engine > react-i18next > use-sync-external-store',
        ],
      },
    },
  },
  css: {
    preprocessorOptions: {
      scss: { api: 'modern-compiler', silenceDeprecations: ['import'] } as any,
    },
  },
  build: {
    modulePreload: {
      resolveDependencies: (_url: string, deps: string[]): string[] => {
        return deps.filter(
          (d: string) =>
            d.includes('vendor') ||
            d.includes('router') ||
            d.includes('main') ||
            d.includes('index') ||
            d.includes('shared-')
        );
      },
    },
    rollupOptions: {
      external: ['@salla.sa/twilight-components', '@salla.sa/twilight-components/dist/*'],
      output: {
        chunkFileNames: 'assets/[name]-[hash].js',
        manualChunks(id: string): string | undefined {
          if (id.includes('vite/preload-helper')) {
            return 'preload-helper';
          }
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/@tanstack/react-router/')) {
            return 'vendor-router';
          }
          if (id.includes('node_modules/@uidotdev/usehooks/')) {
            return 'vendor-hooks';
          }
          if (
            id.includes('/components/common/') &&
            !id.includes('NoirLightbox') &&
            !id.includes('not-found')
          ) {
            return 'shared-common';
          }
          if (
            id.includes('/components/product/NoirProductCard') ||
            id.includes('/components/product/ProductDetails') ||
            id.includes('/components/product/ProductGallery') ||
            id.includes('/components/product/AddToCartForm')
          ) {
            return 'shared-product';
          }
          if (
            id.includes('/components/home/NoirHero') ||
            id.includes('/components/home/NoirFeaturedProducts') ||
            id.includes('/components/home/NoirTestimonials')
          ) {
            return 'shared-home';
          }
        },
      },
    },
  },
}));
