import { api, setTokens, clearTokens } from './api';
import type { User, AuthResponse } from '@/types';

export type { User };

export async function login(email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login/', { email, password });
  setTokens(data.access, data.refresh);
  return data;
}

export async function register(
  email: string,
  password: string,
  role: User['role'],
  username?: string
): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/register/', {
    email,
    password,
    role,
    username: username || email.split('@')[0],
  });
  setTokens(data.access, data.refresh);
  return data;
}

export async function getProfile(): Promise<User> {
  const { data } = await api.get<User>('/auth/profile/');
  return data;
}

export async function updateProfile(updates: { username?: string; email?: string }): Promise<User> {
  const { data } = await api.patch<User>('/auth/profile/', updates);
  return data;
}

export function logout(): void {
  clearTokens();
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<{ detail: string }> {
  const { data } = await api.post<{ detail: string }>('/auth/change-password/', { currentPassword, newPassword });
  return data;
}

export async function requestPasswordReset(email: string): Promise<{ detail: string }> {
  const { data } = await api.post<{ detail: string }>('/auth/password-reset/', { email });
  return data;
}

export async function confirmPasswordReset(
  uidb64: string,
  token: string,
  password: string
): Promise<{ detail: string }> {
  const { data } = await api.post<{ detail: string }>(
    `/auth/password-reset/${uidb64}/${token}/`,
    { password }
  );
  return data;
}
