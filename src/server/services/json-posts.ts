import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { PostStatus, PostType, type Prisma } from "@prisma/client";
import { availableImageUrl } from "@/lib/legacy-images";

type CollegeNewsItem = {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  cover: string;
  coverAlt: string;
  source?: string;
  body: string[];
};

type LegacyNewsItem = {
  slug: string;
  title: string;
  excerpt: string | null;
  publishedAt: string;
  collegeId?: string | null;
  coverImageUrl?: string | null;
  content: Prisma.JsonValue;
  contentText?: string;
  status: string;
};

export type JsonPostRecord = {
  id: string;
  type: PostType;
  title: string;
  slug: string;
  excerpt: string | null;
  content: Prisma.JsonValue;
  contentText: string | null;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  status: PostStatus;
  isFeatured: boolean;
  sdgs: number[];
  authorId: string;
  originCollegeId: string | null;
  reviewedById: string | null;
  reviewedAt: Date | null;
  submittedAt: Date | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  author: { name: string | null; image: string | null };
  collegeTags: { collegeId: string }[];
};

const inline = (line: string) =>
  line
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("**")
        ? { type: "text", text: part.slice(2, -2), marks: [{ type: "bold" }] }
        : { type: "text", text: part },
    );

const toTiptapDoc = (lines: string[]): Prisma.JsonValue => {
  const content: Record<string, unknown>[] = [];
  for (const line of lines) {
    if (line.startsWith("## ")) {
      content.push({ type: "heading", attrs: { level: 2 }, content: inline(line.slice(3)) });
    } else if (line.startsWith("- ")) {
      const item = { type: "listItem", content: [{ type: "paragraph", content: inline(line.slice(2)) }] };
      const last = content.at(-1);
      if (last?.type === "bulletList" && Array.isArray(last.content)) {
        last.content.push(item);
      } else {
        content.push({ type: "bulletList", content: [item] });
      }
    } else {
      content.push({ type: "paragraph", content: inline(line) });
    }
  }
  return { type: "doc", content } as unknown as Prisma.JsonValue;
};

const toPlainText = (lines: string[]) =>
  lines.map((l) => l.replace(/^(## |- )/, "").replaceAll("**", "")).join("\n");

function readJsonFile<T>(relativePath: string): T[] {
  const fullPath = path.join(process.cwd(), relativePath);
  if (!existsSync(fullPath)) return [];
  try {
    return JSON.parse(readFileSync(fullPath, "utf8")) as T[];
  } catch (err) {
    console.error(`Failed to read ${relativePath}:`, err);
    return [];
  }
}

let cachedPosts: JsonPostRecord[] | null = null;

function loadCollegeNewsDataset(
  relativePath: string,
  collegeId: string,
  authorName: string,
): JsonPostRecord[] {
  return readJsonFile<CollegeNewsItem>(relativePath).map((item): JsonPostRecord => {
    const publishedAt = new Date(item.publishedAt);
    const plainBody = toPlainText(item.body);
    return {
      id: `json-${collegeId}-${item.slug}`,
      type: PostType.NEWS,
      title: item.title,
      slug: item.slug,
      excerpt: item.excerpt,
      content: toTiptapDoc(item.body),
      contentText: item.source ? `${plainBody}\n\nSource: ${item.source}` : plainBody,
      coverImageUrl: `/assets/${collegeId}/news/${item.cover}`,
      coverImageAlt: item.coverAlt,
      status: PostStatus.PUBLISHED,
      isFeatured: false,
      sdgs: [],
      authorId: `json-${collegeId}-admin`,
      originCollegeId: collegeId,
      reviewedById: null,
      reviewedAt: publishedAt,
      submittedAt: publishedAt,
      publishedAt,
      createdAt: publishedAt,
      updatedAt: publishedAt,
      author: { name: authorName, image: null },
      collegeTags: [{ collegeId }],
    };
  });
}

/**
 * Loads published news items from committed JSON datasets in `prisma/` so
 * news renders even before the database is populated.
 */
export function getJsonFallbackPosts(): JsonPostRecord[] {
  if (cachedPosts) return cachedPosts;

  const ccsItems = loadCollegeNewsDataset("prisma/ccs-news-2025-2026.json", "ccs", "CCS Admin");
  const solItems = loadCollegeNewsDataset("prisma/sol-news-2026.json", "sol", "SOL Admin");

  const legacyItems = readJsonFile<LegacyNewsItem>("prisma/legacy-news.json")
    .filter((item) => item.status === PostStatus.PUBLISHED)
    .map((item): JsonPostRecord => {
      const collegeId = item.collegeId ?? null;
      const publishedAt = new Date(item.publishedAt);
      const coverImageUrl = availableImageUrl(item.coverImageUrl);
      return {
        id: `json-legacy-${collegeId ?? "auf"}-${item.slug}`,
        type: PostType.NEWS,
        title: item.title,
        slug: item.slug,
        excerpt: item.excerpt ?? null,
        content: item.content,
        contentText: item.contentText ?? "",
        coverImageUrl,
        coverImageAlt: coverImageUrl ? item.title : null,
        status: PostStatus.PUBLISHED,
        isFeatured: false,
        sdgs: [],
        authorId: "json-legacy-author",
        originCollegeId: collegeId,
        reviewedById: null,
        reviewedAt: publishedAt,
        submittedAt: publishedAt,
        publishedAt,
        createdAt: publishedAt,
        updatedAt: publishedAt,
        author: {
          name: collegeId ? `${collegeId.toUpperCase()} Admin` : "Office of University Relations",
          image: null,
        },
        collegeTags: collegeId ? [{ collegeId }] : [],
      };
    });

  cachedPosts = [...ccsItems, ...solItems, ...legacyItems];
  return cachedPosts;
}
