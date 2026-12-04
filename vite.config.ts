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

        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', '@tanstack/react-query']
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
