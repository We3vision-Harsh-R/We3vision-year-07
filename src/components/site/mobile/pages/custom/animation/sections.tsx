import type { MobileSection } from "../../types";
import { AppLink, Button, Section } from "../../../app";

import { Lines, lines, oneLine } from "../../../app/text";
import { serviceSections } from "../_shared/service-sections";
import { BallTimeline } from "./timeline";

// /animation in iOS 27, a quiet Final Cut / Clips: open space, hairlines, regular type (500 for row titles, 600 for headings).
// The hero has a record light and a playhead that runs along a clip; the one tool is the bouncing-ball timeline on a glass viewer
// (play, scrub, keyframes); the services and industries carry small clip thumbnails; the process is a track of clips. Same CMS words.
// Styles: (m)/m/animation/page.css ("mp-an-").

/** the top: a record light and the chip, the title, a playhead running along a clip, the text, Play and the second button */
export const AnHero: MobileSection<"pageHero"> = ({ data, index }) => {
  const H = index === 0 ? "h1" : "h2";
  return (
    <section className="mp-an-hero">
      <p className="mp-an-rec">
        <i aria-hidden="true" />
        {data.chip}
      </p>
      <H className="mp-an-h">
        <Lines text={data.heading} />
      </H>
      <span className="mp-an-scrub" aria-hidden="true">
        <i />
      </span>
      {data.text && <p className="mp-an-t">{data.text}</p>}
      <div className="mp-an-btns">
        {data.primaryLabel && data.primaryHref && (
          <AppLink href={data.primaryHref} className="ma-btn ma-btn-fill">
            <span className="mp-an-tri" aria-hidden="true" />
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

/** "Press play, scrub the frames": the bouncing ball on a glass viewer */
export const AnGuide: MobileSection<"guide"> = ({ data, id }) => {
  const tips = lines(data.tips);
  return (
    <Section id={id} chip={data.chip} title={data.heading} intro={data.text}>
      <BallTimeline label={tips[0] ?? oneLine(data.heading)} />
      {tips.length > 0 && (
        <ul className="mp-an-tips">
          {tips.map((t, i) => (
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
export const { Story: AnStory, Services: AnServices, Process: AnProcess, Tags: AnTags, Industries: AnIndustries, Advantages: AnAdvantages, Faq: AnFaq } = serviceSections("mp-an", "th", 41);
