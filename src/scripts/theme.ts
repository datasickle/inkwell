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

// 跟随系统时要响应系统切换；换页后（ClientRouter）也要重新对齐一次
export function watchTheme(onChange: (mode: ThemeMode) => void): void {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", () => {
    if (storedTheme() === "system") onChange("system");
  });
  document.addEventListener("astro:page-load", () => onChange(storedTheme()));
}
