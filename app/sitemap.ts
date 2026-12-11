import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/** Public editorial pages only; member profiles and account utilities stay private. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about", "/contact", "/success-stories", "/register", "/privacy", "/terms"]
    .map((path) => ({ url: new URL(path, SITE_URL).href }));
}
