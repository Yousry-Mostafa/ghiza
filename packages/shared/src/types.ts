export enum Gender {
  MALE = "MALE",
  FEMALE = "FEMALE"
}

export enum GoalType {
  LOSE_WEIGHT = "LOSE_WEIGHT",
  GAIN_MUSCLE = "GAIN_MUSCLE",
  MAINTAIN = "MAINTAIN",
  IMPROVE_HEALTH = "IMPROVE_HEALTH",
  RAMADAN_MANAGEMENT = "RAMADAN_MANAGEMENT"
}

export enum ActivityLevel {
  SEDENTARY = "SEDENTARY",
  LIGHT = "LIGHT",
  MODERATE = "MODERATE",
  ACTIVE = "ACTIVE",
  VERY_ACTIVE = "VERY_ACTIVE"
}

export enum SubTier {
  FREE = "FREE",
  STANDARD = "STANDARD",
  PREMIUM = "PREMIUM"
}

export enum Country {
  EGYPT = "EGYPT",
  UAE = "UAE",
  KSA = "KSA",
  JORDAN = "JORDAN",
  MOROCCO = "MOROCCO",
  OTHER = "OTHER"
}

export enum Dialect {
  EGYPTIAN = "EGYPTIAN",
  GULF = "GULF",
  LEVANTINE = "LEVANTINE",
  MSA = "MSA"
}

export enum FoodCategory {
  GRAINS_LEGUMES = "GRAINS_LEGUMES",
  MEAT_POULTRY = "MEAT_POULTRY",
  SEAFOOD = "SEAFOOD",
  VEGETABLES = "VEGETABLES",
  FRUITS = "FRUITS",
  DAIRY = "DAIRY",
  SWEETS_DESSERTS = "SWEETS_DESSERTS",
  STREET_FOOD = "STREET_FOOD",
  BEVERAGES = "BEVERAGES",
  CONDIMENTS = "CONDIMENTS",
  PROCESSED = "PROCESSED",
  FAST_FOOD = "FAST_FOOD"
}

export enum Cuisine {
  EGYPTIAN = "EGYPTIAN",
  GULF = "GULF",
  LEVANTINE = "LEVANTINE",
  MOROCCAN = "MOROCCAN",
  INTERNATIONAL = "INTERNATIONAL"
}

export enum HalalStatus {
  HALAL = "HALAL",
  HARAM = "HARAM",
  MASHBOOH = "MASHBOOH",
  UNKNOWN = "UNKNOWN"
}

export enum MealType {
  BREAKFAST = "BREAKFAST",
  LUNCH = "LUNCH",
  DINNER = "DINNER",
  SNACK = "SNACK",
  SUHOOR = "SUHOOR",
  IFTAR = "IFTAR"
}

export enum RamadanMealType {
  IFTAR_STARTER = "IFTAR_STARTER",
  IFTAR_MAIN = "IFTAR_MAIN",
  IFTAR_DESSERT = "IFTAR_DESSERT",
  SUHOOR = "SUHOOR"
}

export enum MeasureTime {
  FASTING = "FASTING",
  BEFORE_MEAL = "BEFORE_MEAL",
  AFTER_MEAL = "AFTER_MEAL",
  BEDTIME = "BEDTIME"
}

export enum SessionStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED"
}

export enum ChallengeType {
  WATER = "WATER",
  CALORIES = "CALORIES",
  PROTEIN = "PROTEIN",
  STEPS = "STEPS",
  RAMADAN_FAST = "RAMADAN_FAST"
}

export enum SupplementCategory {
  PROTEIN = "PROTEIN",
  CREATINE = "CREATINE",
  VITAMINS = "VITAMINS",
  MINERALS = "MINERALS",
  FAT_BURNERS = "FAT_BURNERS",
  PRE_WORKOUT = "PRE_WORKOUT",
  POST_WORKOUT = "POST_WORKOUT",
  AMINO_ACIDS = "AMINO_ACIDS",
  OMEGA = "OMEGA",
  PROBIOTICS = "PROBIOTICS",
  HERBS = "HERBS",
  WEIGHT_GAINERS = "WEIGHT_GAINERS",
  JOINT_SUPPORT = "JOINT_SUPPORT",
  SLEEP_RECOVERY = "SLEEP_RECOVERY"
}

export enum MuscleGroup {
  CHEST = "CHEST",
  BACK = "BACK",
  SHOULDERS_FRONT = "SHOULDERS_FRONT",
  SHOULDERS_LATERAL = "SHOULDERS_LATERAL",
  SHOULDERS_REAR = "SHOULDERS_REAR",
  BICEPS = "BICEPS",
  TRICEPS = "TRICEPS",
  FOREARMS = "FOREARMS",
  QUADS = "QUADS",
  HAMSTRINGS = "HAMSTRINGS",
  GLUTES = "GLUTES",
  CALVES = "CALVES",
  ABS = "ABS",
  TRAPS = "TRAPS",
  LATS = "LATS"
}

export enum Equipment {
  BARBELL = "BARBELL",
  DUMBBELL = "DUMBBELL",
  CABLE = "CABLE",
  MACHINE = "MACHINE",
  BODYWEIGHT = "BODYWEIGHT",
  RESISTANCE_BAND = "RESISTANCE_BAND",
  KETTLEBELL = "KETTLEBELL",
  SMITH_MACHINE = "SMITH_MACHINE",
  PULL_UP_BAR = "PULL_UP_BAR"
}

export enum MediaType {
  PHOTO = "PHOTO",
  VIDEO = "VIDEO"
}

export enum FitnessLevel {
  BEGINNER = "BEGINNER",
  INTERMEDIATE = "INTERMEDIATE",
  ADVANCED = "ADVANCED"
}

export enum AdminPermission {
  MANAGE_EXERCISES = "MANAGE_EXERCISES",
  MANAGE_SUPPLEMENTS = "MANAGE_SUPPLEMENTS",
  MANAGE_FOODS = "MANAGE_FOODS",
  MANAGE_USERS = "MANAGE_USERS",
  MANAGE_SPLITS = "MANAGE_SPLITS",
  MANAGE_CHALLENGES = "MANAGE_CHALLENGES",
  VIEW_ANALYTICS = "VIEW_ANALYTICS",
  SUPER_ADMIN = "SUPER_ADMIN"
}

export interface UserContext {
  name: string;
  goal: GoalType;
  weightKg: number;
  dailyCaloriesTarget: number;
  todayCalories: number;
  todayProtein: number;
  todayIron: number;
  diabetesMode: boolean;
  anemiaMode: boolean;
  ramadanMode: boolean;
  activeSplit?: string;
  todayWorkoutDay?: number;
  todaySupplements: string[];
  subscriptionTier: SubTier;
}

export interface AIResponse {
  message: string;
}

export interface UserSplitSchedule {
  id: string;
  userId: string;
  splitId: string;
  startDate: string;
  restDays: number[];
  notifyTime: string;
  notifyEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ExerciseWeightLog {
  id: string;
  userId: string;
  exerciseId: string;
  splitDayId?: string | null;
  weightKg: number;
  reps: number;
  sets: number;
  toFailure: boolean;
  rpe?: number | null;
  notes?: string | null;
  loggedAt: string;
  workoutSessionId?: string | null;
}

export interface ExerciseProgression {
  id: string;
  userId: string;
  exerciseId: string;
  startingWeightKg: number;
  currentWeightKg: number;
  peakWeightKg: number;
  totalSessions: number;
  weeklyProgressRate: number;
  predictedWeights: ProgressionPrediction[];
  lastCalculated: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutSession {
  id: string;
  userId: string;
  splitDayId: string;
  startedAt: string;
  completedAt?: string | null;
  durationMins?: number | null;
  notes?: string | null;
  exerciseLogs?: ExerciseWeightLog[];
  totalVolume: number;
  mood?: number | null;
  energy?: number | null;
}

export interface ProgressionPrediction {
  week: number;
  predictedKg: number;
  label: string;
}

export interface TodayWorkout {
  isRestDay: boolean;
  splitDay?: any;
  weekNumber: number;
  todayMessage: string;
  exercises: (any & { lastLoggedWeight?: number; lastLoggedReps?: number })[];
}

export interface WeekScheduleDay {
  date: string;
  dayNameAr: string;
  workoutType: string;
  isRestDay: boolean;
  isToday: boolean;
  isCompleted: boolean;
  splitDayId?: string;
}


export interface PhotoAnalyzeResponse {
  nameAr: string;
  nameEn: string;
  estimatedGrams: number;
  cuisine: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
  notes: string;
}
