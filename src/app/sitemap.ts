import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { publicPages } from "@/lib/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map((path) => ({ url: `${site.url}${path === "/" ? "" : path}` }));
}
