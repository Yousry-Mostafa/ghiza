import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private prisma: PrismaService) {}

  async sendPushNotification(expoPushToken: string, title: string, body: string, data?: any) {
    if (!expoPushToken || !expoPushToken.startsWith('ExponentPushToken')) {
      this.logger.warn(`Invalid or empty token: ${expoPushToken}`);
      return null;
    }

    try {
      const response = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Accept-Encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: expoPushToken,
          sound: 'default',
          title,
          body,
          data,
        }),
      });

      const resJson = await response.json();
      this.logger.log(`Push sent: ${title}. Response status: ${response.status}`);
      return resJson;
    } catch (error) {
      this.logger.error('Error dispatching push notification:', error);
      return null;
    }
  }

  // Triggered when a user completes a challenge
  async sendChallengeCompletedNotification(userId: string, challengeNameAr: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.expoPushToken) {
      await this.sendPushNotification(
        user.expoPushToken,
        "🏆 مبروك اكتمال التحدي!",
        `لقد نجحت في إتمام تحدي ${challengeNameAr} بنجاح! استمر في التقدم.`,
        { type: 'CHALLENGE_COMPLETED' }
      );
    }
  }

  // Check water logs and remind users every 2 hours if enabled
  async sendWaterReminders() {
    const users = await this.prisma.user.findMany({
      where: { expoPushToken: { not: null } }
    });

    for (const user of users) {
      // Logic would check if they logged water in the last 2 hours. If not, remind.
      await this.sendPushNotification(
        user.expoPushToken!,
        "💧 تذكير شرب المياه",
        "مرت ساعتان منذ آخر كوب ماء. حافظ على ترطيب جسمك واشرب المياه الآن!",
        { type: 'WATER_REMINDER' }
      );
    }
  }

  // Meal tracking reminder at 2:00 PM if no meals recorded today
  async sendMealLoggingReminders() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const users = await this.prisma.user.findMany({
      where: {
        expoPushToken: { not: null },
        meals: {
          none: { loggedAt: { gte: startOfToday } }
        }
      }
    });

    for (const user of users) {
      await this.sendPushNotification(
        user.expoPushToken!,
        "🍽️ سجل وجبتك اليوم",
        "لم تقم بتسجيل أي وجبة اليوم حتى الآن. سجل طعامك لمتابعة سعراتك وماكروزك!",
        { type: 'MEAL_REMINDER' }
      );
    }
  }

  // Workout reminder for users with active split
  async sendWorkoutReminders() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const users = await this.prisma.user.findMany({
      where: {
        expoPushToken: { not: null },
        activeSplitId: { not: null },
        workoutLogs: {
          none: { completedAt: { gte: startOfToday } }
        }
      }
    });

    for (const user of users) {
      await this.sendPushNotification(
        user.expoPushToken!,
        "🏋️ وقت الجيم والتمرين",
        "لديك تمرين مخصص اليوم في سبليتك النشط ولم تقم بتسجيله بعد. لا تضيع اليوم!",
        { type: 'WORKOUT_REMINDER' }
      );
    }
  }

  // Ramadan Iftar/Suhoor push reminders
  async sendRamadanReminders(city: string, fajrTime: string, maghribTime: string) {
    const users = await this.prisma.user.findMany({
      where: {
        expoPushToken: { not: null },
        ramadanMode: true
      }
    });

    for (const user of users) {
      // 1. Iftar alert
      await this.sendPushNotification(
        user.expoPushToken!,
        "🌙 وقت الإفطار - تقبل الله صيامكم",
        `حان الآن موعد أذان المغرب وإفطار شهي وصحي في ${user.country}.`,
        { type: 'IFTAR_ALERT' }
      );

      // 2. Suhoor alert (30 minutes before Fajr)
      await this.sendPushNotification(
        user.expoPushToken!,
        "⏳ اقترب موعد السحور والإمساك",
        `باقي 30 دقيقة على أذان الفجر. تناول وجبة سحور بطيئة الامتصاص واشرب المياه الآن.`,
        { type: 'SUHOOR_ALERT' }
      );
    }
  }
}
