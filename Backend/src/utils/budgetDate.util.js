const MONTH_NAMES_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const MONTH_NAMES_FULL = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const roundMoney = (val) => Math.round((Number(val) || 0) * 100) / 100;
const roundPercent = (val) => Math.round((Number(val) || 0) * 10) / 10;
const pad2 = (n) => String(n).padStart(2, "0");

function resolveTimeZone(tz) {
  if (!tz) return "UTC";
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

function getCalendarPartsInTz(date, tz) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
  };
}

function getTimeZoneOffsetMs(utcDate, tz) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(utcDate);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hour = Number(map.hour) === 24 ? 0 : Number(map.hour);
  const wallAsUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    hour,
    Number(map.minute),
    Number(map.second),
    utcDate.getUTCMilliseconds(),
  );
  return wallAsUtc - utcDate.getTime();
}

function zonedWallTimeToUtc(year, month, day, hour, minute, second, ms, tz) {
  const guess = Date.UTC(year, month - 1, day, hour, minute, second, ms);
  const offset1 = getTimeZoneOffsetMs(new Date(guess), tz);
  const firstPass = guess - offset1;
  // Second pass handles DST transition boundaries accurately
  const offset2 = getTimeZoneOffsetMs(new Date(firstPass), tz);
  return new Date(guess - offset2);
}

function getLastDayOfMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function addMonthsToCalendar(year, month, deltaMonths) {
  const totalMonths = year * 12 + (month - 1) + deltaMonths;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonth = (((totalMonths % 12) + 12) % 12) + 1;
  return { year: nextYear, month: nextMonth };
}

function getMonthBoundsUtc(year, month, tz) {
  const lastDay = getLastDayOfMonth(year, month);
  const start = zonedWallTimeToUtc(year, month, 1, 0, 0, 0, 0, tz);
  const end = zonedWallTimeToUtc(year, month, lastDay, 23, 59, 59, 999, tz);
  return { start, end, lastDay };
}

function getMonthKey(year, month) {
  return `${year}-${pad2(month)}`;
}

function getMonthShortLabel(year, month) {
  return `${MONTH_NAMES_SHORT[month - 1]} ${year}`;
}

function getMonthFullLabel(year, month) {
  return `${MONTH_NAMES_FULL[month - 1]} ${year}`;
}

export {
  MONTH_NAMES_SHORT,
  MONTH_NAMES_FULL,
  roundMoney,
  roundPercent,
  pad2,
  resolveTimeZone,
  getCalendarPartsInTz,
  getLastDayOfMonth,
  addMonthsToCalendar,
  getMonthBoundsUtc,
  getMonthKey,
  getMonthShortLabel,
  getMonthFullLabel,
};
