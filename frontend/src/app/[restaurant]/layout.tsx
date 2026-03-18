'use client';

import React, { ReactNode } from 'react';
import { AuthProvider } from '@/contexts/AuthContext';
import ClientBottomNav from '@/components/ClientBottomNav';

export default function RestaurantLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ restaurant: string }>;
}) {
  // Next.js 16 - params is a Promise
  const restaurantSlug = React.use(params).restaurant;

  return (
    <AuthProvider restaurantSlug={restaurantSlug}>
      <div className="min-h-screen bg-gray-50">
        {children}
        <ClientBottomNav restaurantSlug={restaurantSlug} />
      </div>
    </AuthProvider>
  );
}
