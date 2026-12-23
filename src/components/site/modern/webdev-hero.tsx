import "@/styles/hero-web.css";
import type { CSSProperties } from "react";
import type { SectionProps } from "../sections/shared";
import { ServiceHero } from "./service-hero";

// First screen of the Web Development page: the words on the left, and on the right a browser window in which a website builds itself block by block
// (menu bar, hero, three cards, footer), then a selection outline walks over the blocks and names them. Pure CSS (no script), drawn in the theme
// colours (see .wdh-* at the end of globals.css). With "reduce motion" the finished page just stands there.
type Props = SectionProps<"pageHero">;

const at = (i: number) => ({ "--i": i }) as CSSProperties;

export function WebdevHero({ data, site }: Pick<Props, "data" | "site">) {
  return (
    <ServiceHero page="webdev" data={data} site={site}>
      <div className="wdh-win" aria-hidden>
        <div className="wdh-bar">
          <i />
          <i />
          <i />
          <span className="wdh-url" />
        </div>
        <div className="wdh-page">
          <div className="wdh-blk wdh-nav" data-tag="Menu" style={at(0)}>
            <span className="wdh-logo" />
            <span className="wdh-ln" />
            <span className="wdh-ln" />
            <span className="wdh-ln" />
            <span className="wdh-pill" />
          </div>
          <div className="wdh-blk wdh-top" data-tag="Hero" style={at(1)}>
            <div className="wdh-top-t">
              <span className="wdh-h" />
              <span className="wdh-h wdh-h2" />
              <span className="wdh-ln wdh-l3" />
              <span className="wdh-pill wdh-pill-b" />
            </div>
            <span className="wdh-img" />
          </div>
          <div className="wdh-cards">
            <div className="wdh-blk wdh-card" data-tag="Cards" style={at(2)}>
              <span className="wdh-ic" />
              <span className="wdh-ln" />
              <span className="wdh-ln wdh-l2" />
            </div>
            <div className="wdh-blk wdh-card" style={at(3)}>
              <span className="wdh-ic" />
              <span className="wdh-ln" />
              <span className="wdh-ln wdh-l2" />
            </div>
            <div className="wdh-blk wdh-card" style={at(4)}>
              <span className="wdh-ic" />
              <span className="wdh-ln" />
              <span className="wdh-ln wdh-l2" />
            </div>
          </div>
          <div className="wdh-blk wdh-foot" data-tag="Footer" style={at(5)}>
            <span className="wdh-ln" />
            <span className="wdh-ln" />
            <span className="wdh-ln" />
          </div>
        </div>
      </div>
    </ServiceHero>
  );
}
