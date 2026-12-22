const MONTH_OPTIONS = [
  { label: "January", short: "Jan", value: 1 },
  { label: "February", short: "Feb", value: 2 },
  { label: "March", short: "Mar", value: 3 },
  { label: "April", short: "Apr", value: 4 },
  { label: "May", short: "May", value: 5 },
  { label: "June", short: "Jun", value: 6 },
  { label: "July", short: "Jul", value: 7 },
  { label: "August", short: "Aug", value: 8 },
  { label: "September", short: "Sep", value: 9 },
  { label: "October", short: "Oct", value: 10 },
  { label: "November", short: "Nov", value: 11 },
  { label: "December", short: "Dec", value: 12 },
];

function getBrowserTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

function getCurrentMonthYear() {
  const now = new Date();
  return {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
}

function shiftMonthYear(month, year, delta) {
  const total = year * 12 + (month - 1) + delta;
  return {
    year: Math.floor(total / 12),
    month: (((total % 12) + 12) % 12) + 1,
  };
}

function getMonthLabel(month, year) {
  const found = MONTH_OPTIONS.find((m) => m.value === Number(month));
  return found ? `${found.label} ${year}` : `${month}/${year}`;
}

function getYearOptions(centerYear) {
  const current = new Date().getFullYear();
  const min = Math.min(current - 4, centerYear - 1);
  const max = Math.max(current + 2, centerYear + 1);
  const years = [];
  for (let y = max; y >= min; y -= 1) {
    years.push({ label: String(y), value: String(y) });
  }
  return years;
}

function getStatusMeta(status) {
  switch (status) {
    case "over_budget":
      return {
        label: "Over Budget",
        badgeClass:
          "border-destructive/30 bg-destructive/10 text-destructive dark:border-destructive/40 dark:bg-destructive/15",
        barClass: "bg-destructive",
        textClass: "text-destructive",
      };
    case "near_limit":
      return {
        label: "Near Limit",
        badgeClass:
          "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:border-orange-400/30 dark:bg-orange-400/15 dark:text-orange-300",
        barClass: "bg-orange-500 dark:bg-orange-400",
        textClass: "text-orange-600 dark:text-orange-400",
      };
    case "approaching":
      return {
        label: "Approaching Limit",
        badgeClass:
          "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300",
        barClass: "bg-amber-500 dark:bg-amber-400",
        textClass: "text-amber-600 dark:text-amber-400",
      };
    case "no_budget":
      return {
        label: "No Budget",
        badgeClass:
          "border-border bg-muted text-muted-foreground",
        barClass: "bg-muted-foreground/40",
        textClass: "text-muted-foreground",
      };
    default:
      return {
        label: "On Track",
        badgeClass:
          "border-myGreenMD/30 bg-myGreenMD/10 text-myGreenLG dark:border-myGreenSM/30 dark:bg-myGreenMD/15 dark:text-myGreenSM",
        barClass: "bg-myGreenMD dark:bg-myGreenSM",
        textClass: "text-myGreenLG dark:text-myGreenSM",
      };
  }
}

function clampProgress(utilization) {
  const num = Number(utilization) || 0;
  return Math.max(0, Math.min(100, num));
}

function formatUtilization(utilization) {
  const num = Number(utilization) || 0;
  return Number.isInteger(num) ? `${num}%` : `${num.toFixed(1)}%`;
}

export {
  MONTH_OPTIONS,
  getBrowserTimeZone,
  getCurrentMonthYear,
  shiftMonthYear,
  getMonthLabel,
  getYearOptions,
  getStatusMeta,
  clampProgress,
  formatUtilization,
};
