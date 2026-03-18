"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Utensils, ExternalLink, Plus, AlertCircle } from "lucide-react";
import { getTenants, type Tenant } from "@/services/admin.service";
import { CreateRestaurantModal } from "../components/CreateRestaurantModal";

export default function RestaurantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const data = await getTenants();
        setTenants(data);
      } catch (err) {
        console.error("Error fetching tenants:", err);
        setError("Error al cargar los restaurantes");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#002D58] mb-2">Mis Restaurantes</h1>
          <p className="text-slate-500">Gestioná tus locales y su configuración desde acá.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white font-bold shadow-lg shadow-[#00C9A7]/20 hover:opacity-90 transition-all flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Agregar Local
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-red-700 text-sm font-medium">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-8 rounded-[2.5rem] bg-slate-100 border border-slate-200 animate-pulse">
              <div className="h-6 w-32 bg-slate-200 rounded mb-4"></div>
              <div className="h-8 w-48 bg-slate-200 rounded mb-6"></div>
              <div className="space-y-3">
                <div className="h-4 w-40 bg-slate-200 rounded"></div>
                <div className="h-4 w-36 bg-slate-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : tenants.length === 0 ? (
        <div className="text-center py-12">
          <Utensils className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-500 mb-2">No hay restaurantes</h3>
          <p className="text-slate-400">Crea tu primer restaurante desde el dashboard</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {tenants.map((tenant, i) => (
            <motion.div
              key={tenant.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-[2.5rem] bg-white border border-slate-200 hover:border-[#00C9A7]/50 hover:shadow-lg hover:shadow-[#00C9A7]/10 transition-all group relative overflow-hidden"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 rounded-2xl bg-[#00C9A7]/10">
                  <Utensils className="w-6 h-6 text-[#00C9A7]" />
                </div>
                <span className={`px-4 py-1 rounded-full text-xs font-bold ${tenant.isActive ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}>
                  {tenant.isActive ? "Activo" : "Inactivo"}
                </span>
              </div>

              <h3 className="text-2xl font-bold text-[#002D58] mb-4">{tenant.name}</h3>
              
              <div className="space-y-3 mb-8">
                <div className="flex items-center gap-3 text-slate-500 text-sm">
                  <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">/{tenant.subdomain}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500 text-sm">
                  <span>{tenant.restaurantCount || 0} restaurantes</span>
                </div>
              </div>

              <div className="flex gap-4">
                <a 
                  href={`/branch/${tenant.id}/dashboard`}
                  className="flex-1 py-3 rounded-xl bg-[#002D58] text-white font-bold text-sm hover:opacity-90 transition-opacity text-center"
                >
                  Gestionar
                </a>
                <a 
                  href={`/${tenant.subdomain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <ExternalLink className="w-5 h-5 text-slate-600" />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      )}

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
