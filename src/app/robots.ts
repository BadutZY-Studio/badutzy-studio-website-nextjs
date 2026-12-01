import type { MetadataRoute } from "next";
import { SITE_URL, abs } from "@/data/seo";

/**
 * Served at /robots.txt. Search crawlers and AI crawlers are all welcome: being readable by
 * ChatGPT, Claude, Perplexity, Gemini and Copilot is what lets them cite the studio (GEO / AIO).
 * To opt out of AI model training only, move the training agents (GPTBot, Google-Extended,
 * Applebot-Extended, CCBot) into a `disallow: "/"` rule.
 */
const aiCrawlers = [
  // OpenAI
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  // Anthropic
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  // Perplexity
  "PerplexityBot",
  "Perplexity-User",
  // Google Gemini and AI Overviews (training control) and Apple
  "Google-Extended",
  "Applebot-Extended",
  // Microsoft, Amazon, Meta, DuckDuckGo, Common Crawl
  "Bingbot",
  "Amazonbot",
  "Meta-ExternalAgent",
  "DuckAssistBot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      ...aiCrawlers.map((userAgent) => ({ userAgent, allow: "/" })),
    ],
    sitemap: abs("/sitemap.xml"),
    host: SITE_URL,
  };
}
