"use client";

import { Users } from "lucide-react";

export default function StaffPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-[#002D58] mb-2">Gestión de Personal</h1>
        <p className="text-slate-500">Administra los empleados de la plataforma.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Users className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-xl font-bold text-slate-500 mb-2">Próximamente</h3>
        <p className="text-slate-400">Esta funcionalidad está en desarrollo.</p>
      </div>
    </div>
  );
}
