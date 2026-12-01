// 一次性迁移脚本：把旧 Hexo 站的两篇离散数学笔记反推成 Markdown，图片下载到 public/images。
// 用法：node .tmp-migrate/migrate.mjs <slug> [--dry]
import fs from "node:fs";
import path from "node:path";
import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";

const POSTS = {
  "20201220-命题逻辑": {
    file: "2020/12/20/%E7%A6%BB%E6%95%A3%E6%95%B0%E5%AD%A6/%E5%91%BD%E9%A2%98%E9%80%BB%E8%BE%91",
    out: "20201220-ming-ti-luo-ji.md",
    title: "命题逻辑",
    date: "2020-12-20T00:00:00+08:00",
    summary:
      "离散数学笔记：命题与真值、联结词、等价与蕴含、对偶式、范式与主合取/主析取范式，用真值表逐条推导。",
  },
  "20201226-图论": {
    file: "2020/12/26/%E7%A6%BB%E6%95%A3%E6%95%B0%E5%AD%A6/%E5%9B%BE%E8%AE%BA",
    out: "20201226-lun-tu.md",
    title: "图论",
    date: "2020-12-26T00:00:00+08:00",
    summary:
      "离散数学笔记：图的定义与分类、关联与邻接、环与多重边、完全图与补图、通路与连通性，配 68 张图例。",
  },
};

const RAW = "https://raw.githubusercontent.com/datasickle/datasickle.github.io/master/";
const IMG_PREFIX = { "20201226-图论": "20201226" };
const IMG_EXT = { "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/webp": "webp" };

const slug = process.argv[2];
const dry = process.argv.includes("--dry");
const cfg = POSTS[slug];
if (!cfg) {
  console.error("未知 slug：", slug, "可选：", Object.keys(POSTS).join(" / "));
  process.exit(1);
}

const html = await (await fetch(RAW + cfg.file + "/index.html")).text();

function extractContent(src) {
  const start = src.indexOf('<div id="post-content"');
  const openEnd = src.indexOf(">", start) + 1;
  let depth = 1;
  const re = /<(\/?)div\b[^>]*>/gi;
  re.lastIndex = openEnd;
  let m;
  while ((m = re.exec(src))) {
    if (m[1] === "/") depth -= 1;
    else if (!m[0].endsWith("/>")) depth += 1;
    if (depth === 0) return src.slice(openEnd, m.index);
  }
  throw new Error("正文容器未闭合");
}

let inner = extractContent(html).replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<noscript[\s\S]*?<\/noscript>/gi, "");
const tree = fromHtml(inner, { fragment: true });

const DROP_TAGS = new Set(["script", "style", "noscript", "footer", "nav", "iframe"]);
const DROP_CLASS = /^(post-category|post-footer|post-copyright|p-btn|poptrox-overlay|poptrox-popup|loader)$/;
const stats = { headings: 0, math: 0, tables: 0, images: 0, links: 0 };
const images = [];

const cls = (n) => {
  const c = n.properties?.className;
  return Array.isArray(c) ? c.join(" ") : String(c ?? "");
};
const textOf = (n) =>
  n.type === "text" ? n.value : n.type === "element" ? (n.children ?? []).map(textOf).join("") : "";

function escapeMd(s) {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/([*_[\]`])/g, "\\$1")
    .replace(/^(\s*)(\d+)\.\s/gm, "$1$2\\. ")
    .replace(/^(\s*)([-+])\s/gm, "$1\\$2 ");
}

function inlineImage(node) {
  const p = node.properties ?? {};
  const src = String(p.src ?? p["data-original"] ?? (p.srcset ? String(p.srcset).split(" ")[0] : ""));
  if (!src || /^\$\{/.test(src)) return "";
  stats.images += 1;
  images.push({ src, alt: `图${images.length + 1}` });
  return `![__ALT_${images.length - 1}__](__IMG_${images.length - 1}__)`;
}

function inline(node) {
  if (node.type === "text") return escapeMd(node.value);
  if (node.type !== "element") return "";
  const tag = node.tagName.toLowerCase();
  if (DROP_TAGS.has(tag)) return "";
  switch (tag) {
    case "mjx-container":
      stats.math += 1;
      return toHtml(node);
    case "strong":
    case "b":
      return `**${inlineAll(node)}**`;
    case "em":
    case "i":
      return `*${inlineAll(node)}*`;
    case "code":
      return `\`${textOf(node)}\``;
    case "br":
      return "  \n";
    case "img":
      return inlineImage(node);
    case "a": {
      const href = String(node.properties?.href ?? "");
      const label = inlineAll(node).trim();
      if (!label) return "";
      stats.links += 1;
      if (!href || /^#|^javascript:/i.test(href)) return label;
      return `[${label}](${href})`;
    }
    case "del":
    case "s":
      return `~~${inlineAll(node)}~~`;
    default:
      return inlineAll(node);
  }
}
const inlineAll = (n) => (n.children ?? []).map(inline).join("");

function block(node, indent = "") {
  const out = [];
  const push = (s) => {
    if (s && s.trim()) out.push(s);
  };
  for (const child of node.children ?? []) {
    if (child.type === "text") {
      const t = child.value.replace(/\s+/g, " ").trim();
      if (t) push(indent + escapeMd(t));
      continue;
    }
    if (child.type !== "element") continue;
    const tag = child.tagName.toLowerCase();
    if (DROP_TAGS.has(tag)) continue;
    if (child.properties?.className && DROP_CLASS.test(cls(child))) continue;

    if (/^h[1-6]$/.test(tag)) {
      const level = Math.min(6, Number(tag[1]) + 1); // 旧站 h1=章节，新站 TOC 认 h2/h3/h4
      const text = inlineAll(child).replace(/\s+/g, " ").trim();
      if (!text) continue;
      stats.headings += 1;
      push("#".repeat(level) + " " + text);
      continue;
    }

    switch (tag) {
      case "p": {
        const t = inlineAll(child).trim();
        if (t) push(indent + t);
        break;
      }
      case "blockquote": {
        const b = block(child, "");
        if (b) push(b.split("\n").map((l) => indent + "> " + l).join("\n"));
        break;
      }
      case "ul":
      case "ol": {
        let n = 1;
        for (const li of child.children ?? []) {
          if (li.type !== "element" || li.tagName.toLowerCase() !== "li") continue;
          const marker = tag === "ol" ? `${n++}. ` : "- ";
          const body = block(li, "").trim().split("\n").join("\n  ");
          push(indent + marker + body);
        }
        break;
      }
      case "hr":
        push(indent + "---");
        break;
      case "table":
        stats.tables += 1;
        push(toHtml(child));
        break;
      case "pre": {
        const codeEl = (child.children ?? []).find((c) => c.type === "element" && c.tagName === "code");
        const lang = (cls(codeEl ?? child).match(/language-([\w-]+)/) ?? [])[1] ?? "";
        push(indent + "```" + lang + "\n" + textOf(codeEl ?? child).replace(/\n$/, "") + "\n```");
        break;
      }
      case "div":
      case "section":
      case "article":
      case "figure": {
        const b = block(child, indent);
        if (b) push(b);
        break;
      }
      case "img": {
        const md = inlineImage(child);
        if (md) push(indent + md);
        break;
      }
      case "mjx-container":
        stats.math += 1;
        push(indent + toHtml(child));
        break;
      default: {
        const t = inline(child).trim();
        if (t) push(indent + t);
      }
    }
  }
  return out.join("\n\n");
}

let body = block(tree);

// 下载图片（仅图论有）
let imgIndex = 0;
const nameMap = new Map();
if (images.length) {
  const prefix = IMG_PREFIX[slug] ?? slug.slice(0, 8);
  const dir = path.resolve("public/images");
  fs.mkdirSync(dir, { recursive: true });
  for (const [i, img] of images.entries()) {
    const res = await fetch(img.src, {
      headers: {
        // Gitee 的 raw 地址会挡掉没有浏览器 UA 的请求（Node 默认 UA 直接 403）
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
        Referer: "https://gitee.com/datasickle/blogimage",
        Accept: "image/avif,image/webp,image/png,image/*,*/*;q=0.8",
      },
    });
    if (!res.ok) throw new Error(`图片下载失败 ${res.status} ${img.src}`);
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    const ext = IMG_EXT[type];
    if (!ext) throw new Error(`图片类型不是图片：${type} ${img.src}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 200) throw new Error(`图片太小，疑似出错页：${buf.length}B ${img.src}`);
    const name = `${prefix}-${String(i + 1).padStart(2, "0")}.${ext}`;
    const dest = path.join(dir, name);
    if (!dry) fs.writeFileSync(dest, buf);
    nameMap.set(i, { name, bytes: buf.length, src: img.src });
    imgIndex += 1;
  }
  body = body.replace(/__IMG_(\d+)__/g, (_, i) => `/images/${nameMap.get(Number(i)).name}`);
  body = body.replace(/__ALT_(\d+)__/g, (_, i) => `图 ${Number(i) + 1}`);
}

const frontmatter =
  `---\ntitle: ${cfg.title}\ndate: ${cfg.date}\ntags: 离散数学, ${cfg.title}\nsummary: ${cfg.summary}\ndraft: false\n---\n\n`;
const md = frontmatter + body.trimEnd() + "\n";

console.log("slug        :", slug);
console.log("正文 HTML   :", inner.length, "字节");
console.log("Markdown    :", md.length, "字节");
console.log("标题 / 数学 / 表格 / 图片 / 链接 :", stats.headings, stats.math, stats.tables, stats.images, stats.links);

if (imgIndex) {
  const sizes = [...nameMap.values()].map((v) => v.bytes);
  console.log("图片        :", imgIndex, "张，", (sizes.reduce((a, b) => a + b, 0) / 1024).toFixed(0), "KB，最大", (Math.max(...sizes) / 1024).toFixed(0), "KB");
  console.log("首张        :", nameMap.get(0).name);
}

if (dry) {
  fs.mkdirSync("out", { recursive: true });
  fs.writeFileSync(path.join("out", cfg.out), md, "utf8");
  console.log("dry-run 写入 out/" + cfg.out);
} else {
  const dest = path.resolve("src/content/blog", cfg.out);
  fs.writeFileSync(dest, md, "utf8");
  console.log("已写入", dest);
}
