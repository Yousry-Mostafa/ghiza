import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, Req, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import { MuscleGroup } from '@prisma/client';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import Anthropic from '@anthropic-ai/sdk';
import { GymService } from './gym.service';

@Controller('gym')
@UseGuards(ClerkAuthGuard)
export class GymController {
  private s3: S3Client;
  private anthropic: Anthropic;

  constructor(
    private prisma: PrismaService,
    private gymService: GymService
  ) {
    this.s3 = new S3Client({
      region: process.env.AWS_REGION || 'me-central-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'mock_key',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'mock_secret'
      }
    });
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || 'mock_key'
    });
  }

  // --- PRE-EXISTING & RECOMMENDATION ROUTES ---

  @Get('splits')
  async getSplits() {
    return this.prisma.gymSplit.findMany({
      include: { days: true }
    });
  }

  @Get('splits/recommend')
  async recommendSplit(
    @Req() req: any,
    @Query('daysPerWeek') daysPerWeek?: string,
    @Query('experience') experience?: string
  ) {
    const user = req.user;
    const targetDays = parseInt(daysPerWeek || '4');
    const level = experience || 'BEGINNER';

    const splits = await this.prisma.gymSplit.findMany({
      select: { id: true, nameAr: true, level: true, daysPerWeek: true, descriptionAr: true }
    });

    const listSplits = splits.map(s => `- ${s.nameAr} (${s.id}) - مستوى: ${s.level}, أيام: ${s.daysPerWeek}`).join('\n');

    const systemPrompt = `أنت خبير كوتش وتدريب رياضي متحدث باللهجة المصرية العامية.
السبليتس المتاحة لدينا هي:
${listSplits}

قم باقتراح أفضل سبليت للمستخدم واشرح له فوائده وكيفية البدء فيه باختصار شديد ولهجة محفزة جداً.
`;

    const userPrompt = `أهلاً، أنا ${user.nameAr}، وزني ${user.weightKg} كجم، أبحث عن سبليت يناسبني. يمكنني التمرين ${targetDays} أيام في الأسبوع ومستواي ${level}.`;

    try {
      const message = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 800,
        messages: [{ role: 'user', content: userPrompt }],
        system: systemPrompt,
      });

      const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
      return {
        recommendation: responseText,
        recommendedSplitId: targetDays >= 6 ? 'ppl' : targetDays >= 5 ? 'bro_split' : 'upper_lower'
      };
    } catch (e) {
      return {
        recommendation: `أهلاً يا كوتش ${user.nameAr}! نقترح عليك البدء بـ "سبليت أعلى وأسفل الجسم" (Upper Lower Split) لأنه ممتاز لجدولك المكون من ${targetDays} أيام أسبوعياً ومناسب لمستواك الحالي، حيث يوفر وقت كافٍ للاستشفاء العضلي وتحقيق نتائج قوية.`,
        recommendedSplitId: 'upper_lower'
      };
    }
  }

  @Get('splits/:id')
  async getSplitDetail(@Param('id') id: string) {
    const split = await this.prisma.gymSplit.findUnique({
      where: { id },
      include: {
        days: {
          include: {
            exercises: {
              include: { exercise: true },
              orderBy: { order: 'asc' }
            }
          },
          orderBy: { dayNumber: 'asc' }
        }
      }
    });

    if (!split) {
      throw new NotFoundException('السبليت غير موجود');
    }

    return split;
  }

  @Get('splits/:id/day/:dayNumber')
  async getSplitDayExercises(@Param('id') id: string, @Param('dayNumber') dayNumber: string) {
    const day = await this.prisma.splitDay.findFirst({
      where: {
        splitId: id,
        dayNumber: parseInt(dayNumber)
      },
      include: {
        exercises: {
          include: { exercise: true },
          orderBy: { order: 'asc' }
        }
      }
    });

    if (!day) {
      throw new NotFoundException('يوم التدريب غير موجود');
    }

    return day;
  }

  @Post('workout-log')
  async logWorkout(@Req() req: any, @Body() body: any) {
    const userId = req.user.id;
    const { splitDayId, notes } = body;

    const day = await this.prisma.splitDay.findUnique({
      where: { id: splitDayId }
    });

    if (!day) {
      throw new NotFoundException('يوم التدريب غير موجود');
    }

    return this.prisma.workoutLog.create({
      data: {
        userId,
        splitDayId,
        notes: notes || null
      }
    });
  }

  @Get('workout-log/streak')
  async getWorkoutStreak(@Req() req: any) {
    const userId = req.user.id;
    
    const logs = await this.prisma.workoutLog.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' }
    });

    if (logs.length === 0) {
      return { streak: 0, totalWorkouts: 0 };
    }

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const loggedDates = new Set(
      logs.map(log => {
        const d = new Date(log.completedAt);
        d.setHours(0,0,0,0);
        return d.getTime();
      })
    );

    let checkDate = new Date(today);
    
    if (!loggedDates.has(checkDate.getTime())) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (loggedDates.has(checkDate.getTime())) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    return {
      streak,
      totalWorkouts: logs.length
    };
  }

  @Get('exercises')
  async getExercises(@Query('q') query?: string) {
    const where: any = {};
    if (query) {
      where.OR = [
        { nameAr: { contains: query, mode: 'insensitive' } },
        { nameEn: { contains: query, mode: 'insensitive' } }
      ];
    }
    return this.prisma.exercise.findMany({ where });
  }

  @Get('exercises/muscle/:group')
  async getExercisesByMuscle(@Param('group') group: MuscleGroup) {
    return this.prisma.exercise.findMany({
      where: {
        OR: [
          { muscleGroup: group },
          { secondaryMuscles: { has: group } }
        ]
      }
    });
  }

  @Get('exercises/:id')
  async getExerciseDetail(@Param('id') id: string) {
    const exercise = await this.prisma.exercise.findUnique({
      where: { id },
      include: { mediaItems: true }
    });

    if (!exercise) {
      throw new NotFoundException('التمرين غير موجود');
    }

    return exercise;
  }

  @Get('exercises/:id/media')
  async getExerciseMedia(@Param('id') id: string) {
    const exercise = await this.prisma.exercise.findUnique({
      where: { id },
      include: { mediaItems: true }
    });

    if (!exercise) {
      throw new NotFoundException('التمرين غير موجود');
    }

    const mediaWithPresignedUrls = await Promise.all(
      exercise.mediaItems.map(async (media) => {
        try {
          const command = new GetObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET || 'ghiza-media',
            Key: media.url
          });
          const presignedUrl = await getSignedUrl(this.s3, command, { expiresIn: 3600 });
          return {
            ...media,
            presignedUrl
          };
        } catch (err) {
          return {
            ...media,
            presignedUrl: `https://ghiza-media-mock.s3.amazonaws.com/${media.url}`
          };
        }
      })
    );

    return mediaWithPresignedUrls;
  }

  // --- NEW WORKOUT SCHEDULE ENDPOINTS ---

  @Post('schedule')
  async createSchedule(@Req() req: any, @Body() body: any) {
    return this.gymService.saveSchedule(req.user.id, body);
  }

  @Get('schedule')
  async getSchedule(@Req() req: any) {
    return this.gymService.getSchedule(req.user.id);
  }

  @Patch('schedule')
  async updateSchedule(@Req() req: any, @Body() body: any) {
    return this.gymService.updateSchedule(req.user.id, body);
  }

  @Delete('schedule')
  async deleteSchedule(@Req() req: any) {
    return this.gymService.deleteSchedule(req.user.id);
  }

  @Get('schedule/today')
  async getTodayWorkout(@Req() req: any) {
    return this.gymService.getTodayWorkout(req.user.id);
  }

  @Get('schedule/week')
  async getWeekSchedule(@Req() req: any) {
    return this.gymService.getWeekSchedule(req.user.id);
  }

  // --- NEW WORKOUT SESSION ENDPOINTS ---

  @Post('session/start')
  async startSession(@Req() req: any, @Body() body: any) {
    return this.gymService.startWorkoutSession(req.user.id, body);
  }

  @Post('session/:sessionId/log-exercise')
  async logSessionExercise(
    @Req() req: any,
    @Param('sessionId') sessionId: string,
    @Body() body: any
  ) {
    return this.gymService.logSessionExercise(req.user.id, sessionId, body);
  }

  @Post('session/:sessionId/complete')
  async completeSession(
    @Req() req: any,
    @Param('sessionId') sessionId: string,
    @Body() body: any
  ) {
    return this.gymService.completeWorkoutSession(req.user.id, sessionId, body);
  }

  @Get('session/history')
  async getHistory(@Req() req: any) {
    return this.gymService.getHistory(req.user.id);
  }

  // --- NEW STANDALONE LOGGING & PROGRESSIONS ---

  @Post('exercises/:exerciseId/weight-log')
  async logWeightStandalone(
    @Req() req: any,
    @Param('exerciseId') exerciseId: string,
    @Body() body: any
  ) {
    return this.gymService.logWeightStandalone(req.user.id, exerciseId, body);
  }

  @Get('exercises/:exerciseId/progression')
  async getProgression(@Req() req: any, @Param('exerciseId') exerciseId: string) {
    return this.gymService.getExerciseProgression(req.user.id, exerciseId);
  }

  @Get('progression/all')
  async getAllProgressions(@Req() req: any) {
    return this.gymService.getAllProgressions(req.user.id);
  }

  @Get('progression/split/:splitId')
  async getProgressionBySplit(@Req() req: any, @Param('splitId') splitId: string) {
    return this.gymService.getProgressionBySplit(req.user.id, splitId);
  }
}
