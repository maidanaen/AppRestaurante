'use client';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string | null;
  notes?: string;
}

export interface CartSummary {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
}

function getCartKey(restaurantSlug: string) {
  return `cart:${restaurantSlug}`;
}

function isBrowser() {
  return typeof window !== 'undefined';
}

export function getCart(restaurantSlug: string): CartItem[] {
  if (!isBrowser()) return [];
  const raw = localStorage.getItem(getCartKey(restaurantSlug));
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as CartItem[];
    return parsed.filter((item) => item.quantity > 0);
  } catch {
    return [];
  }
}

export function saveCart(restaurantSlug: string, items: CartItem[]) {
  if (!isBrowser()) return;
  localStorage.setItem(getCartKey(restaurantSlug), JSON.stringify(items));
}

export function getCartSummary(restaurantSlug: string): CartSummary {
  const items = getCart(restaurantSlug);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { items, itemCount, subtotal };
}

export function addToCart(
  restaurantSlug: string,
  item: Omit<CartItem, 'quantity'>,
  quantity = 1
) {
  const current = getCart(restaurantSlug);
  const index = current.findIndex((entry) => entry.productId === item.productId);

  if (index >= 0) {
    current[index] = {
      ...current[index],
      quantity: current[index].quantity + quantity,
    };
  } else {
    current.push({ ...item, quantity });
  }

  saveCart(restaurantSlug, current);
  return getCartSummary(restaurantSlug);
}

export function updateCartItemQuantity(
  restaurantSlug: string,
  productId: string,
  quantity: number
) {
  const current = getCart(restaurantSlug);
  const updated = current
    .map((item) => (item.productId === productId ? { ...item, quantity } : item))
    .filter((item) => item.quantity > 0);

  saveCart(restaurantSlug, updated);
  return getCartSummary(restaurantSlug);
}

export function removeCartItem(restaurantSlug: string, productId: string) {
  const current = getCart(restaurantSlug);
  const updated = current.filter((item) => item.productId !== productId);
  saveCart(restaurantSlug, updated);
  return getCartSummary(restaurantSlug);
}

export function clearCart(restaurantSlug: string) {
  if (!isBrowser()) return;
  localStorage.removeItem(getCartKey(restaurantSlug));
}
