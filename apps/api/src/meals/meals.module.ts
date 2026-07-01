import { Module } from '@nestjs/common';
import { MealsController } from './meals.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [MealsController],
  providers: [PrismaService],
  exports: []
})
export class MealsModule {}
