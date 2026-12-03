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

function renderNode(node: Node, key: number): React.ReactNode {
  switch (node.type) {
    case "doc":
      return (
        <div key={key} className="prose prose-neutral max-w-none">
          {node.content?.map((c, i) => renderNode(c, i))}
        </div>
      );
    case "paragraph":
      return <p key={key}>{node.content?.map((c, i) => renderNode(c, i))}</p>;
    case "heading": {
      const level = Number(node.attrs?.level ?? 2);
      const Tag = (`h${Math.min(Math.max(level, 1), 6)}`) as keyof React.JSX.IntrinsicElements;
      return <Tag key={key}>{node.content?.map((c, i) => renderNode(c, i))}</Tag>;
    }
    case "bulletList":
      return <ul key={key}>{node.content?.map((c, i) => renderNode(c, i))}</ul>;
    case "orderedList":
      return <ol key={key}>{node.content?.map((c, i) => renderNode(c, i))}</ol>;
    case "listItem":
      return <li key={key}>{node.content?.map((c, i) => renderNode(c, i))}</li>;
    case "hardBreak":
      return <br key={key} />;
    case "image": {
      const src = availableImageUrl(String(node.attrs?.src ?? ""));
      if (!src) return null;
      return (
        <figure key={key}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={String(node.attrs?.alt ?? "")} loading="lazy" />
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
          node$ = <a href={href} target="_blank" rel="noopener noreferrer">{node$}</a>;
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
