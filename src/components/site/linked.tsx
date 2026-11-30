import { Fragment } from "react";

// Turns the e-mail addresses and phone numbers inside a plain sentence into links (mailto: / tel:), so every contact detail on the website can be
// tapped. Works on the server and in the browser (no hooks). Use it where a text from the content files or the CMS is shown:  <Linked text={answer} />
const CONTACT = /([A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+)|(\+\d{1,3}[\s-]?\d[\d\s-]{7,}\d)/g;

export function Linked({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(CONTACT)) {
    const at = m.index ?? 0;
    if (at > last) out.push(<Fragment key={`t${at}`}>{text.slice(last, at)}</Fragment>);
    const email = m[1];
    out.push(
      <a key={`a${at}`} className="lkc" href={email ? `mailto:${email}` : `tel:${m[2].replace(/[^\d+]/g, "")}`}>
        {m[0]}
      </a>,
    );
    last = at + m[0].length;
  }
  if (!out.length) return <>{text}</>;
  if (last < text.length) out.push(<Fragment key="end">{text.slice(last)}</Fragment>);
  return <>{out}</>;
}
