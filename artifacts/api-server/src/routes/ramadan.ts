import { Router } from "express";
import { db } from "@workspace/db";
import { foodItemsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

function getRamadanStatus(user: any) {
  const now = new Date();
  const month = now.getMonth() + 1;
  const isRamadan = user.ramadanMode;

  const iftarHour = 19;
  const suhoorHour = 4;
  const nowHour = now.getHours();
  const minutesNow = nowHour * 60 + now.getMinutes();
  const iftarMinutes = iftarHour * 60;
  const suhoorMinutes = suhoorHour * 60;

  const fasting = nowHour >= suhoorHour && nowHour < iftarHour;
  let minutesUntilIftar = 0;
  if (fasting) {
    minutesUntilIftar = iftarMinutes - minutesNow;
  }

  const progressPercent = fasting
    ? Math.min(100, ((minutesNow - suhoorMinutes) / (iftarMinutes - suhoorMinutes)) * 100)
    : 0;

  const blessings = ["اللهم إني لك صمت وبك آمنت وعليك توكلت وعلى رزقك أفطرت",
    "اللهم تقبل صيامنا وقيامنا",
    "رمضان كريم وأنت أكرم 🌙"];

  return {
    isRamadan,
    fasting,
    iftarTime: `${iftarHour}:00`,
    suhoorTime: `${suhoorHour}:00`,
    minutesUntilIftar,
    progressPercent: Math.round(progressPercent),
    blessing: blessings[now.getDate() % blessings.length],
    iftarPlan: [
      { step: 1, nameAr: "كسر الصيام", descAr: "3 تمرات وكوب ماء", caloriesApprox: 60 },
      { step: 2, nameAr: "شوربة", descAr: "شوربة عدس أو خضار خفيفة", caloriesApprox: 120 },
      { step: 3, nameAr: "الطبق الرئيسي", descAr: "بروتين + خضار + نشويات", caloriesApprox: 600 },
      { step: 4, nameAr: "الحلو", descAr: "كميات صغيرة من الحلويات", caloriesApprox: 200 },
      { step: 5, nameAr: "المياه", descAr: "اشرب 2 لتر بين الإفطار والسحور", caloriesApprox: 0 },
    ],
  };
}

router.get("/status", requireAuth, async (req, res) => {
  const user = (req as any).ghizaUser;
  res.json(getRamadanStatus(user));
});

router.get("/suhoor-foods", async (_req, res) => {
  const items = await db.select().from(foodItemsTable)
    .where(eq(foodItemsTable.isVerified, true))
    .limit(8);

  const suhoorFoods = items.slice(0, 8).map(f => ({
    ...f,
    reasonAr: "يمد الجسم بطاقة مستدامة حتى المغرب",
  }));

  res.json(suhoorFoods);
});

export default router;
