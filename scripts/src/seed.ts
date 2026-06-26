import { db } from "@workspace/db";
import { foodItemsTable, challengesTable, supplementsTable } from "@workspace/db";
import { createId } from "@paralleldrive/cuid2";

const FOODS = [
  { nameAr: "كشري", nameEn: "Koshari", category: "GRAINS_LEGUMES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 165, proteinPer100g: 5.5, carbsPer100g: 30, fatPer100g: 3, fiberPer100g: 3, sugarPer100g: 2, ironMgPer100g: 2.5, calciumMgPer100g: 30, vitaminCMgPer100g: 0, sodiumMgPer100g: 400, glycemicIndex: 65, commonPortions: [{ nameAr: "طبق كبير", grams: 400 }, { nameAr: "طبق متوسط", grams: 250 }, { nameAr: "١٠٠ جرام", grams: 100 }] },
  { nameAr: "فول مدمس", nameEn: "Ful Medames", category: "GRAINS_LEGUMES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 110, proteinPer100g: 7.6, carbsPer100g: 16.5, fatPer100g: 1.5, fiberPer100g: 5.5, sugarPer100g: 1, ironMgPer100g: 2.6, calciumMgPer100g: 40, vitaminCMgPer100g: 0, sodiumMgPer100g: 300, glycemicIndex: 40, commonPortions: [{ nameAr: "علبة (400g)", grams: 400 }, { nameAr: "نص علبة", grams: 200 }, { nameAr: "١٠٠ جرام", grams: 100 }] },
  { nameAr: "ملوخية", nameEn: "Molokhia", category: "VEGETABLES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 43, proteinPer100g: 4.8, carbsPer100g: 5.2, fatPer100g: 0.7, fiberPer100g: 2.5, sugarPer100g: 1, ironMgPer100g: 1.8, calciumMgPer100g: 190, vitaminCMgPer100g: 53, sodiumMgPer100g: 45, glycemicIndex: 20, commonPortions: [{ nameAr: "طبق مع أرز", grams: 300 }, { nameAr: "كوب", grams: 150 }, { nameAr: "١٠٠ جرام", grams: 100 }] },
  { nameAr: "أرز أبيض", nameEn: "White Rice", category: "GRAINS_LEGUMES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 130, proteinPer100g: 2.7, carbsPer100g: 28.2, fatPer100g: 0.3, fiberPer100g: 0.4, sugarPer100g: 0, ironMgPer100g: 0.2, calciumMgPer100g: 10, vitaminCMgPer100g: 0, sodiumMgPer100g: 1, glycemicIndex: 73, commonPortions: [{ nameAr: "كوب مطبوخ", grams: 200 }, { nameAr: "نص كوب", grams: 100 }, { nameAr: "١٠٠ جرام", grams: 100 }] },
  { nameAr: "شاورما دجاج", nameEn: "Chicken Shawarma", category: "STREET_FOOD" as const, cuisine: "LEVANTINE" as const, caloriesPer100g: 195, proteinPer100g: 18, carbsPer100g: 8, fatPer100g: 10, fiberPer100g: 0.5, sugarPer100g: 1, ironMgPer100g: 1.5, calciumMgPer100g: 20, vitaminCMgPer100g: 0, sodiumMgPer100g: 650, glycemicIndex: 35, commonPortions: [{ nameAr: "ساندويتش كبير", grams: 280 }, { nameAr: "ساندويتش صغير", grams: 180 }, { nameAr: "١٠٠ جرام", grams: 100 }] },
  { nameAr: "كباب لحم", nameEn: "Beef Kebab", category: "MEAT_POULTRY" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 220, proteinPer100g: 22, carbsPer100g: 2, fatPer100g: 13, fiberPer100g: 0, sugarPer100g: 0, ironMgPer100g: 3.5, calciumMgPer100g: 15, vitaminCMgPer100g: 0, sodiumMgPer100g: 420, glycemicIndex: 0, commonPortions: [{ nameAr: "٢ كباية (200g)", grams: 200 }, { nameAr: "كباية (100g)", grams: 100 }] },
  { nameAr: "فراخ مشوية", nameEn: "Grilled Chicken", category: "MEAT_POULTRY" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 165, proteinPer100g: 31, carbsPer100g: 0, fatPer100g: 3.6, fiberPer100g: 0, sugarPer100g: 0, ironMgPer100g: 1.2, calciumMgPer100g: 15, vitaminCMgPer100g: 0, sodiumMgPer100g: 350, glycemicIndex: 0, commonPortions: [{ nameAr: "نص فرخة", grams: 300 }, { nameAr: "صدر", grams: 150 }, { nameAr: "ربع فرخة", grams: 200 }] },
  { nameAr: "طعمية (فلافل)", nameEn: "Falafel", category: "STREET_FOOD" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 333, proteinPer100g: 13.3, carbsPer100g: 31.8, fatPer100g: 17.8, fiberPer100g: 5, sugarPer100g: 1, ironMgPer100g: 3.7, calciumMgPer100g: 70, vitaminCMgPer100g: 0, sodiumMgPer100g: 520, glycemicIndex: 50, commonPortions: [{ nameAr: "ساندويتش (4 حبات)", grams: 150 }, { nameAr: "٣ حبات", grams: 80 }, { nameAr: "حبة", grams: 25 }] },
  { nameAr: "عيش بلدي", nameEn: "Egyptian Bread", category: "GRAINS_LEGUMES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 259, proteinPer100g: 9, carbsPer100g: 52, fatPer100g: 1.5, fiberPer100g: 4, sugarPer100g: 1, ironMgPer100g: 2.8, calciumMgPer100g: 25, vitaminCMgPer100g: 0, sodiumMgPer100g: 500, glycemicIndex: 72, commonPortions: [{ nameAr: "رغيف (90g)", grams: 90 }, { nameAr: "نص رغيف", grams: 45 }] },
  { nameAr: "لبن (حليب كامل الدسم)", nameEn: "Whole Milk", category: "DAIRY" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 61, proteinPer100g: 3.2, carbsPer100g: 4.8, fatPer100g: 3.3, fiberPer100g: 0, sugarPer100g: 4.8, ironMgPer100g: 0.03, calciumMgPer100g: 113, vitaminCMgPer100g: 0, sodiumMgPer100g: 43, glycemicIndex: 27, commonPortions: [{ nameAr: "كوب (250ml)", grams: 250 }, { nameAr: "نص كوب", grams: 125 }] },
  { nameAr: "زبادي بلدي", nameEn: "Egyptian Yogurt", category: "DAIRY" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 62, proteinPer100g: 3.5, carbsPer100g: 4.7, fatPer100g: 3.3, fiberPer100g: 0, sugarPer100g: 4.7, ironMgPer100g: 0.1, calciumMgPer100g: 121, vitaminCMgPer100g: 1, sodiumMgPer100g: 46, glycemicIndex: 35, commonPortions: [{ nameAr: "طبق (200g)", grams: 200 }, { nameAr: "١٠٠ جرام", grams: 100 }] },
  { nameAr: "بيض مسلوق", nameEn: "Boiled Egg", category: "MEAT_POULTRY" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 155, proteinPer100g: 13, carbsPer100g: 1.1, fatPer100g: 11, fiberPer100g: 0, sugarPer100g: 1, ironMgPer100g: 1.8, calciumMgPer100g: 56, vitaminCMgPer100g: 0, sodiumMgPer100g: 124, glycemicIndex: 0, commonPortions: [{ nameAr: "بيضتان (100g)", grams: 100 }, { nameAr: "بيضة (50g)", grams: 50 }] },
  { nameAr: "تمر", nameEn: "Dates", category: "FRUITS" as const, cuisine: "GULF" as const, caloriesPer100g: 277, proteinPer100g: 1.8, carbsPer100g: 75, fatPer100g: 0.2, fiberPer100g: 6.7, sugarPer100g: 66, ironMgPer100g: 0.9, calciumMgPer100g: 64, vitaminCMgPer100g: 0, sodiumMgPer100g: 1, glycemicIndex: 42, commonPortions: [{ nameAr: "٥ تمرات (50g)", grams: 50 }, { nameAr: "٣ تمرات (30g)", grams: 30 }, { nameAr: "تمرة واحدة", grams: 10 }] },
  { nameAr: "سمك قاروص مشوي", nameEn: "Grilled Sea Bass", category: "SEAFOOD" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 124, proteinPer100g: 23, carbsPer100g: 0, fatPer100g: 2.9, fiberPer100g: 0, sugarPer100g: 0, ironMgPer100g: 0.5, calciumMgPer100g: 15, vitaminCMgPer100g: 0, sodiumMgPer100g: 80, glycemicIndex: 0, commonPortions: [{ nameAr: "سمكة متوسطة (300g)", grams: 300 }, { nameAr: "١٠٠ جرام", grams: 100 }] },
  { nameAr: "حمص بالطحينة", nameEn: "Hummus", category: "GRAINS_LEGUMES" as const, cuisine: "LEVANTINE" as const, caloriesPer100g: 177, proteinPer100g: 7.9, carbsPer100g: 20, fatPer100g: 8.6, fiberPer100g: 6, sugarPer100g: 3.5, ironMgPer100g: 2.4, calciumMgPer100g: 49, vitaminCMgPer100g: 0, sodiumMgPer100g: 379, glycemicIndex: 28, commonPortions: [{ nameAr: "طبق (100g)", grams: 100 }, { nameAr: "ملعقة كبيرة (30g)", grams: 30 }] },
  { nameAr: "عدس أحمر (شوربة)", nameEn: "Red Lentil Soup", category: "GRAINS_LEGUMES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 55, proteinPer100g: 4.2, carbsPer100g: 8.5, fatPer100g: 0.5, fiberPer100g: 2.5, sugarPer100g: 1, ironMgPer100g: 1.8, calciumMgPer100g: 15, vitaminCMgPer100g: 2, sodiumMgPer100g: 250, glycemicIndex: 30, commonPortions: [{ nameAr: "طبق (300ml)", grams: 300 }, { nameAr: "كوب (200ml)", grams: 200 }] },
  { nameAr: "بقلاوة", nameEn: "Baklava", category: "SWEETS_DESSERTS" as const, cuisine: "LEVANTINE" as const, caloriesPer100g: 429, proteinPer100g: 5.6, carbsPer100g: 63, fatPer100g: 17.5, fiberPer100g: 1.5, sugarPer100g: 40, ironMgPer100g: 1.2, calciumMgPer100g: 35, vitaminCMgPer100g: 0, sodiumMgPer100g: 170, glycemicIndex: 75, commonPortions: [{ nameAr: "قطعتان (60g)", grams: 60 }, { nameAr: "قطعة (30g)", grams: 30 }] },
  { nameAr: "كنافة", nameEn: "Kunafa", category: "SWEETS_DESSERTS" as const, cuisine: "LEVANTINE" as const, caloriesPer100g: 355, proteinPer100g: 7, carbsPer100g: 50, fatPer100g: 14, fiberPer100g: 1, sugarPer100g: 28, ironMgPer100g: 1.5, calciumMgPer100g: 90, vitaminCMgPer100g: 0, sodiumMgPer100g: 200, glycemicIndex: 72, commonPortions: [{ nameAr: "قطعة كبيرة (200g)", grams: 200 }, { nameAr: "قطعة صغيرة (100g)", grams: 100 }] },
  { nameAr: "شاي بالنعناع", nameEn: "Mint Tea", category: "BEVERAGES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 2, proteinPer100g: 0, carbsPer100g: 0.5, fatPer100g: 0, fiberPer100g: 0, sugarPer100g: 0, ironMgPer100g: 0.1, calciumMgPer100g: 5, vitaminCMgPer100g: 0, sodiumMgPer100g: 3, glycemicIndex: 0, commonPortions: [{ nameAr: "كوب (250ml)", grams: 250 }, { nameAr: "كوب صغير (150ml)", grams: 150 }] },
  { nameAr: "عصير برتقال طازج", nameEn: "Fresh Orange Juice", category: "BEVERAGES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 45, proteinPer100g: 0.7, carbsPer100g: 10.4, fatPer100g: 0.2, fiberPer100g: 0.2, sugarPer100g: 8.4, ironMgPer100g: 0.2, calciumMgPer100g: 11, vitaminCMgPer100g: 50, sodiumMgPer100g: 1, glycemicIndex: 50, commonPortions: [{ nameAr: "كوب (250ml)", grams: 250 }, { nameAr: "كوب صغير (150ml)", grams: 150 }] },
  { nameAr: "سبانخ مطبوخة", nameEn: "Cooked Spinach", category: "VEGETABLES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 23, proteinPer100g: 2.9, carbsPer100g: 3.6, fatPer100g: 0.3, fiberPer100g: 2.2, sugarPer100g: 0.4, ironMgPer100g: 3.6, calciumMgPer100g: 136, vitaminCMgPer100g: 10, sodiumMgPer100g: 70, glycemicIndex: 15, commonPortions: [{ nameAr: "كوب مطبوخ (180g)", grams: 180 }, { nameAr: "١٠٠ جرام", grams: 100 }] },
  { nameAr: "كبدة بالبصل", nameEn: "Liver with Onions", category: "MEAT_POULTRY" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 135, proteinPer100g: 20.5, carbsPer100g: 3.9, fatPer100g: 3.8, fiberPer100g: 0, sugarPer100g: 2, ironMgPer100g: 6.2, calciumMgPer100g: 5, vitaminCMgPer100g: 2, sodiumMgPer100g: 65, glycemicIndex: 0, commonPortions: [{ nameAr: "طبق (200g)", grams: 200 }, { nameAr: "١٠٠ جرام", grams: 100 }] },
  { nameAr: "طماطم طازجة", nameEn: "Fresh Tomatoes", category: "VEGETABLES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 18, proteinPer100g: 0.9, carbsPer100g: 3.9, fatPer100g: 0.2, fiberPer100g: 1.2, sugarPer100g: 2.6, ironMgPer100g: 0.3, calciumMgPer100g: 10, vitaminCMgPer100g: 14, sodiumMgPer100g: 5, glycemicIndex: 15, commonPortions: [{ nameAr: "طماطمتان (200g)", grams: 200 }, { nameAr: "طماطمة (100g)", grams: 100 }] },
  { nameAr: "خيار", nameEn: "Cucumber", category: "VEGETABLES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 15, proteinPer100g: 0.7, carbsPer100g: 3.6, fatPer100g: 0.1, fiberPer100g: 0.5, sugarPer100g: 1.7, ironMgPer100g: 0.3, calciumMgPer100g: 16, vitaminCMgPer100g: 2.8, sodiumMgPer100g: 2, glycemicIndex: 15, commonPortions: [{ nameAr: "خيارتان (200g)", grams: 200 }, { nameAr: "خيارة (100g)", grams: 100 }] },
  { nameAr: "بطاطس محمرة", nameEn: "French Fries", category: "FAST_FOOD" as const, cuisine: "INTERNATIONAL" as const, caloriesPer100g: 312, proteinPer100g: 3.4, carbsPer100g: 41, fatPer100g: 15, fiberPer100g: 3, sugarPer100g: 0.5, ironMgPer100g: 0.7, calciumMgPer100g: 12, vitaminCMgPer100g: 6, sodiumMgPer100g: 500, glycemicIndex: 76, commonPortions: [{ nameAr: "طبق متوسط (150g)", grams: 150 }, { nameAr: "طبق صغير (80g)", grams: 80 }] },
  { nameAr: "موز", nameEn: "Banana", category: "FRUITS" as const, cuisine: "INTERNATIONAL" as const, caloriesPer100g: 89, proteinPer100g: 1.1, carbsPer100g: 23, fatPer100g: 0.3, fiberPer100g: 2.6, sugarPer100g: 12, ironMgPer100g: 0.3, calciumMgPer100g: 5, vitaminCMgPer100g: 8.7, sodiumMgPer100g: 1, glycemicIndex: 51, commonPortions: [{ nameAr: "موزة كبيرة (120g)", grams: 120 }, { nameAr: "موزة متوسطة (90g)", grams: 90 }] },
  { nameAr: "تفاح", nameEn: "Apple", category: "FRUITS" as const, cuisine: "INTERNATIONAL" as const, caloriesPer100g: 52, proteinPer100g: 0.3, carbsPer100g: 14, fatPer100g: 0.2, fiberPer100g: 2.4, sugarPer100g: 10, ironMgPer100g: 0.1, calciumMgPer100g: 6, vitaminCMgPer100g: 4.6, sodiumMgPer100g: 1, glycemicIndex: 38, commonPortions: [{ nameAr: "تفاحة كبيرة (200g)", grams: 200 }, { nameAr: "تفاحة متوسطة (150g)", grams: 150 }] },
  { nameAr: "جبنة قريش", nameEn: "Qareesh Cheese", category: "DAIRY" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 77, proteinPer100g: 12.5, carbsPer100g: 3.4, fatPer100g: 1.2, fiberPer100g: 0, sugarPer100g: 3.4, ironMgPer100g: 0.2, calciumMgPer100g: 83, vitaminCMgPer100g: 0, sodiumMgPer100g: 100, glycemicIndex: 30, commonPortions: [{ nameAr: "علبة (250g)", grams: 250 }, { nameAr: "كوب (100g)", grams: 100 }] },
  { nameAr: "شوربة فراخ", nameEn: "Chicken Soup", category: "MEAT_POULTRY" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 30, proteinPer100g: 3.5, carbsPer100g: 2, fatPer100g: 0.8, fiberPer100g: 0.3, sugarPer100g: 1, ironMgPer100g: 0.4, calciumMgPer100g: 10, vitaminCMgPer100g: 1, sodiumMgPer100g: 550, glycemicIndex: 15, commonPortions: [{ nameAr: "طبق كبير (400ml)", grams: 400 }, { nameAr: "طبق متوسط (250ml)", grams: 250 }] },
  { nameAr: "مكرونة بالصلصة", nameEn: "Pasta with Sauce", category: "GRAINS_LEGUMES" as const, cuisine: "INTERNATIONAL" as const, caloriesPer100g: 150, proteinPer100g: 5.5, carbsPer100g: 25, fatPer100g: 3.5, fiberPer100g: 1.5, sugarPer100g: 3, ironMgPer100g: 0.8, calciumMgPer100g: 20, vitaminCMgPer100g: 5, sodiumMgPer100g: 350, glycemicIndex: 50, commonPortions: [{ nameAr: "طبق كبير (350g)", grams: 350 }, { nameAr: "طبق متوسط (200g)", grams: 200 }] },
  { nameAr: "بيتزا مارغريتا", nameEn: "Margherita Pizza", category: "FAST_FOOD" as const, cuisine: "INTERNATIONAL" as const, caloriesPer100g: 250, proteinPer100g: 10, carbsPer100g: 33, fatPer100g: 8, fiberPer100g: 2, sugarPer100g: 3, ironMgPer100g: 1, calciumMgPer100g: 180, vitaminCMgPer100g: 2, sodiumMgPer100g: 700, glycemicIndex: 60, commonPortions: [{ nameAr: "شريحتان (200g)", grams: 200 }, { nameAr: "شريحة (100g)", grams: 100 }] },
  { nameAr: "سلطة خضراء", nameEn: "Green Salad", category: "VEGETABLES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 20, proteinPer100g: 1.5, carbsPer100g: 3.5, fatPer100g: 0.3, fiberPer100g: 2, sugarPer100g: 1.5, ironMgPer100g: 0.8, calciumMgPer100g: 30, vitaminCMgPer100g: 20, sodiumMgPer100g: 40, glycemicIndex: 10, commonPortions: [{ nameAr: "طبق (200g)", grams: 200 }, { nameAr: "١٠٠ جرام", grams: 100 }] },
  { nameAr: "برتقال", nameEn: "Orange", category: "FRUITS" as const, cuisine: "INTERNATIONAL" as const, caloriesPer100g: 47, proteinPer100g: 0.9, carbsPer100g: 11.8, fatPer100g: 0.1, fiberPer100g: 2.4, sugarPer100g: 9.4, ironMgPer100g: 0.1, calciumMgPer100g: 40, vitaminCMgPer100g: 53, sodiumMgPer100g: 0, glycemicIndex: 43, commonPortions: [{ nameAr: "برتقالة (180g)", grams: 180 }, { nameAr: "برتقالة صغيرة (120g)", grams: 120 }] },
  { nameAr: "فول سوداني", nameEn: "Peanuts", category: "GRAINS_LEGUMES" as const, cuisine: "INTERNATIONAL" as const, caloriesPer100g: 567, proteinPer100g: 25.8, carbsPer100g: 16, fatPer100g: 49, fiberPer100g: 8.5, sugarPer100g: 4, ironMgPer100g: 4.6, calciumMgPer100g: 92, vitaminCMgPer100g: 0, sodiumMgPer100g: 18, glycemicIndex: 14, commonPortions: [{ nameAr: "حفنة (30g)", grams: 30 }, { nameAr: "١٠٠ جرام", grams: 100 }] },
  { nameAr: "عصائر ليمون بالنعناع", nameEn: "Lemon Mint Juice", category: "BEVERAGES" as const, cuisine: "EGYPTIAN" as const, caloriesPer100g: 38, proteinPer100g: 0.3, carbsPer100g: 9.5, fatPer100g: 0.1, fiberPer100g: 0.1, sugarPer100g: 8, ironMgPer100g: 0.1, calciumMgPer100g: 5, vitaminCMgPer100g: 12, sodiumMgPer100g: 5, glycemicIndex: 35, commonPortions: [{ nameAr: "كوب (350ml)", grams: 350 }, { nameAr: "كوب صغير (200ml)", grams: 200 }] },
];

const CHALLENGES = [
  { nameAr: "تحدي المياه", descriptionAr: "اشرب 2 لتر مياه يومياً لمدة ٧ أيام متتالية", type: "WATER" as const, durationDays: 7, targetValue: 14000 },
  { nameAr: "تحدي البروتين", descriptionAr: "اوصل لهدف البروتين اليومي ٧ أيام في الشهر", type: "PROTEIN" as const, durationDays: 30, targetValue: 7 },
  { nameAr: "تحدي الخسارة الصحية", descriptionAr: "ابقى في نطاق السعرات المطلوبة يومياً لأسبوعين", type: "CALORIES" as const, durationDays: 14, targetValue: 14 },
  { nameAr: "تحدي رمضان الصحي", descriptionAr: "اتبع خطة الإفطار المثالية ٢٠ يوم من رمضان", type: "RAMADAN_FAST" as const, durationDays: 30, targetValue: 20, isRamadan: true },
];

const SUPPLEMENTS = [
  { nameAr: "حديد", nameEn: "Iron", interactions: [{ foodOrDrink: "شاي وقهوة", effect: "يقلل امتصاص الحديد بنسبة ٦٠٪ — خذه بعيداً عنهم بساعتين", severity: "HIGH" as const }, { foodOrDrink: "لبن ومنتجات الألبان", effect: "الكالسيوم يعيق امتصاص الحديد", severity: "MEDIUM" as const }, { foodOrDrink: "فيتامين C", effect: "يزيد امتصاص الحديد — تناولهم مع بعض", severity: "LOW" as const }] },
  { nameAr: "كالسيوم", nameEn: "Calcium", interactions: [{ foodOrDrink: "حديد وزنك", effect: "الكالسيوم يقلل امتصاصهم — فاصل بساعتين", severity: "MEDIUM" as const }, { foodOrDrink: "فيتامين D", effect: "يساعد في امتصاص الكالسيوم — مفيد معاً", severity: "LOW" as const }] },
  { nameAr: "أوميغا ٣", nameEn: "Omega-3", interactions: [{ foodOrDrink: "أكل دسم", effect: "تناوله مع وجبة دسم لتحسين الامتصاص", severity: "LOW" as const }] },
  { nameAr: "فيتامين D", nameEn: "Vitamin D", interactions: [{ foodOrDrink: "أكل دهني", effect: "فيتامين قابل للذوبان في الدهون — خذه مع وجبة دسم", severity: "MEDIUM" as const }] },
];

async function seed() {
  console.log("Seeding database...");

  const existingFoods = await db.select().from(foodItemsTable).limit(1);
  if (existingFoods.length === 0) {
    console.log(`Seeding ${FOODS.length} foods...`);
    await db.insert(foodItemsTable).values(
      FOODS.map(f => ({ ...f, id: createId(), isVerified: true }))
    );
    console.log("Foods seeded!");
  } else {
    console.log("Foods already seeded, skipping.");
  }

  const existingChallenges = await db.select().from(challengesTable).limit(1);
  if (existingChallenges.length === 0) {
    console.log("Seeding challenges...");
    const now = new Date();
    const endsAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    await db.insert(challengesTable).values(
      CHALLENGES.map(c => ({ ...c, id: createId(), isRamadan: c.isRamadan ?? false, startsAt: now, endsAt }))
    );
    console.log("Challenges seeded!");
  } else {
    console.log("Challenges already seeded, skipping.");
  }

  const existingSupplements = await db.select().from(supplementsTable).limit(1);
  if (existingSupplements.length === 0) {
    console.log("Seeding supplements...");
    await db.insert(supplementsTable).values(
      SUPPLEMENTS.map(s => ({ ...s, id: createId() }))
    );
    console.log("Supplements seeded!");
  } else {
    console.log("Supplements already seeded, skipping.");
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
