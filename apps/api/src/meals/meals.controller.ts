import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Req, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import { MealType, RamadanMealType, SubTier } from '@prisma/client';

@Controller('meals')
@UseGuards(ClerkAuthGuard)
export class MealsController {
  constructor(private prisma: PrismaService) {}

  @Post()
  async logMeal(@Req() req: any, @Body() body: any) {
    const userId = req.user.id;
    const {
      mealType,
      isSharedPlate,
      sharedWith,
      isRamadanMeal,
      ramadanMealType,
      photoUrl,
      aiDetected,
      notes,
      items
    } = body;

    // First create the meal
    const meal = await this.prisma.meal.create({
      data: {
        userId,
        mealType: mealType as MealType,
        isSharedPlate: isSharedPlate || false,
        sharedWith: sharedWith || null,
        isRamadanMeal: isRamadanMeal || false,
        ramadanMealType: ramadanMealType as RamadanMealType || null,
        photoUrl: photoUrl || null,
        aiDetected: aiDetected || false,
        notes: notes || null
      }
    });

    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalIron = 0;

    if (items && Array.isArray(items)) {
      for (const item of items) {
        let food = await this.prisma.foodItem.findUnique({
          where: { id: item.foodItemId }
        });

        // Dynamic food creation for custom/AI-detected food items
        if (!food && item.nameAr) {
          const rawGrams = parseFloat(item.portionGrams) || 100;
          const ratio = 100 / rawGrams;
          const caloriesPer100g = (item.calories || 0) * ratio;
          const proteinPer100g = (item.protein || 0) * ratio;
          const carbsPer100g = (item.carbs || 0) * ratio;
          const fatPer100g = (item.fat || 0) * ratio;

          food = await this.prisma.foodItem.create({
            data: {
              id: item.foodItemId,
              nameAr: item.nameAr,
              nameEn: item.nameEn || item.nameAr,
              category: 'PROCESSED',
              cuisine: 'INTERNATIONAL',
              caloriesPer100g: parseFloat(caloriesPer100g.toFixed(2)),
              proteinPer100g: parseFloat(proteinPer100g.toFixed(2)),
              carbsPer100g: parseFloat(carbsPer100g.toFixed(2)),
              fatPer100g: parseFloat(fatPer100g.toFixed(2)),
              fiberPer100g: 0,
              sugarPer100g: 0,
              ironMgPer100g: 0,
              calciumMgPer100g: 0,
              vitaminCMgPer100g: 0,
              vitaminDMcgPer100g: 0,
              folateUgPer100g: 0,
              sodiumMgPer100g: 0,
              commonPortions: []
            }
          });
        }

        if (food) {
          const factor = parseFloat(item.portionGrams) / 100;
          const calories = food.caloriesPer100g * factor;
          const protein = food.proteinPer100g * factor;
          const carbs = food.carbsPer100g * factor;
          const fat = food.fatPer100g * factor;
          const iron = food.ironMgPer100g * factor;

          await this.prisma.mealItem.create({
            data: {
              mealId: meal.id,
              foodItemId: food.id,
              portionNameAr: item.portionNameAr || 'حصة متوسطة',
              portionGrams: parseFloat(item.portionGrams),
              calories,
              protein,
              carbs,
              fat,
              iron
            }
          });

          totalCalories += calories;
          totalProtein += protein;
          totalCarbs += carbs;
          totalFat += fat;
          totalIron += iron;
        }
      }
    }

    // Update meal with calculated totals
    return this.prisma.meal.update({
      where: { id: meal.id },
      data: {
        totalCalories,
        totalProtein,
        totalCarbs,
        totalFat,
        totalIron
      },
      include: { items: { include: { foodItem: true } } }
    });
  }

  @Get('today')
  async getTodayMeals(@Req() req: any) {
    const userId = req.user.id;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    return this.prisma.meal.findMany({
      where: {
        userId,
        loggedAt: { gte: startOfToday, lte: endOfToday }
      },
      include: { items: { include: { foodItem: true } } },
      orderBy: { loggedAt: 'desc' }
    });
  }

  @Get('history')
  async getMealHistory(
    @Req() req: any,
    @Query('from') fromStr?: string,
    @Query('to') toStr?: string
  ) {
    const userId = req.user.id;
    const whereClause: any = { userId };

    if (fromStr || toStr) {
      whereClause.loggedAt = {};
      if (fromStr) {
        whereClause.loggedAt.gte = new Date(fromStr);
      }
      if (toStr) {
        whereClause.loggedAt.lte = new Date(toStr);
      }
    }

    return this.prisma.meal.findMany({
      where: whereClause,
      include: { items: { include: { foodItem: true } } },
      orderBy: { loggedAt: 'desc' }
    });
  }

  @Patch(':id')
  async updateMeal(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    const userId = req.user.id;
    const meal = await this.prisma.meal.findFirst({
      where: { id, userId }
    });

    if (!meal) {
      throw new NotFoundException('العملية غير صالحة أو الوجبة غير موجودة');
    }

    // Clear old items and rebuild if items are passed
    if (body.items) {
      await this.prisma.mealItem.deleteMany({ where: { mealId: id } });

      let totalCalories = 0;
      let totalProtein = 0;
      let totalCarbs = 0;
      let totalFat = 0;
      let totalIron = 0;

      for (const item of body.items) {
        const food = await this.prisma.foodItem.findUnique({
          where: { id: item.foodItemId }
        });

        if (food) {
          const factor = item.portionGrams / 100;
          const calories = food.caloriesPer100g * factor;
          const protein = food.proteinPer100g * factor;
          const carbs = food.carbsPer100g * factor;
          const fat = food.fatPer100g * factor;
          const iron = food.ironMgPer100g * factor;

          await this.prisma.mealItem.create({
            data: {
              mealId: meal.id,
              foodItemId: food.id,
              portionNameAr: item.portionNameAr,
              portionGrams: parseFloat(item.portionGrams),
              calories,
              protein,
              carbs,
              fat,
              iron
            }
          });

          totalCalories += calories;
          totalProtein += protein;
          totalCarbs += carbs;
          totalFat += fat;
          totalIron += iron;
        }
      }

      body.totalCalories = totalCalories;
      body.totalProtein = totalProtein;
      body.totalCarbs = totalCarbs;
      body.totalFat = totalFat;
      body.totalIron = totalIron;
    }

    const { items, ...updateFields } = body;

    return this.prisma.meal.update({
      where: { id },
      data: updateFields,
      include: { items: { include: { foodItem: true } } }
    });
  }

  @Delete(':id')
  async deleteMeal(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.id;
    const meal = await this.prisma.meal.findFirst({
      where: { id, userId }
    });

    if (!meal) {
      throw new NotFoundException('الوجبة غير موجودة');
    }

    await this.prisma.mealItem.deleteMany({ where: { mealId: id } });
    await this.prisma.meal.delete({ where: { id } });

    return { success: true };
  }

  @Post(':id/mood')
  async logMood(
    @Req() req: any,
    @Param('id') id: string,
    @Body('moodBefore') moodBefore?: number,
    @Body('energyAfter') energyAfter?: number
  ) {
    const userId = req.user.id;
    const meal = await this.prisma.meal.findFirst({
      where: { id, userId }
    });

    if (!meal) {
      throw new NotFoundException('الوجبة غير موجودة');
    }

    const updateData: any = {};
    if (moodBefore !== undefined) updateData.moodBefore = moodBefore;
    if (energyAfter !== undefined) updateData.energyAfter = energyAfter;

    // Log a corresponding mood log as well
    if (moodBefore !== undefined || energyAfter !== undefined) {
      await this.prisma.moodLog.create({
        data: {
          userId,
          mood: moodBefore ?? 3,
          energy: energyAfter ?? 3,
          linkedMealId: meal.id
        }
      });
    }

    return this.prisma.meal.update({
      where: { id },
      data: updateData
    });
  }

  @Get('insights')
  async getInsights(@Req() req: any) {
    const user = req.user;
    if (user.subscriptionTier === SubTier.FREE) {
      throw new ForbiddenException('رؤى التغذية مخصصة للأعضاء المشتركين فقط. قم بالترقية للوصول للميزة.');
    }

    // Generate smart insights
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const todayMeals = await this.prisma.meal.findMany({
      where: { userId: user.id, loggedAt: { gte: startOfToday } },
      include: { items: { include: { foodItem: true } } }
    });

    const totalProtein = todayMeals.reduce((acc, m) => acc + m.totalProtein, 0);
    const totalIron = todayMeals.reduce((acc, m) => acc + m.totalIron, 0);
    const totalCalories = todayMeals.reduce((acc, m) => acc + m.totalCalories, 0);

    const insights: string[] = [];

    // Basic tips
    if (todayMeals.length === 0) {
      insights.push('لم تقم بتسجيل أي وجبات اليوم. تذكر تسجيل وجباتك للحصول على إحصائيات دقيقة.');
      return { insights };
    }

    if (totalProtein < user.weightKg * 1.2) {
      insights.push('مستوى البروتين اليوم منخفض. نقترح زيادة استهلاك اللحوم أو البقوليات مثل الفول والعدس.');
    }

    // Anemia specific alert (Egyptian tea warning)
    if (user.anemiaMode) {
      const hasHighIronMeal = todayMeals.some(m => m.totalIron > 5);
      const hasTeaLogged = todayMeals.some(m =>
        m.items.some(item => item.foodItem.nameAr.includes('شاي'))
      );

      if (hasHighIronMeal && hasTeaLogged) {
        insights.push('⚠️ تنبيه الأنيميا: لقد تناولت الشاي مع وجبة غنية بالحديد. الشاي يحتوي على التانين الذي يقلل من امتصاص الحديد. يفضل شرب الشاي بعد الوجبات بساعتين على الأقل.');
      } else if (hasHighIronMeal) {
        insights.push('💡 نصيحة امتصاص: تناولت وجبة غنية بالحديد اليوم. نقترح إضافة الليمون أو فيتامين ج لتعزيز امتصاص الحديد.');
      }
    }

    // Diabetes mode alert (glycemic index warnings)
    if (user.diabetesMode) {
      const highGiMeal = todayMeals.some(m =>
        m.items.some(item => item.foodItem.glycemicIndex && item.foodItem.glycemicIndex > 70)
      );

      if (highGiMeal) {
        insights.push('⚠️ تنبيه السكري: تم تسجيل وجبة تحتوي على مؤشر جلايسيمي مرتفع (مثل الحلويات أو الخبز الأبيض). راقب مستويات السكر في الدم باستمرار.');
      } else {
        insights.push('👍 وجباتك اليوم مناسبة لمستوى السكر. استمر في اختيار الأطعمة ذات المؤشر الجلايسيمي المنخفض.');
      }
    }

    // General summer tips
    const currentMonth = new Date().getMonth();
    if (currentMonth >= 4 && currentMonth <= 8) {
      insights.push('☀️ في أجواء الصيف الحارة بمصر، يرجى زيادة شرب المياه لتعويض السوائل المفقودة وتجنب الجفاف.');
    }

    return {
      insights,
      summary: {
        totalCalories: Math.round(totalCalories),
        totalProtein: Math.round(totalProtein),
        totalIron: Math.round(totalIron)
      }
    };
  }
}
