import fs from "node:fs";
const url="https://raw.githubusercontent.com/datasickle/datasickle.github.io/master/2020/12/20/%E7%A6%BB%E6%95%A3%E6%95%B0%E5%AD%A6/%E5%91%BD%E9%A2%98%E9%80%BB%E8%BE%91/index.html";
const html=await (await fetch(url)).text();
const s=html.indexOf('<div id="post-content"'); const o=html.indexOf(">",s)+1;
let d=1; const re=/<(\/?)div\b[^>]*>/gi; re.lastIndex=o; let m,e=-1;
while((m=re.exec(html))){ if(m[1]==="/")d--; else if(!m[0].endsWith("/>"))d++; if(d===0){e=m.index;break;} }
const inner=html.slice(o,e).replace(/<script[\s\S]*?<\/script>/gi,"");
const md=fs.readFileSync("out/20201220-ming-ti-luo-ji.md","utf8");
const cnt=(s,re2)=>(s.match(re2)||[]).length;
console.log("inner  : h=", cnt(inner,/<h[1-4]\b/gi), " mjx=",cnt(inner,/<mjx-container/gi)," table=",cnt(inner,/<table/gi)," blockquote=",cnt(inner,/<blockquote/gi)," li=",cnt(inner,/<li\b/gi));
console.log("md     : h=", md.split("\n").filter(l=>/^#{2,6} /.test(l)).length, " mjx=",cnt(md,/<mjx-container/gi)," table=",cnt(md,/<table/gi)," 引用行=",md.split("\n").filter(l=>/^> /.test(l)).length, " 列表项=",md.split("\n").filter(l=>/^\s*(?:-|\d+\.) /.test(l)).length);
const textOnly=(h)=>h.replace(/<[^>]+>/g,"").replace(/\s+/g,"");
console.log("去标签字符数 inner vs md:", textOnly(inner).length, textOnly(md).length);
