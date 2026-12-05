import type { RouteRecordRaw } from "vue-router";

export const routes: RouteRecordRaw[] = [
  {
    path: "/",
    component: () => import("./pages/Home.vue"),
    meta: {
      title: "Przemek Sagalo — sagalo.pro",
      description:
        "Systems & AI Engineering. Pragmatic architecture, production automation, and reliable delivery.",
      centered: true,
    },
  },
  {
    path: "/cv",
    component: () => import("./pages/Cv.vue"),
    meta: {
      title: "CV — Przemek Sagalo · sagalo.pro",
      description: "Curriculum vitae of Przemek Sagalo, Systems & AI Engineer.",
    },
  },
  {
    path: "/knowledge",
    component: () => import("./pages/KnowledgeIndex.vue"),
    meta: {
      title: "Knowledge — Przemek Sagalo · sagalo.pro",
      description: "Engineering standards, skills, and agentic delivery playbooks.",
    },
  },
  {
    path: "/knowledge/:slug+",
    component: () => import("./pages/KnowledgeDoc.vue"),
    meta: {
      title: "Knowledge — Przemek Sagalo · sagalo.pro",
      description: "Engineering standards, skills, and agentic delivery playbooks.",
    },
  },
  {
    path: "/case-studies",
    component: () => import("./pages/CaseStudies.vue"),
    meta: {
      title: "Case Studies — Przemek Sagalo · sagalo.pro",
      description:
        "Focused write-ups covering architecture standardization, agentic engineering workflows, and zero-ops edge delivery.",
    },
  },
  {
    path: "/404",
    name: "not-found",
    component: () => import("./pages/NotFound.vue"),
    meta: {
      title: "404 — Page Not Found · sagalo.pro",
      description: "The requested page could not be found.",
      centered: true,
    },
  },
  {
    path: "/:pathMatch(.*)*",
    component: () => import("./pages/NotFound.vue"),
    meta: {
      title: "404 — Page Not Found · sagalo.pro",
      description: "The requested page could not be found.",
      centered: true,
    },
  },
];
