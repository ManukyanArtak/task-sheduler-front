import { apiPost, apiGet } from './api';
import type { LoginCredentials } from '../types/auth';
import type { User } from '../types/user';

export interface LoginResponse {
  access_token: string;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    return apiPost<LoginResponse>('/auth/login', credentials);
  },

  async getCurrentUser(): Promise<User> {
    return apiGet<User>('/auth/user');
  },
};

