import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import starlight from '@astrojs/starlight';
import starlightBlog from 'starlight-blog';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkCjkFriendly from 'remark-cjk-friendly';

const zhBlogTranslations = {
  name: 'zh-blog-translations',
  hooks: {
    'config:setup'() {},
    'i18n:setup'({ injectTranslations }) {
      injectTranslations({
        'zh-CN': {
          'starlightBlog.authors.count_other': '{{author}} 的 {{count}} 篇文章',
          'starlightBlog.metrics.readingTime.minutes': ' - 阅读 {{count}} 分钟',
          'starlightBlog.metrics.words_other': ' - {{count}} 字',
          'starlightBlog.pagination.prev': '较新的文章',
          'starlightBlog.pagination.next': '较早的文章',
          'starlightBlog.post.date': '{{date, datetime(dateStyle: medium)}}',
          'starlightBlog.post.lastUpdate': ' - 最后更新：<time datetime="{{isoDate}}">{{date, datetime(dateStyle: medium)}}</time>',
          'starlightBlog.post.draft': '草稿',
          'starlightBlog.post.featured': '精选',
          'starlightBlog.post.tags': '标签：',
          'starlightBlog.sidebar.all': 'All posts',
          'starlightBlog.sidebar.featured': 'Featured posts',
          'starlightBlog.sidebar.recent': 'Recent posts',
          'starlightBlog.sidebar.tags': 'Tags',
          'starlightBlog.sidebar.authors': 'Authors',
          'starlightBlog.sidebar.rss': 'RSS',
          'starlightBlog.tags.count_other': '标签“{{tag}}”下的 {{count}} 篇文章',
        },
      });
    },
  },
};

const blogSidebarPlugin = {
  name: 'blog-sidebar',
  hooks: {
    'config:setup'({ addRouteMiddleware }) {
      addRouteMiddleware({
        entrypoint: fileURLToPath(new URL('./src/plugins/blog-sidebar.mjs', import.meta.url)),
        order: 'post',
      });
    },
  },
};

export default defineConfig({
  site: 'https://datasickle.top',
  redirects: {
    '/': '/blog/',
  },
  markdown: {
    remarkPlugins: [remarkMath, remarkCjkFriendly],
    rehypePlugins: [[rehypeKatex, { throwOnError: false }]],
  },
  integrations: [
    starlight({
      title: "datasickle's blog",
      description: '偶尔记点东西。',
      logo: {
        src: './src/assets/avatar.png',
        alt: "datasickle's avatar",
        replacesTitle: false,
      },
      locales: {
        root: { label: '简体中文', lang: 'zh-CN' },
      },
      customCss: ['./src/styles/custom.css'],
      plugins: [
        zhBlogTranslations,
        starlightBlog({
          title: '文章',
          postCount: 8,
          recentPostCount: 5,
          authors: {
            datasickle: {
              name: 'datasickle',
              title: '偶尔记点东西。',
              picture: '/avatar.png',
              url: 'https://datasickle.top/about/',
            },
          },
          metrics: {
            readingTime: true,
            words: 'total',
          },
        }),
        blogSidebarPlugin,
      ],
    }),
  ],
});
