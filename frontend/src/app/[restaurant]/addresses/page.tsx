'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from '@/services/auth.service';
import { Address } from '@/types/auth';
import { Loader2, Plus, Trash2, Star, MapPin, Edit2 } from 'lucide-react';

export default function AddressesPage({ params }: { params: Promise<{ restaurant: string }> }) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    street: '',
    number: '',
    city: '',
    zipCode: '',
    isDefault: false,
  });
  const restaurantSlug = React.use(params).restaurant;

  const loadAddresses = useCallback(async () => {
    try {
      const data = await getAddresses(restaurantSlug);
      setAddresses(data);
    } catch (error) {
      console.error('Error loading addresses:', error);
    } finally {
      setIsLoading(false);
    }
  }, [restaurantSlug]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push(`/${restaurantSlug}/login`);
      return;
    }
    loadAddresses();
  }, [isAuthenticated, router, restaurantSlug, loadAddresses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateAddress(restaurantSlug, editingId, formData);
      } else {
        await createAddress(restaurantSlug, formData);
      }
      await loadAddresses();
      resetForm();
    } catch (error) {
      console.error('Error saving address:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta dirección?')) return;
    try {
      await deleteAddress(restaurantSlug, id);
      await loadAddresses();
    } catch (error) {
      console.error('Error deleting address:', error);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await setDefaultAddress(restaurantSlug, id);
      await loadAddresses();
    } catch (error) {
      console.error('Error setting default address:', error);
    }
  };

  const handleEdit = (address: Address) => {
    setFormData({
      street: address.street,
      number: address.number,
      city: address.city,
      zipCode: address.zipCode,
      isDefault: address.isDefault,
    });
    setEditingId(address.id);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ street: '', number: '', city: '', zipCode: '', isDefault: false });
    setEditingId(null);
    setShowForm(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-[#00C9A7]" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-gradient-to-r from-[#002D58] to-[#0066FF] text-white p-6">
        <h1 className="text-2xl font-bold">Mis Direcciones</h1>
        <p className="text-white/80">Gestiona tus direcciones de entrega</p>
      </div>

      <div className="max-w-2xl mx-auto p-6">
        {addresses.length > 0 ? (
          <div className="space-y-4 mb-6">
            {addresses.map((address) => (
              <div
                key={address.id}
                className={`bg-white rounded-xl shadow-sm p-4 border-2 ${
                  address.isDefault ? 'border-[#00C9A7]' : 'border-transparent'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <MapPin className="text-[#0066FF] mt-1" size={20} />
                    <div>
                      <p className="font-medium text-[#002D58]">
                        {address.street} {address.number}
                      </p>
                      <p className="text-gray-500 text-sm">
                        {address.city}, {address.zipCode}
                      </p>
                      {address.isDefault && (
                        <span className="inline-flex items-center gap-1 text-xs text-[#00C9A7] mt-1">
                          <Star size={12} /> Dirección principal
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(address)}
                      className="p-2 text-gray-400 hover:text-[#0066FF]"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(address.id)}
                      className="p-2 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                {!address.isDefault && (
                  <button
                    onClick={() => handleSetDefault(address.id)}
                    className="mt-3 text-sm text-[#0066FF] hover:underline"
                  >
                    Establecer como principal
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center mb-6">
            <MapPin className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">No tenés direcciones guardadas</p>
          </div>
        )}

        {showForm ? (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-[#002D58] mb-6">
              {editingId ? 'Editar Dirección' : 'Nueva Dirección'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Calle</label>
                  <input
                    type="text"
                    value={formData.street}
                    onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00C9A7] outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
                  <input
                    type="text"
                    value={formData.number}
                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00C9A7] outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ciudad</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00C9A7] outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Código Postal</label>
                  <input
                    type="text"
                    value={formData.zipCode}
                    onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00C9A7] outline-none"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={formData.isDefault}
                  onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                  className="w-4 h-4 text-[#00C9A7] rounded"
                />
                <label htmlFor="isDefault" className="text-sm text-gray-700">
                  Establecer como principal
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#00C9A7] text-white py-2 px-4 rounded-lg hover:bg-[#00b894]"
                >
                  {editingId ? 'Guardar' : 'Agregar'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <button
            onClick={() => setShowForm(true)}
            className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            Agregar Dirección
          </button>
        )}
      </div>
    </div>
  );
}
