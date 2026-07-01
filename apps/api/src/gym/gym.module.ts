import { Module } from '@nestjs/common';
import { GymController } from './gym.controller';
import { PrismaService } from '../prisma.service';
import { GymService } from './gym.service';
import { WorkoutNotificationsService } from './workout-notifications.service';
import { NotificationsService } from '../notifications/notifications.service';

@Module({
  controllers: [GymController],
  providers: [
    PrismaService,
    GymService,
    WorkoutNotificationsService,
    NotificationsService
  ],
  exports: [GymService]
})
export class GymModule {}
