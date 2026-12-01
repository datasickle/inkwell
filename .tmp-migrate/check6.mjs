import { fromHtml } from "hast-util-from-html";
const url="https://raw.githubusercontent.com/datasickle/datasickle.github.io/master/2020/12/20/%E7%A6%BB%E6%95%A3%E6%95%B0%E5%AD%A6/%E5%91%BD%E9%A2%98%E9%80%BB%E8%BE%91/index.html";
const html=await (await fetch(url)).text();
const s=html.indexOf('<div id="post-content"');
const o=html.indexOf(">",s)+1;
let d=1; const re=/<(\/?)div\b[^>]*>/gi; re.lastIndex=o; let m,e=-1;
while((m=re.exec(html))){ if(m[1]==="/")d--; else if(!m[0].endsWith("/>"))d++; if(d===0){e=m.index;break;} }
console.log("o,e, len:", o, e, e-o);
const inner=html.slice(o,e);
const tree=fromHtml(inner,{fragment:true});
console.log("children:", tree.children.length, "types:", [...new Set(tree.children.map(c=>c.type))].join(","));
console.log("first child tag:", tree.children.find(c=>c.type==="element")?.tagName);
const t2=fromHtml(inner.slice(0,4000),{fragment:true});
console.log("slice children:", t2.children.length, t2.children.find(c=>c.type==="element")?.tagName);
