import { pgTable, text, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const supplementsTable = pgTable("supplements", {
  id: text("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en"),
  interactions: jsonb("interactions").notNull().$type<Array<{foodOrDrink: string; effect: string; severity: "LOW" | "MEDIUM" | "HIGH"}>>(),
});

export const insertSupplementSchema = createInsertSchema(supplementsTable);
export type InsertSupplement = z.infer<typeof insertSupplementSchema>;
export type Supplement = typeof supplementsTable.$inferSelect;
