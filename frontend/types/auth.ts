export interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}

export interface AuthResponse {
  token: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface ApiError {
  message: string;
  status?: number;
}
