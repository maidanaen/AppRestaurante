// Client types
export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

export interface Address {
  id: string;
  street: string;
  number: string;
  city: string;
  zipCode: string;
  isDefault: boolean;
}

// Auth types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  client: Client;
}

export interface AuthState {
  client: Client | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// API Request types
export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UpdateProfileRequest {
  name: string;
  phone?: string;
}

export interface CreateAddressRequest {
  street: string;
  number: string;
  city: string;
  zipCode: string;
  isDefault: boolean;
}

export interface UpdateAddressRequest {
  street: string;
  number: string;
  city: string;
  zipCode: string;
  isDefault: boolean;
}
