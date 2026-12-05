<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { RouterLink } from "vue-router";
import docs from "virtual:knowledge";
import { MiniSearchProvider } from "../lib/search.ts";

const provider = new MiniSearchProvider(docs);
const query = ref("");
const inputRef = ref<HTMLInputElement | null>(null);

const trimmedQuery = computed(() => query.value.trim());
const results = computed(() => provider.search(query.value));
const resultsLabel = computed(() =>
  trimmedQuery.value
    ? `${results.value.length} of ${docs.length} matching "${trimmedQuery.value}"`
    : `${docs.length} documents · curated order`,
);

function clearSearch() {
  query.value = "";
  inputRef.value?.focus();
}

function onKbdClick() {
  if (trimmedQuery.value) {
    clearSearch();
  } else {
    inputRef.value?.focus();
  }
}

function onKeyDown(event: KeyboardEvent) {
  const input = inputRef.value;
  if (!input) return;

  const active = document.activeElement;
  const isTypingElsewhere =
    active !== input &&
    (active instanceof HTMLInputElement ||
      active instanceof HTMLTextAreaElement ||
      (active instanceof HTMLElement && active.isContentEditable));

  if (event.key === "/" && active !== input && !isTypingElsewhere) {
    event.preventDefault();
    input.focus();
  } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    input.focus();
    input.select();
  } else if (event.key === "Escape" && (active === input || query.value)) {
    query.value = "";
    input.blur();
  }
}

onMounted(() => {
  document.addEventListener("keydown", onKeyDown);
});

onUnmounted(() => {
  document.removeEventListener("keydown", onKeyDown);
});
</script>

<template>
  <div class="knowledge-shell">
    <header class="knowledge-head">
      <h1>Knowledge</h1>
      <p>
        Curated engineering standards, reusable skills, and operational playbooks synced from
        <code>dev_stack</code>.
      </p>
    </header>

    <div class="search-box">
      <input
        id="knowledge-search"
        ref="inputRef"
        v-model="query"
        class="search-input"
        type="search"
        placeholder="Search standards, practices, skills..."
        aria-label="Search knowledge documents"
        autocomplete="off"
      />
      <button
        type="button"
        class="search-kbd"
        title="Press / to focus, Esc to clear"
        @click="onKbdClick"
      >
        {{ trimmedQuery ? "Esc" : "/" }}
      </button>
    </div>

    <div class="results-meta">
      <span>{{ resultsLabel }}</span>
      <span>Press / to search · Esc to clear</span>
    </div>

    <ul v-if="results.length > 0" class="doc-list">
      <li v-for="doc in results" :key="doc.slug" class="doc-row">
        <RouterLink class="doc-link" :to="`/knowledge/${doc.slug}`">
          <div class="doc-link-top">
            <div class="doc-title-group">
              <span class="doc-title">{{ doc.title }}</span>
              <span class="badge" :class="`badge--${doc.category}`">{{ doc.category }}</span>
            </div>
            <span class="doc-slug">{{ doc.slug }}</span>
          </div>
          <p class="doc-summary">{{ doc.summary }}</p>
        </RouterLink>
      </li>
    </ul>

    <div
      class="empty-state"
      :class="{ 'is-visible': results.length === 0 }"
      role="status"
      aria-live="polite"
    >
      <p>No documents match "{{ trimmedQuery }}".</p>
      <button type="button" class="btn btn-secondary" @click="clearSearch">
        Clear search (Esc)
      </button>
    </div>
  </div>
</template>
