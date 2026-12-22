import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import Budget from "../models/budget.model.js";
import Category from "../models/category.model.js";
import Expense from "../models/expense.model.js";
import {
  getBudgetCache,
  setBudgetCache,
  invalidateUserBudgets,
} from "../services/cache.service.js";
import {
  MONTH_NAMES_SHORT,
  roundMoney,
  roundPercent,
  pad2,
  resolveTimeZone,
  getCalendarPartsInTz,
  addMonthsToCalendar,
  getMonthBoundsUtc,
  getMonthKey,
  getMonthShortLabel,
  getMonthFullLabel,
} from "../utils/budgetDate.util.js";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function resolveBudgetPeriod(query) {
  const tz = resolveTimeZone(query.tz);
  const today = getCalendarPartsInTz(new Date(), tz);
  const month = Number(query.month) || today.month;
  const year = Number(query.year) || today.year;
  const { start, end, lastDay } = getMonthBoundsUtc(year, month, tz);

  const monthIndex = year * 12 + (month - 1);
  const todayMonthIndex = today.year * 12 + (today.month - 1);

  return {
    month,
    year,
    tz,
    today,
    start,
    end,
    lastDay,
    key: getMonthKey(year, month),
    label: getMonthFullLabel(year, month),
    shortLabel: getMonthShortLabel(year, month),
    isFutureMonth: monthIndex > todayMonthIndex,
    isCurrentMonth: monthIndex === todayMonthIndex,
    startDateParam: `${year}-${pad2(month)}-01`,
    endDateParam: `${year}-${pad2(month)}-${pad2(lastDay)}`,
  };
}

function getBudgetStatus(utilization) {
  if (utilization > 100) return "over_budget";
  if (utilization >= 90) return "near_limit";
  if (utilization >= 75) return "approaching";
  return "on_track";
}

function computeBudgetMetrics(budgetAmount, spentAmount) {
  const amount = roundMoney(budgetAmount);
  const spent = roundMoney(spentAmount);
  const remaining = roundMoney(amount - spent);
  const utilization = amount > 0 ? roundPercent((spent / amount) * 100) : 0;
  const isExceeded = amount > 0 && spent > amount;
  const status = amount > 0 ? getBudgetStatus(utilization) : "on_track";

  return {
    amount,
    spent,
    remaining,
    utilization,
    isExceeded,
    status,
  };
}

function formatBudgetDoc(budget, categoryMap, spentAmount, expenseCount = 0) {
  const metrics = computeBudgetMetrics(budget.amount, spentAmount);
  let category = null;

  if (budget.type === "category" && budget.categoryId) {
    const catIdStr = budget.categoryId.toString();
    const found = categoryMap.get(catIdStr);
    category = found
      ? {
          _id: catIdStr,
          name: found.name,
          icon: found.icon || null,
          isPredefined: found.userId === null,
          isDeleted: false,
        }
      : {
          _id: catIdStr,
          name: "Deleted category",
          icon: null,
          isPredefined: false,
          isDeleted: true,
        };
  }

  return {
    _id: budget._id.toString(),
    userId: budget.userId.toString(),
    name: budget.name || "",
    type: budget.type,
    categoryId: budget.categoryId ? budget.categoryId.toString() : null,
    category,
    month: budget.month,
    year: budget.year,
    description: budget.description || "",
    expenseCount,
    createdAt: budget.createdAt,
    updatedAt: budget.updatedAt,
    ...metrics,
  };
}

async function fetchCategoryMapForBudgets(budgets) {
  const catIds = [
    ...new Set(
      budgets
        .filter((b) => b.type === "category" && b.categoryId)
        .map((b) => b.categoryId.toString()),
    ),
  ];

  if (catIds.length === 0) return new Map();

  const categories = await Category.find({
    _id: { $in: catIds.map((id) => new mongoose.Types.ObjectId(id)) },
  })
    .select("name icon userId")
    .lean();

  return new Map(categories.map((cat) => [cat._id.toString(), cat]));
}

async function aggregateMonthlySpending(userObjectId, start, end) {
  const [result] = await Expense.aggregate([
    {
      $match: {
        userId: userObjectId,
        date: { $gte: start, $lte: end },
      },
    },
    {
      $facet: {
        overall: [
          {
            $group: {
              _id: null,
              totalSpent: { $sum: "$amount" },
              expenseCount: { $sum: 1 },
            },
          },
        ],
        byCategory: [
          {
            $group: {
              _id: "$categoryId",
              totalSpent: { $sum: "$amount" },
              expenseCount: { $sum: 1 },
            },
          },
        ],
      },
    },
  ]);

  const overallRow = result?.overall?.[0] || { totalSpent: 0, expenseCount: 0 };
  const categorySpending = new Map(
    (result?.byCategory || []).map((row) => [
      row._id ? row._id.toString() : "",
      {
        totalSpent: roundMoney(row.totalSpent),
        expenseCount: row.expenseCount,
      },
    ]),
  );

  return {
    totalSpent: roundMoney(overallRow.totalSpent),
    expenseCount: overallRow.expenseCount,
    categorySpending,
  };
}

function getDuplicateMessage(type) {
  return type === "overall"
    ? "An overall budget already exists for this month"
    : "A budget for this category already exists for this month";
}

// ---------------------------------------------------------------------------
// POST /api/v1/budgets
// ---------------------------------------------------------------------------

const createBudget = asyncHandler(async (req, res) => {
  const { name, type, month, year, amount, description } = req.body;
  const categoryId = type === "overall" ? null : req.body.categoryId;

  if (type === "category") {
    const category = await Category.findOne({
      _id: categoryId,
      $or: [{ userId: req.user._id }, { userId: null }],
    }).lean();

    if (!category) {
      throw new ApiError(404, "Category not found");
    }
  }

  const duplicateFilter =
    type === "overall"
      ? { userId: req.user._id, type: "overall", month, year }
      : { userId: req.user._id, type: "category", categoryId, month, year };

  const existing = await Budget.findOne(duplicateFilter).lean();
  if (existing) {
    throw new ApiError(409, getDuplicateMessage(type));
  }

  let budget;
  try {
    budget = await Budget.create({
      userId: req.user._id,
      name: name || "",
      type,
      categoryId,
      amount: roundMoney(amount),
      month,
      year,
      description: description || "",
    });
  } catch (err) {
    if (err?.code === 11000) {
      throw new ApiError(409, getDuplicateMessage(type));
    }
    throw err;
  }

  await invalidateUserBudgets(req.user._id);

  const created = budget.toObject();
  const categoryMap = await fetchCategoryMapForBudgets([created]);
  const formatted = formatBudgetDoc(created, categoryMap, 0, 0);

  return res
    .status(201)
    .json(new ApiResponse(201, "Budget created successfully", formatted));
});

// ---------------------------------------------------------------------------
// GET /api/v1/budgets
// ---------------------------------------------------------------------------

const getBudgets = asyncHandler(async (req, res) => {
  const period = resolveBudgetPeriod(req.query);
  const cacheParams = { month: period.month, year: period.year, tz: period.tz };

  const cached = await getBudgetCache(req.user._id, "list", cacheParams);
  if (cached) {
    return res
      .status(200)
      .json(new ApiResponse(200, "Budgets fetched successfully", cached));
  }

  const userObjectId = new mongoose.Types.ObjectId(req.user._id);
  const [budgets, spending] = await Promise.all([
    Budget.find({
      userId: userObjectId,
      month: period.month,
      year: period.year,
    })
      .sort({ type: -1, createdAt: 1 })
      .lean(),
    aggregateMonthlySpending(userObjectId, period.start, period.end),
  ]);

  const categoryMap = await fetchCategoryMapForBudgets(budgets);
  const enriched = budgets.map((budget) => {
    if (budget.type === "overall") {
      return formatBudgetDoc(
        budget,
        categoryMap,
        spending.totalSpent,
        spending.expenseCount,
      );
    }
    const catStats = spending.categorySpending.get(
      budget.categoryId?.toString() || "",
    ) || { totalSpent: 0, expenseCount: 0 };
    return formatBudgetDoc(
      budget,
      categoryMap,
      catStats.totalSpent,
      catStats.expenseCount,
    );
  });

  const payload = {
    month: period.month,
    year: period.year,
    tz: period.tz,
    label: period.label,
    budgets: enriched,
  };

  await setBudgetCache(req.user._id, "list", cacheParams, payload);

  return res
    .status(200)
    .json(new ApiResponse(200, "Budgets fetched successfully", payload));
});

// ---------------------------------------------------------------------------
// GET /api/v1/budgets/summary
// ---------------------------------------------------------------------------

const getBudgetSummary = asyncHandler(async (req, res) => {
  const period = resolveBudgetPeriod(req.query);
  const prevCal = addMonthsToCalendar(period.year, period.month, -1);
  const prevBounds = getMonthBoundsUtc(prevCal.year, prevCal.month, period.tz);

  const cacheParams = {
    month: period.month,
    year: period.year,
    tz: period.tz,
  };

  const cached = await getBudgetCache(req.user._id, "summary", cacheParams);
  if (cached) {
    return res
      .status(200)
      .json(
        new ApiResponse(200, "Budget summary fetched successfully", cached),
      );
  }

  const userObjectId = new mongoose.Types.ObjectId(req.user._id);

  const [budgets, currentSpending, prevSpending] = await Promise.all([
    Budget.find({
      userId: userObjectId,
      month: period.month,
      year: period.year,
    }).lean(),
    aggregateMonthlySpending(userObjectId, period.start, period.end),
    aggregateMonthlySpending(userObjectId, prevBounds.start, prevBounds.end),
  ]);

  const categoryMap = await fetchCategoryMapForBudgets(budgets);

  const overallDoc = budgets.find((b) => b.type === "overall") || null;
  const categoryDocs = budgets.filter((b) => b.type === "category");

  const overallBudget = overallDoc
    ? formatBudgetDoc(
        overallDoc,
        categoryMap,
        currentSpending.totalSpent,
        currentSpending.expenseCount,
      )
    : null;

  const categoryBudgets = categoryDocs
    .map((doc) => {
      const catStats = currentSpending.categorySpending.get(
        doc.categoryId?.toString() || "",
      ) || { totalSpent: 0, expenseCount: 0 };
      return formatBudgetDoc(
        doc,
        categoryMap,
        catStats.totalSpent,
        catStats.expenseCount,
      );
    })
    .sort((a, b) => {
      if (b.utilization !== a.utilization) return b.utilization - a.utilization;
      return b.spent - a.spent;
    });

  const categoryBudgetTotal = roundMoney(
    categoryBudgets.reduce((sum, b) => sum + b.amount, 0),
  );
  const budgetedCategorySpent = roundMoney(
    categoryBudgets.reduce((sum, b) => sum + b.spent, 0),
  );
  const exceededCount = categoryBudgets.filter((b) => b.isExceeded).length;
  const warnings = categoryBudgets.filter((b) => b.utilization >= 75);

  const hasOverallBudget = Boolean(overallBudget);
  const hasCategoryBudgets = categoryBudgets.length > 0;

  // Avoid double-counting overall and category budgets.
  // If an overall budget exists, it is the primary monthly limit compared against all spending.
  // Otherwise, total budget is the sum of category budgets compared against spending in those categories.
  const totalBudget = hasOverallBudget
    ? overallBudget.amount
    : categoryBudgetTotal;
  const trackedSpent = hasOverallBudget
    ? currentSpending.totalSpent
    : budgetedCategorySpent;
  const overviewMetrics = computeBudgetMetrics(totalBudget, trackedSpent);

  const unallocatedAmount = hasOverallBudget
    ? roundMoney(overallBudget.amount - categoryBudgetTotal)
    : null;
  const unbudgetedSpent = roundMoney(
    Math.max(0, currentSpending.totalSpent - budgetedCategorySpent),
  );

  const deltaPercent =
    prevSpending.totalSpent > 0
      ? roundPercent(
          ((currentSpending.totalSpent - prevSpending.totalSpent) /
            prevSpending.totalSpent) *
            100,
        )
      : null;

  const payload = {
    period: {
      month: period.month,
      year: period.year,
      label: period.label,
      shortLabel: period.shortLabel,
      startDate: period.startDateParam,
      endDate: period.endDateParam,
      isFutureMonth: period.isFutureMonth,
      isCurrentMonth: period.isCurrentMonth,
      tz: period.tz,
    },
    overview: {
      totalBudget: overviewMetrics.amount,
      categoryBudgetTotal,
      unallocatedAmount,
      totalSpent: overviewMetrics.spent,
      allMonthSpent: currentSpending.totalSpent,
      budgetedCategorySpent,
      unbudgetedSpent,
      remaining: overviewMetrics.remaining,
      utilization: overviewMetrics.utilization,
      status: overviewMetrics.status,
      isExceeded: overviewMetrics.isExceeded,
      exceededCount,
      categoryBudgetCount: categoryBudgets.length,
      hasOverallBudget,
      hasCategoryBudgets,
      expenseCount: currentSpending.expenseCount,
    },
    overallBudget,
    categoryBudgets,
    warnings,
    previousMonth: {
      month: prevCal.month,
      year: prevCal.year,
      label: getMonthFullLabel(prevCal.year, prevCal.month),
      shortLabel: getMonthShortLabel(prevCal.year, prevCal.month),
      totalSpent: prevSpending.totalSpent,
      deltaPercent,
    },
  };

  await setBudgetCache(req.user._id, "summary", cacheParams, payload);

  return res
    .status(200)
    .json(
      new ApiResponse(200, "Budget summary fetched successfully", payload),
    );
});

// ---------------------------------------------------------------------------
// GET /api/v1/budgets/history
// ---------------------------------------------------------------------------

const getBudgetHistory = asyncHandler(async (req, res) => {
  const tz = resolveTimeZone(req.query.tz);
  const today = getCalendarPartsInTz(new Date(), tz);
  const monthsCount = Number(req.query.months) || 6;
  const endMonth = Number(req.query.endMonth) || today.month;
  const endYear = Number(req.query.endYear) || today.year;

  const cacheParams = { months: monthsCount, endMonth, endYear, tz };
  const cached = await getBudgetCache(req.user._id, "history", cacheParams);
  if (cached) {
    return res
      .status(200)
      .json(new ApiResponse(200, "Budget history fetched successfully", cached));
  }

  // Chronological list of months (oldest -> newest)
  const slots = [];
  for (let i = monthsCount - 1; i >= 0; i -= 1) {
    const { year, month } = addMonthsToCalendar(endYear, endMonth, -i);
    slots.push({
      year,
      month,
      key: getMonthKey(year, month),
      label: getMonthFullLabel(year, month),
      shortLabel: `${MONTH_NAMES_SHORT[month - 1]} ${String(year).slice(-2)}`,
    });
  }

  const firstSlot = slots[0];
  const lastSlot = slots[slots.length - 1];
  const { start: rangeStart } = getMonthBoundsUtc(
    firstSlot.year,
    firstSlot.month,
    tz,
  );
  const { end: rangeEnd } = getMonthBoundsUtc(
    lastSlot.year,
    lastSlot.month,
    tz,
  );

  const userObjectId = new mongoose.Types.ObjectId(req.user._id);

  const [budgets, expenseGroups] = await Promise.all([
    Budget.find({
      userId: userObjectId,
      $or: slots.map((s) => ({ year: s.year, month: s.month })),
    }).lean(),
    Expense.aggregate([
      {
        $match: {
          userId: userObjectId,
          date: { $gte: rangeStart, $lte: rangeEnd },
        },
      },
      {
        $group: {
          _id: {
            monthKey: {
              $dateToString: {
                format: "%Y-%m",
                date: "$date",
                timezone: tz,
              },
            },
            categoryId: "$categoryId",
          },
          totalSpent: { $sum: "$amount" },
          expenseCount: { $sum: 1 },
        },
      },
    ]),
  ]);

  // Index budgets by YYYY-MM
  const budgetsByMonth = new Map();
  for (const budget of budgets) {
    const key = getMonthKey(budget.year, budget.month);
    if (!budgetsByMonth.has(key)) budgetsByMonth.set(key, []);
    budgetsByMonth.get(key).push(budget);
  }

  // Index expenses by YYYY-MM
  const spendingByMonth = new Map();
  for (const group of expenseGroups) {
    const key = group._id.monthKey;
    const catId = group._id.categoryId ? group._id.categoryId.toString() : "";
    if (!spendingByMonth.has(key)) {
      spendingByMonth.set(key, {
        totalSpent: 0,
        expenseCount: 0,
        byCategory: new Map(),
      });
    }
    const entry = spendingByMonth.get(key);
    entry.totalSpent += group.totalSpent;
    entry.expenseCount += group.expenseCount;
    entry.byCategory.set(
      catId,
      roundMoney((entry.byCategory.get(catId) || 0) + group.totalSpent),
    );
  }

  const history = slots.map((slot) => {
    const monthBudgets = budgetsByMonth.get(slot.key) || [];
    const monthSpending = spendingByMonth.get(slot.key) || {
      totalSpent: 0,
      expenseCount: 0,
      byCategory: new Map(),
    };

    const overallDoc = monthBudgets.find((b) => b.type === "overall") || null;
    const categoryDocs = monthBudgets.filter((b) => b.type === "category");

    const categoryBudgetTotal = roundMoney(
      categoryDocs.reduce((sum, b) => sum + b.amount, 0),
    );
    const totalBudget = overallDoc ? roundMoney(overallDoc.amount) : categoryBudgetTotal;
    const totalSpent = roundMoney(monthSpending.totalSpent);

    let exceededCount = 0;
    let budgetedCategorySpent = 0;
    for (const catBudget of categoryDocs) {
      const catSpent =
        monthSpending.byCategory.get(catBudget.categoryId?.toString() || "") || 0;
      budgetedCategorySpent += catSpent;
      if (catSpent > catBudget.amount) exceededCount += 1;
    }

    const trackedSpent = overallDoc ? totalSpent : roundMoney(budgetedCategorySpent);
    const metrics = computeBudgetMetrics(totalBudget, trackedSpent);

    return {
      month: slot.month,
      year: slot.year,
      key: slot.key,
      label: slot.label,
      shortLabel: slot.shortLabel,
      totalBudget: metrics.amount,
      totalSpent,
      trackedSpent,
      remaining: totalBudget > 0 ? metrics.remaining : null,
      utilization: totalBudget > 0 ? metrics.utilization : 0,
      status: totalBudget > 0 ? metrics.status : "no_budget",
      exceededCount,
      overallExceeded: overallDoc ? totalSpent > overallDoc.amount : false,
      categoryBudgetCount: categoryDocs.length,
      hasOverallBudget: Boolean(overallDoc),
      hasBudget: monthBudgets.length > 0,
      expenseCount: monthSpending.expenseCount,
    };
  });

  const payload = {
    months: monthsCount,
    endMonth,
    endYear,
    tz,
    history,
  };

  await setBudgetCache(req.user._id, "history", cacheParams, payload);

  return res
    .status(200)
    .json(new ApiResponse(200, "Budget history fetched successfully", payload));
});

// ---------------------------------------------------------------------------
// GET /api/v1/budgets/:id
// ---------------------------------------------------------------------------

const getBudgetById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid budget ID");
  }

  const tz = resolveTimeZone(req.query.tz);
  const cacheParams = { id, tz };
  const cached = await getBudgetCache(req.user._id, "detail", cacheParams);
  if (cached) {
    return res
      .status(200)
      .json(new ApiResponse(200, "Budget details fetched successfully", cached));
  }

  const userObjectId = new mongoose.Types.ObjectId(req.user._id);
  const budget = await Budget.findOne({ _id: id, userId: userObjectId }).lean();
  if (!budget) {
    throw new ApiError(404, "Budget not found");
  }

  const period = resolveBudgetPeriod({
    month: budget.month,
    year: budget.year,
    tz,
  });

  const match = {
    userId: userObjectId,
    date: { $gte: period.start, $lte: period.end },
  };
  if (budget.type === "category" && budget.categoryId) {
    match.categoryId = budget.categoryId;
  }

  const [facetResult] = await Expense.aggregate([
    { $match: match },
    {
      $facet: {
        stats: [
          {
            $group: {
              _id: null,
              totalSpent: { $sum: "$amount" },
              expenseCount: { $sum: 1 },
              maxExpense: { $max: "$amount" },
              avgExpense: { $avg: "$amount" },
            },
          },
        ],
        daily: [
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$date",
                  timezone: tz,
                },
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
        ],
      },
    },
  ]);

  const statsRow = facetResult?.stats?.[0] || {
    totalSpent: 0,
    expenseCount: 0,
    maxExpense: 0,
    avgExpense: 0,
  };

  const dailyMap = new Map(
    (facetResult?.daily || []).map((row) => [
      row._id,
      { total: roundMoney(row.total), count: row.count },
    ]),
  );

  const dailyTrend = [];
  let cumulative = 0;
  for (let day = 1; day <= period.lastDay; day += 1) {
    const key = `${period.year}-${pad2(period.month)}-${pad2(day)}`;
    const entry = dailyMap.get(key) || { total: 0, count: 0 };
    cumulative = roundMoney(cumulative + entry.total);
    dailyTrend.push({
      key,
      label: `${MONTH_NAMES_SHORT[period.month - 1]} ${day}`,
      total: entry.total,
      cumulative,
      count: entry.count,
    });
  }

  const categoryMap = await fetchCategoryMapForBudgets([budget]);
  const formatted = formatBudgetDoc(
    budget,
    categoryMap,
    statsRow.totalSpent,
    statsRow.expenseCount,
  );

  const payload = {
    budget: formatted,
    period: {
      month: period.month,
      year: period.year,
      label: period.label,
      shortLabel: period.shortLabel,
      startDate: period.startDateParam,
      endDate: period.endDateParam,
      isFutureMonth: period.isFutureMonth,
      isCurrentMonth: period.isCurrentMonth,
      tz: period.tz,
    },
    expenseStats: {
      expenseCount: statsRow.expenseCount,
      maxExpense: roundMoney(statsRow.maxExpense),
      avgExpense: roundMoney(statsRow.avgExpense),
    },
    dailyTrend,
  };

  await setBudgetCache(req.user._id, "detail", cacheParams, payload);

  return res
    .status(200)
    .json(new ApiResponse(200, "Budget details fetched successfully", payload));
});

// ---------------------------------------------------------------------------
// PATCH /api/v1/budgets/:id
// ---------------------------------------------------------------------------

const updateBudget = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid budget ID");
  }

  const existing = await Budget.findOne({ _id: id, userId: req.user._id }).lean();
  if (!existing) {
    throw new ApiError(404, "Budget not found");
  }

  const updates = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.description !== undefined) updates.description = req.body.description;
  if (req.body.amount !== undefined) updates.amount = roundMoney(req.body.amount);

  const nextMonth = req.body.month ?? existing.month;
  const nextYear = req.body.year ?? existing.year;
  updates.month = nextMonth;
  updates.year = nextYear;

  let nextCategoryId = existing.categoryId;
  if (existing.type === "overall") {
    if (req.body.categoryId) {
      throw new ApiError(
        400,
        "Overall budgets cannot be assigned to a specific category",
      );
    }
    updates.categoryId = null;
    nextCategoryId = null;
  } else if (req.body.categoryId !== undefined) {
    if (!req.body.categoryId) {
      throw new ApiError(400, "Category is required for category budgets");
    }
    const category = await Category.findOne({
      _id: req.body.categoryId,
      $or: [{ userId: req.user._id }, { userId: null }],
    }).lean();
    if (!category) {
      throw new ApiError(404, "Category not found");
    }
    updates.categoryId = req.body.categoryId;
    nextCategoryId = req.body.categoryId;
  }

  const duplicateFilter =
    existing.type === "overall"
      ? {
          _id: { $ne: id },
          userId: req.user._id,
          type: "overall",
          month: nextMonth,
          year: nextYear,
        }
      : {
          _id: { $ne: id },
          userId: req.user._id,
          type: "category",
          categoryId: nextCategoryId,
          month: nextMonth,
          year: nextYear,
        };

  const duplicate = await Budget.findOne(duplicateFilter).lean();
  if (duplicate) {
    throw new ApiError(409, getDuplicateMessage(existing.type));
  }

  let updated;
  try {
    updated = await Budget.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { $set: updates },
      { returnDocument: "after", runValidators: true },
    ).lean();
  } catch (err) {
    if (err?.code === 11000) {
      throw new ApiError(409, getDuplicateMessage(existing.type));
    }
    throw err;
  }

  if (!updated) {
    throw new ApiError(404, "Budget not found");
  }

  await invalidateUserBudgets(req.user._id);

  const categoryMap = await fetchCategoryMapForBudgets([updated]);
  const formatted = formatBudgetDoc(updated, categoryMap, 0, 0);

  return res
    .status(200)
    .json(new ApiResponse(200, "Budget updated successfully", formatted));
});

// ---------------------------------------------------------------------------
// DELETE /api/v1/budgets/:id
// ---------------------------------------------------------------------------

const deleteBudget = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid budget ID");
  }

  const deleted = await Budget.findOneAndDelete({
    _id: id,
    userId: req.user._id,
  }).lean();

  if (!deleted) {
    throw new ApiError(404, "Budget not found");
  }

  await invalidateUserBudgets(req.user._id);

  return res
    .status(200)
    .json(new ApiResponse(200, "Budget deleted successfully", { _id: id }));
});

export {
  createBudget,
  getBudgets,
  getBudgetSummary,
  getBudgetHistory,
  getBudgetById,
  updateBudget,
  deleteBudget,
};
