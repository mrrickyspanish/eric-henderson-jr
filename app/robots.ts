import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/athlete";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/newsroom"] }, sitemap: `${SITE_URL}/sitemap.xml` };
}
