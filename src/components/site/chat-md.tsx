"use client";

import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";

// The markdown of the chat answers. It lives in its own file so that react-markdown + remark (~43 KB gzip) are downloaded only when an answer
// has to be shown (ask-panda.tsx and ai-chat.tsx load this file with next/dynamic), not when the page or the menu loads.
// Safety: raw HTML in an answer is never rendered (no rehype-raw), and a link/image may only point to http(s), mailto, tel or a page of
// this site; anything else (javascript:, data:, ...) becomes an empty link.
const SAFE_URL = /^(https?:|mailto:|tel:)/i;
const safeUrl = (url: string) => {
  const u = defaultUrlTransform(url);
  return !u || SAFE_URL.test(u) || !/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : "";
};
// react-markdown hands every component its syntax-tree `node`; it must not reach the DOM
const clean = <T extends object>(p: T): Omit<T, "node"> => {
  const o = { ...p } as T & { node?: unknown };
  delete o.node;
  return o as Omit<T, "node">;
};

export function AskMd({ text }: { text: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} urlTransform={safeUrl} components={{ a: (p) => <a {...clean(p)} target="_blank" rel="noopener noreferrer" /> }}>
      {text}
    </ReactMarkdown>
  );
}

export function MenuMd({ text }: { text: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      urlTransform={safeUrl}
      components={{
        a: (props) => <a {...clean(props)} target="_blank" rel="noopener noreferrer" className="pd-msg-a" />,
        h1: (props) => <h1 {...clean(props)} className="pd-msg-h1" />,
        h2: (props) => <h2 {...clean(props)} className="pd-msg-h2" />,
        h3: (props) => <h3 {...clean(props)} className="pd-msg-h3" />,
        h4: (props) => <h4 {...clean(props)} className="pd-msg-h4" />,
        p: (props) => <p {...clean(props)} className="pd-msg-p" />,
        ul: (props) => <ul {...clean(props)} className="pd-msg-ul" />,
        ol: (props) => <ol {...clean(props)} className="pd-msg-ol" />,
        li: (props) => <li {...clean(props)} className="pd-msg-li" />,
        strong: (props) => <strong {...clean(props)} className="pd-msg-strong" />,
        hr: () => <hr className="pd-msg-divider" />,
        pre: (props) => <pre {...clean(props)} className="pd-msg-pre" />,
        code: (props) => <code {...clean(props)} className="pd-msg-code" />,
        table: (props) => <div className="pd-msg-table-wrap"><table {...clean(props)} className="pd-msg-table" /></div>,
      }}
    >
      {text}
    </ReactMarkdown>
  );
}
