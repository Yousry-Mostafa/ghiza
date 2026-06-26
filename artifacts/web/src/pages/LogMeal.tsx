import { useState, useRef } from "react";
import { useLocation } from "wouter";
import {
  useSearchFoods,
  useGetFoodCategories,
  useLogMeal,
  useGetPopularFoods,
  getGetTodayMealsQueryKey,
  getGetDailyTargetsQueryKey,
  getGetIronTodayQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Search, Camera, X, Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const mealTypeOptions = [
  { value: "BREAKFAST", label: "فطار" },
  { value: "LUNCH", label: "غداء" },
  { value: "DINNER", label: "عشاء" },
  { value: "SNACK", label: "سناك" },
  { value: "SUHOOR", label: "سحور" },
  { value: "IFTAR", label: "إفطار" },
];

interface CartItem {
  foodItemId: string;
  nameAr: string;
  portionNameAr: string;
  portionGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export default function LogMeal() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [mealType, setMealType] = useState("LUNCH");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [photoAnalysis, setPhotoAnalysis] = useState<any>(null);
  const [analyzingPhoto, setAnalyzingPhoto] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: foods } = useSearchFoods({ q: query }, { query: { enabled: query.length > 1 } });
  const { data: popular } = useGetPopularFoods();
  const logMealMutation = useLogMeal();

  const displayFoods = (query.length > 1 ? (foods ?? []) : (popular ?? [])) as any[];

  const addToCart = (food: any) => {
    const portion = (food.commonPortions?.[0]) ?? { nameAr: "١٠٠ جرام", grams: 100 };
    const ratio = portion.grams / 100;
    setCart(prev => [...prev, {
      foodItemId: food.id,
      nameAr: food.nameAr,
      portionNameAr: portion.nameAr,
      portionGrams: portion.grams,
      calories: food.caloriesPer100g * ratio,
      protein: food.proteinPer100g * ratio,
      carbs: food.carbsPer100g * ratio,
      fat: food.fatPer100g * ratio,
    }]);
  };

  const removeFromCart = (idx: number) => {
    setCart(prev => prev.filter((_, i) => i !== idx));
  };

  const totalCal = cart.reduce((s, i) => s + i.calories, 0);

  const handleSubmit = () => {
    if (cart.length === 0) { toast({ title: "أضف أكل الأول", variant: "destructive" }); return; }
    logMealMutation.mutate({
      data: {
        mealType,
        items: cart.map(i => ({ foodItemId: i.foodItemId, portionNameAr: i.portionNameAr, portionGrams: i.portionGrams })),
      }
    }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetTodayMealsQueryKey() });
        qc.invalidateQueries({ queryKey: getGetDailyTargetsQueryKey() });
        qc.invalidateQueries({ queryKey: getGetIronTodayQueryKey() });
        toast({ title: "تم تسجيل الوجبة!" });
        setLocation("/dashboard");
      },
      onError: () => toast({ title: "حدث خطأ", variant: "destructive" }),
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAnalyzingPhoto(true);
    setPhotoAnalysis(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(",")[1];
      try {
        const res = await fetch("/api/ai/analyze-photo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64, mimeType: file.type }),
        });
        const data = await res.json();
        setPhotoAnalysis(data);
      } catch {
        toast({ title: "فشل تحليل الصورة", variant: "destructive" });
      } finally {
        setAnalyzingPhoto(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setLocation("/dashboard")}>
          العودة
        </Button>
        <h1 className="text-xl font-bold">سجل وجبة</h1>
      </div>

      <div className="flex gap-2">
        {mealTypeOptions.map(opt => (
          <button key={opt.value} onClick={() => setMealType(opt.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${mealType === opt.value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
            data-testid={`button-meal-type-${opt.value}`}>
            {opt.label}
          </button>
        ))}
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          placeholder="ابحث عن أكل... (كشري، فول، شاورما)"
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="h-12 rounded-xl pr-10 text-lg"
          data-testid="input-food-search"
        />
      </div>

      <Card className="border-dashed border-2 border-muted-foreground/20">
        <CardContent className="p-6">
          <button onClick={() => fileRef.current?.click()} className="flex items-center gap-3 w-full text-right" data-testid="button-upload-photo">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Camera className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-medium">صور أكلك وأنا هحدد السعرات</p>
              <p className="text-sm text-muted-foreground">الذكاء الاصطناعي يحلل الصورة فوراً</p>
            </div>
          </button>
          <input type="file" ref={fileRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
          {analyzingPhoto && (
            <div className="mt-4 p-3 rounded-xl bg-muted/50 text-sm text-center text-muted-foreground animate-pulse">
              جاري تحليل الصورة...
            </div>
          )}
          {photoAnalysis && (
            <div className="mt-4 p-4 rounded-xl bg-green-50 border border-green-200">
              <p className="font-bold text-green-800 mb-2">تم التعرف على: {photoAnalysis.nameAr}</p>
              <div className="grid grid-cols-4 gap-2 text-sm">
                <div className="text-center"><p className="font-bold">{photoAnalysis.calories}</p><p className="text-xs text-muted-foreground">سعرة</p></div>
                <div className="text-center"><p className="font-bold">{photoAnalysis.protein}g</p><p className="text-xs text-muted-foreground">بروتين</p></div>
                <div className="text-center"><p className="font-bold">{photoAnalysis.carbs}g</p><p className="text-xs text-muted-foreground">كارب</p></div>
                <div className="text-center"><p className="font-bold">{photoAnalysis.fat}g</p><p className="text-xs text-muted-foreground">دهون</p></div>
              </div>
              {photoAnalysis.healthNote && <p className="text-xs text-green-700 mt-2">{photoAnalysis.healthNote}</p>}
            </div>
          )}
        </CardContent>
      </Card>

      <div>
        <h2 className="font-bold mb-3">{query.length > 1 ? "نتائج البحث" : "الأكثر شيوعاً"}</h2>
        <div className="space-y-2">
          {displayFoods.slice(0, 10).map((food: any) => (
            <div key={food.id} className="flex items-center justify-between p-4 rounded-xl bg-card border hover:border-primary/30 transition-colors" data-testid={`card-food-${food.id}`}>
              <div className="flex-1 min-w-0">
                <p className="font-medium">{food.nameAr}</p>
                <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                  <span>{food.caloriesPer100g} سعرة/100g</span>
                  <span>بروتين {food.proteinPer100g}g</span>
                  {food.isHalal === "HALAL" && <Badge variant="secondary" className="text-[10px] py-0">حلال</Badge>}
                </div>
              </div>
              <Button size="sm" variant="outline" className="rounded-full mr-2 shrink-0" onClick={() => addToCart(food)} data-testid={`button-add-food-${food.id}`}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          ))}
          {displayFoods.length === 0 && query.length > 1 && (
            <p className="text-center text-muted-foreground py-8">لا توجد نتائج لـ "{query}"</p>
          )}
        </div>
      </div>

      {cart.length > 0 && (
        <Card className="sticky bottom-4 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold">الوجبة ({cart.length} أصناف)</h3>
              <span className="font-bold text-primary">{Math.round(totalCal)} سعرة</span>
            </div>
            <div className="space-y-1 mb-4 max-h-32 overflow-y-auto">
              {cart.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm">
                  <span>{item.nameAr} — {item.portionNameAr}</span>
                  <button onClick={() => removeFromCart(idx)} className="text-muted-foreground hover:text-destructive">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <Button className="w-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground" onClick={handleSubmit} disabled={logMealMutation.isPending} data-testid="button-submit-meal">
              {logMealMutation.isPending ? "جاري الحفظ..." : "سجل الوجبة"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
