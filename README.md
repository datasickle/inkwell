# datasickle 的博客（Starlight 版）

基于 [Astro](https://astro.build/) 和 [Starlight](https://starlight.astro.build/) 的个人博客。

## 本地开发

```bash
pnpm install
pnpm dev
```

构建与预览：

```bash
pnpm build
pnpm preview
```

## 内容

- 文章：`src/content/docs/blog/*.md`
- 关于页：`src/pages/about.astro`
- 归档页：`src/pages/archive.astro`
- 站点配置：`astro.config.mjs`

文章访问地址为 `/blog/<slug>/`。旧站文章地址和 RSS 的 301 规则在 `public/_redirects`。

## 写作台

- 源码在 `app/`，构建后复制到 `dist/app/`，线上地址为 `/app/`，**不在博客菜单中展示**；写作台顶部提供返回博客入口。
- 默认写文章到 `src/content/docs/blog/<slug>.md`，支持标题、日期、标签、摘要（`excerpt`）和正文 Markdown。旧站 `src/content/blog` 的本地设置会在首次打开时自动迁移。
- 线上访问由 `functions/_middleware.js` 做 Basic Auth；需在 Cloudflare Pages 环境变量设置 `APP_PASS`（`APP_USER` 默认 `datasickle`）。

## 部署

Cloudflare Pages 沿用旧项目：构建命令已改为 `pnpm build`，输出目录 `dist`。项目需要 Node.js 24（见 `.nvmrc`）。若 Pages 项目的 `NODE_VERSION` 仍是旧的 22.22.2，`scripts/build.mjs` 会检测到并临时下载 Node 24 来运行 Astro 7；建议随后把 Pages 的 `NODE_VERSION` 改成 `24` 并删掉这段兜底。
