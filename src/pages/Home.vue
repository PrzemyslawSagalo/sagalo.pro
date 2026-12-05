<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";
import cv from "virtual:cv";

const githubUrl = computed(
  () => cv.links?.find((link: { label: string; url: string }) => link.label.toLowerCase() === "github")?.url ?? "https://github.com/PrzemyslawSagalo",
);
const linkedinUrl = computed(
  () => cv.links?.find((link: { label: string; url: string }) => link.label.toLowerCase() === "linkedin")?.url ?? "https://www.linkedin.com/in/przemek-sagalo/",
);
</script>

<template>
  <div class="home-wrap">
    <div class="hero-banner-layout">
      <section class="hero" aria-labelledby="hero-name">
        <span class="eyebrow">Systems &amp; AI Engineering</span>
        <h1 id="hero-name">Przemek Sagalo</h1>
        <p class="hero-positioning">
          Pragmatic architecture, production automation, and reliable delivery.
        </p>

        <div class="hero-controls">
          <div class="btn-row">
            <RouterLink class="btn btn-primary" to="/cv">CV</RouterLink>
            <RouterLink class="btn btn-secondary" to="/knowledge">Knowledge</RouterLink>
            <RouterLink class="btn btn-secondary" to="/case-studies">Case Studies</RouterLink>
          </div>

          <div class="hero-links" aria-label="Direct contact and profiles">
            <a class="hero-contact-link" :href="githubUrl" target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
              </svg>
              <span>GitHub</span>
            </a>
            <a class="hero-contact-link" :href="linkedinUrl" target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
              <span>LinkedIn</span>
            </a>
            <a class="hero-contact-link" :href="`mailto:${cv.contact.email}`">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              <span>{{ cv.contact.email }}</span>
            </a>
          </div>
        </div>
      </section>

      <svg class="hero-wave-ambient" viewBox="0 0 260 260" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="heroWaveGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="var(--color-violet-500)" stop-opacity="0.22" />
            <stop offset="65%" stop-color="var(--accent-primary)" stop-opacity="0.06" />
            <stop offset="100%" stop-color="var(--bg-base)" stop-opacity="0" />
          </radialGradient>
        </defs>
        <circle cx="130" cy="130" r="126" fill="url(#heroWaveGlow)" />
        <circle class="wave-ring wave-ring-6" cx="130" cy="130" r="118" stroke="var(--accent-primary)" stroke-width="0.9" stroke-opacity="0.22" stroke-dasharray="3 3" />
        <circle class="wave-ring wave-ring-5" cx="130" cy="130" r="96" stroke="var(--accent-primary)" stroke-width="1" stroke-opacity="0.32" />
        <circle class="wave-ring wave-ring-4" cx="130" cy="130" r="74" stroke="var(--color-violet-900)" stroke-width="1.2" />
        <circle class="wave-ring wave-ring-3" cx="130" cy="130" r="54" stroke="var(--color-violet-600)" stroke-width="1.4" />
        <circle class="wave-ring wave-ring-2" cx="130" cy="130" r="34" stroke="var(--color-violet-400)" stroke-width="1.5" />
        <circle class="wave-ring wave-ring-1" cx="130" cy="130" r="16" stroke="var(--brand-mark-core)" stroke-width="1.6" />
        <circle cx="130" cy="130" r="5" fill="var(--brand-mark-core)" />
      </svg>
    </div>
  </div>
</template>
