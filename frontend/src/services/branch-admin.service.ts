import { apiClient as api } from '@/services/http/api-client';

// Types
export interface BranchOrder {
  id: string;
  orderId: string;
  orderDate: string;
  status: string;
  paymentStatus: string;
  deliveryType: string;
  total: number;
  itemCount: number;
  items: {
    productName: string;
    quantity: number;
    price: number;
    notes: string | null;
  }[];
}

export interface MenuCategory {
  id: string;
  name: string;
  description: string | null;
  products: Product[];
}

export interface BranchCategory {
  id: string;
  name: string;
  description: string | null;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isAvailable: boolean;
  categoryId?: string;
  categoryName?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  email: string;
  skills: string;
  hourlyRate: number;
  isActive: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  minQuantity: number;
  price: number;
  status?: string;
}

export interface BranchSettings {
  id: string;
  name: string;
  subdomain: string;
  isActive: boolean;
  address: string;
  phone: string;
  email: string;
  openingHours: Record<string, string>;
  delivery: {
    enabled: boolean;
    minOrder: number;
    fee: number;
  };
}

// ORDERS
export async function getBranchOrders(tenantId: string): Promise<BranchOrder[]> {
  const response = await api.get(`/branch-orders/${tenantId}`);
  return response.data;
}

export async function updateOrderStatus(tenantId: string, orderId: string, status: string): Promise<void> {
  const statusMap: Record<string, number> = {
    'Created': 0,
    'Started': 1,
    'Paid': 2,
    'Completed': 3,
    'Cancelled': 4
  };
  
  await api.put(`/branch-orders/${tenantId}/orders/${orderId}/status`, {
    Status: statusMap[status] || 0
  });
}

// MENU
export async function getBranchMenu(tenantId: string): Promise<MenuCategory[]> {
  const response = await api.get(`/branch-menu/${tenantId}`);
  return response.data;
}

export async function getBranchProducts(tenantId: string): Promise<Product[]> {
  const response = await api.get(`/branch-menu/${tenantId}/products`);
  return response.data;
}

export async function createCategory(
  tenantId: string,
  name: string,
  description?: string
): Promise<BranchCategory> {
  const response = await api.post(`/branch-menu/${tenantId}/categories`, { Name: name, Description: description });
  return response.data;
}

export async function createProduct(tenantId: string, data: {
  name: string;
  description?: string;
  price: number;
  categoryId: string;
  imageUrl?: string;
}): Promise<Product> {
  const response = await api.post(`/branch-menu/${tenantId}/products`, {
    Name: data.name,
    Description: data.description,
    Price: data.price,
    CategoryId: data.categoryId,
    ImageUrl: data.imageUrl
  });
  return response.data;
}

export async function updateProduct(tenantId: string, productId: string, data: {
  name?: string;
  description?: string;
  price?: number;
  isAvailable?: boolean;
}): Promise<Product> {
  const response = await api.put(`/branch-menu/${tenantId}/products/${productId}`, data);
  return response.data;
}

export async function deleteProduct(tenantId: string, productId: string): Promise<void> {
  await api.delete(`/branch-menu/${tenantId}/products/${productId}`);
}

// STAFF
export async function getBranchStaff(tenantId: string): Promise<StaffMember[]> {
  const response = await api.get(`/branch-staff/${tenantId}`);
  return response.data;
}

export async function createStaff(tenantId: string, data: {
  name: string;
  role: string;
  email?: string;
  skills?: string;
  hourlyRate?: number;
}): Promise<StaffMember> {
  const roleMap: Record<string, number> = {
    'Waiter': 3,
    'Kitchen': 4,
    'Manager': 2,
    'Owner': 1
  };
  
  const response = await api.post(`/branch-staff/${tenantId}`, {
    Name: data.name,
    Role: roleMap[data.role] || 3,
    Email: data.email,
    Skills: data.skills,
    HourlyRate: data.hourlyRate || 0
  });
  return response.data;
}

export async function updateStaff(tenantId: string, staffId: string, data: {
  name?: string;
  role?: string;
  skills?: string;
  hourlyRate?: number;
  isActive?: boolean;
}): Promise<StaffMember> {
  const roleMap: Record<string, number> = {
    'Waiter': 3,
    'Kitchen': 4,
    'Manager': 2,
    'Owner': 1
  };
  
  const response = await api.put(`/branch-staff/${tenantId}/${staffId}`, {
    Name: data.name,
    Role: data.role ? roleMap[data.role] : undefined,
    Skills: data.skills,
    HourlyRate: data.hourlyRate,
    IsActive: data.isActive
  });
  return response.data;
}

export async function deleteStaff(tenantId: string, staffId: string): Promise<void> {
  await api.delete(`/branch-staff/${tenantId}/${staffId}`);
}

// INVENTORY
export async function getBranchInventory(tenantId: string): Promise<InventoryItem[]> {
  const response = await api.get(`/branch-inventory/${tenantId}`);
  return response.data;
}

export async function createInventoryItem(tenantId: string, data: {
  name: string;
  quantity: number;
  unit: string;
  minQuantity: number;
  price: number;
}): Promise<InventoryItem> {
  const response = await api.post(`/branch-inventory/${tenantId}`, data);
  return response.data;
}

export async function updateInventoryItem(tenantId: string, itemId: string, data: {
  quantity?: number;
  minQuantity?: number;
  price?: number;
}): Promise<InventoryItem> {
  const response = await api.put(`/branch-inventory/${tenantId}/${itemId}`, data);
  return response.data;
}

export async function deleteInventoryItem(tenantId: string, itemId: string): Promise<void> {
  await api.delete(`/branch-inventory/${tenantId}/${itemId}`);
}

// MENU - Delete category
export async function deleteCategory(tenantId: string, categoryId: string): Promise<void> {
  await api.delete(`/branch-menu/${tenantId}/categories/${categoryId}`);
}

// SETTINGS
export async function getBranchSettings(tenantId: string): Promise<BranchSettings> {
  const response = await api.get(`/branchsettings/${tenantId}`);
  return response.data;
}

export async function updateBranchSettings(tenantId: string, data: {
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
}): Promise<{ id: string; name: string; message: string }> {
  const response = await api.put(`/branchsettings/${tenantId}`, data);
  return response.data;
}

export default api;
