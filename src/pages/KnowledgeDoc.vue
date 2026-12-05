<script setup lang="ts">
import { useHead } from "@unhead/vue";
import { computed } from "vue";
import { RouterLink, useRoute } from "vue-router";
import cv from "virtual:cv";
import docs from "virtual:knowledge";
import NotFound from "./NotFound.vue";

const route = useRoute();

const slug = computed(() => {
  const raw = route.params.slug;
  return Array.isArray(raw) ? raw.join("/") : String(raw ?? "");
});

const docIndex = computed(() => docs.findIndex((item) => item.slug === slug.value));
const doc = computed(() => (docIndex.value >= 0 ? docs[docIndex.value] : undefined));
const nextDoc = computed(() =>
  docIndex.value >= 0 && docIndex.value + 1 < docs.length ? docs[docIndex.value + 1] : undefined,
);

const pageTitle = computed(() =>
  doc.value ? `${doc.value.title} — Knowledge · sagalo.pro` : "404 — Page Not Found · sagalo.pro",
);
const pageDescription = computed(() =>
  doc.value ? doc.value.summary : "The requested page could not be found.",
);

useHead({
  title: pageTitle,
  meta: [
    { name: "description", content: pageDescription },
    { property: "og:type", content: computed(() => (doc.value ? "article" : "website")) },
    { property: "og:title", content: pageTitle },
    { property: "og:description", content: pageDescription },
  ],
  script: computed(() =>
    doc.value
      ? [
          {
            type: "application/ld+json",
            innerHTML: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "TechArticle",
              headline: doc.value.title,
              description: doc.value.summary,
              url: `https://sagalo.pro/knowledge/${doc.value.slug}`,
              author: {
                "@type": "Person",
                name: cv.name,
                url: "https://sagalo.pro",
              },
            }).replace(/</g, "\\u003c"),
          },
        ]
      : [],
  ),
});
</script>

<template>
  <article v-if="doc" class="doc-article">
    <div class="doc-topbar">
      <RouterLink class="back-link" to="/knowledge">← Knowledge</RouterLink>
      <div class="doc-meta-right">
        <span class="badge" :class="`badge--${doc.category}`">{{ doc.category }}</span>
        <span>{{ doc.slug }}</span>
      </div>
    </div>

    <div class="prose" v-html="doc.html" />

    <nav class="doc-footer-nav" aria-label="Document navigation">
      <RouterLink to="/knowledge">← Back to Knowledge</RouterLink>
      <RouterLink v-if="nextDoc" :to="`/knowledge/${nextDoc.slug}`">
        Next: {{ nextDoc.title }} →
      </RouterLink>
    </nav>
  </article>
  <NotFound v-else />
</template>
