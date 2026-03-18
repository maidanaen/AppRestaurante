"use client";

import { motion } from "framer-motion";
import { 
  Search,
  ChefHat,
  Phone,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";

const orders = [
  { id: "ORD-2847", restaurant: "La Estancia del Asado", total: 11800, status: "preparing", date: "Hoy, 20:45" },
  { id: "ORD-2654", restaurant: "La Estancia del Asado", total: 8500, status: "delivered", date: "Ayer, 21:30" },
  { id: "ORD-2401", restaurant: "Sushi Express", total: 12400, status: "delivered", date: "15/03/2026" },
];

const statusConfig = {
  pending: { label: "Pendiente", color: "text-slate-500", bg: "bg-slate-100" },
  preparing: { label: "Preparando", color: "text-[#F59E0B]", bg: "bg-[#F59E0B]/10" },
  ready: { label: "Listo", color: "text-[#10B981]", bg: "bg-[#10B981]/10" },
  delivering: { label: "En camino", color: "text-[#0066FF]", bg: "bg-[#0066FF]/10" },
  delivered: { label: "Entregado", color: "text-[#10B981]", bg: "bg-[#10B981]/10" },
};

export default function OrdersPage({ params }: { params: { restaurant: string } }) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="px-4 py-4">
          <h1 className="text-xl font-bold text-[#002D58]">Mis Pedidos</h1>
          <p className="text-sm text-slate-500">Historial de tus pedidos</p>
        </div>
        
        {/* Search */}
        <div className="px-4 pb-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Buscar por número de pedido..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#00C9A7]/20"
            />
          </div>
        </div>
      </header>

      {/* Orders List */}
      <div className="p-4 space-y-4">
        {filteredOrders.map((order, i) => {
          const status = statusConfig[order.status as keyof typeof statusConfig];
          
          return (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl p-5 shadow-sm"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-[#002D58]">{order.id}</span>
                    <span className={cn("text-xs font-bold px-2 py-0.5 rounded-full", status.bg, status.color)}>
                      {status.label}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">{order.restaurant}</p>
                  <p className="text-xs text-slate-400">{order.date}</p>
                </div>
                <span className="font-bold text-[#002D58]">
                  ${order.total.toLocaleString('es-AR')}
                </span>
              </div>

              {order.status !== "delivered" && (
                <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                  <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${order.status === "preparing" ? 50 : 75}%` }}
                      className="h-full bg-[#00C9A7] rounded-full"
                    />
                  </div>
                  <span className="text-xs text-slate-500">
                    {order.status === "preparing" ? "50%" : "75%"}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-3 mt-4">
                {order.status === "preparing" && (
                  <button className="flex-1 py-2.5 bg-[#002D58] text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2">
                    <ChefHat className="w-4 h-4" />
                    Ver Estado
                  </button>
                )}
                {order.status === "delivered" && (
                  <button className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold text-sm">
                    Ver Detalle
                  </button>
                )}
                <button className="p-2.5 border border-slate-200 rounded-xl">
                  <Phone className="w-5 h-5 text-slate-600" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredOrders.length === 0 && (
        <div className="p-8 text-center">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-10 h-10 text-slate-400" />
          </div>
          <h3 className="font-bold text-[#002D58] mb-2">No se encontraron pedidos</h3>
          <p className="text-sm text-slate-500 mb-4">Realiza tu primer pedido</p>
          <Link href={`/${params.restaurant}`}>
            <button className="btn-gradient px-6 py-3 rounded-xl font-semibold">
              Ver Menú
            </button>
          </Link>
        </div>
      )}
    </div>
  );
}
