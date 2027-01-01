import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Change a date only when the content of that page changes.
const ROUTES = [
  { path: "", lastModified: "2027-01-02", changeFrequency: "monthly", priority: 1 },
  { path: "/playground", lastModified: "2027-01-02", changeFrequency: "monthly", priority: 0.9 },
  { path: "/hardware", lastModified: "2027-01-02", changeFrequency: "monthly", priority: 0.8 },
  { path: "/how-it-works", lastModified: "2027-01-02", changeFrequency: "monthly", priority: 0.8 },
  { path: "/api-docs", lastModified: "2027-01-02", changeFrequency: "yearly", priority: 0.4 },
  { path: "/privacy", lastModified: "2027-01-02", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", lastModified: "2027-01-02", changeFrequency: "yearly", priority: 0.3 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map(({ path, ...route }) => ({ url: `${SITE_URL}${path}`, ...route }));
}
