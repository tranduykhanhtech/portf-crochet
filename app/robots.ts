import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/ctrl-portf", "/api/"],
    },
    sitemap: "https://crochet.portf.io.vn/sitemap.xml",
  };
}
