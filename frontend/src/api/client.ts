import type { ApiUser, DashboardPayload } from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

const toJson = async (response: Response) => {
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message = errorBody.message ?? 'Something went wrong';
    throw new Error(message);
  }
  return response.json();
};

type FetchOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  token?: string | null;
  body?: unknown;
};

const apiFetch = async <T>(path: string, options: FetchOptions = {}): Promise<T> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  const res = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  return toJson(res);
};

export const api = {
  signup: (payload: { name: string; email: string; mobile: string; password: string }) =>
    apiFetch<{ token: string; user: ApiUser }>('/auth/signup', {
      method: 'POST',
      body: payload,
    }),
  login: (payload: { mobile: string; password: string }) =>
    apiFetch<{ token: string; user: ApiUser }>('/auth/login', {
      method: 'POST',
      body: payload,
    }),
  profile: (token: string) =>
    apiFetch<{ user: ApiUser }>('/auth/profile', { token }),
  linkBank: (
    token: string,
    payload: { nickname: string; accountNumber?: string; ifsc?: string; upiId?: string; secretPin: string },
  ) => apiFetch<{ user: ApiUser }>('/auth/link-bank', { method: 'POST', token, body: payload }),
  verifyPin: (token: string, pin: string) =>
    apiFetch<{ valid: boolean }>('/auth/verify-pin', {
      method: 'POST',
      token,
      body: { pin },
    }),
  dashboard: (token: string) =>
    apiFetch<DashboardPayload>('/dashboard', {
      token,
    }),
  sendMoney: (
    token: string,
    payload: { recipient: string; amount: number; channel: 'Mobile' | 'UPI' | 'Account'; note?: string; secretPin: string },
  ) =>
    apiFetch<DashboardPayload>('/payments/send', {
      method: 'POST',
      token,
      body: payload,
    }),
  decideRequest: (
    token: string,
    requestId: string,
    decision: 'approved' | 'rejected',
  ) =>
    apiFetch<DashboardPayload>(`/payments/requests/${requestId}/decision`, {
      method: 'POST',
      token,
      body: { decision },
    }),
  autoAllow: (token: string, value: boolean) =>
    apiFetch<DashboardPayload>('/dashboard/auto-allow', {
      method: 'POST',
      token,
      body: { value },
    }),
};

