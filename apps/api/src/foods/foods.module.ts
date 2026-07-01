import { Module } from '@nestjs/common';
import { FoodsController } from './foods.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [FoodsController],
  providers: [PrismaService],
  exports: []
})
export class FoodsModule {}
