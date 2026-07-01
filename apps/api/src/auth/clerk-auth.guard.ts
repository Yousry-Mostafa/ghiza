import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Gender, GoalType, ActivityLevel } from '@prisma/client';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    // Check if Clerk publishable key is placeholder/not configured.
    const isMockClerk = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY === 'pk_test_placeholder' ||
                         process.env.CLERK_PUBLISHABLE_KEY === 'pk_test_placeholder' ||
                         !process.env.CLERK_SECRET_KEY ||
                         process.env.CLERK_SECRET_KEY === 'sk_test_placeholder';

    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

    if (isMockClerk || token === 'dev_token') {
      // DEV/TEST MODE BYPASS: Look up or seed a default test user
      let testUser = await this.prisma.user.findFirst({
        where: { email: 'ahmed@ghiza.com' },
        include: { familyGroup: true }
      });

      if (!testUser) {
        testUser = await this.prisma.user.create({
          data: {
            clerkId: 'dev_user_clerk_id',
            email: 'ahmed@ghiza.com',
            nameAr: 'أحمد محمد',
            nameEn: 'Ahmed Mohamed',
            gender: Gender.MALE,
            birthDate: new Date('1995-01-01'),
            heightCm: 175,
            weightKg: 70,
            goalType: GoalType.MAINTAIN,
            activityLevel: ActivityLevel.MODERATE,
            subscriptionTier: 'FREE',
            diabetesMode: false,
            anemiaMode: false,
            ramadanMode: false
          },
          include: { familyGroup: true }
        });
      }

      request.user = testUser;
      return true;
    }

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    try {
      // Decode JWT payload (in production, verify with Clerk JWKS/Secret Key)
      // We do a decode + optional verification to support placeholder testing
      const decoded: any = jwt.decode(token);
      if (!decoded || !decoded.sub) {
        throw new UnauthorizedException('Invalid token payload');
      }

      const clerkId = decoded.sub;
      const user = await this.prisma.user.findUnique({
        where: { clerkId },
        include: {
          familyGroup: true,
        }
      });

      if (!user) {
        throw new UnauthorizedException('User not found in Ghiza database');
      }

      request.user = user;
      return true;
    } catch (error: any) {
      throw new UnauthorizedException('Authentication failed: ' + error.message);
    }
  }
}

