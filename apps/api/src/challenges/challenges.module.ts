import { Module } from '@nestjs/common';
import { ChallengesController } from './challenges.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [ChallengesController],
  providers: [PrismaService],
  exports: []
})
export class ChallengesModule {}
