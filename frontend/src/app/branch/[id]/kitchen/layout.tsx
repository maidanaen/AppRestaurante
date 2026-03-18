"use client";

import { 
  ChefHat, 
  ArrowLeft,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function KitchenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-[#00C9A7]/5">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#00C9A7]/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 w-80 h-80 rounded-full bg-[#0066FF]/10 blur-3xl" />
      </div>

      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          <Link 
            href={`/branch/${id}/dashboard`}
            className="w-11 h-11 rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50 transition-all"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#00C9A7] to-[#0066FF] flex items-center justify-center shadow-md shadow-[#00C9A7]/20">
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold text-[#002D58]">Centro de Cocina</h1>
              <p className="text-xs md:text-sm text-slate-500">Panel operativo en tiempo real</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-full bg-[#00C9A7]/10 border border-[#00C9A7]/20 text-[#008d76] text-xs font-semibold">
            <Sparkles className="w-4 h-4" />
            Vista optimizada para cocina
          </div>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}
