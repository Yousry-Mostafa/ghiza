import { Router } from "express";
import { db } from "@workspace/db";
import { challengesTable, challengeParticipantsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";
import { JoinChallengeBody } from "@workspace/api-zod";
import { createId } from "@paralleldrive/cuid2";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  const challenges = await db.select().from(challengesTable);
  const participations = await db.select().from(challengeParticipantsTable)
    .where(eq(challengeParticipantsTable.userId, user.id));

  const enriched = challenges.map(c => {
    const participation = participations.find(p => p.challengeId === c.id);
    return { ...c, joined: !!participation, currentValue: participation?.currentValue ?? 0, progressPercent: participation ? Math.min(100, (participation.currentValue / c.targetValue) * 100) : 0 };
  });

  res.json(enriched);
});

router.post("/:id/join", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  const existing = await db.select().from(challengeParticipantsTable)
    .where(and(eq(challengeParticipantsTable.challengeId, req.params.id), eq(challengeParticipantsTable.userId, user.id)))
    .limit(1);

  if (existing[0]) {
    res.status(200).json({ message: "Already joined", participation: existing[0] });
    return;
  }

  const [participation] = await db.insert(challengeParticipantsTable)
    .values({ id: createId(), userId: user.id, challengeId: req.params.id, currentValue: 0 })
    .returning();

  res.status(201).json({ message: "Joined successfully", participation });
});

export default router;
