import { Controller, Get, UseGuards, Req, Res, ForbiddenException } from '@nestjs/common';
import { Response } from 'express';
import { PrismaService } from '../prisma.service';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard';
import { SubTier } from '@prisma/client';
import PDFDocument from 'pdfkit';

@Controller('reports')
@UseGuards(ClerkAuthGuard)
export class ReportsController {
  constructor(private prisma: PrismaService) {}

  @Get('weekly')
  async getWeeklyReport(@Req() req: any, @Res() res: any) {
    const user = req.user;
    if (user.subscriptionTier !== SubTier.PREMIUM) {
      throw new ForbiddenException('التقرير الأسبوعي بصيغة PDF متاح لأعضاء باقة بريميوم فقط.');
    }

    const startOf7DaysAgo = new Date();
    startOf7DaysAgo.setDate(startOf7DaysAgo.getDate() - 7);

    const meals = await this.prisma.meal.findMany({
      where: { userId: user.id, loggedAt: { gte: startOf7DaysAgo } },
      orderBy: { loggedAt: 'desc' }
    });

    const waterLogs = await this.prisma.waterLog.findMany({
      where: { userId: user.id, loggedAt: { gte: startOf7DaysAgo } }
    });

    // Aggregations
    const totalCalories = meals.reduce((acc, m) => acc + m.totalCalories, 0);
    const totalProtein = meals.reduce((acc, m) => acc + m.totalProtein, 0);
    const totalCarbs = meals.reduce((acc, m) => acc + m.totalCarbs, 0);
    const totalFat = meals.reduce((acc, m) => acc + m.totalFat, 0);
    const totalWaterMl = waterLogs.reduce((acc, w) => acc + w.amountMl, 0);

    const avgCalories = meals.length > 0 ? totalCalories / 7 : 0;
    const avgProtein = meals.length > 0 ? totalProtein / 7 : 0;
    const avgWater = waterLogs.length > 0 ? totalWaterMl / 7 : 0;

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Ghiza-Weekly-Report-${user.id}.pdf`);

    doc.pipe(res);

    // Title / Header
    doc.fillColor('#2D6A4F').fontSize(26).text('Ghiza Weekly Nutrition Report', { align: 'center' });
    doc.fillColor('#333333').fontSize(14).text(`User: ${user.nameEn || user.nameAr}`, { align: 'center' });
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, { align: 'center' });
    doc.moveDown(2);

    // Section: Summary Metrics
    doc.fillColor('#2D6A4F').fontSize(18).text('Weekly Summaries & Averages');
    doc.moveDown(0.5);

    doc.fillColor('#333333').fontSize(12);
    doc.text(`- Average Daily Calories: ${Math.round(avgCalories)} kcal`);
    doc.text(`- Average Daily Protein: ${Math.round(avgProtein)} g`);
    doc.text(`- Average Daily Hydration: ${Math.round(avgWater)} ml`);
    doc.text(`- Total Meals Logged: ${meals.length}`);
    doc.text(`- Total Water Intake: ${(totalWaterMl / 1000).toFixed(2)} Liters`);
    doc.moveDown(1.5);

    // Section: Macronutrients Table
    doc.fillColor('#2D6A4F').fontSize(18).text('Weekly Macronutrient Totals');
    doc.moveDown(0.5);

    doc.fillColor('#333333').fontSize(12);
    doc.text(`- Total Protein: ${Math.round(totalProtein)} g (${Math.round(totalProtein * 4)} kcal)`);
    doc.text(`- Total Carbs: ${Math.round(totalCarbs)} g (${Math.round(totalCarbs * 4)} kcal)`);
    doc.text(`- Total Fats: ${Math.round(totalFat)} g (${Math.round(totalFat * 9)} kcal)`);
    doc.moveDown(1.5);

    // Section: Anemia & Diabetes Monitoring
    if (user.anemiaMode || user.diabetesMode) {
      doc.fillColor('#2D6A4F').fontSize(18).text('Health Conditions Monitoring');
      doc.moveDown(0.5);
      doc.fillColor('#333333').fontSize(12);
      if (user.anemiaMode) {
        doc.text(`- Anemia Mode: Enabled. Target Iron: ${user.gender === 'FEMALE' ? '18mg' : '8mg'}.`);
        const totalIron = meals.reduce((acc, m) => acc + m.totalIron, 0);
        doc.text(`  Weekly Iron Tracked: ${totalIron.toFixed(1)} mg`);
      }
      if (user.diabetesMode) {
        doc.text(`- Diabetes Mode: Enabled. Low Glycemic Index diet advised.`);
      }
      doc.moveDown(1.5);
    }

    // Section: Daily breakdown
    doc.fillColor('#2D6A4F').fontSize(18).text('Logged Meals Log History');
    doc.moveDown(0.5);

    doc.fillColor('#333333').fontSize(10);
    meals.forEach((meal, index) => {
      if (index < 10) {
        doc.text(`[${new Date(meal.loggedAt).toLocaleDateString()}] ${meal.mealType} - ${Math.round(meal.totalCalories)} kcal (P: ${Math.round(meal.totalProtein)}g, C: ${Math.round(meal.totalCarbs)}g, F: ${Math.round(meal.totalFat)}g)`);
      }
    });

    doc.moveDown(2);
    doc.fillColor('#888888').fontSize(10).text('Thank you for choosing Ghiza (غذاء) - Your Arabic Nutrition Companion.', { align: 'center' });

    doc.end();
  }
}
