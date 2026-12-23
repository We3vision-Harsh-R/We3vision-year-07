import type { MobileSection } from "../../types";
import { AppLink, Button, Section } from "../../../app";

import { Lines, lines, oneLine } from "../../../app/text";
import { serviceSections } from "../_shared/service-sections";
import { WireToDesign } from "./toggle";

// /ui-ux-design in iOS 27, a quiet Freeform: open space, hairlines, regular type (500 only for row titles, 600 for headings).
// The hero title sits as a selected object on the canvas (thin outline, four handles); the one tool is the wireframe-to-design switch
// on a glass board. Colour swatches stand in for the frames. Same CMS words as the laptop. Styles: (m)/m/ui-ux-design/page.css ("mp-ux-").

/** the top: a frame label, the title as a selected object, the text, two buttons side by side */
export const UxHero: MobileSection<"pageHero"> = ({ data, index }) => {
  const H = index === 0 ? "h1" : "h2";
  return (
    <section className="mp-ux-hero">
      <p className="mp-ux-frame-l">
        <i aria-hidden="true" />
        {data.chip}
      </p>
      <div className="mp-ux-sel">
        <i aria-hidden="true" /> <i aria-hidden="true" /> <i aria-hidden="true" /> <i aria-hidden="true" />
        <H className="mp-ux-h">
          <Lines text={data.heading} />
        </H>
      </div>
      {data.text && <p className="mp-ux-t">{data.text}</p>}
      <div className="mp-ux-btns">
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

/** "From wireframe to final design": one glass board and one switch */
export const UxGuide: MobileSection<"guide"> = ({ data, id }) => {
  const tips = lines(data.tips);
  return (
    <Section id={id} chip={data.chip} title={data.heading} intro={data.text}>
      <WireToDesign label={tips[0] ?? oneLine(data.heading)} />
      {tips.length > 1 && (
        <ul className="mp-ux-tips">
          {tips.slice(1).map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      )}
      {data.buttonLabel && data.buttonHref && (
        <div className="ma-actions">
          <Button href={data.buttonHref} block>
            {data.buttonLabel}
          </Button>
        </div>
      )}
    </Section>
  );
};

// everything below the hero and the guide: the shared sections, with this page's classes
export const { Story: UxStory, Services: UxServices, Process: UxProcess, Tags: UxTags, Industries: UxIndustries, Advantages: UxAdvantages, Faq: UxFaq } = serviceSections("mp-ux", "sw-dot", 44);
