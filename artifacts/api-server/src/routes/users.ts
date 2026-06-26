import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, mealsTable, mealItemsTable, waterLogsTable, bloodSugarLogsTable } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import { requireAuth, requireClerkOnly } from "../middlewares/requireAuth";
import { OnboardUserBody, UpdateMeBody } from "@workspace/api-zod";
import { createId } from "@paralleldrive/cuid2";

const router = Router();

function calculateBMR(user: typeof usersTable.$inferSelect): number {
  const age = new Date().getFullYear() - new Date(user.birthDate).getFullYear();
  if (user.gender === "MALE") {
    return 10 * user.weightKg + 6.25 * user.heightCm - 5 * age + 5;
  } else {
    return 10 * user.weightKg + 6.25 * user.heightCm - 5 * age - 161;
  }
}

const activityMultipliers: Record<string, number> = {
  SEDENTARY: 1.2,
  LIGHT: 1.375,
  MODERATE: 1.55,
  ACTIVE: 1.725,
  VERY_ACTIVE: 1.9,
};

function calculateTDEE(user: typeof usersTable.$inferSelect): number {
  const bmr = calculateBMR(user);
  return bmr * (activityMultipliers[user.activityLevel] ?? 1.55);
}

function getDailyTargets(user: typeof usersTable.$inferSelect) {
  const bmr = calculateBMR(user);
  const tdee = calculateTDEE(user);

  let calories = tdee;
  if (user.goalType === "LOSE_WEIGHT") calories = tdee - 500;
  if (user.goalType === "GAIN_MUSCLE") calories = tdee + 300;

  const protein = user.weightKg * 1.6;
  const fat = (calories * 0.25) / 9;
  const carbs = (calories - protein * 4 - fat * 9) / 4;
  const ironMg = user.gender === "FEMALE" ? 18 : 8;

  const month = new Date().getMonth() + 1;
  const isSummer = month >= 6 && month <= 9;
  const waterMl = 2000 + (isSummer ? 500 : 0);

  if (user.ramadanMode) {
    calories = calories * 0.9;
  }

  return { calories: Math.round(calories), protein: Math.round(protein), carbs: Math.round(carbs), fat: Math.round(fat), waterMl, ironMg, bmr: Math.round(bmr), tdee: Math.round(tdee) };
}

router.post("/onboard", requireClerkOnly, async (req, res) => {
  try {
    const body = OnboardUserBody.parse(req.body);
    const clerkId = (req as any).clerkUserId as string;

    const existing = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
    if (existing[0]) {
      res.status(200).json(existing[0]);
      return;
    }

    const id = createId();
    const [user] = await db.insert(usersTable).values({
      id,
      clerkId,
      email: `${clerkId}@ghiza.app`,
      nameAr: body.nameAr,
      nameEn: body.nameEn ?? null,
      gender: body.gender as "MALE" | "FEMALE",
      birthDate: body.birthDate,
      heightCm: body.heightCm,
      weightKg: body.weightKg,
      goalType: body.goalType as any,
      activityLevel: body.activityLevel as any,
      country: (body.country ?? "EGYPT") as any,
      dialect: (body.dialect ?? "EGYPTIAN") as any,
      diabetesMode: body.diabetesMode ?? false,
      anemiaMode: body.anemiaMode ?? false,
      ramadanMode: body.ramadanMode ?? false,
    }).returning();

    res.status(201).json(user);
  } catch (err) {
    req.log.error({ err }, "Onboard error");
    res.status(400).json({ error: "Invalid onboard data" });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  res.json(user);
});

router.patch("/me", requireAuth, async (req, res) => {
  try {
    const user = (req as any).ghizaUser;
    const body = UpdateMeBody.parse(req.body);

    const [updated] = await db.update(usersTable)
      .set({
        ...(body.nameAr !== undefined && { nameAr: body.nameAr }),
        ...(body.nameEn !== undefined && { nameEn: body.nameEn }),
        ...(body.weightKg !== undefined && { weightKg: body.weightKg }),
        ...(body.heightCm !== undefined && { heightCm: body.heightCm }),
        ...(body.goalType !== undefined && { goalType: body.goalType as any }),
        ...(body.activityLevel !== undefined && { activityLevel: body.activityLevel as any }),
        ...(body.diabetesMode !== undefined && { diabetesMode: body.diabetesMode }),
        ...(body.anemiaMode !== undefined && { anemiaMode: body.anemiaMode }),
        ...(body.ramadanMode !== undefined && { ramadanMode: body.ramadanMode }),
        ...(body.country !== undefined && { country: body.country as any }),
        ...(body.dialect !== undefined && { dialect: body.dialect as any }),
      })
      .where(eq(usersTable.id, user.id))
      .returning();

    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Update user error");
    res.status(400).json({ error: "Invalid data" });
  }
});

router.get("/me/daily-targets", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  res.json(getDailyTargets(user));
});

router.get("/me/weekly-report", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const meals = await db.select().from(mealsTable)
    .where(and(eq(mealsTable.userId, user.id), gte(mealsTable.loggedAt, sevenDaysAgo)));

  const waterLogs = await db.select().from(waterLogsTable)
    .where(and(eq(waterLogsTable.userId, user.id), gte(waterLogsTable.loggedAt, sevenDaysAgo)));

  const days: Record<string, { calories: number; protein: number; carbs: number; fat: number; iron: number; waterMl: number; mealCount: number }> = {};

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    days[key] = { calories: 0, protein: 0, carbs: 0, fat: 0, iron: 0, waterMl: 0, mealCount: 0 };
  }

  for (const meal of meals) {
    const key = new Date(meal.loggedAt).toISOString().split("T")[0];
    if (days[key]) {
      days[key].calories += meal.totalCalories;
      days[key].protein += meal.totalProtein;
      days[key].carbs += meal.totalCarbs;
      days[key].fat += meal.totalFat;
      days[key].iron += meal.totalIron;
      days[key].mealCount++;
    }
  }

  for (const log of waterLogs) {
    const key = new Date(log.loggedAt).toISOString().split("T")[0];
    if (days[key]) days[key].waterMl += log.amountMl;
  }

  const daysList = Object.entries(days).map(([date, stats]) => ({ date, ...stats }));
  const n = daysList.length || 1;
  const averages = {
    calories: daysList.reduce((s, d) => s + d.calories, 0) / n,
    protein: daysList.reduce((s, d) => s + d.protein, 0) / n,
    carbs: daysList.reduce((s, d) => s + d.carbs, 0) / n,
    fat: daysList.reduce((s, d) => s + d.fat, 0) / n,
    iron: daysList.reduce((s, d) => s + d.iron, 0) / n,
  };

  res.json({ days: daysList, averages, topFoods: [], mostDeficient: averages.iron < 8 ? ["حديد"] : [] });
});

export { getDailyTargets };
export default router;
