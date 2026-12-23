import type { MobileSection } from "../../types";
import { AppLink } from "../../../app";

import { Lines, oneLine } from "../../../app/text";
import { serviceSections } from "../_shared/service-sections";
import { Turntable } from "./client";

// /3d-modeling in iOS 27, a quiet Reality Composer: open space, hairlines, regular type (500 for row titles, 600 for headings).
// The one tool is the hero stage: a glass turntable with a cube you turn with a finger or the arrow keys (CSS 3D, no engine);
// small solids (cube, sphere, pyramid, ring) mark the services and industries; the process is a flow of numbered nodes. Same CMS words.
// Styles: (m)/m/3d-modeling/page.css ("mp-3d-").

/** the top: a glass stage with a cube you can turn (drag or arrow keys), the chip, the title, the text, two buttons */
export const ArHero: MobileSection<"pageHero"> = ({ data, index }) => {
  const H = index === 0 ? "h1" : "h2";
  return (
    <section className="mp-3d-hero">
      <Turntable label={oneLine(data.heading)} />
      <p className="mp-3d-chipline">{data.chip}</p>
      <H className="mp-3d-h">
        <Lines text={data.heading} />
      </H>
      {data.text && <p className="mp-3d-t">{data.text}</p>}
      <div className="mp-3d-btns">
        {data.primaryLabel && data.primaryHref && (
          <AppLink href={data.primaryHref} className="ma-btn ma-btn-fill">
            {data.primaryLabel}
          </AppLink>
        )}
        {data.secondaryLabel && data.secondaryHref && (
          <AppLink href={data.secondaryHref} className="ma-btn">
            {data.secondaryLabel}
          </AppLink>
        )}
      </div>
    </section>
  );
};

// everything below the hero and the guide: the shared sections, with this page's classes
export const { Story: ArStory, Services: ArServices, Process: ArProcess, Tags: ArTags, Industries: ArIndustries, Advantages: ArAdvantages, Faq: ArFaq } = serviceSections("mp-3d", "solid", 33);
