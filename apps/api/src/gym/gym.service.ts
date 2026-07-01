import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { calculateProgression } from './progression.calculator';
import { WorkoutNotificationsService } from './workout-notifications.service';
import { NotificationsService } from '../notifications/notifications.service';
import { COMPOUND_EXERCISES } from '@workspace/shared';

const ARABIC_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

@Injectable()
export class GymService {
  constructor(
    private prisma: PrismaService,
    private workoutNotificationsService: WorkoutNotificationsService,
    private notificationsService: NotificationsService
  ) {}

  private getSplitMultiplier(splitId: string): number {
    const id = splitId.toLowerCase();
    if (id.includes('ppl')) return 1.2;
    if (id.includes('arnold')) return 1.15;
    if (id.includes('upper') || id.includes('lower')) return 1.1;
    if (id.includes('full')) return 0.9;
    return 1.0; // Bro split / baseline
  }

  // --- SPLIT SCHEDULE SERVICE ---

  async saveSchedule(userId: string, body: any) {
    const { splitId, startDate, restDays, notifyTime, notifyEnabled } = body;

    const split = await this.prisma.gymSplit.findUnique({
      where: { id: splitId }
    });

    if (!split) {
      throw new NotFoundException('السبليت غير موجود');
    }

    const schedule = await this.prisma.userSplitSchedule.upsert({
      where: { userId },
      create: {
        userId,
        splitId,
        startDate: new Date(startDate),
        restDays,
        notifyTime,
        notifyEnabled
      },
      update: {
        splitId,
        startDate: new Date(startDate),
        restDays,
        notifyTime,
        notifyEnabled
      }
    });

    // Save activeSplitId to user profile
    await this.prisma.user.update({
      where: { id: userId },
      data: { activeSplitId: splitId }
    });

    // Schedule notifications if enabled
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (schedule.notifyEnabled && user?.expoPushToken) {
      await this.workoutNotificationsService.scheduleWorkoutNotifications(
        userId,
        schedule,
        user.expoPushToken
      );
    }

    return this.getSchedule(userId);
  }

  async getSchedule(userId: string) {
    const schedule = await this.prisma.userSplitSchedule.findUnique({
      where: { userId },
      include: { split: { include: { days: { orderBy: { dayNumber: 'asc' } } } } }
    });

    if (!schedule) {
      return null;
    }

    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    const todayDayNumber = today.getDay();
    const todayDayName = ARABIC_DAYS[todayDayNumber];
    const tomorrowDayName = ARABIC_DAYS[tomorrow.getDay()];

    // Calculate currentWeekNumber
    const diffTime = Math.abs(today.getTime() - schedule.startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const currentWeekNumber = Math.ceil(diffDays / 7) || 1;

    // Calculate daysUntilNextSession if today is rest day
    let daysUntilNextSession = 0;
    if (schedule.restDays.includes(todayDayNumber)) {
      let tempDate = new Date(today);
      while (schedule.restDays.includes(tempDate.getDay())) {
        daysUntilNextSession++;
        tempDate.setDate(tempDate.getDate() + 1);
      }
    }

    return {
      ...schedule,
      todayDayNumber,
      todayDayName,
      tomorrowDayName,
      daysUntilNextSession,
      currentWeekNumber
    };
  }

  async updateSchedule(userId: string, body: any) {
    const schedule = await this.prisma.userSplitSchedule.findUnique({
      where: { userId }
    });

    if (!schedule) {
      throw new NotFoundException('لا يوجد جدول مسجل');
    }

    const updated = await this.prisma.userSplitSchedule.update({
      where: { userId },
      data: {
        restDays: body.restDays ?? schedule.restDays,
        notifyTime: body.notifyTime ?? schedule.notifyTime,
        notifyEnabled: body.notifyEnabled ?? schedule.notifyEnabled,
        startDate: body.startDate ? new Date(body.startDate) : schedule.startDate
      }
    });

    // Reschedule
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (updated.notifyEnabled && user?.expoPushToken) {
      await this.workoutNotificationsService.scheduleWorkoutNotifications(
        userId,
        updated,
        user.expoPushToken
      );
    } else {
      await this.workoutNotificationsService.cancelWorkoutNotifications(userId);
    }

    return this.getSchedule(userId);
  }

  async deleteSchedule(userId: string) {
    await this.prisma.userSplitSchedule.delete({ where: { userId } }).catch(() => {});
    await this.prisma.user.update({
      where: { id: userId },
      data: { activeSplitId: null }
    });
    await this.workoutNotificationsService.cancelWorkoutNotifications(userId);
    return { success: true };
  }

  async getTodayWorkout(userId: string) {
    const schedule = await this.getSchedule(userId);
    if (!schedule) {
      return { isRestDay: true, todayMessage: "لم تقم بتفعيل جدول التمرين بعد" };
    }

    const today = new Date();
    const dayOfWeek = today.getDay();
    const isRestDay = schedule.restDays.includes(dayOfWeek);

    const split = schedule.split;
    const { splitDay } = this.workoutNotificationsService.getSplitDayForDate(
      schedule.startDate,
      today,
      schedule.restDays,
      split.days
    );

    if (isRestDay || !splitDay) {
      // Find tomorrow's workout
      const tomorrow = new Date();
      tomorrow.setDate(today.getDate() + 1);
      const nextDayRes = this.workoutNotificationsService.getSplitDayForDate(
        schedule.startDate,
        tomorrow,
        schedule.restDays,
        split.days
      );

      return {
        isRestDay: true,
        todayMessage: "😴 يوم راحة النهارده",
        tomorrowPreview: nextDayRes.isRestDay ? "بكرة راحة أيضاً" : `بكرة: ${nextDayRes.splitDay?.nameAr} 🔙`
      };
    }

    // Load exercises and retrieve last logged weights
    const splitExercises = await this.prisma.splitExercise.findMany({
      where: { splitDayId: splitDay.id },
      include: { exercise: true },
      orderBy: { order: 'asc' }
    });

    const exercises = await Promise.all(
      splitExercises.map(async (se) => {
        const lastLog = await this.prisma.exerciseWeightLog.findFirst({
          where: { userId, exerciseId: se.exerciseId },
          orderBy: { loggedAt: 'desc' }
        });
        return {
          ...se.exercise,
          sets: se.sets,
          repsOrStyle: se.repsOrStyle,
          restSeconds: se.restSeconds,
          lastLoggedWeight: lastLog?.weightKg || null,
          lastLoggedReps: lastLog?.reps || null
        };
      })
    );

    return {
      isRestDay: false,
      splitDay,
      weekNumber: schedule.currentWeekNumber,
      todayMessage: `${splitDay.nameAr} 💪 ${splitDay.muscleGroups.join('، ')}`,
      exercises
    };
  }

  async getWeekSchedule(userId: string) {
    const schedule = await this.getSchedule(userId);
    if (!schedule) return [];

    const split = schedule.split;
    const weekSchedule = [];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayOfWeek = date.getDay();
      const isRestDay = schedule.restDays.includes(dayOfWeek);

      const { splitDay } = this.workoutNotificationsService.getSplitDayForDate(
        schedule.startDate,
        date,
        schedule.restDays,
        split.days
      );

      // Check if session completed today
      const startOfDay = new Date(date);
      startOfDay.setHours(0,0,0,0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23,59,59,999);

      const completedSession = await this.prisma.workoutSession.findFirst({
        where: {
          userId,
          splitDayId: splitDay?.id || '',
          completedAt: { gte: startOfDay, lte: endOfDay }
        }
      });

      weekSchedule.push({
        date: date.toISOString().split('T')[0],
        dayNameAr: ARABIC_DAYS[dayOfWeek],
        workoutType: isRestDay ? "راحة 😴" : (splitDay?.nameAr || "تمرين"),
        isRestDay,
        isToday: i === 0,
        isCompleted: !!completedSession,
        splitDayId: splitDay?.id
      });
    }

    return weekSchedule;
  }

  // --- WORKOUT SESSION SERVICE ---

  async startWorkoutSession(userId: string, body: any) {
    const { splitDayId, mood } = body;

    const splitDay = await this.prisma.splitDay.findUnique({
      where: { id: splitDayId },
      include: { exercises: { include: { exercise: true }, orderBy: { order: 'asc' } } }
    });

    if (!splitDay) {
      throw new NotFoundException('يوم التدريب غير موجود');
    }

    // Active session logic (clean old uncompleted sessions if any)
    await this.prisma.workoutSession.deleteMany({
      where: { userId, completedAt: null }
    });

    const session = await this.prisma.workoutSession.create({
      data: {
        userId,
        splitDayId,
        mood
      }
    });

    const exercises = await Promise.all(
      splitDay.exercises.map(async (se) => {
        const lastLog = await this.prisma.exerciseWeightLog.findFirst({
          where: { userId, exerciseId: se.exerciseId },
          orderBy: { loggedAt: 'desc' }
        });
        return {
          ...se.exercise,
          sets: se.sets,
          repsOrStyle: se.repsOrStyle,
          restSeconds: se.restSeconds,
          lastLoggedWeight: lastLog?.weightKg || null,
          lastLoggedReps: lastLog?.reps || null
        };
      })
    );

    return {
      session,
      exercises
    };
  }

  async logSessionExercise(userId: string, sessionId: string, body: any) {
    const { exerciseId, weightKg, reps, sets, toFailure, rpe, notes } = body;

    const session = await this.prisma.workoutSession.findUnique({
      where: { id: sessionId }
    });

    if (!session) {
      throw new NotFoundException('جلسة التمرين غير موجودة');
    }

    const log = await this.prisma.exerciseWeightLog.create({
      data: {
        userId,
        exerciseId,
        workoutSessionId: sessionId,
        splitDayId: session.splitDayId,
        weightKg: parseFloat(weightKg),
        reps: parseInt(reps),
        sets: parseInt(sets),
        toFailure,
        rpe: rpe ? parseInt(rpe) : null,
        notes
      }
    });

    // Update progression
    const exercise = await this.prisma.exercise.findUnique({ where: { id: exerciseId } });
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    let progression = await this.prisma.exerciseProgression.findFirst({
      where: { userId, exerciseId }
    });

    const isPR = !progression || weightKg > progression.peakWeightKg;

    if (!progression) {
      progression = await this.prisma.exerciseProgression.create({
        data: {
          userId,
          exerciseId,
          startingWeightKg: weightKg,
          currentWeightKg: weightKg,
          peakWeightKg: weightKg,
          totalSessions: 1,
          predictedWeights: {}
        }
      });
    } else {
      const peak = Math.max(progression.peakWeightKg, weightKg);
      const totalSessions = progression.totalSessions + 1;
      
      const weeks = 2; // approximation since starting
      const rate = (weightKg - progression.startingWeightKg) / Math.max(1, weeks);

      progression = await this.prisma.exerciseProgression.update({
        where: { id: progression.id },
        data: {
          currentWeightKg: weightKg,
          peakWeightKg: peak,
          totalSessions,
          weeklyProgressRate: rate
        }
      });
    }

    // Calculate predictions
    const splitId = user?.activeSplitId || 'bro_split';
    const splitMultiplier = this.getSplitMultiplier(splitId);
    
    const isComp = COMPOUND_EXERCISES.includes(exercise?.nameAr || '') || COMPOUND_EXERCISES.includes(exercise?.nameEn || '');

    const predictions = calculateProgression({
      userId,
      exerciseId,
      exerciseName: exercise?.nameAr || 'تمرین',
      startingWeightKg: progression.startingWeightKg,
      currentWeightKg: weightKg,
      totalSessions: progression.totalSessions,
      splitMultiplier,
      userGender: user?.gender === 'FEMALE' ? 'FEMALE' : 'MALE',
      isCompound: isComp
    });

    await this.prisma.exerciseProgression.update({
      where: { id: progression.id },
      data: {
        predictedWeights: predictions as any,
        lastCalculated: new Date()
      }
    });

    // Recalculate session total volume
    const logs = await this.prisma.exerciseWeightLog.findMany({
      where: { workoutSessionId: sessionId }
    });
    const totalVolume = logs.reduce((sum, l) => sum + (l.weightKg * l.reps * l.sets), 0);

    await this.prisma.workoutSession.update({
      where: { id: sessionId },
      data: { totalVolume }
    });

    if (isPR) {
      await this.workoutNotificationsService.sendPersonalRecordNotification(userId, exercise?.nameAr || 'التمرين', weightKg);
    }

    return {
      logged: log,
      newPredictions: predictions,
      personalRecord: isPR
    };
  }

  async completeWorkoutSession(userId: string, sessionId: string, body: any) {
    const { energy, notes } = body;

    const session = await this.prisma.workoutSession.findUnique({
      where: { id: sessionId },
      include: { splitDay: true }
    });

    if (!session) {
      throw new NotFoundException('جلسة التمرين غير موجودة');
    }

    const completedAt = new Date();
    const durationMins = Math.round((completedAt.getTime() - session.startedAt.getTime()) / (1000 * 60));

    const updated = await this.prisma.workoutSession.update({
      where: { id: sessionId },
      data: {
        completedAt,
        durationMins,
        energy,
        notes
      }
    });

    // Log a general WorkoutLog to trigger streak updates
    await this.prisma.workoutLog.create({
      data: {
        userId,
        splitDayId: session.splitDayId,
        completedAt,
        notes: notes || null
      }
    });

    // Send push notification
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.expoPushToken) {
      await this.notificationsService.sendPushNotification(
        user.expoPushToken,
        "🏆 تمرينك اكتمل!",
        `عملت ${session.splitDay.nameAr} النهارده! حجمك الكلي: ${session.totalVolume} كجم`,
        { type: 'WORKOUT_COMPLETED' }
      );
    }

    return updated;
  }

  async getHistory(userId: string) {
    return this.prisma.workoutSession.findMany({
      where: { userId, completedAt: { not: null } },
      include: { splitDay: true },
      orderBy: { completedAt: 'desc' }
    });
  }

  // --- STANDALONE LOGGING AND PROGRESSIONS ---

  async logWeightStandalone(userId: string, exerciseId: string, body: any) {
    const { weightKg, reps, sets, toFailure, rpe, notes } = body;

    const log = await this.prisma.exerciseWeightLog.create({
      data: {
        userId,
        exerciseId,
        weightKg: parseFloat(weightKg),
        reps: parseInt(reps),
        sets: parseInt(sets),
        toFailure,
        rpe: rpe ? parseInt(rpe) : null,
        notes
      }
    });

    // Update progression
    const exercise = await this.prisma.exercise.findUnique({ where: { id: exerciseId } });
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    let progression = await this.prisma.exerciseProgression.findFirst({
      where: { userId, exerciseId }
    });

    const isPR = !progression || weightKg > progression.peakWeightKg;

    if (!progression) {
      progression = await this.prisma.exerciseProgression.create({
        data: {
          userId,
          exerciseId,
          startingWeightKg: weightKg,
          currentWeightKg: weightKg,
          peakWeightKg: weightKg,
          totalSessions: 1,
          predictedWeights: {}
        }
      });
    } else {
      const peak = Math.max(progression.peakWeightKg, weightKg);
      const totalSessions = progression.totalSessions + 1;
      const weeks = 2;
      const rate = (weightKg - progression.startingWeightKg) / Math.max(1, weeks);

      progression = await this.prisma.exerciseProgression.update({
        where: { id: progression.id },
        data: {
          currentWeightKg: weightKg,
          peakWeightKg: peak,
          totalSessions,
          weeklyProgressRate: rate
        }
      });
    }

    const splitId = user?.activeSplitId || 'bro_split';
    const splitMultiplier = this.getSplitMultiplier(splitId);
    const isComp = COMPOUND_EXERCISES.includes(exercise?.nameAr || '') || COMPOUND_EXERCISES.includes(exercise?.nameEn || '');

    const predictions = calculateProgression({
      userId,
      exerciseId,
      exerciseName: exercise?.nameAr || 'تمرين',
      startingWeightKg: progression.startingWeightKg,
      currentWeightKg: weightKg,
      totalSessions: progression.totalSessions,
      splitMultiplier,
      userGender: user?.gender === 'FEMALE' ? 'FEMALE' : 'MALE',
      isCompound: isComp
    });

    await this.prisma.exerciseProgression.update({
      where: { id: progression.id },
      data: {
        predictedWeights: predictions as any,
        lastCalculated: new Date()
      }
    });

    if (isPR) {
      await this.workoutNotificationsService.sendPersonalRecordNotification(userId, exercise?.nameAr || 'تمرين', weightKg);
    }

    return {
      logged: log,
      newPredictions: predictions,
      personalRecord: isPR
    };
  }

  async getExerciseProgression(userId: string, exerciseId: string) {
    const progression = await this.prisma.exerciseProgression.findFirst({
      where: { userId, exerciseId }
    });

    const logs = await this.prisma.exerciseWeightLog.findMany({
      where: { userId, exerciseId },
      orderBy: { loggedAt: 'desc' }
    });

    return {
      progression,
      logs: logs.map(l => ({
        date: l.loggedAt.toISOString().split('T')[0],
        weightKg: l.weightKg,
        reps: l.reps,
        sets: l.sets,
        volume: l.weightKg * l.reps * l.sets,
        rpe: l.rpe,
        notes: l.notes
      })),
      personalRecord: progression?.peakWeightKg || 0
    };
  }

  async getAllProgressions(userId: string) {
    const progressions = await this.prisma.exerciseProgression.findMany({
      where: { userId },
      include: { exercise: true },
      orderBy: { updatedAt: 'desc' }
    });

    return progressions.map(p => ({
      exerciseId: p.exerciseId,
      exerciseName: p.exercise.nameAr,
      muscleGroup: p.exercise.muscleGroup,
      startingWeight: p.startingWeightKg,
      currentWeight: p.currentWeightKg,
      peakWeight: p.peakWeightKg,
      totalGainKg: p.currentWeightKg - p.startingWeightKg,
      predictions: p.predictedWeights
    }));
  }

  async getProgressionBySplit(userId: string, splitId: string) {
    const split = await this.prisma.gymSplit.findUnique({
      where: { id: splitId },
      include: { days: { include: { exercises: { include: { exercise: true } } } } }
    });

    if (!split) {
      throw new NotFoundException('السبليت غير موجود');
    }

    const result = [];
    for (const day of split.days) {
      const dayProgressions = [];
      for (const se of day.exercises) {
        const prog = await this.prisma.exerciseProgression.findFirst({
          where: { userId, exerciseId: se.exerciseId },
          include: { exercise: true }
        });
        if (prog) {
          dayProgressions.push(prog);
        }
      }
      result.push({
        dayName: day.nameAr,
        progressions: dayProgressions
      });
    }

    return result;
  }
}
