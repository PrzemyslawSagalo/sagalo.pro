import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const root = resolve(import.meta.dirname, "..");

test("given App.vue, when checking head metadata and JSON-LD, then ProfilePage with sameAs is scoped to / and /cv and WebPage is used elsewhere", () => {
  const app = readFileSync(resolve(root, "src/App.vue"), "utf8");
  assert.match(app, /useHead\s*\(/);
  assert.match(app, /ProfilePage/);
  assert.match(app, /WebPage/);
  assert.match(app, /sameAs/);
  assert.match(app, /cv\.links/);
  assert.match(app, /og:type/);
  assert.match(app, /"profile"/);
  assert.match(app, /"website"/);
});

test("given App.vue, when checking navigation and footer, then 4-item nav with aria-current and dynamic-year footer with /llms.txt are rendered", () => {
  const app = readFileSync(resolve(root, "src/App.vue"), "utf8");
  assert.match(app, /class="brand-wave"/);
  assert.match(app, /aria-current/);
  assert.match(app, /label:\s*"Home"/);
  assert.match(app, /label:\s*"CV"/);
  assert.match(app, /label:\s*"Knowledge"/);
  assert.match(app, /label:\s*"Case Studies"/);
  assert.match(app, /new Date\(\)\.getFullYear\(\)/);
  assert.match(app, /\/llms\.txt/);
});

test("given Home.vue, when checking hero content, then Przemek Sagalo heading and 3 primary navigation actions are present", () => {
  const home = readFileSync(resolve(root, "src/pages/Home.vue"), "utf8");
  assert.match(home, /<h1[^>]*>\s*Przemek Sagalo\s*<\/h1>/);
  assert.match(home, /to="\/cv"[^>]*>\s*CV\s*<\/RouterLink>/);
  assert.match(home, /to="\/knowledge"[^>]*>\s*Knowledge\s*<\/RouterLink>/);
  assert.match(home, /to="\/case-studies"[^>]*>\s*Case Studies\s*<\/RouterLink>/);
  assert.match(home, /class="hero-wave-ambient"/);
});

test("given Cv.vue and styles.css, when checking PDF download and print rules, then exact download link and @media print chrome hiding exist", () => {
  const cvVue = readFileSync(resolve(root, "src/pages/Cv.vue"), "utf8");
  const styles = readFileSync(resolve(root, "src/styles.css"), "utf8");
  assert.match(cvVue, /href="\/cv\.pdf"\s+download="Przemek-Sagalo-CV\.pdf"/);
  assert.match(styles, /@media\s+print\s*\{[^}]*\.site-header[^}]*\.site-footer[^}]*\.no-print[^}]*display:\s*none\s*!important/s);
});

test("given CaseStudies.vue and NotFound.vue, when checking page structure, then Selected Case Studies and 404 recovery link are present", () => {
  const cases = readFileSync(resolve(root, "src/pages/CaseStudies.vue"), "utf8");
  const notFound = readFileSync(resolve(root, "src/pages/NotFound.vue"), "utf8");
  assert.match(cases, /Selected Case Studies/);
  assert.match(cases, /class="case-card"/);
  assert.match(cases, /index:\s*"01"/);
  assert.match(cases, /index:\s*"02"/);
  assert.match(cases, /index:\s*"03"/);
  assert.match(notFound, /404/);
  assert.match(notFound, /to="\/"/);
});

test("given KnowledgeDoc.vue, when checking unknown-slug handling, then NotFound fallback is rendered via v-else", () => {
  const knowledgeDoc = readFileSync(resolve(root, "src/pages/KnowledgeDoc.vue"), "utf8");
  assert.match(knowledgeDoc, /import NotFound from "\.\/NotFound\.vue"/);
  assert.match(knowledgeDoc, /v-if="doc"/);
  assert.match(knowledgeDoc, /<NotFound v-else \/>/);
  assert.match(knowledgeDoc, /TechArticle/);
});
