'use client';

import {
  AuthResponse,
  Client,
  Address,
  RegisterRequest,
  LoginRequest,
  UpdateProfileRequest,
  CreateAddressRequest,
  UpdateAddressRequest,
} from '@/types/auth';
import {
  ACCESS_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
  CLIENT_KEY,
  RESTAURANT_SLUG_KEY,
  apiClient,
  buildRestaurantSlugHeaders,
  setStoredRestaurantSlug,
} from '@/services/http/api-client';

// Auth functions
export async function register(
  restaurantSlug: string,
  data: RegisterRequest
): Promise<AuthResponse> {
  const response = await apiClient.post(`/clients/register`, data, {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
  const authResponse = response.data;
  saveAuthData(authResponse, restaurantSlug);
  return authResponse;
}

export async function login(
  restaurantSlug: string,
  data: LoginRequest
): Promise<AuthResponse> {
  const response = await apiClient.post(`/clients/login`, data, {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
  const authResponse = response.data;
  saveAuthData(authResponse, restaurantSlug);
  return authResponse;
}

export async function refreshToken(restaurantSlug: string): Promise<AuthResponse> {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refreshToken) {
    throw new Error('No refresh token');
  }
  const response = await apiClient.post(`/clients/refresh`, { refreshToken }, {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
  const authResponse = response.data;
  saveAuthData(authResponse, restaurantSlug);
  return authResponse;
}

export async function getProfile(restaurantSlug: string): Promise<Client> {
  const response = await apiClient.get(`/clients/me`, {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
  return response.data;
}

export async function updateProfile(
  restaurantSlug: string,
  data: UpdateProfileRequest
): Promise<Client> {
  const response = await apiClient.put(`/clients/me`, data, {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
  const client = response.data;
  // Update stored client data
  const storedClient = localStorage.getItem(CLIENT_KEY);
  if (storedClient) {
    const parsed = JSON.parse(storedClient);
    localStorage.setItem(CLIENT_KEY, JSON.stringify({ ...parsed, ...client }));
  }
  return client;
}

export async function getAddresses(restaurantSlug: string): Promise<Address[]> {
  const response = await apiClient.get(`/clients/me/addresses`, {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
  return response.data;
}

export async function createAddress(
  restaurantSlug: string,
  data: CreateAddressRequest
): Promise<Address> {
  const response = await apiClient.post(`/clients/me/addresses`, data, {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
  return response.data;
}

export async function updateAddress(
  restaurantSlug: string,
  addressId: string,
  data: UpdateAddressRequest
): Promise<Address> {
  const response = await apiClient.put(`/clients/me/addresses/${addressId}`, data, {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
  return response.data;
}

export async function setDefaultAddress(
  restaurantSlug: string,
  addressId: string
): Promise<void> {
  await apiClient.put(`/clients/me/addresses/${addressId}/default`, undefined, {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
}

export async function deleteAddress(
  restaurantSlug: string,
  addressId: string
): Promise<void> {
  await apiClient.delete(`/clients/me/addresses/${addressId}`, {
    headers: buildRestaurantSlugHeaders(restaurantSlug),
  });
}

export function logout(restaurantSlug: string): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(CLIENT_KEY);
  const currentSlug = localStorage.getItem(RESTAURANT_SLUG_KEY);
  if (!currentSlug || currentSlug === restaurantSlug) {
    localStorage.removeItem(RESTAURANT_SLUG_KEY);
  }
}

export function getStoredAuth(): {
  accessToken: string | null;
  refreshToken: string | null;
  client: Client | null;
} {
  if (typeof window === 'undefined') {
    return { accessToken: null, refreshToken: null, client: null };
  }
  return {
    accessToken: localStorage.getItem(ACCESS_TOKEN_KEY),
    refreshToken: localStorage.getItem(REFRESH_TOKEN_KEY),
    client: localStorage.getItem(CLIENT_KEY)
      ? JSON.parse(localStorage.getItem(CLIENT_KEY)!)
      : null,
  };
}

function saveAuthData(authResponse: AuthResponse, restaurantSlug: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, authResponse.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, authResponse.refreshToken);
  localStorage.setItem(CLIENT_KEY, JSON.stringify(authResponse.client));
  setStoredRestaurantSlug(restaurantSlug);
}

export default apiClient;
