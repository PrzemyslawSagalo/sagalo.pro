import { mkdirSync, writeFileSync } from "node:fs";
import { loadCv } from "./cv-data.ts";
import { loadKnowledge } from "./dev-stack.ts";

const origin = "https://sagalo.pro";
const cv = loadCv({ local: false });
const docs = loadKnowledge();

const primaryRoutes = [
  `- [Home](${origin}/): Overview and positioning`,
  `- [CV](${origin}/cv): Public curriculum vitae`,
  `- [CV (PDF)](${origin}/cv.pdf): Printable ATS-friendly CV`,
  `- [Knowledge](${origin}/knowledge): Engineering playbook, standards, and skills`,
  `- [Case Studies](${origin}/case-studies): Selected engineering case studies`,
].join("\n");

const linkLines = (cv.links ?? []).map((item) => `- [${item.label}](${item.url})`).join("\n");
const index = docs.map((doc) => `- [${doc.title}](${origin}/knowledge/${doc.slug}): ${doc.summary}`).join("\n");
const fullDocs = docs
  .map((doc) => `## ${doc.category}: ${doc.title}\n\nSource: ${origin}/knowledge/${doc.slug}\n\n${doc.markdown}`)
  .join("\n\n");

mkdirSync("public", { recursive: true });
writeFileSync(
  "public/llms.txt",
  `# ${cv.name} (${origin})\n\n> ${cv.title} — ${cv.summary}\n\n## Primary Routes\n\n${primaryRoutes}\n${linkLines ? `\n## Links\n\n${linkLines}\n` : ""}\n## Knowledge\n\n${index}\n`,
);
writeFileSync(
  "public/llms-full.txt",
  `# ${cv.name} — ${cv.title}\n\n> ${cv.summary}\n\nWebsite: ${cv.contact.website}\nEmail: ${cv.contact.email}\n\n${fullDocs}\n`,
);
