import { pgTable, text, real, integer, boolean, timestamp, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const mealTypeEnum = pgEnum("meal_type", ["BREAKFAST", "LUNCH", "DINNER", "SNACK", "SUHOOR", "IFTAR"]);
export const ramadanMealTypeEnum = pgEnum("ramadan_meal_type", ["IFTAR_STARTER", "IFTAR_MAIN", "IFTAR_DESSERT", "SUHOOR"]);

export const mealsTable = pgTable("meals", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  mealType: mealTypeEnum("meal_type").notNull(),
  loggedAt: timestamp("logged_at", { withTimezone: true }).notNull().defaultNow(),
  isSharedPlate: boolean("is_shared_plate").notNull().default(false),
  sharedWith: jsonb("shared_with"),
  isRamadanMeal: boolean("is_ramadan_meal").notNull().default(false),
  ramadanMealType: ramadanMealTypeEnum("ramadan_meal_type"),
  photoUrl: text("photo_url"),
  aiDetected: boolean("ai_detected").notNull().default(false),
  notes: text("notes"),
  moodBefore: integer("mood_before"),
  energyAfter: integer("energy_after"),
  totalCalories: real("total_calories").notNull().default(0),
  totalProtein: real("total_protein").notNull().default(0),
  totalCarbs: real("total_carbs").notNull().default(0),
  totalFat: real("total_fat").notNull().default(0),
  totalIron: real("total_iron").notNull().default(0),
});

export const mealItemsTable = pgTable("meal_items", {
  id: text("id").primaryKey(),
  mealId: text("meal_id").notNull(),
  foodItemId: text("food_item_id").notNull(),
  portionNameAr: text("portion_name_ar").notNull(),
  portionGrams: real("portion_grams").notNull(),
  calories: real("calories").notNull(),
  protein: real("protein").notNull(),
  carbs: real("carbs").notNull(),
  fat: real("fat").notNull(),
  iron: real("iron").notNull(),
});

export const insertMealSchema = createInsertSchema(mealsTable).omit({ loggedAt: true });
export type InsertMeal = z.infer<typeof insertMealSchema>;
export type Meal = typeof mealsTable.$inferSelect;

export const insertMealItemSchema = createInsertSchema(mealItemsTable);
export type InsertMealItem = z.infer<typeof insertMealItemSchema>;
export type MealItem = typeof mealItemsTable.$inferSelect;
