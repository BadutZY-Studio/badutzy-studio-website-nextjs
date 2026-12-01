import { games, type GameDetail } from "@/data/games";
import { founder, studio } from "@/data/site";
import {
  LAST_UPDATED,
  abs,
  faq,
  founderSameAs,
  ids,
  metaValue,
  organizationSameAs,
  seo,
} from "@/data/seo";

/**
 * Structured data (schema.org JSON-LD) for the home page. One connected @graph describes the
 * studio, its founder, the website, the page, every game and the FAQ, so search engines and AI
 * answer engines can read the facts directly instead of guessing them from the layout.
 *
 * Server component: it renders a plain <script type="application/ld+json"> in the HTML.
 */

const platformList = (game: GameDetail) =>
  (metaValue(game, "Platform") ?? "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

function videoGame(game: GameDetail, position: number) {
  return {
    "@type": "ListItem",
    position,
    item: {
      "@type": "VideoGame",
      "@id": `${abs("/")}#game-${game.id}`,
      name: game.title,
      description: game.summary,
      genre: game.tagline,
      applicationCategory: "Game",
      gamePlatform: platformList(game),
      operatingSystem: platformList(game).join(", "),
      image: game.image ? abs(game.image) : undefined,
      url: game.link ?? abs("/#games"),
      author: { "@id": ids.organization },
      publisher: { "@id": ids.organization },
      creator: { "@id": ids.founder },
      inLanguage: seo.language,
    },
  };
}

export function JsonLd() {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ids.organization,
        name: studio.name,
        alternateName: ["BadutZY", "BadutZY Game Studio"],
        url: abs("/"),
        logo: { "@type": "ImageObject", url: abs(seo.images.logo), width: 1024, height: 1024 },
        image: abs(seo.images.og.url),
        description: seo.description,
        slogan: studio.tagline,
        knowsAbout: ["Indie game development", "Unity", "Godot", "Java", "C#", "GDScript", "Game design"],
        founder: { "@id": ids.founder },
        sameAs: organizationSameAs,
      },
      {
        "@type": "Person",
        "@id": ids.founder,
        name: founder.name,
        jobTitle: founder.role,
        description: founder.bio,
        image: abs("/BadutZY.png"),
        url: founder.links.find((l) => l.key === "website")?.href ?? abs("/#founder"),
        worksFor: { "@id": ids.organization },
        sameAs: founderSameAs,
      },
      {
        "@type": "WebSite",
        "@id": ids.website,
        url: abs("/"),
        name: studio.name,
        description: seo.description,
        inLanguage: seo.language,
        publisher: { "@id": ids.organization },
      },
      {
        "@type": "WebPage",
        "@id": ids.webpage,
        url: abs("/"),
        name: seo.title,
        description: seo.description,
        inLanguage: seo.language,
        isPartOf: { "@id": ids.website },
        about: { "@id": ids.organization },
        primaryImageOfPage: { "@type": "ImageObject", url: abs(seo.images.og.url) },
        dateModified: LAST_UPDATED,
      },
      {
        "@type": "ItemList",
        "@id": ids.games,
        name: `${studio.name} games`,
        numberOfItems: games.length,
        itemListElement: games.map((g, i) => videoGame(g, i + 1)),
      },
      {
        "@type": "FAQPage",
        "@id": ids.faq,
        isPartOf: { "@id": ids.webpage },
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // "<" is escaped so the JSON can never close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }}
    />
  );
}
