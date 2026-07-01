import { Module } from '@nestjs/common';
import { DietitiansController } from './dietitians.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [DietitiansController],
  providers: [PrismaService],
  exports: []
})
export class DietitiansModule {}
