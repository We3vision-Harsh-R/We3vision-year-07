import type { SiteSettings } from "@/lib/cms/settings";
import type { SectionData } from "@/lib/cms/sections";
import { HeroBadges } from "../hero-badges";
import { ButtonLink } from "../ui";

// The first screen of the Metaverse page: the words on the left, on the right ONE room shown in four realities. The real room is drawn as quiet
// lines; everything digital is lit. No script: four radio buttons and :has() in styles/hero-metaverse.css (prefix mvh-) switch the layers.
const MODES = [
  { code: "AR", name: "Augmented Reality", text: "Digital layers on top of the real world: product previews, interactive guides and try-ons on a phone or tablet, the base of augmented reality app development." },
  { code: "VR", name: "Virtual Reality", text: "Fully immersive virtual worlds, showrooms and training that people step into with a headset: VR development for real needs." },
  { code: "XR", name: "Extended Reality", text: "The umbrella for AR, VR and MR: XR solutions planned across devices and platforms, with one clear roadmap." },
  { code: "MR", name: "Mixed Reality", text: "Virtual objects that sit in the real space around you and respond to it: demos, visualisation and teamwork, as mixed reality solutions for business." },
];

/** A virtual world, 640 x 440: sky, sun, two ridges and a floor of light. Used for the whole VR view and inside the XR doorway. */
function World() {
  return (
    <>
      <rect width="640" height="440" fill="url(#mvh-sky)" />
      <circle cx="420" cy="178" r="74" fill="url(#mvh-sun)" />
      <path d="M0 262 L96 176 L164 232 L250 142 L352 262 Z" className="mvh-ridge" />
      <path d="M250 262 L392 188 L458 236 L544 164 L640 244 L640 262 Z" className="mvh-ridge2" />
      <rect y="262" width="640" height="178" className="mvh-ground" />
      <path className="mvh-grid" d="M0 276H640M0 298H640M0 330H640M0 376H640M0 434H640M320 262L-260 440M320 262L-60 440M320 262L140 440M320 262V440M320 262L500 440M320 262L700 440M320 262L900 440" />
      <ellipse cx="190" cy="318" rx="62" ry="13" className="mvh-pad" />
      <path d="M160 316V252a30 30 0 0 1 60 0v64" className="mvh-ring" />
    </>
  );
}

export function MetaverseHero({ data, site }: { data: SectionData<"pageHero">; site: SiteSettings }) {
  return (
    <section id="top" className="phz-hero mvh-root">
      <HeroBadges badges={site.badges} />
      <div className="mvh-wrap">
        <div className="mvh-words">
          <h1 className="phz-h1 mvh-h1">{data.heading}</h1>
          <p className="mvh-p">{data.text}</p>
          <div className="mvh-cta">
            <ButtonLink href={data.primaryHref}>{data.primaryLabel}</ButtonLink>
            <ButtonLink href={data.secondaryHref} variant="ghost">
              {data.secondaryLabel}
            </ButtonLink>
          </div>
        </div>

        <fieldset className="mvh-lab">
          <legend className="sr-only">See one room in four realities</legend>
          <div className="mvh-window">
            <svg viewBox="0 0 640 440" role="img" aria-label="One room seen in augmented, virtual, extended and mixed reality">
              <defs>
                <linearGradient id="mvh-sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" className="mvh-s0" />
                  <stop offset="0.62" className="mvh-s1" />
                </linearGradient>
                <linearGradient id="mvh-sun" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" />
                  <stop offset="1" className="mvh-s2" />
                </linearGradient>
                <clipPath id="mvh-door">
                  <path d="M456 290V132a62 62 0 0 1 124 0v158z" />
                </clipPath>
              </defs>

              {/* the real room: walls, floor, window, sofa and table, drawn in quiet lines */}
              <g className="mvh-real">
                <path className="mvh-floor" d="M0 440L96 290H544L640 440Z" />
                <path d="M96 0V290H544V0M96 290L0 440M544 290L640 440" />
                <path d="M150 74H290V188H150ZM220 74V188M150 131H290" />
                <path d="M118 318V262q0-12 12-12h96q12 0 12 12v56M106 318h144v40H106zM122 358v14M234 358v14" />
                <path d="M300 340h170l18 20H282ZM298 360v54M472 360v54" />
              </g>

              {/* AR: a lamp that is not there yet, previewed on the table, with its label */}
              <g className="mvh-l mvh-ar">
                <path className="mvh-ghost" d="M338 348V286M316 286h44l-10-38h-24zM322 348h32" />
                <path className="mvh-mark" d="M290 236v-14h14M372 222h14v14M386 340v14h-14M304 354h-14v-14" />
                <path className="mvh-lead" d="M338 248V206" />
                <rect x="282" y="150" width="172" height="56" rx="12" className="mvh-tag" />
                <text x="298" y="174" className="mvh-t1">Table lamp</text>
                <text x="298" y="194" className="mvh-t2">Preview in your room</text>
              </g>

              {/* XR: a doorway in the real wall that opens on the virtual world */}
              <g className="mvh-l mvh-xr">
                <g clipPath="url(#mvh-door)">
                  <g transform="translate(314 66) scale(0.62)">
                    <World />
                  </g>
                </g>
                <path className="mvh-frame" d="M456 290V132a62 62 0 0 1 124 0v158" />
              </g>

              {/* MR: a model of a building standing on the real table, with its shadow */}
              <g className="mvh-l mvh-mr" transform="translate(34 0)">
                <ellipse cx="404" cy="350" rx="52" ry="7" className="mvh-shadow" />
                <path className="mvh-face1" d="M372 344V282l30 10v62z" />
                <path className="mvh-face2" d="M402 354v-62l34-14v60z" />
                <path className="mvh-face3" d="M372 282l34-13 30 9-34 14z" />
                <path className="mvh-edge" d="M372 344V282l34-13 30 9v60l-34 16zM372 282l30 10 34-14M402 292v62M382 300v34M392 303v34M414 301v36M425 297v36" />
                <circle cx="408" cy="252" r="7" className="mvh-point" />
              </g>

              {/* VR: the room is gone, only the virtual world */}
              <g className="mvh-l mvh-vr">
                <World />
              </g>
            </svg>
          </div>

          <div className="mvh-tabs">
            {MODES.map((m) => (
              <label key={m.code} className="mvh-tab">
                <input type="radio" name="mvh" id={`mvh-${m.code.toLowerCase()}`} defaultChecked={m.code === "XR"} />
                <b>{m.code}</b>
                <span>{m.name}</span>
              </label>
            ))}
          </div>
          <div className="mvh-notes">
            {MODES.map((m) => (
              <p key={m.code} data-for={m.code.toLowerCase()}>
                {m.text}
              </p>
            ))}
          </div>
        </fieldset>
      </div>
    </section>
  );
}
