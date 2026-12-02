import fs from "node:fs";
const BASE = "C:/Users/AVS17500/Documents/deepseek-harness/default-workspace/blog-redeploy/deploy";
const pages = {
  数组: "2021/03/20/java/shu-zu",
  "IO流": "2020/12/16/java/io-liu",
  线程: "2020/12/23/java/xian-cheng",
};
for (const [name, dir] of Object.entries(pages)) {
  const h = fs.readFileSync(`${BASE}/${dir}/index.html`, "utf8");
  const s = h.indexOf('id="articleContent"');
  const body = h.slice(s, s + 400000);
  const imgs = [...body.matchAll(/<img[^>]*>/g)].map((m) => m[0]).slice(0, 3);
  const table = body.indexOf("<table");
  console.log(`\n=== ${name} ===`);
  console.log("img 样本:", imgs);
  console.log("table 样本:", table >= 0 ? body.slice(table, table + 400) : "无");
  console.log("class 统计:", (body.match(/class="([^"]*)"/g) || []).slice(0, 0));
}
