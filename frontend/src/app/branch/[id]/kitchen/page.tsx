"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChefHat,
  Clock,
  Loader2,
  Volume2,
  VolumeX,
  RefreshCw,
  Flame,
  Timer,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranchOrders, updateOrderStatus, type BranchOrder } from "@/services/branch-admin.service";

export default function KitchenPage() {
  const params = useParams();
  const tenantId = params?.id as string;

  const isValidTenantId =
    tenantId &&
    tenantId !== "{id}" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantId);

  const [orders, setOrders] = useState<BranchOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    if (!isValidTenantId) {
      setLoading(false);
      return;
    }

    try {
      const data = await getBranchOrders(tenantId);
      const kitchenOrders = data.filter((o) => o.status === "Created" || o.status === "Started");
      setOrders(kitchenOrders);
      setError(null);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("No pudimos cargar los pedidos de cocina");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isValidTenantId, tenantId]);

  useEffect(() => {
    fetchOrders();

    const interval = setInterval(() => {
      setRefreshing(true);
      fetchOrders();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchOrders]);

  const getOrderAgeInMinutes = (orderDate: string) => {
    const date = new Date(orderDate);
    const now = new Date();
    return Math.max(0, Math.floor((now.getTime() - date.getTime()) / 60000));
  };

  const getPriorityTone = (minutes: number) => {
    if (minutes >= 20) return "critical";
    if (minutes >= 12) return "warning";
    return "normal";
  };

  const pendingOrders = useMemo(() => orders.filter((o) => o.status === "Created"), [orders]);
  const preparingOrders = useMemo(() => orders.filter((o) => o.status === "Started"), [orders]);

  const avgPrepTime = useMemo(() => {
    if (orders.length === 0) return 0;
    const total = orders.reduce((sum, order) => sum + getOrderAgeInMinutes(order.orderDate), 0);
    return Math.round(total / orders.length);
  }, [orders]);

  const urgentCount = useMemo(
    () => orders.filter((o) => getOrderAgeInMinutes(o.orderDate) >= 20).length,
    [orders]
  );

  const handleStartOrder = async (orderId: string) => {
    try {
      setUpdatingOrderId(orderId);
      await updateOrderStatus(tenantId, orderId, "Started");
      setOrders((current) => current.map((o) => (o.id === orderId ? { ...o, status: "Started" } : o)));
    } catch (err) {
      console.error("Error starting order:", err);
      setError("No se pudo iniciar el pedido");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleCompleteOrder = async (orderId: string) => {
    try {
      setUpdatingOrderId(orderId);
      await updateOrderStatus(tenantId, orderId, "Completed");
      setOrders((current) => current.filter((o) => o.id !== orderId));
    } catch (err) {
      console.error("Error completing order:", err);
      setError("No se pudo completar el pedido");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-72">
        <Loader2 className="w-9 h-9 animate-spin text-[#00C9A7]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#002D58]">Tablero de Cocina</h2>
          <p className="text-slate-500">Gestiona prioridades y tiempos de preparación</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={cn(
              "px-3 py-2 rounded-xl border text-sm font-semibold flex items-center gap-2",
              soundEnabled
                ? "border-[#00C9A7] bg-[#00C9A7]/10 text-[#008d76]"
                : "border-slate-200 bg-white text-slate-500"
            )}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            Sonido
          </button>

          <button
            onClick={() => {
              setRefreshing(true);
              fetchOrders();
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 text-sm font-semibold flex items-center gap-2 hover:bg-slate-50"
          >
            <RefreshCw className={cn("w-4 h-4", refreshing && "animate-spin")} />
            Actualizar
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="grid md:grid-cols-4 gap-4">
        <StatCard label="Nuevos" value={pendingOrders.length} tone="warning" icon={ChefHat} />
        <StatCard label="En preparación" value={preparingOrders.length} tone="info" icon={Timer} />
        <StatCard label="Urgentes" value={urgentCount} tone="critical" icon={Flame} />
        <StatCard label="Promedio" value={`${avgPrepTime} min`} tone="success" icon={Clock} />
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <ChefHat className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-500 mb-2">Sin pedidos en cocina</h3>
          <p className="text-slate-400">Cuando entren nuevos pedidos, aparecerán aquí</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <BoardColumn
            title="Nuevos"
            subtitle="Pedidos para comenzar"
            tone="warning"
            orders={pendingOrders}
            updatingOrderId={updatingOrderId}
            onAction={handleStartOrder}
            actionLabel="Iniciar"
            actionVariant="primary"
            getOrderAgeInMinutes={getOrderAgeInMinutes}
            getPriorityTone={getPriorityTone}
          />

          <BoardColumn
            title="En preparación"
            subtitle="Pedidos en cocina"
            tone="info"
            orders={preparingOrders}
            updatingOrderId={updatingOrderId}
            onAction={handleCompleteOrder}
            actionLabel="Completar"
            actionVariant="success"
            getOrderAgeInMinutes={getOrderAgeInMinutes}
            getPriorityTone={getPriorityTone}
          />
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
  icon: Icon,
}: {
  label: string;
  value: number | string;
  tone: "warning" | "info" | "critical" | "success";
  icon: React.ComponentType<{ className?: string }>;
}) {
  const toneStyles: Record<string, string> = {
    warning: "border-[#F59E0B]/20 bg-[#F59E0B]/10 text-[#B57700]",
    info: "border-[#0066FF]/20 bg-[#0066FF]/10 text-[#0050CC]",
    critical: "border-red-200 bg-red-50 text-red-600",
    success: "border-[#10B981]/20 bg-[#10B981]/10 text-[#0B8F64]",
  };

  return (
    <div className={cn("rounded-2xl border p-4", toneStyles[tone])}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wide">{label}</p>
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}

function BoardColumn({
  title,
  subtitle,
  tone,
  orders,
  updatingOrderId,
  onAction,
  actionLabel,
  actionVariant,
  getOrderAgeInMinutes,
  getPriorityTone,
}: {
  title: string;
  subtitle: string;
  tone: "warning" | "info";
  orders: BranchOrder[];
  updatingOrderId: string | null;
  onAction: (id: string) => void;
  actionLabel: string;
  actionVariant: "primary" | "success";
  getOrderAgeInMinutes: (date: string) => number;
  getPriorityTone: (mins: number) => "critical" | "warning" | "normal";
}) {
  const columnTone = tone === "warning" ? "border-[#F59E0B]/30" : "border-[#0066FF]/30";

  return (
    <div className={cn("bg-white rounded-2xl border p-4 md:p-5", columnTone)}>
      <div className="mb-4">
        <h3 className="text-lg font-bold text-[#002D58]">{title}</h3>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-slate-400 text-sm">
          No hay pedidos en esta columna
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {orders.map((order) => {
              const age = getOrderAgeInMinutes(order.orderDate);
              const priority = getPriorityTone(age);
              const priorityStyles =
                priority === "critical"
                  ? "border-l-red-500 bg-red-50/60"
                  : priority === "warning"
                  ? "border-l-[#F59E0B] bg-[#FFF7E8]"
                  : "border-l-[#00C9A7] bg-slate-50";

              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={cn("rounded-xl border border-slate-200 border-l-4 p-4", priorityStyles)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-bold text-[#002D58]">{order.orderId}</p>
                    <span className="text-xs font-semibold text-slate-500">{age} min</span>
                  </div>

                  <div className="space-y-1.5 mb-3">
                    {order.items.map((item, idx) => (
                      <p key={`${order.id}-${idx}`} className="text-sm text-slate-700">
                        <span className="font-semibold">{item.quantity}x</span> {item.productName}
                      </p>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-500">
                      {order.deliveryType === "Delivery" ? "Delivery" : "Presencial"}
                    </p>
                    <button
                      onClick={() => onAction(order.id)}
                      disabled={updatingOrderId === order.id}
                      className={cn(
                        "px-4 py-2 rounded-lg text-sm font-semibold text-white",
                        actionVariant === "success" ? "bg-[#10B981] hover:bg-[#0f9a70]" : "bg-[#0066FF] hover:bg-[#0057d9]",
                        "disabled:opacity-60"
                      )}
                    >
                      {updatingOrderId === order.id ? <Loader2 className="w-4 h-4 animate-spin" /> : actionLabel}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
