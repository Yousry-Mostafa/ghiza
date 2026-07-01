import { pgTable, text, jsonb, boolean, timestamp, pgEnum, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { countryEnum } from "./users";
import { halalStatusEnum } from "./foods";

export const supplementCategoryEnum = pgEnum("supplement_category", [
  "PROTEIN",
  "CREATINE",
  "VITAMINS",
  "MINERALS",
  "FAT_BURNERS",
  "PRE_WORKOUT",
  "POST_WORKOUT",
  "AMINO_ACIDS",
  "OMEGA",
  "PROBIOTICS",
  "HERBS",
  "WEIGHT_GAINERS",
  "JOINT_SUPPORT",
  "SLEEP_RECOVERY",
]);

export const supplementsTable = pgTable("supplements", {
  id: text("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  category: supplementCategoryEnum("category").notNull(),
  descriptionAr: text("description_ar").notNull(),
  benefitsAr: jsonb("benefits_ar").notNull().$type<string[]>(),
  dosageAr: text("dosage_ar").notNull(),
  warningsAr: jsonb("warnings_ar").notNull().$type<string[]>(),
  halalStatus: halalStatusEnum("halal_status").notNull().default("HALAL"),
  imageUrl: text("image_url"),
  interactions: jsonb("interactions").notNull().$type<Array<{
    substance?: string;
    foodOrDrink?: string; // legacy support
    effect: string;
    severity: "none" | "low" | "medium" | "high" | "LOW" | "MEDIUM" | "HIGH";
  }>>(),
  isVerified: boolean("is_verified").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const buyLinksTable = pgTable("buy_links", {
  id: text("id").primaryKey(),
  supplementId: text("supplement_id").notNull().references(() => supplementsTable.id, { onDelete: "cascade" }),
  storeName: text("store_name").notNull(),
  url: text("url").notNull(),
  priceEGP: doublePrecision("price_egp"),
  isAvailable: boolean("is_available").notNull().default(true),
  country: countryEnum("country").notNull().default("EGYPT"),
});

export const supplementLogsTable = pgTable("supplement_logs", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  supplementId: text("supplement_id").notNull().references(() => supplementsTable.id, { onDelete: "cascade" }),
  loggedAt: timestamp("logged_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSupplementSchema = createInsertSchema(supplementsTable);
export type InsertSupplement = z.infer<typeof insertSupplementSchema>;
export type Supplement = typeof supplementsTable.$inferSelect;

export const insertBuyLinkSchema = createInsertSchema(buyLinksTable);
export type InsertBuyLink = z.infer<typeof insertBuyLinkSchema>;
export type BuyLink = typeof buyLinksTable.$inferSelect;

export const insertSupplementLogSchema = createInsertSchema(supplementLogsTable);
export type InsertSupplementLog = z.infer<typeof insertSupplementLogSchema>;
export type SupplementLog = typeof supplementLogsTable.$inferSelect;
