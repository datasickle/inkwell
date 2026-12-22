// 把写作台一起放进站点产物，部署后访问 /app/ 就能打开
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
const from = path.join(ROOT, 'app');
const to = path.join(ROOT, 'dist', 'app');
const distRoot = path.join(ROOT, 'dist');

if (!fs.existsSync(distRoot)) {
  console.error('dist 不存在，先跑 astro build');
  process.exit(1);
}
if (!fs.existsSync(path.join(from, 'index.html'))) {
  console.error('app/index.html 不存在，写作台源文件缺失');
  process.exit(1);
}

fs.rmSync(to, { recursive: true, force: true });
fs.cpSync(from, to, { recursive: true });
console.log('写作台已复制到 dist/app');

// 给不带指纹的静态资源挂内容哈希，改完样式/脚本后不会拿到旧缓存
const assets = [
  'app.css',
  'core.js',
  'vendor/katex/katex.min.js',
  'vendor/katex/katex.min.css',
  'vendor/katex/contrib/auto-render.min.js',
];
const h = crypto.createHash('sha1');
for (const file of assets) h.update(fs.readFileSync(path.join(from, file)));
const ver = h.digest('hex').slice(0, 8);

const indexPath = path.join(to, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
html = html.replace('./app.css"', `./app.css?v=${ver}"`);
html = html.replace("'./core.js'", `'./core.js?v=${ver}'`);
html = html.replace('./vendor/katex/katex.min.css"', `./vendor/katex/katex.min.css?v=${ver}"`);
html = html.replace('./vendor/katex/katex.min.js"', `./vendor/katex/katex.min.js?v=${ver}"`);
html = html.replace('./vendor/katex/contrib/auto-render.min.js"', `./vendor/katex/contrib/auto-render.min.js?v=${ver}"`);
fs.writeFileSync(indexPath, html);
console.log(`静态资源版本号 ${ver}`);

// 兼容访问 /app（不带结尾斜杠）时浏览器把 ./app.css 解析成 /app.css 的情况
for (const file of assets) {
  if (file.startsWith('vendor/')) continue;
  fs.copyFileSync(path.join(from, file), path.join(distRoot, file));
}
fs.cpSync(path.join(from, 'vendor'), path.join(distRoot, 'vendor'), { recursive: true });
console.log('静态资源已兜底到 dist 根（兼容 /app 不带结尾斜杠）');
