import { pgTable, text, timestamp, boolean, integer, jsonb, uuid, pgEnum } from "drizzle-orm/pg-core";
import type { ChartType } from "@/lib/charts/types";
import type { ChartConfig } from "@/lib/charts/types";
import type { CsvRow, ColumnMapping } from "@/lib/csv/types";
import type { SnapshotChart } from "@/lib/share/types";

export type SubscriptionStatus = "trialing" | "active" | "past_due" | "canceled";

export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "trialing",
  "active",
  "past_due",
  "canceled",
]);

export const chartTypeEnum = pgEnum("chart_type", ["line", "bar", "pie", "number_card"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkId: text("clerk_id").unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  razorpayCustomerId: text("razorpay_customer_id").unique(),
  razorpaySubscriptionId: text("razorpay_subscription_id"),
  paypalCustomerId: text("paypal_customer_id").unique(),
  paypalSubscriptionId: text("paypal_subscription_id"),
  subscriptionStatus: subscriptionStatusEnum("subscription_status").notNull().default("trialing"),
  trialEndsAt: timestamp("trial_ends_at", { withTimezone: true }).notNull(),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  aiUsageCount: integer("ai_usage_count").notNull().default(0),
});

// Single-use password-reset tokens. Only a hash of the raw token is stored -
// the raw token only ever exists in the emailed (or, for now, console-
// logged) link, so a DB read alone can never be used to reset a password.
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const dashboards = pgTable("dashboards", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull().default("Untitled Dashboard"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  shareToken: text("share_token").unique(),
  shareEnabled: boolean("share_enabled").notNull().default(false),
});

export const dataSources = pgTable("data_sources", {
  id: uuid("id").primaryKey().defaultRandom(),
  dashboardId: uuid("dashboard_id")
    .notNull()
    .references(() => dashboards.id, { onDelete: "cascade" }),
  sourceType: text("source_type").notNull().default("csv"),
  rawData: jsonb("raw_data").notNull().$type<CsvRow[]>(),
  columnMapping: jsonb("column_mapping").notNull().$type<ColumnMapping>(),
  rowCount: integer("row_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const charts = pgTable("charts", {
  id: uuid("id").primaryKey().defaultRandom(),
  dashboardId: uuid("dashboard_id")
    .notNull()
    .references(() => dashboards.id, { onDelete: "cascade" }),
  chartType: chartTypeEnum("chart_type").notNull().$type<ChartType>(),
  config: jsonb("config").notNull().$type<ChartConfig>(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const aiSummaries = pgTable("ai_summaries", {
  id: uuid("id").primaryKey().defaultRandom(),
  dashboardId: uuid("dashboard_id")
    .notNull()
    .references(() => dashboards.id, { onDelete: "cascade" }),
  summaryText: text("summary_text").notNull(),
  generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
  modelUsed: text("model_used").notNull(),
  isFallback: boolean("is_fallback").notNull().default(false),
});

// The only thing a public share link ever reads - pre-aggregated chart
// series + the latest AI summary text, never raw_data. Rewritten every time
// charts/AI regenerate. No user_id - reachability is gated purely by
// knowing the dashboard's unguessable share_token (checked via a join back
// to dashboards.share_enabled in lib/share/snapshot.ts).
export const dashboardSnapshots = pgTable("dashboard_snapshots", {
  dashboardId: uuid("dashboard_id")
    .primaryKey()
    .references(() => dashboards.id, { onDelete: "cascade" }),
  chartData: jsonb("chart_data").notNull().$type<SnapshotChart[]>(),
  aiSummaryText: text("ai_summary_text"),
  modelUsed: text("model_used"),
  generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
});
