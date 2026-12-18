import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import Expense from "../models/expense.model.js";
import {
  getDashboardCache,
  setDashboardCache,
} from "../services/cache.service.js";

const PAYMENT_LABELS = {
  cash: "Cash",
  upi: "UPI",
  card: "Card",
  netbanking: "Net Banking",
};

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

const roundMoney = (val) => Math.round((Number(val) || 0) * 100) / 100;
const roundPercent = (val) => Math.round((Number(val) || 0) * 10) / 10;
const pad2 = (n) => String(n).padStart(2, "0");

// ---------------------------------------------------------------------------
// Timezone-safe calendar helpers (pure JS, no extra deps)
// ---------------------------------------------------------------------------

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

function addDaysToCalendar(year, month, day, deltaDays) {
  const d = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

function addMonthsToCalendar(year, month, deltaMonths) {
  const totalMonths = year * 12 + (month - 1) + deltaMonths;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonth = (totalMonths % 12) + 1;
  return { year: nextYear, month: nextMonth, day: 1 };
}

function extractCalendarDate(rawValue, tz) {
  if (typeof rawValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawValue.trim())) {
    const [y, m, d] = rawValue.trim().split("-").map(Number);
    return { year: y, month: m, day: d };
  }
  return getCalendarPartsInTz(new Date(rawValue), tz);
}

function calendarKey({ year, month, day }, granularity) {
  if (granularity === "month") return `${year}-${pad2(month)}`;
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function formatBucketLabel(key, granularity) {
  if (granularity === "month") {
    const [y, m] = key.split("-").map(Number);
    return `${MONTH_NAMES_SHORT[m - 1]} ${y}`;
  }
  const [, m, d] = key.split("-").map(Number);
  return `${MONTH_NAMES_SHORT[m - 1]} ${d}`;
}

function resolveDateWindows({ range, startDateRaw, endDateRaw, tz }) {
  const today = getCalendarPartsInTz(new Date(), tz);
  const todayKey = calendarKey(today, "day");

  if (range === "all") {
    return {
      todayKey,
      granularity: "month",
      currentStart: null,
      currentEnd: null,
      previousStart: null,
      previousEnd: null,
      startCal: null,
      endCal: null,
    };
  }

  if (range === "7d" || range === "30d") {
    const days = range === "7d" ? 7 : 30;
    const startCal = addDaysToCalendar(today.year, today.month, today.day, -(days - 1));
    const prevEndCal = addDaysToCalendar(startCal.year, startCal.month, startCal.day, -1);
    const prevStartCal = addDaysToCalendar(prevEndCal.year, prevEndCal.month, prevEndCal.day, -(days - 1));

    return {
      todayKey,
      granularity: "day",
      currentStart: zonedWallTimeToUtc(startCal.year, startCal.month, startCal.day, 0, 0, 0, 0, tz),
      currentEnd: zonedWallTimeToUtc(today.year, today.month, today.day, 23, 59, 59, 999, tz),
      previousStart: zonedWallTimeToUtc(prevStartCal.year, prevStartCal.month, prevStartCal.day, 0, 0, 0, 0, tz),
      previousEnd: zonedWallTimeToUtc(prevEndCal.year, prevEndCal.month, prevEndCal.day, 23, 59, 59, 999, tz),
      startCal,
      endCal: today,
    };
  }

  if (range === "6m" || range === "1y") {
    const months = range === "6m" ? 6 : 12;
    const startCal = addMonthsToCalendar(today.year, today.month, -(months - 1));
    const lastDayCurr = getLastDayOfMonth(today.year, today.month);
    const endCal = { year: today.year, month: today.month, day: lastDayCurr };

    const prevEndCalBase = addMonthsToCalendar(startCal.year, startCal.month, -1);
    const prevLastDay = getLastDayOfMonth(prevEndCalBase.year, prevEndCalBase.month);
    const prevStartCal = addMonthsToCalendar(prevEndCalBase.year, prevEndCalBase.month, -(months - 1));

    return {
      todayKey,
      granularity: "month",
      currentStart: zonedWallTimeToUtc(startCal.year, startCal.month, 1, 0, 0, 0, 0, tz),
      currentEnd: zonedWallTimeToUtc(endCal.year, endCal.month, endCal.day, 23, 59, 59, 999, tz),
      previousStart: zonedWallTimeToUtc(prevStartCal.year, prevStartCal.month, 1, 0, 0, 0, 0, tz),
      previousEnd: zonedWallTimeToUtc(prevEndCalBase.year, prevEndCalBase.month, prevLastDay, 23, 59, 59, 999, tz),
      startCal,
      endCal,
    };
  }

  if (range === "custom") {
    const startCal = extractCalendarDate(startDateRaw, tz);
    const endCal = endDateRaw ? extractCalendarDate(endDateRaw, tz) : today;
    const spanDays =
      Math.round(
        (Date.UTC(endCal.year, endCal.month - 1, endCal.day) -
          Date.UTC(startCal.year, startCal.month - 1, startCal.day)) /
          86400000,
      ) + 1;

    const granularity = spanDays <= 45 ? "day" : "month";
    const prevEndCal = addDaysToCalendar(startCal.year, startCal.month, startCal.day, -1);
    const prevStartCal = addDaysToCalendar(prevEndCal.year, prevEndCal.month, prevEndCal.day, -(spanDays - 1));

    return {
      todayKey,
      granularity,
      currentStart: zonedWallTimeToUtc(startCal.year, startCal.month, startCal.day, 0, 0, 0, 0, tz),
      currentEnd: zonedWallTimeToUtc(endCal.year, endCal.month, endCal.day, 23, 59, 59, 999, tz),
      previousStart: zonedWallTimeToUtc(prevStartCal.year, prevStartCal.month, prevStartCal.day, 0, 0, 0, 0, tz),
      previousEnd: zonedWallTimeToUtc(prevEndCal.year, prevEndCal.month, prevEndCal.day, 23, 59, 59, 999, tz),
      startCal,
      endCal,
    };
  }

  // Default: "this_month"
  const startCal = { year: today.year, month: today.month, day: 1 };
  const lastDayCurr = getLastDayOfMonth(today.year, today.month);
  const endCal = { year: today.year, month: today.month, day: lastDayCurr };

  const prevMonth = addMonthsToCalendar(today.year, today.month, -1);
  const prevLastDay = getLastDayOfMonth(prevMonth.year, prevMonth.month);

  return {
    todayKey,
    granularity: "day",
    currentStart: zonedWallTimeToUtc(startCal.year, startCal.month, 1, 0, 0, 0, 0, tz),
    currentEnd: zonedWallTimeToUtc(endCal.year, endCal.month, endCal.day, 23, 59, 59, 999, tz),
    previousStart: zonedWallTimeToUtc(prevMonth.year, prevMonth.month, 1, 0, 0, 0, 0, tz),
    previousEnd: zonedWallTimeToUtc(prevMonth.year, prevMonth.month, prevLastDay, 23, 59, 59, 999, tz),
    startCal,
    endCal,
  };
}

function buildZeroFilledTrend(rawTrend, granularity, startCal, endCal) {
  const map = new Map(
    rawTrend.map((item) => [
      item._id,
      { total: roundMoney(item.total), count: item.count },
    ]),
  );

  // Determine bounds for "all" range from observed data
  let start = startCal;
  let end = endCal;
  if (!start || !end) {
    if (rawTrend.length === 0) return [];
    const [sy, sm] = rawTrend[0]._id.split("-").map(Number);
    const [ey, em] = rawTrend[rawTrend.length - 1]._id.split("-").map(Number);
    start = { year: sy, month: sm, day: 1 };
    end = { year: ey, month: em, day: 1 };
  }

  if (granularity === "day") {
    const startUtc = Date.UTC(start.year, start.month - 1, start.day);
    const endUtc = Date.UTC(end.year, end.month - 1, end.day);
    const dayCount = Math.round((endUtc - startUtc) / 86400000) + 1;

    if (dayCount > 366) {
      return rawTrend.map((item) => ({
        key: item._id,
        label: formatBucketLabel(item._id, "day"),
        total: roundMoney(item.total),
        count: item.count,
      }));
    }

    const result = [];
    for (let i = 0; i < dayCount; i += 1) {
      const cal = addDaysToCalendar(start.year, start.month, start.day, i);
      const key = calendarKey(cal, "day");
      const found = map.get(key);
      result.push({
        key,
        label: formatBucketLabel(key, "day"),
        total: found ? found.total : 0,
        count: found ? found.count : 0,
      });
    }
    return result;
  }

  // Monthly granularity
  const monthCount =
    (end.year - start.year) * 12 + (end.month - start.month) + 1;

  if (monthCount > 120) {
    return rawTrend.map((item) => ({
      key: item._id,
      label: formatBucketLabel(item._id, "month"),
      total: roundMoney(item.total),
      count: item.count,
    }));
  }

  const result = [];
  for (let i = 0; i < monthCount; i += 1) {
    const cal = addMonthsToCalendar(start.year, start.month, i);
    const key = calendarKey(cal, "month");
    const found = map.get(key);
    result.push({
      key,
      label: formatBucketLabel(key, "month"),
      total: found ? found.total : 0,
      count: found ? found.count : 0,
    });
  }
  return result;
}

// ---------------------------------------------------------------------------
// Controller
// ---------------------------------------------------------------------------

const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const range = req.query.range || "this_month";
  const categoryId = req.query.categoryId || null;
  const paymentMethod = req.query.paymentMethod || null;
  const tz = resolveTimeZone(req.query.tz);

  const windows = resolveDateWindows({
    range,
    startDateRaw: req.query.startDate,
    endDateRaw: req.query.endDate,
    tz,
  });

  const cacheParams = {
    range,
    todayKey: windows.todayKey, 
    startDate: windows.currentStart ? windows.currentStart.toISOString() : "all",
    endDate: windows.currentEnd ? windows.currentEnd.toISOString() : "all",
    categoryId,
    paymentMethod,
    tz,
  };

  const cached = await getDashboardCache(req.user._id, cacheParams);
  if (cached) {
    return res.status(200).json(
      new ApiResponse(200, "Dashboard analytics fetched successfully", {
        ...cached,
        meta: { ...cached.meta, cached: true },
      }),
    );
  }

  const userObjectId = new mongoose.Types.ObjectId(req.user._id);
  const baseMatch = { userId: userObjectId };
  if (categoryId) baseMatch.categoryId = new mongoose.Types.ObjectId(categoryId);
  if (paymentMethod) baseMatch.paymentMethod = paymentMethod;

  const currentMatch = { ...baseMatch };
  if (windows.currentStart && windows.currentEnd) {
    currentMatch.date = {
      $gte: windows.currentStart,
      $lte: windows.currentEnd,
    };
  }

  const dateFormat = windows.granularity === "day" ? "%Y-%m-%d" : "%Y-%m";

  const currentPipeline = Expense.aggregate([
    { $match: currentMatch },
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              totalSpent: { $sum: "$amount" },
              expenseCount: { $sum: 1 },
              maxExpense: { $max: "$amount" },
              minExpense: { $min: "$amount" },
            },
          },
        ],
        trend: [
          {
            $group: {
              _id: {
                $dateToString: {
                  format: dateFormat,
                  date: "$date",
                  timezone: tz,
                },
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
        byCategory: [
          {
            $group: {
              _id: "$categoryId",
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          {
            $lookup: {
              from: "categories",
              localField: "_id",
              foreignField: "_id",
              as: "category",
            },
          },
          { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
          {
            $project: {
              _id: 0,
              categoryId: "$_id",
              name: { $ifNull: ["$category.name", "Uncategorized"] },
              icon: { $ifNull: ["$category.icon", null] },
              total: 1,
              count: 1,
            },
          },
          { $sort: { total: -1 } },
        ],
        byPaymentMethod: [
          {
            $group: {
              _id: { $ifNull: ["$paymentMethod", "cash"] },
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          { $sort: { total: -1 } },
        ],
        recentExpenses: [
          { $sort: { date: -1, createdAt: -1 } },
          { $limit: 5 },
          {
            $lookup: {
              from: "categories",
              localField: "categoryId",
              foreignField: "_id",
              as: "category",
            },
          },
          { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
          {
            $project: {
              _id: 1,
              title: 1,
              amount: 1,
              date: 1,
              paymentMethod: 1,
              description: 1,
              category: {
                _id: "$category._id",
                name: { $ifNull: ["$category.name", "Uncategorized"] },
                icon: { $ifNull: ["$category.icon", null] },
              },
            },
          },
        ],
      },
    },
  ]);

  const previousPipeline =
    windows.previousStart && windows.previousEnd
      ? Expense.aggregate([
          {
            $match: {
              ...baseMatch,
              date: {
                $gte: windows.previousStart,
                $lte: windows.previousEnd,
              },
            },
          },
          {
            $group: {
              _id: null,
              totalSpent: { $sum: "$amount" },
              expenseCount: { $sum: 1 },
            },
          },
        ])
      : Promise.resolve(null);

  const [[facetResult], prevResult] = await Promise.all([
    currentPipeline,
    previousPipeline,
  ]);

  const totalsDoc = facetResult?.totals?.[0] || null;
  const totalSpent = roundMoney(totalsDoc?.totalSpent ?? 0);
  const expenseCount = totalsDoc?.expenseCount ?? 0;
  const averageExpense =
    expenseCount > 0 ? roundMoney(totalSpent / expenseCount) : 0;
  const maxExpense = roundMoney(totalsDoc?.maxExpense ?? 0);
  const minExpense = roundMoney(totalsDoc?.minExpense ?? 0);

  let previousTotal = null;
  let deltaPercent = null;
  if (prevResult !== null) {
    previousTotal = roundMoney(prevResult?.[0]?.totalSpent ?? 0);
    if (previousTotal === 0) {
      deltaPercent = totalSpent === 0 ? 0 : null;
    } else {
      deltaPercent = roundPercent(
        ((totalSpent - previousTotal) / previousTotal) * 100,
      );
    }
  }

  const categoryBreakdown = (facetResult?.byCategory ?? []).map((item) => {
    const total = roundMoney(item.total);
    return {
      categoryId: item.categoryId,
      name: item.name,
      icon: item.icon,
      total,
      count: item.count,
      sharePercent: totalSpent > 0 ? roundPercent((total / totalSpent) * 100) : 0,
    };
  });

  const paymentMethodBreakdown = (facetResult?.byPaymentMethod ?? []).map(
    (item) => {
      const total = roundMoney(item.total);
      return {
        method: item._id,
        label: PAYMENT_LABELS[item._id] || item._id,
        total,
        count: item.count,
        sharePercent:
          totalSpent > 0 ? roundPercent((total / totalSpent) * 100) : 0,
      };
    },
  );

  const trend = buildZeroFilledTrend(
    facetResult?.trend ?? [],
    windows.granularity,
    windows.startCal,
    windows.endCal,
  );

  const topCategory =
    categoryBreakdown.length > 0
      ? {
          name: categoryBreakdown[0].name,
          total: categoryBreakdown[0].total,
          sharePercent: categoryBreakdown[0].sharePercent,
        }
      : null;

  const topPaymentMethod =
    paymentMethodBreakdown.length > 0
      ? {
          method: paymentMethodBreakdown[0].method,
          label: paymentMethodBreakdown[0].label,
          total: paymentMethodBreakdown[0].total,
          sharePercent: paymentMethodBreakdown[0].sharePercent,
        }
      : null;

  const responseData = {
    summary: {
      totalSpent,
      expenseCount,
      averageExpense,
      maxExpense,
      minExpense,
      previousTotal,
      deltaPercent,
      topCategory,
      topPaymentMethod,
    },
    trend,
    categoryBreakdown,
    paymentMethodBreakdown,
    recentExpenses: facetResult?.recentExpenses ?? [],
    meta: {
      range,
      startDate: windows.currentStart ? windows.currentStart.toISOString() : null,
      endDate: windows.currentEnd ? windows.currentEnd.toISOString() : null,
      previousStartDate: windows.previousStart
        ? windows.previousStart.toISOString()
        : null,
      previousEndDate: windows.previousEnd
        ? windows.previousEnd.toISOString()
        : null,
      granularity: windows.granularity,
      tz,
      cached: false,
    },
  };

  await setDashboardCache(req.user._id, cacheParams, responseData);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Dashboard analytics fetched successfully",
        responseData,
      ),
    );
});

export { getDashboardAnalytics };
