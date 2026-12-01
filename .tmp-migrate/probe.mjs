import { fromHtml } from "hast-util-from-html";
const url = "https://raw.githubusercontent.com/datasickle/datasickle.github.io/master/2020/12/20/%E7%A6%BB%E6%95%A3%E6%95%B0%E5%AD%A6/%E5%91%BD%E9%A2%98%E9%80%BB%E8%BE%91/index.html";
const html = await (await fetch(url)).text();
const start = html.indexOf('<div id="post-content"');
const openEnd = html.indexOf(">", start) + 1;
let depth = 1, i = openEnd; const re = /<(\/?)div\b[^>]*>/gi; re.lastIndex = i; let m, end = -1;
while ((m = re.exec(html))) { if (m[1] === "/") depth--; else if (!m[0].endsWith("/>")) depth++; if (depth === 0) { end = m.index; break; } }
const inner = html.slice(openEnd, end).replace(/<script[\s\S]*?<\/script>/gi, "");
const tree = fromHtml(inner, { fragment: true });
const bad = [];
for (const c of tree.children) {
  if (c.type === "element" && c.tagName === "strong") bad.push(toS(c));
}
function toS(n){ return n.type==="text"?n.value: n.type==="element" ? "<"+n.tagName+(n.properties?.className?` class="${n.properties.className}"`:"")+">"+(n.children??[]).map(toS).join("").slice(0,120)+"</"+n.tagName+">" : ""; }
console.log("block-level strong:", bad.length);
console.log(bad.slice(0,4).join("\n---\n").slice(0,1200));
console.log("顶层标签统计:", [...new Set(tree.children.filter(c=>c.type==="element").map(c=>c.tagName))].join(","));
