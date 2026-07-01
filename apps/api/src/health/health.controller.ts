import { Controller, Get, Post, Body, Param, UseGuards, Req, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import { MeasureTime } from '@prisma/client';

@Controller('health')
@UseGuards(ClerkAuthGuard)
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get('diabetes/meal-score/:mealId')
  async getMealScore(@Param('mealId') mealId: string) {
    const meal = await this.prisma.meal.findUnique({
      where: { id: mealId },
      include: { items: { include: { foodItem: true } } }
    });

    if (!meal) {
      throw new NotFoundException('الوجبة غير موجودة');
    }

    let score = 10;
    const tips: string[] = [];
    let highGiCount = 0;
    let totalItems = 0;

    for (const item of meal.items) {
      totalItems++;
      const gi = item.foodItem.glycemicIndex;
      if (gi) {
        if (gi > 70) {
          highGiCount++;
          score -= 3;
          tips.push(`عنصر [${item.foodItem.nameAr}] يحتوي على مؤشر جلايسيمي مرتفع (${gi}). قد يؤدي لارتفاع سريع في مستوى السكر.`);
        } else if (gi > 55) {
          score -= 1;
        }
      }
    }

    if (meal.totalCarbs > 70) {
      score -= 2;
      tips.push('كمية الكربوهيدرات الإجمالية في الوجبة مرتفعة جداً (> 70 جم). نقترح تقليل الحصة أو تقسيمها.');
    }

    // Protein and fiber buffer spikes
    const proteinCarbRatio = meal.totalProtein / (meal.totalCarbs || 1);
    if (proteinCarbRatio > 0.3) {
      score = Math.min(10, score + 1);
      tips.push('إضافة البروتين بنسبة جيدة في هذه الوجبة يساعد على إبطاء امتصاص الكربوهيدرات وتقليل قفزة السكر.');
    } else {
      tips.push('نقترح زيادة نسبة البروتين أو الألياف (مثل إضافة سلطة خضراء) لتأخير امتصاص السكر.');
    }

    score = Math.max(1, Math.min(10, score));

    return {
      mealId,
      score,
      ratingAr: score >= 8 ? "ممتاز لمرضى السكري" : score >= 5 ? "متوسط - تناول بحذر" : "خطر ارتفاع السكر",
      tips,
      totalCarbs: meal.totalCarbs,
      totalProtein: meal.totalProtein
    };
  }

  @Get('diabetes/safe-foods')
  async getSafeFoods() {
    // low glycemic index foods (<= 55)
    return this.prisma.foodItem.findMany({
      where: {
        glycemicIndex: { lte: 55 }
      },
      take: 20
    });
  }

  @Get('anemia/iron-today')
  async getIronToday(@Req() req: any) {
    const userId = req.user.id;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const meals = await this.prisma.meal.findMany({
      where: { userId, loggedAt: { gte: startOfToday } }
    });

    const totalIron = meals.reduce((acc, m) => acc + m.totalIron, 0);
    return {
      totalIronMg: parseFloat(totalIron.toFixed(2)),
      targetMg: req.user.gender === 'FEMALE' ? 18 : 8
    };
  }

  @Get('anemia/absorption-tips')
  async getAbsorptionTips() {
    return {
      titleAr: "دليلك لامتصاص الحديد",
      enhancersAr: [
        "فيتامين ج (Vitamin C): يعزز امتصاص الحديد غير الهيمي بشكل كبير. أضف عصير الليمون على الفول أو السلطة.",
        "اللحوم والأسماك والدواجن: تحتوي على الحديد الهيمي سريع الامتصاص وتساعد على امتصاص الحديد من المصادر النباتية أيضاً.",
        "تناول البرتقال، الفراولة، الفلفل الألوان، والطماطم مع وجباتك."
      ],
      inhibitorsAr: [
        "الشاي والقهوة: يحتويان على التانين والبوليفينول اللذين يعيقان امتصاص الحديد بنسبة تصل لـ 60%. تجنبهم لمدة ساعتين حول الوجبة.",
        "الكالسيوم (منتجات الألبان): يتنافس الكالسيوم مع الحديد في الامتصاص. لا تتناول الزبادي أو اللبن مباشرة مع وجبة الغداء الغنية بالحديد.",
        "الألياف العالية والنخالة (الفيتات): قد تقلل الامتصاص بشكل طفيف."
      ]
    };
  }

  @Get('supplements/interactions')
  async getSupplementInteractions() {
    // Return verified interaction warnings between common supplements
    return [
      { supplementA: "كرياتين مونوهيدريت", supplementB: "كافيين", effectAr: "الكافيين بجرعات عالية قد يقلل من فعالية الكرياتين قليلاً ولكنهما آمنان للمزج عموماً.", severity: "low" },
      { supplementA: "مغنيسيوم جليسينات", supplementB: "كالسيوم", effectAr: "يتنافسان على نفس مستقبلات الامتصاص. يفضل فصلهما بفارق ساعتين على الأقل.", severity: "medium" },
      { supplementA: "حديد", supplementB: "شاي أخضر / قهوة", effectAr: "مضادات الأكسدة في الشاي والقهوة تمنع امتصاص الحديد تماماً. افصل بينهما بـ ساعتين.", severity: "high" },
      { supplementA: "واي بروتين", supplementB: "مكملات الألياف", effectAr: "الألياف الكثيفة قد تبطئ من سرعة امتصاص بروتين الواي السريع.", severity: "low" }
    ];
  }

  @Post('blood-sugar')
  async logBloodSugar(@Req() req: any, @Body() body: any) {
    const userId = req.user.id;
    const { valueMmol, measureTime, linkedMealId } = body;

    return this.prisma.bloodSugarLog.create({
      data: {
        userId,
        valueMmol: parseFloat(valueMmol),
        measureTime: measureTime as MeasureTime,
        linkedMealId: linkedMealId || null
      }
    });
  }

  @Get('blood-sugar/history')
  async getBloodSugarHistory(@Req() req: any) {
    const userId = req.user.id;
    return this.prisma.bloodSugarLog.findMany({
      where: { userId },
      orderBy: { loggedAt: 'desc' },
      take: 30
    });
  }
}
