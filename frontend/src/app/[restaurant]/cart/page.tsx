"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  MapPin,
  CreditCard,
  Banknote,
  Send,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { createOrder } from "@/services/order.service";
import {
  CartItem,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItemQuantity,
} from "@/services/cart.service";

const restaurantSettings = {
  deliveryFee: 450,
  minOrder: 1000,
  deliveryTime: "25-35 min",
};

function getErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  return "No se pudo crear el pedido. Intenta nuevamente.";
}

export default function CartPage({ params }: { params: { restaurant: string } }) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [deliveryType, setDeliveryType] = useState<"pickup" | "delivery">("pickup");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "transfer">("cash");
  const [isProcessing, setIsProcessing] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    setCartItems(getCart(params.restaurant));
  }, [params.restaurant]);

  const subtotal = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cartItems]
  );
  const delivery = deliveryType === "delivery" ? restaurantSettings.deliveryFee : 0;
  const total = subtotal + delivery;

  const handleQuantityChange = (productId: string, quantity: number) => {
    const summary = updateCartItemQuantity(params.restaurant, productId, quantity);
    setCartItems(summary.items);
  };

  const handleRemoveItem = (productId: string) => {
    const summary = removeCartItem(params.restaurant, productId);
    setCartItems(summary.items);
  };

  const handleCheckout = async () => {
    setCheckoutError(null);

    if (!isAuthenticated) {
      router.push(`/${params.restaurant}/login?redirect=/${params.restaurant}/cart`);
      return;
    }

    if (cartItems.length === 0) {
      setCheckoutError("Tu carrito está vacío.");
      return;
    }

    if (deliveryType === "delivery" && !deliveryAddress.trim()) {
      setCheckoutError("Debes ingresar una dirección de entrega.");
      return;
    }

    setIsProcessing(true);

    try {
      const order = await createOrder(params.restaurant, {
        items: cartItems.map((item) => ({
          productId: item.productId,
          productName: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
        deliveryType: deliveryType === "delivery" ? "Delivery" : "Pickup",
        deliveryAddressId: null,
        paymentMethod,
      });

      clearCart(params.restaurant);
      setCartItems([]);
      router.push(`/${params.restaurant}/checkout?orderId=${order.orderId}`);
    } catch (error) {
      setCheckoutError(getErrorMessage(error));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="px-4 py-4 flex items-center gap-4">
          <Link href={`/${params.restaurant}`} className="p-2 -ml-2">
            <ArrowLeft className="w-6 h-6 text-slate-600" />
          </Link>
          <h1 className="text-xl font-bold text-[#002D58]">Tu Carrito</h1>
          <span className="ml-auto bg-[#00C9A7]/10 text-[#00C9A7] text-sm font-bold px-3 py-1 rounded-full">
            {cartItems.length} items
          </span>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {cartItems.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200">
            <ShoppingCart className="w-10 h-10 mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500 mb-4">Tu carrito está vacío.</p>
            <Link href={`/${params.restaurant}`} className="text-[#0066FF] font-semibold">
              Ir al menú
            </Link>
          </div>
        ) : (
          cartItems.map((item, i) => (
            <motion.div
              key={item.productId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl p-4 shadow-sm"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center text-2xl">
                  {item.imageUrl ? "🖼️" : "🍽️"}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-[#002D58]">{item.name}</h3>
                      {item.notes && (
                        <p className="text-xs text-[#F59E0B] bg-[#F59E0B]/10 px-2 py-0.5 rounded mt-1 inline-block">
                          {item.notes}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.productId)}
                      className="p-2 rounded-lg hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <span className="font-bold text-[#002D58]">
                      ${(item.price * item.quantity).toLocaleString("es-AR")}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                        className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-semibold min-w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                        className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <div className="p-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-bold text-[#002D58] mb-4">¿Cómo lo recibís?</h3>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setDeliveryType("pickup")}
              className={`p-4 rounded-xl border-2 transition-all text-left ${
                deliveryType === "pickup" ? "border-[#00C9A7] bg-[#00C9A7]/5" : "border-slate-200"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-[#00C9A7]/10 flex items-center justify-center mb-2">
                <ShoppingCart className="w-5 h-5 text-[#00C9A7]" />
              </div>
              <p className="font-bold text-[#002D58]">Retiro en local</p>
              <p className="text-xs text-slate-500">20-30 min</p>
            </button>

            <button
              onClick={() => setDeliveryType("delivery")}
              className={`p-4 rounded-xl border-2 transition-all text-left ${
                deliveryType === "delivery" ? "border-[#00C9A7] bg-[#00C9A7]/5" : "border-slate-200"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-[#0066FF]/10 flex items-center justify-center mb-2">
                <MapPin className="w-5 h-5 text-[#0066FF]" />
              </div>
              <p className="font-bold text-[#002D58]">Delivery</p>
              <p className="text-xs text-slate-500">{restaurantSettings.deliveryTime}</p>
            </button>
          </div>

          {deliveryType === "delivery" && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <label className="text-sm font-semibold text-slate-600 block mb-2">
                Dirección de entrega
              </label>
              <input
                type="text"
                value={deliveryAddress}
                onChange={(event) => setDeliveryAddress(event.target.value)}
                placeholder="Ingresa tu dirección completa"
                className="w-full px-4 py-3 bg-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#00C9A7]/20"
              />
            </div>
          )}
        </div>
      </div>

      <div className="p-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-bold text-[#002D58] mb-4">¿Cómo vas a pagar?</h3>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setPaymentMethod("cash")}
              className={`p-4 rounded-xl border-2 transition-all text-left ${
                paymentMethod === "cash" ? "border-[#00C9A7] bg-[#00C9A7]/5" : "border-slate-200"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center mb-2">
                <Banknote className="w-5 h-5 text-green-600" />
              </div>
              <p className="font-bold text-[#002D58]">Efectivo</p>
              <p className="text-xs text-slate-500">Al recibir</p>
            </button>

            <button
              onClick={() => setPaymentMethod("transfer")}
              className={`p-4 rounded-xl border-2 transition-all text-left ${
                paymentMethod === "transfer" ? "border-[#00C9A7] bg-[#00C9A7]/5" : "border-slate-200"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center mb-2">
                <Send className="w-5 h-5 text-blue-600" />
              </div>
              <p className="font-bold text-[#002D58]">Transferencia</p>
              <p className="text-xs text-slate-500">Previa a la entrega</p>
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 pb-28">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="space-y-3 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-medium text-[#002D58]">${subtotal.toLocaleString("es-AR")}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Costo de delivery</span>
              <span className="font-medium text-[#002D58]">
                {delivery === 0 ? "Gratis" : `$${delivery.toLocaleString("es-AR")}`}
              </span>
            </div>
            <div className="h-px bg-slate-100" />
            <div className="flex justify-between">
              <span className="font-bold text-[#002D58]">Total</span>
              <span className="text-xl font-bold text-[#002D58]">${total.toLocaleString("es-AR")}</span>
            </div>
          </div>

          {checkoutError && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {checkoutError}
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={isProcessing || cartItems.length === 0 || total < restaurantSettings.minOrder}
            className="w-full bg-gradient-to-r from-[#00C9A7] to-[#00B894] py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Procesando...
              </>
            ) : (
              <>
                <CreditCard className="w-5 h-5" />
                Confirmar Pedido
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
