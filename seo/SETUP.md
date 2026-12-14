# Search Console, Bing, Analytics: setup (owner, about 30 minutes)

## 1. Google Search Console
1. Open https://search.google.com/search-console and add a **Domain** property: `we3vision.com`.
2. Google shows a TXT record. Add it in Hostinger: Domains > we3vision.com > DNS > TXT, name `@`.
3. After "Verified": Sitemaps > add `https://www.we3vision.com/sitemap.xml`.
4. URL inspection > each of the 7 country pages > Request indexing.

## 2. Bing Webmaster Tools
1. https://www.bing.com/webmasters > Import from Google Search Console.
2. Check that the sitemap is listed.
3. IndexNow (already in the code): set `INDEXNOW_KEY` in the Hostinger environment, then after a release run `npx tsx tools/seo-submit.ts`.

## 3. Google Analytics 4
1. https://analytics.google.com > create a property, then a Web data stream for https://www.we3vision.com.
2. Copy the Measurement ID (`G-...`) into the Hostinger environment as `NEXT_PUBLIC_GA_ID` and deploy again (it is read at build time).
3. The site then asks every visitor first; nothing is loaded before "Accept".
4. Admin > Events: mark `generate_lead`, `contact_email`, `contact_phone`, `contact_whatsapp` as key events.
5. Call booking: there is no booking link yet. Send the link (Calendly or similar) and it will be added.

## 4. Apex address
In Hostinger set `FORCE_WWW=1` so `we3vision.com` redirects to `www.we3vision.com`.

## Where the enquiries are
Admin > Leads. Each message carries the country and budget (contact page form) and the landing page.
