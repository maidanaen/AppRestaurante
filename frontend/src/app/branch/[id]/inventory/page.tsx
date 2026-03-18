"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Package, 
  Plus,
  AlertTriangle,
  Loader2,
  X,
  Trash2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranchInventory, createInventoryItem, deleteInventoryItem, type InventoryItem } from "@/services/branch-admin.service";

export default function InventoryPage() {
  const params = useParams();
  const tenantId = params?.id as string;

  // Validate that tenantId is a valid GUID
  const isValidTenantId = tenantId && tenantId !== '{id}' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantId);
  
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    quantity: 0,
    unit: 'kg',
    minQuantity: 0,
    price: 0
  });

  useEffect(() => {
    async function fetchInventory() {
      if (!isValidTenantId) {
        setLoading(false);
        return;
      }
      
      try {
        const data = await getBranchInventory(tenantId);
        setInventory(data);
      } catch (err) {
        console.error("Error fetching inventory:", err);
        setError("Error al cargar el inventario");
      } finally {
        setLoading(false);
      }
    }
    
    fetchInventory();
  }, [tenantId, isValidTenantId]);

  const getStatus = (item: InventoryItem) => {
    if (item.status) return item.status;
    if (item.quantity <= item.minQuantity * 0.5) return 'critical';
    if (item.quantity <= item.minQuantity) return 'low';
    return 'ok';
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0
    }).format(value);
  };

  const totalValue = inventory.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const lowStock = inventory.filter(i => getStatus(i) !== 'ok').length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      await createInventoryItem(tenantId, formData);
      const data = await getBranchInventory(tenantId);
      setInventory(data);
      setIsModalOpen(false);
      setFormData({ name: '', quantity: 0, unit: 'kg', minQuantity: 0, price: 0 });
    } catch (err) {
      console.error("Error creating inventory item:", err);
      setError("Error al crear el item");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (itemId: string) => {
    if (!confirm('¿Estás seguro de eliminar este item?')) return;
    
    try {
      await deleteInventoryItem(tenantId, itemId);
      setInventory(inventory.filter(i => i.id !== itemId));
    } catch (err) {
      console.error("Error deleting inventory item:", err);
      setError("Error al eliminar el item");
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
          <h1 className="text-3xl font-bold text-[#002D58] mb-1">Inventario</h1>
          <p className="text-slate-500 font-medium">Control de stock del restaurante</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-gradient px-6 py-3 rounded-xl flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span className="font-semibold">Agregar Item</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-xs font-bold uppercase">Total Items</p>
          <p className="text-2xl font-bold text-[#002D58]">{inventory.length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-xs font-bold uppercase">Stock Bajo</p>
          <p className="text-2xl font-bold text-[#F59E0B]">{lowStock}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-xs font-bold uppercase">Valor Total</p>
          <p className="text-2xl font-bold text-[#10B981]">{formatCurrency(totalValue)}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-xs font-bold uppercase">Categorías</p>
          <p className="text-2xl font-bold text-[#0066FF]">1</p>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Producto</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Stock</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Mínimo</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Estado</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Precio Unit.</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Valor Total</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inventory.map((item, i) => {
              const status = getStatus(item);
              return (
                <motion.tr 
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="hover:bg-slate-50"
                >
                  <td className="px-6 py-4">
                    <p className="font-semibold text-[#002D58]">{item.name}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-[#002D58]">{item.quantity} {item.unit}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-slate-500">{item.minQuantity} {item.unit}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 w-fit",
                      status === 'critical' ? "bg-red-100 text-red-600" :
                      status === 'low' ? "bg-[#F59E0B]/10 text-[#F59E0B]" :
                      "bg-[#10B981]/10 text-[#10B981]"
                    )}>
                      {status === 'critical' && <AlertTriangle className="w-3 h-3" />}
                      {status === 'critical' ? "Crítico" : status === 'low' ? "Bajo" : "OK"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-slate-600">{formatCurrency(item.price)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-[#002D58]">{formatCurrency(item.price * item.quantity)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="p-2 hover:bg-red-50 rounded-lg text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>

        {inventory.length === 0 && (
          <div className="p-12 text-center">
            <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-500 mb-2">Sin inventario</h3>
            <p className="text-slate-400">Agrega productos al inventario</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#002D58]">Agregar Item</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-[#00C9A7] focus:ring-2 focus:ring-[#00C9A7]/20 outline-none"
                  placeholder="Carne de Res"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Cantidad</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-[#00C9A7] focus:ring-2 focus:ring-[#00C9A7]/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Unidad</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-[#00C9A7] focus:ring-2 focus:ring-[#00C9A7]/20 outline-none"
                  >
                    <option value="kg">kg</option>
                    <option value="ud">unidades</option>
                    <option value="litros">litros</option>
                    <option value="latas">latas</option>
                    <option value="botellas">botellas</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Stock Mínimo</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.minQuantity}
                    onChange={(e) => setFormData({ ...formData, minQuantity: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-[#00C9A7] focus:ring-2 focus:ring-[#00C9A7]/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Precio Unit.</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-[#00C9A7] focus:ring-2 focus:ring-[#00C9A7]/20 outline-none"
                  />
                </div>
              </div>
              
              <button
                type="submit"
                disabled={saving}
                className="w-full btn-gradient py-3 rounded-xl font-semibold text-white disabled:opacity-50"
              >
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
