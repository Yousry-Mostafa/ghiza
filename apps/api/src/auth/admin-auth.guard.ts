import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AdminPermission } from '@prisma/client';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AdminAuthGuard implements CanActivate {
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
      // DEV/TEST MODE BYPASS: Look up or seed default admin
      let admin = await this.prisma.adminUser.findUnique({
        where: { email: 'admin@ghiza.com' }
      });

      if (!admin) {
        admin = await this.prisma.adminUser.create({
          data: {
            clerkId: 'dev_admin_clerk_id',
            email: 'admin@ghiza.com',
            nameAr: 'مدير النظام',
            permissions: [AdminPermission.SUPER_ADMIN]
          }
        });
      }

      request.admin = admin;
      return true;
    }

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    try {
      const decoded: any = jwt.decode(token);
      if (!decoded || !decoded.sub) {
        throw new UnauthorizedException('Invalid token payload');
      }

      const clerkId = decoded.sub;
      const admin = await this.prisma.adminUser.findUnique({
        where: { clerkId }
      });

      if (!admin) {
        throw new ForbiddenException('Access denied: User is not an administrator');
      }

      request.admin = admin;
      return true;
    } catch (error: any) {
      throw new UnauthorizedException('Admin Authentication failed: ' + error.message);
    }
  }
}

