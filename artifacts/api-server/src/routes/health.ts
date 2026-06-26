import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { bloodSugarLogsTable, supplementsTable, mealsTable } from "@workspace/db";
import { eq, and, gte, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { LogBloodSugarBody, HealthCheckResponse } from "@workspace/api-zod";
import { createId } from "@paralleldrive/cuid2";
import { getDailyTargets } from "./users";

const router: IRouter = Router();

router.get("/healthz", (_req, res) => {
  const data = HealthCheckResponse.parse({ status: "ok" });
  res.json(data);
});

router.get("/health/iron-today", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  const today = new Date(); today.setHours(0, 0, 0, 0);

  const meals = await db.select().from(mealsTable)
    .where(and(eq(mealsTable.userId, user.id), gte(mealsTable.loggedAt, today)));

  const totalMg = meals.reduce((s, m) => s + m.totalIron, 0);
  const targets = getDailyTargets(user);
  const targetMg = targets.ironMg;
  const teaWarningMessage = user.anemiaMode && totalMg < targetMg * 0.5
    ? "تناولت شاي قريب من وجبة تحتوي على حديد — الشاي يقلل امتصاص الحديد بنسبة 60%"
    : null;

  res.json({ totalMg, targetMg, percentComplete: Math.min(100, (totalMg / targetMg) * 100), teaWarning: !!teaWarningMessage, teaWarningMessage });
});

router.get("/health/supplements", async (_req, res) => {
  const supps = await db.select().from(supplementsTable);
  res.json(supps);
});

router.post("/health/blood-sugar", requireAuth, async (req, res) => {
  try {
    const user = (req as any).ghizaUser;
    const body = LogBloodSugarBody.parse(req.body);
    const id = createId();
    const [log] = await db.insert(bloodSugarLogsTable).values({
      id, userId: user.id, valueMmol: body.valueMmol, measureTime: body.measureTime as any
    }).returning();
    res.status(201).json(log);
  } catch (err) {
    req.log.error({ err }, "Blood sugar log error");
    res.status(400).json({ error: "Invalid data" });
  }
});

router.get("/health/blood-sugar/history", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  const logs = await db.select().from(bloodSugarLogsTable)
    .where(eq(bloodSugarLogsTable.userId, user.id))
    .orderBy(desc(bloodSugarLogsTable.loggedAt))
    .limit(30);
  res.json(logs);
});

export default router;
