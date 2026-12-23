import type { SiteSettings } from "@/lib/cms/settings";
import type { SectionData } from "@/lib/cms/sections";
import { HeroBadges } from "../hero-badges";
import { ButtonLink } from "../ui";

// The first screen of the Metaverse page: type only, no graphics. The first word of the heading stands huge in the middle, lit, with its reflection
// under it; the rest of the heading, the text and the buttons follow, then the four realities. No script: styles/hero-metaverse.css (prefix mvh-).
const REALITIES = ["Augmented Reality", "Virtual Reality", "Extended Reality", "Mixed Reality"];

export function MetaverseHero({ data, site }: { data: SectionData<"pageHero">; site: SiteSettings }) {
  const [first, ...rest] = data.heading.split(/\s+/);
  return (
    <section id="top" className="phz-hero mvh-root">
      <HeroBadges badges={site.badges} />
      <div className="mvh-wrap">
        <h1 className="mvh-h1">
          <span className="mvh-big">{first}</span> <span className="mvh-sub">{rest.join(" ")}</span>
        </h1>
        <p className="mvh-p">{data.text}</p>
        <div className="mvh-cta">
          <ButtonLink href={data.primaryHref}>{data.primaryLabel}</ButtonLink>
          <ButtonLink href={data.secondaryHref} variant="ghost">
            {data.secondaryLabel}
          </ButtonLink>
        </div>
        <ul className="mvh-row">
          {REALITIES.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
