import { pgTable, text, real, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const challengeTypeEnum = pgEnum("challenge_type", ["WATER", "CALORIES", "PROTEIN", "STEPS", "RAMADAN_FAST"]);

export const challengesTable = pgTable("challenges", {
  id: text("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  descriptionAr: text("description_ar").notNull(),
  type: challengeTypeEnum("type").notNull(),
  durationDays: integer("duration_days").notNull(),
  targetValue: real("target_value").notNull(),
  isRamadan: boolean("is_ramadan").notNull().default(false),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const challengeParticipantsTable = pgTable("challenge_participants", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  challengeId: text("challenge_id").notNull(),
  currentValue: real("current_value").notNull().default(0),
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertChallengeSchema = createInsertSchema(challengesTable).omit({ createdAt: true });
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;
export type Challenge = typeof challengesTable.$inferSelect;

export const insertChallengeParticipantSchema = createInsertSchema(challengeParticipantsTable).omit({ joinedAt: true });
export type InsertChallengeParticipant = z.infer<typeof insertChallengeParticipantSchema>;
export type ChallengeParticipant = typeof challengeParticipantsTable.$inferSelect;
