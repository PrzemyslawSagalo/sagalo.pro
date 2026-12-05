import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import test from "node:test";
import { loadCv } from "../scripts/cv-data.ts";
import { loadKnowledge } from "../scripts/dev-stack.ts";

const root = resolve(import.meta.dirname, "..");
const distDir = join(root, "dist");

function walkFiles(dir: string, predicate: (file: string) => boolean): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, predicate));
    } else if (entry.isFile() && predicate(full)) {
      results.push(full);
    }
  }
  return results;
}

test("given built dist output, when checking required artifacts, then core pages, 14 knowledge docs, pdf, llms files, favicon, and robots exist", () => {
  const docs = loadKnowledge();
  assert.equal(docs.length, 14);

  const required = [
    "index.html",
    "cv.html",
    "knowledge.html",
    "case-studies.html",
    "404.html",
    "cv.pdf",
    "llms.txt",
    "llms-full.txt",
    "favicon.svg",
    "robots.txt",
    ...docs.map((doc) => `knowledge/${doc.slug}.html`),
  ];

  for (const rel of required) {
    assert.equal(existsSync(join(distDir, rel)), true, `Missing dist artifact: ${rel}`);
  }
});

test("given built dist CSS assets, when scanning for NaN values, then zero NaNs are present", () => {
  const cssFiles = walkFiles(join(distDir, "assets"), (file) => file.endsWith(".css"));
  assert.ok(cssFiles.length > 0, "Expected at least one built CSS file in dist/assets");

  for (const file of cssFiles) {
    const css = readFileSync(file, "utf8");
    assert.doesNotMatch(css, /\bNaN\b/i, `Found NaN in ${file}`);
  }
});

test("given built profile routes (/ and /cv), when checking OG and JSON-LD metadata, then og:type is profile and ProfilePage schema is emitted", () => {
  for (const rel of ["index.html", "cv.html"]) {
    const html = readFileSync(join(distDir, rel), "utf8");
    assert.match(html, /<meta property="og:type" content="profile">/);
    assert.match(html, /"@type":"ProfilePage"/);
    assert.doesNotMatch(html, /"@type":"TechArticle"/);
  }
});

test("given built non-profile routes, when checking OG and JSON-LD metadata, then website/WebPage and article/TechArticle are emitted accurately", () => {
  for (const rel of ["knowledge.html", "case-studies.html", "404.html"]) {
    const html = readFileSync(join(distDir, rel), "utf8");
    assert.match(html, /<meta property="og:type" content="website">/);
    assert.match(html, /"@type":"WebPage"/);
    assert.doesNotMatch(html, /"@type":"ProfilePage"/);
  }

  for (const doc of loadKnowledge()) {
    const html = readFileSync(join(distDir, `knowledge/${doc.slug}.html`), "utf8");
    assert.match(html, /<meta property="og:type" content="article">/);
    assert.match(html, /"@type":"TechArticle"/);
    assert.doesNotMatch(html, /"@type":"ProfilePage"/);
  }
});

test("given built dist HTML, JS, and llms artifacts, when scanning for private data leaks, then mcp-config.json and local private CV fields are absent", () => {
  const targets = [
    ...walkFiles(distDir, (file) => file.endsWith(".html")),
    ...walkFiles(join(distDir, "assets"), (file) => file.endsWith(".js")),
    join(distDir, "llms.txt"),
    join(distDir, "llms-full.txt"),
  ];

  const localCv = loadCv({ local: true, rootDir: root });
  const forbidden = [
    "mcp-config.json",
    ...(localCv.contact.phone ? [localCv.contact.phone] : []),
    ...(localCv.contact.location ? [localCv.contact.location] : []),
  ];

  for (const file of targets) {
    const content = readFileSync(file, "utf8");
    for (const secret of forbidden) {
      assert.equal(content.includes(secret), false, `Found private value "${secret}" in ${file}`);
    }
  }
});

test("given built llms.txt, when checking identity header and knowledge links, then identity-first header, primary routes, and all 14 knowledge URLs are present", () => {
  const llms = readFileSync(join(distDir, "llms.txt"), "utf8");
  assert.match(llms, /^# Przemek Sagalo \(https:\/\/sagalo\.pro\)/m);
  assert.match(llms, /https:\/\/sagalo\.pro\/cv\b/);
  assert.match(llms, /https:\/\/sagalo\.pro\/knowledge\b/);
  assert.match(llms, /https:\/\/sagalo\.pro\/case-studies\b/);

  for (const doc of loadKnowledge()) {
    assert.equal(
      llms.includes(`https://sagalo.pro/knowledge/${doc.slug}`),
      true,
      `Missing knowledge URL in llms.txt: ${doc.slug}`,
    );
  }
});
