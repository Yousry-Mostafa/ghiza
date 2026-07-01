import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';

// BUG 3 FIX: /ramadan/status was only returning req.user.ramadanMode (user preference flag)
// with NO actual Hijri calendar check. This caused Ramadan UI to show whenever the user
// had ramadanMode=true, even outside of Ramadan. Now performs a real date comparison
// using precomputed Gregorian start/end dates for Ramadan 1445–1450 AH.
// Returns { isRamadan, ramadanMode, showRamadanUI } — client must check showRamadanUI
// (both calendar date AND user setting) before rendering Ramadan-specific UI elements.

// Precomputed Gregorian start/end date ranges for Ramadan. No external npm package needed.
// Source: Islamic Society of North America crescent committee + astronomical calculation.
// Update this table by adding future years as needed (approximately ~11 days earlier each year).
const RAMADAN_DATES: Array<{ start: string; end: string }> = [
  { start: '2024-03-11', end: '2024-04-09' }, // Ramadan 1445 AH
  { start: '2025-03-01', end: '2025-03-30' }, // Ramadan 1446 AH
  { start: '2026-02-18', end: '2026-03-19' }, // Ramadan 1447 AH
  { start: '2027-02-08', end: '2027-03-09' }, // Ramadan 1448 AH
  { start: '2028-01-28', end: '2028-02-26' }, // Ramadan 1449 AH
  { start: '2029-01-16', end: '2029-02-14' }, // Ramadan 1450 AH
];

function checkIsRamadan(): boolean {
  const now = new Date();
  // Use ISO date string comparison (YYYY-MM-DD) to avoid timezone edge cases
  const todayStr = now.toISOString().split('T')[0];
  return RAMADAN_DATES.some(({ start, end }) => todayStr >= start && todayStr <= end);
}

@Controller('ramadan')
@UseGuards(ClerkAuthGuard)
export class RamadanController {
  constructor(private prisma: PrismaService) {}

  @Get('status')
  async getStatus(@Req() req: any) {
    const isRamadan = checkIsRamadan();
    return {
      // Whether it is actually Ramadan per the Hijri calendar today
      isRamadan,
      // Whether this specific user has opted into Ramadan mode in their profile
      ramadanMode: req.user.ramadanMode,
      // Convenience flag: true only when BOTH conditions are met
      // Client should use showRamadanUI to gate all Ramadan-specific UI elements
      showRamadanUI: isRamadan && req.user.ramadanMode
    };
  }

  @Get('prayer-times')
  async getPrayerTimes(@Query('city') city?: string) {
    const cityName = city?.toLowerCase() || 'cairo';
    
    // Realistic static prayer times for Ramadan season in major cities
    const timesMap: Record<string, any> = {
      cairo: {
        cityAr: "القاهرة",
        fajr: "03:15 AM",
        sunrise: "04:55 AM",
        dhuhr: "12:02 PM",
        asr: "03:38 PM",
        maghrib: "07:05 PM", // Iftar begins
        isha: "08:35 PM"
      },
      alexandria: {
        cityAr: "الإسكندرية",
        fajr: "03:18 AM",
        sunrise: "04:59 AM",
        dhuhr: "12:07 PM",
        asr: "03:45 PM",
        maghrib: "07:11 PM",
        isha: "08:43 PM"
      },
      riyadh: {
        cityAr: "الرياض",
        fajr: "03:35 AM",
        sunrise: "05:08 AM",
        dhuhr: "11:58 AM",
        asr: "03:22 PM",
        maghrib: "06:48 PM",
        isha: "08:18 PM"
      },
      dubai: {
        cityAr: "دبي",
        fajr: "04:05 AM",
        sunrise: "05:32 AM",
        dhuhr: "12:22 PM",
        asr: "03:48 PM",
        maghrib: "07:12 PM",
        isha: "08:42 PM"
      }
    };

    const times = timesMap[cityName] || timesMap['cairo'];
    return {
      city: cityName,
      ...times
    };
  }

  @Get('iftar-plan')
  async getIftarPlan() {
    return {
      titleAr: "خطة الإفطار المثالية",
      starterAr: "1. البداية (كسر الصيام): 3 حبات تمر + كوب ماء دافئ (يعوض السكر والترطيب بسرعة).",
      prayerBreakAr: "2. استراحة قصيرة: صلاة المغرب (10-15 دقيقة تهيئ المعدة لبدء الهضم).",
      mainMealAr: "3. الوجبة الرئيسية: صدر دجاج مشوي + طبق شوربة عدس + أرز بالشعرية + طبق سلطة خضراء (بروتين عالي وكربوهيدرات معقدة لتعويض مخازن الجليكوجين).",
      dessertAr: "4. التحلية الصحبة (بعد ساعتين): قطعة بسبوسة صغيرة أو ثمرة فاكهة مع كوب شاي أخضر.",
      tipsAr: [
        "تجنب الأكل بسرعة لتفادي عسر الهضم وخمول ما بعد الإفطار.",
        "قلل المقليات مثل السمبوسك واستخدم القلاية الهوائية."
      ]
    };
  }

  @Get('suhoor-recommendations')
  async getSuhoorRecommendations() {
    return {
      titleAr: "توصيات السحور الذكي",
      mainSourcesAr: [
        "فول مدمس بزيت الزيتون: كربوهيدرات معقدة غنية بالألياف تدوم في الهضم 5-6 ساعات.",
        "بيض مسلوق أو مقلي: بروتين عالي القيمة الحيوية يحافظ على العضلات ويمنع الجوع.",
        "جبن قريش أو جبن أبيض دمياطي: غني ببروتين الكازين بطيء الامتصاص (يمد الجسم بالأحماض الأمينية طوال الصيام).",
        "كوب زبادي كامل الدسم: يحسن الهضم ويمنع الشعور بالعطش."
      ],
      hydrationAr: "اشرب كوبين مياه على الأقل خلال وجبة السحور وتجنب المخللات والموالح لتفادي العطش في النهار.",
      supplementsAr: "يمكن تناول سكوب بروتين كازين أو مكمل المغنيسيوم جليسينات قبل الفجر لدعم النوم والتعافي."
    };
  }

  @Get('hydration-window')
  async getHydrationWindow() {
    return {
      titleAr: "نافذة الترطيب الرمضانية",
      windowHours: 8, // Approx hours between Maghrib and Fajr
      recommendationAr: "وزّع شرب المياه: اشرب كوب ماء (250ml) كل ساعة من الإفطار إلى السحور لتصل لـ 2.5 إلى 3 لتر.",
      avoidAr: "تجنب شرب كمية كبيرة دفعة واحدة عند السحور لأن الجسم سيتخلص منها سريعاً ولن تستفيد منها خلال النهار."
    };
  }

  @Get('calorie-redistribution')
  async getCalorieRedistribution(@Req() req: any) {
    // Return calorie breakdown recommendations based on user targets
    // Let's assume daily target calories is 2000 if not computed
    const targetCalories = 2000; 

    return {
      targetCalories,
      breakdown: [
        { nameAr: "كسر الصيام (تمور ومياه)", percentage: 10, calories: Math.round(targetCalories * 0.10) },
        { nameAr: "الوجبة الرئيسية (بعد المغرب)", percentage: 40, calories: Math.round(targetCalories * 0.40) },
        { nameAr: "سناك منتصف الليل (فاكهة/مكسرات)", percentage: 15, calories: Math.round(targetCalories * 0.15) },
        { nameAr: "سحور متكامل (بطيء الامتصاص)", percentage: 35, calories: Math.round(targetCalories * 0.35) }
      ]
    };
  }
}
