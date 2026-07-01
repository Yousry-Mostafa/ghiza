import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import { ActivityLevel } from '@prisma/client';

@Controller('water')
@UseGuards(ClerkAuthGuard)
export class WaterController {
  constructor(private prisma: PrismaService) {}

  @Post()
  async logWater(@Req() req: any, @Body() body: any) {
    const userId = req.user.id;
    const { amountMl, isRamadan } = body;

    return this.prisma.waterLog.create({
      data: {
        userId,
        amountMl: parseInt(amountMl),
        isRamadan: isRamadan || false
      }
    });
  }

  @Get('today')
  async getTodayWater(@Req() req: any) {
    const userId = req.user.id;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const logs = await this.prisma.waterLog.findMany({
      where: {
        userId,
        loggedAt: { gte: startOfToday, lte: endOfToday }
      }
    });

    const totalMl = logs.reduce((acc, log) => acc + log.amountMl, 0);
    return {
      totalMl,
      logs
    };
  }

  @Get('target')
  async getWaterTarget(@Req() req: any) {
    const user = req.user;
    let targetMl = 2000;

    if (user.activityLevel === ActivityLevel.ACTIVE || user.activityLevel === ActivityLevel.VERY_ACTIVE) {
      targetMl += 500;
    } else if (user.activityLevel === ActivityLevel.MODERATE) {
      targetMl += 250;
    }

    const currentMonth = new Date().getMonth();
    if (currentMonth >= 4 && currentMonth <= 8) {
      // May to September: Summer adjustment
      targetMl += 500;
    }

    return { targetMl };
  }
}
