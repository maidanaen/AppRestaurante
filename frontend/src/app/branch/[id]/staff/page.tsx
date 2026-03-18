"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Users, 
  Plus,
  Edit,
  Trash2,
  Loader2,
  X,
  UserCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getBranchStaff, createStaff, updateStaff, deleteStaff, type StaffMember } from "@/services/branch-admin.service";

const roleColors: Record<string, string> = {
  'Owner': 'bg-purple-100 text-purple-600',
  'Manager': 'bg-blue-100 text-blue-600',
  'Waiter': 'bg-green-100 text-green-600',
  'Kitchen': 'bg-orange-100 text-orange-600',
};

const roleLabels: Record<string, string> = {
  'Owner': 'Dueño',
  'Manager': 'Encargado',
  'Waiter': 'Mozo',
  'Kitchen': 'Cocinero',
};

export default function StaffPage() {
  const params = useParams();
  const tenantId = params?.id as string;

  // Validate that tenantId is a valid GUID
  const isValidTenantId = tenantId && tenantId !== '{id}' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantId);
  
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchStaff() {
      if (!isValidTenantId) {
        setLoading(false);
        return;
      }
      
      try {
        const data = await getBranchStaff(tenantId);
        setStaff(data);
      } catch (err) {
        console.error("Error fetching staff:", err);
        setError("Error al cargar el personal");
      } finally {
        setLoading(false);
      }
    }
    
    fetchStaff();
  }, [tenantId, isValidTenantId]);

  const handleCreateStaff = async (data: { name: string; role: string; email?: string; skills?: string; hourlyRate?: number }) => {
    setSaving(true);
    try {
      await createStaff(tenantId, data);
      const staffList = await getBranchStaff(tenantId);
      setStaff(staffList);
      setIsModalOpen(false);
    } catch (err) {
      console.error("Error creating staff:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStaff = async (updateData: { name?: string; role?: string; isActive?: boolean }) => {
    if (!editingStaff) return;
    
    setSaving(true);
    try {
      await updateStaff(tenantId, editingStaff.id, updateData);
      const staffList = await getBranchStaff(tenantId);
      setStaff(staffList);
      setEditingStaff(null);
    } catch (err) {
      console.error("Error updating staff:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStaff = async (id: string) => {
    if (!confirm("¿Eliminar este empleado?")) return;
    
    setSaving(true);
    try {
      await deleteStaff(tenantId, id);
      setStaff(staff.filter(s => s.id !== id));
    } catch (err) {
      console.error("Error deleting staff:", err);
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
          <h1 className="text-3xl font-bold text-[#002D58] mb-1">Personal</h1>
          <p className="text-slate-500 font-medium">Gestión de empleados del restaurante</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-gradient px-6 py-3 rounded-xl flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span className="font-semibold">Nuevo Empleado</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Staff Grid */}
      {staff.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-500 mb-2">No hay empleados</h3>
          <p className="text-slate-400">Agrega tu primer empleado al restaurante</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {staff.map((member, i) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                "bg-white rounded-2xl border p-6",
                member.isActive ? "border-slate-200" : "border-slate-200 opacity-60"
              )}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
                    <UserCircle className="w-8 h-8 text-slate-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#002D58]">{member.name}</h3>
                    <span className={cn("text-xs font-bold px-2 py-0.5 rounded-full", roleColors[member.role] || "bg-slate-100")}>
                      {roleLabels[member.role] || member.role}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setEditingStaff(member)}
                  className="p-2 hover:bg-slate-100 rounded-lg"
                >
                  <Edit className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              <div className="space-y-2 text-sm mb-4">
                {member.email && (
                  <p className="text-slate-500">✉️ {member.email}</p>
                )}
                {member.skills && (
                  <p className="text-slate-500">💡 {member.skills}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <span className={cn(
                  "text-xs font-bold px-2 py-1 rounded-full",
                  member.isActive ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                )}>
                  {member.isActive ? "Activo" : "Inactivo"}
                </span>
                <button 
                  onClick={() => handleDeleteStaff(member.id)}
                  disabled={saving}
                  className="text-red-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <StaffModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleCreateStaff}
        saving={saving}
      />

      {/* Edit Modal */}
      <EditStaffModal
        key={editingStaff?.id ?? "no-staff"}
        isOpen={!!editingStaff}
        staff={editingStaff}
        onClose={() => setEditingStaff(null)}
        onSave={handleUpdateStaff}
        saving={saving}
      />
    </div>
  );
}

// Create Staff Modal
function StaffModal({ isOpen, onClose, onSave, saving }: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; role: string; email?: string }) => void;
  saving: boolean;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("Waiter");
  const [email, setEmail] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ name, role, email: email || undefined });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between p-6 border-b border-slate-200">
            <h2 className="text-xl font-bold text-[#002D58]">Nuevo Empleado</h2>
            <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Juan Pérez"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Rol</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              >
                <option value="Owner">Dueño</option>
                <option value="Manager">Encargado</option>
                <option value="Waiter">Mozo</option>
                <option value="Kitchen">Cocinero</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email (opcional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="juan@restaurante.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              />
            </div>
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
              disabled={saving}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00C9A7] to-[#0066FF] text-white font-semibold disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Edit Staff Modal
function EditStaffModal({ isOpen, staff, onClose, onSave, saving }: {
  isOpen: boolean;
  staff: StaffMember | null;
  onClose: () => void;
  onSave: (data: { name?: string; role?: string; isActive?: boolean }) => void;
  saving: boolean;
}) {
  const [name, setName] = useState(staff?.name ?? "");
  const [role, setRole] = useState(staff?.role ?? "Waiter");
  const [isActive, setIsActive] = useState(staff?.isActive ?? true);

  if (!isOpen || !staff) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ 
      name: name !== staff.name ? name : undefined,
      role: role !== staff.role ? role : undefined,
      isActive: isActive !== staff.isActive ? isActive : undefined
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between p-6 border-b border-slate-200">
            <h2 className="text-xl font-bold text-[#002D58]">Editar Empleado</h2>
            <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Rol</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00C9A7]"
              >
                <option value="Owner">Dueño</option>
                <option value="Manager">Encargado</option>
                <option value="Waiter">Mozo</option>
                <option value="Kitchen">Cocinero</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 text-[#00C9A7]"
              />
              <label htmlFor="isActive" className="text-sm font-semibold text-slate-700">
                Empleado activo
              </label>
            </div>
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
              disabled={saving}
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
