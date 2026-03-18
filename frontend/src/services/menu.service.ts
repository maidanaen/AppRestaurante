'use client';

import { apiClient } from '@/services/http/api-client';

export interface MenuCategory {
  id: string;
  name: string;
  icon?: string;
}

export interface MenuProduct {
  id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  categoryId: string;
  isPopular: boolean;
}

export interface RestaurantMenu {
  restaurantId: string;
  restaurantName: string;
  categories: MenuCategory[];
  products: MenuProduct[];
}

export async function getRestaurantMenu(restaurantId: string): Promise<RestaurantMenu> {
  const response = await apiClient.get(`/menu/${restaurantId}`);
  return response.data;
}
