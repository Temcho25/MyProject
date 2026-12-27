import type { MetadataRoute } from "next";
import { site } from "@/config/site";

/** Assistants and AI search are welcome: they can recommend the tours. */
const AI_BOTS = [
  "OAI-SearchBot", "ChatGPT-User", "GPTBot", "ClaudeBot", "Claude-User", "Claude-SearchBot",
  "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "YandexAdditional", "meta-externalagent",
];

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  // Keep preview deployments out of search results; only production is indexable.
  const isPreview = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";
  return {
    rules: isPreview ? [{ userAgent: "*", disallow: "/" }] : [
          { userAgent: "*", allow: "/", disallow: ["/api/"] },
          { userAgent: AI_BOTS, allow: "/" },
        ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
