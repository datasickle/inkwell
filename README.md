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

## 部署

Cloudflare Pages 构建命令 `pnpm build`，输出目录 `dist`。项目需要 Node.js 24（见 `.nvmrc`）。
