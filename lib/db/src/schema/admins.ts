import { pgTable, text, timestamp, pgEnum, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const adminPermissionEnum = pgEnum("admin_permission", [
  "MANAGE_EXERCISES",
  "MANAGE_SUPPLEMENTS",
  "MANAGE_FOODS",
  "MANAGE_USERS",
  "MANAGE_SPLITS",
  "MANAGE_CHALLENGES",
  "VIEW_ANALYTICS",
  "SUPER_ADMIN",
]);

export const adminUsersTable = pgTable("admin_users", {
  id: text("id").primaryKey(),
  clerkId: text("clerk_id").notNull().unique(),
  email: text("email").notNull().unique(),
  nameAr: text("name_ar").notNull(),
  permissions: jsonb("permissions").notNull().$type<string[]>(), // e.g. ["SUPER_ADMIN"]
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const adminLogsTable = pgTable("admin_logs", {
  id: text("id").primaryKey(),
  adminId: text("admin_id").notNull().references(() => adminUsersTable.id, { onDelete: "cascade" }),
  action: text("action").notNull(), // e.g. ADDED_EXERCISE_VIDEO
  targetType: text("target_type").notNull(), // e.g. Exercise
  targetId: text("target_id").notNull(),
  details: jsonb("details"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const platformContentTable = pgTable("platform_content", {
  key: text("key").primaryKey(),
  valueAr: text("value_ar").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAdminUserSchema = createInsertSchema(adminUsersTable);
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type AdminUser = typeof adminUsersTable.$inferSelect;

export const insertAdminLogSchema = createInsertSchema(adminLogsTable);
export type InsertAdminLog = z.infer<typeof insertAdminLogSchema>;
export type AdminLog = typeof adminLogsTable.$inferSelect;

export const insertPlatformContentSchema = createInsertSchema(platformContentTable);
export type InsertPlatformContent = z.infer<typeof insertPlatformContentSchema>;
export type PlatformContent = typeof platformContentTable.$inferSelect;
