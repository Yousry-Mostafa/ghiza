import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { MealsModule } from './meals/meals.module';
import { WaterModule } from './water/water.module';
import { RamadanModule } from './ramadan/ramadan.module';
import { HealthModule } from './health/health.module';
import { SupplementsModule } from './supplements/supplements.module';
import { GymModule } from './gym/gym.module';
import { AiModule } from './ai/ai.module';
import { NotificationsModule } from './notifications/notifications.module';
import { StripeModule } from './stripe/stripe.module';
import { ChallengesModule } from './challenges/challenges.module';
import { DietitiansModule } from './dietitians/dietitians.module';
import { ReportsModule } from './reports/reports.module';
import { AdminModule } from './admin/admin.module';

// Wait, let's fix FoodsModule import path. We created foods.module.ts which exports FoodsModule.
import { FoodsModule as AppFoodsModule } from './foods/foods.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    AppFoodsModule,
    MealsModule,
    WaterModule,
    RamadanModule,
    HealthModule,
    SupplementsModule,
    GymModule,
    AiModule,
    NotificationsModule,
    StripeModule,
    ChallengesModule,
    DietitiansModule,
    ReportsModule,
    AdminModule
  ],
  controllers: [],
  providers: [PrismaService],
})
export class AppModule {}
