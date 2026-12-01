// 把旧 Hexo 站的文章 body 反推成 Markdown。
// 用法：node convert.mjs --slug <slug> --dry
import fs from "node:fs";
import path from "node:path";
import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";
import { visit } from "unist-util-visit";

const POSTS = {
  "20201220-命题逻辑": {
    url: "https://raw.githubusercontent.com/datasickle/datasickle.github.io/master/2020/12/20/%E7%A6%BB%E6%95%A3%E6%95%B0%E5%AD%A6/%E5%91%BD%E9%A2%98%E9%80%BB%E8%BE%91/index.html",
    title: "命题逻辑",
    date: "2020-12-20T00:00:00+08:00",
    prefix: "20201220-mtluoji",
  },
  "20201226-图论": {
    url: "https://raw.githubusercontent.com/datasickle/datasickle.github.io/master/2020/12/26/%E7%A6%BB%E6%95%A3%E6%95%B0%E5%AD%A6/%E5%9B%BE%E8%AE%BA/index.html",
    title: "图论",
    date: "2020-12-26T00:00:00+08:00",
    prefix: "20201226-lunt",
  },
};

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const slugArg = args[args.indexOf("--slug") + 1];
const cfg = POSTS[slugArg];
if (!cfg) {
  console.error("unknown slug", slugArg, "可选：", Object.keys(POSTS).join(", "));
  process.exit(1);
}

const html = await (await fetch(cfg.url)).text();

/** 取出 #post-content 的 innerHTML（按 div 深度计数） */
function extractContent(src) {
  const start = src.indexOf('<div id="post-content"');
  if (start < 0) throw new Error("找不到正文容器");
  const openEnd = src.indexOf(">", start) + 1;
  let depth = 1;
  let i = openEnd;
  const re = /<(\/?)div\b[^>]*>/gi;
  re.lastIndex = i;
  let m;
  while ((m = re.exec(src))) {
    if (m[1] === "/") depth -= 1;
    else if (!m[0].endsWith("/>")) depth += 1;
    if (depth === 0) {
      return src.slice(openEnd, m.index);
    }
    i = re.lastIndex;
  }
  throw new Error("正文容器没有闭合");
}

let inner = extractContent(html);
// 去掉 Hexo 主题塞进来的脚本与懒加载包装
inner = inner.replace(/<script[\s\S]*?<\/script>/gi, "");
inner = inner.replace(/<noscript[\s\S]*?<\/noscript>/gi, "");

const tree = fromHtml(inner, { fragment: true });

const DROP_TAGS = new Set(["script", "style", "noscript", "footer", "nav", "iframe"]);
const DROP_CLASS = /^(post-category|post-footer|post-copyright|p-btn|poptrox-overlay|poptrox-popup|loader)$/;

const stats = { headings: 0, images: 0, math: 0, tables: 0, lists: 0, unknown: new Map() };

/** 收集待下载的图片 */
const images = [];

function cls(node) {
  const c = node.properties?.className;
  return Array.isArray(c) ? c.join(" ") : String(c ?? "");
}

function textOf(node) {
  if (node.type === "text") return node.value;
  if (node.type === "element") return (node.children ?? []).map(textOf).join("");
  return "";
}

/** 行内序列化 */
function inline(node) {
  switch (node.type) {
    case "text":
      return escapeMd(node.value);
    case "element": {
      const tag = node.tagName.toLowerCase();
      if (DROP_TAGS.has(tag)) return "";
      if (tag === "mjx-container") {
        stats.math += 1;
        return toHtml(node);
      }
      if (tag === "strong" || tag === "b") return `**${inlineAll(node)}**`;
      if (tag === "em" || tag === "i") return `*${inlineAll(node)}*`;
      if (tag === "code") return `\`${textOf(node)}\``;
      if (tag === "br") return "  \n";
      if (tag === "img") return inlineImage(node);
      if (tag === "a") {
        const href = node.properties?.href ?? "";
        const label = inlineAll(node);
        if (!label.trim()) return "";
        // 锚点链接（headerlink）只保留文字
        if (/^#/.test(href)) return label;
        return `[${label}](${href})`;
      }
      if (tag === "del" || tag === "s") return `~~${inlineAll(node)}~~`;
      if (tag === "mark") return `==${inlineAll(node)}==`;
      if (tag === "table") return "\n\n" + tableToHtml(node) + "\n\n";
      return inlineAll(node);
    }
    default:
      return "";
  }
}

function inlineAll(node) {
  return (node.children ?? []).map(inline).join("");
}

function escapeMd(s) {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/([`*_[\]])/g, "\\$1")
    .replace(/^(\d+)\.\s/gm, "$1\\. ")
    .replace(/^([-+])\s/gm, "\\$1 ");
}

function inlineImage(node) {
  const p = node.properties ?? {};
  const src = p.src ?? p["data-original"] ?? (p.srcset ? String(p.srcset).split(" ")[0] : "");
  const alt = p.alt ?? "";
  if (!src || /^\$\{/.test(String(src))) return "";
  stats.images += 1;
  images.push({ src: String(src), alt: String(alt) });
  return `![${alt}](__IMG_${images.length - 1}__)`;
}

function tableToHtml(node) {
  stats.tables += 1;
  return toHtml(node);
}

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

    switch (tag) {
      case "h1":
      case "h2":
      case "h3":
      case "h4":
      case "h5":
      case "h6": {
        // 旧站 h1 是章节，新站 TOC 认 h2/h3/h4，所以整体降一级
        const level = Math.min(6, Number(tag[1]) + 1);
        const text = inlineAll(child).replace(/\s+/g, " ").trim();
        if (!text) continue;
        stats.headings += 1;
        push("#".repeat(level) + " " + text);
        break;
      }
      case "p": {
        const text = inlineAll(child).trim();
        if (!text) continue;
        // 纯图片段落直接给图片
        push(indent + text);
        break;
      }
      case "blockquote": {
        const inner2 = block(child, "");
        if (!inner2) continue;
        push(
          inner2
            .split("\n")
            .map((line) => indent + "> " + line)
            .join("\n"),
        );
        break;
      }
      case "ul":
      case "ol": {
        stats.lists += 1;
        let idx = 1;
        for (const li of child.children ?? []) {
          if (li.type !== "element" || li.tagName.toLowerCase() !== "li") continue;
          const marker = tag === "ol" ? `${idx++}. ` : "- ";
          const body = block(li, "").split("\n").join("\n  ");
          push(indent + marker + body.trimStart());
        }
        break;
      }
      case "hr":
        push(indent + "---");
        break;
      case "table":
        push(tableToHtml(child));
        break;
      case "pre": {
        const codeEl = (child.children ?? []).find(
          (c) => c.type === "element" && c.tagName.toLowerCase() === "code",
        );
        const langMatch = cls(codeEl ?? child).match(/language-([\w-]+)/);
        const code = textOf(codeEl ?? child).replace(/\n$/, "");
        push(indent + "```" + (langMatch?.[1] ?? "") + "\n" + code + "\n```");
        break;
      }
      case "div":
      case "section":
      case "article":
      case "figure": {
        const inner2 = block(child, indent);
        if (inner2) push(inner2);
        break;
      }
      case "img": {
        const md = inlineImage(child);
        if (md) push(indent + md);
        break;
      }
      case "mjx-container": {
        stats.math += 1;
        push(indent + toHtml(child));
        break;
      }
      case "a": {
        const md = inline(child);
        if (md.trim()) push(indent + md);
        break;
      }
      default: {
        stats.unknown.set(tag, (stats.unknown.get(tag) ?? 0) + 1);
        const inner2 = block(child, indent) || inlineAll(child).trim();
        if (inner2) push(indent + inner2);
      }
    }
  }
  return out.join("\n\n");
}

const body = block(tree);
const frontmatter = `---\ntitle: "${cfg.title}"\ndate: ${cfg.date}\ntags:\n  - 离散数学\n  - ${cfg.title}\nsummary: "__SUMMARY__"\n---\n\n`;

console.log("slug        :", slugArg);
console.log("html 原始   :", html.length, "字节");
console.log("正文 inner  :", inner.length, "字节");
console.log("markdown    :", body.length, "字节");
console.log("标题        :", stats.headings);
console.log("数学(SVG)   :", stats.math);
console.log("表格        :", stats.tables);
console.log("图片        :", stats.images);
console.log("未知标签    :", [...stats.unknown.entries()].map(([k, v]) => `${k}×${v}`).join(", ") || "无");

if (dry) {
  const outDir = path.resolve("out");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, `${slugArg}.md`), frontmatter + body, "utf8");
  fs.writeFileSync(path.join(outDir, `${slugArg}.images.json`), JSON.stringify(images, null, 2), "utf8");
  console.log("已写入 out/", slugArg + ".md");
  console.log("前 600 字：\n" + body.slice(0, 600));
}
