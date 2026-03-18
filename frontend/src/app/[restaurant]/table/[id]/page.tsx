"use client";

import { motion } from "framer-motion";
import { 
  MapPin,
  Clock,
  Users,
  Phone,
  FileText,
  Bell,
  ChefHat,
  CheckCircle,
  ShoppingCart,
  ArrowRight
} from "lucide-react";

const table = {
  id: 5,
  name: "Mesa 5",
  server: "Juan Pérez",
  guests: 4,
  startTime: "20:30",
  status: "active"
};

const currentOrder = {
  id: "ORD-2847",
  items: [
    { name: "Bife de Chorizo", qty: 2, price: 4500, status: "ready" },
    { name: "Ensalada César", qty: 1, price: 1800, status: "ready" },
    { name: "Coca Cola", qty: 2, price: 500, status: "pending" },
  ],
  total: 11800,
  status: "partial"
};

const menuCategories = [
  { name: "Populares", items: 8 },
  { name: "Carnes", items: 12 },
  { name: "Pizzas", items: 10 },
  { name: "Bebidas", items: 15 },
];

export default function TablePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white pb-24">
      {/* Header - Table Info */}
      <header className="bg-[#002D58] text-white">
        <div className="px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">{table.name}</h1>
                <p className="text-sm text-white/60">Código: #{table.id}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#10B981]/20 rounded-full">
              <span className="w-2 h-2 bg-[#10B981] rounded-full animate-pulse" />
              <span className="text-sm font-medium">Abierta</span>
            </div>
          </div>

          {/* Server Info */}
          <div className="flex items-center justify-between bg-white/10 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center font-bold">
                JP
              </div>
              <div>
                <p className="font-medium">Tu mozo</p>
                <p className="text-sm text-white/60">{table.server}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-3 bg-white/10 rounded-xl hover:bg-white/20 transition-colors">
                <Bell className="w-5 h-5" />
              </button>
              <button className="p-3 bg-white/10 rounded-xl hover:bg-white/20 transition-colors">
                <Phone className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="px-4 pb-4 flex items-center gap-4 text-sm text-white/60">
          <span className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            {table.guests} comensales
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            Desde {table.startTime}
          </span>
        </div>
      </header>

      {/* Current Order Summary */}
      <div className="px-4 -mt-4">
        <div className="bg-white rounded-2xl shadow-lg p-4 border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-[#002D58]">Tu Pedido Actual</h3>
            <span className="text-xs font-medium px-2 py-1 bg-[#F59E0B]/10 text-[#F59E0B] rounded-full">
              {currentOrder.status === "partial" ? "Con pedidos pendientes" : "Completo" }
            </span>
          </div>
          
          <div className="space-y-2 mb-4">
            {currentOrder.items.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{item.qty}x</span>
                  <span className="text-slate-600">{item.name}</span>
                </div>
                {item.status === "ready" ? (
                  <CheckCircle className="w-4 h-4 text-[#10B981]" />
                ) : (
                  <Clock className="w-4 h-4 text-[#F59E0B]" />
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <span className="font-bold text-[#002D58]">Total acumulado</span>
            <span className="text-xl font-bold text-[#002D58]">
              ${currentOrder.total.toLocaleString('es-AR')}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-6">
        <div className="grid grid-cols-2 gap-3">
          <button className="bg-[#002D58] text-white py-4 rounded-2xl flex items-center justify-center gap-2 font-semibold">
            <Bell className="w-5 h-5" />
            Llamar Mozo
          </button>
          <button className="bg-[#00C9A7] text-white py-4 rounded-2xl flex items-center justify-center gap-2 font-semibold">
            <FileText className="w-5 h-5" />
            Ver Comanda
          </button>
          <button className="bg-[#F59E0B] text-white py-4 rounded-2xl flex items-center justify-center gap-2 font-semibold col-span-2">
            <ChefHat className="w-5 h-5" />
            Pedir la Cuenta
          </button>
        </div>
      </div>

      {/* Menu Categories */}
      <div className="px-4 pb-6">
        <h3 className="font-bold text-[#002D58] mb-4">Agregar más</h3>
        <div className="space-y-3">
          {menuCategories.map((cat, i) => (
            <motion.button
              key={cat.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="w-full bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between hover:border-[#00C9A7] transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                  <ChefHat className="w-6 h-6 text-slate-400" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-[#002D58]">{cat.name}</p>
                  <p className="text-sm text-slate-500">{cat.items} productos</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-slate-400" />
            </motion.button>
          ))}
        </div>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-4 flex items-center justify-around">
        <button className="flex flex-col items-center gap-1 text-[#00C9A7]">
          <MapPin className="w-6 h-6" />
          <span className="text-xs font-medium">Mi Mesa</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-400">
          <ChefHat className="w-6 h-6" />
          <span className="text-xs font-medium">Menú</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-400">
          <ShoppingCart className="w-6 h-6" />
          <span className="text-xs font-medium">Carrito</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-400">
          <Users className="w-6 h-6" />
          <span className="text-xs font-medium">Perfil</span>
        </button>
      </nav>
    </div>
  );
}
