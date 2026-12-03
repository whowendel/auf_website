# Activity Log

## 2026-12-03 - CCS news highlights from Facebook (2025-2026)

Source: facebook.com/ccsdragons, ~370 posts reviewed (Jan 2025 to Dec 2026); 10 picked with the user.

- `prisma/ccs-news-2025-2026.json`: 10 curated articles (title, excerpt, body lines, original post date, source link). Names kept per user approval.
- `public/assets/ccs/news/*.webp`: one cover per article, converted from the full-size Facebook photo (max 1600px wide).
- `src/scripts/import-ccs-news.mjs`: inserts them as PUBLISHED CCS `NEWS` posts by `ccs.admin@auf.edu.ph`; skips existing slugs, so it is safe to re-run.

- Imported on 2026-12-03; all 10 pages under `/c/ccs/posts/*` return 200 with covers.

DB fix (local XAMPP MariaDB 10.4, the project's DB; Prisma provider is `mysql`, CLAUDE.md's "Postgres" is outdated):
- Cause: the `auf` user from `DATABASE_URL` did not exist in XAMPP, so every login got "Access denied". The `auf_website` database and its data were intact.
- Created `'auf'@'localhost'` with the `.env` password and `ALL` on `auf_website`.
- Several `mysql.*` system tables (Aria) were corrupted from unclean shutdowns; ran `REPAIR TABLE` on all of them. The repair dropped 3 bad rows in `mysql.db`; re-granted phpMyAdmin's `pma` access to `phpmyadmin.*`.
- DB has no `_prisma_migrations` table (built with `db push`), but `prisma migrate diff` shows no schema drift.

Notes:
- Post renderer has no image/link nodes, so only the cover photo shows and the Facebook source link is stored in `contentText` only.
- Always stop MySQL from the XAMPP Control Panel to avoid the table corruption above.

## 2026-12-03 - Pre-launch security fixes

Commits 33a6fd9..23a9047 on tqm-part1 (not pushed).

- `package.json`, `package-lock.json`: `npm audit fix`, Prisma packages aligned at 7.10.1, unused Tiptap removed, version floors raised to the patched versions.
- `src/config/build.ts`, `src/server/auth/auth.ts`: 2601-next hardcoded fallback key removed, provider disabled without DEV_ACCESS_KEY; lockout via new `src/lib/rate-limit.ts` (in-memory, single instance only).
- `docker-compose.prod.yml`: passes DEV_ACCESS_KEY to the web container.
- `prisma/seed.ts`: requires SEED_PASSWORD (12+ chars).
- `src/server/services/posts.ts`: admin list scope spread last; college tags filtered by `isValidCollegeId`. `src/server/validators/post.ts`: cover URL must be http(s).
- `next.config.ts`: CSP header (base-uri, object-src, frame-ancestors only).
- `.gitignore`: `*.dump`, `*.sql.gz`, `.claude/settings.local.json`; dump and settings removed from the index.
- Verified: typecheck clean, build passes, lint has no new errors (8 errors already in untouched files), production smoke test (headers, admin redirect, old key rejected, lockout), dev render of all public pages.
- Still open (manual): rewrite git history to remove the dump, reset the 13 leaked accounts, rotate NEXTAUTH_SECRET, set DEV_ACCESS_KEY, strong DB passwords, NEXTAUTH_URL, keep port 3000 behind TLS.

## 2026-11-04 - Sustainability article layout pass

- `layout.tsx`: Playfair Display loaded as a variable font (dropped `weight`) to work around a Turbopack `next/font/google` build error.
- `sustainability-card.tsx`: larger `SdgChip`; new `large` variant (icon + number + title) used in the article hero.
- `sustainability-browser.tsx`: removed the Topics tag filter row; SDG filter only.
- `[slug]/page.tsx`: article column widened from `max-w-3xl` to `max-w-5xl`.
- `sustainability-article-body.tsx`:
  - Single photos keep natural shape (capped height, centered); groups share one crop ratio with 2/3-column grids; photos open full size.
  - Tables: roomier cells, title column shows bold title with muted date/venue, link cells labelled by site ("Facebook post") instead of "Post 1".

## 2026-11-03 - Student Discipline Handbook download & Academic Scholarships copy update

- `src/data/student-services.json`:
  - Added download link for `AUF College Student Handbook` under `Our Services` > `Student Discipline` sub-section pointing to `https://bit.ly/AUFCollegeStudentHandbook` with access restriction note (@auf.edu.ph account required).
  - Updated `Scholarships and Grants` > `Academic Scholarships (College and University Scholars)` sub-section text to revised copy.
- `src/data/student-services.ts`: updated `OfficeItemSection` type to support `download` and `downloads` (`OfficeItemDownload`).
- `student-service-affairs.tsx`: rendered download button and access restriction disclaimer in section cards.

## 2026-10-04 - OSAFA content update

Source: `temp_docs/WEB CONTENT_OSAFA.xlsx` (OSAFA and ADDITIONAL SECTIONS tabs).

- `src/data/student-services.json`: renamed office to Office of Student Affairs and Financial Aid (navLabel OSAFA), new tagline and Purpose, replaced Responsibility/Authority/Inter-Relationships/Standards/Physical Facilities with Our Services, Scholarships and Grants, OSAFA Staff, Contact Us.
- `src/data/student-services.ts`: added optional `sections` to `OfficeItem`.
- `student-service-affairs.tsx`: renders `item.sections` inside the accordion.
- `nav-data.ts`: label OSAFA, fixed missing leading slash in the href.

Pending:
- Scholarships e-brochure download (file not yet available; sheet had a placeholder).
- `admissions.json` still references a "Student Affairs Office" with `sao@auf.edu.ph`; confirm if it should become OSAFA / `osafa@auf.edu.ph`.

## 2026-11-03 - Sustainability Initiatives section

Source: `C:\Users\Username\Downloads\TQM Articles\WEB CONTENT_TQM (SDG).xlsx` plus Article 1-3 folders. 3 of 15 rows had content; the other 12 are not published yet.

- New routes: `/news-events/sustainability-initiatives` (featured carousel, SDG and tag filters, card grid) and `/[slug]` (editorial article, cover shown uncropped, JSON-LD and keywords for crawlers). Cards open in a new tab.
- Data: `src/data/sustainability.json` + `sustainability.ts`. Images resized to max 1600px JPEG in `public/assets/sustainability/<slug>/`.
- `nav-data.ts`: News and Events is now a dropdown (All News & Events, Sustainability Initiatives).
- `inner-page-hero.tsx`: optional `children` slot.
- To add an article: add an entry to `sustainability.json`, drop images in `public/assets/sustainability/<slug>/`.

Pending:
- No publish dates (the Excel has none), so none are shown.
- Article 3 photo #4 is missing from the folder numbering.
- Rows 5 (AVP video) and 10 ("embed if possible") need a decision.

## 2026-11-03 - Sustainability Initiatives: articles 4-8

- Added: Non-Discrimination Commitment (with AVP video), Safe Spaces (text from Excel row 6), Maternity and Paternity Benefits, Education Outreach 2025-2026, Kapampangan Studies (IKS).
- AVP video (60s, 140 MB source) re-encoded to 720p H.264 (6.7 MB) with a poster frame in `public/assets/sustainability/non-discrimination-commitment/`.
- Model: `cover` is optional (SDG-colored placeholder when no photo), new optional `video` and section `bullets`.
- Articles 5 and 6 have no images. New articles are not featured, so the carousel still shows the first 3.
- Image-to-section pairing was inferred from file names (e.g. "ACSI Seminar on AI" under AI Automation Workshop).

## 2026-11-03 - Source grounding pass and splash fix

- Removed agent-written fields: `excerpt`, `category`, image `alt`, hero subtitle. Excerpt is now the first source paragraph; alt is the article title or section heading; tags match the Excel META DATA column exactly.
- Verified every paragraph, heading and bullet against the PDFs and Excel text (0 mismatches). Restored source wording I had changed (for example "last June 8, 9, & 16", "November 07", STAP heading with its parenthetical).
- Spelling typos fixed after review: Angeleenean, accomodation (tag), caesarian.
- `splash-screen.tsx`: seen-flag moved from sessionStorage (per tab) to a session cookie so new tabs do not replay the animation.

## 2026-11-03 - Sustainability Initiatives: scaffolding for articles 9-15

- Excel rows 10-16 added to `sustainability.json` as `draft` entries (title, SDGs, tags, Excel notes in `sourceNote`). Article 15 also has its text from Excel D16.
- Drafts show only outside production (Draft badge on cards, banner on the page); production hides them and their routes 404.
- `scripts/sustainability-image.mjs` (resize image, print JSON entry) and `scripts/verify-sustainability-text.py` (verbatim check against a source text).
- Teammate guide: `docs/sustainability-articles-guide.md` (not committed, per docs rule).

## 2026-11-03 - Typo pass

- `sustainability.json`: Angeleenean -> Angelenean (Safe Spaces), caesarian -> caesarean (Maternity and Paternity), accomodation -> accommodation (article 15 tag). Wording otherwise unchanged.

## 2026-11-03 - Revision fixes and security pass

- Source: AUF Website Content and Revisions.pdf. Plan: `docs/revision-fix-plan.md`.
- Contrast helper `readableAccent` / `textOn` in `src/lib/color.ts`, used by microsite header and contact.
- Security: found that Google SSO users were created active (schema default true) and the "set inactive" branch never ran; JWT sessions ignored deactivation. Fixed in `auth.ts` (adapter createUser, jwt callback DB check). Open item: `_mk` fallback key in `src/config/build.ts` is a hardcoded super-admin credential; needs owner decision.
- Not verified visually: horizontal-scroll audit (B3) and the footer "links stop working" report (A8).
