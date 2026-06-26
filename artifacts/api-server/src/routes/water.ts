import { Router } from "express";
import { db } from "@workspace/db";
import { waterLogsTable } from "@workspace/db";
import { eq, and, gte, lte } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { LogWaterBody } from "@workspace/api-zod";
import { createId } from "@paralleldrive/cuid2";
import { getDailyTargets } from "./users";

const router = Router();

router.post("/log", requireAuth, async (req, res) => {
  try {
    const user = (req as any).ghizaUser;
    const body = LogWaterBody.parse(req.body);
    const id = createId();
    await db.insert(waterLogsTable).values({ id, userId: user.id, amountMl: body.amountMl });

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const logs = await db.select().from(waterLogsTable)
      .where(and(eq(waterLogsTable.userId, user.id), gte(waterLogsTable.loggedAt, today), lte(waterLogsTable.loggedAt, tomorrow)));
    const totalMl = logs.reduce((s, l) => s + l.amountMl, 0);
    const targets = getDailyTargets(user);
    const targetMl = targets.waterMl;
    res.status(201).json({ totalMl, targetMl, percentComplete: Math.min(100, (totalMl / targetMl) * 100), logs: logs.map(l => ({ id: l.id, amountMl: l.amountMl, loggedAt: l.loggedAt })) });
  } catch (err) {
    res.status(400).json({ error: "Invalid data" });
  }
});

router.get("/today", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
  const logs = await db.select().from(waterLogsTable)
    .where(and(eq(waterLogsTable.userId, user.id), gte(waterLogsTable.loggedAt, today), lte(waterLogsTable.loggedAt, tomorrow)));
  const totalMl = logs.reduce((s, l) => s + l.amountMl, 0);
  const targets = getDailyTargets(user);
  const targetMl = targets.waterMl;
  res.json({ totalMl, targetMl, percentComplete: Math.min(100, (totalMl / targetMl) * 100), logs: logs.map(l => ({ id: l.id, amountMl: l.amountMl, loggedAt: l.loggedAt })) });
});

export default router;
