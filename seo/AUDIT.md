# Module 0 audit of https://www.we3vision.com (2026-12-15)

Read-only. Method: all 178 unique sitemap URLs fetched from the live site (desktop), 9 also with an iPhone user agent; speed with `tools/perf-run.mjs` (lab, phone, slow 4G, median of 3).

## Setup found
- Next.js 16 App Router on Hostinger; push to `main` deploys.
- Public pages are prerendered with revalidation (ISR). Content: code defaults in `src/lib/cms/content/*`, a published Admin (database) version overrides them; blog posts come from the database and code.
- Phones get separate pages under `src/app/(m)/m/*` through a rewrite in `src/proxy.ts`. Sitemap: `src/app/sitemap.ts`; robots: `src/app/robots.txt/route.ts`; meta: `src/lib/cms/page-route.tsx`.

## What is fine
All 178 URLs return 200; unknown address returns 404; no page is noindex; every page has a title (none over 60 characters), a description, exactly one H1 and a self canonical; no `<img>` without `alt`; Open Graph image everywhere; trailing slash and http redirect once; layout shift is near zero.

## Speed (lab, phone, slow 4G). INP cannot be measured in a lab; PageSpeed API daily quota was used up.
| Page | LCP | CLS | Blocking time |
|---|---|---|---|
| Home | 1.8 s | 0.004 | 150 ms |
| /webdev | 3.1 s | 0.024 | 182 ms |
| /software-development-company-usa | 3.6 s | 0.004 | 163 ms |
| Blog post | 2.2 s | 0 | 0 ms |

## Issues
### Critical
1. **Page text sits outside `<main>`, in hidden streamed blocks.** `LazyHydrate` (`src/components/site/lazy-hydrate.tsx`) wraps sections in Suspense, so the server sends them after `</main>` inside `<div hidden>` and a script moves them. The text is in the HTML, but readers without JavaScript (many AI crawlers) may treat it as hidden. Proven effect: the Markdown copy (`Accept: text/markdown`) of the USA page has only 84 words, the hero, out of about 1,000.

### High
2. **Country pages share 47-59% of their text** with each other (services cards, process, tools, industries). Closest pairs: Australia/New Zealand 46%. Risk of being treated as near-duplicates.
3. **Country pages have no case studies, price guidance, team or confirmed contract/payment/data terms** (see OPEN-QUESTIONS.md).
4. **Hreflang is wrong:** 37 pages declare six English country versions that all point to the same address; the real country pages have none.
5. **Three old misspelled URLs are linked from every page** (they 308 redirect): `/headless-CMS-devlopment-services`, `/custom-wordpress-devlopment-services`, `/custom-woocommerce-devlopment`.
6. **LCP above 2.5 s** on the USA country page and /webdev (slow 4G).
7. **Five near-identical blog posts** `6-month-college-internship-program-2026` to `-5`: same title and H1 (cannibalisation).
8. **https://we3vision.com (no www) answers 200** instead of redirecting (`FORCE_WWW` is not set on the host). Canonicals point to www, which limits the harm.

### Medium
- `/internship-in-surat` is listed twice in the sitemap; only 92 of 179 entries have `lastmod`.
- Heading levels are skipped on 8 pages (including the Germany page).
- 5 descriptions over 160 characters.
- `og:locale` is `en_IN` and `<html lang="en">` on every page, country pages too.
- 22 of 81 blog posts are for students; 32 pages in total are about internships or training.
- Phone and desktop text differ on /webdev, /mobile, /ai, /seo, /about (for example /ai 2,443 words desktop, 1,674 phone). Google indexes the phone version.
- FAQPage schema on 116 pages: harmless, but no rich result should be expected.

## Keyword overlap (check in Search Console before acting)
- Home, `/software-company-in-surat`, `/software-development-services` and `/webdev` all target "software / web development company in Surat".
- `/internship-in-surat`, `/industrial-training/*`, the 5 duplicate posts and intern job pages all target internship queries.
- `/software-development-company-usa` and `/software-development-services` can both answer "offshore software development company".

## Plan
1. **Module 1:** fix the hidden-section rendering (keep the lazy animation, keep text inside `<main>`), then re-test Markdown; fix old links, duplicate sitemap entry and lastmod, heading order, long descriptions; speed for /webdev and country pages; www redirect (one setting on Hostinger).
2. **Module 2:** one data file per country, one layout; reciprocal hreflang only between the country pages; footer switcher already exists.
3. **Module 3:** rewrite the country pages from your drafts, after the open questions are answered.
4. Modules 4-11 as written in the master prompt.

## Module 1 result (branch seo-global, not pushed, not deployed)
Done and checked on a local production build:
- Page text is inside `<main>` again (`<Activity>` instead of `<Suspense>` in `lazy-hydrate.tsx`). Markdown copy of the USA page: 84 -> 1,091 words. Sections still hydrate only when scrolled to; no console errors on Germany, /webdev, /seo, home.
- Old misspelled links are rewritten when the saved menus are read.
- Sitemap lists each address once.
- Country pages (US, UK, AU, CA, NZ) have their own `og:locale`.
- 5 descriptions shortened to 160 characters or less.
- The heading in the phone mockup of the services block is no longer an `<h4>` (same look).

Still open:
- Heading order in decorative mockups on /custom-wordpress-development-services, /shopify-development-services, /graphics, /seo, /brand-identity, /brand-video-production, /internship-in-surat.
- LCP of /webdev (3.1 s) and the country pages (3.6 s): not improved and not re-measured on a comparable server.
- `lastmod` stays only where the date is real (blog, jobs); no made-up dates.
- https://we3vision.com without www: set `FORCE_WWW=1` in the Hostinger environment (owner).

## Module 11 result (local production build, 2026-12-15)
- 180 sitemap pages: 0 blocked from indexing, 0 broken internal links, hreflang reciprocal on all 7 country pages, no [CONFIRM] text on any page.
- Still failing: 4 copies of /blog/6-month-college-internship-program-2026 (same title). They are rows in the live database; merging needs the owner's yes and 301s.
- Not measured again: Core Web Vitals and phone layout. Do it on the live site after deploy.
- Unit tests 193 pass, build passes, security guard and size budget pass.

## Re-check of all modules (2026-12-15, local production build, 178 pages)
| Check | Live before | After |
|---|---|---|
| Pages with status 200, one H1, valid JSON-LD, OG/Twitter, image alt | all | all |
| Heading level skips | 6 pages | 0 |
| Pages whose FAQ schema answers were missing from the page | 6 or more | 0 |
| Pages without BreadcrumbList | 12 (home + jobs) | home only |
| Service pages whose tab text was not in the server HTML | 4 | 0 |
| Country pages | 671-914 words | 797-1067 words, 20-25% shared |
| seo-audit | 176 OK | 178 OK, 0 errors, 0 broken links |
| Phone, slow 4G LCP (USA, web development, WooCommerce) | not measured | 1.68 s / 1.09 s / 1.13 s |

Not checked: real-user Core Web Vitals (needs Search Console), a full accessibility audit, outside schema validators.
