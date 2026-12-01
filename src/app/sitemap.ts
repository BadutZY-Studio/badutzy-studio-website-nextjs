import type { MetadataRoute } from "next";
import { LAST_UPDATED, abs } from "@/data/seo";

/** Served at /sitemap.xml. Add a new entry here whenever the site gets another real page. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: abs("/"),
      lastModified: new Date(LAST_UPDATED),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
