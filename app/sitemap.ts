import type { MetadataRoute } from "next";
import { pages, siteUrl } from "../lib/seo";
export const dynamic = "force-static";
export default function sitemap():MetadataRoute.Sitemap{
  return [{url:siteUrl+"/"},...pages.map(page=>({url:siteUrl+"/"+page.slug+"/"}))];
}
