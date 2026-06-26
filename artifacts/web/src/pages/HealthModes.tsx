import { useState } from "react";
import {
  useGetIronToday,
  useGetBloodSugarHistory,
  useLogBloodSugar,
  useGetSupplements,
  getGetBloodSugarHistoryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

export default function HealthModes() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"diabetes" | "anemia" | "supplements">("anemia");

  const { data: ironData } = useGetIronToday();
  const { data: bloodSugarHistory } = useGetBloodSugarHistory();
  const { data: supplements } = useGetSupplements();
  const logBloodSugar = useLogBloodSugar();

  const [bsValue, setBsValue] = useState("");
  const [bsTime, setBsTime] = useState("FASTING");

  const chartData = (bloodSugarHistory ?? []).slice().reverse().map((log: any) => ({
    time: new Date(log.loggedAt).toLocaleDateString("ar-EG", { month: "short", day: "numeric" }),
    value: log.valueMmol,
    status: log.valueMmol > 7.8 ? "عالي" : log.valueMmol < 3.9 ? "منخفض" : "طبيعي",
  }));

  const handleLogBS = () => {
    if (!bsValue) return;
    logBloodSugar.mutate({ data: { valueMmol: parseFloat(bsValue), measureTime: bsTime } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetBloodSugarHistoryQueryKey() });
        toast({ title: "تم تسجيل قراءة السكر" });
        setBsValue("");
      },
    });
  };

  const tabs = [
    { id: "anemia" as const, label: "الأنيميا" },
    { id: "diabetes" as const, label: "السكري" },
    { id: "supplements" as const, label: "المكملات" },
  ];

  return (
    <div className="space-y-6" dir="rtl">
      <h1 className="text-2xl font-bold">الأوضاع الصحية</h1>

      <div className="flex gap-2 p-1 bg-muted rounded-2xl w-fit">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-2 rounded-xl text-sm font-medium transition-colors ${activeTab === tab.id ? "bg-white shadow text-foreground" : "text-muted-foreground"}`}
            data-testid={`button-tab-${tab.id}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "anemia" && (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <h2 className="font-bold text-lg mb-4">الحديد اليوم</h2>
              <div className="flex items-end gap-3 mb-3">
                <span className="text-4xl font-bold text-red-600">{ironData ? Math.round(ironData.totalMg * 10) / 10 : 0}</span>
                <span className="text-muted-foreground mb-1">mg / {ironData?.targetMg ?? 18}mg</span>
              </div>
              <Progress value={ironData?.percentComplete ?? 0} className="h-4 [&>div]:bg-red-500" />
              <p className="text-sm text-muted-foreground mt-2">{Math.round(ironData?.percentComplete ?? 0)}% من الهدف اليومي</p>
              {ironData?.teaWarningMessage && (
                <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <p className="text-sm text-amber-800 font-medium">⚠️ تنبيه الشاي</p>
                  <p className="text-sm text-amber-700 mt-1">{ironData.teaWarningMessage}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-3">
              <h2 className="font-bold text-lg">نصائح لتحسين امتصاص الحديد</h2>
              {[
                "تناول الحديد مع فيتامين C (برتقال، ليمون)",
                "تجنب الشاي والقهوة قبل وبعد وجبة الحديد بساعتين",
                "أكل الكبدة والبقوليات مصادر ممتازة للحديد",
                "اللحم الأحمر يساعد في امتصاص حديد النبات",
              ].map((tip, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-xl bg-muted/30">
                  <span className="text-red-500 font-bold shrink-0">{i + 1}.</span>
                  <p className="text-sm">{tip}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "diabetes" && (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <h2 className="font-bold text-lg mb-4">سجل قراءة السكر</h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <Label>القراءة (mmol/L)</Label>
                  <Input type="number" step="0.1" placeholder="5.5" value={bsValue} onChange={e => setBsValue(e.target.value)} className="h-12 rounded-xl" data-testid="input-blood-sugar" />
                </div>
                <div className="space-y-2">
                  <Label>وقت القياس</Label>
                  <Select value={bsTime} onValueChange={setBsTime}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FASTING">صائم</SelectItem>
                      <SelectItem value="BEFORE_MEAL">قبل الأكل</SelectItem>
                      <SelectItem value="AFTER_MEAL">بعد الأكل</SelectItem>
                      <SelectItem value="BEDTIME">قبل النوم</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={handleLogBS} disabled={logBloodSugar.isPending} className="w-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="button-log-blood-sugar">
                {logBloodSugar.isPending ? "جاري الحفظ..." : "سجل القراءة"}
              </Button>
            </CardContent>
          </Card>

          {chartData.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <h2 className="font-bold text-lg mb-4">تاريخ قراءات السكر</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                    <YAxis domain={[3, 12]} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v: any) => [`${v} mmol/L`, "السكر"]} />
                    <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
                <div className="flex gap-4 mt-3 text-xs">
                  <span className="text-green-600">طبيعي: 3.9–7.8</span>
                  <span className="text-red-600">عالي: +7.8</span>
                  <span className="text-amber-600">منخفض: -3.9</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === "supplements" && (
        <div className="space-y-4">
          <p className="text-muted-foreground text-sm">معلومات عن التفاعلات بين المكملات الغذائية والأكل</p>
          {(supplements ?? []).length === 0 ? (
            <Card><CardContent className="p-8 text-center text-muted-foreground">لا توجد مكملات مسجلة بعد</CardContent></Card>
          ) : (
            (supplements ?? []).map((s: any) => (
              <Card key={s.id}>
                <CardContent className="p-5">
                  <h3 className="font-bold mb-3">{s.nameAr} {s.nameEn ? `(${s.nameEn})` : ""}</h3>
                  {(s.interactions ?? []).map((interaction: any, i: number) => (
                    <div key={i} className={`flex items-start gap-3 p-3 rounded-xl mb-2 ${interaction.severity === "HIGH" ? "bg-red-50 border border-red-200" : interaction.severity === "MEDIUM" ? "bg-amber-50 border border-amber-200" : "bg-muted/30"}`}>
                      <span className="mt-0.5">⚠️</span>
                      <div>
                        <p className="text-sm font-medium">{interaction.foodOrDrink}</p>
                        <p className="text-xs text-muted-foreground">{interaction.effect}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
