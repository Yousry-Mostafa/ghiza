import { Module } from '@nestjs/common';
import { SupplementsController } from './supplements.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [SupplementsController],
  providers: [PrismaService],
  exports: []
})
export class SupplementsModule {}
