CREATE TYPE "public"."activity_level" AS ENUM('SEDENTARY', 'LIGHT', 'MODERATE', 'ACTIVE', 'VERY_ACTIVE');--> statement-breakpoint
CREATE TYPE "public"."country" AS ENUM('EGYPT', 'UAE', 'KSA', 'JORDAN', 'MOROCCO', 'OTHER');--> statement-breakpoint
CREATE TYPE "public"."dialect" AS ENUM('EGYPTIAN', 'GULF', 'LEVANTINE', 'MSA');--> statement-breakpoint
CREATE TYPE "public"."gender" AS ENUM('MALE', 'FEMALE');--> statement-breakpoint
CREATE TYPE "public"."goal_type" AS ENUM('LOSE_WEIGHT', 'GAIN_MUSCLE', 'MAINTAIN', 'IMPROVE_HEALTH', 'RAMADAN_MANAGEMENT');--> statement-breakpoint
CREATE TYPE "public"."sub_tier" AS ENUM('FREE', 'STANDARD', 'PREMIUM');--> statement-breakpoint
CREATE TYPE "public"."cuisine" AS ENUM('EGYPTIAN', 'GULF', 'LEVANTINE', 'MOROCCAN', 'INTERNATIONAL');--> statement-breakpoint
CREATE TYPE "public"."food_category" AS ENUM('GRAINS_LEGUMES', 'MEAT_POULTRY', 'SEAFOOD', 'VEGETABLES', 'FRUITS', 'DAIRY', 'SWEETS_DESSERTS', 'STREET_FOOD', 'BEVERAGES', 'CONDIMENTS', 'PROCESSED', 'FAST_FOOD');--> statement-breakpoint
CREATE TYPE "public"."halal_status" AS ENUM('HALAL', 'HARAM', 'MASHBOOH', 'UNKNOWN');--> statement-breakpoint
CREATE TYPE "public"."meal_type" AS ENUM('BREAKFAST', 'LUNCH', 'DINNER', 'SNACK', 'SUHOOR', 'IFTAR');--> statement-breakpoint
CREATE TYPE "public"."ramadan_meal_type" AS ENUM('IFTAR_STARTER', 'IFTAR_MAIN', 'IFTAR_DESSERT', 'SUHOOR');--> statement-breakpoint
CREATE TYPE "public"."measure_time" AS ENUM('FASTING', 'BEFORE_MEAL', 'AFTER_MEAL', 'BEDTIME');--> statement-breakpoint
CREATE TYPE "public"."supplement_category" AS ENUM('PROTEIN', 'CREATINE', 'VITAMINS', 'MINERALS', 'FAT_BURNERS', 'PRE_WORKOUT', 'POST_WORKOUT', 'AMINO_ACIDS', 'OMEGA', 'PROBIOTICS', 'HERBS', 'WEIGHT_GAINERS', 'JOINT_SUPPORT', 'SLEEP_RECOVERY');--> statement-breakpoint
CREATE TYPE "public"."challenge_type" AS ENUM('WATER', 'CALORIES', 'PROTEIN', 'STEPS', 'RAMADAN_FAST');--> statement-breakpoint
CREATE TYPE "public"."admin_permission" AS ENUM('MANAGE_EXERCISES', 'MANAGE_SUPPLEMENTS', 'MANAGE_FOODS', 'MANAGE_USERS', 'MANAGE_SPLITS', 'MANAGE_CHALLENGES', 'VIEW_ANALYTICS', 'SUPER_ADMIN');--> statement-breakpoint
CREATE TYPE "public"."equipment" AS ENUM('BARBELL', 'DUMBBELL', 'CABLE', 'MACHINE', 'BODYWEIGHT', 'RESISTANCE_BAND', 'KETTLEBELL', 'SMITH_MACHINE', 'PULL_UP_BAR');--> statement-breakpoint
CREATE TYPE "public"."fitness_level" AS ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED');--> statement-breakpoint
CREATE TYPE "public"."media_type" AS ENUM('PHOTO', 'VIDEO');--> statement-breakpoint
CREATE TYPE "public"."muscle_group" AS ENUM('CHEST', 'BACK', 'SHOULDERS_FRONT', 'SHOULDERS_LATERAL', 'SHOULDERS_REAR', 'BICEPS', 'TRICEPS', 'FOREARMS', 'QUADS', 'HAMSTRINGS', 'GLUTES', 'CALVES', 'ABS', 'TRAPS', 'LATS');--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"clerk_id" text NOT NULL,
	"email" text NOT NULL,
	"name_ar" text NOT NULL,
	"name_en" text,
	"gender" "gender" NOT NULL,
	"birth_date" text NOT NULL,
	"height_cm" real NOT NULL,
	"weight_kg" real NOT NULL,
	"goal_type" "goal_type" NOT NULL,
	"activity_level" "activity_level" NOT NULL,
	"subscription_tier" "sub_tier" DEFAULT 'FREE' NOT NULL,
	"diabetes_mode" boolean DEFAULT false NOT NULL,
	"anemia_mode" boolean DEFAULT false NOT NULL,
	"ramadan_mode" boolean DEFAULT false NOT NULL,
	"country" "country" DEFAULT 'EGYPT' NOT NULL,
	"dialect" "dialect" DEFAULT 'EGYPTIAN' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_clerk_id_unique" UNIQUE("clerk_id"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "food_items" (
	"id" text PRIMARY KEY NOT NULL,
	"name_ar" text NOT NULL,
	"name_en" text,
	"category" "food_category" NOT NULL,
	"cuisine" "cuisine" NOT NULL,
	"calories_per_100g" real NOT NULL,
	"protein_per_100g" real NOT NULL,
	"carbs_per_100g" real NOT NULL,
	"fat_per_100g" real NOT NULL,
	"fiber_per_100g" real DEFAULT 0 NOT NULL,
	"sugar_per_100g" real DEFAULT 0 NOT NULL,
	"iron_mg_per_100g" real DEFAULT 0 NOT NULL,
	"calcium_mg_per_100g" real DEFAULT 0 NOT NULL,
	"vitamin_c_mg_per_100g" real DEFAULT 0 NOT NULL,
	"sodium_mg_per_100g" real DEFAULT 0 NOT NULL,
	"glycemic_index" integer,
	"is_halal" "halal_status" DEFAULT 'HALAL' NOT NULL,
	"is_verified" boolean DEFAULT false NOT NULL,
	"common_portions" jsonb NOT NULL,
	"image_url" text,
	"barcode" text,
	"restaurant" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meal_items" (
	"id" text PRIMARY KEY NOT NULL,
	"meal_id" text NOT NULL,
	"food_item_id" text NOT NULL,
	"portion_name_ar" text NOT NULL,
	"portion_grams" real NOT NULL,
	"calories" real NOT NULL,
	"protein" real NOT NULL,
	"carbs" real NOT NULL,
	"fat" real NOT NULL,
	"iron" real NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meals" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"meal_type" "meal_type" NOT NULL,
	"logged_at" timestamp with time zone DEFAULT now() NOT NULL,
	"is_shared_plate" boolean DEFAULT false NOT NULL,
	"shared_with" jsonb,
	"is_ramadan_meal" boolean DEFAULT false NOT NULL,
	"ramadan_meal_type" "ramadan_meal_type",
	"photo_url" text,
	"ai_detected" boolean DEFAULT false NOT NULL,
	"notes" text,
	"mood_before" integer,
	"energy_after" integer,
	"total_calories" real DEFAULT 0 NOT NULL,
	"total_protein" real DEFAULT 0 NOT NULL,
	"total_carbs" real DEFAULT 0 NOT NULL,
	"total_fat" real DEFAULT 0 NOT NULL,
	"total_iron" real DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "blood_sugar_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"value_mmol" real NOT NULL,
	"measure_time" "measure_time" NOT NULL,
	"logged_at" timestamp with time zone DEFAULT now() NOT NULL,
	"linked_meal_id" text
);
--> statement-breakpoint
CREATE TABLE "water_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"amount_ml" integer NOT NULL,
	"logged_at" timestamp with time zone DEFAULT now() NOT NULL,
	"is_ramadan" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "weight_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"weight_kg" real NOT NULL,
	"logged_at" timestamp with time zone DEFAULT now() NOT NULL,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "buy_links" (
	"id" text PRIMARY KEY NOT NULL,
	"supplement_id" text NOT NULL,
	"store_name" text NOT NULL,
	"url" text NOT NULL,
	"price_egp" double precision,
	"is_available" boolean DEFAULT true NOT NULL,
	"country" "country" DEFAULT 'EGYPT' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "supplement_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"supplement_id" text NOT NULL,
	"logged_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "supplements" (
	"id" text PRIMARY KEY NOT NULL,
	"name_ar" text NOT NULL,
	"name_en" text NOT NULL,
	"category" "supplement_category" NOT NULL,
	"description_ar" text NOT NULL,
	"benefits_ar" jsonb NOT NULL,
	"dosage_ar" text NOT NULL,
	"warnings_ar" jsonb NOT NULL,
	"halal_status" "halal_status" DEFAULT 'HALAL' NOT NULL,
	"image_url" text,
	"interactions" jsonb NOT NULL,
	"is_verified" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "challenge_participants" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"challenge_id" text NOT NULL,
	"current_value" real DEFAULT 0 NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "challenges" (
	"id" text PRIMARY KEY NOT NULL,
	"name_ar" text NOT NULL,
	"description_ar" text NOT NULL,
	"type" "challenge_type" NOT NULL,
	"duration_days" integer NOT NULL,
	"target_value" real NOT NULL,
	"is_ramadan" boolean DEFAULT false NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "conversations" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"title" text DEFAULT 'محادثة جديدة' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" text PRIMARY KEY NOT NULL,
	"conversation_id" text NOT NULL,
	"role" text NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"admin_id" text NOT NULL,
	"action" text NOT NULL,
	"target_type" text NOT NULL,
	"target_id" text NOT NULL,
	"details" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_users" (
	"id" text PRIMARY KEY NOT NULL,
	"clerk_id" text NOT NULL,
	"email" text NOT NULL,
	"name_ar" text NOT NULL,
	"permissions" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_clerk_id_unique" UNIQUE("clerk_id"),
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "platform_content" (
	"key" text PRIMARY KEY NOT NULL,
	"value_ar" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exercise_media" (
	"id" text PRIMARY KEY NOT NULL,
	"exercise_id" text NOT NULL,
	"type" "media_type" NOT NULL,
	"url" text NOT NULL,
	"thumbnail_url" text,
	"caption" text,
	"uploaded_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exercises" (
	"id" text PRIMARY KEY NOT NULL,
	"name_ar" text NOT NULL,
	"name_en" text NOT NULL,
	"muscle_group" "muscle_group" NOT NULL,
	"secondary_muscles" jsonb NOT NULL,
	"description_ar" text NOT NULL,
	"instructions_ar" jsonb NOT NULL,
	"tips_ar" jsonb NOT NULL,
	"equipment" jsonb NOT NULL,
	"difficulty" "fitness_level" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gym_splits" (
	"id" text PRIMARY KEY NOT NULL,
	"name_ar" text NOT NULL,
	"name_en" text NOT NULL,
	"description_ar" text NOT NULL,
	"level" "fitness_level" NOT NULL,
	"days_per_week" integer NOT NULL,
	"goal_type" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "split_days" (
	"id" text PRIMARY KEY NOT NULL,
	"split_id" text NOT NULL,
	"day_number" integer NOT NULL,
	"name_ar" text NOT NULL,
	"name_en" text NOT NULL,
	"muscle_groups" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "split_exercises" (
	"id" text PRIMARY KEY NOT NULL,
	"split_day_id" text NOT NULL,
	"exercise_id" text NOT NULL,
	"order" integer NOT NULL,
	"sets" integer NOT NULL,
	"reps_or_style" text NOT NULL,
	"rest_seconds" integer,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "user_splits" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"split_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_splits_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "workout_completions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"split_id" text NOT NULL,
	"split_day_id" text NOT NULL,
	"day_number" integer NOT NULL,
	"logged_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "buy_links" ADD CONSTRAINT "buy_links_supplement_id_supplements_id_fk" FOREIGN KEY ("supplement_id") REFERENCES "public"."supplements"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supplement_logs" ADD CONSTRAINT "supplement_logs_supplement_id_supplements_id_fk" FOREIGN KEY ("supplement_id") REFERENCES "public"."supplements"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_conversation_id_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_logs" ADD CONSTRAINT "admin_logs_admin_id_admin_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "public"."admin_users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_media" ADD CONSTRAINT "exercise_media_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "split_days" ADD CONSTRAINT "split_days_split_id_gym_splits_id_fk" FOREIGN KEY ("split_id") REFERENCES "public"."gym_splits"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "split_exercises" ADD CONSTRAINT "split_exercises_split_day_id_split_days_id_fk" FOREIGN KEY ("split_day_id") REFERENCES "public"."split_days"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "split_exercises" ADD CONSTRAINT "split_exercises_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_splits" ADD CONSTRAINT "user_splits_split_id_gym_splits_id_fk" FOREIGN KEY ("split_id") REFERENCES "public"."gym_splits"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workout_completions" ADD CONSTRAINT "workout_completions_split_id_gym_splits_id_fk" FOREIGN KEY ("split_id") REFERENCES "public"."gym_splits"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workout_completions" ADD CONSTRAINT "workout_completions_split_day_id_split_days_id_fk" FOREIGN KEY ("split_day_id") REFERENCES "public"."split_days"("id") ON DELETE cascade ON UPDATE no action;