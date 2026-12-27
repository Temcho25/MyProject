import { site } from "@/config/site";
import { tours } from "@/data/tours";
import { getDictionary } from "@/i18n";
import { locales, localeMeta } from "@/i18n/locales";
import { getPosts } from "@/lib/blog";
import { href, paths } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

/** Plain-text summary for AI assistants, built from the same data as the pages. */
export function GET() {
  const en = getDictionary("en");
  const link = (name: string, path: string) => `[${name}](${absoluteUrl(path)})`;
  const lines = [
    `# ${site.name}`,
    "",
    `> ${en.meta.siteDescription}`,
    "",
    `- Group size: ${site.groupSize.min}–${site.groupSize.max} people, with a guide-interpreter`,
    "- Languages: Russian, English, Georgian",
    `- WhatsApp / phone: ${site.contacts.phone}`,
    `- Instagram: ${site.social.instagram}`,
    "- Prices are per person in USD. International flights, insurance and visa fees are not included.",
    "",
    "## Group tours",
    "",
    ...tours.map(
      (t) =>
        `- ${link(t.title.en, href("en", paths.tour(t.slug)))}: ${t.days} days, $${t.priceUsd} per person. Route: ${t.route.map((r) => r.city.en).join(", ")}. Included: ${t.included.en.join("; ")}.`,
    ),
    "",
    "## Private tours",
    "",
    `- ${link(en.custom.title, href("en", paths.custom))}: ${en.custom.seoDescription}`,
    "",
    "## Questions and answers",
    "",
    ...en.faq.items.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    ...locales.flatMap((l) => [
      `## Travel guides (${localeMeta[l].hreflang})`,
      "",
      ...getPosts(l).map((p) => `- ${link(p.h1, href(l, paths.post(p.slug)))}: ${p.excerpt}`),
      "",
    ]),
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
