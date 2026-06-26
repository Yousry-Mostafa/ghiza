import { pgTable, text, real, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const measureTimeEnum = pgEnum("measure_time", ["FASTING", "BEFORE_MEAL", "AFTER_MEAL", "BEDTIME"]);

export const waterLogsTable = pgTable("water_logs", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  amountMl: integer("amount_ml").notNull(),
  loggedAt: timestamp("logged_at", { withTimezone: true }).notNull().defaultNow(),
  isRamadan: boolean("is_ramadan").notNull().default(false),
});

export const weightLogsTable = pgTable("weight_logs", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  weightKg: real("weight_kg").notNull(),
  loggedAt: timestamp("logged_at", { withTimezone: true }).notNull().defaultNow(),
  notes: text("notes"),
});

export const bloodSugarLogsTable = pgTable("blood_sugar_logs", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  valueMmol: real("value_mmol").notNull(),
  measureTime: measureTimeEnum("measure_time").notNull(),
  loggedAt: timestamp("logged_at", { withTimezone: true }).notNull().defaultNow(),
  linkedMealId: text("linked_meal_id"),
});

export const insertWaterLogSchema = createInsertSchema(waterLogsTable).omit({ loggedAt: true });
export type InsertWaterLog = z.infer<typeof insertWaterLogSchema>;
export type WaterLog = typeof waterLogsTable.$inferSelect;

export const insertBloodSugarLogSchema = createInsertSchema(bloodSugarLogsTable).omit({ loggedAt: true });
export type InsertBloodSugarLog = z.infer<typeof insertBloodSugarLogSchema>;
export type BloodSugarLog = typeof bloodSugarLogsTable.$inferSelect;
