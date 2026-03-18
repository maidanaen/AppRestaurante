"use client";

import { motion } from "framer-motion";
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  Users, 
  Settings, 
  LogOut, 
  Bell,
  Search,
  ChevronRight,
  CreditCard
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
  { icon: UtensilsCrossed, label: "Restaurantes", href: "/admin/restaurants" },
  { icon: CreditCard, label: "Suscripciones", href: "/admin/subscriptions" },
  { icon: Users, label: "Personal", href: "/admin/staff" },
  { icon: Settings, label: "Ajustes", href: "/admin/settings" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-white to-[#00C9A7]/5 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col shadow-xl">
        <div className="p-8 flex items-center gap-3">
          {/* Logo */}
          <div className="w-12 h-12 rounded-[22px] bg-gradient-to-br from-[#00C9A7] to-[#0066FF] flex items-center justify-center shadow-lg shadow-[#00C9A7]/25">
            <UtensilsCrossed className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col">
             <span className="font-bold text-lg text-[#002D58]">OrderBy</span>
             <span className="text-[10px] font-bold uppercase text-[#00C9A7] tracking-widest">Super Admin</span>
          </div>
        </div>

        <nav className="flex-1 px-4 mt-4">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                    pathname === item.href 
                      ? "bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white shadow-lg shadow-[#00C9A7]/25" 
                      : "text-slate-500 hover:bg-slate-100 hover:text-[#002D58]"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-semibold text-sm">{item.label}</span>
                  {pathname === item.href && (
                    <ChevronRight className="w-4 h-4 ml-auto" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4">
          <button className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-500 hover:bg-red-50 transition-all font-semibold text-sm">
            <LogOut className="w-5 h-5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-6">
        <header className="h-20 bg-white rounded-2xl mb-6 flex items-center justify-between px-8 border border-slate-200 shadow-sm">
          {/* Search */}
          <div className="flex items-center gap-3 bg-slate-50 px-5 py-3 rounded-xl w-full max-w-lg border border-slate-200 focus-within:border-[#00C9A7] focus-within:ring-2 focus-within:ring-[#00C9A7]/20 transition-all">
            <Search className="w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Buscar restaurantes, suscripciones, clientes..." 
              className="bg-transparent border-none outline-none text-sm w-full placeholder:text-slate-400 font-medium"
            />
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <button className="relative w-11 h-11 bg-slate-50 rounded-xl flex items-center justify-center hover:bg-slate-100 transition-colors">
               <Bell className="w-5 h-5 text-slate-600" />
               <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-[#EF4444] rounded-full border-2 border-white" />
            </button>
            
            {/* User */}
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <div className="text-right">
                <p className="text-sm font-bold text-[#002D58]">Maidana Enzo</p>
                <p className="text-[11px] text-[#00C9A7] font-bold uppercase tracking-wider">Súper Admin</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#00C9A7] to-[#0066FF] p-[2px]">
                <div className="w-full h-full rounded-[10px] bg-white flex items-center justify-center font-bold text-[#002D58]">
                  EM
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 bg-white rounded-3xl p-8 overflow-auto shadow-sm border border-slate-200">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={pathname}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
