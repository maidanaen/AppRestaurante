"use client";

import { motion } from "framer-motion";
import { Utensils, QrCode, LayoutDashboard, Zap, Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Background Gradient Mesh */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#00C9A7]/5 via-white to-[#0066FF]/5" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#00C9A7]/10 via-transparent to-transparent" />
      
      <div className="container relative z-10 px-6 py-12 mx-auto">
        {/* Header */}
        <header className="flex items-center justify-between mb-20 glass p-4 rounded-2xl mx-auto max-w-6xl">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 pl-2"
          >
            {/* Logo Icon - Squircle with gradient */}
            <div className="w-10 h-10 rounded-[18px] bg-gradient-to-br from-[#00C9A7] to-[#0066FF] flex items-center justify-center shadow-lg shadow-[#00C9A7]/25">
              <Utensils className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight font-display text-[#002D58]">
              Order<span className="text-[#00C9A7]">By</span> <span className="text-[#0066FF]">App</span>
            </span>
          </motion.div>

          <nav className="hidden md:block">
            <ul className="flex items-center gap-8 text-sm font-medium text-[#64748B]">
              <li className="hover:text-[#002D58] transition-colors cursor-pointer">Producto</li>
              <li className="hover:text-[#002D58] transition-colors cursor-pointer">Precios</li>
              <li className="hover:text-[#002D58] transition-colors cursor-pointer">Contacto</li>
              <li className="pl-4">
                <Link href="/admin/dashboard" className="px-6 py-2.5 rounded-xl bg-[#002D58] text-white font-semibold hover:bg-[#002D58]/90 transition-all inline-block">
                  Acceder
                </Link>
              </li>
            </ul>
          </nav>
        </header>

        {/* Hero Section */}
        <section className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00C9A7]/10 border border-[#00C9A7]/20 text-[#00C9A7] text-xs font-bold uppercase tracking-widest mb-6">
              <Sparkles className="w-3 h-3" /> Sistema SaaS Premium
            </div>
            
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 font-display leading-[0.95] tracking-tight text-[#002D58]">
              La gestión de tu <br />
              <span className="text-gradient">
                restaurante ideal.
              </span>
            </h1>
            
            <p className="text-lg text-[#64748B] mb-10 max-w-lg leading-relaxed font-medium">
              Controlá pedidos, inventario y personal con inteligencia artificial. 
              Una plataforma todo-en-uno diseñada para hacer crecer tu negocio.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="/admin/dashboard" className="btn-gradient px-8 py-4 rounded-2xl flex items-center gap-2 hover:gap-3 transition-all">
                Comenzar Gratis <ArrowRight className="w-5 h-5" />
              </Link>
              <button className="px-8 py-4 rounded-2xl border-2 border-[#E2E8F0] font-semibold hover:border-[#002D58] hover:text-[#002D58] transition-all">
                Ver Demo
              </button>
            </div>

            {/* Trust Badges */}
            <div className="flex items-center gap-8 mt-12 pt-8 border-t border-[#E2E8F0]">
              <div className="text-center">
                <p className="text-3xl font-bold text-[#002D58]">500+</p>
                <p className="text-sm text-[#64748B]">Restaurantes</p>
              </div>
              <div className="w-px h-12 bg-[#E2E8F0]" />
              <div className="text-center">
                <p className="text-3xl font-bold text-[#002D58]">99.9%</p>
                <p className="text-sm text-[#64748B]">Uptime</p>
              </div>
              <div className="w-px h-12 bg-[#E2E8F0]" />
              <div className="text-center">
                <p className="text-3xl font-bold text-[#002D58]">24/7</p>
                <p className="text-sm text-[#64748B]">Soporte</p>
              </div>
            </div>
          </motion.div>

          {/* Feature Cards */}
          <motion.div
            initial={{ opacity: 0, rotateY: 20 }}
            animate={{ opacity: 1, rotateY: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: QrCode, label: "Pedidos QR", desc: "Sin contacto", color: "from-[#00C9A7]/10 to-[#00C9A7]/5", iconColor: "text-[#00C9A7]" },
                { icon: LayoutDashboard, label: "Dashboard", desc: "Tiempo real", color: "from-[#0066FF]/10 to-[#0066FF]/5", iconColor: "text-[#0066FF]" },
                { icon: Utensils, label: "Menú Digital", desc: "Actualizable", color: "from-[#002D58]/10 to-[#002D58]/5", iconColor: "text-[#002D58]" },
                { icon: Zap, label: "Kitchen Display", desc: "Sistema KDS", color: "from-[#F59E0B]/10 to-[#F59E0B]/5", iconColor: "text-[#F59E0B]" }
              ].map((item, i) => (
                <motion.div 
                  key={i} 
                  whileHover={{ y: -5 }}
                  className={cn(
                    "p-6 rounded-3xl border border-[#E2E8F0] bg-gradient-to-br transition-all cursor-pointer hover:shadow-xl hover:border-transparent",
                    item.color
                  )}
                >
                  <div className={cn("w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-4", item.iconColor)}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#002D58] mb-1">{item.label}</h3>
                  <p className="text-sm text-[#64748B]">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="mt-24 pt-8 border-t border-[#E2E8F0] text-center text-[#64748B] text-sm">
          <p>© 2024 OrderBy App. Todos los derechos reservados.</p>
        </footer>
      </div>
    </main>
  );
}
