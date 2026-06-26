import { useState } from "react";
import { useLocation } from "wouter";
import { useOnboardUser } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";

export default function Onboard() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);
  const onboardMutation = useOnboardUser();

  const [formData, setFormData] = useState({
    nameAr: "",
    gender: "",
    birthDate: "",
    heightCm: "",
    weightKg: "",
    goalType: "",
    activityLevel: "",
    country: "",
    diabetesMode: false,
    anemiaMode: false,
    ramadanMode: false,
  });

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = () => {
    onboardMutation.mutate(
      {
        data: {
          nameAr: formData.nameAr,
          gender: formData.gender,
          birthDate: formData.birthDate,
          heightCm: Number(formData.heightCm),
          weightKg: Number(formData.weightKg),
          goalType: formData.goalType,
          activityLevel: formData.activityLevel,
          country: formData.country,
          dialect: "MSA",
          diabetesMode: formData.diabetesMode,
          anemiaMode: formData.anemiaMode,
          ramadanMode: formData.ramadanMode,
        },
      },
      {
        onSuccess: () => {
          setLocation("/dashboard");
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-xl mb-8 flex justify-between items-center">
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-2 w-16 rounded-full transition-colors ${
                s <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
        <span className="text-muted-foreground font-medium text-sm">
          الخطوة {step} من 4
        </span>
      </div>

      <Card className="w-full max-w-xl rounded-3xl shadow-lg border-0">
        <CardContent className="p-8 md:p-12">
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <div>
                <h2 className="text-3xl font-bold mb-2">أهلاً بيك في غذاء 👋</h2>
                <p className="text-muted-foreground">خلينا نتعرف عليك الأول عشان نقدم لك أفضل تجربة</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>اسمك إيه؟ (بالعربي)</Label>
                  <Input 
                    placeholder="مثال: أحمد" 
                    value={formData.nameAr}
                    onChange={(e) => setFormData({...formData, nameAr: e.target.value})}
                    className="h-12 rounded-xl text-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label>النوع</Label>
                  <Select value={formData.gender} onValueChange={(val) => setFormData({...formData, gender: val})}>
                    <SelectTrigger className="h-12 rounded-xl text-lg">
                      <SelectValue placeholder="اختر النوع" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MALE">ذكر</SelectItem>
                      <SelectItem value="FEMALE">أنثى</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>تاريخ الميلاد</Label>
                  <Input 
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
                    className="h-12 rounded-xl text-lg text-right"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <div>
                <h2 className="text-3xl font-bold mb-2">بياناتك الجسمانية ⚖️</h2>
                <p className="text-muted-foreground">عشان نقدر نحسب لك السعرات المطلوبة بدقة</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>الطول (سم)</Label>
                  <Input 
                    type="number" 
                    placeholder="170" 
                    value={formData.heightCm}
                    onChange={(e) => setFormData({...formData, heightCm: e.target.value})}
                    className="h-12 rounded-xl text-lg text-left"
                  />
                </div>
                <div className="space-y-2">
                  <Label>الوزن (كجم)</Label>
                  <Input 
                    type="number" 
                    placeholder="70" 
                    value={formData.weightKg}
                    onChange={(e) => setFormData({...formData, weightKg: e.target.value})}
                    className="h-12 rounded-xl text-lg text-left"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>هدفك إيه؟</Label>
                <Select value={formData.goalType} onValueChange={(val) => setFormData({...formData, goalType: val})}>
                  <SelectTrigger className="h-12 rounded-xl text-lg">
                    <SelectValue placeholder="اختر الهدف" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOSE_WEIGHT">فقدان الوزن</SelectItem>
                    <SelectItem value="MAINTAIN">الحفاظ على الوزن</SelectItem>
                    <SelectItem value="GAIN_MUSCLE">بناء العضلات</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <div>
                <h2 className="text-3xl font-bold mb-2">النشاط والبلد 🌍</h2>
                <p className="text-muted-foreground">مستوى نشاطك بيفرق في حساب السعرات</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>مستوى النشاط اليومي</Label>
                  <Select value={formData.activityLevel} onValueChange={(val) => setFormData({...formData, activityLevel: val})}>
                    <SelectTrigger className="h-12 rounded-xl text-lg">
                      <SelectValue placeholder="اختر مستوى النشاط" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SEDENTARY">قليل النشاط (مكتب)</SelectItem>
                      <SelectItem value="LIGHTLY_ACTIVE">نشاط خفيف (1-3 أيام في الأسبوع)</SelectItem>
                      <SelectItem value="MODERATELY_ACTIVE">نشاط متوسط (3-5 أيام في الأسبوع)</SelectItem>
                      <SelectItem value="VERY_ACTIVE">نشاط عالي (6-7 أيام في الأسبوع)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>البلد</Label>
                  <Select value={formData.country} onValueChange={(val) => setFormData({...formData, country: val})}>
                    <SelectTrigger className="h-12 rounded-xl text-lg">
                      <SelectValue placeholder="اختر بلدك" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EGYPT">مصر</SelectItem>
                      <SelectItem value="KSA">السعودية</SelectItem>
                      <SelectItem value="UAE">الإمارات</SelectItem>
                      <SelectItem value="JORDAN">الأردن</SelectItem>
                      <SelectItem value="MOROCCO">المغرب</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <div>
                <h2 className="text-3xl font-bold mb-2">الأوضاع الصحية 🩺</h2>
                <p className="text-muted-foreground">خصّص تجربتك عشان تناسب احتياجاتك الخاصة</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-2xl border bg-card">
                  <div>
                    <Label className="text-lg font-bold">وضع السكري</Label>
                    <p className="text-sm text-muted-foreground">متابعة قراءات السكر وتأثير الأكل</p>
                  </div>
                  <Switch 
                    checked={formData.diabetesMode} 
                    onCheckedChange={(c) => setFormData({...formData, diabetesMode: c})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl border bg-card">
                  <div>
                    <Label className="text-lg font-bold">وضع الأنيميا</Label>
                    <p className="text-sm text-muted-foreground">متابعة الحديد وتنبيهات الشاي/القهوة</p>
                  </div>
                  <Switch 
                    checked={formData.anemiaMode} 
                    onCheckedChange={(c) => setFormData({...formData, anemiaMode: c})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl border bg-accent/10 border-accent/20">
                  <div>
                    <Label className="text-lg font-bold text-accent-foreground">وضع رمضان 🌙</Label>
                    <p className="text-sm text-accent">مواقيت الإفطار والسحور ونصائح الصيام</p>
                  </div>
                  <Switch 
                    checked={formData.ramadanMode} 
                    onCheckedChange={(c) => setFormData({...formData, ramadanMode: c})}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-10 pt-6 border-t">
            {step > 1 ? (
              <Button variant="ghost" onClick={handleBack} className="rounded-full px-6">
                رجوع
              </Button>
            ) : (
              <div />
            )}
            
            {step < 4 ? (
              <Button 
                onClick={handleNext} 
                className="rounded-full px-8 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                التالي
              </Button>
            ) : (
              <Button 
                onClick={handleSubmit} 
                disabled={onboardMutation.isPending}
                className="rounded-full px-8 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {onboardMutation.isPending ? "جاري الحفظ..." : "ابدأ رحلتك"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
