import { Controller, Get, Post, Param, Body, UseGuards, Req, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import { NotificationsService } from '../notifications/notifications.service';

@Controller('challenges')
@UseGuards(ClerkAuthGuard)
export class ChallengesController {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService
  ) {}

  @Get()
  async getActiveChallenges() {
    // Return all challenges in system
    return this.prisma.challenge.findMany({
      include: {
        _count: { select: { participants: true } }
      }
    });
  }

  @Get('my')
  async getMyChallenges(@Req() req: any) {
    const userId = req.user.id;
    return this.prisma.challengeParticipant.findMany({
      where: { userId },
      include: { challenge: true }
    });
  }

  @Post(':id/join')
  async joinChallenge(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.id;

    // Check challenge existence
    const challenge = await this.prisma.challenge.findUnique({
      where: { id }
    });

    if (!challenge) {
      throw new NotFoundException('التحدي غير موجود');
    }

    // Check if already joined
    const existing = await this.prisma.challengeParticipant.findFirst({
      where: { challengeId: id, userId }
    });

    if (existing) {
      throw new BadRequestException('لقد قمت بالانضمام لهذا التحدي بالفعل');
    }

    return this.prisma.challengeParticipant.create({
      data: {
        userId,
        challengeId: id,
        currentValue: 0
      },
      include: { challenge: true }
    });
  }

  @Post(':id/progress')
  async updateProgress(
    @Req() req: any,
    @Param('id') id: string,
    @Body('value') value: number
  ) {
    const userId = req.user.id;
    if (value === undefined || value < 0) {
      throw new BadRequestException('القيمة المدخلة غير صالحة');
    }

    const participant = await this.prisma.challengeParticipant.findFirst({
      where: { challengeId: id, userId },
      include: { challenge: true }
    });

    if (!participant) {
      throw new NotFoundException('لم تنضم لهذا التحدي بعد');
    }

    const newProgress = participant.currentValue + parseFloat(value as any);
    const updated = await this.prisma.challengeParticipant.update({
      where: { id: participant.id },
      data: { currentValue: newProgress },
      include: { challenge: true }
    });

    // Send notification if completed just now
    if (participant.currentValue < participant.challenge.targetValue && newProgress >= participant.challenge.targetValue) {
      await this.notificationsService.sendChallengeCompletedNotification(userId, participant.challenge.nameAr);
    }

    return updated;
  }

  @Get('leaderboard/:id')
  async getLeaderboard(@Param('id') id: string) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id }
    });

    if (!challenge) {
      throw new NotFoundException('التحدي غير موجود');
    }

    return this.prisma.challengeParticipant.findMany({
      where: { challengeId: id },
      include: { user: { select: { nameAr: true, email: true } } },
      orderBy: { currentValue: 'desc' },
      take: 20
    });
  }
}
