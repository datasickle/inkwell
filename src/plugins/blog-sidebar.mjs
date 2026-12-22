import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

const ARCHIVE_HREF = '/archive/';
const ABOUT_HREF = '/about/';
const WRITER_HREF = '/app/';

function normalizePath(path) {
  return path.replace(/\/+$/, '') || '/';
}

function makePostEntry(post, pathname) {
  return {
    type: 'link',
    label: post.title,
    href: post.href,
    isCurrent: normalizePath(post.href) === pathname,
    attrs: {},
    badge: undefined,
  };
}

function makePostsGroup(label, collapsed, posts, pathname) {
  return {
    type: 'group',
    label,
    collapsed,
    entries: posts.map((post) => makePostEntry(post, pathname)),
    badge: undefined,
  };
}

function makeAllPostsLink(isCurrent) {
  return {
    type: 'link',
    label: 'All posts',
    href: '/blog/',
    isCurrent,
    attrs: {},
    badge: undefined,
  };
}

function makeArchiveLink(isCurrent) {
  return {
    type: 'link',
    label: 'Archive',
    href: ARCHIVE_HREF,
    isCurrent,
    attrs: {},
    badge: undefined,
  };
}

function makeAboutLink(isCurrent) {
  return {
    type: 'link',
    label: 'About',
    href: ABOUT_HREF,
    isCurrent,
    attrs: {},
    badge: undefined,
  };
}

function makeWriterLink() {
  return {
    type: 'link',
    label: '写作台',
    href: WRITER_HREF,
    isCurrent: false,
    attrs: {},
    badge: undefined,
  };
}

export const onRequest = defineRouteMiddleware((context) => {
  const { starlightRoute } = context.locals;
  const { starlightBlog } = context.locals;
  if (!starlightRoute) return;
  starlightRoute.siteTitleHref = '/blog/';
  if (!starlightRoute.sidebar || !starlightBlog?.posts) return;

  const pathname = normalizePath(context.url.pathname);
  const posts = starlightBlog.posts;

  if (pathname === '/archive' || pathname === '/about') {
    const tags = new Map();
    for (const post of posts) {
      for (const tag of post.tags) {
        const entry = tags.get(tag.href) ?? { label: tag.label, href: tag.href, count: 0 };
        entry.count += 1;
        tags.set(tag.href, entry);
      }
    }

    const tagEntries = [...tags.values()]
      .sort(
        (a, b) =>
          b.count - a.count || a.label.localeCompare(b.label),
      )
      .map((tag) => ({
        type: 'link',
        label: `${tag.label} (${tag.count})`,
        href: tag.href,
        isCurrent: false,
        attrs: {},
        badge: undefined,
      }));

    starlightRoute.sidebar = [
      makeAllPostsLink(pathname === '/blog'),
      makePostsGroup('Recent posts', false, posts.slice(0, 5), pathname),
      {
        type: 'group',
        label: 'Tags',
        collapsed: false,
        entries: tagEntries,
        badge: undefined,
      },
      makeArchiveLink(pathname === '/archive'),
      makeAboutLink(pathname === '/about'),
      {
        type: 'link',
        label: 'RSS',
        href: '/blog/rss.xml',
        isCurrent: false,
        attrs: {},
        badge: undefined,
      },
      makeWriterLink(),
    ];
    return;
  }

  const sidebar = [...starlightRoute.sidebar];
  const recentIndex = sidebar.findIndex(
    (item) => item.type === 'group' && item.label === 'Recent posts',
  );
  if (recentIndex === -1) return;

  const allIndex = sidebar.findIndex(
    (item) => item.type === 'link' && item.label === 'All posts',
  );
  if (allIndex === -1) return;

  const recent = sidebar.splice(recentIndex, 1)[0];
  const allIndexAfter = sidebar.findIndex(
    (item) => item.type === 'link' && item.label === 'All posts',
  );
  if (allIndexAfter === -1) return;
  sidebar.splice(allIndexAfter + 1, 0, recent);

  const hasArchiveLink = sidebar.some(
    (item) => item.type === 'link' && item.href === ARCHIVE_HREF,
  );
  if (!hasArchiveLink) {
    const tagsIndex = sidebar.findIndex(
      (item) => item.type === 'group' && item.label === 'Tags',
    );
    sidebar.splice(tagsIndex === -1 ? allIndexAfter + 2 : tagsIndex + 1, 0, makeArchiveLink(false));
  }

  const hasAboutLink = sidebar.some(
    (item) => item.type === 'link' && item.href === ABOUT_HREF,
  );
  if (!hasAboutLink) {
    const archiveIndex = sidebar.findIndex(
      (item) => item.type === 'link' && item.href === ARCHIVE_HREF,
    );
    sidebar.splice(
      archiveIndex === -1 ? sidebar.length : archiveIndex + 1,
      0,
      makeAboutLink(false),
    );
  }

  const hasWriterLink = sidebar.some(
    (item) => item.type === 'link' && item.href === WRITER_HREF,
  );
  if (!hasWriterLink) sidebar.push(makeWriterLink());

  starlightRoute.sidebar = sidebar;
});
