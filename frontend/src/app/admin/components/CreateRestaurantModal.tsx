"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { createTenant, type Tenant } from "@/services/admin.service";

interface CreateRestaurantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (tenant: Tenant) => void;
}

export function CreateRestaurantModal({ isOpen, onClose, onSuccess }: CreateRestaurantModalProps) {
  const [name, setName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    try {
      const tenant = await createTenant({ name, subdomain });
      setSuccess(true);
      setName("");
      setSubdomain("");
      setTimeout(() => {
        onSuccess?.(tenant);
        onClose();
        setSuccess(false);
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear el restaurante");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setName("");
      setSubdomain("");
      setError(null);
      setSuccess(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-[#002D58]">Crear Restaurante</h2>
          <button
            onClick={handleClose}
            disabled={loading}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {success && (
            <div className="bg-[#10B981]/10 border border-[#10B981]/20 rounded-xl p-4 flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-[#10B981]" />
              <p className="text-[#10B981] text-sm font-medium">Restaurante creado exitosamente</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <p className="text-red-600 text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="name" className="block text-sm font-semibold text-slate-700">
              Nombre del Restaurante
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: La Casa del Burger"
              required
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-[#002D58] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00C9A7] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="subdomain" className="block text-sm font-semibold text-slate-700">
              Subdominio
            </label>
            <div className="flex items-center">
              <span className="px-4 py-3 rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 text-slate-500 text-sm font-medium">
                .
              </span>
              <input
                id="subdomain"
                type="text"
                value={subdomain}
                onChange={(e) => setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                placeholder="mi-restaurante"
                required
                disabled={loading}
                className="flex-1 px-4 py-3 rounded-r-xl border border-slate-200 text-[#002D58] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00C9A7] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              />
            </div>
            <p className="text-xs text-slate-500">
              Será usado en la URL: <span className="font-mono text-[#0066FF]">{subdomain || "mi-restaurante"}.orderby.app</span>
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !name || !subdomain}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creando...
                </>
              ) : (
                "Crear Restaurante"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
