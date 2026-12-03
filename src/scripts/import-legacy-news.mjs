// One-off: import prisma/legacy-news.json (from convert-legacy-news.mjs) as NEWS posts.
// Usage: node src/scripts/import-legacy-news.mjs (skips posts whose slug already exists).
import "dotenv/config";
import { readFileSync } from "node:fs";
import pkg from "@prisma/client";
const { PrismaClient } = pkg;
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const UNIVERSITY_AUTHOR = "our@auf.edu.ph";

const toMariaDbUrl = (url) => (url ?? "").replace(/^mysql:\/\//, "mariadb://");
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(toMariaDbUrl(process.env.DATABASE_URL)) });

// College news is authored by that college's seeded admin; university-wide news by the super admin.
const authorEmail = (collegeId) => (collegeId ? `${collegeId}.admin@auf.edu.ph` : UNIVERSITY_AUTHOR);
const authors = new Map();
async function authorFor(collegeId) {
  const email = authorEmail(collegeId);
  if (!authors.has(email)) authors.set(email, await prisma.user.findUnique({ where: { email } }));
  return authors.get(email);
}

const items = JSON.parse(readFileSync("prisma/legacy-news.json", "utf8"));
let added = 0;
let skipped = 0;
for (const item of items) {
  const collegeId = item.collegeId ?? null;
  const exists = await prisma.post.findFirst({ where: { originCollegeId: collegeId, slug: item.slug } });
  if (exists) {
    skipped++;
    continue;
  }
  const author = await authorFor(collegeId);
  if (!author) {
    console.error(`Author ${authorEmail(collegeId)} not found - run the seed first.`);
    process.exit(1);
  }
  const publishedAt = new Date(item.publishedAt);
  await prisma.post.create({
    data: {
      type: "NEWS",
      title: item.title,
      slug: item.slug,
      excerpt: item.excerpt,
      content: item.content,
      contentText: item.contentText,
      coverImageUrl: item.coverImageUrl,
      coverImageAlt: item.coverImageUrl ? item.title : null,
      status: item.status,
      authorId: author.id,
      originCollegeId: collegeId,
      reviewedById: author.id,
      reviewedAt: publishedAt,
      submittedAt: publishedAt,
      publishedAt,
      createdAt: publishedAt,
      ...(collegeId ? { collegeTags: { create: [{ collegeId }] } } : {}),
      approvals: {
        create: [{ actorId: author.id, action: item.status === "PUBLISHED" ? "PUBLISH" : "ARCHIVE", createdAt: publishedAt }],
      },
    },
  });
  added++;
}
console.log(`added ${added}, skipped ${skipped} existing`);
await prisma.$disconnect();
