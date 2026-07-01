import { Module } from '@nestjs/common';
import { WaterController } from './water.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [WaterController],
  providers: [PrismaService],
  exports: []
})
export class WaterModule {}
