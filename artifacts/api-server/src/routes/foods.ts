import { Router } from "express";
import { db } from "@workspace/db";
import { foodItemsTable } from "@workspace/db";
import { eq, ilike, or, sql } from "drizzle-orm";

const router = Router();

const categoryLabels: Record<string, { labelAr: string; labelEn: string }> = {
  GRAINS_LEGUMES: { labelAr: "حبوب وبقوليات", labelEn: "Grains & Legumes" },
  MEAT_POULTRY: { labelAr: "لحوم ودواجن", labelEn: "Meat & Poultry" },
  SEAFOOD: { labelAr: "مأكولات بحرية", labelEn: "Seafood" },
  VEGETABLES: { labelAr: "خضروات", labelEn: "Vegetables" },
  FRUITS: { labelAr: "فواكه", labelEn: "Fruits" },
  DAIRY: { labelAr: "منتجات الألبان", labelEn: "Dairy" },
  SWEETS_DESSERTS: { labelAr: "حلويات", labelEn: "Sweets & Desserts" },
  STREET_FOOD: { labelAr: "أكل الشارع", labelEn: "Street Food" },
  BEVERAGES: { labelAr: "مشروبات", labelEn: "Beverages" },
  CONDIMENTS: { labelAr: "توابل وصلصات", labelEn: "Condiments" },
  PROCESSED: { labelAr: "أغذية مصنعة", labelEn: "Processed" },
  FAST_FOOD: { labelAr: "وجبات سريعة", labelEn: "Fast Food" },
};

router.get("/categories", async (req, res) => {
  const categories = Object.entries(categoryLabels).map(([key, labels]) => ({ key, ...labels }));
  res.json(categories);
});

router.get("/popular", async (req, res) => {
  const items = await db.select().from(foodItemsTable).where(eq(foodItemsTable.isVerified, true)).limit(12);
  res.json(items);
});

router.get("/search", async (req, res) => {
  const { q, cuisine, category } = req.query as Record<string, string>;

  const conditions = [];
  if (q) {
    conditions.push(or(ilike(foodItemsTable.nameAr, `%${q}%`), ilike(foodItemsTable.nameEn, `%${q}%`)));
  }
  if (cuisine) conditions.push(eq(foodItemsTable.cuisine, cuisine as any));
  if (category) conditions.push(eq(foodItemsTable.category, category as any));

  const items = conditions.length > 0
    ? await db.select().from(foodItemsTable).where(conditions.length === 1 ? conditions[0] : sql`${conditions.reduce((acc, c) => sql`${acc} AND ${c}`)}` ).limit(30)
    : await db.select().from(foodItemsTable).limit(30);

  res.json(items);
});

router.get("/:id", async (req, res) => {
  const item = await db.select().from(foodItemsTable).where(eq(foodItemsTable.id, req.params.id)).limit(1);
  if (!item[0]) {
    res.status(404).json({ error: "Food not found" });
    return;
  }
  res.json(item[0]);
});

export default router;
