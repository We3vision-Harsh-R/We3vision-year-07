import type { SiteSettings } from "@/lib/cms/settings";
import type { SectionData } from "@/lib/cms/sections";
import { HeroBadges } from "../hero-badges";
import { ButtonLink } from "../ui";

// The first screen of the Metaverse page: type only, no graphics. The heading and the buttons on top, under them the four realities as four very
// large lines. The line under the pointer (XR until then) turns heavy and shows its sentence. No script: styles/hero-metaverse.css (prefix mvh-).
const MODES = [
  { code: "AR", name: "Augmented Reality", text: "Digital layers on top of the real world: product previews, interactive guides and try-ons on a phone or tablet." },
  { code: "VR", name: "Virtual Reality", text: "Fully immersive virtual worlds, showrooms and training that people step into with a headset." },
  { code: "XR", name: "Extended Reality", text: "The umbrella for AR, VR and MR: solutions planned across devices and platforms, with one clear roadmap." },
  { code: "MR", name: "Mixed Reality", text: "Virtual objects that sit in the real space around you and respond to it: demos, visualisation and teamwork." },
];

export function MetaverseHero({ data, site }: { data: SectionData<"pageHero">; site: SiteSettings }) {
  return (
    <section id="top" className="phz-hero mvh-root">
      <HeroBadges badges={site.badges} />
      <div className="mvh-wrap">
        <div className="mvh-head">
          <h1 className="phz-h1 mvh-h1">{data.heading}</h1>
          <div>
            <p className="mvh-p">{data.text}</p>
            <div className="mvh-cta">
              <ButtonLink href={data.primaryHref}>{data.primaryLabel}</ButtonLink>
              <ButtonLink href={data.secondaryHref} variant="ghost">
                {data.secondaryLabel}
              </ButtonLink>
            </div>
          </div>
        </div>

        <ul className="mvh-list">
          {MODES.map((m) => (
            <li key={m.code} tabIndex={0} data-default={m.code === "XR" || undefined}>
              <span className="mvh-code" aria-hidden>
                {m.code}
              </span>
              <span className="mvh-name">{m.name}</span>
              <p className="mvh-note">{m.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
