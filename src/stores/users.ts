import { ref } from 'vue';
import { defineStore } from 'pinia';
import { userService } from '../services/userService';
import type { User } from '../types/user';

export const useUsersStore = defineStore('users', () => {
  const users = ref<User[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchUsers = async () => {
    loading.value = true;
    error.value = null;
    try {
      users.value = await userService.getUsers();
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch users';
      console.error('Error fetching users:', err);
    } finally {
      loading.value = false;
    }
  };

  const getUserById = (id: number): User | undefined => {
    return users.value.find((u) => u.id === id);
  };

  return {
    users,
    loading,
    error,
    fetchUsers,
    getUserById,
  };
});

