import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import fs from 'fs';

// Custom plugin to ignore problematic directories
const ignoreProblematicDirs = () => {
  return {
    name: 'ignore-problematic-dirs',
    configResolved(config: any) {
      // Filter out problematic directories from file scanning
      const originalFilter = config.optimizeDeps?.esbuildOptions?.plugins?.[0]?.filter;
      if (originalFilter) {
        config.optimizeDeps.esbuildOptions.plugins[0].filter = (path: string) => {
          // Skip directories with Chinese characters
          if (path.includes('极速') || path.includes('赛车')) {
            return false;
          }
          return originalFilter(path);
        };
      }
    },
    // Add a transform hook to handle errors from problematic files
    transform(code: string, id: string) {
      // Skip processing files with Chinese characters in the path
      if (id.includes('极速') || id.includes('赛车')) {
        return {
          code: '/* This file is ignored due to problematic path */',
          map: { mappings: '' }
        };
      }
      return null; // Return null to let other plugins handle the file
    }
  };
};

export default defineConfig({
    plugins: [react(), ignoreProblematicDirs()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "client", "src"),
        "@shared": path.resolve(__dirname, "shared"),
        "@assets": path.resolve(__dirname, "attached_assets"),
      },
    },
    root: path.resolve(__dirname, "client"),
    build: {
      outDir: path.resolve(__dirname, "dist/public"),
      emptyOutDir: true,
      rollupOptions: {
        external: ['@radix-ui/react-hover-card', '@radix-ui/react-aspect-ratio', '@radix-ui/react-accordion', '@radix-ui/react-alert-dialog', '@radix-ui/react-avatar', '@radix-ui/react-badge', '@radix-ui/react-breadcrumb', '@radix-ui/react-calendar', '@radix-ui/react-card', '@radix-ui/react-carousel', '@radix-ui/react-chart', '@radix-ui/react-checkbox', '@radix-ui/react-collapsible', '@radix-ui/react-context-menu', '@radix-ui/react-drawer', '@radix-ui/react-dropdown-menu', '@radix-ui/react-form', '@radix-ui/react-input-otp', '@radix-ui/react-menubar', '@radix-ui/react-navigation-menu', '@radix-ui/react-pagination', '@radix-ui/react-popover', '@radix-ui/react-progress', '@radix-ui/react-radio-group', '@radix-ui/react-resizable', '@radix-ui/react-sheet', '@radix-ui/react-sidebar', '@radix-ui/react-slider', '@radix-ui/react-switch', '@radix-ui/react-table', '@radix-ui/react-toggle', '@radix-ui/react-toggle-group', 'vaul', 'react-day-picker', 'react-resizable-panels', 'input-otp', 'react-hook-form', 'cmdk', 'embla-carousel-react', 'recharts'],
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', '@tanstack/react-query'],
            ui: ['@/components/ui/accordion.tsx', '@/components/ui/alert-dialog.tsx', '@/components/ui/alert.tsx', '@/components/ui/aspect-ratio.tsx', '@/components/ui/avatar.tsx', '@/components/ui/badge.tsx', '@/components/ui/breadcrumb.tsx', '@/components/ui/button.tsx', '@/components/ui/calendar.tsx', '@/components/ui/card.tsx', '@/components/ui/carousel.tsx', '@/components/ui/chart.tsx', '@/components/ui/checkbox.tsx', '@/components/ui/collapsible.tsx', '@/components/ui/command.tsx', '@/components/ui/context-menu.tsx', '@/components/ui/dialog.tsx', '@/components/ui/drawer.tsx', '@/components/ui/dropdown-menu.tsx', '@/components/ui/form.tsx', '@/components/ui/hover-card.tsx', '@/components/ui/input-otp.tsx', '@/components/ui/input.tsx', '@/components/ui/label.tsx', '@/components/ui/menubar.tsx', '@/components/ui/navigation-menu.tsx', '@/components/ui/optimized-image.tsx', '@/components/ui/pagination.tsx', '@/components/ui/popover.tsx', '@/components/ui/progress.tsx', '@/components/ui/radio-group.tsx', '@/components/ui/resizable.tsx', '@/components/ui/scroll-area.tsx', '@/components/ui/select.tsx', '@/components/ui/separator.tsx', '@/components/ui/sheet.tsx', '@/components/ui/sidebar.tsx', '@/components/ui/skeleton.tsx', '@/components/ui/slider.tsx', '@/components/ui/switch.tsx', '@/components/ui/table.tsx', '@/components/ui/tabs.tsx', '@/components/ui/textarea.tsx', '@/components/ui/toast.tsx', '@/components/ui/toaster.tsx', '@/components/ui/toggle-group.tsx', '@/components/ui/toggle.tsx', '@/components/ui/tooltip.tsx']
          }
        }
      },
      cssCodeSplit: true,
      chunkSizeWarningLimit: 500,
      minify: 'esbuild',
    },
    server: {
      host: '0.0.0.0',
      port: 5000,
      strictPort: true,
      allowedHosts: true,
      proxy: {
        '/assets': {
          target: 'http://localhost:3000',
          changeOrigin: true,
        },
        '/api': {
          target: 'http://localhost:3000',
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path,
          cookieDomainRewrite: {
            '*': 'localhost'
          },
          cookiePathRewrite: {
            '*': '/'
          },
          configure: (proxy, _options) => {
            proxy.on('error', (err, _req, _res) => {
              console.log('proxy error', err);
            });
            proxy.on('proxyReq', (proxyReq, req, _res) => {
              console.log('Sending Request to the Target:', req.method, req.url);
              // Pass cookies from client to server
              if (req.headers.cookie) {
                proxyReq.setHeader('Cookie', req.headers.cookie);
              }
            });
            proxy.on('proxyRes', (proxyRes, req, _res) => {
              console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
              // Pass set-cookie headers back to client
              if (proxyRes.headers['set-cookie']) {
                _res.setHeader('set-cookie', proxyRes.headers['set-cookie']);
              }
            });
          },
        },
      },
      fs: {
        strict: true,
        allow: [".."]
      },
    },
  });
