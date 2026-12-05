import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { cvSchema, loadCv } from "../scripts/cv-data.ts";

test("given public data/cv.yaml, when calling loadCv({ local: false }), then name is Przemek Sagalo with public links and no phone or location", () => {
  const cv = loadCv({ local: false });

  assert.equal(cv.name, "Przemek Sagalo");
  assert.equal(cv.contact.email, "przemek@sagalo.pro");
  assert.equal(cv.contact.phone, undefined);
  assert.equal(cv.contact.location, undefined);
  assert.deepEqual(cv.links, [
    { label: "GitHub", url: "https://github.com/PrzemyslawSagalo" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/przemek-sagalo/" },
  ]);
  assert.ok(cv.skills.length >= 1);
});

test("given cvSchema, when validating grouped skills and optional sections, then valid data passes and unknown keys are rejected", () => {
  const valid = cvSchema.parse({
    name: "Przemek Sagalo",
    title: "Staff Engineer",
    summary: "Profile summary.",
    contact: {
      email: "przemek@sagalo.pro",
      website: "https://sagalo.pro",
    },
    links: [{ label: "GitHub", url: "https://github.com/PrzemyslawSagalo" }],
    experience: [
      {
        role: "Engineer",
        company: "Acme",
        period: "2022 - present",
        highlights: ["Delivered system"],
      },
    ],
    skills: [{ group: "Languages", items: ["TypeScript", "Python"] }],
    education: [{ degree: "MSc", institution: "University", period: "2015 - 2020" }],
    languages: [{ name: "English", level: "C2" }],
    certifications: [{ name: "AWS SA", issuer: "AWS", year: "2024" }],
  });

  assert.equal(valid.education?.[0]?.degree, "MSc");
  assert.equal(valid.languages?.[0]?.name, "English");
  assert.equal(valid.certifications?.[0]?.issuer, "AWS");

  assert.throws(() =>
    cvSchema.parse({
      ...valid,
      unexpectedField: "nope",
    }),
  );
});

test("given a temp directory with .cv.local.yaml, when calling loadCv({ local: false }) vs loadCv({ local: true }), then private fields are isolated to local: true", () => {
  const dir = mkdtempSync(join(tmpdir(), "cv-data-test-"));
  try {
    mkdirSync(join(dir, "data"), { recursive: true });
    writeFileSync(
      join(dir, "data/cv.yaml"),
      [
        "name: Przemek Sagalo",
        "title: Engineer",
        "summary: Public summary.",
        "contact:",
        "  email: przemek@sagalo.pro",
        "  website: https://sagalo.pro",
        "experience:",
        "  - role: Engineer",
        "    company: Acme",
        "    period: 2020 - present",
        "    highlights:",
        "      - Built platform",
        "skills:",
        "  - group: Core",
        "    items:",
        "      - TypeScript",
      ].join("\n"),
    );
    writeFileSync(
      join(dir, ".cv.local.yaml"),
      ["contact:", "  phone: +48 123 456 789", "  location: Warsaw, Poland"].join("\n"),
    );

    const pub = loadCv({ local: false, rootDir: dir });
    const priv = loadCv({ local: true, rootDir: dir });

    assert.equal(pub.contact.phone, undefined);
    assert.equal(pub.contact.location, undefined);
    assert.equal(priv.contact.phone, "+48 123 456 789");
    assert.equal(priv.contact.location, "Warsaw, Poland");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
