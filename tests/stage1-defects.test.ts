import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const root = resolve(import.meta.dirname, "..");

test("given vite config, when checking ssgOptions, then beastiesOptions is disabled", () => {
  const viteConfig = readFileSync(resolve(root, "vite.config.ts"), "utf8");
  assert.match(viteConfig, /beastiesOptions\s*:\s*false/);
});

test("given global styles, when checking layout grid and tokens, then #app owns the 3-row grid and tokens.css fonts are not overridden", () => {
  const styles = readFileSync(resolve(root, "src/styles.css"), "utf8");
  assert.doesNotMatch(styles, /--font-sans\s*:/);
  assert.doesNotMatch(styles, /--font-mono\s*:/);
  assert.match(styles, /#app\s*\{[^}]*grid-template-rows:\s*auto\s+1fr\s+auto/s);
});

test("given app routes, when checking Stage 1 IA, then /knowledge, /case-studies, and /404 routes are defined", () => {
  const routes = readFileSync(resolve(root, "src/routes.ts"), "utf8");
  assert.match(routes, /path:\s*["']\/knowledge["']/);
  assert.match(routes, /path:\s*["']\/case-studies["']/);
  assert.match(routes, /path:\s*["']\/404["']/);
});

test("given wrangler config, when checking assets, then directory is dist with auto-trailing-slash and 404-page handling", () => {
  const wrangler = JSON.parse(readFileSync(resolve(root, "wrangler.jsonc"), "utf8"));
  assert.deepEqual(wrangler.assets, {
    directory: "dist",
    html_handling: "auto-trailing-slash",
    not_found_handling: "404-page",
  });
});

test("given public directory, when checking legacy binaries, then public/docs and public/images do not exist", () => {
  assert.equal(existsSync(resolve(root, "public/docs")), false);
  assert.equal(existsSync(resolve(root, "public/images")), false);
});

test("given legacy asset archive, when checking content/kb-legacy/assets, then docs and images are relocated there", () => {
  assert.equal(existsSync(resolve(root, "content/kb-legacy/assets/docs")), true);
  assert.equal(existsSync(resolve(root, "content/kb-legacy/assets/images")), true);
});
