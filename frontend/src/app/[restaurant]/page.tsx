"use client";

import { motion } from "framer-motion";
import { 
  Search, 
  ShoppingCart, 
  User,
  MapPin,
  Clock,
  Star,
  Plus,
  ChevronRight,
  UtensilsCrossed,
  Loader2
} from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { getRestaurantMenu, RestaurantMenu, MenuCategory, MenuProduct } from "@/services/menu.service";
import { addToCart, getCartSummary } from "@/services/cart.service";
import Link from "next/link";
import Image from "next/image";

const defaultRestaurant = {
  name: "Cargando...",
  slug: "",
  rating: 4.8,
  reviews: 234,
  deliveryTime: "25-35 min",
  deliveryFee: 450,
  minOrder: 1000,
  image: "🍽️",
  address: ""
};

export default function ClientMenuPage({ params }: { params: { restaurant: string } }) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [menu, setMenu] = useState<RestaurantMenu | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMenu() {
      try {
        const data = await getRestaurantMenu(params.restaurant);
        setMenu(data);
        if (data.categories.length > 0) {
          setActiveCategory(data.categories[0].id);
        }
      } catch (err) {
        console.error("Error loading menu:", err);
        setError("No se pudo cargar el menú");
      } finally {
        setLoading(false);
      }
    }
    loadMenu();
  }, [params.restaurant]);

  useEffect(() => {
    const summary = getCartSummary(params.restaurant);
    setCartCount(summary.itemCount);
    setCartTotal(summary.subtotal);

    const onStorageChange = () => {
      const nextSummary = getCartSummary(params.restaurant);
      setCartCount(nextSummary.itemCount);
      setCartTotal(nextSummary.subtotal);
    };

    window.addEventListener('storage', onStorageChange);
    return () => window.removeEventListener('storage', onStorageChange);
  }, [params.restaurant]);

  const handleAddToCart = (product: MenuProduct) => {
    const summary = addToCart(params.restaurant, {
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
    });
    setCartCount(summary.itemCount);
    setCartTotal(summary.subtotal);
  };

  const restaurant = menu ? {
    name: menu.restaurantName,
    slug: params.restaurant,
    rating: 4.8,
    reviews: 234,
    deliveryTime: "25-35 min",
    deliveryFee: 450,
    minOrder: 1000,
    image: "🍽️",
    address: ""
  } : defaultRestaurant;

  const categories: MenuCategory[] = menu?.categories || [];
  const products: MenuProduct[] = menu?.products || [];

  const filteredProducts = products.filter(p => 
    activeCategory && p.categoryId === activeCategory &&
    (p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.description?.toLowerCase() || "").includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-white">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-[#00C9A7] mx-auto mb-4" />
          <p className="text-slate-500">Cargando menú...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-white">
        <div className="text-center px-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">😕</span>
          </div>
          <h2 className="text-xl font-bold text-[#002D58] mb-2">Ups!</h2>
          <p className="text-slate-500">{error}</p>
          <p className="text-sm text-slate-400 mt-2">Restaurante: {params.restaurant}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white pb-24">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        {/* Restaurant Banner */}
        <div className="relative h-40 bg-gradient-to-br from-[#00C9A7] to-[#0066FF]">
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-8xl">{restaurant.image}</span>
          </div>
        </div>
        
        {/* Restaurant Info */}
        <div className="px-4 -mt-8 relative z-10">
          <div className="bg-white rounded-3xl p-6 shadow-lg">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-[#002D58] mb-1">{restaurant.name}</h1>
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                    {restaurant.rating} ({restaurant.reviews} reseñas)
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {restaurant.deliveryTime}
                  </span>
                </div>
              </div>
              <button className="p-3 bg-slate-100 rounded-xl">
                <User className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
              <MapPin className="w-4 h-4" />
              {restaurant.address}
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Buscar en el menú..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#00C9A7]/20"
              />
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="px-4 py-4 bg-white overflow-x-auto">
          <div className="flex gap-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-full whitespace-nowrap transition-all",
                  activeCategory === cat.id 
                    ? "bg-[#002D58] text-white" 
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                <span>{cat.icon || "🍽️"}</span>
                <span className="font-medium text-sm">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Products Grid */}
      <main className="px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#002D58]">
            {categories.find(c => c.id === activeCategory)?.name || "Menú"}
          </h2>
          <span className="text-sm text-slate-500">{filteredProducts.length} productos</span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-500">No hay productos en esta categoría</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
              >
                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    width={400}
                    height={128}
                    className="h-32 w-full object-cover"
                  />
                ) : (
                  <div className="h-32 bg-slate-100 flex items-center justify-center text-5xl">
                    🍽️
                  </div>
                )}
                <div className="p-4">
                  {product.isPopular && (
                    <span className="text-xs font-bold text-[#F59E0B] bg-[#F59E0B]/10 px-2 py-0.5 rounded-full">
                      ⭐ Popular
                    </span>
                  )}
                  <h3 className="font-bold text-[#002D58] mt-2">{product.name}</h3>
                  <p className="text-sm text-slate-500 mt-1">{product.description}</p>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-lg font-bold text-[#002D58]">
                      ${product.price.toLocaleString('es-AR')}
                    </span>
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="w-10 h-10 bg-[#00C9A7] rounded-full flex items-center justify-center text-white"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Floating Cart Button */}
      {cartCount > 0 && (
        <motion.div 
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-6 left-4 right-4"
        >
          <Link href={`/${params.restaurant}/cart`}>
            <button className="w-full bg-[#002D58] text-white py-4 rounded-2xl shadow-xl flex items-center justify-between px-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <span className="font-bold">Ver Carrito</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold">${cartTotal.toLocaleString('es-AR')}</span>
                <ChevronRight className="w-5 h-5" />
              </div>
            </button>
          </Link>
        </motion.div>
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-4 flex items-center justify-around">
        <button className="flex flex-col items-center gap-1 text-[#00C9A7]">
          <UtensilsCrossed className="w-6 h-6" />
          <span className="text-xs font-medium">Menú</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-400">
          <MapPin className="w-6 h-6" />
          <span className="text-xs font-medium">Mi Mesa</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-400">
          <ShoppingCart className="w-6 h-6" />
          <span className="text-xs font-medium">Pedidos</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-400">
          <User className="w-6 h-6" />
          <span className="text-xs font-medium">Perfil</span>
        </button>
      </nav>
    </div>
  );
}
