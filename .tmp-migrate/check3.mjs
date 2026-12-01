import fs from "node:fs";
import { fromHtml } from "hast-util-from-html";
const url="https://raw.githubusercontent.com/datasickle/datasickle.github.io/master/2020/12/20/%E7%A6%BB%E6%95%A3%E6%95%B0%E5%AD%A6/%E5%91%BD%E9%A2%98%E9%80%BB%E8%BE%91/index.html";
const html=await (await fetch(url)).text();
const s=html.indexOf('<div id="post-content"'); const o=html.indexOf(">",s)+1;
let d=1; const re=/<(\/?)div\b[^>]*>/gi; re.lastIndex=o; let m,e=-1;
while((m=re.exec(html))){ if(m[1]==="/")d--; else if(!m[0].endsWith("/>"))d++; if(d===0){e=m.index;break;} }
const inner=html.slice(o,e).replace(/<script[\s\S]*?<\/script>/gi,"");
const tree=fromHtml(inner,{fragment:true});
const lis=[]; (function walk(n){ if(n.type==="element"){ if(n.tagName==="li") lis.push(n); (n.children||[]).forEach(walk);} })(tree);
const txt=(n)=>n.type==="text"?n.value:n.type==="element"?(n.children||[]).map(txt).join(""):"";
console.log("li 总数:", lis.length);
const plain = lis.map(l=>txt(l).replace(/\s+/g,""));
const md = fs.readFileSync("out/20201220-ming-ti-luo-ji.md","utf8").replace(/\s+/g,"");
const missing = plain.filter(t=>t && !md.includes(t.slice(0,12)));
console.log("在 md 里找不到开头的 li 数:", missing.length);
missing.slice(0,6).forEach(t=>console.log("  缺失:", t.slice(0,40)));
