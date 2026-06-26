import { useGetWeeklyReport, useGetDailyTargets } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const dayLabels: Record<string, string> = {
  Sun: "أحد", Mon: "اثنين", Tue: "ثلاثاء", Wed: "أربعاء",
  Thu: "خميس", Fri: "جمعة", Sat: "سبت"
};

function getDayLabel(dateStr: string) {
  const d = new Date(dateStr);
  const en = d.toLocaleDateString("en-US", { weekday: "short" });
  return dayLabels[en] ?? en;
}

export default function Reports() {
  const { data: report, isLoading } = useGetWeeklyReport();
  const { data: targets } = useGetDailyTargets();

  if (isLoading) {
    return <div className="text-center py-16 text-muted-foreground" dir="rtl">جاري تحميل التقرير...</div>;
  }

  const days = (report?.days ?? []).map((d: any) => ({
    ...d,
    label: getDayLabel(d.date),
    targetLine: targets?.calories ?? 2000,
  }));

  const avgCalories = report?.averages?.calories ?? 0;
  const targetCal = targets?.calories ?? 2000;
  const caloriesDiff = avgCalories - targetCal;

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold">التقرير الأسبوعي</h1>
        <p className="text-muted-foreground mt-1">ملخص أداءك الغذائي في آخر 7 أيام</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "متوسط السعرات", value: Math.round(avgCalories), unit: "سعرة", icon: "🔥" },
          { label: "متوسط البروتين", value: Math.round(report?.averages?.protein ?? 0), unit: "جرام", icon: "💪" },
          { label: "متوسط الكارب", value: Math.round(report?.averages?.carbs ?? 0), unit: "جرام", icon: "🌾" },
          { label: "متوسط الدهون", value: Math.round(report?.averages?.fat ?? 0), unit: "جرام", icon: "🥑" },
        ].map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-5 text-center">
              <span className="text-2xl">{stat.icon}</span>
              <p className="text-2xl font-bold mt-2">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.unit}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-muted-foreground">مقارنة بالهدف اليومي</span>
            <div className="flex items-center gap-1 text-sm font-medium">
              {caloriesDiff > 50 ? (
                <><TrendingUp className="w-4 h-4 text-red-500" /><span className="text-red-500">+{Math.round(caloriesDiff)} زيادة</span></>
              ) : caloriesDiff < -50 ? (
                <><TrendingDown className="w-4 h-4 text-amber-500" /><span className="text-amber-500">{Math.round(caloriesDiff)} نقص</span></>
              ) : (
                <><Minus className="w-4 h-4 text-green-500" /><span className="text-green-500">في الهدف</span></>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h2 className="font-bold mb-4">السعرات اليومية</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={days} margin={{ right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fontFamily: "Cairo" }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: any) => [`${Math.round(v)} سعرة`, ""]} labelFormatter={(l) => l} />
              <Bar dataKey="calories" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="السعرات" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h2 className="font-bold mb-4">البروتين والكارب والدهون</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={days} margin={{ right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fontFamily: "Cairo" }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="protein" stroke="#3b82f6" strokeWidth={2} name="بروتين" dot={false} />
              <Line type="monotone" dataKey="carbs" stroke="#f59e0b" strokeWidth={2} name="كارب" dot={false} />
              <Line type="monotone" dataKey="fat" stroke="#f97316" strokeWidth={2} name="دهون" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {(report?.mostDeficient ?? []).length > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-5">
            <h2 className="font-bold text-amber-900 mb-2">نقص في هذا الأسبوع</h2>
            <div className="flex gap-2 flex-wrap">
              {(report?.mostDeficient ?? []).map((item: string, i: number) => (
                <span key={i} className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm">{item}</span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
