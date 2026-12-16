import { z } from "zod";

export const SITE_NAME = "جمعية أبناء الشورانية للتنمية";

/** Per-route head(): app-specific title, description and share tags. */
export function seo(title: string, description: string) {
  const full = `${title} | ${SITE_NAME}`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

/** Shared search schema for table pages: free-text query kept in the URL. */
export const qSearch = z.object({ q: z.string().optional() });
