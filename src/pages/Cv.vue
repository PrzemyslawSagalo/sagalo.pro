<script setup lang="ts">
import cv from "virtual:cv";

const displayWebsite = cv.contact.website.replace(/^https?:\/\//, "");
</script>

<template>
  <article class="cv-sheet">
    <header class="cv-header">
      <div class="cv-identity">
        <h1>{{ cv.name }}</h1>
        <p class="cv-role">{{ cv.title }}</p>
        <div class="cv-contact">
          <a :href="`mailto:${cv.contact.email}`">{{ cv.contact.email }}</a>
          <a :href="cv.contact.website">{{ displayWebsite }}</a>
          <span v-if="cv.contact.location">{{ cv.contact.location }}</span>
          <a
            v-for="link in cv.links ?? []"
            :key="link.url"
            :href="link.url"
            target="_blank"
            rel="noreferrer"
          >
            {{ link.label }}
          </a>
        </div>
      </div>

      <div class="cv-actions no-print">
        <a class="btn btn-primary" href="/cv.pdf" download="Przemek-Sagalo-CV.pdf">Download as PDF</a>
        <span class="cv-actions-hint">ATS-clean A4 · /cv.pdf</span>
      </div>
    </header>

    <section class="cv-section" aria-labelledby="cv-summary">
      <h2 id="cv-summary" class="cv-section-title">Summary</h2>
      <p class="cv-summary">{{ cv.summary }}</p>
    </section>

    <section class="cv-section" aria-labelledby="cv-experience">
      <h2 id="cv-experience" class="cv-section-title">Experience</h2>
      <div class="cv-experience-list">
        <div v-for="job in cv.experience" :key="job.role + job.company" class="cv-item">
          <div class="cv-item-head">
            <h3 class="cv-item-title">
              {{ job.role }} <span class="cv-item-org">· {{ job.company }}</span>
            </h3>
            <span class="cv-item-period">{{ job.period }}</span>
          </div>
          <ul class="cv-highlights">
            <li v-for="item in job.highlights" :key="item">{{ item }}</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="cv-section" aria-labelledby="cv-skills">
      <h2 id="cv-skills" class="cv-section-title">Skills</h2>
      <div class="cv-skills-grid">
        <template v-for="skillGroup in cv.skills" :key="skillGroup.group">
          <div class="cv-skill-group">{{ skillGroup.group }}</div>
          <div class="cv-skill-items">{{ skillGroup.items.join(", ") }}</div>
        </template>
      </div>
    </section>

    <section v-if="cv.education?.length" class="cv-section" aria-labelledby="cv-education">
      <h2 id="cv-education" class="cv-section-title">Education</h2>
      <div v-for="edu in cv.education" :key="edu.degree + edu.institution" class="cv-item">
        <div class="cv-item-head">
          <h3 class="cv-item-title">
            {{ edu.degree }} <span class="cv-item-org">· {{ edu.institution }}</span>
          </h3>
          <span class="cv-item-period">{{ edu.period }}</span>
        </div>
      </div>
    </section>

    <div v-if="cv.languages?.length || cv.certifications?.length" class="cv-two-col">
      <section v-if="cv.languages?.length" class="cv-section" aria-labelledby="cv-languages">
        <h2 id="cv-languages" class="cv-section-title">Languages</h2>
        <ul class="cv-compact-list">
          <li v-for="lang in cv.languages" :key="lang.name">
            <span>{{ lang.name }}</span>
            <span class="cv-compact-meta">{{ lang.level }}</span>
          </li>
        </ul>
      </section>

      <section v-if="cv.certifications?.length" class="cv-section" aria-labelledby="cv-certifications">
        <h2 id="cv-certifications" class="cv-section-title">Certifications</h2>
        <ul class="cv-compact-list">
          <li v-for="cert in cv.certifications" :key="cert.name + cert.issuer">
            <span>{{ cert.name }} · {{ cert.issuer }}</span>
            <span v-if="cert.year" class="cv-compact-meta">{{ cert.year }}</span>
          </li>
        </ul>
      </section>
    </div>
  </article>
</template>
