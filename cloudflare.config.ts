import type { CloudflareConfig } from "cf/config";

export default {
  worker: {
    "name": "07-freight-scroll-story",
    "compatibilityDate": "2026-12-03",
    "observability": {
      "enabled": true
    },
    "assets": {
      "notFoundHandling": "single-page-application"
    }
  }
} satisfies CloudflareConfig;
