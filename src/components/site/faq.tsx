import "./faq.css";
import { faq } from "@/data/seo";
import { studio } from "@/data/site";
import { Reveal } from "./primitives";

/**
 * Visible FAQ. The same questions and answers are published as FAQPage JSON-LD (see json-ld.tsx),
 * which only counts when the text is also on the page. Short, self-contained answers that name the
 * studio are what search snippets, AI Overviews and answer engines quote.
 *
 * Plain <details> elements: no JavaScript, keyboard accessible, and the answers are always in the HTML.
 */
export function Faq() {
  return (
    <section id="faq" className="section section--paper-2 faq" aria-labelledby="faq-title">
      <div className="container">
        <Reveal as="header" className="faq__head">
          <h2 id="faq-title">Questions about {studio.name}</h2>
          <p>Quick answers about the studio, its games, and how everything is made.</p>
        </Reveal>

        <Reveal as="ul" group className="faq__list">
          {faq.map((item, i) => (
            <li key={item.question}>
              <details className="qa" open={i === 0}>
                <summary className="qa__q">
                  <h3>{item.question}</h3>
                  <span className="qa__icon" aria-hidden="true" />
                </summary>
                <p className="qa__a">{item.answer}</p>
              </details>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
