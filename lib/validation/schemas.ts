import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(1, "Enter your name"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
export type SignupInput = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const requestResetSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});
export type RequestResetInput = z.infer<typeof requestResetSchema>;

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// Separate from resetPasswordSchema (UI-only confirm-password field) - this
// is what the API route actually validates: token + new password.
export const resetPasswordApiSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const columnMappingSchema = z.object({
  dateColumn: z.string().nullable(),
  valueColumns: z.array(z.string()).min(1, "Select at least one value column"),
  categoryColumn: z.string().nullable(),
});

export const createDashboardSchema = z.object({
  name: z.string().min(1).max(200),
});

export const csvCommitSchema = z.object({
  dashboardId: z.string().uuid(),
  csvText: z.string().min(1),
  columnMapping: columnMappingSchema,
  sourceType: z.enum(["csv", "google_sheets"]).optional(),
});

export const remapColumnsSchema = z.object({
  columnMapping: columnMappingSchema,
});

export const createChartSchema = z.object({
  chartType: z.enum(["line", "bar", "pie", "number_card"]),
  title: z.string().min(1).max(200),
  dateColumn: z.string().nullable().optional(),
  valueColumn: z.string().nullable().optional(),
  categoryColumn: z.string().nullable().optional(),
  aggregation: z.enum(["sum", "average", "count"]).nullable().optional(),
});

export const reorderChartsSchema = z.object({
  order: z.array(z.string().uuid()),
});
