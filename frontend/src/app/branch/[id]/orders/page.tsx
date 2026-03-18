"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { 
  ClipboardList, 
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Search,
  XCircle
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranchOrders, updateOrderStatus, type BranchOrder } from "@/services/branch-admin.service";

const statusConfig: Record<string, { label: string; color: string; icon: LucideIcon }> = {
  Created: { label: "Pendiente", color: "bg-[#F59E0B]/10 text-[#F59E0B]", icon: Clock },
  Started: { label: "En Preparación", color: "bg-[#0066FF]/10 text-[#0066FF]", icon: AlertCircle },
  Paid: { label: "Pagado", color: "bg-[#10B981]/10 text-[#10B981]", icon: CheckCircle },
  Completed: { label: "Completado", color: "bg-slate-100 text-slate-500", icon: CheckCircle },
  Cancelled: { label: "Cancelado", color: "bg-red-100 text-red-500", icon: AlertCircle },
};

export default function OrdersPage() {
  const params = useParams();
  const tenantId = params?.id as string;

  // Validate that tenantId is a valid GUID
  const isValidTenantId = tenantId && tenantId !== '{id}' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantId);
  
  const [orders, setOrders] = useState<BranchOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "completed" | "cancelled">("active");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchOrders() {
      if (!isValidTenantId) {
        setLoading(false);
        return;
      }
      
      try {
        const data = await getBranchOrders(tenantId);
        setOrders(data);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setError("Error al cargar los pedidos");
      } finally {
        setLoading(false);
      }
    }
    
    fetchOrders();
  }, [tenantId, isValidTenantId]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingOrder(orderId);
    try {
      await updateOrderStatus(tenantId, orderId, newStatus);
      // Update local state
      setOrders(orders.map(o => 
        o.id === orderId ? { ...o, status: newStatus } : o
      ));
    } catch (err) {
      console.error("Error updating order:", err);
      setError("No se pudo actualizar el estado del pedido");
    } finally {
      setUpdatingOrder(null);
    }
  };

  const getPrimaryAction = (status: string): { nextStatus: string; label: string } | null => {
    const flow: Record<string, { nextStatus: string; label: string }> = {
      Created: { nextStatus: "Started", label: "Confirmar" },
      Started: { nextStatus: "Paid", label: "Marcar Pagado" },
      Paid: { nextStatus: "Completed", label: "Completar" },
    };
    return flow[status] || null;
  };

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

  const getPaymentLabel = (paymentStatus: string) => {
    const labels: Record<string, string> = {
      Pending: "Pendiente",
      Completed: "Pagado",
      Failed: "Fallido",
      Refunded: "Reembolsado",
    };
    return labels[paymentStatus] || paymentStatus;
  };

  const filteredOrders = orders
    .filter((order) => {
      if (statusFilter === "active") return ["Created", "Started", "Paid"].includes(order.status);
      if (statusFilter === "completed") return order.status === "Completed";
      if (statusFilter === "cancelled") return order.status === "Cancelled";
      return true;
    })
    .filter((order) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        order.orderId.toLowerCase().includes(q) ||
        order.items.some((item) => item.productName.toLowerCase().includes(q))
      );
    });

  const activeCount = orders.filter((o) => ["Created", "Started", "Paid"].includes(o.status)).length;
  const completedCount = orders.filter((o) => o.status === "Completed").length;
  const cancelledCount = orders.filter((o) => o.status === "Cancelled").length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#00C9A7]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#002D58] mb-1">Pedidos</h1>
          <p className="text-slate-500 font-medium">Gestión de pedidos del restaurante</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs uppercase font-bold text-slate-500">Activos</p>
          <p className="text-2xl font-bold text-[#0066FF]">{activeCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs uppercase font-bold text-slate-500">Completados</p>
          <p className="text-2xl font-bold text-[#10B981]">{completedCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs uppercase font-bold text-slate-500">Cancelados</p>
          <p className="text-2xl font-bold text-red-500">{cancelledCount}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="flex gap-2 flex-wrap">
          {[
            { id: "active", label: "Activos" },
            { id: "completed", label: "Completados" },
            { id: "cancelled", label: "Cancelados" },
            { id: "all", label: "Todos" },
          ].map((filter) => (
            <button
              key={filter.id}
              onClick={() => setStatusFilter(filter.id as "all" | "active" | "completed" | "cancelled")}
              className={cn(
                "px-3 py-2 rounded-lg text-sm font-semibold border",
                statusFilter === filter.id
                  ? "bg-[#0066FF] text-white border-[#0066FF]"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por pedido o producto..."
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#00C9A7]/30"
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Orders Grid */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <ClipboardList className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-500 mb-2">Sin resultados</h3>
          <p className="text-slate-400">No hay pedidos para el filtro actual</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOrders.map((order, i) => {
            const status = statusConfig[order.status] || { label: order.status, color: "bg-slate-100 text-slate-500", icon: Clock };
            const StatusIcon = status.icon;
            const primaryAction = getPrimaryAction(order.status);
            const canCancel = order.status === "Created" || order.status === "Started" || order.status === "Paid";
            
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
              >
                {/* Header */}
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[#002D58]">{order.orderId}</span>
                  </div>
                  <span className="text-xs text-slate-400">{new Date(order.orderDate).toLocaleDateString("es-AR")}</span>
                </div>

                {/* Body */}
                <div className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">{order.deliveryType === 'Delivery' ? 'Delivery' : 'Presencial'}</p>
                      <p className="text-xs text-slate-400">Pago: {getPaymentLabel(order.paymentStatus)}</p>
                    </div>
                    <div className={cn("flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold", status.color)}>
                      <StatusIcon className="w-3 h-3" />
                      {status.label}
                    </div>
                  </div>

                  {/* Items */}
                  <div className="space-y-2">
                    {order.items.slice(0, 3).map((item, j) => (
                      <div key={j} className="flex items-start justify-between text-sm">
                        <div>
                          <span className="font-semibold text-slate-700">{item.quantity}x</span>
                          <span className="text-slate-600 ml-1">{item.productName}</span>
                        </div>
                        {item.notes && (
                          <span className="text-xs text-[#F59E0B] bg-[#F59E0B]/10 px-2 py-0.5 rounded">
                            {item.notes}
                          </span>
                        )}
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <p className="text-xs text-slate-400">+{order.items.length - 3} más</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">{formatTime(order.orderDate)}</span>
                    </div>
                    <span className="font-bold text-[#002D58]">{formatCurrency(order.total)}</span>
                  </div>
                </div>

                {/* Actions */}
                {(primaryAction || canCancel) && (
                  <div className="p-3 bg-slate-50">
                    <div className="grid grid-cols-2 gap-2">
                      {primaryAction && (
                        <button 
                          onClick={() => handleStatusChange(order.id, primaryAction.nextStatus)}
                          disabled={updatingOrder === order.id}
                          className="py-2.5 bg-[#0066FF] text-white rounded-xl font-semibold text-sm hover:bg-[#0066FF]/90 transition-colors disabled:opacity-50"
                        >
                          {updatingOrder === order.id ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : primaryAction.label}
                        </button>
                      )}
                      {canCancel && (
                        <button
                          onClick={() => handleStatusChange(order.id, "Cancelled")}
                          disabled={updatingOrder === order.id}
                          className="py-2.5 border border-red-200 text-red-600 rounded-xl font-semibold text-sm hover:bg-red-50 transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
                        >
                          <XCircle className="w-4 h-4" />
                          Cancelar
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
