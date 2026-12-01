import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Lets the frontend call "/api/..." during dev without CORS headaches.
<<<<<<< HEAD
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
=======
      "/api": { target: "http://localhost:5000", changeOrigin: true },
      "/uploads": { target: "http://localhost:5000", changeOrigin: true },
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
    },
  },
});
