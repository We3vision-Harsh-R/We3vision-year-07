# 09 — Open items, caveats and ideas (as of 2026-10-13)

## Waiting for the owner
- **Portfolio page work** — the owner said "let's work on portfolio page" but gave no specifics. Candidate parts: hero, projects
  list/grid, single project page (`/portfolio/[slug]`), admin Projects management. Ask which one before starting.
- **TechSpace planet overlap** (option A or B, see [08](08-task-history.md)) — unanswered; mention only if relevant.
- **Real client work** for the Brand arch gallery/Portfolio: photos + text come from the owner (admin → Projects). Placeholders
  ("Project 01..30", own SVG art) are in `public/images/showcase`.
- **PANDA chatbot**: backend URL must be set in `NEXT_PUBLIC_CHATBOT_API_URL` (local `.env` and Hostinger). Ask Jenish before
  changing `ai-chat.tsx` / `lib/ai-chat.ts`.
- **Mobile app** (2026-10-16): sprint in progress (10 agents) — plan in [13](13-mobile-app-plan.md), architecture in [11](11-mobile-architecture.md).
- **Launcher real-phone test**: only checked in the browser so far; test on a real iPhone/Android.
- **Launcher drag-to-create-folder**: not built yet.
- **Community plugins offered** (Mobile App Design (iOS), A11y Enforcer): waiting for the owner's yes/no.
- **2 leftover worktree folders** were still in use and not removed; clean them up when free.
- **Dev server**: the main folder runs on port 1010 (`.claude/launch.json`).
- **Gov-project logos** (NRIDA, MOC) on Metaverse: monogram badges until logos are supplied (`gov-projects.ts` has a `logo` field).
- **Leader photos** on About/Team: initials avatars until the owner approves downloading/supplying photos.

## Known gaps / caveats
- Task 74 variants cover the 8 pages in the table only; AI, 3D modeling, tech pages, Team, About still use older designs. The Brand
  page's "What we build" strip is identical to the About page's strip.
- Admin screens (Blog, Team, Careers, Projects, Access) were only compile/redirect-checked in previews (login-gated).
- New scenes and sections were only verified at desktop widths; phone/tablet behaviour is unknown on purpose.
- GeoNames city list (CC BY 4.0) needs its credit kept visible in the Careers location picker/footer.
- Production never built in this workflow: run `npm run build` (webpack) before a release; first deploy of a new migration must be
  applied manually (see [07](07-workflow-and-tools.md)).
- `README.md` previously described the old AIgenius design; it was refreshed on 2026-10-13 — keep it short.
- Old note: Home work done on 2026-10-11 before the lock (aurora background, glass cards, border glow, Industries/Tech seams, PANDA
  bar, hub blur removal) already changed Home; task 45 in the revert tool could undo it if the owner asks.

## Ideas the owner mentioned (not started)
- AI chatbot beyond the current backend; heavier GSAP/3D animations (reference sites not given).
- Supabase Auth "in future" (admin uses own login now).
- shadcn/ui components when a new UI element is requested (check ui.shadcn.com first).
- Trending SEO keyword pass on old-site content (allowed by the content rule).

## Technology pages (task 75)
- Not yet checked in the browser by the owner: every menu/tab of the 6 pages. All 6 pages (incl. WP/Shopify dashboards, via `--tw-*` vars at the end of globals.css) follow the theme picker; default purple. Animated multi-gradient (`tgb-flow`) sits behind every 2nd section + the two dashboards.
- Shopify page has no process in the CMS text, so its Home shows a "Today" card instead of the Setup guide.
- Long lists on the tech pages scroll inside their own box (end of globals.css, `scroll-areas.tsx` adds data-lenis-prevent so the wheel scrolls the box, not the page).
- Tech pages animation pass (task 75): mini guide (avatar) appears ONLY where the owner asked: plugin IDE (walks in, presses Activate) and Shopify Home banner (+ cheers on a new order). Headless References tab has an AI box (website chatbot backend if NEXT_PUBLIC_CHATBOT_API_URL is set, else answers from the page FAQ). WP Site Health runs its checks one by one.

## Menu + new pages (task 76)
- The big menu is code-driven: `src/lib/site-menu.ts` (SERVICE_GROUPS, PRODUCT_LINKS, EXPLORE_LINKS). The footer was NOT changed (Home is locked) and still has its Technology column from the admin settings.
- New service pages (content in `content/new-services.ts`, written for SEO, no invented numbers): shopify-plugin, software, brand-development, brand-kit, brand-video, zero-to-n, meta-marketing, physical-marketing. They use the modern sections and have variant-table entries.
- Products (`content/products.ts`): /products, /products/webugmate (links www.webugmate.com), wejobs, wethink, wepresent (coming soon). The wejobs and wethink subdomains did not resolve when checked; the WeBugMate text only says what its own site says (AI-powered project and task management): the owner should add real details.
- App Development, CRM and Headless CMS stay in the Development group (not in the owner's list) so those live pages are not orphaned.
- Sitemap for people: /sitemap (src/app/(site)/sitemap/page.tsx, prefix smp-), lists menu groups + live projects/posts/jobs; also in sitemap.xml. It is not linked from the menu or footer yet (Home is locked, owner list had no Sitemap).
- SEO indexing autopilot done (task 78): see brain/10-seo-indexing.md. Owner must set NEXT_PUBLIC_SITE_URL, submit sitemap.xml in Search Console, and optionally the Google service account / INDEXNOW_KEY. Run tools/seo-audit.mjs before releases.

## Graphic Design page (task 77)
- /graphics is now a custom page (`src/components/site/graphics/graphics.tsx`, CSS prefix `gfx-`), same CMS text as before (read through `tech/data.ts`). The old "Build a brand" guide scene (the cartoon guide at a brand board) is no longer on this page.
- Industries = a painted town drawn with **p5.brush** (https://github.com/acamposuribe/p5.brush, MIT) on top of p5 2.x: `graphics/brush-town.tsx`. npm packages `p5` and `p5.brush` were added to package.json (the owner must run `npm install` on the server / Hostinger build). The town repaints when the colour theme changes. Houses are chosen by the industry name (health, school, construction, shop, game, ads, office, home).
- Not tested yet: very small screens, 9+ industries (the town shows the first 9).

## Graphic Design page v2 (task 79)
- Text is in `content/services.ts` (GRAPHICS_*): rewritten for search (title "Graphic Design Company in Surat, India | Logo, Branding & Print Design", 12 services, keyword FAQ, Adobe Illustrator/Photoshop/InDesign named as the tools). The page also has a code-only keyword cloud and a "What is graphic design?" lesson (`graphics/learn.tsx`) and a FAQPage JSON-LD. If the owner already published an older version of /graphics in the admin, the new default text only shows after "Discard/Reset", the page layout is new either way.
- Pen-tool cursor: `html.cursor-pen` is added by the page; the `.cu-pen` svg lives in `custom-cursor.tsx` (hidden everywhere else, Home looks the same).
- Entrance curtain (`.gfx-curtain`, about 3 s, pure CSS, off for reduced motion). Town: two p5.brush canvases (ink + colour) with scroll masks; p5.brush is ONE shared object, so `brush.instance(p)` is called again in each setup/draw; the colour layer needs an opaque white ground.
- Not tested: phones/tablets, theme colours other than purple on the town, very slow GPUs (two WEBGL canvases).

## Brand Development page (task 80)
- /brand-development-services is a custom page (`components/site/brand/brand-dev.tsx`, prefix `bdv-`). The owner's full service text (12 chapters with every deliverable, 7 service lines, the Starter/Complete/Premium table) is in `brand/brand-data.ts` (code, not editable in the admin); hero, story, FAQ, industries, why and related come from the CMS text (`content/new-services.ts`, BRANDDEV_*).
- Motion = GSAP + ScrollTrigger (npm `gsap`, free "no charge" licence), loaded only on this page, hooked to Lenis. The twelve chapters are one pinned sideways scroll. Laptop/desktop only (no responsive code), as the owner asked.
- The package table has no prices on purpose. "Social media management" is marked as a separate service (owner's note).
- Not tested: real-speed smoothness (the test browser ran at about 4 fps), 1280×720, other theme colours.
- Brand Development (task 81): restyled with the site tokens (violet, glass cards, gradient headings, pill buttons; no blue) and made lighter for smooth scroll: no backdrop blur, one eased belt speed, chapter rail updates only on change, orbit state moved into Orbit, scrub:true (Lenis already smooths).

## Brand Development fixes (task 82)
- Hero/stats sized with vh so they fit 1200x830 and 1366x768; the chapter progress is now a road (`.bdv-road`) above the floating menu with `GuideSide` walking by scroll (pauses when scroll stops). CSS block `bdv-fix2` at the end of globals.css.
- Not tested: 1920x1080, other theme colours, real-speed smoothness.
- Walker road detail (task 82b): parallax scenery (buildings, lamps, trees via CSS mask), curb lines, shadow, dust puffs, step speed follows scroll speed (--wd). CSS block bdv-walk.
- Road walker v2 (task 82c): own component brand/walker.tsx (human proportions, profile face, hip/knee/ankle gait, arm swing, bob, blink; stands and breathes when scroll stops), CSS block bdvw- at end of globals.css. Trees/lamps now taller than the walker.
- Chapter cards equal size (task 82d): track stretches all 12 to the tallest, compact variant under 800px height (CSS bdv-eq).

## End-to-End Brand Development (task 83)
- /zero-to-n-brand-development (route unchanged) is now a custom page: `brand/end-to-end.tsx` + `end-to-end-data.ts`, CSS prefix `e2e-`. Hero text, FAQ, SEO and the contact CTA come from the CMS (`ZERO_*` in content/new-services.ts); the other sections' text is in code.
- Form = the site's existing Contact section (not the long 8-field form of the brief; the services multi-select is not there). Portfolio section is a placeholder + link to /portfolio (no branding case studies invented). Menu label renamed.
- If a published version of this page exists in the admin DB, it overrides the new hero/FAQ text until republished.
- E2E page motion (task 83b): ruler fills with scroll + dot, active section mark lights, hero stagger/float, journey line draws and nodes pop, scope rows stagger, tabs sticky, process line fills, hovers (CSS block e2e-anim).

## Mega menu width fit (task 84)
- The longer label "End-to-End Brand Development" made the five service groups wider than the panel at about 1200-1300px. CSS block `mmfit` (end of globals.css) tightens gaps and, under 1320px, uses 13px link text (below the usual 14px) so everything stays on one line without clipping. Tested at 1200x800 and 1280x720. Also the e2e hero headline stays on two lines at 1200.

## Mega menu v2 (task 85)
- The earlier fix used window media queries, but the panel is capped (was 1280px), so on 1920px screens the 5 groups still overflowed. Now the cap is 1400px and the `mmfit` rules are container queries on `.mm-pop` (≤1380px, ≤1296px); `.mm-in` has overflow-x hidden. Tested 1100, 1200, 1280, 1500, 1920.

## Menu sizes + Poppins (task 86)
- CSS block `mmsize`: panel up to 1560px; on screens >=880px high and panel >=1500px the links are 16px. The small numbers (01, 02) in the menu, sitemap and brand pages use Poppins instead of a monospace font.
- NOT changed on purpose: about 60 other `ui-monospace` rules (Headless CMS / Shopify App / WP Plugin demo windows and some Home-page labels); those are code-style UI and Home is locked. Ask the owner if they also want Poppins there.

## Marketing pages (task 87)
- Custom pages in `src/components/site/marketing/` (kit.tsx shared; seo-aeo, meta, physical + *-data.ts text). CSS prefixes `mkt-` (shared), `sxo-`, `mta-`, `phy-` at the end of globals.css. Wired in `tech/index.tsx` for slugs seo, meta-marketing, physical-marketing. Title/description/FAQ/contact CTA in the CMS content (services.ts SEO_*, new-services.ts META_*/PHYSICAL_*) match the new copy.
- All examples are labelled concept/illustration; no invented data. Contact form = the site's existing Contact section (below the page). Published admin versions of these 3 pages (if any) override the new SEO text/FAQ until republished.
- Not done on purpose: mobile/tablet layouts (owner rule), case studies (no approved data), live audit/crawl, live Meta data.

## Sharp images + pinned steps (task 88)
- Cause of soft images: finished animations kept `filter: blur(0)` (a composited, scaled layer). All `blur(0)` end states are now `filter: none` (globals.css). Brand logos use `unoptimized` (served as the 600-900px originals). Admin upload: high-quality smoothing, webp 93%, max 2400px (already uploaded pictures are not re-processed: re-upload them if they look soft).
- Rule from the owner: a section with step-by-step points stays pinned until every point has been shown, then the next section comes. Done with `Sec pin={{count,onChange}}` (marketing pages) and the End-to-End process section. Other older pages with step scrolls (Brand Development journey etc.) already pin.
- NEXT (owner asked): go page by page and redesign every section so no two sections (and no two pages) share the same look. Waiting for the owner to name the first page.
- SEO hero redesigned (typing search bar, ring of 5 nodes, travelling dots) and audit explorer pinned (scroll walks the 8 areas). CSS sxo-hero v2.
- SEO page v3: everything centred; hero = centred text + typing search bar; lab moved to a band under the hero; section search-pills, service rows as search results, FAQ as 'People also ask' (theme colours only, no Google branding). CSS block 'SEO page: everything centred'.
- SEO page: new section 03 Keyword Finder (marketing/keyword-puzzle.tsx, CSS kwf-): website bar -> business kind -> what it sells -> glass jar of keyword pieces (template keywords) -> drag/click into the search box (SERP preview + keyword-to-page map + coverage guide, no rank/volume claims). Audit explorer redesigned as a results page (sxo-aud). Sections renumbered 04-11.
- SEO page: audit v3 (search bar + suggestion list + answer box + 4 cards) and process v2 (centred stage line + big card, vars --sk/--sn because --n/--k are set to 0 by a global ol rule).
- Mobile/tablet launcher (task 89): src/components/site/mobile/ (launcher.tsx, launcher-data.ts, glyph.tsx), CSS lnc- (only <1024px; hidden on desktop). Mounted in (site)/layout.tsx as <MobileLauncher/>, renders only on '/'. Home screen = widget + 8 apps + dock of 4 (Portfolio, About, Contact, Services->library). Swipe left = App Library (7 groups, folders). Icons link to the existing (desktop-design) pages for now; sub-pages are not redesigned for mobile yet and there is no 'back to launcher' control yet.
- Launcher icons v2 (task 90): liquid glass tiles (tinted frosted glass, specular streak, rim light, glowing duotone glyph); library has all 38 sitemap pages. Not in the library yet: dynamic pages (blog posts, job pages, portfolio projects).
- Launcher v2 (task 91): rebuilt to iOS 26 measurements (icon 60, 4 cols, margin 27, row pitch 97, widgets 2x2 = analog clock + 'Have an idea?' card, Search pill, dots, dock). Library: Suggestions + Recently Added + 7 groups, search shows an A-Z list. Tapping an app grows its icon to full screen, then the page opens. NOTE: Poppins comes from next/font/google; when the dev machine cannot reach Google, the site shows the Arial fallback. Vendoring the Poppins woff2 files with next/font/local would make it always load (needs the font files).
- Launcher smoothness (task 92): the clock + status bar keep their own time (useNow), the launcher no longer re-renders every second; the clock hands move per frame with requestAnimationFrame (second hand sweeps, no CSS transition); wallpaper lights without big blur, icons without backdrop-filter. Not measurable in the test pane (rAF pauses when the pane is hidden): check on a real phone.
- Launcher v3 (task 93): every app has its own colour (golden-angle hues from the theme hue), continuous squircle corner where the browser supports corner-shape, no fake status bar, names one line, dock without names, library tiles/icons sized like iOS (icon 60, tile ~158), swipe down on home = Search. Not built: long-press jiggle/edit mode, widgets stack, haptics.
- Launcher v4 (task 94b): icons follow the iOS 26 liquid-glass references the owner sent (WWDC25 layered glass, Photos icon, the 49 iOS icons set): two tile kinds (full-colour tile + white glass glyph, light frosted tile + coloured glass glyph), glyph in 3 glass layers, rim light also on dock/search/widgets. Meta Marketing page rebuilt as an ads-manager style UI (task 94).

## Optimization (set up 2026-10-16) — see [11-optimization.md](11-optimization.md)
- Waiting for the owner: (1) may pixel-identical changes touch shared code Home also uses (CSS split, fonts, cobe, layout)? (2) OK to run one `npm run build` for baseline JS sizes? (3) Poppins .woff2 files for next/font/local.
- Phase 1 pass 1 done (asset cache headers, Poppins 300 dropped); most other Phase 1 items were already fine. Next big lever: split globals.css per route (Phase 2) — needs screenshot comparison of every page.

## Mobile app status (2026-10-17)
- Done and on `main`: kit + 37 app screens (all pages of the launcher/sitemap), bespoke iOS screens for 17 pages (about, team, careers, contact, portfolio, blog, products x5, ai, webdev, mobile, software, crm, metaverse).
- Layout check (tools/mobile-layout-check.browser.js) on 38 pages x 6 widths (320/390/430/744/820/1024): no sideways scroll, nothing outside the screen, no overlap.
- Still baseline-kit screens (good, but not bespoke): ui-ux, animation, 3d-modeling, the 7 technology pages, graphics, brand identity/kit/video/development, end-to-end, seo, meta, physical, sitemap.
- NOT mobile yet (they still open the laptop page on a phone): detail pages blog/[slug], portfolio/[slug], careers/[slug] (+ job apply). Needs dynamic mobile routes and a prefix rule in `src/lib/device.ts`.
- Not tested on a real phone; tablet only measured in a desktop browser.
- Tab bar + Apps sheet + Contact sheet are in the kit and show on ALL 37 screens (2026-10-17). Only /webdev has its sections redesigned to the one-panel pattern; other bespoke pages may still look different from each other. Owner to say which page next.

## Status 2026-10-17 (evening): launcher v10 + detail pages
- Done in the main folder, NOT committed (owner commits): everything in brain/11 "Launcher v10 + whole-app pass".
- Not done / to decide: a styled 404 for a phone (needs the experimental `global-not-found` flag); "Edit Pages" (reorder/hide screens) is "Add Page" only; dock icons have no "-" badge in edit mode; haptics cannot be tested here (needs a real iPhone/Android); the mega menu on the laptop is untouched (shared with the locked Home page).

## Open after the iOS 27 redesign (2026-10-18)
- Visual review by the owner on a real phone/tablet; the browser pane screenshots were unreliable during the check.
- app.css and mobile.css still carry the older appended blocks under the new ones (works, but could be consolidated).
- A few UI labels are code words, not CMS: service card labels ("Right for you when", "Problems it solves", "What you get", "Learn more"), careers "All", contact "Message" / "Phone and e-mail", CRM "Back/Next/Step N of M", blog "min read" (estimated from word count).
- /team: teamValues, highlights and FAQ use the default kit look.
- CRM pipeline is sized for about 7 steps.

## Alerts / WhatsApp (2026-10-18)
- WhatsApp works only after the owner adds on Hostinger: ALERT_WHATSAPP_TO + CALLMEBOT_APIKEY (or WHATSAPP_CLOUD_TOKEN + WHATSAPP_CLOUD_PHONE_ID, or ALERT_WEBHOOK_URL), then Admin > Alerts > "Send a test message".
- CallMeBot is a free third-party relay: the alert text (and a contact message: name, e-mail, words) passes through it. The Meta Cloud API is the official option.
- The new password-fingerprint cookie logs every admin out once after the deploy (expected).
- The shield counts in memory (one Node process); with several processes each one counts on its own.
- Admin > Alerts still to be seen with the real DB (it could not be opened locally).

## Hiring desk (2026-10-18)
- To check with the real DB after the deploy: drag and drop, notes, interview, bulk actions.
- HR facts live in Setting rows "hire:<id>"; if applications grow to many thousands, move them to columns / a table (needs a migration).
- Message templates are fixed in lib/hiring-shared.ts (TEMPLATES); an editor in Admin > Careers > Questions of HR could come later.

## Blog page / live preview (2026-10-18)
- If the blog page is already published in the DB, the new top story is not on the live page until it is added in Admin > Pages > Blog (+ Add section) and published.
- The phone preview exists only for the blog page (lib/cms/preview.ts); other pages need their mobile options there to get one.
- Live preview reloads the frame after each save (about 1 s); a longer page scrolls back to the same place, inner scroll areas start at the top.

## Phone app Apple round (2026-10-18)
- Old CSS of the replaced pieces (mp-about-apps, mp-about-rail, mp-about-facts ...) is still in the page CSS files (unused, harmless; can be cleaned).
- Job rows open a sheet, so the phone page has no direct <a> to every job any more (the laptop page, the canonical one, keeps them).
- Not tested on a real iPhone/Android (pull-down to close, swipes).

## Website test round 1 (2026-10-19) — see [18-website-test-master-table.md](18-website-test-master-table.md)
- Phase 1 done in task 96 (B-01, B-04, B-09, B-18, B-30). Phase 2 done in task 97 (B-02, B-08, B-22; B-19 not needed). Home share picture done in task 98. Waiting: B-03 live env check. Phase 3 done in tasks 99 + 100 (hero, focus ring, skip link, text cursor, form labels). Phase 4 done in tasks 101 + 102 (B-05 detail pages, B-13, B-14, B-15 tints, B-16). Owner unlocked Home + locked sections (2026-10-19). Still open: B-15 for character/mockup palettes (office.css, `.ch`, `.ra-*` stay own palette on purpose), SVG art text sizes, B-25 service heroes (page by page), Phase 5 content (B-10, B-20, B-21), Phase 6 optimize. Look at the 14px labels on a real 1440x900/1920x1080 screen (tight places: Home hub tabs, TechSpace pop-up, Industries city labels, webdev code editor).
- `global-not-found` is an experimental Next flag: if a Next upgrade breaks the 404, remove the flag and `src/app/global-not-found.tsx`.
- Owner to answer: shared Home-affecting changes (logo/pill/menu/focus ring/og default), Industries city label clip (locked), Archivo font exception, WeJobs "coming soon" vs live subdomain, real portfolio content.
- Still to test: prod build Lighthouse, admin, form submit on staging, 1440×900 and 1920×1080 screenshots, other browsers, real phone.
- Live check needed: `NEXT_PUBLIC_SITE_URL` on Hostinger (local robots/sitemap/canonical show localhost:3000).

## Phase 5 (2026-10-19, task 103)
- Placeholder projects are hidden automatically (see 08). Owner to fix in Admin > Projects: titles Carousel 1/2/3, typo Good DOllar / God Dollar, Arushi vs Aarushi. The live database may differ from the dev one.
- WeJobs / WeThink subdomains are live but the site says Coming soon (owner decided to keep it). Next phases: B-25 service heroes (page by page), B-03 live env check, Phase 6 optimize.

## B-25 service heroes (task 104)
- Done: /webdev (page builds itself), /mobile (one code, two phones), /crm (one customer, every channel), /ui-ux-design (wireframe to finished UI), /animation (bouncing ball), /3d-modeling (material sphere). Next in the list: blog, products, team; show 2-3 options first, build the pick. Ideas are in brain/18 section 5.

## Software Development page (task 110)
- /software-development-services is a custom page `components/site/software/software.tsx` + `software-data.ts`, CSS `src/styles/software-dev.css` (prefix `sdv-`, imported in the route page and in preview/[slug]); registered in `lazy.tsx` and `tech/index.tsx` (slug `software`). Concept = a developer's workspace: hero editor+terminal (sample), the workflow as a git history you walk through by scrolling (pinned, 7 stages, each with what we do / tools / you get), toolbox as `npm ls` lists, file explorer for what we build, pull-request checks, layers of a system, industries and FAQ from the CMS data.
- The tools are the old site's technologies (React, Next.js, Node.js, Python, PostgreSQL, MySQL, MongoDB, REST, GraphQL, Docker, AWS) plus everyday ones (Figma, Git/GitHub, VS Code), labelled 'typical, chosen per project'. Code text uses a monospace face on purpose.
- Not done: other service pages that do not yet follow a service-based concept (owner: one by one, each page gets a concept from its own service).

- Software page v2 (task 111): everything centred; hero = a VS Code window you can use (open files, run the tests); workflow = Git history (click a commit or scroll, pinned); toolbox = zero-gravity physics (drag/throw/push, gravity toggle; rAF loop in `ZeroG`, paused off screen, no motion with reduced-motion); AWS cloud map (send traffic, add servers); project wizard (npx create-software ...); pull-request checks. "Antigravity" was understood as zero gravity (floating tools); if the owner meant Google Antigravity IDE, an agent-panel section can be added.
- Software page v3 (task 112): section 03 = the owner's offer 'any custom software, 40,000 rupees, 15 days' (interactive 15-day slider with phases; small print: one agreed scope on day 1, bigger systems in stages: CONFIRM wording with the owner); section 07 = industries explorer (8 industries x 5 tasks, curated from the old-site industry descriptions). Sections renumbered 02-11.

- Software page v4 (task 113, redesign of old-looking sections; all `sdv-` classes in `src/styles/software-dev.css`, components in `src/components/site/software/parts.tsx`): workflow = a CI pipeline run (click a job; pinned scroll still changes the stage); 15-day offer = sprint board (price 40,000 / 15 days, cards move To do > In progress > In review > Done) that PLAYS BY ITSELF once when it scrolls into view, with a glowing Play button; tools = 'Gravity on' (tools orbit around 'Your software' on 3 rings: Screens / Logic and data / Build and ship) and 'Zero gravity' (orbits break, tools float; drag, throw, cursor pushes, Shake); AWS = cloud map with a visitors slider and auto-scaling; What we build = project-type + module builder with a live mock app; Industries = a station line (8 industries x 5 tasks, a glowing dot walks the stations by itself, click a station); How a change ships = merge gate (Add a bug blocks the merge, fix and ship); FAQ = a command palette (search / arrow keys). Sections now 02-10. Pending: owner to confirm the offer small print wording.

- Software page workflow (task 114): section 02 is the Git history again (centred both ways; per owner), now advanced: commit hashes, branches (feature/screens, feature/orders), tags v1.0 / v1.1, HEAD marker with halo, glowing flow on main; panel below shows the command and what we do / tools / you get. Replaces the pipeline run (Run component removed).
## AI integration (task 115)
- Migration `20261019000000_ai_integration` was APPLIED to the live DB on 2026-10-19 (owner OK) and registered in `_prisma_migrations` (5 tables, RLS on). Note: the live `_prisma_migrations` only lists init, media_projects and blog_posts (marked NOT finished); team/careers migrations were applied without a row, so never run `prisma migrate deploy` there. Before merging to main: test with a real token (docs/MCP_SETUP.md section 4), then merge + deploy; set `NEXT_PUBLIC_SITE_URL` (https) on Hostinger; check `/.well-known/oauth-*` answers 200 JSON (curl lines in docs/MCP_SETUP.md 1.4).
- Test with a real token in the MCP Inspector, then in Claude (custom connector) and Claude Code; open Admin > AI Integrations and AI Submissions in a browser once (never opened with a real DB).
- MCP Apps UI (Send button card inside the AI client) not built. Optional later.
- Add more content types (portfolio, case studies, testimonials, events) with the 5 steps in docs/MCP_SETUP.md section 5.


## Admin panel restructure + theme (task 116, 2026-10-20)
- Only the shell, the dashboard and the colours changed; the 14 screens keep their layout and logic. Old rule "admin is excluded from re-colouring" is void: the admin follows the site theme.
- Check each screen once on a real login (dark colours on every form, table, badge, the hiring desk drawer and the live-preview frames): bg/text classes that are not in the remap list (e.g. a new `bg-blue-*`) stay light. Add them to the variable block in `styles/admin-shell.css`.
- `text-xs` in the admin is forced to 14px (owner readability rule); the hiring desk and tables may look tighter.

- Dev-only crash fix (task 115): `/admin/ai-submissions` threw "Cannot read properties of undefined (reading findMany)" because the dev server kept an old Prisma client in globalThis after `prisma generate` added ContentSubmission. `src/lib/db.ts` now replaces a cached client that lacks `contentSubmission`. Rule: after a schema change run `npx prisma generate` and restart `npm run dev`. Production is not affected (postinstall generates, fresh process).

## Admin look (task 118)
- Check the new admin look with the real login on a laptop screen (1280-1920 px wide) and a few real screens (Pages editor, Blog form, Careers board, Leads, Alerts): the old Tailwind screens were not edited, only re-dressed (rounder cards, pink main button). Report anything that looks off.
- The sidebar keeps the six categories (open by default); the screenshot had a flat list. Ask the owner if the categories should start folded.

- Dev-only crash fix (small fix, no task number): `/admin/ai-submissions` threw "Cannot read properties of undefined (reading findMany)" because the dev server kept an old Prisma client in globalThis after `prisma generate` added ContentSubmission. `src/lib/db.ts` now replaces a cached client that lacks `contentSubmission`. Rule: after a schema change run `npx prisma generate` and restart `npm run dev`. Production is not affected (postinstall generates, fresh process).

- Home services section (task 116, laptop/desktop >= 1100px): the open service is now a split board in `hero-scene.tsx` + the last block of `src/styles/home-hero.css`: left = number, title, text and a filled button (accent colour of the service); right = its sub-services as four tiles (number chip, name, text; hover lifts and lights up). The tab row got an accent underline on the open tab. Panda, rail, street, scroll and hover behaviour are unchanged. Checked at 1280x720, 1366x768, 1440x900 and 1920x1080.

## Diwali on the home street (2026-10-23)
- src/components/site/home-diwali.tsx + src/styles/diwali.css ("dw-"): people celebrating between the services (sparkler boy, woman with a thali of diyas, girl + anar, couple with sparklers, chakri), a rangoli at every stop, toran lights from lamp to lamp, diyas at the lamps, fireworks above the street. It now follows Admin > Fest (shown only while html[data-fest="diwali"]); the DIWALI constant is gone.
- Fixed with it: the street pieces (lamps, trees, benches, ticks) were all placed off screen because globals.css registers @property --n (Shopify styles, inherits: false); home-hero.css now hands --n down explicitly (.hub-rail > *, .hub-rail .st > *). Another page that uses an inherited --n has the same trap.

## Fest: festival themes (2026-10-23) - REMOVED in v140 (2026-11): there is no Admin > Fest, no lib/fest.ts and no fest code left; the notes below are history only
- Admin > Fest (/admin/fest, components/admin/fest-manager.tsx): per festival a switch for the whole website, three effects (sky lanterns + fireworks, hanging kandils, sparkler cursor) and a switch per page (all CMS pages + the groups /blog/*, /portfolio/*, /careers/*). Stored in Setting key "fest" (lib/fest.ts, lib/fest-server.ts); saving revalidates the whole site.
- The laptop site layout puts html[data-fest] (and data-fest-fx) before the first paint (RootShell boot script from festBootScript) and renders components/site/fest/fest-layer.tsx (sky behind the content, kandils at the top between the corner badges and the logo, cursor sparks, footer diyas). Festival CSS: src/styles/fest.css ("fs-"), the home street in diwali.css, the industries city (warm windows + still string lights) in fest.css.
- Nothing is on by default: the site looks exactly as before until a festival is switched on. Only Diwali exists; a new festival = FESTIVALS + its pieces + CSS under html[data-fest="<id>"].
- Not tried with a real admin save on the live DB (tested with a temporary local switch). The phone app (src/app/(m)) has no festival theme yet.

## Fest v2: 30 effects (task 119, 2026-10-24)
- All effects are laptop/desktop only (the phone app has no festival theme). Everything is `pointer-events: none`; with prefers-reduced-motion a still picture is shown.
- Defaults after save: everything on except embers, petals, rangoli corners, anar, and the diya / petal trail / bloom / chakri pointer effects (owner can switch them on in Admin > Fest). Nothing shows until a festival is switched on for the site or for pages.
- The "Login" button in the mega menu goes to /admin/login (the only login that exists). Public member accounts are still a separate open task (spec: member accounts, blog submission).
- Not seen on the live site with a real admin save; checked in a local production build with `?festtest`. Check on a real laptop: weak GPUs may need the "Light" amount (Admin > Fest > How much is drawn).

## Task 120 (2026-10-24)
- The floating nav "Services" link (/#services) lands on the services section again (its section id is `services`).
- The home Diwali street still lives in the services section (home-street.tsx); it is not lazy (small).
- Speed numbers are headless (software-heavy) and only for comparing; check on a real laptop. Home without festival is still the heaviest page (industries road + services street); the 3D road is the next candidate if the owner wants more.
- Colour picker settings: not tried with a real admin save (login-gated); defaults keep the old behaviour (first visit, 1.4 s, the 18 design colours, free colour on).

## UI check + nav fix (2026-10-24)
- Floating nav (components/site/floating-nav.tsx): the big menu opened when the mouse touched ANY part of the pill (Home, About, Services). Now it opens only on the Menu button (hover or click) or, on a scrolled page, on the round button; moving from the Menu button onto a link closes a hover-opened menu (a click-opened one stays). Test: node tools/nav-hover-test.mjs <url> /about?view=desktop (fails on the old code, passes now).
- @property --n in globals.css now inherits (it did not since 2026-10-15): the lines of the process stepper (/brand-kit-design, /mobile) and the SEO journey (/seo) were missing, and the home street pieces were off screen.
- tools/ui-audit.mjs: lists overflow, overlapping text, tiny text, lost elements, broken images and console errors for every page at laptop sizes. Known false alarms: closed accordions are skipped; /crm deck cards, flip cards of the FAQ on /shopify-plugin-*, and the 3D city boxes on / overlap or sit far away by design.

## Owner list of fixes, 2026-10-24 (items 3-7)
- 3 CRM story boxes (look "stack", .vy-stack in globals.css, also /zero-to-n-brand-development): same width and same height, aligned (no staircase offset any more).
- 4 /seo "Measure What Matters" (.sxo-meas in styles/seo-marketing.css): the three boxes have one width and one height (grid stretch), top and bottom aligned.
- 5 Krina Rudani card (team office): spelling is "Krina Rudani" in the database and in cms/content/team.ts; the card was fully inside the office at 1100, 1440 and 1920 px. Waiting for the owner to say what the correct spelling is.
- 6 Footer name (footer-word.tsx + .ft-word in globals.css): font size follows the number of letters (--chars) and a measurement keeps the whole name inside the window, so "We3vision Private Limited" is no longer clipped.
- 7 About timeline (sections/timeline.tsx): after partnerYear Harsh stays on the line in front and Parth steps onto it behind him (GAP 76 px, he waits until Harsh is a GAP ahead, so they never overlap); the office start positions follow (one behind the other). Test: tltest (scratchpad) at 390, 1100, 1440, 1920 px.
- Fireworks physics (task 122): only the canvas engine is physical. The CSS fireworks (Home street `.dw-burst`, offices `.fo-`, road `.rf-burst`, logo ground `.fs-bg-rocket`) still use fixed CSS animations; ask the owner if they should be redone on a canvas too.
- Phone/tablet (task 138): only the home page, the big menu and the footer are redesigned; other inner pages still use their old responsive/(m) versions. Contact brief panel is hidden on phones. Not checked on a real phone; tablet landscape (>=1024) uses the laptop design.
- (2026-10-29, task 143) Live: set `NEXT_PUBLIC_SITE_URL=https://www.we3vision.com` in Hostinger env and redeploy; re-add the MCP connector with `https://www.we3vision.com/api/mcp`; Search Console property + sitemap for the new domain; check `https://www.we3vision.com/.well-known/oauth-protected-resource` answers 200 JSON. Separate `case_study` type with its own page/table is NOT built (portfolio covers it).
- (2026-10-30, task 144) Owner: enable GitHub Actions for the repo, run 'Keep database alive' once by hand (Actions tab); consider Supabase Pro (no auto-pause, backups). Optional second ping: Hostinger hPanel > Cron Jobs > every 6 hours `curl -s https://www.we3vision.com/api/health`.

## PHONE TASKS (owner 2026-10-30, latest order: run them in PARALLEL, finish all; if the PC stops resume the unchecked ones)
Rules: only inside max-width 1023.98px (laptop untouched); change no other code; one item finished + checked at 390px before the next.
- [x] 1 Festival on the phone: effects light, visible and not on top of text (menu + pages); `?festtest` check at 390
- [x] 2 Redesign the big menu (mega-menu.tsx, nav-bar.css / home-mobile.css) for the phone
- [ ] 3 Service pages (all of them): remove the old page heading/header block on the phone and give ONE proper hero (landing look like the home hero); keep every other section as it is
- [ ] 4 Smoothness: less lag on the phone (blur, canvas, animations)
- [ ] 5 Whitespace like the owner's reference phone UIs (airy padding, rounded soft cards, even gaps) on every phone section (file: src/styles/phone-space.css)

### HOLD (owner went home, 2026-10-30) - where I stopped, resume from here
- Done: 1 fest light on phone (fest-top.tsx `phone` -> low density, no big lanterns/kandils); 2 big menu v2 (end of nav-bar.css: tiles, pills, glass strip); tsc + eslint clean for these.
- Written but NOT checked (no tsc/eslint/390px render yet): smoothness fork = src/styles/phone-speed.css + smooth-scroll.tsx (Lenis off on touch/<1024) + import in (site)/layout.tsx.
- Service hero fork (src/styles/service-hero-mobile.css, prefix shm-): status unknown, check the file + shots /webdev /ai /crm at 390.
- Whitespace (src/styles/phone-space.css): only the "why" rows + h2 gap done. Audit of narrow grids per page is in tmp-shots/audit.log (e.g. software-development: .sdv-vs-b, .sdv-gf-cols, .sdv-board, .sdv-grid; webdev lists; .cf-progress, .cf-tile); fix those inside max-width 1023.98px only.
- Before any push: remove tmp-shots/ from git (commit ca165db "responsive design" contains screenshots, not pushed), tsc, eslint, build, version v73 + task note in brain/08, ask the owner.
### Optimization round 5 (branch optimize) - next phases, ask the owner before each: 1 pointer smoothness (pause hidden decorative animation under the first-visit picker), 2 gsap -> native, 3 Home hero forced reflow + off-screen loops, 4 images/fonts/cache headers, 5 static client -> server components, 6 admin own CSS + lazy editors (needs a TEST login from the owner), 7 npm run speed:check + lower perf-budget.json. Owner runs git push origin optimize:main himself.
- DECIDED (owner, 2026-10-31: keep as it is): the festival layers lean against the mouse never worked since 2026-10-24 (globals.css registers --mx as <length-percentage>). Removed the dead writes in round 5; re-enabling = new inherits:false number property on .fs-lay / .fo-d (changes the look).
- OPEN (owner): give a TEST admin login / staging database so Phase 6 can slim the admin CSS (now the whole site globals.css, 63 KB gz) and check admin queries, with before/after proof on the logged-in pages. Never the real admin.
- OPEN (owner): merge branch optimize into main when he decides (commands in brain/15 section 12.7; a push to main deploys). After the deploy run speed:check against the live site numbers (perf-run https://www.we3vision.com) and check Brotli/TTFB on Hostinger.
- OPEN (owner): look at the redesigned home services (task 148, v76, laptop only) and say what to change; it is NOT pushed (commit + push + tag v76 only when the owner says so). On this PC the real .env of the live site is still missing (copy it from the old PC into the project root), so admin/CMS content do not work here yet; the site shows the built-in default content.
- OPEN (owner): on the live site check Admin > Visitors (v87). The Lock editor / content version (v88) is removed in v89 on purpose; do not add it again without asking.
- OPEN (owner, 2026-11-04): measure INP and a Lighthouse performance run on the owner's own laptop (DevTools); set Brotli/cache in the Hostinger panel (Home comes gzip, TTFB ~1.4 s); then run `MSYS_NO_PATHCONV=1 node tools/perf-run.mjs https://www.we3vision.com / /about /contact --profile=4g` again for the after-numbers. If the GitHub push of `.github/workflows/check.yml` is refused, the token needs the "workflow" scope.
- DONE (v90): Admin > Pages editor is gone on purpose; do not add it again without asking. DB table Page/PageVersion still exists and is still read by the site.

- Phone buttons: only the home page was unified (v93). The inner /m/* pages use .ma-btn-fill (violet) and should get the same look if the owner wants it.

- v94 not checked by the owner yet: wheel-snap in Industries (tested with a synthetic wheel event only, not a real mouse), pinned Services/Reach scroll feel on a real laptop, hero AI card height on 1280x720, phone check of tablet width (700-1023).

- v95: glow checked with a headless mouse only; AI answers could not be tested locally (API offline gives the fallback sentence).

- v96: build the other days of the home celebration (Kali Chaudas, Diwali, Bhai Bij, new year/Bestu Varas) and a day picker (auto by date) in Admin > Fest. Dhanteras scene checked on a laptop only (1440x900); not on a real mouse or other sizes.

- v97: the floor of the home celebration is empty on purpose; the owner will say what goes on it (people, story) and for the other days.

- v98: other days (Kali Chaudas, Diwali, Bhai Bij, new year) still to do: new title + their own people on the same floor.

- v99: the Home celebration / 5-day Diwali idea is cancelled by the owner; ignore the v96-v98 open items about it.

- v100: hero polish is CSS-only (no new JS); CSS budget is at 109/110 KB, so any new hero CSS must replace old CSS.

- v102: Global Reach no longer pins on scroll and the list is not clickable by owner order; do not bring the pin back unless asked.

- Phase 8 is on branch optimize (not merged). Open question for the owner: load every home section chunk on scroll (client-only, text not in the page source) or keep server HTML.

- Phase 9 on branch optimize: a NEW below-the-fold client component must be added to lazy.tsx with late(); a first-screen one with dynamic(. Not yet compared with style-diff against main; do that before the owner merges.

## UX audit leftovers (v110, see brain/22)
- **Owner content**: brand-identity gallery shows placeholder text ("Project 01..30", "A short description of the project") = 42 problems.
- **Speed (PERF01/02/03)**: LCP > 2.5 s on 23 pages and layout shift > 0.1 on 11 (headless Chrome, no GPU, so relative): belongs to the `optimize` branch, not done here.
- **Contrast on mid-tone backgrounds** (brand buttons, WordPress/Shopify mock UIs, scroll-lit words) needs a background change, not a text colour: list in `.task-log/ux-after*/MANUAL.md` (re-run the audit to get it).
- Left by design: carousel dots (8px), Figma mock eye icon, headings with line-height 1.2-1.3, Ask-PANDA h3 after h1.
- Not covered locally: blog / portfolio / career detail pages come from the database (the local build has no data); only 3 live pages were sampled.

- Perf budget: CSS of /software-development-services is 112 KB gz (limit 110) after v110/v111; trim CSS next.

- Live cursors / live count keep their picture in the memory of the Node process (src/lib/presence-server.ts). If production runs more than one process the numbers split between them; the fix is one shared store (a database row or Redis). Check the live number in the menu with two phones on different networks.

- Home page, /services, /portfolio and /contact are now the new home design (v132, called Home 2 until task 151): their text is in the code (home-*.tsx, contact cards from Admin > Settings, projects from Admin > Projects), so the Admin > Pages editor for home / portfolio / contact no longer changes the public page (its SEO title and description still do). Project detail pages (/portfolio/slug) and the other pages still use the old design and the old footer. Real FPS of the door scroll was not measured on a laptop.

- Phone layout exists only for the home page "/" (v134). /services, /portfolio and /contact in the new design have no phone rules yet (phones still get /m versions of portfolio/contact; /services has no /m page, so a phone sees the desktop layout). Home phone layout checked only in the preview at 375 px, not on a real phone.
- /ai: flow, guide (robot buddy) and automate (switches) are not redesigned yet; /ai phone layout not checked; services/portfolio/contact phone layout open.
- Plans section: a page that already has a PUBLISHED version in the admin does not show the new default plans until you add the "Plans & pricing" section there (Admin > Pages > Add section). Only /graphics and the normal section pages render `plans`; the other bespoke "tech" pages (tech/index.tsx) ignore it until wired like graphics.tsx. Prices are placeholders to confirm.

- Mobile UI refresh (owner 2026-11-10, shipped v139): shared md- cards, home cards, service pages and contact have the glass look (phone-glass.css). Left: Products/Portfolio pages, footer/sitemap/phone-app launcher product lists still use internal links, /products/wethink page text.
- Fest and the 3 s welcome message are removed (2026-11-11). Old notes about them in brain/ are history, do not rebuild unless the owner asks.

- Home scroll speed (optimize branch, 2026-11-11): the first-screen fly-through is now on its own GPU layers. Not measured on a weak laptop or a real phone; if it still stutters there, next ideas: replace the star-field gradients by one small image, shorten the pinned distance, drop the blurred SVG glow of the dunes.
- Home Brand Design section (hbd-) added 2026-11-11; its texts are fixed in home-brand.tsx (not editable in Admin > Pages). Tablet width 700-1023 not looked at one by one (the 1100/900/560 breakpoints are in home-brand.css).
- Home Metaverse section (hbm-) added 2026-11-12; its text is fixed in home-metaverse.tsx (not editable in Admin > Pages). Tablet width 700-1023 not looked at one by one.

- Glimmer drawings (gm-): only on 404, error page, contact-sent and job-applied screens; owner wanted them "wherever they match" on the whole site, other spots (empty states, footer) not done. Phone layout of the new Metaverse Ask bar not looked at again.
- Home AI section (hba-) text is fixed in home-ai.tsx (copied from content/ai.ts), not editable in Admin; tablet/phone not looked at one by one.
- Industrial Training: fees are EMPTY (pages say Contact us for the fee): fill FEES in src/lib/industrial-training.ts per domain and 3/6/9 months. Month-by-month plans, SDLC and ISO 9001 texts are my draft, owner to check. Page words are fixed in code (not Admin). Phone sitemap/launcher order not checked.
- Industrial Training admin screen not opened in a browser (needs admin login): check it once after the push; fees are typed there (the FEES note above is replaced by it).
- PHONE PLAN (owner, 2026-11-13): drop the separate /m site; phones use the main pages (responsive, home theme, tiles/sliders, 1s glide). Port page by page (brain/22-mobile-pages-checklist.md), ask before each page; when a page is done remove it from src/lib/mobile-ready.generated.ts and delete its (m)/m folder + mobile/pages/custom folder. Left to remove at the end: proxy rewrite, device.ts, (m) layout, mobile/app, tools/*mobile*.

## SEO / GEO / AEO round (task 150, 2026-11-13) — details in 23-seo-geo-aeo-report.md section K
- Check in Search Console / Bing that real Googlebot and Bingbot are NOT blocked: the hosting firewall answers 403 to a fake Googlebot/bingbot user agent (found with curl).
- Set INDEXNOW_KEY on the server; decide FORCE_WWW=1 (bare domain we3vision.com still serves a second copy of the site).
- Project pages are thin (no client requirement / problem / solution fields); owner to write them in Admin > Projects. "Carousel 1/2/3" look like placeholders.
- Phone twin (/m) has fewer words and FAQPage on 6 pages only: resolved when /m is dropped (phone plan).
- Home FAQ not looked at on phone; 3 article titles over 70 characters (Admin > Blog); URL typos "devlopment" kept on purpose (needs 301s).
- Decide the policy for training crawlers (GPTBot, Google-Extended, ClaudeBot, CCBot): unchanged for now.
- PHONE all pages: measured heights at 390px (dev): seo 33k, graphics 31k, physical 28k, meta-marketing 26k, brand-development 22k, zero-to-n 20k, software 19k; no page overflows sideways. Each of these has its own section components (mkt-, sxo-, pln-, gfx-, bdv-, sdv-); design them one by one with the owner.

## home2 -> home rename (task 151, 2026-11-13)
- Proof that nothing changed: production build before and after, HTML markup (scripts removed, JSON-LD kept) of 11 pages (/, /services, /portfolio, /contact, /about, /blog, /ai, /webdev, /seo, /products, /careers) is identical, and all 17 CSS files are byte-identical. tsc, eslint and `next build --webpack` pass.
- Kept on purpose: CSS prefix `hb2-` (about 3000 rules), old history entries in 08 and `src/lib/version.ts` (they use the old names of their time).
- If another chat still edits `components/site/home2/...` or `styles/home-2.css` by the old path it will recreate the old files: tell it to use `components/site/home/` and `styles/home.css`.
- Chrome DevTools MCP cannot start its browser (another session's Chrome holds the same profile `~/.cache/chrome-devtools-mcp/chrome-profile`), so Lighthouse was not run. Close that other session's Chrome, then retry.
- Privacy policy: lawyer review of src/lib/privacy text; confirm retention periods (24m/12m/90d), grievance officer name, Marburg address in Impressum; add more countries in regions.ts.
- Privacy translations (hi, es, de, fr, ar, zh): native-speaker check; add more languages in i18n/index.ts if needed.

## Winter theme preview (task 152, 2026-11-19, NOT pushed)
- Owner reference: macOS Finder windows with snow caps, snowballs, a snowman and soft falling snow. Built for the floating menu pill only (components/site/winter-snow.tsx). Switch off = `WINTER_ON = false` in components/site/late-extras.tsx.
- Waiting for the owner's answer: keep / change the look? Ideas not built yet: snow caps on the big menu panel and on other glass cards, a switch in Admin (the Fest system was removed on 2026-11-11, so this one is a plain constant), a date range (only Dec-Jan), a puff of snow when the mouse touches the cap, a bigger snowman / more decoration, snow also on the phone dock (phone is not covered: desktop only).
- Before a push: `npm run build`, check a real laptop for smoothness (headless numbers mean little); pill width is measured live so the cap fits any menu length.
- Winter task 153 (not pushed): the owner marked 4 red boxes (2 snowmen + 2 balls) + 1 white box (house) + green floors on a screenshot; built as described in brain/08. Open ideas: more snowballs (a pile to take from), snowballs that collide/stack with each other, the house door/lights reacting to a click, items hidden behind the PANDA chat window when it opens, snow world only in Dec-Jan, phone menu (desktop only now).
- Winter task 154 (not pushed): the home products grid has its own snow world (see brain/08). Open ideas: more/other places on the home page (e.g. the numbers strip, the footer), snowballs that collide, a real snowball throw (click-drag-release at a card), the house reacting to a click. Check on a real laptop for smoothness; run `npm run build` before any push.
- Winter task 155 (not pushed): menu floors = the owner's red lines + thin still snow + ball collisions (brain/08). Open: snowman vs snowman (they pass through each other), the pill's own snow cap still grows as flakes land (only the floors in the menu are still), more balls to play with.

## GTA-style theme (task 156, 2026-11-19, NOT pushed)
- Switch everything off with `GTA_ON = false` in src/lib/gta.ts. It does not hide the winter theme: both can be on at once (the owner may want one at a time).
- Not done / ideas: minimap + route line for the Brand page ring city; 'Wanted level' flash when a form fails; radio-wheel style mega menu (7 services = 7 slots); GTA-style phone UI for the contact flow; HUD bars for 'At a glance'. Only build when the owner asks.
- Check before a push: the size gate (tools/perf-budget.json) with the new CSS (gta-load.css is on every page; gta-city.css on the pages with the city), a look on a real laptop (the city's drop-shadow on the road svg), and the loading screen on a slow connection.
- Known, not mine: the 404 page background is reddish when the visitor has no saved colour (not-found.css falls back to --th: 0 inside global-not-found); the mission-failed text uses 284 as its fallback.
- GTA task 157/158: the 7 stars (fixed, top right) can sit on top of content at some scroll positions (e.g. the right edge of the FAQ phone); Lucia heading is only on the home page (the /contact page still says 'Send us a message'); the FAQ list questions are cut with an ellipsis (full text in the tooltip and in the chat bubble); the footer glow could also run on the other footers (site Footer on non-home pages hides behind body:has(.hb2) only on the home design pages).
- Task 159/160: check the full-screen chat with the REAL chatbot server (answers, links, long answers, errors) and on a real laptop; the name prompt of the colour picker ('What should we call you?') still sits above the chat for a first-time visitor; the old inline chat windows are unused while CHAT_FULL_ON is true (delete later if the owner is happy); the route map labels are GTA place names (owner's wish) - Rockstar names, text only; the About page PANDA (AiChat) and the hero ask card also open the overlay.
- GTA theme is laptop/desktop only (task 162): the phone and tablet pages must stay exactly as before; if a new GTA piece is added, wrap its css in `@media (min-width: 1024px)` and give phones the original markup (see styles/gta-device.css). Not tested on a real phone (only headless widths 390 and 800).

## Game development page + game series (task 163, 2026-11-19, not pushed)
- The 20 articles live in code, not in the database: they cannot be edited in Admin > Blog (add a same-address article there to replace or hide one). If the owner wants them editable, they must be imported into the database once (an admin-only import button is the clean way; not built).
- Articles are 450-650 words + 3 FAQs each: good for long questions, short for competitive ones. After 2-4 weeks of Search Console data, deepen the ones that sit at position 8-20.
- Not changed, owner decision: the mis-spelt addresses `/custom-wordpress-devlopment-services`, `/custom-woocommerce-devlopment`, `/headless-CMS-devlopment-services` (need 301 redirects), one database article with a cut-off address, three article titles over 70 characters (brain/25).
- Phone page for /game-development is the laptop page (no /m twin); the article pages on phones use the existing phone article page (links work there too).
- The GTA-style site theme (tasks 156-162, other chat) is design only; it does not change the SEO of any page. Check before pushing it: loading screen on slow connections and the CSS size budget (brain/09 above).
- Phone review (task 165): very long page names in the top bar still end with dots (Custom Software Development); team timeline slider label 01 sits under the knob; the glow story card on /m/ai still has Read more (owner only asked for the intro). Phone forms now need the mobile number (like the laptop form): tell the owner if it should be optional.
- Task 165 (blog): the 'Top story' banner shows the first article (UI/UX) whose cover is now portrait, so it is cropped (zoomed) in the wide banner; if that looks bad make that article landscape in blog-tiles.json + BUILT_IN_TILE in lib/blog.ts and run `node tools/make-blog-covers.mjs ui-ux`. Tall/portrait covers have a lot of sky and neon floor around the scene (the scenes are drawn 16:9): redraw the best ones for tall/portrait if the owner wants bigger subjects. Another chat is writing the game series (lib/blog-series, blog-rich): it may overwrite these covers when it re-runs the tool.
- Phone home (task 167): only Why cards + products were stacked; more sections (AI work cards, industries bento) could be stacked the same way if the owner wants a taller page.
- 2026-11-20 (clean-up, branch menu-light, not committed): removed 5 components nothing imports (admin/status-badge, site/contact-form, industries-orbit, modern/neon-reveal, panda-walker) and my git-ignored build copies (.next-audit*, tmp-shots). Left on purpose: their orphan CSS blocks in globals.css (industries-orbit, neon-reveal; remove only with node tools/style-diff.mjs check), public/images/industries/*.webp + team.webp (no code uses them, but CMS data in the database might), brand logo variants, global-not-found.tsx (Next convention).
- Industry training fees: 9 month fees are empty (owner has not given them). Check the two odd cells of the fee sheet: Flutter 6 month 28,000 (3 month 9,000) and Project Management 12,000 / 11,000 (3 month higher than half). Sheet note "Total fee / 4" (instalments?) not used. Role flags (CareerRole.training) were set by me: all internships + roles matching a course; AI Content Creator job is off.
- 2026-11-27 AUDIT (branch contact-partner-page, not pushed): found that a real phone gets the separate phone pages (src/app/(m)/m/*, own root layout, loads mobile.css and styles/nav-bar.css but NEVER globals.css), so three of my fixes did not reach phones: (1) /m/contact had no topics -> ContactTopics + LeadForm topic props added to the phone page (components/site/mobile/pages/custom/contact), (2) the dkc-/swd-/swn-/pgx- blocks (bar colour, wheel Open box, page blur) moved from globals.css to the end of styles/nav-bar.css, (3) PageFx is mounted in PhoneDock too. Rule: CSS for the bottom bar, wheel or anything shared with phones goes in styles/nav-bar.css, not globals.css. tsc (source), eslint, 170 tests pass. Test a phone page with ?view=mobile (or a phone User-Agent), not only a narrow window. MERGE PLAN (owner, 2026-11-27): do NOT merge now; when every chat has finished, merge all branches into main in one go: contact-partner-page (+ phone-contact-page, wheel-open-name stacked in it), remove-game-dev, services-page, site-static-hero, hiring-desk-redesign (worktree w-hire), plus the uncommitted files of the other chats; then tsc, eslint, vitest, build, fix what shows.

- Optimize: `/software-development-services` CSS 123.5 KB gz > budget 122 (find more page-only CSS, e.g. hl/wpa families or contact-flow trim). Phase 3 (lazy GTA CSS) and Phase 4 (public/data/cities.json 1 MB) not started; ask owner before each. Phase 1+2 not committed yet.

- GTA/industries-city removal (2026-11-28) not committed yet. The `/software-development-services` CSS budget item above is now solved (118 KB).

## Open after the 2026-11-27 page rewrite
- Look at every rewritten page at 1440 px (hero texts, cards and FAQs are 10-50% longer; a few cards grew more). Nothing was seen in a browser.
- Pages published in Admin override these code defaults: re-save the wording there too.
- Contact content was edited on main while the branch contact-partner-page has a new Contact page: expect a merge conflict in lib/cms/content/company.ts.
- Physical Marketing says printing/production is done in India (my assumption): confirm.

## Open after the 2026-11-28 hiring glow
- Look at the real Hiring board once with a login and 2-3 tagged people (card glow, hover edge light, drag and drop, picked card ring, list row, profile panel). Only a fake board was seen.
- Not pushed / no version entry: add the entry in lib/version.ts and run build when the owner says push (same batch as the contact redesign and the hiring colour task).
- Dashboard (2026-11-28): the unused donut CSS (`.ads-card-donut`, `.ads-donut*`) is still in admin-shell.css; remove it in a clean-up task. Look at the real dashboard once after a login (not pushed, no version entry yet).

## Open after task 167 (RBAC + dashboard v2)
- BEFORE PUSH: the live database must have a login for `admin@we3vision.com` (and `parth@we3vision.com`); a login of any other e-mail stops working at once. Harsh@ keeps working (master). If Admin@ is missing, sign in as Harsh@ and create it in Admin access.
- Sign in once as each account and check: Parth sees only ticked screens (menu, dashboard, typing a forbidden address goes back to the dashboard with a note); a master cannot remove a master; Latest applications shows the right people.
- Run `npm run build` and add the version entry (lib/version.ts) when pushing; commit in one batch with the hiring glow, board and contact work (not pushed).
- Optional: let the team member change his own password; delete the unused donut CSS.
- Admin RBAC is live (v205). Task 168 (NOT pushed yet): Parth@ is a master admin, and a master can add any @we3vision.com user in Admin access (team member, screens ticked in 'Who can open what'). After the push: sign in as a master and add one test user, tick one screen, sign in as that user (incognito) and check the menu and the yellow 'no access' note. The saved rights of Parth@ (all 16 screens) in table Setting are now ignored (a master has no row) and disappear at the next save.
- A build made with `NEXT_DIST_DIR=.next-rel` (the other chat's release build) writes `.next-rel/` and reformats tsconfig.json; `.next-rel/` is not in .gitignore: add it.

## Open after the Careers form redo (2026-11-28, not pushed)
- Press "Apply now" once on a test database (or ask the owner to test on the dev site) and watch: the pass opens, 3.4 s later the train leaves, the page rides 12 s to Surat Junction, the chosen position is lit and the page centres it. Only the pieces were seen in the browser (the application writes a row).
- The HR questions of Admin > Careers > Setup and the fields skills / experience / salaries are no longer asked on the journey (only first name, e-mail, phone, city, status, position, date, notice, resume, slot). They still apply on the job page (/careers/[slug]) and the mobile form. Tell the owner if HR still wants them.
- The job page apply form (job-apply.tsx, "Apply now" on a job row) still asks the full name again: the owner said ask the name once; decide whether it should read the name given on the Careers journey.
- The name is a first name only now, so Admin > Careers shows first names for applications made on the journey.

## Open after v210 (type and spacing)
- Tailwind-sized text inside TSX: none found on the site pages. Phone/tablet CSS was done in v211 (`--phone`). Only the admin CSS was left out on purpose.
- The footer legal line is 14 px (a paragraph under 16 px); the blog masonry padding is 7 px (read by JS).
## Open after the dropdown + scroll bar unification (2026-11-29, not pushed)
- Admin > Careers > Hiring (hiring-desk.tsx, application-drawer.tsx) still had native <select> / <datalist> when this was written: the chat that rebuilds the Kanban board swaps them for <AdminSelect> / <GlassSuggest> (grep `<select` and `<datalist` in src/components/admin to confirm none is left).
- Not changed on purpose: the native date / time pickers in admin (`<input type="date|time|datetime-local">` in blog-form, job-form, interview-schedule-form, application-drawer: the browser draws that calendar, it cannot be styled; a custom picker would be a separate task) and the phone app select (site/mobile/app/lead-form.tsx: the phone's own picker is better there).
- Look at the real admin with data once (a menu inside the profile panel, a long list, a table with chip selects) and at a Firefox window (thin bar, no glass pill there).
- New rule: no box may set `scrollbar-width` / `scrollbar-color` (Chrome then ignores the glass bar of the GSB block); hide a bar with `::-webkit-scrollbar { display: none }` + `scrollbar-width: none` only on purpose.

## Open after the 2026-11-29 hiring desk width + split profile
- Look at the real Careers page once with a login at your own screen width (columns in view, text size, the blur + arrows at the edges, the profile split on the right, Layout menu: left / below / popup). Not pushed, no version entry yet.
- A bottom split is sticky at the bottom of the window and covers the lower part of the board while the page is scrolled to the top: scroll the page to see the cards above it (by design, like docked developer tools).
- The first column that scrolls under the blur edge is blurred on purpose; the arrows or the glass sideways bar move the board.

## Open after v215 (agent-ready)
- Owner decision: Content-Signal says ai-train=no (a preference, not a block). Change `CONTENT_SIGNAL` in `src/app/robots.txt/route.ts` if AI training should be allowed.
- The Markdown is made from the HTML the server sends (no JavaScript): pages that fill content only in the browser give less text. The phone pages (/m) are not converted.
- The WebMCP tools are only on the laptop layout. The MCP server card describes the existing content-submission server (login needed), not a public read-only server.
- Verify on the live site after deploy: `curl -H "Accept: text/markdown" https://www.we3vision.com/` and `curl -I https://www.we3vision.com/` (Link header).

## Open after the 2026-12-02 blog SEO pass
- Database articles are live in the database, but the public pages may show the old text until their cache refreshes; saving one article in Admin > Blog refreshes it. The 10 code articles go live with the next push.
- To reach 100 the rewritten articles need 800+ words (the length check is half-score at 300-799 words); the digital-services article needs a cover picture.

## Open after the blog posting hardening (2026-12-02)
- If an upload or save still fails on the live admin, read the exact new message (and Admin > Alerts: "Saving a blog article" / "Uploading a picture (admin)") to see the real cause. Needs a push to go live.
- Admin speed (v219): the biggest remaining gain is the database region (Supabase is in Sydney, ~370 ms per query). Move the project to Mumbai (ap-south-1) or Singapore and update DATABASE_URL / DIRECT_URL (owner action). Also open: the admin still loads the whole website CSS (globals.css, 222 KB) in the browser.

## Blog repair (2026-12-03)
- Done: all 68 articles score 100 (2026-12-03). The 12 code articles go live with a push.
- The AI agents playbook quotes McKinsey and Gartner figures from before this task: not verified, the owner should check them against the sources.
- Admin upload/publish problem: needs the exact error or a signed-in try on the live admin.

## Late deploy (2026-12-03), resolved
- v219 (08:12 IST) and v220 (11:50 IST) went live only at about 12:07 IST. Cause not known (see hPanel > Deployments). After every push, check the live site itself before saying it is deployed.
- Blog save error found and fixed in v221 (pushed 2026-12-03 on the owner's order, live about 3 minutes later). Save one article on the live admin to confirm. The owner still has to say which of the 5 copies of 6-Month College Internship Program 2026 stays. Projects (30) and job roles reorder with the same slow transaction (actions/projects.ts, actions/jobs.ts).
- Branches (2026-12-03): every local and GitHub branch is already inside main except site-static-hero (1 commit of 2026-10-31, 251 behind, 11 conflicts): it removes the admin Pages editor and changes the Home hero. Not merged; waits for the owner's clear yes.
