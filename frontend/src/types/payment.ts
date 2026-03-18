// Payment types
export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface CreateOrderRequest {
  items: OrderItem[];
  deliveryType: 'Pickup' | 'Delivery';
  deliveryAddressId?: string | null;
  paymentMethod?: string;
}

export interface OrderItemResponse {
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface OrderResponse {
  orderId: string;
  status: string;
  paymentMethod: string;
  total: number;
  items?: OrderItemResponse[];
}

export interface OrderHistoryResponse {
  orderId: string;
  orderDate: string;
  status: string;
  total: number;
  itemCount: number;
  paymentMethod?: string;
  deliveryType?: string;
}
