import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import deepmerge from "deepmerge";
import { parse } from "yaml";
import { z } from "zod";

export const cvSchema = z.strictObject({
  name: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  contact: z.strictObject({
    email: z.email(),
    website: z.url(),
    phone: z.string().optional(),
    location: z.string().optional(),
  }),
  links: z
    .array(
      z.strictObject({
        label: z.string().min(1),
        url: z.url(),
      }),
    )
    .optional(),
  experience: z
    .array(
      z.strictObject({
        role: z.string().min(1),
        company: z.string().min(1),
        period: z.string().min(1),
        highlights: z.array(z.string().min(1)).min(1),
      }),
    )
    .min(1),
  skills: z
    .array(
      z.strictObject({
        group: z.string().min(1),
        items: z.array(z.string().min(1)).min(1),
      }),
    )
    .min(1),
  education: z
    .array(
      z.strictObject({
        degree: z.string().min(1),
        institution: z.string().min(1),
        period: z.string().min(1),
      }),
    )
    .optional(),
  languages: z
    .array(
      z.strictObject({
        name: z.string().min(1),
        level: z.string().min(1),
      }),
    )
    .optional(),
  certifications: z
    .array(
      z.strictObject({
        name: z.string().min(1),
        issuer: z.string().min(1),
        year: z.string().min(1).optional(),
      }),
    )
    .optional(),
});

export type Cv = z.infer<typeof cvSchema>;

const readYaml = (path: string) => parse(readFileSync(path, "utf8"));

// `local` merges the gitignored .cv.local.yaml (private details) over data/cv.yaml; only the PDF uses it.
export function loadCv({ local, rootDir = "." }: { local: boolean; rootDir?: string }): Cv {
  const base = readYaml(join(rootDir, "data/cv.yaml"));
  const localPath = join(rootDir, ".cv.local.yaml");
  const merged =
    local && existsSync(localPath)
      ? deepmerge(base, readYaml(localPath) ?? {}, { arrayMerge: (_, override) => override })
      : base;
  return cvSchema.parse(merged);
}
