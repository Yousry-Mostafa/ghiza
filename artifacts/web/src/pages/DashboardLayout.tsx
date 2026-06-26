import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useGetMe } from "@workspace/api-client-react";
import { Home, Utensils, Droplets, HeartPulse, Moon, Trophy, UserRound, PieChart, Settings, LogOut } from "lucide-react";
import { useClerk } from "@clerk/react";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [location] = useLocation();
  const { data: user } = useGetMe();
  const { signOut } = useClerk();

  const navItems = [
    { href: "/dashboard", label: "الرئيسية", icon: Home },
    { href: "/dashboard/log-meal", label: "وجباتي", icon: Utensils },
    { href: "/dashboard/health", label: "صحتي", icon: HeartPulse },
    { href: "/dashboard/ramadan", label: "رمضان", icon: Moon, show: user?.ramadanMode },
    { href: "/dashboard/challenges", label: "التحديات", icon: Trophy },
    { href: "/dashboard/reports", label: "التقارير", icon: PieChart },
  ];

  return (
    <div className="min-h-screen bg-background flex" dir="rtl">
      {/* Sidebar */}
      <aside className="w-72 bg-card border-l hidden md:flex flex-col sticky top-0 h-screen">
        <div className="p-6 border-b flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl">
            غ
          </div>
          <span className="text-2xl font-bold text-primary">غذاء</span>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.filter(item => item.show !== false).map((item) => {
            const isActive = location === item.href || (item.href !== "/dashboard" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl cursor-pointer transition-colors ${
                  isActive ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                }`}>
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t space-y-2">
          <button onClick={() => signOut()} className="flex items-center gap-3 px-4 py-3 rounded-2xl w-full text-right text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors cursor-pointer">
            <LogOut className="w-5 h-5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
        <header className="h-16 md:hidden flex items-center justify-between px-4 border-b bg-card">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">غ</div>
             <span className="font-bold text-primary">غذاء</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-5xl mx-auto w-full">
            {children}
          </div>
        </div>

        {/* Mobile Nav */}
        <nav className="md:hidden border-t bg-card flex justify-around p-2 pb-safe">
          {navItems.filter(item => item.show !== false).slice(0, 5).map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div className={`flex flex-col items-center p-2 rounded-xl ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}>
                  <item.icon className="w-6 h-6 mb-1" />
                  <span className="text-[10px]">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </main>
    </div>
  );
}
