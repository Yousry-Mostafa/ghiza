import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class WorkoutNotificationsService {
  private readonly logger = new Logger(WorkoutNotificationsService.name);

  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService
  ) {}

  // Function to calculate which split day falls on a given date
  getSplitDayForDate(startDate: Date, targetDate: Date, restDays: number[], splitDays: any[]): { isRestDay: boolean, splitDay?: any } {
    const target = new Date(targetDate.getTime());
    target.setHours(0, 0, 0, 0);

    const start = new Date(startDate.getTime());
    start.setHours(0, 0, 0, 0);

    if (target < start) {
      return { isRestDay: true };
    }

    const dayOfWeek = target.getDay(); // 0 = Sunday, 6 = Saturday
    if (restDays.includes(dayOfWeek)) {
      return { isRestDay: true };
    }

    // Count active (non-rest) days since start date up to target date
    let activeDaysCount = 0;
    const current = new Date(start.getTime());
    while (current <= target) {
      const currentDayOfWeek = current.getDay();
      if (!restDays.includes(currentDayOfWeek)) {
        activeDaysCount++;
      }
      current.setDate(current.getDate() + 1);
    }

    if (activeDaysCount === 0 || splitDays.length === 0) {
      return { isRestDay: true };
    }

    // sessionIndex is (activeDaysCount - 1) % splitDays.length
    const sessionIndex = (activeDaysCount - 1) % splitDays.length;
    return {
      isRestDay: false,
      splitDay: splitDays[sessionIndex]
    };
  }

  // Maps split day names to notification title/body templates
  getNotificationContent(nameEn: string, nameAr: string): { title: string, body: string } {
    const normalized = nameEn.toLowerCase();

    // PPL
    if (normalized.includes('push')) {
      return { title: "💪 يوم الدفع النهارده!", body: "صدر، كتف أمامي، كتف جانبي، وترايسبس — جاهز؟" };
    }
    if (normalized.includes('pull')) {
      return { title: "🔙 يوم السحب النهارده!", body: "ظهر، كتف خلفي، وبايسبس — هيا بيه!" };
    }
    if (normalized.includes('legs') && normalized.includes('triceps')) {
      return { title: "🦵 أرجل وترايسبس النهارده!", body: "يوم كامل — الأرجل والترايسبس" };
    }
    if (normalized.includes('legs')) {
      return { title: "🦵 يوم الأرجل النهارده!", body: "كوادريسبس، هامسترينج، جلوتس — يوم صعب بس يستاهل" };
    }

    // Arnold
    if (normalized.includes('chest') && normalized.includes('shoulder')) {
      return { title: "💪 صدر وكتف النهارده!", body: "أرنولد سبليت — الصدر والكتف في نفس اليوم زي ما كان بيعمل أرنولد" };
    }
    if (normalized.includes('back') && normalized.includes('biceps')) {
      return { title: "🔙 ظهر وبايسبس النهارده!", body: "وقت السحب — ركز على الربط في الظهر" };
    }

    // Generic splits
    if (normalized.includes('upper')) {
      return { title: "⬆️ يوم أعلى الجسم!", body: "صدر، ظهر، كتف، بايسبس، وترايسبس" };
    }
    if (normalized.includes('lower')) {
      return { title: "⬇️ يوم أسفل الجسم!", body: "الأرجل كاملة — سكوات وديدليفت" };
    }
    if (normalized.includes('full')) {
      return { title: "🏋️ فول بودي النهارده!", body: "كل عضلات الجسم في تمرين واحد" };
    }

    // Bro Split
    if (normalized.includes('chest')) {
      return { title: "🫁 يوم الصدر النهارده!", body: "ركز على البنش والفلاي" };
    }
    if (normalized.includes('back')) {
      return { title: "🔙 يوم الظهر النهارده!", body: "ديدليفت وسحب — ضهرك هيكبر" };
    }
    if (normalized.includes('shoulder')) {
      return { title: "🎯 يوم الكتف النهارده!", body: "أوفرهيد برس وليترال ريزز" };
    }
    if (normalized.includes('arm')) {
      return { title: "💪 يوم الإيدين النهارده!", body: "بايسبس وترايسبس — ركز على العصرة" };
    }
    if (normalized.includes('leg')) {
      return { title: "🦵 يوم الأرجل النهارده!", body: "مفيش أعذار — السكوات أولاً" };
    }

    // Fallback using Arabic day name
    return {
      title: `🏋️ تمرين اليوم: ${nameAr}`,
      body: "حان وقت الذهاب إلى الجيم وتسجيل أوزانك اليومية لتتبع تقدمك!"
    };
  }

  // Main schedule function (mocking background schedule loops or sending immediately for demo/today)
  async scheduleWorkoutNotifications(userId: string, schedule: any, expoPushToken: string) {
    this.logger.log(`Scheduling workout alerts for user ${userId} at ${schedule.notifyTime} (enabled: ${schedule.notifyEnabled})`);
    
    // In real app, we register this schedule to BullMQ or NestJS Scheduler.
    // For demo/checking purposes, we trigger today's push notification simulation:
    if (!schedule.notifyEnabled || !expoPushToken) return;

    const split = await this.prisma.gymSplit.findUnique({
      where: { id: schedule.splitId },
      include: { days: { orderBy: { dayNumber: 'asc' } } }
    });

    if (!split) return;

    const today = new Date();
    const { isRestDay, splitDay } = this.getSplitDayForDate(schedule.startDate, today, schedule.restDays, split.days);

    let title = "😴 يوم راحة النهارده";
    let body = "جسمك بيبني العضلات دلوقتي — كل كويس واستريح";

    if (!isRestDay && splitDay) {
      const content = this.getNotificationContent(splitDay.nameEn, splitDay.nameAr);
      title = content.title;
      body = content.body;
    }

    await this.notificationsService.sendPushNotification(
      expoPushToken,
      title,
      body,
      { type: 'WORKOUT_NOTIFICATION', splitDayId: splitDay?.id }
    );
  }

  async cancelWorkoutNotifications(userId: string) {
    this.logger.log(`Cancelling all scheduled workout alerts for user ${userId}`);
  }

  async sendPersonalRecordNotification(userId: string, exerciseName: string, weightKg: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.expoPushToken) {
      await this.notificationsService.sendPushNotification(
        user.expoPushToken,
        "🏆 رقم قياسي جديد!",
        `${exerciseName}: ${weightKg}kg — أنت بتتحسن!`,
        { type: 'PERSONAL_RECORD' }
      );
    }
  }

  async sendWeeklyProgressNotification(userId: string, weekNumber: number, topGain: { exerciseName: string, gainKg: number }) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.expoPushToken) {
      await this.notificationsService.sendPushNotification(
        user.expoPushToken,
        `📈 تقرير الأسبوع ${weekNumber}`,
        `أفضل تحسن: ${topGain.exerciseName} +${topGain.gainKg}kg هذا الأسبوع 💪`,
        { type: 'WEEKLY_PROGRESS' }
      );
    }
  }
}
