import { Controller, Get, Patch, Post, Body, UseGuards, Req, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import { Gender, GoalType, ActivityLevel } from '@prisma/client';

@Controller('users')
@UseGuards(ClerkAuthGuard)
export class UsersController {
  constructor(private prisma: PrismaService) {}

  @Get('me')
  async getProfile(@Req() req: any) {
    return req.user;
  }

  @Patch('me')
  async updateProfile(@Req() req: any, @Body() updateData: any) {
    // Parse numeric and date fields if present
    const parsedData: any = { ...updateData };
    
    if (updateData.birthDate) {
      parsedData.birthDate = new Date(updateData.birthDate);
    }
    if (updateData.heightCm) {
      parsedData.heightCm = parseFloat(updateData.heightCm);
    }
    if (updateData.weightKg) {
      parsedData.weightKg = parseFloat(updateData.weightKg);
    }

    return this.prisma.user.update({
      where: { id: req.user.id },
      data: parsedData
    });
  }

  @Get('me/daily-targets')
  async getDailyTargets(@Req() req: any) {
    const user = req.user;

    // Calculate age
    const today = new Date();
    const birthDate = new Date(user.birthDate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    if (age <= 0) age = 25; // fallback default age

    // Mifflin-St Jeor BMR
    let bmr = 0;
    if (user.gender === Gender.MALE) {
      bmr = 10 * user.weightKg + 6.25 * user.heightCm - 5 * age + 5;
    } else {
      bmr = 10 * user.weightKg + 6.25 * user.heightCm - 5 * age - 161;
    }

    // TDEE activity multiplier
    let activityMultiplier = 1.2;
    switch (user.activityLevel) {
      case ActivityLevel.SEDENTARY:
        activityMultiplier = 1.2;
        break;
      case ActivityLevel.LIGHT:
        activityMultiplier = 1.375;
        break;
      case ActivityLevel.MODERATE:
        activityMultiplier = 1.55;
        break;
      case ActivityLevel.ACTIVE:
        activityMultiplier = 1.725;
        break;
      case ActivityLevel.VERY_ACTIVE:
        activityMultiplier = 1.9;
        break;
    }

    let tdee = bmr * activityMultiplier;

    // Goal adjustments
    let caloriesTarget = tdee;
    if (user.goalType === GoalType.LOSE_WEIGHT) {
      caloriesTarget = Math.max(1200, tdee - 500);
    } else if (user.goalType === GoalType.GAIN_MUSCLE) {
      caloriesTarget = tdee + 300;
    }

    // Macros: Protein 1.8g per kg bodyweight
    const proteinTarget = user.weightKg * 1.8;
    const proteinKcal = proteinTarget * 4;

    // Fat: 25% of total calories
    const fatKcal = caloriesTarget * 0.25;
    const fatTarget = fatKcal / 9;

    // Carbs: remainder
    const carbsKcal = Math.max(0, caloriesTarget - proteinKcal - fatKcal);
    const carbsTarget = carbsKcal / 4;

    // Water: base 2000ml, active lifestyle add 250ml. If Egyptian summer / summer months (May-Sept) add 500ml
    let waterMl = 2000;
    if (user.activityLevel === ActivityLevel.ACTIVE || user.activityLevel === ActivityLevel.VERY_ACTIVE) {
      waterMl += 500;
    } else if (user.activityLevel === ActivityLevel.MODERATE) {
      waterMl += 250;
    }

    const currentMonth = new Date().getMonth(); // 0-indexed
    if (currentMonth >= 4 && currentMonth <= 8) {
      // May to September: summer adjustment
      waterMl += 500;
    }

    // Iron
    let ironMg = 8;
    if (user.gender === Gender.FEMALE) {
      ironMg = 18;
    }
    if (user.anemiaMode) {
      ironMg = user.gender === Gender.FEMALE ? 27 : 18; // boosted iron target for anemia
    }

    return {
      calories: Math.round(caloriesTarget),
      protein: Math.round(proteinTarget),
      carbs: Math.round(carbsTarget),
      fat: Math.round(fatTarget),
      waterMl,
      ironMg
    };
  }

  @Get('me/weekly-report')
  async getWeeklyReport(@Req() req: any) {
    const userId = req.user.id;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const meals = await this.prisma.meal.findMany({
      where: { userId, loggedAt: { gte: sevenDaysAgo } },
      orderBy: { loggedAt: 'desc' }
    });

    const waterLogs = await this.prisma.waterLog.findMany({
      where: { userId, loggedAt: { gte: sevenDaysAgo } }
    });

    const weightLogs = await this.prisma.weightLog.findMany({
      where: { userId, loggedAt: { gte: sevenDaysAgo } },
      orderBy: { loggedAt: 'desc' }
    });

    return {
      mealsCount: meals.length,
      waterTotalMl: waterLogs.reduce((acc, log) => acc + log.amountMl, 0),
      weightHistory: weightLogs.map((log) => ({ weightKg: log.weightKg, date: log.loggedAt })),
      recentMeals: meals.slice(0, 5)
    };
  }

  @Post('push-token')
  async savePushToken(@Req() req: any, @Body('token') token: string) {
    if (!token) {
      throw new BadRequestException('Token is required');
    }
    await this.prisma.user.update({
      where: { id: req.user.id },
      data: { expoPushToken: token }
    });
    return { success: true };
  }

  @Get('family')
  async getFamilyGroup(@Req() req: any) {
    const user = req.user;
    if (!user.familyGroupId) {
      return { inGroup: false, members: [] };
    }

    const group = await this.prisma.familyGroup.findUnique({
      where: { id: user.familyGroupId },
      include: { members: true }
    });

    return {
      inGroup: true,
      groupId: group.id,
      nameAr: group.nameAr,
      members: group.members.map((m) => ({ id: m.id, nameAr: m.nameAr, email: m.email }))
    };
  }

  @Post('family')
  async createOrJoinFamilyGroup(@Req() req: any, @Body('action') action: 'create' | 'join', @Body('nameAr') nameAr?: string, @Body('groupId') groupId?: string) {
    if (action === 'create') {
      if (!nameAr) {
        throw new BadRequestException('اسم العائلة مطلوب');
      }

      const group = await this.prisma.familyGroup.create({
        data: { nameAr }
      });

      await this.prisma.user.update({
        where: { id: req.user.id },
        data: { familyGroupId: group.id }
      });

      return { success: true, groupId: group.id, nameAr: group.nameAr };
    } else if (action === 'join') {
      if (!groupId) {
        throw new BadRequestException('معرف العائلة (Group ID) مطلوب للضم');
      }

      const group = await this.prisma.familyGroup.findUnique({
        where: { id: groupId }
      });

      if (!group) {
        throw new BadRequestException('المجموعة غير موجودة');
      }

      await this.prisma.user.update({
        where: { id: req.user.id },
        data: { familyGroupId: group.id }
      });

      return { success: true, groupId: group.id, nameAr: group.nameAr };
    } else {
      throw new BadRequestException('العملية غير صالحة');
    }
  }
}
