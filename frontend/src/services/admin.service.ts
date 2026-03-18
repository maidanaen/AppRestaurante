import { apiClient as api } from '@/services/http/api-client';

export interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  isActive: boolean;
  createdAt: string;
  restaurantCount?: number;
}

export interface DashboardStats {
  totalTenants: number;
  activeTenants: number;
  totalRestaurants: number;
  activeRestaurants: number;
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
}

export interface RecentRestaurant {
  id: string;
  name: string;
  address: string;
  tenantId: string;
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  maxRestaurants: number;
  maxTables: number;
  maxUsers: number;
  maxProducts: number;
  hasAnalytics: boolean;
  hasAdvancedReporting: boolean;
}

// Dashboard Stats
export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await api.get('/dashboard/stats');
  return response.data;
}

// Tenants (Restaurants)
export async function getTenants(): Promise<Tenant[]> {
  const response = await api.get('/tenants');
  return response.data;
}

export async function getTenant(id: string): Promise<Tenant> {
  const response = await api.get(`/tenants/${id}`);
  return response.data;
}

export async function createTenant(data: { name: string; subdomain: string }): Promise<Tenant> {
  const response = await api.post('/tenants', data);
  return response.data;
}

export async function updateTenant(id: string, data: { name?: string; subdomain?: string; isActive?: boolean }): Promise<Tenant> {
  const response = await api.put(`/tenants/${id}`, data);
  return response.data;
}

export async function deleteTenant(id: string): Promise<void> {
  await api.delete(`/tenants/${id}`);
}

// Recent Restaurants for dashboard
export async function getRecentRestaurants(): Promise<RecentRestaurant[]> {
  const response = await api.get('/dashboard/recent-restaurants');
  return response.data;
}

// Subscription Plans
export async function getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  const response = await api.get('/subscription-plans');
  return response.data;
}

export async function createSubscriptionPlan(
  data: Omit<SubscriptionPlan, 'id'>
): Promise<SubscriptionPlan> {
  const response = await api.post('/subscription-plans', data);
  return response.data;
}

export async function updateSubscriptionPlan(
  id: string,
  data: Omit<SubscriptionPlan, 'id'>
): Promise<SubscriptionPlan> {
  const response = await api.put(`/subscription-plans/${id}`, data);
  return response.data;
}

export async function deleteSubscriptionPlan(id: string): Promise<void> {
  await api.delete(`/subscription-plans/${id}`);
}

export default api;
