import { pgTable, text, real, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const genderEnum = pgEnum("gender", ["MALE", "FEMALE"]);
export const goalTypeEnum = pgEnum("goal_type", ["LOSE_WEIGHT", "GAIN_MUSCLE", "MAINTAIN", "IMPROVE_HEALTH", "RAMADAN_MANAGEMENT"]);
export const activityLevelEnum = pgEnum("activity_level", ["SEDENTARY", "LIGHT", "MODERATE", "ACTIVE", "VERY_ACTIVE"]);
export const subTierEnum = pgEnum("sub_tier", ["FREE", "STANDARD", "PREMIUM"]);
export const countryEnum = pgEnum("country", ["EGYPT", "UAE", "KSA", "JORDAN", "MOROCCO", "OTHER"]);
export const dialectEnum = pgEnum("dialect", ["EGYPTIAN", "GULF", "LEVANTINE", "MSA"]);

export const usersTable = pgTable("users", {
  id: text("id").primaryKey(),
  clerkId: text("clerk_id").notNull().unique(),
  email: text("email").notNull().unique(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en"),
  gender: genderEnum("gender").notNull(),
  birthDate: text("birth_date").notNull(),
  heightCm: real("height_cm").notNull(),
  weightKg: real("weight_kg").notNull(),
  goalType: goalTypeEnum("goal_type").notNull(),
  activityLevel: activityLevelEnum("activity_level").notNull(),
  subscriptionTier: subTierEnum("subscription_tier").notNull().default("FREE"),
  diabetesMode: boolean("diabetes_mode").notNull().default(false),
  anemiaMode: boolean("anemia_mode").notNull().default(false),
  ramadanMode: boolean("ramadan_mode").notNull().default(false),
  country: countryEnum("country").notNull().default("EGYPT"),
  dialect: dialectEnum("dialect").notNull().default("EGYPTIAN"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
