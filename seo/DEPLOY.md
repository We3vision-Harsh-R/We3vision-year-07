# Deploy and rollback

## Before
1. `git fetch`, merge `origin/main` into `seo-global`, resolve conflicts.
2. `npx tsc --noEmit`, `npx eslint src`, `npx vitest run`, `npm run build`, `npm run guard`.
3. Version entry in `src/lib/version.ts`, note in `brain/08-task-history.md`.
4. Start the build and run `npm run seo:check -- http://localhost:<port>`.

## Deploy (only after the owner says yes)
Push to `main` and the tag. Hostinger builds; it can take 10 to 25 minutes.

## After
- [ ] The 7 country pages, /privacy-policy-new-zealand and the 2 new articles return 200.
- [ ] `npm run seo:check -- https://www.we3vision.com`.
- [ ] Send one test enquiry from the contact page; check Admin > Leads shows country and landing page.
- [ ] `npx tsx tools/seo-submit.ts`.

## Rollback
`git revert --no-edit <first-new-commit>^..<last-new-commit>` on main, then push. No database change was made, so nothing else to undo.
