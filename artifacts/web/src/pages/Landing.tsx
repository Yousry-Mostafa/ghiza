import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
      <header className="container mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl">
            غ
          </div>
          <span className="text-2xl font-bold tracking-tight text-primary">غذاء</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/sign-in" className="text-muted-foreground hover:text-foreground transition-colors font-medium">
            تسجيل الدخول
          </Link>
          <Link href="/sign-up">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6">
              حساب جديد
            </Button>
          </Link>
        </div>
      </header>

      <main>
        <section className="container mx-auto px-6 py-20 text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent font-medium mb-8">
            <span>🌙</span>
            <span>استعد لرمضان مع نظام غذائي متكامل</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight">
            تتبع غذاءك بالأكل اللي <span className="text-primary">بتحبه</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-10 leading-relaxed max-w-2xl mx-auto">
            من الكشري للملوخية، غذاء بيفهم أكلك العربي وبيساعدك توصل لأهدافك الصحية من غير ما تحرم نفسك من طعم البيت.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/sign-up">
              <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-8 text-lg h-14">
                ابدأ مجاناً
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full px-8 text-lg h-14">
              اعرف أكتر
            </Button>
          </div>
        </section>

        <section className="bg-white py-24 border-y border-border/50">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">ليه تختار غذاء؟</h2>
              <p className="text-muted-foreground text-lg">مصمم خصيصاً للمطبخ العربي واحتياجاتك</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { title: "قاعدة بيانات عربية", desc: "أكتر من 10,000 أكلة عربية ومحلية مسجلة بدقة", icon: "🍲" },
                { title: "المساعد الذكي", desc: "صوّر أكلك أو اسأل المساعد عن سعرات الوجبة وهيرد عليك فوراً", icon: "🤖" },
                { title: "وضع رمضان", desc: "تتبع مواعيد الإفطار والسحور ونظم وجباتك في الشهر الكريم", icon: "🌙" },
                { title: "متابعة السكري", desc: "سجل قراءات السكر وتتبع تأثير الأكل على صحتك", icon: "🩸" },
                { title: "متابعة الأنيميا", desc: "نبهك لتفاعلات الحديد مع الشاي والقهوة للحفاظ على صحتك", icon: "🫀" },
                { title: "تحديات صحية", desc: "شارك في تحديات مع ناس زيك وشجعوا بعض على الاستمرار", icon: "🏆" }
              ].map((feature, i) => (
                <div key={i} className="p-8 rounded-3xl bg-background border border-border/50 hover:border-primary/20 transition-colors">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl mb-6">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="container mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">باقات تناسب الجميع</h2>
            <p className="text-muted-foreground text-lg">اختر الخطة اللي تناسب أهدافك</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="p-8 rounded-3xl border border-border/50 bg-white">
              <h3 className="text-2xl font-bold mb-2">مجاني</h3>
              <div className="text-4xl font-bold mb-6">$0<span className="text-lg text-muted-foreground font-normal">/شهر</span></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3"><span className="text-primary">✓</span> تتبع السعرات الأساسي</li>
                <li className="flex items-center gap-3"><span className="text-primary">✓</span> قاعدة الأكل العربي</li>
                <li className="flex items-center gap-3 text-muted-foreground"><span className="text-muted-foreground/30">✕</span> وضع رمضان</li>
              </ul>
              <Button variant="outline" className="w-full rounded-full">ابدأ مجاناً</Button>
            </div>

            <div className="p-8 rounded-3xl border-2 border-primary bg-primary/5 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-bold">
                الأكثر شعبية
              </div>
              <h3 className="text-2xl font-bold mb-2">صحي</h3>
              <div className="text-4xl font-bold mb-6">$6<span className="text-lg text-muted-foreground font-normal">/شهر</span></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3"><span className="text-primary">✓</span> كل الميزات المجانية</li>
                <li className="flex items-center gap-3"><span className="text-primary">✓</span> الأوضاع الصحية (السكري/الأنيميا)</li>
                <li className="flex items-center gap-3"><span className="text-primary">✓</span> وضع رمضان</li>
                <li className="flex items-center gap-3"><span className="text-primary">✓</span> إحصائيات متقدمة</li>
              </ul>
              <Button className="w-full rounded-full bg-primary hover:bg-primary/90">اشترك الآن</Button>
            </div>

            <div className="p-8 rounded-3xl border border-border/50 bg-white">
              <h3 className="text-2xl font-bold mb-2">بريميوم</h3>
              <div className="text-4xl font-bold mb-6">$12<span className="text-lg text-muted-foreground font-normal">/شهر</span></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3"><span className="text-primary">✓</span> كل ميزات صحي</li>
                <li className="flex items-center gap-3"><span className="text-primary">✓</span> دردشة لامحدودة مع الذكاء الاصطناعي</li>
                <li className="flex items-center gap-3"><span className="text-primary">✓</span> تحليل الوجبات بالصور</li>
                <li className="flex items-center gap-3"><span className="text-primary">✓</span> تقارير للطبيب</li>
              </ul>
              <Button variant="outline" className="w-full rounded-full">اشترك الآن</Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-border py-12 mt-12">
        <div className="container mx-auto px-6 text-center text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">غ</div>
            <span className="text-xl font-bold text-primary">غذاء</span>
          </div>
          <p>© 2025 غذاء. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  );
}
