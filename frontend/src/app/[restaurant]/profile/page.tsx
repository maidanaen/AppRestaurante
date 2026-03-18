'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getProfile, updateProfile } from '@/services/auth.service';
import { Loader2, Save, User } from 'lucide-react';

export default function ProfilePage({ params }: { params: Promise<{ restaurant: string }> }) {
  const router = useRouter();
  const { client, isAuthenticated, updateClient, logout } = useAuth();
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const restaurantSlug = React.use(params).restaurant;

  useEffect(() => {
    if (!isAuthenticated) {
      router.push(`/${restaurantSlug}/login`);
      return;
    }

    const loadProfile = async () => {
      try {
        const profile = await getProfile(restaurantSlug);
        setFormData({ name: profile.name, phone: profile.phone || '' });
      } catch (error) {
        console.error('Error loading profile:', error);
      }
    };

    if (client) {
      setFormData({ name: client.name, phone: client.phone || '' });
    }
    loadProfile();
  }, [isAuthenticated, client, router, restaurantSlug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccess('');

    try {
      const updated = await updateProfile(restaurantSlug, {
        name: formData.name,
        phone: formData.phone || undefined,
      });
      updateClient(updated);
      setSuccess('Perfil actualizado correctamente');
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push(`/${restaurantSlug}`);
  };

  if (!client) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-[#00C9A7]" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-gradient-to-r from-[#002D58] to-[#0066FF] text-white p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
            <User size={32} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{client.name}</h1>
            <p className="text-white/80">{client.email}</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-6">
        {success && (
          <div className="bg-green-50 text-green-600 p-4 rounded-lg mb-6">
            {success}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-[#002D58] mb-6">
            Información Personal
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre completo
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00C9A7] focus:border-transparent outline-none transition"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={client.email}
                disabled
                className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
              />
              <p className="text-xs text-gray-500 mt-1">El email no se puede cambiar</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teléfono
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00C9A7] focus:border-transparent outline-none transition"
                placeholder="+54 9 11 1234 5678"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full bg-[#00C9A7] hover:bg-[#00b894] text-white font-bold py-3 px-4 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Guardando...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Guardar Cambios
                </>
              )}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-[#002D58] mb-6">
            Mis Direcciones
          </h2>
          <button
            onClick={() => router.push(`/${restaurantSlug}/addresses`)}
            className="w-full border-2 border-[#0066FF] text-[#0066FF] hover:bg-[#0066FF] hover:text-white font-bold py-3 px-4 rounded-lg transition"
          >
            Gestionar Direcciones
          </button>
        </div>

        <div className="mt-6">
          <button
            onClick={handleLogout}
            className="w-full border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white font-bold py-3 px-4 rounded-lg transition"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </div>
  );
}
