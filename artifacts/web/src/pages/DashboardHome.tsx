import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  useGetMe,
  useGetTodayMeals,
  useGetDailyTargets,
  useGetTodayWater,
  useGetIronToday,
  useGetRamadanStatus,
  useLogWater,
  getGetTodayMealsQueryKey,
  getGetTodayWaterQueryKey,
  getGetIronTodayQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Droplets, Plus, Utensils, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

function CalorieRing({ consumed, target }: { consumed: number; target: number }) {
  const pct = Math.min(1, consumed / (target || 1));
  const r = 72;
  const circumference = 2 * Math.PI * r;
  const strokeDashoffset = circumference * (1 - pct);
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="180" height="180" viewBox="0 0 180 180" className="-rotate-90">
        <circle cx="90" cy="90" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="14" />
        <circle
          cx="90" cy="90" r={r} fill="none"
          stroke="hsl(var(--primary))" strokeWidth="14"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center pointer-events-none">
        <span className="text-4xl font-bold text-foreground">{Math.round(consumed)}</span>
        <span className="text-sm text-muted-foreground">من {Math.round(target)}</span>
        <span className="text-xs text-muted-foreground">سعرة حرارية</span>
      </div>
    </div>
  );
}

export default function DashboardHome() {
  const qc = useQueryClient();
  const { data: user } = useGetMe();
  const { data: todayData } = useGetTodayMeals();
  const { data: targets } = useGetDailyTargets();
  const { data: waterData } = useGetTodayWater();
  const { data: ironData } = useGetIronToday();
  const { data: ramadan } = useGetRamadanStatus();
  const logWater = useLogWater();

  const todayArabic = new Date().toLocaleDateString("ar-EG", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "صباح الخير";
    if (h < 17) return "مساء الخير";
    return "مساء النور";
  };

  const consumed = todayData?.totals?.calories ?? 0;
  const targetCal = targets?.calories ?? 2000;
  const waterMl = waterData?.totalMl ?? 0;
  const waterTarget = waterData?.targetMl ?? 2500;
  const proteinConsumed = todayData?.totals?.protein ?? 0;
  const carbsConsumed = todayData?.totals?.carbs ?? 0;
  const fatConsumed = todayData?.totals?.fat ?? 0;

  const handleAddWater = (ml: number) => {
    logWater.mutate({ data: { amountMl: ml } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetTodayWaterQueryKey() });
        qc.invalidateQueries({ queryKey: getGetIronTodayQueryKey() });
      }
    });
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{greeting()} {user?.nameAr ?? ""}! 👋</h1>
          <p className="text-muted-foreground text-sm mt-1">{todayArabic}</p>
        </div>
        <Link href="/dashboard/log-meal">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full gap-2" data-testid="button-log-meal">
            <Plus className="w-4 h-4" />
            سجل وجبة
          </Button>
        </Link>
      </div>

      {user?.ramadanMode && ramadan && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">🌙</span>
                <span className="font-bold text-amber-900">وضع رمضان نشط</span>
              </div>
              {ramadan.fasting ? (
                <p className="text-sm text-amber-700">
                  موعد الإفطار: {ramadan.iftarTime} — متبقي {ramadan.minutesUntilIftar} دقيقة
                </p>
              ) : (
                <p className="text-sm text-amber-700">موعد السحور: {ramadan.suhoorTime}</p>
              )}
            </div>
            <Link href="/dashboard/ramadan">
              <Button variant="outline" size="sm" className="border-amber-300 text-amber-800">تفاصيل</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <h2 className="font-bold text-lg mb-4">السعرات الحرارية</h2>
            <div className="relative flex justify-center">
              <CalorieRing consumed={consumed} target={targetCal} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-xs text-muted-foreground">متناول</p>
                <p className="font-bold text-primary">{Math.round(consumed)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">الهدف</p>
                <p className="font-bold">{Math.round(targetCal)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">متبقي</p>
                <p className="font-bold text-green-600">{Math.max(0, Math.round(targetCal - consumed))}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="font-bold text-lg">المغذيات</h2>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">بروتين</span>
                  <span className="font-medium">{Math.round(proteinConsumed)}g / {targets?.protein ?? 0}g</span>
                </div>
                <Progress value={Math.min(100, (proteinConsumed / (targets?.protein || 1)) * 100)} className="h-2 [&>div]:bg-blue-500" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">كربوهيدرات</span>
                  <span className="font-medium">{Math.round(carbsConsumed)}g / {targets?.carbs ?? 0}g</span>
                </div>
                <Progress value={Math.min(100, (carbsConsumed / (targets?.carbs || 1)) * 100)} className="h-2 [&>div]:bg-amber-500" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">دهون</span>
                  <span className="font-medium">{Math.round(fatConsumed)}g / {targets?.fat ?? 0}g</span>
                </div>
                <Progress value={Math.min(100, (fatConsumed / (targets?.fat || 1)) * 100)} className="h-2 [&>div]:bg-orange-500" />
              </div>
              {user?.anemiaMode && (
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">حديد</span>
                    <span className="font-medium">{ironData ? Math.round(ironData.totalMg * 10) / 10 : 0}mg / {ironData?.targetMg ?? 18}mg</span>
                  </div>
                  <Progress value={ironData?.percentComplete ?? 0} className="h-2 [&>div]:bg-red-500" />
                  {ironData?.teaWarningMessage && (
                    <p className="text-xs text-red-600 mt-1">⚠️ {ironData.teaWarningMessage}</p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Droplets className="w-5 h-5 text-blue-500" />
              المياه
            </h2>
            <span className="text-sm text-muted-foreground">{waterMl}ml / {waterTarget}ml</span>
          </div>
          <Progress value={Math.min(100, (waterMl / waterTarget) * 100)} className="h-3 mb-4 [&>div]:bg-blue-400" />
          <div className="flex gap-2 flex-wrap">
            {[150, 200, 250, 330, 500].map(ml => (
              <Button key={ml} variant="outline" size="sm" className="rounded-full" onClick={() => handleAddWater(ml)} data-testid={`button-add-water-${ml}`}>
                +{ml}ml
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Utensils className="w-5 h-5" />
              آخر الوجبات
            </h2>
            <Link href="/dashboard/log-meal">
              <Button variant="ghost" size="sm">عرض الكل</Button>
            </Link>
          </div>
          {(todayData?.meals ?? []).length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Utensils className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>لم تسجل أي وجبات اليوم بعد</p>
              <Link href="/dashboard/log-meal">
                <Button className="mt-4 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="button-first-meal">سجل أول وجبة</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {(todayData?.meals ?? []).slice(0, 3).map((meal: any) => (
                <div key={meal.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                  <div>
                    <p className="font-medium text-sm">
                      {meal.mealType === "BREAKFAST" ? "فطار" : meal.mealType === "LUNCH" ? "غداء" : meal.mealType === "DINNER" ? "عشاء" : meal.mealType === "SNACK" ? "سناك" : meal.mealType === "SUHOOR" ? "سحور" : "إفطار"}
                    </p>
                    <p className="text-xs text-muted-foreground">{(meal.items ?? []).length} أصناف</p>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-primary">{Math.round(meal.totalCalories)}</p>
                    <p className="text-xs text-muted-foreground">سعرة</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
