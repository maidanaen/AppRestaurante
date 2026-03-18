"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, X, Zap, Building2, Plus, Trash2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getSubscriptionPlans,
  createSubscriptionPlan,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  type SubscriptionPlan,
} from "@/services/admin.service";

interface PlanFeature {
  name: string;
  included: boolean;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Building2,
  Zap,
};

function getPlanVisuals(name: string, price: number) {
  const normalized = name.toLowerCase();
  if (normalized.includes("pro") || price >= 100) {
    return {
      icon: "Zap",
      color: "from-[#00C9A7] to-[#0066FF]",
      popular: true,
    };
  }

  return {
    icon: "Building2",
    color: "from-slate-500 to-slate-600",
    popular: false,
  };
}

function planToFeatures(plan: SubscriptionPlan): PlanFeature[] {
  return [
    { name: `${plan.maxUsers} usuarios administradores`, included: plan.maxUsers > 0 },
    { name: `${plan.maxRestaurants} sucursales`, included: plan.maxRestaurants > 0 },
    { name: `${plan.maxTables} mesas`, included: plan.maxTables > 0 },
    { name: `${plan.maxProducts} productos`, included: plan.maxProducts > 0 },
    { name: "Analytics", included: plan.hasAnalytics },
    { name: "Reportes avanzados", included: plan.hasAdvancedReporting },
  ];
}

const emptyPlanForm: Omit<SubscriptionPlan, "id"> = {
  name: "",
  price: 0,
  maxRestaurants: 1,
  maxTables: 10,
  maxUsers: 1,
  maxProducts: 25,
  hasAnalytics: false,
  hasAdvancedReporting: false,
};

export default function SubscriptionsPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);

  async function loadPlans() {
    try {
      setLoading(true);
      setError(null);
      const data = await getSubscriptionPlans();
      setPlans(data);
    } catch (err) {
      console.error("Error loading subscription plans", err);
      setError("No se pudieron cargar los planes");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPlans();
  }, []);

  const sortedPlans = useMemo(
    () => [...plans].sort((a, b) => Number(a.price) - Number(b.price)),
    [plans]
  );

  const handleCreate = async (payload: Omit<SubscriptionPlan, "id">) => {
    try {
      setSaving(true);
      await createSubscriptionPlan(payload);
      setIsCreateModalOpen(false);
      await loadPlans();
    } catch (err) {
      console.error("Error creating plan", err);
      setError("No se pudo crear el plan");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (id: string, payload: Omit<SubscriptionPlan, "id">) => {
    try {
      setSaving(true);
      await updateSubscriptionPlan(id, payload);
      setIsEditModalOpen(false);
      setEditingPlan(null);
      await loadPlans();
    } catch (err) {
      console.error("Error updating plan", err);
      setError("No se pudo actualizar el plan");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este plan?")) return;

    try {
      setSaving(true);
      await deleteSubscriptionPlan(id);
      await loadPlans();
    } catch (err) {
      console.error("Error deleting plan", err);
      setError("No se pudo eliminar el plan. Puede tener suscripciones activas.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#00C9A7]" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#002D58] mb-2">Planes de Suscripción</h1>
          <p className="text-slate-500 font-medium">Gestiona los planes disponibles para tus clientes.</p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="btn-gradient px-6 py-3 rounded-xl flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span className="font-semibold">Crear Nuevo Plan</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {sortedPlans.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          No hay planes cargados. Crea el primero para comenzar.
        </div>
      ) : (
        <div className={cn("grid gap-8", sortedPlans.length === 2 ? "md:grid-cols-2 max-w-4xl" : "md:grid-cols-3")}>
          {sortedPlans.map((plan, i) => {
            const visuals = getPlanVisuals(plan.name, Number(plan.price));
            const IconComponent = iconMap[visuals.icon] || Building2;
            const features = planToFeatures(plan);

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={cn(
                  "relative bg-white rounded-3xl border-2 transition-all hover:shadow-xl",
                  visuals.popular
                    ? "border-[#00C9A7] shadow-lg shadow-[#00C9A7]/20"
                    : "border-slate-200 hover:border-slate-300"
                )}
              >
                {visuals.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white text-xs font-bold px-4 py-1 rounded-full">
                      Más Popular
                    </span>
                  </div>
                )}

                <div className="p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className={cn("w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center", visuals.color)}>
                      <IconComponent className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-[#002D58]">{plan.name}</h3>
                      <p className="text-3xl font-bold text-[#002D58]">
                        ${Number(plan.price)}
                        <span className="text-sm font-normal text-slate-500">/mes</span>
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {features.map((feature) => (
                      <li key={`${plan.id}-${feature.name}`} className="flex items-center gap-3">
                        {feature.included ? (
                          <div className="w-5 h-5 rounded-full bg-[#10B981]/10 flex items-center justify-center">
                            <Check className="w-3 h-3 text-[#10B981]" />
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center">
                            <X className="w-3 h-3 text-slate-400" />
                          </div>
                        )}
                        <span className={feature.included ? "text-slate-700 text-sm" : "text-slate-400 text-sm"}>
                          {feature.name}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setEditingPlan(plan);
                        setIsEditModalOpen(true);
                      }}
                      className={cn(
                        "flex-1 py-3 rounded-xl font-semibold text-sm transition-colors",
                        visuals.popular
                          ? "bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white hover:opacity-90"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      )}
                    >
                      Editar Plan
                    </button>
                    <button
                      onClick={() => handleDelete(plan.id)}
                      disabled={saving}
                      className="px-4 py-3 rounded-xl border border-red-200 hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-5 h-5 text-red-400" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <PlanModal
        isOpen={isCreateModalOpen}
        title="Crear Nuevo Plan"
        initialData={emptyPlanForm}
        saving={saving}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={handleCreate}
      />

      <PlanModal
        key={editingPlan?.id ?? "no-plan"}
        isOpen={isEditModalOpen}
        title="Editar Plan"
        initialData={
          editingPlan
            ? {
                name: editingPlan.name,
                price: editingPlan.price,
                maxRestaurants: editingPlan.maxRestaurants,
                maxTables: editingPlan.maxTables,
                maxUsers: editingPlan.maxUsers,
                maxProducts: editingPlan.maxProducts,
                hasAnalytics: editingPlan.hasAnalytics,
                hasAdvancedReporting: editingPlan.hasAdvancedReporting,
              }
            : emptyPlanForm
        }
        saving={saving}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingPlan(null);
        }}
        onSave={(payload) => {
          if (!editingPlan) return Promise.resolve();
          return handleUpdate(editingPlan.id, payload);
        }}
      />
    </div>
  );
}

function PlanModal({
  isOpen,
  title,
  initialData,
  saving,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  title: string;
  initialData: Omit<SubscriptionPlan, "id">;
  saving: boolean;
  onClose: () => void;
  onSave: (payload: Omit<SubscriptionPlan, "id">) => Promise<void>;
}) {
  const [form, setForm] = useState<Omit<SubscriptionPlan, "id">>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  if (!isOpen) return null;

  const updateField = <K extends keyof Omit<SubscriptionPlan, "id">>(key: K, value: Omit<SubscriptionPlan, "id">[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      ...form,
      name: form.name.trim(),
      price: Number(form.price),
      maxRestaurants: Number(form.maxRestaurants),
      maxTables: Number(form.maxTables),
      maxUsers: Number(form.maxUsers),
      maxProducts: Number(form.maxProducts),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-auto">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between p-6 border-b border-slate-200">
            <h2 className="text-xl font-bold text-[#002D58]">{title}</h2>
            <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre del Plan</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Precio ($/mes)</label>
              <input
                type="number"
                value={Number(form.price)}
                onChange={(e) => updateField("price", Number(e.target.value))}
                min="0"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <NumberField label="Usuarios" value={form.maxUsers} onChange={(v) => updateField("maxUsers", v)} />
              <NumberField label="Sucursales" value={form.maxRestaurants} onChange={(v) => updateField("maxRestaurants", v)} />
              <NumberField label="Mesas" value={form.maxTables} onChange={(v) => updateField("maxTables", v)} />
              <NumberField label="Productos" value={form.maxProducts} onChange={(v) => updateField("maxProducts", v)} />
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.hasAnalytics}
                onChange={(e) => updateField("hasAnalytics", e.target.checked)}
                className="w-4 h-4 text-[#00C9A7]"
              />
              Incluye analytics
            </label>

            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.hasAdvancedReporting}
                onChange={(e) => updateField("hasAdvancedReporting", e.target.checked)}
                className="w-4 h-4 text-[#00C9A7]"
              />
              Incluye reportes avanzados
            </label>
          </div>

          <div className="flex gap-3 p-6 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !form.name.trim()}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white font-semibold disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        min="0"
        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
      />
    </div>
  );
}
