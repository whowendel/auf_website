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
