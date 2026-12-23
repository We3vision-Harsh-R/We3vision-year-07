import "@/styles/hero-web.css";
import "@/styles/hero-modeling.css";
import type { SectionProps } from "../sections/shared";
import { ServiceHero } from "./service-hero";

// First screen of the 3D Modeling page: the words on the left (same layout as the Web Development screen, .wdh-*), and on the right a sphere that starts as a
// wireframe, fills with light and then changes its material: matte, glossy, metal, while a light circles it and its highlight moves. A tag names the
// state. Pure CSS (no script), theme colours (see .mdl-* at the end of globals.css). With "reduce motion" the glossy sphere stands still.
type Props = SectionProps<"pageHero">;

const TAGS = ["Wireframe", "Matte", "Glossy", "Metal"];

export function ModelingHero({ data, site }: Pick<Props, "data" | "site">) {
  return (
    <ServiceHero page="3d-modeling" data={data} site={site}>
      <div className="mdl" aria-hidden>
        <div className="mdl-tags">
          {TAGS.map((t, i) => (
            <span key={t} className={`mdl-tag mdl-tag${i}`}>
              {t}
            </span>
          ))}
        </div>
        <div className="mdl-panel">
          <span className="mdl-floor" />
          <div className="mdl-sphere">
            <span className="mdl-m mdl-matte" />
            <span className="mdl-m mdl-gloss" />
            <span className="mdl-m mdl-metal" />
            <div className="mdl-lt">
              <span className="mdl-glow" />
              <span className="mdl-spec" />
            </div>
            <svg className="mdl-wire" viewBox="0 0 250 250" fill="none">
              <circle cx="125" cy="125" r="124" />
              <ellipse cx="125" cy="125" rx="124" ry="30" />
              <ellipse cx="125" cy="63" rx="107" ry="26" />
              <ellipse cx="125" cy="187" rx="107" ry="26" />
              <ellipse cx="125" cy="18" rx="62" ry="15" />
              <ellipse cx="125" cy="232" rx="62" ry="15" />
              <ellipse cx="125" cy="125" rx="107" ry="124" />
              <ellipse cx="125" cy="125" rx="62" ry="124" />
              <path d="M125 1v248" />
            </svg>
          </div>
        </div>
      </div>
    </ServiceHero>
  );
}
