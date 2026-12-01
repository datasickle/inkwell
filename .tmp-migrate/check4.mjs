import { fromHtml } from "hast-util-from-html";
const url="https://raw.githubusercontent.com/datasickle/datasickle.github.io/master/2020/12/20/%E7%A6%BB%E6%95%A3%E6%95%B0%E5%AD%A6/%E5%91%BD%E9%A2%98%E9%80%BB%E8%BE%91/index.html";
const html=await (await fetch(url)).text();
const s=html.indexOf('<div id="post-content"'); const o=html.indexOf(">",s)+1;
let d=1; const re=/<(\/?)div\b[^>]*>/gi; re.lastIndex=o; let m,e=-1;
while((m=re.exec(html))){ if(m[1]==="/")d--; else if(!m[0].endsWith("/>"))d++; if(d===0){e=m.index;break;} }
const inner=html.slice(o,e).replace(/<script[\s\S]*?<\/script>/gi,"");
const i=inner.indexOf("<li");
console.log("第一处 <li> 上下文:\n", inner.slice(Math.max(0,i-300), i+300).replace(/\s+/g," "));
const tree=fromHtml(inner,{fragment:true});
const tags={}; (function walk(n){ if(n.type==="element"){ tags[n.tagName]=(tags[n.tagName]||0)+1; (n.children||[]).forEach(walk);} })(tree);
console.log("解析后标签:", JSON.stringify(tags));
