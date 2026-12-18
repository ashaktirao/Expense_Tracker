import * as z from "zod";

const isValidTimeZone = (tz) => {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

const dashboardQuerySchema = z
  .object({
    range: z
      .enum(["this_month", "7d", "30d", "6m", "1y", "all", "custom"], {
        message:
          "Range must be one of: this_month, 7d, 30d, 6m, 1y, all, custom",
      })
      .optional(),
    startDate: z.coerce.date("Invalid startDate").optional(),
    endDate: z.coerce.date("Invalid endDate").optional(),
    categoryId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid category ID")
      .optional(),
    paymentMethod: z
      .enum(["cash", "upi", "card", "netbanking"], {
        message: "Invalid payment method",
      })
      .optional(),
    tz: z
      .string()
      .max(64, "Timezone string is too long")
      .refine(isValidTimeZone, "Invalid IANA timezone")
      .optional(),
  })
  .refine((data) => data.range !== "custom" || Boolean(data.startDate), {
    message: "startDate is required when range is custom",
    path: ["startDate"],
  })
  .refine(
    (data) =>
      !data.startDate || !data.endDate || data.startDate <= data.endDate,
    {
      message: "startDate cannot be after endDate",
      path: ["startDate"],
    },
  );

export { dashboardQuerySchema };
