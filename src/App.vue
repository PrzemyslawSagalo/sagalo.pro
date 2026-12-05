<script setup lang="ts">
import { useHead } from "@unhead/vue";
import { computed } from "vue";
import { RouterLink, RouterView, useRoute } from "vue-router";
import cv from "virtual:cv";

const origin = "https://sagalo.pro";
const route = useRoute();
const year = new Date().getFullYear();

const title = computed(() => String(route.meta.title ?? "sagalo.pro"));
const description = computed(() => String(route.meta.description ?? ""));
const url = computed(() => origin + route.path);
const isProfileRoute = computed(() => route.path === "/" || route.path === "/cv");
const sameAs = computed(() => (cv.links ?? []).map((link: { url: string }) => link.url));

useHead({
  title,
  link: [{ rel: "canonical", href: url }],
  meta: [
    { name: "description", content: description },
    { property: "og:site_name", content: "sagalo.pro" },
    { property: "og:type", content: computed(() => (isProfileRoute.value ? "profile" : "website")) },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
  ],
  script: [
    {
      type: "application/ld+json",
      innerHTML: computed(() =>
        JSON.stringify(
          isProfileRoute.value
            ? {
                "@context": "https://schema.org",
                "@type": "ProfilePage",
                url: url.value,
                mainEntity: {
                  "@type": "Person",
                  name: cv.name,
                  email: cv.contact.email,
                  url: origin,
                  sameAs: sameAs.value,
                },
              }
            : {
                "@context": "https://schema.org",
                "@type": "WebPage",
                url: url.value,
                name: title.value,
                description: description.value,
                author: {
                  "@type": "Person",
                  name: cv.name,
                  url: origin,
                },
              },
        ).replace(/</g, "\\u003c"),
      ),
    },
  ],
});

const nav = [
  { to: "/", label: "Home" },
  { to: "/cv", label: "CV" },
  { to: "/knowledge", label: "Knowledge" },
  { to: "/case-studies", label: "Case Studies" },
];

function isNavActive(to: string): boolean {
  if (to === "/") return route.path === "/";
  return route.path === to || route.path.startsWith(`${to}/`);
}
</script>

<template>
  <header class="site-header">
    <div class="site-header-inner">
      <RouterLink class="brand-link" to="/">
        <svg class="brand-wave" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle class="wave-ring wave-ring-5" cx="20" cy="20" r="17.5" stroke="var(--accent-primary)" stroke-width="0.9" stroke-opacity="0.45" stroke-dasharray="2.5 2" />
          <circle class="wave-ring wave-ring-4" cx="20" cy="20" r="13.5" stroke="var(--color-violet-700)" stroke-width="1.1" />
          <circle class="wave-ring wave-ring-3" cx="20" cy="20" r="9.8" stroke="var(--color-violet-500)" stroke-width="1.3" />
          <circle class="wave-ring wave-ring-2" cx="20" cy="20" r="6.2" stroke="var(--color-violet-400)" stroke-width="1.3" />
          <circle class="wave-ring wave-ring-1" cx="20" cy="20" r="2.6" fill="var(--brand-mark-core)" />
        </svg>
        <span>sagalo.pro</span>
      </RouterLink>
      <nav class="site-nav" aria-label="Primary">
        <RouterLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          :aria-current="isNavActive(item.to) ? 'page' : undefined"
        >
          {{ item.label }}
        </RouterLink>
      </nav>
    </div>
  </header>

  <main class="site-main" :class="{ 'site-main--centered': Boolean(route.meta.centered) }">
    <RouterView />
  </main>

  <footer class="site-footer">
    <div class="site-footer-inner">
      <span>© {{ year }} {{ cv.name }}</span>
      <div class="footer-links">
        <a :href="`mailto:${cv.contact.email}`">{{ cv.contact.email }}</a>
        <a
          v-for="link in cv.links ?? []"
          :key="link.url"
          :href="link.url"
          target="_blank"
          rel="noreferrer"
        >
          {{ link.label }}
        </a>
        <a href="/llms.txt">/llms.txt</a>
      </div>
    </div>
  </footer>
</template>
