import MiniSearch from "minisearch";
import type { KnowledgeDoc } from "../../scripts/dev-stack.ts";

export interface SearchProvider {
  search(query: string): KnowledgeDoc[];
}

type IndexedKnowledgeDoc = KnowledgeDoc & {
  headingsText: string;
};

export class MiniSearchProvider implements SearchProvider {
  private readonly docs: KnowledgeDoc[];
  private readonly docBySlug: Map<string, KnowledgeDoc>;
  private readonly index: MiniSearch<IndexedKnowledgeDoc>;

  constructor(docs: KnowledgeDoc[]) {
    this.docs = [...docs].sort(
      (a, b) => a.priority - b.priority || a.title.localeCompare(b.title),
    );
    this.docBySlug = new Map(this.docs.map((doc) => [doc.slug, doc]));
    this.index = new MiniSearch<IndexedKnowledgeDoc>({
      idField: "slug",
      fields: ["title", "headingsText", "summary", "markdown"],
      storeFields: ["slug"],
      searchOptions: {
        boost: { title: 3, headingsText: 2, summary: 2, markdown: 1 },
        prefix: true,
        fuzzy: 0.2,
      },
    });
    this.index.addAll(
      this.docs.map((doc) => ({
        ...doc,
        headingsText: doc.headings.join(" "),
      })),
    );
  }

  search(query: string): KnowledgeDoc[] {
    const trimmed = query.trim();
    if (!trimmed) {
      return this.docs;
    }

    return this.index
      .search(trimmed)
      .map((hit) => this.docBySlug.get(String(hit.id)))
      .filter((doc): doc is KnowledgeDoc => doc !== undefined);
  }
}
