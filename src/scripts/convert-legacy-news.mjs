// One-off: convert the legacy news2 phpMyAdmin dump into prisma/legacy-news.json for import-legacy-news.mjs.
// Usage: node src/scripts/convert-legacy-news.mjs <path-to-news2.sql>
import { readFileSync, writeFileSync } from "node:fs";

const OUT = "prisma/legacy-news.json";
const PUBLISH_FROM = "2014-01-01";

// Old site pages stored in the news table; they are not articles and already live in src/data.
const STATIC_TITLE =
  /^(brief history|history|vision.*|mission.*|curricular programs|contact information|facilities.*|organizations|academic information|achievements|student achievements|list of faculty|faculty and staff|general .*|application procedure|article not found)$/i;

// Legacy topic ids that map to a single college; used only as a scoring hint.
const TOPIC_HINT = { 2: "cas", 3: "cba", 4: "ccs", 5: "ccje", 6: "ced", 7: "cea", 8: "camp", 9: "som", 10: "con", 11: "sol" };
const TOPIC_WEIGHT = 2;
const MIN_SCORE = 4;

// Confucius Institute news is university-wide even when it mentions a school or college.
const UNIVERSITY_TITLE = /confucius|CI.AUF/i;

// Content keywords per college; all-caps acronyms are matched case-sensitively.
const KEYWORDS = {
  camp: ["allied medical", "physical therap", "occupational therap", "PT/OT", "pharmac", "medical technolog", "medtech", "radiologic", "radtech", "PAMET", "PT board", "OT board", "PT exam", "OT exam", "PT/OT"],
  cas: ["arts and science", "psycholog", "mass communication", "communication arts", "biology", "psychometrician", "CAS"],
  cba: ["business and accountancy", "accountancy", "CPA", "certified public accountant", "business administration", "hotel and restaurant", "HRM", "hospitality", "tourism", "culinary", "gastronom", "entrepreneur", "marketing", "CBA"],
  ccje: ["criminal justice", "criminolog", "CCJE"],
  ccs: ["computer studies", "computer science", "information technology", "multimedia arts", "hackathon", "programming", "CCS"],
  cea: ["engineering", "engineer", "architecture", "architect", "CEA"],
  ced: ["college of education", "teacher education", "licensure examination for teachers", "elementary education", "secondary education", "CED"],
  con: ["nursing", "nurse", "CON"],
  sol: ["school of law", "college of law", "bar exam", "lawyer", "juris doctor", "law student", "law dean", "legal clinic", "AUFSOL"],
  som: ["school of medicine", "college of medicine", "physician licensure", "medical board", "doctor of medicine", "physicians", "med students", "medical students", "APMC", "SOM"],
  gs: ["graduate school", "doctoral", "dissertation", "master's degree"],
  is: ["integrated school", "high school", "grade school", "senior high", "junior high", "basic education"],
};

const ENTITIES = {
  nbsp: " ", amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", rsquo: "’", lsquo: "‘",
  rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…", bull: "•",
  middot: "·", deg: "°", copy: "©", reg: "®", trade: "™", ntilde: "ñ",
  Ntilde: "Ñ", eacute: "é", aacute: "á", iacute: "í", oacute: "ó", uacute: "ú",
  Eacute: "É", ccedil: "ç", uuml: "ü", ouml: "ö", auml: "ä", frac12: "½",
};

// Windows-1252 code points for bytes 0x80-0x9f, used to undo double-encoded UTF-8.
const CP1252 = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
const toByte = (ch) => {
  const code = ch.charCodeAt(0);
  const idx = CP1252.indexOf(ch);
  return idx >= 0 ? 0x80 + idx : code;
};
const CONT = `[\u0080-\u00bf${CP1252}]`;
const MOJIBAKE = new RegExp(`[\u00c2-\u00df]${CONT}|[\u00e0-\u00ef]${CONT}{2}`, "g");
const fixMojibake = (s) =>
  s.replace(MOJIBAKE, (m) => {
    const out = Buffer.from([...m].map(toByte)).toString("utf8");
    return out.includes("�") ? m : out;
  });

const decode = (s) =>
  s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
    if (e[0] !== "#") return ENTITIES[e] ?? m;
    const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return Number.isFinite(code) ? String.fromCodePoint(code) : m;
  });

// Parses the INSERT tuples of the dump into arrays of column values.
function parseRows(sql) {
  const rows = [];
  const unescape = { n: "\n", r: "\r", t: "\t", 0: "\0" };
  for (const m of sql.matchAll(/INSERT INTO `news2` \([^)]*\) VALUES\s*/g)) {
    let i = m.index + m[0].length;
    while (sql[i] === "(") {
      i++;
      const vals = [];
      for (;;) {
        while (sql[i] === " ") i++;
        if (sql[i] === "'") {
          let v = "";
          for (i++; ; i++) {
            const c = sql[i];
            if (c === "\\") v += unescape[sql[++i]] ?? sql[i];
            else if (c === "'" && sql[i + 1] === "'") v += sql[i++];
            else if (c === "'") break;
            else v += c;
          }
          vals.push(v);
          i++;
        } else {
          const start = i;
          while (sql[i] !== "," && sql[i] !== ")") i++;
          const raw = sql.slice(start, i).trim();
          vals.push(raw === "NULL" ? null : raw);
        }
        if (sql[i++] === ")") break;
      }
      rows.push(vals);
      while (/[\s,]/.test(sql[i])) i++;
    }
  }
  return rows.map(([sid, title, time, hometext, bodytext, topic, thumbnail, hidden]) => ({
    sid: Number(sid), title: fixMojibake(title ?? ""), time, hometext: fixMojibake(hometext ?? ""), bodytext: fixMojibake(bodytext), topic: Number(topic), thumbnail, hidden: hidden === "1",
  }));
}

// Maps an old-site image path to its future location under public/legacy.
function legacyImageUrl(src) {
  if (!src) return null;
  const path = src
    .split(/["'\s]/)[0]
    .replace(/\\/g, "/")
    .replace(/^https?:\/\/(www\.)?auf\.edu\.ph/i, "")
    .replace(/^\/+/, "");
  if (!/^images\/.+\.(jpe?g|png|gif|webp)$/i.test(path)) return /^https:\/\//.test(src) ? src : null;
  return `/legacy/${path}`;
}

// Converts legacy HTML into a Tiptap doc limited to the node types PostContent renders.
function htmlToDoc(html) {
  const root = [];
  const lists = []; // { node, item } open list stack
  let inline = [];
  let heading = 0;
  let skip = 0;
  const marks = { bold: 0, italic: 0 };
  const links = [];

  const target = () => (lists.length && lists.at(-1).item ? lists.at(-1).item.content : root);
  const currentMarks = () => [
    ...(marks.bold ? [{ type: "bold" }] : []),
    ...(marks.italic ? [{ type: "italic" }] : []),
    ...(links.at(-1) ? [{ type: "link", attrs: { href: links.at(-1) } }] : []),
  ];
  const pushText = (text) => {
    const prev = inline.at(-1);
    const m = currentMarks();
    if (prev?.type === "text" && JSON.stringify(prev.marks ?? []) === JSON.stringify(m)) prev.text += text;
    else inline.push(m.length ? { type: "text", text, marks: m } : { type: "text", text });
  };
  const flush = () => {
    // Double hard breaks were the old site's paragraph separator.
    const groups = [[]];
    inline.forEach((n, idx) => {
      if (n.type === "hardBreak" && inline[idx + 1]?.type === "hardBreak") return;
      if (n.type === "hardBreak" && inline[idx - 1]?.type === "hardBreak") groups.push([]);
      else groups.at(-1).push(n);
    });
    for (const g of groups) {
      while (g[0]?.type === "hardBreak") g.shift();
      while (g.at(-1)?.type === "hardBreak") g.pop();
      if (g[0]?.type === "text") g[0].text = g[0].text.trimStart();
      if (g.at(-1)?.type === "text") g.at(-1).text = g.at(-1).text.trimEnd();
      const content = g.filter((n) => n.type !== "text" || n.text);
      if (!content.some((n) => n.type === "text" && n.text.trim())) continue;
      target().push(
        heading ? { type: "heading", attrs: { level: heading }, content } : { type: "paragraph", content },
      );
    }
    inline = [];
  };

  for (const [tok, closing, tag, attrs] of html.matchAll(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z0-9]+)([^>]*)>|[^<]+/g)) {
    const name = tag?.toLowerCase();
    const attr = (key) => attrs?.match(new RegExp(`${key}\\s*=\\s*["']?([^"'\\s>]+)`, "i"))?.[1];
    if (!tag) {
      if (skip || tok.startsWith("<!--")) continue;
      const text = decode(tok).replace(/\s+/g, " ");
      if (text.trim() || inline.length) pushText(text);
      continue;
    }
    if (["script", "style", "object", "noscript", "title"].includes(name)) {
      skip += closing ? -1 : 1;
      continue;
    }
    if (skip) continue;
    if (["strong", "b"].includes(name)) marks.bold += closing ? -1 : 1;
    else if (["em", "i"].includes(name)) marks.italic += closing ? -1 : 1;
    else if (name === "a") {
      if (closing) links.pop();
      else links.push(/^(https?:|mailto:)/i.test(attr("href") ?? "") ? decode(attr("href")) : null);
    } else if (name === "br") inline.push({ type: "hardBreak" });
    else if (name === "img") {
      const src = legacyImageUrl(decode(attr("src") ?? ""));
      if (src) {
        flush();
        target().push({ type: "image", attrs: { src, alt: decode(attr("alt") ?? "") } });
      }
    } else if (["iframe", "embed"].includes(name) && !closing) {
      const src = attr("src") ?? "";
      if (/youtube\.com/i.test(src)) {
        flush();
        const href = src.replace(/^\/\//, "https://").replace("/embed/", "/watch?v=").replace("/v/", "/watch?v=");
        target().push({ type: "paragraph", content: [{ type: "text", text: "Watch the video", marks: [{ type: "link", attrs: { href } }] }] });
      }
    } else if (/^h[1-6]$/.test(name)) {
      flush();
      heading = closing ? 0 : Number(name[1]) <= 2 ? 2 : 3;
    } else if (["ul", "ol"].includes(name)) {
      flush();
      if (closing) {
        const done = lists.pop();
        if (done?.node.content.length) target().push(done.node);
      } else lists.push({ node: { type: name === "ul" ? "bulletList" : "orderedList", content: [] }, item: null });
    } else if (name === "li" && lists.length) {
      flush();
      const list = lists.at(-1);
      if (closing) {
        if (list.item?.content.length) list.node.content.push(list.item);
        list.item = null;
      } else {
        if (list.item?.content.length) list.node.content.push(list.item);
        list.item = { type: "listItem", content: [] };
      }
    } else if (["td", "th"].includes(name) && closing) pushText(" | ");
    else if (["p", "div", "blockquote", "center", "table", "tr", "tbody"].includes(name)) {
      if (name === "tr" && closing) inline = trimCellSeparator(inline);
      flush();
    }
  }
  flush();
  while (lists.length) {
    const done = lists.pop();
    if (done.item?.content.length) done.node.content.push(done.item);
    if (done.node.content.length) target().push(done.node);
  }
  return { type: "doc", content: root };
}

function trimCellSeparator(nodes) {
  const last = nodes.at(-1);
  if (last?.type === "text") last.text = last.text.replace(/(\s*\|\s*)+$/, "");
  return nodes;
}

const docText = (node) =>
  node.type === "text" ? node.text
    : node.type === "hardBreak" ? "\n"
    : (node.content ?? []).map(docText).join(["doc", "bulletList", "orderedList", "listItem"].includes(node.type) ? "\n" : "");

const cleanTitle = (t) =>
  decode(t)
    .replace(/(?<=[a-z])\?(?=[a-z])/gi, "’")
    .replace(/\?(?=\d{2}\b)/g, "’")
    .replace(/\s+/g, " ")
    .trim();

const slugify = (s) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80).replace(/-$/, "");

const excerptOf = (text, max = 220) => {
  const flat = text.replace(/\s+/g, " ").replace(/\.{3}$/, "").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, flat.lastIndexOf(" ", max))}…`;
};

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const MATCHERS = Object.entries(KEYWORDS).map(([id, words]) => [
  id,
  words.map((w) => new RegExp(`\\b${escapeRe(w)}`, /^[A-Z/]+$/.test(w) ? "g" : "gi")),
]);

// Scores each college by keyword hits (title adds 3); body-only mentions of several colleges mean university-wide.
function classify(title, text, topic) {
  if (UNIVERSITY_TITLE.test(title)) return null;
  const scores = MATCHERS.map(([id, res]) => {
    const inTitle = res.some((re) => (title.match(re) ?? []).length > 0);
    let score = inTitle ? 3 : 0;
    for (const re of res) score += Math.min((text.match(re) ?? []).length, 3);
    if (score && TOPIC_HINT[topic] === id) score += TOPIC_WEIGHT;
    return { id, score, inTitle };
  }).sort((a, b) => b.score - a.score);
  const [best, second] = scores;
  const mentioned = scores.filter((s) => s.score).length;
  if (best.score < MIN_SCORE || best.score < second.score * 1.5) return null;
  return best.inTitle || mentioned < 3 ? best.id : null;
}

const [sqlPath] = process.argv.slice(2);
if (!sqlPath) {
  console.error("Usage: node src/scripts/convert-legacy-news.mjs <path-to-news2.sql>");
  process.exit(1);
}

const rows = parseRows(readFileSync(sqlPath, "utf8"));
const items = [];
let skipped = 0;
for (const r of rows) {
  const title = cleanTitle(r.title ?? "");
  if (!title || STATIC_TITLE.test(title)) {
    skipped++;
    continue;
  }
  const content = htmlToDoc(r.bodytext ?? "");
  const contentText = docText(content).replace(/\n{2,}/g, "\n").trim();
  const firstImage = content.content.find((n) => n.type === "image")?.attrs.src ?? null;
  const coverImageUrl = legacyImageUrl(r.thumbnail) ?? firstImage;
  // Drop the leading body image when it repeats the cover shown above the article.
  if (content.content[0]?.type === "image" && content.content[0].attrs.src === coverImageUrl) content.content.shift();
  const publishedAt = `${r.time.replace(" ", "T")}+08:00`;
  items.push({
    legacySid: r.sid,
    title,
    slug: `${slugify(title)}-${r.sid}`,
    excerpt: excerptOf(contentText),
    publishedAt,
    status: !r.hidden && r.time >= PUBLISH_FROM ? "PUBLISHED" : "ARCHIVED",
    collegeId: classify(title, contentText, r.topic),
    coverImageUrl,
    content,
    contentText,
  });
}

writeFileSync(OUT, `${JSON.stringify(items, null, 1)}\n`);
const tally = (key) => items.reduce((acc, i) => ({ ...acc, [i[key] ?? "university"]: (acc[i[key] ?? "university"] ?? 0) + 1 }), {});
console.log(`${rows.length} rows, ${skipped} static pages skipped, ${items.length} written to ${OUT}`);
console.log("status:", tally("status"));
console.log("college:", tally("collegeId"));
