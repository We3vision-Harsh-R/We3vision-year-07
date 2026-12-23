# We3vision Brain — read this folder before you touch the project

> Last updated: 2026-10-19, after task 109 (see 18 and 19 for the test round and the design decisions). Written so that **any** AI tool (Claude Code, Cursor, Codex, Copilot, Gemini, ChatGPT…) or a new
> developer can continue the project without asking the owner what was done before.

This folder is the project's memory. Everything a new AI session would otherwise have to guess is written here: what the project is, the
rules the owner (Harsh) set, how the code is organised, how the design system works, what was built and rejected, how to run and test, and
what is still open.

## Reading order

| # | File | Read it when | What is inside |
|---|------|--------------|----------------|
| 0 | [00-START-HERE.md](00-START-HERE.md) | **always, first** | One-page briefing: golden rules + workflow + checklist |
| 1 | [01-project-overview.md](01-project-overview.md) | first session | Company, stack, hosting, database, repo, people, env var names |
| 2 | [02-rules-and-preferences.md](02-rules-and-preferences.md) | **before any edit** | Every rule the owner set (locked pages, desktop only, readability, language…) with the reason |
| 3 | [03-architecture.md](03-architecture.md) | before touching code | Folder map, CMS/section system, admin panel, database, how to add a page/section |
| 4 | [04-pages-and-sections.md](04-pages-and-sections.md) | when a task names a page | Every route, its content file, its special sections |
| 5 | [05-design-system.md](05-design-system.md) | before writing CSS/UI | Theme variables, fonts, shared components, CSS prefix registry |
| 6 | [06-service-page-variants.md](06-service-page-variants.md) | when touching the 8 service pages | The "no two pages look the same" system (task 74) |
| 7 | [07-workflow-and-tools.md](07-workflow-and-tools.md) | before running/testing | Dev server, browser testing tricks, revert tool, DB migrations, git, pitfalls |
| 8 | [08-task-history.md](08-task-history.md) | to avoid redoing work | Tasks 1–74, decisions, **rejected designs (do not rebuild them)** |
| 9 | [09-open-items.md](09-open-items.md) | to know what is next | Pending requests, caveats, ideas |
| 10 | [10-seo-indexing.md](10-seo-indexing.md) | before any new page / release | Search engine autopilot, owner checklist, how to audit indexing |
| 27 | [27-geo-master-plan.md](27-geo-master-plan.md) | **GEO / SEO / AEO master plan, owner checklist** | Surat + internship + LinkedIn + platforms: what is in code, 7 owner steps in order, monthly test |
| 26 | [26-aeo-ai-recommendations.md](26-aeo-ai-recommendations.md) | **AEO / "AI should suggest We3vision"** | Home FAQ, service catalogue data, /llms-full.txt, service FAQs, owner off-site steps (reviews, listings, Bing) |
| 27 | [27-routes.md](27-routes.md) | **before adding / renaming a page or an address** | the three roots (site, phone app, admin), the public address map, error / loading boundaries, a checklist to add a page; check with `node tools/route-audit.mjs` |
| 29 | [29-admin-mobile-app-plan.md](29-admin-mobile-app-plan.md) | before changing how the admin panel looks on a phone | the admin phone app: decisions, rules, task list M0–M31 |
| 28 | [28-admin-access.md](28-admin-access.md) | **before touching admin login, menu or any admin page/action** | three master admins, team members added in Admin access, per-screen rights (RBAC), requireArea, how to recover |
| 25 | [25-game-development-and-gta-style-seo.md](25-game-development-and-gta-style-seo.md) | **before touching the game page, the game articles or their pictures** | /game-development page, the 20 "GTA-style games" articles (addresses, keywords, pictures, how to change or hide one), after-deploy steps |
| 24 | [24-google-search-console-setup.md](24-google-search-console-setup.md) | **before touching Search Console / Bing / indexing** | Owner step-by-step: verify, sitemap, request-indexing batches, Bing + IndexNow, Business Profile, keyword map, two-week checklist |
| 23 | [23-seo-geo-aeo-report.md](23-seo-geo-aeo-report.md) | any SEO / schema / FAQ / robots / llms.txt task | Audit of 2026-11-13, what task 150 changed, scorecard, owner checklist (Search Console, Bing) |
| 11 | [11-optimization.md](11-optimization.md) | **any speed / optimization / "advanced level" task** | Plan, scoreboard (baseline numbers), guardrails vs the Home lock, `tools/perf-audit.mjs` |
| 11 | [11-mobile-architecture.md](11-mobile-architecture.md) | **any mobile/tablet task** | Separate phone app `src/app/(m)`, device routing, three root layouts |
| 12 | [12-skills-and-speed-plan.md](12-skills-and-speed-plan.md) | **before any speed work** | Skills to use per job, 1000 ms budget, plan A–E (route CSS, lazy on scroll/click, smoothness), what the owner gets |
| 13 | [13-mobile-app-plan.md](13-mobile-app-plan.md) | **mobile app sprint** | Plan: every page as an iOS-style app screen |
| 14 | [14-mobile-skills-map.md](14-mobile-skills-map.md) | before mobile work | Mobile skills map |
| 15 | [15-optimization-handbook.md](15-optimization-handbook.md) | **any speed work, any new page** | Method, what was used, checklist for new pages, ledger of what was optimized on which page, phase approval status |
| 18 | [18-website-test-master-table.md](18-website-test-master-table.md) | **bug list / test report** | 33 findings (B-01..B-33) with status, page-wise table, fix phases |
| 19 | [19-design-decisions-and-handoff.md](19-design-decisions-and-handoff.md) | **continuing design work / new chat** | Design decisions (font, 14px, focus, SEO, heroes), the unique-hero pattern, what is done / open, paste prompt |
| 20 | [20-ai-integration.md](20-ai-integration.md) | **AI tools (MCP) creating blog / jobs, approval queue** | Where the code is, rules, what is not verified; manual in docs/MCP_SETUP.md |
| 22 | [22-ux-audit.md](22-ux-audit.md) | **UI / UX / CX check of every page, laptop + phone** | `tools/ux-audit`: one command lists every problem (one line each), counts buttons / words, and generates the CSS cures (`ux-auto*.css`) |
| 10 | [10-starter-prompt.md](10-starter-prompt.md) | when you open a new AI tool | Copy-paste prompt that makes any AI use this folder |

Related files outside this folder: `AGENTS.md` / `CLAUDE.md` / `GEMINI.md` / `.github/copilot-instructions.md` / `.cursor/rules/` (they
only point here), `README.md` (setup + deploy), `TASKS.md` (numbered task list used by the revert tool).

## For Harsh (Gujarati-English)

- Navi AI tool / navo account kholo to pehla message ma `10-starter-prompt.md` no text paste karo. Bas, AI badhu aa folder mathi samji jase.
- Kai navu kaam pachhi thay to AI ne kaho: "kaam pachhi brain folder update kar" — `08-task-history.md`, `09-open-items.md` ane
  jarur hoy to biji files update thase.
- Aa folder git ma jase (GitHub ma push thay to), etle koi pan computer par kaam kari shakay.
- Locked pages/sections ni list `02-rules-and-preferences.md` ma che. Navi vastu lock karvi hoy to e file ma ek line add karavo.

## Maintenance rule for AI tools

When you finish a task: (1) add a row to `TASKS.md` through the tool (`node tools/tasks.mjs begin/end`), (2) add a short entry to
`08-task-history.md`, (3) put new rules or caveats into `02-…` / `07-…`, (4) move finished items out of `09-open-items.md`. Keep every file
factual and short; link instead of copying.
