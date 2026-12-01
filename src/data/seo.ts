import { games, statusLabel, type GameDetail } from "@/data/games";
import { founder, orgLinks, pipeline, stack, studio } from "@/data/site";

/**
 * Single source of truth for everything search engines (SEO), AI answer engines (GEO) and AI
 * Overviews (AIO) read from this site: metadata, JSON-LD, the visible FAQ, sitemap, robots and
 * llms.txt. Game and studio facts are pulled from `games.ts` and `site.ts`, so they never drift.
 *
 * When the studio gets its own domain, set NEXT_PUBLIC_SITE_URL (for example in Vercel) and every
 * canonical URL, sitemap entry and structured-data id updates automatically.
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://badutzy-studio.vercel.app").replace(
  /\/$/,
  "",
);

/** Bump this when the page content changes in a meaningful way (used by sitemap and llms files). */
export const LAST_UPDATED = "2026-12-01";

export const seo = {
  name: studio.name,
  /** Title for the home page. Other pages get "%s | BadutZY Studio" through the template. */
  title: "BadutZY Studio - Solo Indie Game Development Studio",
  titleTemplate: "%s | BadutZY Studio",
  /** 150 to 160 characters, answers "what is this site" in one sentence. */
  description:
    "BadutZY Studio is a solo indie game development studio. Concept, design, programming, art direction, and release are handled by one developer, BadutZY.",
  shortDescription: "Solo indie game development studio by BadutZY.",
  keywords: [
    "BadutZY Studio",
    "BadutZY",
    "solo indie game studio",
    "indie game developer",
    "solo game developer",
    "game development studio",
    "TrashCollector",
    "TwinParkour",
    "Super Pixel Bros",
    "Unity games",
    "Godot games",
    "Java game",
    "Windows games",
    "indie games",
  ],
  locale: "en_US",
  language: "en",
  themeColor: "#0d0720",
  backgroundColor: "#0d0720",
  twitterHandle: "@BadutZYY_",
  images: {
    /** 1200 x 630, used for Open Graph and Twitter large cards. */
    og: { url: "/og-image.png", width: 1200, height: 630, alt: "BadutZY Studio - solo indie game development studio" },
    /** 1080 x 1080, kept as a second Open Graph image for platforms that prefer a square crop. */
    square: { url: "/badutzy-square.png", width: 1080, height: 1080, alt: "BadutZY Studio emblem" },
    /** Large enough for the Organization logo rich result (minimum 112 x 112). */
    logo: "/badutzy-studio.png",
  },
} as const;

/** Turns "/path" into an absolute URL on this site. Absolute URLs pass through unchanged. */
export function abs(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Stable JSON-LD node ids, so the entities in the graph can reference each other. */
export const ids = {
  organization: `${SITE_URL}/#organization`,
  founder: `${SITE_URL}/#founder`,
  website: `${SITE_URL}/#website`,
  webpage: `${SITE_URL}/#webpage`,
  games: `${SITE_URL}/#games`,
  faq: `${SITE_URL}/#faq`,
} as const;

/** Reads one value out of a game's `meta` list, for example metaValue(game, "Engine"). */
export function metaValue(game: GameDetail, label: string) {
  return game.meta.find((m) => m.label.toLowerCase() === label.toLowerCase())?.value;
}

/** Official profiles that describe the studio and the founder. Used for `sameAs`. */
export const organizationSameAs = orgLinks.filter((l) => l.key !== "website").map((l) => l.href);
export const founderSameAs = founder.links.map((l) => l.href);

/* ------------------------------------------------------------------------------------------ */
/* FAQ: shown on the page (components/site/faq.tsx) and exposed as FAQPage JSON-LD.            */
/* Answers are short, self-contained and name the studio, so an AI can quote one on its own.  */
/* ------------------------------------------------------------------------------------------ */

const listNames = (items: string[]) =>
  items.length <= 1
    ? (items[0] ?? "")
    : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const role = founder.role.toLowerCase().replace(" & ", " and ");

const gameSummary = (g: GameDetail) =>
  `${g.title} (${g.tagline}, built with ${metaValue(g, "Engine")}, ${statusLabel[g.status].toLowerCase()})`;

const playable = games.filter((g) => g.link);
const toolNames = stack.groups.map((g) => g.title.replace(" Toolchain", ""));

export type FaqItem = { question: string; answer: string };

export const faq: FaqItem[] = [
  {
    question: "What is BadutZY Studio?",
    answer: `${studio.name} is a solo indie game development studio, a one-person operation where concept, design, programming, art direction, and release are all handled by a single developer, ${founder.name}. The studio focuses on games that are simple in scope but carefully executed.`,
  },
  {
    question: "Who founded BadutZY Studio?",
    answer: `${studio.name} was founded and is run by ${founder.name}, the studio's ${role}. ${founder.name} ${lowerFirst(founder.bio).replace(". Also ", ", and also ")}`,
  },
  {
    question: "What games has BadutZY Studio made?",
    answer: `BadutZY Studio currently lists ${games.length} games: ${listNames(games.map(gameSummary))}.`,
  },
  {
    question: "Which game engines and tools does BadutZY Studio use?",
    answer: `BadutZY Studio works with ${listNames(toolNames)} toolchains: Unity with C# for Unity titles, a custom Java engine built with Gradle for Java titles, and Godot with GDScript for Godot titles.`,
  },
  {
    question: "Which platforms do BadutZY Studio games run on?",
    answer: `Every build targets Windows 10/11. ${games
      .map((g) => ({
        title: g.title,
        extra: (metaValue(g, "Platform") ?? "")
          .split(",")
          .map((p) => p.trim())
          .filter((p) => p && !p.startsWith("Windows")),
      }))
      .filter((g) => g.extra.length)
      .map((g) => `${g.title} also runs on ${listNames(g.extra)}.`)
      .join(" ")}`.trim(),
  },
  {
    question: "Where can I play BadutZY Studio games?",
    answer: playable.length
      ? `Games with a public page right now: ${listNames(playable.map((g) => `${g.title} at ${g.link}`))}. More titles will be linked here as they reach a showable stage.`
      : "Playable links will be added here as each game reaches a showable stage.",
  },
  {
    question: "How does BadutZY Studio make a game?",
    answer: `Every project follows a ${pipeline.stages.length}-stage solo pipeline: ${listNames(
      pipeline.stages.map((s) => s.name.toLowerCase()),
    )}. All stages are handled by one developer, with no traditional team pipeline.`,
  },
  {
    question: "How can I contact BadutZY Studio?",
    answer: `Use the official channels listed on this site. The studio is on GitHub at ${orgLinks.find((l) => l.key === "github")?.href}, and the founder can be found on ${listNames(
      founder.links.map((l) => l.label),
    )}.`,
  },
];
