export type ThemeMode = "light" | "dark" | "system";

const KEY = "theme";

export function prefersDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function resolveDark(mode: ThemeMode): boolean {
  return mode === "system" ? prefersDark() : mode === "dark";
}

export function storedTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark" || saved === "system") return saved;
  } catch {
    /* localStorage 被禁时按系统走 */
  }
  return "system";
}

// 切换瞬间临时禁用过渡，否则整页元素会一起做颜色动画
export function applyTheme(mode: ThemeMode): void {
  const root = document.documentElement;
  const css = document.createElement("style");
  css.textContent = "*,*::before,*::after{transition:none !important}";
  document.head.appendChild(css);

  root.classList.toggle("dark", resolveDark(mode));
  root.setAttribute("data-theme-mode", mode);

  // 读一次样式强制回流，再移除，改动才会立刻生效
  void window.getComputedStyle(css).opacity;
  document.head.removeChild(css);
}

export function saveTheme(mode: ThemeMode): void {
  try {
    localStorage.setItem(KEY, mode);
  } catch {
    /* 存不下就只在本次会话生效 */
  }
}

// 星期环：周一记 0、周日记 6。
// Head 里那段内联脚本只在文档真正加载时跑一次，而站内点导航是 ClientRouter
// 换 <body>，<html> 上的属性会被重置 —— 所以换页后必须再写一遍，否则环就只剩
// 一圈灰轨道（彗星的渐变挂在 html[data-weekday] 上）。
export function applyWeekday(now = new Date()): void {
  document.documentElement.setAttribute("data-weekday", String((now.getDay() + 6) % 7));
}

applyWeekday();
document.addEventListener("astro:page-load", () => applyWeekday());
// 标签页挂一夜再回来时，日期已经变了
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) applyWeekday();
});

// 站内换页时让星期环转起来：点链接那一刻起转，新页面渲染完成再淡回彗星。
// 有预取时换页可能只要 40ms，直接停会闪一下，所以设一个最短显示时间。
const NAV_RING_MIN_MS = 150;
let navRingStart = 0;
let navRingOn = false;
let navRingTimer: number | undefined;

// ClientRouter 换 <body> 时会把 <html> 上的 class 一起清掉（实测 after-swap 后
// is-navigating 就没了），所以状态存在变量里，交换完再补一次。
function paintNavRing(): void {
  document.documentElement.classList.toggle("is-navigating", navRingOn);
}

function startNavRing(): void {
  window.clearTimeout(navRingTimer);
  document.documentElement.classList.remove("is-settling");
  navRingOn = true;
  paintNavRing();
  navRingStart = Date.now();
}

function stopNavRing(): void {
  if (!navRingOn) return;
  const wait = Math.max(0, NAV_RING_MIN_MS - (Date.now() - navRingStart));
  navRingTimer = window.setTimeout(() => {
    // 先淡出（is-settling 让弧线继续转），200ms 后再摘干净，避免"咔"一下停住
    const root = document.documentElement;
    navRingOn = false;
    paintNavRing();
    root.classList.add("is-settling");
    navRingTimer = window.setTimeout(() => {
      root.classList.remove("is-settling");
    }, 200);
  }, wait);
}

document.addEventListener("astro:before-preparation", startNavRing);
// 交换后被清了，补回来（淡出阶段就别补了）
document.addEventListener("astro:after-swap", () => {
  if (navRingOn) paintNavRing();
});
document.addEventListener("astro:page-load", stopNavRing);
// 万一换页被打断（下载失败、用户中止），别让环一直转
window.addEventListener("pagehide", () => {
  navRingOn = false;
  document.documentElement.classList.remove("is-navigating", "is-settling");
});

// 跟随系统时要响应系统切换；换页后（ClientRouter）也要重新对齐一次
export function watchTheme(onChange: (mode: ThemeMode) => void): void {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", () => {
    if (storedTheme() === "system") onChange("system");
  });
  document.addEventListener("astro:page-load", () => onChange(storedTheme()));
}

// ClientRouter 换页会把 <html> 上的 class 和属性一起重置（dark、data-theme-mode
// 都没了），而服务器渲染出来的 HTML 本身不带主题。所以交换完立刻按存下来的偏好
// 重设一次——放在 after-swap 里，赶在新内容绘制之前，深色用户才不会被闪一下白。
function restoreTheme(): void {
  applyTheme(storedTheme());
}

document.addEventListener("astro:after-swap", restoreTheme);
document.addEventListener("astro:page-load", restoreTheme);
