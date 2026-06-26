import { Router } from "express";
import { db } from "@workspace/db";
import { mealsTable, mealItemsTable, foodItemsTable, waterLogsTable } from "@workspace/db";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { LogMealBody, UpdateMealBody, GetMealHistoryQueryParams } from "@workspace/api-zod";
import { createId } from "@paralleldrive/cuid2";
import { getDailyTargets } from "./users";

const router = Router();

async function getMealWithItems(mealId: string) {
  const meal = await db.select().from(mealsTable).where(eq(mealsTable.id, mealId)).limit(1);
  if (!meal[0]) return null;

  const items = await db
    .select({
      id: mealItemsTable.id,
      foodItemId: mealItemsTable.foodItemId,
      foodNameAr: foodItemsTable.nameAr,
      portionNameAr: mealItemsTable.portionNameAr,
      portionGrams: mealItemsTable.portionGrams,
      calories: mealItemsTable.calories,
      protein: mealItemsTable.protein,
      carbs: mealItemsTable.carbs,
      fat: mealItemsTable.fat,
      iron: mealItemsTable.iron,
    })
    .from(mealItemsTable)
    .innerJoin(foodItemsTable, eq(mealItemsTable.foodItemId, foodItemsTable.id))
    .where(eq(mealItemsTable.mealId, mealId));

  return { ...meal[0], items };
}

router.post("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).ghizaUser;
    const body = LogMealBody.parse(req.body);

    const mealId = createId();
    let totalCalories = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0, totalIron = 0;

    const mealItems = [];
    for (const item of body.items) {
      const food = await db.select().from(foodItemsTable).where(eq(foodItemsTable.id, item.foodItemId)).limit(1);
      if (!food[0]) continue;
      const f = food[0];
      const ratio = item.portionGrams / 100;
      const cal = f.caloriesPer100g * ratio;
      const prot = f.proteinPer100g * ratio;
      const carb = f.carbsPer100g * ratio;
      const fat = f.fatPer100g * ratio;
      const iron = f.ironMgPer100g * ratio;
      totalCalories += cal; totalProtein += prot; totalCarbs += carb; totalFat += fat; totalIron += iron;
      mealItems.push({ id: createId(), mealId, foodItemId: item.foodItemId, portionNameAr: item.portionNameAr, portionGrams: item.portionGrams, calories: cal, protein: prot, carbs: carb, fat, iron });
    }

    const [meal] = await db.insert(mealsTable).values({
      id: mealId,
      userId: user.id,
      mealType: body.mealType as any,
      isRamadanMeal: body.isRamadanMeal ?? false,
      ramadanMealType: (body.ramadanMealType as any) ?? null,
      notes: body.notes ?? null,
      totalCalories, totalProtein, totalCarbs, totalFat, totalIron,
    }).returning();

    if (mealItems.length > 0) {
      await db.insert(mealItemsTable).values(mealItems);
    }

    const full = await getMealWithItems(meal.id);
    res.status(201).json(full);
  } catch (err) {
    req.log.error({ err }, "Log meal error");
    res.status(400).json({ error: "Invalid meal data" });
  }
});

router.get("/today", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const meals = await db.select().from(mealsTable)
    .where(and(eq(mealsTable.userId, user.id), gte(mealsTable.loggedAt, today), lte(mealsTable.loggedAt, tomorrow)))
    .orderBy(desc(mealsTable.loggedAt));

  const mealsWithItems = await Promise.all(meals.map(m => getMealWithItems(m.id)));

  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0, iron: 0 };
  for (const m of meals) {
    totals.calories += m.totalCalories; totals.protein += m.totalProtein;
    totals.carbs += m.totalCarbs; totals.fat += m.totalFat; totals.iron += m.totalIron;
  }

  const targets = getDailyTargets(user);
  const remaining = {
    calories: Math.max(0, targets.calories - totals.calories),
    protein: Math.max(0, targets.protein - totals.protein),
    carbs: Math.max(0, targets.carbs - totals.carbs),
    fat: Math.max(0, targets.fat - totals.fat),
    iron: Math.max(0, targets.ironMg - totals.iron),
  };

  const waterLogs = await db.select().from(waterLogsTable)
    .where(and(eq(waterLogsTable.userId, user.id), gte(waterLogsTable.loggedAt, today), lte(waterLogsTable.loggedAt, tomorrow)));
  const waterMl = waterLogs.reduce((s, l) => s + l.amountMl, 0);

  res.json({ meals: mealsWithItems.filter(Boolean), totals, targets: { ...targets, waterMl: targets.waterMl, ironMg: targets.ironMg }, remaining, waterMl, waterTargetMl: targets.waterMl });
});

router.get("/history", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  const { from, to, page = 1 } = req.query as Record<string, string>;
  const pageNum = parseInt(page) || 1;
  const pageSize = 20;

  const conditions = [eq(mealsTable.userId, user.id)];
  if (from) conditions.push(gte(mealsTable.loggedAt, new Date(from)));
  if (to) conditions.push(lte(mealsTable.loggedAt, new Date(to)));

  const meals = await db.select().from(mealsTable)
    .where(and(...conditions))
    .orderBy(desc(mealsTable.loggedAt))
    .limit(pageSize)
    .offset((pageNum - 1) * pageSize);

  const mealsWithItems = await Promise.all(meals.map(m => getMealWithItems(m.id)));
  const total = meals.length;

  res.json({ meals: mealsWithItems.filter(Boolean), page: pageNum, total });
});

router.patch("/:id", requireAuth, async (req, res) => {
  try {
    const user = (req as any).ghizaUser;
    const body = UpdateMealBody.parse(req.body);
    const [updated] = await db.update(mealsTable)
      .set({ ...(body.mealType && { mealType: body.mealType as any }), ...(body.notes !== undefined && { notes: body.notes }) })
      .where(and(eq(mealsTable.id, req.params.id), eq(mealsTable.userId, user.id)))
      .returning();
    if (!updated) { res.status(404).json({ error: "Meal not found" }); return; }
    const full = await getMealWithItems(updated.id);
    res.json(full);
  } catch (err) {
    res.status(400).json({ error: "Invalid data" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  await db.delete(mealItemsTable).where(eq(mealItemsTable.mealId, req.params.id));
  await db.delete(mealsTable).where(and(eq(mealsTable.id, req.params.id), eq(mealsTable.userId, user.id)));
  res.status(204).send();
});

export default router;
