# 29 — Admin panel: mobile application plan (2026-12-23)

**Goal:** phone par admin panel ek application (app) jevu dekhay ane chale, ane je kam laptop par thay chhe te **badhu** mobile thi thai shake.
**Kem vaparvu:** chat ma lakho **"M2 kar"**. Ek vakhate ek task. Task puru thay etle screenshot + check, pachhi tame "push" kaho tyare live.

---

## 1. Kevi rite banshe (nakki karela nirnay)

| Vat | Nirnay | Kem |
|---|---|---|
| Alag app ke same panel? | **Same panel, same URL** (`/admin/...`). Phone par alag dekhav | Ek j code, ek j data, ek j login. Be jagyae kam nahi |
| Laptop par shu badlashe? | **Kai nahi** | Badhi navi styling phone query ni andar j |
| Phone query (ek j jagyae) | `@media (max-width: 900px), (max-height: 500px) and (pointer: coarse)` | Phone, aadu phone, ubhu tablet |
| Navi CSS | `src/styles/admin-app.css` (navi file), prefix `aap-` | Juni CSS ne hath nahi |
| Navi components | `src/components/admin/app/` | Badhu ek folder ma |
| Install | Phone ni home screen par icon (PWA) | Play Store / App Store ni jarur nathi |
| Data / server | Actions, database, login rules **badlashe nahi** (M30 sivay) | Suraksha e j rahe |

> Project no niyam "desktop only" chhe. **Admin panel mate owner e chhoot aapi chhe (2026-12-23).** Public website par aa lagu nathi padtu.

## 2. App no dekhav (kai jagyae shu)

```
┌──────────────────────────────┐
│ ← Screen nu naam      🔔  +  │  UPAR: app bar (sticky)
├──────────────────────────────┤
│ [chips / filters  ⇆ scroll]  │  FILTERS: ek line
│                              │
│ ┌──────────────────────────┐ │  VACHCHE: cards ni list
│ │ Card: naam, 2 line, tag  │ │  (table kyay nahi)
│ └──────────────────────────┘ │
│                   [ Save ]   │  FORM ma: niche sticky Save
├──────────────────────────────┤
│ Home  Careers  Leads  Alerts  Menu │  NICHE: tab bar (angutha pase)
└──────────────────────────────┘
```

| Jagya | Shu rahe |
|---|---|
| App bar (upar) | Back button (andar na page par), screen nu naam, alerts bell, screen nu mukhya button (+ Add) |
| Tab bar (niche) | **Home, Careers, Leads, Alerts, Menu**. Je screen no access na hoy te tab na dekhay, eni jagyae bijo aave (Blog / Projects) |
| Menu (niche thi ubhi thati sheet) | Badha screens group pramane, tamaru naam, Account security, View website, Sign out, version |
| Detail (application, AI draft) | Akhi screen, upar back, niche action buttons |
| Options / filters / confirm | Niche thi sheet (popup nahi) |
| Lambi samjan vala paragraph | Phone par chhupava (ⓘ button thi vanchay) |

## 3. Badha task mate na niyam (Global Constraints)

- Laptop no dekhav jarak pan na badlay (task pachhi 1440px screenshot sarkhavvo).
- Button / tap jagya ≥ 44px. Input nu lakhan ≥ 16px (nahi to iPhone zoom kare). Label ≥ 14px. Font Poppins.
- Koi page aadu (horizontal) scroll na thay; fakt chips ni line scroll thay.
- Hover par j dekhatu kai pan na rahe (phone ma hover nathi).
- Colour theme variables thi (`--th`, `--ts`), violet/pink hard-code nahi.
- Server actions ma admin check ane zod validation jem chhe tem; koi secret client ma nahi.
- Bhare code `lazy.tsx` thi, sheet kholo tyare j load.
- Har task na ante: `npx tsc --noEmit`, `npx eslint`, `npm run guard`; phase na ante `npm run build` + `node tools/perf-budget.mjs`.
- Check 3 size par: **360×800** (nanu Android), **390×844** (iPhone), **820×1180** (tablet). Plus 1440×900 (laptop same chhe ke nahi).

## 4. Khas dhyan (Review Focus)

1. Member jene amuk j screen no access chhe: tab bar ane Menu ma bija screen na dekhava joie, khali tab na rahe.
2. Lambu naam / email / job title (60+ akshar): card tute nahi, `…` aave.
3. Form bharta keyboard khule: Save button ane chalu input chhupai na jay.
4. Android no back button: khuli sheet bandh thay, app bandh na thay; sachvya vagar no form puchhe.
5. Net dhimu ke bandh: button be var dabay nahi, "No connection" saaf dekhay, lakhelu kharab na thay.

---

## 5. Task list

> **Status 2026-12-23:** M0–M29 thai gaya (local sample data par check). M31 ma asli phone ni tapas ane push baki; M30 tamari ha par. Ketlak task plan karta saadi rite thaya: confirm box phone no potano; M17 ma photo grid ni jagyae list cards; M19 ma editor niche (sheet nahi); M22 ane M25 ma juna j fields / checkboxes (khulta section ke switch nahi); M29 ma halko fade + refresh button (slide / kheencho-refresh nahi).

`[ ]` baki · `[~]` adadhu · `[x]` puru

### Phase 0 — Tayari

**[x] M0. Login page**
Files: `login-screen.tsx`, `admin.css`. Ek column, photo chhupayelo — code lakhayo chhe, **check ane commit baki**.
Kam: upar ni phone query lagavvi, 3 size par check.

**[x] M1. Test karvani jagya**
Kam: sample data valu temporary page (fakt dev ma, commit nahi) ane `tools/shot.mjs` thi 3 size na screenshot. Asli login check mate main folder ni `.env` joie (secret copy nahi karvanu).
Puru: ek command thi koi pan screen no phone screenshot male.

**[x] M2. Paayo (foundation)**
Files: navi `src/styles/admin-app.css`; `src/app/admin/layout.tsx` (import + `viewport`: `viewport-fit=cover`, theme colour).
Kam: page padding, heading size, cards full width, grids 1 column, input/button size, notch mate safe-area, aadu scroll bandh, website no glass scrollbar ane bhare background halko.
Puru: badha 28 page phone par vanchi shakay (haju app jevu nahi).

### Phase 1 — App no dhancho

**[x] M3. Upar no app bar**
Files: navi `app/app-bar.tsx`, `admin-shell.tsx`. Naam `admin-menu.ts` mathi; andar na page par back.

**[x] M4. Niche no tab bar**
Files: navi `app/tab-bar.tsx`. Access pramane tabs, badges (navi applications, leads, alerts). Phone par sidebar chhupay.

**[x] M5. Menu sheet**
Files: navi `app/menu-sheet.tsx`. `ADMIN_GROUPS` + `canSee` (yadi ek j rahe). Sign out, Account security, View website, version.
Puru (M3–M5): phone thi badha screen par javay; sidebar ni koi vastu khovai nathi.

**[x] M6. Common parts (ek var banavo, badhe vaparo)**
Files: navi `app/sheet.tsx`, `app/confirm.tsx`, `app/toast.tsx`, `app/save-bar.tsx`, `app/page-head.tsx`; `line-strip.tsx` ne common banavvu.
Kam: bottom sheet (back button thi bandh), delete mate confirm sheet (`window.confirm` ni jagyae, phone par), niche sticky Save, chips ni line.

### Phase 2 — Roj na kam

**[x] M7. Dashboard (Home)**
Files: `dashboard-view.tsx`. 2×2 number cards, navi applications ane leads ni list, niche badha screen na app-icon tiles.

**[x] M8. Careers: applications**
Files: `careers/page.tsx`, `hiring-desk.tsx`, `board-strip.tsx`.
Kam: upar stats ni ek scroll line; job chips; search + "Filter" sheet (star, training, resume, seats); board ni jagyae **step na tabs** (New, Contacted, Shortlisted…) ane nichhe cards; list view ma table ni jagyae cards; 4 upar na buttons "⋯" ma.
Dhyan: phone par **drag-drop chalto nathi** → card par "Move to…" sheet.
Puru: koi pan applicant no step 2 tap ma badlay.

**[x] M9. Application ni vigat**
Files: `application-drawer.tsx`.
Kam: akhi screen; upar naam + Call / WhatsApp / Email / Resume na mota buttons; niche Details, Notes, Interview, Messages, Timeline na tabs; step badalvanu niche sticky; aagal/pachhal applicant na buttons; 150px label column → upar niche.

**[x] M10. Ek sathe ghana select + seat picker**
Kam: card dabavi rakho (ke "Select") → niche action bar (step, tag, delete). `seat-picker.tsx` phone ni pahodai ma besadvu.

**[x] M11. Leads**
Files: `leads/page.tsx`. Card, "new" tag, Call / WhatsApp / Email buttons, read ane delete (confirm sathe — atyare confirm nathi).

**[x] M12. Alerts**
Files: `alerts/page.tsx`, `alert-copy.tsx`, `alert-recheck.tsx`. Level chips, nana cards (tap karo to vigat khule), WhatsApp settings band box ma.

### Phase 3 — Hiring na baki screen

**[x] M13. Job openings** — `careers-jobs.tsx`: card, open/close switch, "⋯" sheet (edit, copy, link share, move, delete), "+" button.
**[x] M14. New / Edit job** — `job-form.tsx`: section pramane ek column, niche sticky Save, sachvya vagar back dabavo to puchhe.
**[x] M15. Interview schedule** — `careers/interviews/page.tsx`, `interview-schedule-form.tsx`: divas ni aadi line, niche te divas na slots; settings "Edit times" sheet ma.
**[x] M16. Careers setup (questions)** — `careers-setup.tsx`: darek question ek card, khule tyare edit, upar/niche button.

### Phase 4 — Website content

**[x] M17. Projects (list, add, edit)** — `projects-list.tsx`, `project-form.tsx`, `image-field.tsx`, `gallery-field.tsx`: 2 column photo cards, camera / gallery thi upload, progress dekhay, photo na buttons hamesha dekhay. (Photo upload pehla j nano thai jay chhe.)
**[x] M18. Blog (list, add, edit)** — `blog-list.tsx`, `blog-form.tsx`, `blog-preview.tsx`: list card; editor ma "Write | Preview | Settings" tabs; mota text box; niche Save / Publish.
**[x] M19. Team** — `team-manager.tsx`: department pramane list, person sheet ma edit, office preview alag button par (fakt kholo tyare load).
**[x] M20. Industrial Training** — `training-manager.tsx`: course na khulta-bandh thata cards, fee na 3 khana, niche sticky Save.

### Phase 5 — AI

**[x] M21. AI Submissions (list, vigat, edit)** — status chips; vigat ma "Preview | Fields | History" tabs; niche Approve / Reject / Edit. `submission-*.tsx`, `fields-editor.tsx`.
**[x] M22. AI Instructions** — `ai-instructions-form.tsx`: type pramane khulta section, sticky Save.
**[x] M23. AI Integrations + Connect screen** — `ai-integrations.tsx`, `consent-card.tsx`: connection cards, copy button, revoke confirm; Allow screen phone par.
**[x] M24. AI Guide** — upar section chips, table → list, code box andar j scroll.

### Phase 6 — Access ane system

**[x] M25. Admin access** — `access-panel.tsx`: person cards, person kholo to screens na on/off switch, navo user sheet, login photo.
**[x] M26. Account security** — `two-step-panel.tsx`: QR ane code phone par. Phone par j setup karo to QR scan na thay, etle **"Copy key" / authenticator ma kholo** button.
**[x] M27. Versions** — timeline cards, juna version bandh.

### Phase 7 — Sachi app

**[x] M28. Home screen par install**
Files: `public/app/admin.webmanifest` (`start_url` ane `scope` = `/admin`, `display: standalone`), 192 / 512 / maskable icons (logo mathi), admin layout ma link, Menu ma "Install app" (iPhone mate 2 step ni samjan).
Puru: icon dabavo to browser bar vagar khule. iPhone par app ma ek var pharithi login karvu pade ("Remember for 30 days" tick karvu).

**[x] M29. App jevo anubhav**
Kam: page badalta halko slide, loading skeletons, tap par dabavani asar, refresh button / kheencho-refresh, back gesture, "No internet" screen. **Admin page cache nahi thay** (andar personal data chhe).

**[ ] M30. Phone par notification (optional, pehla puchhvanu)**
Navi application / lead / alert aave to phone par message. Joie: service worker, database ma navi table, Hostinger ma nava keys (tame nakhsho). iPhone par fakt install kari hoy to (iOS 16.4+). Atyare WhatsApp alerts chhe j.

**[~] M31. Chhelli tapas ane release**
Niche no page chart badho bharvo, asli phone par (Android + iPhone) login kari check, laptop sarkhavvo, build + budget + tests, version, push.

---

## 6. Page chart (ek pan page baki nahi)

| # | Page | Task |
|---|---|---|
| 1 | `/admin/login` | M0 |
| 2 | `/admin` | M7 |
| 3 | `/admin/careers` | M8, M9, M10 |
| 4 | `/admin/careers/interviews` | M15 |
| 5 | `/admin/careers/jobs` | M13 |
| 6 | `/admin/careers/jobs/new` | M14 |
| 7 | `/admin/careers/jobs/[id]` | M14 |
| 8 | `/admin/careers/setup` | M16 |
| 9 | `/admin/leads` | M11 |
| 10 | `/admin/alerts` | M12 |
| 11 | `/admin/projects` | M17 |
| 12 | `/admin/projects/new` | M17 |
| 13 | `/admin/projects/[id]` | M17 |
| 14 | `/admin/blog` | M18 |
| 15 | `/admin/blog/new` | M18 |
| 16 | `/admin/blog/[id]` | M18 |
| 17 | `/admin/team` | M19 |
| 18 | `/admin/industrial-training` | M20 |
| 19 | `/admin/ai-submissions` | M21 |
| 20 | `/admin/ai-submissions/[id]` | M21 |
| 21 | `/admin/ai-submissions/[id]/edit` | M21 |
| 22 | `/admin/ai-instructions` | M22 |
| 23 | `/admin/ai-integrations` | M23 |
| 24 | `/admin/connect` | M23 |
| 25 | `/admin/ai-guide` | M24 |
| 26 | `/admin/access` | M25 |
| 27 | `/admin/security` | M26 |
| 28 | `/admin/versions` | M27 |

Loading ane error screens (`loading.tsx`, `error.tsx`): M29.

## 7. Aa plan ma shu **nathi**

Fakt atyare admin ma je chhe te j mobile par aave chhe. Nava feature (jem ke website ni contact details badalvani Settings screen, ke page no text edit karvo) alag kam chhe.

## 8. Kram

M0 → M1 → M2 → M3–M6 (dhancho) → M7–M12 (roj na kam, ahi sudhi ma app vaparva jevi) → M13–M27 → M28–M31.
M2 thi M6 kram ma j karva; te pachhi na screens game te kram ma thai shake.
