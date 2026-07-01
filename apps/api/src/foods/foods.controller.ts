import { Controller, Get, Post, Param, Query, UseGuards, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import { FoodCategory, Cuisine, HalalStatus } from '@prisma/client';

@Controller('foods')
@UseGuards(ClerkAuthGuard)
export class FoodsController {
  constructor(private prisma: PrismaService) {}

  @Get('search')
  async searchFoods(
    @Query('q') query?: string,
    @Query('category') category?: FoodCategory,
    @Query('cuisine') cuisine?: Cuisine,
    @Query('halal') halal?: HalalStatus
  ) {
    const whereClause: any = {};

    if (query) {
      whereClause.OR = [
        { nameAr: { contains: query, mode: 'insensitive' } },
        { nameEn: { contains: query, mode: 'insensitive' } }
      ];
    }

    if (category) {
      whereClause.category = category;
    }

    if (cuisine) {
      whereClause.cuisine = cuisine;
    }

    if (halal) {
      whereClause.isHalal = halal;
    }

    return this.prisma.foodItem.findMany({
      where: whereClause,
      take: 50
    });
  }

  @Get('categories')
  async getCategories() {
    return Object.values(FoodCategory);
  }

  @Get('restaurants')
  async getRestaurants() {
    const items = await this.prisma.foodItem.findMany({
      where: { restaurant: { not: null } },
      select: { restaurant: true },
      distinct: ['restaurant']
    });

    return items.map(item => item.restaurant).filter(Boolean);
  }

  @Get('restaurants/:name/menu')
  async getRestaurantMenu(@Param('name') name: string) {
    return this.prisma.foodItem.findMany({
      where: { restaurant: { equals: name, mode: 'insensitive' } }
    });
  }

  @Post('barcode/:code')
  async getFoodByBarcode(@Param('code') code: string) {
    const food = await this.prisma.foodItem.findFirst({
      where: { barcode: code }
    });

    if (!food) {
      throw new NotFoundException('المنتج غير مسجل بقاعدة البيانات');
    }

    return food;
  }

  @Get(':id')
  async getFoodDetail(@Param('id') id: string) {
    const food = await this.prisma.foodItem.findUnique({
      where: { id }
    });

    if (!food) {
      throw new NotFoundException('عنصر الأكل غير موجود');
    }

    return food;
  }
}
