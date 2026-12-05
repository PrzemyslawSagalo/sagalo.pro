import { resolve } from "node:path";
import type { Plugin } from "vite";
import { loadCv } from "./cv-data.ts";
import { getWatchFiles, loadKnowledge, loadTokens } from "./dev-stack.ts";

const modules: Record<string, () => string> = {
  // Trusted first-party markdown, rendered at build time.
  "virtual:knowledge": () => `export default ${JSON.stringify(loadKnowledge())}`,
  "virtual:cv": () => `export default ${JSON.stringify(loadCv({ local: false }))}`,
  "virtual:tokens.css": () => loadTokens(),
};

export const buildSources = (): Plugin => ({
  name: "build-sources",
  resolveId: (id) => (id in modules ? `\0${id}` : undefined),
  load(id) {
    const key = id.slice(1);
    if (!(key in modules)) return undefined;

    if (key === "virtual:cv") {
      this.addWatchFile(resolve("data/cv.yaml"));
    } else {
      for (const file of getWatchFiles()) {
        this.addWatchFile(file);
      }
    }

    return modules[key]();
  },
});
