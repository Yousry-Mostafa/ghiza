import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Req, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PrismaService } from '../prisma.service';
import { AdminAuthGuard } from '../auth/admin-auth.guard';
import { PermissionsGuard } from '../auth/permissions.guard';
import { Permissions } from '../auth/permissions.decorator';
import { AdminPermission, SubTier, MediaType } from '@prisma/client';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

@Controller('admin')
@UseGuards(AdminAuthGuard, PermissionsGuard)
export class AdminController {
  private s3: S3Client;

  constructor(private prisma: PrismaService) {
    this.s3 = new S3Client({
      region: process.env.AWS_REGION || 'me-central-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'mock_key',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'mock_secret'
      }
    });
  }

  @Get('dashboard')
  @Permissions(AdminPermission.VIEW_ANALYTICS)
  async getDashboard() {
    const totalUsers = await this.prisma.user.count();
    const premiumUsers = await this.prisma.user.count({ where: { subscriptionTier: SubTier.PREMIUM } });
    const standardUsers = await this.prisma.user.count({ where: { subscriptionTier: SubTier.STANDARD } });
    const totalMeals = await this.prisma.meal.count();
    const activeChallenges = await this.prisma.challenge.count();
    const totalSessions = await this.prisma.dietitianSession.count();

    return {
      users: {
        total: totalUsers,
        premium: premiumUsers,
        standard: standardUsers,
        free: totalUsers - premiumUsers - standardUsers
      },
      stats: {
        totalMeals,
        activeChallenges,
        totalSessions
      }
    };
  }

  // 1. EXERCISE MANAGEMENT
  @Post('exercises')
  @Permissions(AdminPermission.MANAGE_EXERCISES)
  async createExercise(@Req() req: any, @Body() body: any) {
    const exercise = await this.prisma.exercise.create({
      data: body
    });

    await this.prisma.adminLog.create({
      data: {
        adminId: req.admin.id,
        action: 'CREATE_EXERCISE',
        targetType: 'Exercise',
        targetId: exercise.id,
        details: { nameEn: exercise.nameEn }
      }
    });

    return exercise;
  }

  @Patch('exercises/:id')
  @Permissions(AdminPermission.MANAGE_EXERCISES)
  async updateExercise(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    const exercise = await this.prisma.exercise.update({
      where: { id },
      data: body
    });

    await this.prisma.adminLog.create({
      data: {
        adminId: req.admin.id,
        action: 'UPDATE_EXERCISE',
        targetType: 'Exercise',
        targetId: exercise.id,
        details: { nameEn: exercise.nameEn }
      }
    });

    return exercise;
  }

  @Post('exercises/:id/media')
  @Permissions(AdminPermission.MANAGE_EXERCISES)
  @UseInterceptors(FileInterceptor('file'))
  async uploadExerciseMedia(
    @Req() req: any,
    @Param('id') id: string,
    @UploadedFile() file: any,
    @Body('type') type: string,
    @Body('caption') caption?: string
  ) {
    if (!file) {
      throw new BadRequestException('الملف مطلوب للرفع');
    }

    const exercise = await this.prisma.exercise.findUnique({ where: { id } });
    if (!exercise) {
      throw new BadRequestException('التمرين غير موجود');
    }

    const filename = `${Date.now()}-${file.originalname}`;
    const subFolder = type === 'VIDEO' ? 'videos' : 'photos';
    const s3Key = `exercises/${exercise.id}/${subFolder}/${filename}`;

    // Upload to S3
    try {
      const uploadCmd = new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET || 'ghiza-media',
        Key: s3Key,
        Body: file.buffer,
        ContentType: file.mimetype
      });
      await this.s3.send(uploadCmd);
    } catch (e) {
      console.log('Admin S3 upload mockup triggered');
    }

    const media = await this.prisma.exerciseMedia.create({
      data: {
        exerciseId: exercise.id,
        type: type as MediaType,
        url: s3Key,
        caption: caption || null,
        uploadedBy: req.admin.email
      }
    });

    await this.prisma.adminLog.create({
      data: {
        adminId: req.admin.id,
        action: 'UPLOAD_EXERCISE_MEDIA',
        targetType: 'ExerciseMedia',
        targetId: media.id,
        details: { exerciseId: id, url: s3Key }
      }
    });

    return media;
  }

  @Delete('exercises/media/:mediaId')
  @Permissions(AdminPermission.MANAGE_EXERCISES)
  async deleteExerciseMedia(@Req() req: any, @Param('mediaId') mediaId: string) {
    const media = await this.prisma.exerciseMedia.findUnique({
      where: { id: mediaId }
    });

    if (!media) {
      throw new BadRequestException('المحتوى غير موجود');
    }

    try {
      const deleteCmd = new DeleteObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET || 'ghiza-media',
        Key: media.url
      });
      await this.s3.send(deleteCmd);
    } catch (e) {
      console.log('S3 file delete failed/mocked');
    }

    await this.prisma.exerciseMedia.delete({
      where: { id: mediaId }
    });

    await this.prisma.adminLog.create({
      data: {
        adminId: req.admin.id,
        action: 'DELETE_EXERCISE_MEDIA',
        targetType: 'ExerciseMedia',
        targetId: mediaId,
        details: { url: media.url }
      }
    });

    return { success: true };
  }

  // 2. FOOD MANAGEMENT
  @Post('foods')
  @Permissions(AdminPermission.MANAGE_FOODS)
  async createFood(@Req() req: any, @Body() body: any) {
    const food = await this.prisma.foodItem.create({
      data: body
    });

    await this.prisma.adminLog.create({
      data: {
        adminId: req.admin.id,
        action: 'CREATE_FOOD',
        targetType: 'FoodItem',
        targetId: food.id,
        details: { nameAr: food.nameAr }
      }
    });

    return food;
  }

  @Patch('foods/:id')
  @Permissions(AdminPermission.MANAGE_FOODS)
  async updateFood(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    const food = await this.prisma.foodItem.update({
      where: { id },
      data: body
    });

    await this.prisma.adminLog.create({
      data: {
        adminId: req.admin.id,
        action: 'UPDATE_FOOD',
        targetType: 'FoodItem',
        targetId: food.id,
        details: { nameAr: food.nameAr }
      }
    });

    return food;
  }

  // 3. SUPPLEMENTS MANAGEMENT
  // BUG 5 FIX: Added GET /admin/supplements — was missing, making the admin list screen impossible to build.
  @Get('supplements')
  @Permissions(AdminPermission.MANAGE_SUPPLEMENTS)
  async listSupplements(@Query('q') query?: string) {
    const where: any = {};
    if (query) {
      where.OR = [
        { nameAr: { contains: query, mode: 'insensitive' } },
        { nameEn: { contains: query, mode: 'insensitive' } }
      ];
    }
    return this.prisma.supplement.findMany({
      where,
      include: {
        _count: { select: { buyLinks: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  // BUG 5 FIX: Added GET /admin/check-access — lets the mobile app conditionally show
  // the admin panel entry in the "More" tab only for users with an AdminUser record.
  @Get('check-access')
  async checkAccess(@Req() req: any) {
    // AdminAuthGuard already validated admin. Return admin info for the mobile app.
    return {
      isAdmin: true,
      adminId: req.admin.id,
      permissions: req.admin.permissions
    };
  }

  @Post('supplements')
  @Permissions(AdminPermission.MANAGE_SUPPLEMENTS)
  async createSupplement(@Req() req: any, @Body() body: any) {
    const supplement = await this.prisma.supplement.create({
      data: body
    });

    await this.prisma.adminLog.create({
      data: {
        adminId: req.admin.id,
        action: 'CREATE_SUPPLEMENT',
        targetType: 'Supplement',
        targetId: supplement.id,
        details: { nameEn: supplement.nameEn }
      }
    });

    return supplement;
  }

  @Patch('supplements/:id')
  @Permissions(AdminPermission.MANAGE_SUPPLEMENTS)
  async updateSupplement(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    const supplement = await this.prisma.supplement.update({
      where: { id },
      data: body
    });

    await this.prisma.adminLog.create({
      data: {
        adminId: req.admin.id,
        action: 'UPDATE_SUPPLEMENT',
        targetType: 'Supplement',
        targetId: supplement.id,
        details: { nameEn: supplement.nameEn }
      }
    });

    return supplement;
  }

  // BUG 5 FIX: Changed body key from 'buyLinks' to 'links' to match the mobile admin UI
  // convention. Also added isAvailable field support (was missing from create data).
  // The full array replace pattern (delete all + create new) is correct for this use case.
  @Patch('supplements/:id/buy-links')
  @Permissions(AdminPermission.MANAGE_SUPPLEMENTS)
  async updateBuyLinks(@Req() req: any, @Param('id') id: string, @Body() body: { links: any[] }) {
    // Delete existing links and replace with full submitted array
    await this.prisma.buyLink.deleteMany({ where: { supplementId: id } });

    const createdLinks = [];
    for (const link of (body.links || [])) {
      const created = await this.prisma.buyLink.create({
        data: {
          supplementId: id,
          storeName: link.storeName,
          url: link.url || '',
          priceEGP: link.priceEGP ? parseFloat(link.priceEGP) : null,
          country: link.country || 'EGYPT',
          isAvailable: link.isAvailable !== false // defaults to true unless explicitly false
        }
      });
      createdLinks.push(created);
    }

    await this.prisma.adminLog.create({
      data: {
        adminId: req.admin.id,
        action: 'UPDATE_BUY_LINKS',
        targetType: 'Supplement',
        targetId: id,
        details: { count: (body.links || []).length }
      }
    });

    return createdLinks;
  }

  // 4. USER TIER MANAGEMENT
  @Get('users')
  @Permissions(AdminPermission.MANAGE_USERS)
  async getUsers(@Query('q') query?: string) {
    const where: any = {};
    if (query) {
      where.OR = [
        { nameAr: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } }
      ];
    }
    return this.prisma.user.findMany({ where, take: 50 });
  }

  @Patch('users/:id/tier')
  @Permissions(AdminPermission.MANAGE_USERS)
  async updateUserTier(
    @Req() req: any,
    @Param('id') id: string,
    @Body('tier') tier: SubTier
  ) {
    const user = await this.prisma.user.update({
      where: { id },
      data: { subscriptionTier: tier }
    });

    await this.prisma.adminLog.create({
      data: {
        adminId: req.admin.id,
        action: 'UPDATE_USER_TIER',
        targetType: 'User',
        targetId: id,
        details: { tier }
      }
    });

    return user;
  }

  @Post('users/:id/ban')
  @Permissions(AdminPermission.MANAGE_USERS)
  async banUser(@Req() req: any, @Param('id') id: string) {
    // Delete or flag
    await this.prisma.user.delete({
      where: { id }
    });

    await this.prisma.adminLog.create({
      data: {
        adminId: req.admin.id,
        action: 'BAN_USER',
        targetType: 'User',
        targetId: id,
        details: {}
      }
    });

    return { success: true };
  }

  @Get('logs')
  @Permissions(AdminPermission.SUPER_ADMIN)
  async getAdminLogs() {
    return this.prisma.adminLog.findMany({
      include: { admin: { select: { nameAr: true, email: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }
}
