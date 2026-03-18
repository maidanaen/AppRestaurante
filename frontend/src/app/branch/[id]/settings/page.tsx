"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { 
  Building2, 
  MapPin, 
  Globe,
  Loader2,
  Save
} from "lucide-react";
import { getBranchSettings, updateBranchSettings, type BranchSettings } from "@/services/branch-admin.service";

export default function SettingsPage() {
  const params = useParams();
  const tenantId = params?.id as string;

  // Validate that tenantId is a valid GUID
  const isValidTenantId = tenantId && tenantId !== '{id}' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantId);
  
  const [settings, setSettings] = useState<BranchSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  // Form state
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    async function fetchSettings() {
      if (!isValidTenantId) {
        setLoading(false);
        return;
      }
      
      try {
        const data = await getBranchSettings(tenantId);
        setSettings(data);
        setName(data.name);
        setAddress(data.address);
        setPhone(data.phone);
        setEmail(data.email);
      } catch (err) {
        console.error("Error fetching settings:", err);
        setError("Error al cargar la configuración");
      } finally {
        setLoading(false);
      }
    }
    
    fetchSettings();
  }, [tenantId, isValidTenantId]);

  const handleSave = async () => {
    setSaving(true);
    setSuccess(false);
    try {
      await updateBranchSettings(tenantId, { name, address, phone, email });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Error saving settings:", err);
      setError("Error al guardar");
    } finally {
      setSaving(false);
    }
  };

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
          <h1 className="text-3xl font-bold text-[#002D58] mb-1">Configuración</h1>
          <p className="text-slate-500 font-medium">Ajustes del restaurante</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="btn-gradient px-6 py-3 rounded-xl flex items-center gap-2 disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          <span className="font-semibold">Guardar Cambios</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <p className="text-green-700 text-sm">Configuración guardada correctamente</p>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <nav className="space-y-1">
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white font-semibold">
                <Building2 className="w-5 h-5" />
                General
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50 font-medium">
                <MapPin className="w-5 h-5" />
                Ubicación
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 hover:bg-slate-50 font-medium">
                <Globe className="w-5 h-5" />
                Online
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* General Settings */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-[#002D58] mb-6 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#00C9A7]" />
              Información General
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre del Restaurante</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Dirección</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Teléfono</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Settings */}
          {settings?.delivery && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-[#002D58] mb-6 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#00C9A7]" />
                Configuración de Delivery
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                  <div>
                    <p className="font-semibold text-[#002D58]">Delivery habilitado</p>
                    <p className="text-sm text-slate-500">Los clientes pueden pedir delivery</p>
                  </div>
                  <div className={`w-12 h-6 rounded-full p-1 ${settings.delivery.enabled ? 'bg-[#00C9A7]' : 'bg-slate-300'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white transition-transform ${settings.delivery.enabled ? 'translate-x-6' : ''}`} />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Pedido mínimo ($)</label>
                    <input
                      type="number"
                      value={settings.delivery.minOrder}
                      readOnly
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block textsm font-semibold text-slate-700 mb-1">Costo de envío ($)</label>
                    <input
                      type="number"
                      value={settings.delivery.fee}
                      readOnly
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
