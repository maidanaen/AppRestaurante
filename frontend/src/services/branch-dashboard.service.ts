import { apiClient as api } from '@/services/http/api-client';

export interface BranchStats {
  todayOrders: number;
  todayRevenue: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  completedOrders: number;
}

export interface BranchOrder {
  id: string;
  orderId: string;
  orderDate: string;
  status: string;
  paymentStatus: string;
  total: number;
  itemCount: number;
  items: {
    productName: string;
    quantity: number;
    price: number;
  }[];
}

export interface PopularProduct {
  name: string;
  orderCount: number;
  revenue: number;
}

// Get branch dashboard stats
export async function getBranchStats(restaurantId: string): Promise<BranchStats> {
  const response = await api.get(`/dashboard/branch/${restaurantId}`);
  return response.data;
}

// Get recent orders for branch
export async function getBranchOrders(restaurantId: string): Promise<BranchOrder[]> {
  const response = await api.get(`/dashboard/branch/${restaurantId}/orders`);
  return response.data;
}

// Get popular products for branch
export async function getPopularProducts(restaurantId: string): Promise<PopularProduct[]> {
  const response = await api.get(`/dashboard/branch/${restaurantId}/popular-products`);
  return response.data;
}

export default api;
