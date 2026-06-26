import { useState, useEffect } from "react";
import { useGetRamadanStatus, useGetSuhoorFoods } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function RamadanHub() {
  const { data: ramadan } = useGetRamadanStatus();
  const { data: suhoorFoods } = useGetSuhoorFoods();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const minutesLeft = ramadan?.minutesUntilIftar ?? 0;
  const hours = Math.floor(minutesLeft / 60);
  const mins = minutesLeft % 60;
  const secs = now.getSeconds();

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center gap-3">
        <span className="text-3xl">🌙</span>
        <div>
          <h1 className="text-2xl font-bold">رمضان كريم</h1>
          <p className="text-muted-foreground text-sm">وأنت أكرم</p>
        </div>
      </div>

      {ramadan?.blessing && (
        <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
          <CardContent className="p-6 text-center">
            <p className="text-amber-900 font-medium leading-relaxed text-lg">{ramadan.blessing}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-6">
          {ramadan?.fasting ? (
            <div className="text-center">
              <p className="text-muted-foreground mb-2">الوقت المتبقي حتى الإفطار</p>
              <div className="text-6xl font-bold text-primary tabular-nums" dir="ltr">
                {String(hours).padStart(2, "0")}:{String(mins).padStart(2, "0")}:{String(60 - secs === 60 ? 0 : 60 - secs).padStart(2, "0")}
              </div>
              <p className="text-muted-foreground mt-2">موعد الإفطار: {ramadan.iftarTime}</p>
              <Progress value={ramadan.progressPercent} className="mt-4 h-3 [&>div]:bg-amber-500" />
              <p className="text-sm text-muted-foreground mt-2">{ramadan.progressPercent}% من يوم الصيام</p>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-2xl font-bold text-green-700">الإفطار الآن 🌟</p>
              <p className="text-muted-foreground mt-2">موعد السحور: {ramadan?.suhoorTime}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h2 className="font-bold text-lg mb-4">خطة الإفطار المثالية</h2>
          <div className="space-y-3">
            {(ramadan?.iftarPlan ?? []).map((step: any) => (
              <div key={step.step} className="flex gap-4 items-start">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">
                  {step.step}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{step.nameAr}</p>
                  <p className="text-sm text-muted-foreground">{step.descAr}</p>
                </div>
                {step.caloriesApprox > 0 && (
                  <span className="text-sm text-muted-foreground shrink-0">~{step.caloriesApprox} سعرة</span>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="font-bold text-lg mb-4">أفضل أكل السحور</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(suhoorFoods ?? []).slice(0, 8).map((food: any) => (
            <Card key={food.id} className="hover:border-primary/30 transition-colors">
              <CardContent className="p-4 text-center">
                <p className="font-medium text-sm">{food.nameAr}</p>
                <p className="text-primary font-bold mt-1">{Math.round(food.caloriesPer100g)}</p>
                <p className="text-xs text-muted-foreground">سعرة/100g</p>
                {food.reasonAr && <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{food.reasonAr}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
