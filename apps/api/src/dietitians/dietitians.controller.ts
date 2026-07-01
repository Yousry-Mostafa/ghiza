import { Controller, Get, Post, Body, Param, UseGuards, Req, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import { SessionStatus } from '@prisma/client';

@Controller('dietitians')
@UseGuards(ClerkAuthGuard)
export class DietitiansController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getDietitians() {
    return this.prisma.dietitian.findMany({
      orderBy: { rating: 'desc' }
    });
  }

  @Get('sessions/my')
  async getMySessions(@Req() req: any) {
    const userId = req.user.id;
    return this.prisma.dietitianSession.findMany({
      where: { userId },
      include: { dietitian: true },
      orderBy: { scheduledAt: 'desc' }
    });
  }

  @Get(':id')
  async getDietitianDetail(@Param('id') id: string) {
    const dietitian = await this.prisma.dietitian.findUnique({
      where: { id }
    });

    if (!dietitian) {
      throw new NotFoundException('خبير التغذية غير موجود');
    }

    return dietitian;
  }

  @Post(':id/book')
  async bookSession(
    @Req() req: any,
    @Param('id') id: string,
    @Body('scheduledAt') scheduledAtStr: string
  ) {
    const userId = req.user.id;
    if (!scheduledAtStr) {
      throw new BadRequestException('يرجى تحديد موعد الحجز');
    }

    const dietitian = await this.prisma.dietitian.findUnique({
      where: { id }
    });

    if (!dietitian) {
      throw new NotFoundException('خبير التغذية غير موجود');
    }

    const scheduledAt = new Date(scheduledAtStr);
    if (isNaN(scheduledAt.getTime()) || scheduledAt.getTime() < Date.now()) {
      throw new BadRequestException('الموعد المحدد غير صالح أو في الماضي');
    }

    // Create session booking
    const session = await this.prisma.dietitianSession.create({
      data: {
        userId,
        dietitianId: dietitian.id,
        scheduledAt,
        status: SessionStatus.PENDING,
        stripePaymentId: `ch_mock_${Date.now()}`
      },
      include: { dietitian: true }
    });

    // Update dietitian session counter
    await this.prisma.dietitian.update({
      where: { id: dietitian.id },
      data: { totalSessions: { increment: 1 } }
    });

    return {
      success: true,
      message: "تم حجز الجلسة بنجاح وجاري تأكيد الموعد من قبل الكابتن",
      session
    };
  }
}
