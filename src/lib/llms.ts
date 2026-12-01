import { games, statusLabel } from "@/data/games";
import { LAST_UPDATED, abs, faq, metaValue, seo } from "@/data/seo";
import { about, founder, orgLinks, pipeline, stack, studio, vision } from "@/data/site";

/**
 * Builds the plain-text files that AI systems read (https://llmstxt.org):
 *  - /llms.txt       a short, structured map of the site
 *  - /llms-full.txt  the same facts in full, so an assistant can answer without crawling the page
 * Both are generated from the same data files as the website, so they never go out of date.
 */

const bullet = (text: string) => `- ${text}`;
const role = founder.role.toLowerCase().replace(" & ", " and ");

export function buildLlmsTxt() {
  const lines = [
    `# ${studio.name}`,
    "",
    `> ${seo.description}`,
    "",
    `${studio.name} is run by ${founder.name}, the ${role}. ${studio.tagline}`,
    "",
    "## Main page",
    "",
    bullet(`[${studio.name} home page](${abs("/")}): studio overview, games, process, tech stack, FAQ, and founder`),
    bullet(`[Games](${abs("/#games")}): the current game catalogue`),
    bullet(`[Frequently asked questions](${abs("/#faq")}): short answers about the studio`),
    "",
    "## Games",
    "",
    ...games.map((g) =>
      bullet(
        `[${g.title}](${g.link ?? abs("/#games")}): ${g.tagline}. ${g.blurb} ${statusLabel[g.status]}, ${metaValue(g, "Engine")}, ${metaValue(g, "Platform")}.`,
      ),
    ),
    "",
    "## Official links",
    "",
    ...orgLinks.map((l) => bullet(`[${l.label}](${l.href}): studio ${l.label}`)),
    ...founder.links.map((l) => bullet(`[${l.label}](${l.href}): founder ${l.label} (${l.hint})`)),
    "",
    "## Optional",
    "",
    bullet(`[Full content for AI assistants](${abs("/llms-full.txt")}): everything above in detail`),
    bullet(`[Sitemap](${abs("/sitemap.xml")})`),
    "",
  ];
  return lines.join("\n");
}

export function buildLlmsFullTxt() {
  const lines = [
    `# ${studio.name}`,
    "",
    `> ${seo.description}`,
    "",
    `Last updated: ${LAST_UPDATED}`,
    `Canonical URL: ${abs("/")}`,
    "",
    "## About",
    "",
    studio.intro,
    "",
    about.description,
    "",
    ...about.points.flatMap((p) => [`### ${p.title}`, "", p.body, ""]),
    "## Vision and mission",
    "",
    vision.lead,
    "",
    ...vision.items.flatMap((i) => [`### ${i.label}`, "", i.body, ""]),
    "## Games",
    "",
    ...games.flatMap((g) => [
      `### ${g.title}`,
      "",
      `- Genre: ${g.tagline}`,
      `- Status: ${statusLabel[g.status]}`,
      ...g.meta.map((m) => `- ${m.label}: ${m.value}`),
      ...(g.link ? [`- Link: ${g.link}`] : []),
      "",
      g.summary,
      "",
    ]),
    "## Development process",
    "",
    pipeline.description,
    "",
    ...pipeline.stages.map((s, i) => `${i + 1}. ${s.name}: ${s.body}`),
    "",
    "## Tech stack",
    "",
    stack.description,
    "",
    ...stack.groups.flatMap((g) => [
      `### ${g.title}`,
      "",
      g.subtitle,
      "",
      ...g.tools.map((t) => bullet(`${t.name} (${t.category}): ${t.body}`)),
      "",
    ]),
    "## Founder",
    "",
    `${founder.name}, ${founder.role}. ${founder.description} ${founder.bio}`,
    "",
    ...founder.links.map((l) => bullet(`${l.label}: ${l.href}`)),
    "",
    "## Studio links",
    "",
    ...orgLinks.map((l) => bullet(`${l.label}: ${l.href}`)),
    "",
    "## Frequently asked questions",
    "",
    ...faq.flatMap((f) => [`### ${f.question}`, "", f.answer, ""]),
  ];
  return lines.join("\n");
}

export const textHeaders = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "public, max-age=3600, s-maxage=86400",
};
