import { fromHtml } from "hast-util-from-html";
const url="https://raw.githubusercontent.com/datasickle/datasickle.github.io/master/2020/12/20/%E7%A6%BB%E6%95%A3%E6%95%B0%E5%AD%A6/%E5%91%BD%E9%A2%98%E9%80%BB%E8%BE%91/index.html";
const html=await (await fetch(url)).text();
const s=html.indexOf('<div id="post-content"');
const o=html.indexOf(">",s)+1;
let d=1; const re=/<(\/?)div\b[^>]*>/gi; re.lastIndex=o; let m,e=-1;
while((m=re.exec(html))){ if(m[1]==="/")d--; else if(!m[0].endsWith("/>"))d++; if(d===0){e=m.index;break;} }
const raw=html.slice(o,e);
const stripped=raw.replace(/<script[\s\S]*?<\/script>/gi,"");
console.log("raw len", raw.length, "stripped len", stripped.length);
const tags={}; const t=fromHtml(stripped,{fragment:true});
(function walk(n){ if(n.type==="element"){ tags[n.tagName]=(tags[n.tagName]||0)+1; } (n.children||[]).forEach(walk); })(t);
console.log("children", t.children.length, "tags", JSON.stringify(tags).slice(0,300));
console.log("第一个 script 片段:", (raw.match(/<script[^>]{0,120}>/)||[])[0]);
console.log("script 标签数 raw:", (raw.match(/<script/gi)||[]).length, " 闭合:", (raw.match(/<\/script>/gi)||[]).length);
