import type { ReactNode } from "react";
import type { SectionProps } from "../sections/shared";
import { HeroBadges } from "../hero-badges";
import { ButtonLink, Chip } from "../ui";
import { HeroGradient } from "./hero-gradient";

// The first screen every service page shares (Web, Mobile, CRM, 3D, Animation, UI/UX): background, badges and the words with the two buttons on
// the left (.wdh-* in styles/hero-web.css). Each page passes only its own drawing, which stands on the right.
type Props = Pick<SectionProps<"pageHero">, "data" | "site"> & { page: string; children: ReactNode };

const rise = (ms: number) => ({ animationDelay: `${ms}ms` });

export function ServiceHero({ page, data, site, children }: Props) {
  return (
    <section id="top" className="phz-hero wdh-root relative flex min-h-screen items-center justify-center px-4 pb-32 pt-32">
      <HeroGradient page={page} />
      <HeroBadges badges={site.badges} />
      <div className="wdh">
        <div className="wdh-copy">
          {data.chip && (
            <div className="animate-rise" style={rise(100)}>
              <Chip>{data.chip}</Chip>
            </div>
          )}
          <h1 className="wdh-h1 animate-rise" style={rise(250)}>
            {data.heading.replace(/\n/g, " ")}
          </h1>
          {data.text && (
            <p className="wdh-p animate-rise" style={rise(450)}>
              {data.text}
            </p>
          )}
          <div className="wdh-cta animate-rise" style={rise(650)}>
            <ButtonLink href={data.primaryHref}>{data.primaryLabel}</ButtonLink>
            <ButtonLink href={data.secondaryHref} variant="ghost">
              {data.secondaryLabel}
            </ButtonLink>
          </div>
        </div>

        {children}
      </div>
    </section>
  );
}
