"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
  BarChart3, 
  Users2, 
  ClipboardList, 
  LogOut, 
  Store,
  ChefHat,
  Utensils,
  Package,
  Settings,
  Bell,
  Search,
  TrendingUp,
  Loader2
} from "lucide-react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { getTenant, type Tenant } from "@/services/admin.service";

export default function BranchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const params = useParams();
  const restaurantId = params?.id as string;
  
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTenant() {
      if (!restaurantId) return;
      
      try {
        const data = await getTenant(restaurantId);
        setTenant(data);
      } catch (err) {
        console.error("Error fetching tenant:", err);
      } finally {
        setLoading(false);
      }
    }
    
    fetchTenant();
  }, [restaurantId]);

  const menuItems = [
    { icon: BarChart3, label: "Dashboard", href: `/branch/${restaurantId}/dashboard` },
    { icon: Utensils, label: "Menú", href: `/branch/${restaurantId}/menu` },
    { icon: ClipboardList, label: "Pedidos", href: `/branch/${restaurantId}/orders` },
    { icon: ChefHat, label: "Cocina (KDS)", href: `/branch/${restaurantId}/kitchen` },
    { icon: Users2, label: "Staff", href: `/branch/${restaurantId}/staff` },
    { icon: Package, label: "Inventario", href: `/branch/${restaurantId}/inventory` },
    { icon: Settings, label: "Ajustes", href: `/branch/${restaurantId}/settings` },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-[#00C9A7]" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-[#002D58] font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 bg-white border-r border-slate-200 flex flex-col shadow-xl relative z-20">
        {/* Logo Section */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-[18px] bg-gradient-to-br from-[#00C9A7] to-[#0066FF] flex items-center justify-center shadow-lg shadow-[#00C9A7]/20 shrink-0">
            <Store className="w-5 h-5 text-white" />
          </div>
          <div className="hidden lg:block overflow-hidden">
            <p className="font-bold text-sm text-[#002D58] truncate">{tenant?.name || "Cargando..."}</p>
            <p className="text-[10px] text-[#00C9A7] uppercase tracking-wider font-bold">Plan Pro</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 mt-4">
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative",
                    pathname === item.href 
                      ? "bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white shadow-lg shadow-[#00C9A7]/25" 
                      : "text-slate-500 hover:bg-slate-100 hover:text-[#002D58]"
                  )}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  <span className="font-semibold text-sm hidden lg:block">{item.label}</span>
                  {pathname === item.href && (
                    <motion.div 
                        layoutId="branch-pill"
                        className="absolute right-2"
                    >
                      <TrendingUp className="w-3 h-3" />
                    </motion.div>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-100">
          <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors font-semibold text-sm">
            <LogOut className="w-5 h-5" />
            <span className="hidden lg:block">Salir</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto flex flex-col">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
            {/* Restaurant Info */}
            <div className="flex items-center gap-4">
                <div className="w-1 h-10 bg-gradient-to-b from-[#00C9A7] to-[#0066FF] rounded-full" />
                <div>
                    <h2 className="text-xl font-bold text-[#002D58]">{tenant?.name || "Cargando..."}</h2>
                    <p className="text-xs text-slate-500 font-medium">/{tenant?.subdomain || ""}</p>
                </div>
                <span className="ml-4 px-3 py-1 bg-[#10B981]/10 text-[#10B981] text-xs font-bold rounded-full flex items-center gap-1">
                    <span className="w-2 h-2 bg-[#10B981] rounded-full animate-pulse" /> {tenant?.isActive ? "Abierto" : "Cerrado"}
                </span>
            </div>
            
            {/* Search & Actions */}
            <div className="flex items-center gap-4">
                {/* Search */}
                <div className="flex items-center gap-3 bg-slate-100 px-4 py-2.5 rounded-xl w-80 border border-transparent focus-within:border-[#00C9A7] focus-within:ring-2 focus-within:ring-[#00C9A7]/20 transition-all">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Buscar pedidos, productos, clientes..." 
                        className="bg-transparent border-none outline-none text-sm w-full placeholder:text-slate-400 font-medium"
                    />
                </div>

                {/* Notifications */}
                <button className="relative w-11 h-11 bg-slate-100 rounded-xl flex items-center justify-center hover:bg-slate-200 transition-colors">
                   <Bell className="w-5 h-5 text-slate-600" />
                   <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-[#EF4444] rounded-full border-2 border-white" />
                </button>
                
                {/* User */}
                <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-[#002D58]">Maidana Enzo</p>
                        <p className="text-[11px] text-[#00C9A7] font-bold uppercase tracking-wider">Admin</p>
                    </div>
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#00C9A7] to-[#0066FF] p-[2px]">
                        <div className="w-full h-full rounded-[10px] bg-white flex items-center justify-center font-bold text-[#002D58]">
                        EM
                        </div>
                    </div>
                </div>
            </div>
        </header>

        {/* Page Content */}
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
