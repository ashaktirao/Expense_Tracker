import { NavLink } from "react-router";
import { ArrowRight, Tag, WalletCards } from "lucide-react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatAmount, formatShortDate } from "./formatters.js";

const PAYMENT_DISPLAY = {
  cash: "Cash",
  upi: "UPI",
  card: "Card",
  netbanking: "Net banking",
};

function CategoryBadgeIcon({ category }) {
  if (category?.icon?.startsWith("http")) {
    return (
      <img
        src={category.icon}
        alt=""
        className="size-4 object-contain"
        aria-hidden
      />
    );
  }
  if (category?.icon) {
    return (
      <span className="text-sm" aria-hidden>
        {category.icon}
      </span>
    );
  }
  return <Tag className="size-4 text-primary" aria-hidden />;
}

function RecentExpensesCard({ expenses = [] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          Recent expenses
        </CardTitle>
        <CardDescription>
          Latest transactions matching your current filters
        </CardDescription>
        <CardAction>
          <NavLink
            to="/expenses"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            View all
            <ArrowRight className="size-3.5" />
          </NavLink>
        </CardAction>
      </CardHeader>

      <CardContent>
        {expenses.length === 0 ? (
          <div className="flex h-[200px] flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 text-center sm:h-[260px]">
            <WalletCards className="mb-2 size-6 text-muted-foreground" />
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              No matching expenses
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Adjust your filters or record a new expense.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {expenses.map((expense) => (
              <div
                key={expense._id}
                className="flex min-w-0 items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/5">
                    <CategoryBadgeIcon category={expense.category} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                      {expense.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {expense.category?.name || "Uncategorized"} ·{" "}
                      {formatShortDate(expense.date)}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-gray-900 tabular-nums dark:text-gray-100">
                    {formatAmount(expense.amount)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {PAYMENT_DISPLAY[expense.paymentMethod] ||
                      expense.paymentMethod ||
                      "Cash"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default RecentExpensesCard;
