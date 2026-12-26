import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/athlete";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, changeFrequency: "weekly", priority: 1 }];
}
