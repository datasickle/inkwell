// 年份 + 「全部」+ 月份日历，文章页与碎片页共用。
// 约定：筛选条本身带 data-filter-bar（单位放 data-filter-unit），
// 被筛的每一条带 data-filter-item（data-year / data-month），
// 年份分组带 data-filter-group，空状态带 data-filter-empty，
// 有计数的元素带 data-filter-count，被换掉时要整块动一下的容器带 data-filter-list。
//
// 年份可以是空串（「全部年份」）：这时月份跨年统计——点「11 月」是每年 11 月。
import { onDoc } from "../lib/nav-cleanup";

const HASH_RE = /^#(?:(\d{4})(?:-(\d{2}))?|(\d{2}))$/;

export function initArchiveFilter() {
  const bar = document.querySelector<HTMLElement>("[data-filter-bar]");
  if (!bar || bar.dataset.bound === "1") return;
  bar.dataset.bound = "1";

  const unit = bar.dataset.filterUnit || "条";
  const items = [...document.querySelectorAll<HTMLElement>("[data-filter-item]")];
  const groups = [...document.querySelectorAll<HTMLElement>("[data-filter-group]")];
  const list = document.querySelector<HTMLElement>("[data-filter-list]");
  const chips = [...bar.querySelectorAll<HTMLElement>("[data-filter-month]")];
  const count = document.querySelector<HTMLElement>("[data-filter-count]");
  const empty = document.querySelector<HTMLElement>("[data-filter-empty]");
  const yearBtn = bar.querySelector<HTMLButtonElement>("#year-btn");
  const yearMenu = bar.querySelector<HTMLUListElement>("#year-menu");
  const yearLabel = bar.querySelector<HTMLElement>("#year-label");
  const yearOptions = [...bar.querySelectorAll<HTMLElement>("#year-menu [data-year]")];
  const monthBtn = bar.querySelector<HTMLButtonElement>("#month-btn");
  const monthMenu = bar.querySelector<HTMLElement>("#month-menu");
  const monthLabel = bar.querySelector<HTMLElement>("#month-label");
  const monthCells = [...bar.querySelectorAll<HTMLButtonElement>("#month-menu [data-month-cell]")];

  /** 全年份与单一年份两种计数方式：`2026-11` 和 `11` */
  const byMonth = new Map<string, number>();
  const byMonthOnly = new Map<string, number>();
  for (const item of items) {
    const key = item.dataset.month;
    if (!key) continue;
    byMonth.set(key, (byMonth.get(key) ?? 0) + 1);
    const mm = key.slice(5);
    byMonthOnly.set(mm, (byMonthOnly.get(mm) ?? 0) + 1);
  }

  const countFor = (mm: string) =>
    year ? (byMonth.get(`${year}-${mm}`) ?? 0) : (byMonthOnly.get(mm) ?? 0);

  let year =
    yearOptions.find((option) => option.getAttribute("aria-selected") === "true")?.dataset.year ?? "";
  let month = "all";
  /** 上一次真正选过的月份：点「全部」之后仍然记住，打开日历时给个虚线框 */
  let picked: string | null = null;

  const readHash = () => {
    const hit = HASH_RE.exec(location.hash);
    if (!hit) return null;
    if (hit[3]) return { year: "", month: hit[3] };
    if (!hit[1]) return null;
    return { year: hit[1], month: hit[2] ? `${hit[1]}-${hit[2]}` : "all" };
  };

  const matchesMonth = (key: string | undefined) => {
    if (month === "all") return true;
    if (!key) return false;
    return year ? key === month : key.slice(5) === month;
  };

  const cellKey = (mm: string) => (year ? `${year}-${mm}` : mm);

  const syncMonthUI = () => {
    for (const cell of monthCells) {
      const mm = cell.dataset.monthCell ?? "";
      const key = cellKey(mm);
      const has = countFor(mm) > 0;
      cell.disabled = !has;
      cell.classList.toggle("is-empty", !has);
      cell.classList.toggle("is-active", has && month === key);
      cell.classList.toggle("is-last", has && month !== key && picked === key);
      cell.setAttribute("aria-pressed", String(has && month === key));
    }
    if (monthLabel) {
      monthLabel.textContent = month === "all" ? "月份" : `${Number(month.slice(-2))}月`;
    }
    monthBtn?.classList.toggle("is-active", month !== "all");
  };

  const apply = () => {
    let shown = 0;
    for (const item of items) {
      const okYear = !year || item.dataset.year === year;
      const ok = okYear && matchesMonth(item.dataset.month);
      item.hidden = !ok;
      if (ok) shown += 1;
    }
    for (const group of groups) {
      group.hidden = !group.querySelector<HTMLElement>("[data-filter-item]:not([hidden])");
    }
    for (const chip of chips) {
      chip.classList.toggle("is-active", (chip.dataset.filterMonth ?? "all") === month);
    }
    syncMonthUI();
    if (count) count.textContent = `共 ${shown} ${unit}`;
    if (empty) empty.hidden = shown > 0;
    if (list && shown > 0) {
      list.classList.remove("filter-swap");
      void list.offsetWidth;
      list.classList.add("filter-swap");
    }
  };

  const syncHash = () => {
    const next = month !== "all" ? `#${month}` : "";
    if (location.hash === next) return;
    history.replaceState(null, "", `${location.pathname}${location.search}${next}`);
  };

  const setMonth = (next: string, writeHash = true) => {
    month = next;
    if (next !== "all") {
      picked = next;
      year = next.length === 7 ? next.slice(0, 4) : "";
      syncYearUI();
    }
    apply();
    if (writeHash) syncHash();
  };

  const syncYearUI = () => {
    if (yearLabel) yearLabel.textContent = year || "全部";
    for (const option of yearOptions) {
      option.setAttribute("aria-selected", String((option.dataset.year ?? "") === year));
    }
  };

  const setYear = (next: string, writeHash = true) => {
    year = next;
    syncYearUI();
    // 换年份后，原来选的具体月份可能已经不存在了：回到「全部」
    if (month !== "all") {
      if (!year || month.length === 7) month = "all";
    }
    apply();
    if (writeHash) syncHash();
  };

  for (const chip of chips) {
    chip.addEventListener("click", () => setMonth(chip.dataset.filterMonth ?? "all"));
  }

  const closeMonthMenu = () => {
    if (!monthMenu || monthMenu.hidden) return;
    monthMenu.hidden = true;
    monthBtn?.setAttribute("aria-expanded", "false");
  };

  if (monthBtn && monthMenu) {
    monthBtn.addEventListener("click", () => {
      const open = monthMenu.hidden;
      // 打开日历先回到「全部」：先看全年，再点月份才筛
      if (open && month !== "all") setMonth("all");
      monthMenu.hidden = !open;
      monthBtn.setAttribute("aria-expanded", String(open));
      if (!open) return;
      const marked =
        monthCells.find((cell) => cell.classList.contains("is-active")) ??
        monthCells.find((cell) => cell.classList.contains("is-last"));
      const first = monthCells.find((cell) => !cell.disabled);
      (marked ?? first)?.focus();
    });

    for (const cell of monthCells) {
      cell.addEventListener("click", () => {
        if (cell.disabled) return;
        const mm = cell.dataset.monthCell ?? "";
        setMonth(cellKey(mm));
        closeMonthMenu();
        monthBtn.focus();
      });
    }

    monthMenu.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMonthMenu();
        monthBtn.focus();
        return;
      }
      const step =
        event.key === "ArrowRight" || event.key === "ArrowDown"
          ? 1
          : event.key === "ArrowLeft" || event.key === "ArrowUp"
            ? -1
            : 0;
      if (!step) return;
      event.preventDefault();
      const enabled = monthCells.filter((cell) => !cell.disabled);
      const index = enabled.indexOf(document.activeElement as HTMLButtonElement);
      enabled[(index + step + enabled.length) % enabled.length]?.focus();
    });

    onDoc("click", (event) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest(".month-pick")) closeMonthMenu();
    });

    onDoc("keydown", (event) => {
      if ((event as KeyboardEvent).key === "Escape") closeMonthMenu();
    });
  }

  const closeYearMenu = () => {
    if (!yearMenu || yearMenu.hidden) return;
    yearMenu.hidden = true;
    yearBtn?.setAttribute("aria-expanded", "false");
  };

  if (yearBtn && yearMenu) {
    yearBtn.addEventListener("click", () => {
      const open = yearMenu.hidden;
      yearMenu.hidden = !open;
      yearBtn.setAttribute("aria-expanded", String(open));
      if (open) yearMenu.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
    });

    for (const option of yearOptions) {
      option.addEventListener("click", () => {
        setYear(option.dataset.year ?? "");
        closeYearMenu();
        yearBtn.focus();
      });
      option.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          option.click();
        }
      });
    }

    yearMenu.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeYearMenu();
        yearBtn.focus();
        return;
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      const index = yearOptions.indexOf(document.activeElement as HTMLElement);
      const step = event.key === "ArrowDown" ? 1 : -1;
      yearOptions[(index + step + yearOptions.length) % yearOptions.length]?.focus();
    });

    onDoc("click", (event) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest(".year-pick")) closeYearMenu();
    });

    onDoc("keydown", (event) => {
      if ((event as KeyboardEvent).key === "Escape") closeYearMenu();
    });
  }

  const fromHash = readHash();
  if (fromHash) {
    year = fromHash.year;
    month = fromHash.month;
    picked = month !== "all" ? month : null;
    syncYearUI();
  }

  window.addEventListener("hashchange", () => {
    const hit = readHash();
    if (!hit) return;
    year = hit.year;
    month = hit.month;
    syncYearUI();
    apply();
  });

  apply();
}
