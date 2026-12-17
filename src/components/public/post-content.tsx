// Minimal Tiptap-JSON renderer for wireframe / read-only views.
// Handles the node types the wireframe editor emits: doc / paragraph / text /
// heading / bullet_list / list_item / hard_break, plus image and link from imported legacy news.
import * as React from "react";
import { availableImageUrl } from "@/lib/legacy-images";

type Node = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: Node[];
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
};

const SAFE_HREF = /^(https?:|mailto:)/i;

const HEADING_CLASSES: Record<number, string> = {
  1: "pt-4 font-display text-2xl font-bold text-navy md:text-3xl",
  2: "pt-4 font-display text-xl font-bold text-navy md:text-2xl",
  3: "pt-3 font-display text-lg font-bold text-navy md:text-xl",
};

function renderNode(node: Node, key: number): React.ReactNode {
  switch (node.type) {
    case "doc":
      return (
        <div key={key} className="space-y-5 text-[16px] leading-relaxed text-auf-text">
          {node.content?.map((c, i) => renderNode(c, i))}
        </div>
      );
    case "paragraph":
      return <p key={key} className="leading-relaxed">{node.content?.map((c, i) => renderNode(c, i))}</p>;
    case "heading": {
      const level = Math.min(Math.max(Number(node.attrs?.level ?? 2), 1), 6);
      const Tag = (`h${level}`) as keyof React.JSX.IntrinsicElements;
      const className = HEADING_CLASSES[level] ?? "pt-2 text-base font-bold text-navy";
      return <Tag key={key} className={className}>{node.content?.map((c, i) => renderNode(c, i))}</Tag>;
    }
    case "bulletList":
      return <ul key={key} className="list-disc space-y-2 pl-6">{node.content?.map((c, i) => renderNode(c, i))}</ul>;
    case "orderedList":
      return <ol key={key} className="list-decimal space-y-2 pl-6">{node.content?.map((c, i) => renderNode(c, i))}</ol>;
    case "listItem":
      return <li key={key} className="leading-relaxed">{node.content?.map((c, i) => renderNode(c, i))}</li>;
    case "hardBreak":
      return <br key={key} />;
    case "image": {
      const src = availableImageUrl(String(node.attrs?.src ?? ""));
      if (!src) return null;
      return (
        <figure key={key} className="w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={String(node.attrs?.alt ?? "")}
            loading="lazy"
            className="h-auto w-full"
          />
        </figure>
      );
    }
    case "text": {
      let node$ = (<>{node.text}</>) as React.ReactNode;
      for (const m of node.marks ?? []) {
        if (m.type === "bold") node$ = <strong>{node$}</strong>;
        if (m.type === "italic") node$ = <em>{node$}</em>;
        if (m.type === "code") node$ = <code>{node$}</code>;
        const href = String(m.attrs?.href ?? "");
        if (m.type === "link" && SAFE_HREF.test(href)) {
          node$ = (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-navy underline underline-offset-2 hover:text-navy-deep"
            >
              {node$}
            </a>
          );
        }
      }
      return <React.Fragment key={key}>{node$}</React.Fragment>;
    }
    default:
      return null;
  }
}

export function PostContent({ doc }: { doc: unknown }) {
  if (!doc || typeof doc !== "object") return null;
  return <>{renderNode(doc as Node, 0)}</>;
}
