import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
  server: {
    host: true,
    allowedHosts: [
      ".trycloudflare.com",
      // "fixtures-enquiries-winston-serves.trycloudflare.com",
    ],
    proxy: {
      "/api": {
        target: "https://mmisafrika.com/",
        changeOrigin: true,
      },
    },
  },
});
