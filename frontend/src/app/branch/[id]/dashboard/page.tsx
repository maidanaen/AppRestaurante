"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion"; 
import { 
  ShoppingCart, 
  DollarSign, 
  Clock,
  ArrowUpRight,
  ChefHat
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranchStats, getBranchOrders, getPopularProducts, BranchStats, BranchOrder, PopularProduct } from "@/services/branch-dashboard.service";

export default function BranchDashboard() {
  const params = useParams();
  const restaurantId = params?.id as string;
  const isValidBranchId = Boolean(
    restaurantId &&
    restaurantId !== "{id}" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(restaurantId)
  );
  
  const [stats, setStats] = useState<BranchStats | null>(null);
  const [orders, setOrders] = useState<BranchOrder[]>([]);
  const [popularProducts, setPopularProducts] = useState<PopularProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (!isValidBranchId) {
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        const [statsData, ordersData, productsData] = await Promise.all([
          getBranchStats(restaurantId),
          getBranchOrders(restaurantId),
          getPopularProducts(restaurantId)
        ]);
        
        setStats(statsData);
        setOrders(ordersData);
        setPopularProducts(productsData);
        setError(null);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Error al cargar los datos del dashboard");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [restaurantId, isValidBranchId]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0
    }).format(value);
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "Ahora";
    if (diffMins < 60) return `${diffMins} min`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;
    
    return `${Math.floor(diffHours / 24)}d`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Created': return "bg-[#0066FF]/10 text-[#0066FF]";
      case 'Started': return "bg-[#F59E0B]/10 text-[#F59E0B]";
      case 'Paid': return "bg-[#10B981]/10 text-[#10B981]";
      case 'Completed': return "bg-[#00C9A7]/10 text-[#00C9A7]";
      case 'Cancelled': return "bg-red-100 text-red-600";
      default: return "bg-slate-100 text-slate-500";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'Created': return 'Nuevo';
      case 'Started': return 'En cocina';
      case 'Paid': return 'Pagado';
      case 'Completed': return 'Completado';
      case 'Cancelled': return 'Cancelado';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#00C9A7] border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 font-semibold mb-2">{error}</p>
          <p className="text-slate-500 text-sm">Asegúrate de que el backend esté corriendo en el puerto 5003</p>
        </div>
      </div>
    );
  }

  const statsData = stats ? [
    { label: "Pedidos Hoy", value: stats.todayOrders.toString(), icon: ShoppingCart, color: "text-[#0066FF]", bg: "bg-[#0066FF]/10", change: "+12%" },
    { label: "Ingresos Hoy", value: formatCurrency(stats.todayRevenue), icon: DollarSign, color: "text-[#10B981]", bg: "bg-[#10B981]/10", change: "+8%" },
    { label: "Pedidos Pendientes", value: stats.pendingOrders.toString(), icon: Clock, color: "text-[#F59E0B]", bg: "bg-[#F59E0B]/10", change: "" },
    { label: "Completados Hoy", value: stats.completedOrders.toString(), icon: ArrowUpRight, color: "text-[#00C9A7]", bg: "bg-[#00C9A7]/10", change: "" },
  ] : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#002D58] mb-1">Dashboard</h1>
          <p className="text-slate-500 font-medium">Resumen de operaciones de hoy</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-500 font-medium">Última actualización:</span>
          <span className="text-sm font-bold text-[#002D58]">Ahora</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-[#00C9A7]/50 hover:shadow-lg hover:shadow-[#00C9A7]/10 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              {stat.change && (
                <span className="text-[#10B981] text-sm font-bold flex items-center gap-1">
                  <ArrowUpRight className="w-3 h-3" /> {stat.change}
                </span>
              )}
            </div>
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wide mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-[#002D58]">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Orders Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#002D58]">Pedidos Recientes</h3>
            <button className="text-sm font-semibold text-[#0066FF] hover:underline">
              Ver todos
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Pedido</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Items</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Total</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Tiempo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                      No hay pedidos todavía
                    </td>
                  </tr>
                ) : (
                  orders.slice(0, 5).map((order, i) => (
                    <motion.tr 
                      key={order.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <span className="font-bold text-sm text-[#002D58]">{order.orderId}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-500">
                          {order.items.slice(0, 2).map(i => `${i.quantity}x ${i.productName}`).join(', ')}
                          {order.items.length > 2 && ` +${order.items.length - 2} más`}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-sm text-[#002D58]">{formatCurrency(order.total)}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "text-xs font-bold px-3 py-1 rounded-full",
                          getStatusColor(order.status)
                        )}>
                          {getStatusLabel(order.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-400">{formatTime(order.orderDate)}</span>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions / Top Products */}
        <div className="space-y-6">
          {/* Top Products */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="text-lg font-bold text-[#002D58] mb-6">Productos Populares</h3>
            <div className="space-y-4">
              {popularProducts.length === 0 ? (
                <p className="text-slate-500 text-sm">No hay datos de productos todavía</p>
              ) : (
                popularProducts.map((product, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                        {i + 1}
                      </span>
                      <span className="font-medium text-sm text-slate-700">{product.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-[#002D58]">{product.orderCount} pedidos</p>
                      <p className="text-xs text-slate-400">{formatCurrency(product.revenue)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* AI Prediction */}
          <div className="bg-gradient-to-br from-[#00C9A7]/10 to-[#0066FF]/10 rounded-2xl border border-[#00C9A7]/20 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00C9A7] to-[#0066FF] flex items-center justify-center">
                <ChefHat className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-[#002D58]">Predicción IA</h3>
                <p className="text-xs text-slate-500">Basado en historial</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              Se espera un <span className="font-bold text-[#002D58]">pico de pedidos</span> en las próximas horas.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">Estado:</span>
              <span className="text-xs font-bold text-[#10B981]">Análisis activo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
