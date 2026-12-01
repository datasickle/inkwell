const url="https://raw.githubusercontent.com/datasickle/datasickle.github.io/master/2020/12/20/%E7%A6%BB%E6%95%A3%E6%95%B0%E5%AD%A6/%E5%91%BD%E9%A2%98%E9%80%BB%E8%BE%91/index.html";
const r = await fetch(url);
console.log("status", r.status, "len", (await r.clone().text()).length);
const html = await r.text();
const s=html.indexOf('<div id="post-content"');
console.log("marker idx", s);
console.log(html.slice(0, 200).replace(/\s+/g," "));
