import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// "npm run dev" runs Vite inside server/index.js, so the pages and /api share one port
export default defineConfig({ plugins: [react()] });
