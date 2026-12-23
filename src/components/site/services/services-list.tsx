import { GROUPS } from "./services-data";
import { SmartLink } from "@/components/site/smart-link";
import "@/styles/services-list.css";

// The plain list of every service, for phone + tablet (below 1024px): it lies under the round service list (service-wheel.tsx), which opens by
// itself on /services. The big Services page is for laptop and desktop only (owner 2026-12-23). Looks: styles/services-list.css (svl-).
export function ServicesList() {
  return (
    <div className="svl">
      {GROUPS.map((g) => (
        <section key={g.key} className="svl-g" aria-labelledby={`svl-${g.key}`}>
          <h2 id={`svl-${g.key}`}>{g.label}</h2>
          <ul>
            {g.items.map((s) => (
              <li key={s.href}>
                <SmartLink href={s.href}>
                  <b>{s.name}</b>
                  <span>{s.line}</span>
                </SmartLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
