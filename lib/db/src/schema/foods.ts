import { pgTable, text, real, integer, boolean, timestamp, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const foodCategoryEnum = pgEnum("food_category", [
  "GRAINS_LEGUMES", "MEAT_POULTRY", "SEAFOOD", "VEGETABLES", "FRUITS",
  "DAIRY", "SWEETS_DESSERTS", "STREET_FOOD", "BEVERAGES", "CONDIMENTS",
  "PROCESSED", "FAST_FOOD"
]);
export const cuisineEnum = pgEnum("cuisine", ["EGYPTIAN", "GULF", "LEVANTINE", "MOROCCAN", "INTERNATIONAL"]);
export const halalStatusEnum = pgEnum("halal_status", ["HALAL", "HARAM", "MASHBOOH", "UNKNOWN"]);

export const foodItemsTable = pgTable("food_items", {
  id: text("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en"),
  category: foodCategoryEnum("category").notNull(),
  cuisine: cuisineEnum("cuisine").notNull(),
  caloriesPer100g: real("calories_per_100g").notNull(),
  proteinPer100g: real("protein_per_100g").notNull(),
  carbsPer100g: real("carbs_per_100g").notNull(),
  fatPer100g: real("fat_per_100g").notNull(),
  fiberPer100g: real("fiber_per_100g").notNull().default(0),
  sugarPer100g: real("sugar_per_100g").notNull().default(0),
  ironMgPer100g: real("iron_mg_per_100g").notNull().default(0),
  calciumMgPer100g: real("calcium_mg_per_100g").notNull().default(0),
  vitaminCMgPer100g: real("vitamin_c_mg_per_100g").notNull().default(0),
  sodiumMgPer100g: real("sodium_mg_per_100g").notNull().default(0),
  glycemicIndex: integer("glycemic_index"),
  isHalal: halalStatusEnum("is_halal").notNull().default("HALAL"),
  isVerified: boolean("is_verified").notNull().default(false),
  commonPortions: jsonb("common_portions").notNull().$type<Array<{nameAr: string; nameEn?: string; grams: number}>>(),
  imageUrl: text("image_url"),
  barcode: text("barcode"),
  restaurant: text("restaurant"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFoodItemSchema = createInsertSchema(foodItemsTable).omit({ createdAt: true });
export type InsertFoodItem = z.infer<typeof insertFoodItemSchema>;
export type FoodItem = typeof foodItemsTable.$inferSelect;
