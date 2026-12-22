// pnpm 的 isolated node_modules 布局不会把可选的 @bruits 原生绑定提升到项目根；
// Astro 预渲染时会在 dist/.prerender/chunks 里以裸模块名加载它，这里补一个根级链接。
import fs from 'node:fs';
import path from 'node:path';

const nodeModules = path.resolve('node_modules');
const source = path.join(nodeModules, '.pnpm', 'node_modules', '@bruits');
const target = path.join(nodeModules, '@bruits');

if (fs.existsSync(source) && !fs.existsSync(target)) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.symlinkSync(source, target, process.platform === 'win32' ? 'junction' : 'dir');
}
