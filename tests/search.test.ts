import assert from "node:assert/strict";
import test from "node:test";
import type { KnowledgeDoc } from "../scripts/dev-stack.ts";
import { MiniSearchProvider } from "../src/lib/search.ts";

function makeDoc(
  overrides: Partial<KnowledgeDoc> & Pick<KnowledgeDoc, "slug" | "title">,
): KnowledgeDoc {
  return {
    category: "standards",
    priority: 2,
    summary: "",
    headings: [],
    markdown: "",
    html: "",
    ...overrides,
  };
}

test("given unsorted knowledge docs, when searching with empty or whitespace query, then curated priority and title order is returned", () => {
  const docs = [
    makeDoc({ slug: "skills/zeta", title: "Zeta Skill", category: "skills", priority: 3 }),
    makeDoc({ slug: "standards/beta", title: "Beta Standard", priority: 2 }),
    makeDoc({ slug: "standards/alpha", title: "Alpha Standard", priority: 2 }),
    makeDoc({ slug: "agents", title: "AGENTS", category: "playbook", priority: 1 }),
  ];

  const provider = new MiniSearchProvider(docs);

  assert.deepEqual(
    provider.search("").map((doc) => doc.slug),
    ["agents", "standards/alpha", "standards/beta", "skills/zeta"],
  );
  assert.deepEqual(
    provider.search("   \t\n ").map((doc) => doc.slug),
    ["agents", "standards/alpha", "standards/beta", "skills/zeta"],
  );
});

test("given docs matching in different fields, when searching, then weighted boosts rank title above headings and summary above markdown", () => {
  const docs = [
    makeDoc({
      slug: "standards/body-only",
      title: "Unrelated Alpha",
      markdown: "Contains observability details in body text.",
    }),
    makeDoc({
      slug: "standards/heading-match",
      title: "Unrelated Beta",
      headings: ["Observability"],
    }),
    makeDoc({
      slug: "standards/title-match",
      title: "Observability",
      markdown: "General notes.",
    }),
  ];

  const provider = new MiniSearchProvider(docs);
  const results = provider.search("observability");

  assert.equal(results[0]?.slug, "standards/title-match");
  assert.equal(results[1]?.slug, "standards/heading-match");
  assert.equal(results[2]?.slug, "standards/body-only");
});

test("given knowledge docs, when searching with prefix or minor typo, then prefix and fuzzy matching return the expected doc", () => {
  const docs = [
    makeDoc({
      slug: "standards/code-quality",
      title: "Code Quality",
      summary: "Pre-implementation off-the-shelf gate.",
    }),
    makeDoc({
      slug: "standards/ci-cd",
      title: "CI/CD",
      summary: "Single ci-gate aggregator job.",
    }),
  ];

  const provider = new MiniSearchProvider(docs);

  assert.equal(provider.search("qual")[0]?.slug, "standards/code-quality");
  assert.equal(provider.search("qualty")[0]?.slug, "standards/code-quality");
});

test("given knowledge docs, when searching with an unknown query, then empty results are returned cleanly", () => {
  const docs = [
    makeDoc({
      slug: "agents",
      title: "AGENTS",
      category: "playbook",
      priority: 1,
      summary: "Global operating instructions.",
    }),
  ];

  const provider = new MiniSearchProvider(docs);

  assert.deepEqual(provider.search("xyznonexistentterm"), []);
});
