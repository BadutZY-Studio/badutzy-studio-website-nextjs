import { Hero } from "@/components/site/hero";
import { Marquee } from "@/components/site/marquee";
import { About } from "@/components/site/about";
import { VisionMission } from "@/components/site/vision";
import { Games } from "@/components/site/games";
import { Process } from "@/components/site/process";
import { TechStack } from "@/components/site/stack";
import { Faq } from "@/components/site/faq";
import { Founder } from "@/components/site/founder";
import { SiteFooter } from "@/components/site/footer";
import { JsonLd } from "@/components/site/json-ld";

export default function Page() {
  return (
    <>
      <JsonLd />
      <main>
        <Hero />
        {/* Everything after the hero scrolls over it, because the hero is sticky. */}
        <div className="stage-wrap">
          <Marquee />
          <About />
          <VisionMission />
          <Games />
          <Process />
          <TechStack />
          <Faq />
          <Founder />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
