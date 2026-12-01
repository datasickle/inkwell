const url="https://raw.githubusercontent.com/datasickle/datasickle.github.io/master/2020/12/20/%E7%A6%BB%E6%95%A3%E6%95%B0%E5%AD%A6/%E5%91%BD%E9%A2%98%E9%80%BB%E8%BE%91/index.html";
const html=await (await fetch(url)).text();
const s=html.indexOf('<div id="post-content"'); const o=html.indexOf(">",s)+1;
let d=1; const re=/<(\/?)div\b[^>]*>/gi; re.lastIndex=o; let m,e=-1;
while((m=re.exec(html))){ if(m[1]==="/")d--; else if(!m[0].endsWith("/>"))d++; if(d===0){e=m.index;break;} }
const inner=html.slice(o,e);
for (const t of ["h1","h2","h3","h4","table","mjx-container","blockquote","ol","ul","li","img","pre"]) {
  console.log(t, (inner.match(new RegExp("<"+t+"\\b","gi"))||[]).length);
}
const md=require("fs").readFileSync("out/20201220-ming-ti-luo-ji.md","utf8");
console.log("md 里 h2/h3/h4/h5 行数:", (md.split("\n").filter(l=>/^#{2,5} /.test(l))).length);
console.log("md 里 mjx-container:", (md.match(/<mjx-container/g)||[]).length);
console.log("md 里 <table:", (md.match(/<table/g)||[]).length);
