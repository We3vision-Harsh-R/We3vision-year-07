"use client";

import { Linked } from "@/components/site/linked";
import "@/styles/careers.css";





import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCareer } from "@/lib/career-store";
import type { JobView } from "@/lib/careers-shared";

// The last section of the Careers page: Surat Junction, where We3vision has its office. On the right is the station, drawn by the railway of the
// page (career/railway.tsx): the office stands in one line with the heading, the platform is under it and the train arrives there. Nothing
// arrives until a visitor has sent their ticket. In the left column, under the heading and the text, is the list of ALL the open roles
// (written under Careers > Jobs in the admin panel): one row for each, with a button to read about the role and one to apply.

type Props = {
  chip: string;
  heading: string;
  text: string;
  station: string;
  address: string;
  buttonLabel: string;
  buttonHref: string;
  jobs: JobView[];
  jobsHeading: string;
  jobsText: string;
  jobsEmpty: string;
};

export function CareerDestination({ chip, heading, text, station, address, buttonLabel, buttonHref, jobs, jobsHeading, jobsText, jobsEmpty }: Props) {
  const career = useCareer();
  const arriving = career.stage === "arriving" || career.stage === "arrived";
  // when the train has reached the station, the position the visitor chose is lit (a soft glow) and the others are soft (a little blur, still readable);
  // the page then moves by itself so that the chosen position is in the middle of the screen
  const listRef = useRef<HTMLUListElement>(null);
  const arrived = career.stage === "arrived";
  const pickId = arrived && jobs.some((j) => j.id === career.roleId) ? career.roleId : "";
  useEffect(() => {
    if (!pickId) return;
    const timer = window.setTimeout(() => {
      const el = listRef.current?.querySelector<HTMLElement>('[data-sel="true"]');
      if (!el) return;
      const lenis = (window as unknown as { __lenis?: { scrollTo: (t: Element, o?: object) => void } }).__lenis;
      if (lenis) lenis.scrollTo(el, { offset: -(window.innerHeight / 2 - el.offsetHeight / 2), duration: 1.6 });
      else el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [pickId]);

  return (
    <section id="surat-junction" className="cj-dest">
      <div className="cj-dest-wrap">
        <div className="cj-dest-text">
          {chip && <span className="cj-chip">{chip}</span>}
          <h2>{heading.replace(/\n/g, " ")}</h2>
          {text && <p>{text}</p>}
          <div className="cj-station-card">
            <b>{station}</b>
            <p><Linked text={address} /></p>
          </div>

          {jobsHeading && (
            <div id="openings" className="cj-jobs">
              <h3>
                {jobsHeading}
                {jobs.length > 0 && <span className="cj-jobs-count">{jobs.length}</span>}
              </h3>
              {jobsText && <p className="cj-jobs-text">{jobsText}</p>}
              {jobs.length === 0 ? (
                <p className="ro-empty">{jobsEmpty}</p>
              ) : (
                <ul ref={listRef} className="cj-roles" data-pick={pickId ? "true" : undefined}>
                  {jobs.map((j) => (
                    <li key={j.id} className="cj-role" data-sel={j.id === pickId ? "true" : undefined}>
                      <Link href={`/careers/${j.slug}`} className="cj-role-main">
                        <span className="cj-role-t">
                          {j.title}
                          {j.training && <span className="itg-tag itg-tag-s">Industry training</span>}
                        </span>
                        <span className="cj-role-m">{[j.team, j.workType, j.workMode, j.location, j.experience].filter(Boolean).join(" · ")}</span>
                      </Link>
                      <span className="cj-role-act">
                        <Link href={`/careers/${j.slug}`} className="ro-view">
                          View
                        </Link>
                        <Link href={`/careers/${j.slug}#apply`} className="ro-apply">
                          Apply now
                        </Link>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {career.stage === "arrived" ? (
            <p className="cj-arrived">
              Welcome{career.name ? `, ${career.name.split(" ")[0]}` : ""}! Your seat{career.role ? ` for ${career.role}` : ""} is booked. Our HR team will write to you soon.
            </p>
          ) : arriving ? (
            <p className="cj-arrived">The train is coming in…</p>
          ) : null}
          {buttonLabel && buttonHref && (
            <a href={buttonHref} className="cj-dest-btn">
              {buttonLabel}
            </a>
          )}
        </div>
        <div className="cj-dest-slot" aria-hidden />
      </div>
    </section>
  );
}
