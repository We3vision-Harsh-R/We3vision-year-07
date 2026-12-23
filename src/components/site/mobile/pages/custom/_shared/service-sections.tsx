import type { CSSProperties } from "react";
import type { MobileSection } from "../../types";
import { AppLink, Button, Points, Section } from "../../../app";
import { IcChevron } from "../../../app/icons";
import { Lines, Rich, lines, oneLine, paragraphs } from "../../../app/text";

// The sections the phone versions of the 3D Modeling, UI/UX Design and Animation pages share: same markup, each page with its own class prefix
// (p, styles in its page.css), its own small mark before a row (mark) and its own stagger colour step (hue). Heroes and guides stay per page.
export function serviceSections(p: string, mark: string, hue: number) {
  const rv = (i: number, step = 60) => ({ "--rv-d": `${i * step}ms`, "--o": i * hue }) as CSSProperties;

  /** the story: plain open text */
  const Story: MobileSection<"story"> = ({ data, id }) => (
    <section id={id} className="ma-sec">
      <div className={`${p}-story`}>
        {paragraphs(data.body).map((p, i) => (
          <p key={i}>
            <Rich text={p} />
          </p>
        ))}
      </div>
    </section>
  );

  /** The services = an open list: a small solid, the name, one line, open for the details; "More from We3vision" = quiet links */
  const Services: MobileSection<"services"> = ({ data, id }) => {
    const related = id === "related-services";
    return (
      <Section id={id} chip={data.chip} title={data.heading} intro={data.intro}>
        {related ? (
          <ul className={`${p}-links`}>
            {data.cards.map((c, i) => (
              <li key={i} className="ma-rvx" style={rv(i, 50)}>
                <AppLink href={c.href || "#contact"}>
                  <span>
                    <b>
                      <Lines text={c.title} />
                    </b>
                    <small>{c.description}</small>
                  </span>
                  <IcChevron />
                </AppLink>
              </li>
            ))}
          </ul>
        ) : (
          <ul className={`${p}-list`} data-exclusive>
            {data.cards.map((c, i) => {
              const problems = lines(c.problems);
              const outcomes = lines(c.outcomes);
              return (
                <li key={i} className="ma-rvx" style={rv(i, 50)}>
                  <details>
                    <summary>
                      <span className={`${p}-${mark}`} aria-hidden="true" />
                      <span className={`${p}-row`}>
                        <b>
                          <Lines text={c.title} />
                        </b>
                        <small>{c.description}</small>
                      </span>
                      <i className={`${p}-pm`} aria-hidden="true" />
                    </summary>
                    <div className={`${p}-more`}>
                      {c.fit && (
                        <>
                          <p className={`${p}-lab`}>Right for you when</p>
                          <p>{c.fit}</p>
                        </>
                      )}
                      {problems.length > 0 && (
                        <>
                          <p className={`${p}-lab`}>Problems it solves</p>
                          <Points items={problems} />
                        </>
                      )}
                      {outcomes.length > 0 && (
                        <>
                          <p className={`${p}-lab`}>What you get</p>
                          <Points items={outcomes} />
                        </>
                      )}
                      {c.href && (
                        <div className="ma-actions">
                          <Button href={c.href} variant="tinted" block>
                            Learn more
                          </Button>
                        </div>
                      )}
                    </div>
                  </details>
                </li>
              );
            })}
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

  /** the process as a flow: a small node and a connector line between steps */
  const Process: MobileSection<"process"> = ({ data, id }) => (
    <Section id={id} chip={data.chip} title={data.heading} intro={data.intro}>
      <ol className={`${p}-flow`}>
        {data.items.map((x, i) => (
          <li key={i} className="ma-rvx" style={rv(i)}>
            <span className={`${p}-node`} aria-hidden="true">
              {i + 1}
            </span>
            <div>
              <h3>{oneLine(x.title)}</h3>
              <p>{x.text}</p>
              {lines(x.points).length > 0 && <p className={`${p}-pts`}>{lines(x.points).join("  ·  ")}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );

  /** the tool stack as one line of text */
  const Tags: MobileSection<"tags"> = ({ data, id }) => (
    <Section id={id} chip={data.chip} title={data.heading} intro={data.intro}>
      <p className={`${p}-stack`}>
        {lines(data.items).map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </p>
    </Section>
  );

  /** the industries as an open list, each with a small solid */
  const Industries: MobileSection<"industries"> = ({ data, id }) => (
    <Section id={id} chip={data.chip} title={data.heading} intro={data.intro}>
      <ul className={`${p}-ind`}>
        {data.items.map((x, i) => (
          <li key={i} className="ma-rvx" style={rv(i, 50)}>
            <span className={`${p}-${mark}`} aria-hidden="true" />
            <div>
              <b>{x.name}</b>
              <p>{x.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );

  /** the advantages: a short title and one line, open on the page */
  const Advantages: MobileSection<"advantages"> = ({ data, id }) => (
    <Section id={id} chip={data.chip} title={data.heading} intro={data.intro}>
      <div className={`${p}-why`}>
        {data.items.map((x, i) => (
          <section key={i} className="ma-rvx" style={rv(i, 50)}>
            <h3>{x.title}</h3>
            <p>{x.description}</p>
          </section>
        ))}
      </div>
    </Section>
  );

  /** FAQ: an open list; a regular question, a + that turns into −, the answer under it */
  const Faq: MobileSection<"faq"> = ({ data, id }) => (
    <Section id={id} chip={data.chip} title={data.heading} intro={data.intro}>
      <ul className={`${p}-qa`} data-exclusive>
        {data.items.map((x, i) => (
          <li key={i}>
            <details>
              <summary>
                <span>{x.question}</span>
                <i className={`${p}-pm`} aria-hidden="true" />
              </summary>
              <p>{x.answer}</p>
            </details>
          </li>
        ))}
      </ul>
    </Section>
  );

  return { Story, Services, Process, Tags, Industries, Advantages, Faq };
}
