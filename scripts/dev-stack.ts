import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { marked } from "marked";
import { parse } from "yaml";

export type KnowledgeCategory = "playbook" | "standards" | "skills";

export type KnowledgeDoc = {
  slug: string;
  title: string;
  category: KnowledgeCategory;
  priority: number;
  summary: string;
  headings: string[];
  markdown: string;
  html: string;
};

type AllowlistedEntry = {
  category: KnowledgeCategory;
  slug: string;
  relativePath: string;
  defaultPriority: number;
};

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

// Same resolution as the Makefile: prefer ../dev_stack, else .dev_stack.
export function resolveAiDir(
  devStackDir = process.env.DEV_STACK_DIR ?? (existsSync("../dev_stack") ? "../dev_stack" : ".dev_stack"),
): string {
  return resolve(devStackDir, "roles/dotfiles/files/ai");
}

function getAllowlistedDocEntries(aiDir: string): AllowlistedEntry[] {
  const entries: AllowlistedEntry[] = [];

  if (existsSync(join(aiDir, "AGENTS.md"))) {
    entries.push({
      category: "playbook",
      slug: "agents",
      relativePath: "AGENTS.md",
      defaultPriority: 1,
    });
  }

  const standardsDir = join(aiDir, "standards");
  if (existsSync(standardsDir)) {
    for (const file of readdirSync(standardsDir).filter((f) => f.endsWith(".md")).sort()) {
      entries.push({
        category: "standards",
        slug: `standards/${file.slice(0, -3)}`,
        relativePath: `standards/${file}`,
        defaultPriority: 2,
      });
    }
  }

  const skillsDir = join(aiDir, "skills");
  if (existsSync(skillsDir)) {
    const skillNames = readdirSync(skillsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(join(skillsDir, entry.name, "SKILL.md")))
      .map((entry) => entry.name)
      .sort();

    for (const name of skillNames) {
      entries.push({
        category: "skills",
        slug: `skills/${name}`,
        relativePath: `skills/${name}/SKILL.md`,
        defaultPriority: 3,
      });
    }
  }

  return entries;
}

// STRICT 15-file allowlist: AGENTS.md, standards/*.md, skills/*/SKILL.md, skills/brand-identity/tokens.css.
export function getWatchFiles(aiDir = resolveAiDir()): string[] {
  const files = getAllowlistedDocEntries(aiDir).map((entry) => join(aiDir, entry.relativePath));
  const tokensPath = join(aiDir, "skills/brand-identity/tokens.css");
  if (existsSync(tokensPath)) {
    files.push(tokensPath);
  }
  return files;
}

export const loadTokens = (aiDir = resolveAiDir()) =>
  readFileSync(join(aiDir, "skills/brand-identity/tokens.css"), "utf8");

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[*_~]+/g, "")
    .replace(/^>\s*/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractFallbackSummary(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const paragraph: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (paragraph.length > 0) break;
      continue;
    }
    if (trimmed.startsWith("#") || trimmed.startsWith("```") || trimmed === "---") {
      if (paragraph.length > 0) break;
      continue;
    }
    paragraph.push(trimmed);
  }

  return stripInlineMarkdown(paragraph.join(" "));
}

function extractHeadings(markdown: string): string[] {
  const headings: string[] = [];
  for (const token of marked.lexer(markdown)) {
    if (token.type === "heading" && "text" in token && typeof token.text === "string") {
      headings.push(token.text.trim());
    }
  }
  return headings;
}

export function adaptDocument(
  category: KnowledgeCategory,
  slug: string,
  source: string,
  defaultPriority = 2,
): KnowledgeDoc {
  const match = FRONTMATTER_RE.exec(source);
  const frontmatter = (match ? (parse(match[1]) as Record<string, unknown> | null) : null) ?? {};
  const markdown = match ? source.slice(match[0].length).trim() : source.trim();

  const h1 = /^#\s+(.+)$/m.exec(markdown)?.[1]?.trim();
  const title =
    (typeof frontmatter.title === "string" && frontmatter.title.trim()) ||
    h1 ||
    (typeof frontmatter.name === "string" && frontmatter.name.trim()) ||
    slug;

  const summary =
    (typeof frontmatter.summary === "string" && frontmatter.summary.trim()) ||
    (typeof frontmatter.description === "string" && frontmatter.description.trim()) ||
    extractFallbackSummary(markdown);

  const priority =
    typeof frontmatter.priority === "number" && Number.isFinite(frontmatter.priority)
      ? frontmatter.priority
      : defaultPriority;

  const headings = extractHeadings(markdown);
  const html = marked.parse(markdown, { async: false }) as string;

  return {
    slug,
    title,
    category,
    priority,
    summary,
    headings,
    markdown,
    html,
  };
}

export function loadKnowledge(aiDir = resolveAiDir()): KnowledgeDoc[] {
  return getAllowlistedDocEntries(aiDir)
    .map((entry) =>
      adaptDocument(
        entry.category,
        entry.slug,
        readFileSync(join(aiDir, entry.relativePath), "utf8"),
        entry.defaultPriority,
      ),
    )
    .sort((a, b) => a.priority - b.priority || a.title.localeCompare(b.title));
}
