import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import { loadKnowledge } from "./scripts/dev-stack.ts";
import { buildSources } from "./scripts/vite-plugin.ts";

export default defineConfig({
  plugins: [vue(), buildSources()],
  ssgOptions: {
    beastiesOptions: false,
    formatting: "minify",
    includedRoutes() {
      return [
        "/",
        "/cv",
        "/knowledge",
        "/case-studies",
        "/404",
        ...loadKnowledge().map((doc) => `/knowledge/${doc.slug}`),
      ];
    },
  },
});
