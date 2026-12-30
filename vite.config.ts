import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
    // เปิดตอนมีเน็ตครั้งเดียว แล้วเปิดเล่นได้แม้ไม่มีเน็ต
    VitePWA({
      injectRegister: "inline",
      manifest: false,
      workbox: {
        // เกมตัวใหม่แทนตัวเก่าทันทีที่โหลดเสร็จ ไม่รอให้ปิดทุกแท็บ
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ["**/*.{html,js,css,woff2,ico}"],
        globIgnores: ["**/*-{vietnamese,latin-ext}-*"],
        inlineWorkboxRuntime: true,
      },
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
