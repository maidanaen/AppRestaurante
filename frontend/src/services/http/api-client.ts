import axios from 'axios';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const ACCESS_TOKEN_KEY = 'accessToken';
export const REFRESH_TOKEN_KEY = 'refreshToken';
export const CLIENT_KEY = 'client';
export const RESTAURANT_SLUG_KEY = 'restaurantSlug';
export const RESTAURANT_SLUG_HEADER = 'X-Restaurant-Slug';

function isBrowser() {
  return typeof window !== 'undefined';
}

export function getStoredRestaurantSlug() {
  if (!isBrowser()) return null;
  return localStorage.getItem(RESTAURANT_SLUG_KEY);
}

export function buildRestaurantSlugHeaders(restaurantSlug?: string) {
  const slug = restaurantSlug || getStoredRestaurantSlug();
  return slug ? { [RESTAURANT_SLUG_HEADER]: slug } : {};
}

export function setStoredRestaurantSlug(restaurantSlug: string) {
  if (!isBrowser()) return;
  localStorage.setItem(RESTAURANT_SLUG_KEY, restaurantSlug);
}

export function clearAuthStorage() {
  if (!isBrowser()) return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(CLIENT_KEY);
}

export const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  if (!isBrowser()) {
    return config;
  }

  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const slug = getStoredRestaurantSlug();
  if (slug) {
    config.headers[RESTAURANT_SLUG_HEADER] = slug;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!isBrowser()) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as typeof error.config & { _retry?: boolean };

    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !String(originalRequest?.url || '').includes('/clients/refresh')
    ) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
        if (!refreshToken) {
          return Promise.reject(error);
        }

        const refreshResponse = await axios.post(
          `${API_URL}/api/clients/refresh`,
          { refreshToken },
          { headers: buildRestaurantSlugHeaders() }
        );

        const { accessToken, refreshToken: newRefreshToken } = refreshResponse.data;
        localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        return apiClient(originalRequest);
      } catch {
        clearAuthStorage();
        const slug = getStoredRestaurantSlug();
        if (slug) {
          window.location.href = `/${slug}/login`;
        }
      }
    }

    return Promise.reject(error);
  }
);
