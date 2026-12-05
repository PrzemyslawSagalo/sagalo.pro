<script setup lang="ts">
import { RouterLink } from "vue-router";
</script>

<template>
  <section class="not-found" aria-labelledby="not-found-title">
    <span class="eyebrow">404</span>
    <h1 id="not-found-title">Page not found</h1>
    <p>The requested route does not exist or has been moved.</p>
    <div class="btn-row">
      <RouterLink class="btn btn-primary" to="/">Back to Home</RouterLink>
      <RouterLink class="btn btn-secondary" to="/knowledge">Browse Knowledge</RouterLink>
    </div>
  </section>
</template>
