// 把霜晨月（Hexo + matery）的旧文转成新站 Markdown
// 用法：node .tmp-convert3.mjs <slug> [--dry]
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fromHtml } from "hast-util-from-html";

const BLOG = "D:\\workbuddy_data\\2026-11-23-13-37-15\\blog";
const BASE = "C:/Users/AVS17500/Documents/deepseek-harness/default-workspace/blog-redeploy/deploy";

const POSTS = {
  "mei-ju": { dir: "2020/12/19/java/mei-ju", slug: "20201219-mei-ju", date: "2020-12-19", tags: ["Java", "枚举"] },
  "mian-xiang-dui-xiang": { dir: "2021/03/07/java/mian-xiang-dui-xiang", slug: "20210307-mian-xiang-dui-xiang", date: "2021-03-07", tags: ["Java", "面向对象"] },
  "shu-zu": { dir: "2021/03/20/java/shu-zu", slug: "20210320-shu-zu", date: "2021-03-20", tags: ["Java", "数组"] },
  "huo-qu-shu-ju-ku-lian-jie": { dir: "2021/03/27/jdbc/huo-qu-shu-ju-ku-lian-jie", slug: "20210327-huo-qu-shu-ju-ku-lian-jie", date: "2021-03-27", tags: ["Java", "JDBC"] },
  "io-liu": { dir: "2020/12/16/java/io-liu", slug: "20201216-io-liu", date: "2020-12-16", tags: ["Java", "IO"] },
  "jdbc-de-gai-shu": { dir: "2021/03/27/jdbc/jdbc-de-gai-shu", slug: "20210327-jdbc-gai-shu", date: "2021-03-27", tags: ["Java", "JDBC"] },
  "xian-cheng": { dir: "2020/12/23/java/xian-cheng", slug: "20201223-xian-cheng", date: "2020-12-23", tags: ["Java", "并发"] },
};

const key = process.argv[2];
const dry = process.argv.includes("--dry");
const cfg = POSTS[key];
if (!cfg) {
  console.error("未知文章：" + key + "\n可选：" + Object.keys(POSTS).join(", "));
  process.exit(1);
}

/* ---------- 取正文 ---------- */
function sliceBody(html) {
  const marker = html.indexOf('id="articleContent"');
  if (marker < 0) throw new Error("找不到 articleContent");
  const start = html.indexOf(">", marker) + 1;
  const re = /<\/?div\b/gi;
  re.lastIndex = start;
  let depth = 1;
  let m;
  while ((m = re.exec(html))) {
    depth += m[0].startsWith("</") ? -1 : 1;
    if (depth === 0) return html.slice(start, m.index);
  }
  throw new Error("正文没有闭合");
}

/* ---------- 小工具 ---------- */
const esc = (s) => s.replace(/\\/g, "\\\\").replace(/([`*_\[\]])/g, "\\$1");
const textOf = (node) => (node.value ? node.value : (node.children || []).map(textOf).join(""));
const cls = (node) => (node.properties && typeof node.properties.className === "string" ? node.properties.className : Array.isArray(node.properties?.className) ? node.properties.className.join(" ") : "");

function inline(nodes) {
  return nodes
    .map((n) => {
      if (n.type === "text") return esc(n.value.replace(/\u200b/g, "").replace(/\s+/g, " "));
      if (n.type !== "element") return "";
      const kids = inline(n.children || []);
      switch (n.tagName) {
        case "strong": case "b": return `**${kids}**`;
        case "em": case "i": return `*${kids}*`;
        case "del": case "s": return `~~${kids}~~`;
        case "code": return "`" + textOf(n) + "`";
        case "u": return `<u>${kids}</u>`;
        case "br": return " ";
        case "a": {
          const href = n.properties?.href || "";
          if (!href || href.startsWith("#") || href.startsWith("javascript:")) return kids;
          return `[${kids}](${href})`;
        }
        case "img": return imgMarkdown(n);
        case "span": return n.properties?.className?.includes?.("token") || /token/.test(cls(n)) ? esc(textOf(n)) : kids;
        default: return kids;
      }
    })
    .join("");
}

/* ---------- 图片 ---------- */
const images = []; // {src, out}
function imgMarkdown(node) {
  const src = node.properties?.src || "";
  const alt = node.properties?.alt || `图 ${images.length + 1}`;
  if (!src) return "";
  const found = images.find((x) => x.src === src);
  if (found) return `![${alt}](${found.out})`;
  const ext = ((src.match(/\.([a-z0-9]+)(\?|$)/i) || [])[1] || "png").toLowerCase();
  const short = cfg.slug.replace(/^\d{8}-/, "").slice(0, 6); const name = `${cfg.date.replace(/-/g, "")}-${short}-${String(images.length + 1).padStart(2, "0")}.${ext}`;
  const out = `/images/${name}`;
  images.push({ src, out, alt, name });
  return `![${alt}](${out})`;
}

/* ---------- 代码块 ---------- */
function fence(code, lang) {
  const runs = [...code.matchAll(/`{3,}/g)].map((m) => m[0].length);
  const len = Math.max(3, ...runs.map((r) => r + 1));
  return "`".repeat(len) + lang + "\n" + code.replace(/\n+$/, "") + "\n" + "`".repeat(len);
}

/* ---------- 表格 ---------- */
function tableBlock(node) {
  const rows = [];
  const walk = (n) => {
    if (n.type === "element" && n.tagName === "tr") {
      rows.push({
        cells: (n.children || []).filter((c) => c.tagName === "th" || c.tagName === "td").map((c) => inline(c.children || []).replace(/\|/g, "\\|").replace(/\s+/g, " ").trim() || " "),
        head: (n.children || []).some((c) => c.tagName === "th"),
      });
      return;
    }
    for (const c of n.children || []) walk(c);
  };
  walk(node);
  if (!rows.length) return "";
  const width = Math.max(...rows.map((r) => r.cells.length));
  const pad = (r) => [...r, ...Array(width - r.length).fill(" ")];
  const head = pad(rows[0].cells);
  const body = rows.slice(1).map((r) => pad(r.cells));
  return [head, head.map(() => " --- "), ...body].map((r) => "|" + r.join("|") + "|").join("\n");
}

/* ---------- 块级 ---------- */
function block(nodes, ctx = {}) {
  const out = [];
  for (const n of nodes) {
    if (n.type === "text") {
      const t = n.value.replace(/\u200b/g, "").replace(/\s+/g, " ").trim();
      if (t) out.push(esc(t));
      continue;
    }
    if (n.type !== "element") continue;
    const kids = n.children || [];
    switch (n.tagName) {
      case "h1": case "h2": case "h3": case "h4": case "h5": case "h6": {
        const level = Math.min(6, Number(n.tagName[1]) + 1);
        out.push("#".repeat(level) + " " + inline(kids).replace(/\*\*/g, "").trim());
        break;
      }
      case "p": {
        const t = inline(kids).trim();
        if (t) out.push(t);
        break;
      }
      case "pre": {
        const codeNode = kids.find((k) => k.tagName === "code") || n;
        const lang = (cls(codeNode).match(/language-([\w+-]+)/) || cls(n).match(/language-([\w+-]+)/) || [])[1] || "";
        out.push(fence(textOf(codeNode), lang));
        break;
      }
      case "blockquote": out.push(kids.map((k) => block([k]).join("\n")).join("\n").split("\n").map((l) => (l ? "> " + l : ">")).join("\n")); break;
      case "ul": case "ol": {
        const items = kids.filter((k) => k.tagName === "li");
        const lines = items.map((li, i) => {
          const body = block(li.children || []).join(" ").replace(/\s+/g, " ").trim();
          return (n.tagName === "ol" ? `${i + 1}. ` : "- ") + body;
        });
        out.push(lines.join("\n"));
        break;
      }
      case "table": { const t = tableBlock(n); if (t) out.push(t); break; }
      case "hr": out.push("---"); break;
      case "figure": { const b = block(kids); if (b) out.push(b.join("\n")); break; }
      case "img": { const m = imgMarkdown(n); if (m) out.push(m); break; }
      case "div": case "section": case "article": { const b = block(kids, ctx); if (b) out.push(b.join("\n\n")); break; }
      case "span": case "a": case "strong": case "em": case "code": case "u": case "sup": case "sub": {
        const t = inline([n]).trim();
        if (t) out.push(t);
        break;
      }
      case "br": break;
      default: {
        const b = block(kids, ctx);
        if (b) out.push(b.join("\n\n"));
      }
    }
  }
  return out;
}

/* ---------- 主流程 ---------- */
const file = path.join(BASE, cfg.dir.replace(/\//g, "\\"), "index.html");
const html = fs.readFileSync(file, "utf8");
const title = (html.match(/<title>([^<|]+)/) || [])[1]?.trim() || key;
let body = sliceBody(html);
// 旧文开头的习题引导块（如果有）
body = body.replace(/^\s*<p>\s*本文所对应的习题[\s\S]*?<\/blockquote>/i, "");
const tree = fromHtml(body, { fragment: true });
// 去掉和页面标题重复的开头 h1（旧站正文里又写了一遍标题）
const firstEl = tree.children.find((n) => n.type === "element");
if (firstEl && firstEl.tagName === "h1" && textOf(firstEl).replace(/\s/g, "") === title.replace(/\s/g, "")) {
  tree.children.splice(tree.children.indexOf(firstEl), 1);
}
const md = block(tree.children)
  .join("\n\n")
  .replace(/[ \t]+\n/g, "\n")
  .replace(/\n{3,}/g, "\n\n")
  .trim();

const plain = md.replace(/```[\s\S]*?```/g, " ").replace(/[#>*`\[\]()!_|-]/g, " ").replace(/\s+/g, " ").trim();
const summary = plain.slice(0, 60).replace(/[，。；：、]$/, "") + "…";
const fm = ["---", `title: ${title}`, `date: ${cfg.date}`, `tags: [${cfg.tags.join(", ")}]`, `summary: ${summary}`, "draft: false", "---"].join("\n");
const outFile = path.join(BLOG, "src", "content", "blog", `${cfg.slug}.md`);

const stat = {
  标题: (md.match(/^#{2,6} /gm) || []).length,
  代码块: (md.match(/^`{3,}/gm) || []).length / 2,
  表格: (md.match(/^\|.*\|\n\| *---/gm) || []).length,
  图片: images.length,
  字数: plain.length,
};
console.log(JSON.stringify({ 文件: `${cfg.slug}.md`, ...stat, 标题文本: title }));
if (images.length) console.log("图片:", images.map((i) => `${i.src} → ${i.out}`).join("\n  "));
if (dry) {
  console.log("\n--- 前 40 行 ---\n" + md.split("\n").slice(0, 40).join("\n"));
} else {
  fs.writeFileSync(outFile, fm + "\n\n" + md + "\n", "utf8");
  console.log("已写入 " + outFile + "（" + Math.round(fs.statSync(outFile).size / 1024) + "KB）");
  for (const img of images) {
    const from = path.join(BASE, img.src.replace(/^\//, ""));
    const to = path.join(BLOG, "public", "images", img.name);
    if (!fs.existsSync(from)) { console.log("缺图: " + from); continue; }
    fs.copyFileSync(from, to);
  }
  console.log("图片已复制 " + images.length + " 张到 public/images");
}
