import { Controller, Post, Body, Headers, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Gender, GoalType, ActivityLevel, SubTier, Country, Dialect } from '@prisma/client';

@Controller('auth')
export class AuthController {
  constructor(private prisma: PrismaService) {}

  @Post('webhook')
  async handleWebhook(
    @Body() payload: any,
    @Headers('x-signature') sig?: string
  ) {
    const type = payload?.type;
    const data = payload?.data;

    if (!type || !data) {
      throw new BadRequestException('Invalid webhook payload');
    }

    if (type === 'user.created') {
      const email = data.email_addresses?.[0]?.email_address;
      const clerkId = data.id;
      const firstName = data.first_name || 'مستخدم';
      const lastName = data.last_name || '';
      const nameAr = `${firstName} ${lastName}`.trim();

      const existingUser = await this.prisma.user.findUnique({
        where: { clerkId }
      });

      if (!existingUser) {
        await this.prisma.user.create({
          data: {
            clerkId,
            email,
            nameAr,
            nameEn: nameAr,
            gender: Gender.MALE,
            birthDate: new Date('1995-01-01'),
            heightCm: 175,
            weightKg: 70,
            goalType: GoalType.MAINTAIN,
            activityLevel: ActivityLevel.MODERATE,
            subscriptionTier: SubTier.FREE,
            country: Country.EGYPT,
            dialect: Dialect.EGYPTIAN,
          }
        });
        console.log(`User created via Clerk webhook: ${email}`);
      }
    } else if (type === 'user.deleted') {
      const clerkId = data.id;
      try {
        await this.prisma.user.delete({
          where: { clerkId }
        });
        console.log(`User deleted via Clerk webhook: ${clerkId}`);
      } catch (e: any) {
        console.log(`User deletion via webhook failed: ${e.message}`);
      }
    }

    return { success: true };
  }
}
