"use client";

import { useEffect } from "react";

// WebMCP: tools that an AI agent running in the browser can call on this website (navigator.modelContext, the WebMCP proposal). The tools only
// READ public information or OPEN a page: none of them sends a form or changes anything. Where the browser has no WebMCP the component does nothing.
//   list_services       the services of We3vision with their page addresses
//   get_contact_details the e-mail, phone and address cards of the Contact page
//   get_pricing         where the plans and starting prices are (the Pricing page)
//   open_page           go to a page of this website (a path such as /services)

export type McpLink = { label: string; href: string };
type Props = { services: McpLink[]; contact: { title: string; lines: string }[] };

type ToolResult = { content: { type: "text"; text: string }[] };
type ToolDef = { name: string; description: string; inputSchema: Record<string, unknown>; annotations?: Record<string, boolean>; execute: (args: Record<string, unknown>) => Promise<ToolResult> | ToolResult };
type ModelContext = { registerTool?: (tool: ToolDef, options?: { signal?: AbortSignal }) => unknown; provideContext?: (ctx: { tools: ToolDef[] }) => unknown };

const reply = (text: string): ToolResult => ({ content: [{ type: "text", text }] });

export function WebMcp({ services, contact }: Props) {
  useEffect(() => {
    const mc = (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
    if (!mc) return;
    const origin = window.location.origin;
    const tools: ToolDef[] = [
      {
        name: "list_services",
        description: "List the services We3vision Private Limited offers (web, apps, AI, metaverse, UI/UX, brand design, marketing), each with the address of its page.",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true },
        execute: () => reply(services.map((s) => `${s.label}: ${origin}${s.href}`).join("\n")),
      },
      {
        name: "get_contact_details",
        description: "Get the contact details of We3vision (e-mail, phone, address and offices) as shown on the Contact page.",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true },
        execute: () => reply([...contact.map((c) => `${c.title}\n${c.lines}`), `Contact page: ${origin}/contact`].join("\n\n")),
      },
      {
        name: "get_pricing",
        description: "Get the address of the Pricing page, which lists the plans and starting prices in Indian rupees (INR). Prices are starting points; an exact quote is shared after a call.",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true },
        execute: () => reply(`Plans and starting prices (INR): ${origin}/pricing\nFor an exact quote, use the Contact page: ${origin}/contact`),
      },
      {
        name: "open_page",
        description: "Open a page of this website in the browser, for example /services, /pricing, /portfolio, /blog, /careers or /contact.",
        inputSchema: { type: "object", properties: { path: { type: "string", description: "A path on this website that starts with /, for example /services" } }, required: ["path"], additionalProperties: false },
        execute: (args) => {
          const path = typeof args.path === "string" ? args.path.trim() : "";
          if (!/^\/(?!\/)[\w\-./#?=&%]*$/.test(path) || /^\/(admin|api)(\/|$)/.test(path)) return reply("That address is not a public page of this website.");
          window.location.assign(path);
          return reply(`Opening ${origin}${path}`);
        },
      },
    ];
    const ctl = new AbortController();
    try {
      if (typeof mc.registerTool === "function") for (const t of tools) mc.registerTool(t, { signal: ctl.signal });
      else if (typeof mc.provideContext === "function") mc.provideContext({ tools });
    } catch {
      // a browser that rejects a tool (a name already taken, an old draft of the API) must never break the page
    }
    return () => ctl.abort();
  }, [services, contact]);
  return null;
}
