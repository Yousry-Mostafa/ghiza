import { pgTable, text, integer, boolean, timestamp, pgEnum, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const fitnessLevelEnum = pgEnum("fitness_level", ["BEGINNER", "INTERMEDIATE", "ADVANCED"]);

export const muscleGroupEnum = pgEnum("muscle_group", [
  "CHEST",
  "BACK",
  "SHOULDERS_FRONT",
  "SHOULDERS_LATERAL",
  "SHOULDERS_REAR",
  "BICEPS",
  "TRICEPS",
  "FOREARMS",
  "QUADS",
  "HAMSTRINGS",
  "GLUTES",
  "CALVES",
  "ABS",
  "TRAPS",
  "LATS",
]);

export const equipmentEnum = pgEnum("equipment", [
  "BARBELL",
  "DUMBBELL",
  "CABLE",
  "MACHINE",
  "BODYWEIGHT",
  "RESISTANCE_BAND",
  "KETTLEBELL",
  "SMITH_MACHINE",
  "PULL_UP_BAR",
]);

export const mediaTypeEnum = pgEnum("media_type", ["PHOTO", "VIDEO"]);

export const gymSplitsTable = pgTable("gym_splits", {
  id: text("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  descriptionAr: text("description_ar").notNull(),
  level: fitnessLevelEnum("level").notNull(),
  daysPerWeek: integer("days_per_week").notNull(),
  goalType: jsonb("goal_type").notNull().$type<string[]>(), // e.g. ["GAIN_MUSCLE"]
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const splitDaysTable = pgTable("split_days", {
  id: text("id").primaryKey(),
  splitId: text("split_id").notNull().references(() => gymSplitsTable.id, { onDelete: "cascade" }),
  dayNumber: integer("day_number").notNull(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  muscleGroups: jsonb("muscle_groups").notNull().$type<string[]>(), // e.g. ["CHEST", "TRICEPS"]
});

export const exercisesTable = pgTable("exercises", {
  id: text("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  muscleGroup: muscleGroupEnum("muscle_group").notNull(),
  secondaryMuscles: jsonb("secondary_muscles").notNull().$type<string[]>(),
  descriptionAr: text("description_ar").notNull(),
  instructionsAr: jsonb("instructions_ar").notNull().$type<string[]>(),
  tipsAr: jsonb("tips_ar").notNull().$type<string[]>(),
  equipment: jsonb("equipment").notNull().$type<string[]>(),
  difficulty: fitnessLevelEnum("difficulty").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const exerciseMediaTable = pgTable("exercise_media", {
  id: text("id").primaryKey(),
  exerciseId: text("exercise_id").notNull().references(() => exercisesTable.id, { onDelete: "cascade" }),
  type: mediaTypeEnum("type").notNull(),
  url: text("url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  caption: text("caption"),
  uploadedBy: text("uploaded_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const splitExercisesTable = pgTable("split_exercises", {
  id: text("id").primaryKey(),
  splitDayId: text("split_day_id").notNull().references(() => splitDaysTable.id, { onDelete: "cascade" }),
  exerciseId: text("exercise_id").notNull().references(() => exercisesTable.id, { onDelete: "cascade" }),
  order: integer("order").notNull(),
  sets: integer("sets").notNull(),
  repsOrStyle: text("reps_or_style").notNull(), // e.g. "8-12", "حتى الفشل"
  restSeconds: integer("rest_seconds"),
  notes: text("notes"),
});

// To store user's selected split
export const userSplitsTable = pgTable("user_splits", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().unique(), // link to usersTable.id
  splitId: text("split_id").notNull().references(() => gymSplitsTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// To store workout logging history for streak and progress
export const workoutCompletionsTable = pgTable("workout_completions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  splitId: text("split_id").notNull().references(() => gymSplitsTable.id, { onDelete: "cascade" }),
  splitDayId: text("split_day_id").notNull().references(() => splitDaysTable.id, { onDelete: "cascade" }),
  dayNumber: integer("day_number").notNull(),
  loggedAt: timestamp("logged_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertGymSplitSchema = createInsertSchema(gymSplitsTable);
export type InsertGymSplit = z.infer<typeof insertGymSplitSchema>;
export type GymSplit = typeof gymSplitsTable.$inferSelect;

export const insertSplitDaySchema = createInsertSchema(splitDaysTable);
export type InsertSplitDay = z.infer<typeof insertSplitDaySchema>;
export type SplitDay = typeof splitDaysTable.$inferSelect;

export const insertExerciseSchema = createInsertSchema(exercisesTable);
export type InsertExercise = z.infer<typeof insertExerciseSchema>;
export type Exercise = typeof exercisesTable.$inferSelect;

export const insertExerciseMediaSchema = createInsertSchema(exerciseMediaTable);
export type InsertExerciseMedia = z.infer<typeof insertExerciseMediaSchema>;
export type ExerciseMedia = typeof exerciseMediaTable.$inferSelect;

export const insertSplitExerciseSchema = createInsertSchema(splitExercisesTable);
export type InsertSplitExercise = z.infer<typeof insertSplitExerciseSchema>;
export type SplitExercise = typeof splitExercisesTable.$inferSelect;

export const insertUserSplitSchema = createInsertSchema(userSplitsTable);
export type InsertUserSplit = z.infer<typeof insertUserSplitSchema>;
export type UserSplit = typeof userSplitsTable.$inferSelect;

export const insertWorkoutCompletionSchema = createInsertSchema(workoutCompletionsTable);
export type InsertWorkoutCompletion = z.infer<typeof insertWorkoutCompletionSchema>;
export type WorkoutCompletion = typeof workoutCompletionsTable.$inferSelect;
