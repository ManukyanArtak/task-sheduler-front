import { apiGet } from './api';
import type { User } from '../types/user';

export const userService = {
  async getUsers(): Promise<User[]> {
    return apiGet<User[]>('/users');
  },

  async getUserById(id: number): Promise<User> {
    return apiGet<User>(`/users/${id}`);
  },
};

