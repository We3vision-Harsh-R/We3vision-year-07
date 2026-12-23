import type { CSSProperties } from "react";
import { HomeCta, HomePageHero, HomeShell } from "@/components/site/home/home-chrome";
import { GROUPS, JOURNEYS, nameOf } from "@/components/site/services/services-data";
import { ServicesList } from "@/components/site/services/services-list";
import { servicesGraph, servicesMetadata } from "@/components/site/services/services-seo";
import { JsonLd } from "@/components/site/json-ld";
import { SmartLink } from "@/components/site/smart-link";
import { StuckMark } from "@/components/site/services/stuck-mark";
import "@/styles/home.css";
import "@/styles/services-map.css";

// The Services page: every service of We3vision in five groups (the groups of the big menu), what each one is, which services go well with it,
// and the usual combinations. The words are in components/site/services/services-data.ts; the look is styles/services-map.css (svx-).
export const revalidate = 3600;

export const metadata = servicesMetadata;

const no = (n: number) => String(n).padStart(2, "0");

export default function ServicesPage() {
  return (
    <HomeShell>
      <JsonLd graph={servicesGraph()} />
      {/* phone + tablet: only the list (the round service list opens over it, floating-nav.tsx) */}
      <div className="svx-narrow">
        <h1>Our Services</h1>
        <ServicesList />
      </div>
      {/* laptop + desktop: the big Services page */}
      <div className="svx-desk">
      <HomePageHero label="Services" line="Websites, apps, AI, brands, online stores and marketing. Pick a group to see what we do, or look at how the services work together.">
        <em>Every service,</em> one connected team
      </HomePageHero>

      <nav className="svx-nav" aria-label="Service groups">
        <div className="hb2-wrap">
          <ul>
            {GROUPS.map((g) => (
              <li key={g.key}>
                <a href={`#${g.key}`}>
                  {g.label} <span>{g.items.length}</span>
                </a>
                {/* hover (or keyboard focus) opens the list of the services of the group */}
                <div className="svx-dd">
                  <ul>
                    {g.items.map((s) => (
                      <li key={s.href}>
                        <SmartLink href={s.href}>{s.name}</SmartLink>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
            <li>
              <a href="#together">Together</a>
            </li>
          </ul>
        </div>
      </nav>
      <StuckMark selector=".svx-nav" top={96} />

      {GROUPS.map((g, gi) => (
        <section key={g.key} id={g.key} className="svx-grp" aria-labelledby={`svx-h-${g.key}`}>
          <div className="hb2-wrap svx-grid">
            <header className="svx-side" data-r>
              <p className="svx-no">{no(gi + 1)}</p>
              <p className="hb2-m-k">{g.label}</p>
              <h2 id={`svx-h-${g.key}`}>
                <em>{g.em.split(" ")[0]}</em> {g.em.split(" ").slice(1).join(" ")}
              </h2>
              <p className="svx-lede">{g.text}</p>
            </header>
            <ul className="svx-cards">
              {g.items.map((s, i) => (
                <li key={s.href} className="svx-card" data-r style={{ "--d": `${(i % 2) * 90}ms` } as CSSProperties}>
                  <h3>
                    <SmartLink href={s.href}>{s.name}</SmartLink>
                  </h3>
                  <p>{s.line}</p>
                  <div className="svx-with">
                    <span>Goes well with</span>
                    <ul>
                      {s.pairs.map((p) => (
                        <li key={p}>
                          <SmartLink href={p}>{nameOf(p)}</SmartLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <span className="svx-go" aria-hidden>
                    →
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section id="together" className="svx-grp svx-tg" aria-labelledby="svx-h-together">
        <div className="hb2-wrap">
          <header className="svx-head" data-r>
            <p className="hb2-m-k">Together</p>
            <h2 id="svx-h-together">
              <em>Better</em> when they work together
            </h2>
            <p className="svx-lede">Most projects use more than one service. These are the combinations we are asked for most, in the order we usually do them.</p>
          </header>
          <ul className="svx-jr">
            {JOURNEYS.map((j, i) => (
              <li key={j.key} className="svx-j" data-r style={{ "--d": `${(i % 2) * 90}ms` } as CSSProperties}>
                <h3>{j.title}</h3>
                <p>{j.text}</p>
                <ol>
                  {j.steps.map((s, n) => (
                    <li key={s}>
                      <span>{n + 1}</span>
                      <SmartLink href={s}>{nameOf(s)}</SmartLink>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <HomeCta />
      </div>
    </HomeShell>
  );
}
