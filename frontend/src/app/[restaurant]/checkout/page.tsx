'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  Clock,
  MapPin,
  ChefHat,
  Home,
  ArrowRight,
  Package,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import { getOrder } from '@/services/order.service';
import { OrderItemResponse, OrderResponse } from '@/types/payment';

function getStepFromStatus(status: string): number {
  switch (status) {
    case 'Paid':
      return 1;
    case 'Preparing':
      return 2;
    case 'Ready':
      return 3;
    case 'Completed':
      return 4;
    default:
      return 1;
  }
}

export default function CheckoutPage({ params }: { params: { restaurant: string } }) {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) {
      setError('No se recibió un ID de pedido válido.');
      setIsLoading(false);
      return;
    }

    const fetchOrder = async () => {
      try {
        const data = await getOrder(params.restaurant, orderId);
        setOrder(data);
        setError(null);
      } catch {
        setError('No pudimos obtener el estado del pedido.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrder();
    const interval = setInterval(fetchOrder, 30000);
    return () => clearInterval(interval);
  }, [orderId, params.restaurant]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#00C9A7]/10 to-white flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[#00C9A7] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#00C9A7]/10 to-white flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-slate-200 text-center">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-[#002D58] mb-2">Pedido no disponible</h2>
          <p className="text-slate-500 mb-4">{error ?? 'No se encontró información del pedido.'}</p>
          <Link href={`/${params.restaurant}`}>
            <button className="w-full bg-[#002D58] text-white py-3 rounded-xl font-bold">Volver al Menú</button>
          </Link>
        </div>
      </div>
    );
  }

  const currentStep = getStepFromStatus(order.status);
  const items: OrderItemResponse[] = order.items ?? [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#00C9A7]/10 to-white pb-8">
      <div className="bg-[#002D58] text-white px-4 py-8 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.6 }}
          className="w-20 h-20 bg-[#10B981] rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <CheckCircle className="w-10 h-10" />
        </motion.div>

        <h1 className="text-2xl font-bold mb-2">¡Pedido Confirmado!</h1>
        <p className="text-white/60">Pedido #{order.orderId.slice(0, 8).toUpperCase()}</p>
      </div>

      <div className="px-4 -mt-4">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-8">
            {[
              { id: 1, label: 'Confirmado', icon: CheckCircle },
              { id: 2, label: 'Preparando', icon: ChefHat },
              { id: 3, label: 'Listo', icon: Package },
              { id: 4, label: 'Entregado', icon: Home },
            ].map((step) => (
              <div key={step.id} className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    currentStep >= step.id ? 'bg-[#00C9A7] text-white' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <step.icon className="w-6 h-6" />
                </div>
                <span
                  className={`text-xs mt-2 font-medium ${
                    currentStep >= step.id ? 'text-[#00C9A7]' : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-[#002D58]/5 rounded-xl p-4 flex items-center justify-center gap-3">
            <Clock className="w-5 h-5 text-[#002D58]" />
            <span className="font-bold text-[#002D58]">Tiempo estimado: 25-35 min</span>
          </div>
        </div>
      </div>

      <div className="p-4 mt-4">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-[#002D58] mb-4">Detalles del pedido</h3>

          <div className="space-y-3 mb-4">
            {items.map((item) => (
              <div key={`${item.productName}-${item.subtotal}`} className="flex justify-between text-sm">
                <span className="text-slate-600">
                  {item.quantity}x {item.productName}
                </span>
                <span className="font-medium">${item.subtotal.toLocaleString('es-AR')}</span>
              </div>
            ))}
          </div>

          <div className="h-px bg-slate-100 mb-4" />

          <div className="flex justify-between items-center">
            <span className="font-bold text-[#002D58]">Total pagado</span>
            <span className="text-xl font-bold text-[#002D58]">${order.total.toLocaleString('es-AR')}</span>
          </div>

          <div className="mt-4 p-3 bg-slate-50 rounded-lg">
            <p className="text-sm text-slate-600">
              <strong>Método de pago:</strong> {order.paymentMethod}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <MapPin className="w-5 h-5 text-[#0066FF]" />
            <h3 className="font-bold text-[#002D58]">Entrega</h3>
          </div>
          <p className="text-slate-600">
            {order.status === 'Completed'
              ? 'Pedido entregado.'
              : 'Pedido en preparación o reparto. Te notificaremos los cambios de estado.'}
          </p>
        </div>
      </div>

      <div className="p-4">
        <Link href={`/${params.restaurant}`}>
          <button className="w-full bg-[#002D58] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2">
            Volver al Menú
            <ArrowRight className="w-5 h-5" />
          </button>
        </Link>
      </div>
    </div>
  );
}
