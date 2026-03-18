"use client";

import { motion } from "framer-motion";
import { Users, DollarSign, ArrowUpRight, ShoppingCart, UtensilsCrossed, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { getDashboardStats, getTenants, type DashboardStats, type Tenant } from "@/services/admin.service";
import { CreateRestaurantModal } from "../components/CreateRestaurantModal";

const stats = [
  { label: "Ingresos Mensuales", value: "$125,400", icon: DollarSign, color: "text-[#10B981]", bg: "bg-[#10B981]/10", change: "+12%" },
  { label: "Restaurantes Activos", value: "48", icon: UtensilsCrossed, color: "text-[#0066FF]", bg: "bg-[#0066FF]/10", change: "+5%" },
  { label: "Usuarios Totales", value: "1,240", icon: Users, color: "text-[#00C9A7]", bg: "bg-[#00C9A7]/10", change: "+8%" },
  { label: "Tickets Promedio", value: "$85.20", icon: ShoppingCart, color: "text-[#F59E0B]", bg: "bg-[#F59E0B]/10", change: "+3%" },
];

function SkeletonCard() {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-xl bg-slate-200" />
        <div className="w-12 h-4 bg-slate-200 rounded" />
      </div>
      <div className="h-3 w-24 bg-slate-200 rounded mb-2" />
      <div className="h-7 w-20 bg-slate-200 rounded" />
    </div>
  );
}

function SkeletonRestaurant() {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-slate-200" />
        <div>
          <div className="h-4 w-32 bg-slate-200 rounded mb-1" />
          <div className="h-3 w-24 bg-slate-200 rounded" />
        </div>
      </div>
      <div className="text-right">
        <div className="h-5 w-16 bg-slate-200 rounded-full" />
        <div className="h-3 w-12 bg-slate-200 rounded mt-1" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [statsData, setStatsData] = useState<DashboardStats | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        
        const [statsResponse, tenantsResponse] = await Promise.all([
          getDashboardStats(),
          getTenants()
        ]);
        
        setStatsData(statsResponse);
        setTenants(tenantsResponse);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Error al cargar los datos. Por favor, intenta de nuevo.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getAverageTicket = () => {
    if (!statsData || statsData.totalOrders === 0) return "$0";
    return formatCurrency(statsData.totalRevenue / statsData.totalOrders);
  };

  const displayStats = loading ? stats : [
    { label: "Ingresos Mensuales", value: statsData ? formatCurrency(statsData.totalRevenue) : "$0", icon: DollarSign, color: "text-[#10B981]", bg: "bg-[#10B981]/10", change: "+12%" },
    { label: "Restaurantes Activos", value: statsData ? String(statsData.activeRestaurants) : "0", icon: UtensilsCrossed, color: "text-[#0066FF]", bg: "bg-[#0066FF]/10", change: "+5%" },
    { label: "Usuarios Totales", value: statsData ? String(statsData.totalUsers) : "0", icon: Users, color: "text-[#00C9A7]", bg: "bg-[#00C9A7]/10", change: "+8%" },
    { label: "Tickets Promedio", value: getAverageTicket(), icon: ShoppingCart, color: "text-[#F59E0B]", bg: "bg-[#F59E0B]/10", change: "+3%" },
  ];

  const displayRestaurants = loading ? Array(5).fill(null).map((_, i) => ({ id: i, name: "", owner: "", status: "", plan: "", revenue: "" })) : tenants.slice(0, 5).map((tenant) => ({
    id: tenant.id,
    name: tenant.name,
    owner: tenant.subdomain,
    status: tenant.isActive ? "Activo" : "Inactivo",
    plan: "Básico",
    revenue: "$0",
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#002D58] mb-2">Dashboard</h1>
          <p className="text-slate-500 font-medium">Resumen de tu plataforma SaaS en tiempo real.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <span>+</span> Nuevo Restaurante
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-red-700 text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          displayStats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-[#00C9A7]/50 hover:shadow-lg hover:shadow-[#00C9A7]/10 transition-all group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg}`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <span className="text-[#10B981] text-sm font-bold flex items-center gap-1">
                  <ArrowUpRight className="w-3 h-3" /> {stat.change}
                </span>
              </div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wide mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-[#002D58]">{stat.value}</p>
            </motion.div>
          ))
        )}
      </div>

      {/* Charts & Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Sales Chart Placeholder */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl border border-slate-200 min-h-[400px] relative overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-[#002D58]">Ingresos por Suscripciones</h3>
            <select className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-500 bg-slate-50">
              <option>Últimos 30 días</option>
              <option>Últimos 90 días</option>
              <option>Este año</option>
            </select>
          </div>
          
          {/* Chart Placeholder - Visual */}
          <div className="flex items-end justify-between h-64 gap-3 px-4">
            {[65, 45, 80, 55, 90, 70, 85, 60, 75, 95, 80, 100].map((height, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ delay: i * 0.05, duration: 0.5 }}
                  className="w-full bg-gradient-to-t from-[#00C9A7] to-[#0066FF] rounded-t-lg opacity-80 hover:opacity-100"
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs text-slate-400 font-medium">
            <span>Ene</span><span>Feb</span><span>Mar</span><span>Abr</span><span>May</span><span>Jun</span>
            <span>Jul</span><span>Ago</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dic</span>
          </div>
        </div>

        {/* Recent Restaurants */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <h3 className="text-lg font-bold text-[#002D58] mb-6">Últimos Restaurantes</h3>
          <div className="space-y-4">
            {loading ? (
              <>
                <SkeletonRestaurant />
                <SkeletonRestaurant />
                <SkeletonRestaurant />
                <SkeletonRestaurant />
                <SkeletonRestaurant />
              </>
            ) : (
              displayRestaurants.map((restaurant, i) => (
                <div key={restaurant.id || i} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                      <UtensilsCrossed className="w-5 h-5 text-slate-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-[#002D58]">{restaurant.name}</p>
                      <p className="text-xs text-slate-500">{restaurant.owner}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                      restaurant.status === 'Activo' ? 'bg-[#10B981]/10 text-[#10B981]' :
                      restaurant.status === 'Trial' ? 'bg-[#F59E0B]/10 text-[#F59E0B]' :
                      'bg-red-100 text-red-600'
                    }`}>
                      {restaurant.status}
                    </span>
                    <p className="text-xs font-bold text-slate-400 mt-1">{restaurant.revenue}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <button className="w-full mt-6 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors">
            Ver Todos los Restaurantes
          </button>
        </div>
      </div>

      <CreateRestaurantModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSuccess={(tenant) => {
          setTenants(prev => [tenant, ...prev]);
        }}
      />
    </div>
  );
}
