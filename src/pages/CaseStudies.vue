<script setup lang="ts">
const caseStudies = [
  {
    index: "01",
    title: "Platform & CI/CD Standardization",
    summary: "Consolidated build pipelines, quality gates, and automated verification across distributed services.",
    meta: "Architecture · Delivery · Coming soon",
  },
  {
    index: "02",
    title: "Agentic Engineering Workflows",
    summary: "Built reusable standards, skill libraries, and contract tests to make AI-assisted delivery deterministic.",
    meta: "AI Systems · Standards · Coming soon",
  },
  {
    index: "03",
    title: "Zero-Ops Edge Documentation",
    summary: "Designed a static-first, single-source-of-truth knowledge platform with automated CV compilation.",
    meta: "Edge SSG · Tooling · Coming soon",
  },
];
</script>

<template>
  <div class="cases-shell">
    <header class="cases-head">
      <div class="cases-head-meta">
        <span class="eyebrow">Selected Case Studies</span>
        <span class="badge">Stage 2 Placeholders</span>
      </div>
      <h1>Case Studies</h1>
      <p>
        Focused write-ups covering architecture standardization, agentic engineering workflows, and zero-ops edge delivery.
      </p>
    </header>

    <section class="cases-grid" aria-label="Selected Case Studies">
      <article v-for="item in caseStudies" :key="item.index" class="case-card">
        <div class="case-card-top">
          <span class="case-index">{{ item.index }}</span>
          <h2>{{ item.title }}</h2>
          <p>{{ item.summary }}</p>
        </div>
        <div class="case-meta">{{ item.meta }}</div>
      </article>
    </section>
  </div>
</template>
