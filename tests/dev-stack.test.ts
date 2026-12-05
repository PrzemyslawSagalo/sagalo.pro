import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { adaptDocument, getWatchFiles, loadKnowledge } from "../scripts/dev-stack.ts";

test("given dev_stack ai dir, when calling getWatchFiles and loadKnowledge, then strictly 15 allowlisted files are used and mcp-config.json is excluded", () => {
  const watchFiles = getWatchFiles();
  const docs = loadKnowledge();

  assert.equal(watchFiles.length, 15);
  assert.equal(docs.length, 14);
  assert.equal(
    watchFiles.some((file) => file.endsWith("mcp-config.json")),
    false,
  );
  assert.equal(
    docs.some((doc) => doc.slug.includes("mcp-config")),
    false,
  );
});

test("given dev_stack ai dir, when calling loadKnowledge, then slugs and categories follow playbook, standards, and skills rules", () => {
  const docs = loadKnowledge();
  const agents = docs.find((doc) => doc.slug === "agents");
  const codeQuality = docs.find((doc) => doc.slug === "standards/code-quality");
  const brandIdentity = docs.find((doc) => doc.slug === "skills/brand-identity");

  assert.equal(agents?.category, "playbook");
  assert.equal(agents?.priority, 1);
  assert.equal(codeQuality?.category, "standards");
  assert.equal(codeQuality?.priority, 2);
  assert.equal(brandIdentity?.category, "skills");
  assert.equal(brandIdentity?.priority, 3);
});

test("given markdown with YAML frontmatter and headings, when calling adaptDocument, then frontmatter is stripped, fallback summary and headings are extracted, and html is rendered", () => {
  const source = [
    "---",
    "title: Custom Standard",
    "priority: 1",
    "---",
    "",
    "# Ignored H1 For Title",
    "",
    "This is the **first** [paragraph](https://example.com) with `inline` code.",
    "",
    "## Section One",
    "",
    "Details here.",
  ].join("\n");

  const doc = adaptDocument("standards", "standards/custom", source, 2);

  assert.equal(doc.title, "Custom Standard");
  assert.equal(doc.priority, 1);
  assert.equal(doc.summary, "This is the first paragraph with inline code.");
  assert.deepEqual(doc.headings, ["Ignored H1 For Title", "Section One"]);
  assert.doesNotMatch(doc.markdown, /^---/m);
  assert.match(doc.html, /<h2[^>]*>Section One<\/h2>/);
});

test("given temp ai dir with non-allowlisted files and priorities, when calling loadKnowledge, then non-allowlisted files are ignored and docs are sorted by priority then title", () => {
  const dir = mkdtempSync(join(tmpdir(), "dev-stack-test-"));
  try {
    mkdirSync(join(dir, "standards"), { recursive: true });
    mkdirSync(join(dir, "skills/alpha"), { recursive: true });
    writeFileSync(join(dir, "AGENTS.md"), "# Agents\n\nPlaybook summary.\n");
    writeFileSync(join(dir, "mcp-config.json"), '{"secret":true}');
    writeFileSync(join(dir, "standards/notes.txt"), "Not markdown");
    writeFileSync(join(dir, "standards/zeta.md"), "---\ntitle: Zeta\npriority: 5\n---\n\nZeta body.\n");
    writeFileSync(join(dir, "standards/beta.md"), "---\ntitle: Beta\npriority: 2\n---\n\nBeta body.\n");
    writeFileSync(join(dir, "skills/alpha/SKILL.md"), "---\ntitle: Alpha Skill\npriority: 2\n---\n\nAlpha body.\n");

    const docs = loadKnowledge(dir);
    assert.deepEqual(
      docs.map((d) => d.slug),
      ["agents", "skills/alpha", "standards/beta", "standards/zeta"],
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
