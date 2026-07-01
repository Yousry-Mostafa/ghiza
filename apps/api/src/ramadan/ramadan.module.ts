import { Module } from '@nestjs/common';
import { RamadanController } from './ramadan.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [RamadanController],
  providers: [PrismaService],
  exports: []
})
export class RamadanModule {}
