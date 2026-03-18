'use client';

import { OrderResponse, OrderHistoryResponse, CreateOrderRequest } from '@/types/payment';
import { apiClient, buildRestaurantSlugHeaders } from '@/services/http/api-client';

export async function createOrder(
  restaurantSlug: string,
  data: CreateOrderRequest
): Promise<OrderResponse> {
  const response = await apiClient.post('/orders', data, {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
  return response.data;
}

export async function getMyOrders(restaurantSlug: string): Promise<OrderHistoryResponse[]> {
  const response = await apiClient.get('/orders/me', {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
  return response.data;
}

export async function getOrder(
  restaurantSlug: string,
  orderId: string
): Promise<OrderResponse> {
  const response = await apiClient.get(`/orders/${orderId}`, {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
  return response.data;
}
