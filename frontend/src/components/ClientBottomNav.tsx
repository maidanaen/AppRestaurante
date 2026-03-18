'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Home, ShoppingCart, User, History } from 'lucide-react';

export default function ClientBottomNav({ restaurantSlug }: { restaurantSlug: string }) {
  const pathname = usePathname();
  const { isAuthenticated, client } = useAuth();

  const isActive = (path: string) => pathname === `/${restaurantSlug}${path}`;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 pb-safe">
      <div className="flex justify-around items-center max-w-md mx-auto">
        <Link
          href={`/${restaurantSlug}`}
          className={`flex flex-col items-center p-2 rounded-lg transition ${
            isActive('') ? 'text-[#00C9A7]' : 'text-gray-500'
          }`}
        >
          <Home size={24} />
          <span className="text-xs mt-1">Menú</span>
        </Link>

        <Link
          href={`/${restaurantSlug}/cart`}
          className={`flex flex-col items-center p-2 rounded-lg transition ${
            isActive('/cart') ? 'text-[#00C9A7]' : 'text-gray-500'
          }`}
        >
          <ShoppingCart size={24} />
          <span className="text-xs mt-1">Carrito</span>
        </Link>

        <Link
          href={`/${restaurantSlug}/orders`}
          className={`flex flex-col items-center p-2 rounded-lg transition ${
            isActive('/orders') ? 'text-[#00C9A7]' : 'text-gray-500'
          }`}
        >
          <History size={24} />
          <span className="text-xs mt-1">Pedidos</span>
        </Link>

        {isAuthenticated ? (
          <Link
            href={`/${restaurantSlug}/profile`}
            className={`flex flex-col items-center p-2 rounded-lg transition ${
              isActive('/profile') ? 'text-[#00C9A7]' : 'text-gray-500'
            }`}
          >
            <div className="w-6 h-6 rounded-full bg-[#00C9A7] flex items-center justify-center text-white text-xs font-bold">
              {client?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className="text-xs mt-1">Perfil</span>
          </Link>
        ) : (
          <Link
            href={`/${restaurantSlug}/login`}
            className={`flex flex-col items-center p-2 rounded-lg transition ${
              isActive('/login') ? 'text-[#00C9A7]' : 'text-gray-500'
            }`}
          >
            <User size={24} />
            <span className="text-xs mt-1">Ingresar</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
