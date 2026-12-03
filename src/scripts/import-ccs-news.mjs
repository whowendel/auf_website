// One-off: publish the curated 2025-2026 CCS Facebook highlights from prisma/ccs-news-2025-2026.json.
// Usage: node src/scripts/import-ccs-news.mjs (skips posts whose slug already exists).
import "dotenv/config";
import { readFileSync } from "node:fs";
import pkg from "@prisma/client";
const { PrismaClient } = pkg;
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const AUTHOR_EMAIL = "ccs.admin@auf.edu.ph";
const COLLEGE_ID = "ccs";

const toMariaDbUrl = (url) => (url ?? "").replace(/^mysql:\/\//, "mariadb://");
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(toMariaDbUrl(process.env.DATABASE_URL)) });

// Splits "**bold**" runs into Tiptap text nodes.
const inline = (line) =>
  line
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("**")
        ? { type: "text", text: part.slice(2, -2), marks: [{ type: "bold" }] }
        : { type: "text", text: part },
    );

// Converts body lines ("## " heading, "- " bullet, else paragraph) into a Tiptap doc.
const toDoc = (lines) => {
  const content = [];
  for (const line of lines) {
    if (line.startsWith("## ")) {
      content.push({ type: "heading", attrs: { level: 2 }, content: inline(line.slice(3)) });
    } else if (line.startsWith("- ")) {
      const item = { type: "listItem", content: [{ type: "paragraph", content: inline(line.slice(2)) }] };
      const last = content.at(-1);
      if (last?.type === "bulletList") last.content.push(item);
      else content.push({ type: "bulletList", content: [item] });
    } else {
      content.push({ type: "paragraph", content: inline(line) });
    }
  }
  return { type: "doc", content };
};

const toText = (lines) => lines.map((l) => l.replace(/^(## |- )/, "").replaceAll("**", "")).join("\n");

const author = await prisma.user.findUnique({ where: { email: AUTHOR_EMAIL } });
if (!author) {
  console.error(`Author ${AUTHOR_EMAIL} not found - run the seed first.`);
  process.exit(1);
}

const items = JSON.parse(readFileSync("prisma/ccs-news-2025-2026.json", "utf8"));
for (const item of items) {
  const exists = await prisma.post.findUnique({
    where: { originCollegeId_slug: { originCollegeId: COLLEGE_ID, slug: item.slug } },
  });
  if (exists) {
    console.log(`skip  ${item.slug}`);
    continue;
  }
  const publishedAt = new Date(item.publishedAt);
  await prisma.post.create({
    data: {
      type: "NEWS",
      title: item.title,
      slug: item.slug,
      excerpt: item.excerpt,
      content: toDoc(item.body),
      contentText: `${toText(item.body)}\n\nSource: ${item.source}`,
      coverImageUrl: `/assets/ccs/news/${item.cover}`,
      coverImageAlt: item.coverAlt,
      status: "PUBLISHED",
      authorId: author.id,
      originCollegeId: COLLEGE_ID,
      reviewedById: author.id,
      reviewedAt: publishedAt,
      submittedAt: publishedAt,
      publishedAt,
      createdAt: publishedAt,
      collegeTags: { create: [{ collegeId: COLLEGE_ID }] },
      approvals: { create: [{ actorId: author.id, action: "PUBLISH", createdAt: publishedAt }] },
    },
  });
  console.log(`added ${item.slug}`);
}
await prisma.$disconnect();
