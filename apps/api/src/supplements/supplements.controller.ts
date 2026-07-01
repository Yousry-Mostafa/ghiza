import { Controller, Get, Param, Query, UseGuards, Req, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import { SupplementCategory } from '@prisma/client';
import Anthropic from '@anthropic-ai/sdk';

@Controller('supplements')
@UseGuards(ClerkAuthGuard)
export class SupplementsController {
  private anthropic: Anthropic;

  constructor(private prisma: PrismaService) {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || 'mock_key',
    });
  }

  @Get()
  async getAllSupplements(@Query('q') query?: string) {
    const where: any = {};
    if (query) {
      where.OR = [
        { nameAr: { contains: query, mode: 'insensitive' } },
        { nameEn: { contains: query, mode: 'insensitive' } }
      ];
    }
    return this.prisma.supplement.findMany({
      where,
      include: { buyLinks: true }
    });
  }

  @Get('stack-builder')
  async buildStack(
    @Req() req: any,
    @Query('goal') goal?: string,
    @Query('budget') budget?: string
  ) {
    const user = req.user;
    
    // Get list of all seeded supplements
    const supplements = await this.prisma.supplement.findMany({
      select: { nameAr: true, nameEn: true, category: true, descriptionAr: true }
    });

    const listSupps = supplements.map(s => `- ${s.nameAr} (${s.nameEn}) - تصنيف: ${s.category}`).join('\n');

    const systemPrompt = `أنت خبير مكملات وتغذية رياضي متحدث باللهجة المصرية العامية.
المستخدم لديه المكملات المتاحة التالية في النظام:
${listSupps}

قم باقتراح كورس أو مجموعة (Stack) مناسبة له بناءً على أهدافه ومستواه المالي.
شروط هامة:
1. اقترح مكملات من المتاحة فقط.
2. اشرح الجرعة وطريقة التناول باللهجة المصرية العامية بطريقة محفزة ومبسطة جداً.
3. التزم بالترتيب والوضوح.
`;

    const userPrompt = `أنا اسمي ${user.nameAr}، وزني ${user.weightKg} كجم وهدفي الحالي هو ${goal || user.goalType}. ميزانيتي ${budget || 'متوسطة'}. ما هي مجموعة المكملات المناسبة لي؟`;

    try {
      const message = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1200,
        messages: [{ role: 'user', content: userPrompt }],
        system: systemPrompt,
      });

      const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
      return {
        stackRecommendation: responseText
      };
    } catch (e) {
      // Fallback response if API key is invalid or request fails
      return {
        stackRecommendation: `أهلاً بك يا ${user.nameAr}! بناءً على هدفك (${goal || user.goalType}) وميزانيتك، نقترح عليك البدء بـ:
1. **كرياتين مونوهيدريت**: 5 جرام يومياً لزيادة القوة البدنية وتحسين الأداء البدني.
2. **واي بروتين كونسنتريت**: سكوب بعد التمرين لتغطية احتياج البروتين اليومي وبناء العضلات.
3. **مغنيسيوم جليسينات**: كبسولة قبل النوم لتحسين جودة الاستشفاء العضلي والنوم العميق.`
      };
    }
  }

  @Get('compare')
  async compareSupplements(@Query('ids') idsStr?: string) {
    if (!idsStr) {
      throw new BadRequestException('معرفات المكملات (ids) مطلوبة للمقارنة');
    }

    const ids = idsStr.split(',');
    return this.prisma.supplement.findMany({
      where: {
        id: { in: ids }
      },
      include: { buyLinks: true }
    });
  }

  @Get('category/:category')
  async getByCategory(@Param('category') category: SupplementCategory) {
    return this.prisma.supplement.findMany({
      where: { category },
      include: { buyLinks: true }
    });
  }

  @Get(':id')
  async getDetail(@Param('id') id: string) {
    const supplement = await this.prisma.supplement.findUnique({
      where: { id },
      include: { buyLinks: true }
    });

    if (!supplement) {
      throw new NotFoundException('المكمل غير موجود');
    }

    return supplement;
  }
}
