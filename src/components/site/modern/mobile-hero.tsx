import "@/styles/hero-web.css";
import "@/styles/hero-mobile.css";
import type { SectionProps } from "../sections/shared";
import { ServiceHero } from "./service-hero";

// First screen of the Mobile App Development page: the words on the left (same layout as the Web Development screen, .wdh-*), and on the right one
// code card that splits into two phones, an iPhone-style one and an Android-style one, which show the same screens and swipe together.
// Pure CSS, drawn in the theme colours (see .mbh-* at the end of globals.css). With "reduce motion" the phones stand still on their first screen.
type Props = SectionProps<"pageHero">;

/** the three screens of the app (the first is repeated at the end so the swipe loops without a jump) */
function Screens() {
  return (
    <div className="mbh-track">
      {[0, 1, 2, 0].map((k, i) => (
        <div key={i} className="mbh-pn">
          {k === 0 && (
            <>
              <span className="mbh-hd" />
              <span className="mbh-img" />
              <span className="mbh-row" />
              <span className="mbh-row mbh-r2" />
            </>
          )}
          {k === 1 && (
            <>
              <span className="mbh-hd" />
              <span className="mbh-feed">
                <i />
                <b />
              </span>
              <span className="mbh-feed">
                <i />
                <b />
              </span>
              <span className="mbh-feed">
                <i />
                <b />
              </span>
            </>
          )}
          {k === 2 && (
            <>
              <span className="mbh-hd" />
              <span className="mbh-ok" />
              <span className="mbh-row mbh-r3" />
              <span className="mbh-btn" />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export function MobileHero({ data, site }: Pick<Props, "data" | "site">) {
  return (
    <ServiceHero page="mobile" data={data} site={site}>
      <div className="mbh" aria-hidden>
        <div className="mbh-code">
          <span className="mbh-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="mbh-tag">One codebase</span>
          <span className="mbh-cl" />
          <span className="mbh-cl mbh-c2" />
          <span className="mbh-cl mbh-c3" />
        </div>
        <svg className="mbh-wires" viewBox="0 0 540 420" fill="none">
          <path d="M270 92 C270 126 160 118 160 150" />
          <path d="M270 92 C270 126 380 118 380 150" />
        </svg>
        <div className="mbh-ph mbh-ios">
          <span className="mbh-isl" />
          <div className="mbh-scr">
            <Screens />
          </div>
          <span className="mbh-home" />
        </div>
        <div className="mbh-ph mbh-and">
          <span className="mbh-hole" />
          <div className="mbh-scr">
            <Screens />
          </div>
          <span className="mbh-nav">
            <i />
            <i />
            <i />
          </span>
        </div>
        <span className="mbh-lab mbh-l1">iPhone</span>
        <span className="mbh-lab mbh-l2">Android</span>
      </div>
    </ServiceHero>
  );
}
