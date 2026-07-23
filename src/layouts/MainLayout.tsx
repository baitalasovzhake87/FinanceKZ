import { Button } from "@/components/ui/button";
import { NavLink } from "react-router-dom";
import { supabase } from "../supabase";
import {
  LayoutDashboard,
  Building2,
  Users,
  Wallet,
  Receipt,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";

type MainLayoutProps = {
  children: React.ReactNode;
};

function MainLayout({ children }: MainLayoutProps) {
  const menu = [
    { icon: LayoutDashboard, title: "Главная", link: "/" },
    { icon: Building2, title: "Точки", link: "/points" },
    { icon: Users, title: "Сотрудники", link: "/employees" },
    { icon: Wallet, title: "Счета", link: "/accounts" },
    {
      icon: Receipt,
      title: "Доходы и расходы",
      link: "/transactions",
    },
    { icon: BarChart3, title: "Отчёты", link: "/reports" },
    { icon: Settings, title: "Настройки", link: "/settings" },
  ];

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Ошибка выхода:", error.message);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="flex w-72 flex-col border-r bg-white p-6">
        <h1 className="mb-8 text-3xl font-bold text-emerald-700">
          FinanceKZ
        </h1>

        <nav className="space-y-2">
          {menu.map((item) => (
            <NavLink key={item.title} to={item.link}>
              {({ isActive }) => (
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className="w-full justify-start"
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.title}
                </Button>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t pt-4">
          <Button
            variant="ghost"
            className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={handleLogout}
          >
            <LogOut className="mr-3 h-5 w-5" />
            Выход
          </Button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 bg-slate-50 p-8 text-slate-950">
        {children}
      </main>
    </div>
  );
}

export default MainLayout;