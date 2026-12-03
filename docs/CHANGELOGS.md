# Changelogs

## 2026-12-03 - Pre-launch security fixes
- Dependencies: next 16.5.0, next-auth 5.0.0-beta.32, @auth/prisma-adapter 2.11.3, zod 4.6.7, Prisma CLI and client aligned at 7.10.1. Unused Tiptap packages removed. No critical advisories left; 3 high remain in the Prisma CLI's build-time `effect` dependency.
- 2601-next no longer has a built-in key: it works only when DEV_ACCESS_KEY (16+ characters) is set, and docker-compose.prod.yml now passes it to the container.
- Login lockout: 10 failed attempts per email (and for 2601-next as a whole) lock that path for 15 minutes.
- Seeding refuses to run without a SEED_PASSWORD of 12+ characters.
- Posts: college admins can never list other colleges' posts, unknown college tags are dropped, cover image URLs must be http(s).
- Added a CSP limited to base-uri, object-src and frame-ancestors, so it cannot block scripts, styles, images or embeds.
- auf_backup.dump and .claude/settings.local.json are no longer tracked (still in git history).

## 2026-12-03 - Home page buttons
- Fixed dead home page buttons: CTA Apply now (admissions application guide), Contact us (Connect directory) and hero slider How to Apply.

## 2026-12-03 - Colleges 2nd wave and contact update
- Colleges: CAS (durations, dean, chairs), CBA (6 programs list trimmed to the doc, history, contact, Mock Travel Counter, topnotchers), CCJE (vision, mission, goals, learning outcomes, history, leadership), CEA (BS CpE and BS ECE descriptions), CED (majors, 4-5 years, PCCT link, facilities, topnotchers, directory), CON (organizations, directory, topnotcher fixes and 2016-2025), SOL (vision, mission, history), SOM (history, admissions email).
- New "College Directory" section, per-college "Part of AUF since" (`establishedYear`), program `curriculumSummary` and `admissionsUrl`, history sub-headings via "## ".
- University contact is now (+63-45) 625-2888 / universityrelations@auf.edu.ph (footer, chatbot, office blocks keep their own locals). President card (About) shows the name only, without credentials or profile bullets. Footer contact is phone, email and the aufconnect Facebook icon (Connect@AUF link, LinkedIn and mail icons removed).
- Left as is: PAASCU levels, Talk with GD avatar (no person photo supplied), CEA photos and videos, CED affiliations, SOM admissions.

## 2026-12-03 - Temporary launch countdown
- All public pages rewrite to a countdown (public/countdown) until 2026-12-04 08:00 PH time, then the site opens by itself. /admin, /login, /2601-next and /api stay open. Remove the lock in src/middleware.ts and public/countdown after launch.

## 2026-11-08 - Sustainability articles 19-20
- Added the Friendship Highway tree conservation dialogue and the 13th HCU Conference in Thailand (both SDG 17). Text verified against the PDFs.
- Articles take an optional `embed` (src, title): a player shown already loaded right under the cover, full width, 16:9, no buttons. Used for the HCU Facebook reel. Section-level embeds stay click-to-load.

## 2026-11-08 - Sustainability articles 16-18
- Added Free Chinese Mandarin Training (SDG 4), Opening Doors for Women (SDG 5) and E-APA Scholarship (SDG 5). Source: WEB CONTENT_TQM (SDG) UPDATED 11082026.xlsx rows 18-20; text verified against the PDFs.
- Moving Greener now has its BYD vehicle photo as cover.
- Mandarin article: the PDF's "[add date]" placeholder is filled with August 1, 2026 (from the program poster).

## 2026-11-03 - Revision fixes
- Fixed 404 and dead links: college Apply now and footer, Academic Programs and Calendar, Admissions menu hashes, university footer About and Admissions links, campus map (Google Maps, new tab), quick links (Library, Directory).
- Mobile: admissions, SDG ranking and calendar tables scroll instead of clipping; college tab strip scrolls from the left; registrar and topnotcher badges wrap; header is nearly opaque so text no longer shows through.
- College pages: text and buttons use a legible color on any brand color (CBA, CED).
- Organization cards no longer stretch neighbours and open one at a time. Alumni Stay Connected buttons are design-only. About menu gains Leadership and Organizational Charts. External links open in a new tab.
- Security: new SSO users start inactive; sessions re-check active status and role on every read; Google sign-in requires a verified email; health endpoint no longer returns error details; Vatican feed ids and links are validated; baseline security headers added.

## 2026-11-03
- Added Sustainability Initiatives section under News and Events (list page with featured carousel, SDG and topic filters; article pages with full-image cover, tags, and JSON-LD). Initial articles: community health outreach, HIV and reproductive health seminars, no smoking policy.
- News and Events nav item is now a dropdown.
- Added 5 more Sustainability Initiatives articles (non-discrimination commitment with video, safe spaces, maternity and paternity benefits, education outreach, Kapampangan studies). Articles can now have a video, bullet lists, or no photo.
- Scaffolded Sustainability Initiatives articles 9-15 as drafts (hidden in production) with image and text-verification helper scripts.
